// What the war left behind: burned houses, fire, smoke, banners, the fallen. Shapes only, no gore; red is a flat accent.
// Two kinds of function. Painted once: f(c, x, y, s, ...) like the things in art.js. Living: f(S, ...) adds itself to the panel's stack.
import { PAL, INK, rng, lerp, clamp, smooth, mix, alpha, poly, taper } from './art.js';
import { gust } from './scene.js';

// sky top, sky bottom, far, near, light, glow (the same six slots as PAL, and added to it)
Object.assign(PAL, {
  ash: ['#85898b', '#dcd6c6', '#aaa89f', '#5b5a5c', '#f4edd9', '#eda25a'],
  blood: ['#7c1822', '#ee7444', '#9c2a2d', '#451322', '#ffe2b0', '#ffa04c'],
  smoke: ['#6a5447', '#d8b487', '#97775d', '#4a3731', '#f6e3bd', '#f08a3c'],
  burning: ['#1b1734', '#c9502f', '#6b2a3a', '#26121f', '#ffe3a4', '#ff8c32'],
});
const RED = '#b3261e', FIRE = ['#cf3320', '#f47a26', '#ffd866'], { sin, cos, PI } = Math;
const still = matchMedia('(prefers-reduced-motion: reduce)'), slow = t => still.matches ? t * .22 : t; // fire and smoke go quiet with reduced motion
const slide = (S, c, par) => c.translate(S.pan * par, 0);

// a beam with a splintered end
function beam(c, x0, y0, x1, y1, w, snapped = true) {
  const L = Math.hypot(x1 - x0, y1 - y0); c.save(); c.translate(x0, y0); c.rotate(Math.atan2(y1 - y0, x1 - x0));
  c.fill(poly([[0, -w / 2], ...(snapped ? [[L - w * .5, -w / 2], [L + w * .9, -w * .2], [L - w * .1, 0], [L + w * .4, w * .28], [L - w, w / 2]] : [[L, -w / 2], [L, w / 2]]), [0, w / 2]])); c.restore();
}

// ---------- fire ----------
function tongues(c, L, t, x, y0, w, h, q, col, rise) { // one flat colour of a fire; q shrinks it toward the core
  c.fillStyle = col; c.beginPath();
  for (const [a, b, p, s] of L) {
    const bw = w * b * lerp(.45, 1, q), X = x + (a - .5) * w * lerp(.72, 1, q), y = y0 - rise * (1 - Math.abs(X - x) / w * 2), H = h * s * lerp(.16, 1, q) * (.86 + .14 * sin(t * 4.1 * (1.2 - s * .4) + p)), sway = sin(t * 2.6 + p) * bw * .22 + gust(t, X) * H * .16;
    c.moveTo(X - bw * .5, y); c.bezierCurveTo(X - bw * .78, y - H * .34, X - bw * .06 + sway * .2, y - H * .52, X + sway - bw * .1, y - H);
    c.bezierCurveTo(X + bw * .3 + sway, y - H * .74, X + bw * .2 + sway * .3, y - H * .56, X + bw * .34, y - H * .46); c.bezierCurveTo(X + bw * .72, y - H * .3, X + bw * .62, y - H * .1, X + bw * .5, y); c.closePath();
  }
  c.fill();
}
const plan = (r, w, h) => { const n = Math.max(3, Math.round(w / h * 3.2)); return Array.from({ length: n }, (_, k) => { const a = (k + .5) / n; return [a, 1.75 / n, r() * 6.3, (.5 + .5 * sin(PI * a)) * (k % 2 ? 1 : .68) * lerp(.85, 1.08, r())]; }); };
export function halo(S, x, y, R, a = .8, par = 0) { S.live({ draw: (c, t) => { t = slow(t); const G = R * (1 + .04 * sin(t * 2.3) + .03 * sin(t * 5.1)), g = c.createRadialGradient(x, y, 0, x, y, G); for (const [q, k] of [[0, 1], [.35, .5], [1, 0]]) g.addColorStop(q, alpha(S.P[5], a * k)); c.save(); slide(S, c, par); c.fillStyle = g; c.fillRect(x - G, y - G, 2 * G, 2 * G); c.restore(); } }); }
// x = middle, y = foot of the fire. o: glow 0..1, par, seed, cols [outer, middle, core], rise (its foot climbs a roof this high in the middle)
export function flames(S, x, y, w, h, o = {}) {
  const { glow = .55, par = 0, cols = FIRE, rise = 0 } = o, r = rng(o.seed || S.seed + Math.round(x + y)), L = plan(r, w, h), bits = Array.from({ length: Math.min(6, L.length) }, () => [r(), r(), lerp(.7, 1.2, r())]);
  if (glow) halo(S, x, y - h * .4, Math.max(w * .8, h * 1.35), glow, par);
  return S.live({ draw: (c, t) => { t = slow(t); c.save(); slide(S, c, par); cols.forEach((col, i) => tongues(c, L, t - i * .12, x, y, w, h * [1, .8, .56][i], [1, .66, .3][i], col, rise));
    c.fillStyle = cols[1]; c.beginPath(); for (const [a, p, s] of bits) { const q = (t * .55 * s + p) % 1, X = x + (a - .5) * w * .7 + gust(t, x) * q * h * .3, Y = y - h * (.72 + q * .55), z = h * .055 * s * sin(PI * q); c.moveTo(X - z, Y); c.quadraticCurveTo(X - z * .3, Y - z, X + z * .4, Y - z * 2.6); c.quadraticCurveTo(X + z * 1.3, Y - z * .2, X, Y + z); c.closePath(); } c.fill(); c.restore(); } });
}
export function embers(S, n, o = {}) { // sparks carried up through the whole panel
  const { u0 = 0, u1 = 1, foot = .86, col = S.P[5] } = o, r = rng(S.seed + 41), L = Array.from({ length: n }, () => [r(), r(), lerp(.6, 1.5, r()), r() * 6.3]);
  return S.live({ draw: (c, t) => { t = slow(t); for (const [i, k] of [[0, col], [1, S.P[4]]]) { c.fillStyle = k; c.beginPath(); L.forEach(([a, b, s, p], j) => { if ((j % 3 === 0) !== !!i) return; const q = (b + t * .075 * s) % 1, x = S.X(lerp(u0, u1, a)) + sin(t * 1.1 * s + p) * 16 + q * 70 * gust(t, a * 900), y = S.Y(foot - q * (foot + .04)), z = 3.4 * s * (1 - q * .55) * (.7 + .3 * sin(t * 6 + p)) * smooth(q * 14); c.moveTo(x - z, y); c.lineTo(x, y - z * 1.3); c.lineTo(x + z, y); c.lineTo(x, y + z * 1.3); c.closePath(); }); c.fill(); } } });
}
// foot at (u, v), s = height in page units. Call it before the hill or the roof it rises from, with the foot below that edge. o: lean, par, col, fire (lit from below)
export function smokeColumn(S, u, v, s = S.h * .6, o = {}) {
  const P = S.P, { lean = .42, par = 0, col = mix(P[2], P[3], .55), fire = false } = o, r = rng(S.seed + Math.round(u * 97)), n = 17, L = Array.from({ length: n }, (_, k) => [k / n, (k % 2 ? 1 : -1) * lerp(.3, 1, r()), lerp(.85, 1.2, r())]), hi = mix(col, P[1], .24);
  return S.live({ draw: (c, t) => { t = slow(t); const x0 = S.X(u), y0 = S.Y(v), thin = q => { const g = c.createLinearGradient(0, y0 - s * .62, 0, y0 - s * 1.06); g.addColorStop(0, q); g.addColorStop(1, alpha(q, 0)); return g; }; c.save(); slide(S, c, par); // the top thins out into the sky
    for (const [col1, k, d] of [[col, 1, 0], [hi, .62, -.28]]) { c.fillStyle = thin(col1); c.beginPath(); for (const [a, b, z] of L) { const q = (a + t * .028) % 1, R = s * lerp(.035, .15, q ** .8) * z * k * smooth((1 - q) * 6) * smooth(q * 14 + .2), X = x0 + s * lean * q ** 1.7 + b * s * .055 * q + sin(t * .3 + a * 9) * s * .012 + d * R * 1.2, Y = y0 - s * q + d * R; c.moveTo(X + R, Y); c.arc(X, Y, R, 0, 6.3); } c.fill(); }
    if (fire) { const g = c.createLinearGradient(0, y0, 0, y0 - s * .34); g.addColorStop(0, alpha(P[5], .85)); g.addColorStop(1, alpha(P[5], 0)); c.fillStyle = g; c.beginPath(); for (const [a, b, z] of L) { const q = (a + t * .028) % 1; if (q > .36) continue; const R = s * lerp(.035, .15, q ** .8) * z * smooth(q * 14 + .2), X = x0 + s * lean * q ** 1.7 + b * s * .055 * q + sin(t * .3 + a * 9) * s * .012; c.moveTo(X + R, y0 - s * q); c.arc(X, y0 - s * q, R, 0, 6.3); } c.fill(); }
    c.restore(); } });
}

// ---------- houses ----------
export function burnedHouse(c, x, y, s, o = {}) { // half a roof, bare rafters, sky where the walls were
  const { dir = 1, light = null, col = INK } = o; c.save(); c.translate(x, y); c.scale(s * dir, s); c.fillStyle = col;
  c.fill(poly([[-.56, .06], [-.54, -.05], [.5, -.05], [.56, .06]])); // floor
  for (const [a, h] of [[-.42, .42], [-.12, .43]]) beam(c, a, 0, a, -h, .06, false);
  beam(c, .17, 0, .19, -.44, .055, false); beam(c, .43, 0, .46, -.25, .06); // the last post snapped
  c.fill(poly([[-.44, -.02], [-.44, -.3], [-.38, -.27], [-.35, -.33], [-.29, -.2], [-.25, -.23], [-.2, -.11], [-.12, -.13], [-.12, -.02]])); // what stands of a wall
  c.fillRect(-.5, -.44, .72, .045);
  c.beginPath(); c.moveTo(-.68, -.36); c.quadraticCurveTo(-.34, -.55, -.2, -.92); c.lineTo(.03, -.93); c.lineTo(-.02, -.84); c.lineTo(.04, -.78); c.lineTo(-.05, -.7); c.lineTo(0, -.63); c.lineTo(-.1, -.56); c.lineTo(-.06, -.5); c.lineTo(-.15, -.41); c.lineTo(-.22, -.46); c.lineTo(-.3, -.38); c.lineTo(-.38, -.42); c.closePath(); c.fill();
  c.fillRect(-.25, -.97, .3, .06); beam(c, 0, -.93, .3, -.915, .045); // ridge
  beam(c, .02, -.92, .27, -.4, .036, false); beam(c, .13, -.92, .42, -.36, .036); beam(c, .23, -.91, .34, -.7, .036); beam(c, -.1, -.62, .33, -.6, .032); // rafters
  beam(c, .74, .03, .3, -.4, .05); beam(c, .3, .02, .7, -.13, .045); // fallen timbers
  c.fill(poly([[.18, .05], [.24, -.08], [.31, -.05], [.38, -.13], [.46, -.06], [.56, -.1], [.7, .05]]));
  if (light) { c.fillStyle = light; for (const [a, b, w] of [[.28, -.035, .05], [.42, -.055, .06], [.54, -.03, .04]]) c.fill(poly([[a, b], [a + w * .5, b - .018], [a + w, b + .004], [a + w * .5, b + .014]])); } // still glowing
  c.restore();
}
// a town burning far off. o: v foot, n houses, s house size (part of the height), d depth, par, fire 0..1, smoke columns
export function burningTown(S, o = {}) {
  const { v = .7, n = 9, s = .15, d = .7, par = d * .5, smoke = 3, fire = 1, u0 = 0, u1 = 1 } = o, r = rng(S.seed + 19), P = S.P, Y = S.Y(v), H = S.h * s, p = new Path2D(), F = [];
  for (let k = 0; k < smoke; k++) smokeColumn(S, lerp(u0, u1, (k + .35) / smoke), v - s * .4, S.h * lerp(.6, .85, r()), { par, fire: fire > 0 });
  for (let k = 0; k < n; k++) { const x = S.X(lerp(u0, u1, (k + .5 + (r() - .5) * .5) / n)), z = H * lerp(.7, 1.15, r()), big = k % 4 === 2; if (k % 3 !== 1) F.push([x, z, big]);
    p.rect(x - z * .5, Y - z * .5, z, z * .6); p.moveTo(x - z * .78, Y - z * .42); p.quadraticCurveTo(x - z * .4, Y - z * .56, x - z * .28, Y - z); if (k % 3 === 0) { p.lineTo(x - z * .05, Y - z * .95); p.lineTo(x, Y - z * .7); p.lineTo(x + z * .12, Y - z * .8); } else p.lineTo(x + z * .28, Y - z); p.quadraticCurveTo(x + z * .4, Y - z * .56, x + z * .78, Y - z * .42); p.closePath();
    if (big) { p.rect(x + z * .95, Y - z * 1.9, z * .09, z * 2); p.rect(x + z * 1.35, Y - z * 1.9, z * .09, z * 2); p.rect(x + z * .8, Y - z * 1.5, z * .8, z * .08); p.moveTo(x + z * .7, Y - z * 1.88); p.lineTo(x + z * 1.2, Y - z * 2.3); p.lineTo(x + z * 1.7, Y - z * 1.88); p.closePath(); } } // fire watch tower
  p.rect(S.x - 40, Y - H * .3, S.w + 80, S.h);
  if (fire) { halo(S, S.X((u0 + u1) / 2), Y, Math.max(S.w * (u1 - u0) * .55, S.h * .4), .75 * fire, par); for (const [x, z, big] of F) flames(S, x, Y - z * .55, z * (big ? 1.2 : .95), z * (big ? 1.5 : 1.05) * lerp(.7, 1, fire), { glow: 0, par }); }
  S.far([p, Y - H, S.Y(1)], d, par); S.cur = null; S.par = par; return Y;
}

// ---------- the battlefield ----------
export function arrow(c, x, y, h, lean, light) { // shot into the ground
  c.save(); c.translate(x, y); c.rotate(lean); c.fillRect(-h * .022, -h, h * .044, h * 1.06); for (const m of [-1, 1]) c.fill(poly([[0, -h * 1.0], [m * h * .075, -h * 1.1], [m * h * .075, -h * .86], [0, -h * .72]])); if (light) { c.strokeStyle = light; c.lineWidth = h * .022; c.beginPath(); c.moveTo(0, -h * 1.04); c.lineTo(0, -h * .78); c.stroke(); } c.restore();
}
export function arrowsInGround(c, g, x0, x1, n, h = 56, o = {}) { const { seed = 5, dir = 1, light = null } = o, r = rng(seed); c.fillStyle = o.col || INK; for (let k = 0; k < n; k++) { const x = lerp(x0, x1, clamp((k + .5 + (r() - .5) * .9) / n)); arrow(c, x, g(x) + 3, h * lerp(.7, 1.1, r()), dir * lerp(.22, .5, r()), light); } }
export function spear(c, x, y, h, lean, snapped = true, light) { c.save(); c.translate(x, y); c.rotate(lean); c.fillRect(-h * .017, -h * (snapped ? .72 : 1), h * .034, h * (snapped ? .78 : 1.06)); if (snapped) c.fill(poly([[-h * .017, -h * .7], [-h * .02, -h * .78], [0, -h * .73], [h * .022, -h * .81], [h * .017, -h * .7]])); else { c.fill(poly([[-h * .035, -h * .98], [0, -h * 1.2], [h * .035, -h * .98]])); c.fill(poly([[-h * .017, -h * .97], [-h * .075, -h * .84], [-h * .03, -h * .87], [-h * .02, -h * .78], [h * .02, -h * .97]])); } c.restore(); }
export function kabuto(c, x, y, s, o = {}) { // a war helmet seen from the front, s = its width, y = its lower edge
  const { tilt = 0, light = null, col = INK, horn = col } = o; c.save(); c.translate(x, y); c.rotate(tilt); c.scale(s, s); c.fillStyle = horn;
  for (const m of [-1, 1]) { c.beginPath(); c.moveTo(m * .015, -.36); c.bezierCurveTo(m * .13, -.5, m * .3, -.72, m * .27, -1.2); c.bezierCurveTo(m * .42, -.8, m * .32, -.52, m * .06, -.28); c.closePath(); c.fill(); }
  c.fillStyle = col; c.beginPath(); c.moveTo(-.29, -.27); c.bezierCurveTo(-.31, -.56, -.17, -.66, 0, -.67); c.bezierCurveTo(.17, -.66, .31, -.56, .29, -.27); c.closePath(); c.fill(); c.fillRect(-.03, -.73, .06, .08);
  c.beginPath(); c.moveTo(-.29, -.36); c.lineTo(-.42, -.2); c.lineTo(-.45, -.19); c.lineTo(-.54, -.06); c.lineTo(-.57, -.05); c.lineTo(-.66, .09); c.quadraticCurveTo(-.42, .02, -.22, -.14); c.quadraticCurveTo(0, -.22, .22, -.14); c.quadraticCurveTo(.42, .02, .66, .09); c.lineTo(.57, -.05); c.lineTo(.54, -.06); c.lineTo(.45, -.19); c.lineTo(.42, -.2); c.lineTo(.29, -.36); c.closePath(); c.fill();
  if (light) { c.strokeStyle = light; c.lineWidth = .024; c.beginPath(); c.moveTo(-.27, -.28); c.quadraticCurveTo(0, -.36, .27, -.28); for (const m of [-1, 1]) { c.moveTo(m * .43, -.18); c.quadraticCurveTo(m * .32, -.16, m * .24, -.21); c.moveTo(m * .54, -.04); c.quadraticCurveTo(m * .38, -.05, m * .25, -.14); c.moveTo(m * .05, -.36); c.bezierCurveTo(m * .16, -.5, m * .29, -.7, m * .285, -1.02); } c.stroke(); } c.restore();
}
export function fallen(c, x, y, s, o = {}) { // someone in armour, still. s = his height; kind 0 on his back, 1 on his face, 2 on his knees, held up by his spear
  const { dir = 1, kind = 0, light = null, col = INK } = o; c.save(); c.translate(x, y); c.scale(s * dir, s); c.fillStyle = col;
  const head = (a, b, q, nx, ny) => { taper(c, [[a, b], [nx, ny]], .1, .13, 4); c.save(); c.translate(a, b); c.rotate(q); c.beginPath(); c.ellipse(0, 0, .082, .098, 0, 0, 6.3); c.fill(); c.fill(poly([[.05, .0], [.105, .035], [.075, .05], [.07, .09], [.02, .1]])); taper(c, [[-.02, -.07], [-.05, -.13]], .05, .03, 4); c.beginPath(); c.ellipse(-.06, -.135, .045, .028, -.35, 0, 6.3); c.fill(); c.restore(); }; // bare head, topknot
  const plate = (a, b, w, h, q, n = 4) => { c.save(); c.translate(a, b); c.rotate(q); c.fillStyle = col; c.beginPath(); c.moveTo(-w * .4, -h / 2); c.lineTo(w * .4, -h / 2); c.lineTo(w / 2, h / 2); c.lineTo(-w / 2, h / 2); c.fill(); if (light) { c.fillStyle = light; for (let k = 1; k < n; k++) c.fillRect(-w * .4, -h / 2 + h * k / n, w * .8, .012); c.fillStyle = col; } c.restore(); };
  if (kind === 2) {
    c.save(); c.translate(.3, 0); c.rotate(-.06); c.fillRect(-.016, -1.16, .032, 1.2); c.fill(poly([[-.036, -1.14], [0, -1.36], [.036, -1.14]])); c.restore();
    c.beginPath(); c.moveTo(-.34, .03); c.bezierCurveTo(-.36, -.12, -.24, -.2, -.16, -.24); c.lineTo(.1, -.24); c.bezierCurveTo(.26, -.24, .3, -.1, .24, .03); c.closePath(); c.fill(); // folded legs
    c.beginPath(); c.moveTo(-.2, -.18); c.bezierCurveTo(-.26, -.42, -.14, -.6, .04, -.62); c.bezierCurveTo(.14, -.56, .14, -.36, .12, -.18); c.closePath(); c.fill(); taper(c, [[.02, -.52], [.16, -.42], [.27, -.56]], .1, .055, 8); taper(c, [[-.02, -.5], [.12, -.3], [.27, -.36]], .1, .055, 8);
    for (const [a, q] of [[-.15, .35], [-.03, .05], [.1, -.2]]) plate(a, -.17, .14, .2, q, 3); plate(-.06, -.48, .19, .22, .3); head(.16, -.68, .55, .03, -.56);
  } else if (kind === 0) {
    taper(c, [[.08, -.1], [.27, -.33], [.33, .02]], .16, .085, 14); c.fill(poly([[.29, -.04], [.4, -.04], [.45, .02], [.29, .03]])); taper(c, [[.1, -.06], [.36, -.07], [.6, -.03]], .13, .07, 8); c.fill(poly([[.56, .02], [.56, -.17], [.6, -.18], [.63, -.1], [.64, .02]]));
    c.beginPath(); c.moveTo(-.3, .03); c.bezierCurveTo(-.32, -.16, -.24, -.25, -.12, -.25); c.bezierCurveTo(.02, -.24, .1, -.2, .14, .03); c.closePath(); c.fill(); for (const [a, q] of [[.06, -.5], [.15, -.3]]) plate(a, -.08, .1, .2, q, 3); plate(-.2, -.13, .18, .2, -.5); head(-.43, -.075, -1.75, -.28, -.09);
  } else {
    c.beginPath(); c.moveTo(-.32, .03); c.bezierCurveTo(-.32, -.16, -.16, -.24, -.04, -.18); c.bezierCurveTo(.02, -.16, .06, -.25, .18, -.2); c.bezierCurveTo(.3, -.12, .5, -.1, .66, .03); c.closePath(); c.fill(); taper(c, [[-.2, -.1], [-.44, -.1], [-.7, -.02]], .1, .05, 8); c.fill(poly([[-.68, -.05], [-.82, -.03], [-.8, .02], [-.68, .02]]));
    for (const [a, q] of [[.1, .3], [.2, .5]]) plate(a, -.1, .11, .19, q, 3); plate(-.16, -.14, .18, .19, .45); head(-.41, -.1, -2.5, -.26, -.1);
  }
  c.restore();
}
// silhouettes along a ground line, every third one still on his knees. o: s height of a man, col, light, spears, arrows (how many of each per man)
export function fallenField(c, g, S, u0, u1, n, o = {}) {
  const { s = S.man * .8, col = INK, light = null, seed = 4, spears = .7, arrows = 1 } = o, r = rng(S.seed + seed), step = (u1 - u0) / n;
  for (let k = 0; k < n; k++) { const x = S.X(u0 + step * (k + .5 + (r() - .5) * .3)), z = s * lerp(.92, 1.08, r()), dir = r() < .5 ? 1 : -1, sl = Math.atan2(g(x + s * .4) - g(x - s * .4), s * .8), kind = [0, 2, 1][k % 3], gap = m => x + m * s * lerp(.8, 1.05, r());
    c.fillStyle = col; if (r() < spears) { const X = gap(1); spear(c, X, g(X) + 3, s * lerp(.8, 1.1, r()), lerp(-.3, .4, r()), r() < .5); } for (let j = 0; j < arrows; j++) { const X = gap(j % 2 ? 1 : -1); arrow(c, X, g(X) + 2, s * lerp(.34, .44, r()), lerp(.2, .5, r())); }
    c.save(); c.translate(x, g(x) + 2); if (kind !== 2) c.rotate(sl); fallen(c, 0, 0, z, { dir, kind, light, col }); c.fillStyle = col; if (kind === 1) for (const q of [-.06, .13]) arrow(c, q * z * dir, -z * .14, z * .36, .3 + q); if (kind === 2) arrow(c, -.14 * z * dir, -z * .42, z * .34, -.75 * dir); c.restore(); }
}
// a tall war banner on its pole; torn 0..1. o: col, lean, crest, y
export function banner(S, u, s, torn = .5, o = {}) {
  const x = S.X(u), red = S.P === PAL.blood || S.def?.pal === 'wine', { col = red ? INK : RED, lean = torn * .16, crest = true, dir = 1 } = o, r = rng(S.seed + Math.round(u * 71)), N = 16, W = .27, H = .66, bite = Array.from({ length: N + 1 }, (_, k) => r() < torn * .7 ? r() * torn * .36 : 0), p = r() * 6;
  return S.live({ draw: (c, t) => { const y = (o.y ?? S.g(x)) + 4, w = gust(t, x); c.save(); c.translate(x, y); c.rotate(lean * dir); c.scale(s * dir, s); c.fillStyle = INK; c.fillRect(-.013, -1, .026, 1.02); c.beginPath(); c.arc(0, -1.01, .026, 0, 6.3); c.fill();
    const at = (a, b) => { const z = a * (.3 + b), q = t * 3.1 - b * 5 - a * 1.6 + p; return [a * W * (1 - .1 * w * b) + sin(q) * .032 * z * (.4 + w), -.965 + b * H + a * .02 + cos(q) * .016 * z - w * .05 * z]; }; // cloth: a across, b down
    const e = []; for (let k = 0; k <= N; k++) e.push(at(1 - bite[k], k / N * (1 - torn * .12))); // the free edge, bitten
    const m = 7; for (let k = 0; k <= m; k++) { const a = 1 - k / m; e.push(at(a, 1 - torn * (k % 2 ? .3 : .02) * (.55 + .45 * sin(k * 2.7 + p)) - torn * .1 * (1 - a))); } for (let k = N; k >= 0; k -= 2) e.push(at(0, k / N * (1 - torn * .1)));
    const cloth = new Path2D(); e.forEach((q, i) => i ? cloth.lineTo(...q) : cloth.moveTo(...q)); cloth.closePath();
    const hole = (a, b, z) => { for (let k = 0; k <= 7; k++) { const f = k / 7 * 6.283, d = z * (k % 2 ? 1 : .55), q = at(clamp(a + cos(f) * d), b + sin(f) * d * .55); k ? cloth.lineTo(...q) : cloth.moveTo(...q); } cloth.closePath(); }; if (torn > .3) hole(.68, .54, .2 * torn); if (torn > .55) hole(.3, .76, .24 * torn);
    c.fillStyle = col; c.fill(cloth, 'evenodd'); if (crest) { c.save(); c.clip(cloth, 'evenodd'); const [a, b] = at(.5, .24); c.fillStyle = S.P[4]; c.beginPath(); c.arc(a, b, .082, 0, 6.3); c.fill(); c.fillStyle = col; for (let k = 0; k < 3; k++) { const z = k * 2.094 - PI / 2; c.beginPath(); c.arc(a + cos(z) * .036, b + sin(z) * .036, .03, 0, 6.3); c.fill(); } c.restore(); }
    c.fillStyle = INK; c.save(); c.translate(0, -.975); c.rotate(.02); c.fillRect(-.03, -.012, W + .05, .024); c.restore(); c.restore(); } });
}

// ---------- crows ----------
function crowSits(c, x, y, s, dir, peck, caw) { c.save(); c.translate(x, y); c.scale(s * dir, s); c.fillRect(-.02, -.34, .08, .36); c.fillRect(.17, -.34, .08, .36); c.translate(.08, -.45); c.rotate(peck); c.beginPath(); c.moveTo(-1.28, .34); c.lineTo(-1.1, .12); c.quadraticCurveTo(-.55, -.42, .1, -.55); c.quadraticCurveTo(.2, -1.02, .55, -.98); c.quadraticCurveTo(.8, -.95, .84, -.76); c.lineTo(1.3, lerp(-.64, -.82, caw)); c.lineTo(.86, -.6); if (caw > .1) c.lineTo(1.2, -.46); c.lineTo(.74, -.5); c.quadraticCurveTo(.66, .1, .1, .22); c.quadraticCurveTo(-.4, .3, -.75, .22); c.closePath(); c.fill(); c.restore(); }
function crowFlies(c, x, y, s, f, dir) { c.save(); c.translate(x, y); c.scale(s * dir, s); c.fill(poly([[-1.25, -.14], [-1.15, .16], [-.5, .12], [.3, .2], [.7, .1], [1.2, .06], [.75, -.12], [.4, -.18], [-.5, -.08]]));
  const b = Math.abs(f), W = (x0, k) => { c.beginPath(); c.moveTo(x0 + .34, -.06); c.quadraticCurveTo(x0 + .42, -.75 * f * k, x0 - lerp(.75, .1, b), -1.5 * f * k); for (const [a, e] of [[-.16, 1.18], [-.3, 1.3], [-.34, .98], [-.5, 1.04], [-.46, .72], [-.62, .7]]) c.lineTo(x0 + a - lerp(.7, 0, b), -e * f * k); c.quadraticCurveTo(x0 - .4, -.3 * f * k, x0 - .42, .06); c.closePath(); c.fill(); }; W(.05, 1); W(.4, .84); c.restore(); } // near wing, far wing, fingered tips
// they peck and call, and lift off as he comes near. o: size, perch [[x, y], ...] for roofs, posts, carts
export function crows(S, u, n, o = {}) {
  const { size = 15, perch = [] } = o, r = rng(S.seed + u * 60), x0 = S.X(u), L = Array.from({ length: n }, (_, k) => ({ at: perch[k], dx: ((k - perch.length + .5) / Math.max(1, n - perch.length) - .5) * size * (n - perch.length) * 3 + (r() - .5) * size, d: r() * .55, a: lerp(.5, 1.1, r()), s: lerp(.88, 1.15, r()), p: r() * 6.3, f: r() < .5 ? -1 : 1 })), a = S.keep('crows', () => ({ up: -1, way: 1 })); // once up they are gone for the walk
  return S.live({ draw: (c, t, w, dt) => { if (a.up < 0 && S.near(w, x0, w.h * .95)) { a.up = 0; a.way = Math.sign(x0 - w.x) || 1; w.sound('wings'); } if (a.up >= 0) a.up += dt; const { up, way } = a; if (up > 25) return; c.fillStyle = INK;
    for (const b of L) { const x = b.at ? b.at[0] : x0 + b.dx, y = b.at ? b.at[1] : S.g(x) + 1, q = up - b.d, z = size * b.s; if (q <= 0) { const m = sin(t * .9 + b.p), hop = up >= 0 ? 0 : Math.max(0, sin(t * 1.3 + b.p * 3) - .96) * 60; crowSits(c, x, y - hop, z, b.f, b.at ? 0 : smooth((sin(t * 1.5 + b.p) - .55) * 4) * .75, smooth((m - .86) * 9)); }
      else { const d = b.f > 0 || b.d < .3 ? way : -way; crowFlies(c, x + d * (q * 90 + q * q * 22) * cos(b.a), y - z - q * 120 * sin(b.a) - q * q * 10, z, .3 + .8 * sin(q * 12 + b.p) * (q > 1.6 && sin(q * 2 + b.p) > .3 ? .3 : 1), d); } } } });
}

// ---------- sky ----------
function bank(S, seed, v, deep, wide) { // a hanging bank of smoke: uneven billows along a slow wave
  const r = rng(seed), p = new Path2D(), x1 = S.x + S.w + 90, a = r() * 6, Y = x => S.Y(v + deep * (sin((x - S.x) / S.h * 2.1 + a) * .6 + sin((x - S.x) / S.h * 4.7 + a * 2) * .4)); let x = S.x - 90, big = true; p.moveTo(x, S.y - S.h * .5); p.lineTo(x, Y(x));
  while (x < x1) { const w = S.h * wide * (big ? lerp(.8, 1.3, r()) : lerp(.3, .55, r())), y0 = Y(x), y1 = Y(x + w), d = w * lerp(.3, .46, r()); p.bezierCurveTo(x - w * .1, y0 + d, x + w * .72, y1 + d * 1.25, x + w, y1); x += w; big = r() < .5 ? !big : big; }
  p.lineTo(x, S.y - S.h * .5); p.closePath(); return p;
}
export function ashSky(S, o = {}) { // use in place of S.sky(): smoke hangs from the top of the panel. o: low 0..1 how far down
  const { low = .3, dots = .8 } = o, P = S.P; S.sky(dots); const a = bank(S, S.seed + 3, low, .09, .3), b = bank(S, S.seed + 4, low * .4, .1, .36), ca = mix(P[0], P[1], .3), cb = mix(P[0], P[3], .42);
  S.live({ draw: (c, t) => { t = slow(t); for (const [p, k, z, m] of [[a, ca, .05, 26], [b, cb, .037, -34]]) { c.save(); c.translate(sin(t * z * 2 + 1) * m, sin(t * .21 + m) * 3); c.fillStyle = k; c.fill(p); c.restore(); } } }); S.par = .15;
}
export function ashFall(S, n, col) { // flakes turning down slowly; put it after the walker
  const r = rng(S.seed + 23), L = Array.from({ length: n }, () => [r(), r(), lerp(.6, 1.4, r()), r() * 6.3]), k = col || mix(S.P[4], S.P[2], .25); return S.live({ draw: (c, t) => { t = slow(t); c.fillStyle = k; c.beginPath(); for (const [a, b, s, p] of L) { const x = S.x - 20 + ((a + t * .012 * s) % 1) * (S.w + 40) + sin(t * .7 * s + p) * 12, y = S.y - 10 + ((b + t * .035 * s) % 1) * (S.h + 20), z = 3.6 * s, f = .35 + .65 * Math.abs(sin(t * 1.2 * s + p)), q = p + t * .4; for (const [i, d] of [[0, 1], [1.4, .7], [2.7, 1], [4.4, .75]]) { const X = x + cos(q + i) * z * d, Y = y + sin(q + i) * z * d * f; i ? c.lineTo(X, Y) : c.moveTo(X, Y); } c.closePath(); } c.fill(); } });
}
