// How a page is put together: rows of panels, the shape of the ground, and the steps from a list of definitions to panels he can walk through.
import { INK, lerp, clamp } from './art.js';
import { Scene } from './scene.js';
import { Words } from './lettering.js';
import './war.js'; // adds the palettes of the war

const G = 8, sin = Math.sin;
// a row: top line y0(left) y1(right), bottom line y2 y3, cut lines [xTop, xBottom]
export function row(x0, x1, y0, y1, y2, y3, cuts = []) {
  const T = x => lerp(y0, y1, (x - x0) / (x1 - x0)), B = x => lerp(y2, y3, (x - x0) / (x1 - x0)), L = [[x0 - G, x0 - G], ...cuts, [x1 + G, x1 + G]], out = [];
  for (let i = 0; i < L.length - 1; i++) { const [a, b] = L[i], [c, d] = L[i + 1]; out.push([[a + G, T(a + G)], [c - G, T(c - G)], [d - G, B(d - G)], [b + G, B(b + G)]]); }
  return out;
}
export const flat = (v, a = .015, f = 6, p = 0) => t => v - a * sin(t * f + p);
export const slope = (a, b, w = .012, f = 7) => t => lerp(a, b, t) - w * sin(t * f); // left height, right height
export const stairs = (a, b, n, t0 = .12, t1 = .9) => t => { const q = clamp((t - t0) / (t1 - t0)); return lerp(a, b, a > b ? (q <= 0 ? 0 : Math.ceil(q * n) / n) : Math.floor(q * n) / n); };
// a hill of its own colour that things can stand on: returns [canvas, its height at x]
export const hill = (S, f, d, par) => { const y = x => S.Y(f((x - S.x) / S.w)), p = new Path2D(); p.moveTo(S.x - 40, S.Y(1.1)); for (let t = -.08; t <= 1.081; t += .01) p.lineTo(S.X(t), S.Y(f(t))); p.lineTo(S.x + S.w + 40, S.Y(1.1)); p.closePath(); return [S.far([p, S.Y(f(.5)) - 20, S.Y(1)], d, par), y]; };
// panel(palette, ground sound, what is heard, ground line, draw, options). He is HERO tall in every panel, so a panel says nothing about his size. Options, read by main.js and scene.js: ride board alight float, mood { fear, hunch }, pace, end, moments, gust, fall, wakes
export const panel = (pal, surf, amb, g, draw, more) => ({ pal, surf, amb, g, draw, ...more });
const scene = (def, pts, seed) => { const S = new Scene(def, pts, seed); S.B = { x: S.x, y: S.y, w: S.w, h: S.h }; return S; };
export const board = (def, seed) => scene(def, [[-6, -6], [1006, -6], [1006, 1486], [-6, 1486]], seed); // the cover and the back: one panel as large as the page
// a panel of words, put in a page's panel list between the others: panels: [r[0], text(r[1], { big: 'RUN!', small: '...', tone: 'loud' }), r[2]], defs: [the two others]. It has no entry in defs.
// He never walks in it. It appears by itself when he leaves the panel before it (after a panel with fall: when he slips) and stays; as the first one it appears with the page, as the last one the page waits a moment so it can be read
export const text = (pts, words) => ({ pts, words });
export const book = defs => defs.map((p, i) => {
  const scenes = [], texts = [], n = p.panels.filter(q => !q.words).length; if (n !== p.defs.length || !n) throw Error(`page ${i + 1}: ${n} panels to walk in, but ${p.defs.length} defs`);
  p.panels.forEach((q, j) => { const seed = i * 40 + j * 7 + 1; if (q.words) texts.push(Object.assign(new Words(q.pts, { seed, ...q.words }), { at: scenes.length })); else scenes.push(scene(p.defs[scenes.length], q, seed)); }); // at: how many panels come before it
  return { paper: p.paper, line: INK, scenes, texts };
});
