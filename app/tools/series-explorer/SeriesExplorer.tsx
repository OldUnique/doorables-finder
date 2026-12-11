"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { SeriesGroup, ToolSeries } from "../../../lib/catalog";
import { harmonicCompletion } from "../../../lib/tools/odds";

const CHASE = new Set(["Ultra Rare", "Super Rare", "Special Edition", "Limited Edition"]);
const GROUPS: { id: SeriesGroup | "all"; label: string }[] = [
  { id: "all", label: "Everything" },
  { id: "main", label: "Main series" },
  { id: "starwars-marvel", label: "Star Wars & Marvel" },
  { id: "lines", label: "Themed lines" },
  { id: "sets", label: "Fixed sets" },
];
const GROUP_SHORT: Record<SeriesGroup, string> = {
  main: "Main",
  "starwars-marvel": "SW / Marvel",
  lines: "Line",
  sets: "Set",
};

type Row = ToolSeries & { chase: number; chaseShare: number; photoShare: number; toFinish: number; le: number; se: number };
type SortKey = "name" | "count" | "chase" | "chaseShare" | "movieCount" | "photoShare" | "toFinish";

export default function SeriesExplorer({ series }: { series: ToolSeries[] }) {
  const [group, setGroup] = useState<SeriesGroup | "all">("all");
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<SortKey>("count");
  const [desc, setDesc] = useState(true);

  const rows: Row[] = useMemo(
    () =>
      series.map((s) => {
        const chase = s.tiers.filter((t) => CHASE.has(t.rarity)).reduce((a, t) => a + t.count, 0);
        return {
          ...s,
          chase,
          le: s.tiers.find((t) => t.rarity === "Limited Edition")?.count || 0,
          se: s.tiers.find((t) => t.rarity === "Special Edition")?.count || 0,
          chaseShare: s.count ? chase / s.count : 0,
          photoShare: s.count ? s.photos / s.count : 0,
          toFinish: s.blind ? harmonicCompletion(s.count) : 0,
        };
      }),
    [series]
  );

  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const list = rows.filter(
      (r) => (group === "all" || r.group === group) && (!needle || r.name.toLowerCase().includes(needle))
    );
    return list.sort((a, b) => {
      const av = a[sort];
      const bv = b[sort];
      const cmp = typeof av === "string" ? av.localeCompare(String(bv)) : (av as number) - (bv as number);
      return desc ? -cmp : cmp;
    });
  }, [rows, group, q, sort, desc]);

  const totals = useMemo(() => {
    const figures = shown.reduce((a, r) => a + r.count, 0);
    const chase = shown.reduce((a, r) => a + r.chase, 0);
    const photos = shown.reduce((a, r) => a + r.photos, 0);
    return { figures, chase, photos };
  }, [shown]);

  function head(key: SortKey, label: string, num = true) {
    const active = sort === key;
    return (
      <th className={num ? "num" : undefined} aria-sort={active ? (desc ? "descending" : "ascending") : "none"}>
        <button
          type="button"
          className="tlSortBtn"
          onClick={() => {
            if (active) setDesc(!desc);
            else {
              setSort(key);
              setDesc(key !== "name");
            }
          }}
        >
          {label} {active ? (desc ? "↓" : "↑") : ""}
        </button>
      </th>
    );
  }

  return (
    <section className="tlPanel">
      <div className="tlGrid2" style={{ marginTop: 0 }}>
        <label className="tlField">
          <span className="tlLabel">Search</span>
          <input className="tlInput" type="search" placeholder="e.g. Star Wars, Easter, Series 12" value={q} onChange={(e) => setQ(e.target.value)} />
        </label>
        <div className="tlField">
          <span className="tlLabel">Show</span>
          <div className="tlSeg" role="group" aria-label="Filter by type">
            {GROUPS.map((g) => (
              <button key={g.id} type="button" className="tlSegBtn" aria-pressed={group === g.id} onClick={() => setGroup(g.id)}>
                {g.label}
              </button>
            ))}
          </div>
        </div>
      </div>
      <p className="tlHint" style={{ marginTop: 12 }}>
        Showing {shown.length} series and waves · {totals.figures.toLocaleString("en-US")} figures ·{" "}
        {totals.chase.toLocaleString("en-US")} chase figures (Ultra Rare or rarer) · {totals.photos.toLocaleString("en-US")} verified photos.
        Tap a column to sort.
      </p>
      <div className="tlScroll">
        <table className="cvTable">
          <thead>
            <tr>
              {head("name", "Series", false)}
              <th>Type</th>
              {head("count", "Figures")}
              {head("chase", "Chase")}
              {head("chaseShare", "Chase %")}
              {head("movieCount", "Movies")}
              {head("toFinish", "Pulls to finish*")}
              {head("photoShare", "Photos")}
            </tr>
          </thead>
          <tbody>
            {shown.map((r) => (
              <tr key={r.key}>
                <td>
                  <Link href={`/series/${r.slug}`}>{r.name}</Link>
                  {(r.le > 0 || r.se > 0) && (
                    <div style={{ fontSize: 12, color: "rgba(255,255,255,0.65)", marginTop: 2 }}>
                      {[r.se ? `${r.se} SE` : "", r.le ? `${r.le} LE` : ""].filter(Boolean).join(" · ")}
                    </div>
                  )}
                </td>
                <td><span className="tlTag">{GROUP_SHORT[r.group]}</span></td>
                <td className="num">{r.count}</td>
                <td className="num">{r.chase || "–"}</td>
                <td className="num">{r.chase ? `${Math.round(r.chaseShare * 100)}%` : "–"}</td>
                <td className="num">{r.movieCount || "–"}</td>
                <td className="num">
                  {r.blind ? (
                    <Link href={`/tools/completion-calculator?series=${r.key}`} title="Open in the completion calculator">
                      {Math.round(r.toFinish)}
                    </Link>
                  ) : (
                    "fixed set"
                  )}
                </td>
                <td className="num">{Math.round(r.photoShare * 100)}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="tlHint" style={{ marginTop: 10 }}>
        * Average figures needed to finish from zero if every figure were equally likely (the best case). Tap a number to
        open that series in the completion calculator with your own collection.
      </p>
    </section>
  );
}
