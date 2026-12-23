// Turns tape measurements into a smooth 3D body.
// 1) solve the shape weights so the measuring loops match, 2) build a coarse cage, 3) subdivide it to a smooth surface.
{
const { meta, b64 } = globalThis.BODY;
const raw = Uint8Array.from(atob(b64), c => c.charCodeAt(0)).buffer, view = (T, [o, n]) => new T(raw, o, n);
const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), KEYS = ['neck', 'chest', 'arm', 'waist', 'hip', 'thigh', 'calf'];
const NAME = ['min', 'average', 'max'], tri = x => x < .5 ? [1 - 2 * x, 2 * x, 0] : [0, 2 - 2 * x, 2 * x - 1];

// One Catmull-Clark step as a table of weights: fine vertex = sum of cage vertices
function subdivide(n, fc, fi) {
  const F = []; for (let i = 0, p = 0; i < fc.length; i++) { F.push([...fi.subarray(p, p + fc[i])]); p += fc[i]; }
  const edges = new Map(), vf = Array.from({ length: n }, () => []), ve = Array.from({ length: n }, () => []);
  F.forEach((f, k) => f.forEach((a, i) => { vf[a].push(k); const b = f[(i + 1) % f.length], q = a < b ? a * 65536 + b : b * 65536 + a; let e = edges.get(q); if (!e) { e = { a, b, f: [], id: edges.size }; edges.set(q, e); ve[a].push(e); ve[b].push(e); } e.f.push(k); }));
  const rows = [], mix = (m, i, w) => m.set(i, (m.get(i) || 0) + w), face = (m, k, w) => F[k].forEach(i => mix(m, i, w / F[k].length));
  for (let v = 0; v < n; v++) {
    const m = new Map(), rim = ve[v].filter(e => e.f.length < 2), k = vf[v].length;
    if (!k) mix(m, v, 1); else if (rim.length) { mix(m, v, .75); rim.slice(0, 2).forEach(e => mix(m, e.a === v ? e.b : e.a, .125)); }
    else { for (const f of vf[v]) face(m, f, 1 / (k * k)); for (const e of ve[v]) { mix(m, e.a, 1 / (k * k)); mix(m, e.b, 1 / (k * k)); } mix(m, v, (k - 3) / k); }
    rows.push(m);
  }
  for (const e of edges.values()) { const m = new Map(), s = e.f.length > 1; mix(m, e.a, s ? .25 : .5); mix(m, e.b, s ? .25 : .5); if (s) e.f.forEach(k => face(m, k, .25)); rows.push(m); }
  F.forEach((f, k) => { const m = new Map(); face(m, k, 1); rows.push(m); });
  const E = edges.size, idx = [], eid = (a, b) => n + edges.get(a < b ? a * 65536 + b : b * 65536 + a).id;
  F.forEach((f, k) => f.forEach((a, i) => { const L = f.length, x = eid(a, f[(i + 1) % L]), y = eid(f[(i + L - 1) % L], a), c = n + E + k; idx.push(a, x, c, a, c, y); }));
  const start = new Uint32Array(rows.length + 1), si = [], sw = []; rows.forEach((m, i) => { for (const [j, w] of m) { si.push(j); sw.push(w); } start[i + 1] = si.length; });
  return { count: rows.length, start, si: Uint16Array.from(si), sw: Float32Array.from(sw), idx: Uint32Array.from(idx), near: ve.map((es, v) => es.map(e => e.a === v ? e.b : e.a)) };
}
function solveLinear(A, b) { const n = b.length; for (let c = 0; c < n; c++) { let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;[A[c], A[p]] = [A[p], A[c]];[b[c], b[p]] = [b[p], b[c]]; for (let r = c + 1; r < n; r++) { const f = A[r][c] / A[c][c]; for (let k = c; k < n; k++) A[r][k] -= f * A[c][k]; b[r] -= f * b[c]; } } for (let c = n - 1; c >= 0; c--) { for (let k = c + 1; k < n; k++) b[c] -= A[c][k] * b[k]; b[c] /= A[c][c]; } return b; }

function make(sex) {
  const m = meta.sex[sex], n = m.n, POS = view(Float32Array, m.pos), M = {}, tall = m.y[1] - m.y[0], fem = sex === 'female';
  for (const k in m.morphs) M[k] = { i: view(Uint16Array, m.morphs[k].i), d: view(Int16Array, m.morphs[k].d) };
  const S = subdivide(n, view(Uint8Array, m.fc), view(Uint16Array, m.fi)), lb = view(Float32Array, m.lb), LM = {}; for (const k in m.lm) LM[k] = view(Float32Array, m.lm[k]);
  const loops = KEYS.map(k => m.loops[k]), tmp = new Float64Array(lb.length), cage = new Float32Array(n * 3);
  const near0 = new Uint32Array(n + 1), near = []; S.near.forEach((a, i) => { near.push(...a); near0[i + 1] = near.length; }); const NEAR = Uint16Array.from(near);
  // The tape shapes above only move a narrow ring. These widen the whole part with it: chest up to the shoulders, waist, seat, whole leg, whole arm.
  {
    const ss = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, cloth = view(Float32Array, m.cloth), up = y => (y - m.y[0]) / tall;
    const at = {}; KEYS.forEach((k, j) => { const L = [...new Set(loops[j])], c = [0, 0, 0]; for (const i of L) for (let q = 0; q < 3; q++) c[q] += lb[i * 3 + q] / L.length; at[k] = { x: Math.abs(c[0]), z: c[2], u: up(c[1]) }; });
    const path = (pts, u, f) => { if (u <= pts[0].u) return pts[0][f]; for (let i = 1; i < pts.length; i++) if (u <= pts[i].u) return pts[i - 1][f] + (pts[i][f] - pts[i - 1][f]) * (u - pts[i - 1].u) / (pts[i].u - pts[i - 1].u); return pts.at(-1)[f]; };
    const trunk = [at.hip, at.waist, at.chest, at.neck], leg = [at.calf, at.thigh], bins = Array.from({ length: 24 }, (_, i) => ({ u: .4 + i * .02, x: 0, z: 0, n: 0 }));
    const armOf = i => cloth[i] > 13.9 && up(POS[i * 3 + 1]) > .78 ? 0 : clamp((cloth[i] - POS[i * 3 + 1]) / 8, 0, 1); // cloth holds height + 8 on the arms
    for (let i = 0; i < n; i++) if (armOf(i) > .9) { const b = bins[Math.round((up(POS[i * 3 + 1]) - .4) / .02)]; if (b) { b.x += Math.abs(POS[i * 3]); b.z += POS[i * 3 + 2]; b.n++; } }
    const limb = bins.filter(b => b.n > 5).map(b => ({ u: b.u, x: b.x / b.n, z: b.z / b.n })), { hip, waist, chest, neck, thigh, calf, arm } = at, side = tall * .1;
    const SIZE = {
      chest: u => .12 * ss(waist.u - .01, chest.u - .02, u) * (1 - ss(chest.u + .08, neck.u - .01, u)),
      waist: u => .12 * ss(hip.u - .01, waist.u - .02, u) * (1 - ss(waist.u + .03, chest.u + .02, u)),
      hip: u => .09 * ss(thigh.u - .06, hip.u - .02, u) * (1 - ss(hip.u + .02, waist.u + .01, u)),
      thigh: u => .13 * (1 - ss(thigh.u + .01, hip.u + .03, u)) * (.25 + .75 * ss(calf.u + .04, thigh.u - .03, u)) * ss(.04, calf.u - .03, u),
      arm: u => .15 * (1 - .3 * ss(arm.u + .03, arm.u + .1, u)) * (.75 + .25 * ss(arm.u - .13, arm.u - .04, u)) * ss(arm.u - .23, arm.u - .16, u) };
    const push = (k, x, y, z, a, o, j) => {
      const u = up(y), g = x < 0 ? -1 : 1, near = 1 - ss(.005, .05, Math.abs(x) / tall), s = SIZE[k](u) * (k === 'hip' || k === 'thigh' ? 1 - near * (1 - ss(hip.u, hip.u + .04, u)) : 1); // the inside of the crotch and thighs stays put, or the legs would cross
      if (k === 'arm') { o[j] = a * s * (x - g * path(limb, u, 'x')); o[j + 1] = 0; o[j + 2] = a * s * (z - path(limb, u, 'z')); return; }
      const l = 1 - ss(thigh.u, hip.u, u), lx = g * path(leg, u, 'x'), rx = x - lx, move = k === 'chest' ? SIZE.chest(chest.u + .04) : k === 'waist' ? SIZE.waist(waist.u) * .4 : 0;
      o[j] = (1 - a) * s * ((1 - l) * x + l * rx * (rx * g < 0 ? .5 : 1)) + a * g * side * move; o[j + 1] = 0; o[j + 2] = (1 - a) * s * (z - (1 - l) * path(trunk, u, 'z') - l * path(leg, u, 'z'));
    };
    for (const k in SIZE) {
      const i = Uint16Array.from({ length: n }, (_, v) => v), d = new Float32Array(n * 3), L = new Float32Array(lb.length), inArm = new Set(loops[KEYS.indexOf('arm')]);
      for (let v = 0; v < n; v++) push(k, POS[v * 3], POS[v * 3 + 1], POS[v * 3 + 2], armOf(v), d, v * 3);
      for (let v = 0; v < lb.length / 3; v++) push(k, lb[v * 3], lb[v * 3 + 1], lb[v * 3 + 2], inArm.has(v) ? 1 : 0, L, v * 3);
      for (let v = 0; v < d.length; v++) d[v] /= meta.q; M['whole-' + k] = { i, d }; LM['whole-' + k] = L;
    }
  }
  // p = [weight, muscle, waist, hip, chest, thigh, arm, neck, calf]
  function weights(p, x) {
    const o = {}, a = tri(clamp(p[1], 0, 1)), b = tri(clamp(p[0], 0, 1)), pair = (k, v) => { if (v) o[k + (v > 0 ? '-incr' : '-decr')] = Math.abs(v); };
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) if ((i !== 1 || j !== 1) && a[i] * b[j]) o[NAME[i] + '-' + NAME[j]] = a[i] * b[j];
    const R = .4; pair('waist-circ', p[2] * R); pair('hips-circ', p[3] * R); pair('bust-circ', p[4] * R); pair('underbust-circ', (p[4] * (fem ? .4 : .7) + p[2] * .3) * R); pair('thigh-circ', p[5] * R); pair('upperarm-circ', p[6] * R);
    o['whole-waist'] = p[2]; o['whole-hip'] = p[3]; o['whole-chest'] = p[4]; o['whole-thigh'] = p[5]; o['whole-arm'] = p[6]; pair('neck-circ', p[7]); pair('calf-circ', p[8]);
    if (x.belly) o['belly-incr'] = x.belly; pair('tone', x.tone); pair('shoulder-dist', x.broad); if (x.define) o.define = x.define; return o;
  }
  function measure(w, cm) {
    tmp.set(lb); for (const k in w) { const d = LM[k], x = w[k]; if (d) for (let i = 0; i < tmp.length; i++) tmp[i] += d[i] * x; }
    return loops.map(L => { let s = 0; for (let i = 1; i < L.length; i++) { const a = L[i - 1] * 3, b = L[i] * 3; s += Math.hypot(tmp[a] - tmp[b], tmp[a + 1] - tmp[b + 1], tmp[a + 2] - tmp[b + 2]); } return s * cm; });
  }
  const LAM = [.004, .01, 2e-4, 2e-4, 2e-4, 2e-4, 2e-4, 2e-4, 2e-4];
  // s: girths in cm, height, bodyFat %, muscle (kg gained or lost against the start), built (kg of new muscle)
  function fit(s, warm, rounds = 2) {
    const cm = s.height / tall, H = s.height / 180, want = KEYS.map(k => k === 'calf' ? (fem ? 36 : 38) * H + (s.thigh - 57 * H) * .3 : s[k]);
    const lo = fem ? 18 : 10, cut = clamp((lo + 20 - s.bodyFat) / 20, 0, 1), waistRef = (fem ? 84 : 98) * H;
    const prior = [clamp((s.bodyFat - lo + 2) / 28, 0, 1), clamp(.06 + (fem ? .4 : .52) * cut + s.muscle * .04 * (.55 + .45 * cut) + s.built * .06, .02, .8), 0, 0, 0, 0, 0, 0, 0];
    const x = { belly: clamp((s.waist - waistRef) / 30, 0, 1.3) * .5, tone: clamp(cut * .8 - .3 * (1 - cut) + s.built * .13, -.3, .8), broad: clamp(s.muscle * .035, -.2, .32) + Math.min(s.built * .05, .4), define: clamp(cut * cut * (fem ? .55 : 1) * (.62 + s.muscle * .05) + Math.max(0, s.muscle) * .035 + s.built * .08, 0, .95) };
    const p = warm ? [...warm] : [...prior], N = p.length; let g;
    for (let it = 0; it < rounds; it++) {
      g = measure(weights(p, x), cm); const J = [];
      for (let j = 0; j < N; j++) { const q = [...p], h = q[j] > .97 && j < 2 ? -.02 : .02; q[j] += h; J.push(measure(weights(q, x), cm).map((v, i) => (v - g[i]) / h / want[i])); }
      const A = [], b = []; for (let a = 0; a < N; a++) { A.push([]); for (let c = 0; c < N; c++) A[a].push(J[a].reduce((t, v, i) => t + v * J[c][i], 0) + (a === c ? LAM[a] : 0)); b.push(J[a].reduce((t, v, i) => t + v * (want[i] - g[i]) / want[i], 0) + LAM[a] * (prior[a] - p[a])); }
      for (let j = 0; j < 2; j++) if ((p[j] >= 1 && b[j] > 0) || (p[j] <= 0 && b[j] < 0)) { for (let c = 0; c < N; c++) A[j][c] = A[c][j] = 0; A[j][j] = 1; b[j] = 0; } // at its limit: the others take over
      const d = solveLinear(A, b); for (let j = 0; j < N; j++) p[j] = clamp(p[j] + clamp(d[j], -.6, .6), j < 2 ? 0 : -3.5, j < 2 ? 1 : 3.5);
    }
    return { p, w: weights(p, x), want, cm };
  }
  // fills position, normal and crease (ambient shading) arrays of the fine surface; one unit = 10 cm of a real body
  function build(w, scale, pos, nor, crease) {
    cage.set(POS); for (const k in w) { const { i, d } = M[k], x = w[k] * meta.q; for (let j = 0, q = 0; j < i.length; j++, q += 3) { const v = i[j] * 3; cage[v] += d[q] * x; cage[v + 1] += d[q + 1] * x; cage[v + 2] += d[q + 2] * x; } }
    const { count, start, si, sw, idx } = S;
    for (let v = 0, o = 0; v < count; v++, o += 3) { let x = 0, y = 0, z = 0; for (let j = start[v]; j < start[v + 1]; j++) { const i = si[j] * 3, k = sw[j]; x += cage[i] * k; y += cage[i + 1] * k; z += cage[i + 2] * k; } pos[o] = x * scale; pos[o + 1] = (y - m.y[0]) * scale; pos[o + 2] = z * scale; }
    nor.fill(0);
    for (let t = 0; t < idx.length; t += 3) { const a = idx[t] * 3, b = idx[t + 1] * 3, c = idx[t + 2] * 3, ux = pos[b] - pos[a], uy = pos[b + 1] - pos[a + 1], uz = pos[b + 2] - pos[a + 2], vx = pos[c] - pos[a], vy = pos[c + 1] - pos[a + 1], vz = pos[c + 2] - pos[a + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; nor[a] += x; nor[a + 1] += y; nor[a + 2] += z; nor[b] += x; nor[b + 1] += y; nor[b + 2] += z; nor[c] += x; nor[c + 1] += y; nor[c + 2] += z; }
    for (let i = 0; i < nor.length; i += 3) { const l = Math.hypot(nor[i], nor[i + 1], nor[i + 2]) || 1; nor[i] /= l; nor[i + 1] /= l; nor[i + 2] /= l; }
    const cg = new Float32Array(n), c2 = new Float32Array(n);
    for (let v = 0; v < n; v++) { const a = near0[v], b = near0[v + 1], i = v * 3; if (a === b) continue; let x = 0, y = 0, z = 0; for (let j = a; j < b; j++) { const q = NEAR[j] * 3; x += cage[q]; y += cage[q + 1]; z += cage[q + 2]; } const k = b - a; cg[v] = ((x / k - cage[i]) * nor[i] + (y / k - cage[i + 1]) * nor[i + 1] + (z / k - cage[i + 2]) * nor[i + 2]); }
    for (let r = 0; r < 2; r++) { for (let v = 0; v < n; v++) { const a = near0[v], b = near0[v + 1]; let s = cg[v] * 2; for (let j = a; j < b; j++) s += cg[NEAR[j]]; c2[v] = s / (2 + b - a); } cg.set(c2); }
    for (let v = 0; v < count; v++) { let s = 0; for (let j = start[v]; j < start[v + 1]; j++) s += cg[si[j]] * sw[j]; crease[v] = s; }
  }
  const spread = a => { const o = new Float32Array(S.count); for (let v = 0; v < S.count; v++) { let s = 0; for (let j = S.start[v]; j < S.start[v + 1]; j++) s += a[S.si[j]] * S.sw[j]; o[v] = s; } return o; };
  return { sex, count: S.count, idx: S.idx, cloth: spread(view(Float32Array, m.cloth)), fit, measure, build, tall };
}
const cache = {};
globalThis.SHAPE = { KEYS, make: s => cache[s] ||= make(s) };
}
