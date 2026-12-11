import Link from "next/link";
import {
  SERIES_GROUP_LABELS,
  rarityRank,
  type CatalogFigure,
  type SeriesGroup,
  type SeriesSummary,
} from "../lib/catalog";

const fmt = (n: number) => n.toLocaleString("en-US");

export function RarityTable({ figures }: { figures: CatalogFigure[] }) {
  if (!figures.length) return null;
  const counts = new Map<string, number>();
  for (const f of figures) counts.set(f.rarity, (counts.get(f.rarity) || 0) + 1);
  const rows = Array.from(counts, ([rarity, count]) => ({ rarity, count })).sort(
    (a, b) => rarityRank(a.rarity) - rarityRank(b.rarity)
  );
  const total = figures.length;

  return (
    <div className="cvTableWrap">
      <table className="cvTable">
        <thead>
          <tr>
            <th>Rarity label</th>
            <th className="num">Figures</th>
            <th className="num">Share</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.rarity}>
              <td>{r.rarity}</td>
              <td className="num">{fmt(r.count)}</td>
              <td className="num">{((r.count / total) * 100).toFixed(1)}%</td>
            </tr>
          ))}
          <tr>
            <td>
              <strong>All figures in the catalog</strong>
            </td>
            <td className="num">{fmt(total)}</td>
            <td className="num">100%</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}

const GROUP_ORDER: SeriesGroup[] = ["main", "starwars-marvel", "lines", "sets"];

export function SeriesTable({ series }: { series: SeriesSummary[] }) {
  if (!series.length) {
    return (
      <p>
        The live list is temporarily unavailable. You can still browse every series on the <Link href="/series">series page</Link>.
      </p>
    );
  }
  return (
    <>
      {GROUP_ORDER.map((group) => {
        const rows = series.filter((s) => s.group === group);
        if (!rows.length) return null;
        const label = SERIES_GROUP_LABELS[group];
        return (
          <section key={group}>
            <h3 className="cvGroupTitle">{label.title}</h3>
            <p className="cvGroupText">{label.text}</p>
            <div className="cvTableWrap">
              <table className="cvTable">
                <thead>
                  <tr>
                    <th>Series or set</th>
                    <th>Theme / waves</th>
                    <th className="num">Figures</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((s) => (
                    <tr key={s.slug}>
                      <td>
                        <Link href={`/series/${s.slug}`}>{s.name}</Link>
                      </td>
                      <td>{s.subcategories.slice(0, 3).join(", ") || "—"}</td>
                      <td className="num">{fmt(s.count)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        );
      })}
    </>
  );
}

function harmonic(n: number) {
  let h = 0;
  for (let k = 1; k <= n; k++) h += 1 / k;
  return n * h;
}

function seriesSlugOf(name: string) {
  return name
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const mainOnly = (series: SeriesSummary[]) => series.filter((s) => s.group === "main");
const tierCount = (s: SeriesSummary, rarity: string) => s.rarityCounts.find((r) => r.rarity === rarity)?.count || 0;

// Main numbered series with theme, size and chase counts (used by the series timeline guide).
export function MainSeriesTable({ series }: { series: SeriesSummary[] }) {
  const rows = mainOnly(series);
  if (!rows.length) {
    return (
      <p>
        The live table is temporarily unavailable. You can still browse every series on the <Link href="/series">series page</Link>.
      </p>
    );
  }
  return (
    <div className="cvTableWrap">
      <table className="cvTable">
        <thead>
          <tr>
            <th>Series</th>
            <th>Theme</th>
            <th className="num">Figures</th>
            <th className="num">Ultra Rare</th>
            <th className="num">Special Ed.</th>
            <th className="num">Limited Ed.</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((s) => (
            <tr key={s.slug}>
              <td><Link href={`/series/${s.slug}`}>{s.name}</Link></td>
              <td>{s.subcategories.length === 1 ? s.subcategories[0] : "–"}</td>
              <td className="num">{s.count}</td>
              <td className="num">{tierCount(s, "Ultra Rare") || "–"}</td>
              <td className="num">{tierCount(s, "Special Edition") || "–"}</td>
              <td className="num">{tierCount(s, "Limited Edition") || "–"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// Equal-odds completion estimates for each main series (used by the completion math guide).
export function CompletionTable({ series }: { series: SeriesSummary[] }) {
  const rows = mainOnly(series);
  if (!rows.length) return null;
  return (
    <div className="cvTableWrap">
      <table className="cvTable">
        <thead>
          <tr>
            <th>Series</th>
            <th className="num">Figures</th>
            <th className="num">Pulls to finish*</th>
            <th className="num">Per figure</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((s) => {
            const e = harmonic(s.count);
            return (
              <tr key={s.slug}>
                <td>
                  <Link href={`/tools/completion-calculator?series=${s.slug}`}>{s.name}</Link>
                </td>
                <td className="num">{s.count}</td>
                <td className="num">{fmt(Math.round(e))}</td>
                <td className="num">{(e / s.count).toFixed(1)}×</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p style={{ fontSize: 13, color: "rgba(255,255,255,0.7)", margin: "8px 14px 12px" }}>
        * Average figures needed from zero if every figure were equally likely, the best case. Tap a series to open it in the
        calculator.
      </p>
    </div>
  );
}

// A series checklist grouped by rarity tier, rarest first (used by series spotlight guides).
export function SeriesTierList({ figures, series }: { figures: CatalogFigure[]; series: string }) {
  const list = figures.filter((f) => f.series === series);
  if (!list.length) return null;
  const tiers = Array.from(new Set(list.map((f) => f.rarity))).sort((a, b) => rarityRank(b) - rarityRank(a));
  return (
    <div className="cvTableWrap">
      <table className="cvTable">
        <thead>
          <tr>
            <th>Rarity</th>
            <th className="num">Count</th>
            <th>Figures (movie)</th>
          </tr>
        </thead>
        <tbody>
          {tiers.map((t) => {
            const figs = list.filter((f) => f.rarity === t).sort((a, b) => a.name.localeCompare(b.name));
            return (
              <tr key={t}>
                <td style={{ whiteSpace: "nowrap" }}>{t}</td>
                <td className="num">{figs.length}</td>
                <td style={{ overflowWrap: "anywhere" }}>
                  {figs.map((f) => (f.movie ? `${f.name} (${f.movie})` : f.name)).join(", ")}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p style={{ fontSize: 13, color: "rgba(255,255,255,0.7)", margin: "8px 14px 12px" }}>
        Live from the catalog. <Link href={`/series/${seriesSlugOf(series)}`}>See the full {series} checklist →</Link>
      </p>
    </div>
  );
}
