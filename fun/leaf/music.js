// The music, made live: a felt piano and slow strings. One tune per place (forest, meadow, village), all in related keys and one tempo, so they flow into each other.
// Each time a tune comes round it is arranged anew: alone, with strings, an octave up, or only its chords. It never ends.
const hz=m=>440*2**((m-69)/12),BEAT=60/74;
// chords: [bass, then the notes above it]. tune: [note, beats], 0 = rest. 8 bars of 4 beats
const TUNES={
 meadow:{ch:[[38,57,62,66],[37,57,64,69],[35,54,62,66],[31,55,59,62],[42,57,62,69],[43,59,62,67],[45,57,62,64],[45,57,61,64]],
  a:[[78,1.5],[76,.5],[74,1],[69,1],[76,2],[73,1],[76,1],[74,1.5],[73,.5],[71,1],[66,1],[71,3],[69,1],[69,1],[74,1],[78,2],[79,1.5],[78,.5],[76,1],[74,1],[76,3],[74,1],[73,3],[0,1]],
  b:[[78,1.5],[76,.5],[74,1],[69,1],[76,2],[73,1],[76,1],[74,1.5],[76,.5],[78,1],[81,1],[79,3],[78,1],[78,1],[74,1],[69,2],[71,1.5],[74,.5],[79,1],[78,1],[76,2],[74,1],[76,1],[74,3],[0,1]],last:[38,57,62,66]},
 forest:{ch:[[35,54,61,66],[31,54,59,66],[38,57,62,66],[33,57,61,64],[35,54,62,66],[31,55,59,66],[40,55,62,67],[42,57,61,64]],
  a:[[78,3],[76,1],[74,2],[71,2],[69,3],[71,.5],[74,.5],[76,4],[78,2],[81,1],[78,1],[74,2],[71,1],[74,1],[76,1.5],[74,.5],[71,2],[73,3],[0,1]],
  b:[[66,1],[71,1],[78,2],[76,1.5],[74,.5],[71,2],[74,1],[73,1],[69,2],[69,1],[73,1],[76,2],[78,2],[74,2],[79,2],[78,1],[74,1],[76,2],[71,1],[73,1],[71,3],[0,1]],last:[35,54,62,66]},
 village:{ch:[[43,59,62,67],[42,57,62,69],[40,55,59,67],[36,55,60,64],[35,55,62,67],[33,55,60,64],[38,57,60,64],[38,54,60,69]],
  a:[[74,1],[71,1],[67,1],[71,1],[69,2],[74,2],[79,1.5],[78,.5],[76,1],[71,1],[76,3],[74,1],[74,1],[79,1],[83,2],[81,1.5],[79,.5],[76,2],[74,2],[72,1],[69,1],[69,3],[0,1]],
  b:[[74,1],[71,1],[67,1],[71,1],[69,2],[74,2],[79,1.5],[78,.5],[76,1],[71,1],[72,3],[76,1],[74,1],[71,1],[67,2],[69,1.5],[71,.5],[72,1],[76,1],[74,2],[69,1],[66,1],[67,3],[0,1]],last:[43,59,62,67]}};
export class Music{
 constructor(A,dry,wet){this.A=A;this.R=Math.random;this.dry=dry;this.wet=wet;this.keys={};this.next=0;this.n=0;this.chord=TUNES.forest.ch[0];
  const real=[0,1,.62,.42,.3,.2,.15,.1,.07,.05,.035,.02],w=A.createPeriodicWave(new Float32Array(real.length),new Float32Array(real));this.wave=w}
 // one struck string, worked out once for every third key and tuned from there
 key(m){const k=Math.round(m/3)*3;if(!this.keys[k]){const S=24000,f0=hz(k),len=Math.min(6,2.2+4*(76-k)/40+1.2),n=S*Math.max(2,len)|0,b=this.A.createBuffer(1,n,S),d=b.getChannelData(0),B=.00022*2**((k-60)/14);
   for(let p=1;p<=14;p++){const f=p*f0*Math.sqrt(1+B*p*p);if(f>8000)break;const a=Math.abs(Math.sin(Math.PI*p*.121))*p**-.75*Math.exp(-p*(.13+.002*(k-40))),dec=(.5+.17*p)*(f0/260)**.55;
    for(const[det,g]of[[-.00022,.55],[.0003,.45]]){const w=2*Math.PI*f*(1+det)/S,c=2*Math.cos(w);let y1=Math.sin(-w+p),y2=Math.sin(-2*w+p),e=a*g*.82,s=a*g*.18;const q=Math.exp(-dec*2.3/S),r=Math.exp(-dec*.62/S);for(let i=0;i<n;i++){const y=c*y1-y2;y2=y1;y1=y;d[i]+=y*(e+s);e*=q;s*=r}}}
   let pk=0,l=0;for(let i=0;i<S*.03;i++){l+=((Math.random()*2-1)-l)*.05;d[i]+=l*.5*Math.exp(-i/S*160)}for(let i=0;i<n;i++){d[i]*=Math.min(1,i/(S*.005))*Math.min(1,(n-i)/(S*.5));pk=Math.max(pk,Math.abs(d[i]))}for(let i=0;i<n;i++)d[i]/=pk;this.keys[k]=b}return[this.keys[k],2**((m-k)/12)]}
 warm(){for(let k=30;k<=96;k+=3)if(!this.keys[k]){this.key(k);return}}
 note(m,t,v,hold=3){const A=this.A,[b,r]=this.key(m),s=A.createBufferSource(),f=A.createBiquadFilter(),g=A.createGain(),p=A.createStereoPanner?A.createStereoPanner():A.createGain();s.buffer=b;s.playbackRate.value=r;f.type='lowpass';f.frequency.value=700+v*9000+(m-50)*22;f.Q.value=.2;g.gain.setValueAtTime(v,t);g.gain.setTargetAtTime(0,t+hold,.35);if(p.pan)p.pan.value=Math.max(-.5,Math.min(.5,(m-64)/50));s.connect(f).connect(g).connect(p);p.connect(this.dry);p.connect(this.wet);s.start(t);s.stop(t+hold+2.5)}
 strings(ns,t,len,v){const A=this.A;for(const[i,m]of ns.entries())for(const d of[-6,5]){const o=A.createOscillator(),f=A.createBiquadFilter(),g=A.createGain(),l=A.createOscillator(),lg=A.createGain();o.setPeriodicWave(this.wave);o.frequency.value=hz(m);o.detune.value=d;l.frequency.value=4.6+i*.23;lg.gain.setValueAtTime(0,t);lg.gain.linearRampToValueAtTime(5,t+1.4);l.connect(lg).connect(o.detune);f.type='lowpass';f.frequency.setValueAtTime(500,t);f.frequency.linearRampToValueAtTime(1100,t+len*.5);f.frequency.linearRampToValueAtTime(500,t+len+.8);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+Math.min(1.3,len*.45));g.gain.setValueAtTime(v,t+Math.max(len*.7,1.3));g.gain.linearRampToValueAtTime(0,t+len+1);o.connect(f).connect(g);g.connect(this.dry);g.connect(this.wet);for(const q of[o,l]){q.start(t);q.stop(t+len+1.1)}}}
 // write the music up to time `to`; place = where the leaf is, play = in flight (fuller) or not
 upto(to,place,play){if(!this.next)this.next=this.A.currentTime+.4;if(this.next<this.A.currentTime-.3){this.next=this.A.currentTime+.2;this.bar=null}
  while(this.next<to){const R=this.R;if(this.bar==null||this.bar>=8){this.bar=0;this.T=TUNES[place];const kinds=['piano','strings','high','chords'];this.kind=this.n===0?'chords':!play&&this.n%2===0?'chords':kinds[this.n%4===3?3:(this.n-1)%4%3];this.half=this.kind==='chords'?4:8;this.part=this.n%2?this.T.a:this.T.b;this.n++;
     this.mel=[];let b=0;for(const[m,d]of this.part){if(m)this.mel.push([b,m,d]);b+=d}}
   const T=this.T,bar=this.bar,t=this.next,k=this.kind,end=bar===7&&this.part===T.b,c=end?T.last:T.ch[bar];this.chord=c;const soft=play?1:.8,late=()=>R()*.018;
   // left hand: a slow rolling figure, never quite the same
   const up=[c[0],c[1],c[2],c[3],c[2],c[1],c[2],c[3]-0],hole=R()<.3?5+(R()*3|0):9;this.note(c[0],t+late(),.36*soft,BEAT*3.6);if(R()<.5&&c[0]<40)this.note(c[0]+12,t+.02+late(),.16*soft,BEAT*3);
   for(let i=1;i<(end?5:8);i++){if(i===hole)continue;this.note(up[i],t+i*BEAT/2+late(),(.13+.05*(i%4===0)+R()*.035)*soft*(k==='strings'?.85:1),BEAT*(2.6-i*.18))}
   if(k!=='chords')for(const[b,m,d]of this.mel)if(b>=bar*4&&b<bar*4+4){const tt=t+(b-bar*4)*BEAT+late()+.012,v=(.36+.07*(b%4===0)+.05*Math.sin(b/32*Math.PI)+R()*.03)*soft;this.note(m,tt,v,d*BEAT+.35);if(k==='high')this.note(m+12,tt+.012,v*.32,d*BEAT+.3);if(d>=2&&R()<.3)this.note(c[1+(R()*3|0)]+12,tt+BEAT*1.5,.12*soft,BEAT*2)}
   if(k==='strings'||k==='high'||(k==='chords'&&bar%2===0))this.strings(c.slice(1),t,4*BEAT,(k==='strings'?.021:.012)*soft);if(k==='strings')this.strings([c[0]+(c[0]<36?12:0)],t,4*BEAT,.024*soft);
   this.next+=4*BEAT*(end?1.04:1);this.bar++;if(this.bar>=this.half)this.bar=8}}
}
