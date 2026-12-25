// Hears a breath. A breath is noise: sound spread evenly over neighbouring tones. A voice or music has sharp peaks, so it does not count.
export class Mic{
 constructor(){this.blow=0;this.level=-90;this.floor=-70;this.ref=-30;this.flat=0;this.on=false;this.open=false;this.peak=-90}
 async start(ctx){this.stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}});this.ctx=ctx;const a=this.an=ctx.createAnalyser();a.fftSize=2048;a.smoothingTimeConstant=0;a.minDecibels=-120;this.src=ctx.createMediaStreamSource(this.stream);this.src.connect(a);this.d=new Float32Array(a.frequencyBinCount);const hz=ctx.sampleRate/2048;this.lo=Math.max(3,Math.round(110/hz));this.hi=Math.min(this.d.length-9,Math.round(6500/hz));this.open=true;this.fresh=1;this.stream.getTracks()[0].onended=()=>{this.open=false;this.blow=0;this.onlost?.()}}
 stop(){this.open=false;this.blow=0;this.stream?.getTracks().forEach(t=>{t.onended=null;t.stop()});this.src?.disconnect()}
 // learn the sound of the room: call once a frame during the quiet second
 listen(){this.read();if(this.raw>-119)this.quiet=(this.quiet??=[]).concat(this.raw)}
 learn(){const q=(this.quiet||[-70]).sort((a,b)=>a-b);this.floor=Math.max(-95,q[q.length*.6|0]??-70);this.ref=Math.max(this.floor+26,-48);this.quiet=null}
 read(){const d=this.d;this.an.getFloatFrequencyData(d);let e=0,fs=0,w=0;for(let i=this.lo;i<this.hi;i+=9){let s=0,l=0;for(let k=0;k<9;k++){const v=Math.max(-140,d[i+k]);s+=10**(v/10);l+=v}s/=9;l/=9;const f=10**(l/10)/s,q=Math.sqrt(s);e+=s*9;fs+=f*q;w+=q}this.raw=10*Math.log10(e+1e-14);const f=w?fs/w:0;this.flat+=(f-this.flat)*(f<this.flat?.5:.3);this.level+=(this.raw-this.level)*(this.raw>this.level?.6:.3)}
 update(dt){if(!this.open){this.blow=0;return 0}this.read();const need=this.floor+11,sure=this.level>need&&this.flat>.45;this.since=sure?(this.since||0)+dt:0;const ok=this.on?this.level>this.floor+7&&this.flat>.38:this.since>.07;this.on=ok;let s=0;
  if(ok){if(this.level>this.ref)this.ref+=(this.level-this.ref)*Math.min(1,dt*8);else if(this.level<this.ref-8)this.ref-=dt*1.5;this.ref=Math.max(this.ref,this.floor+18);const k=(this.level-need)/Math.max(6,this.ref-5-need);s=.42+.58*Math.min(1,Math.max(0,k))}
  else{const up=this.level>this.floor;this.floor+=(this.level-this.floor)*Math.min(1,dt*(up?.12:1.5));this.floor=Math.max(-95,this.floor)}
  this.blow+=(s-this.blow)*Math.min(1,dt*(s>this.blow?18:9));if(this.blow<.02)this.blow=0;return this.blow}}
