import { parseSheet } from "./parse.js";
import { withDerived } from "./calc.js";
import { getToken, fetchValues, signOut, isAuthError } from "./google.js";
import { render, fd } from "./view.js";

const $ = id => document.getElementById(id);
const MSG = {
  NO_ACCESS: "This Google account can't open Life Excel. Sign in with the account that owns it.",
  NETWORK: "Couldn't reach Google. Check the connection and try again.",
  NO_TAB: "The weight tab (id 1636840777) wasn't found in Life Excel.",
  DENIED: "Read access to the sheet wasn't granted. Sign in again and allow it.",
  CANCELLED: "The sign-in window was closed.",
  POPUP: "The sign-in window was blocked. Allow pop-ups for this site and try again.",
  GIS_NOT_LOADED: "Google sign-in didn't load. Allow accounts.google.com in your blocker and reload.",
  EMPTY: "The sheet has no logged weeks yet.",
};
// Local check with real numbers: only on localhost, only with ?fixture, file is git-ignored.
const fixture = ["localhost", "127.0.0.1"].includes(location.hostname) && new URLSearchParams(location.search).has("fixture");

function showAuth(code) {
  $("app").hidden = true;
  $("auth").hidden = false;
  $("err").textContent = code && code !== "NEED_SIGNIN" ? MSG[code] || `Something went wrong (${code}).` : "";
  $("status").textContent = "Private · sign in to load your data";
}

async function load(interactive) {
  $("status").textContent = "Loading from your sheet…";
  try {
    const values = fixture
      ? (await import("../tests/local-fixture.js")).VALUES
      : await fetchValues(await getToken({ interactive }));
    const { weeks, pants } = parseSheet(values);
    const W = withDerived(weeks), logged = W.filter(x => x.v);
    if (!logged.length) throw new Error("EMPTY");
    $("auth").hidden = true;
    $("app").hidden = false;
    render(W, pants);
    const t = new Date();
    $("status").textContent = `${logged.length} logged weeks · last log ${fd(logged.at(-1).date)} · read at ${String(t.getHours()).padStart(2, "0")}:${String(t.getMinutes()).padStart(2, "0")}${fixture ? " · LOCAL FIXTURE" : ""}`;
  } catch (e) {
    if (isAuthError(e.message)) return showAuth(e.message);
    // Data or page problem, not access: say so and keep any dashboard already on screen.
    $("auth").hidden = true;
    $("status").textContent = `Couldn't read the sheet: ${MSG[e.message] || e.message}. Fix the sheet or reload the page.`;
  }
}

$("signin").addEventListener("click", () => load(true));
$("reload").addEventListener("click", () => load(true));
$("signout").addEventListener("click", () => { signOut(); showAuth(); });
load(false);
