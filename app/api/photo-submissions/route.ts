import { NextRequest, NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { getSupabaseAdmin } from "../../../lib/supabase";

export const runtime = "nodejs";

const MAX_FILE_BYTES = 6 * 1024 * 1024; // 6 MB
const MAX_PER_IP_WINDOW = 10;
const IP_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const MAX_PENDING_PER_FIGURE = 3;
const MAX_PENDING_PER_HOUR_GLOBAL = 60;

const ipBuckets = new Map<string, number[]>();

function isUuid(value: string) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
}

function getClientIp(req: NextRequest): string {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim() || "unknown";
  return req.headers.get("x-real-ip")?.trim() || "unknown";
}

function checkIpRateLimit(ip: string): boolean {
  const now = Date.now();
  const cutoff = now - IP_WINDOW_MS;
  const recent = (ipBuckets.get(ip) || []).filter((t) => t > cutoff);
  if (recent.length >= MAX_PER_IP_WINDOW) {
    ipBuckets.set(ip, recent);
    return false;
  }
  recent.push(now);
  ipBuckets.set(ip, recent);
  if (ipBuckets.size > 500) {
    for (const [k, v] of ipBuckets.entries()) {
      const kept = v.filter((t) => t > cutoff);
      if (kept.length === 0) ipBuckets.delete(k);
      else ipBuckets.set(k, kept);
    }
  }
  return true;
}

function detectImageType(buf: Uint8Array): { ext: "jpg" | "png" | "webp"; contentType: string } | null {
  if (buf.length < 12) return null;
  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return { ext: "jpg", contentType: "image/jpeg" };
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return { ext: "png", contentType: "image/png" };
  }
  // WebP: RIFF....WEBP
  if (
    buf[0] === 0x52 &&
    buf[1] === 0x49 &&
    buf[2] === 0x46 &&
    buf[3] === 0x46 &&
    buf[8] === 0x57 &&
    buf[9] === 0x45 &&
    buf[10] === 0x42 &&
    buf[11] === 0x50
  ) {
    return { ext: "webp", contentType: "image/webp" };
  }
  return null;
}

export async function POST(req: NextRequest) {
  try {
    const form = await req.formData();

    // Honeypot check: bots filling hidden field get a quiet 200 without storing anything.
    const website = String(form.get("website") || "").trim();
    if (website) {
      return NextResponse.json({
        ok: true,
        message: "Thanks! Your photo was received for Josh to review.",
      });
    }

    const doorableId = String(form.get("doorableId") || "").trim();
    if (!isUuid(doorableId)) {
      return NextResponse.json({ error: "Invalid figure ID." }, { status: 400 });
    }

    const ip = getClientIp(req);
    if (!checkIpRateLimit(ip)) {
      return NextResponse.json(
        { error: "You've sent several photos recently. Please wait a few minutes and try again." },
        { status: 429 }
      );
    }

    const fileEntry = form.get("file");
    if (!(fileEntry instanceof File)) {
      return NextResponse.json({ error: "Please choose a photo to upload." }, { status: 400 });
    }

    if (fileEntry.size <= 0) {
      return NextResponse.json({ error: "That image file appears to be empty." }, { status: 400 });
    }

    if (fileEntry.size > MAX_FILE_BYTES) {
      return NextResponse.json(
        { error: "Photo is too large (max 6 MB). Please try a smaller photo." },
        { status: 413 }
      );
    }

    const bytes = new Uint8Array(await fileEntry.arrayBuffer());
    const detected = detectImageType(bytes);
    if (!detected) {
      return NextResponse.json(
        { error: "Please upload a JPG, PNG, or WebP photo." },
        { status: 400 }
      );
    }

    const supabase = getSupabaseAdmin();

    // Verify figure exists in catalog
    const { data: figure, error: figError } = await supabase
      .from("doorables")
      .select("id, name, series")
      .eq("id", doorableId)
      .maybeSingle();

    if (figError || !figure) {
      return NextResponse.json({ error: "Could not find that figure in the catalog." }, { status: 404 });
    }

    // DB-backed abuse guard 1: pending submissions cap per figure
    const { count: figurePendingCount, error: figCountErr } = await supabase
      .from("image_submissions")
      .select("id", { count: "exact", head: true })
      .eq("doorable_id", doorableId)
      .eq("status", "pending");

    if (!figCountErr && (figurePendingCount ?? 0) >= MAX_PENDING_PER_FIGURE) {
      return NextResponse.json(
        {
          error:
            "A few collectors already sent photos for this figure and they're waiting for Josh to review. Try another figure!",
        },
        { status: 429 }
      );
    }

    // DB-backed abuse guard 2: global recent pending cap
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString();
    const { count: globalPendingCount, error: globalCountErr } = await supabase
      .from("image_submissions")
      .select("id", { count: "exact", head: true })
      .eq("status", "pending")
      .gte("created_at", oneHourAgo);

    if (!globalCountErr && (globalPendingCount ?? 0) >= MAX_PENDING_PER_HOUR_GLOBAL) {
      return NextResponse.json(
        {
          error:
            "Lots of collectors are submitting photos right now! Please check back in a little bit.",
        },
        { status: 429 }
      );
    }

    // Optional signed-in user attribution (never required)
    let userId: string | null = null;
    const authHeader = req.headers.get("authorization") || "";
    if (authHeader.toLowerCase().startsWith("bearer ")) {
      const token = authHeader.slice(7).trim();
      if (token) {
        const { data: userData } = await supabase.auth.getUser(token);
        if (userData?.user?.id) {
          userId = userData.user.id;
        }
      }
    }

    const rand = randomBytes(6).toString("hex");
    const actor = userId || "guest";
    const filePath = `doorables/${doorableId}/${actor}-${Date.now()}-${rand}.${detected.ext}`;

    const { error: uploadError } = await supabase.storage.from("submissions").upload(filePath, bytes, {
      contentType: detected.contentType,
      cacheControl: "3600",
      upsert: false,
    });

    if (uploadError) {
      return NextResponse.json(
        { error: "Could not save your photo right now. Please try again." },
        { status: 500 }
      );
    }

    const { data: publicUrlData } = supabase.storage.from("submissions").getPublicUrl(filePath);
    const imageUrl = publicUrlData.publicUrl;

    const { data: inserted, error: insertError } = await supabase
      .from("image_submissions")
      .insert([
        {
          doorable_id: doorableId,
          image_url: imageUrl,
          status: "pending",
          user_id: userId,
        },
      ])
      .select("id")
      .single();

    if (insertError) {
      // Clean up orphaned storage file
      await supabase.storage.from("submissions").remove([filePath]).catch(() => {});
      return NextResponse.json(
        { error: "Could not submit your photo right now. Please try again." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      ok: true,
      id: inserted?.id || null,
      doorableName: figure.name || "this figure",
      message: `Thanks! Your photo for ${figure.name || "this figure"} is waiting for Josh to review.`,
    });
  } catch {
    return NextResponse.json(
      { error: "Something went wrong while uploading. Please try again." },
      { status: 500 }
    );
  }
}
