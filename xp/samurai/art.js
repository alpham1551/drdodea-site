// Shared drawing tools: colours, printed dots, landscape shapes. Units are page units (page = 1000 x 1480).
export const PAGE = { w: 1000, h: 1480 };
export const INK = '#0b0b0d';
export function rng(seed) {
  let a = seed * 7919 + 13;
  return () => { a = a + 0x6d2b79f5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
export const lerp = (a, b, t) => a + (b - a) * t;
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const smooth = t => { t = clamp(t); return t * t * (3 - 2 * t); };
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
export const mix = (a, b, t) => { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(clamp(lerp(v, B[i], t), 0, 255)).toString(16).padStart(2, '0')).join(''); };
export const alpha = (h, a) => `rgba(${hex(h).join(',')},${a})`;
export const poly = pts => { const p = new Path2D(); pts.forEach(([x, y], i) => i ? p.lineTo(x, y) : p.moveTo(x, y)); p.closePath(); return p; };

// sky top, sky bottom, far, near, light (sun, lines), glow
export const PAL = {
  reed: ['#8cc6a0', '#eef0c0', '#74b28c', '#2f6b5c', '#fbf5cf', '#f2b04a'],
  ember: ['#ee7a3a', '#fcd389', '#dd6a3c', '#84303a', '#fff0c4', '#fff0a0'],
  leaf: ['#6fb488', '#dcecb4', '#58a07c', '#24594c', '#f8f1c4', '#ffd873'],
  coral: ['#ec8672', '#fde3bd', '#dc7567', '#8b3a4a', '#fff1d2', '#ff9f3f'],
  plum: ['#43357a', '#e08f92', '#81568c', '#3b2b5b', '#ffe9c4', '#ff9d5c'],
  wine: ['#b8323a', '#f3a16a', '#a02c40', '#541b33', '#ffe9c0', '#ffbe5a'],
  snow: ['#8aa3cf', '#eef1f3', '#b7c5df', '#5b6d9c', '#ffffff', '#ffc27e'],
  frost: ['#6b7fb8', '#f3dde0', '#a3add2', '#4a5588', '#fffaf0', '#ffab6b'],
};

export function halftone(c, box, step, ang, f, color) {
  const [x0, y0, w, h] = box, cx = x0 + w / 2, cy = y0 + h / 2, R = Math.hypot(w, h) / 2, ca = Math.cos(ang), sa = Math.sin(ang);
  c.fillStyle = color; c.beginPath();
  for (let u = -R; u < R; u += step) for (let v = -R; v < R; v += step) {
    const x = cx + u * ca - v * sa, y = cy + u * sa + v * ca;
    if (x < x0 - step || x > x0 + w + step || y < y0 - step || y > y0 + h + step) continue;
    const r = f((x - x0) / w, (y - y0) / h) * step * .72;
    if (r > .4) { c.moveTo(x + r, y); c.arc(x, y, r, 0, 6.3); }
  }
  c.fill();
}
// a limb or trunk that narrows along a smooth line
export function taper(c, pts, w0, w1, n = 18) {
  const L = [], R = [], m = pts.length - 1, q = t => { const k = Math.min(m - 1, Math.floor(t * m)), u = t * m - k, g = j => pts[clamp(j, 0, m)], a = g(k - 1), b = g(k), d = g(k + 1), e = g(k + 2);
    return [0, 1].map(z => .5 * (2 * b[z] + (d[z] - a[z]) * u + (2 * a[z] - 5 * b[z] + 4 * d[z] - e[z]) * u * u + (3 * b[z] - a[z] - 3 * d[z] + e[z]) * u * u * u)); };
  for (let k = 0; k <= n; k++) { const t = k / n, p = q(t), o = q(Math.min(1, t + .01)), b = q(Math.max(0, t - .01)), a = Math.atan2(o[1] - b[1], o[0] - b[0]), w = lerp(w0, w1, t) / 2;
    L.push([p[0] - Math.sin(a) * w, p[1] + Math.cos(a) * w]); R.unshift([p[0] + Math.sin(a) * w, p[1] - Math.cos(a) * w]); }
  c.fill(poly([...L, ...R]));
}

// ---- landscape outlines. Each returns [path, top, bottom] for Scene.far() ----
// B is a box {x,y,w,h}; heights are parts of B.h
export function karst(B, seed, n, base, hMin, hMax, wide = 1) {
  const r = rng(seed), p = new Path2D(), by = B.y + base * B.h; let top = 1e9;
  for (let k = 0; k < n; k++) {
    const cx = B.x + (k + r() * .8) / n * B.w, w = Math.min(B.w / n, B.h * .42) * lerp(.55, 1.05, r()) * wide, h = B.h * lerp(hMin, hMax, r()), y = by - h, s = r() * .3 - .15; top = Math.min(top, y);
    p.moveTo(cx - w * .75, by + 40); p.lineTo(cx - w * .5, by - h * .35); p.lineTo(cx - w * .42, by - h * .62); p.lineTo(cx - w * (.24 - s), y + h * .08); p.lineTo(cx + w * s, y);
    p.lineTo(cx + w * (.26 + s), y + h * .11); p.lineTo(cx + w * .36, by - h * .55); p.lineTo(cx + w * .52, by - h * .3); p.lineTo(cx + w * .8, by + 40); p.closePath();
  }
  return [p, top, by + 20];
}
export function ridge(B, seed, base, amp, waves = 2) { // long folded hills
  const r = rng(seed), a = r() * 6, b = r() * 6, p = new Path2D(); let top = 1e9; p.moveTo(B.x - 40, B.y + B.h * 1.1);
  for (let t = -.08; t <= 1.081; t += .02) { const y = B.y + B.h * (base - amp * (.5 + .35 * Math.sin(t * waves * 3 + a) + .15 * Math.sin(t * waves * 7 + b))); top = Math.min(top, y); p.lineTo(B.x + t * B.w, y); }
  p.lineTo(B.x + B.w + 40, B.y + B.h * 1.1); p.closePath(); return [p, top, B.y + B.h];
}
export function peaks(B, seed, n, base, hMin, hMax) { // sharp mountains
  const r = rng(seed), p = new Path2D(), by = B.y + base * B.h; let top = 1e9;
  for (let k = 0; k < n; k++) { const cx = B.x + (k + .2 + r() * .7) / n * B.w, h = B.h * lerp(hMin, hMax, r()), w = h * lerp(.75, 1.1, r()), y = by - h; top = Math.min(top, y);
    p.moveTo(cx - w, by + 30); p.lineTo(cx - w * .52, by - h * .42); p.lineTo(cx - w * .4, by - h * .47); p.lineTo(cx - w * .05, y); p.lineTo(cx + w * .1, y + h * .1); p.lineTo(cx + w * .3, y + h * .38); p.lineTo(cx + w * .46, y + h * .45); p.lineTo(cx + w, by + 30); p.closePath(); }
  return [p, top, by + 20];
}
export function firs(B, seed, base, h, n) { // line of conifers
  const r = rng(seed), p = new Path2D(), by = B.y + base * B.h; let top = 1e9;
  for (let k = 0; k < n; k++) { const x = B.x + (k + r()) / n * B.w, H = B.h * h * lerp(.55, 1.1, r()), w = H * .2, y = by - H; top = Math.min(top, y);
    p.moveTo(x, y); for (let j = 1; j <= 4; j++) { p.lineTo(x + w * j / 4, y + H * j / 4.4); p.lineTo(x + w * j / 6.5, y + H * j / 4.4 - H * .03); } p.lineTo(x + w * .12, by + 30); p.lineTo(x - w * .12, by + 30);
    for (let j = 4; j >= 1; j--) { p.lineTo(x - w * j / 6.5, y + H * j / 4.4 - H * .03); p.lineTo(x - w * j / 4, y + H * j / 4.4); } p.closePath(); }
  p.rect(B.x - 40, by, B.w + 80, B.h); return [p, top, by + 20];
}
export function cloudSea(B, seed, base, r0, n) { // flat-bottomed heaps of cloud
  const r = rng(seed), p = new Path2D(), by = B.y + base * B.h; let top = 1e9;
  for (let k = 0; k <= n; k++) { const x = B.x + (k + r() * .7 - .3) / n * B.w, R = B.h * r0 * lerp(.55, 1.25, r()), y = by + R * .25; top = Math.min(top, y - R); p.moveTo(x + R, y); p.arc(x, y, R, 0, 6.3); }
  p.rect(B.x - 40, by, B.w + 80, B.h); return [p, top, by + B.h * .3];
}
function pagoda(x, y, s, tiers) {
  const p = new Path2D();
  for (let k = 0; k < tiers; k++) {
    const w = s * (1 - k * .15), h = s * .3, yb = y - k * s * .42, ry = yb - h;
    p.rect(x - w * .27, ry, w * .54, h + 1);
    p.moveTo(x - w * .62, ry - s * .015); p.quadraticCurveTo(x - w * .4, ry + s * .035, x, ry + s * .035); p.quadraticCurveTo(x + w * .4, ry + s * .035, x + w * .62, ry - s * .015);
    p.quadraticCurveTo(x + w * .36, ry - s * .05, x + w * .22, ry - s * .15); p.lineTo(x - w * .22, ry - s * .15); p.quadraticCurveTo(x - w * .36, ry - s * .05, x - w * .62, ry - s * .015); p.closePath();
  }
  const ty = y - (tiers - 1) * s * .42 - s * .44; p.rect(x - s * .012, ty - s * .32, s * .024, s * .34);
  for (const [d, r] of [[.1, .035], [.19, .025]]) { p.moveTo(x + s * r, ty - s * d); p.arc(x, ty - s * d, s * r, 0, 6.3); }
  return p;
}
export function hall(x, y, w, h = w * .34) { // temple hall with one great roof
  const p = new Path2D(), ry = y - h; p.rect(x - w * .36, ry, w * .72, h + 2);
  p.moveTo(x - w * .56, ry + w * .03); p.quadraticCurveTo(x - w * .36, ry - w * .02, x - w * .26, ry - w * .2); p.lineTo(x + w * .26, ry - w * .2); p.quadraticCurveTo(x + w * .36, ry - w * .02, x + w * .56, ry + w * .03); p.quadraticCurveTo(x, ry - w * .015, x - w * .56, ry + w * .03); p.closePath();
  p.moveTo(x - w * .3, ry - w * .225); p.quadraticCurveTo(x, ry - w * .195, x + w * .3, ry - w * .225); p.lineTo(x + w * .26, ry - w * .185); p.lineTo(x - w * .26, ry - w * .185); p.closePath(); return p;
}
export function castle(x, y, s) { // stone base, stacked roofs
  const p = new Path2D(); p.moveTo(x - s * .85, y); p.quadraticCurveTo(x - s * .62, y - s * .2, x - s * .58, y - s * .4); p.lineTo(x + s * .58, y - s * .4); p.quadraticCurveTo(x + s * .62, y - s * .2, x + s * .85, y); p.closePath(); p.addPath(pagoda(x, y - s * .38, s, 3)); return p;
}

// ---- black things that stand on the ground ----
const PINES = [ // trunk, branches, pads [x, y, width]
  { t: [[0, -.06], [.07, .22], [-.06, .45], [.1, .68], [.28, .86]], b: [[[-.04, .42], [-.2, .53], [-.36, .55]], [[.04, .6], [.3, .6], [.52, .66]]], p: [[.3, .87, .27], [-.38, .55, .2], [.55, .66, .22], [.02, .74, .17], [.38, .98, .16]] },
  { t: [[0, -.06], [.05, .28], [-.03, .56], [.03, .98]], b: [[[.02, .38], [-.16, .44], [-.32, .47]], [[0, .54], [.16, .6], [.32, .62]], [[-.02, .7], [-.12, .77], [-.22, .78]]], p: [[-.34, .47, .24], [.34, .62, .23], [-.22, .78, .2], [.16, .85, .17], [.02, 1, .16]] },
  { t: [[0, -.06], [-.06, .2], [.08, .44], [.38, .6], [.74, .66]], b: [[[-.01, .32], [-.14, .42], [-.24, .43]], [[.2, .52], [.24, .66], [.2, .76]]], p: [[.78, .67, .23], [.5, .72, .2], [.2, .78, .24], [-.26, .43, .17]] },
  { t: [[0, -.06], [-.05, .2], [.06, .4], [-.08, .64], [-.2, .84]], b: [[[.04, .36], [.2, .54], [.3, .76]], [[.14, .47], [.34, .5], [.5, .49]]], p: [[-.22, .85, .25], [.3, .77, .2], [.52, .5, .19], [.02, .97, .17], [-.36, .66, .14]] },
];
export function pine(c, x, y, s, dir, seed, v = 0) {
  c.fillStyle = INK; const r = rng(seed), P = ([a, b]) => [x + a * s * dir, y - b * s], T = PINES[v];
  taper(c, T.t.map(P), s * .12, s * .025, 30); for (const q of T.b) taper(c, q.map(P), s * .05, s * .013);
  for (const [a, b, w] of T.p) { const [px, py] = P([a, b]), n = 9, e = t => Math.max(0, Math.sin(Math.PI * t)) ** .7 * w * s * .42, xx = t => px + lerp(-1, 1, t) * w * s; c.beginPath(); c.moveTo(px - w * s, py);
    for (let k = 0; k < n; k++) c.quadraticCurveTo(xx((k + .5) / n), py - e((k + .5) / n) - s * .045 * (1 + r() * .6), xx((k + 1) / n), py - e((k + 1) / n));
    c.quadraticCurveTo(px, py + w * s * .16, px - w * s, py); c.fill(); }
}
export function torii(c, x, y, s, g) { // each post reaches the ground under it
  c.fillStyle = INK; for (const m of [-1, 1]) { const q = g ? Math.max(y, g(x + m * s * .34) + 6, g(x + m * s * .26) + 6) : y + 4; c.fill(poly([[x + m * s * .34, q], [x + m * s * .3, y - s * .8], [x + m * s * .235, y - s * .8], [x + m * s * .265, q]])); }
  c.fillRect(x - s * .4, y - s * .64, s * .8, s * .055); c.fillRect(x - s * .025, y - s * .8, s * .05, s * .18);
  c.beginPath(); c.moveTo(x - s * .55, y - s * .93); c.quadraticCurveTo(x, y - s * .81, x + s * .55, y - s * .93); c.lineTo(x + s * .49, y - s * .79); c.quadraticCurveTo(x, y - s * .74, x - s * .49, y - s * .79); c.closePath(); c.fill();
}
export function rock(c, x, y, w, h, seed = 1, col = INK) { const r = rng(seed); c.fillStyle = col; c.fill(poly([[x - w / 2, y + 8], [x - w * .44, y - h * (.4 + r() * .2)], [x - w * .2, y - h * (.8 + r() * .1)], [x + w * .08, y - h], [x + w * .3, y - h * (.6 + r() * .2)], [x + w * .5, y + 8]])); }
