"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import PhotoSubmitModal, { type PhotoTargetFigure } from "./PhotoSubmitModal";

export type ChecklistFigure = {
  id: string;
  name: string;
  series: string;
  subcategory: string;
  rarity: string;
  movie: string;
  image: string | null;
};

type Props = {
  seriesName: string;
  figures: ChecklistFigure[];
};

export default function SeriesChecklistClient({ seriesName, figures }: Props) {
  const [onlyMissing, setOnlyMissing] = useState(false);
  const [target, setTarget] = useState<PhotoTargetFigure | null>(null);
  const [submittedIds, setSubmittedIds] = useState<Record<string, boolean>>({});

  const missingCount = useMemo(
    () => figures.filter((f) => !f.image).length,
    [figures]
  );

  const visible = useMemo(
    () => (onlyMissing ? figures.filter((f) => !f.image) : figures),
    [figures, onlyMissing]
  );

  return (
    <>
      {missingCount > 0 && (
        <div className="psBanner">
          <div className="psBannerText">
            <strong>📷 Have any of these {seriesName} figures?</strong>{" "}
            <span>
              {missingCount} {missingCount === 1 ? "figure still needs" : "figures still need"} a catalog photo.
              Tap <strong>Add photo</strong> on any figure below — no account needed, and Josh reviews every photo before it goes live.
            </span>
          </div>
          <div className="psBannerActions">
            <button
              type="button"
              className="psFilterBtn"
              aria-pressed={!onlyMissing}
              onClick={() => setOnlyMissing(false)}
            >
              All ({figures.length})
            </button>
            <button
              type="button"
              className="psFilterBtn"
              aria-pressed={onlyMissing}
              onClick={() => setOnlyMissing(true)}
            >
              Needs photo ({missingCount})
            </button>
            <Link className="psBannerLink" href="/help-add-photos">
              Browse all missing photos →
            </Link>
          </div>
        </div>
      )}

      <div className="cvFigures">
        {visible.map((f) => {
          const sent = !!submittedIds[f.id];
          return (
            <div key={f.id} className="cvFigure">
              <div className="cvFigureImg">
                {f.image ? (
                  <img src={f.image} alt={`${f.name} Doorable`} loading="lazy" decoding="async" />
                ) : (
                  <div className="psEmptyThumb">
                    <span aria-hidden="true" className="psEmptyIcon">📷</span>
                    <span className="psEmptyLabel">No photo yet</span>
                  </div>
                )}
              </div>
              <span className="cvRarity" data-r={f.rarity}>{f.rarity}</span>
              <div className="cvFigureName">{f.name}</div>
              <div className="cvFigureMeta">
                {[f.movie, f.subcategory].filter(Boolean).join(" · ") || seriesName}
              </div>
              {!f.image && (
                sent ? (
                  <div className="psSentBadge" role="status">
                    ✓ Sent for review
                  </div>
                ) : (
                  <button
                    type="button"
                    className="psCardBtn"
                    onClick={() =>
                      setTarget({
                        id: f.id,
                        name: f.name,
                        series: f.series,
                        movie: f.movie,
                        rarity: f.rarity,
                      })
                    }
                  >
                    📷 Add photo
                  </button>
                )
              )}
            </div>
          );
        })}
      </div>

      <PhotoSubmitModal
        figure={target}
        onClose={() => setTarget(null)}
        onSubmitted={(id) => setSubmittedIds((prev) => ({ ...prev, [id]: true }))}
      />
    </>
  );
}
