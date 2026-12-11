// Coupon-collector math for blind-box series with rarity tiers.
// Every figure in a tier is assumed equally likely; tiers can be weighted relative to each other.
// Expected draws use the exact Poissonization identity
//   E[T] = ∫0^∞ (1 − Π_j (1 − e^{−p_j t})) dt
// where p_j is the chance a single figure pulled is figure j and the product runs over missing figures.

export type TierInput = {
  rarity: string;
  count: number; // figures in the tier
  owned: number; // distinct figures already owned in this tier
  weight: number; // relative pull weight per figure (1 = same as a Common)
  inTarget: boolean; // whether the goal needs this tier
};

export function perFigureProbabilities(tiers: TierInput[]) {
  const total = tiers.reduce((a, t) => a + t.count * Math.max(t.weight, 0), 0);
  return tiers.map((t) => (total > 0 ? Math.max(t.weight, 0) / total : 0));
}

function logOneMinusExp(x: number) {
  // log(1 - e^{-x}) for x > 0, stable for small and large x
  return x < 0.693 ? Math.log(-Math.expm1(-x)) : Math.log1p(-Math.exp(-x));
}

// Probability (Poisson approximation) that all missing target figures have appeared within t pulls.
export function completionProbability(tiers: TierInput[], t: number) {
  if (t <= 0) return missingTarget(tiers) === 0 ? 1 : 0;
  const p = perFigureProbabilities(tiers);
  let log = 0;
  tiers.forEach((tier, i) => {
    const m = tier.inTarget ? Math.max(tier.count - tier.owned, 0) : 0;
    if (!m) return;
    if (p[i] <= 0) log = -Infinity;
    else log += m * logOneMinusExp(p[i] * t);
  });
  return Math.exp(log);
}

export function missingTarget(tiers: TierInput[]) {
  return tiers.reduce((a, t) => a + (t.inTarget ? Math.max(t.count - t.owned, 0) : 0), 0);
}

// Expected number of additional figures to pull until every missing target figure has been found.
export function expectedPulls(tiers: TierInput[]) {
  const missing = missingTarget(tiers);
  if (missing === 0) return 0;
  const p = perFigureProbabilities(tiers);
  let pMin = Infinity;
  tiers.forEach((t, i) => {
    if (t.inTarget && t.count - t.owned > 0) pMin = Math.min(pMin, p[i]);
  });
  if (!isFinite(pMin) || pMin <= 0) return Infinity;
  const upper = (Math.log(missing) + 30) / pMin;
  const steps = 6000; // even, for Simpson's rule
  const h = upper / steps;
  const f = (t: number) => 1 - completionProbability(tiers, t);
  let sum = f(0) + f(upper);
  for (let k = 1; k < steps; k++) sum += f(k * h) * (k % 2 ? 4 : 2);
  return (sum * h) / 3;
}

// Smallest number of pulls with at least the given chance of completing the goal.
export function pullsForConfidence(tiers: TierInput[], confidence: number) {
  if (missingTarget(tiers) === 0) return 0;
  let lo = 0;
  let hi = 1;
  while (completionProbability(tiers, hi) < confidence) {
    hi *= 2;
    if (hi > 1e8) return Infinity;
  }
  while (hi - lo > 1) {
    const mid = Math.floor((lo + hi) / 2);
    if (completionProbability(tiers, mid) >= confidence) hi = mid;
    else lo = mid;
  }
  return hi;
}

// Chance that the very next figure pulled is one you still need for the goal.
export function chanceNextIsNew(tiers: TierInput[]) {
  const p = perFigureProbabilities(tiers);
  return tiers.reduce((a, t, i) => a + (t.inTarget ? Math.max(t.count - t.owned, 0) * p[i] : 0), 0);
}

// Exact chance of pulling one specific figure at least once in n pulls.
export function chanceOfSpecific(p: number, n: number) {
  if (p <= 0 || n <= 0) return 0;
  return 1 - Math.pow(1 - p, n);
}

export function harmonicCompletion(n: number) {
  let h = 0;
  for (let k = 1; k <= n; k++) h += 1 / k;
  return n * h;
}
