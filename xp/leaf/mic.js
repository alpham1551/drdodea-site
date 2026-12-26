// Hears a breath. A breath is noise: sound spread evenly over neighbouring tones. A voice or music has sharp peaks, so it does not count.
// The game also listens to its own music (tap) and takes away what the speakers send back into the microphone.
const NB=12;
export class Mic{
 constructor(){this.blow=0;this.level=-90;this.floor=-70;this.ref=-30;this.flat=0;this.on=false;this.open=false;this.g=new Float32Array(NB);this.own=new Float32Array(NB);this.m=new Float32Array(NB)}
 async start(ctx,tap){this.stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}});this.ctx=ctx;const a=this.an=ctx.createAnalyser();a.fftSize=2048;a.smoothingTimeConstant=0;this.src=ctx.createMediaStreamSource(this.stream);this.src.connect(a);if(tap&&!this.ear){this.ear=ctx.createAnalyser();this.ear.fftSize=2048;this.ear.smoothingTimeConstant=0;tap.connect(this.ear);this.o=new Float32Array(1024)}
  this.d=new Float32Array(a.frequencyBinCount);const hz=ctx.sampleRate/2048;this.lo=Math.max(3,Math.round(110/hz));this.hi=Math.min(this.d.length-9,Math.round(6500/hz));const n=Math.ceil((this.hi-this.lo)/9);this.band=Array.from({length:n},(_,i)=>Math.min(NB-1,Math.floor(NB*Math.log((this.lo+i*9+4.5)/this.lo)/Math.log(this.hi/this.lo))));this.g.fill(0);this.open=true;this.stream.getTracks()[0].onended=()=>{this.open=false;this.blow=0;this.onlost?.()}}
 stop(){this.open=false;this.blow=0;this.stream?.getTracks().forEach(t=>{t.onended=null;t.stop()});this.src?.disconnect()}
 // learn the sound of the room, and how loudly the music comes back: call once a frame during the quiet second
 listen(){this.read(1/60);if(this.raw>-119){(this.quiet??=[]).push(this.raw);(this.back??=[]).push(Array.from(this.m,(v,b)=>this.own[b]>1e-9?v/this.own[b]:-1))}}
 learn(){const mid=(a,p)=>{a.sort((x,y)=>x-y);return a[a.length*p|0]};let top=0;for(let b=0;b<NB;b++){const r=(this.back||[]).map(q=>q[b]).filter(v=>v>=0);this.g[b]=r.length>8?Math.min(4,mid(r,.9)*1.5):-1;top=Math.max(top,this.g[b])}for(let b=0;b<NB;b++)if(this.g[b]<0)this.g[b]=top;this.floor=Math.max(-95,mid(this.quiet?.length?this.quiet:[-70],.6));this.ref=Math.max(this.floor+26,-48);this.quiet=this.back=null}
 read(dt){const d=this.d,m=this.m,own=this.own;this.an.getFloatFrequencyData(d);if(this.ear)this.ear.getFloatFrequencyData(this.o);const keep=Math.exp(-dt/.35);const o=new Float32Array(NB);m.fill(0);const n=this.band.length,S=this.s??=new Float32Array(n),F=this.f??=new Float32Array(n);
  for(let k=0;k<n;k++){let s=0,l=0,w=0;for(let j=0;j<9;j++){const i=this.lo+k*9+j,v=Math.max(-140,d[i]);s+=10**(v/10);l+=v;if(this.ear)w+=10**(Math.max(-140,this.o[i])/10)}S[k]=s;F[k]=10**(l/90)/(s/9);const b=this.band[k];m[b]+=s;o[b]+=w}
  for(let b=0;b<NB;b++)own[b]=Math.max(o[b],own[b]*keep);
  let e=0,all=0,fs=0,w=0,ts=0,tw=0;for(let k=0;k<n;k++){const b=this.band[k],part=m[b]>0?Math.max(0,1-2.8*this.g[b]*own[b]/m[b]):0,s=S[k]*part,q=Math.sqrt(s);e+=s;all+=S[k];{const z=Math.sqrt(S[k]);ts+=F[k]*z;tw+=z}fs+=F[k]*q;w+=q}
  this.raw=10*Math.log10(all+1e-14);this.tone=(this.tone??.5)+((tw?ts/tw:0)-(this.tone??.5))*.3;const lv=10*Math.log10(e+1e-14),f=w?fs/w:0;this.flat+=(f-this.flat)*(f<this.flat?.5:.3);this.level+=(lv-this.level)*(lv>this.level?.6:.3);if(this.level<-120)this.level=-120}
 update(dt){if(!this.open){this.blow=0;return 0}this.read(dt);this.calm=(this.calm??this.raw)+(this.raw-(this.calm??this.raw))*Math.min(1,dt*8);this.room=Math.min(this.calm,(this.room??this.calm)+dt); // the quietest the room has been lately, so the floor cannot sink below it while music covers it
  const need=this.floor+11,real=this.level>this.raw-13,sure=real&&this.level>need&&this.flat>.45; // real: a fair share of all that is heard, not a crumb left over from the music
  this.since=sure?(this.since||0)+dt:0;const ok=this.on?real&&this.level>this.floor+7&&this.flat>.38:this.since>.09;this.on=ok;let s=0;
  if(ok){if(this.level>this.ref)this.ref+=(this.level-this.ref)*Math.min(1,dt*8);else if(this.level<this.ref-8)this.ref-=dt*1.5;this.ref=Math.max(this.ref,this.floor+18);const k=(this.level-need)/Math.max(6,this.ref-5-need);s=.42+.58*Math.min(1,Math.max(0,k))}
  else{const lv=Math.max(this.level,this.floor-3),up=lv>this.floor;this.floor+=(lv-this.floor)*Math.min(1,dt*(up?.12:1));this.floor=Math.max(-95,this.room-11,this.floor);
   // when nobody blows, keep learning how the music comes back (the volume may change)
   if(!this.since)for(let b=0;b<NB;b++)if(this.own[b]>1e-9){const r=Math.min(4,this.m[b]/this.own[b]);if(r<this.g[b])this.g[b]+=(r-this.g[b])*Math.min(1,dt*.35);else if(this.tone<.42)this.g[b]+=(r-this.g[b])*Math.min(1,dt*3)}}
  this.blow+=(s-this.blow)*Math.min(1,dt*(s>this.blow?18:9));if(this.blow<.02)this.blow=0;return this.blow}}
