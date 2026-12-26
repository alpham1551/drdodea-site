// Fight sounds only, made in code. Plain set for the bare version; each universe gets its own set later.
let A,out,noise;
export function wake(){if(A){A.resume();return}A=new(window.AudioContext||window.webkitAudioContext)();out=A.createDynamicsCompressor();out.threshold.value=-14;const g=A.createGain();g.gain.value=.8;out.connect(g).connect(A.destination);noise=A.createBuffer(1,A.sampleRate*2,A.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
const rnd=(a,b)=>a+Math.random()*(b-a);
function hiss(type,f0,f1,q,vol,dur,at=0,attack=.002){const t=A.currentTime+at,s=A.createBufferSource(),f=A.createBiquadFilter(),g=A.createGain();s.buffer=noise;s.loop=true;f.type=type;f.Q.value=q;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+dur);g.gain.value=.0001;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+attack);g.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(f).connect(g).connect(out);s.start(t,Math.random());s.stop(t+dur+.02)}
function tone(f0,f1,vol,dur,type='sine',at=0){const t=A.currentTime+at,o=A.createOscillator(),g=A.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+Math.min(dur,.12));g.gain.value=.0001;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.002);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g).connect(out);o.start(t);o.stop(t+dur+.02)}
const S={
 clash(v){const b=rnd(1450,1900);[1,1.52,2.37,3.11,4.63].forEach((r,i)=>tone(b*r*rnd(.99,1.01),b*r,.13*v/(1+i*.6),rnd(.35,.8)*v/(1+i*.35)));hiss('highpass',3500,2500,.5,.5*v,.07);tone(210,90,.4*v,.09,'triangle')},
 swing(v){hiss('bandpass',500+300*v,1500+900*v,1.3,.05+.3*v,.17+.06*v,0,.07)},
 step(v){hiss('lowpass',520,180,.7,.18+.12*v,.08);tone(95,55,.14,.07)},
 land(){hiss('lowpass',700,120,.7,.6,.2);tone(110,42,.55,.2)},
 slide(v,d){hiss('bandpass',900,420,.8,.3,Math.max(.25,d),0,.04)},
 thud(v){tone(150,48,.8*v,.2);hiss('lowpass',1300,250,.7,.6*v,.1)},
 hurt(v){tone(170,45,.9,.24);hiss('lowpass',1900,220,.7,.9,.14);hiss('bandpass',300,170,2,.35,.25,.05)},
 fall(v){tone(120,34,.95,.34);hiss('lowpass',800,90,.7,.9,.32);tone(90,40,.4,.2,'sine',.17)},
 drop(v){[0,.11,.19,.24].forEach((d,i)=>{tone(rnd(1500,2100),1400,.14/(1+i),.28,'sine',d);hiss('highpass',3000,2500,.5,.18/(1+i),.03,d)})},
 catch(v){hiss('lowpass',2400,500,.7,.4,.05);tone(260,120,.3,.06,'triangle')},
 grind(v,d){hiss('bandpass',2600,3700,7,.22,d,0,.1);hiss('bandpass',4300,3300,9,.13,d,0,.2)}};
 // (early: clicked with no ring on screen)
S.early=()=>{tone(150,96,.42,.13,'square');tone(98,70,.42,.2,'square',.09)};
// a universe may bring its own set: {clash(v,d,kit), ..., on(kit), off(kit)}; what it leaves out falls back to the plain set
export const kit={hiss,tone,rnd,plain:S,get ctx(){return A},get out(){return out},get noise(){return noise}};
export const play=(k,v=1,d=.3,set)=>{if(A&&A.state=='running')(set?.[k]||S[k])?.(v,d,kit)};
