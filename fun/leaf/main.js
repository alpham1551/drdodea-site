// Life of a Leaf: screens, camera, picture finishing, and the loop that ties rules (sim.js), world (world.js), microphone (mic.js) and sound (sound.js) together
import{T,lerp,sst,GN}from'./kit.js';
import{Run,pilot}from'./sim.js';
import{makeWorld}from'./world.js';
import{Mic}from'./mic.js';
import*as snd from'./sound.js';
const $=id=>document.getElementById(id),B=document.body,Q=new URLSearchParams(location.search),phone=matchMedia('(pointer:coarse)').matches;let state='load';const set=s=>{state=s;B.dataset.state=s};
let gl;try{gl=new T.WebGLRenderer({canvas:$('view'),antialias:false,powerPreference:'high-performance'})}catch{set('nomic');$('micsay').textContent=WORDS.menu.noGraphics;$('retry').hidden=true;throw new Error('no graphics')}
gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFSoftShadowMap;gl.outputColorSpace=T.LinearSRGBColorSpace;
const W=makeWorld({low:phone}),cam=new T.PerspectiveCamera(40,1,.1,500),qs=new T.Scene,qc=new T.OrthographicCamera(-1,1,1,-1,0,1);let rt,tall=0,scale=+Q.get('r')||(phone?.75:.66),lowered=0;
const pm=new T.ShaderMaterial({depthTest:false,uniforms:{c:{value:null},d:{value:null},r:{value:new T.Vector2},fo:{value:5.5},uTime:{value:0},soft:{value:0}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`uniform sampler2D c,d;uniform vec2 r;uniform float fo,uTime,soft;varying vec2 u;${GN}
float z(vec2 p){return .1*500./(500.-texture2D(d,p).x*499.9);}float coc(float w){return max(w>fo?clamp((w-fo)/w-.36,0.,.6)*1.15:clamp((fo-w)/w-.25,0.,1.),soft)*r.y*.017;}
void main(){float z0=z(u),k0=coc(z0),j=h2(u*r);vec3 s=texture2D(c,u).rgb,bl=vec3(0.);float n=1.,mx=r.y*.014;for(int i=1;i<13;i++){float f=float(i),q=sqrt(f/13.)*mx,a=f*2.39996+j*1.2;vec2 p=u+vec2(cos(a),sin(a))*q/r;float zi=z(p),k=coc(zi);if(zi>z0)k=min(k,k0*1.3);float w=smoothstep(q-1.5,q+1.5,k);s+=texture2D(c,p).rgb*w;n+=w;}s/=n;
for(int i=0;i<9;i++){float f=float(i)+j,a=f*2.39996+j*6.28,e0=f/9.,q=e0*r.y*.075;vec3 t=texture2D(c,u+vec2(cos(a),sin(a))*q/r).rgb;bl+=min(max(t-.8,0.),vec3(1.6))*exp(-e0*2.6);}s+=bl/9.*.75;
float y=dot(s,vec3(.2126,.7152,.0722));s=max(mix(vec3(y),s,.98),0.)*.92;s=clamp((s*(2.51*s+.35))/(s*(2.43*s+.72)+.2),0.,1.);s=mix(12.92*s,1.055*pow(max(s,.0031),vec3(1./2.4))-.055,step(.0031,s));s=(s-.5)*1.1+.5;vec2 e=(u-.5)*vec2(1.,.92);s*=1.-.4*smoothstep(.14,.8,dot(e,e)*1.6);s+=(j-.5)*.018;gl_FragColor=vec4(s,1.);}`});qs.add(new T.Mesh(new T.PlaneGeometry(2,2),pm));
function size(){const w=innerWidth,h=innerHeight,k=Math.min(Math.min(devicePixelRatio||1,2)*scale,1700/w);gl.setPixelRatio(k);gl.setSize(w,h,false);const a=gl.domElement.width,b=gl.domElement.height;rt?.dispose();rt=new T.WebGLRenderTarget(a,b,{type:T.HalfFloatType,samples:2,depthTexture:new T.DepthTexture(a,b,T.UnsignedIntType)});pm.uniforms.c.value=rt.texture;pm.uniforms.d.value=rt.depthTexture;pm.uniforms.r.value.set(a,b);cam.aspect=w/h;tall=sst(1.5,.55,cam.aspect);cam.fov=lerp(40,46,tall);cam.updateProjectionMatrix()}addEventListener('resize',size);
// ---- the run ----
const mic=new Mic;let run,bot={on:0},lag=[],blow=0,botBlow=0,T0=0,best=0,wait=0,held=0,freeBlow=0,clock=0,shift=1,veiled=0;try{best=+localStorage.getItem('leaf-best')||0}catch{}
const FAR=+Q.get('far')||30000,fresh=(off=0)=>{const s=+Q.get('seed')||(Math.random()*1e6|0);run=new Run(s,off);if(Q.get('x')){while(run.x<+Q.get('x')&&!run.over)run.step(1/60,pilot(run,bot));if(run.over){run.over=null}}W.reset(run,s);T0=clock;blow=botBlow=0;lag=[]};
const veil=f=>{if(veiled)return;veiled=1;B.classList.add('veil');setTimeout(()=>{f();B.classList.remove('veil');veiled=0},matchMedia('(prefers-reduced-motion:reduce)').matches?60:700)};
let lock;const awake=async()=>{try{lock=await navigator.wakeLock?.request('screen')}catch{}};
async function open(){const c=snd.context();$('say').textContent=WORDS.ready.asking;$('hint').textContent='';set('ready');wait=0;phase='asking';try{if(!navigator.mediaDevices?.getUserMedia)throw{name:'NotFoundError'};if(!mic.open)await mic.start(c,snd.tap)}catch(e){set('nomic');$('micsay').textContent=e.name==='NotFoundError'?WORDS.mic.missing:WORDS.mic.blocked;return}
 awake();veil(()=>{fresh();phase='quiet';wait=0;$('say').textContent=WORDS.ready.quiet})}
let phase='';mic.onlost=()=>{if(state==='play'||state==='ready'||state==='over'){set('nomic');$('micsay').textContent=WORDS.mic.lost}};
const takeOff=()=>{set('play');snd.hush(0);held=0;snd.lift()};
$('start').onclick=$('retry').onclick=open;$('again').onclick=()=>again();const again=()=>{if(state==='over'&&!veiled)veil(()=>{fresh();takeOff()})};
$('sound').onclick=e=>{const b=e.currentTarget,v=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',v);snd.setOn(v)};
function finish(){const m=Math.floor(run.x+run.off),w=WORDS.end,o=run.over;(o==='water'?snd.splash:snd.catchLeaf)();$('why').textContent=o==='water'?w.water:o==='bird'?w.bird:w.caught;$('far').textContent=w.distance.replace('{m}',m);const rec=m>best;if(rec){best=m;try{localStorage.setItem('leaf-best',m)}catch{}}$('best').textContent=rec?w.record:w.best.replace('{best}',best);wait=0;held=0;freeBlow=0;phase='down'}
const said=k=>{if(k==='gust'||k==='pick')snd.gust();if(k==='bird')snd.chirp()};
function step(dt){wait+=dt;
 if(state==='play'){blow=mic.update(dt);if(!run.over){run.step(dt,blow);const s=run.take();if(s)said(s);if(run.over)finish();else if(run.x>FAR&&!veiled){const at=run;veil(()=>{if(run!==at||run.over)return;const y=run.y;fresh(run.off+run.x);run.y=Math.max(1.6,y)})}}else if(wait>1.5)set('over')}
 else if(state==='over'){const b=mic.update(dt);if(!b)freeBlow=1;held=b>.3&&freeBlow?held+dt:0;blow=b;if(held>.3)again()}
 else if(state==='ready'&&!veiled){if(phase==='quiet'){mic.listen();if(wait>1.3){mic.learn();phase='blow';wait=0;$('say').textContent=WORDS.ready.blow;snd.hush(1);$('hint').textContent=WORDS.ready.blowHint}}else if(phase==='blow'){blow=mic.update(dt);held=blow>.3?held+dt:Math.max(0,held-dt*2);run.y=1.55+.12*Math.sin(clock*1.6)+held*.8;run.vy=held;if(wait>7&&!held)$('hint').textContent=WORDS.ready.loud;if(held>.3)takeOff()}}
 else if(state==='menu'||state==='nomic'){lag.push(pilot(run,bot));const b=lag.length>10?lag.shift():0;botBlow=b;run.step(dt,b);run.take();if(run.over&&!run.gone){run.gone=1;setTimeout(()=>state==='menu'&&veil(()=>fresh()),1700)}}}
function view(){const o=run.x,y=run.y,menu=state==='menu'||state==='load';shift+=((menu?1:0)-shift)*.03;const yaw=lerp(.50,1.13,tall),d=lerp(5.6,6.9,tall)*(1+.04*(run.gu||0)),x=o+lerp(1.55,1.2,tall)-shift*lerp(2.3,0,tall),ty=1.78+(y-1.5)*.12-shift*lerp(0,1.1,tall);cam.position.set(x-Math.sin(yaw)*d,ty+.3,Math.cos(yaw)*d);cam.lookAt(x,ty,0);pm.uniforms.fo.value=cam.position.distanceTo(W.leaf.position)}
const meter=$('breath').querySelector('u'),num=$('metres').querySelector('b');let shown=-1;
function draw(){W.update(clock,{blow:state==='play'||state==='ready'?blow:botBlow});view();pm.uniforms.uTime.value=clock;gl.setRenderTarget(rt);gl.render(W.S,cam);gl.setRenderTarget(null);gl.render(qs,qc);meter.style.transform=`scaleX(${blow.toFixed(3)})`;const m=Math.floor(run.x+run.off);if(m!==shown){shown=m;num.textContent=m}}
let last=0,acc=0,n=0,s0=0;function frame(now){const dt=Math.min(.1,(now-last)/1000);last=now;if(document.hidden)return;clock+=dt;acc+=dt;let k=0;while(acc>=1/60-.0005&&k++<6){step(1/60);acc=Math.max(0,acc-1/60)}draw();snd.tick(run.placeAt(run.x+5),state==='play');
 n++;if(now-s0>1000){const f=n*1000/(now-s0);window.__fps=f|0;if(!Q.get('r')&&clock>9&&f<(state==='play'?30:36)&&f>4){if(++lowered>2&&scale>.45){scale=Math.max(.45,scale*.88);size();lowered=0}}else lowered=0;n=0;s0=now}}
document.addEventListener('visibilitychange',()=>{last=s0=performance.now();n=0;if(!document.hidden&&state==='play')awake()});
size();fresh();gl.compile(W.S,cam);draw();set('menu');window.__leaf={mic,W,get run(){return run},get state(){return state},get scale(){return scale},open,set,step,draw,fresh,takeOff,pilot,get phase(){return phase}};
if(!Q.has('still')){last=s0=performance.now();gl.setAnimationLoop(frame)}window.__ready=1;
