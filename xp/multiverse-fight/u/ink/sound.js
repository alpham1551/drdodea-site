// Ink sounds, all made in code: two thin long blades that ring high and clean, a dry brush swishing over paper, heavy silk, straw sandals. No blade has weight here; the body sounds are cloth.
let K,brushy,straw,wind=null;
const r=(a,b)=>a+Math.random()*(b-a),mk=(sec,f)=>{const A=K.ctx,b=A.createBuffer(1,sec*A.sampleRate|0,A.sampleRate);f(b.getChannelData(0),A.sampleRate);return b};
function ready(kit){K=kit;if(!K.ctx)return false;if(brushy)return true;
 // bristles over rough paper: noise whose loudness trembles at a few hundred grains a second
 brushy=mk(1.5,(d,sr)=>{let e=0,t=0,k=0;for(let i=0;i<d.length;i++){if(i>=k){t=.25+.75*Math.random()**1.5;k=i+sr*(.0012+.006*Math.random())|0}e+=(t-e)*.02;d[i]=(Math.random()*2-1)*e}});
 // straw: separate dry crackles
 straw=mk(1.2,(d,sr)=>{let t=0;while(t<d.length){const a=.3+.7*Math.random(),L=sr*(.0008+.003*Math.random())|0;for(let i=0;i<L&&t+i<d.length;i++)d[t+i]+=a*(Math.random()*2-1)*Math.exp(-4*i/L);t+=sr*(.001+.012*Math.random()**2)|0}});return true}
function shot(buf,vol,dur,type,f0,f1,q,at=0,atk=.004,rate=1,peak){const A=K.ctx,t=A.currentTime+at,s=A.createBufferSource(),f=A.createBiquadFilter(),g=A.createGain();s.buffer=buf;s.loop=true;s.playbackRate.value=rate;f.type=type;f.Q.value=q;f.frequency.setValueAtTime(f0,t);if(peak){f.frequency.exponentialRampToValueAtTime(peak,t+dur*.45);f.frequency.exponentialRampToValueAtTime(f1,t+dur)}else f.frequency.exponentialRampToValueAtTime(f1,t+dur);g.gain.value=.0001;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+atk);g.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(f).connect(g).connect(K.out);s.start(t,Math.random()*(buf.duration-.05));s.stop(t+dur+.02)}
// a thin struck blade: bending waves (1, 2.76, 5.4, 8.9), each a close pair that beats slowly; almost nothing below 1.5 kHz
function blade(f,v,ring,at=0){for(const[m,a,d]of[[1,.62,1],[2.756,1,.72],[5.404,.62,.42],[8.933,.3,.22]]){const x=f*m*r(.992,1.008);if(x>15000)continue;K.tone(x*1.002,x,.115*v*a*r(.75,1.15),ring*d*r(.85,1.15),'sine',at);K.tone(x*1.0021+r(1.5,5),x*1.0021,.07*v*a,ring*d*.9,'sine',at+.001)}}
const silk=(v,D,at=0)=>{shot(brushy,.55*v,D,'bandpass',r(420,560),r(300,380),.8,at,D*.3,r(.32,.42),r(900,1200))};
const flap=(v,at=0)=>{K.hiss('lowpass',r(900,1300),240,.7,.34*v,.09,at,.008);K.hiss('bandpass',r(1500,2100),700,.8,.10*v,.06,at+.01,.004)};
export const sound={
 clash(v,d,kit){if(!ready(kit))return;const f=r(1050,1330);blade(f,1.42*v,r(1.1,1.6));blade(f*r(1.17,1.31),.92*v,r(.8,1.2),r(.002,.009));K.hiss('highpass',r(6000,7600),5000,.6,.24*v,.028,0,.0006);K.hiss('bandpass',r(4200,5400),7000,3.5,.10*v,r(.08,.15),.012,.01);if(Math.random()<.5)blade(f*r(1.02,1.09),.24*v,.6,r(.05,.09));silk(.22*v,.2,.02)},
 swing(v,d,kit){if(!ready(kit))return;const D=.22+.14*v;shot(brushy,.15+.24*v,D,'bandpass',r(1500,1900),r(1300,1700),1.1,0,D*.42,r(.9,1.15),r(3600,4700));shot(brushy,.05+.08*v,D*.8,'highpass',6500,5200,.6,D*.1,D*.4);silk(.35+.35*v,D*1.15,.03)},
 step(v,d,kit){if(!ready(kit))return;shot(straw,.42+.22*v,r(.06,.09),'bandpass',r(1500,2300),r(900,1200),.8,0,.006,r(.7,1));K.hiss('lowpass',r(300,380),130,.7,.34+.14*v,.06,0,.006);if(Math.random()<.6)shot(straw,.15,.07,'highpass',3000,2400,.6,r(.03,.05),.01)},
 land(v,d,kit){if(!ready(kit))return;K.tone(r(92,106),48,.5,.12);K.hiss('lowpass',520,130,.7,.6,.14,0,.005);shot(straw,.9,.16,'bandpass',1900,900,.7,0,.006,.8);flap(.8,.03);silk(.6,.3,.05)},
 slide(v,d,kit){if(!ready(kit))return;const D=Math.max(.3,d||.3);shot(straw,.55,D,'bandpass',r(1700,2200),900,.6,0,.05,.85);shot(brushy,.38,D*1.1,'bandpass',2600,1200,.8,0,.06,.7);silk(.4,D,.05)},
 thud(v,d,kit){if(!ready(kit))return;K.tone(r(118,134),52,.7*v,.13);K.hiss('lowpass',800,190,.7,.85*v,.11,0,.003);flap(1.1*v);silk(.5*v,.22,.03)},
 hurt(v,d,kit){if(!ready(kit))return;K.tone(r(128,146),46,.85,.18);K.hiss('lowpass',1100,190,.7,.9,.13);flap(1.5);shot(brushy,.55,.3,'bandpass',3800,900,.9,.01,.02,.9);silk(.7,.32,.05);K.hiss('bandpass',300,170,2,.2,.2,.06,.02)},
 fall(v,d,kit){if(!ready(kit))return;K.tone(r(96,110),36,.4,.26);K.hiss('lowpass',560,90,.7,.44,.26,0,.006);flap(1.6);flap(.9,.10);flap(.5,.21);shot(straw,.5,.24,'bandpass',1500,700,.6,.02,.01,.7);silk(1,.5,.05)},
 drop(v,d,kit){if(!ready(kit))return;let t=0;const f=r(980,1160);[1,.55,.34,.2,.12].forEach((a,i)=>{blade(f*r(.97,1.05),1.0*a,.7-.09*i,t);K.hiss('highpass',5500,4500,.6,.10*a,.02,t,.0008);K.hiss('lowpass',900,300,.7,.12*a,.03,t);t+=[.15,.10,.07,.045,0][i]*r(.9,1.1)})},
 catch(v,d,kit){if(!ready(kit))return;K.hiss('lowpass',1500,380,.7,.42,.06,0,.002);K.hiss('bandpass',2300,1500,.9,.18,.04);blade(r(1250,1400),.2,.45,.01);silk(.45,.2,.02)},
 // edge on edge: a thin singing scrape that rises as the blades slide
 grind(v,d,kit){if(!ready(kit))return;const D=d||1;shot(brushy,.62,D,'bandpass',3300,6100,9,0,D*.12,1.2);shot(brushy,.42,D*.95,'bandpass',5200,8200,12,.02,D*.2,1.4);K.hiss('bandpass',2100,2900,16,.16,D,0,.1);for(let t=.05;t<D-.15;t+=r(.09,.2))blade(r(1300,1800),r(.04,.10),r(.2,.4),t);silk(.3,.4,D*.4)},
 // air over wet paper, barely there
 on(kit){if(!ready(kit)||wind||K.ctx.state!='running')return;const A=K.ctx,s=A.createBufferSource(),f=A.createBiquadFilter(),g=A.createGain(),l=A.createOscillator(),lg=A.createGain();s.buffer=K.noise;s.loop=true;f.type='bandpass';f.frequency.value=430;f.Q.value=.9;l.frequency.value=.23;lg.gain.value=150;l.connect(lg).connect(f.frequency);g.gain.value=0;g.gain.setValueAtTime(0,A.currentTime);g.gain.linearRampToValueAtTime(.022,A.currentTime+.5);s.connect(f).connect(g).connect(K.out);s.start();l.start();wind={s,l,g}},
 off(){if(!wind)return;const{s,l,g}=wind,n=K.ctx.currentTime;wind=null;g.gain.cancelScheduledValues(n);g.gain.setTargetAtTime(0,n,.03);s.stop(n+.2);l.stop(n+.2)}};
