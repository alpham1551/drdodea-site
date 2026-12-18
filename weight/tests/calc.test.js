import { test, eq, ok, near } from "./t.js";
import { parseSheet } from "../js/parse.js";
import { METRICS, withDerived, lastLogged, delta, avg4, pctChange, isGood, waistMeter } from "../js/calc.js";
import { SAMPLE_VALUES, SAMPLE_TODAY } from "./sample.js";

const W = () => withDerived(parseSheet(SAMPLE_VALUES, SAMPLE_TODAY).weeks);
const m = k => METRICS.find(x => x.k === k);

test("metrics_list", () => {
  eq(METRICS.map(x => x.k), ["kg", "waist", "bf", "neck", "chest", "bicep", "hip", "thigh", "fat", "lean"]);
  eq(METRICS.filter(x => x.d === 1).map(x => x.k), ["bicep", "lean"]);
});
test("derived_fat_lean", () => {
  const v = W()[0].v; near(v.fat, 110 * 30.1 / 100, 1e-9); near(v.lean, 110 - 110 * 0.301, 1e-9);
});
test("derived_null_when_kg_missing", () => {
  const v = W().find(x => x.w === 3).v; eq(v.fat, null); eq(v.lean, null); eq(v.waist, 116);
});
test("last_logged", () => {
  eq(lastLogged(W(), "kg").w, 5); eq(lastLogged(W(), "waist").w, 5); eq(lastLogged([], "kg"), null);
});
test("delta_skips_missing_week", () => {
  eq(delta(W(), 3, "waist"), 116 - 118);   // week 2 empty → compares with week 1
  eq(delta(W(), 4, "kg"), 106 - 108);      // week 3 has no kg → week 1
  eq(delta(W(), 0, "kg"), null);
  eq(delta(W(), 2, "kg"), null);           // missing week itself
});
test("avg4_ignores_nulls", () => {
  near(avg4(W(), 1, "kg"), (110 + 108) / 2);
  near(avg4(W(), 5, "waist"), (116 + 115 + 114) / 3);   // weeks 2..5, week 2 empty
  near(avg4(W(), 5, "kg"), (106 + 105) / 2);           // weeks 2..5: kg only in 4 and 5
});
test("avg4_null_on_unlogged_week", () => {
  eq(avg4(W(), 2, "kg"), null);   // week 2 missing → no average point (line breaks, 6A)
  eq(avg4(W(), 3, "kg"), null);   // week 3 has no kg
  eq(avg4(W(), 6, "kg"), null);   // week 6 missing, even though weeks 4–5 have kg
});
test("pct_change_sign", () => {
  near(pctChange(110, 105), -100 * 5 / 110); eq(pctChange(null, 1), null); eq(pctChange(0, 1), null);
});
test("bicep_up_is_good", () => {
  ok(isGood(1, m("bicep"))); ok(!isGood(-1, m("bicep"))); ok(isGood(-1, m("waist"))); ok(isGood(2, m("lean"))); ok(!isGood(0, m("kg")));
});
test("meter_to_go", () => {
  const g = waistMeter(W(), [85, 90]);
  eq([g.start, g.now, g.toGo], [120, 114, 24]);
  near(g.pct, (120 - 114) / (120 - 85) * 100);
});
test("meter_to_go_rounded", () => {
  const ws = [{ w: 0, date: new Date(2026, 0, 5), v: { waist: 120.4 } }, { w: 1, date: new Date(2026, 0, 12), v: { waist: 116.3 } }];
  eq(waistMeter(ws, [85, 90]).toGo, 26.3);
});
