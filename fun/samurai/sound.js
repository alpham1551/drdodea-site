// Every sound is made in code: wind, water, rain, night insects, birds, footsteps, one plucked string for each new panel. The melody is in music.js.
let A = null, out, rev, amb = {}, noise, mutedNow = false, mood = 'day', chirp = 3;
const YO = [293.66, 329.63, 392, 440, 493.88, 587.33, 659.26], IN = [293.66, 311.13, 392, 440, 466.16, 587.33, 622.25];
const buf = (len, f) => { const b = A.createBuffer(1, Math.floor(A.sampleRate * len), A.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = f(i / A.sampleRate, i, d); return b; };
const gain = (v, to) => { const g = A.createGain(); g.gain.value = v; g.connect(to); return g; };
const filt = (type, f, q, to) => { const n = A.createBiquadFilter(); n.type = type; n.frequency.value = f; n.Q.value = q; n.connect(to); return n; };
const src = (b, to, loop, rate = 1) => { const s = A.createBufferSource(); s.buffer = b; s.loop = !!loop; s.playbackRate.value = rate; s.connect(to); return s; };
const lfo = (hz, depth, param) => { const o = A.createOscillator(), g = A.createGain(); o.frequency.value = hz; g.gain.value = depth; o.connect(g).connect(param); o.start(); };

export function start() {
  if (A) { A.resume(); return; }
  const C = window.AudioContext || window.webkitAudioContext; if (!C) return; A = new C();
  const lim = A.createDynamicsCompressor(); lim.threshold.value = -12; lim.ratio.value = 8; lim.connect(A.destination); out = gain(mutedNow ? 0 : .8, lim);
  rev = A.createConvolver(); const ir = A.createBuffer(2, A.sampleRate * 3, A.sampleRate); for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3.2; } rev.buffer = ir; rev.connect(gain(.32, out));
  let last = 0; noise = buf(5, () => Math.random() * 2 - 1); const brown = buf(6, () => last = (last + (Math.random() * 2 - 1) * .06) / 1.012);
  const bed = (name, make) => { const g = gain(0, out); make(g); amb[name] = g; };
  bed('wind', g => { const f = filt('bandpass', 420, .7, g); lfo(.07, 190, f.frequency); lfo(.19, 90, f.frequency); src(brown, gain(3.2, f), true).start(); });
  bed('water', g => { const f = filt('bandpass', 900, .5, g); lfo(.31, 260, f.frequency); src(noise, gain(.32, f), true, .7).start(); src(brown, gain(.9, filt('lowpass', 500, .4, g)), true, 1.4).start(); });
  bed('rain', g => { src(noise, gain(.3, filt('highpass', 2600, .4, g)), true).start(); src(noise, gain(.22, filt('bandpass', 1100, .6, g)), true, .83).start(); });
  bed('night', g => { for (const [f, r, p] of [[4100, 13, .5], [4480, 11, -.5]]) { const o = A.createOscillator(), v = gain(0, g), q = gain(0, v); o.frequency.value = f; o.connect(q); o.start(); lfo(r, .035, q.gain); lfo(.23 + p * .1, .5, v.gain); v.gain.value = .5; } });
  bed('fire', g => { const f = filt('lowpass', 260, .5, g); lfo(.4, 80, f.frequency); src(brown, gain(2.4, f), true, .8).start(); src(noise, gain(.05, filt('bandpass', 1500, .5, g)), true, .6).start(); }); // its crackle comes from tick()
  bed('roof', g => { src(noise, gain(.5, filt('lowpass', 620, .7, g)), true, .9).start(); src(noise, gain(.12, filt('bandpass', 1700, .9, g)), true, 1.1).start(); }); // rain heard from under a roof; the drips come from tick()
}
export const mute = m => { mutedNow = m; if (A) out.gain.setTargetAtTime(m ? 0 : .8, A.currentTime, .15); };
export const pause = p => { if (A) p ? A.suspend() : A.resume(); };
export function place(a, still) { if (!A) return; const T = A.currentTime, L = { wind: .2, water: .15, rain: .22, night: .5, fire: .13, roof: .4 }; for (const n in amb) amb[n].gain.setTargetAtTime(Math.min(1, a[n] || (n === 'wind' ? .12 : 0)) * L[n] * (n === 'wind' ? 1 - .75 * still : 1), T, .9); mood = a.night || a.rain || a.war > .55 ? 'dark' : 'day'; birdsOn = a.birds || 0; crowsOn = a.crow || 0; fireOn = a.fire || 0; roofOn = a.roof || 0; }
// The sword he drags: iron over the ground, as loud as he is fast (0..1)
let scrape = null; export function drag(v, surf) {
  if (!A) return; if (!scrape) { if (!v) return; const g = gain(0, out), hi = filt('bandpass', 2700, 2.6, gain(.5, g)), mid = filt('bandpass', 640, 1.4, gain(.8, g)); src(noise, hi, true, .8).start(); src(noise, mid, true, .55).start(); lfo(17, 420, hi.frequency); lfo(7.3, 130, mid.frequency); scrape = { g, hi }; }
  const T = A.currentTime; scrape.g.gain.setTargetAtTime(Math.min(.2, v * ({ stone: .2, wood: .17, snow: .07 }[surf] || .12)), T, v ? .05 : .09); scrape.hi.frequency.setTargetAtTime({ stone: 3300, wood: 1500 }[surf] || 2300, T, .2);
}
// Fear, 0..1: his heart, and under it short breaths. Told every frame how afraid he is
let dread = 0, beat = 0, puff = 0, inhale = false; export const fear = v => { dread = v; };
function afraid(dt) {
  if (dread < .06) { beat = Math.min(beat, .2); return; }
  if ((beat -= dt) < 0) { beat = 1.05 - .57 * dread; const v = .1 + .3 * dread; for (const [at, q] of [[0, 1], [.17, .7]]) { tone(92, 44, .008, v * q, .13, 'sine', at, .05); tone(170, 70, .004, v * q * .35, .07, 'triangle', at, 0); } }
  if ((puff -= dt) < 0) { inhale = !inhale; puff = (.62 - .3 * dread) * (inhale ? .85 : 1); hiss('bandpass', inhale ? 1750 : 1050, 1.3, puff * .45, .012 + .04 * dread, puff * .4, .1, 1); }
}
let birdsOn = 0, crowsOn = 0, fireOn = 0, roofOn = 0, caw = 4, pop = 0, drip = 0;
const crow = (vol = .05) => { const n = 1 + Math.floor(Math.random() * 3), f = 560 + Math.random() * 130; for (let k = 0; k < n; k++) { const at = k * (.34 + Math.random() * .06); tone(f, f * .68, .03, vol, .2, 'sawtooth', at, 1.1); tone(f * 1.52, f * .98, .03, vol * .4, .16, 'square', at, .8); hiss('bandpass', 1500, 1.6, .02, vol * .9, .19, .5, 1, at); } };
function env(g, t, a, peak, d) { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); }
function hiss(type, f, q, a, peak, d, wet = 0, rate = 1, at = 0) { if (!A) return; const t = A.currentTime + at, g = gain(0, out); if (wet) g.connect(gain(wet, rev)); env(g, t, a, peak, d); const s = src(noise, filt(type, f, q, g), true, rate); s.start(t, Math.random() * 4); s.stop(t + a + d + .05); }
function tone(f0, f1, a, peak, d, type = 'sine', at = 0, wet = .5) { if (!A) return; const t = A.currentTime + at, g = gain(0, out), o = A.createOscillator(); g.connect(gain(wet, rev)); env(g, t, a, peak, d); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + a + d); o.connect(g); o.start(t); o.stop(t + a + d + .05); }
export function step(surf) { const r = .9 + Math.random() * .25; if (surf === 'wood') { tone(150 * r, 85, .004, .16, .1, 'triangle', 0, .1); hiss('bandpass', 700, 1, .003, .05, .05); } else if (surf === 'stone') { hiss('bandpass', 1700 * r, 1.4, .003, .1, .06, .1); tone(120, 70, .004, .06, .06, 'sine', 0, .05); } else if (surf === 'snow') { hiss('bandpass', 2600 * r, .8, .03, .11, .13); hiss('lowpass', 420, .5, .02, .16, .1); } else { hiss('bandpass', 1050 * r, .6, .02, .085, .12); hiss('lowpass', 300, .5, .006, .12, .07); } }
const strings = {};
export function pluck(i, vol = .2) { // plucked string, one note for each new panel
  if (!A) return; const S = mood === 'dark' ? IN : YO, f = S[[0, 2, 3, 5, 4, 3, 6, 5, 2, 3][i % 10]] / 2; const key = f.toFixed(0);
  strings[key] ||= (() => { const n = Math.round(A.sampleRate / f), d0 = Array.from({ length: n }, () => Math.random() * 2 - 1); return buf(3, (t, k, d) => k < n ? d0[k] : (d[k - n] * .5 + d[k - n + (k - n + 1 < k ? 1 : 0)] * .5) * .996); })();
  const g = gain(vol, out); g.connect(gain(.7, rev)); src(strings[key], filt('lowpass', 2400, .3, g)).start();
}
export function tick(dt) { if (!A || A.state !== 'running') return; afraid(dt);
  if (crowsOn && (caw -= dt * crowsOn) < 0) { caw = 1.6 + Math.random() * 3.4; crow(.018 + Math.random() * .022); }
  if (fireOn && (pop -= dt * fireOn) < 0) { pop = Math.random() < .3 ? .02 + Math.random() * .05 : .06 + Math.random() * .3; hiss('bandpass', 1100 + Math.random() * 3200, 2.5, .001, (.012 + Math.random() ** 3 * .07) * Math.min(1, fireOn + .3), .012 + Math.random() * .03, .15); }
  if (roofOn && (drip -= dt * roofOn) < 0) { drip = .05 + Math.random() * .22; const f = 420 + Math.random() * 620; tone(f, f * .7, .002, .012 + Math.random() * .02, .05, 'triangle', 0, .3); }
  if (birdsOn && (chirp -= dt * birdsOn) < 0) { chirp = 2.5 + Math.random() * 6; const f = 2300 + Math.random() * 1500, n = 1 + Math.floor(Math.random() * 4); for (let k = 0; k < n; k++) tone(f, f * (Math.random() < .5 ? 1.25 : .8), .02, .016, .09, 'sine', k * .14, 1.2); } }
export function page() { hiss('bandpass', 1500, .5, .35, .2, .55, .2, 1.1); hiss('highpass', 3200, .4, .25, .07, .5, 0, 1); hiss('lowpass', 260, .6, .02, .4, .16, .1, 1, .95); }
export function reveal() { hiss('bandpass', 3000, .7, .2, .045, .5, .3); }
const BIG = { // the great moments
  gust: () => { hiss('bandpass', 520, .7, .5, .5, 1.5, .3, .8); hiss('bandpass', 1300, .9, .7, .16, 1.2, .3); },
  slip: () => { hiss('bandpass', 1500, 1.2, .01, .16, .18); hiss('bandpass', 900, .9, .01, .12, .25, .1, 1, .12); hiss('lowpass', 900, .6, 1.5, .4, .5, .2, 1, .5); },
  splash: () => { hiss('lowpass', 700, .5, .008, .9, .9, .3); hiss('highpass', 1900, .4, .03, .24, 1.1, .4); tone(110, 38, .01, .5, .5, 'sine', 0, .2); hiss('lowpass', 240, .7, .5, .5, 3, .1, .6, .35); }, // the crash, then the dull sound from below
  wood: () => { tone(168, 96, .004, .15, .12, 'triangle', 0, .2); tone(310, 262, .06, .018, .3, 'sawtooth', .28, .2); }, rock: () => { tone(120, 62, .005, .24, .2, 'triangle', 0, .2); hiss('lowpass', 800, .6, .03, .2, .5, .2, 1, .05); hiss('bandpass', 1200, .8, .05, .06, .4, .3, 1, .35); },
  saddle: () => { hiss('bandpass', 900, 1.6, .03, .09, .12); tone(240, 205, .05, .014, .2, 'sawtooth', .08, .1); hiss('bandpass', 620, .8, .05, .16, .34, .15, .7, .4); }, nudge: () => { hiss('bandpass', 760, 1, .03, .055, .2, .1, .8); },
};
BIG.slam = () => { tone(126, 44, .004, .62, .34, 'sine', .1, .2); hiss('lowpass', 420, .6, .004, .6, .16, .15, .8, .1); hiss('bandpass', 1100, .7, .003, .1, .05, .2, 1, .1); }; // a panel of loud words lands
BIG.soft = () => { tone(587.33, 586.5, .03, .06, 2.8, 'sine', .15, 1); tone(1174.7, 1173, .03, .012, 1.6, 'sine', .15, 1); }; // a quiet one opens
export function event(n) { if (BIG[n]) BIG[n](); else if (n === 'wings') { for (let k = 0; k < 7; k++) hiss('bandpass', 900 + k * 70, 1, .015, .075 * (1 - k / 9), .05, .25, 1, k * .085); } else if (n === 'crow') crow(); else if (n === 'plop') { tone(320, 900, .008, .09, .11); hiss('bandpass', 1400, .8, .01, .06, .22, .3, 1, .82); } else if (n === 'lamp') { tone(880, 878, .01, .035, 1.6, 'sine', 0, 1); hiss('bandpass', 1900, .6, .05, .03, .3); } }
export const ctx = () => A, bus = () => out; // music.js plays into the same place, so the sound button and the hidden tab silence both
export const level = () => A ? A.state : 'off';
