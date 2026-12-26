// The game: the clock, the prompts, hearts, misses, both endings. Universes only draw (see u/README.md); those not dressed yet use u/bare.js.
import W from'./words.js';import{focusAt,poseAt,missPose,MISS,KO,camAt,project,beats,clashes,events,contactAt,LAST,END}from'./moves.js';import{bare}from'./u/bare.js';import{clamp,lerp,smooth}from'./body.js';import*as snd from'./sound.js';
const $=i=>document.getElementById(i),c=$('c'),g=c.getContext('2d'),Q=new URLSearchParams(location.search),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
// darkest to brightest = the order of the last blow. Tints here are stand-ins, all light, so nothing flickers.
export const U=[{n:'15 Computer world',tint:'#dfe6ee',file:'computer'},{n:'14 Moon',tint:'#e2e2e2',file:'moon'},{n:'10 Rooftop',tint:'#dfe3f0',file:'rooftop'},{n:'11 Marionettes',tint:'#f0e2dc',file:'marionettes'},{n:'8 Stained glass',tint:'#e4ecdf',file:'glass'},{n:'5 Comic',tint:'#f3ebcf',file:'comic'},{n:'7 1930s cartoon',tint:'#e6e6e0',file:'cartoon'},{n:'9 Cut paper',tint:'#eee1ec',file:'paper'},{n:'4 Ink',tint:'#efeadd',file:'ink'},{n:'2 Notebook',tint:'#eef1f6',file:'notebook'}];
$('h').textContent=W.title;$('go').textContent=W.loading;
const only=Q.get('u');let got=0;const count=()=>$('go').textContent=W.loading+' '+Math.round(100*got/U.length/2)+'%';count();
await Promise.all(U.map(async o=>{o.x=bare(o);if(o.file&&!Q.has('bare')&&(!only||o.n.startsWith(only+' ')||Q.has('all')))try{o.x=await(await import(`./u/${o.file}.js`)).default(o)}catch(e){console.error(o.file,e);o.failed=1}got++;count()}));
const NOTE=9,RING=.42,SLOW=.33,HOLD=.3,LATE=.15,STOP=.07,FINAL=4;
let st,t,u,beat,hearts,uni,bag,clicked,stop,wipe,late,live=[],evi,shake,lost,real=0,camX=0,log=[],sp=1,taught=0,frozen=0,veil=0,open=0,left=1,runs=[],bad=-1,good=0;
// left = good clicks until the next switch, 1 to 4 (each length comes once in every four, so the pace stays mixed). The first click always switches.
// bad = the block that will fail because of a click without a ring; good = when clicking was last fine (a double tap is forgiven)
const FREE=.3,BN=beats.length,run=()=>{if(!runs.length){runs=[1,2,3,4];for(let i=3;i>0;i--){const j=Math.random()*(i+1)|0;[runs[i],runs[j]]=[runs[j],runs[i]]}}return runs.pop()};
// a universe this device cannot start is left out
const LIVE=U.map((o,i)=>!o.failed||i==NOTE?i:-1).filter(i=>i>=0);
const shuffle=()=>{const a=[...LIVE];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}if(a[0]==uni)a.push(a.shift());return a};
function reset(){st='start';t=0;u=0;beat=0;hearts=3;uni=only?U.findIndex(o=>o.n.startsWith(only+' ')):NOTE;bag=[];left=1;runs=[];bad=-1;good=0;clicked=0;stop=0;wipe=null;late=0;live=[];nxt=-1;evi=0;shake=0;lost=-9;camX=0;sp=1;frozen=0;for(const o of U)o.x.enter?.();log=[];card(W.title,W.how,W.start)}
function card(h,a,b){$('h').textContent=h;$('how').textContent=a;$('go').textContent=b;$('card').className=st=='fight'||st=='end'&&!hearts?'lesson':''}// white on a dimmed picture: a loss can end in any universe
const X_=p=>['blue','red'].flatMap(s=>[p[s].head[0],p[s].weapon.tip[0],p[s].ankleN[0],p[s].ankleF[0]]); // how wide the two of them are
let hums=-1;function hum(n){if(n==hums)return;U[hums]?.x.sound?.off?.(snd.kit);hums=n;U[n]?.x.sound?.on?.(snd.kit)} // background sound: one universe at a time, -1 = none
function press(){snd.wake();if(st=='start'){st='fight';good=real+.4;$('card').className='off';hum(uni);return}if(st=='end'&&u>.8){reset();st='fight';good=real+.4;$('card').className='off';hum(uni);return}
 if(st!='fight')return;const h=beats[beat];if(h&&t>=h.t-RING&&!clicked&&bad!=beat){clicked=1;good=real;taught=1;log.push([h.n,+(real-open).toFixed(2)]);if(frozen){frozen=0;$('card').className='lesson off'}}
 else if(taught&&real-good>FREE&&bad<beat){const b=beat+(clicked?1:0);if(b<BN){bad=b;wrong=real;snd.play('early',1,.2,X().sound)}}}
addEventListener('pointerdown',e=>{e.preventDefault();press()});addEventListener('keydown',e=>{if((e.code=='Space'||e.code=='Enter')&&!e.repeat){e.preventDefault();press()}});
const cam=()=>{const k=camAt(st=='fight'||st=='final'||st=='won'||st=='end'&&hearts?t:st=='start'?0:beats[beat].t);return{...k,x:k.x+camX}};
const X=()=>U[uni].x;
function clash(h){snd.play('clash',h.power,.3,X().sound);X().hit?.(h,scene(0,0));shake=.012*h.power;if(h.grind)snd.play('grind',1,h.hold,X().sound)}
const START=only?U.findIndex(o=>o.n.startsWith(only+' ')):NOTE;
let wrong=-9,nxt=-1; // the next universe is picked and woken while its ring is open, so the hit itself costs nothing
function pick(){let n;if(!bag.length)bag=shuffle();n=bag.shift();if(only&&!Q.has('all'))n=uni==START?NOTE==START?LIVE[0]:NOTE:START;return n}
function wake(){nxt=pick();U[nxt].x.enter?.()}
function change(h){if(nxt<0){nxt=pick();enter(nxt,h)}else U[nxt].x.hit?.(h,scene(0,0));hum(nxt);wipe={from:uni,u:0,c:h.c,n:0};uni=nxt;nxt=-1}
// warm-up: a universe that comes on screen first lives through the last half second, so cloth and hair already move
function enter(n,h){const x=U[n].x,L=.5;x.enter?.();if(x.warm)for(let d=L;d>0;d-=1/60)x.warm(scene(d,1/60));if(h)x.hit?.(h,scene(0,0))}
function fire(){while(evi<events.length&&events[evi].t<=t){const e=events[evi++];if(t-e.t>.2)continue;snd.play(e.k,e.v,e.d,X().sound);X().event?.(e,poseAt(e.t))}}
function step(dt){real+=dt;for(const n of live)U[n].x.tick?.(dt);shake*=Math.exp(-dt*14);veil=lerp(veil,frozen||st=='end'&&!hearts?1:0,1-Math.exp(-dt*12));if(wipe&&(wipe.u+=dt/(U[uni].x.time||.35))>=1)wipe=null;
 if(st=='fight'){if(frozen){if(Q.has('auto')&&real-open>.8)press();return}if(stop>0){stop-=dt;return}const h=beats[beat],ring=h&&t>=h.t-RING&&!clicked&&bad!=beat;
  // time slows while a ring is open and snaps back on the click; the very first ring stops everything
  if(ring&&open<0){open=real;if(nxt<0&&beat<BN-1&&left<=1)wake()}if(!ring)open=-1;sp=lerp(sp,ring?SLOW:1,1-Math.exp(-dt*(ring?22:30)));if(ring&&!taught&&!beat&&t>=h.t-HOLD){frozen=1;card(W.lesson,W.lessonHow,'');return}const real1=dt;dt*=sp;const x=clashes.find(k=>!k.n&&k.t>t&&k.t<=t+dt);if(x){clash(x);stop=.05}
  if(Q.has('auto')&&h&&t>h.t-.2&&!clicked&&beat&&bad!=beat&&!(Q.get('miss')||'').split(',').includes(''+h.n)){clicked=1;good=real}
  if(h&&t+dt>=h.t){t=h.t;fire();if(clicked){clicked=0;late=0;clash(h);beat++;if(beat==BN){hum(-1);st='final';u=0;wipe=null;return}if(--left<=0){left=run();change(h)}stop=STOP;t+=1e-4}
   else if((late+=real1)>LATE||bad==beat){bad=-1;late=0;hearts--;lost=real;snd.play('hurt',1,.3,X().sound);shake=.02;X().event?.({k:'hurt',s:'blue',v:1,t},poseAt(t));st=hearts?'miss':'ko';u=0;if(!hearts){}}return}t+=dt;if(nxt>=0)U[nxt].x.warm?.(scene(0,Math.max(dt,1e-3)));fire()}
 else if(st=='miss'){const h=beats[beat];u+=dt;if(u>=MISS){st='fight';u=0;good=real+.2;if(h.back){t=h.back;evi=events.findIndex(e=>e.t>t)}else{snd.play('clash',.45,.3,X().sound);X().hit?.({...h,power:.45},scene(0,0));beat++;stop=.04;t+=1e-4}}}
 else if(st=='ko'){const a=u;u+=dt;if(a<.6&&u>=.6){snd.play('fall',1,.3,X().sound);X().event?.({k:'fall',s:'blue',v:1,t},missPose(beats[beat],u,1))}const p=missPose(beats[beat],Math.min(u,KO),1);camX=lerp(camX,(Math.min(...X_(p))+Math.max(...X_(p)))/2-camAt(beats[beat].t).x,1-Math.exp(-dt*4));if(u>KO+.5){hum(-1);st='end';u=0;card(W.lost,'',W.again)}}
 else if(st=='final'){u+=dt/FINAL;t=LAST+.3*clamp(u)**1.4;fire();if(u>=1){st='won';uni=NOTE;u=0}}
 else if(st=='won'){t=Math.min(END-.1,t+dt);fire();if(t>=END-1.1){st='end';u=0;card(W.won,'',W.again)}}else if(st=='end'){u+=dt}}
// where both fighters are d seconds ago, whatever is going on
const at=d=>{if(st=='miss'||st=='ko'||st=='end'&&!hearts){const v=(st=='end'?KO:Math.min(u,KO))-d;return missPose(beats[beat],Math.max(0,v),st!='miss')}return poseAt(Math.max(0,t-d*(st=='final'?.3:sp||1)))};
const view={};
// everything a universe gets to draw one frame (README explains each field)
function scene(d=0,dt=0){const k=cam(),sh=calm?0:shake,T=Math.max(0,t-d),kk=d?camAt(T):k;const K={x:kk.x+Math.sin(real*95)*sh,y:kk.y+Math.cos(real*83)*sh,s:kk.s},f=st=='ko'||st=='end'&&!hearts?[k.x,1.1,0]:focusAt(T),pose=at(d);return{t:T,real,dt,st,calm,k:K,P:p=>project(p,K),focus:f,focusPx:project(f,K),pose,at:e=>at(d+e),view,hearts}}
function heart(x,y,r){g.beginPath();g.moveTo(x,y+r*.95);g.bezierCurveTo(x-r*1.7,y-r*.1,x-r*.95,y-r*1.25,x,y-r*.4);g.bezierCurveTo(x+r*.95,y-r*1.25,x+r*1.7,y-r*.1,x,y+r*.95);g.closePath()}
function sheet(x,W,H){const c=x.canvas;if(c.width!=W||c.height!=H){c.width=W;c.height=H;x.size?.(W,H,view)}return c}
function draw(dt=0){let w=innerWidth,h=innerHeight,dpr=Math.min(devicePixelRatio||1,2);dpr=Math.min(dpr,Math.sqrt(1920*1080/(w*h)));const cw=Math.round(w*dpr),ch=Math.round(h*dpr);if(c.width!=cw||c.height!=ch){c.width=cw;c.height=ch}
 const z=Math.min(w/1100,h/900),ox=w/2-800*z,oy=h/2-450*z,x0=-ox/z,x1=(w-ox)/z,y1=(h-oy)/z,m=dpr*z;Object.assign(view,{W:cw,H:ch,m,ox:ox*dpr,oy:oy*dpr,x0,x1,y0:-oy/z,y1});
 let i=uni,j=-1,v=0,by=null;if(st=='final'){const N=LIVE.length,f=clamp(u)*N,n=Math.min(N-1,f|0);i=LIVE[n];if(n<N-1){v=smooth(clamp((f-n-.45)/.55));if(v>0)j=LIVE[n+1]}}else if(wipe){i=wipe.from;j=uni;v=wipe.u;by=U[uni].x}
 const now=j<0?[i]:[i,j];if(st=='final')for(const n of now)if(!live.includes(n))U[n].x.enter?.();live=now;const S=scene(0,dt);const turn=wipe&&j>=0&&wipe.n++>1?now[wipe.n%2]:-1;for(const n of now){sheet(U[n].x,cw,ch);if(turn<0||turn==n)U[n].x.frame(S)}
 g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;if(j<0)g.drawImage(U[i].x.canvas,0,0);else if(by?.into){const p=project(wipe.c,S.k);g.save();by.into(g,U[i].x.canvas,U[j].x.canvas,v,{...S,px:[p[0]*m+view.ox,p[1]*m+view.oy]});g.restore()}else{g.drawImage(U[i].x.canvas,0,0);g.globalAlpha=v;g.drawImage(U[j].x.canvas,0,0);g.globalAlpha=1}
 g.setTransform(m,0,0,m,ox*dpr,oy*dpr);
 if(veil>.01){g.fillStyle=`rgba(12,15,24,${.62*veil})`;g.fillRect(x0,-2000,x1-x0,6000)}
 const H=beats[beat];if(st=='fight'&&H&&bad==beat){const a=project(H.c,camAt(H.t)),q=clamp((real-wrong)/.12),r=26*(1.6-.6*q);for(const[col,e]of[['#14161c',20],['#ff3b30',12]]){g.strokeStyle=col;g.lineWidth=e;g.lineCap='round';g.beginPath();g.moveTo(a[0]-r,a[1]-r);g.lineTo(a[0]+r,a[1]+r);g.moveTo(a[0]+r,a[1]-r);g.lineTo(a[0]-r,a[1]+r);g.stroke()}}
 else if(st=='fight'&&H&&t>=H.t-RING){const a=project(H.c,camAt(H.t)),f=clamp((H.t-t)/RING),r=34+(clicked?0:f*120+(frozen?Math.sin(real*6)*9:0));const ring=(R,W)=>{for(const[col,e]of[['#14161c',W+6],['#fff',W]]){g.strokeStyle=col;g.lineWidth=e;g.beginPath();g.arc(...a,R,0,7);g.stroke()}};ring(34,clicked?16:5);if(!clicked)ring(r,11)}
 if(st!='start')for(let n=0;n<3;n++){const x=x0+58+n*62,y=(-oy/z)+58,gone=n>=hearts,a=real-lost,pop=n==hearts&&a<.45?1+a*1.6:1;if(U[uni].x.heart){U[uni].x.heart(g,x,y,22,!gone,n==hearts&&a<.45?a/.45:-1,n);continue}heart(x,y,22*pop);if(!gone||pop>1){g.globalAlpha=gone?1-a/.45:1;g.fillStyle='#1b5cff';g.fill();g.globalAlpha=1}if(gone)heart(x,y,22);g.lineWidth=4;g.strokeStyle='#14161c';g.globalAlpha=gone?.35:1;g.stroke();g.globalAlpha=1}}
const soon=()=>new Promise(r=>setTimeout(r,0));reset();$('go').textContent='';count();draw();st='fight';for(const n of LIVE){await soon();uni=n;t=6.9;enter(n,clashes[4]);wipe=null;draw(1/60);wipe={from:LIVE[0],u:.4,c:[0,2,0],n:0};draw(1/60);got++;count()}reset();draw();let last=0;const loop=n=>{const dt=Math.min(.05,(n-last)/1000||0);last=n;step(dt*(+Q.get('speed')||1));draw(dt);requestAnimationFrame(loop)};
// tests: jump to a moment (cloth warmed up), or into the middle of a way in
function still(id,T,{v,from=8,mu,ko}={}){const n=U.findIndex(o=>o.n.startsWith(id+' '));reset();$('card').style.display='none';st='fight';taught=1;t=T;uni=n;beat=beats.findIndex(b=>b.t>T+1e-3);if(beat<0)beat=BN;const h=clashes.find(q=>T>=q.t-1e-3&&T-q.t<.4);if(mu!=null){st=ko?'ko':'miss';beat=beats.findIndex(b=>Math.abs(b.t-T)<.01);u=mu;if(ko)hearts=0}real+=5;enter(n);if(h&&mu==null){const T1=t;t=h.t;X().hit?.(h,scene(0,0));t=T1;for(let d=0;d<T-h.t;d+=1/60)X().tick?.(1/60)}if(v!=null)wipe={from:from,u:v,c:(h||beats[Math.min(BN-1,beat)]).c};draw(1/60)}
window.__f={still,U,get s(){return{st,t,u,beat,hearts,uni:U[uni].n,log,clicked,bad}},press,step,draw};if(!Q.has('hand'))requestAnimationFrame(loop);window.READY=1;
