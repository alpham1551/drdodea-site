// The studio: one-colour sculpture material, soft shadows, light.
{
const T = THREE, U = { uHeat: { value: 0 }, uFull: { value: 3.5 }, uCalm: { value: 0 }, uRim: { value: new T.Color('#8fa3b8') } };
const clay = () => {
  const m = new T.MeshStandardMaterial({ color: '#a39d96', roughness: .52, metalness: .04 });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U, { uTop: m.userData.top });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float cloth,change,crease;varying float vG,vC,vK;uniform float uTop;')
      .replace('#include <begin_vertex>', `vG=cloth;vC=change;vK=crease;float cl=smoothstep(-2.0,-1.9,cloth)*(1.-smoothstep(1.7,1.8,cloth))+uTop*smoothstep(2.7,2.8,cloth)*(1.-smoothstep(4.5,4.6,cloth));vec3 transformed=position+normal*.05*cl;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vG,vC,vK;uniform float uHeat,uTop,uFull,uCalm;uniform vec3 uRim;')
      .replace('#include <color_fragment>', `#include <color_fragment>
      float aa=fwidth(vG)+.004;float c1=smoothstep(-1.96-aa,-1.96+aa,vG)*(1.-smoothstep(1.76-aa,1.76+aa,vG)),c2=uTop*smoothstep(2.74-aa,2.74+aa,vG)*(1.-smoothstep(4.56-aa,4.56+aa,vG));float cloth=max(c1,c2);
      float k=vK*(1.-cloth*.6);float ao=1.-smoothstep(.002,.05,k)*.62+smoothstep(.004,.05,-k)*.22;
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.030,.032,.037),cloth);
      vec3 heat=mix(mix(vec3(.30,.31,.33),diffuseColor.rgb,uCalm),vC<0.?vec3(.01,.52,.42):vec3(1.,.24,.04),smoothstep(.15,uFull,abs(vC)));diffuseColor.rgb=mix(diffuseColor.rgb,heat*(1.-.45*cloth),uHeat);diffuseColor.rgb*=ao;`)
      .replace('#include <opaque_fragment>', `float fr=pow(1.-saturate(dot(normalize(normal),normalize(vViewPosition))),3.5);outgoingLight+=uRim*fr*.42*ao*(1.-.6*cloth);
      #include <opaque_fragment>`);
  };
  return m;
};
function studio(canvas, keep) {
  const r = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: !!keep }); r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.12; r.shadowMap.enabled = true; r.shadowMap.type = 3;
  const sc = new T.Scene(), cam = new T.PerspectiveCamera(20, 1, 1, 300), spin = new T.Group(); sc.add(spin); sc.add(new T.HemisphereLight('#c3cbd8', '#201c19', .38));
  const L = (c, i, x, y, z) => { const d = new T.DirectionalLight(c, i); d.position.set(x, y, z); d.target.position.set(0, 9, 0); sc.add(d, d.target); return d; };
  const key = L('#fff1e0', 3.3, -15, 25, 13); L('#8ea6c8', .6, 15, 12, 9); const back = L('#ffffff', 2.4, 9, 20, -16);
  key.castShadow = true; key.shadow.mapSize.set(keep || innerWidth < 700 ? 1024 : 2048, keep || innerWidth < 700 ? 1024 : 2048); Object.assign(key.shadow.camera, { left: -11, right: 11, top: 13, bottom: -13, near: 5, far: 60 }); key.shadow.bias = -.0006; key.shadow.normalBias = .05; key.shadow.radius = keep || innerWidth < 700 ? 9 : 16; key.shadow.blurSamples = 16; key.shadow.intensity = .7;
  const floor = new T.Mesh(new T.CircleGeometry(40, 48), new T.ShadowMaterial({ opacity: .55 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; sc.add(floor);
  let body = null, shape = null;
  function use(s) {
    if (shape === s) return; shape = s; if (body) { spin.remove(body); body.geometry.dispose(); }
    const g = new T.BufferGeometry(), f = (k, n, a) => g.setAttribute(k, new T.BufferAttribute(a || new Float32Array(s.count * n), n)); g.setIndex(new T.BufferAttribute(s.idx, 1)); f('position', 3); f('normal', 3); f('crease', 1); f('change', 1); f('cloth', 1, s.cloth);
    const m = clay(); m.userData.top = { value: s.sex === 'female' ? 1 : 0 }; body = new T.Mesh(g, m); body.frustumCulled = false; body.castShadow = body.receiveShadow = true; spin.add(body);
  }
  const gm = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { k: { value: 0 } }, vertexShader: 'varying vec3 n,v;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-p.xyz;gl_Position=projectionMatrix*p;}', fragmentShader: 'uniform float k;varying vec3 n,v;void main(){float f=1.-abs(dot(normalize(n),normalize(v)));gl_FragColor=vec4(vec3(.62,.72,.85),pow(f,2.6)*.7*k);}' });
  let ghost = null;
  function remember() { // keeps the current body as the starting outline
    if (ghost) { spin.remove(ghost); ghost.geometry.dispose(); } const a = body.geometry.attributes, g = new T.BufferGeometry(); g.setIndex(new T.BufferAttribute(shape.idx, 1)); for (const k of ['position', 'normal']) g.setAttribute(k, new T.BufferAttribute(a[k].array.slice(), 3)); ghost = new T.Mesh(g, gm); ghost.frustumCulled = false; ghost.renderOrder = 2; spin.add(ghost);
  }
  // How much thicker or thinner each spot is, in cm. The average shift of every body slice is removed first,
  // so an arm that only hangs closer to a smaller chest does not count as a change.
  const ease = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, sum = new Float64Array(5 * 32 * 4);
  function compare() {
    const p = body.geometry.attributes.position.array, q = ghost.geometry.attributes.position.array, n = ghost.geometry.attributes.normal.array, c = body.geometry.attributes.change, cl = shape.cloth, N = c.array.length, g = [0, 0, 0], w = [0, 0, 0]; sum.fill(0);
    const groups = (i, x) => { const arm = cl[i] > 13.8 ? 0 : ease(5.6, 8.5, cl[i]), leg = (1 - arm) * (1 - ease(-.6, .4, cl[i])), side = x < 0 ? 1 : 0; g[0] = side; g[1] = 2 + side; g[2] = 4; w[0] = arm; w[1] = leg; w[2] = 1 - arm - leg; };
    for (let i = 0, j = 0; i < N; i++, j += 3) { groups(i, q[j]); const y = Math.min(30, Math.max(0, q[j + 1] * 1.4)), b = Math.floor(y), f = y - b; for (let k = 0; k < 3; k++) if (w[k]) for (let e = 0; e < 2; e++) { const o = (g[k] * 32 + b + e) * 4, u = w[k] * (e ? f : 1 - f); sum[o] += u * (p[j] - q[j]); sum[o + 1] += u * (p[j + 1] - q[j + 1]); sum[o + 2] += u * (p[j + 2] - q[j + 2]); sum[o + 3] += u; } }
    for (let i = 0, j = 0; i < N; i++, j += 3) { groups(i, q[j]); const y = Math.min(30, Math.max(0, q[j + 1] * 1.4)), b = Math.floor(y), f = y - b; let x = p[j] - q[j], v = p[j + 1] - q[j + 1], z = p[j + 2] - q[j + 2]; for (let k = 0; k < 3; k++) if (w[k]) for (let e = 0; e < 2; e++) { const o = (g[k] * 32 + b + e) * 4, u = w[k] * (e ? f : 1 - f) / (sum[o + 3] || 1); x -= u * sum[o]; v -= u * sum[o + 1]; z -= u * sum[o + 2]; } c.array[i] = (x * n[j] + v * n[j + 1] + z * n[j + 2]) * 10; }
    c.needsUpdate = true;
  }
  function pose(state, warm, rounds) { const f = shape.fit(state, warm, rounds), a = body.geometry.attributes; shape.build(f.w, f.cm / 10, a.position.array, a.normal.array, a.crease.array); a.position.needsUpdate = a.normal.needsUpdate = a.crease.needsUpdate = true; return f; }
  return { r, sc, cam, spin, back, floor, use, pose, remember, compare, get mark() { return ghost; }, ghost: gm.uniforms.k, get body() { return body; }, draw: () => r.render(sc, cam) };
}
globalThis.STUDIO = { studio, U };
}
