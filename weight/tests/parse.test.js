import { test, eq, ok } from "./t.js";
import { parseSheet, num } from "../js/parse.js";
import { SAMPLE_VALUES, SAMPLE_TODAY } from "./sample.js";

const P = () => parseSheet(SAMPLE_VALUES, SAMPLE_TODAY);

test("parse_headers_by_text", () => {
  const swap = SAMPLE_VALUES.map(r => { const c = r.slice(); [c[2], c[5]] = [c[5], c[2]]; return c; });
  eq(parseSheet(swap, SAMPLE_TODAY).weeks.map(x => x.v), P().weeks.map(x => x.v));
});
test("parse_missing_week", () => { eq(P().weeks.find(x => x.w === 2).v, null); });
test("parse_partial_week", () => {
  const v = P().weeks.find(x => x.w === 3).v;
  eq(v.kg, null); eq(v.waist, 116); eq(v.bf, 29);
});
test("parse_future_rows_dropped", () => { eq(P().weeks.map(x => x.w), [0, 1, 2, 3, 4, 5, 6]); });
test("parse_comma_decimal", () => { eq(num("32,7"), 32.7); eq(num(" 131 "), 131); eq(num(""), null); eq(num(undefined), null); eq(num("abc"), null); eq(num("32.7%"), 32.7); eq(num("32,70 %"), 32.7); });
test("parse_pants", () => { eq(P().pants, [118, 112, 108]); });
test("parse_date", () => {
  const d = P().weeks.find(x => x.w === 0).date;
  eq([d.getFullYear(), d.getMonth(), d.getDate()], [2026, 0, 5]);
});
test("parse_values_mapped", () => {
  eq(P().weeks[0].v, { neck: 44, chest: 120, bicep: 40, waist: 120, hip: 122, thigh: 70, bf: 30.1, kg: 110 });
});
test("parse_no_header_throws", () => {
  let threw = false; try { parseSheet([["a", "b"]], SAMPLE_TODAY); } catch (e) { threw = /header/i.test(e.message); }
  ok(threw, "expected a header error");
});
