// One panel: an ordered stack of painted layers and living things.
import { PAL, INK, rng, lerp, clamp, smooth, mix, alpha, halftone, poly, taper } from './art.js';

export const air = { wind: 1 }; // eases down when he rests
export const HERO = 150; // his height in page units, the same in every panel of the book: on foot, in the boat, on the horse, falling
export const HORSE = .92, HULL = .95; // their size next to his height
const STEP = { boat: .42, horse: .3 }; // how far from the middle of the boat or horse he stands before he climbs on, in his heights
export const gust = (t, x) => air.wind * (.45 + .4 * Math.sin(t * .9 + x * .006) + .25 * Math.sin(t * 2.3 + x * .013));
const M = 22;

export class Scene {
  constructor(def, pts, seed) {
    this.def = def; this.pts = pts; this.path = poly(pts); this.seed = seed;
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]); this.x = Math.min(...xs); this.y = Math.min(...ys); this.w = Math.max(...xs) - this.x; this.h = Math.max(...ys) - this.y;
    this.P = PAL[def.pal]; this.light = this.P[4]; this.ride = def.ride || 'foot'; this.pan = 0; this.k = 0; this.kept = {}; this.seq = {}; this.lights = []; this.reset();
    // the ground; where the bottom frame slants up to it, it keeps a strip of black under his feet (not at a shore or a gap, which go below the frame on purpose)
    const [, , br, bl] = pts, keep = pts.length === 4 && this.ride !== 'boat' && !def.end, raw = x => this.y + this.h * def.g((x - this.x) / this.w);
    this.quad = pts.length === 4;
    this.g = keep ? x => { const y = raw(x), f = Math.min(1480, lerp(bl[1], br[1], (x - bl[0]) / (br[0] - bl[0]))); return y < f ? Math.min(y, f - 28) : y; } : raw;
    this.fit(HERO);
  }
  fit(man) { // his height here, and with it where he comes in and goes out: the panel's edges at body height
    this.man = man; const { def, pts, quad } = this, [, , br, bl] = pts, slant = (a, b, x) => lerp(a[1], b[1], (x - a[0]) / (b[0] - a[0])), at = x => { const y0 = quad ? slant(pts[0], pts[1], x) : this.y, y1 = quad ? slant(bl, br, x) : this.y + this.h; return this.span(clamp(this.g(x) - man * .4, Math.max(y0, this.y) + 4, Math.min(y1, this.y + this.h) - 4)); };
    this.left = at(this.x + 2)[0]; this.right = at(this.x + this.w - 2)[1];
    // def.board: u where the boat or the horse waits: he comes in on foot and climbs on. def.alight: u where it stops: he climbs off and walks out
    const off = def.alight !== undefined, V = this.X(off ? def.alight : def.board ?? 0); this.dock = off || def.board !== undefined ? { off, V, F: V + (off ? 1 : -1) * man * STEP[this.ride] } : null;
    const m = foot => man * { foot: .3, boat: 1.4, horse: 1.1 }[foot ? 'foot' : this.ride]; this.from = this.left - m(this.dock && !off); this.len = (def.end ? this.X(def.end) : this.right + m(off)) - this.from; // his way through, left to right
    this.reset(); return this;
  }
  // over: how far he is over the change from feet to boat or horse (board) or back (alight), 0..1
  get mounted() { return this.ride !== 'foot' && (!this.dock || this.over === +!this.dock.off); }
  get parked() { return !!this.dock && this.over === +this.dock.off; } // it stands here without him
  road(x) { return this.ride === 'boat' && this.def.float ? this.Y(this.def.float) : this.g(x); } // under the hull or the hooves
  // what has happened here on this walk: mt = seconds since each of def.moments began, woke = how far he has woken up, hatT swordT = since they left him, hit = since his weight came on the boat or the horse
  reset() { this.mt = []; this.over = this.danger = this.lieT = 0; this.woke = this.hatT = this.swordT = -1; this.splashes = []; this.hit = 9; this.vf = 1; for (const q of Object.values(this.kept)) { for (const i in q.o) delete q.o[i]; Object.assign(q.o, q.make()); } }
  // What a living thing must remember for the whole walk (gone, lit, how far it got). It outlives a freed or resized panel; only a new walk clears it
  keep(name, make) { const id = name + (this.seq[name] = (this.seq[name] || 0) + 1); return (this.kept[id] ||= { make, o: make() }).o; }
  leave() { for (const { o } of Object.values(this.kept)) if (o.up >= 0) o.up = 99; if (this.hatT >= 0) this.hatT = 99; if (this.swordT >= 0) this.swordT = 99; this.splashes = []; } // the page is turned: whatever was flying off is gone when he comes back
  time(i) { return this.mt[i] ?? -1; }
  span(y) { const X = []; this.pts.forEach((a, i) => { const b = this.pts[(i + 1) % this.pts.length]; if ((a[1] <= y) !== (b[1] <= y)) X.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); }); return X.length ? [Math.min(...X), Math.max(...X)] : [this.x, this.x + this.w]; }
  X(t) { return this.x + t * this.w; }
  Y(t) { return this.y + t * this.h; }
  // --- building ---
  build(k) {
    if (this.k === k) return; this.k = k; this.items = []; this.lights = []; this.seq = {}; this.cur = null; this.def.draw(this); this.cur = null;
  }
  free() { this.k = 0; this.items = null; this.cur = null; }
  layer(par = 0) { // painted once, slides a little as he walks
    const k = this.k, ox = Math.floor((this.x - M) * k), oy = Math.floor((this.y - M) * k), cv = document.createElement('canvas'); cv.width = Math.ceil((this.w + 2 * M) * k); cv.height = Math.ceil((this.h + 2 * M) * k);
    const c = cv.getContext('2d'); c.setTransform(k, 0, 0, k, -ox, -oy); this.items.push({ cv, par, x: ox / k, y: oy / k, w: cv.width / k, h: cv.height / k }); return this.cur = c;
  }
  get c() { return this.cur || this.layer(this.par || 0); }
  live(a) { this.items.push(a); this.cur = null; return a; }
  box() { return [this.x - M, this.y - M, this.w + 2 * M, this.h + 2 * M]; }
  sky(dots = 1) {
    const c = this.layer(0), P = this.P, b = this.box(), g = c.createLinearGradient(0, this.y, 0, this.Y(.88)); g.addColorStop(0, P[0]); g.addColorStop(1, P[1]); c.fillStyle = g; c.fillRect(...b);
    if (dots) halftone(c, b, 11, .78, (u, v) => Math.max(0, .62 * dots - v * 1.05), mix(P[0], P[2], .5)); this.par = .15;
  }
  sun(u, v, r) { // flat disc, soft breathing light around it
    const x = this.X(u), y = this.Y(v), R = r * this.h, P = this.P;
    this.live({ draw: (c, t, w) => { const s = 1 + .035 * Math.sin(t * .8) + (w.here ? w.sit * .22 : 0), G = R * 2.25 * s, g = c.createRadialGradient(x, y, R * .8, x, y, G); g.addColorStop(0, alpha(P[5], .95)); g.addColorStop(.18, alpha(P[5], .62)); g.addColorStop(.5, alpha(P[5], .2)); g.addColorStop(1, alpha(P[5], 0)); c.fillStyle = g; c.fillRect(x - G, y - G, 2 * G, 2 * G);
      const d = c.createRadialGradient(x, y, R * .95, x, y, R * 1.03); d.addColorStop(0, P[4]); d.addColorStop(1, alpha(P[4], 0)); c.fillStyle = d; c.beginPath(); c.arc(x, y, R * 1.04, 0, 6.3); c.fill(); } });
  }
  far([path, top, bot], d, par = d * .8) {
    this.par = par; this.cur = null; const c = this.layer(par), P = this.P, base = d < .5 ? mix(P[1], P[2], .4 + d * 1.2) : mix(P[2], P[3], (d - .5) * 2);
    c.save(); c.fillStyle = base; c.fill(path); c.clip(path); halftone(c, [this.x - M, top, this.w + 2 * M, Math.max(20, bot - top)], 9, .78, (u, v) => Math.max(0, v * 1.1 - .3), mix(base, P[1], .6)); c.restore(); return c;
  }
  mist(v, n = 5, a = .7, tint) { // flat bands drifting through
    const r = rng(this.seed + v * 100), L = Array.from({ length: n }, (_, k) => ({ x: r() * 1.5, y: this.Y(v) + (r() - .5) * this.h * .16, w: this.w * lerp(.22, .5, r()) + 60, h: lerp(6, 15, r()), s: lerp(3, 9, r()) })), col = tint || mix(this.P[1], '#ffffff', .3), W = this.w * 1.6;
    this.live({ draw: (c, t) => { c.fillStyle = alpha(col, a); c.beginPath(); for (const m of L) { const x = this.x - m.w - 20 + ((m.x * W + t * m.s) % (W + m.w)); c.roundRect(x, m.y, m.w, m.h, m.h / 2); } c.fill(); } });
  }
  water(v, sun = null) {
    const y0 = this.Y(v), P = this.P, r = rng(this.seed + 5), n = Math.round(this.w / 16), L = Array.from({ length: n }, () => [r(), r() ** 1.4, r(), r() * 6]);
    const c = this.layer(0), g = c.createLinearGradient(0, y0, 0, this.Y(1)); g.addColorStop(0, mix(P[1], P[2], .35)); g.addColorStop(1, mix(P[2], P[3], .45)); c.fillStyle = g; c.fillRect(this.x - M, y0, this.w + 2 * M, this.h);
    this.live({ draw: (c, t) => { c.fillStyle = alpha(P[4], .6); c.beginPath(); for (const [a, b, l, p] of L) { const near = sun !== null && b < .8 && l < .6, x = near ? this.X(sun) + (a - .5) * this.h * .5 * (1 + b) : this.X(a), len = (8 + 34 * l) * (.4 + b) * (.55 + .45 * Math.sin(t * .9 + p)); c.roundRect(x - len / 2 + Math.sin(t * .4 + p) * 6, y0 + 4 + b * (this.Y(1) - y0), len, 1.4 + b * 2, 1); } c.fill(); } });
  }
  ink(f) { if (this.inkC !== this.cur || !this.cur) this.inkC = this.layer(0); this.inkC.fillStyle = INK; f(this.inkC); this.cur = this.inkC; }
  ground(f) { this.ink(c => { const p = new Path2D(), st = Math.min(4, this.w / 200); p.moveTo(this.x - M, this.Y(1) + M); for (let x = this.x - M; x <= this.x + this.w + M; x += st) p.lineTo(x, this.g(x)); p.lineTo(this.x + this.w + M, this.Y(1) + M); p.closePath(); c.fill(p); f && f(c, this.g); }); }
  walker() { this.live({ walker: true, draw() {} }); }
  grass(dens = 1, hh = 26, a = 0, b = 1, lean = 1) {
    const r = rng(this.seed + 31), n = Math.round(this.w * (b - a) * .17 * dens), L = Array.from({ length: n }, () => { const x = this.X(lerp(a, b, r())); return [x, this.g(x) + 3, hh * lerp(.35, 1, r() * r() + .1), lerp(.5, 1.2, r())]; });
    this.live({ draw: (c, t, w) => { c.fillStyle = INK; c.beginPath(); for (const [x, y, h, q] of L) { let l = h * q * gust(t, x) * lean; if (w.here) { const d = x - w.x, R = w.h * .22; if (Math.abs(d) < R) l += (d < 0 ? -1 : 1) * (1 - Math.abs(d) / R) * h * .6 * Math.min(1, Math.abs(w.v) / 40); } c.moveTo(x - 1.7, y); c.quadraticCurveTo(x, y - h * .6, x + l, y - h + Math.abs(l) * .25); c.quadraticCurveTo(x + 2.4, y - h * .5, x + 1.7, y); } c.fill(); } });
  }
  // --- living things ---
  fall(kind, n, col) { // snow | rain | fire
    const { L } = this.keep('fall', () => { const r = rng(this.seed + 77); return { L: Array.from({ length: n }, () => ({ x: r(), y: r(), s: lerp(.6, 1.4, r()), p: r() * 6 })) }; });
    this.live({ draw: (c, t, w, dt) => { const W = this.w + 100, H = this.h + 80; c.fillStyle = c.strokeStyle = col || this.P[4];
      if (kind === 'fire') { for (const f of L) { let x = this.X(.05 + f.x * .9) + Math.sin(t * .5 * f.s + f.p) * 34, y = this.Y(.35 + f.y * .5) + Math.cos(t * .7 * f.s + f.p) * 16; const pull = w.here ? smooth(w.sit) * .72 : 0; x = lerp(x, w.x + Math.cos(t * .35 * f.s + f.p) * w.h * (.5 + f.x * .5), pull); y = lerp(y, w.y - w.h * .55 + Math.sin(t * .4 * f.s + f.p * 2) * w.h * .42, pull); const a = .35 + .65 * Math.max(0, Math.sin(t * 1.4 * f.s + f.p)); c.globalAlpha = a * .28; c.beginPath(); c.arc(x, y, 9 * f.s, 0, 6.3); c.fill(); c.globalAlpha = a; c.beginPath(); c.arc(x, y, 2.6 * f.s, 0, 6.3); c.fill(); } c.globalAlpha = 1; return; }
      const v = { snow: 24, rain: 620 }[kind], q = { snow: 22, rain: 70 }[kind];
      if (kind === 'rain') { c.globalAlpha = .55; c.lineWidth = 1.5; c.beginPath(); }
      for (const f of L) { f.y += dt * v * f.s / H; f.x += dt * q * f.s * (kind === 'rain' ? 1 : gust(t, f.x * 900) + .1) / W; if (f.y > 1) { f.y -= 1; f.x = (f.x + .37) % 1; } f.x = (f.x % 1 + 1) % 1; const x = this.x - 50 + f.x * W, y = this.y - 24 + f.y * H; // the frame is crossed only outside
        if (kind === 'rain') { c.moveTo(x, y); c.lineTo(x - 3.4 * f.s, y - 26 * f.s); } else { c.beginPath(); c.arc(x + Math.sin(t + f.p) * 8, y, 2.5 * f.s, 0, 6.3); c.fill(); } }
      if (kind === 'rain') { c.stroke(); c.globalAlpha = 1; } } });
  }
  near(w, x, r) { return w.here && Math.abs(w.x - x) < r; }
  deer(u, s, dir, { nudge = false } = {}) { // grazes, lifts its head to watch him, eats from his hand. nudge: it stands by him while he lies there (def.wakes) and pushes him with its nose until he wakes; u is then ignored
    const x = nudge ? this.X(this.def.wakes) - dir * (s * .93 + this.man * .1) : this.X(u); this.meet('feed', x, 1.5, (c, t, a, dt, w) => { let { up = 0, face = dir } = a; const n = a.near > .3; up += ((n ? 1 : 0) - up) * Math.min(1, dt * 2.2); const e = smooth(a.q); let g = lerp(smooth(up), .6 + Math.sin(t * 5) * .025, e); if (nudge) { const q = this.lieT % 3 / 3, push = this.woke < 0 ? Math.sin(Math.PI * clamp((q - .4) / .3)) ** 2 : 0; a.low = this.woke < 0 && (dt === 0 || this.lieT < .2) ? 1 : (a.low ?? 1) + ((this.woke < 0 ? 1 : 0) - (a.low ?? 1)) * Math.min(1, dt * 1.6); g = lerp(g, .2 - .2 * push, a.low); w.nudge = push * dir; if (push > .5 && !a.told) w.sound('nudge'); a.told = push > .5; } const want = w.act === a ? Math.sign(w.x - x) || dir : dir; face = clamp(face + Math.sign(want - face) * dt / .1, -1, 1); a.up = up; a.face = face; const y = this.g(x) + 2 - (1 - face * face) * s * .1, look = n && !e ? Math.sign(w.x - x) * dir : 1; c.fillStyle = INK; c.save(); c.translate(x, y); c.scale(s * (face < 0 ? -1 : 1) * Math.max(.5, Math.abs(face)), s);
      for (const [a, b] of [[-.36, -.33], [-.28, -.24], [.2, .23], [.3, .28]]) taper(c, [[a, -.5], [a + (a < 0 ? -.05 : .02), -.25], [b, 0]], .085, .034, 8);
      c.beginPath(); c.moveTo(-.46, -.6); c.quadraticCurveTo(-.2, -.75, .3, -.7); c.quadraticCurveTo(.42, -.55, .3, -.42); c.quadraticCurveTo(-.05, -.34, -.38, -.42); c.closePath(); c.fill(); c.fill(poly([[-.44, -.62], [-.56, -.5], [-.46, -.48]]));
      const hx = lerp(.72, .5, g), hy = lerp(-.12, -1.06, g) + Math.sin(t * 1.4) * .015 * (1 - g); taper(c, [[.22, -.58], [lerp(.52, .42, g), lerp(-.42, -.82, g)], [hx, hy]], .24, .1, 10); c.save(); c.translate(hx, hy); c.scale(g > .5 ? (look < 0 ? -1 : 1) : 1, 1); c.rotate(lerp(.75, .12, g)); c.fill(poly([[-.09, -.07], [.06, -.08], [.25, .02], [.24, .07], [0, .09]])); c.fill(poly([[-.06, -.05], [-.2, -.13], [-.05, -.1]])); c.strokeStyle = INK; c.lineWidth = .026; c.lineCap = 'round'; c.beginPath(); c.moveTo(-.02, -.07); c.quadraticCurveTo(-.16, -.24, -.06, -.42); c.moveTo(-.1, -.22); c.lineTo(.03, -.31); c.moveTo(.02, -.07); c.quadraticCurveTo(-.06, -.22, .08, -.36); c.stroke(); c.restore(); c.restore(); }, { gap: this.reach(s * .72, .36) });
  }
  flutter(n, col) { const r = rng(this.seed + 3), L = Array.from({ length: n }, () => [r(), r(), r() * 6, lerp(.8, 1.3, r())]); this.live({ draw: (c, t, w) => { c.fillStyle = col || this.P[4]; for (const [a, b, p, s] of L) { let x = this.X(.12 + a * .76) + Math.sin(t * .55 + p) * 46, y = this.Y(.38 + b * .34) + Math.sin(t * 1.3 + p) * 16; if (w.here) { const q = smooth(w.sit); x = lerp(x, w.x + Math.cos(t * .5 + p) * w.h * .4, q * .8); y = lerp(y, w.y - w.h * .62 + Math.sin(t * .8 + p) * w.h * .2, q * .8); } const f = .2 + .8 * Math.abs(Math.sin(t * 9 * s + p)); c.save(); c.translate(x, y); c.rotate(Math.sin(t + p) * .4); c.scale(8 * s, 8 * s); for (const m of [-1, 1]) { c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(m * 1.4 * f, -1.3, m * 1.25 * f, -.1); c.quadraticCurveTo(m * 1.1 * f, .85, 0, .15); c.fill(); } c.restore(); } } }); }
  smoke(x, y, s = 1) { this.live({ draw: (c, t) => { for (let k = 0; k < 7; k++) { const q = ((t * .12 + k / 7) % 1), X = x + Math.sin(q * 5 + k) * 7 * s + q * 60 * s * gust(t, x), Y = y - q * 95 * s; c.fillStyle = alpha(mix(this.P[1], '#ffffff', .4), .6 * (1 - q)); c.beginPath(); c.arc(X, Y, (4 + q * 13) * s * smooth(q * 9), 0, 6.3); c.fill(); } } }); }
  // --- what he does when he stops ---
  // act: the pose he takes. r: how near he must stop, gap: [least, most] room between them (all in his heights). The walker goes to that spot by himself; a.q follows his pose.
  meet(act, x, r, draw, more) { const a = Object.assign((this.met ||= {})[act + x] ||= { near: 0, q: 0, done: false }, { act, x, r, ...more, draw: (c, t, w, dt) => { a.near += ((this.near(w, x, w.h * r * 1.7) ? 1 : 0) - a.near) * Math.min(1, dt * 2.5); a.q += ((w.act === a && w.pose.name === act ? w.pose.q : 0) - a.q) * Math.min(1, dt * 6); draw(c, t, a, dt, w); } }); return this.live(a); } // the same object after a rebuild, so turning the phone does not part them
  reach(own, arm) { const g = own / this.man + arm; return [g, g]; }
  // soldiers, hiding places, lamps and the waterfall are in danger.js: patrol, hideCart ..., lanternPath, waterfall
  // --- where boat and land meet ---
  bank(a, b) { const y = this.Y(this.def.float || 1), D = this.h * .06; this.ink(c => { const p = new Path2D(), x0 = this.X(a), x1 = this.X(b); p.moveTo(x0, this.g(x0)); for (let x = x0; x <= x1; x += 4) p.lineTo(x, this.g(x)); if (b < 1) { p.quadraticCurveTo(x1 + D * .5, lerp(this.g(x1), y, .5), x1 + D, y); p.lineTo(x1 + D * 3, this.Y(1) + M); } else p.lineTo(x1, this.Y(1) + M); if (a > 0) { p.lineTo(x0 - D * 3, this.Y(1) + M); p.lineTo(x0 - D, y); p.quadraticCurveTo(x0 - D * .5, lerp(this.g(x0), y, .5), x0, this.g(x0)); } else p.lineTo(x0, this.Y(1) + M); p.closePath(); c.fill(p); }); } // black land from a to b that ends in the water (def.float)
  jetty(a, b, n = 4) { const y = this.Y(this.def.float); this.ink(c => { const x0 = this.X(a), x1 = this.X(b), g = this.g, w = this.man * .06; c.fillRect(x0, g(x0), x1 - x0, w); for (let k = 0; k < n; k++) { const x = lerp(x0 + w, x1 - w * 2, k / (n - 1)); c.fillRect(x, g(x), w, y - g(x) + this.man * .08); c.globalAlpha = .35; c.fillRect(x, y + this.man * .1, w, this.man * .12); c.globalAlpha = 1; } c.strokeStyle = this.light; c.lineWidth = 1.2; c.globalAlpha = .75; c.beginPath(); for (let x = x0 + 4; x < x1 - 14; x += 26) { c.moveTo(x, g(x) + 2.4); c.lineTo(Math.min(x1 - 3, x + 20), g(x) + 2.4); } c.stroke(); c.globalAlpha = 1; }); } // planks on posts: he walks along them to the boat, which lies in front
}
