// The melody, made in code: a bamboo flute, a few plucked strings, a low drone, a far drum.
// One theme of four short phrases. War only finds its first notes, two of them flattened; the temple plays it whole.
// setMood(m, extra): m 0 = war, 1 = peace. extra: boat, horse, tense (the boat and the horse page), hide 0..1 (almost silent), silent (the fall, until he wakes), bits 0..3 (how many phrases of the tune have come back) and temple (all of it, once).
// start(ctx, out) once sound is allowed; setMood() whenever the panel changes (cheap, may be called every frame); tick(dt) every frame.
import { rng, lerp, clamp, smooth } from './art.js';

// notes are steps of a five-note scale from D4: [step, beats]
const THEME = [[[1, .5], [2, 1.5], [3, 1], [5, 2.5]], [[4, .75], [3, .75], [1, 2.5]], [[3, .5], [4, .5], [6, 2], [5, 1], [4, 1.5]], [[3, 1], [2, .5], [1, 1], [0, 4]]];
const BASS = [[-5, -2], [-3, 1], [-2, 1], [-5, 0]]; // two low strings under each phrase
const VOL = .6; // under the wind of sound.js, which measures about twice as loud
let A = null, V, R, log, waveF, waveD, noise, strings;
let M = 0, want = 0, on = {}, queue = [], next = 0, last = -1, ctl = 0, themeEnd = 0, played = false, recent = [], kind = '', swell = .6, swellAt = 0, paused = false, warm = 0, forever = [], duck = 1, had = 0;

const gain = (v, to) => { const g = A.createGain(); g.gain.value = v; g.connect(to); return g; };
const low = (f, to) => { const n = A.createBiquadFilter(); n.type = 'lowpass'; n.frequency.value = f; n.Q.value = .3; n.connect(to); return n; };
const osc = (wave, f, to) => { const o = A.createOscillator(); wave ? o.setPeriodicWave(wave) : 0; o.frequency.value = f; o.connect(to); return o; };
const glide = (p, v, s) => p.setTargetAtTime(v, A.currentTime, s);
const wave = a => A.createPeriodicWave(new Float32Array(a.length), new Float32Array(a));
const pick = a => a[Math.floor(R() * a.length)], some = (a, b) => a + R() * (b - a), whole = (a, b) => Math.floor(some(a, b + 1));
const hz = (n, scale) => { const o = Math.floor(n / 5); return 293.66 * 2 ** (o + scale[n - o * 5] / 12); };
const DARK = [0, 1, 5, 7, 8], HALF = [0, 2, 5, 7, 8], OPEN = [0, 2, 5, 7, 9]; // the same tune; two notes lift as he does
const scaleNow = () => { const m = M + some(-.08, .08); return m < .36 ? DARK : m < .58 ? HALF : OPEN; };

export function start(ctx, out, { seed = Math.random() * 1e6 | 0, log: l = null } = {}) {
  if (A === ctx) return;
  for (const o of forever) o.stop();
  A = ctx; R = rng(seed); log = l; strings = {}; queue = []; last = -1; ctl = 0; themeEnd = 0; played = false; recent = []; kind = ''; warm = 0; M = want; next = A.currentTime + 3;
  waveF = wave([0, 1, .2, .11, .03, .02]); waveD = wave([0, 1, .55, .3, .16, .1, .05]);
  noise = A.createBuffer(1, A.sampleRate * 3, A.sampleRate); { const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = R() * 2 - 1; }
  V = {}; V.hush = gain(1, out || A.destination); V.main = gain(0, V.hush); duck = 1; had = 0;
  const room = A.createConvolver(), ir = A.createBuffer(1, Math.floor(A.sampleRate * 2.6), A.sampleRate), d = ir.getChannelData(0); let y = 0;
  for (let i = 0; i < d.length; i++) { const t = i / d.length; y += (R() * 2 - 1 - y) * lerp(.55, .12, t); d[i] = y * (1 - t) ** 3 * Math.min(1, i / 400); }
  room.buffer = ir; room.connect(gain(.55, V.main));
  // two sets of strings and flute, so the theme can enter while the old set fades out
  V.lp = [low(1000, V.main), low(1100, V.main)]; V.wet = V.lp.map((n, i) => { const g = gain(i ? .45 : .8, room); n.connect(g); return g; });
  V.set = [0, 1].map(i => { const g = V.lp.map(n => gain(i ? 0 : 1, n)); return { flute: g[0], koto: g[1] }; }); V.now = 0;
  V.drum = gain(1, V.main); V.drum.connect(gain(1.3, room));
  V.dark = gain(0, low(330, V.main)); V.warm = gain(0, low(620, V.main));
  forever = [osc(waveD, 73.42, V.dark), osc(waveD, 73.78, V.dark), osc(waveD, 110, gain(.35, V.dark)), osc(waveD, 146.83, V.warm), osc(waveD, 220.4, gain(.5, V.warm))]; for (const o of forever) o.start();
  glide(V.main.gain, paused ? 0 : VOL, 1.2);
}
export function setMood(m, extra) { want = clamp(+m || 0); on = extra; }
export function pause(p = true) { paused = !!p; if (A) glide(V.main.gain, paused ? 0 : VOL, .35); }

// ---- the instruments ----
function flute(t, f, len, vol, { from = 1, fall = 1, air = .3 } = {}) {
  const g = gain(0, V.set[V.now].flute), o = osc(waveF, f * from, g), a = Math.min(.32, len * .3), end = t + len + 1.7;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + a); g.gain.linearRampToValueAtTime(vol * .72, t + len * .6); g.gain.linearRampToValueAtTime(vol * .8, t + len * .85); g.gain.setTargetAtTime(0, t + len * .85, .06 + len * .06);
  o.frequency.setValueAtTime(f * from, t); o.frequency.linearRampToValueAtTime(f, t + Math.min(.22, len * .3));
  if (fall !== 1) { o.frequency.setValueAtTime(f, t + len * .6); o.frequency.linearRampToValueAtTime(f * fall, t + len * 1.1); }
  const v = A.createOscillator(), vg = gain(0, o.detune); v.frequency.value = some(4.1, 5.1); v.connect(vg); if (len > .9) { vg.gain.setValueAtTime(0, t + len * .35); vg.gain.linearRampToValueAtTime(some(9, 17), t + len * .8); }
  const n = A.createBufferSource(), b = A.createBiquadFilter(), ng = gain(0, g); n.buffer = noise; n.loop = true; b.type = 'bandpass'; b.frequency.value = f * 2; b.Q.value = 3; n.connect(b).connect(ng);
  ng.gain.setValueAtTime(air * 2.2, t); ng.gain.linearRampToValueAtTime(air, t + a * 1.4);
  o.start(t); o.stop(end); v.start(t); v.stop(end); n.start(t, R() * 2); n.stop(end); o.onended = () => { g.disconnect(); vg.disconnect(); };
}
function string(f) { // one plucked string, worked out once for each pitch, at half rate to save memory
  const key = Math.round(f); if (strings[key]) return strings[key];
  const sr = Math.max(8000, A.sampleRate / 2), n = Math.round(sr / f - .5), T = clamp(520 / f, 1.1, 3), len = Math.floor(sr * T), b = A.createBuffer(1, len, sr), d = b.getChannelData(0), keep = 10 ** (-3 / (f * T * 1.15));
  let mean = 0, top = 0, y = 0; for (let i = 0; i < n; i++) { y += (R() * 2 - 1 - y) * .6; d[i] = y; mean += y / n; } for (let i = 0; i < n; i++) d[i] -= mean;
  for (let i = n; i < len; i++) d[i] = keep * .5 * (d[i - n] + d[Math.max(0, i - n - 1)]);
  for (let i = 0; i < len; i++) { d[i] *= Math.min(1, i / (sr * .0025), (len - i) / (sr * .15)); top = Math.max(top, Math.abs(d[i])); } for (let i = 0; i < len; i++) d[i] /= top;
  return strings[key] = { b, rate: f * (n + .5) / sr };
}
function koto(t, f, len, vol, { press = 0 } = {}) {
  const s = string(f), n = A.createBufferSource(), g = gain(vol, V.set[V.now].koto); n.buffer = s.b; n.playbackRate.value = s.rate; n.connect(g);
  if (press) { n.detune?.setValueAtTime(0, t + .16); n.detune?.linearRampToValueAtTime(press, t + .3); n.detune?.linearRampToValueAtTime(0, t + .75); } // the left hand leans on the string
  n.start(t); n.onended = () => g.disconnect();
}
function drum(t, f, len, vol) {
  const g = gain(0, V.drum), o = osc(null, f * 1.6, g), n = A.createBufferSource(), l = low(380, g), end = t + len * 1.4;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .012); g.gain.setTargetAtTime(0, t + .02, len * .17); o.frequency.setValueAtTime(f * 1.6, t); o.frequency.exponentialRampToValueAtTime(f, t + .09);
  n.buffer = noise; n.connect(l); l.gain.value = 0; o.start(t); o.stop(end); n.start(t, R() * 2, .14); o.onended = () => g.disconnect();
}
const PLAY = { flute, koto, drum };

// ---- what to play ----
const put = (at, who, f, len, vol, opt) => queue.push({ at, who, f, len, vol, opt });
const G = {
  sigh(t, S) { // one to three long low notes that do not come home
    let n = pick([3, 4, 1, 2]); for (let k = 0, c = whole(1, 3); k < c; k++) { const end = k === c - 1, len = some(1.8, 3.6); if (end) n = pick([1, -1, 1, 4]); put(t, 'flute', hz(n, S), len, some(.045, .062), { from: .945, fall: end ? .94 : 1, air: .5 }); t += len * some(1, 1.35); n = clamp(n + pick([-2, -1, -1, 1]), -2, 4); } return t; },
  broken(t, S) { // the theme, but only its beginning, with a note missing
    const all = [...THEME[0], ...THEME[1]], c = whole(2, M < .3 ? 4 : 6), gap = c > 2 ? whole(1, c - 1) : -1, beat = some(.95, 1.35), down = R() < .4 ? -5 : 0, who = R() < .7 ? 'flute' : 'koto';
    for (let k = 0; k < c; k++) { const [n, b] = all[k], len = b * beat; if (k !== gap) put(t, who, hz(n + down, S), len * 1.05, who === 'koto' ? .085 : .058, { from: .96, fall: k === c - 1 ? .955 : 1, air: .45 }); t += len * (k === gap ? 1.5 : 1); } return t; },
  low(t, S) { let n = pick([-5, -5, -4, -2, -1]); for (let k = 0, c = whole(1, 3); k < c; k++) { put(t, 'koto', hz(n, S), 2, some(.07, .11), { press: R() < .4 ? 90 : 0 }); t += pick([.35, 1.4, 2.1, 2.8]); n = pick([-5, -4, -4, -3, -1].filter(q => q !== n)); } return t + 1; },
  far(t) { const v = some(.09, .15), f = some(56, 66); for (const d of pick([[0], [0, 2.6], [0, 1.9, 2.25], [0, .4, 3.1], [0, 1.5, 3, 3.3, 3.55]])) { put(t + d * some(.95, 1.05), 'drum', f, 1.2, v * some(.6, 1)); } return t + 4; },
  line(t, S) { // a free breath: up, then home
    const c = whole(3, 6), top = lerp(4, 8, M); let n = whole(1, 4); for (let k = 0; k < c; k++) { const end = k === c - 1; if (end) n = pick(M > .5 ? [0, 3, 5, 5] : [1, 3, 4]); const len = pick([.7, 1, 1.4, 2]) * (end ? 2 : 1); put(t, 'flute', hz(n, S), len * 1.04, some(.045, .06), { from: k && R() < .7 ? 1 : .965, air: .28 }); t += len; n = clamp(n + (k < c / 2 ? pick([1, 1, 2, 3, -1]) : pick([-1, -1, -2, 1])), 0, Math.round(top)); } return t; },
  run(t, S) { // strings, slow at first, then quicker, the last one left alone
    let n = whole(-5, -1), step = some(.5, .85); const c = whole(4, 8), skip = pick([1, 1, 2]); for (let k = 0; k < c; k++) { put(t, 'koto', hz(n, S), 2, lerp(.075, .05, k / c) * some(.85, 1.1)); t += k === c - 2 ? step * 2.2 : step; step *= .86; n += R() < .22 ? -1 : skip; n = Math.min(n, 9); } return t + 1.4; },
  answer(t, S) { const n = whole(2, 5); for (const [d, b] of [[0, 1], [pick([1, 2, -1]), 1.6]]) { put(t, 'flute', hz(n + d, S), b * 1.2, .052, { from: .97 }); t += b * 1.15; } t += .5; for (const d of pick([[0, -2, -5], [-1, 1, -3], [2, 0, -2, -5], [-3, 0]])) { put(t, 'koto', hz(n + d, S), 2, some(.055, .075)); t += pick([.45, .6, .9]); } return t + 1; },
  piece(t, S) { const beat = some(.8, 1.1), up = M > .5 && R() < .25 ? 5 : 0, who = up ? 'koto' : pick(['flute', 'koto']); for (const [n, b] of THEME[pick(M > .55 ? [1, 2, 3, 3] : [0, 1])]) { put(t, who, hz(n + up, S), b * beat * 1.05, who === 'koto' ? .07 : .052, { from: .98 }); t += b * beat; } return t + .6; },
  boat(t, S) { // the oar: down, across, and back, never quite even
    const beat = some(1, 1.3), root = pick([-5, -5, -3, -2]); for (let k = 0, c = whole(2, 4); k < c; k++) { for (const [n, d] of [[root, 0], [root + pick([2, 3]), .62], [root + pick([4, 5, 6]), 1.24]]) if (R() < .88) put(t + d * beat, 'koto', hz(n, S), 2, some(.05, .075)); t += beat * some(2, 2.3); } if (R() < .45) put(t - beat * some(2, 3.5), 'flute', hz(pick([1, 2, 3, 5]), S), some(2.4, 3.6), .042, { from: .97 }); return t; },
  phrase(t) { // the tune as far as it has come back: one phrase, two, three; the newest one is always the flute
    const n = on.bits, beat = [1.2, 1.06, .98][n - 1] || 1; for (let i = 0; i < n; i++) { if (i || n > 1) { put(t, 'koto', hz(BASS[i][0], OPEN), 3, .05); put(t + beat * 2, 'koto', hz(BASS[i][1], OPEN), 3, .036); } for (const [q, b] of THEME[i]) { put(t, i === n - 1 ? 'flute' : 'koto', hz(q, OPEN), b * beat * 1.05, i === n - 1 ? .056 : .072, { from: .985, air: .24 }); t += b * beat; } t += beat * .45; } return t + .6; },
  stalk(t) { // two low notes side by side that come closer, with a drum under them
    let step = some(.5, .56); const c = whole(9, 15), f = some(58, 66); for (let k = 0; k < c; k++) { const q = k / (c - 1); put(t, 'koto', hz(k % 4 === 2 ? -4 : -5, DARK), 1.2, lerp(.035, .095, q)); if (k % 2 === 0) put(t + .01, 'drum', f, .6, lerp(.04, .13, q)); t += step; step *= .975; } return t + .5; },
  horse(t, S) { // three beats and a breath
    const c = some(.5, .58), f = some(66, 78), n = pick([-5, -5, -3, -2]); for (let k = 0, m = whole(3, 7); k < m; k++) { const v = Math.sin(Math.PI * (k + .7) / (m + .6)); for (const [d, q] of [[0, .55], [.27, .7], [.52, 1]]) if (R() < .93) { const u = d * c + some(-.008, .008) + .01; put(t + u, 'drum', f * (q === 1 ? .9 : 1.1), .45, .085 * q * v * lerp(1, .55, M)); if (q === 1 && k % 2 === 0) put(t + u, 'koto', hz(n + pick([0, 0, 2, 3]), S), 1, .07 * v); } t += c; } return t + .8; },
};
function choose() {
  const w = 1 - smooth(M / .6), p = smooth((M - .15) / .6), quiet = on.boat || on.horse ? .45 : 1;
  const odds = { sigh: 3 * w * quiet, broken: (1.9 * w + .5 * p * (1 - p) * 4) * quiet, low: 1.8 * w * quiet, far: 2 * w * (on.boat ? .2 : 1), line: 3 * p * quiet, run: 1.9 * p * quiet, answer: 2 * p * quiet, piece: 1.3 * p * quiet, boat: on.boat ? (on.tense ? 2 : 4) : 0, horse: on.horse ? 5 : 0, stalk: on.tense ? (on.horse ? 2 : 4) : 0, phrase: on.bits ? 6 : 0 };
  if (on.bits) { odds.broken = odds.piece = odds.low = odds.answer = 0; odds.run *= .5; odds.line *= .5; }
  if (!on.boat && !on.horse) odds[kind] = 0; else odds[kind] *= .4;
  let q = R() * Object.values(odds).reduce((a, b) => a + b, 0); for (const k in odds) if ((q -= odds[k]) < 0) return k; return 'low';
}
function gesture(now) {
  for (let tries = 0; tries < 6; tries++) { queue = []; const k = choose(), end = G[k](now + .15, scaleNow()), sign = queue.map(n => Math.round(n.f) + n.who[0]).join(); // the same notes do not return within the last 40 turns
    if (tries < 5 && k !== 'far' && k !== 'phrase' && recent.some(r => r === sign || (queue.length > 2 && r.includes(sign)) || (r.split(',').length > 2 && sign.includes(r)))) continue; recent.push(sign); if (recent.length > 40) recent.shift(); kind = k; queue.sort((a, b) => a.at - b.at);
    next = end + (on.tense ? some(1, 3) : on.bits ? some(4, 8) : on.horse ? some(2.5, 6) : on.boat ? some(3, 7) : R() < .22 ? some(13, 21) : lerp(some(6, 13), some(3.5, 9), M)); return; } }
function theme(now) { // the whole tune, once
  const old = V.set[V.now]; V.now ^= 1; const set = V.set[V.now]; for (const g of [old.flute, old.koto]) glide(g.gain, 0, .5); for (const g of [set.flute, set.koto]) glide(g.gain, 1, .05);
  queue = []; let t = now + 2.4; const beat = .98;
  THEME.forEach((P, i) => { put(t, 'koto', hz(BASS[i][0], OPEN), 3, .085); put(t + beat * 2, 'koto', hz(BASS[i][1], OPEN), 3, .06); if (i === 3) for (const [k, n] of [0, 3, 5, 8].entries()) put(t + beat * (3.4 + k * .55), 'koto', hz(n, OPEN), 3, .05);
    for (const [n, b] of P) { const len = b * beat * 1.06; put(t, 'flute', hz(n, OPEN), len, .064, { from: .985, air: .22 }); t += b * beat; } t += beat * .45; });
  queue.sort((a, b) => a.at - b.at); themeEnd = t + 1; next = t + 11; kind = 'piece'; log?.push({ at: now, theme: 'temple' });
}
export function tick() { // the sound clock leads, so a slow frame never bends the music
  if (!A) return; const now = A.currentTime, was = last; if (now === was) return; last = now; const dt = was < 0 ? 0 : Math.min(.5, now - was);
  M += (want - M) * (1 - Math.exp(-dt / 3.5));
  if (want < .12 && now > themeEnd) played = false; // a new walk begins
  const d2 = on.silent ? 0 : 1 - .93 * smooth(clamp(on.hide || 0)); if (Math.abs(d2 - duck) > .02 || d2 !== duck && (d2 === 0 || d2 === 1)) { glide(V.hush.gain, d2, d2 < duck ? .3 : 1.4); duck = d2; }
  if (on.silent) { queue = []; themeEnd = Math.min(themeEnd, now); next = now + 1.2; return; } // nothing is played, and nothing waits to be played
  if ((on.bits || 0) > had && !queue.length) next = Math.min(next, now + 1.5); if (!queue.length || !on.bits) had = on.bits || 0;
  if (!paused) if (on.temple && !played) { played = true; theme(now); }
  if (now > ctl) { ctl = now + .3; const singing = now < themeEnd, w = 1 - smooth(M / .75), m = singing ? 1 : M; if (now > swellAt) { swellAt = now + some(9, 24); swell = pick([0, .35, .7, 1]); }
    if (warm < 45) { string(hz(warm % 15 - 5, [OPEN, DARK, HALF][Math.floor(warm / 15)])); warm++; } // strings are made one at a time in the first seconds, not all when needed
    glide(V.dark.gain, singing ? 0 : w * .05 * swell * (on.boat ? .5 : 1), 3); glide(V.warm.gain, singing ? .013 : (1 - w) * .017 * swell, 3.5); glide(V.lp[0].frequency, lerp(950, 3000, m), singing ? .8 : 2.5); glide(V.lp[1].frequency, lerp(900, 3600, m), singing ? .8 : 2.5); glide(V.drum.gain, singing ? 0 : 1, .8); }
  if (paused) { const d = now - was; if (was >= 0) { for (const n of queue) n.at += d; next += d; if (themeEnd > was) themeEnd += d; } return; }
  if (queue.length && queue[0].at < now) { const d = now + .03 - queue[0].at; for (const n of queue) n.at += d; next += d; if (themeEnd > now) themeEnd += d; }
  while (queue.length && queue[0].at < now + .25) { const n = queue.shift(); PLAY[n.who](n.at, n.f, n.len, n.vol, n.opt); log?.push({ at: n.at, who: n.who, f: n.f, len: n.len, kind }); }
  if (!queue.length && now >= next) gesture(now);
}
