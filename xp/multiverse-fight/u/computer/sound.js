// Computer world sounds, the way an early sound chip made them: square waves that jump from pitch to pitch, and noise from a shift register read at a changing clock. Dry, short, exact. No loop and no hum: silence between events is part of it.
let K,long_,ring_,lev=1;const{random,max,min,round,pow}=Math,r=(a,b)=>a+random()*(b-a);
// one-bit noise from a 15-bit shift register; tap 6 gives the short metallic pattern, tap 1 the long hiss. 8 samples per step keep the edges square at any clock.
function ready(kit){K=kit;const A=K.ctx;if(!A)return false;if(long_?.A===A)return true;const mk=(tap,n)=>{const b=A.createBuffer(1,n*8,A.sampleRate),d=b.getChannelData(0);let s=1;for(let i=0;i<n;i++){const x=(s^(s>>tap))&1;s=(s>>1)|(x<<14);const v=s&1?1:-1;for(let k=0;k<8;k++)d[i*8+k]=v}return b};long_={A,b:mk(1,16000)};ring_={A,b:mk(6,93)};return true}
// a volume that moves in steps too: levels l over D seconds
const steps=(p,l,t,D,exp)=>l.forEach((v,i)=>p.setValueAtTime(v,t+D*i/l.length));
function out(l,vol,t,D,lp,hp){const A=K.ctx,g=A.createGain(),f=A.createBiquadFilter();f.type='lowpass';f.frequency.value=lp;f.Q.value=.5;g.gain.value=0;g.gain.setValueAtTime(0,t);l.forEach((v,i)=>g.gain.setTargetAtTime(v*vol*lev,t+D*i/l.length,.0009));g.gain.setTargetAtTime(0,t+D,.0014);let e=f;if(hp){const h=A.createBiquadFilter();h.type='highpass';h.frequency.value=hp;f.connect(h);e=h}e.connect(g).connect(K.out);return f}
// square (or triangle) tone that jumps through the pitches f
function beep(f,vol,D,at=0,o={}){const A=K.ctx,t=A.currentTime+at,s=A.createOscillator();s.type=o.type||'square';steps(s.frequency,f,t,D);s.connect(out(o.l||[1,.8,.55,.3],vol,t,D,o.lp||5200,o.hp));s.start(t);s.stop(t+D+.02)}
// shift-register noise, clock c in thousands of steps a second, jumping
function bits(b,c,vol,D,at=0,o={}){const A=K.ctx,t=A.currentTime+at,s=A.createBufferSource();s.buffer=b.b;s.loop=true;steps(s.playbackRate,c.map(k=>k*8000/A.sampleRate),t,D);s.connect(out(o.l||[1,.7,.45,.25,.1],vol,t,D,o.lp||7000,o.hp));s.start(t,b===long_?random()*2:0);s.stop(t+D+.02)}
// n pitches from a to b, evenly spaced to the ear, each a little off so that no two sound alike and no tune appears
const fall=(a,b,n,j=.06)=>Array.from({length:n},(_,i)=>a*pow(b/a,i/(n-1))*r(1-j,1+j));
const chirp=(f,vol,at=0,up=1.5)=>beep([f,f*up],vol,.022,at,{l:[1,.7],lp:6500,hp:500});
export const sound={
 // two staffs of light: a metallic data burst, two square tones that drop apart in steps, a short knock below
 clash(v,d,kit){if(!ready(kit))return;lev=0.86;const f=r(1500,2050),D=r(.17,.23)*(.75+.35*v);bits(ring_,fall(r(60,74),r(16,22),7),.20*v,D,0,{lp:8000,hp:500});bits(long_,[34,20,11],.17*v,.042,0,{l:[1,.6,.3]});beep(fall(f,f*r(.20,.26),7),.115*v,D*1.1,.004,{l:[1,.9,.7,.5,.35,.2,.1]});beep(fall(f*r(1.31,1.47),f*.42,6),.075*v,D*.9,.012,{l:[1,.7,.5,.3,.15]});beep([190,120,78,56],.27*v,.085,0,{type:'triangle',lp:1800,l:[1,.9,.6,.3]});
  const n=2+random()*3|0;for(let i=0;i<n;i++)chirp(r(1700,3900),.036*v,D+.02+i*r(.026,.045),r(.6,1.6))},
 // air read out as numbers: the clock of the noise climbs and falls in eight steps
 swing(v,d,kit){if(!ready(kit))return;lev=0.3;const D=.15+.07*v,c=r(.9,1.12)*(5+7*v);bits(long_,[.45,.65,.95,1.35,1.7,1.35,.9,.6].map(k=>k*c),.10+.17*v,D,0,{l:[.12,.3,.6,.95,1,.65,.35,.12],lp:3800,hp:350});beep([.5,.68,.92,1.2,1.0,.74].map(k=>k*c*42),.020+.035*v,D*.85,.01,{l:[.2,.5,.9,1,.6,.25],lp:2200})},
 // a tile answers: two tiny chirps and a click
 step(v,d,kit){if(!ready(kit))return;lev=0.9;const f=r(1150,1750);beep([165,92],.10+.04*v,.026,0,{type:'triangle',lp:1500,l:[1,.6]});chirp(f,.040+.018*v,.004,r(1.3,1.6));chirp(f*r(1.7,2.1),.026+.012*v,.036,r(.7,.85))},
 land(v,d,kit){if(!ready(kit))return;lev=0.55;beep([210,140,96,66,48],.40,.15,0,{type:'triangle',lp:1500,l:[1,1,.8,.5,.25]});bits(long_,[13,8,5,3],.13,.09,0,{lp:3000});[0,.035,.07,.105].forEach((t,i)=>chirp(r(900,1300)*(1+i*.35),.034*(1-i*.18),.03+t,1.4))},
 // tiles read one after another: a quick, even ticking whose pitch keeps changing
 slide(v,d,kit){if(!ready(kit))return;lev=0.55;const D=max(.25,min(1.1,d||.3)),n=round(D*46),f=Array.from({length:n},(_,i)=>r(.7,1.35)*(1500-650*i/n)),l=Array.from({length:n*2},(_,i)=>i%2?0:.45+.55*(1-i/n/2));beep(f,.050,D,0,{l,lp:4200,hp:300});bits(long_,fall(9,4,12),.085,D,0,{l:l.map((x,i)=>i%2?.35*(1-i/n/2):x),lp:2600,hp:250})},
 thud(v,d,kit){if(!ready(kit))return;lev=0.55;beep([240,150,92,60],.50*v,.12,0,{type:'triangle',lp:1700,l:[1,1,.7,.35]});beep([310,205,120],.10*v,.06,0,{lp:1500});bits(long_,[10,6,3.2],.15*v,.065,0,{lp:2600})},
 // damage: the signal tears. A steep staircase down with holes in it
 hurt(v,d,kit){if(!ready(kit))return;lev=0.5;const f=fall(r(820,980),82,11,.10);beep(f,.17,.27,0,{l:[1,1,0,.95,.9,0,.8,.7,.6,0,.4,.25],lp:3600});beep(f.map(x=>x*r(.70,.73)),.11,.27,0,{l:[1,0,1,.9,0,.8,.7,0,.5,.4,.2,.1],lp:3000});bits(ring_,fall(30,7,9),.13,.20,.01,{lp:5000});beep([190,115,66,46],.40,.15,0,{type:'triangle',lp:1500,l:[1,1,.7,.35]})},
 // a body switched off: the longest staircase of all, then the blow on the floor
 fall(v,d,kit){if(!ready(kit))return;lev=0.55;beep([180,112,70,46,38],.55,.22,0,{type:'triangle',lp:1300,l:[1,1,.8,.5,.25]});bits(long_,[11,7,4.5,3,2],.17,.16,0,{lp:2400});beep(fall(620,52,16,.03),.105,.52,.05,{l:[1,.95,.9,.85,.8,.7,.6,.5,.4,.32,.25,.18,.12,.08],lp:2300});for(let i=0;i<7;i++)chirp(r(700,2600),.026*(1-i*.1),.16+i*r(.045,.06),r(.55,.8))},
 // the staff bounces: the same short metal pattern, quicker and quieter each time, then it powers down
 drop(v,d,kit){if(!ready(kit))return;lev=0.95;let t=0;[1,.6,.4,.26,.16].forEach((a,i)=>{const q=r(.9,1.15);bits(ring_,[44*q,30*q,21*q],.17*a,.055,t,{lp:6000,hp:400});beep([1250*q,830*q],.075*a,.04,t);beep([170,90],.22*a,.035,t,{type:'triangle',lp:1500,l:[1,.5]});t+=[.15,.105,.07,.045,0][i]*r(.93,1.07)});beep(fall(760,95,9,.02),.05,.24,t+.05,{lp:2600,l:[1,.9,.8,.6,.45,.3,.2,.1]})},
 // back in the hand: a click, then three quick jumps upward, the only sound that rises
 catch(v,d,kit){if(!ready(kit))return;lev=1.05;bits(long_,[16,8],.15,.022,0,{lp:5000});beep([230,130],.30,.045,0,{type:'triangle',lp:1700,l:[1,.6]});const f=r(480,560);beep([f,f*1.62,f*2.71,f*4.1],.095,.13,.02,{l:[.8,1,.9,.5],lp:5500})},
 // two signals fight for one line: both patterns take turns forty times a second, wilder towards the end
 grind(v,d,kit){if(!ready(kit))return;lev=0.42;const D=d||1,n=round(D*40),e=i=>min(1,i/3+.25)*(i>n-4?(n-i)/4:1);const a=Array.from({length:n},(_,i)=>r(420,900+1500*i/n)),on=Array.from({length:n},()=>random()<.62?1:0);bits(ring_,a.map((_,i)=>r(18,34+26*i/n)),.125,D,0,{l:on.map((x,i)=>(x?r(.6,1):.12)*e(i)),lp:6500,hp:400});beep(a,.062,D,0,{l:on.map((x,i)=>(x?.1:r(.7,1))*e(i)),lp:3800});beep(a.map((_,i)=>i%2?74:98),.11,D,0,{type:'triangle',lp:900,l:on.map((_,i)=>(i%2?.55:1)*e(i))})}};
