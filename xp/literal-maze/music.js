// The music, made live in the page: a felt piano, a music box and soft strings, all in 3/4.
// "house" (G major) plays in levels 1 and 2, "night" (E minor, slower) in level 3. It starts bare and fills up as you get closer to the exit.
const hz=m=>440*2**((m-69)/12);
// ch: [bass, three chord notes] per bar. a, b: [note, beats], 0 = rest
const TUNES={
 house:{beat:60/104,ch:[[43,59,62,67],[42,57,62,66],[40,55,59,64],[36,55,60,64],[47,55,62,67],[45,57,60,64],[38,57,60,66],[43,59,62,67]],
  a:[[71,1.5],[74,.5],[79,1],[78,2],[69,1],[71,1],[67,1],[71,1],[76,2],[72,1],[74,1],[71,1],[67,1],[72,1.5],[71,.5],[69,1],[66,1],[69,1],[72,1],[71,2],[0,1]],
  chb:[[40,55,59,64],[47,54,59,62],[36,55,60,64],[43,59,62,67],[45,57,60,64],[47,55,62,67],[38,57,60,66],[38,57,60,66]],
  b:[[79,1.5],[78,.5],[76,1],[74,2],[71,1],[72,1],[76,1],[79,1],[83,2],[79,1],[81,1.5],[79,.5],[76,1],[74,1],[71,1],[67,1],[69,1],[72,1],[76,1],[74,2],[0,1]]},
 night:{beat:60/78,ch:[[40,55,59,64],[45,57,60,64],[40,55,59,64],[35,54,57,63],[36,55,60,64],[43,55,59,62],[45,57,60,64],[35,54,57,63]],
  a:[[71,2],[76,1],[72,2],[71,1],[67,2],[64,1],[66,3],[67,1],[71,1],[76,1],[74,2],[71,1],[72,1.5],[71,.5],[69,1],[71,3]],
  chb:[[36,55,60,64],[43,55,59,62],[45,57,60,64],[40,55,59,64],[41,57,60,65],[43,55,59,64],[35,54,57,63],[40,55,59,64]],
  b:[[79,2],[76,1],[74,2],[71,1],[72,1],[76,1],[81,1],[79,2],[76,1],[77,2],[72,1],[71,1],[67,1],[71,1],[69,1],[66,1],[63,1],[64,3]]}};
export class Sound{
 constructor(name){const A=this.A=new(window.AudioContext||window.webkitAudioContext)();this.build(A,name)}
 build(A,name){this.A=A;this.T=TUNES[name];this.next=0;this.bar=0;this.n=0;this.keys={};
  const out=this.out=A.createGain(),lim=A.createDynamicsCompressor();lim.threshold.value=-8;lim.ratio.value=8;out.gain.value=.9;out.connect(lim).connect(A.destination);
  this.music=A.createGain();this.music.gain.value=.62;this.music.connect(out);this.fx=A.createGain();this.fx.gain.value=.7;this.fx.connect(out);
  const n=A.sampleRate*2.2|0,b=A.createBuffer(2,n,A.sampleRate);for(let c=0;c<2;c++){const d=b.getChannelData(c);let l=0;for(let i=0;i<n;i++){l+=((Math.random()*2-1)-l)*.45;d[i]=l*Math.exp(-i/n*6.5)}}
  const v=A.createConvolver(),w=A.createGain();v.buffer=b;w.gain.value=name==='night'?.55:.32;this.wet=A.createGain();this.wet.connect(v).connect(w).connect(out)}
 // one struck string, worked out once for every third key and tuned from there
 key(m){const k=Math.round(m/3)*3;if(!this.keys[k]){const S=24000,f0=hz(k),n=S*Math.max(2,Math.min(5,3.2+4*(76-k)/40))|0,b=this.A.createBuffer(1,n,S),d=b.getChannelData(0),B=.00022*2**((k-60)/14);
   for(let p=1;p<=12;p++){const f=p*f0*Math.sqrt(1+B*p*p);if(f>8000)break;const a=Math.abs(Math.sin(Math.PI*p*.121))*p**-.8*Math.exp(-p*.17),dec=(.5+.17*p)*(f0/260)**.55,w=2*Math.PI*f/S,c=2*Math.cos(w),q=Math.exp(-dec*2.1/S),r=Math.exp(-dec*.6/S);let y1=Math.sin(-w+p),y2=Math.sin(-2*w+p),e=a*.8,s=a*.2;for(let i=0;i<n;i++){const y=c*y1-y2;y2=y1;y1=y;d[i]+=y*(e+s);e*=q;s*=r}}
   let pk=0;for(let i=0;i<n;i++){d[i]*=Math.min(1,i/(S*.005))*Math.min(1,(n-i)/(S*.4));pk=Math.max(pk,Math.abs(d[i]))}for(let i=0;i<n;i++)d[i]/=pk;this.keys[k]=b}return[this.keys[k],2**((m-k)/12)]}
 piano(m,t,v,hold=2,to=this.music){const A=this.A,[b,r]=this.key(m),s=A.createBufferSource(),f=A.createBiquadFilter(),g=A.createGain();s.buffer=b;s.playbackRate.value=r;f.type='lowpass';f.frequency.value=800+v*8000;g.gain.setValueAtTime(v,t);g.gain.setTargetAtTime(0,t+hold,.3);s.connect(f).connect(g);g.connect(to);g.connect(this.wet);s.start(t);s.stop(t+hold+2)}
 box(m,t,v,to=this.music){const A=this.A;for(const[k,a,d]of[[1,1,1.5],[2.01,.28,.8],[5.4,.13,.22]]){const o=A.createOscillator(),g=A.createGain();o.frequency.value=hz(m)*k;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v*a,t+.003);g.gain.exponentialRampToValueAtTime(.0004,t+d);o.connect(g);g.connect(to);g.connect(this.wet);o.start(t);o.stop(t+d+.05)}}
 strings(ns,t,len,v){const A=this.A;for(const m of ns)for(const d of[-6,6]){const o=A.createOscillator(),f=A.createBiquadFilter(),g=A.createGain();o.type='sawtooth';o.frequency.value=hz(m);o.detune.value=d;f.type='lowpass';f.frequency.value=900;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+len*.45);g.gain.linearRampToValueAtTime(0,t+len*1.25);o.connect(f).connect(g);g.connect(this.music);g.connect(this.wet);o.start(t);o.stop(t+len*1.3)}}
 // write the music up to time `to`; full 0..1 = how close you are to the exit
 upto(to,full=0){const A=this.A,T=this.T,B=T.beat,R=Math.random;if(!this.next||this.next<A.currentTime-.3)this.next=A.currentTime+.25;
  while(this.next<to){if(!this.bar){const k=this.n%6;this.rest=k===0;this.B=k===3||k===5;this.voice=k===2||k===3?'piano':'box';this.both=k===4;this.mel=[];let b=0;for(const[m,d]of this.B?T.b:T.a){if(m)this.mel.push([b,m,d]);b+=d}}
   const t=this.next,i=this.bar,c=(this.B?T.chb:T.ch)[i],late=()=>R()*.014;
   this.piano(c[0],t+late(),.3,B*2.6);for(const b of[1,2])if(!(b===2&&R()<.2))for(const m of c.slice(1))this.piano(m,t+b*B+late(),.075+R()*.02,B*.8);
   if(!this.rest)for(const[b,m,d]of this.mel)if(b>=i*3&&b<i*3+3){const at=t+(b-i*3)*B+late();if(this.voice==='box'||this.both)this.box(m+12,at,.085);if(this.voice==='piano'||this.both)this.piano(m,at,.3+R()*.04,d*B+.3)}
   if(full>.3||this.n%6===3)this.strings(c.slice(1),t,3*B,.008+.007*full);if(full>.65&&i%2===0)this.box(c[3]+24,t+B*2.5,.03);
   this.next+=3*B;this.bar++;if(this.bar>=(this.rest?4:8)){this.bar=0;this.n++}}}
 hush(on){this.music.gain.setTargetAtTime(on?0:.62,this.A.currentTime,.15)}
 noise(t,len,f,v,type='bandpass',f2=f){const A=this.A,n=A.sampleRate*len|0,b=A.createBuffer(1,n,A.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;const s=A.createBufferSource(),q=A.createBiquadFilter(),g=A.createGain();s.buffer=b;q.type=type;q.frequency.setValueAtTime(f,t);q.frequency.exponentialRampToValueAtTime(f2,t+len);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0005,t+len);s.connect(q).connect(g);g.connect(this.fx);g.connect(this.wet);s.start(t)}
 tone(t,f,f2,len,v,type='sine'){const A=this.A,o=A.createOscillator(),g=A.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f2,t+len);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.006);g.gain.exponentialRampToValueAtTime(.0005,t+len);o.connect(g);g.connect(this.fx);g.connect(this.wet);o.start(t);o.stop(t+len+.05)}
 // short sounds of things; near = 0..1
 play(name,near=1){if(near<.05)return;const t=this.A.currentTime+.01,n=near;({
  ding:()=>this.box(91,t,.3*n,this.fx),keys:()=>[67,71,74,79].forEach((m,i)=>this.piano(m,t+i*.13,.5*n,.6,this.fx)),strum:()=>[55,59,62,67,71].forEach((m,i)=>this.piano(m,t+i*.035,.4*n,.8,this.fx)),bow:()=>{this.tone(t,440,466,.5,.12*n,'sawtooth')},
  horn:()=>[67,67,74].forEach((m,i)=>this.tone(t+i*.14,hz(m),hz(m),i===2?.5:.12,.13*n,'square')),boom:()=>{this.tone(t,120,48,.45,.7*n);this.noise(t,.08,400,.2*n)},crash:()=>{this.noise(t,.35,5200,.4*n,'highpass',2500);[96,99,103].forEach((m,i)=>this.box(m,t+.05+i*.06,.1*n,this.fx))},
  thud:()=>{this.tone(t,150,70,.16,.5*n);this.noise(t,.06,900,.15*n)},creak:()=>this.tone(t,210,330,.35,.07*n,'sawtooth'),splash:()=>this.noise(t,.6,1800,.35*n,'bandpass',500),purr:()=>{for(let i=0;i<14;i++)this.tone(t+i*.05,64,58,.045,.35*n,'triangle')},squeak:()=>{this.tone(t,2100,2900,.09,.12*n);this.tone(t+.12,2300,3000,.08,.1*n)},
  quack:()=>{this.tone(t,420,260,.16,.2*n,'sawtooth')},click:()=>this.tone(t,1100,700,.04,.2*n,'square'),puff:()=>this.noise(t,.25,900,.25*n,'lowpass',300),boing:()=>this.tone(t,180,520,.28,.25*n),paper:()=>this.noise(t,.18,4200,.13*n,'highpass'),
  press:()=>{this.tone(t,190,80,.14,.6*n);this.box(79,t+.12,.2,this.fx);this.box(86,t+.24,.2,this.fx)},open:()=>{this.tone(t,130,240,.7,.09*n,'sawtooth');this.box(74,t+.5,.14,this.fx)},take:()=>[79,83,86].forEach((m,i)=>this.box(m,t+i*.08,.2,this.fx)),fall:()=>{for(let i=0;i<12;i++)this.tone(t+i*.12,170+i*9,90,.12,.3*n)},done:()=>[67,71,74,79,83].forEach((m,i)=>{this.piano(m,t+i*.14,.5,2,this.fx);this.box(m+12,t+i*.14,.15,this.fx)})}[name]||(()=>{}))()}
}
