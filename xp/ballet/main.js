import{POSES,LAG,arc,flip,flat,unflat,weaken,strokes,skeleton}from'./dancer.js';import{draw,grain,spline,rng}from'./ink.js';import{SONGS,compose,CUT,END,BEATS,CHART,MOVES,PERFECT,WINDOW,grade,bodyAt,xAt,leap}from'./dance.js';
// for tests: ?song=swanLake (always that song), ?intro=1 (always the slow lesson), ?intro=0 (never)
const $=s=>document.querySelector(s),Q=new URLSearchParams(location.search),body=document.body,calm=matchMedia('(prefers-reduced-motion:reduce)').matches,lim=(v,a,b)=>Math.min(b,Math.max(a,v));
const cv=$('#stage'),g=cv.getContext('2d'),ink=document.createElement('canvas'),ig=ink.getContext('2d');let W,H,d,k,floor,cx,phone,tall;
// inside, the four controls keep the names W A S D; on screen they are always arrows
const TURN={W:0,D:90,S:180,A:270},DIR={W:'up',A:'left',S:'down',D:'right'},SAY=WORDS.play,arrow=q=>`<svg class="ar" viewBox="0 0 24 24" aria-hidden="true"><path transform="rotate(${TURN[q]} 12 12)" d="M12 21V3.5M4.8 10.7 12 3.5l7.2 7.2"/></svg>`;
for(const b of document.querySelectorAll('#keys button'))b.insertAdjacentHTML('afterbegin',arrow(b.dataset.k));
// ---- stage
function blob(seed,rx,ry){const r=rng(seed),P=Array.from({length:9},(_,i)=>{const a=i/9*6.283,q=.9+.22*r();return[Math.cos(a)*rx*q,Math.sin(a)*ry*q]}),L=spline([...P,P[0],P[1],P[2]],.05),n=L.length,p=new Path2D();L.forEach((q,i)=>i?p.lineTo(...q):p.moveTo(...q));return p}
const B1=blob(4,1,.92),B2=blob(9,1,.84);
function size(){W=innerWidth;H=innerHeight;d=Math.min(2,devicePixelRatio||1);for(const c of[cv,ink]){c.width=W*d;c.height=H*d}phone=W<=760&&H>W;tall=H>W&&W<=1100;layout()}
function layout(){const s=body.dataset.screen;if(tall&&s==='play'){floor=Math.min(H*.79,$('#keys').offsetTop-16);k=Math.min(H*.56/1010,W/1090,(floor-118)/1180)}else if(phone){k=Math.min(H*(s==='end'?.5:.44)/1010,W/1090);floor=H*(s==='end'?.82:.74);if(s==='start'){const i=$('#intro'),p=i.querySelector('p');floor=Math.min(floor,i.offsetTop+$('#how').offsetTop-12);k=Math.min(k,(floor-i.offsetTop-p.offsetTop-p.offsetHeight-8)/880)}}else{k=H*.74/1010;floor=H*.94}cx=phone?W/2:s==='play'?W*(tall||W>1200?.5:.45):W*(s==='end'?.64:.7);if(!view.k)Object.assign(view,{k,floor,cx})}
const view={};addEventListener('resize',size);
// ---- dancer. A dance clock runs along one continuous curve; the player's presses hold it back or let it go.
const mixf=(a,b,u)=>a.map((v,i)=>v+(b[i]-v)*u),soft=u=>u*u*(3-2*u),N=LAG.length;
const A={cur:flat(POSES.ready),vel:Array(N).fill(0),x:-150,xv:0,tau:0,push:0,weak:0,weakTo:0,shiver:0,bob:0,bobV:0,lastY:0,over:null,mode:'idle',to:null,loop:null,spins:[],airQ:[]};
const loopOf=L=>u=>{const n=L.length,q=((u%n)+n)%n,i=Math.floor(q);return mixf(L[i],L[(i+1)%n],soft(q-i))};
const IDLE=loopOf(['ready','rest2','ready','rest3'].map(n=>flat(POSES[n])));
function spinAt(u){let a=0,head=null;CHART.forEach((c,i)=>{if(!c.spin||!A.spins[i]||u<c.t)return;const n=CHART[i+1],D=n.t-c.t,t0=c.t+(c.late?D*.22:D*.06),t1=n.t-(c.late?D*.04:D*.10),q=lim((u-t0)/(t1-t0),0,1),e=q<.12?q*q/.24*1.136:q>.88?1-(1-q)**2/.24*1.136:.0682+(q-.12)*1.1363;a+=360*e*c.side;if(q>0&&q<1)head=e*360});return{a,head}}
function step(dt,now){let goal,gx;
 if(A.mode==='dance'){const t=song(),lead=.075,i=R.findIndex(r=>r.state==='wait'),gate=i<0?1e9:CHART[i].t+.045;A.push*=Math.exp(-dt*7);const want=Math.min(gate,t+lead+A.push),diff=want-A.tau;A.tau=Math.min(gate,A.tau+dt*lim(1+diff*8,0,2.2));
  goal=bodyAt(A.tau);gx=xAt(A.tau)[0]*(tall?.42:1.15);A.weak+=(A.weakTo-A.weak)*(1-Math.exp(-dt*11));A.weakTo*=Math.exp(-dt*1.5);if(A.weak>.02){const w=weaken(unflat(goal),A.weak);goal=mixf(goal,flat({...w,air:0}),1)}
  const c=CHART.find((c,j)=>c.run&&A.tau>c.t&&A.tau<CHART[j+1].t);A.patter=c?1:0;
  if(A.over){const u=(now-A.over.t)/A.over.d;if(u>=1)A.over=null;else goal=mixf(goal,A.over.v,A.over.k*soft(Math.min(1,u/.28))*soft(Math.min(1,(1-u)/.6)))}}
 else if(A.mode==='idle'){goal=IDLE(now/2.6);gx=phone?0:-20;A.patter=0}else{goal=A.to;gx=A.endX;A.patter=0}
 goal=arc(goal.slice());const n=Math.ceil(dt/.006),h=dt/n,sl=A.mode==='dance'?1:A.mode==='idle'?.3:.42;for(let s=0;s<n;s++){for(let i=0;i<N;i++){const w=LAG[i]*sl*1.25,z=.86;A.vel[i]+=(w*w*(goal[i]-A.cur[i])-2*z*w*A.vel[i])*h;A.cur[i]+=A.vel[i]*h}arc(A.cur,A.vel);A.xv+=(196*sl*(gx-A.x)-26*Math.sqrt(sl)*A.xv)*h;A.x+=A.xv*h}
 A.shiver*=Math.exp(-dt*3)}
// breath and small drifts sit on top of everything she does, larger when she is at rest
function alive(p,now){const r=A.mode==='dance'?.55:1,b=Math.sin(now*1.75),b2=Math.sin(now*1.75-.7),b3=Math.sin(now*1.75-1.4);p.breath=(b>0?b:b*.8)*r*(A.mode==='dance'?1.4:1);
 const arm=(J,s,ph)=>{const u=Math.sin(now*1.1+ph);J[0][1]+=.045*b*r;J[1][1]+=(.06*b2+.04*u)*r;J[1][0]+=s*.03*u*r;J[2][1]+=(.13*b3+.09*Math.sin(now*1.1+ph-.8))*r;J[2][2]+=.07*Math.sin(now*.9+ph)*r};arm(p.al,1,0);arm(p.ar,-1,1.3);
 p.pitch+=(-1.5*b+.6*Math.sin(now*.7))*r;p.roll+=1.3*Math.sin(now*.62)*r+A.shiver*Math.sin(now*19);p.tilt+=(1.8*b2+2*Math.sin(now*.53))*r;p.yaw+=2.6*Math.sin(now*.41)*r}
function pose(now){const p=unflat(A.cur);p.sup=lim(p.sup,0,1);p.air=0;p.head=lim(p.head*1.35,-1,1);
 if(A.mode==='dance'){const s=spinAt(A.tau);p.yaw+=s.a;Object.assign(p,leap(A.tau,i=>A.airQ[i]??1));if(s.head!=null){const q=s.head%360;p.head=(p.head<0?-1:1)*(q<150?1:q<215?.2:1);p.nape=1}
  if(A.patter){const f=now*46;for(const[L,s]of[[p.l,1],[p.r,-1]]){L[0][2]+=.07*s*Math.sin(f);L[1][2]-=.12*Math.max(0,s*Math.sin(f));L[0][0]+=.02*s*Math.cos(f)}}}
 else if(A.mode==='end'&&A.air)p.air=A.air+(calm?0:12*Math.sin(now*1.4));
 if(!calm)alive(p,now);else p.roll+=A.shiver*Math.sin(now*19);p.bob=lim(A.bob,-26,26);return p}
// ---- drawing
const petals=[];let pulse=0;
// only the area around her is copied, not the whole window
function boxOf(K,s){const P=[...K.l,...K.r,...K.al,...K.ar,K.sp(330),K.sp(0)].map(K.pr),X=P.map(p=>p[0]),Y=P.map(p=>p[1]),M=170,ox=view.cx*d,oy=view.floor*d,x=Math.max(0,Math.floor(ox+(Math.min(...X)-M)*s)),y=Math.max(0,Math.floor(oy-(Math.max(...Y)+M)*s));return[x,y,Math.min(ink.width,Math.ceil(ox+(Math.max(...X)+M)*s))-x,Math.min(ink.height,Math.ceil(oy-(Math.min(...Y)-M)*s))-y]}
function render(now,dt){for(const q of['k','floor','cx'])view[q]+=(({k,floor,cx})[q]-view[q])*(calm?1:1-Math.exp(-dt*7));const K=view.k,s=K*1010;
 g.setTransform(d,0,0,d,0,0);g.fillStyle='#f8f4ec';g.fillRect(0,0,W,H);const bl=(p,x,y,r,c)=>{g.save();g.translate(x,y);g.scale(r,r);g.fillStyle=c;g.fill(p);g.restore()};
 const pu=calm?0:pulse;bl(B1,view.cx+s*.12,view.floor-s*.62,s*.43*(1+.035*pu),'#ead9d3');bl(B2,view.cx-s*.2,view.floor-s*.27,s*.235*(1+.05*pu),'#fffefb');
 for(let i=petals.length-1;i>=0;i--){const q=petals[i],u=(now-q.t)/.8;if(u>=1){petals.splice(i,1);continue}g.strokeStyle='#a8483f';g.globalAlpha=(1-u)*.55;g.lineWidth=2.4*(1-u)+.4;g.beginPath();g.ellipse(view.cx+q.x*K,view.floor,(40+190*Math.sqrt(u))*K,(8+34*Math.sqrt(u))*K,0,0,7);g.stroke();g.globalAlpha=1}
 const seed=calm?1:Math.floor(now/.165)%4+1;ig.setTransform(1,0,0,1,0,0);ig.clearRect(0,0,ink.width,ink.height);ig.setTransform(d*K,0,0,-d*K,view.cx*d,view.floor*d);
 const p=pose(now),SK=skeleton(p,A.x),hy=SK.pr(SK.sp(20))[1];A.sk=SK;if(dt>0){const v=lim((hy-A.lastY)/dt,-900,900);A.lastY=hy;const sp=lim(Math.abs(A.vel[0])*.02,0,8);A.bobV+=((-v*.045+sp-A.bob)*260-A.bobV*17)*dt;A.bob+=A.bobV*dt}draw(ig,strokes(p,A.x),seed,calm?0:1);const bx=boxOf(SK,d*K);grain(ig,bx,seed,d);g.setTransform(1,0,0,1,0,0);if(bx[2]>0&&bx[3]>0)g.drawImage(ink,...bx,...bx);if(state==='end')notes(SK,now,seed)}
// ---- music
// saved lists of numbers that survive a reload; a browser that forbids saving still plays
const mem={},saved=(k,v)=>{if(v===undefined&&k in mem)return mem[k];try{if(v===undefined)return JSON.parse(localStorage.getItem(k));mem[k]=v;localStorage.setItem(k,JSON.stringify(v))}catch{}return null};
// shuffled bag of n: all come round before any repeats, and never the same one twice in a row
function draw1(name,n){let bag=saved(name+'-bag');bag=Array.isArray(bag)?bag.filter(i=>Number.isInteger(i)&&i>=0&&i<n):[];const last=saved(name+'-last');if(!bag.length){bag=Array.from({length:n},(_,i)=>i);for(let i=n-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[bag[i],bag[j]]=[bag[j],bag[i]]}if(bag.at(-1)===last)bag.reverse()}const i=bag.pop();saved(name+'-bag',bag);saved(name+'-last',i);return i}
let ac,srcNode,vol,state='start',tune;
// the drawn song waits in 'ballet-next' until it is really played, so opening the page again does not use one up
const byId=id=>SONGS.find(s=>s.id===id),nextTune=()=>{const s=byId(Q.get('song'))||SONGS[draw1('ballet-song',SONGS.length)];saved('ballet-next',s.id);return s};
const load=s=>s.data||=fetch(s.file).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).catch(e=>{s.data=null;throw e});
tune=byId(Q.get('song'))||byId(saved('ballet-next'))||nextTune();$('#song').textContent=WORDS.songs[tune.id].title;$('#by').textContent=WORDS.songs[tune.id].by;load(tune).then(()=>{const b=$('#play');b.disabled=false;b.textContent=WORDS.intro.play}).catch(()=>{$('#play').textContent=WORDS.intro.failed});
// the song clock: at audio time clk.at the song stands at clk.base. While the lesson slows time down, clk.hand is moved by hand instead.
const clk={at:0,base:0,min:-9,hand:null},lag=()=>Math.min(.25,ac.outputLatency||ac.baseLatency||0),song=()=>clk.hand??(ac?Math.max(clk.min,ac.currentTime-lag()-clk.at+clk.base):0);
function playFrom(pos,wait,min=-9){const at=ac.currentTime+wait;quiet();srcNode=ac.createBufferSource();srcNode.buffer=tune.buf;vol=ac.createGain();srcNode.connect(vol).connect(ac.destination);if(pos>CUT){vol.gain.setValueAtTime(0,at);vol.gain.linearRampToValueAtTime(1,at+.12)}srcNode.start(at,pos-CUT);Object.assign(clk,{at,base:pos,min,hand:null})}
function quiet(){if(srcNode){try{srcNode.stop()}catch{}srcNode.disconnect();srcNode=null}}
// ---- round
let R=[],stray=0,idx=0,held=null,pps=170;const els=[];
let next=null;
async function start(){if(state==='loading')return;const was=state;state='loading';ac||=new(window.AudioContext||window.webkitAudioContext)();await ac.resume();const old=tune;if(next)tune=next;
 // a song that is still downloading gets 1.5 s; then the last one plays again and the new one waits for the round after
 const w=tune,get=async()=>w.buf||=await ac.decodeAudioData((await load(w)).slice(0));try{await(old.buf&&tune!==old?Promise.race([get(),new Promise((_,no)=>setTimeout(no,1500))]):get())}catch{if(!old.buf){state=was;return}tune=old}
 if(tune!==old||!next||next===old)next=nextTune();load(next).catch(()=>{});compose(tune);playFrom(CUT,.9);teach=lessonDue()?{i:0,step:'wait'}:null;taught=!!teach;
 R=CHART.map(c=>({err:null,hold:c.to?0:null,state:'wait'}));stray=0;held=null;petals.length=0;Object.assign(A,{shiver:0,weak:0,weakTo:0,push:0,over:null,tau:CUT-.9,x:-150,spins:CHART.map(()=>true),airQ:CHART.map(()=>1)});$('#notesEnd').replaceChildren();screen('play');buildTrack();state='play';A.mode='dance'}
function screen(s){body.dataset.screen=s;layout()}
function buildTrack(){pps=phone?138:190;const N=$('#notes');N.replaceChildren();els.length=0;CHART.forEach((c,i)=>{const e=document.createElement('div');e.className='n';if(c.to){const h=document.createElement('i');h.style.width=(c.to-c.t)*pps+'px';e.append(h)}const b=document.createElement('b'),s=document.createElement('span');b.innerHTML=arrow(c.k);s.textContent=c.name;e.append(b,s);N.append(e);els.push(e)})}
let sayT=0;function say(t,col){const s=$('#say');s.textContent=t;s.style.color=col||'';s.style.opacity=1;sayT=performance.now()}
const WRONG={W:'releve2',A:'tendu',S:'plie',D:'pirouette'};
const downs=new Set();
function press(key){downs.add(key);$(`#keys [data-k=${key}]`)?.classList.add('on');if(state!=='play')return;if(teach&&teach.step!=='over'){lessonPress(key);return}if(held)return;const t=song(),i=R.findIndex(r=>r.state==='wait'),c=CHART[i];if(!c)return;const err=t-c.t,now=performance.now()/1e3;if(Math.abs(err)>WINDOW){stray++;return}
 // the wrong key: her body starts the move that key stands for, then has to catch up
 if(key!==c.k){if(err<-.12){stray++;return}lose(i,now,WRONG[key],.72,.55);say(SAY.wrong.replace('{arrow}',SAY.arrows[DIR[key]]));return}
 hit(i,key,err,t,now)}
function hit(i,key,err,t,now){const c=CHART[i],good=Math.abs(err)<=PERFECT,off=lim((Math.abs(err)-PERFECT)/(WINDOW-PERFECT),0,1),u=good?0:.3+.5*off;R[i].err=err;R[i].state=c.to?'hold':'done';els[i].classList.add('done');A.weakTo=u;if(good)A.weak*=.4;A.airQ[i]=1-.5*u;if(err<0)A.push=Math.min(.16,-err*.9);if(!good)A.shiver=1.5+4*off;
 if(good){petals.push({t:now,x:A.x});pulse=1;const r=$('.ring');r.classList.add('hit');setTimeout(()=>r.classList.remove('hit'),150);say(SAY.perfect,'#a8483f')}else say(err<0?SAY.early:SAY.late);if(c.to)held={i,key,from:Math.max(t,c.t)}}
function lose(i,now,p,k,d){R[i].state='miss';els[i].classList.add('miss');A.spins[i]=false;A.airQ[i]=.18;A.weakTo=.7;A.shiver=4;A.over={t:now,d,k,v:mixf(flat(CHART[i].side<0?flip(POSES[p]):POSES[p]),A.cur,0)}}
function release(key){downs.delete(key);$(`#keys [data-k=${key}]`)?.classList.remove('on');if(held&&held.key===key){if(teach?.step==='hold'&&song()<CHART[held.i].to-.15){lessonAgain();return}letGo(song())}}
function letGo(t){const c=CHART[held.i],r=R[held.i];r.hold=lim((Math.min(t,c.to)-held.from)/(c.to-c.t-.15),0,1);r.state='done';els[held.i].querySelector('i').style.opacity=.12;if(r.hold<.85){A.weakTo=.85;A.shiver=5;say(SAY.holdLonger)}else say(SAY.held,'#a8483f');held=null;if(teach?.step==='hold')lessonOver()}
function tick(t,now){let beat=0;for(const b of BEATS)if(t>=b&&t<b+.4)beat=1-(t-b)/.4;pulse=Math.max(pulse*.93,beat*.6);$('.ring').style.setProperty('--p',calm?1:1+.07*beat);const nx=R.findIndex(r=>r.state==='wait');
 CHART.forEach((c,i)=>{const r=R[i],x=(c.t-t)*pps,e=els[i];if(x>W+300&&e.style.opacity==='0')return;e.style.transform=`translate3d(${r.state==='hold'?0:x}px,0,0)`;e.classList.toggle('next',i===nx);e.classList.toggle('near',r.state==='wait'&&x<(phone?46:84));if(r.state==='hold')e.querySelector('i').style.transform=`scaleX(${lim((c.to-t)/(c.to-c.t),0,1)})`;e.style.opacity=x<-80&&!c.to||x<-400||x>W+200?0:1;
  if(r.state==='wait'&&t>c.t+WINDOW){lose(i,now,'stumble',.8,.6);say(SAY.missed)}});
 if(held&&t>=CHART[held.i].to)letGo(t);if(t>END)finish()}
// a different explanation every time: all ten come round before any repeats
const nextMove=()=>draw1('ballet',MOVES.length);
// the two presses of the lesson cannot go wrong, so they do not count
const score=()=>grade(taught?R.slice(2):R,stray);
function finish(){state='end';held=null;show(score().grade,nextMove())}
let move=null,shown=0;const tags=[];
function show(n,i){move=MOVES[i];const s=A.cur[0];A.mode='end';A.over=null;A.shiver=0;A.to=flat({...POSES[move.p],air:0});A.air=move.air||0;A.cur[0]=((s+180)%360+360)%360-180;const xs=move.a.length&&{arabesque2:70,developpe2:-70,fouette:-90,tendu:-50}[move.p]||0;A.endX=xs*(phone?.9:1);
 $('.move h2').textContent=move.name;$('.move p').textContent=move.text;$('.grade b').textContent=n;$('.word b').textContent=WORDS.grades[n-1];const box=$('#notesEnd');box.replaceChildren();tags.length=0;for(const[,t]of move.a){const e=document.createElement('p');e.textContent=t;box.append(e);tags.push(e)}shown=performance.now()/1e3;screen('end');setTimeout(()=>$('#again').focus({preventScroll:true}),500)}
// arrows: brushed like the dancer, from the note to the place to look at; they follow her as she breathes
function notes(K,now,seed){const side=v=>v==='L'?'l':'r',part=n=>{const J=K[side(n.at(-1))],b=n.slice(0,-1),mid=(a,b,u)=>a.map((v,i)=>v+(b[i]-v)*u);if(n==='head')return K.pr(K.sp(330));if(n==='chest')return K.pr(K.pt(165,move.p==='arabesque2'?180:move.p==='grandjete'?180:-60,.8));if(n==='back')return K.pr(K.pt(90,-90,.8));if(b==='hand')return K.pr(K[n==='handL'?'al':'ar'][3]);return K.pr({hip:mid(J[0],J[1],.12),thigh:mid(J[0],J[1],.5),knee:J[1],calf:mid(J[1],J[2],.35),ankle:J[2],heel:mid(J[2],J[3],.15),toe:J[3]}[b])};
 const s=view.k,ox=view.cx,oy=view.floor;move.a.forEach(([n,,lx,ly0,lp],i)=>{const e=tags[i];if(phone&&lp===null){e.style.opacity=0;return}const ly=phone?lp??ly0:ly0,u=lim((now-shown-.9-i*.35)/.5,0,1);e.style.opacity=u;const w=e.offsetWidth,h=e.offsetHeight,q=part(n),tx=ox+q[0]*s,ty=oy-q[1]*s,right=lx>0;let x=right?ox+(lx+A.endX*.5)*s:ox+(lx+A.endX*.5)*s-w,y=oy-ly*s-h/2;const M=phone?12:20,L=phone?M:W*.36;x=phone?(right?W-w-M:M):lim(x,L,W-w-M);y=lim(y,phone?0:20,H-(phone?120:150)-h);e.style.transform=`translate(${x}px,${y}px)`;if(u<=0)return;
  const cxl=x+w/2,cyl=y+h/2,dx=tx-cxl,dy=ty-cyl,kx=(w/2+8)/Math.max(1,Math.abs(dx)),ky=(h/2+6)/Math.max(1,Math.abs(dy)),k0=Math.min(kx,ky);if(k0>=1)return;const x0=cxl+dx*k0,y0=cyl+dy*k0,l=Math.hypot(tx-x0,ty-y0),gap=Math.min(12,l*.3),ux=(tx-x0)/l,uy=(ty-y0)/l,x1=tx-ux*gap,y1=ty-uy*gap,bow=Math.min(22,l*.16)*(right?-1:1),mx=(x0+x1)/2-uy*bow,my=(y0+y1)/2+ux*bow,E=soft(u),P=[];for(let j=0;j<=12;j++){const v=j/12*E;P.push([(1-v)**2*x0+2*v*(1-v)*mx+v*v*x1,(1-v)**2*y0+2*v*(1-v)*my+v*v*y1])}
  g.setTransform(d,0,0,d,0,0);draw(g,[{name:'arrow'+i,pts:P,w:.42,col:'#a8483f'}],seed,.4);if(u>=1){const a=Math.atan2(y1-my,x1-mx),z=phone?6:11;draw(g,[{name:'tip'+i,pts:[[x1-Math.cos(a-.5)*z,y1-Math.sin(a-.5)*z],[x1,y1],[x1-Math.cos(a+.5)*z,y1-Math.sin(a+.5)*z]],w:.45,col:'#a8483f'}],seed,.3)}})}
// ---- the lesson, in the first round on this device: time slows to a stop at the first two arrows and waits for the right press
// step: wait (dancing on) > slow (time runs down) > ask (stopped) > rate (stopped, the ratings explained) > wait > slow > ask > hold (again = stopped, let go too soon) > over
let teach=null,taught=false;const BRAKE=.5,lessonDue=()=>Q.get('intro')==='1'||Q.get('intro')!=='0'&&!saved('ballet-taught');
const L=WORDS.lesson,fill=t=>t.replaceAll('{arrow}',SAY.arrows[DIR[CHART[teach.i].k]]);
function card(h,p,o={}){const e=$('#lesson');e.querySelector('h2').textContent=h||'';e.querySelector('p').innerText=p||'';e.querySelector('.rates').hidden=!o.rates;e.querySelector('small').textContent=o.go||'';e.classList.toggle('on',!!h);body.classList.toggle('stopped',!!o.stop);body.classList.toggle('rating',!!o.rates);for(const b of document.querySelectorAll('#keys button'))b.classList.toggle('want',!!o.want&&b.dataset.k===o.want)}
const where=()=>matchMedia('(any-hover:hover) and (any-pointer:fine)').matches?L.where:L.whereTouch;
function lesson(dt){const c=CHART[teach.i],now=performance.now()/1e3;
 if(teach.step==='wait'&&song()>=c.t-BRAKE){clk.hand=Math.min(c.t,song());teach.step='slow';card(fill(teach.i?L.hold:L.press),teach.i?L.holdHow:where(),{stop:1,want:c.k})}
 if(teach.step==='slow'){const left=c.t-clk.hand,v=lim(left/BRAKE,.16,1);clk.hand=Math.min(c.t,clk.hand+dt*v);if(srcNode){srcNode.playbackRate.value=v;vol.gain.value=v*v}if(clk.hand>=c.t){quiet();teach.step='ask';if(downs.has(c.k)){lessonPress(c.k);return}}}
 if(teach.step==='rate'&&now-teach.at>9)lessonGo();
 if(teach.step==='over'&&now-teach.at>1.8){card();teach=null}}
function lessonGo(){card();teach.i=1;teach.step='wait';playFrom(CHART[0].t,.06,CHART[0].t)}
function lessonPress(key){const c=CHART[teach.i],now=performance.now()/1e3,s=teach.step;
 if(s==='rate'){if(now-teach.at>.7)lessonGo();return}
 if(s!=='slow'&&s!=='ask'&&s!=='again')return;
 if(key!==c.k){say(SAY.wrong.replace('{arrow}',SAY.arrows[DIR[key]]));return}
 if(s==='again'){held={i:1,key,from:c.t};teach.step='hold';card(L.holding,L.holdHow);playFrom(clk.hand,.06,clk.hand);return}
 quiet();clk.hand=c.t;hit(teach.i,key,0,c.t,now);
 if(teach.i){teach.step='hold';card(L.holding,L.holdHow);playFrom(c.t,.06,c.t)}else{teach.step='rate';teach.at=now;card(L.rated,L.ratedHow,{rates:1,stop:1,go:L.go})}}
function lessonAgain(){clk.hand=song();quiet();held=null;teach.step='again';card(L.again,fill(L.againHow),{stop:1,want:CHART[1].k})}
function lessonOver(){saved('ballet-taught',1);teach.step='over';teach.at=performance.now()/1e3;card(L.done,L.doneHow)}
// ---- input
const KEY={KeyW:'W',KeyA:'A',KeyS:'S',KeyD:'D',ArrowUp:'W',ArrowLeft:'A',ArrowDown:'S',ArrowRight:'D'};
addEventListener('keydown',e=>{const q=KEY[e.code];if(q){e.preventDefault();if(!e.repeat)press(q)}});addEventListener('keyup',e=>{const q=KEY[e.code];if(q)release(q)});
for(const b of document.querySelectorAll('#keys button')){b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);press(b.dataset.k)});for(const v of['pointerup','pointercancel'])b.addEventListener(v,()=>release(b.dataset.k));b.addEventListener('contextmenu',e=>e.preventDefault())}
$('#play').onclick=$('#again').onclick=e=>{e.currentTarget.blur();start()};
document.addEventListener('visibilitychange',()=>{if(!ac)return;document.hidden?ac.suspend():ac.resume()});addEventListener('blur',()=>{for(const q of'WASD')release(q)});
// ---- the four keys, each with the move it makes
for(const[q,p]of[['W','releve'],['S','plie'],['A','arabesque'],['D','pasdechat']]){const e=document.createElement('div'),c=document.createElement('canvas'),b=document.createElement('b');b.innerHTML=arrow(q);c.width=258;c.height=300;const x=c.getContext('2d'),s=p==='arabesque'?.235:.27;x.setTransform(s,0,0,-s,p==='arabesque'?150:129,292);draw(x,strokes({...POSES[p],air:p==='pasdechat'?90:0},0).map(o=>o.erase?o:{...o,w:o.w*1.5}),2);e.append(c,b,WORDS.keys[DIR[q]]);$('#how').append(e)}
let last=performance.now();function loop(ms){const dt=Math.min(.05,(ms-last)/1e3);last=ms;if(state==='play'){if(teach)lesson(dt);tick(song(),performance.now()/1e3)}else pulse*=.95;const now=performance.now()/1e3;step(dt,now);render(now,dt);if(ms-sayT>420)$('#say').style.opacity=0;requestAnimationFrame(loop)}
size();document.fonts.ready.then(layout);A.x=0;requestAnimationFrame(loop);
window.ballet={song,A,MOVES,get CHART(){return CHART},get tune(){return tune},get teach(){return teach},get R(){return R},get state(){return state},show:(n,i)=>{state='end';$('#notesEnd').replaceChildren();show(n,i)},score};
