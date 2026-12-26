// Marionette sounds, all made in code: light rapiers, hollow limbs knocking on their joints, threads that twang, and the boards of a stage. No background loop.
let K,wood,box,pluck,creak,wire;const r=(a,b)=>a+Math.random()*(b-a),pick=l=>l[Math.random()*l.length|0];
const mk=(sec,f)=>{const A=K.ctx,sr=A.sampleRate,b=A.createBuffer(1,sec*sr|0,sr),d=b.getChannelData(0);f(d,sr);let m=0;for(const x of d)m=Math.max(m,Math.abs(x));for(let i=0;i<d.length;i++)d[i]/=m||1;return b};
// a struck solid: modes [frequency, loudness, seconds] excited by a contact as short as the material is hard
const modal=(sec,modes,hard,noise)=>mk(sec,(d,sr)=>{for(const[f,a,t]of modes){const w=6.28318*f/sr,k=1/(t*sr),p=r(0,.6);for(let i=0;i<d.length;i++)d[i]+=a*Math.sin(w*i+p)*Math.exp(-i*k)*(1-Math.exp(-i/(hard*sr)))}for(let i=0;i<d.length;i++)d[i]+=noise*(Math.random()*2-1)*Math.exp(-i/(hard*2.2*sr))});
function ready(kit){K=kit;if(!K.ctx)return false;if(wood)return true;
 // turned limewood, hollowed: a clear "tock", over in a twentieth of a second
 wood=[620,740,860,1010].map(f=>modal(.16,[[f,1,.017],[f*2.31,.55,.010],[f*3.92,.34,.006],[f*5.6,.16,.004],[f*.52,.34,.022]],.00035,.5));
 // stage boards over an empty cellar
 box=[92,108,127].map(f=>modal(.5,[[f,1,.075],[f*1.63,.62,.05],[f*2.4,.42,.034],[f*4.1,.25,.016],[f*7.3,.14,.008]],.0012,.35));
 // waxed thread, plucked and damped (a string of samples running round, losing its edge)
 pluck=[196,247,330].map(f=>mk(.7,(d,sr)=>{const n=sr/f|0,l=new Float32Array(n);for(let i=0;i<n;i++)l[i]=(i<n*.2?i/(n*.2):1-(i-n*.2)/(n*.8))-.5+r(-.12,.12);let q=0;for(let i=0;i<d.length;i++){const j=i%n,v=l[j];d[i]=v*Math.exp(-i/(.13*sr));l[j]=(v+l[(j+1)%n])*.4965;q=v}}));
 // a dry thread over a wooden bar: sticks and slips, faster and slower
 creak=mk(1.1,(d,sr)=>{let t=0,u=0;while(t<d.length){u=t/d.length;const rate=70+120*Math.sin(u*5.1)**2+r(-9,9),a=.5+.5*Math.sin(u*9)**2;for(const[f,q]of[[680,.006],[1420,.0035],[2300,.002]])for(let i=0;i<sr*.022&&t+i<d.length;i++)d[t+i]+=a*Math.sin(6.283*f*i/sr)*Math.exp(-i/(q*sr))*(f<1000?1:.55);t+=sr/rate|0}});
 // two thin blades: many close, high partials; the low bending modes are weak because the hands damp them
 wire=[2350,2710,3120].map(f=>mk(.75,(d,sr)=>{for(const[m,a,t]of[[1,.55,.13],[1.012,.42,.12],[1.52,.62,.10],[1.93,.5,.085],[2.37,.55,.07],[2.41,.4,.066],[3.05,.4,.045],[3.9,.28,.028],[.38,.20,.05]]){const x=f*m*r(.99,1.01);if(x>15500)continue;const w=6.28318*x/sr,p=r(0,6.28);for(let i=0;i<d.length;i++)d[i]+=a*Math.sin(w*i+p)*Math.exp(-i/(t*sr))}for(let i=0;i<sr*.004;i++)d[i]+=(Math.random()*2-1)*3*Math.exp(-i/(.0007*sr))}));return true}
function hit(buf,rate,vol,at=0,lp=0,dur=0){const A=K.ctx,t=A.currentTime+at,s=A.createBufferSource(),g=A.createGain();s.buffer=buf;s.playbackRate.value=rate;g.gain.value=vol;if(dur){g.gain.setValueAtTime(vol,t+dur*.6);g.gain.linearRampToValueAtTime(0,t+dur)}let n=s;if(lp){const f=A.createBiquadFilter();f.type='lowpass';f.frequency.value=lp;s.connect(f);n=f}n.connect(g).connect(K.out);s.start(t);if(dur)s.stop(t+dur+.01)}
const clack=(v,at=0,lo=1)=>hit(pick(wood),r(.88,1.14)*lo,v*r(.8,1.1),at),knock=(v,at=0)=>hit(pick(box),r(.9,1.12),v,at),twang=(v,at=0,k=1)=>hit(pick(pluck),r(.9,1.15)*k,v,at,1900),squeak=(v,at,d,k=1)=>hit(creak,r(.85,1.15)*k,v,at,3200,d),steel=(v,at=0,k=1)=>hit(pick(wire),r(.94,1.07)*k,v,at);
// loose joints: a few clacks that get closer and quieter
const rattle=(n,v,at,gap)=>{for(let i=0;i<n;i++){clack(v*(1-.7*i/n)*r(.5,1),at,r(.9,1.2));at+=gap*r(.55,1.35)*(1-.45*i/n)}};
export const sound={
 clash(v,d,kit){if(!ready(kit))return;steel(.70*(.55+.45*v));if(Math.random()<.55)steel(.26*v,r(.035,.07),1.06);K.hiss('highpass',r(5200,6500),4200,.5,0.34*v,.02,0,.0006);clack(.32*v,.006);rattle(2,.15*v,r(.03,.05),.045);if(Math.random()<.5)twang(.13*v,r(.05,.11),r(.8,1.2))},
 swing(v,d,kit){if(!ready(kit))return;const D=.15+.05*v;K.hiss('bandpass',r(1500,1900),r(3000,3900)+500*v,3.2,.10+.26*v,D,0,D*.55);K.hiss('bandpass',700,1200,1.2,.05+.08*v,D,0,D*.5);squeak(.030*(.5+v),r(0,.04),.16,1.25);if(Math.random()<.4)clack(.028,r(.05,.12),1.2)},
 step(v,d,kit){if(!ready(kit))return;clack(.055+.02*v,0,.82);knock(.050+.03*v,.001);if(Math.random()<.35)clack(.018,r(.05,.09),1.15)},
 land(v,d,kit){if(!ready(kit))return;knock(.36);clack(.16,0,.75);clack(.13,r(.018,.035),.85);rattle(4,.07,.06,.05);twang(.10,.02,.75);twang(.05,.05,1.1)},
 slide(v,d,kit){if(!ready(kit))return;const D=Math.max(.28,d||.3);K.hiss('bandpass',r(700,900),r(1200,1500),1.3,.20,D,0,.05);squeak(.05,0,D,.72);for(let t=.04;t<D;t+=r(.05,.085))knock(.035*(1-t/D*.6),t)},
 thud(v,d,kit){if(!ready(kit))return;hit(pick(wood),r(.42,.5),.45*v);knock(.30*v);rattle(3,.08*v,.03,.045);twang(.07*v,.02,.8)},
 hurt(v,d,kit){if(!ready(kit))return;hit(pick(wood),.40,.42);hit(pick(wood),r(.6,.7),.24,.008);knock(.24);K.hiss('bandpass',2600,1500,.9,.16,.04,.004,.001);rattle(6,.13,.045,.055);twang(.16,.015,.62);twang(.10,.07,.9);squeak(.05,.14,.35,.8)},
 fall(v,d,kit){if(!ready(kit))return;twang(.12,0,.55);twang(.09,.03,.7);knock(.28,.01);clack(.16,.012,.7);knock(.18,.13);rattle(11,.21,.05,.040);clack(.09,r(.62,.7),.9);clack(.045,r(.74,.8),1)},
 drop(v,d,kit){if(!ready(kit))return;let t=0,g=.17;for(let i=0;i<5;i++){steel(.13*(g/.17),t,r(.9,1.12));knock(.16*(g/.17),t);clack(.05*(g/.17),t+.004,1.2);t+=g;g*=.56}},
 catch(v,d,kit){if(!ready(kit))return;clack(.5,0,.9);clack(.3,.016,1.1);hit(pick(wood),1.7,.18,.03);steel(.12,.01,.9);twang(.14,.02,1)},
 grind(v,d,kit){if(!ready(kit))return;const D=d||1;K.hiss('bandpass',3300,4600,9,.16,D,0,.08);K.hiss('bandpass',5400,4300,12,.10,D,0,.2);for(let t=.02;t<D-.05;t+=r(.03,.075))steel(.10*r(.4,1),t,r(.9,1.15));squeak(.07,0,Math.min(1,D),.7);if(D>.7)squeak(.06,D*.5,D*.5,.85);for(let t=.08;t<D;t+=r(.10,.2))clack(.04,t,1.1)}};
