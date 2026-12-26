// What he rides: the horse and the river boat. Both face right, black, hooves (or waterline) at y.
import { INK, lerp, clamp, smooth, poly, taper } from './art.js';
const D2 = Math.PI / 180, WALK = 3; // three walking strides cover the same ground as one galloping stride
export const HORSE_CYCLE = 3; // ground covered while ph grows by 1, in withers heights. Same number at every speed: ph += dist / (h * HORSE_CYCLE)

const rot = ([x, y], a, [px, py] = [0, 0]) => { const s = Math.sin(a), k = Math.cos(a); x -= px; y -= py; return [px + x * k - y * s, py + x * s + y * k]; };
const add = (a, b, s = 1) => [a[0] + b[0] * s, a[1] + b[1] * s], mid = (a, b, t = .5) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
const down = (a, l) => [Math.sin(a) * l, Math.cos(a) * l]; // a from straight down, forward positive
function blob(c, P, k = .17) { // smooth closed outline
  const n = P.length; c.beginPath(); c.moveTo(...P[0]);
  for (let i = 0; i < n; i++) { const a = P[(i + n - 1) % n], b = P[i], d = P[(i + 1) % n], e = P[(i + 2) % n]; c.bezierCurveTo(b[0] + (d[0] - a[0]) * k, b[1] + (d[1] - a[1]) * k, d[0] - (e[0] - b[0]) * k, d[1] - (e[1] - b[1]) * k, ...d); } c.fill();
}
// path through keys; before and after it the hoof moves with the ground, so it lands and leaves without a jerk
function keys(K, q, v) { const m = K.length - 1, i = Math.min(m - 1, Math.floor(q * m)), u = q * m - i, g = j => j < 0 ? [K[0][0] + v / m, K[0][1]] : j > m ? [K[m][0] - v / m, K[m][1]] : K[j], a = g(i - 1), b = g(i), d = g(i + 1), e = g(i + 2);
  return [0, 1].map(z => .5 * (2 * b[z] + (d[z] - a[z]) * u + (2 * a[z] - 5 * b[z] + 4 * d[z] - e[z]) * u * u + (3 * b[z] - a[z] - 3 * d[z] + e[z]) * u * u * u)); }

// ---- gaits. Withers at 100 units. at: when each hoof lands [far hind, near hind, far fore, near fore] ----
const TOE = 13, HIP = [-29, -79], ELB = [22, -58], FORE = [26, 20.5], FEM = 23, TIB = 29, CAN = 25.5, DEL = 24 * D2;
const GAIT = {
  walk: { len: 100 * HORSE_CYCLE / WALK, duty: .62, at: [.5, 0, .75, .25], load: 38, flex: [34, 28],
    fore: [[-20, -19.5], [1, -20.5], [21, -15.5]], hind: [[-24, -18], [-2, -19], [20, -15.5]] },
  gallop: { len: 100 * HORSE_CYCLE, duty: .235, at: [0, .13, .33, .485], load: 60, flex: [58, 50],
    fore: [[-37, -32], [-19, -45], [6, -46], [29, -33], [38, -20]], hind: [[-45, -27], [-30, -41], [-4, -42], [20, -30], [34, -18]] },
};
function hoof(G, i, ph) { // fetlock place (x from the root of the leg), pastern angle, how much weight is on it
  const hind = i < 2, u = ((ph - G.at[i]) % 1 + 1) % 1, D = G.duty, A = G.len * D / 2, off = hind ? -2 : 3;
  const land = 26 * D2, lift = -24 * D2, up = (tx, a) => add([tx, 0], down(a, TOE), -1);
  if (u < D) { const q = u / D, a = (q < .5 ? lerp(land, G.load * D2, Math.sin(q * Math.PI)) : q < .72 ? lerp(G.load * D2, 24 * D2, smooth((q - .5) / .22)) : lerp(24 * D2, lift, smooth((q - .72) / .28))); return { p: up(off + lerp(A, -A, q), a), a, on: 1, q, fl: 0 }; }
  const q = (u - D) / (1 - D), K = [up(off - A, lift), ...G[hind ? 'hind' : 'fore'].map(([x, y]) => [x + off, y]), up(off + A, land)];
  return { p: keys(K, q, G.len * (1 - D)), a: lerp(lift, land, smooth(q)), on: 1 - smooth(Math.min(q, 1 - q) / .16), q, fl: G.flex[+hind] * D2 * Math.sin(Math.PI * Math.min(1, q * 1.12)) ** .8 };
}
function bones(o, x0 = o.x, y0 = o.y) { // every joint of the horse for this moment
  const { h, face = 1, ph = 0, speed = 0, t = 0, ground, sink = 0, lean = 0 } = o, k = h / 100, go = smooth(speed / .22), run = smooth((speed - .45) / .3), g = ((ph % 1) + 1) % 1, wk = (g * WALK) % 1, S = (p, q) => Math.sin(6.2832 * (p - q)), use = ground && x0 !== undefined;
  const gy = x => use ? clamp((ground(x0 + x * k * face) - y0) / k, -30, 30) : 0, gf = gy(24), gh = gy(-32), slope = Math.atan2(gf - gh, 56), walk = go * (1 - run);
  const pitch = slope * .85 + lean + run * (-4.6 * S(g, -.1) - .4) * D2 + walk * 1.1 * D2 * S(wk * 2, .1), bob = (gf + gh) / 2 + sink * 100 + run * (2.6 - 4.4 * S(g, .63)) + walk * (.8 + .9 * S(wk * 2, .05)) - (1 - go) * .25 * Math.sin(t * 1.3), pel = run * 9 * D2 * S(g, .66); // the loins fold under him in the air
  const B = p => add(rot(p, pitch, [0, -76]), [0, bob]), H = p => B(rot(p, -pel, [-10, -90])), legs = [];
  for (let i = 0; i < 4; i++) {
    const hind = i < 2, near = i % 2, a = hoof(GAIT.walk, i, wk), b = hoof(GAIT.gallop, i, g), mixv = z => lerp(a[z], b[z], run), rest = [hind ? (near ? -4 : 5) : (near ? 4.5 : -1.5), 0], ra = 27 * D2;
    let on = lerp(1, mixv('on'), go), pa = lerp(ra, mixv('a'), go), fl = mixv('fl') * go, root = hind ? HIP : ELB, f = mid(add(rest, down(ra, TOE), -1), mid(a.p, b.p, run), go); f = [f[0] + root[0] + (hind ? -3 : 3), f[1]]; f[1] += gy(f[0] + Math.sin(pa) * TOE);
    let r = hind ? H(HIP) : B(ELB), kn, el, can;
    if (hind) { const L = Math.hypot(FEM + CAN * Math.cos(DEL), CAN * Math.sin(DEL)), of = Math.atan2(CAN * Math.sin(DEL), FEM + CAN * Math.cos(DEL)); let d = add(f, r, -1), n = Math.hypot(...d), mx = (L + TIB) * .992; if (n > mx) { r = add(f, d, -mx / n); d = add(f, r, -1); n = mx; }
      const an = Math.atan2(d[1], d[0]) - Math.acos(clamp((n * n + L * L - TIB * TIB) / (2 * n * L), -1, 1)) - of; el = add(r, [Math.cos(an) * FEM, Math.sin(an) * FEM]); can = an + DEL; kn = add(f, [Math.cos(can) * CAN, Math.sin(can) * CAN], -1); // stifle and hock always bend together
    } else { const [U, C] = FORE, mx = (U + C) * .998, sw = f[0] - ELB[0]; r = B([ELB[0] + sw * .27, ELB[1] - Math.max(0, sw) * .05]); let dx = f[0] - r[0]; r = [r[0], lerp(r[1], f[1] - Math.sqrt(Math.max(400, mx * mx - dx * dx)), on)]; // the leg under weight is a straight post
      let d = add(f, r, -1), n = Math.hypot(...d); if (n > mx) { r = add(f, d, -mx / n); d = add(f, r, -1); n = mx; } const an = Math.atan2(d[1], d[0]) - Math.acos(clamp((n * n + U * U - C * C) / (2 * n * U), -1, 1)); kn = add(r, [Math.cos(an) * U, Math.sin(an) * U]); el = r; can = Math.atan2(f[1] - kn[1], f[0] - kn[0]); }
    const ca = Math.PI / 2 - (can < -Math.PI / 2 ? can + 2 * Math.PI : can), sw = ca + 12 * D2 - fl; pa = lerp(sw, pa, on); const toe = add(f, down(pa, TOE)), flat = Math.min(0, pa - 12 * D2), sole = -lerp(pa - 30 * D2, flat, on) + (use ? slope * on : 0);
    legs.push({ hind, near, r, el, kn, f, toe, sole });
  }
  const nod = run * 5 * S(g, .78) + walk * 3.4 * S(wk * 2, .32) + (1 - go) * 1.6 * Math.sin(t * .7), na = lerp(lerp(52, 41, go), 30, run) + nod, ha = lerp(lerp(56, 47, go), 33, run) - nod * .6 + (1 - go) * 2 * Math.sin(t * .43); // neck above, face below the horizon
  const w = B([17, -96]), poll = add(w, rot([lerp(51, 54, run), 0], -na * D2 + pitch * .5));
  return { k, face, go, run, g, wk, B, H, legs, poll, ha: ha * D2 + pitch * .4, na: na * D2 };
}
// Where he sits, from the hooves' point (x, y) of the horse, in page units. hand = where the reins end, foot = the stirrup.
// On uneven ground pass x and y too: saddle({ ...o, x, y }). horse() returns the same thing.
export function saddle(o) { return seat(bones(o)); }
function seat(b) { const f = b.face * b.k, q = p => ({ x: p[0] * f, y: p[1] * b.k }), s = b.B([3, -98.5]), a = b.B([13, -98.5]); return { ...q(s), tilt: Math.atan2(a[1] - s[1], a[0] - s[0]) * b.face, hand: q(b.B([23, -114])), foot: q(b.B([11, -57])) }; }

// o: h (height at the withers), face, ph, speed 0..1 (0 stands, .3 walks, 1 gallops), t, wind, ground(x) -> y, light, tack, rider (0 or false: the reins lie on the neck, 1: in his hands), sink and lean: how far his weight presses the back down (parts of h) and tips it (radians)
export function horse(c, x, y, o) {
  const { t = 0, wind = .3, light = null, tack = true, rider = true } = o, b = bones(o, x, y), { k, face, go, run, g, wk, B, H, legs, poll, ha } = b;
  c.save(); c.translate(x, y); c.scale(k * face, k); c.fillStyle = INK; c.strokeStyle = INK; c.lineJoin = c.lineCap = 'round';
  const blow = clamp(run + go * .12 + wind * .22);
  // tail: hangs to the hocks, streams out when he runs
  const dock = H([-45, -89]), beat = t * lerp(1.5, 7, run) + g * 6.2832 * run;
  for (let j = 0; j < 6; j++) { const q = j / 5 - .5, w = Math.sin(beat - j * .35), w2 = Math.sin(beat - 1.3 - j * .45), a = [[0, 0], [-7.5 - q * 3, 7], [-11 - q * 8 + w * .8, 28], [-7 - q * 12 + w2 * 2.4, 58 - Math.abs(q) * 14]], z = [[0, 0], [-14, -6 + q * 4 + w], [-33, -1 + q * 9 + w * 4], [-60 + (j * 7 % 5) * 5, 9 + q * 19 + w2 * 7]];
    taper(c, a.map((p, i) => add(dock, mid(p, z[i], blow))), 9.5, 1.3, 14); }
  // legs, far pair first
  for (const L of legs) { const { hind, el, kn, f, toe, sole, r } = L;
    if (hind) { const ax = Math.atan2(f[1] - kn[1], f[0] - kn[0]), ux = [Math.cos(ax), Math.sin(ax)], back = [-ux[1], ux[0]], gn = Math.atan2(kn[1] - el[1], kn[0] - el[0]) + Math.PI / 2, gb = [Math.cos(gn), Math.sin(gn)], cap = add(add(kn, back, 4.6), ux, -5.4), m = q => mid(el, kn, q), bt = add(H([-49, -77]), add(r, H(HIP), -1), .2), ham = (q, e) => { const p = mid(bt, cap, q), d = add(el, p, -1), l = Math.hypot(...d) || 1; return add(p, d, e / l); };
      blob(c, [H([-20, -92]), H([-42, -90]), bt, ham(.4, 1), ham(.75, 4), m(.6), add(m(.1), gb, -7.4), add(el, [6, -1]), mid(add(el, [6, -3]), B([4, -58]), .5), B([6, -66])], .16); // croup, buttock, thigh, stifle
      taper(c, [add(el, [0, .5]), add(mid(el, B([10, -61]), .5), [0, -1]), B([10, -61])], 15, 6, 6); c.beginPath(); c.arc(el[0], el[1] + .5, 7.5, 0, 6.3); c.fill(); // fold of skin at the flank
      blob(c, [add(el, gb, 13), add(m(.4), gb, 8.6), add(m(.75), gb, 4.6), cap, add(add(kn, back, 4), ux, 2), add(add(kn, back, 2.8), ux, 9), add(add(kn, back, -2.7), ux, 9), add(add(kn, back, -3.9), ux, 1), add(m(.8), gb, -4.2), add(m(.42), gb, -7.6), add(el, gb, -7)], .15); // gaskin and the point of the hock
      taper(c, [add(kn, back, .4), mid(kn, f, .35), f], 7.6, 5.2, 8); }
    else { const sh = B([33, -74]); blob(c, [B([18, -88]), B([40, -84]), add(sh, [11, 6]), add(el, [10.5, 1]), add(el, [2, 7]), add(el, [-9.5, 1]), B([12, -70])], .16);
      const an = Math.atan2(kn[1] - el[1], kn[0] - el[0]) + Math.PI / 2, n = [Math.cos(an), Math.sin(an)], m = q => mid(el, kn, q); blob(c, [add(el, n, 9), add(m(.35), n, 7), add(m(.75), n, 4.2), add(kn, n, 4), add(kn, n, -4.3), add(m(.75), n, -4), add(m(.35), n, -7.2), add(el, n, -9.5), add(el, [0, -8])], .15);
      c.beginPath(); c.arc(...kn, 4, 0, 6.3); c.fill(); taper(c, [kn, mid(kn, f), f], 7, 4.9, 6); }
    c.beginPath(); c.arc(...f, 3.2, 0, 6.3); c.fill(); const Q = p => add(toe, rot(p, sole)); taper(c, [f, Q([-5, -4.6])], 5.4, 5.6, 3); c.fill(poly([[.5, 0], [-8, 0], [-7.8, -4.4], [-2.9, -6.8]].map(Q)));
  }
  // trunk
  blob(c, [B([20, -100.5]), B([10, -97]), B([-3, -94]), H([-15, -95.5]), H([-27, -98]), H([-39, -94]), H([-48, -85]), H([-48, -75]), H([-34, -64]), mid(H([-18, -59.5]), B([-18, -59.5])), B([-3, -55.5]), B([12, -52.5]), B([25, -54]), B([38, -59]), B([46.5, -70]), B([45, -80]), B([33, -92])], .165);
  // neck and head
  const F = p => add(poll, rot(p, ha)), wi = B([12, -98]), ch = B([46.5, -71]), thr = F([5, 12]), up = [Math.sin(b.na) * -1, -Math.cos(b.na)], crest = q => add(mid(wi, F([-1, -4]), q), up, Math.sin(Math.PI * q) * 4.2 + 1.2 * q);
  c.beginPath(); c.moveTo(...B([2, -92])); c.quadraticCurveTo(...B([9, -97.5]), ...crest(.12)); for (let q = .2; q <= 1; q += .1) c.lineTo(...crest(q)); c.lineTo(...F([8, 2])); c.lineTo(...thr); c.quadraticCurveTo(...add(mid(ch, thr, .5), up, 7), ...ch); c.lineTo(...B([30, -62])); c.closePath(); c.fill();
  blob(c, [[-2, -3], [4, -6], [13, -6.4], [25, -4.2], [35, -4], [40.5, -2], [41.5, 2], [38, 5.4], [33, 6.2], [28, 4.8], [21, 8], [13, 12], [5, 12.4], [-1, 7]].map(F), .16);
  const fk = (1 - go) * .25 * Math.max(0, Math.sin(t * 1.9) - .8) * 5 - run * .1; for (const [e, z] of [[0, 0], [3, .2]]) c.fill(poly([[-2.6, 0], [-2.2, -6], [.8, -11.5], [2.8, -5], [2.6, .5]].map(p => F(add(rot(p, fk + z - .62), [e, -4])))));
  // mane
  for (let j = 0; j < 15; j++) { const q = .12 + j / 14 * .88, p = add(crest(q), up, -1.5), L = lerp(10, 15, Math.sin(j * 2.4) * .5 + .5) * lerp(.85, 1.35, run), w = Math.sin(t * lerp(1.6, 9, run) - j * .8 + g * 6.28 * run), a = lerp(2.05 + .12 * w, 2.98 + .24 * w, blow) - .12, u = [Math.cos(a), Math.sin(a)], n = [-u[1], u[0]], m = add(p, u, L * .5), tip = add(add(p, u, L), n, w * 2.6 * blow - 1.5);
    c.beginPath(); c.moveTo(...add(p, [5, .5])); c.quadraticCurveTo(...add(m, n, 3.6), ...tip); c.quadraticCurveTo(...add(m, n, -2.6), ...add(p, [-7, 7])); c.fill(); }
  c.beginPath(); c.moveTo(...F([-2, -4])); c.quadraticCurveTo(...F([6, -9.5]), ...F([13 - run * 7, -7.5 - run * 2])); c.lineTo(...F([8, -4])); c.fill(); // forelock
  if (tack) { const m = F([33, 5.6]), hd = B([lerp(19, 23, +rider), lerp(-100, -114, +rider)]); // saddle, reins
    blob(c, [[-10, -97.5], [-7, -99], [2, -97.6], [10, -99.6], [14, -102.5], [17, -99], [6, -93], [-8, -92]].map(B), .16); c.lineWidth = .9; c.beginPath(); c.moveTo(...m); c.quadraticCurveTo(...add(mid(m, hd), [0, 9 - run * 5]), ...hd); c.stroke();
    if (light) { c.strokeStyle = light; c.lineWidth = .9; c.beginPath(); c.moveTo(...B([-10, -93])); c.lineTo(...B([-8, -72])); c.quadraticCurveTo(...B([3, -69]), ...B([14, -71])); c.lineTo(...B([15.5, -95])); c.stroke(); c.beginPath(); c.moveTo(...F([5, -5])); c.lineTo(...F([9, 11])); c.moveTo(...F([27, -4])); c.lineTo(...F([28.5, 4.6])); c.moveTo(...F([7.6, 5])); c.lineTo(...F([28, .6])); c.stroke(); } }
  if (light) { c.fillStyle = light; c.fill(poly([[10.6, -3.6], [14.2, -2.9], [11.6, -1.9]].map(F))); }
  c.restore(); return seat(b);
}

// ---- the river boat. s = one unit; the hull is 3.1 s long, waterline at y ----
// o: s, t, bob (0..1.5, how lively), sink and lean (pressed down by his step: parts of s, radians), face, v 0..1 (how fast it moves: wake and oar), light (wake colour), oar false = shipped
const rock = ({ t = 0, bob = 1, v = 0, sink = 0, lean = 0 }) => ({ dy: Math.sin(t * 1.15) * .022 * bob + sink, a: (Math.sin(t * .83 + .6) * .014 + Math.sin(t * 1.9) * .005) * bob - v * .012 + lean });
const SCULL = 4; // strokes of the oar, radians a second
export function boatSeat(o) { // the plank he sits on, from the boat's (x, y). floor = where his feet go, oar = the oar's handle
  const { s, face = 1 } = o, { dy, a } = rock(o), q = p => { const r = rot(p, a); return { x: r[0] * s * face, y: (r[1] + dy) * s }; }; return { ...q([.1, -.23]), tilt: a * face, floor: q([.36, -.06]), oar: q(handle(o)) };
}
const pivot = [.56, -.24], wave = ({ t = 0, v = 0, oar = true }) => [t * SCULL, oar ? smooth(v * 2) : 0], handle = o => { const [p, k] = wave(o); return [.35 - Math.cos(p) * .1 * k, -.53 - Math.sin(p) * .035 * k]; }; // he pushes the handle forward and the blade goes back through the water, then it comes out
export function boatHull(c, x, y, o) {
  const { s, t = 0, face = 1, v = 0, light = null, oar = true } = o, { dy, a } = rock(o);
  c.save(); c.translate(x, y); c.scale(s * face, s); c.fillStyle = INK; c.lineCap = c.lineJoin = 'round';
  // broken reflection
  c.beginPath(); for (let j = 0; j < 5; j++) { const w = (1.28 - j * .2) * (1 + .06 * Math.sin(t * 1.7 + j * 2)), q = Math.sin(t * 1.3 + j * 1.7) * .05 * (1 + j * .3); c.roundRect(-w + q, .1 + j * .062, w * 2.05, .034 - j * .004, .015); } c.globalAlpha = .42; c.fill(); c.globalAlpha = 1;
  c.save(); c.translate(0, dy); c.rotate(a);
  // hull: square stern, flat bottom, long low prow
  c.beginPath(); c.moveTo(-1.5, -.35); c.quadraticCurveTo(-.8, -.2, .1, -.2); c.quadraticCurveTo(.95, -.2, 1.62, -.44); c.lineTo(1.68, -.39); c.quadraticCurveTo(1.42, -.08, 1.1, .1); c.lineTo(-1.24, .1); c.quadraticCurveTo(-1.38, -.06, -1.5, -.35); c.closePath(); c.fill();
  c.fillRect(-.12, -.25, .5, .05); c.fillRect(-.98, -.3, .07, .1); c.fillRect(1.02, -.34, .06, .12); // plank, ribs
  if (light) { c.strokeStyle = light; c.lineWidth = .014; c.beginPath(); c.moveTo(-1.4, -.265); c.quadraticCurveTo(-.75, -.13, .1, -.13); c.quadraticCurveTo(.95, -.13, 1.5, -.33); c.stroke(); }
  if (oar) { const [p, k] = wave(o), up = Math.max(0, -Math.sin(p)) * k, h = handle(o), d = add(pivot, h, -1), l = Math.hypot(...d), u = [d[0] / l, d[1] / l], n = [-u[1], u[0]], e = add(pivot, u, .56 - .2 * up), m = add(pivot, u, .3 - .16 * up), at = (q, z) => add(q, n, z); // the oar, on our side of the hull
    if (light) { c.strokeStyle = light; c.lineWidth = .085; c.beginPath(); c.moveTo(...h); c.lineTo(...m); c.stroke(); c.lineWidth = .15; c.beginPath(); c.moveTo(...m); c.lineTo(...add(e, u, -.03)); c.stroke(); }
    c.strokeStyle = c.fillStyle = INK; c.lineWidth = .055; c.beginPath(); c.moveTo(...add(h, u, -.03)); c.lineTo(...m); c.stroke(); c.fill(poly([at(m, .026), at(add(m, u, .06), .056), at(e, .06), at(e, -.06), at(add(m, u, .06), -.056), at(m, -.026)]));
    if (light && k > .1 && up < .25) { c.strokeStyle = light; c.lineWidth = .02; c.globalAlpha = k * (1 - up * 4); c.beginPath(); c.ellipse(e[0], e[1] - .03, .17, .03, 0, 0, 6.3); c.stroke(); c.globalAlpha = 1; } }
  c.restore();
  if (light) { c.fillStyle = light; const line = (x0, y0, w, h, al) => { c.globalAlpha = al; c.beginPath(); c.roundRect(x0, y0, w, h, h / 2); c.fill(); }; // water at the hull, then the wake
    for (let j = 0; j < 4; j++) { const q = Math.sin(t * 1.4 + j * 1.9); line(-1.25 + j * .62 + q * .05, .085 + .008 * (j % 2), .42 + q * .1, .02, .75); }
    if (v > .02) { const f = smooth(v); c.globalAlpha = .95 * f; for (const [z, l] of [[0, .34], [.3, .24]]) { const q = Math.sin(t * 5 + z * 9) * .03; c.beginPath(); c.moveTo(1.42 - z, .115); c.quadraticCurveTo(1.17 - z, .045 - q * .6 - l * .1 * f, .95 - z - l, .115); c.closePath(); c.fill(); }
      for (let j = 0; j < 9; j++) { const q = (j / 9 + t * .16 * (.4 + v)) % 1, w = (.55 - q * .3) * f; line(-1.35 - q * 2.5 * f - w * .5, .1 + (j % 3) * (.05 + q * .12), w, .026 * (1 - q * .5), .85 * f * Math.sin(Math.PI * Math.min(1, q * 1.15 + .1)) ** .7); } } c.globalAlpha = 1; }
  c.restore(); return boatSeat(o);
}
