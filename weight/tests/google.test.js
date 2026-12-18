import { test, eq } from "./t.js";
import { readCache, writeCache, errorFor, fetchValues } from "../js/google.js";

const mem = () => { const m = {}; return { getItem: k => m[k] ?? null, setItem: (k, v) => { m[k] = v; }, removeItem: k => { delete m[k]; } }; };
const res = (status, body) => ({ ok: status >= 200 && status < 300, status, json: async () => body });
const err = async p => { try { await p; return "no error"; } catch (e) { return e.message; } };
const META = { sheets: [{ properties: { sheetId: 1, title: "Other" } }, { properties: { sheetId: 1636840777, title: "Weight loss" } }] };

test("cache_roundtrip_and_expiry", () => {
  const s = mem();
  writeCache(s, "tok", 3600, 0);
  eq(readCache(s, 1000), "tok");
  eq(readCache(s, (3600 - 60) * 1000 + 1), null);   // expires 60 s early
  eq(readCache(mem(), 0), null);
});
test("error_codes", () => { eq([errorFor(401), errorFor(403), errorFor(404), errorFor(500)], ["NEED_SIGNIN", "NO_ACCESS", "NO_ACCESS", "NETWORK"]); });
test("fetch_maps_tab_id_to_title", async () => {
  const urls = [];
  const f = async (u, o) => { urls.push([u, o.headers.Authorization]); return urls.length === 1 ? res(200, META) : res(200, { values: [["a"]] }); };
  eq(await fetchValues("T", f), [["a"]]);
  eq(urls[1][0].includes(encodeURIComponent("'Weight loss'!A1:Z400")), true);
  eq(urls[0][1], "Bearer T");
});
test("fetch_401_needs_signin", async () => { eq(await err(fetchValues("T", async () => res(401, {}))), "NEED_SIGNIN"); });
test("fetch_403_no_access", async () => { eq(await err(fetchValues("T", async () => res(403, {}))), "NO_ACCESS"); });
test("fetch_missing_tab", async () => { eq(await err(fetchValues("T", async () => res(200, { sheets: [] }))), "NO_TAB"); });
test("fetch_network_down", async () => { eq(await err(fetchValues("T", async () => { throw new TypeError("Failed to fetch"); })), "NETWORK"); });
test("fetch_empty_values", async () => {
  let n = 0; eq(await fetchValues("T", async () => (++n === 1 ? res(200, META) : res(200, {}))), []);
});
import { nextPrompt, isAuthError } from "../js/google.js";
test("no_access_clears_token_and_forces_account_pick", async () => {
  globalThis.sessionStorage = mem();
  writeCache(globalThis.sessionStorage, "wrong-account", 3600);
  eq(await err(fetchValues("wrong-account", async () => res(403, {}))), "NO_ACCESS");
  eq(readCache(globalThis.sessionStorage), null);
  eq(nextPrompt(), "select_account");
  delete globalThis.sessionStorage;
});
test("auth_vs_data_errors", () => {
  eq(["NEED_SIGNIN", "NO_ACCESS", "DENIED", "CANCELLED", "POPUP", "GIS_NOT_LOADED", "NETWORK"].map(isAuthError), [true, true, true, true, true, true, true]);
  eq(["EMPTY", "NO_TAB", "No header row with Date and KG found in the sheet", "x is undefined"].map(isAuthError), [false, false, false, false]);
});
