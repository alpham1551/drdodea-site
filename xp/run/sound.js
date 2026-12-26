// All sound is generated here; nothing is downloaded.
let A,out,wind,roar,noise;export let on=false;
function src(loop=true){const s=A.createBufferSource();s.buffer=noise;s.loop=loop;return s}
export function enable(v){if(v&&!A){A=new(window.AudioContext||window.webkitAudioContext)();noise=A.createBuffer(1,A.sampleRate*4,A.sampleRate);const d=noise.getChannelData(0);let b=0;for(let i=0;i<d.length;i++){const w=Math.random()*2-1;b=(b+.04*w)/1.04;d[i]=w*.35+b*4}
  out=A.createGain();out.gain.value=0;out.connect(A.destination);
  wind=A.createGain();wind.gain.value=0;const f=A.createBiquadFilter();f.type='bandpass';f.frequency.value=420;f.Q.value=.7;const l=A.createOscillator(),lg=A.createGain();l.frequency.value=.13;lg.gain.value=220;l.connect(lg).connect(f.frequency);l.start();const s=src();s.connect(f).connect(wind).connect(out);s.start();
  roar=A.createGain();roar.gain.value=0;for(const[fr,q,g]of[[520,1.2,.7],[980,2,.6],[1650,2.5,.35]]){const s=src(),f=A.createBiquadFilter(),k=A.createGain(),o=A.createOscillator(),og=A.createGain();s.playbackRate.value=.8+Math.random()*.4;f.type='bandpass';f.frequency.value=fr;f.Q.value=q;k.gain.value=g;o.frequency.value=2+Math.random()*4;og.gain.value=g*.35;o.connect(og).connect(k.gain);o.start();s.connect(f).connect(k).connect(roar);s.start()}roar.connect(out)}
 on=v;if(A){A.resume();out.gain.setTargetAtTime(v?.8:0,A.currentTime,.08)}}
const hit=(fr,g,d,type='lowpass')=>{if(!on)return;const s=src(false),f=A.createBiquadFilter(),k=A.createGain();f.type=type;f.frequency.value=fr;k.gain.setValueAtTime(g,A.currentTime);k.gain.exponentialRampToValueAtTime(.001,A.currentTime+d);s.connect(f).connect(k).connect(out);s.start(0,Math.random()*3,d+.05)};
export const step=(soft=1)=>hit(260,.55*soft,.10),gun=()=>{hit(2400,1.1,.22);hit(180,1.2,.35)},whoosh=()=>hit(900,.5,.7,'bandpass');
export const levels=(w,r)=>{if(on){wind.gain.setTargetAtTime(w,A.currentTime,.4);roar.gain.setTargetAtTime(r,A.currentTime,.25)}};
