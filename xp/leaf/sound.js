// All sound is made here, live. It is soft and made of clear tones, never hiss: hiss from the speakers would sound like a breath to the microphone.
import{Music}from'./music.js';
let A,out,room,on=true,song,bus,wetG;export let tap;
const hz=m=>440*2**((m-69)/12),V=v=>{const g=A.createGain();g.gain.value=v;return g};
export const context=()=>{if(!A){A=new(window.AudioContext||window.webkitAudioContext)();out=V(on?.8:0);const c=A.createDynamicsCompressor();out.connect(c).connect(A.destination);tap=c;const L=A.sampleRate*3|0,ir=A.createBuffer(2,L,A.sampleRate);for(let k=0;k<2;k++){const x=ir.getChannelData(k);let l=0;for(let i=0;i<L;i++){l+=((Math.random()*2-1)-l)*(.4-.3*i/L);x[i]=l*(1-i/L)**3}}room=A.createConvolver();room.buffer=ir;wetG=V(.42);room.connect(wetG).connect(out);bus=V(.9);bus.connect(out)}A.resume();return A};
export const setOn=v=>{on=v;if(A)out.gain.setTargetAtTime(v?.8:0,A.currentTime,.08)};
// a soft wooden key, like a kalimba
function key(m,v=.12,when=0,len=2.2){if(!A)return;const t=A.currentTime+when,g=V(0),o=A.createOscillator(),p=A.createOscillator(),q=V(.22);o.frequency.value=hz(m);p.frequency.value=hz(m)*3.01;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+len);q.gain.setValueAtTime(.22,t);q.gain.exponentialRampToValueAtTime(.001,t+.25);o.connect(g);p.connect(q).connect(g);g.connect(out);g.connect(room);o.start(t);p.start(t);o.stop(t+len);p.stop(t+len)}
export function tick(place,play){if(!A||A.state!=='running'||!on)return;song??=new Music(A,bus,room);song.warm();song.upto(A.currentTime+1.2,place,play)}
export const gust=()=>{if(!A)return;const c=song?.chord||[38,57,62,66],n=[...c.slice(1).map(m=>m+12),...c.slice(1).map(m=>m+24)];song?.strings(c.slice(1).map(m=>m+12),A.currentTime,1.6,.02);n.forEach((m,i)=>key(m,.034,i*.11,1.7))};
export const hush=v=>{if(A){bus.gain.setTargetAtTime(v?.3:.85,A.currentTime,.25);wetG.gain.setTargetAtTime(v?.15:.42,A.currentTime,.25)}};
export const lift=()=>A&&key(79,.05,0,1);
export const chirp=()=>{if(!A)return;for(let i=0;i<3;i++){const t=A.currentTime+i*.13,o=A.createOscillator(),g=V(0);o.frequency.setValueAtTime(3100+i*260,t);o.frequency.exponentialRampToValueAtTime(4300,t+.05);o.frequency.exponentialRampToValueAtTime(2800,t+.1);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.035,t+.02);g.gain.linearRampToValueAtTime(0,t+.1);o.connect(g);g.connect(out);g.connect(room);o.start(t);o.stop(t+.12)}};
export const splash=()=>{if(!A)return;for(let i=0;i<7;i++){const t=A.currentTime+i*.055*(1+i*.2),o=A.createOscillator(),g=V(0),f=420+Math.random()*500;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*2.1,t+.09);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.09/(1+i*.4),t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+.14);o.connect(g);g.connect(out);g.connect(room);o.start(t);o.stop(t+.16)}end()};
export const end=()=>{[78,74,71,66].forEach((m,i)=>key(m,.09,.15+i*.24,2.6))};
export const catchLeaf=()=>{key(45,.2,0,.4);key(52,.1,.04,.3);end()};
