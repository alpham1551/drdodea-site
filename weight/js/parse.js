// Turns the "Weight loss" tab (formatted values, ragged rows) into weeks.
// Columns are matched by the first word of their header, so inserting or
// moving columns in the sheet doesn't break the page.

const HEADERS = {
  week: "w", date: "date", neck: "neck", chest: "chest", bicep: "bicep", biceps: "bicep",
  waist: "waist", hip: "hip", tights: "thigh", thigh: "thigh", thighs: "thigh", bfp: "bf", kg: "kg",
};
export const MEASURED = ["neck", "chest", "bicep", "waist", "hip", "thigh", "bf", "kg"];

export function num(s) {
  if (s == null) return null;
  const t = String(s).trim().replace(/\s/g, "").replace(",", ".").replace(/%$/, "");
  if (t === "") return null;
  const n = Number(t);
  return Number.isFinite(n) ? n : null;
}

function date(s) {
  const m = /^(\d{1,2})[./-](\d{1,2})[./-](\d{4})$/.exec(String(s ?? "").trim());
  if (!m) return null;
  const d = new Date(+m[3], +m[2] - 1, +m[1]);
  return d.getDate() === +m[1] ? d : null;
}

function findHeader(values) {
  for (let r = 0; r < Math.min(values.length, 10); r++) {
    const col = {};
    (values[r] || []).forEach((c, i) => {
      const key = HEADERS[String(c).trim().toLowerCase().split(/[\s/]+/)[0]];
      if (key && !(key in col)) col[key] = i;
    });
    if ("date" in col && "kg" in col) return { row: r, col };
  }
  throw new Error("No header row with Date and KG found in the sheet");
}

function findPants(values) {
  for (let r = 0; r < values.length; r++) {
    const c = (values[r] || []).findIndex(x => String(x).trim().toUpperCase() === "PANTS GOALS");
    if (c < 0) continue;
    const out = [];
    for (let i = r + 1; i < values.length; i++) {
      const n = num(values[i]?.[c]);
      if (n == null) break;
      out.push(n);
    }
    return out;
  }
  return [];
}

export function parseSheet(values, today = new Date()) {
  const { row, col } = findHeader(values);
  const end = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const weeks = [];
  values.slice(row + 1).forEach((r, i) => {
    const d = date(r[col.date]);
    if (!d || d > end) return;
    const v = {};
    for (const k of MEASURED) v[k] = k in col ? num(r[col[k]]) : null;
    const logged = MEASURED.some(k => v[k] != null);
    const w = "w" in col ? num(r[col.w]) ?? i : i;
    weeks.push({ w, date: d, v: logged ? v : null });
  });
  weeks.sort((a, b) => a.w - b.w);
  return { weeks, pants: findPants(values) };
}
