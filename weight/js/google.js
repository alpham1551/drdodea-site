// Google sign-in (Identity Services token model) and a read-only Sheets API read.
// The access token lives only in this tab's sessionStorage and expires within the hour.
import { CLIENT_ID, SHEET_ID, TAB_ID, SCOPE } from "./config.js";

const KEY = "wd_token";
let pickAccount = false;   // after a wrong-account 403, make Google show the account chooser
export const nextPrompt = () => (pickAccount ? "select_account" : "");
const AUTH = ["NEED_SIGNIN", "NO_ACCESS", "DENIED", "CANCELLED", "POPUP", "GIS_NOT_LOADED", "NETWORK"];
export const isAuthError = code => AUTH.includes(code);
const store = () => { try { return globalThis.sessionStorage ?? null; } catch { return null; } };

export function readCache(s, now = Date.now()) {
  try { const t = JSON.parse(s.getItem(KEY) || "null"); return t && t.exp > now ? t.token : null; } catch { return null; }
}
export function writeCache(s, token, expiresIn, now = Date.now()) {
  try { s.setItem(KEY, JSON.stringify({ token, exp: now + (expiresIn - 60) * 1000 })); } catch { /* storage off: sign in each load */ }
}
export function clearCache(s = store()) { try { s?.removeItem(KEY); } catch { /* ignore */ } }

export function errorFor(status) {
  return status === 401 ? "NEED_SIGNIN" : status === 403 || status === 404 ? "NO_ACCESS" : "NETWORK";
}

// interactive:false → cached token or "NEED_SIGNIN". interactive:true must run inside a click handler (popup).
export function getToken({ interactive }) {
  const s = store(), cached = s && readCache(s);
  if (cached) return Promise.resolve(cached);
  if (!interactive) return Promise.reject(new Error("NEED_SIGNIN"));
  const g = globalThis.google?.accounts?.oauth2;
  if (!g) return Promise.reject(new Error("GIS_NOT_LOADED"));
  return new Promise((resolve, reject) => {
    const client = g.initTokenClient({
      client_id: CLIENT_ID,
      scope: SCOPE,
      callback: r => {
        if (r.error || !g.hasGrantedAllScopes(r, SCOPE)) return reject(new Error("DENIED"));
        if (s) writeCache(s, r.access_token, Number(r.expires_in) || 3600);
        pickAccount = false;
        resolve(r.access_token);
      },
      error_callback: e => reject(new Error(e?.type === "popup_closed" ? "CANCELLED" : "POPUP")),
    });
    client.requestAccessToken({ prompt: nextPrompt() });
  });
}

export function signOut() {
  const s = store(), t = s && readCache(s);
  clearCache(s);
  if (t) globalThis.google?.accounts?.oauth2?.revoke(t, () => {});
}

async function call(url, token, fetchFn) {
  let r;
  try { r = await fetchFn(url, { headers: { Authorization: `Bearer ${token}` } }); }
  catch { throw new Error("NETWORK"); }
  if (!r.ok) {
    const code = errorFor(r.status);
    if (code === "NEED_SIGNIN") clearCache();
    if (code === "NO_ACCESS") {   // wrong account: drop its token so the next click can pick another
      clearCache();
      pickAccount = true;
      globalThis.google?.accounts?.oauth2?.revoke(token, () => {});
    }
    throw new Error(code);
  }
  return r.json();
}

// Reads the tab by its fixed id, so renaming the tab doesn't break the page.
export async function fetchValues(token, fetchFn = globalThis.fetch.bind(globalThis)) {
  const base = `https://sheets.googleapis.com/v4/spreadsheets/${SHEET_ID}`;
  const meta = await call(`${base}?fields=sheets.properties(sheetId,title)`, token, fetchFn);
  const title = meta.sheets?.find(x => x.properties?.sheetId === TAB_ID)?.properties.title;
  if (!title) throw new Error("NO_TAB");
  const range = encodeURIComponent(`'${title.replace(/'/g, "''")}'!A1:Z400`);
  const data = await call(`${base}/values/${range}`, token, fetchFn);
  return data.values || [];
}
