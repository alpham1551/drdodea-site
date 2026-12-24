import{createView}from'./view.js';import{createEyes}from'./eyes.js';import*as snd from'./sound.js';import*as words from'./quote.js';
const $=s=>document.querySelector(s),Q=new URLSearchParams(location.search),B=document.body,RAD=Math.PI/180,touch=matchMedia('(pointer:coarse)').matches,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const V=createView($('#view'),{mobile:touch,still:Q.has('still')}),MAX=[65*RAD,30*RAD],n=v=>new Promise(r=>setTimeout(r,v));
const HOLD=Q.has('fast')?560:2000; // each moment stays for two seconds before a blink can end it
let lost=false,lock=null,state='loading',i=0,cam=false,count=0,shut=false,want=null,busy=false,shutAt=0,openAt=0,gateUntil=0,going=false,ty=0,tp=0,drag=null,hintT=0,run=0;
const go=s=>{state=s;B.dataset.state=s},hint=(t,ms=5200)=>{const h=$('#hint');clearTimeout(hintT);if(t)h.textContent=t;h.classList.toggle('on',!!t);if(t&&ms)hintT=setTimeout(()=>h.classList.remove('on'),ms)};
if(!V){go('menu');$('.lead').textContent='This browser cannot draw the beach. Please try the latest Chrome, Edge, Firefox or Safari.';$('ol').remove();$('.go').remove();throw Error('no webgl2')}

/* ---- the blink: lids fall fast, the world changes in the dark, lids lift slowly from blur to sharp ---- */
let lidFrom=0,lidTo=0,lidT=-9e9,lidD=1;const ease=u=>1-Math.pow(1-u,3);
const lids=(to,d)=>{lidFrom=V.st.lid;lidTo=to;lidT=performance.now();lidD=d};
function close(){ // eyes went down
 if(shut||going)return;const t=performance.now();
 if(state==='check'){if(t<gateUntil)return;shut=true;shutAt=t;lids(1,75);snd.eyelid(true);count++;[...$('#dots').children].forEach((d,k)=>d.classList.toggle('on',k<count));if(count>=3)change(()=>begin());return}
 if(state==='play'){if(t<gateUntil||busy)return;shut=true;shutAt=t;lids(1,75);snd.eyelid(true);hint('');change(i<11?()=>enter(i+1):()=>quote());return}
 if((state==='quote'||state==='dark')&&t>=gateUntil&&!busy){shut=true;shutAt=t;change(state==='quote'?()=>{go('dark');V.st.dark=1;setTimeout(()=>state!=='quote'&&words.stop(),300);snd.musicOff(.5);snd.quiet(2);gateUntil=performance.now()+1100}:()=>home());}}
function change(f){busy=true;const r=run;(async()=>{await n(85);try{if(r===run)await f()}finally{busy=false;lift()}})()}
function open(){if(!shut)return;shut=false;lift()}
function lift(){if(shut||busy)return;const w=130-(performance.now()-shutAt);if(w>0){setTimeout(lift,w);return}if(V.st.lid<=0&&lidTo===0)return;openAt=performance.now();lids(0,calm?300:780);snd.eyelid(false);if(state==='play'||state==='check')gateUntil=openAt+(state==='check'?420:HOLD)}
const pulse=()=>{if(state==='check')return;close();setTimeout(open,140)}; // space or a tap stands in for the eyes

// keep a phone's screen on while nobody touches it
const awake=async v=>{try{if(v)lock=await navigator.wakeLock.request('screen');else{lock?.release();lock=null}}catch{}};
async function begin(){awake(true);$('#check').hidden=true;go('play');await enter(0);snd.musicOn();hint(cam?(touch?'Drag to look around':'Move your mouse to look around'):(touch?'Tap to blink, drag to look around':'Space or click to blink, move to look around'))}
async function enter(k){i=k;await V.show(k);snd.scene(k);if(k<11)setTimeout(()=>V.prepare(k+1),60);if(k===9)words.ready()}
async function quote(){V.st.dark=1;words.play();go('quote');snd.quiet(1);gateUntil=performance.now()+(Q.has('fast')?900:5200)}
async function home(){going=true;run++;words.stop();shut=false;lost=false;awake(false);eyes.stop();cam=false;count=0;hint('');await V.show(0);V.st.dark=0;ty=tp=0;V.st.yaw=V.st.pitch=0;snd.scene(0);snd.musicOff(.6);go('menu');V.st.lid=1;lids(1,1);setTimeout(()=>V.prepare(1),900);$('#start').focus({preventScroll:true});going=false}

const eyes=createEyes({onclose:()=>{if(cam)close()},onopen:()=>{if(cam)open()},onface(ok){lost=!ok;if(!ok&&shut)open();if(state==='check'){if(ok)say('Blink three times','blink');else say('I can’t see your eyes. Face the camera, with light on your face','wait')}else if(state==='play'){if(!ok)hint(touch?'I can’t see your eyes. Tap to blink instead':'I can’t see your eyes. Press space to blink instead',0);else hint('')}}});
const say=(t,s)=>{$('#msg').textContent=t;B.dataset.check=s};
async function withCam(){snd.start();snd.scene(0);count=0;[...$('#dots').children].forEach(d=>d.classList.remove('on'));$('#check').hidden=false;go('check');say('Waking up the camera','wait');const r=++run;
 const slow=setTimeout(()=>{if(r===run&&state==='check'&&!cam)say('Getting ready to see your eyes. The first time takes a few seconds','wait')},3500);
 try{if(!await eyes.start()||r!==run)return;cam=true;gateUntil=performance.now()+500;say('Look at the screen','wait')}
 catch(e){if(r!==run)return;cam=false;eyes.stop();const k=e&&e.name;say(k==='NotAllowedError'||k==='SecurityError'?'The camera is blocked. You can allow it in the address bar, or play without it':k==='NotFoundError'?'No camera found. You can play without one':'The camera did not start. You can play without it','wait');$('#skip').focus()}
 finally{clearTimeout(slow)}}
function without(){snd.start();run++;cam=false;eyes.stop();shut=true;shutAt=performance.now();lids(1,200);snd.eyelid(true);change(async()=>{await n(140);await begin()});setTimeout(open,360)}
$('#start').onclick=withCam;$('#nocam').onclick=$('#skip').onclick=e=>{e.stopPropagation();without()};
$('#back').onclick=()=>going||home().then(()=>lids(0,300));
$('#mute').onclick=e=>{const v=$('#mute').getAttribute('aria-pressed')!=='true';$('#mute').setAttribute('aria-pressed',v);snd.mute(v);$('#mute').blur()};
V.onburst=(name,pan,k)=>state==='play'&&snd.event(name,pan,k); // what is seen is heard

/* ---- looking around: the mouse position is the gaze, or drag with a finger ---- */
const look=(x,y)=>{ty=Math.max(-MAX[0],Math.min(MAX[0],x));tp=Math.max(-MAX[1],Math.min(MAX[1],y))};
addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&!drag){const x=e.clientX/innerWidth*2-1,y=1-e.clientY/innerHeight*2,k=state==='play'?1:.12,c=v=>Math.sign(v)*Math.pow(Math.min(1,Math.abs(v)*1.04),1.15);look(c(x)*MAX[0]*k,c(y)*MAX[1]*k)}
 else if(drag&&drag.id===e.pointerId){const f=V.fov,k=2*Math.atan(f[0])/innerWidth*1.35;drag.far=Math.max(drag.far,Math.hypot(e.clientX-drag.x0,e.clientY-drag.y0));if(state==='play')look(ty-(e.clientX-drag.x)*k,tp+(e.clientY-drag.y)*k);drag.x=e.clientX;drag.y=e.clientY}});
$('#view').addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'){if((!cam||lost)&&e.button===0&&state!=='menu')pulse();return}if(drag)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,t:performance.now(),far:0};try{e.target.setPointerCapture(e.pointerId)}catch{}});
const up=e=>{if(!drag||drag.id!==e.pointerId)return;const tap=e.type==='pointerup'&&drag.far<12&&performance.now()-drag.t<350;drag=null;if(tap&&state!=='menu'&&(!cam||lost))pulse()};addEventListener('pointerup',up);addEventListener('pointercancel',up);
$('#quote').addEventListener('pointerup',e=>{if(!cam||lost)pulse()});
const keys=new Set;addEventListener('keydown',e=>{if(e.code==='Space'&&state!=='menu'&&state!=='check'&&!e.target.closest?.('button')){e.preventDefault();if(!e.repeat)close()}if(e.code.startsWith('Arrow')&&state==='play'){e.preventDefault();keys.add(e.code)}if(e.code==='Escape'&&state!=='menu'&&!busy&&!going)home().then(()=>lids(0,500))});
addEventListener('keyup',e=>{if(e.code==='Space')setTimeout(open,60);keys.delete(e.code)});addEventListener('blur',()=>{keys.clear();if(!cam)open()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&shut)open();if(!document.hidden&&(state==='play'||state==='check'))awake(true)});addEventListener('pageshow',e=>{if(e.persisted&&state!=='menu'&&!going)home().then(()=>lids(0,500))});addEventListener('pagehide',()=>eyes.stop());

/* ---- every frame ---- */
let last=0,slowN=0,fast=0,scale=1;const S=V.st;
function tick(now){const dt=Math.min(.05,(now-last)/1000||.016),raw=now-last;last=now;
 if(keys.size)look(ty+((keys.has('ArrowRight')?1:0)-(keys.has('ArrowLeft')?1:0))*dt*1.1,tp+((keys.has('ArrowUp')?1:0)-(keys.has('ArrowDown')?1:0))*dt*.8);
 const k=1-Math.exp(-dt*(touch?9:4.2));S.yaw+=(ty-S.yaw)*k;S.pitch+=(tp-S.pitch)*k;
 const u=Math.min(1,(now-lidT)/lidD);if(lidT>0)S.lid=lidFrom+(lidTo-lidFrom)*(lidTo?u*u*(3-2*u):ease(u));S.blur=lidTo?S.lid*.5:Math.pow(1-Math.min(1,(now-lidT)/(calm?300:1150)),1.6)*(lidT>0&&lidFrom>.05?1:0);
 // drop the picture size a little if this device cannot keep up
 if(raw>0&&raw<200&&state==='play'&&!Q.has('still')){if(raw>27)slowN++;else slowN=Math.max(0,slowN-.5);if(slowN>45&&scale>.55){scale*=.85;V.setScale(scale);slowN=0}}
 V.frame(now);requestAnimationFrame(tick)}
(async()=>{const first=+(Q.get('scene')||0);await V.show(first);V.frame(performance.now());requestAnimationFrame(tick);if(Q.has('last')){await words.ready();V.st.dark=1;words.play();go('quote')}else if(Q.has('look')){const[a,b]=Q.get('look').split(',').map(Number);go('play');ty=S.yaw=a*RAD;tp=S.pitch=b*RAD;i=first}else{go('menu');V.prepare(1);const L=()=>eyes.load().catch(()=>{});if(!navigator.connection?.saveData)setTimeout(L,1200)}B.dataset.ready=1})();
window.blink={V,get state(){return state},get i(){return i},close,open,pulse,get cam(){return cam},get scale(){return scale},eyes,snd};
