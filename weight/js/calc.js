// Changes, averages and derived metrics. d = -1: lower is better; +1: higher is better.
export const METRICS = [
  { k: "kg", n: "Weight", u: "kg", d: -1, p: 1 },
  { k: "waist", n: "Waist", u: "cm", d: -1, p: 0 },
  { k: "bf", n: "Body fat", u: "%", du: "pts", d: -1, p: 1 },
  { k: "neck", n: "Neck", u: "cm", d: -1, p: 0 },
  { k: "chest", n: "Chest", u: "cm", d: -1, p: 0 },
  { k: "bicep", n: "Biceps", u: "cm", d: 1, p: 0 },
  { k: "hip", n: "Hip", u: "cm", d: -1, p: 0 },
  { k: "thigh", n: "Thigh", u: "cm", d: -1, p: 0 },
  { k: "fat", n: "Fat mass", u: "kg", d: -1, p: 1 },
  { k: "lean", n: "Lean mass", u: "kg", d: 1, p: 1 },
];

export function withDerived(weeks) {
  return weeks.map(x => {
    if (!x.v) return x;
    const { kg, bf } = x.v;
    const fat = kg != null && bf != null ? kg * bf / 100 : null;
    return { ...x, v: { ...x.v, fat, lean: fat == null ? null : kg - fat } };
  });
}

const at = (weeks, w) => weeks.find(x => x.w === w);
const val = (weeks, w, k) => at(weeks, w)?.v?.[k] ?? null;

export function lastLogged(weeks, k) {
  for (let i = weeks.length - 1; i >= 0; i--) if (weeks[i].v?.[k] != null) return weeks[i];
  return null;
}

// Change vs the last earlier week that has this metric (missing weeks skipped).
export function delta(weeks, w, k) {
  const now = val(weeks, w, k);
  if (now == null) return null;
  const earlier = lastLogged(weeks.filter(x => x.w < w), k);
  return earlier ? now - earlier.v[k] : null;
}

// Mean of the logged values in weeks w-3..w; null when week w itself has no value,
// so the average line breaks at missing weeks like the raw line does.
export function avg4(weeks, w, k) {
  if (val(weeks, w, k) == null) return null;
  const v =weeks.filter(x => x.w > w - 4 && x.w <= w).map(x => x.v?.[k]).filter(x => x != null);
  return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null;
}

export function pctChange(a, b) {
  return a == null || b == null || a === 0 ? null : (b - a) / a * 100;
}

export function isGood(d, metric) {
  return d != null && d !== 0 && Math.sign(d) === metric.d;
}

// Meter from week-0 waist (empty) to 85 cm (full); toGo = cm left to 90.
export function waistMeter(weeks, [lo, hi]) {
  const first = weeks.find(x => x.v?.waist != null), last = lastLogged(weeks, "waist");
  if (!first || !last) return null;
  const start = first.v.waist, now = last.v.waist;
  const pct = Math.max(0, Math.min(100, (start - now) / ((start - lo) || 1) * 100));
  return { start, now, toGo: Math.max(0, +(now - hi).toFixed(1)), pct, week: last.w, date: last.date };
}
