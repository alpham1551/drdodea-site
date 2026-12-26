// Moon sounds, heard from inside a helmet. There is no air outside: a blow travels up the pole, through the gloves and the suit, and arrives as a dull knock. Only breath and the air supply are near.
let K,bus=null,busOf=null,nz=null,breath=null,air=null,want=false,seen=0,watch=0;
const r=(a,b)=>a+Math.random()*(b-a);
function ready(kit){K=kit;const A=K.ctx;if(!A)return false;if(busOf==A)return true;busOf=A;
 // everything passes the suit: nothing sharp gets through, the shell of the helmet rings a little
 bus=A.createGain();const a=A.createBiquadFilter(),b=A.createBiquadFilter(),p=A.createBiquadFilter(),q=A.createBiquadFilter();for(const f of[a,b]){f.type='lowpass';f.frequency.value=1150;f.Q.value=.6}p.type='peaking';p.frequency.value=235;p.Q.value=1.6;p.gain.value=4;q.type='peaking';q.frequency.value=470;q.Q.value=2.2;q.gain.value=3.5;bus.connect(p).connect(q).connect(a).connect(b).connect(K.out);
 const sr=A.sampleRate,mk=(s,f)=>{const x=A.createBuffer(1,s*sr|0,sr);f(x.getChannelData(0));return x};nz=mk(1.5,d=>{for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1});
 // one slow breath in and out, looped: in is thin, out is lower and longer
 breath=mk(5.4,d=>{let x=0,y=0,z=0;const n=d.length,h=t=>t<0||t>1?0:Math.sin(Math.PI*t**.75)**1.6;for(let i=0;i<n;i++){const t=i/sr,w=Math.random()*2-1,a=h((t-.25)/1.55),b=h((t-2.35)/2.1);const f=(a>b?1050+350*a:430+260*b)/sr*6.283;x+=f*y;y+=f*(w-x-.75*y);z+=(y-z)*.35;d[i]=z*(.55*a+.80*b)}});return true}
function noise(vol,dur,type,f0,f1,q,at=0,atk=.003,shape=null){const A=K.ctx,t=A.currentTime+at,s=A.createBufferSource(),f=A.createBiquadFilter(),g=A.createGain();s.buffer=nz;s.loop=true;f.type=type;f.Q.value=q;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+dur);g.gain.value=.0001;g.gain.setValueAtTime(.0001,t);if(shape){shape.forEach((v,i)=>g.gain.linearRampToValueAtTime(Math.max(.0001,vol*v),t+dur*(i+1)/shape.length))}else{g.gain.exponentialRampToValueAtTime(vol,t+atk);g.gain.exponentialRampToValueAtTime(.0001,t+dur)}s.connect(f).connect(g).connect(bus);s.start(t,Math.random()*1.3);s.stop(t+dur+.02)}
function knock(f0,f1,vol,dur,at=0,type='sine'){vol=Math.max(vol,.0002);const A=K.ctx,t=A.currentTime+at,o=A.createOscillator(),g=A.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+Math.min(dur,.09));g.gain.value=.0001;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.003);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g).connect(bus);o.start(t);o.stop(t+dur+.02)}
// a hollow pole held in thick gloves: a few low tones that die at once
const pole=(f,v,d,at=0)=>{for(const[m,a,k]of[[1,1,1],[1.83,.62,.7],[2.71,.40,.5],[3.9,.2,.3]])knock(f*m*r(1.02,1.06),f*m*r(.97,1),v*a*r(.7,1.15),d*k*r(.85,1.15),at)};
const dull=(f,v,d,at=0)=>{knock(f*1.7,f*.62,v,d,at);noise(v*.55,d*.45,'lowpass',f*5,f*1.6,.7,at)};
const grit=(v,d,at=0)=>{for(let i=0;i<4+d*22;i++)noise(v*r(.25,1),r(.012,.035),'bandpass',r(380,820),r(260,420),1.4,at+r(0,d),.002)};
const rub=(v,d,at=0)=>noise(v,d,'bandpass',r(420,560),r(260,340),1.1,at,0,[.3,1,.55,.8,.3,0]);
const gasp=(v,d,at=0)=>{noise(v,d,'bandpass',r(560,660),r(330,390),3.2,at,0,[.8,1,.6,.25,0]);noise(v*.5,d*.8,'bandpass',1150,800,3,at,0,[.7,1,.4,.1,0])};
const halt=(t=.09)=>{if(!air)return;const{s,g}=air,n=busOf.currentTime;air=null;g.gain.cancelScheduledValues(n);g.gain.setTargetAtTime(0,n,t/3);for(const x of s)x.stop(n+t*2)};
const begin=()=>{if(air||!ready(K)||K.ctx.state!='running')return;const A=K.ctx,n=A.currentTime,g=A.createGain(),b=A.createBufferSource(),bg=A.createGain(),h=A.createBufferSource(),f=A.createBiquadFilter(),hg=A.createGain();g.gain.value=0;g.gain.setValueAtTime(0,n);g.gain.linearRampToValueAtTime(1,n+.2);
 b.buffer=breath;b.loop=true;b.playbackRate.value=r(.94,1.06);bg.gain.value=.05;b.connect(bg).connect(g);h.buffer=nz;h.loop=true;f.type='bandpass';f.frequency.value=900;f.Q.value=.6;hg.gain.value=.012;h.connect(f).connect(hg).connect(g);g.connect(bus);b.start(0,r(.2,2.4));h.start();air={s:[b,h],g}};
// no picture for a while = no breath, and nothing left ticking
const guard=()=>{clearInterval(watch);watch=setInterval(()=>{if(performance.now()-seen>400){halt();clearInterval(watch)}},120)};
export const sound={
 clash(v,d,kit){if(!ready(kit))return;const f=r(182,232),D=r(.16,.24)*(.7+.4*v);pole(f,.30*v,D);dull(r(120,140),.36*v,.15);noise(.55*v,.028,'lowpass',2600,700,.7,0,.001);if(Math.random()<.6)pole(f*r(1.1,1.35),.10*v,D*.6,r(.05,.085));rub(.10*v,.22,.05)},
 swing(v,d,kit){if(!ready(kit))return;const D=.24+.10*v;noise(.20+.42*v,D,'bandpass',r(240,310),r(520,680),1.3,0,0,[.25,.6,1,.5,.12,0]);knock(r(88,104),r(120,140),.05+.07*v,D*.8,.02)},
 step(v,d,kit){if(!ready(kit))return;dull(r(128,152),.13+.05*v,.10);grit(.10+.06*v,.10,.015)},
 land(v,d,kit){if(!ready(kit))return;dull(r(108,124),.42,.22);dull(r(150,175),.20,.12,r(.04,.07));grit(.22,.24,.03);rub(.16,.22,.06)},
 slide(v,d,kit){if(!ready(kit))return;const D=Math.max(.3,d||.3);noise(.42,D*1.1,'bandpass',r(360,430),230,.9,0,0,[.7,1,.75,.6,.3,0]);grit(.26,D,.02);knock(r(92,104),74,.10,D*.8)},
 thud(v,d,kit){if(!ready(kit))return;dull(r(140,165),.42*v,.18);pole(r(200,250),.10*v,.1,.004);rub(.22*v,.18,.03)},
 hurt(v,d,kit){if(!ready(kit))return;dull(r(126,142),.52,.26);knock(r(420,470),r(380,400),.16,.13,.012);noise(.4,.05,'lowpass',2200,500,.7,0,.001);gasp(.60,.34,.07)},
 fall(v,d,kit){if(!ready(kit))return;dull(r(98,110),.32,.34);dull(r(150,170),.15,.16,r(.10,.13));for(let i=0;i<3;i++)pole(r(260,380),.055-.012*i,.08,.12+i*r(.07,.10));grit(.15,.4,.05);gasp(.22,.36,.16)},
 drop(v,d,kit){if(!ready(kit))return;let t=0;[1,.6,.34,.18].forEach((a,i)=>{pole(r(205,235)*(1+.06*i),.13*a,.17,t);dull(r(120,140),.078*a,.08,t);t+=[.24,.17,.11,0][i]*r(.93,1.07)});grit(.12,.3,.02)},
 catch(v,d,kit){if(!ready(kit))return;dull(r(165,190),.40,.10);noise(.34,.06,'lowpass',1700,420,.8);pole(r(215,245),.14,.13,.012);rub(.16,.16,.04)},
 grind(v,d,kit){if(!ready(kit))return;const D=d||1,A=kit.ctx,t0=A.currentTime;
  // pole against pole: it sticks and slips, felt in the hands
  for(let t=0;t<D-.05;t+=r(.022,.060)){const e=Math.min(1,.1+t*8)*Math.min(1,(D-t)*5);pole(r(168,196)*(1+.16*t/D),.095*e*r(.4,1.2),r(.04,.08),t)}noise(.30,D,'bandpass',300,460,1.6,0,0,[.7,1,.8,1,.9,1,.7,0]);knock(82,96,.12,D);gasp(.16,.5,D*.45)},
 on(kit){K=kit;want=true;seen=performance.now();begin();guard()},
 off(kit){want=false;sound.leaving=true;clearInterval(watch);halt()},
 // called with every picture; no picture for a while = no breath (the endings move on without calling off)
 seen(){seen=performance.now();if(want&&!air&&K?.ctx){begin();guard()}}};
