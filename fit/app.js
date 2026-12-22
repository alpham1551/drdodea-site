{
const $ = id => document.getElementById(id), { REG, simulate, bodyFat } = MODEL, clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const FIELDS = ['height', 'weight', 'neck', 'chest', 'arm', 'waist', 'hip', 'thigh'], END = 24, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const num = n => Math.round(n).toLocaleString('en-GB');
const load = k => { try { return JSON.parse(localStorage[k] || 'null'); } catch { return null; } }, store = (k, v) => { try { localStorage[k] = JSON.stringify(v); } catch {} };
const S = { strength: .5, hours: 5, deficit: 500, ghost: true, heat: false, diff: true, ...load('bf2.plan'), month: 0 };
let B = null;                                             // the measured body

/* ---------- start screen: nothing is drawn before these numbers exist ---------- */
const form = $('form'), put = b => { for (const k of FIELDS) form[k].value = b[k] ?? ''; if (b.sex) form.sex.value = b.sex; };
{ const o = load('bf2.body'); if (o) put(o); }
function check() {
  const b = { sex: form.sex.value }; let bad = b.sex ? null : form.querySelector('[name=sex]'); $('e-sex').hidden = !!b.sex;
  for (const k of FIELDS) { const el = form[k], v = parseFloat(el.value), lo = +el.dataset.min, hi = +el.dataset.max; b[k] = v; const m = v >= lo && v <= hi ? '' : `Enter ${lo} to ${hi}`; $('e-' + k).textContent = m; el.setAttribute('aria-invalid', !!m); if (m && !bad) bad = el; }
  if (!bad && b.waist - b.neck < 15) { $('e-waist').textContent = 'Too close to your neck size'; bad = form.waist; }
  return bad ? (bad.focus(), null) : b;
}
form.oninput = e => { const p = $('e-' + e.target.name); if (p && e.target.name !== 'sex') p.textContent = ''; else $('e-sex').hidden = true; };
form.onsubmit = e => { e.preventDefault(); const b = check(); if (!b) return; store('bf2.body', b); B = { ...b, age: 30 }; begin(); };
$('clear').onclick = () => { try { localStorage.removeItem('bf2.body'); localStorage.removeItem('bf2.plan'); } catch {} form.reset(); document.querySelectorAll('.err').forEach(e => e.id === 'e-sex' ? e.hidden = true : e.textContent = ''); };
$('edit').onclick = () => { stopPlay(); $('result').hidden = true; $('start').hidden = false; scrollTo(0, 0); };

/* ---------- plan and numbers ---------- */
const STAT = [['waist', 'Waist', 'cm'], ['weight', 'Weight', 'kg'], ['bodyFat', 'Body fat', '%'], ['chest', 'Chest', 'cm'], ['arm', 'Upper arm', 'cm'], ['hip', 'Hips', 'cm'], ['thigh', 'Thigh', 'cm']];
$('stats').innerHTML = STAT.map(([k, n, u]) => `<div><dt>${n}</dt><dd><span id="v-${k}"></span> <small>${u}</small></dd><p id="d-${k}"></p></div>`).join('');
$('scale').innerHTML = [[0, 'Today'], [6, '6 months', 'opt'], [12, '12 months'], [18, '18 months', 'opt'], [24, '24 months']].map(([m, t, c]) => `<button class="${c || ''}" data-m="${m}" style="left:${m / END * 100}%">${t}</button>`).join('');
const fill = (el, v) => { el.value = v; el.style.setProperty('--f', (v - el.min) / (el.max - el.min) * 100 + '%'); };
const at = (run, m) => { const w = clamp(m * 52.18 / 12, 0, run.length - 1), i = Math.min(run.length - 2, Math.floor(w)), f = w - i, o = {}; for (const k in run[0]) o[k] = run[i][k] + (run[i + 1][k] - run[i][k]) * f; return o; };
let run = [], stopPlay = () => {};
const recompute = () => { run = simulate(B, S); target(); paint(); later(); };
function paint() {
  const s = Math.round(S.strength * 100), none = S.hours === 0, a = run[0], r = at(run, S.month);
  fill($('split'), s); $('oS').textContent = s + '%'; $('oR').textContent = 100 - s + '%'; $('splitBox').classList.toggle('off', none);
  fill($('hours'), S.hours); $('oH').textContent = S.hours + ' h'; fill($('deficit'), S.deficit); $('oD').textContent = num(S.deficit) + ' kcal'; fill($('month'), S.month);
  const low = B.sex === 'male' ? 1500 : 1200, rate = (a.weight - run[4].weight) / 4 / a.weight * 100, n = $('note');
  const bmi = a.weight / (B.height / 100) ** 2, least = Math.min(...run.map(x => x.food)), warn = !S.deficit ? '' : bmi < 18.5 ? 'You are already underweight for your height. A deficit is not safe for you, so this model does not apply one. Please talk to a doctor.'
    : a.gap < S.deficit * .5 ? 'You are already lean. This model does not apply the full deficit, and you should not either.'
    : a.food < low ? `That leaves ${num(a.food)} kcal a day, below the usual minimum of ${num(low)}. Do not eat this little without a doctor.`
    : least < low ? `Later this falls to about ${num(least)} kcal a day, below the usual minimum of ${num(low)}. Choose a smaller deficit.`
    : rate > 1 ? `That is ${rate.toFixed(1)}% of your weight a week. Losing faster than about 1% is likely to cost more muscle.` : '';
  n.textContent = warn || (S.deficit ? `You would eat about ${num(a.food)} kcal a day at the start.` : `You would eat what you burn, about ${num(a.food)} kcal a day.`); n.classList.toggle('warn', !!warn);
  const m = Math.round(S.month), dw = r.weight - a.weight, fat = a.fat - r.fat, lean = a.lean - r.lean;
  $('head').textContent = m < 1 ? 'This is you today' : `${Math.round(r.waist)} cm waist in ${m} month${m > 1 ? 's' : ''}`;
  $('sub').textContent = m < 1 ? `${Math.round(a.bodyFat)}% body fat, from your tape measurements.` : Math.abs(dw) < .5 ? `Your weight holds. ${lean < -.3 ? `You add about ${(-lean).toFixed(1)} kg of muscle.` : 'Your shape stays close to today.'}` : lean < -.3 ? `You gain about ${(-lean).toFixed(1)} kg of muscle${fat > .5 ? ` and lose ${Math.round(fat)} kg of fat` : ''}.` : `You lose ${Math.round(fat)} kg of fat and ${lean > .5 ? `${Math.round(lean)} kg of muscle and other lean mass` : 'almost no muscle'}.${r.gap < S.deficit * .5 ? ' This is near the lower limit the model allows, so the deficit fades out.' : ''}`;
}
$('split').oninput = e => { S.strength = +e.target.value / 100; if (!S.hours) S.hours = 3; recompute(); };
$('hours').oninput = e => { S.hours = +e.target.value; recompute(); }; $('deficit').oninput = e => { S.deficit = +e.target.value; recompute(); };
const jump = m => { stopPlay(); S.month = m; target(); paint(); later(); };
$('month').oninput = e => jump(+e.target.value); $('scale').onclick = e => { const m = e.target.closest('button')?.dataset.m; if (m) jump(+m); };
const toggles = () => { $('ghostB').setAttribute('aria-pressed', S.ghost); $('heatB').setAttribute('aria-pressed', S.heat); $('key').classList.toggle('on', S.heat); wake(); };
$('ghostB').onclick = () => { S.ghost = !S.ghost; toggles(); later(); }; $('heatB').onclick = () => { S.heat = !S.heat; toggles(); later(); };
const ICON = { play: 'M4 2.2v13.6L15.5 9z', pause: 'M3.5 2.5h4v13h-4zM10.5 2.5h4v13h-4z' }, face = (i, t) => { $('play').querySelector('path').setAttribute('d', ICON[i]); $('play').setAttribute('aria-label', t); };
function play(to = END, secs = 8) {
  if (S.month >= to - .05) S.month = 0; const from = S.month, t0 = performance.now(), len = secs * 1000 * (to - from) / END; let on = true; face('pause', 'Pause');
  stopPlay = () => { on = false; stopPlay = () => {}; face('play', 'Play 24 months'); later(); };
  const f = t => { if (!on) return; S.month = from + (to - from) * clamp((t - t0) / len, 0, 1); target(); paint(); S.month >= to ? stopPlay() : requestAnimationFrame(f); }; requestAnimationFrame(f);
}
$('play').onclick = () => $('play').getAttribute('aria-label') === 'Pause' ? stopPlay() : play();

/* ---------- 3D. Springs run on the numbers; the body is rebuilt from them, so figures and shape always agree ---------- */
const KEYS = [...REG, 'weight', 'bodyFat', 'muscle'], cur = {}, vel = {}, goal = {}, view = { yaw: .5, v: 0, drag: false }, HEAT = STUDIO.U.uHeat;
let W = null, lab = null, warm = null, dirty = false, heatOld = true, live = false, last = 0;
const frameTo = (w, a) => { const t = Math.tan(10 * Math.PI / 180), wide = w === W && innerWidth > 1080, H = B.height / 10 + (wide ? 5 : 2.2), d = Math.max(H / 2 / t, 9.6 / 2 / t / a), c = B.height / 20 - (wide ? 1.35 : 0); w.cam.aspect = a; w.cam.position.set(0, c + .8, d); w.cam.lookAt(0, c - .1, 0); w.cam.updateProjectionMatrix(); };
function size() { const b = $('gl').getBoundingClientRect(); if (!W || !b.width) return; W.r.setPixelRatio(Math.min(devicePixelRatio, 2)); W.r.setSize(b.width, b.height, false); frameTo(W, b.width / b.height); wake(); }
function begin() {
  $('start').hidden = true; $('result').hidden = false; scrollTo(0, 0); $('age').textContent = B.age;
  try { W ||= STUDIO.studio($('gl')); } catch { $('result').hidden = true; $('start').hidden = false; $('e-thigh').textContent = 'This browser has 3D graphics (WebGL) switched off.'; return; }
  run = simulate(B, S); S.month = 0; for (const k of KEYS) { cur[k] = goal[k] = run[0][k]; vel[k] = 0; }
  W.use(SHAPE.make(B.sex)); warm = W.pose({ height: B.height, ...cur }, null, 12).p; W.remember(); dirty = heatOld = true; view.yaw = -.6; size(); toggles(); recompute();
  if (still) jump(12); else setTimeout(() => { if (S.month === 0 && !$('result').hidden) play(12, 7); }, 1100);
}
new ResizeObserver(size).observe($('gl'));
function target() { const r = at(run, S.month); for (const k of KEYS) goal[k] = r[k]; wake(); }
function wake() { if (W && !live) { live = true; last = performance.now(); requestAnimationFrame(frame); } }
function frame(t) {
  const dt = clamp((t - last) / 1000, .001, .2), w = 2 * Math.PI / (still ? .08 : .5); last = t; let busy = view.drag;
  for (const k of KEYS) { const x = cur[k] - goal[k], q = (vel[k] + w * x) * dt, e = Math.exp(-w * dt); vel[k] = (vel[k] - w * q) * e; cur[k] = goal[k] + (x + q) * e; if (Math.abs(x) > .01) busy = dirty = true; }
  if (dirty) { warm = W.pose({ height: B.height, ...cur }, warm, 2).p; dirty = false; heatOld = true; for (const [k] of STAT) { const v = Math.round(cur[k]), d = v - Math.round(run[0][k]); $('v-' + k).textContent = v; $('d-' + k).textContent = d ? `${d > 0 ? '+' : '−'}${Math.abs(d)} vs today` : 'same as today'; } }
  const near = (o, v, r) => { const d = v - o; if (Math.abs(d) > .004) busy = true; return o + d * (1 - Math.exp(-dt * r)); };
  HEAT.value = near(HEAT.value, S.heat ? 1 : 0, 9); W.ghost.value = near(W.ghost.value, S.ghost ? clamp((Math.abs(cur.waist - B.waist) + Math.abs(cur.arm - B.arm) * 2) / 5, 0, 1) : 0, 9);
  if (HEAT.value > .01 && heatOld) { W.compare(); heatOld = false; }
  if (!view.drag) { if (Math.abs(view.v) > .01) { view.yaw += view.v * dt; view.v *= Math.exp(-dt * 3); busy = true; } if (view.home !== undefined) { view.yaw = near(view.yaw, view.home, 2.2); if (Math.abs(view.yaw - view.home) < .005) delete view.home; } }
  W.spin.rotation.y = view.yaw; W.draw(); if (busy) requestAnimationFrame(frame); else live = false;
}
{ const c = $('gl'); let x = 0, t = 0;
  c.onpointerdown = e => { c.setPointerCapture(e.pointerId); view.drag = true; view.v = 0; delete view.home; x = e.clientX; t = e.timeStamp; wake(); };
  c.onpointermove = e => { if (!view.drag) return; const d = (e.clientX - x) * .009, dt = Math.max(1, e.timeStamp - t) / 1000; view.yaw += d; view.v = view.v * .6 + d / dt * .4; x = e.clientX; t = e.timeStamp; };
  c.onpointerup = c.onpointercancel = e => { view.drag = false; if (e.timeStamp - t > 80 || still) view.v = 0; view.v = clamp(view.v, -9, 9); wake(); };
  c.ondblclick = () => { view.yaw %= 2 * Math.PI; view.v = 0; view.home = .5; wake(); };
  c.onkeydown = e => { const k = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (k) { view.v = k * 1.6; e.preventDefault(); wake(); } }; }

/* ---------- comparison, refreshed when you pause ---------- */
const TYPES = [['strength', 'All strength', '--strength'], ['mix', 'Half and half', '--you'], ['run', 'All running', '--run'], ['none', 'No sport', '--none']], planOf = k => ({ deficit: S.deficit, hours: k === 'none' ? 0 : S.hours || 5, strength: { strength: 1, mix: .5, run: 0, none: 0 }[k] });
$('line').innerHTML = TYPES.map(([k, n, c]) => `<button data-k="${k}" style="--c:var(${c})"><canvas width="440" height="660"></canvas><b><i></i>${n}</b><span></span><span></span></button>`).join('');
$('bars').innerHTML = TYPES.map(([, n]) => `<div class="bar"><span>${n}</span><div><i class="fat"></i><i class="mus"></i><em></em></div></div>`).join('');
let timer, job = 0; const later = () => { clearTimeout(timer); timer = setTimeout(slow, 280); store('bf2.plan', { strength: S.strength, hours: S.hours, deficit: S.deficit, ghost: S.ghost, heat: S.heat, diff: S.diff }); };
function slow() {
  if ($('result').hidden) return; const id = ++job, m = S.month < 1 ? END : S.month, res = TYPES.map(([k]) => { const o = simulate(B, planOf(k)); return { k, a: o[0], r: at(o, m) }; }), mm = Math.round(m), when = `after ${mm} month${mm > 1 ? 's' : ''}`;
  $('lineP').textContent = `Your body ${when} at a deficit of ${num(S.deficit)} kcal a day, with ${S.hours || 5} h of workouts a week or none. Tap one to load it.`;
  $('barP').textContent = S.deficit ? `Kilograms lost ${when}. The deficit sets how much you lose. The training decides what you lose.` : 'With no deficit, almost nothing is lost. Raise the deficit to compare.';
  const top = Math.max(8, ...res.map(q => q.a.weight - q.r.weight));
  res.forEach(({ a, r }, i) => { const f = Math.max(0, a.fat - r.fat), l = Math.max(0, a.lean - r.lean), [x, y, e] = $('bars').children[i].lastElementChild.children; x.style.width = f / top * 78 + '%'; x.textContent = f > top * .12 ? `${f.toFixed(1)} kg` : ''; y.style.width = l / top * 78 + '%'; y.style.padding = 0; e.textContent = a.lean - r.lean < -.05 ? `+${(r.lean - a.lean).toFixed(1)} kg gained` : `${l.toFixed(1)} kg`; });
  if (!lab) { lab = STUDIO.studio(document.createElement('canvas'), true); lab.r.setPixelRatio(1); lab.r.setSize(440, 660, false); lab.spin.rotation.y = .5; }
  lab.use(SHAPE.make(B.sex)); frameTo(lab, 440 / 660);
  lab.pose({ height: B.height, ...res[3].r }, null, 8); lab.remember(); lab.ghost.value = 0; $('diffB').setAttribute('aria-pressed', S.diff); $('diffK').hidden = !S.diff;
  const step = i => { if (id !== job || i >= res.length) return; const { k, r } = res[i], b = $('line').children[i], [s1, s2] = b.querySelectorAll('span'), h = HEAT.value, { uFull, uCalm } = STUDIO.U; lab.pose({ height: B.height, ...r }, null, 8); lab.compare(); HEAT.value = S.diff ? 1 : 0; uFull.value = 1.6; uCalm.value = 1; lab.draw(); HEAT.value = h; uFull.value = 3.5; uCalm.value = 0;
    const x = b.firstChild.getContext('2d'); x.clearRect(0, 0, 440, 660); x.drawImage(lab.r.domElement, 0, 0); s1.textContent = `${Math.round(r.weight)} kg, ${Math.round(r.bodyFat)}% fat`; s2.textContent = `Waist ${Math.round(r.waist)}, chest ${Math.round(r.chest)}, arm ${Math.round(r.arm)} cm`;
    b.setAttribute('aria-pressed', k === 'none' ? !S.hours : !!S.hours && S.strength === planOf(k).strength); requestAnimationFrame(() => step(i + 1)); }; step(0);
}
$('diffB').onclick = () => { S.diff = !S.diff; later(); };
$('line').onclick = e => { const k = e.target.closest('button')?.dataset.k; if (!k) return; const p = planOf(k); S.hours = p.hours; if (p.hours) S.strength = p.strength; if (S.month < 1) S.month = END; recompute(); scrollTo({ top: 0, behavior: still ? 'auto' : 'smooth' }); };

/* ---------- trial check, computed live so the table can never drift from the model ---------- */
{ const T1 = { sex: 'female', weight: 92, height: 163, age: 67, neck: 36, chest: 112, arm: 35, waist: 110, hip: 119, thigh: 62 }, T2 = { sex: 'female', weight: 99, height: 165, age: 70, neck: 37, chest: 115, arm: 36, waist: 114, hip: 122, thigh: 64 };
  const fit = (b, s, h, w, loss) => { let lo = 0, hi = 2000, o; for (let i = 0; i < 24; i++) { const d = (lo + hi) / 2; o = simulate(b, { hours: h, strength: s, deficit: d }, w + 1); b.weight - o.at(-1).weight < loss ? lo = d : hi = d; } return o.at(-1).lean - o[0].lean; };
  const f = v => (v < 0 ? '−' : '+') + Math.abs(v).toFixed(1) + ' kg';
  $('bench').innerHTML = [['Diet only, 18 months', -1, T1, 0, 0, 78, 5.7], ['Diet and cardio, 18 months', -1.6, T1, 0, 3, 78, 8.5], ['Diet and strength, 18 months', -.8, T1, 1, 3, 78, 8.7], ['Diet and cardio, 6 months', -2.7, T2, 0, 3, 26, 9], ['Diet and strength, 6 months', -1, T2, 1, 3, 26, 8.5], ['Diet and both, 6 months', -1.7, T2, .5, 3, 26, 8.5]].map(([n, r, b, s, h, w, l]) => `<tr><td>${n}</td><td>${f(r)}</td><td>${f(fit(b, s, h, w, l))}</td></tr>`).join(''); }
}
