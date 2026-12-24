// The last page: stars gather into the words, over a dark sea that carries them back.
const $=s=>document.querySelector(s),calm=matchMedia('(prefers-reduced-motion:reduce)').matches,box=$('#quote');let raf=0,playing=false,skip=0;
function build(){const c=document.createElement('canvas'),art=$('#art');art.replaceChildren(c);const d=Math.min(2,devicePixelRatio||1),W=c.width=innerWidth*d,H=c.height=innerHeight*d,g=c.getContext('2d'),hz=H*.74,m=innerWidth/innerHeight<.85,L=m?['Tell me,','what is it you','plan to do with','your one wild','and precious','life?']:['Tell me, what is it','you plan to do with your','one wild and precious life?'];
 let f=100;const face=s=>`${s}px Gloock,Georgia,serif`;g.font=face(f);const w=Math.max(...L.map(t=>g.measureText(t).width));f=Math.min(100*W*(m?.84:.76)/w,H*.135);const lh=f*1.22,y0=hz*(m?.47:.45)-(L.length-1)*lh/2;$('#quote footer').style.top=(y0+(L.length-1)*lh+f*(m?1.15:1.05))/d+'px';
 const T=document.createElement('canvas');T.width=W;T.height=hz;const x=T.getContext('2d',{willReadFrequently:true});x.font=face(f);x.textAlign='center';x.textBaseline='middle';x.fillStyle='#fff';L.forEach((t,i)=>x.fillText(t,W/2,y0+i*lh));
 const px=x.getImageData(0,0,W,hz).data,pts=[],st=Math.max(2,Math.round(f/17));for(let y=0;y<hz;y+=st)for(let q=0;q<W;q+=st)if(px[((y|0)*W+q)*4+3]>140)pts.push([q,y]);
 const max=matchMedia('(pointer:coarse)').matches?1500:3000,keep=Math.min(1,max/pts.length),S=pts.filter(()=>Math.random()<keep).map(([a,b])=>({a,b,x:Math.random()*W,y:Math.random()*hz*.97,d:Math.random()*1.3+a/W*.9,s:(.5+Math.random()**3*1.9)*d,p:Math.random()*6.3,c:['#fff6e0','#ffffff','#cfe0ff','#ffe2b0'][Math.random()*4|0]})),far=Array.from({length:m?160:320},()=>[Math.random()*W,Math.random()**1.4*hz,(.3+Math.random()**4*1.1)*d,Math.random()*6.3]);
 const G=g.createLinearGradient(0,0,0,hz);G.addColorStop(0,'#04060f');G.addColorStop(.6,'#0c1530');G.addColorStop(1,'#2b3a63');const s2=g.createLinearGradient(0,hz,0,H);s2.addColorStop(0,'#1c2a4e');s2.addColorStop(.5,'#0a1228');s2.addColorStop(1,'#04060f');const t0=performance.now()-skip;
 // the words in warm light, made once
 x.globalCompositeOperation='source-in';const tg=x.createLinearGradient(0,y0-lh,0,y0+lh*L.length);tg.addColorStop(0,'#fff9ea');tg.addColorStop(1,'#ffdca0');x.fillStyle=tg;x.fillRect(0,0,W,hz);
 const draw=now=>{const t=calm?9:(now-t0)/1000;g.globalAlpha=1;g.fillStyle=G;g.fillRect(0,0,W,hz+1);g.fillStyle='#fff';for(const[a,b,s,p]of far){g.globalAlpha=.3+.4*Math.abs(Math.sin(t*.7+p));g.fillRect(a,b,s,s)}
  const on=Math.max(0,Math.min(1,(t-1.7)/1.7));for(const q of S){let u=Math.max(0,Math.min(1,(t-.3-q.d)/1.5));u=u*u*(3-2*u);const X=q.x+(q.a-q.x)*u,Y=q.y+(q.b-q.y)*u-Math.sin(u*Math.PI)*H*.04,r=q.s*(1+.5*Math.sin(t*2.1+q.p));g.globalAlpha=Math.min(1,.35+.65*u)*(1-.55*on*(q.s<1.2*d?1:0));g.fillStyle=q.c;g.fillRect(X-r/2,Y-r/2,r,r);if(q.s>1.75*d){g.globalAlpha*=.5+.5*Math.sin(t*1.7+q.p);g.fillRect(X-r*2.4,Y-.25*d,r*4.8,.5*d);g.fillRect(X-.25*d,Y-r*2.4,.5*d,r*4.8)}}
  g.globalAlpha=on*.94;g.drawImage(T,0,0);g.globalAlpha=1;g.fillStyle=s2;g.fillRect(0,hz,W,H-hz);
  // the sea carries the words back in broken strips
  const step=3*d;for(let y=0;y<H-hz;y+=step){const k=y/(H-hz),sy=hz-y*2.1;if(sy<=step*2)break;g.globalAlpha=on*.5*(1-k)**.8*(.7+.3*Math.sin(y*.21/d-t*2.3));g.drawImage(T,0,sy-step*2.1,W,step*2.1,Math.sin(y*.09/d+t*1.6)*(2+k*22)*d,hz+y,W,step*.8)}
  g.globalAlpha=.5;g.fillStyle='#6d80b4';g.fillRect(0,hz-.5*d,W,d);if(playing&&!calm)raf=requestAnimationFrame(draw)};playing=true;draw(performance.now())}
export const ready=()=>document.fonts.load('40px Gloock','Tell me').catch(()=>{});
export function play(){stop();build();box.classList.add('go')}
export function stop(){playing=false;cancelAnimationFrame(raf);box.classList.remove('go')}
// after a turn of the phone the words are simply there again
let rs=0;addEventListener('resize',()=>{clearTimeout(rs);rs=setTimeout(()=>{if(box.classList.contains('go')){cancelAnimationFrame(raf);skip=9000;build();skip=0}},180)});
