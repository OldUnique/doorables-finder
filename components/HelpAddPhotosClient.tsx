"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import PhotoSubmitModal, { type PhotoTargetFigure } from "./PhotoSubmitModal";

export type MissingFigureRow = {
  id: string;
  name: string;
  series: string;
  slug: string;
  subcategory: string;
  rarity: string;
  movie: string;
};

export type SeriesGap = {
  name: string;
  slug: string;
  missing: number;
  total: number;
};

type Props = {
  totalFigures: number;
  withPhotos: number;
  missingFigures: MissingFigureRow[];
  seriesGaps: SeriesGap[];
  rarities: string[];
};

const PAGE_SIZE = 48;

export default function HelpAddPhotosClient({
  totalFigures,
  withPhotos,
  missingFigures,
  seriesGaps,
  rarities,
}: Props) {
  const [query, setQuery] = useState("");
  const [series, setSeries] = useState("all");
  const [rarity, setRarity] = useState("all");
  const [limit, setLimit] = useState(PAGE_SIZE);
  const [target, setTarget] = useState<PhotoTargetFigure | null>(null);
  const [submittedIds, setSubmittedIds] = useState<Record<string, boolean>>({});

  const submittedCount = Object.keys(submittedIds).length;
  const pct = totalFigures > 0 ? Math.round((withPhotos / totalFigures) * 100) : 0;

  const filtered = useMemo(() => {
    const tokens = query
      .toLowerCase()
      .trim()
      .split(/\s+/)
      .filter(Boolean);

    return missingFigures.filter((f) => {
      if (series !== "all" && f.series !== series) return false;
      if (rarity !== "all" && f.rarity !== rarity) return false;
      if (tokens.length === 0) return true;
      const hay = `${f.name} ${f.movie} ${f.series} ${f.subcategory} ${f.rarity}`.toLowerCase();
      return tokens.every((t) => hay.includes(t));
    });
  }, [missingFigures, query, series, rarity]);

  const visible = filtered.slice(0, limit);
  const topGaps = seriesGaps.slice(0, 10);

  function reset() {
    setQuery("");
    setSeries("all");
    setRarity("all");
    setLimit(PAGE_SIZE);
  }

  return (
    <>
      <section className="tlPanel" aria-label="Catalog photo progress">
        <div className="tlResults" style={{ marginTop: 0 }}>
          <div className="tlResult">
            <strong>{missingFigures.length.toLocaleString()}</strong>
            <span>Figures still needing a photo</span>
          </div>
          <div className="tlResult">
            <strong>{withPhotos.toLocaleString()}</strong>
            <span>Verified photos live ({pct}%)</span>
          </div>
          <div className="tlResult">
            <strong>{seriesGaps.length.toLocaleString()}</strong>
            <span>Series & sets with gaps</span>
          </div>
          {submittedCount > 0 && (
            <div className="tlResult">
              <strong>{submittedCount}</strong>
              <span>Sent by you this visit 💜</span>
            </div>
          )}
        </div>
        <div className="tlBar" aria-hidden="true">
          <div className="tlBarFill" style={{ width: `${pct}%` }} />
        </div>
        <p className="tlHint" style={{ marginTop: 10 }}>
          No sign-in required. Snap a clear photo on your phone or pick one from your library — Josh reviews every photo before it goes live so the catalog stays accurate.
        </p>
      </section>

      <section className="tlPanel" aria-label="Filter figures needing photos">
        <h2 className="tlPanelTitle">Find a figure you own</h2>
        <p className="tlHint">
          Tap one of the series with the biggest photo gaps, or search by character or movie.
        </p>

        <div className="tlSeg" style={{ marginTop: 12 }}>
          <button
            type="button"
            className="tlSegBtn"
            aria-pressed={series === "all"}
            onClick={() => {
              setSeries("all");
              setLimit(PAGE_SIZE);
            }}
          >
            All series ({missingFigures.length})
          </button>
          {topGaps.map((g) => (
            <button
              key={g.name}
              type="button"
              className="tlSegBtn"
              aria-pressed={series === g.name}
              onClick={() => {
                setSeries(g.name);
                setLimit(PAGE_SIZE);
              }}
            >
              {g.name} ({g.missing})
            </button>
          ))}
        </div>

        <div className="tlGrid2" style={{ marginTop: 14 }}>
          <label className="tlField">
            <span className="tlLabel">Search character, movie, or wave</span>
            <input
              type="search"
              className="tlInput"
              value={query}
              placeholder="e.g. Stitch, Elsa, Mickey, Star Wars…"
              onChange={(e) => {
                setQuery(e.target.value);
                setLimit(PAGE_SIZE);
              }}
            />
          </label>

          <label className="tlField">
            <span className="tlLabel">Series or set</span>
            <select
              className="tlSelect"
              value={series}
              onChange={(e) => {
                setSeries(e.target.value);
                setLimit(PAGE_SIZE);
              }}
            >
              <option value="all">All series with missing photos ({seriesGaps.length})</option>
              {seriesGaps.map((g) => (
                <option key={g.name} value={g.name}>
                  {g.name} ({g.missing} missing of {g.total})
                </option>
              ))}
            </select>
          </label>

          <label className="tlField">
            <span className="tlLabel">Rarity</span>
            <select
              className="tlSelect"
              value={rarity}
              onChange={(e) => {
                setRarity(e.target.value);
                setLimit(PAGE_SIZE);
              }}
            >
              <option value="all">All rarities</option>
              {rarities.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </label>
        </div>

        {(query || series !== "all" || rarity !== "all") && (
          <div style={{ marginTop: 12 }}>
            <button type="button" className="tlSegBtn" onClick={reset}>
              Reset filters
            </button>
          </div>
        )}
      </section>

      <section className="tlPanel" aria-label="Figures needing photos">
        <h2 className="tlPanelTitle">
          {filtered.length === 0
            ? "No matching figures need a photo"
            : `Showing ${visible.length.toLocaleString()} of ${filtered.length.toLocaleString()} figures needing a photo`}
        </h2>

        {filtered.length === 0 ? (
          <p className="tlSummary">
            Try clearing your search or choosing another series.
          </p>
        ) : (
          <>
            <div className="cvFigures" style={{ marginTop: 14 }}>
              {visible.map((f) => {
                const sent = !!submittedIds[f.id];
                return (
                  <div key={f.id} className="cvFigure">
                    <div className="cvFigureImg">
                      <div className="psEmptyThumb">
                        <span aria-hidden="true" className="psEmptyIcon">📷</span>
                        <span className="psEmptyLabel">Needs photo</span>
                      </div>
                    </div>
                    <span className="cvRarity" data-r={f.rarity}>{f.rarity}</span>
                    <div className="cvFigureName">{f.name}</div>
                    <div className="cvFigureMeta">
                      <Link href={`/series/${f.slug}`} className="cvLink">
                        {f.series}
                      </Link>
                      {f.subcategory ? ` · ${f.subcategory}` : ""}
                    </div>
                    {f.movie && <div className="cvFigureMeta">{f.movie}</div>}
                    {sent ? (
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
                    )}
                  </div>
                );
              })}
            </div>

            {filtered.length > visible.length && (
              <div style={{ marginTop: 18, textAlign: "center" }}>
                <button
                  type="button"
                  className="tlSegBtn"
                  onClick={() => setLimit((n) => n + PAGE_SIZE)}
                >
                  Show more ({(filtered.length - visible.length).toLocaleString()} left)
                </button>
              </div>
            )}
          </>
        )}
      </section>

      <PhotoSubmitModal
        figure={target}
        onClose={() => setTarget(null)}
        onSubmitted={(id) => setSubmittedIds((prev) => ({ ...prev, [id]: true }))}
      />
    </>
  );
}
