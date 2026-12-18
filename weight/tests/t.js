// Tiny test runner that works in the browser and in cjs (SpiderMonkey).
const cases = [];
export function test(name, fn) { cases.push([name, fn]); }
export function eq(a, b, msg = "") {
  const A = JSON.stringify(a), B = JSON.stringify(b);
  if (A !== B) throw new Error(`${msg} expected ${B}, got ${A}`);
}
export function ok(c, msg = "") { if (!c) throw new Error(msg || "not ok"); }
export function near(a, b, tol = 1e-9, msg = "") {
  if (a == null || Math.abs(a - b) > tol) throw new Error(`${msg} expected ≈${b}, got ${a}`);
}
export async function run() {
  const fails = [];
  for (const [n, f] of cases) { try { await f(); } catch (e) { fails.push(`${n}: ${e.message}`); } }
  return { pass: cases.length - fails.length, fail: fails.length, fails };
}
