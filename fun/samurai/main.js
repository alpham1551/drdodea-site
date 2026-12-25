import { PAGE, lerp, clamp, smooth, mix, alpha, rng } from './art.js';
import { air, gust, HERO, HORSE, HULL } from './scene.js';
import { cover, back } from './cover.js';
import { horse, saddle, boatHull, boatSeat, HORSE_CYCLE } from './rides.js';
import { kid, things, swordAlone, hatAlone, CYCLE } from './kid.js';
import * as snd from './sound.js';
import * as mus from './music.js';
import { tell, openLog } from './lettering.js';
import { pages } from './story.js';

const $ = id => document.getElementById(id), cv = $('view'), C = cv.getContext('2d');
const calm = matchMedia('(prefers-reduced-motion: reduce)');
let W = 0, H = 0, dpr = 1, k = 1, ox = 0, oy = 0, camY = 0, tall = false, T = 0, pi = -1, si = 0, turn = null;
const LAST = pages.length, open = pages.map(() => 0), shown = pages.map(p => p.scenes.map(() => 0)); // page -1 is the cover, page LAST the back of the book
const w = { x: 0, y: 0, h: 150, p: 0, v: 0, vp: 0, face: 1, side: 1, ph: 0, walk: 0, sit: 0, idle: 0, hidden: 0, here: false, act: null, actT: 0, there: false, spot: 0, tap: 0, free: 9, wall: false, wait: 0, pose: { name: '', q: 0 }, mood: { hunch: 0, fear: 0, sword: 1, hat: 1 }, fall: null, climb: null, dark: 0, scare: 0, gale: 0, nudge: 0, sound: n => snd.event(n) };
const FRESH = { ...w.mood }; // FRESH: how he sets out
const textsOf = i => pages[i]?.texts || []; // the panels of words; they are no scenes, he never stands in one
const scenesOf = i => i < 0 ? [cover] : i === LAST ? [back] : pages[i].scenes, cur = () => scenesOf(pi)[si];
// where the wind takes his hat, and where he falls and loses the sword. Both stay gone until a new start
const past = (p, s) => pi > p || pi === p && si > s, where = q => { const p = pages.findIndex(P => P.scenes.some(S => S.def[q])); return [p, pages[p].scenes.findIndex(S => S.def[q])]; }, gustAt = where('gust'), fallAt = where('fall'), lost = ([p, s]) => past(p, s);
// how much war there is in the music: all of it until the fall, then it goes panel by panel, and the melody comes back a phrase at a time until the last page has the whole of it
const HEAL = pages.flatMap((p, i) => p.scenes.map((S, j) => [i, j])).filter(q => q[0] > fallAt[0] && q[0] < LAST - 1), healed = () => pi >= LAST - 1 ? 1 : Math.max(0, HEAL.findIndex(q => q[0] === pi && q[1] === si)) / HEAL.length;
const warOf = S => { if (S === back) return 0; if (S === cover) return 1; const f = S.def.mood?.fear || 0; return lost(fallAt) ? Math.max(f, .5 * (1 - healed())) : Math.max(.8, f); };
const tune = S => { const after = lost(fallAt); return { tense: !after && !!pages[pi]?.scenes.some(q => q.ride !== 'foot'), hide: Math.max(w.pose.name === 'hide' ? w.pose.q : 0, w.scare * .7), silent: !!w.fall || S.def.wakes !== undefined && S.woke < 1 || w.dark > .1, bits: after && pi < LAST - 1 ? 1 + Math.floor(healed() * 3) : 0, temple: after && pi === LAST - 1 }; };

// ---------- size ----------
function size() {
  dpr = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
  tall = H < 520 && W > H; // a phone on its side: fill the width and follow him down the page
  const pad = W < 700 ? 0 : 20, s = tall ? Math.min(W - 150, 760) / PAGE.w : Math.min((W - pad) / PAGE.w, (H - pad * 1.2) / PAGE.h), bar = !tall && (W - s * PAGE.w) / 2 < 100 && (H - s * PAGE.h) / 2 < 50; // keep a strip free for the two buttons
  k = Math.round((bar ? Math.min(s, (H - 104) / PAGE.h) : s) * dpr * PAGE.w) / PAGE.w; ox = Math.round((cv.width - PAGE.w * k) / 2); oy = Math.round((cv.height - PAGE.h * k) / 2);
  document.body.classList.toggle('side', tall); const st = document.documentElement.style, pw = PAGE.w * k / dpr, ph = PAGE.h * k / dpr; st.setProperty('--pw', pw + 'px'); st.setProperty('--ph', ph + 'px'); st.setProperty('--px', ox / dpr + 'px'); st.setProperty('--py', (tall ? H - ph : oy / dpr) + 'px');
  for (const q of [cover, back, ...pages.flatMap(p => [...p.scenes, ...p.texts])]) if (q.k && q.k !== k) q.free(); need(pi); snap = null;
}
const need = i => { if (i <= LAST) [...scenesOf(i), ...textsOf(i)].forEach(S => S.build(k)); };
function ahead(n) { const L = pi < LAST ? scenesOf(pi + 1).filter(S => !S.k) : []; L.slice(0, n).forEach(S => S.build(k)); pages.forEach((p, i) => { if (Math.abs(i - pi) > 1) [...p.scenes, ...p.texts].forEach(S => S.k && S.free()); }); }

// ---------- paper ----------
const grain = (() => { const c = document.createElement('canvas'); c.width = c.height = 220; const x = c.getContext('2d'), d = x.createImageData(220, 220), r = rng(5); for (let i = 0; i < d.data.length; i += 4) { d.data[i] = 70; d.data[i + 1] = 50; d.data[i + 2] = 30; d.data[i + 3] = r() * 15; } x.putImageData(d, 0, 0); return c; })();
function wipe(S, t) { // the ink spreads through the panel as growing printed dots
  const p = new Path2D(), s = 26, R = s * .78; for (let y = S.y - s, j = 0; y < S.y + S.h + s; y += s * .86, j++) for (let x = S.x - s + (j % 2) * s / 2; x < S.x + S.w + s; x += s) { const u = (x - S.x) / S.w, q = clamp((t * 1.5 - u * .82 - .1 * Math.sin(y * .02)) / .42); if (q > 0) { p.moveTo(x + R * q, y); p.arc(x, y, R * q, 0, 6.3); } } return p;
}
function drawScene(c, S, dt, reveal, line, isHere) {
  if (!S.k) S.build(k); const ww = isHere ? w : away; w.here = true;
  S.pan += (((isHere ? (w.x - S.x) / S.w : .5) - .5) * -26 - S.pan) * Math.min(1, dt * 1.6);
  c.save(); c.clip(S.path); if (reveal < 1) c.clip(wipe(S, reveal));
  for (const a of S.items) {
    if (a.cv) c.drawImage(a.cv, a.x + S.pan * a.par, a.y, a.w, a.h);
    else if (a.walker) { if (isHere && w.hidden <= 0) him(c, S); else if (S.parked) vehicle(c, S); }
    else a.draw(c, T, ww, dt);
  }
  loose(c, S);
  c.restore();
  if (line) { c.save(); c.globalAlpha = clamp(reveal * 2); c.strokeStyle = line; c.lineWidth = 4.5; c.lineJoin = 'miter'; c.stroke(S.path); c.restore(); }
}
const away = { x: -9999, y: 0, h: 100, v: 0, sit: 0, here: false, act: null, pose: {}, sound() {} };
// ---------- the figure. Only FIG knows who draws him ----------
// draw(c, o) at (0, 0), facing right for o.face 1. o: h, face, ph, walk, t, wind, ground, light, seat, speed (how hard he rides), tremble 0..1, pose { name, q, to }, mood { fear, sword, hat, ... }
// poses of the engine: '' stand or walk | hide | climb (q 0 on his feet, 1 exactly as pose.to, 'boat' or 'ride', at q 1) | fall (q 0..1 on the way down, (0, 0) = where his feet would be if he stood; he turns round (0, -h/2)) | lie ((0, 0) = the ground under his middle, head away from o.face) | wake (q 0 = lie, 1 = stand) | boat, ride, meditate, feed, look, knock, eat
// sword, hat: the thing alone, 1 unit = h / 100, and where it is on him the moment it leaves: at = [x, y, turn] in the same units
const FIG = { draw: (c, o) => kid(c, { ...o, run: smooth((Math.abs(w.vp) / w.h - .92) / .3) * +(w.mood.sword < .5), gale: smooth(w.gale) }), sword: swordAlone, get swordAt() { return things.sword; }, hat: hatAlone, get hatAt() { return things.hat; } };
// A light behind him and a thin rim of light round him, so he stands out from black, red and night alike. f draws him with (0, 0) where c is now. glow: warm light that falls on him [{ x, y, r, on }] in page units, page: the page's own transform
let spr = null, sprT = null;
function halo(c, h, light, a) { const g = c.createRadialGradient(0, -h * .56, h * .12, 0, -h * .56, h * .72); g.addColorStop(0, alpha(light, a)); g.addColorStop(.45, alpha(light, a * .5)); g.addColorStop(1, alpha(light, 0)); c.fillStyle = g; c.fillRect(-h * .75, -h * 1.3, h * 1.5, h * 1.5); }
function lit(c, h, light, f, { soft = .5, rim = 1, glow = null, page = null, wide = 1.6 } = {}) {
  const m = c.getTransform(), z = Math.hypot(m.a, m.b), R = h * z, s = Math.ceil(R * wide * 2); if (R < 4) return f(c);
  if (soft) halo(c, h, light, soft);
  if (!spr || spr.width < s) { spr = document.createElement('canvas'); sprT = document.createElement('canvas'); spr.width = spr.height = sprT.width = sprT.height = s; }
  const mid = m.transformPoint({ x: 0, y: -h * .45 }), bx = Math.round(mid.x - s / 2), by = Math.round(mid.y - s / 2), a = spr.getContext('2d'), b = sprT.getContext('2d');
  a.setTransform(1, 0, 0, 1, 0, 0); a.globalCompositeOperation = 'source-over'; a.globalAlpha = 1; a.clearRect(0, 0, spr.width, spr.height); a.save(); a.setTransform(m.a, m.b, m.c, m.d, m.e - bx, m.f - by); f(a); a.restore();
  b.setTransform(1, 0, 0, 1, 0, 0); b.globalCompositeOperation = 'source-over'; b.clearRect(0, 0, spr.width, spr.height); b.drawImage(spr, 0, 0); b.globalCompositeOperation = 'source-in'; b.fillStyle = light; b.fillRect(0, 0, spr.width, spr.height);
  if (glow) { const near = glow.map(l => [l, l.on * clamp(1.15 - Math.hypot(l.x - w.x, l.y - w.y + h / 2) / l.r)]), most = Math.max(...near.map(n => n[1])); for (const [l, on] of near) { if (on <= .01) continue; const q = on * most / near.reduce((v, n) => v + n[1], 0); /* many lamps give no more light than the nearest: his black stays black */ a.save(); a.globalCompositeOperation = 'source-atop'; a.setTransform(page.a, page.b, page.c, page.d, page.e - bx, page.f - by); const g = a.createRadialGradient(l.x, l.y, 0, l.x, l.y, l.r); g.addColorStop(0, alpha(l.col, .16 * q)); g.addColorStop(.35, alpha(l.col, .04 * q)); g.addColorStop(1, alpha(l.col, 0)); a.fillStyle = g; a.fillRect(l.x - l.r, l.y - l.r, l.r * 2, l.r * 2); a.restore(); } }
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); const ga = c.globalAlpha; for (const [d, al] of [[.03, .3], [.014, .95]]) { c.globalAlpha = ga * al * rim * (d > .02 ? .55 : 1); const e = Math.max(1, R * d); for (let i = 0; i < 8; i++) c.drawImage(sprT, 0, 0, s, s, bx + Math.cos(i * .7854) * e, by + Math.sin(i * .7854) * e, s, s); }
  c.globalAlpha = ga; c.drawImage(spr, 0, 0, s, s, bx, by, s, s); c.restore();
}
const kick = t => t > 4 ? 0 : Math.exp(-2.3 * t) * Math.sin(6.5 * t); // what his weight does to the boat or the horse after he has put it on
function vehicle(c, S, x = S.dock.V, y = S.road(x), face = S.vf, go = 0, up = 0, load = 0, draw = true) { // the boat or the horse, alone or under him; returns where the saddle or the plank is, from (x, y)
  const fc = Math.sign(face || 1) * Math.max(.34, Math.sin(Math.abs(face) * Math.PI / 2)), wind = gust(T, x) * .8, light = S.light, beast = S.ride === 'horse', q = kick(S.hit);
  const o = beast ? { h: S.man * HORSE, face: fc, ph: go > .004 ? w.ph : 0, speed: go, t: T, wind, light, rider: up, ground: X => S.g(X + x) - y, sink: q * .035 + load * .012, lean: (q * .03 + load * .025) } : { s: S.man * HULL, face: fc, t: T, v: go, light, bob: +!calm.matches, sink: q * .075, lean: q * .06 };
  const f = k => beast ? horse(k, 0, 0, o) : boatHull(k, 0, 0, o); if (draw) { c.save(); c.translate(x, y); lit(c, S.man, light, f, { soft: 0, rim: .8, wide: beast ? 2.1 : 2.6 }); c.restore(); }
  return { ...(beast ? saddle({ ...o, x: 0, y: 0 }) : boatSeat(o)), fc };
}
// The figure's (0, 0) is where his weight rests: his feet, the saddle, the plank. o.seat: how high that is above the ground, in his heights
function him(c, S) {
  const { name } = w.pose, q = smooth(w.pose.q), light = S.light, go = Math.min(1, Math.abs(w.vp) / speed(S)), page = c.getTransform(), up = S.mounted, D = S.dock, shake = calm.matches ? 0 : Math.max(w.scare, name === 'hide' ? w.mood.fear * .5 : 0), fear = Math.max(w.mood.fear, w.scare);
  const o = { h: w.h, face: w.face, ph: w.ph, walk: w.walk, t: T, wind: gust(T, w.x) * .8, ground: null, light, pose: { ...w.pose, q }, mood: { ...w.mood, fear }, seat: 0, speed: go, tremble: shake }, glow = S.lights.map(l => ({ x: l.x, y: l.y, r: l.r, on: l.on, col: S.P[5] }));
  const fig = k => { if (k !== c && isMain) { const m = page.inverse().multiply(c.getTransform()); drawn = { x: m.e, y: m.f, size: Math.hypot(m.a, m.b) * w.h, ride: up || !!w.climb }; } FIG.draw(k, o); }, isMain = c === C, show = under => under ? fig(c) : lit(c, w.h, light, fig, { glow, page, soft: .5 * (name === 'lie' ? .5 : name === 'wake' ? .5 + .5 * q : w.fall ? 1 - Math.min(1, w.fall.deep) : 1) }); // under water there is no light round him
  c.save();
  if (w.climb || up || S.parked) { // the horse stands behind him, the boat in front of him
    const u = up ? 1 : w.climb ? S.dock.off ? 1 - S.over : S.over : 0, vx = up ? w.x : D.V, vy = up ? w.y : S.road(vx), a = [c, S, vx, vy, up ? w.side : S.vf, up ? go : 0, u, w.climb ? Math.sin(Math.PI * u) : 0], beast = S.ride === 'horse', s = vehicle(...a, false), e = up ? 1 : smooth((u - .16) / .66), fx = D ? D.F : 0, fy = D ? S.g(fx) : 0, hop = up ? 0 : Math.sin(Math.PI * e) * w.h * (beast ? .1 : .07);
    const put = () => { if (!u) c.translate(w.x, w.y); else { c.translate(lerp(fx, vx + s.x, e), lerp(fy, vy + s.y, e) - hop); c.rotate((s.tilt || 0) * e); } };
    if (!u) o.ground = x => S.g(x + w.x) - w.y; else { o.seat = -s.y / w.h * e; o.face = up ? s.fc : w.face; o.hold = { hand: s.hand || s.oar, foot: s.foot || s.floor, x: s.x, y: s.y }; if (w.climb) { o.pose = { name: 'climb', q: u, to: RIDING[S.ride] }; o.walk = 0; } } // hold: where reins or oar and stirrup or floor are, from the middle of the horse or boat; x, y: the seat
    c.save(); put(); halo(c, w.h, light, .5); c.restore(); if (beast) vehicle(...a); // the light is behind them both
    c.save(); put(); lit(c, w.h, light, fig, { glow, page, soft: 0 }); c.restore(); if (!beast) vehicle(...a); c.restore(); return; }
  c.translate(w.x, w.y);
  if (name === 'lie') { c.translate(w.nudge * w.h * .02, 0); c.rotate(w.nudge * .035); }
  o.ground = x => S.g(Math.min(x + w.x, brink(S))) - w.y;
  if (w.fall) { const y = S.Y(S.def.fall.land); o.ground = null; sinking(c, y - w.y, 0, show); } // the white water hides whatever of him is under it
  else show();
  c.restore();
}
let drawn = null; // where he was painted last, for the tests
const sinking = (c, y, see, f) => { for (const under of [0, 1]) { if (under && see <= .02) continue; c.save(); c.beginPath(); c.rect(-900, under ? y : y - 3000, 1800, under ? 900 : 3000); c.clip(); if (under) c.globalAlpha *= .3 * see; f(under); c.restore(); } }; // above the water line as he is, below it fainter and fainter
// what the wind and the water have taken from him: drawn over the panel until it has left the frame for good
const swordPath = (S, t) => { const F = S.def.fall, Y = S.Y(F.land), x0 = S.swordFrom[0], y0 = S.swordFrom[1], T2 = (F.time || 2) + .75, b = clamp(t / T2), d = Math.max(0, t - T2), h = S.man; return { x: lerp(x0, S.X(F.to ?? F.at + .12) + h * .95, smooth(b * 1.3)) + Math.sin(d * 1.3) * h * .05, y: y0 + (Y - y0) * b ** 2 + d * h * (F.sink ? .52 : .3) - Math.sin(Math.PI * Math.min(1, b * 3)) * h * .12, a: lerp(S.swordFrom[2], 8.4, b) + smooth(d * .5) * .9, wet: d, T2, Y }; };
const hatPath = (S, t) => { const h = S.man, [x0, y0, a0] = S.hatFrom; return { x: x0 + h * (.35 * t + .95 * t * t), y: y0 - h * (1.5 * t * Math.exp(-t * .5) + .42 * t * t) + Math.sin(t * 5) * h * .07 * Math.min(1, t), a: a0 + t * 3.1 + Math.sin(t * 4) * .4 * Math.min(1, t) }; };
function loose(c, S) {
  const k = S.man / 100, piece = (x, y, a, f, under) => { c.save(); c.translate(x, y); c.rotate(a); if (under) { c.scale(k, k); f(c, S.light); c.restore(); return; } c.translate(0, S.man * .48); lit(c, S.man, S.light, q => { q.translate(0, -S.man * .48); q.scale(k, k); f(q, S.light); }, { soft: 0 }); c.restore(); };
  if (S.hatT >= 0 && S.hatT < 20) { const p = hatPath(S, S.hatT); if (p.x > S.x + S.w + S.man || p.y < S.y - S.man) S.hatT = 99; else piece(p.x, p.y, p.a, FIG.hat); }
  if (S.swordT >= 0 && S.swordT < 20) { const p = swordPath(S, S.swordT); c.save(); c.translate(0, p.Y); const D = S.def.fall.sink; /* seconds until it gets dark: so long the sword stays in sight, with its rim of light */ sinking(c, 0, D ? 3.2 * clamp(1.15 - p.wet / D) : clamp(1 - p.wet / 3.4), under => { c.save(); c.translate(0, -p.Y); piece(p.x, p.y, p.a, FIG.sword, under && !D); c.restore(); }); c.restore(); }
  for (const s of S.splashes) { // a crown of drops, then rings
    const h = S.man * s.big, y = S.Y(S.def.fall.land); c.save(); c.fillStyle = c.strokeStyle = S.P[4]; if (s.t < 1.5) { c.beginPath(); for (let i = 0; i < 22; i++) { const a = (i / 21 - .5) * 2.1, v = (2.3 + (i * 7 % 5) * .32) * h, X = s.x + Math.sin(a) * v * s.t * .62, Y = y - Math.cos(a) * v * s.t + 2.6 * h * s.t * s.t, r = h * (.022 + (i * 5 % 4) * .011) * smooth(s.t * 9); if (Y > y + 2) continue; c.moveTo(X + r, Y); c.arc(X, Y, r, 0, 6.3); } c.fill(); const q = s.t / .75; if (q < 1) { c.beginPath(); for (let i = 0; i < 7; i++) { const u = i / 3 - 1, z = Math.sin(Math.PI * clamp(q * 1.15 - Math.abs(u) * .15)) * h * [.45, .8, .62, .95, .7, .85, .5][i], X = s.x + u * h * .42 * (.6 + q * .6), b = h * .1; c.moveTo(X - b, y + 3); c.quadraticCurveTo(X - b * .4 + u * z * .1, y - z * .5, X + u * z * .55, y - z); c.quadraticCurveTo(X + b * .7 + u * z * .2, y - z * .4, X + b, y + 3); } c.fill(); } }
    c.lineWidth = 2.6; for (const d of [0, .35, .7]) { const q = (s.t - d) / 2; if (q <= 0 || q >= 1) continue; c.globalAlpha = 1 - q; c.beginPath(); c.ellipse(s.x, y + 4, h * (.2 + q * 1.3), h * (.04 + q * .2), 0, 0, 6.3); c.stroke(); } c.restore(); }
}
function drawPage(c, i, dt, withHim) {
  if (i < 0 || i === LAST) { const B = scenesOf(i)[0]; c.save(); c.beginPath(); c.rect(0, 0, PAGE.w, PAGE.h); c.clip(); drawScene(c, B, dt, 1, null, withHim); (B === cover ? title : credits)(c); c.restore(); return; }
  const P = pages[i]; c.fillStyle = P.paper; c.fillRect(0, 0, PAGE.w, PAGE.h); c.fillStyle = pattern(c); c.fillRect(0, 0, PAGE.w, PAGE.h);
  const words = q => q.draw(c, k, calm.matches), lying = j => P.texts.forEach(q => { if (q.at === j && q.done) words(q); });
  c.save(); c.beginPath(); c.rect(0, 0, PAGE.w, PAGE.h); c.clip(); P.scenes.forEach((S, j) => { lying(j); if (j < open[i]) { shown[i][j] = Math.min(1, shown[i][j] + dt / 1.15); drawScene(c, S, dt, shown[i][j], P.line, withHim && j === si); } }); lying(P.scenes.length); c.restore(); P.texts.forEach(q => { if (!q.done) words(q); }); // one that is still coming down is over everything
}
let pat; const pattern = c => pat ||= c.createPattern(grain, 'repeat');
const words = (c, t, y, size, wide, weight = 900) => { c.textAlign = 'center'; c.textBaseline = 'alphabetic'; const set = z => { c.font = `${weight} ${z}px Anybody, sans-serif`; try { c.fontStretch = weight > 700 ? 'expanded' : 'normal'; } catch {} }; set(size); const m = c.measureText(t).width; if (m > wide) set(size * wide / m); c.fillText(t, 500, y); };
function title(c) { c.fillStyle = cover.light; words(c, 'BETWEEN', 186, 132, 780); words(c, 'WAR AND', 304, 132, 780); words(c, 'PEACE', 422, 132, 780); }
const CREDITS = ['Between War and Peace', 'Inspired by Vagabond, Samurai Jack, Limbo and Hamilton'];
function credits(c) { c.fillStyle = back.light; words(c, CREDITS[0].toUpperCase(), 430, 74, 860); c.fillRect(440, 474, 120, 6); words(c, 'Inspired by', 566, 34, 860, 500); words(c, CREDITS[1].slice(12), 624, 44, 860, 700); }

// ---------- page turn: the sheet is bent strip by strip, free edge first ----------
let snap = null; const TURN = () => calm.matches ? .5 : 1.45; // seconds
function snapshot(i, there) { const s = snap && snap.width === Math.round(PAGE.w * k) ? snap : Object.assign(document.createElement('canvas'), { width: Math.round(PAGE.w * k), height: Math.round(PAGE.h * k) }), c = s.getContext('2d'); c.setTransform(k, 0, 0, k, 0, 0); if (there) { const t = T; T += TURN(); arriving(i, -1, () => drawPage(c, i, 0, true)); T = t; } else drawPage(c, i, 0, true); return snap = s; } // a page that comes back is painted as it will be when it lies flat, or its smoke and sparks would jump
const joins = (i, dir) => i < 0 || dir < 0 && i < LAST && pages[i].scenes.at(-1).def.end; // pages where he is in sight the moment the sheet lies flat
function arriving(i, dir, f) { // draw a page as it will be when he gets there
  if (!joins(i, dir)) { const h = w.hidden; w.hidden = 9; f(); w.hidden = h; return; }
  const keep = { ...w, pose: { ...w.pose }, mood: { ...w.mood } }, at = [pi, si]; pi = i; si = i < 0 ? 0 : pages[i].scenes.length - 1; w.vp = w.walk = w.hidden = 0; w.act = null; stand(i < 0 ? 480 : cur().len - 1); w.face = w.side = i < 0 ? 1 : -1; if (i < 0) Object.assign(w.mood, FRESH); f(); [pi, si] = at; Object.assign(w, keep);
}
function sheet(c, img, t, back) {
  const N = 64, ik = img.width / PAGE.w, w0 = PAGE.w, h0 = PAGE.h, cam = 2700, curve = lag => { const o = [[0, 0]]; let x = 0, z = 0; for (let i = 0; i < N; i++) { const a = Math.PI * smooth(clamp((t - lag) * 1.62 / (1 - lag) - .62 * (1 - (i + .5) / N))), d = w0 / N; x += Math.cos(a) * d; z += Math.sin(a) * d; o.push([x, z, a]); } return o; };
  const top = curve(.09 * Math.sin(Math.PI * t)), bot = curve(0), pr = ([x, z], y) => { const f = cam / (cam - z); return [500 + (x - 500) * f, 740 + (y - 740) * f]; };
  // shade under the lifting sheet
  const ex = clamp(pr(bot[N], h0)[0], -200, w0), g = c.createLinearGradient(ex - 60, 0, ex + 240, 0), sh = Math.sin(Math.PI * t) * .5; g.addColorStop(0, `rgba(10,8,14,${sh})`); g.addColorStop(1, 'rgba(10,8,14,0)'); c.fillStyle = g; c.fillRect(0, 0, w0, h0);
  c.save(); c.globalAlpha = t > .86 ? clamp((1 - t) / .14) : 1;
  for (let i = 0; i < N; i++) {
    const a = pr(top[i], 0), b = pr(top[i + 1], 0), d = pr(bot[i], h0), e = pr(bot[i + 1], h0), sw = w0 / N, an = bot[i + 1][2], q = new Path2D(), dx = Math.sign(b[0] - a[0] || 1) * 2.2 / k; q.moveTo(a[0], a[1]); q.lineTo(b[0] + dx, b[1]); q.lineTo(e[0] + dx, e[1]); q.lineTo(d[0], d[1]); q.closePath();
    if (an < Math.PI / 2) { c.save(); c.clip(q); c.transform((b[0] - a[0]) / sw, (b[1] - a[1]) / sw, (d[0] - a[0]) / h0, (d[1] - a[1]) / h0, a[0], a[1]); c.drawImage(img, i * sw * ik, 0, Math.min(img.width - i * sw * ik, sw * ik + 2), img.height, 0, 0, sw + 2 / ik, h0); c.restore(); c.fillStyle = `rgba(20,12,20,${.42 * Math.sin(an) ** 2})`; c.fill(q); }
    else { c.fillStyle = mix(back, '#4a4038', .1 + .36 * Math.sin(an) ** 1.5); c.fill(q); }
  }
  c.restore();
}
function go(to, dir, done) { // turn from the page on screen to another
  need(to); snd.drag(0); const from = pi; w.tap = 0; snapshot(dir > 0 ? from : to, dir < 0); turn = { t: 0, from, to, dir, img: snap, done: () => { scenesOf(from).forEach(S => S.leave()); done(); }, dur: TURN() }; snd.page(); mark();
}

// ---------- walking: always left to right ----------
const held = new Map(); let intent = 0, wantHome = false; // every key and finger that is down, newest last: id -> side
const press = (id, s) => { if (held.get(id) === s) return; held.delete(id); held.set(id, s); w.tap = s; w.key = typeof id === 'string'; aim(); }, lift = id => { if (held.delete(id)) aim(); };
const aim = () => { intent = [...held.values()].at(-1) || 0; document.body.dataset.hold = intent; };
const GO = { foot: { v: 1, up: 5, down: 8 }, boat: { v: 1.5, up: .9, down: .45 }, horse: { v: 3, up: 1.1, down: 1.3 } }, RIDING = { boat: 'boat', horse: 'ride' }; // speed next to walking, how fast it gathers and how fast it fades
const PACE = { drag: .62, free: 1.25 }; // on foot, unless the panel says pace: the sword he drags holds him back
const speed = S => clamp(S.man * .68, 82, 225) * GO[S.mounted ? S.ride : 'foot'].v * (S.def.pace || (S.mounted ? 1 : w.mood.sword > .5 ? PACE.drag : PACE.free));
const IN = { hide: .45, meditate: 1.3, feed: .7, eat: 1.6 }, STAY = { feed: 5 }, MEDITATE = { act: 'meditate' }; // seconds to settle into a pose, and how long before he sits down after it
const taken = () => { if (lost(gustAt)) w.mood.hat = 0; if (lost(fallAt)) w.mood.sword = 0; };
const least = S => pi < 0 ? 60 : pi === 0 && si === 0 ? S.w * .17 + w.h * .3 : oneWay(S) ? Math.min(w.h * .8, S.len / 2 - 4) : 1; // he cannot walk back off the cover, out of page 1, or anywhere after the fall: he only stops there
const oneWay = S => S.def.wakes !== undefined || lost(fallAt), // after the fall every panel is: only forward from there
   first = S => S.def.wakes !== undefined ? S.X(S.def.wakes) - S.from : oneWay(S) ? 1 : least(S); // first: where he is when he comes in
const NOISE = { ash: { crow: .35 }, blood: { crow: .5 }, smoke: { crow: .3 }, burning: { fire: .7, crow: .15 } }; // what is heard where the war was, unless the panel's amb says otherwise
const place = () => { const S = cur(); snd.place({ ...NOISE[S.def.pal], war: warOf(S), ...S.def.amb }, w.sit); };
function stand(p) { const S = cur(), r = S.mounted && RIDING[S.ride]; w.fall = w.climb = null; w.nudge = 0; w.h = S.man; w.p = p; w.x = S.from + p; w.y = S.mounted ? S.road(w.x) : S.g(w.x); w.idle = w.wait = w.read = 0; w.free = 9; w.act = null; w.pose.name = r || ''; w.pose.q = r ? 1 : 0; w.sit = w.v = 0; w.vp = clamp(w.vp, -speed(S), speed(S)); for (const a of S.items || []) if (a.act) a.done = false; }
function enter(j, fromEnd) {
  si = j; const S = cur(); w.h = S.man; if (S.dock) S.over = fromEnd ? 1 : 0; stand(fromEnd ? S.len - 1 : first(S)); if (S.def.wakes !== undefined && S.woke < 0) { S.lieT = 0; w.tap = 0; w.pose.name = 'lie'; w.pose.q = 1; } w.face = w.side = fromEnd ? -1 : 1; taken();
  const words = say(j); if (pages[pi] && open[pi] <= j) { open[pi] = j + 1; w.hidden = .5; snd.reveal(); if (!words) snd.pluck(pi * 3 + j); } else w.hidden = fromEnd && S.def.end ? 0 : .16; if (S.def.wakes !== undefined) w.hidden = 0; ahead(2); place(); }
const next = () => { const j = si + 1; if (j < scenesOf(pi).length) enter(j); else if (say(j)) { w.read = .001; w.tap = 0; w.act = null; } else turnOn(); };
const turnOn = () => go(pi + 1, 1, () => { pi++; enter(0); });
// The words that come before panel j (or after the last one) appear, if they are not there yet
function say(j) { const q = textsOf(pi).filter(q => q.at <= j && q.t < 0); q.forEach(t => { t.t = 0; tell(t.said); snd.event(t.tone === 'loud' ? 'slam' : 'soft'); }); return q.length > 0; }
function reading(dt) { // words at the end of a page: the page waits until they can have been read, or until a fresh press. Left takes him back in
  w.read += dt; w.v = w.vp = 0; w.walk *= 1 - Math.min(1, dt * 9); snd.drag(0); if (!cur().def.end && !cur().mounted) w.x = Math.min(w.x + speed(cur()) * dt, cur().from + cur().len + w.h * .6); /* his scarf goes with him */ const L = textsOf(pi).filter(q => q.at === scenesOf(pi).length); if (intent < 0 && !oneWay(cur())) { w.read = 0; return; }
  if (w.read > Math.max(...L.map(q => q.read)) || w.tap > 0 && w.read > .5 && L.every(q => q.done)) { w.read = 0; turnOn(); }
}
function settle(name, dt, hurry) { const P = w.pose; if (name && (P.name === name || P.q <= 0)) { P.name = name; P.q = Math.min(1, P.q + dt / (IN[name] || .5)); } else { P.from = ''; P.q = Math.max(0, P.q - dt / (hurry ? .34 : .6)); } w.sit = P.name === 'meditate' ? P.q : 0; }
const flatAt = (S, x) => { const r = w.h * .31; let j = 0; for (let q = x - r; q < x + r; q += 2) j = Math.max(j, Math.abs(S.g(q + 2) - S.g(q))); return j < 5; }; // no step under his robe
function sitDown(S, lo, hi) { // on stairs he first moves to the middle of a step
  let x = w.x; if (!flatAt(S, x)) for (let d = 3; d < w.h; d += 3) { const ok = [x - d, x + d].filter(q => q > S.from + lo && q < S.from + hi && flatAt(S, q)); if (ok.length) { let a = ok[0], b = a; while (flatAt(S, a - 2) && b - a < w.h * 2) a -= 2; while (flatAt(S, b + 2) && b - a < w.h * 2) b += 2; w.spot = clamp((a + b) / 2, S.from + lo, S.from + hi); w.there = false; return { act: 'meditate', gap: [0, 0], x: w.spot }; } }
  return MEDITATE;
}
function choose(S, lo, hi) { // what is there to do here? The nearest one he has not done yet, or he sits down. 
  const afraid = (S.def.mood?.fear || 0) > .1, a = S.items.filter(a => a.gap && !a.done && (a.act === 'hide') === afraid && Math.abs(a.x - w.x) < a.r * w.h).sort((a, b) => Math.abs(a.x - w.x) - Math.abs(b.x - w.x))[0]; if (!a && afraid) { w.spot = clamp(w.x, S.from + lo, S.from + hi); w.there = false; return { act: 'hide', gap: [0, 0], x: w.spot }; } /* nothing to hide behind: he crouches where he is */ if (!a) return w.idle > .7 ? sitDown(S, lo, hi) : null;
  const d = w.x - a.x, side = Math.sign(d) || -w.face; w.spot = S.from + clamp(a.x + side * clamp(Math.abs(d), a.gap[0] * w.h, a.gap[1] * w.h) - S.from, lo, hi); w.there = false; w.actT = 0; return a;
}
const brink = S => S.def.fall ? Math.max(w.x, S.X(S.def.fall.at)) : 1e9; // where he slips: until then he stands on the ledge, whatever the ground does behind it
const HOOF = [0, .13, .33, .485], beats = (foot, run) => foot ? Math.floor(w.ph * 2) : run ? Math.floor(w.ph) * 4 + HOOF.filter(q => q <= w.ph % 1).length : Math.floor(w.ph * 12); // how many feet or hooves have landed so far
function walk(dt) {
  if (pi === LAST) { w.wait += dt; w.tap = 0; return; }
  if (w.hidden > 0) { w.hidden -= dt; snd.drag(0); return; }
  const S = cur(); if (w.read) return reading(dt); if (w.fall) return falling(S, dt); if (w.climb) return climbing(S, dt); if (S.def.wakes !== undefined && S.woke < 1) return waking(S, dt);
  const L = S.len, foot = !S.mounted, G = GO[foot ? 'foot' : S.ride], sp = speed(S), P = w.pose, D = S.dock, margin = Math.min(w.h * (foot ? .74 : 1.7), L / 2 - 4), first = least(S) > 1 ? least(S) : -1e9;
  const hi = D && !S.over ? (D.off ? D.V : D.F) - S.from : 1e9, lo = D && S.over ? (D.off ? D.F : D.V) - S.from : -1e9; // as far as his feet, or the boat, can go before he has to climb on or off
  // he never stops half out of a panel: on foot he steps back in (after a moment, or somebody who walks with short taps would never get out), a boat or a horse keeps the way it was going
  if (intent >= 0) w.wall = false; else if (first > 0 && w.p <= first + .5) w.wall = true; // no way back from here: the same as no key, so he steps into view and does not sit down at the edge
  w.free = intent && !w.wall ? 0 : w.free + dt; const out = w.act || foot && w.free < .6 ? 0 : lo < 0 && w.p < margin - 2 ? 1 : hi > 1e8 && !S.def.end && w.p > L - margin + 2 ? -1 : 0;
  const key = w.wall ? 0 : intent; let way = key || out, goal = foot ? '' : RIDING[S.ride], v = null;
  if (D && (!foot || P.q <= .05) && (key > 0 && w.p >= hi - 2 || key < 0 && w.p <= lo + 2)) return climb(S, key);
  if (S.def.fall && S.swordT < 0 && w.p >= S.X(S.def.fall.at) - S.from) return slip(S);
  if (S.def.gust && w.mood.hat > 0 && w.x >= S.X(S.def.gust)) { S.hatT = 0; S.hatFrom = from(FIG.hatAt); w.mood.hat = 0; w.gale = 1; snd.event('gust'); }
  let stop = 1e9; const MO = S.def.moments || [], spot = m => Math.min(S.X(m.at) - S.from, L - 2);
  const goes = (m, i) => S.time(i) < m.min, mi = MO.findIndex(goes); if (mi >= 0) { const at = spot(MO[mi]); if (w.p < at + 3) stop = Math.min(stop, at); if (S.time(mi) < 0 && w.p >= at - 1.5) { S.mt[mi] = 0; w.tap = 0; w.act = null; w.face = 1; } } // he stops by himself, and the moment begins
  const at = MO.findLastIndex((m, i) => S.time(i) >= 0 && Math.abs(w.p - spot(m)) < 3), mt = S.time(at), m = MO[at] && !(mt >= MO[at].min && MO[at].free) ? MO[at] : null; // free: afterwards he may do here what he does anywhere
  stop = Math.min(stop, hi);
  if (m) { w.idle = 0; if (goes(m, at)) { if (w.tap > 0 && mt > (m.firm ?? .5)) { S.mt[at] = m.min; w.tap = 0; } else { w.tap = 0; if (way > 0) way = 0; } } } // a fresh press moves it along, but not in its first m.firm seconds; back is always open
  if (way) { w.idle = 0; w.act = null; }
  else if (m) goal = m.act || '';
  else if (foot) {
    w.idle += dt; if (!w.act && w.idle > (pi < 0 ? 6 : .4)) w.act = choose(S, Math.max(margin, lo), Math.min(hi, S.def.end ? L : L - margin)); const a = w.act;
    if (a?.gap && !w.there) { const d = w.spot - w.x; if (Math.abs(d) < 2) { w.there = true; w.vp = 0; if (Math.abs(a.x - w.x) > 8) w.face = Math.sign(a.x - w.x); } else v = Math.sign(d) * clamp(Math.abs(d) * 4, 16, sp); }
    else if (a) { goal = a.act; w.actT += dt; if (w.actT > STAY[goal]) { a.done = true; w.act = sitDown(S, margin, S.def.end ? L : L - margin); } }
  }
  settle(goal, dt, way); if (foot && P.q > .05) v = 0; else v ??= way * sp * (foot || key ? 1 : .3 + .45 * clamp((out > 0 ? margin - w.p : w.p - L + margin) / margin)); if (foot && v > 0 && stop < 1e8) v = Math.min(v, Math.max(45, (stop - w.p) * 5)); // up on his feet first, then he walks; a boat or a horse only drifts back in, quicker the further out it is
  let rate = v ? G.up : G.down; if (w.vp && Math.sign(w.vp) !== key && Math.sign(w.vp) !== Math.sign(v)) { // no key that way: brake so that he stops inside the panel, whatever he rides
    const f = w.vp > 0, s = Math.abs(w.vp), end = f ? Math.min(L, hi) - w.p : w.p - Math.max(0, lo), room = end - (f ? S.def.end || hi < 1e8 ? 6 : margin : lo > 0 ? 6 : margin); if (!foot) { rate = Math.max(rate, Math.min(room > 0 ? s / room : 9, 5)); if (room < 0) v = 0; } rate = Math.max(rate, s / Math.max(end - 3, .5)); }
  w.vp += (v - w.vp) * Math.min(1, dt * rate); if (Math.abs(w.vp) < .6 && !v) w.vp = 0; if (D) w.vp = clamp(w.vp, -Math.max(0, w.p - lo) * 2.2 - 14, Math.max(0, hi - w.p) * 2.2 + 14); // it glides up to the landing
  const was = w.p, heave = foot && w.mood.sword > .5 ? 1 + .45 * Math.sin(w.ph * 4 * Math.PI) * w.walk : 1, low = Math.max(first, lo); w.p = Math.min(Math.max(was + w.vp * dt * heave, Math.min(low, was)), Math.max(stop, was)); if (w.p >= stop && w.vp > 0 || w.p <= low && w.vp < 0) w.vp = 0;
  const d = w.p - was, real = d / Math.max(dt, .001); w.x = S.from + w.p; w.v = real; if (Math.abs(real) > 4 && (foot || v) && !(w.there && w.act?.gap)) w.face = Math.sign(foot ? real : v * real > 0 ? real : w.face);
  w.side = foot || calm.matches ? w.face : clamp(w.side + Math.sign(w.face - w.side) * dt / .12, -1, 1);
  w.walk += (clamp(Math.abs(real) / 50) * +foot - w.walk) * Math.min(1, dt * 9);
  const run = Math.abs(w.vp) > sp * .6, before = beats(foot, run); if (foot || S.ride !== 'boat') w.ph += Math.abs(d) / (w.h * (foot ? CYCLE : HORSE * HORSE_CYCLE)); if (beats(foot, run) !== before) snd.step(foot && S.def.float && D ? 'wood' : S.def.surf); snd.drag(foot && w.mood.sword > .5 ? Math.abs(real) / 100 * (.35 + .65 * heave) : 0, S.def.surf);
  let y = 0; for (let i = -2; i <= 2; i++) y += (foot ? S.g(Math.min(w.x + i * w.h * .11, brink(S))) : S.road(w.x + i * w.h * .11)) / 5; w.y += (y - w.y) * Math.min(1, dt * (foot ? 14 : 30));
  for (const m of ['hunch', 'fear']) w.mood[m] += ((S.def.mood?.[m] || 0) - w.mood[m]) * Math.min(1, dt * 1.5);
  if (w.p >= L - .01) next();
  else if (w.p <= 0 && w.vp < 0) { if (si > 0) enter(si - 1, true); else go(pi - 1, -1, () => { pi--; enter(scenesOf(pi).length - 1, true); }); }
}

const from = ([x, y, a]) => { const k = w.h / 100; return [w.x + x * k * w.face, w.y + y * k, a * w.face]; }; // where a thing on him is, on the page
// ---------- on and off the boat and the horse. Once begun he finishes it, whatever the player holds ----------
function climb(S, d) { if (S.mounted) S.vf = w.side; /* the way it was facing, or he would jump across the seat */ w.climb = { d }; w.act = null; w.vp = w.v = w.idle = 0; w.face = d; snd.event(S.ride === 'boat' ? 'wood' : 'saddle'); }
function climbing(S, dt) {
  const { d } = w.climb, D = S.dock, was = S.over, on = q => D.off ? 1 - q : q; S.over = clamp(was + d * dt / (S.ride === 'boat' ? 1.7 : 1.9)); snd.drag(0);
  const q = S.over, u = on(q), e = smooth(q); w.x = D.off ? lerp(D.V, D.F, e) : lerp(D.F, D.V, e); w.p = w.x - S.from; w.y = lerp(S.g(D.F), S.road(D.V), smooth(u)); w.walk *= 1 - Math.min(1, dt * 9); S.vf = calm.matches ? d : clamp(S.vf + Math.sign(d - S.vf) * dt / .12, -1, 1);
  if ((on(was) - .62) * (u - .62) < 0) { S.hit = 0; snd.event(S.ride === 'boat' ? 'rock' : 'saddle'); } // his weight arrives, or leaves
  if (q === (d > 0 ? 1 : 0)) { w.climb = null; w.idle = 0; w.pose.name = S.mounted ? RIDING[S.ride] : ''; w.pose.q = +S.mounted; w.side = S.mounted ? S.vf : d; }
}
// ---------- the fall: he slips, the water takes him down, the sword goes its own way, then it is dark ----------
function slip(S) { w.fall = { t: 0, x: w.x, y: w.y, deep: 0, wet: false }; w.act = null; w.vp = w.v = w.tap = w.walk = 0; w.face = 1; w.pose.name = 'fall'; w.pose.q = 0; snd.drag(0); snd.event('slip'); say(si + 1); need(pi + 1); }
function falling(S, dt) {
  const F = w.fall, D = S.def.fall, Y = S.Y(D.land), time = D.time || 2, x1 = S.X(D.to ?? D.at + .12); F.t += dt; const a = clamp(F.t / .75), b = clamp((F.t - .6) / time), sink = Math.max(0, F.t - .6 - time);
  w.x = lerp(F.x, x1, .3 * smooth(a) + .7 * smooth(b * 1.7)); w.p = w.x - S.from; w.y = F.y + (Y + w.h * .3 - F.y) * b ** 1.9 + sink * w.h * .55; F.deep = sink / 1.5; w.pose.q = .12 * a + .88 * b; w.v = 0;
  if (S.swordT < 0 && F.t > .35) { S.swordT = 0; S.swordFrom = from(FIG.swordAt); w.mood.sword = 0; }
  if (!F.wet && w.y - w.h * .1 >= Y) { F.wet = true; S.splashes.push({ x: w.x, t: 0, big: 1 }); snd.event('splash'); }
  if (F.t > .6 + time + (D.sink || 1.5)) { w.dark = Math.min(1, w.dark + dt / 1.2); if (w.dark >= 1 && (F.hold = (F.hold || 0) + dt) > .8) { S.leave(); if (si + 1 < scenesOf(pi).length) enter(si + 1); else { pi++; enter(0); } mark(); } }
}
function waking(S, dt) { // def.wakes: he lies there until a key is pressed (one that is held all the time counts after a while)
  S.lieT += dt; w.v = w.vp = 0; w.face = 1; if (S.woke < 0) { w.dark = Math.max(0, w.dark - dt / 2.6); w.pose.name = 'lie'; w.pose.q = 1; if (S.lieT < 2) w.tap = 0; else if (w.tap || intent && S.lieT > 6) { S.woke = 0; w.tap = 0; } return; }
  w.dark = Math.max(0, w.dark - dt); w.nudge = 0; S.woke = Math.min(1, S.woke + dt / 2.4); w.pose.name = 'wake'; w.pose.q = S.woke; if (S.woke >= 1) { w.pose.name = ''; w.pose.q = 0; w.idle = 0; }
}

// ---------- frame ----------
function update(dt) {
  T += dt; if (turn) { turn.t += dt / turn.dur; if (turn.t >= 1) { const q = turn; turn = null; q.done(); mark(); if (wantHome) { wantHome = false; home(); } } } else walk(dt);
  for (const q of textsOf(pi)) if (q.t >= 0) q.t += dt;
  for (const S of scenesOf(pi)) { S.mt.forEach((v, i) => { S.mt[i] = v + dt; }); }
  for (const S of [cover, back, ...pages.flatMap(p => p.scenes)]) if (S.hatT >= 0 || S.swordT >= 0 || S.hit < 9 || S.splashes.length) { if (S.hatT >= 0) S.hatT += dt; if (S.swordT >= 0) { const t = S.swordT, p = S.swordFrom && swordPath(S, t); S.swordT += dt; if (p && t < p.T2 && S.swordT >= p.T2) { S.splashes.push({ x: p.x, t: 0, big: .55 }); snd.event('plop'); } } S.hit += dt; S.splashes.forEach(q => { q.t += dt; }); }
  { const S = cur(); S.danger = 0; if (!turn) scenesOf(pi).forEach((q, i) => { if (i < open[pi]) for (const a of q.items || []) a.tick?.(dt, i === si && w.hidden <= 0 ? w : away); }); const d = Math.min(.8, S.danger) /* the words must stay readable */ * (w.pose.name === 'hide' ? 1 - .3 * w.pose.q : 1); w.scare += (d - w.scare) * Math.min(1, dt * (turn ? 4.6 / turn.dur : d > w.scare ? 2.6 : .8)); if (turn) w.dark -= w.dark * Math.min(1, dt * 4.6 / turn.dur); /* gone by the time the new page lies flat */ else { const f = w.scare < .02 ? 1 : Math.min(1, dt * 5); eye.x += (w.x - eye.x) * f; eye.y += (w.y - w.h * .4 - eye.y) * f; } snd.fear(w.dark ? 0 : w.scare); w.gale = Math.max(0, w.gale - dt / 3.4); }
  const S = cur(); mus.setMood(1 - warOf(S), { boat: S.ride === 'boat' && S.mounted, horse: S.ride === 'horse' && S.mounted, ...tune(S) }); mus.tick(dt);
  const still = w.sit, amb = cur().def.amb; const blow = S.def.gust && w.mood.hat > 0 ? smooth(1 - (S.X(S.def.gust) - w.x) / (w.h * 2.4)) * .9 : 0; air.wind += ((.35 + .7 * (amb.wind || .1)) * (1 - .82 * still) + blow + smooth(w.gale) * 1.5 - air.wind) * Math.min(1, dt * 1.1); snd.tick(dt); if ((still > 0) !== calmSaid) { calmSaid = still > 0; place(); }
}
let calmSaid = false;
function render(dt) {
  C.setTransform(1, 0, 0, 1, 0, 0); const base = mix((turn ? scenesOf(turn.to)[0] : cur()).P[3], '#0c0c10', .78); desk = desk ? mix(desk, base, Math.min(1, dt * 2.5) || 0) : base; C.fillStyle = desk; C.fillRect(0, 0, cv.width, cv.height);
  if (tall) { const S = cur(), room = PAGE.h * k - cv.height, fresh = !w.fall && textsOf(pi).findLast(q => q.t >= 0 && q.t < (w.read ? 9 : 1.4)), goal = fresh ? clamp((fresh.y + fresh.h / 2) * k - cv.height / 2, -12, room + 12) : pi < 0 ? room * (calm.matches ? 1 : smooth((seen - 1.6) / 2.4)) : pi === LAST ? k * lerp(300, 590, smooth((w.wait - 4) / 9)) : clamp((S.h * k > cv.height * .8 && w.hidden <= 0 ? w.y - w.h * .4 : S.y + S.h / 2) * k - cv.height / 2, -12, room + 12); seen = pi < 0 ? seen + dt : 0; camY = pi < 0 ? goal : lerp(camY, goal, Math.min(1, dt * (w.fall ? 9 : 3))); oy = -Math.round(camY); }
  C.save(); { let x = 0, y = 0; if (!turn && !calm.matches) for (const q of textsOf(pi)) { const j = q.jolt; x += j[0]; y += j[1]; } C.translate(ox + x * k, oy + y * k); } C.scale(k, k); // loud words knock the page as they land
  C.fillStyle = 'rgba(0,0,0,.28)'; C.fillRect(-7, 9, PAGE.w + 20, PAGE.h + 4); const left = LAST - (turn ? Math.max(turn.from, turn.to) : pi); for (let i = Math.min(left, 10); i > 0; i--) { C.fillStyle = i % 2 ? '#d9d0bf' : '#b9b0a0'; C.fillRect(4, 4, PAGE.w - 4 + i * 1.7, PAGE.h - 4 + i * .9); }
  if (turn) { const e = turn.t, q = calm.matches ? e : e < .5 ? 2 * e * e : 1 - (-2 * e + 2) ** 2 / 2, below = turn.dir > 0 ? turn.to : turn.from; if (turn.dir > 0) arriving(below, 1, () => drawPage(C, below, dt, true)); else drawPage(C, below, dt, true); const P = turn.dir > 0 ? turn.from : turn.to; if (calm.matches) { C.globalAlpha = turn.dir > 0 ? 1 - q : q; C.drawImage(turn.img, 0, 0, PAGE.w, PAGE.h); C.globalAlpha = 1; } else sheet(C, turn.img, turn.dir > 0 ? q : 1 - q, pages[P]?.paper || '#e9dcc0'); }
  else drawPage(C, pi, dt, true);
  C.restore(); shade();
}
const eye = { x: 0, y: 0 }; // the middle of the light that is left. It follows him into the next panel, and stays where he was while a page turns
function shade() { // fear: the light goes, from the edges in, and only the place round him is left. dark: after the fall
  if (w.scare > .01) { const x = ox + eye.x * k, y = oy + eye.y * k, q = smooth(w.scare), R = PAGE.w * k * lerp(1.15, .62, q), g = C.createRadialGradient(x, y, w.h * k * 1.1, x, y, R); g.addColorStop(0, 'rgba(6,5,12,0)'); g.addColorStop(.45, `rgba(6,5,12,${.42 * q})`); g.addColorStop(1, `rgba(6,5,12,${.86 * q})`); C.fillStyle = g; C.fillRect(0, 0, cv.width, cv.height); }
  if (w.dark > 0) { C.fillStyle = `rgba(5,7,13,${smooth(w.dark)})`; C.fillRect(0, 0, cv.width, cv.height); }
}
let desk = null, seen = 0; // seen: how long the cover has been open. On a phone held sideways the title comes first, then the picture moves down to him; the credits roll slowly
let prev = 0, stop = false;
function frame(now) { requestAnimationFrame(frame); if (stop) return; const dt = Math.min(.05, (now - prev) / 1000 || 0); prev = now; update(dt); render(dt); }

// ---------- buttons, keys, touch ----------
const mark = () => document.body.dataset.at = turn ? 'turn' : pi < 0 ? 'cover' : pi === LAST ? 'back' : 'page';
const fresh = () => { [cover, back].forEach(S => S.reset()); Object.assign(w.mood, FRESH); pages.forEach(p => { p.scenes.forEach(S => S.reset()); p.texts.forEach(q => { q.t = -1; }); }); };
function start() { pi = -1; si = 0; open.fill(0); shown.forEach(a => a.fill(0)); w.vp = w.hidden = 0; w.face = w.side = 1; w.tap = w.dark = w.scare = w.gale = 0; w.fall = w.climb = null; fresh(); drop(); stand(480); openLog(); }
function home() { if (turn) { wantHome = turn.to >= 0; return; } if (pi < 0) return; cover.reset(); go(-1, -1, () => { start(); pages.forEach(p => { p.scenes.forEach(S => S.free()); p.texts.forEach(q => q.free()); }); place(); need(0); }); }
$('again').onclick = $('home').onclick = e => { e.currentTarget.blur(); home(); }; $('credits').textContent = CREDITS.join('. ');
const band = () => { if (snd.ctx()) mus.start(snd.ctx(), snd.bus(), { log: window.__notes }); };
const wake = () => { if (snd.level() !== 'running') { snd.start(); band(); place(); } }; // browsers allow sound only after a key or a finger
let quiet = false; const hush = () => { quiet = !quiet; snd.mute(quiet); $('sound').setAttribute('aria-pressed', String(!quiet)); }; $('sound').onclick = e => { hush(); if (e.detail) e.currentTarget.blur(); };
const KEY = { ArrowLeft: -1, KeyA: -1, ArrowRight: 1, KeyD: 1 };
addEventListener('keydown', e => { if (e.ctrlKey || e.metaKey || e.altKey) return; const s = KEY[e.code]; wake(); if (s && !begun) { begun = true; document.body.classList.remove('sleeps'); } if (s) { e.preventDefault(); if (!e.repeat) press(e.code, s); } else if (e.code === 'KeyM') { if (!e.repeat) hush(); } else if (e.code === 'Escape') home(); });
addEventListener('keyup', e => { lift(e.code); });
const phone = matchMedia('(hover: none) and (pointer: coarse)').matches; let begun = !phone; document.body.classList.toggle('sleeps', !begun); // on a phone one tap comes first: only then may the sound start. It does not walk yet
const half = e => e.clientX < innerWidth / 2 ? -1 : 1; addEventListener('pointerdown', e => { wake(); if (e.button || !begun || e.target.closest('button')) return; e.preventDefault(); press(e.pointerId, half(e)); }); addEventListener('pointermove', e => { if (held.has(e.pointerId)) press(e.pointerId, half(e)); });
const off = e => { wake(); lift(e.pointerId); }; addEventListener('pointerup', e => { off(e); if (!begun && !e.target.closest('button')) { begun = true; document.body.classList.remove('sleeps'); } }); addEventListener('pointercancel', off);
const drop = () => { held.clear(); aim(); }; addEventListener('blur', drop); document.addEventListener('visibilitychange', () => { drop(); stop = document.hidden; snd.pause(stop); mus.pause(stop); prev = performance.now(); }); addEventListener('contextmenu', e => e.preventDefault());
let rs; addEventListener('resize', () => { clearTimeout(rs); rs = setTimeout(size, 120); });

start(); mark();
document.fonts.load('900 100px Anybody', 'BETWEEN WAR AND PEACE').catch(() => {}).then(() => { size(); document.body.classList.add('ready'); requestAnimationFrame(frame); (window.requestIdleCallback || setTimeout)(() => need(0)); document.title = 'Between War and Peace'; });

// for the play-through test only
window.__game = { w, HERO, cover, back, places: { gustAt, fallAt }, pages, open, hold: s => { drop(); s && press('test', s); }, get drawn() { return drawn; }, get T() { return T; }, get at() { return { pi, si, turn: !!turn, at: document.body.dataset.at }; }, pause: v => stop = v, step(n, dt = 1 / 30) { for (let i = 0; i < n; i++) update(dt); }, render, home, jump(p, s, u = .5) { turn = null; fresh(); pi = p; si = s; need(p); if (pages[p]) { for (let j = 0; j <= s; j++) shown[p][j] = 1; open[p] = Math.max(open[p], s + 1); enter(s); { const S = cur(), D = S.dock, x = S.from + S.len * u; if (D) S.over = +(x >= D.V); for (const q of pages.flatMap((P, i) => i < p ? P.scenes : i === p ? P.scenes.slice(0, s) : [])) if (q.def.wakes !== undefined) q.woke = 1; if (S.def.wakes !== undefined) S.woke = u > .5 ? 1 : -1; stand(S.def.wakes !== undefined && u <= .5 ? first(S) : D && !D.off && !S.over ? Math.min(S.len * u, D.F - S.from) : D && D.off && S.over ? Math.max(S.len * u, D.F - S.from) : S.len * u); w.dark = w.scare = 0; w.side = 1; } for (const q of ['hunch', 'fear']) w.mood[q] = cur().def.mood?.[q] || 0; } w.vp = w.hidden = 0; for (const q of textsOf(p)) q.t = q.at <= s ? 99 : -1; mark(); }, all(p) { if (pages[p]) { open[p] = pages[p].scenes.length; shown[p].fill(1); textsOf(p).forEach(q => { q.t = 99; }); } } };
