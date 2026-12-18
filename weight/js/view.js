// Draws the approved views: tiles (1B), trend (2A), change % bars (3C), waist meter (7A) + pants goals.
// Colours 4B (green toward goal, red away, arrows always); gaps for missing weeks (6A).
import { METRICS, lastLogged, delta, avg4, pctChange, isGood, waistMeter } from "./calc.js";
import { GOAL_BAND } from "./config.js";

const $ = id => document.getElementById(id);
const met = k => METRICS.find(m => m.k === k);
export const fd = d => `${String(d.getDate()).padStart(2, "0")}.${String(d.getMonth() + 1).padStart(2, "0")}.${d.getFullYear()}`;
const fmt = (x, m) => (x == null ? "–" : x.toFixed(m.p));

const prefs = (() => { try { return JSON.parse(localStorage.getItem("wd_view") || "{}"); } catch { return {}; } })();
const st = { metric: prefs.metric || "kg", range: prefs.range || "26", wa: null, wb: null };
const savePrefs = () => { try { localStorage.setItem("wd_view", JSON.stringify({ metric: st.metric, range: st.range })); } catch { /* ignore */ } };

let W = [], PANTS = [], LOG = [];
const val = (w, k) => W.find(x => x.w === w)?.v?.[k] ?? null;
const series = (k, from) => W.filter(x => x.w >= from).map(x => [x.w, x.v?.[k] ?? null]);

function chg(d, m, pct) {
  if (d == null) return '<span class="d" style="color:var(--mute)">–</span>';
  const r = +d.toFixed(m.p + (pct ? 1 : 0)), zero = r === 0;
  const c = zero ? "var(--mute)" : isGood(d, m) ? "var(--green)" : "var(--red)";
  const arrow = zero ? "■" : d < 0 ? "▼" : "▲";
  const unit = pct ? "%" : (m.du || m.u) ? " " + (m.du || m.u) : "";
  return `<span class="d" style="color:${c}">${arrow} ${r > 0 ? "+" : r < 0 ? "−" : ""}${Math.abs(r).toFixed(pct ? 1 : m.p)}${unit}</span>`;
}
const colour = (d, m) => (isGood(d, m) ? "var(--green)" : "var(--red)");

function ticks(a, b, n = 4) {
  const r = b - a || 1, s0 = r / n, p = 10 ** Math.floor(Math.log10(s0));
  const step = [1, 2, 2.5, 5, 10].map(x => x * p).find(x => x >= s0);
  const t = [];
  for (let v = Math.floor(a / step) * step; v <= Math.ceil(b / step) * step + 1e-9; v += step) t.push(+v.toFixed(6));
  return t;
}

const draws = [];
function chart(box, o) {
  box.innerHTML = '<svg></svg><div class="tip"></div>';
  const svg = box.firstChild, tip = box.lastChild;
  const draw = () => {
    const Wd = box.clientWidth || 600, H = o.h || 300, m = { l: o.axis === false ? 4 : 46, r: o.r ?? 70, t: 12, b: o.axis === false ? 4 : 28 };
    const ys = o.series.flatMap(s => s.pts.map(p => p[1]).filter(v => v != null));
    if (!ys.length) { svg.innerHTML = ""; return; }
    const tk = ticks(Math.min(...ys), Math.max(...ys)), y0 = tk[0], y1 = tk.at(-1);
    const x0 = o.xs[0], x1 = o.xs[1];
    const X = i => m.l + (i - x0) / ((x1 - x0) || 1) * (Wd - m.l - m.r);
    const Y = v => m.t + (1 - (v - y0) / ((y1 - y0) || 1)) * (H - m.t - m.b);
    let g = "";
    if (o.axis !== false) {
      g += tk.map(v => `<line x1="${m.l}" x2="${Wd - m.r}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)"/><text x="${m.l - 8}" y="${Y(v) + 4}" text-anchor="end">${v}</text>`).join("");
      const step = Math.max(1, Math.ceil((x1 - x0) / ((Wd - m.l - m.r) / 56)));
      for (let i = x0; i <= x1; i += step) g += `<text x="${X(i)}" y="${H - 8}" text-anchor="middle">W${i}</text>`;
    }
    for (const s of o.series) {
      let d = "", pen = false, last = null;
      for (const [i, v] of s.pts) {
        if (v == null) { pen = false; continue; }
        d += (pen ? "L" : "M") + X(i).toFixed(1) + " " + Y(v).toFixed(1); pen = true; last = [i, v];
      }
      g += `<path d="${d}" fill="none" stroke="${s.c}" stroke-width="${s.w || 2}" stroke-linejoin="round" stroke-linecap="round"/>`;
      if (s.dots) s.pts.forEach(([i, v]) => { if (v != null) g += `<circle cx="${X(i)}" cy="${Y(v)}" r="4" fill="${s.c}" stroke="var(--bg)" stroke-width="2"/>`; });
      if (s.label && last) g += `<circle cx="${X(last[0])}" cy="${Y(last[1])}" r="5" fill="${s.c}" stroke="var(--bg)" stroke-width="2"/><text x="${X(last[0]) + 9}" y="${Y(last[1]) + 4}" style="fill:var(--ink);font-weight:600">${s.label}</text>`;
    }
    g += `<line class="cx" y1="${m.t}" y2="${H - m.b}" stroke="var(--ink)" stroke-width="1" visibility="hidden"/><rect x="${m.l}" y="0" width="${Math.max(0, Wd - m.l - m.r)}" height="${H}" fill="transparent"/>`;
    svg.setAttribute("viewBox", `0 0 ${Wd} ${H}`); svg.setAttribute("height", H); svg.innerHTML = g;
    const cx = svg.querySelector(".cx");
    svg.onpointermove = e => {
      const r = svg.getBoundingClientRect(), px = e.clientX - r.left;
      const i = Math.max(x0, Math.min(x1, Math.round(x0 + (px - m.l) / (Wd - m.l - m.r) * (x1 - x0))));
      cx.setAttribute("x1", X(i)); cx.setAttribute("x2", X(i)); cx.setAttribute("visibility", "visible");
      tip.innerHTML = o.tip(i); tip.style.display = "block";
      tip.style.left = Math.min(Wd - tip.offsetWidth, Math.max(0, X(i) + 12)) + "px"; tip.style.top = "8px";
    };
    svg.onpointerleave = () => { cx.setAttribute("visibility", "hidden"); tip.style.display = "none"; };
  };
  draws.push(draw); draw();
}
const ro = new ResizeObserver(() => draws.forEach(f => f()));
ro.observe(document.body);

function tiles() {
  $("tiles").innerHTML = ["kg", "waist", "bf", "hip"].map(k => {
    const m = met(k), x = lastLogged(W, k);
    if (!x) return `<div class="tile"><div class="lbl">${m.n}</div><div class="big">–</div></div>`;
    return `<div class="tile"><div class="lbl">${m.n}</div><div class="big">${fmt(x.v[k], m)} <span class="note">${m.u}</span></div>${chg(delta(W, x.w, k), m)} <span class="note">vs previous · W${x.w}, ${fd(x.date)}</span><div class="chart" id="sp_${k}" title="Last 12 logged weeks"></div></div>`;
  }).join("");
  ["kg", "waist", "bf", "hip"].forEach(k => {
    const box = $("sp_" + k);
    // Sparkline = last 12 logged values, joined: a shape cue, not a calendar (the trend chart keeps the gaps).
    const pts = W.filter(x => x.v?.[k] != null).slice(-12).map(x => [x.w, x.v[k]]);
    if (box && pts.length > 1) chart(box, { h: 56, r: 8, axis: false, xs: [pts[0][0], pts.at(-1)[0]], series: [{ pts, c: "var(--blue)" }], tip: i => `W${i}: <b>${fmt(val(i, k), met(k))}</b>` });
  });
}

function trend() {
  const last = W.at(-1).w, first = W[0].w;
  const from = st.range === "all" ? first : Math.max(first, last - (+st.range) + 1);
  $("range").innerHTML = [["8", "8 weeks"], ["12", "12 weeks"], ["26", "26 weeks"], ["all", "All"]].map(([v, t]) => `<button type="button" data-r="${v}" aria-pressed="${st.range === v}">${t}</button>`).join("");
  $("metrics").innerHTML = METRICS.map(x => `<button type="button" data-m="${x.k}" aria-pressed="${x.k === st.metric}">${x.n}</button>`).join("");
  const m = met(st.metric), raw = series(m.k, from), avg = raw.map(([i]) => [i, avg4(W, i, m.k)]);
  const lastAvg = avg.filter(p => p[1] != null).at(-1);
  chart($("trend"), {
    xs: [from, last],
    series: [{ pts: raw, c: "var(--grey)", w: 1, dots: true }, { pts: avg, c: "var(--blue)", w: 2.5, label: lastAvg ? fmt(lastAvg[1], m) + " " + m.u : "" }],
    tip: i => {
      const x = W.find(y => y.w === i);
      return `<b>Week ${i}</b> · ${x ? fd(x.date) : ""}<br>${m.n}: <b>${fmt(val(i, m.k), m)} ${m.u}</b><br>${chg(delta(W, i, m.k), m)}<br>4-wk avg: ${fmt(avg4(W, i, m.k), m)}`;
    },
  });
}

function bars() {
  const opts = LOG.map(x => `<option value="${x.w}">Week ${x.w} · ${fd(x.date)}</option>`).join("");
  $("wa").innerHTML = opts; $("wb").innerHTML = opts;
  $("wa").value = st.wa; $("wb").value = st.wb;
  const latest = LOG.at(-1).w;
  const back4 = [...LOG].reverse().find(x => x.w <= latest - 4) || LOG[0];
  const quick = [["Previous week", LOG.at(-2)?.w ?? latest], ["4 weeks ago", back4.w], ["Week " + LOG[0].w, LOG[0].w]];
  $("quick").innerHTML = quick.map(([t, w]) => `<button type="button" data-w="${w}" aria-pressed="${st.wa === w && st.wb === latest}">${t} → latest</button>`).join("");
  const rows = METRICS.map(m => ({ m, p: pctChange(val(st.wa, m.k), val(st.wb, m.k)) }));
  const mx = Math.max(...rows.map(r => Math.abs(r.p || 0))) || 1;
  $("bars").innerHTML = rows.map(r => {
    const w = r.p == null ? 0 : Math.abs(r.p) / mx * 50;
    return `<div class="dv"><div class="lbl">${r.m.n}</div><div class="tr"><div class="bar" style="background:${colour(r.p, r.m)};width:${w}%;${r.p < 0 ? "right:50%" : "left:50%"}"></div></div><div style="text-align:right">${chg(r.p, r.m, true)}</div></div>`;
  }).join("") + `<p class="note">Bars left of the line went down, right went up. Week ${st.wa} → week ${st.wb}. A dash means one of the two weeks has no value.</p>`;
}

function goal() {
  const g = waistMeter(W, GOAL_BAND);
  if (!g) { $("goal").innerHTML = '<p class="note">No waist values yet.</p>'; return; }
  const [lo, hi] = GOAL_BAND, pos = v => Math.max(0, Math.min(100, (g.start - v) / ((g.start - lo) || 1) * 100));
  $("goal").innerHTML = `<div class="big" style="font-size:clamp(36px,5vw,56px)">${g.toGo} cm <span style="color:var(--blue)">to ${hi}</span></div>
    <div class="meter" role="img" aria-label="Waist ${g.now} cm, start ${g.start} cm, goal ${lo} to ${hi} cm"><div class="fill" style="width:${g.pct}%"></div><div class="band2" style="left:${pos(hi)}%;width:${pos(lo) - pos(hi)}%"></div></div>
    <div class="mscale"><span>Start ${g.start} cm</span><span>Now ${g.now} cm (W${g.week}, ${fd(g.date)})</span><span>Goal ${lo}–${hi} cm</span></div>
    ${PANTS.length ? `<div class="pants"><span class="lbl" style="border:0;padding:4px 0">Pants goals</span>${PANTS.map(p => `<span>${p}</span>`).join("")}</div>` : ""}`;
}

function all() { draws.length = 0; tiles(); trend(); bars(); goal(); savePrefs(); }

let wired = false;
export function render(weeks, pants) {
  W = weeks; PANTS = pants; LOG = W.filter(x => x.v);
  if (!LOG.length) return;
  if (!LOG.some(x => x.w === st.wb)) st.wb = LOG.at(-1).w;
  if (!LOG.some(x => x.w === st.wa)) st.wa = (LOG.at(-2) || LOG.at(-1)).w;
  if (!met(st.metric)) st.metric = "kg";
  all();
  if (wired) return;
  wired = true;
  document.addEventListener("click", e => {
    const b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.m) { st.metric = b.dataset.m; all(); }
    else if (b.dataset.r) { st.range = b.dataset.r; all(); }
    else if (b.dataset.w != null) { st.wa = +b.dataset.w; st.wb = LOG.at(-1).w; all(); }
  });
  $("wa").addEventListener("change", e => { st.wa = +e.target.value; all(); });
  $("wb").addEventListener("change", e => { st.wb = +e.target.value; all(); });
}
