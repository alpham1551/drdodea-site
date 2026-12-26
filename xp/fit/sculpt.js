// The studio: one-colour sculpture material, soft shadows, light.
{
const T = THREE, U = { uRim: { value: new T.Color('#8fa3b8') } };
const clay = () => {
  const m = new T.MeshStandardMaterial({ color: '#a39d96', roughness: .52, metalness: .04 });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U, { uTop: m.userData.top });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float cloth,crease;varying float vG,vK;uniform float uTop;')
      .replace('#include <begin_vertex>', `vG=cloth;vK=crease;float cl=smoothstep(-2.0,-1.9,cloth)*(1.-smoothstep(1.7,1.8,cloth))+uTop*smoothstep(2.7,2.8,cloth)*(1.-smoothstep(4.5,4.6,cloth));vec3 transformed=position+normal*.05*cl;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vG,vK;uniform float uTop;uniform vec3 uRim;')
      .replace('#include <color_fragment>', `#include <color_fragment>
      float aa=fwidth(vG)+.004;float c1=smoothstep(-1.96-aa,-1.96+aa,vG)*(1.-smoothstep(1.76-aa,1.76+aa,vG)),c2=uTop*smoothstep(2.74-aa,2.74+aa,vG)*(1.-smoothstep(4.56-aa,4.56+aa,vG));float cloth=max(c1,c2);
      float k=vK*(1.-cloth*.6);float ao=1.-smoothstep(.002,.05,k)*.62+smoothstep(.004,.05,-k)*.22;
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.030,.032,.037),cloth);
      diffuseColor.rgb*=ao;`)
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
    const g = new T.BufferGeometry(), f = (k, n, a) => g.setAttribute(k, new T.BufferAttribute(a || new Float32Array(s.count * n), n)); g.setIndex(new T.BufferAttribute(s.idx, 1)); f('position', 3); f('normal', 3); f('crease', 1); f('cloth', 1, s.cloth);
    const m = clay(); m.userData.top = { value: s.sex === 'female' ? 1 : 0 }; body = new T.Mesh(g, m); body.frustumCulled = false; body.castShadow = body.receiveShadow = true; spin.add(body);
  }
  const gm = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { k: { value: 0 } }, vertexShader: 'varying vec3 n,v;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-p.xyz;gl_Position=projectionMatrix*p;}', fragmentShader: 'uniform float k;varying vec3 n,v;void main(){float f=1.-abs(dot(normalize(n),normalize(v)));gl_FragColor=vec4(vec3(.62,.72,.85),pow(f,2.6)*.7*k);}' });
  // A thin dark line around the starting body, for when a bigger body covers it: the same shape pushed out a little, seen from its inside (side: 1).
  const edge = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: 1, uniforms: { k: { value: 0 }, thick: { value: .05 } }, vertexShader: 'uniform float thick;void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position+normal*thick,1.);}', fragmentShader: 'uniform float k;void main(){gl_FragColor=vec4(.02,.03,.06,.85*k);}' });
  // The outline is drawn after the body with the depth wiped first, so it also shows through a body that has grown past it.
  const mask = new T.MeshBasicMaterial({ transparent: true, colorWrite: false }); let ghost = null, shell = null, inner = null;
  function remember() { // keeps the current body as the starting outline
    if (ghost) { spin.remove(ghost, shell, inner); ghost.geometry.dispose(); } const a = body.geometry.attributes, g = new T.BufferGeometry(); g.setIndex(new T.BufferAttribute(shape.idx, 1)); for (const k of ['position', 'normal']) g.setAttribute(k, new T.BufferAttribute(a[k].array.slice(), 3)); ghost = new T.Mesh(g, gm); ghost.frustumCulled = false; ghost.renderOrder = 3;
    inner = new T.Mesh(g, edge); inner.frustumCulled = false; inner.renderOrder = 2;
    shell = new T.Mesh(g, mask); shell.frustumCulled = false; shell.renderOrder = 1; shell.onBeforeRender = () => { r.state.buffers.depth.setMask(true); r.clearDepth(); }; spin.add(shell, inner, ghost);
  }
  function pose(state, warm, rounds) { const f = shape.fit(state, warm, rounds), a = body.geometry.attributes; shape.build(f.w, f.cm / 10, a.position.array, a.normal.array, a.crease.array); a.position.needsUpdate = a.normal.needsUpdate = a.crease.needsUpdate = true; return f; }
  return { r, sc, cam, spin, back, floor, use, pose, remember, get mark() { return ghost; }, ghost: gm.uniforms.k, inside: edge.uniforms.k, thick: edge.uniforms.thick, get body() { return body; }, draw: () => { if (ghost) ghost.visible = shell.visible = gm.uniforms.k.value > .01, inner.visible = ghost.visible && edge.uniforms.k.value > .01; r.render(sc, cam); } };
}
globalThis.STUDIO = { studio };
}
