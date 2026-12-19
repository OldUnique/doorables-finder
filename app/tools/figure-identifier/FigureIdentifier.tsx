"use client";

import { useMemo, useState } from "react";
import Link from "next/link";

export type IdentifierItem = {
  id: string;
  name: string;
  series: string;
  slug: string;
  sub: string;
  rarity: string;
  movie: string;
  image: string | null;
};

type Props = {
  items: IdentifierItem[];
  seriesNames: string[];
  movies: string[];
  rarities: string[];
};

const QUICK_PICKS = [
  "Stitch",
  "Mickey Mouse",
  "Minnie Mouse",
  "Winnie the Pooh",
  "Olaf",
  "Tinker Bell",
  "Darth Vader",
  "Spider-Man",
];

const PAGE_SIZE = 48;

export default function FigureIdentifier({ items, seriesNames, movies, rarities }: Props) {
  const [query, setQuery] = useState("");
  const [series, setSeries] = useState("all");
  const [movie, setMovie] = useState("all");
  const [rarity, setRarity] = useState("all");
  const [photosOnly, setPhotosOnly] = useState(false);
  const [limit, setLimit] = useState(PAGE_SIZE);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((f) => {
      if (series !== "all" && f.series !== series) return false;
      if (movie !== "all" && f.movie !== movie) return false;
      if (rarity !== "all" && f.rarity !== rarity) return false;
      if (photosOnly && !f.image) return false;
      if (q) {
        const hay = `${f.name} ${f.movie} ${f.series} ${f.sub} ${f.rarity}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [items, query, series, movie, rarity, photosOnly]);

  const seriesCount = useMemo(() => new Set(filtered.map((f) => f.series)).size, [filtered]);
  const photoCount = useMemo(() => filtered.filter((f) => f.image).length, [filtered]);
  const visible = filtered.slice(0, limit);

  function reset() {
    setQuery("");
    setSeries("all");
    setMovie("all");
    setRarity("all");
    setPhotosOnly(false);
    setLimit(PAGE_SIZE);
  }

  return (
    <>
      <section className="tlPanel" aria-label="Identify a Doorable figure">
        <h2 className="tlPanelTitle">Search &amp; filter the catalog</h2>
        <p className="tlHint">
          Type a character name, movie or wave, or narrow by series and rarity to compare different versions of the same character.
        </p>

        <div className="tlGrid2">
          <label className="tlField">
            <span className="tlLabel">Character, movie or wave</span>
            <input
              type="search"
              className="tlInput"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setLimit(PAGE_SIZE);
              }}
              placeholder="e.g. Stitch, Maleficent, Toy Story, Pixel..."
            />
          </label>

          <label className="tlField">
            <span className="tlLabel">Series</span>
            <select
              className="tlSelect"
              value={series}
              onChange={(e) => {
                setSeries(e.target.value);
                setLimit(PAGE_SIZE);
              }}
            >
              <option value="all">All series ({seriesNames.length})</option>
              {seriesNames.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </label>

          <label className="tlField">
            <span className="tlLabel">Movie / franchise</span>
            <select
              className="tlSelect"
              value={movie}
              onChange={(e) => {
                setMovie(e.target.value);
                setLimit(PAGE_SIZE);
              }}
            >
              <option value="all">All movies ({movies.length})</option>
              {movies.map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          </label>

          <label className="tlField">
            <span className="tlLabel">Rarity tier</span>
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
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
          </label>
        </div>

        <div className="tlQuickRow">
          <span className="tlLabel" style={{ alignSelf: "center" }}>Quick lookup:</span>
          {QUICK_PICKS.map((name) => (
            <button
              key={name}
              type="button"
              className="tlSegBtn"
              aria-pressed={query.toLowerCase() === name.toLowerCase()}
              onClick={() => {
                setQuery(name);
                setLimit(PAGE_SIZE);
              }}
            >
              {name}
            </button>
          ))}
        </div>

        <div className="tlToolbar">
          <label className="tlCheck">
            <input
              type="checkbox"
              checked={photosOnly}
              onChange={(e) => {
                setPhotosOnly(e.target.checked);
                setLimit(PAGE_SIZE);
              }}
            />
            <span>Only show figures with verified photos</span>
          </label>

          {(query || series !== "all" || movie !== "all" || rarity !== "all" || photosOnly) && (
            <button type="button" className="tlSegBtn" onClick={reset}>
              Reset filters
            </button>
          )}
        </div>

        <div className="tlResults">
          <div className="tlResult">
            <strong>{filtered.length.toLocaleString()}</strong>
            <span>Matching figures</span>
          </div>
          <div className="tlResult">
            <strong>{seriesCount.toLocaleString()}</strong>
            <span>Series represented</span>
          </div>
          <div className="tlResult">
            <strong>{photoCount.toLocaleString()}</strong>
            <span>With verified photos</span>
          </div>
        </div>
      </section>

      <section className="tlPanel" aria-label="Matching figures">
        <h2 className="tlPanelTitle">
          {filtered.length === 0
            ? "No matching figures"
            : `Showing ${visible.length.toLocaleString()} of ${filtered.length.toLocaleString()} matches`}
        </h2>
        {filtered.length === 0 ? (
          <p className="tlSummary">
            Try shortening your search term, clearing the series or movie filter, or unchecking “Only show figures with verified photos.”
          </p>
        ) : (
          <>
            <div className="cvFigures" style={{ marginTop: 14 }}>
              {visible.map((f) => (
                <Link key={f.id} href={`/series/${f.slug}`} className="cvFigure tlFigLink">
                  <div className="cvFigureImg">
                    {f.image ? (
                      <img src={f.image} alt={`${f.name} (${f.series}) Doorable`} loading="lazy" decoding="async" />
                    ) : (
                      <span aria-hidden="true">💜</span>
                    )}
                  </div>
                  <span className="cvRarity" data-r={f.rarity}>{f.rarity}</span>
                  <div className="cvFigureName">{f.name}</div>
                  <div className="cvFigureMeta">
                    {f.series}
                    {f.sub ? ` · ${f.sub}` : ""}
                  </div>
                  {f.movie && <div className="cvFigureMeta">{f.movie}</div>}
                </Link>
              ))}
            </div>

            {visible.length < filtered.length && (
              <div style={{ marginTop: 18, textAlign: "center" }}>
                <button
                  type="button"
                  className="cvBtn"
                  onClick={() => setLimit((prev) => prev + PAGE_SIZE)}
                >
                  Show {Math.min(PAGE_SIZE, filtered.length - visible.length)} more matches
                </button>
              </div>
            )}
          </>
        )}
      </section>
    </>
  );
}
