"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

export type PrintableFigure = {
  id: string;
  name: string;
  series: string;
  slug: string;
  sub: string;
  rarity: string;
  movie: string;
};

export type PrintableSeriesOption = {
  name: string;
  slug: string;
  count: number;
  subcategories: string[];
};

type Props = {
  seriesOptions: PrintableSeriesOption[];
  figures: PrintableFigure[];
};

const RARITY_ORDER = [
  "Common",
  "Rare",
  "Super Rare",
  "Ultra Rare",
  "Special Edition",
  "Limited Edition",
  "Exclusive",
  "Bonus",
  "Unknown",
];

function rankOf(r: string) {
  const i = RARITY_ORDER.indexOf(r);
  return i === -1 ? RARITY_ORDER.length : i;
}

export default function PrintableChecklist({ seriesOptions, figures }: Props) {
  const defaultSlug = seriesOptions.find((s) => s.slug === "series-16")?.slug || seriesOptions[0]?.slug || "";
  const [slug, setSlug] = useState(defaultSlug);
  const [wave, setWave] = useState("all");
  const [rarityFilter, setRarityFilter] = useState("all");
  const [groupBy, setGroupBy] = useState<"rarity" | "movie" | "alpha">("rarity");
  const [columns, setColumns] = useState<1 | 2>(2);
  const [showExtraBox, setShowExtraBox] = useState(true);
  const [showMovie, setShowMovie] = useState(true);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const requested = params.get("series");
    if (requested && seriesOptions.some((s) => s.slug === requested)) {
      setSlug(requested);
      setWave("all");
      setRarityFilter("all");
    }
  }, [seriesOptions]);

  const activeSeries = useMemo(
    () => seriesOptions.find((s) => s.slug === slug) || seriesOptions[0],
    [seriesOptions, slug]
  );

  const seriesFigures = useMemo(
    () => figures.filter((f) => f.slug === activeSeries?.slug),
    [figures, activeSeries]
  );

  const availableRarities = useMemo(
    () => Array.from(new Set(seriesFigures.map((f) => f.rarity))).sort((a, b) => rankOf(a) - rankOf(b)),
    [seriesFigures]
  );

  const filtered = useMemo(() => {
    return seriesFigures.filter((f) => {
      if (wave !== "all" && (f.sub || "Main") !== wave) return false;
      if (rarityFilter !== "all" && f.rarity !== rarityFilter) return false;
      return true;
    });
  }, [seriesFigures, wave, rarityFilter]);

  const groups = useMemo(() => {
    const map = new Map<string, PrintableFigure[]>();
    for (const f of filtered) {
      const key =
        groupBy === "rarity"
          ? f.rarity
          : groupBy === "movie"
          ? f.movie || "Other / Unlisted movie"
          : "All figures (A–Z)";
      const list = map.get(key) || [];
      list.push(f);
      map.set(key, list);
    }
    const entries = Array.from(map.entries()).map(([label, list]) => ({
      label,
      list: [...list].sort((a, b) => a.name.localeCompare(b.name)),
    }));
    if (groupBy === "rarity") {
      entries.sort((a, b) => rankOf(a.label) - rankOf(b.label));
    } else {
      entries.sort((a, b) => a.label.localeCompare(b.label));
    }
    return entries;
  }, [filtered, groupBy]);

  return (
    <>
      <section className="tlPanel tlNoPrint" aria-label="Checklist print settings">
        <h2 className="tlPanelTitle">Customize your printable sheet</h2>
        <p className="tlHint">
          Pick a series, choose how to group the figures, and click Print / Save as PDF. The page automatically formats into a
          clean, ink-saving black-and-white sheet when printed.
        </p>

        <div className="tlGrid2">
          <label className="tlField">
            <span className="tlLabel">Series</span>
            <select
              className="tlSelect"
              value={slug}
              onChange={(e) => {
                setSlug(e.target.value);
                setWave("all");
                setRarityFilter("all");
              }}
            >
              {seriesOptions.map((s) => (
                <option key={s.slug} value={s.slug}>
                  {s.name} ({s.count} figures)
                </option>
              ))}
            </select>
          </label>

          {activeSeries && activeSeries.subcategories.length > 1 && (
            <label className="tlField">
              <span className="tlLabel">Wave / subcategory</span>
              <select className="tlSelect" value={wave} onChange={(e) => setWave(e.target.value)}>
                <option value="all">All waves ({seriesFigures.length})</option>
                {activeSeries.subcategories.map((sub) => (
                  <option key={sub} value={sub}>{sub}</option>
                ))}
              </select>
            </label>
          )}

          <label className="tlField">
            <span className="tlLabel">Rarity filter</span>
            <select className="tlSelect" value={rarityFilter} onChange={(e) => setRarityFilter(e.target.value)}>
              <option value="all">All rarities</option>
              {availableRarities.map((r) => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
          </label>

          <div className="tlField">
            <span className="tlLabel">Group figures by</span>
            <div className="tlSeg">
              {(["rarity", "movie", "alpha"] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  className="tlSegBtn"
                  aria-pressed={groupBy === mode}
                  onClick={() => setGroupBy(mode)}
                >
                  {mode === "rarity" ? "Rarity" : mode === "movie" ? "Movie" : "A–Z"}
                </button>
              ))}
            </div>
          </div>

          <div className="tlField">
            <span className="tlLabel">Page layout</span>
            <div className="tlSeg">
              <button
                type="button"
                className="tlSegBtn"
                aria-pressed={columns === 2}
                onClick={() => setColumns(2)}
              >
                2-column compact
              </button>
              <button
                type="button"
                className="tlSegBtn"
                aria-pressed={columns === 1}
                onClick={() => setColumns(1)}
              >
                1-column + notes
              </button>
            </div>
          </div>
        </div>

        <div className="tlToolbar">
          <label className="tlCheck">
            <input type="checkbox" checked={showExtraBox} onChange={(e) => setShowExtraBox(e.target.checked)} />
            <span>Include “Extra / Trade” checkbox</span>
          </label>
          <label className="tlCheck">
            <input type="checkbox" checked={showMovie} onChange={(e) => setShowMovie(e.target.checked)} />
            <span>Show movie &amp; wave</span>
          </label>
        </div>

        <div className="cvBtnRow" style={{ marginTop: 18 }}>
          <button type="button" className="cvBtn" onClick={() => window.print()}>
            🖨️ Print / Save as PDF ({filtered.length} figures)
          </button>
          {activeSeries && (
            <Link href={`/series/${activeSeries.slug}`} className="cvBtn cvBtnGhost">
              View digital checklist →
            </Link>
          )}
        </div>
      </section>

      <section className="tlPrintSheet" aria-label="Printable checklist preview">
        <header className="tlPrintHead">
          <div>
            <h2 className="tlPrintTitle">
              Disney Doorables — {activeSeries?.name}
              {wave !== "all" ? ` (${wave})` : ""} Checklist
            </h2>
            <p className="tlPrintSub">
              {filtered.length} figures
              {rarityFilter !== "all" ? ` · Filtered to ${rarityFilter}` : ""}
              {" · "}Free printable checklist from mydoorables.com (Adorable Vault)
            </p>
          </div>
          <div className="tlPrintCountBox">
            <span>Collected:</span>
            <strong>____ / {filtered.length}</strong>
          </div>
        </header>

        <div className="tlPrintLegend">
          <span>☐ Have</span>
          {showExtraBox && <span>☐ Extra / Trade</span>}
        </div>

        {groups.map((g) => (
          <div key={g.label} className="tlPrintGroup">
            <h3 className="tlPrintGroupTitle">
              {g.label} <span>({g.list.length})</span>
            </h3>
            <div className={columns === 2 ? "tlPrintGrid2" : "tlPrintGrid1"}>
              {g.list.map((f) => (
                <div key={f.id} className="tlPrintRow">
                  <span className="tlPrintBoxes" aria-hidden="true">
                    <span className="tlBox" />
                    {showExtraBox && <span className="tlBox" />}
                  </span>
                  <span className="tlPrintName">{f.name}</span>
                  {groupBy !== "rarity" && <span className="tlPrintMeta">{f.rarity}</span>}
                  {showMovie && (f.movie || (activeSeries && activeSeries.subcategories.length > 1 && f.sub)) && (
                    <span className="tlPrintMeta">
                      {[f.movie, activeSeries && activeSeries.subcategories.length > 1 ? f.sub : ""]
                        .filter(Boolean)
                        .join(" · ")}
                    </span>
                  )}
                  {columns === 1 && <span className="tlPrintNotes" aria-hidden="true" />}
                </div>
              ))}
            </div>
          </div>
        ))}
      </section>
    </>
  );
}
