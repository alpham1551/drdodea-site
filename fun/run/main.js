// Scroll position -> one scene at a time. Scenes live in ./scenes and follow the contract in ./scenes/README.md
import*as S from'./stage.js';import{CARDS,SOURCES}from'./story.js';import*as snd from'./sound.js';
const{T,lerp,clamp,span}=S,$=q=>document.querySelector(q),Q=new URLSearchParams(location.search),phone=()=>innerWidth<760;
// the run, in screens of scrolling
const PARTS=[['start',1.7,'track'],['track',5,'track'],['baton',2.6,'track'],['mount',3.9,'mountain'],['torch',1.8,'mountain'],['road',12,'marathon'],['tunnel',1.5,'marathon'],['race',3.6,'sprint'],['pace',6.4,'sprint'],['finish',2,'sprint']];
const SEG={},OWN={};let TOTAL=0;for(const[k,l,f]of PARTS){SEG[k]=[TOTAL,TOTAL+l];OWN[k]=f;TOTAL+=l}
const at=(k,u)=>lerp(SEG[k][0],SEG[k][1],u),U=(k,t)=>span(t,...SEG[k]);
const CHAP=[['Start line','start',0],['Track','track',.02],['Mountain','mount',.05],['Marathon','road',.02],['Sprint','race',.05],['Two hours','pace',.05],['Finish','finish',1]];
$('#sources ul').innerHTML=SOURCES.map(([t,u])=>`<li><a href="${u}" target="_blank" rel="noopener">${t}</a></li>`).join('');
const cards=CARDS.map(c=>{const e=document.createElement('section');e.className='card '+c.side;e.innerHTML=`<h2${c.big.length>7?' class="long"':''}>${c.big}</h2><h3>${c.h}</h3><p>${c.p}</p>`;$('#cards').append(e);const m=at(c.seg,c.at);return{e,c,a:m-.62,b:m+(c.len||.62)}});
$('#src').onclick=e=>{e.preventDefault();$('#sources').showModal()};
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches||Q.has('calm');let gl;
if(!calm)try{gl=new T.WebGLRenderer({canvas:$('#view'),antialias:true,powerPreference:'high-performance'})}catch(e){}
if(!gl){document.documentElement.classList.add('calm');$('#end').classList.remove('away');$('#again').onclick=()=>scrollTo(0,0)}else run().catch(e=>{console.error(e);document.documentElement.classList.add('calm');$('#end').classList.remove('away')});

async function run(){
gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFSoftShadowMap;gl.toneMapping=T.ACESFilmicToneMapping;gl.toneMappingExposure=1.05;
history.scrollRestoration='manual';$('#track').style.height=(TOTAL+1)*100+'vh';
await Promise.all([S.loadPeople(),...['condensed','extra-condensed','normal'].map(s=>document.fonts.load(s+' 800 40px Anybody'))]);S.initEnv(gl);S.initCrowd(gl);
// ?only=mountain loads a single scene (for building and testing)
const names=Q.has('only')?[Q.get('only')]:['track','mountain','marathon','sprint'],scenes={};
const load=async n=>{const m=await import(`./scenes/${n}.js`),s=await m.default(S);s.cam.updateProjectionMatrix();scenes[n]=s;size();gl.compile(s.scene,s.cam);warm(s);return s};
// draw everything once in a corner while the visitor is still reading the title, so nothing has to be sent to the graphics card mid-run
const warm=s=>{const was=[];s.scene.traverse(o=>{if(o.isMesh||o.isSprite||o.isPoints||o.isLine){was.push([o,o.visible,o.frustumCulled]);o.visible=true;o.frustumCulled=false}});gl.setViewport(0,0,8,8);gl.render(s.scene,s.cam);gl.setViewport(0,0,vw,vh);for(const[o,v,c]of was){o.visible=v;o.frustumCulled=c}};
let vw=0,vh=0,lastScene;const sharp={};function size(){vw=innerWidth;vh=innerHeight;gl.setPixelRatio(Math.min(devicePixelRatio,phone()?1.6:1.5)*(sharp[lastScene]||1));gl.setSize(vw,vh,false);for(const n in scenes){const s=scenes[n];s.cam.aspect=vw/vh;s.resize?.(vw,vh)}}
await load(names[0]);
let cur=scrollY/innerHeight,vel=0,last=performance.now(),launch=0,steps=0,slow=0,frames=0,done=false;
if(Q.has('at')){const[k,u]=Q.get('at').split(',');window.__t=at(k,+u)}
const css=(q,p,v)=>{const e=$(q);if(e['_'+p]!==v){e['_'+p]=v;e.style[p]=v}};
const f={dt:0,time:0,t:0,rush:0,launch:0,u:{},phone:phone(),sound:snd,aspect:1,clockDone:false,
 veil(c,a){css('#veil','background',c);css('#veil','opacity',a)},tired(a){css('#tired','opacity',a)},
 clock(txt){css('#clock','opacity',txt==null?0:1);if(txt!=null&&$('#clock b').textContent!==txt)$('#clock b').textContent=txt},
 // call every frame with the stride phase: plays a footstep each time a foot lands
 steps(p,soft=1){const k=Math.floor(p*2);if(k!==steps){steps=k;if(vel>.02||f.auto)snd.step(soft)}},auto:false};
function frame(now){const dt=Math.min(.05,(now-last)/1000);last=now;const tgt=window.__t??scrollY/innerHeight,old=cur;cur=window.__t!=null?tgt:cur+(tgt-cur)*(1-Math.exp(-dt*5.5));if(Math.abs(tgt-cur)<.0004)cur=tgt;vel=lerp(vel,Math.abs(cur-old)/Math.max(dt,.004),.12);
 const t=cur;let part=PARTS[PARTS.length-1][0];for(const[k]of PARTS)if(t<SEG[k][1]){part=k;break}const name=OWN[part],s=scenes[name];
 f.dt=dt;f.time=now/1000;f.t=t;f.rush=clamp(vel/1.6);f.launch=launch;f.phone=phone();f.aspect=vw/vh;f.part=part;f.auto=false;for(const[k]of PARTS)f.u[k]=U(k,t);
 f.veil('#000',0);f.tired(0);f.clock(null);
 if(s){if(lastScene!==name){const a=sharp[lastScene]||1;lastScene=name;slow=16;frames=0;if((sharp[name]||1)!==a)size();s.enter?.(f)}s.update(f);s.cam.updateProjectionMatrix();gl.render(s.scene,s.cam);window.__stats={calls:gl.info.render.calls,tris:gl.info.render.triangles}}else f.veil('#060708',1);
 // keep it smooth on weak graphics: each scene lowers its own resolution, one step at a time and never below 3/4 (phones 6/10)
 if(window.__t==null&&done&&dt>0){slow=lerp(slow||16,Math.min(dt*1000,34),.03);if(++frames>70&&slow>19&&(sharp[name]||1)>(phone()?.62:.78)){sharp[name]=(sharp[name]||1)*.9;frames=0;slow=16;size()}}
 ui(t);requestAnimationFrame(frame)}
const segs=CHAP.map(([n,k,u])=>{const b=document.createElement('button');b.innerHTML=`<span>${n}</span>`;b.setAttribute('aria-label',n);b.onclick=()=>goto(at(k,u),0);$('#lane').append(b);return b}),ST=CHAP.map(([,k])=>at(k,0));ST.push(TOTAL);
function ui(t){for(const c of cards){const w=(t-c.a)/(c.b-c.a),e=c.e;if(w<=0||w>=1||(c.c.after&&!f.clockDone)){if(c.on){e.style.visibility='hidden';c.on=false}continue}if(!c.on){e.style.visibility='visible';c.on=true}
  const i=1-Math.pow(1-span(w,0,.26),3),o=Math.pow(span(w,.80,1),2),d=c.c.side==='l'?1:-1;e.style.transform=phone()?`translateY(${(1-i)*60-o*50}px)`:`translate(${d*((1-i)*24-o*30)}vw,-50%) scale(${lerp(.5,1,i)+o*.3})`;e.style.opacity=Math.min(1,span(w,.02,.16))*(1-span(w,.86,1))}
 let sh=0,sd='l';for(const c of cards)if(c.on){const o=+c.e.style.opacity;if(o>sh){sh=o;sd=c.c.side}}css('#shade','opacity',sh);S.ui.card=sh;if(sh)css('#shade','background',phone()?'linear-gradient(to top,#060708e6 0%,#060708b8 34%,transparent 62%)':`linear-gradient(to ${sd==='l'?'right':'left'},#060708c9 0%,#06070899 24%,transparent 52%)`);
 $('#intro').classList.toggle('away',t>.14);const fin=U('finish',t);$('#end').classList.toggle('away',fin<.7);const hid=phone()&&(t<.14||fin>.7);css('#lane','opacity',hid?0:1);css('#lane','visibility',hid?'hidden':'visible');segs.forEach((b,i)=>b.style.setProperty('--f',span(t,ST[i],ST[i+1])))}
let auto=0;for(const e of['wheel','touchstart','keydown'])addEventListener(e,()=>{auto=0},{passive:true});
function goto(t,ms){if(!ms){scrollTo(0,t*innerHeight);return}const a=scrollY,b=t*innerHeight,t0=performance.now(),id=auto=t0||1;const g=n=>{if(auto!==id)return;const u=clamp((n-t0)/ms);scrollTo(0,lerp(a,b,u<.5?2*u*u:1-2*(1-u)**2));if(u<1)requestAnimationFrame(g)};requestAnimationFrame(g)}
const sound=v=>{snd.enable(v);$('#sound').setAttribute('aria-pressed',v);$('#sound span').textContent=v?'Sound on':'Sound off'};
$('#sound').onclick=()=>sound(!snd.on);$('#start').onclick=()=>{sound(true);launch=1;snd.gun();goto(at('track',.13),4200)};$('#again').onclick=()=>{cur=0;scrollTo(0,0);launch=0;f.clockDone=false;for(const n in scenes)scenes[n].reset?.()};
addEventListener('resize',size);window.__seg={SEG,at};window.__gl=gl;window.__scenes=scenes;window.__sharp=sharp;requestAnimationFrame(frame);document.documentElement.dataset.ready=1;
for(const n of names.slice(1)){await new Promise(r=>setTimeout(r,60));await load(n)}done=true;document.documentElement.dataset.all=1}
