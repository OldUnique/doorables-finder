"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type { ToolSeries } from "../../../lib/catalog";
import {
  chanceNextIsNew,
  chanceOfSpecific,
  expectedPulls,
  missingTarget,
  perFigureProbabilities,
  pullsForConfidence,
  type TierInput,
} from "../../../lib/tools/odds";

// Example weights for the "rarer tiers are packed less often" scenario.
// These are NOT official packing ratios (Just Play does not publish them); users can edit every value.
const EXAMPLE_WEIGHTS: Record<string, number> = {
  Common: 1,
  Rare: 0.5,
  "Super Rare": 0.35,
  "Ultra Rare": 0.25,
  "Special Edition": 0.1,
  "Limited Edition": 0.03,
};

const CHASE = ["Ultra Rare", "Super Rare", "Special Edition", "Limited Edition"];

type Goal = "all" | "core" | "custom";

const fmt = (n: number) => (isFinite(n) ? Math.round(n).toLocaleString("en-US") : "—");
const pct = (n: number) => `${(n * 100).toFixed(n < 0.1 ? 1 : 0)}%`;

export default function CompletionCalculator({ series }: { series: ToolSeries[] }) {
  const [key, setKey] = useState(series.find((s) => s.series === "Series 16")?.key || series[0]?.key || "");
  const [weighted, setWeighted] = useState(false);
  const [owned, setOwned] = useState<Record<string, number>>({});
  const [weights, setWeights] = useState<Record<string, number>>({});
  const [goal, setGoal] = useState<Goal>("all");
  const [custom, setCustom] = useState<Record<string, boolean>>({});
  const [perBox, setPerBox] = useState(2.5);
  const [price, setPrice] = useState("");
  const [boxesPlanned, setBoxesPlanned] = useState(10);

  // Allow deep links like /tools/completion-calculator?series=series-16
  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("series");
    if (!q) return;
    const hit = series.find((s) => s.key === q) || series.find((s) => s.slug === q);
    if (hit) setKey(hit.key);
  }, [series]);

  const current = series.find((s) => s.key === key) || series[0];

  useEffect(() => {
    setOwned({});
    setCustom({});
    setWeights({});
  }, [key]);

  const tiers: TierInput[] = useMemo(() => {
    if (!current) return [];
    return current.tiers.map((t) => {
      const isCore = !CHASE.includes(t.rarity);
      const inTarget = goal === "all" ? true : goal === "core" ? isCore : custom[t.rarity] ?? true;
      const w = weighted ? weights[t.rarity] ?? EXAMPLE_WEIGHTS[t.rarity] ?? 1 : 1;
      return {
        rarity: t.rarity,
        count: t.count,
        owned: Math.min(Math.max(owned[t.rarity] || 0, 0), t.count),
        weight: w,
        inTarget,
      };
    });
  }, [current, goal, custom, weighted, weights, owned]);

  const result = useMemo(() => {
    const missing = missingTarget(tiers);
    const expected = expectedPulls(tiers);
    const p50 = pullsForConfidence(tiers, 0.5);
    const p90 = pullsForConfidence(tiers, 0.9);
    const nextNew = chanceNextIsNew(tiers);
    const probs = perFigureProbabilities(tiers);
    return { missing, expected, p50, p90, nextNew, probs };
  }, [tiers]);

  if (!current) {
    return <p className="tlHint">The catalog is loading slowly right now. Please refresh in a minute.</p>;
  }

  const ownedTotal = tiers.reduce((a, t) => a + t.owned, 0);
  const box = perBox > 0 ? perBox : 1;
  const boxes = (n: number) => n / box;
  const priceNum = parseFloat(price);
  const cost = (n: number) => (priceNum > 0 && isFinite(n) ? `$${Math.round(boxes(n) * priceNum).toLocaleString("en-US")}` : null);
  const duplicates = isFinite(result.expected) ? Math.max(result.expected - result.missing, 0) : Infinity;
  const plannedPulls = boxesPlanned * box;

  const goalLabel =
    goal === "all" ? "the whole checklist" : goal === "core" ? "every figure below Ultra Rare" : "the tiers you ticked";

  const groups = [
    { label: "Main numbered series", items: series.filter((s) => s.group === "main") },
    { label: "Star Wars and Marvel", items: series.filter((s) => s.group === "starwars-marvel") },
    { label: "Themed blind-box lines", items: series.filter((s) => s.group === "lines") },
  ];

  return (
    <div>
      <section className="tlPanel" aria-labelledby="calc-step1">
        <h2 className="tlPanelTitle" id="calc-step1">1. Pick a series and your boxes</h2>
        <div className="tlGrid2">
          <label className="tlField">
            <span className="tlLabel">Series or wave</span>
            <select className="tlSelect" value={key} onChange={(e) => setKey(e.target.value)}>
              {groups.map((g) =>
                g.items.length ? (
                  <optgroup key={g.label} label={g.label}>
                    {g.items.map((s) => (
                      <option key={s.key} value={s.key}>
                        {`${s.name} (${s.count} figures)`}
                      </option>
                    ))}
                  </optgroup>
                ) : null
              )}
            </select>
          </label>
          <label className="tlField">
            <span className="tlLabel">Average figures per box</span>
            <input
              className="tlInput"
              type="number"
              inputMode="decimal"
              min={1}
              max={20}
              step={0.5}
              value={perBox}
              onChange={(e) => setPerBox(parseFloat(e.target.value) || 1)}
            />
            <div className="tlSeg" role="group" aria-label="Box size presets">
              {[
                { v: 2.5, l: "Mini Peek (2–3)" },
                { v: 1, l: "Single blind bag" },
                { v: 5, l: "5-figure pack" },
              ].map((o) => (
                <button key={o.l} type="button" className="tlSegBtn" aria-pressed={perBox === o.v} onClick={() => setPerBox(o.v)}>
                  {o.l}
                </button>
              ))}
            </div>
          </label>
          <label className="tlField">
            <span className="tlLabel">Price per box (optional)</span>
            <input
              className="tlInput"
              type="number"
              inputMode="decimal"
              min={0}
              step={0.01}
              placeholder="e.g. what you pay locally"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
            />
            <span className="tlHint">Enter what your store charges. We do not guess prices.</span>
          </label>
        </div>
        <p className="tlHint" style={{ marginTop: 10 }}>
          Box sizes vary by series and store, so check the front of your box for the figure count.{" "}
          <Link className="cvLink" href={`/series/${current.slug}`}>Open the {current.series} checklist →</Link>
        </p>
      </section>

      <section className="tlPanel" aria-labelledby="calc-step2">
        <h2 className="tlPanelTitle" id="calc-step2">2. What you already have</h2>
        <p className="tlHint">
          Enter how many <em>different</em> figures you own in each rarity tier. Duplicates do not count here.
        </p>
        <div className="tlSeg" style={{ marginTop: 12 }} role="group" aria-label="Goal">
          <button type="button" className="tlSegBtn" aria-pressed={goal === "all"} onClick={() => setGoal("all")}>Finish everything</button>
          <button type="button" className="tlSegBtn" aria-pressed={goal === "core"} onClick={() => setGoal("core")}>Skip the chase tiers</button>
          <button type="button" className="tlSegBtn" aria-pressed={goal === "custom"} onClick={() => setGoal("custom")}>Choose tiers</button>
        </div>
        <div style={{ overflowX: "auto" }}>
          <table className="tlTiers">
            <thead>
              <tr>
                <th>Tier</th>
                <th>Figures</th>
                <th>I own</th>
                {goal === "custom" && <th>Goal</th>}
                {weighted && <th>Weight</th>}
                <th>Chance per figure</th>
              </tr>
            </thead>
            <tbody>
              {tiers.map((t, i) => (
                <tr key={t.rarity}>
                  <td>{t.rarity}</td>
                  <td>{t.count}</td>
                  <td>
                    <input
                      className="tlInput"
                      type="number"
                      inputMode="numeric"
                      min={0}
                      max={t.count}
                      value={owned[t.rarity] ?? 0}
                      aria-label={`${t.rarity} figures owned`}
                      onChange={(e) => setOwned({ ...owned, [t.rarity]: parseInt(e.target.value, 10) || 0 })}
                    />
                  </td>
                  {goal === "custom" && (
                    <td>
                      <input
                        type="checkbox"
                        checked={custom[t.rarity] ?? true}
                        aria-label={`Include ${t.rarity} in goal`}
                        onChange={(e) => setCustom({ ...custom, [t.rarity]: e.target.checked })}
                      />
                    </td>
                  )}
                  {weighted && (
                    <td>
                      <input
                        className="tlInput"
                        type="number"
                        inputMode="decimal"
                        min={0.001}
                        step={0.05}
                        value={weights[t.rarity] ?? EXAMPLE_WEIGHTS[t.rarity] ?? 1}
                        aria-label={`${t.rarity} relative weight`}
                        onChange={(e) => setWeights({ ...weights, [t.rarity]: parseFloat(e.target.value) || 0.001 })}
                      />
                    </td>
                  )}
                  <td>{pct(result.probs[i] || 0)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="tlSeg" style={{ marginTop: 14 }} role="group" aria-label="Odds model">
          <button type="button" className="tlSegBtn" aria-pressed={!weighted} onClick={() => setWeighted(false)}>Equal odds (best case)</button>
          <button type="button" className="tlSegBtn" aria-pressed={weighted} onClick={() => setWeighted(true)}>Rarer tiers less often (example)</button>
        </div>
        <p className="tlHint" style={{ marginTop: 8 }}>
          {weighted
            ? "Weights are an editable example, not official ratios. Just Play does not publish packing odds. A weight of 0.25 means each figure in that tier turns up a quarter as often as a single Common."
            : "Equal odds treats every figure as equally likely. Real series pack rarer tiers less often, so treat this as the most optimistic answer."}
        </p>
      </section>

      <section className="tlPanel" aria-live="polite" aria-labelledby="calc-results">
        <h2 className="tlPanelTitle" id="calc-results">3. Your results</h2>
        <div className="tlBar" aria-hidden="true">
          <div className="tlBarFill" style={{ width: `${(ownedTotal / current.count) * 100}%` }} />
        </div>
        <p className="tlHint" style={{ marginTop: 6 }}>
          You own {ownedTotal} of {current.count} figures in {current.name}. Missing for your goal: {result.missing}.
        </p>
        {result.missing === 0 ? (
          <p className="tlSummary">🎉 You already have everything your goal needs. Time to trade those extras.</p>
        ) : (
          <>
            <div className="tlResults">
              <div className="tlResult">
                <strong>{fmt(result.expected)}</strong>
                <span>more figures on average to finish {goalLabel}</span>
              </div>
              <div className="tlResult">
                <strong>{fmt(boxes(result.expected))}</strong>
                <span>boxes at {box} figures per box{cost(result.expected) ? ` (about ${cost(result.expected)})` : ""}</span>
              </div>
              <div className="tlResult">
                <strong>{fmt(boxes(result.p50))}–{fmt(boxes(result.p90))}</strong>
                <span>boxes for a 50% to 90% chance of finishing</span>
              </div>
              <div className="tlResult">
                <strong>{pct(result.nextNew)}</strong>
                <span>chance your next figure is one you still need</span>
              </div>
              <div className="tlResult">
                <strong>{fmt(duplicates)}</strong>
                <span>duplicates you would likely end up with along the way</span>
              </div>
            </div>
            <p className="tlSummary">
              {result.nextNew >= 0.5
                ? `Opening boxes is still good value for you: about ${pct(result.nextNew)} of figures you pull right now should be new. Keep tracking, and once fewer than half of your pulls are new, start trading your extras instead of buying more boxes.`
                : `Most of what you open from here would be repeats. Trading your extras or buying the last few singles will almost certainly be cheaper than ${fmt(boxes(result.expected))} more boxes.`}
            </p>
          </>
        )}
      </section>

      <section className="tlPanel" aria-labelledby="calc-chase">
        <h2 className="tlPanelTitle" id="calc-chase">4. Chasing one specific figure</h2>
        <p className="tlHint">How likely is it that a set number of boxes contains one particular figure from each tier?</p>
        <label className="tlField" style={{ maxWidth: 260, marginTop: 12 }}>
          <span className="tlLabel">Boxes you plan to open</span>
          <input
            className="tlInput"
            type="number"
            inputMode="numeric"
            min={1}
            max={500}
            value={boxesPlanned}
            onChange={(e) => setBoxesPlanned(Math.max(parseInt(e.target.value, 10) || 1, 1))}
          />
        </label>
        <div className="tlResults">
          {tiers.map((t, i) => (
            <div key={t.rarity} className="tlResult">
              <strong>{pct(chanceOfSpecific(result.probs[i] || 0, plannedPulls))}</strong>
              <span>
                to find one particular {t.rarity} in {boxesPlanned} box{boxesPlanned === 1 ? "" : "es"} (on average 1 in{" "}
                {fmt(1 / (result.probs[i] || 1))} figures)
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
