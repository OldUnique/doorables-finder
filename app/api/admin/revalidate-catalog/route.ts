import { NextRequest, NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { getSupabaseAdmin } from "../../../../lib/supabase";

export const runtime = "nodejs";

const ADMIN_EMAILS = [
  "riffeljosh80@gmail.com",
  "rffeljosh80@gmail.com",
  "jjowens@ktc.edu",
  "dntuttle1@gmail.com",
];

export async function POST(req: NextRequest) {
  try {
    const authHeader = req.headers.get("authorization") || "";
    const token = authHeader.toLowerCase().startsWith("bearer ") ? authHeader.slice(7).trim() : "";
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase.auth.getUser(token);
    const email = data?.user?.email?.trim().toLowerCase() || "";

    if (error || !email || !ADMIN_EMAILS.includes(email)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    revalidateTag("catalog");
    revalidatePath("/series", "layout");
    revalidatePath("/help-add-photos");
    revalidatePath("/tools/figure-identifier");
    revalidatePath("/tools/series-explorer");
    revalidatePath("/tools/printable-checklist");

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Could not revalidate catalog." }, { status: 500 });
  }
}
