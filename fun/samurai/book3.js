// Pages 8 to 10: he wakes, walks up through the evening, and is let in. After the waterfall there is only forward.
// 8 the shore, the burned wood, a far patrol, the first green   9 lamps that light as he passes, the war far behind him   10 the temple, only peace
import { INK, rng, lerp, clamp, smooth, mix, alpha, poly, taper, ridge, firs, peaks, cloudSea, hall, pine, rock, torii } from './art.js';
import { row, panel, text, flat, slope, stairs, hill } from './layout.js';
import { gust } from './scene.js';
import * as K from './danger.js';
import { ashSky, ashFall, burnedHouse, burningTown, embers, kabuto, spear } from './war.js';

const { sin, cos, PI, max, min, abs } = Math, TAU = PI * 2, calm = matchMedia('(prefers-reduced-motion: reduce)');
const near = (w, x, r) => w.here && abs(w.x - x) < w.h * r;
const soft = (c, x, y, R, col, a) => { if (a <= .01) return; const g = c.createRadialGradient(x, y, 0, x, y, R); g.addColorStop(0, alpha(col, a)); g.addColorStop(.35, alpha(col, a * .45)); g.addColorStop(1, alpha(col, 0)); c.fillStyle = g; c.fillRect(x - R, y - R, R * 2, R * 2); };
const lattice = (c, x, y, w, h, nx, ny, col, lw) => { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); for (let k = 0; k <= nx; k++) { c.moveTo(x + w * k / nx, y); c.lineTo(x + w * k / nx, y + h); } for (let k = 0; k <= ny; k++) { c.moveTo(x, y + h * k / ny); c.lineTo(x + w, y + h * k / ny); } c.stroke(); };
const steam = (c, x, y, s, t, a = .8, col = '#ffffff') => { c.strokeStyle = alpha(col, a); c.lineCap = 'round'; c.lineWidth = s * .06; c.beginPath(); for (const [d, p] of [[-.2, 0], [.02, 2.1], [.22, 4]]) for (let k = 0; k <= 9; k++) { const q = k / 9, X = x + s * (d + sin(q * 6 - t * 1.7 + p) * .1 * (.3 + q)), Y = y - s * q * 1.1; k ? c.lineTo(X, Y) : c.moveTo(X, Y); } c.stroke(); };

// ---------- page 8 ----------
// A burned limb over his way. It cracks as he comes, comes down in front of him, and lies there
function limb(S, u, r = 1.25) {
  const m = S.keep('b3 limb', () => ({ q: -1 })), x = S.X(u), L = S.man * .95, col = K.tone(S, 1.35), y0 = S.y - 10;
  S.live({ draw: (c, t, w, dt) => {
    if (m.q < 0 && w.here && w.x > x - w.h * r) { m.q = 0; w.sound('wood'); } if (m.q >= 0) { const was = m.q; m.q += dt; if (was < .62 && m.q >= .62) w.sound('rock'); }
    const g = S.g(x) - S.man * .07, q = clamp(max(0, m.q) / .62), y = lerp(y0, g, q * q), a = lerp(.9, .08, q * q) + (m.q > .62 ? sin(m.q * 26) * .05 * Math.exp(-(m.q - .62) * 6) : m.q < 0 && near(w, x, r * 1.8) ? sin(t * 40) * .012 : 0);
    c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = col; taper(c, [[-L * .6, 0], [0, -L * .04], [L * .55, L * .02]], L * .16, L * .06, 10); taper(c, [[-L * .1, 0], [L * .05, -L * .16], [L * .02, -L * .3]], L * .07, L * .02, 6); taper(c, [[L * .2, 0], [L * .34, -L * .12]], L * .05, L * .015, 5); c.fill(poly([[-L * .56, -L * .08], [-L * .7, -L * .03], [-L * .6, 0], [-L * .72, L * .05], [-L * .56, L * .08]])); c.restore();
    const d = m.q - .62; if (d > 0 && d < 2.6) { c.fillStyle = alpha(mix(S.P[1], S.P[2], .4), .75 * (1 - d / 2.6)); c.beginPath(); for (let k = 0; k < 11; k++) { const s = (k / 10 - .5) * 2, R = S.man * (.05 + .1 * smooth(d)) * (1 + .4 * sin(k * 5)), X = x + s * L * (.4 + .5 * smooth(d)), Y = g + 4 - S.man * (.03 + .2 * smooth(d) * (1 - s * s)); c.moveTo(X + R, Y); c.arc(X, Y, R, 0, TAU); } c.fill(); }
  } });
}
// Ash lies on everything: it puffs up round his feet and settles again
function dust(S) {
  const m = S.keep('b3 dust', () => ({ L: [], at: 0 })), col = mix(S.P[1], S.P[2], .35);
  S.live({ draw: (c, t, w, dt) => { if (w.here && abs(w.v) > 12 && abs(w.x - m.at) > w.h * .2) { m.at = w.x; m.L.push([w.x - w.h * .06, 0, sin(w.x) * .5]); } m.L = m.L.filter(p => (p[1] += dt) < 1.5); for (const [x, q, s] of m.L) { c.fillStyle = alpha(col, .7 * (1 - q / 1.5) * smooth(q * 9)); c.beginPath(); for (const k of [-1, 0, 1]) { const R = S.man * (.03 + .06 * q) * (k ? .75 : 1), X = x + (k * .09 + s * .06 * q) * S.man, Y = S.g(x) - S.man * (.02 + .07 * q); c.moveTo(X + R, Y); c.arc(X, Y, R, 0, TAU); } c.fill(); } } });
}
// A hare in the same hiding place, among the roots. It lies flat beside him while the soldiers pass, and bolts once he has gone on
function hare(S, u, s = S.man * .3) {
  const m = S.keep('b3 hare', () => ({ low: 0, run: -1 })), x0 = S.X(u), col = K.tone(S, 1.7);
  S.live({ draw: (c, t, w, dt) => { m.low += ((near(w, x0, 1.7) ? 1 : 0) - m.low) * min(1, dt * 7); if (m.run < 0 && w.here && w.x > x0 + w.h * .95) { m.run = 0; w.sound('wings'); } if (m.run >= 0) m.run += dt; const q = max(0, m.run), x = x0 + q * s * 9, hop = m.run < 0 ? 0 : abs(sin(q * 9)); if (x > S.x + S.w + s * 3) return;
    const e = m.run < 0 ? smooth(m.low) : .75; c.save(); c.translate(x, S.g(x) + 1 - hop * s * .55); c.rotate(m.run < 0 ? 0 : cos(q * 9) * -.18); c.scale(s, s); c.fillStyle = col; c.beginPath(); c.ellipse(-.1, -lerp(.44, .26, e), .56, lerp(.46, .27, e), lerp(-.35, 0, e), 0, TAU); c.fill(); c.beginPath(); c.arc(-.62, -.3, .13, 0, TAU); c.fill();
    c.translate(lerp(.32, .5, e), -lerp(.86, .4, e)); c.beginPath(); c.ellipse(0, 0, .26, .2, .15, 0, TAU); c.fill(); for (const d of [0, .14]) taper(c, [[-.08 - d, -.08], [lerp(-.12, -.4, e) - d * .6, lerp(-.42, -.2, e)], [lerp(-.06, -.66, e) - d, lerp(-.78, -.14, e)]], .15, .05, 6); c.fillStyle = S.light; c.beginPath(); c.arc(.1, -.04, .045, 0, TAU); c.fill(); if (hop) { c.fillStyle = col; } c.restore(); } });
}
// Flowers on burned ground. Each opens when he has come by, and stays open
function flowers(S, n, cols, { a = .04, b = .97, size = 1 } = {}) {
  const r = rng(S.seed + 61), L = Array.from({ length: n }, (_, k) => ({ x: S.X(lerp(a, b, (k + r() * .8) / n)), h: S.man * lerp(.12, .4, r()) * size, l: (r() - .5) * .5, z: lerp(5.5, 10, r()) * size, c: cols[k % cols.length], late: r() * .5 })), q = S.keep('b3 flowers', () => Array(n).fill(0)), stem = mix(S.P[3], '#3f8a4a', .5);
  S.live({ draw: (c, t, w, dt) => { L.forEach((f, k) => { if (q[k] || w.here && w.x > f.x - w.h * .3) q[k] = min(1 + f.late, q[k] + dt / 1.1); const e = smooth(q[k] - f.late); if (e < .01) return; const h = f.h * e, x = f.x + (f.l + gust(t, f.x) * .16) * h, y = S.g(f.x) + 2 - h, z = f.z * smooth((q[k] - f.late - .45) / .55); c.strokeStyle = stem; c.lineWidth = 2.6; c.beginPath(); c.moveTo(f.x, S.g(f.x) + 3); c.quadraticCurveTo(f.x, y + h * .4, x, y); c.stroke();
    if (z > .3) { c.fillStyle = f.c; c.beginPath(); for (let j = 0; j < 5; j++) { const v = j * 1.2566 + f.x, X = x + cos(v) * z * .75, Y = y + sin(v) * z * .75; c.moveTo(X + z * .62, Y); c.arc(X, Y, z * .62, 0, TAU); } c.fill(); c.fillStyle = S.P[5]; c.beginPath(); c.arc(x, y, z * .45, 0, TAU); c.fill(); } }); } });
}
const quietPatrol = (S, ...a) => { const p = K.patrol(S, ...a); p.tick = function (dt, w) { if (w.here) S.danger = max(S.danger || 0, this.near * .4); }; return p; }; // too far off to see him, near enough to stop his breath

// ---------- page 9 ----------
// Fireflies: they sit in the dark, rise as he comes, and go along with him. from: where he finds them; 0 = they came with him from the panel before
function fireflies(S, n, from = 0, col = '#ffe27a') {
  const r = rng(S.seed + 71), L = Array.from({ length: n }, (_, k) => [r(), r() * TAU, lerp(.6, 1.3, r()), (r() - .5) * 2]), m = S.keep('b3 fireflies', () => L.map(([a]) => ({ x: from ? S.X(from) + (a - .5) * S.man * 2.2 : S.left - S.man * (.4 + a), y: null, q: 0, up: from ? 0 : 1 })));
  S.live({ draw: (c, t, w, dt) => { t = calm.matches ? t * .3 : t; m.forEach((f, k) => { const [a, p, s, z] = L[k], rest = S.g(f.x) - S.man * (.06 + .3 * a); f.y ??= rest; if (!f.up && near(w, f.x, .7)) f.up = 1; if (f.up && w.here) { const X = w.x - (w.face || 1) * w.h * (.15 + .5 * a) + cos(t * .7 * s + p) * w.h * .55, Y = w.y - w.h * (.62 + .3 * z) + sin(t * .9 * s + p * 2) * w.h * .2, e = min(1, dt * (.7 + .5 * s)); f.x += (X - f.x) * e; f.y += (Y - f.y) * e; }
    const on = .35 + .65 * max(0, sin(t * 1.5 * s + p)), R = S.man * .1 * s; soft(c, f.x, f.y, R * 2, col, .6 * on); c.fillStyle = alpha('#fffbd8', .45 + .55 * on); c.beginPath(); c.arc(f.x, f.y, 3.2 * s, 0, TAU); c.fill(); }); } });
}
// An owl on a branch: its head follows him all the way
function owl(S, x, y, s) {
  const m = S.keep('b3 owl', () => ({ a: -1, open: 0 }));
  S.live({ draw: (c, t, w, dt) => { m.a += ((w.here ? clamp((w.x - x) / (w.h * 2.2), -1, 1) : m.a) - m.a) * min(1, dt * 3); m.open += ((near(w, x, 3) ? 1 : .25) - m.open) * min(1, dt * 3); const blink = t % 5.3 > 5.12 ? .1 : 1; c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = INK; c.beginPath(); c.moveTo(-.34, -.1); c.bezierCurveTo(-.46, -.7, -.3, -.95, 0, -.95); c.bezierCurveTo(.3, -.95, .46, -.7, .34, -.1); c.bezierCurveTo(.2, .12, -.2, .12, -.34, -.1); c.fill(); c.fill(poly([[-.14, 0], [.14, 0], [.1, .42], [-.1, .42]]));
    c.translate(m.a * .07, -.98); c.beginPath(); c.ellipse(0, 0, .4, .32, 0, 0, TAU); c.fill(); c.fill(poly([[-.38, -.1], [-.36, -.46], [-.1, -.26]])); c.fill(poly([[.38, -.1], [.36, -.46], [.1, -.26]])); for (const q of [-1, 1]) { c.fillStyle = S.P[5]; c.beginPath(); c.ellipse(q * .17 + m.a * .08, 0, .13, .13 * m.open * blink, 0, 0, TAU); c.fill(); c.fillStyle = INK; c.beginPath(); c.ellipse(q * .17 + m.a * .13, .01, .055, .07 * m.open * blink, 0, 0, TAU); c.fill(); } c.fill(poly([[-.05 + m.a * .1, .1], [.05 + m.a * .1, .1], [m.a * .11, .22]])); c.restore(); } });
}
// The temple far off on its mountain. Its windows light one after the other while he comes nearer
function farTemple(S, u, v, W) {
  const x = S.X(u), y = S.Y(v), q = S.keep('b3 windows', () => Array(6).fill(0)), par = .12; S.cur = null; const c = S.layer(par); c.fillStyle = K.tone(S, .95); c.fill(poly([[x - W * 1.7, S.Y(1.1)], [x - W * 1.1, y + W * .75], [x - W * .8, y + W * .4], [x - W * .52, y], [x + W * .52, y], [x + W * .74, y + W * .3], [x + W * 1.2, y + W * .7], [x + W * 2, S.Y(1.1)]])); c.fill(hall(x, y + 2, W)); c.fill(hall(x, y - W * .5, W * .55)); c.strokeStyle = alpha('#ffffff', .55); c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - W * .28, y - W * .55); c.lineTo(x + W * .28, y - W * .55); c.stroke(); S.cur = null;
  S.live({ draw: (c, t, w, dt) => { const p = w.here ? (w.x - S.x) / S.w : 0; c.save(); c.translate(S.pan * par, 0); q.forEach((v, k) => { if (v || p > .12 + k * .11) { if (!v) w.sound('lamp'); q[k] = min(1, v + dt / .8); } const X = x + W * (-.29 + k * .1), z = W * .066, f = smooth(q[k]) * (1 + .03 * sin(t * 5 + k)); c.fillStyle = mix(K.tone(S, 1.5), mix(S.P[5], S.P[4], .55), clamp(f)); c.fillRect(X, y - W * .25, z, W * .17); }); const all = q.reduce((a, b) => a + b, 0) / 6; soft(c, x, y - W * .15, W * 1.25, S.P[5], .55 * all); c.restore(); } });
}

// ---------- page 10 ----------
// The temple cat sits in the snow. It gets up when he comes and walks behind him, tail up; when he stops it sits down
function catAt(c, x, y, s, face, ph, sit, t, col, eye) {
  c.save(); c.translate(x, y); c.scale(s * face, s); c.fillStyle = col; const e = smooth(sit), sw = tail => sin(t * 1.6 + tail) * .05; for (const [X, p] of [[-.42, 0], [-.34, .5], [.3, .5], [.38, 0]]) { const a = sin((ph + p) * TAU) * .16 * (1 - e); taper(c, [[X, -.45], [X + a * .4, -.2], [X + a, 0]], .15, .09, 5); }
  taper(c, [[lerp(-.46, -.34, e), lerp(-.52, -.24, e)], [lerp(0, -.04, e), lerp(-.55, -.46, e)], [lerp(.4, .3, e), lerp(-.56, -.72, e)]], lerp(.34, .56, e), .3, 12); if (e > .3) { c.beginPath(); c.ellipse(-.24, -.2 * e, .3 * e, .22 * e, 0, 0, TAU); c.fill(); }
  taper(c, [[-.48, lerp(-.55, -.1, e)], [lerp(-.72, -.8, e), lerp(-.8, -.06, e)], [lerp(-.66, -1, e) + sw(0), lerp(-1.25, -.14, e)]], .11, .07, 8); c.translate(lerp(.56, .38, e), lerp(-.76, -.98, e)); c.beginPath(); c.ellipse(0, 0, .23, .19, 0, 0, TAU); c.fill(); c.fill(poly([[-.2, -.06], [-.18, -.36], [-.02, -.16]])); c.fill(poly([[.02, -.16], [.14, -.36], [.21, -.04]])); c.fillStyle = eye; c.beginPath(); c.ellipse(.11, -.02, .035, t % 4 > 3.85 ? .008 : .05, 0, 0, TAU); c.fill(); c.restore();
}
function cat(S, u, s = S.man * .34) {
  const m = S.keep('b3 cat', () => ({ x: S.X(u), go: 0, on: false, ph: 0, sit: 1, face: -1 })), col = '#fff7ea', line = K.tone(S, 1.3);
  S.live({ draw: (c, t, w, dt) => { if (w.here && w.x > m.x + w.h * .15) m.on = true; const to = m.on && w.here ? w.x - w.h * .62 : m.x, d = to - m.x, v = m.on && d > 4 ? min(d * 2.2, w.h * 1.6) : 0; m.x += v * dt; m.ph += v * dt / (s * 1.1); m.sit += ((v < 14 ? 1 : 0) - m.sit) * min(1, dt * 6); const f = m.on ? 1 : w.x < m.x ? -1 : 1; m.face += (f - m.face) * min(1, dt * 9); const y = S.g(m.x) + 1, fc = abs(m.face) < .25 ? .25 * (Math.sign(m.face) || 1) : m.face; c.save(); c.translate(0, -1.5); catAt(c, m.x, y + 1, s * 1.07, fc, m.ph, m.sit, t, line, line); c.restore(); catAt(c, m.x, y, s, fc, m.ph, m.sit, t, col, line); } });
}
// Snow on the ground, and his footprints in it
function snowGround(S, deep = 12) {
  const m = S.keep('b3 prints', () => ({ L: [], at: -1e9 })); S.ground((c, g) => { c.fillStyle = '#f5f6fb'; c.beginPath(); for (let x = S.x - 30; x <= S.x + S.w + 30; x += 6) c.lineTo(x, g(x) - 1); for (let x = S.x + S.w + 30; x >= S.x - 30; x -= 6) c.lineTo(x, g(x) + deep + 3 * sin(x * .05) + 2 * sin(x * .13)); c.fill(); });
  S.live({ draw: (c, t, w) => { if (w.here && w.x > m.at + w.h * .19 && w.x > S.x) { m.at = w.x; m.L.push(w.x - w.h * .04); } c.fillStyle = mix(S.P[2], S.P[3], .35); c.beginPath(); m.L.forEach((x, k) => { const y = S.g(x) + (k % 2 ? 4.2 : 1.6); c.moveTo(x + 8, y); c.ellipse(x, y, 8, 2.6, 0, 0, TAU); }); c.fill(); } });
}
// The temple from its yard: far too large for the panel. Its paper windows light as he comes nearer
function bigTemple(S, u, W, H) {
  const x = S.X(u), y = S.g(x) + 6, col = K.tone(S, .95), dark = K.tone(S, 1.45), wall = H * .5, q = S.keep('b3 panes', () => Array(4).fill(0)), top = y - wall; S.cur = null; const c = S.layer(0); c.fillStyle = col; c.fillRect(x - W * .36, top, W * .72, wall); c.fillStyle = dark; for (let k = 0; k <= 4; k++) c.fillRect(x + W * (-.36 + .18 * k) - 6, top, 12, wall); c.fillRect(x - W * .38, y - 20, W * .76, 20); c.beginPath(); c.moveTo(x - W * .56, top + 16); c.quadraticCurveTo(x - W * .4, top - 10, x - W * .3, y - H); c.lineTo(x + W * .3, y - H); c.quadraticCurveTo(x + W * .4, top - 10, x + W * .56, top + 16); c.quadraticCurveTo(x, top - 4, x - W * .56, top + 16); c.fill();
  c.fillStyle = '#f5f6fb'; c.beginPath(); c.moveTo(x - W * .545, top + 9); c.quadraticCurveTo(x - W * .39, top - 16, x - W * .3, y - H); c.lineTo(x + W * .3, y - H); c.quadraticCurveTo(x + W * .39, top - 16, x + W * .545, top + 9); for (let k = 0; k <= 22; k++) c.lineTo(x + W * lerp(.5, -.5, k / 22), top - 18 + (k % 2 ? 9 : 0) - 9 * sin(PI * k / 22)); c.fill(); S.cur = null; // snow on the roof
  S.live({ draw: (c, t, w, dt) => { q.forEach((v, k) => { const X = x + W * (-.36 + .18 * k) + 14, z = W * .18 - 28; if (v || w.here && w.x > X - w.h * 1.7) { if (!v) w.sound('lamp'); q[k] = min(1, v + dt / 1.1); } const f = smooth(q[k]); soft(c, X + z / 2, y - wall * .45, W * .2, S.P[5], .75 * f); c.fillStyle = mix(K.tone(S, .6), mix(S.P[5], '#fff3cf', .55), f); c.fillRect(X, top + wall * .18, z, wall * .68); lattice(c, X, top + wall * .18, z, wall * .68, 4, 4, dark, 3); }); } });
}
// The door. Every other door in this book shut when he came; this one opens
function openDoor(S, u, s) {
  const m = S.keep('b3 door', () => ({ go: false, e: 0 })), x = S.X(u), y = S.g(x) + 3, W = s * .74, wood = K.tone(S, 1.05), dark = K.tone(S, 1.5); S.cur = null; { const c = S.layer(0), [bx, by, bw, bh] = S.box(); c.fillStyle = wood; c.fillRect(bx, by, bw, bh); c.strokeStyle = dark; c.lineWidth = 2.5; c.beginPath(); for (let X = bx; X < bx + bw; X += 27) { c.moveTo(X, by); c.lineTo(X, by + bh); } c.stroke(); c.fillStyle = dark; for (const q of [-1, 1]) c.fillRect(x + q * (W / 2 + 9) - 9, y - s - 20, 18, s + 24); c.fillRect(bx, y - s - 24, bw, 22); S.cur = null; }
  S.lights = [...S.lights, { x, y: y - s * .5, r: s * 1.35, get on() { return m.e; } }];
  S.live({ draw: (c, t, w, dt) => { if (!m.go && near(w, x, 1.75)) { m.go = true; w.sound('wood'); } if (m.go) m.e = min(1, m.e + dt / 1.5); const e = smooth(m.e), lit = mix(S.P[5], '#fff3cf', .55), X0 = x - W / 2, top = y - s, half = W / 2, fl = 1 + .02 * sin(t * 6);
    soft(c, x, y - s * .5, s * (1 + .35 * e), S.P[5], (.35 + .5 * e) * fl); c.save(); c.beginPath(); c.rect(X0, top, W, s); c.clip(); const g = c.createLinearGradient(0, top, 0, y); g.addColorStop(0, mix(S.P[5], '#a8552a', .35)); g.addColorStop(1, '#fff3cf'); c.fillStyle = g; c.fillRect(X0, top, W, s); c.fillStyle = alpha('#a8552a', .35); for (const q of [.32, .68]) c.fillRect(X0 + W * q - 3, top, 6, s * .9);
    for (const q of [-1, 1]) { const X = q < 0 ? X0 - half * .86 * e : x + half * .86 * e; c.fillStyle = mix('#fff3cf', S.P[5], .4); c.fillRect(X, top, half, s); lattice(c, X, top, half, s * .78, 2, 5, dark, 4); c.fillStyle = dark; c.fillRect(X, y - s * .22, half, s * .22); c.fillRect(q < 0 ? X + half - 5 : X, top, 5, s); } c.restore(); } });
  return { glow() { S.live({ draw: c => { const e = smooth(m.e); if (e < .02) return; const g = c.createLinearGradient(x, 0, x - s * 1.5, 0); g.addColorStop(0, alpha(S.P[5], .5 * e)); g.addColorStop(1, alpha(S.P[5], 0)); c.fillStyle = g; c.fill(poly([[x - W * .43 * e, y], [x + W * .43 * e, y], [x + W * .75 * e, y + s * .2], [x - s * 1.4 * e, y + s * .2]])); } }); } }; // the light that falls out over the snow, as far as his feet
}
// a pair of very large straw sandals: somebody is at home
const sandals = (c, x, y, s, col, line) => { for (const d of [0, .62]) { c.fillStyle = col; c.beginPath(); c.ellipse(x + d * s, y, s * .27, s * .1, -.12, 0, TAU); c.fill(); c.strokeStyle = line; c.lineWidth = s * .045; c.beginPath(); c.moveTo(x + d * s - s * .1, y - s * .07); c.quadraticCurveTo(x + d * s + s * .02, y - s * .17, x + d * s + s * .17, y - s * .02); c.stroke(); } };
// The passage: behind the paper wall sits somebody very large. He lifts a hand
function shadowWall(S, u) {
  const top = S.Y(.08), base = S.g(S.X(.5)) - 4, wood = mix(S.P[3], INK, .45), lit = mix(S.P[5], '#fff3cf', .6), x = S.X(u), H = S.man * K.GROWN * 1.5, m = S.keep('b3 hand', () => ({ q: 0 })), n = 2, sh = mix(S.P[2], S.P[3], .35); S.cur = null; { const c = S.layer(0), [bx, by, bw, bh] = S.box(); c.fillStyle = wood; c.fillRect(bx, by, bw, bh); c.fillStyle = lit; c.fillRect(bx, top, bw, base - top); S.cur = null; }
  S.live({ draw: (c, t, w, dt) => { m.q += ((w.here && w.x > x - w.h * 1.9 ? 1 : 0) - m.q) * min(1, dt * 1.6); const f = 1 + .025 * sin(t * 4.3) + .015 * sin(t * 7.9); c.save(); c.beginPath(); c.rect(S.x - 20, top, S.w + 40, base - top); c.clip(); soft(c, x - H * .3, base - H * .2, S.w * .55 * f, '#ffffff', .75); K.sittingMonk(c, x, base + 6, H * f, { face: -1, t, light: sh, invite: m.q, col: sh, cushion: sh }); c.fillStyle = sh; const X = x - H * .62; c.fillRect(X - H * .2, base - H * .1, H * .4, H * .025); for (const d of [-.1, .1]) { c.beginPath(); c.arc(X + d * H, base - H * .155, H * .062, 0, PI); c.fill(); c.beginPath(); c.arc(X + d * H, base - H * .155, H * .046, PI, 0); c.fill(); steam(c, X + d * H, base - H * .22, H * .16, t, .8, sh); } c.restore(); } });
  { const c = S.layer(0); lattice(c, S.x - 20, top, S.w + 40, base - top, n * 8, 5, alpha(wood, .55), 2.6); c.fillStyle = wood; for (let k = 0; k <= n; k++) c.fillRect(S.x - 20 + (S.w + 40) * k / n - 6, top, 12, base - top); c.fillRect(S.x - 30, base - S.man * .2, S.w + 60, S.man * .2 + 8); c.fillRect(S.x - 30, top - 8, S.w + 60, 14); S.cur = null; }
}
const SEAT = .425, EATS = 10.5; // seconds he kneels and eats before the book closes; a fresh press closes it sooner
const temple = S => {
  S.meet('eat', S.X(SEAT), 4, () => {}, { gap: [0, 0] }); // if he only stands there, he goes to the free cushion by himself
  const n = S.items.length, R = K.templeRoom(S, { monk: .71, seat: SEAT - .04, door: [.16, .84], view(S, c) { const [x, y, w, h] = [S.X(.1), S.y, S.w * .8, S.h]; const g = c.createLinearGradient(0, y + h * .2, 0, S.Y(.8)); g.addColorStop(0, '#3e4c86'); g.addColorStop(1, '#b9b6d6'); c.fillStyle = g; c.fillRect(x, y, w, h); c.fillStyle = '#7f86b4'; c.fill(poly([[x, S.Y(.72)], [S.X(.3), S.Y(.56)], [S.X(.44), S.Y(.66)], [S.X(.6), S.Y(.52)], [S.X(.8), S.Y(.68)], [x + w, S.Y(.62)], [x + w, S.Y(1)], [x, S.Y(1)]])); c.fillStyle = '#eef0fa'; c.fill(poly([[x, S.Y(.76)], [S.X(.4), S.Y(.72)], [x + w, S.Y(.77)], [x + w, S.Y(1)], [x, S.Y(1)]])); } });
  const room = R.item, len = S.X(S.def.end) - S.from, r = rng(S.seed + 8), L = Array.from({ length: 34 }, () => [r(), r(), lerp(.7, 1.6, r())]), xa = S.X(.16), xb = S.X(.84), foot = S.g(S.X(.5)) - S.man * .3;
  S.items.splice(n + 2, 0, { draw: (c, t) => { const h = foot - S.y + 20; c.save(); c.beginPath(); c.rect(xa, S.y, xb - xa, foot - S.y); c.clip(); c.fillStyle = '#ffffff'; c.beginPath(); for (const [a, b, z] of L) { const x = lerp(xa, xb, a) + sin(t * .5 * z + b * 9) * 14, y = S.y - 10 + (b * h + t * 20 * z) % h; c.moveTo(x + 2.4 * z, y); c.arc(x, y, 2.4 * z, 0, TAU); } c.fill(); c.restore(); } }); // it goes on snowing outside, behind the wall and the monk
  room.tick = (dt, w) => { if (w.p === undefined) return; const p = w.pose, q = p.name === 'eat' ? p.q : 0; room.slid = max(room.slid || 0, smooth((q - .15) / .33)); if (S.time(0) < 0) room.slid = 0; S.len = S.time(0) >= EATS ? w.p : len; if (w.read && p.name === 'eat') p.q = 1; }; // he has eaten: his way ends where he kneels, and the page turns
  const y = S.g(S.X(.9)) + S.man * .34; S.live({ draw: (c, t) => { const b = 1 + .03 * sin(t * 1.2), x = S.X(.16); c.save(); c.translate(x, y); c.scale(S.man * .36, S.man * .36); c.fillStyle = '#fff7ea'; c.beginPath(); c.ellipse(0, -.3, .72, .34 * b, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(.52, -.24, .26, .2, .2, 0, TAU); c.fill(); c.fill(poly([[.34, -.36], [.36, -.62], [.52, -.44]])); c.fill(poly([[.54, -.44], [.7, -.58], [.72, -.32]])); taper(c, [[-.62, -.16], [-.1, .06], [.44, -.02]], .2, .12, 10); c.strokeStyle = mix(S.P[3], S.P[2], .4); c.lineWidth = .035; c.lineCap = 'round'; c.beginPath(); c.moveTo(.56, -.22); c.quadraticCurveTo(.62, -.17, .68, -.22); c.moveTo(-.3, -.5); c.quadraticCurveTo(.1, -.62, .3, -.3); c.stroke(); c.restore(); } }); // the cat was here before him, and is asleep
};

const r8 = { shore: row(-6, 1006, -6, -6, 560, 604), mid: row(-6, 1006, 578, 622, 912, 880, [[352, 312]]), far: row(-6, 1006, 930, 898, 1152, 1176), green: row(-6, 1006, 1170, 1194, 1486, 1486) };
const r9 = { foot: row(-6, 1006, -6, -6, 420, 356, [[600, 540]]), climb: row(-6, 1006, 438, 374, 1010, 946), last: row(-6, 1006, 1028, 964, 1486, 1486, [[400, 450]]) };
const r10 = { yard: row(44, 956, 44, 44, 330, 330), door: row(44, 956, 348, 348, 690, 690, [[410, 410]]), words: row(44, 956, 708, 708, 942, 942), room: row(-6, 1006, 960, 960, 1486, 1486) };

export const defs = [
  // 8. He wakes. Peace is only the first panel and the last; between them the wood is still black and the soldiers are still there
  { paper: '#eceadb', panels: [r8.shore[0], text(r8.mid[0], { big: '?!', small: 'Where am I?', tone: 'quiet' }), r8.mid[1], r8.far[0], r8.green[0]], defs: [
    panel('reed', 'grass', { water: .6, birds: .5 }, flat(.84, .004), S => { K.waterfallBelow(S, { u: .24, wide: .3 }); K.riverShore(S, { to: .46 }); S.deer(0, 118, 1, { nudge: true }); S.walker(); S.mist(.7, 4, .35); }, { wakes: .52, mood: { fear: .06 } }),
    panel('ash', 'grass', { wind: .5 }, flat(.86, .008), S => { ashSky(S); K.burnedForest(S, 0, { n: 5 }); { const c = S.layer(.3); burnedHouse(c, S.X(.2), S.g(S.X(.2)) + 8, 250, { col: K.tone(S, 1.1) }); S.cur = null; } S.ground(); limb(S, .7); S.walker(); dust(S); ashFall(S, 18); }, { mood: { fear: .55 }, pace: .85 }),
    panel('smoke', 'grass', { wind: .5 }, flat(.89, .004), S => { S.sky(); const [, g] = hill(S, t => .53 - .05 * sin(t * 5 + .6), .5, .1); quietPatrol(S, .84, -.1, 8, { far: 1, g, torches: 2, wait: .3, speed: 54, d: .8 }); S.ground((c, g) => { const x = S.X(.84); c.fillStyle = INK; kabuto(c, x, g(x) + 5, 40); spear(c, S.X(.89), g(S.X(.89)) + 4, 110, .3); }); K.hideRoots(S, .46, { d: .9 }); hare(S, .57); S.walker(); }, { mood: { fear: .8 } }),
    panel('leaf', 'grass', { birds: 1 }, slope(.88, .82), S => { S.sky(); S.sun(.52, .34, .1); const f = K.burnedForest(S, w => .15 + .85 * w.p / S.len, { n: 6, from: .1 }); S.ground(); f.floor(); S.deer(.62, 118, -1); S.walker(); flowers(S, 26, ['#fff6df', '#f6b8c4', '#ffd873']); S.flutter(3); }),
  ] },
  // 9. Evening, uphill. Slanted lines that climb to the right on dark paper; the war is one narrow window behind him
  { paper: '#d9cfe4', panels: [r9.foot[0], text(r9.foot[1], { big: 'light', small: 'It turned on when I walked by.', tone: 'quiet' }), r9.climb[0], r9.last[0], r9.last[1]], defs: [
    panel('coral', 'grass', { night: .3, wind: .2 }, slope(.9, .85), S => { S.sky(); S.sun(.2, .62, .13); S.far(ridge(S.B, 901, .82, .2), .3); S.far(firs(S.B, 902, .86, .4, 9), .6); S.mist(.78, 4, .4); S.ground(); K.lanternPath(S, .62, .62, 1, { s: S.man * 1.72 }); S.walker(); S.grass(1.2, 30); fireflies(S, 9, .34); }, { mood: { fear: .1 } }),
    panel('plum', 'stone', { night: .7 }, stairs(.93, .5, 9, .06, .97), S => { S.sky(); S.far(peaks(S.B, 911, 4, .8, .2, .5), .2); S.far(firs(S.B, 912, .84, .4, 13), .42); S.mist(.66, 5, .35); S.ground(c => { pine(c, S.X(.045), S.g(S.X(.045)) + 34, 470, 1, 5, 2); }); K.lanternPath(S, .17, .93, 6); owl(S, S.X(.045) + 330, S.g(S.X(.045)) - 306, 62); S.walker(); S.grass(.5, 20, 0, .1); fireflies(S, 9); }),
    panel('burning', 'stone', { wind: .5, fire: .15, crow: .15 }, slope(.9, .86), S => { S.sky(); burningTown(S, { v: .56, s: .055, n: 8, u0: .02, u1: .98, smoke: 2 }); const m = S.keep('b3 behind', () => ({ q: 0 })); S.live({ draw: (c, t, w, dt) => { if (w.here) m.q = max(m.q, clamp(w.p / S.len)); const a = .72 * smooth(m.q); c.fillStyle = alpha('#2b2348', a); c.fillRect(...S.box()); } }); S.far(ridge(S.B, 921, .8, .12), .75); S.mist(.74, 4, .3, '#5a4a78'); S.ground(); K.lanternPath(S, .84, .84, 1); S.walker(); embers(S, 7); }, { mood: { fear: .3 }, moments: [{ at: .46, act: 'look', min: 1.7, firm: .7, free: 1 }] }),
    panel('frost', 'stone', { night: .5, wind: .2 }, slope(.86, .78), S => { S.sky(); S.live({ draw: (c, t) => { for (let k = 0; k < 26; k++) { const a = (k * .618) % 1, b = (k * .377) % 1; c.fillStyle = alpha('#ffffff', .35 + .4 * sin(t * 1.3 + k * 2) ** 2); c.beginPath(); c.arc(S.X(a), S.Y(b * .4), 1.6 + (k % 3), 0, TAU); c.fill(); } } }); S.sun(.24, .2, .06); S.far(peaks(S.B, 931, 4, .74, .12, .3), .2); farTemple(S, .66, .4, 150); S.far(cloudSea(S.B, 932, .72, .07, 9), .06); S.mist(.68, 5, .6); S.ground(c => { rock(c, S.X(.95), S.g(S.X(.95)) + 4, 110, 80, 4); }); S.walker(); fireflies(S, 11); S.fall('snow', 16); }),
  ] },
  // 10. Only peace. Straight, still panels; the only warm light in the book that is not a fire
  { paper: '#fbf2e2', panels: [r10.yard[0], r10.door[0], r10.door[1], text(r10.words[0], { big: 'safe', small: '"You\'re safe now. Come, eat. The rice is warm."', tone: 'quiet' }), r10.room[0]], defs: [
    panel('snow', 'snow', { wind: .15 }, flat(.88, .004), S => { S.sky(); S.far(firs(S.B, 941, .86, .5, 9), .3); bigTemple(S, .7, 620, 330); snowGround(S); S.ink(c => { torii(c, S.X(.13), S.g(S.X(.13)) + 4, 250, S.g); }); cat(S, .34); S.walker(); S.fall('snow', 34); }),
    panel('frost', 'wood', { night: .3 }, flat(.89, 0), S => { const d = openDoor(S, .66, 252); snowGround(S, 9); d.glow(); S.live({ draw: c => sandals(c, S.X(.17), S.g(S.X(.17)) - 2, 62, '#c79a5c', '#7b2f2a') }); S.walker(); S.fall('snow', 12); }, { end: .66 }),
    panel('ember', 'wood', {}, flat(.9, 0), S => { shadowWall(S, .75); S.ground(); S.walker(); }),
    panel('ember', 'wood', {}, flat(.8, 0), S => { temple(S); S.walker(); }, { end: SEAT, moments: [{ at: SEAT, act: 'eat', min: 1e9, firm: 5 }] }),
  ] },
];
