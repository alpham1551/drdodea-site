// Dry card and paper: snaps, slaps, flutter, rips, and axes that are wooden sticks wrapped in card. Nothing rings.
let K,rip,rus;const r=(a,b)=>a+Math.random()*(b-a);
const mk=(sec,f)=>{const A=K.ctx,b=A.createBuffer(1,sec*A.sampleRate|0,A.sampleRate);f(b.getChannelData(0),A.sampleRate);return b};
// fibres breaking one after another: each is a click with a tiny noisy tail
const cracks=(rate,lo,tail)=>mk(1.5,(d,sr)=>{let t=0;while(t<d.length){const a=lo+(1-lo)*Math.random()**2.2,L=sr*tail*r(.5,1.5)|0,s=Math.random()<.5?-1:1;let y=0;for(let i=0;i<L&&t+i<d.length;i++){const w=Math.random()*2-1;y+=(w-y)*.62;d[t+i]+=a*(y*Math.exp(-4.5*i/L)+(i<2?s*.5:0))}t+=1+sr/rate*-Math.log(1-Math.random()*.98)|0}});
function ready(k){K=k;if(!K.ctx)return false;if(!rip){rip=cracks(1050,.16,.0011);rus=cracks(170,.05,.0022)}return true}
function shot(buf,vol,dur,f0,f1,{at=0,atk=.004,rate=1,q=.7,type='bandpass',pts}={}){const A=K.ctx,t=A.currentTime+at,s=A.createBufferSource(),f=A.createBiquadFilter(),g=A.createGain();s.buffer=buf;s.loop=true;s.playbackRate.value=rate;f.type=type;f.Q.value=q;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+dur);
 g.gain.value=.0001;g.gain.setValueAtTime(.0001,t);if(pts)pts.forEach((v,i)=>g.gain.linearRampToValueAtTime(Math.max(.0001,v*vol),t+dur*(i+1)/pts.length));else{g.gain.exponentialRampToValueAtTime(vol,t+atk);g.gain.exponentialRampToValueAtTime(.0001,t+dur)}s.connect(f).connect(g).connect(K.out);s.start(t,r(0,1.4));s.stop(t+dur+.02)}
// two sheets of card meeting: a hard click, the clap of the air between them, a short boxy body
const slap=(v,at=0,p=1)=>{K.hiss('highpass',3400*p,2600*p,.5,.42*v,.007,at,.0006);K.hiss('bandpass',r(1250,1700)*p,640*p,.75,1.0*v,r(.022,.034),at,.001);K.hiss('lowpass',560*p,240,.8,.55*v,.04,at,.001)};
// a stick inside a card sleeve: a dull short tok
const tok=(v,at=0,p=1)=>{const f=r(255,325)*p;K.tone(f*1.25,f*.8,.5*v,.03,'triangle',at);K.tone(f*2.3,f*1.7,.16*v,.014,'sine',at);K.hiss('lowpass',900*p,320,.9,.5*v,.022,at,.0008)};
// a sheet that keeps flapping: slaps that get weaker and slower
const flap=(v,at,n,gap)=>{let t=at;for(let i=0;i<n;i++){K.hiss('bandpass',r(1300,2300),r(700,1000),1,v*Math.pow(.72,i)*r(.7,1.15),r(.010,.017),t,.0015);t+=gap*(1+i*.07)*r(.85,1.15)}};
const tear=(v,d,at=0,up=1)=>{shot(rip,1.5*v,d,1900,3900*up,{at,q:.6,pts:[.35,.8,.6,1,.75,.9,.3,0],rate:r(.85,1.1)});shot(rip,.6*v,d*.9,700,1500,{at,q:.8,pts:[.5,1,.6,.8,.3,0],rate:.6})};
const rustle=(v,d,at=0,f=2600)=>shot(rus,2.4*v,d,f*r(.8,1.2),f*.7,{at,q:.5,pts:[.7,1,.5,.75,.3,0],rate:r(.8,1.25)});
export const sound={
 clash(v,d,k){if(!ready(k))return;v=.66+.54*v;tok(1.5*v,0,r(.92,1.08));slap(.85*v,.001,r(.9,1.15));tok(.8*v,r(.012,.02),r(1.1,1.3));slap(.5*v,r(.018,.03),r(.75,1));flap(.34*v,.05,4+(Math.random()*3|0),r(.018,.024));if(Math.random()<.35+v*.4)tear(.3*v,r(.10,.17),r(.04,.07),r(.85,1.2));else rustle(.32*v,.2,.05)},
 // a broad sheet pulled through the air flutters
 swing(v,d,k){if(!ready(k))return;const D=.2+.05*v,n=8+(Math.random()*3|0),f=r(.85,1.2);k.hiss('bandpass',420*f,1000*f+500*v,.9,.10+.22*v,D,0,D*.45);for(let i=0;i<n;i++){const u=(i+.5)/n;k.hiss('bandpass',(900+1300*Math.sin(u*Math.PI))*f*r(.85,1.15),900*f,1.1,(.05+.30*v)*Math.sin(u*Math.PI)**1.3*r(.7,1.2),.016,D*Math.pow(u,.85),.004)}},
 step(v,d,k){if(!ready(k))return;const p=r(.85,1.2);k.hiss('lowpass',620*p,240,.8,.36+.16*v,.035,0,.002);k.hiss('bandpass',1700*p,900,.9,.2,.014,0,.001);rustle(.12+.06*v,r(.06,.11),.012,r(2200,3600))},
 land(v,d,k){if(!ready(k))return;slap(.36,0,.6);k.tone(150,82,.3,.05,'triangle');k.hiss('lowpass',480,170,.7,.6,.08);flap(.14,.05,4,.026);rustle(.17,.26,.03)},
 slide(v,d,k){if(!ready(k))return;const D=Math.max(.28,d||.3);k.hiss('bandpass',2700,1700,.6,.17,D,0,.05);k.hiss('bandpass',800,520,.8,.13,D*.9,0,.04);shot(rip,.3,D,2600,1700,{q:.6,pts:[.6,1,.7,.8,.4,0],rate:.7})},
 thud(v,d,k){if(!ready(k))return;k.tone(165,88,.55*v,.06,'triangle');k.hiss('lowpass',760,200,.8,.8*v,.07);slap(.42*v,.002,.62);rustle(.32*v,.2,.02,1800)},
 hurt(v,d,k){if(!ready(k))return;k.tone(170,84,.34,.07,'triangle');slap(.28,0,.6);k.hiss('lowpass',900,220,.7,.3,.07);tear(.3,.24,.05,1.1);rustle(.18,.3,.2,2000)},
 fall(v,d,k){if(!ready(k))return;k.tone(120,58,.31,.12,'triangle');k.hiss('lowpass',620,130,.7,.25,.15);slap(.15,.004,.5);flap(.17,.05,7,.03);shot(rip,.24,.42,1600,900,{at:.03,q:.6,pts:[1,.5,.8,.3,.5,.2,0],rate:.55});rustle(.21,.5,.06,1900);slap(.16,.21,.7)},
 drop(v,d,k){if(!ready(k))return;let t=0,a=.41,g=.13;for(let i=0;i<5;i++){tok(a,t,r(.95,1.3)*(i%2?1.14:1));slap(a*.4,t+.002,r(.8,1.1));t+=g;g*=.66;a*=.6}rustle(.25,.3,.05)},
 catch(v,d,k){if(!ready(k))return;slap(.6,0,.95);tok(.6,.004,.9);rustle(.25,.12,.01)},
 // stick-slip: card dragged over card under load, creaking, slowly giving way
 grind(v,d,k){if(!ready(k))return;const D=d||1;for(let t=.02;t<D;t+=r(.018,.05)){const p=r(.8,1.25)*(1+.4*t/D);k.hiss('bandpass',620*p,480*p,3,.28*r(.35,1),.016,t,.0015);if(Math.random()<.3)tok(.16*r(.4,1),t,r(.8,1.2)*p)}k.hiss('bandpass',1900,2500,.7,.06,D,0,.15);shot(rip,.36,D,1500,3000,{q:.7,pts:[.15,.5,.3,.8,.4,1,.7,0],rate:.55})},
 // the pop-up book opens: layers unfolding one after another
 on(k){if(!ready(k))return;tear(.24,.26,0,1.15);for(let i=0;i<5;i++)slap(.12+.03*i,.08+i*.062*r(.9,1.1),.7+i*.1)},off(){}};
