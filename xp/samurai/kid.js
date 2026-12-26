// The hero: a scared, lost child. 100 units tall, (0, 0) = his feet (or the saddle, the plank), faces right.
// ONE body for the whole book: head, coat, patch, scarf and the length of every limb are the constants below, and a pose only says where the joints go. Only the hat and the sword can leave him.
import { INK, lerp, clamp, smooth, poly, taper, rng } from './art.js';
const RED = '#d4202c', TAU = 6.2832, PI = Math.PI, { sin, cos, hypot, max, min } = Math;
const HEAD = 13.4, BRIM = 1.42, NECK = 20, BACK = 25.2, LEG = 20, ARM = 17, ANKLE = 3, STRIDE = 56.67; // STRIDE: ground covered while ph grows by 1
export const CYCLE = STRIDE / 100, LONGER = .4; // the same in his heights; running, a step is this much longer

const spin = ([x, y], a) => [x * cos(a) - y * sin(a), x * sin(a) + y * cos(a)], plus = (a, b) => [a[0] + b[0], a[1] + b[1]], at = (a, l) => [sin(a) * l, -cos(a) * l]; // at: l along a direction, 0 = straight up, forward positive
const joint = (a, b, l, side) => { const dx = b[0] - a[0], dy = b[1] - a[1], d = max(.1, hypot(dx, dy)), k = Math.sqrt(max(0, l * l - d * d / 4)) * side; return [(a[0] + b[0]) / 2 - dy / d * k, (a[1] + b[1]) / 2 + dx / d * k]; }; // the knee (side -1) or elbow (side 1) between two ends
const within = (a, b, l) => { const d = hypot(b[0] - a[0], b[1] - a[1]); return d > l ? [lerp(a[0], b[0], l / d), lerp(a[1], b[1], l / d)] : b; };
const torn = (a, b, n, d, seed) => { const r = rng(seed), o = []; for (let i = 0; i <= n; i++) o.push([lerp(a[0], b[0], i / n), lerp(a[1], b[1], i / n) + (i % 2 ? -d * (.4 + r()) : d * r() * .4)]); return o; };

// ---- a pose: hip; a = lean of the back, t = turn of the coat (lying down), n = lean of the neck, nl = its length (he pulls his head in), tl = tilt of the head, tw = 1 looks ahead, -1 looks back; h1 f1 = near hand and foot, h2 f2 = far ones, r1 r2 = turn of the feet;
// hb hf = back and front end of the hem; sw = his hand on the sword and the way the blade points, gs = 1: the tip lies on the ground; g1 g2 = 1: that hand is on the grip; ey = eye open, lk = where he looks, sc = 1: the scarf streams up, bo = bowl in his hands, op = open hand, ll = light line on the leg
const tween = (A, B, u) => { const o = {}; for (const i in A) o[i] = typeof A[i] === 'number' ? lerp(A[i], B[i], u) : A[i].map((v, j) => lerp(v, B[i][j], u)); return o; };
function path(q, K) { // through the keys [q, pose] without a corner at any of them
  let i = 0; while (i < K.length - 2 && q > K[i + 1][0]) i++; const [q0, A] = K[i], [q1, B] = K[i + 1], w = q1 - q0, u = clamp((q - q0) / w), Z = K[i - 1], Y = K[i + 2], u2 = u * u, u3 = u2 * u, o = {};
  const f = (a, b, z, y) => { const d = (b - a) / w, s = (p, e, qa, qb) => { const m = p === undefined ? 0 : (e - p) / (qb - qa); return m * d <= 0 ? 0 : Math.sign(d) * min(Math.abs(m), 2 * Math.abs(d)); }, m0 = s(z, b, Z?.[0], q1), m1 = y === undefined ? 0 : s(a, y, q0, Y[0]); return a * (2 * u3 - 3 * u2 + 1) + b * (3 * u2 - 2 * u3) + w * (m0 * (u3 - 2 * u2 + u) + m1 * (u3 - u2)); };
  for (const k in A) o[k] = typeof A[k] === 'number' ? f(A[k], B[k], Z?.[1][k], Y?.[1][k]) : A[k].map((v, j) => f(v, B[k][j], Z?.[1][k][j], Y?.[1][k][j])); return o;
}
const hem = (p, back = 17.5, front = 17.5, len = 29.5) => { p.hb = [p.hip[0] - back, min(-1, p.hip[1] + len)]; p.hf = [p.hip[0] + front, min(-1, p.hip[1] + len)]; return p; };

// ---- on his feet: he drags the sword, walks free, or runs a little ----
function stand({ ph, walk, run, fear, hunch, sword: s, hat, up, wind, t }) { // up: his free hand goes to the hat
  const duty = lerp(.6, .42, run), A = duty * STRIDE * (1 + LONGER * run) / 2, W = walk, R = run * W, still = 1 - W;
  const foot = off => { const u = (ph + off) % 1, v = clamp((u - duty) / (1 - duty)), rest = off ? lerp(-6, -13, s) : lerp(6, 14, s), x = u < duty ? lerp(A, -A, u / duty) : lerp(-A, A, smooth(v)), up = sin(PI * v) * lerp(5.5, 9, R) + R * 5 * sin(PI * clamp(v * 1.7)); const heel = smooth((u - duty + .16) / .16) * (1 - smooth((u - duty - .04) / .24)), toe = u > .5 ? smooth((u - .86) / .1) : 1 - smooth(u / .08); return [[lerp(rest, x, W), -up * W], (heel * lerp(.5, .95, R) - toe * .24 * (1 - R)) * W]; };
  const [f1, r1] = foot(0), [f2, r2] = foot(.5), tug = sin(ph * 4 * PI) * W * s, bob = lerp(cos((ph - .3) * 4 * PI), -2.6 * cos((ph - .21) * 4 * PI), run) * W, br = sin(t * 1.7) * still;
  const free = { hip: [R * 2, -39 + fear * 2 + hunch * 2.4 + R * 2 - bob * 1.1], a: .06 + fear * .14 + R * .2 + hunch * .2, n: .13 + fear * .2 + R * .16 + hunch * .22, tl: -.08 + fear * .2 + hunch * .16 - R * .04 };
  const drag = { hip: [3 + tug * 1.6 - still * 1.5, -34.6 + hunch * 1.6 - bob * .8], a: lerp(.26, .4, W) + fear * .02 + hunch * .1 + tug * .09, n: lerp(.4, .52, W) + hunch * .1 + tug * .04, tl: .18 + hunch * .12 + tug * .03 };
  const p = { ...tween(free, drag, s), t: 0, nl: NECK - hunch * 2.4 - fear * still + br * .3, tw: 1, f1, f2, r1, r2, sw: [-11.5 - tug * 2.4, -36.4 + tug * .8, 2.76], gs: 1, g1: s, g2: s, ey: 1, lk: .7, sc: 0, bo: 0, op: 0, ll: 0 };
  const S = plus(p.hip, at(p.a, BACK)), O = [S[0], S[1] + 3], sway = cos(ph * TAU - .3) * W, H = [S[0] + at(p.n, p.nl)[0], S[1] + at(p.n, p.nl)[1]];
  const arm = d => { const th = lerp(.1, .4, R) + d * lerp(.42, .85, R), l = lerp(32.8, 25, R); return [O[0] + sin(th) * l, O[1] + cos(th) * l]; }, chest = [S[0] + 9.5, S[1] + 7 + br * .3];
  const lost = up * (1 - hat), brim = [H[0] + lerp(20, 27, 1 - hat), H[1] + (1 - hat) * 5]; // the wind pulls: he holds the brim, and then he reaches after it
  const hold = max(smooth((fear - .35) / .4) * (1 - R), hunch); p.h1 = arm(-sway); p.h2 = arm(sway).map((v, i) => lerp(v, chest[i], hold)).map((v, i) => lerp(v, brim[i], up)); p.g2 = s * (1 - max(up, hunch)); p.op = lost; p.tl -= lost * .3; p.n -= lost * .22;
  hem(p, lerp(17.5, 19.5, s) + R * 4 + min(wind, 2) * 2 * W, lerp(17.5, 16.5, s) - R * 2, lerp(29.5, 26, s) - R * 3); return p;
}
// ---- everything else. B is how he stands now, x = { t, G (ground below (0, 0)), s (sword 0..1), fear, hold, speed, ph, gy } ----
const from = (B, d) => { const p = { ...B, r1: 0, r2: 0, tw: 1, ...d }; if (!d.hb) hem(p); return p; };
const CROUCH = { hip: [-6, -13], a: .33, n: .57, nl: 16.6, tl: .42, f1: [11, 0], f2: [3, 0], hb: [-18, -1], hf: [14, -2.5] };
const oars = (hold, s) => { const r = !s && hold?.hand; return r ? { h1: [r[0] - 1, r[1] + 1], h2: [r[0] + 2.6, r[1] + 6] } : { h1: [15, -12], h2: [19, -13] }; };
const POSES = {
  hide: (B, { t }) => [[1, from(B, { ...CROUCH, h1: [12, -23], h2: [16, -31], sw: [-9, -18.5, 2.95], g2: 0, lk: [.7, -.9, .7, 1, -.6][Math.floor(t * .55) % 5] })]], // the free hand holds the scarf to his mouth
  look: B => [[1, { ...B, tw: -1, a: B.a - .08, n: B.n - .16, tl: .04, lk: .8 }]],
  knock: (B, { t }) => { const k = t * .42 % 1, hit = k < .5 ? max(0, sin(k * 2 * PI * 3)) : 0; return [[1, from(B, { hip: [1, -37], a: .16, n: .1, nl: NECK, tl: -.2, f1: [9, 0], f2: [-8, 0], h1: [lerp(26, 31, hit), -66 - hit], sw: [-9, -36, 2.76], g1: 0 })]]; },
  // he puts out a careful hand, stops, and puts it out a little further
  feed: (B, { t, fear }) => { const near = sin(t * 1.1) * 1.1; return [[.45, from(B, { hip: [-4, -34], a: .2, n: .2, tl: .05, f1: [9, 0], f2: [-10, 0], h1: [17, -46], h2: [11, -47], g1: 0, g2: 0, op: .4 })], [1, from(B, { hip: [-3, -32], a: .36, n: .3, nl: NECK - fear * 2, tl: .02, f1: [11, 0], f2: [-12, 0], r2: .3, h1: [32 + near, -47], h2: [12, -48], g1: 0, g2: 0, op: 1 })]]; },
  meditate: (B, { t, s, fear }) => { const b = sin(t * 1.3) * .5; return [[.6, from(B, { ...CROUCH, tl: .2, h1: [6, -14], h2: [14, -24], g2: 0, sw: [-9, -16, 2.97] })], [1, from(B, { hip: [-8, -8], a: .1 + fear * .12, n: .12 + fear * .25, nl: NECK - fear * 2 + b, tl: -.04 + fear * .25, f1: [16, 0], f2: [19, 0], h1: s > .5 ? [-15, -5] : [17, -15], h2: [18, -16], sw: [-17, -5, 3.1], g2: 0, hb: [-20, -.6], hf: [7, -3], lk: .5 })]]; }, // he hugs his knees
  // on his heels in front of the monk; both hands take the bowl at q .5, then he eats
  eat: (B, { t, q }) => { const on = smooth((q - .85) / .15), k = t * .36 % 1, bite = smooth(k / .22) * (1 - smooth((k - .36) / .2)) * on, chew = k > .4 && k < .92 ? sin((k - .4) * 75) * .45 * on : 0, K = { hip: [-5, -12], f1: [-5, 0], f2: [-3, 0], hb: [-21, -.6], hf: [15, -3], g1: 0, g2: 0 };
    return [[.3, from(B, { ...CROUCH, h1: [14, -20], h2: [17, -22], g1: 0, g2: 0 })], [.5, from(B, { ...K, a: .42, n: .5, tl: .2, h1: [25, -16], h2: [31, -17], bo: 0 })], [.62, from(B, { ...K, a: .36, n: .42, tl: .18, h1: [23, -20], h2: [29, -21], bo: 1 })], [1, from(B, { ...K, a: .1 + bite * .07, n: .16 + bite * .1, nl: NECK + chew, tl: .04 + bite * .12, h1: [lerp(17, 14, bite), lerp(-26, -38, bite)], h2: [lerp(24, 22, bite), lerp(-20, -29, bite)], bo: 1, ey: 1 - bite * .95 - (k > .4 && k < .6 ? .3 * on : 0), lk: .3 })]]; },
  boat: (B, { t, hold, fear, s }) => { const f = hold?.foot, c = sin(t * 1.15 + 1) * .02 + (hold?.hand ? (hold.hand[0] - 24) * .016 : 0); return [[1, from(B, { hip: [0, -8], a: .16 + fear * .12 + c, n: .24 + fear * .26, nl: NECK - fear * 2, tl: fear * .26 - c, f1: f ? [f[0] - 6, f[1]] : [18, 16], f2: f ? [f[0] - 2, f[1]] : [22, 16], ...oars(hold, s), sw: [12, -17, 3.6], gs: 0, g2: s, hb: [-19, 1], hf: [15, 3] })]]; }, // both hands on the oar; his back goes with every stroke
  ride: (B, { ph, speed: v, hold, fear, s }) => { const beat = sin(ph * TAU + .6) * v, r = hold?.hand || [18, -14]; return [[1, from(B, { hip: [-1, -7 - v * 1.5 - beat * 1.5], a: .2 + v * .42 + fear * .06, n: .34 + v * .4, nl: NECK - fear * 2, tl: .06 + v * .16 + beat * .03, f1: [9 - v * 7, 28 - v * 3], f2: [9 - v * 7, 28 - v * 3], r1: .1 + v * .3, h1: s ? [12, -14] : [r[0] - 5, r[1] + 1], h2: r, sw: [-9 - v * 2, -17 - beat * 1.5, 3.2 + v * .1 + beat * .05], gs: 0, g2: 0, ll: 1, hb: [-19 - v * 5, 1 - v * 5], hf: [14, 7] })]]; }, // both hands in the reins
  climbboat: (B, x) => { const E = POSES.boat(B, x)[0][1]; return [[.2, from(B, { hip: [3, -31], a: .34, n: .5, tl: .3, nl: 18, f1: [13, 0], f2: [-9, 0], g2: 0, h2: [18, -44] })], [.44, from(B, { hip: [2, -31], a: .3, n: .45, tl: .3, nl: 18, f1: [19, 2], f2: [-12, x.G], r2: .4, g2: 0, h2: [25, -52], sw: [-12, -34, 2.86], gs: 0 })], [.68, { ...E, hip: [0, -19], a: .42, n: .55, f1: [15, 15], f2: [6, 16], g2: 0, h2: [24, -24], sw: [-7, -24, 3.1], hb: [-18, 7], hf: [18, 7] }], [1, E]]; },
  climbride: (B, x) => { const E = POSES.ride(B, x)[0][1]; return [[.16, from(B, { hip: [1, -27], a: .2, n: .16, tl: -.2, f1: [9, 0], f2: [-9, 0], g2: 0, h2: [20, -76], sw: [-11, -32, 2.8] })], [.34, from(B, { hip: [1, -28], a: .16, n: .1, tl: -.15, f1: [4, 9], f2: [-7, 11], r1: .6, r2: .7, g2: 0, h2: [18, -74], sw: [-12, -34, 2.8], gs: 0, hb: [-15, 0], hf: [16, 0] })], // he jumps up,
    [.52, from(B, { hip: [-5, -21], a: .55, n: .6, tl: .1, f1: [-4, 14], f2: [-13, 11], r1: .7, r2: .8, g2: 0, h2: [22, -36], sw: [-15, -29, 3], gs: 0, hb: [-24, 5], hf: [12, 7] })], [.7, { ...E, hip: [-6, -13], a: .95, n: 1, tl: .3, f1: [-32, -3], f2: [0, 20], r1: 1, sw: [-9, -22, 3.25], hb: [-28, 0], hf: [10, 6] }], // hangs over the saddle, swings his leg across
    [.86, { ...E, hip: [-1, -10], a: .4, f1: [-2, 22], r1: .5 }], [1, E]]; },
  // the first hundredth is the slip, his feet gone from under him; then he lets go and turns over in the air. Drawn turned round (0, -50), see kid()
  fall: (B, { t }) => { const w = sin(t * 13) * 3, z = cos(t * 11) * 4; const G = i => [B.sw[0] + i * cos(B.sw[2]), B.sw[1] + i * sin(B.sw[2])]; return [[FREE, from(B, { h1: G(3), h2: G(-7), hip: [-3, -31], a: -.06, n: .2, tl: .1, f1: [21, -4], f2: [-6, 0], r1: -.4, hb: [-21, -7], hf: [17, -9] })], [.1, from(B, { hip: [-1, -37], a: .1, n: .1, tl: -.1, f1: [20, -9], f2: [-15, -4], r2: .5, h1: [21, -84], h2: [-17, -80], g1: 0, g2: 0, gs: 0, op: 1, hb: [-22, -14], hf: [21, -13], lk: 1 })],
    [1, from(B, { hip: [0, -38], a: .12, n: .06, nl: NECK, tl: -.12, f1: [17 + w, -9 + z], f2: [-16 - z, -6 + w], r1: .3, r2: .7, h1: [24 - z * .6, -82 + w], h2: [-20 + w, -80 + z], g1: 0, g2: 0, gs: 0, op: 1, sc: 1, hb: [-24 + w, -18], hf: [23, -19 - w], lk: 1 })]]; },
  lie: (B, { t }) => [[0, LIE(B, t)], [1, LIE(B, t)]],
  wake: (B, { t, stand }) => [[0, LIE(B, t)], [.16, { ...LIE(B, t), n: -1.36, tl: -1.2, ey: .5 }], // the head first,
    [.45, from(B, { hip: [-2, -8.5], a: -.2, n: .1, tl: .1, f1: [24, 0], f2: [17, 0], h1: [-19, -3], h2: [12, -15], g1: 0, g2: 0, hb: [-19, -.8], hf: [15, -4], ey: 1, lk: .9 })], // sits up on one hand,
    [.72, from(B, { ...CROUCH, hip: [-3, -18], a: .45, n: .3, tl: .02, f1: [9, 0], f2: [-6, 0], r2: .5, h1: [12, -20], h2: [16, -12], g1: 0, g2: 0, hb: [-19, -1.5], hf: [18, -3] })], [1, B]], // up on his feet
};
const FREE = .0099, LIE = (B, t) => { const b = sin(t * 1.6) * .6; return from(B, { hip: [5, -9.4], a: -1.55, t: -1.5, n: -1.2, nl: 19, tl: -1.3, f1: [42, -1.6], f2: [31, 0], r1: -1.1, r2: -.1, h1: [14, -16.5 - b], h2: [-32, -2], g1: 0, g2: 0, ey: 0, sw: [-8, -4, 3.1], hb: [32, -.8], hf: [30, -18 - b] }); }; // on his back, one hand on his belly
POSES.sit = POSES.meditate;

// ---- the things ----
function blade(c, light) { // (0, 0) = his hand, grip from -15 to 9, tip at 92
  c.fillStyle = INK; taper(c, [[10, 0], [48, 2.4], [92, -2]], 5.6, 4, 12); c.fillRect(-15, -2.4, 24, 4.8); c.fillRect(7, -6.4, 2.8, 12.8); c.strokeStyle = light; c.lineWidth = .9; c.beginPath(); for (let i = 0; i < 5; i++) { c.moveTo(-13 + i * 4.2, -2.1); c.lineTo(-10.4 + i * 4.2, 2.1); } c.moveTo(8.4, -5.8); c.lineTo(8.4, 5.8); c.moveTo(18, -1.2); c.quadraticCurveTo(48, .8, 84, -2.2); c.stroke();
}
const LOW = [[30, 1.2], [48, 0], [70, 1.6], [92, 4]]; // the lower edge of the blade under its line, as it lies behind him
function tipDown(x, y, gy) { let b = 9; for (const [L, o] of LOW) { let v = .3; for (let i = 0; i < 4; i++) v = Math.asin(clamp((gy(x - L * cos(v)) + .4 - o * cos(v) - y) / L, -.9, .9)); b = min(b, v); } return PI - b; } // the lowest it can point without cutting into the ground
function strawHat(c, light) { // (0, 0) = the middle of his head
  c.save(); c.scale(HEAD * BRIM, HEAD * BRIM); c.fillStyle = INK; c.fill(new Path2D('M-1.95 .02 Q-.85 -.75 0 -1.5 Q.12 -1.58 .26 -1.48 Q1.1 -.7 2.05 .14 L1.7 .1 L1.55 -.08 Q0 -.3 -1.3 -.06 L-1.45 .16 L-1.62 .02 Z')); c.strokeStyle = light; c.lineWidth = .08; c.stroke(new Path2D('M-1.3 -.24 Q.1 -.56 1.4 -.18')); c.lineWidth = .055; c.stroke(new Path2D('M.42 -1.14 L.68 -.8 L.52 -.62')); c.restore();
}
function bowl(c, light, t) { // (0, 0) = the middle of its rim
  c.fillStyle = light; c.beginPath(); c.moveTo(-7, 0); for (let i = 0; i <= 6; i++) { const a = PI * (1 - i / 6); c.quadraticCurveTo(cos(a + .26) * 7.4, -sin(a + .26) * 6.4 - .6, cos(a) * 6.8, -sin(a) * 5.4); } c.fill(); c.fillStyle = RED; c.beginPath(); c.moveTo(-8.4, -.6); c.lineTo(8.4, -.6); c.quadraticCurveTo(7.4, 7, 3, 7.4); c.lineTo(-3, 7.4); c.quadraticCurveTo(-7.4, 7, -8.4, -.6); c.fill(); c.strokeStyle = light; c.lineWidth = .9; c.stroke(new Path2D('M-6.6 2 Q0 3.6 6.6 2'));
  c.lineWidth = .9; for (const [x, p] of [[-2, 0], [2.4, 2]]) { const k = (t * .4 + p * .3) % 1; c.globalAlpha = .7 * sin(PI * k); c.beginPath(); for (let i = 0; i <= 6; i++) c.lineTo(x + 2 + sin(i * .9 + t * 2 + p) * 1.2, -7 - k * 4 - i * 1.1); c.stroke(); } c.globalAlpha = 1;
}
// where the hat and the sword are on him: [x, y, turn], as he was drawn last. main.js takes them from here in the moment they leave him
export const things = { hat: [21, -77, .2], sword: [-11.5, -36.4, 2.76] };
export const hatAlone = strawHat, swordAlone = blade;

const seen = { t: -9, walk: 0, run: 0, up: 0 }; // the engine stops his legs in one frame when he slips or climbs on: here they come to rest
// o: h, face, ph (one stride 0..1), walk 0..1, run 0..1, t, still (a single picture: no easing), wind, gale (the wind has just taken his hat 1..0), ground(x) -> y, light, seat (how high (0, 0) is above the ground, in his heights), speed (boat, horse), tremble 0..1, pose { name, q, to }, hold { hand, foot, x, y }
// mood: fear 0..1 (back, neck, eye, brow, free hand), hunch 0..1 (huddled in rain and wind, also while he walks), sword and hat 0 or 1
// poses: '' | look | knock | hide | climb (to 'boat' or 'ride') | boat | ride | fall | lie | wake | meditate | feed (the deer) | eat
export function kid(c, o) {
  const { h, face = 1, ph = 0, t = 0, wind = .3, ground = null, light, seat = 0, speed = 0, tremble = 0, gale = 0, pose = {}, hold = null, mood = {} } = o, k = h / 100, fear = clamp(mood.fear ?? 0), hunch = clamp(+mood.hunch || 0), s = clamp(+(mood.sword ?? 0)), hat = clamp(+(mood.hat ?? 1)), G = seat * 100, fc = Math.sign(face) || 1, q = clamp(pose.q || 0), name = q || pose.name === 'wake' ? pose.name === 'climb' ? 'climb' + pose.to : pose.name : '';
  const dt = t - seen.t, e = !o.still && dt >= 0 && dt < .2 ? min(1, dt * 11) : 1; seen.t = t; const walk = seen.walk += ((o.walk || 0) - seen.walk) * e, run = seen.run += ((o.run || 0) - seen.run) * e, up = seen.up += (max(hat * smooth((wind - 1) / .55), smooth(gale)) - seen.up) * e;
  const air = name === 'fall' || name === 'boat' || name === 'ride' || name.startsWith('climb'), gy = X => G + (ground ? clamp(ground(X * k * fc) / k, -40, 40) : 0), step = X => clamp(gy(X) - G, -14, 14);
  const now = { ph: ((ph % 1) + 1) % 1, walk, run, fear, hunch, sword: s, hat, up, wind, t }, B = stand(now); let P = B; // glances over his shoulder while he is afraid
  { const g = (t * .16 + .35) % 1 * 6.25, D = 1.5 * smooth((fear - .3) / .4) * (1 - hunch), l = D > .3 ? smooth(g / .16) * smooth((D - g) / .16) : 0; B.tw = 1 - 2 * l; B.n -= l * .1; B.tl *= 1 - l * .6; }
  if (POSES[name]) { const hd = hold && Object.fromEntries(['hand', 'foot'].filter(i => hold[i]).map(i => { const v = [(hold[i].x - hold.x) * fc / k, (hold[i].y - hold.y) / k], m = c.getTransform(), a = Math.atan2(m.b, m.a); return [i, spin(v, -a * fc)]; })), x = { t, G, s, fear, hold: hd, speed, ph, q, stand: d => stand({ ...now, ...d }) }, K = POSES[name](B, x); P = path(q, K[0][0] ? [[0, B], ...K] : K); }
  // on uneven ground
  P = { ...P, hip: [...P.hip], sw: [...P.sw] }; const low = air ? 0 : name === 'hide' || name === 'meditate' || name === 'eat' ? q : name === 'lie' ? 1 : name === 'wake' ? 1 - smooth((q - .4) / .5) : 0;
  if (!air) { for (const i of ['f1', 'f2']) P[i] = [P[i][0], P[i][1] + step(P[i][0])]; for (const i of ['hb', 'hf']) P[i] = [P[i][0], P[i][1] + step(P[i][0]) * low]; P.hip[1] += step(P.hip[0]) * low; }
  if (name !== 'fall') for (const [f, r] of [['f1', 'r1'], ['f2', 'r2']]) { const a = P[r], d = max(9.4 * sin(a) + 3.4 * cos(a), -4.8 * sin(a) + 3.4 * cos(a)) - 3.4, g = air ? G : G + step(P[f][0]); if (d > 0) P[f] = [P[f][0], min(P[f][1], g - d)]; } // the toe never goes into the ground
  if (!air) { for (const i of ['f1', 'f2']) { const dx = P[i][0] - P.hip[0], y = P[i][1] - ANKLE - Math.sqrt(max(0, 39.7 ** 2 - dx * dx)); if (P.hip[1] < y) P.hip[1] = y; } } // his legs are as long as they are: the hip comes down
  if (tremble) { const w = sin(t * 31) * .55 * tremble; P.hip[0] += w * .3; P.n += w * .03; P.a += w * .012; P.sw[0] += w * .4; }
  const S = plus(P.hip, at(P.a, BACK)), T = v => plus(S, spin(v, P.t)), O = T([0, 3]), H = plus(S, at(P.n, P.nl));
  { const d = P.sw, on = [d[0] + 3 * cos(d[2]), d[1] + 3 * sin(d[2])], to = within(O, on, 33.4); if (P.g1 > P.g2 - .01) { d[0] += (to[0] - on[0]) * P.g1; d[1] += (to[1] - on[1]) * P.g1; } else { const n = within(O, d, 33.4); d[0] = n[0]; d[1] = n[1]; } } // the sword comes after his hand, not the arm after the sword
  if (name !== 'fall' || q < FREE * 1.5) { const g = tipDown(P.sw[0], P.sw[1], gy); P.sw[2] = min(lerp(P.sw[2], g, P.gs), 99); if (P.sw[2] < g) P.sw[2] = g; }
  const grip = (i, v, g) => { const w = [P.sw[0] + i * cos(P.sw[2]), P.sw[1] + i * sin(P.sw[2])]; return within(O, [lerp(v[0], w[0], g), lerp(v[1], w[1], g)], 33.6); }, h1 = grip(3, P.h1, P.g1 * s), h2 = grip(-7, P.h2, P.g2 * s), roll = name === 'fall' ? 6.5 * q : 0;
  const f1 = plus(within(P.hip, [P.f1[0], P.f1[1] - ANKLE], 39.9), [0, ANKLE]), f2 = plus(within(P.hip, [P.f2[0], P.f2[1] - ANKLE], 39.9), [0, ANKLE]), fl = min(wind, 1.6) * 3 * sin(t * 2.6) * (1 - low);
  things.sword = [...P.sw]; things.joints = { hip: P.hip, S, O, H, h1, h2, f1, f2, e1: joint(O, h1, ARM, 1), e2: joint(O, h2, ARM, 1), k1: joint(P.hip, [f1[0], f1[1] - ANKLE], LEG, -1), k2: joint(P.hip, [f2[0], f2[1] - ANKLE], LEG, -1), tip: plus(P.sw, spin([92, -4], P.sw[2])), g1: P.g1 * s, g2: P.g2 * s, gy };

  c.save(); c.scale(k * face, k); if (roll) { c.translate(0, -50); c.rotate(roll); c.translate(0, 50); } c.lineJoin = c.lineCap = 'round'; c.fillStyle = c.strokeStyle = INK; const J = things.joints;
  const leg = (n, f, r) => { taper(c, [P.hip, n, [f[0], f[1] - ANKLE]], 8, 5, 12); c.save(); c.translate(f[0], f[1] - 3.4); c.rotate(r); c.fill(poly([[-4.4, -1.2], [3, -1.6], [9.4, 1.6], [9.4, 4], [-4.8, 4]])); c.restore(); };
  const arm = (n, a, open) => { taper(c, [O, n, a], 9.5, 6.4, 12); c.beginPath(); c.arc(...a, 3.3, 0, TAU); c.fill(); if (open > .02) { const d = Math.atan2(a[1] - n[1], a[0] - n[0]); c.save(); c.translate(...a); c.rotate(d * .5); taper(c, [[0, 0], [5 * open, -.4], [8.4 * open, .6]], 5, 2.6, 5); taper(c, [[0, 0], [4.4 * open, -4 * open]], 3, 2, 4); c.restore(); } };
  leg(J.k2, f2, P.r2); arm(J.e2, h2, name ? P.op * .6 : P.op);
  if (s) { c.save(); c.globalAlpha *= s; c.translate(P.sw[0], P.sw[1]); c.rotate(P.sw[2]); blade(c, light); c.restore(); c.fillStyle = c.strokeStyle = INK;
    const z = P.gs * walk * s; if (z > .3 && name === '') { const [x, y] = J.tip; c.strokeStyle = light; c.lineWidth = 1; c.globalAlpha = .75 * z; c.beginPath(); for (let i = 0; i < 4; i++) { const u = (ph * 2 + i / 4) % 1, X = x - 2 - u * 17, Y = gy(X) - 1 - sin(PI * u) * (3 + i % 3 * 2.4); c.moveTo(X, Y); c.lineTo(X - 2.6 * (1 - u), Y - 1.2 * (1 - u)); } c.stroke(); c.globalAlpha = 1; c.strokeStyle = INK; } } // grit from the tip
  leg(J.k1, f1, P.r1);
  if (P.ll > .02) { c.strokeStyle = light; c.lineWidth = 1; c.globalAlpha = P.ll; c.beginPath(); c.moveTo(J.k1[0] - 6, J.k1[1] - 3); c.quadraticCurveTo(J.k1[0] + 4, J.k1[1] - 3, J.k1[0] + 3, J.k1[1] + 4); c.lineTo(f1[0] + 3.4, f1[1] - 5); c.stroke(); c.globalAlpha = 1; c.strokeStyle = INK; }
  // the coat, too long for him, torn hem
  let patch;
  { const [bx, by] = P.hb, [fx, fy] = P.hf, e = torn([fx, fy], [bx - fl * .8, by], 8, 3, 5), p = new Path2D(), bs = T([-11, 0]), fs = T([9, 0]); if (!air) for (const v of e) v[1] = min(v[1], gy(v[0])); p.moveTo(...T([-9, -1])); p.quadraticCurveTo(lerp(bs[0], bx, .6), lerp(bs[1], by, .5), ...e.at(-1)); for (let i = e.length - 2; i >= 0; i--) p.lineTo(...e[i]); p.quadraticCurveTo(lerp(fs[0], fx, .6) + 1, lerp(fs[1], fy, .5), ...T([8.5, -1])); p.quadraticCurveTo(...T([0, -7]), ...T([-9, -1])); c.fill(p); taper(c, [T([0, 2]), P.hip], 17, 14, 4); c.beginPath(); c.arc(P.hip[0], P.hip[1], 7, 0, TAU); c.fill();
    const m = [lerp(S[0], (bx + fx) / 2, .5), lerp(S[1], (by + fy) / 2, .52)], M = v => plus(m, spin(v, P.t)), len = hypot((bx + fx) / 2 - S[0], (by + fy) / 2 - S[1]), z = clamp((len - 26) / 18, .55, 1); c.strokeStyle = light; c.lineWidth = 1; c.beginPath(); c.moveTo(...M([-9.5, 0])); c.quadraticCurveTo(...M([0, 2.4]), ...M([9.5, .6])); c.moveTo(...T([3, 5])); c.lineTo(...M([6, -2])); c.stroke(); // belt and collar
    patch = M([-8, 6 * z]); }
  // the head
  const blink = (t * .27) % 1 < .028 || (t * .27 + .43) % 1 < .024 ? 0 : 1, tw = (P.tw < 0 ? -1 : 1) * max(.4, Math.abs(P.tw)), open = clamp(P.ey) * blink; c.save(); c.translate(...H); c.rotate(P.tl); c.scale(HEAD * tw, HEAD); c.fillStyle = INK; c.fill(new Path2D('M-.98 -.1 C-1.02 -.75 -.5 -1.02 .05 -1.02 C.65 -1.02 .98 -.65 .97 -.1 L1.1 .2 L.96 .3 Q.92 .84 .4 .94 L-.3 .86 Q-.95 .6 -.98 -.1 Z'));
  for (let [a, l] of hat ? [[2.4, 1.36], [2.8, 1.5], [3.2, 1.4]] : [[2.5, 1.45], [2.95, 1.6], [3.4, 1.5], [3.85, 1.6], [4.3, 1.4], [4.75, 1.5], [5.2, 1.36], [5.6, 1.35]]) { if (low) while (l > .9 && H[1] + HEAD * l * sin(a + P.tl) > gy(H[0]) - .3) l -= .03; c.fill(poly([[cos(a - .3) * .9, sin(a - .3) * .9], [cos(a) * l - fl * .05, sin(a) * l], [cos(a + .3) * .9, sin(a + .3) * .9]])); } // hair lies flat on the ground
  c.fillStyle = c.strokeStyle = light; c.lineWidth = .075; const ry = lerp(.215, .29, fear); // one big eye; the more he fears, the wider, and the brow goes up
  if (open > .2) { c.beginPath(); c.ellipse(.5, .12, .2, ry * open, 0, 0, TAU); c.fill(); c.save(); c.clip(); c.fillStyle = INK; c.beginPath(); c.arc(.5 + .1 * P.lk, .14, lerp(.105, .085, fear), 0, TAU); c.fill(); c.restore(); } else { c.beginPath(); c.moveTo(.3, .13); c.quadraticCurveTo(.5, .24, .7, .13); c.stroke(); }
  const brow = smooth((fear - .15) / .5); if (brow > .02 && P.ey > .2) { c.globalAlpha = brow; c.beginPath(); c.moveTo(.28, -.3 + .06 * (1 - brow)); c.lineTo(.68, -.42 + .12 * (1 - brow)); c.stroke(); c.globalAlpha = 1; } c.restore();
  things.hat = [...H, P.tl]; if (hat) { c.save(); c.globalAlpha *= hat; c.translate(...H); c.rotate(P.tl); c.scale(tw, 1); strawHat(c, light); c.restore(); }
  // the scarf: too long, it was a grown-up's. Its end hangs or blows the way the world does, however he lies or turns
  { const n = [lerp(S[0], H[0], .36), lerp(S[1], H[1], .36)], W = 1.05 * (1 - Math.exp(-1.45 * (wind + speed * (name === 'ride' ? 1.2 : 0) + run * walk * .6))), a = P.t + (P.tl - P.t) * .6 + .1; c.fillStyle = RED; c.save(); c.translate(...n); c.rotate(a); c.beginPath(); c.ellipse(0, 0, 10.4, 4.7, 0, 0, TAU); c.fill(); c.restore();
    const b = plus(n, spin([-4, 1], P.t)), wave = u => sin(t * 3 + u * 4.4) * 4.6 * W, mid = u => { const v = [-u * lerp(15, 42, W) - wave(u) * .3 * (1 - W), wave(u) + u * lerp(38, 0, W)], w = [-u * 14 + wave(u) * 1.6, -u * 42]; return plus(b, spin([lerp(v[0], w[0], P.sc), lerp(v[1], w[1], P.sc)], -roll)); };
    const tail = (u, d) => { const a = mid(u - .04), z = mid(u + .04), m = mid(u), l = hypot(z[0] - a[0], z[1] - a[1]) || 1, q = [m[0] + (z[1] - a[1]) / l * d, m[1] - (z[0] - a[0]) / l * d]; if (name !== 'fall') q[1] = min(q[1], gy(q[0]) - (d > 0 ? .5 : 5.6)); return q; }, p = new Path2D(); // d: across the cloth, which keeps its width whichever way it hangs
    for (let u = 0; u <= 1.01; u += .1) p.lineTo(...tail(u, -2.6 - u * .4)); p.lineTo(...tail(.92, .4)); p.lineTo(...tail(1.05, 4.4)); for (let u = 1; u >= 0; u -= .1) p.lineTo(...tail(u, 2.8 + u * 1.6)); p.closePath(); c.fill(p); }
  if (P.bo > .02) { const z = P.bo; c.save(); c.translate(h2[0] - 1, h2[1] - 5); c.rotate(-.12); c.scale(z, z); bowl(c, light, t); c.restore(); }
  c.fillStyle = INK; arm(J.e1, h1, name ? P.op : 0); if (P.bo > .5) { c.strokeStyle = INK; c.lineWidth = 1.5; const z = smooth((P.bo - .5) * 2); c.beginPath(); for (const d of [0, 2.2]) { c.moveTo(h1[0] - 4, h1[1] - 2 + d); c.lineTo(h1[0] + 12 * z, h1[1] - 1.4 + d * .4); } c.stroke(); } // chopsticks
  c.strokeStyle = light; c.lineWidth = .9; c.beginPath(); c.moveTo(...T([1, 5])); c.lineTo(...J.e1); c.lineTo(lerp(J.e1[0], h1[0], .7), lerp(J.e1[1], h1[1], .7)); c.stroke();
  c.translate(...patch); c.rotate(P.t); c.lineWidth = .8; c.strokeRect(0, 0, 6, 6); c.restore(); // the patch is never half behind his hand
}
