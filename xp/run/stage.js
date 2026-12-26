// Shared look and building blocks for every scene of the run. Look A, "Night stadium".
import * as T from './lib/three.module.min.js';
import{loadAthlete,Athlete,cutMat}from'./athlete.js';
export{T,Athlete,cutMat};
export const VOLT=0xd4ff1f,INK=0x060708,LANE=1.22;
export const lerp=(a,b,u)=>a+(b-a)*u,clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),span=(x,a,b)=>clamp((x-a)/(b-a)),smooth=u=>u*u*(3-2*u);
export const seeded=n=>{let s=n;return()=>(s=s*16807%2147483647)/2147483647};
// colour (hex) or number keyed along a value: keys = [[x, value], ...]
export const keyed=(keys,x)=>{let i=0;while(i<keys.length-2&&x>keys[i+1][0])i++;const[a,p]=keys[i],[b,q]=keys[i+1],u=span(x,a,b);return typeof p==='number'&&!keys.hex?lerp(p,q,u):lerp(p,q,u)};
export const hexed=(keys,x)=>{let i=0;while(i<keys.length-2&&x>keys[i+1][0])i++;const[a,p]=keys[i],[b,q]=keys[i+1];return new T.Color(p).lerp(new T.Color(q),span(x,a,b))};
export const SKIN=[0x3a2015,0x5b3524,0x8a5a3e,0xb98560,0x472819,0xd3a07c,0x6b4230,0x2f1a12];
export const ui={card:0}; // how visible a text card is right now (0..1)
export const small=()=>innerWidth<760;
let data;export async function loadPeople(){const[male,female]=await Promise.all([loadAthlete('male'),loadAthlete('female')]);return data={male,female}}

// ---- materials ----
const std=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.8,...o});export{std};
const depth=cutMat(new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide}));
export function kitMats({skin=SKIN[1],top=0x101114,shorts=0x101114,shoe=VOLT,sole=0xf6f6f2,hair=0x120e0c}={}){const m=(c,o={},ex='')=>cutMat(new T.MeshStandardMaterial({color:c,roughness:.6,side:T.DoubleSide,...o}),ex),weave='diffuseColor.rgb*=.97+.03*sin(vRest.x*900.)*sin(vRest.y*900.);';
 return{skin:m(skin,{roughness:.44}),top:m(top,{roughness:.78},weave),shorts:m(shorts,{roughness:.72},weave),hair:m(hair,{roughness:1}),shoe:m(shoe,{roughness:.5}),sole:m(sole),depth}}
// the main runner always wears volt; everybody else stays in blacks, greys and off-white
export const HERO={skin:SKIN[1],top:VOLT,shorts:0x101114,shoe:VOLT};
export const FIELD=[{skin:SKIN[0],top:0x101114,shorts:0x101114},{skin:SKIN[2],top:0xe9e9e6,shorts:0x15161a},{skin:SKIN[3],top:0x101114,shorts:0x24262b},{skin:SKIN[4],top:0x33363d,shorts:0x101114},{skin:SKIN[5],top:0xe9e9e6,shorts:0x101114},{skin:SKIN[6],top:0x1a1b1f,shorts:0x1a1b1f},{skin:SKIN[7],top:0x4a4e57,shorts:0x15161a},{skin:SKIN[1],top:0x24262b,shorts:0xe9e9e6}];
// sex 'male'|'female', kit = colours above, o = {scale, low (use for anyone further than ~6 m or in groups), shadow}. Faces -z (forward), feet on y=0.
export const person=(parent,sex,kit,o)=>new Athlete(parent,data[sex],kitMats(kit),o);

// ---- light ----
// one hard key light from behind (rim), a weak front fill, almost no ambient. r.at(x,y,z) moves the shadow area along with the action.
export function rig(scene,{key=0xffffff,keyI=4.6,keyPos=[-7,7,-9],fill=0xdfe8ff,fillI=1.5,fillPos=[6,5,9],sky=0x8fa3c4,ground=0x0b0b0d,amb=.25,env=.18,span:sp=13}={}){
 const h=new T.HemisphereLight(sky,ground,amb),k=new T.DirectionalLight(key,keyI),f=new T.DirectionalLight(fill,fillI),n=small()?1024:2048;k.castShadow=true;k.shadow.mapSize.set(n,n);k.shadow.normalBias=.03;k.shadow.bias=-.0004;k.shadow.radius=2;Object.assign(k.shadow.camera,{left:-sp,right:sp,top:sp*.85,bottom:-sp*.85,near:-25,far:50});
 scene.add(h,k,k.target,f,f.target);scene.environment=envTex;scene.environmentIntensity=env;
 const r={hemi:h,key:k,fill:f,keyPos:new T.Vector3(...keyPos),fillPos:new T.Vector3(...fillPos),at(x,y,z){k.target.position.set(x,y,z);k.position.copy(r.keyPos).add(k.target.position);f.target.position.set(x,y,z);f.position.copy(r.fillPos).add(f.target.position)}};r.at(0,0,0);return r}
let envTex;export function initEnv(gl){const env=new T.Scene();env.background=new T.Color(0x20252e);const eb=(i,x,y,z,w,h)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(0xffffff).multiplyScalar(i),side:2}));m.position.set(x,y,z);m.lookAt(0,0,0);env.add(m)};eb(9,0,7,-3,9,2.5);eb(5,-7,2,-5,2,6);eb(3,7,3,3,2,6);envTex=new T.PMREMGenerator(gl).fromScene(env,.03).texture}

// ---- surfaces, text, small things ----
let grainT;export const grain=()=>{if(!grainT){const n=512,cv=document.createElement('canvas');cv.width=cv.height=n;const g=cv.getContext('2d'),im=g.createImageData(n,n),R=seeded(7);for(let i=0;i<n*n;i++){const v=200+R()*55-(R()>.93?70*R():0);im.data.set([v,v,v,255],i*4)}g.putImageData(im,0,0);grainT=new T.CanvasTexture(cv);grainT.wrapS=grainT.wrapT=T.RepeatWrapping;grainT.anisotropy=8}const t=grainT.clone();t.needsUpdate=true;return t};
export const box=(w,h,d,mat,x=0,y=0,z=0)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);return m};
export function floor(w,l,mat,x=0,y=0,z=0){const m=new T.Mesh(new T.PlaneGeometry(w,l),mat);m.rotation.x=-Math.PI/2;m.position.set(x,y,z);m.receiveShadow=true;return m}
// eight-lane running track along -z, lane k (0..7) centred on x = (k-3.5)*LANE
export function track(parent,{from=-60,to=200,color=0x17191c,line=0xf4f4f0,width=60}={}){const L=to-from,z=-(from+to)/2,t=grain();t.repeat.set(width/1.1,L/1.1);const m=std(color,{map:t,bumpMap:t,bumpScale:1.2,roughness:.86}),lm=std(line,{roughness:.7,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});parent.add(floor(width,L,m,0,0,z));for(let i=-4;i<=4;i++)parent.add(floor(.05,L,lm,i*LANE,.003,z));return{ground:m,line:lm,bar:(s,w=.1)=>{const b=floor(8*LANE,w,lm,0,.004,-s);parent.add(b);return b}}}
export const laneX=k=>(k-3.5)*LANE;
// flat text on a transparent plane, w x h metres, faces +z. color is a css colour.
export function sign(txt,h,color='#fff',{stretch=72,weight=800,bg=null,pad=.18}={}){const px=220,cv=document.createElement('canvas'),g=cv.getContext('2d'),kw=['ultra-condensed','extra-condensed','condensed','semi-condensed','normal'][stretch<56?0:stretch<69?1:stretch<81?2:stretch<94?3:4],f=`${kw} ${weight} ${px}px Anybody`;g.font=f;const tw=g.measureText(txt).width,P=bg?px*pad:4;cv.width=Math.ceil(tw+P*2);cv.height=Math.ceil(px*.78+P*2);if(bg){g.fillStyle=bg;g.fillRect(0,0,cv.width,cv.height)}g.font=f;g.fillStyle=color;g.textBaseline='alphabetic';g.fillText(txt,P,P+px*.745);
 const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;const m=new T.Mesh(new T.PlaneGeometry(h*cv.width/cv.height,h),new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,toneMapped:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}));return m}
let glowT;export function glow(size,color=0xffffff,opacity=1){if(!glowT){const cv=document.createElement('canvas');cv.width=cv.height=128;const x=cv.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.12,'rgba(255,255,255,.55)');g.addColorStop(.4,'rgba(255,255,255,.12)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128);glowT=new T.CanvasTexture(cv)}
 const s=new T.Sprite(new T.SpriteMaterial({map:glowT,color,opacity,fog:false,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));s.scale.setScalar(size);return s}
export function baton(color=VOLT){const g=new T.Group(),m=new T.Mesh(new T.CylinderGeometry(.019,.019,.29,28),std(color,{roughness:.35}));m.castShadow=true;g.add(m);return g}
// flame: set .material.uniforms.t.value = time every frame and copy the camera quaternion. 1 unit wide, 1.5 high, base near y=0
export function flame(){const m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:{value:0},on:{value:1}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec2 v;uniform float t,on;float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
 void main(){float y=v.y;vec2 q=vec2(v.x*5.,y*4.-t*3.2);float d=(n(q)-.5)*.34*y+(n(q*2.3)-.5)*.16*y;float x=abs(v.x-.5+d);float w=.46*pow(max(y,0.),.42)*pow(max(1.-y,0.),1.25)*1.35;float e=1.-smoothstep(w*.35,w,x);
 float core=1.-smoothstep(0.,w*.62,x+max(0.,y-.38)*.5);vec3 c=mix(vec3(.95,.22,.03),vec3(1.,.62,.12),e);c=mix(c,vec3(1.,.93,.72),core);float a=e*smoothstep(0.,.05,y)*on;if(a<.01)discard;gl_FragColor=vec4(c*1.25,a);}`});
 const g=new T.PlaneGeometry(1,1.5);g.translate(0,.68,0);const q=new T.Mesh(g,m);q.renderOrder=20;q.frustumCulled=false;return q}

// ---- crowd: photographs of the real figures, taken once at load, then shown as thousands of cards ----
let atlas;const COLS=8,ROWS=3,CW=2,CH=2.35;
export function initCrowd(gl){const s=new T.Scene(),cell=small()?128:256,W=COLS*cell,Hh=Math.round(ROWS*cell*CH/CW),rt=new T.WebGLRenderTarget(W,Hh,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,samples:4,colorSpace:T.SRGBColorSpace});
 const cam=new T.OrthographicCamera(-COLS*CW/2,COLS*CW/2,ROWS*CH/2,-ROWS*CH/2,.1,40);cam.position.set(0,0,20);const l=new T.DirectionalLight(0xffffff,2.6);l.position.set(4,6,8);const k=new T.DirectionalLight(0xffffff,2.2);k.position.set(-6,7,-5);s.add(l,k,new T.HemisphereLight(0xffffff,0x777777,1.1));
 const tops=[0xf2f2ee,0x9aa0aa,0xf2f2ee,0x5c626d,0xc9ccd2,0x787e89,0xe2e2de,0x3f444d];for(let c=0;c<COLS;c++)for(let r=0;r<ROWS;r++){const a=person(s,c%2?'female':'male',{skin:SKIN[(c*3+1)%8],top:tops[c],shorts:0x2a2d33,shoe:0xdddddd},{low:true,shadow:false});a.root.rotation.y=Math.PI+((c*5)%7-3)*.09;a.stand(r===0?{arms:c%3?'down':'clap',t:c*.3}:{arms:c%4===3?'clap':'up',t:r===1?.25:.75,bend:r===2?.35:0});a.root.position.set((c-COLS/2+.5)*CW,(r-ROWS/2)*CH+.03,0)}
 const old=gl.getRenderTarget(),cc=gl.getClearColor(new T.Color()),ca=gl.getClearAlpha();gl.setRenderTarget(rt);gl.setClearColor(0x33363d,0);gl.clear();gl.render(s,cam);gl.setRenderTarget(old);gl.setClearColor(cc,ca);atlas=rt.texture;atlas.anisotropy=4;return atlas}
// places: array of [x,y,z] (feet). tint = light on the crowd (hex). soft 0 = sharp .. 4 = far out of focus. Cards turn to the camera by themselves.
// c.cheer(0..1) = how many people jump, c.u.t.value = time every frame, c.u.tint.value = colour.
export function crowd(parent,places,{tint=0x8f98aa,soft=2,seed=3,vary=.55,trim=1}={}){const g=new T.InstancedBufferGeometry(),q=new T.PlaneGeometry(CW,CH);q.translate(0,CH/2,0);g.index=q.index;g.setAttribute('position',q.attributes.position);g.setAttribute('uv',q.attributes.uv);for(let i=0;i<4;i++){q.attributes.position.setX(i,q.attributes.position.getX(i)*trim);q.attributes.uv.setX(i,.5+(q.attributes.uv.getX(i)-.5)*trim)}const R=seeded(seed),n=places.length,P=new Float32Array(n*3),D=new Float32Array(n*4);places.forEach((p,i)=>{P.set(p,i*3);D.set([Math.floor(R()*COLS),R(),1-vary*R(),R()>.5?1:-1],i*4)});g.setAttribute('at',new T.InstancedBufferAttribute(P,3));g.setAttribute('d',new T.InstancedBufferAttribute(D,4));g.instanceCount=n;
 const u=T.UniformsUtils.merge([T.UniformsLib.fog,{t:{value:0},cheer:{value:0},soft:{value:soft},tint:{value:new T.Color(tint)},map:{value:null}}]);u.map.value=atlas;const m=new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:soft<.5,fog:true,
  vertexShader:`attribute vec3 at;attribute vec4 d;uniform float t,cheer;varying vec2 v;varying float b;\n#include <fog_pars_vertex>\nvoid main(){float on=step(d.y,cheer),ph=t*(1.6+d.y)+d.y*17.;float row=on<.5?0.:(fract(ph)<.5?1.:2.);vec3 w=(modelMatrix*vec4(at,1.)).xyz;vec2 dir=normalize(cameraPosition.xz-w.xz+vec2(1e-4));w.xz+=vec2(dir.y,-dir.x)*position.x;w.y+=position.y+on*.16*abs(sin(ph*3.1416));v=vec2((d.x+.5+(uv.x-.5)*d.w*.98)/${COLS}.,(row+uv.y*.985)/${ROWS}.);b=d.z;vec4 mvPosition=viewMatrix*vec4(w,1.);gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}`,
  fragmentShader:`uniform sampler2D map;uniform vec3 tint;uniform float soft;varying vec2 v;varying float b;\n#include <fog_pars_fragment>\nvoid main(){vec4 c=texture2D(map,v,soft);if(c.a<${soft<.5?'.5':'.02'})discard;gl_FragColor=vec4(c.rgb/max(c.a,.25)*tint*b,${soft<.5?'1.':'c.a'});\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n#include <fog_fragment>\n}`});
 const o=new T.Mesh(g,m);o.frustumCulled=false;parent.add(o);return{mesh:o,u,cheer(x){u.cheer.value=x}}}
// raked stand along -z. side -1 = left of the track, +1 = right. Returns the crowd.
export function stand(parent,{side=-1,x=15,from=-40,to=200,rows=12,gap=.62,tint=0x8f98aa,soft=2,color=0x0b0c0f,seed=5}={}){const m=std(color,{roughness:.95}),R=seeded(seed),pl=[],L=to-from,z=-(from+to)/2;for(let r=rows-1;r>=0;r--){const h=1.15+r*.46,X=side*(x+1+r*.82);parent.add(box(.84,h,L,m,X,h/2,z));for(let s=from;s<to;s+=gap)if(R()>.06)pl.push([X+side*.1,h,-(s+R()*.2+(r%2)*gap/2)])}parent.add(box(.2,1.05,L,std(0x0e0f12,{roughness:.6}),side*x,.52,z));return crowd(parent,pl,{tint,soft,seed})}

// ---- first person ----
// Your own arms, from the same body, seen from the eyes. Add to a camera with cam.add(fp.group) and make sure scene.add(cam).
// fp.run(phase, amp 0..1.2, tired 0..1) swings them, fp.show(bool), fp.R / fp.L are sockets in the fists (hold a baton, torch, cup). fp.reach(u, 'R', [x,y,z]) moves one fist to a point in camera space (metres; -z is ahead).
export function firstPerson(kit={}){const mats=kitMats({...HERO,...kit}),JJ=data.male.joints,g3=a=>`vec3(${a.map(x=>x.toFixed(5)).join()})`;
 // the sweatband is painted on the wrist itself, so it always fits
 mats.skin=cutMat(new T.MeshStandardMaterial({color:kit.skin||HERO.skin,roughness:.44}),`if(abs(vRest.x)<.232||vRest.y<.70)discard;${kit.band===false?'':`{vec3 a=${g3(JJ.fore)},d=${g3(JJ.hand)}-a;float t=dot(vec3(abs(vRest.x),vRest.yz)-a,d)/dot(d,d),w=max(fwidth(t),.002),b=smoothstep(.74-w,.74+w,t)*(1.-smoothstep(.90-w,.90+w,t));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.658,1.,.0137)*(.80+.2*sin(t*900.)),b);}`}`);const g=new T.Group(),a=new Athlete(g,data.male,{skin:mats.skin},{shadow:false});a.root.position.set(0,0,0);const V=new T.Vector3(),Qa=new T.Quaternion(),E=new T.Euler();
 // draw only the arms of that body, not the hidden rest
 {const m=a.meshes.skin,q=m.geometry.clone(),P=q.attributes.position,I=q.index.array,o=[],on=i=>Math.abs(P.getX(i))>.232&&P.getY(i)>.70;for(let i=0;i<I.length;i+=3)if(on(I[i])||on(I[i+1])||on(I[i+2]))o.push(I[i],I[i+1],I[i+2]);q.setIndex(o);m.geometry=q}
 // place shoulder, elbow, fist by hand: simple two-bone reach in camera space
 const base={L:new T.Vector3(-.21,-.30,.10),R:new T.Vector3(.21,-.30,.10)},want={L:new T.Vector3(),R:new T.Vector3()},J=data.male.joints;
 const solve=s=>{const k=s==='R'?-1:1,S=new T.Vector3(k*J.arm[0],J.arm[1],J.arm[2]),El=new T.Vector3(k*J.fore[0],J.fore[1],J.fore[2]),Ha=new T.Vector3(k*J.hand[0],J.hand[1],J.hand[2]),l1=S.distanceTo(El),l2=El.distanceTo(Ha);
  // body space is turned 180 degrees from camera space
  const sh=base[s],t=want[s].clone().sub(sh),D=clamp(t.length(),.12,(l1+l2)*.995);t.setLength(D);const cosA=clamp((l1*l1+D*D-l2*l2)/(2*l1*D),-1,1),dir=t.clone().normalize(),pole=new T.Vector3(s==='R'?.55:-.55,-1,.25),n=pole.sub(dir.clone().multiplyScalar(pole.dot(dir))).normalize(),el=dir.clone().multiplyScalar(l1*cosA).addScaledVector(n,l1*Math.sqrt(1-cosA*cosA));
  const flip=v=>new T.Vector3(-v.x,v.y,-v.z),u1=flip(el).normalize(),u2=flip(t.clone().sub(el)).normalize(),r1=El.clone().sub(S).normalize(),r2=Ha.clone().sub(El).normalize(),q1=new T.Quaternion().setFromUnitVectors(r1,u1),q2=new T.Quaternion().setFromUnitVectors(r2,u2);
  a.b['arm'+s].quaternion.copy(q1);a.b['fore'+s].quaternion.copy(q1).invert().multiply(q2);const sh2=flip(sh);a.b['arm'+s].position.copy(sh2);a.b['hand'+s].quaternion.copy(roll[s])};
 const roll={L:new T.Quaternion(),R:new T.Quaternion()};for(const n of['hips','spine','chest'])a.b[n].position.set(0,0,0);
 return{group:g,athlete:a,R:a.socket('R'),L:a.socket('L'),show(v){g.visible=v},
  run(p,amp=1,tired=0){for(const[s,d,k]of[['R',0,1],['L',.5,-1]]){const c=Math.sin((p+d)*2*Math.PI),n=innerWidth<innerHeight?.62:1;want[s].set(k*(.235-.075*c*amp)*n,-.27+.10*c*amp-.05*tired-(innerWidth<760?.36*Math.min(1,ui.card*2.5):0),-.40-.13*c*amp);roll[s].setFromEuler(E.set(-.15,0,0));solve(s)}g.updateMatrixWorld(true)},
  reach(u,s,to,rollE){V.set(...to);want[s].lerp(V,u);if(rollE)roll[s].slerp(Qa.setFromEuler(E.set(...rollE)),u);solve(s);g.updateMatrixWorld(true)}}}
export const PHASE={run:3.0,sprint:4.55}; // metres covered in one full stride (two steps)
