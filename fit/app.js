{
const $ = id => document.getElementById(id), { REG, simulate } = MODEL, clamp = (x, a, b) => Math.min(b, Math.max(a, x)), PI = Math.PI;
const END = 24, still = matchMedia('(prefers-reduced-motion: reduce)').matches, num = n => Math.round(n).toLocaleString('en-GB');
const span = m => { m = Math.round(m); return m === 12 ? '1 year' : m && m % 6 === 0 && m > 6 ? `${m / 12} years` : `${m} month${m === 1 ? '' : 's'}`; };
const load = k => { try { return JSON.parse(localStorage[k] || 'null'); } catch { return null; } }, store = (k, v) => { try { localStorage[k] = JSON.stringify(v); } catch {} };
const FIELDS = { age: ['Age', 'yrs', 18, 90], height: ['Height', 'cm', 130, 220], weight: ['Weight', 'kg', 40, 250], neck: ['Neck', 'cm', 25, 65], chest: ['Chest', 'cm', 65, 190], arm: ['Upper arm', 'cm', 18, 70], waist: ['Waist', 'cm', 50, 220], hip: ['Hips', 'cm', 65, 220], thigh: ['Thigh', 'cm', 35, 120] };
const DEFAULT = { sex: 'male', age: 28, height: 183, weight: 133, neck: 48, chest: 127, arm: 45, waist: 128, hip: 132, thigh: 72 };
const S = { strength: .5, hours: 5, deficit: 500, ghost: true, ...load('bf2.plan'), month: 0 };
let B = { ...DEFAULT, ...load('bf3.body') };

/* ---------- measurements, edited in place ---------- */
const form = $('form'), row = (k, l, mid) => `<div class="row" id="f-${k}">${l}${mid}<span class="res" id="r-${k}"></span></div>`;
form.innerHTML = '<div class="seg" role="radiogroup" aria-label="Gender"><label><input type="radio" name="sex" value="male">Male</label><label><input type="radio" name="sex" value="female">Female</label></div><div class="row top"><span></span><span>Today</span><span id="when"></span></div>'
  + Object.entries(FIELDS).map(([k, [n, u]]) => row(k, `<label for="i-${k}">${n}</label>`, `<span class="in"><input id="i-${k}" name="${k}" type="number" inputmode="decimal" enterkeyhint="done" step="any" autocomplete="off"><i>${u}</i></span>`)).join('') + row('bodyFat', '<b>Body fat</b>', '<span class="fat"><span id="fat0"></span> <i>%</i></span>');
const put = () => { for (const k in FIELDS) { form[k].value = B[k]; form[k].removeAttribute('aria-invalid'); } form.sex.value = B.sex; $('err').textContent = ''; };
const wrong = (k, v) => { const [n, u, lo, hi] = FIELDS[k]; return !(v >= lo && v <= hi) ? `${n} can be ${lo} to ${hi}${u && ' ' + u}.` : k === 'waist' && v - B.neck < 15 || k === 'neck' && B.waist - v < 15 ? 'The waist must be at least 15 cm more than the neck.' : ''; };
// A new weight moves the tape sizes with it, by the same rules as the simulation. Going back to the old weight gives the old sizes back.
let anchor = null;
const resize = kg => { anchor ||= { ...B }; const b = { ...B, weight: kg }, q = kg / anchor.weight; for (const k of REG) { const [, , lo, hi] = FIELDS[k]; b[k] = q === 1 ? anchor[k] : clamp(Math.round(anchor[k] * q ** MODEL.C.power[B.sex][k]), lo, hi); form[k].value = b[k]; } tell(q === 1 ? '' : `Tape sizes estimated for ${kg} kg. Type over any you have measured.`, true); return b; };
const tell = (t, calm) => { $('err').textContent = t; $('err').classList.toggle('calm', !!calm); };
form.oninput = e => { const k = e.target.name, v = k === 'sex' ? form.sex.value : parseFloat(e.target.value); tell(''); if (k !== 'sex') { const bad = !!wrong(k, v); e.target.setAttribute('aria-invalid', bad); if (bad) return; } if (k === 'weight') return change(resize(v)); anchor = null; change({ ...B, [k]: v }); };
form.addEventListener('focusout', e => { const k = e.target.name, m = FIELDS[k] && wrong(k, parseFloat(e.target.value)); if (!m) return; tell(`${m} Kept ${B[k]}.`); e.target.value = B[k]; e.target.removeAttribute('aria-invalid'); });
form.addEventListener('focusin', e => { if (e.target.type === 'number') e.target.select(); });
form.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); e.target.blur(); } };
$('reset').onclick = () => { anchor = null; change({ ...DEFAULT }); put(); try { localStorage.removeItem('bf3.body'); } catch {} };
function change(b) { const tall = b.height !== B.height, sex = b.sex !== B.sex; B = b; store('bf3.body', b); if (sex && W) { W.use(SHAPE.make(b.sex)); warm = warm0 = null; dirty = true; } if (tall || sex || S.month >= .5) outline = true; else edited = true; recompute(); if (tall) { settle(); if (eye.part) aim(eye.part); } }

/* ---------- plan and numbers ---------- */
$('scale').innerHTML = [[0, 'Today'], [6, '6 months', 'opt'], [12, '1 year'], [18, '1.5 years', 'opt'], [24, '2 years']].map(([m, t, c]) => `<button class="${c || ''}" data-m="${m}" style="left:${m / END * 100}%">${t}</button>`).join('');
const fill = (el, v, from = el.min) => { el.value = v; const p = x => (x - el.min) / (el.max - el.min) * 100; el.style.setProperty('--a', Math.min(p(v), p(from)) + '%'); el.style.setProperty('--b', Math.max(p(v), p(from)) + '%'); };
const at = (run, m) => { const w = clamp(m * 52.18 / 12, 0, run.length - 1), i = Math.min(run.length - 2, Math.floor(w)), f = w - i, o = {}; for (const k in run[0]) o[k] = run[i][k] + (run[i + 1][k] - run[i][k]) * f; return o; };
let run = [], stopPlay = () => {}, saveT;
const save = () => { clearTimeout(saveT); saveT = setTimeout(() => store('bf2.plan', { strength: S.strength, hours: S.hours, deficit: S.deficit, ghost: S.ghost }), 300); };
const recompute = () => { run = simulate(B, S); target(); paint(); save(); };
function paint() {
  const s = Math.round(S.strength * 100), none = S.hours === 0, a = run[0], r = at(run, S.month), d = S.deficit;
  fill($('split'), s); $('oS').textContent = s + '%'; $('oR').textContent = 100 - s + '%'; $('splitBox').classList.toggle('off', none);
  fill($('hours'), S.hours); $('oH').textContent = S.hours + ' h'; fill($('kcal'), -d, 0); fill($('month'), S.month);
  $('oD').innerHTML = d ? `${num(Math.abs(d))} <small>kcal ${d > 0 ? 'under' : 'over'}</small>` : 'Maintenance'; $('kcal').setAttribute('aria-valuetext', d ? `${num(Math.abs(d))} kcal ${d > 0 ? 'under' : 'over'} maintenance` : 'Maintenance');
  const low = B.sex === 'male' ? 1500 : 1200, rate = (a.weight - run[4].weight) / 4 / a.weight * 100, bmi = a.weight / (B.height / 100) ** 2, least = Math.min(...run.map(x => x.food));
  const warn = d <= 0 ? '' : bmi < 18.5 ? 'You are already underweight for your height. A deficit is not safe for you, so this model does not apply one. Please talk to a doctor.'
    : a.gap < d * .5 ? 'You are already lean. This model does not apply the full deficit, and you should not either.'
    : a.food < low ? `That leaves ${num(a.food)} kcal a day, below the usual minimum of ${num(low)}. Do not eat this little without a doctor.`
    : least < low ? `Later this falls to about ${num(least)} kcal a day, below the usual minimum of ${num(low)}. Choose a smaller deficit.`
    : rate > 1 ? `That is ${rate.toFixed(1)}% of your weight a week. Losing faster than about 1% is likely to cost more muscle.` : '';
  $('note').textContent = warn || (d > 0 ? `You would eat about ${num(a.food)} kcal a day at the start.` : d < 0 ? `You would eat about ${num(a.food)} kcal every day.` : `You would eat what you burn, about ${num(a.food)} kcal a day.`); $('note').classList.toggle('warn', !!warn); $('alert').textContent = warn;
  const m = Math.round(S.month), fat = r.fat - a.fat, lean = r.lean - a.lean, kg = x => Math.abs(x) < 3 ? Math.abs(x).toFixed(1) : Math.round(Math.abs(x)), T = 'muscle and other lean mass';
  $('head').textContent = m < 1 ? 'Today' : `${Math.round(r.waist)} cm waist in ${span(m)}`; $('when').textContent = m < 1 ? 'Later' : `In ${span(m)}`;
  const F = Math.abs(fat) >= .5, L = Math.abs(lean) >= .3, same = fat * lean > 0;
  $('sub').innerHTML = m < 1 ? `${Math.round(a.weight)} kg and ${Math.round(a.bodyFat)}% body fat.` : (!F && !L ? 'Your weight holds. Your shape stays close to today.'
    : F && L && same ? `You ${fat < 0 ? 'lose' : 'gain'} ${kg(fat)} kg of fat and ${kg(lean)} kg of ${T}.` : F && L ? `You ${fat < 0 ? 'lose' : 'gain'} ${kg(fat)} kg of fat and ${lean < 0 ? 'lose' : 'gain'} ${kg(lean)} kg of muscle.`
    : F ? `You ${fat < 0 ? 'lose' : 'gain'} ${kg(fat)} kg of fat and ${fat < 0 ? 'almost no' : 'little'} muscle.` : `You ${lean < 0 ? 'lose' : 'gain'} ${kg(lean)} kg of ${T}.`)
    + (d > 0 && r.gap < d * .5 ? '<span class="more"> This is near the lower limit the model allows, so the deficit fades out.</span>' : '');
  $('fat0').textContent = Math.round(a.bodyFat);
}
const ahead = () => { if (S.month < .5) { stopPlay(); S.month = 12; } }; // a plan cannot change today's body, so show it a year on
$('split').oninput = e => { ahead(); S.strength = +e.target.value / 100; if (!S.hours) S.hours = 3; recompute(); };
$('hours').oninput = e => { ahead(); S.hours = +e.target.value; recompute(); };
$('kcal').oninput = e => { ahead(); S.deficit = -e.target.value || 0; recompute(); };
const jump = m => { stopPlay(); S.month = m; target(); paint(); };
$('month').oninput = e => jump(+e.target.value); $('scale').onclick = e => { const m = e.target.closest('button')?.dataset.m; if (m) jump(+m); };
const toggles = () => { $('ghostB').setAttribute('aria-pressed', S.ghost); save(); wake(); };
$('ghostB').onclick = () => { S.ghost = !S.ghost; toggles(); };
const ICON = { play: 'M4 2.2v13.6L15.5 9z', pause: 'M3.5 2.5h4v13h-4zM10.5 2.5h4v13h-4z' }, face = (i, t) => { $('play').querySelector('path').setAttribute('d', ICON[i]); $('play').setAttribute('aria-label', t); };
function play(to = END, secs = 8) {
  if (S.month >= to - .05) S.month = 0; const from = S.month, t0 = performance.now(), len = secs * 1000 * (to - from) / END; let on = true; face('pause', 'Pause');
  stopPlay = () => { on = false; stopPlay = () => {}; face('play', 'Play 2 years'); };
  const f = t => { if (!on) return; S.month = from + (to - from) * clamp((t - t0) / len, 0, 1); target(); paint(); S.month >= to ? stopPlay() : requestAnimationFrame(f); }; requestAnimationFrame(f);
}
$('play').onclick = () => $('play').getAttribute('aria-label') === 'Pause' ? stopPlay() : play();

/* ---------- 3D. Springs run on the numbers; the body is rebuilt from them, so figures and shape always agree ---------- */
const KEYS = [...REG, 'weight', 'bodyFat', 'muscle', 'built', 'height'], SHOW = ['weight', ...REG, 'bodyFat'], SEE = { neck: 2, chest: 1, arm: 2, waist: 1, hip: 1, thigh: 1.5 }, cur = {}, vel = {}, goal = {};
let W = null, warm = null, warm0 = null, dirty = true, outline = true, edited = false, from = B, live = false, last = 0;
// While today's numbers are edited the outline stays on the body from before the edit; moving in time sets it to the new starting body.
function target() { if (edited && S.month >= .5) outline = true; const r = at(run, S.month); r.height = B.height; for (const k of KEYS) { goal[k] = r[k]; if (!(k in cur)) { cur[k] = r[k]; vel[k] = 0; } } wake(); }

/* The view: the camera orbits a point on the body (x, y, z in 10 cm units) and zooms.
   view = what is drawn, eye = where it is going. #free is the part of the screen the panels leave open; the body is centred there. */
const DIST = 62, HIGH = DIST * 2 * Math.tan(10 * PI / 180), TILT = .03, box = { w: 1, h: 1, cx: 0, cy: 0, fit: 1, fw: 1, fh: 1 };
const eye = { yaw: .5, pitch: TILT, x: 0, y: 9, z: 0, zoom: 1, part: 'all' }, view = { ...eye, cx: 0, cy: 0, fit: 0 }, spin = { yaw: 0, pitch: 0 }; let hold = 0;
const far = () => box.fw / (2 * box.fit * (1 + clamp(3.3 - eye.y / B.height * 10 / .15, 0, 1))); // closest zoom: 20 cm across, 40 cm at the legs so they never slip out on both sides
const tall = () => Math.max(17.5, B.height / 10), PARTS = { all: ['Body'], chest: ['Chest', .75, 6.4, .3], arm: ['Arms', .7, 7, -.45], abs: ['Abs', .625, 6, .25], back: ['Back', .68, 8.4, PI + .3], glutes: ['Glutes', .49, 6.4, PI + .5], thigh: ['Thighs', .365, 7.4, .35], calf: ['Calves', .15, 6.6, PI + .5] };
function settle() { // reads the open area after any layout change
  if (!W) return; const s = $('stage').getBoundingClientRect(), f = $('free').getBoundingClientRect(); if (!s.width) return;
  const dpr = Math.min(devicePixelRatio, 2), w = Math.round(s.width), h = Math.round(s.height); if (w !== box.w || h !== box.h || dpr !== box.dpr) { W.r.setPixelRatio(dpr); W.r.setSize(w, h, false); }
  Object.assign(box, { w, h, dpr, fw: f.width, fh: f.height, cx: f.left - s.left + f.width / 2, cy: f.top - s.top + f.height / 2, fit: Math.max(4, Math.min(f.height / (tall() + 1.3), f.width / 9.6)) });
  const st = $('gl').style, side = innerWidth > 1080, o = side ? 22 : 2, l = f.left - s.left, r = w - l - f.width, t = f.top - s.top, b = h - t - f.height, m = (a, z, d) => `linear-gradient(${d}#0000 ${a - o}px,#000 ${a + 40}px,#000 calc(100% - ${z + 40}px),#0000 calc(100% - ${z - o}px))`;
  st.mask = side ? `${m(l, r, '90deg,')},${m(0, b, '')}` : t > 20 ? m(t, b, '') : 'none'; st.maskComposite = 'intersect';
  if (eye.part) aim(eye.part); else keep(); wake();
}
function aim(k) { // moves the goal only; the frame loop glides there
  const [, f, see, yaw] = PARTS[k]; eye.part = k; let x = 0, y = B.height / 20, z = 0;
  if (k !== 'all') { y = B.height / 10 * f; eye.zoom = clamp(Math.min(box.fh / see, box.fw / see / .8) / (B.height / 180) / box.fit, 1, 12);
    if (k === 'arm') { const p = W.body.geometry.attributes.position.array, c = W.body.geometry.attributes.cloth.array, H = cur.height / 10; let n = 0, X = 0, Y = 0, Z = 0; for (let i = 0, j = 0; i < c.length; i++, j += 3) if (c[i] > 11 && c[i] < 13.6 && p[j] > 0 && p[j + 1] > H * .62 && p[j + 1] < H * .78) { n++; X += p[j]; Y += p[j + 1]; Z += p[j + 2]; } if (n) { x = X / n * .9; y = Y / n; z = Z / n; } }
  } else eye.zoom = 1;
  Object.assign(eye, { x, y, z }); marks(); return yaw ?? .5;
}
const look = k => { const yaw = aim(k); spin.yaw = spin.pitch = 0; eye.yaw = yaw + Math.round((view.yaw - yaw) / 2 / PI) * 2 * PI; eye.pitch = TILT; wake(); };
function marks() { for (const b of $('parts').querySelectorAll('[data-p]')) b.setAttribute('aria-pressed', b.dataset.p === eye.part); }
const free = () => { if (eye.part) { eye.part = null; marks(); } $('hint').classList.add('off'); };
const upright = p => clamp(p, -.3, .7), centre = () => { if (eye.x || eye.z) { free(); eye.x = eye.z = 0; } $('hint').classList.add('off'); };
function orbit(dx, dy) { centre(); eye.yaw = view.yaw += dx; eye.pitch = view.pitch = upright(view.pitch + dy); wake(); }
// The body turns around its own middle line and that line never leaves the centre. Only the height can move, and never past the head or the feet.
function keep(now) { eye.zoom = Math.min(eye.zoom, far()); const H = B.height / 10, h = box.fh / (2 * box.fit * eye.zoom), lo = h - .65, hi = H + .65 - h; eye.y = lo < hi ? clamp(eye.y, lo, hi) : H / 2; if (now) Object.assign(view, { x: eye.x, y: eye.y, z: eye.z, zoom: eye.zoom }); wake(); }
function slide(dy) { free(); eye.y += dy / (box.fit * eye.zoom) / Math.cos(view.pitch); keep(true); }
function zoom(f, Y, now) { // goes toward the height under the pointer
  free(); const old = eye.zoom, z = eye.zoom = clamp(old * f, .8, far()), s = old > 1 ? clamp((1 - 1 / z) / (1 - 1 / old), 0, 1) : 0; eye.x *= s; eye.z *= s;
  if (Y !== undefined) eye.y -= (Y - box.cy) * (1 / old - 1 / z) / box.fit / Math.cos(view.pitch); keep(now);
}
$('parts').innerHTML = Object.entries(PARTS).map(([k, [n]]) => `<button class="chip" data-p="${k}">${n}</button>`).join('');
$('parts').onclick = e => { const b = e.target.closest('button'); if (b) look(b.dataset.p); };

/* mouse and touch */
{ const c = $('gl'), P = new Map(); let mode = '', x = 0, y = 0, t = 0, gap = 0;
  const two = () => { const [a, b] = [...P.values()]; return [Math.hypot(a.x - b.x, a.y - b.y), (a.x + b.x) / 2, (a.y + b.y) / 2]; };
  c.oncontextmenu = e => e.preventDefault();
  c.onpointerdown = e => { if (e.button === 1) e.preventDefault(); if (document.activeElement?.form === form) document.activeElement.blur(); c.setPointerCapture(e.pointerId); P.set(e.pointerId, { x: e.clientX, y: e.clientY }); spin.yaw = spin.pitch = 0; Object.assign(eye, { yaw: view.yaw, pitch: view.pitch }); hold = 1;
    mode = P.size > 1 ? 'two' : e.shiftKey || e.button === 2 ? 'pan' : 'turn'; if (P.size === 2) [gap, x, y] = two(); else [x, y] = [e.clientX, e.clientY]; t = e.timeStamp; c.classList.add(mode === 'pan' ? 'pan' : 'on'); wake(); };
  c.onpointermove = e => { if (!P.has(e.pointerId)) return; P.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (mode === 'two') { if (P.size < 2) return; const [g, mx, my] = two(); slide(my - y); if (gap > 0) zoom(g / gap, my, true); [gap, x, y] = [g, mx, my]; return; }
    const dx = e.clientX - x, dy = e.clientY - y, dt = Math.max(1, e.timeStamp - t) / 1000; if (!dx && !dy) return;
    if (mode === 'pan') slide(dy); else { const k = .009 / Math.sqrt(Math.max(1, view.zoom)); orbit(dx * k, dy * k * .65); spin.yaw = spin.yaw * .6 + dx * k / dt * .4; spin.pitch = spin.pitch * .6 + dy * k * .65 / dt * .4; } x = e.clientX; y = e.clientY; t = e.timeStamp; };
  c.onpointerup = c.onpointercancel = e => { P.delete(e.pointerId); if (mode === 'two') { if (!P.size) { mode = ''; hold = 0; } spin.yaw = spin.pitch = 0; } else { hold = 0; if (mode !== 'turn' || e.timeStamp - t > 80 || still) spin.yaw = spin.pitch = 0; spin.yaw = clamp(spin.yaw, -8, 8); spin.pitch = clamp(spin.pitch, -3, 3); } if (!P.size) c.classList.remove('on', 'pan'); wake(); };
  c.ondblclick = () => look('all');
  c.addEventListener('wheel', e => { e.preventDefault(); const d = clamp(e.deltaY * [1, 24, 400][e.deltaMode], -140, 140); if (d) zoom(Math.exp(-d * (e.ctrlKey ? .012 : .0022)), e.clientY - $('stage').getBoundingClientRect().top); }, { passive: false });
  c.onkeydown = e => { if (e.ctrlKey || e.metaKey || e.altKey) return; const a = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (a) { e.preventDefault(); if (e.shiftKey) slide(a[1] * 24); else { centre(); spin.yaw = spin.pitch = 0; eye.yaw += a[0] * .26; eye.pitch = upright(eye.pitch + a[1] * .2); wake(); } }
    else if (/^[+=-]$/.test(e.key)) zoom(e.key === '-' ? .667 : 1.5); else if (e.key === 'Escape' || e.key === 'Home') look('all'); }; }
function wake() { if (W && !live) { live = true; last = performance.now(); requestAnimationFrame(frame); } }
function frame(t) {
  const dt = clamp((t - last) / 1000, .001, .2), w = 2 * PI / (still ? .08 : .5); last = t; let busy = !!hold;
  for (const k of KEYS) { const x = cur[k] - goal[k], q = (vel[k] + w * x) * dt, e = Math.exp(-w * dt); vel[k] = (vel[k] - w * q) * e; cur[k] = goal[k] + (x + q) * e; if (Math.abs(x) > .01) busy = dirty = true; }
  if (outline) { const a = { ...run[0], height: B.height }; warm0 = W.pose(a, warm0, 12).p; warm ||= [...warm0]; W.remember(); outline = edited = false; from = B; dirty = true; }
  if (dirty) { warm = W.pose(cur, warm, 2).p; dirty = false; const now = S.month < .5; for (const k of SHOW) { const v = Math.round(cur[k]), d = v - Math.round(run[0][k]); $('r-' + k).className = 'res' + (now || !d ? '' : d > 0 ? ' up' : ' down'); $('r-' + k).innerHTML = now ? '' : `${v}<small>${d ? (d > 0 ? '+' : '−') + Math.abs(d) : '='}</small>`; } }
  const near = (o, v, r, e = .004) => { const d = v - o; if (Math.abs(d) < e) return v; busy = true; return o + d * (1 - Math.exp(-dt * (still ? 60 : r))); };
  W.ghost.value = near(W.ghost.value, S.ghost ? clamp(Math.max(...REG.map(k => Math.abs(cur[k] - from[k]) * SEE[k])) / 5, 0, 1) : 0, 9);
  W.inside.value = near(W.inside.value, S.ghost ? clamp(Math.max(...REG.map(k => (cur[k] - from[k]) * SEE[k])) / 5, 0, 1) : 0, 9); // how much of the outline now lies inside the body
  if (!hold && (Math.abs(spin.yaw) > .01 || Math.abs(spin.pitch) > .01)) { eye.yaw = view.yaw += spin.yaw * dt; eye.pitch = view.pitch = upright(view.pitch + spin.pitch * dt); const e = Math.exp(-dt * 4); spin.yaw *= e; spin.pitch *= e; busy = true; }
  if (!view.fit) Object.assign(view, { cx: box.cx, cy: box.cy, fit: box.fit, x: eye.x, y: eye.y, z: eye.z });
  view.yaw = near(view.yaw, eye.yaw, 6, .001); view.pitch = near(view.pitch, eye.pitch, 6, .001); for (const k of ['x', 'y', 'z']) view[k] = near(view[k], eye[k], 9, .002); view.zoom = Math.exp(near(Math.log(view.zoom), Math.log(eye.zoom), 9, .001)); for (const k of ['cx', 'cy']) view[k] = near(view[k], box[k], 9, .3); view.fit = near(view.fit, box.fit, 9, .02);
  { const c = Math.cos(view.yaw), s = Math.sin(view.yaw), x = view.x * c + view.z * s, z = -view.x * s + view.z * c, m = W.cam; m.aspect = box.w / box.h; m.position.set(x, view.y + DIST * Math.sin(view.pitch), z + DIST * Math.cos(view.pitch)); m.lookAt(x, view.y, z); m.zoom = view.fit * view.zoom * HIGH / box.h; m.setViewOffset(box.w, box.h, box.w / 2 - view.cx, box.h / 2 - view.cy, box.w, box.h); }
  W.thick.value = 2.2 / (view.fit * view.zoom); W.spin.rotation.y = view.yaw; W.draw(); if (busy) requestAnimationFrame(frame); else live = false;
}

/* ---------- phone: one drawer at a time, and room for the keyboard ---------- */
const tab = t => { $('app').dataset.tab = t; for (const b of $('tabs').children) b.setAttribute('aria-expanded', b.dataset.t === t); settle(); };
$('tabs').onclick = e => { const t = e.target.closest('button')?.dataset.t; if (t) tab($('app').dataset.tab === t ? '' : t); };
{ const v = window.visualViewport; let full = innerHeight, wide = innerWidth;
  const fitKeys = () => { if (v.scale > 1.01) return; if (innerWidth !== wide) { wide = innerWidth; full = innerHeight; } full = Math.max(full, innerHeight); const typing = document.activeElement?.form === form && document.activeElement.type === 'number', kb = innerWidth <= 1080 && typing && v.height < full * .75; $('app').classList.toggle('kb', kb); const st = document.documentElement.style; kb ? st.setProperty('--vh', v.height + 'px') : st.removeProperty('--vh'); for (const id of ['app', 'stage']) $(id).style.top = kb ? v.offsetTop + 'px' : ''; settle(); };
  if (v) { v.addEventListener('resize', fitKeys); v.addEventListener('scroll', fitKeys); form.addEventListener('focusout', () => setTimeout(fitKeys, 60)); } }
new ResizeObserver(settle).observe($('free')); addEventListener('resize', settle);

/* ---------- open on the body ---------- */
put(); run = simulate(B, S); target(); paint();
try { W = STUDIO.studio($('gl')); } catch { $('head').textContent = 'No 3D here'; $('sub').textContent = 'This browser has 3D graphics (WebGL) switched off. The numbers still work.'; }
if (W) { W.use(SHAPE.make(B.sex)); settle(); view.yaw = -.7; toggles(); if (still) jump(12); else setTimeout(() => { if (S.month === 0) play(12, 7); }, 1100); }
}
