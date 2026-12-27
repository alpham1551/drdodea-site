import{createView}from'./view.js';import{createEyes}from'./eyes.js';import*as snd from'./sound.js';import*as words from'./quote.js';
const $=s=>document.querySelector(s),Q=new URLSearchParams(location.search),B=document.body,RAD=Math.PI/180,touch=matchMedia('(pointer:coarse)').matches,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const V=createView($('#view'),{mobile:touch,still:Q.has('still')}),MAX=[65*RAD,30*RAD],n=v=>new Promise(r=>setTimeout(r,v));
const HOLD=Q.has('fast')?560:2000; // each moment stays for two seconds before a blink can end it
let lost=false,lock=null,state='loading',i=0,cam=false,shut=false,want=null,busy=false,shutAt=0,openAt=0,gateUntil=0,going=false,ty=0,tp=0,les=null,drag=null,hintT=0,run=0;
const go=s=>{state=s;B.dataset.state=s},hint=(t,ms=5200)=>{const h=$('#hint');clearTimeout(hintT);if(t)h.textContent=t;h.classList.toggle('on',!!t);if(t&&ms)hintT=setTimeout(()=>h.classList.remove('on'),ms)};
if(!V){go('menu');$('.lead').textContent=WORDS.menu.noGraphics;$('ol').remove();$('.go').remove();throw Error('no webgl2')}

/* ---- the blink: lids fall fast, the world changes in the dark, lids lift slowly from blur to sharp ---- */
let lidFrom=0,lidTo=0,lidT=-9e9,lidD=1;const ease=u=>1-Math.pow(1-u,3);
const lids=(to,d)=>{lidFrom=V.st.lid;lidTo=to;lidT=performance.now();lidD=d};
function close(){ // eyes went down
 if(shut||going)return;const t=performance.now();
 if(state==='check'){const last=les?.step==='ready';if(!last&&les?.step!=='ask'||t<gateUntil)return;shut=true;shutAt=t;lids(1,75);snd.eyelid(true);$('#card').classList.add('closed');if(last){practised=true;change(()=>begin())}else les.step='shut';return}
 if(state==='play'){if(t<gateUntil||busy)return;shut=true;shutAt=t;lids(1,75);snd.eyelid(true);hint('');change(i<11?()=>enter(i+1):()=>quote());return}
 if((state==='quote'||state==='dark')&&t>=gateUntil&&!busy){shut=true;shutAt=t;change(state==='quote'?()=>{go('dark');V.st.dark=1;setTimeout(()=>state!=='quote'&&words.stop(),300);snd.musicOff(.5);snd.quiet(2);gateUntil=performance.now()+1100}:()=>home());}}
function change(f){busy=true;const r=run;(async()=>{await n(85);try{if(r===run)await f()}finally{busy=false;lift()}})()}
function open(){if(!shut)return;shut=false;lift()}
function lift(){if(shut||busy)return;const w=130-(performance.now()-shutAt);if(w>0){setTimeout(lift,w);return}if(V.st.lid<=0&&lidTo===0)return;openAt=performance.now();lids(0,calm?300:780);snd.eyelid(false);if(state==='play')gateUntil=openAt+HOLD;if(les?.step==='shut')counted()}
const pulse=()=>{close();setTimeout(open,140)}; // space or a tap stands in for the eyes

// keep a phone's screen on while nobody touches it
const awake=async v=>{try{if(v)lock=await navigator.wakeLock.request('screen');else{lock?.release();lock=null}}catch{}};
async function begin(){awake(true);les=null;$('#check').hidden=true;ty=tp=S.yaw=S.pitch=0;go('play');await enter(0);snd.musicOn();hint(cam?(touch?WORDS.hints.cameraPhone:WORDS.hints.camera):(touch?WORDS.hints.noCameraPhone:WORDS.hints.noCamera))}
async function enter(k){i=k;await V.show(k);snd.scene(k);if(k<11)setTimeout(()=>V.prepare(k+1),60);if(k===9)words.ready()}
async function quote(){V.st.dark=1;words.play();go('quote');snd.quiet(1);gateUntil=performance.now()+(Q.has('fast')?900:5200)}
async function home(){going=true;run++;words.stop();shut=false;lost=false;awake(false);eyes.stop();cam=false;les=null;hint('');await V.show(0);V.st.dark=0;ty=tp=0;V.st.yaw=V.st.pitch=0;snd.scene(0);snd.musicOff(.6);go('menu');V.st.lid=1;lids(1,1);setTimeout(()=>V.prepare(1),900);$('#start').focus({preventScroll:true});going=false}

const eyes=createEyes({onclose:()=>{if(cam)close()},onopen:()=>{if(cam)open()},onface(ok){lost=!ok;if(!ok&&shut)open();if(state==='check')draw();else if(state==='play'){if(!ok)hint(touch?WORDS.hints.lostEyesPhone:WORDS.hints.lostEyes,0);else hint('')}}});

/* ---- the practice: look around, see a blink, make two of them. Nothing here moves the year on ----
   steps: wake (camera) > look > looked > demo > ask > shut > yes > ask > shut > yes > rule > ready. It comes back every time the page is opened, not on a second game in the same visit. For tests: ?lesson=1 always, ?lesson=0 never */
let practised=false;
const taught=()=>Q.get('lesson')==='0'||Q.get('lesson')!=='1'&&practised;
const say=(s,t,more='')=>{B.dataset.check=s;$('#msg').textContent=t;$('#more').textContent=more},later=(ms,f)=>{const L=les;setTimeout(()=>{if(les===L&&L)f()},ms)};
function draw(){if(!les||les.step==='wake')return;const W=WORDS.lesson,s=les.step,by=(c,p,t)=>cam?c:touch?t:p;
 $('#skip').textContent=cam?WORDS.menu.noCamera:W.skip;$('#pass').hidden=!cam||s==='ready';$('#card').classList.toggle('closed',s==='shut'||!!les.closed);
 if(cam&&lost&&(s==='ask'||s==='ready'))return say('wait',WORDS.camera.noEyes);
 if(s==='look')say(s,W.look,touch?W.lookHowPhone:W.lookHow);else if(s==='looked')say(s,W.looked);
 else if(s==='demo')say(s,W.demo,W.demoHow);
 else if(s==='ask')say(s,les.got?W.again:by(W.blink,W.press,W.tap),by(W.blinkHow,W.pressHow,W.tapHow));
 else if(s==='yes')say(s,les.got>1?W.yesAgain:W.yes,W.yesHow);
 else if(s==='rule')say(s,W.rule,W.ruleHow);else if(s==='ready')say(s,by(W.ready,W.readyPress,W.readyTap))}
const step=s=>{les.step=s;draw()};
function lesson(from){les={step:from,got:0,left:false,right:false};for(const a of $('#ways').children)a.classList.remove('on');$('#check').hidden=false;go('check');if(from==='demo')demo();else step(from)}
function looked(){const[a,b]=$('#ways').children;if(S.yaw<-18*RAD)les.left=true;if(S.yaw>18*RAD)les.right=true;const[l,r]=touch?[les.right,les.left]:[les.left,les.right];/* a finger pulls the picture: dragging left looks right, and the arrows show the finger */a.classList.toggle('on',l);b.classList.toggle('on',r);if(les.left&&les.right){step('looked');snd.yes();later(1500,demo)}}
function demo(){step('demo');later(1300,()=>{les.closed=true;draw();lids(1,160);snd.eyelid(true);later(420,()=>{les.closed=false;draw();lids(0,calm?300:780);snd.eyelid(false);later(1300,()=>{gateUntil=0;step('ask')})})})}
function counted(){les.got++;step('yes');snd.yes();later(2400,()=>{if(les.got<2)step('ask');else{step('rule');later(5200,()=>step('ready'))}})}

async function withCam(){snd.start();snd.scene(0);lost=false;les={step:'wake'};$('#pass').hidden=true;$('#skip').textContent=WORDS.menu.noCamera;$('#check').hidden=false;go('check');say('wait',WORDS.camera.waking);const r=++run;
 const slow=setTimeout(()=>{if(r===run&&state==='check'&&!cam)say('wait',WORDS.camera.slow)},3500);
 try{if(!await eyes.start()||r!==run)return;cam=true;gateUntil=performance.now()+1200;lesson(taught()?'ready':'look')}
 catch(e){if(r!==run)return;cam=false;eyes.stop();const k=e&&e.name;say('wait',k==='NotAllowedError'||k==='SecurityError'?WORDS.camera.blocked:k==='NotFoundError'?WORDS.camera.notFound:WORDS.camera.failed);$('#skip').focus()}
 finally{clearTimeout(slow)}}
// without the camera: a press or a tap is the blink, so that gets its own practice; the same button then skips it
function without(){const was=les;if(!taught()&&(!was||cam||was.step==='wake')){snd.start();snd.scene(0);run++;cam=lost=false;eyes.stop();if(shut)open();if(lidTo)lids(0,300);lesson(was&&!['wake','look'].includes(was.step)?'demo':'look');return}
 practised=true;snd.start();run++;cam=false;les=null;eyes.stop();shut=true;shutAt=performance.now();lids(1,200);snd.eyelid(true);change(async()=>{await n(140);await begin()});setTimeout(open,360)}
$('#start').onclick=withCam;$('#nocam').onclick=$('#skip').onclick=e=>{e.stopPropagation();without()};
// with the camera: skip the practice, straight to "Blink to begin"
$('#pass').onclick=e=>{e.stopPropagation();if(shut)open();if(lidTo)lids(0,300);gateUntil=performance.now()+600;lesson('ready')};
$('#back').onclick=()=>going||home().then(()=>lids(0,300));
$('#mute').onclick=e=>{const v=$('#mute').getAttribute('aria-pressed')!=='true';$('#mute').setAttribute('aria-pressed',v);snd.mute(v);$('#mute').blur()};
V.onburst=(name,pan,k)=>state==='play'&&snd.event(name,pan,k); // what is seen is heard

/* ---- looking around: the mouse position is the gaze, or drag with a finger ---- */
const look=(x,y)=>{ty=Math.max(-MAX[0],Math.min(MAX[0],x));tp=Math.max(-MAX[1],Math.min(MAX[1],y))};
addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&!drag){const x=e.clientX/innerWidth*2-1,y=1-e.clientY/innerHeight*2,k=state==='play'||les?1:.12,c=v=>Math.sign(v)*Math.pow(Math.min(1,Math.abs(v)*1.04),1.15);look(c(x)*MAX[0]*k,c(y)*MAX[1]*k)}
 else if(drag&&drag.id===e.pointerId){const f=V.fov,k=2*Math.atan(f[0])/innerWidth*1.35;drag.far=Math.max(drag.far,Math.hypot(e.clientX-drag.x0,e.clientY-drag.y0));if(state==='play'||les)look(ty-(e.clientX-drag.x)*k,tp+(e.clientY-drag.y)*k);drag.x=e.clientX;drag.y=e.clientY}});
// eyes stand in only for eyes: in the practice with the camera a press does nothing, so that the card never says yes to a finger
const byHand=()=>state==='check'?!cam:!cam||lost;
// on the whole page, not on the picture: the picture lies behind the page and never feels a finger
addEventListener('pointerdown',e=>{if(state==='menu'||state==='loading'||e.target.closest?.('button,a'))return;if(e.pointerType==='mouse'){if(byHand()&&e.button===0)pulse();return}if(drag)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,t:performance.now(),far:0}});
const up=e=>{if(!drag||drag.id!==e.pointerId)return;const tap=e.type==='pointerup'&&drag.far<12&&performance.now()-drag.t<350;drag=null;if(tap&&state!=='menu'&&byHand())pulse()};addEventListener('pointerup',up);addEventListener('pointercancel',up);
const keys=new Set;addEventListener('keydown',e=>{if(e.code==='Space'&&state!=='menu'&&!(state==='check'&&cam)&&!e.target.closest?.('button')){e.preventDefault();if(!e.repeat)close()}if(e.code.startsWith('Arrow')&&(state==='play'||les)){e.preventDefault();keys.add(e.code)}if(e.code==='Escape'&&state!=='menu'&&!busy&&!going)home().then(()=>lids(0,500))});
addEventListener('keyup',e=>{if(e.code==='Space')setTimeout(open,60);keys.delete(e.code)});addEventListener('blur',()=>{keys.clear();if(!cam)open()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&shut)open();if(!document.hidden&&(state==='play'||state==='check'))awake(true)});addEventListener('pageshow',e=>{if(e.persisted&&state!=='menu'&&!going)home().then(()=>lids(0,500))});addEventListener('pagehide',()=>eyes.stop());

/* ---- every frame ---- */
let last=0,slowN=0,fast=0,scale=1;const S=V.st;
function tick(now){const dt=Math.min(.05,(now-last)/1000||.016),raw=now-last;last=now;
 if(keys.size)look(ty+((keys.has('ArrowRight')?1:0)-(keys.has('ArrowLeft')?1:0))*dt*1.1,tp+((keys.has('ArrowUp')?1:0)-(keys.has('ArrowDown')?1:0))*dt*.8);
 const k=1-Math.exp(-dt*(touch?9:4.2));S.yaw+=(ty-S.yaw)*k;S.pitch+=(tp-S.pitch)*k;if(les?.step==='look')looked();
 const u=Math.min(1,(now-lidT)/lidD);if(lidT>0)S.lid=lidFrom+(lidTo-lidFrom)*(lidTo?u*u*(3-2*u):ease(u));S.blur=lidTo?S.lid*.5:Math.pow(1-Math.min(1,(now-lidT)/(calm?300:1150)),1.6)*(lidT>0&&lidFrom>.05?1:0);
 // drop the picture size a little if this device cannot keep up
 if(raw>0&&raw<200&&state==='play'&&!Q.has('still')){if(raw>27)slowN++;else slowN=Math.max(0,slowN-.5);if(slowN>45&&scale>.55){scale*=.85;V.setScale(scale);slowN=0}}
 V.frame(now);requestAnimationFrame(tick)}
(async()=>{const first=+(Q.get('scene')||0);await V.show(first);V.frame(performance.now());requestAnimationFrame(tick);if(Q.has('last')){await words.ready();V.st.dark=1;words.play();go('quote')}else if(Q.has('look')){const[a,b]=Q.get('look').split(',').map(Number);go('play');ty=S.yaw=a*RAD;tp=S.pitch=b*RAD;i=first}else{go('menu');V.prepare(1);const L=()=>eyes.load().catch(()=>{});if(!navigator.connection?.saveData)setTimeout(L,1200)}B.dataset.ready=1})();
window.blink={V,get state(){return state},get i(){return i},close,open,pulse,get cam(){return cam},get step(){return les?.step},get scale(){return scale},eyes,snd};
