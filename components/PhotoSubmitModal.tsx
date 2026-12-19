"use client";

import { useEffect, useRef, useState } from "react";
import { getSupabase } from "../lib/supabase";
import { normalizeImageForUpload, type NormalizedImage } from "../lib/imageNormalize";

export type PhotoTargetFigure = {
  id: string;
  name: string;
  series: string;
  movie?: string;
  rarity?: string;
};

type Props = {
  figure: PhotoTargetFigure | null;
  onClose: () => void;
  onSubmitted?: (figureId: string) => void;
};

function formatKb(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function PhotoSubmitModal({ figure, onClose, onSubmitted }: Props) {
  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const libraryInputRef = useRef<HTMLInputElement | null>(null);

  const [preparing, setPreparing] = useState(false);
  const [prepared, setPrepared] = useState<NormalizedImage | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [doneMessage, setDoneMessage] = useState("");
  const [website, setWebsite] = useState(""); // honeypot

  // Reset modal state whenever target figure changes
  useEffect(() => {
    setPreparing(false);
    setSubmitting(false);
    setError("");
    setDoneMessage("");
    setWebsite("");
    setPrepared((prev) => {
      if (prev?.previewUrl) URL.revokeObjectURL(prev.previewUrl);
      return null;
    });
  }, [figure?.id]);

  // Revoke preview URL on unmount
  useEffect(() => {
    return () => {
      if (prepared?.previewUrl) URL.revokeObjectURL(prepared.previewUrl);
    };
  }, [prepared]);

  // Escape key & body scroll lock
  useEffect(() => {
    if (!figure) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !submitting) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [figure, submitting, onClose]);

  if (!figure) return null;

  async function handleFileSelect(file: File | null | undefined) {
    if (!file) return;
    setError("");
    setDoneMessage("");

    if (!file.type.startsWith("image/") && !/\.(jpe?g|png|webp|heic|heif)$/i.test(file.name)) {
      setError("Please pick a photo file (JPG, PNG, WebP, or iPhone photo).");
      return;
    }

    if (file.size > 20 * 1024 * 1024) {
      setError("That file is over 20 MB. Please try a smaller photo.");
      return;
    }

    setPreparing(true);
    try {
      const next = await normalizeImageForUpload(file);
      setPrepared((prev) => {
        if (prev?.previewUrl) URL.revokeObjectURL(prev.previewUrl);
        return next;
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not read that photo. Please try another.");
    } finally {
      setPreparing(false);
    }
  }

  async function handleSubmit() {
    if (!figure || !prepared || submitting) return;
    setSubmitting(true);
    setError("");

    try {
      const formData = new FormData();
      formData.append("doorableId", figure.id);
      formData.append("file", prepared.file);
      formData.append("website", website);

      const headers: Record<string, string> = {};
      try {
        const supabase = getSupabase();
        const { data } = await supabase.auth.getSession();
        if (data.session?.access_token) {
          headers["Authorization"] = `Bearer ${data.session.access_token}`;
        }
      } catch {
        // Optional auth; guest submission works without it
      }

      const res = await fetch("/api/photo-submissions", {
        method: "POST",
        headers,
        body: formData,
      });

      const payload = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(payload.error || "Could not upload right now. Please try again.");
        setSubmitting(false);
        return;
      }

      setDoneMessage(
        payload.message ||
          `Thanks! Your photo for ${figure.name} is waiting for Josh to review.`
      );
      onSubmitted?.(figure.id);
    } catch {
      setError("Network error while uploading. Check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  function clearPreview() {
    setError("");
    setPrepared((prev) => {
      if (prev?.previewUrl) URL.revokeObjectURL(prev.previewUrl);
      return null;
    });
    if (cameraInputRef.current) cameraInputRef.current.value = "";
    if (libraryInputRef.current) libraryInputRef.current.value = "";
  }

  return (
    <div
      className="psBackdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget && !submitting) onClose();
      }}
    >
      <div
        className="psModal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="ps-modal-title"
      >
        <div className="psHeader">
          <div>
            <div className="psEyebrow">📷 Help add a catalog photo · No account needed</div>
            <h2 id="ps-modal-title" className="psTitle">{figure.name}</h2>
            <p className="psSub">
              {figure.series}
              {figure.movie ? ` · ${figure.movie}` : ""}
              {figure.rarity ? ` · ${figure.rarity}` : ""}
            </p>
          </div>
          <button
            type="button"
            className="psClose"
            aria-label="Close photo upload"
            disabled={submitting}
            onClick={onClose}
          >
            ✕
          </button>
        </div>

        {/* Hidden honeypot for spam bots */}
        <input
          type="text"
          name="website"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          style={{ position: "absolute", left: -9999, opacity: 0, pointerEvents: "none" }}
        />

        {/* Hidden file inputs: one opens mobile camera directly, one opens photo library */}
        <input
          ref={cameraInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          style={{ display: "none" }}
          onChange={(e) => void handleFileSelect(e.target.files?.[0])}
        />
        <input
          ref={libraryInputRef}
          type="file"
          accept="image/*"
          style={{ display: "none" }}
          onChange={(e) => void handleFileSelect(e.target.files?.[0])}
        />

        {doneMessage ? (
          <div className="psSuccessBox" role="status">
            <div className="psSuccessIcon" aria-hidden="true">💜</div>
            <h3 className="psSuccessTitle">Photo sent for review!</h3>
            <p className="psSuccessText">{doneMessage}</p>
            <p className="psFine">
              Josh checks every photo to make sure it matches the right figure before it goes live for everyone.
            </p>
            <button type="button" className="psPrimaryBtn" onClick={onClose}>
              Done
            </button>
          </div>
        ) : (
          <>
            {!prepared ? (
              <div className="psPickWrap">
                <p className="psTip">
                  <strong>Quick tip:</strong> Bright light, plain background, and just <strong>{figure.name}</strong> in frame.
                </p>

                <div className="psActionGrid">
                  <button
                    type="button"
                    className="psPrimaryBtn"
                    disabled={preparing}
                    onClick={() => cameraInputRef.current?.click()}
                  >
                    {preparing ? "Preparing photo…" : "📸 Take a photo"}
                  </button>
                  <button
                    type="button"
                    className="psSecondaryBtn"
                    disabled={preparing}
                    onClick={() => libraryInputRef.current?.click()}
                  >
                    🖼️ Choose from photos
                  </button>
                </div>

                <p className="psFine">
                  Works right from your phone with no sign-in. Josh reviews every photo before it appears on the site.
                </p>
              </div>
            ) : (
              <div className="psPreviewWrap">
                <div className="psPreviewFrame">
                  <img
                    src={prepared.previewUrl}
                    alt={`Preview of ${figure.name} Doorable`}
                  />
                </div>
                <div className="psPreviewMeta">
                  Ready to upload · {prepared.width}×{prepared.height} · {formatKb(prepared.file.size)}
                </div>
                <p className="psFine" style={{ marginTop: 4 }}>
                  Look upright and clear? Tap submit below and Josh will review it before adding it to the catalog.
                </p>
                <div className="psActionGrid">
                  <button
                    type="button"
                    className="psPrimaryBtn"
                    disabled={submitting}
                    onClick={() => void handleSubmit()}
                  >
                    {submitting ? "Uploading…" : "Submit photo for review"}
                  </button>
                  <button
                    type="button"
                    className="psSecondaryBtn"
                    disabled={submitting}
                    onClick={clearPreview}
                  >
                    Choose a different photo
                  </button>
                </div>
              </div>
            )}

            {error && (
              <div className="psError" role="alert">
                {error}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
