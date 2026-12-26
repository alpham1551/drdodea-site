// A panel of nothing but words, one on each page: text(pts, { big, small, tone, seed, ring }) in layout.js.
// loud: speed lines, a jagged burst, thick shaded letters; it slams in. quiet: soft rings of dots, plain letters; it opens gently.
// It is painted once on its own sheet, fits any panel shape, and is read out to screen readers when it appears.
import { INK, rng, poly, halftone, lerp, clamp, smooth } from './art.js';

const LINE = [42, 38, 34], TIGHT = [30, 26]; // the small line, in page units: 34 is 13 px on a phone 393 px wide. TIGHT only where nothing else fits
const HIT = .12, OPEN = .95, EDGE = 16; // seconds until the slam lands and until the quiet panel is open; how far words stay from the frame
const pen = document.createElement('canvas').getContext('2d');
const font = (c, px, w, wide) => { c.font = `${w} ${wide ? 'expanded ' : ''}${px}px Anybody, sans-serif`; try { c.fontStretch = wide ? 'expanded' : 'normal'; } catch {} };
const long = (t, w, wide, each) => { font(pen, 100, w, wide); return (each ? [...t].reduce((a, l) => a + pen.measureText(l).width * .97, 0) : pen.measureText(t).width) / 100; }; // width at size 1
function broken(t, n) { // the most even way to break a sentence into n lines
  const w = t.split(' '), best = { len: 1e9, L: null }, go = (from, left, L) => { if (left === 1) { const all = [...L, w.slice(from).join(' ')], len = Math.max(...all.map(l => long(l, 800))); if (len < best.len) { best.len = len; best.L = all; } return; } for (let i = from + 1; i <= w.length - left + 1; i++) go(i, left - 1, [...L, w.slice(from, i).join(' ')]); };
  if (w.length >= n) go(0, n, []); return best.L;
}

// ---------- the drawing ----------
function speedLines(c, [x, y, w, h], cx, cy, r0, e, seed) { // wedges that point at the word
  const r = rng(seed), R = Math.hypot(w, h), n = 120; c.fillStyle = INK; c.beginPath();
  for (let i = 0; i < n; i++) { const a = i / n * 6.2832 + r() * .04, d = .006 + r() * .021, q = r0 * (.85 + r() * .75); c.moveTo(cx + Math.cos(a) * q * e, cy + Math.sin(a) * q); c.lineTo(cx + Math.cos(a - d) * R, cy + Math.sin(a - d) * R); c.lineTo(cx + Math.cos(a + d) * R, cy + Math.sin(a + d) * R); } c.fill();
}
function burst(cx, cy, rx, ry, seed, n = 13) { const r = rng(seed), p = []; for (let i = 0; i < n * 2; i++) { const a = i / n * Math.PI + (r() - .5) * .12, q = i % 2 ? .74 + r() * .08 : 1 + r() * .3; p.push([cx + Math.cos(a) * rx * q, cy + Math.sin(a) * ry * q]); } return poly(p); }
function word(c, text, cx, cy, px, seed) { // letters jump about and stand on a thick black side
  const r = rng(seed); font(c, px, 900, true); c.lineJoin = 'round'; const L = [...text], W = L.map(l => c.measureText(l).width * .97), T = W.reduce((a, b) => a + b, 0); let x = cx - T / 2;
  const G = L.map((l, i) => { const g = { l, x: x + W[i] / 2, y: cy + (r() - .5) * px * .16 + (i - (L.length - 1) / 2) * -px * .035, a: (r() - .5) * .2 }; x += W[i]; return g; }), each = f => G.forEach(g => { c.save(); c.translate(g.x, g.y); c.rotate(g.a); f(g.l); c.restore(); });
  const k = px * .13; c.strokeStyle = c.fillStyle = INK; c.lineWidth = px * .11; for (let i = 8; i >= 0; i--) each(l => { c.strokeText(l, k * i / 8, k * i / 8); }); c.fillStyle = '#fff'; each(l => c.fillText(l, 0, 0));
}
const DRAW = {
  loud(c, box, seed, { cx, cy, px, rows, wide, L, size, lh, top, sx }) {
    const [, , w, h] = box, ry = px * rows.length * .84, rx = Math.min(w * .43, px * wide * .62 + px * .25), b = burst(cx, cy, rx, ry, seed + 4); c.fillStyle = '#fff'; c.fillRect(...box); speedLines(c, box, cx, cy, ry * 1.08, Math.min(2.4, Math.max(.8, rx / ry * .78)), seed);
    c.save(); c.translate(px * .09, px * .1); c.fillStyle = INK; c.fill(b); c.restore(); c.fillStyle = '#fff'; c.fill(b); c.save(); c.clip(b); halftone(c, box, 11, .78, (u, v) => Math.max(0, v * .75 - .16), '#c9c6c2'); c.restore(); c.strokeStyle = INK; c.lineWidth = 6; c.lineJoin = 'miter'; c.stroke(b);
    rows.forEach((t, i) => word(c, t, cx, cy + (i - (rows.length - 1) / 2) * px * .98, px, seed + i));
    font(c, size, 800); const at = L.map((l, i) => [l, sx, top + (i + .5) * lh, c.measureText(l).width + size * 1.36, i % 2 ? -1 : 1]); c.fillStyle = INK; for (const [, x, y, m, s] of at) c.fill(poly([[x - m / 2 - 8 * s, y - lh * .5], [x + m / 2 + 6 * s, y - lh * .56], [x + m / 2 - 6 * s, y + lh * .5], [x - m / 2 + 4 * s, y + lh * .55]])); c.fillStyle = '#fff'; for (const [l, x, y] of at) c.fillText(l, x, y + 1);
  },
  quiet(c, box, seed, { cx, cy, px, rows, L, size, lh, top, sx }) {
    const [x, y, w, h] = box, R = Math.min(h, w * .8), paper = '#fffaf0'; c.fillStyle = paper; c.fillRect(...box); halftone(c, box, 14, .78, (u, v) => { const d = Math.hypot(x + u * w - cx, y + v * h - cy) / R; return Math.max(0, .5 - Math.abs((d * 2.6) % 1 - .5)) * Math.max(0, 1.1 - d * .62); }, '#f1b24a');
    c.lineJoin = 'round'; c.strokeStyle = paper; const put = (t, X, Y) => { c.fillStyle = INK; c.fillText(t, X, Y); }; font(c, px, 800, true); c.lineWidth = px * .34; const at = rows.map((t, i) => [t, cx, cy + (i - (rows.length - 1) / 2) * px]); at.forEach(q => c.strokeText(...q)); at.forEach(q => put(...q));
    font(c, size, 700); c.lineWidth = 18; const sm = L.map((l, i) => [l, sx, top + (i + .5) * lh]); sm.forEach(q => c.strokeText(...q)); sm.forEach(q => put(...q));
  },
};

// ---------- the panel ----------
export class Words {
  constructor(pts, { big, small = '', tone = 'loud', seed = 3, ring = null }) { // ring: a rim of paper in this colour, when it lies over another panel
    if (!big || !DRAW[tone]) throw Error(`text panel "${big}": it needs big and tone 'loud' or 'quiet'`);
    const X = pts.map(p => p[0]), Y = pts.map(p => p[1]); Object.assign(this, { pts, big, small, tone, seed, ring, path: poly(pts), x: Math.min(...X), y: Math.min(...Y), t: -1, k: 0, cv: null }); this.w = Math.max(...X) - this.x; this.h = Math.max(...Y) - this.y; // t: seconds since it appeared, -1 = not yet
  }
  get done() { return this.t >= (this.tone === 'loud' ? HIT : OPEN); } // it lies flat
  get read() { return (this.tone === 'loud' ? 1.2 : 2) + (this.big + this.small).length * .045; } // seconds to read it, when nothing comes after it on the page
  get said() { return this.small ? this.big + (/[.!?]$/.test(this.big) ? ' ' : '. ') + this.small : this.big; }
  room(y0, y1) { let a = Math.max(this.x, 0), b = Math.min(this.x + this.w, 1000); for (let i = 0; i <= 6; i++) { const y = lerp(y0, y1, i / 6), X = []; this.pts.forEach((p, j) => { const q = this.pts[(j + 1) % this.pts.length]; if ((p[1] <= y) !== (q[1] <= y)) X.push(p[0] + (y - p[1]) / (q[1] - p[1]) * (q[0] - p[0])); }); if (!X.length) return [0, 0]; a = Math.max(a, Math.min(...X)); b = Math.min(b, Math.max(...X)); } return [a + EDGE, b - EDGE]; } // how much width all of the heights y0 to y1 have
  plan() { // the largest word and the largest line under it that this shape can hold
    const loud = this.tone === 'loud', y0 = Math.max(this.y, 0), y1 = Math.min(this.y + this.h, 1480), h = y1 - y0, big = [[this.big]], cut = this.big.split(' '); if (cut.length === 2) big.push(cut); let best = null;
    const sizes = big.map(rows => ({ rows, wide: Math.max(...rows.map(r => long(r, loud ? 900 : 800, true, loud))) })), tries = this.small ? [...LINE, ...TIGHT].flatMap(size => [1, 2, 3, 4].map(n => ({ size, L: broken(this.small, n) }))).filter(q => q.L) : [{ size: LINE[0], L: [] }];
    for (const { size, L } of tries) {
      const lh = size * (loud ? 1.64 : 1.25), H = L.length * lh, W = Math.max(0, ...L.map(l => long(l, 800) * size)) + (loud ? size * 1.36 + 14 : 0); let top = y1, sx = 0;
      if (L.length) { let ok = false; const mid = clamp(this.x + this.w / 2, 0, 1000), high = loud ? 6 : 0; // as low as it fits: first under the middle of the panel, then wherever there is room
        for (const centred of [true, false]) { for (top = y1 - (loud ? 14 : h * .15) - H; top > y0 + h * .3; top -= 4) { const [a, b] = this.room(top - high, top + H + high); if (centred ? Math.min(mid - a, b - mid) * 2 >= W : b - a >= W) { ok = true; sx = centred ? mid : (a + b) / 2; break; } } if (ok) break; }
        if (!ok) continue; }
      for (const { rows, wide } of sizes) {
        const cap = h * (L.length ? .4 : .5), n = rows.length, cy = lerp(y0, top, loud ? .5 : L.length ? .54 : .5); let px = Math.min(cap, (top - y0) * .86 / n); const [l, r] = this.room(cy, cy), cx = (l + r) / 2;
        for (; px > 24; px *= .97) { const [a, b] = this.room(cy - px * n * .46, cy + px * n * .46); if (Math.min(cx - a, b - cx) * 2 >= px * (wide + (loud ? .3 : .1))) break; }
        const score = px + size * 3 - L.length * 25 - (size < LINE.at(-1) ? 150 : 0); if (px > 24 && (!best || score > best.score)) best = { score, rows, wide, px, cx, cy, L, size, lh, top, sx };
      }
    }
    if (!best) throw Error(`the panel is too small for "${this.big}" / "${this.small}"`); return best;
  }
  build(k) {
    if (this.k === k) return; this.k = k; const M = this.ring ? 18 : 4, ox = Math.floor((this.x - M) * k), oy = Math.floor((this.y - M) * k), cv = document.createElement('canvas'); cv.width = Math.ceil((this.w + 2 * M) * k) + 1; cv.height = Math.ceil((this.h + 2 * M) * k) + 1;
    const c = cv.getContext('2d'); c.setTransform(k, 0, 0, k, -ox, -oy); if (this.ring) { c.strokeStyle = this.ring; c.lineWidth = 30; c.stroke(this.path); } this.fit ||= this.plan(); c.textAlign = 'center'; c.textBaseline = 'middle'; c.save(); c.clip(this.path); DRAW[this.tone](c, [this.x, this.y, this.w, this.h], this.seed, this.fit); c.restore();
    c.strokeStyle = INK; c.lineWidth = 4.5; c.lineJoin = 'miter'; c.stroke(this.path); this.cv = { cv, x: ox / k, y: oy / k, w: cv.width / k, h: cv.height / k };
  }
  free() { this.k = 0; this.cv = null; }
  draw(c, k, calm) {
    if (this.t < 0) return; this.build(k); const { cv, x, y, w, h } = this.cv, put = () => c.drawImage(cv, x, y, w, h), { cx, cy } = this.fit; if (this.done && (!calm || this.t > .3)) return put();
    c.save(); if (calm) c.globalAlpha = clamp(this.t / .3); // no movement: it only fades in
    else if (this.tone === 'loud') { const q = this.t / HIT, s = 1 + .5 * (1 - q); c.globalAlpha = clamp(.25 + q); c.translate(cx, cy); c.rotate(-.05 * (1 - q)); c.scale(s, s); c.translate(-cx, -cy); }
    else { const q = this.t / OPEN; c.globalAlpha = smooth(q * 1.6); c.beginPath(); c.arc(cx, cy, Math.hypot(w, h) * lerp(.12, 1, 1 - (1 - q) ** 2), 0, 6.3); c.clip(); } // it opens from the word outwards
    put(); c.restore();
  }
  get jolt() { const t = this.t - HIT; if (this.tone !== 'loud' || t < 0 || t > .32) return [0, 0]; const a = 9 * (1 - t / .32) ** 2; return [a * .6 * Math.sin(t * 70), a * Math.cos(t * 58)]; } // how far the page is knocked aside, in page units
}

// ---------- for screen readers ----------
const log = () => { let v = document.getElementById('said'); if (!v) { v = document.createElement('div'); v.id = 'said'; v.setAttribute('role', 'log'); v.setAttribute('aria-live', 'polite'); v.setAttribute('aria-label', 'What is said'); document.body.append(v); } return v; };
export const tell = text => { const p = document.createElement('p'); p.textContent = text; const v = log(); v.append(p); while (v.children.length > 4) v.firstChild.remove(); };
export const openLog = () => log().replaceChildren(); // it must be on the page before the first words come
