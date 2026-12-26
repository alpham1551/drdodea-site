// The way in (a classic iris) and the inked hearts.
import{INK,PAPER,BL,lerp,smooth,stamp}from'./men.js';
const TAU=6.2832;
// the lens closes on the old picture, waits for a blink round the hit, and opens on the new one. Outside it the old picture stays, dimmed, with both fellows standing in it as dark shapes: it never goes black
export function iris(shades,g,from,to,u,S){const W=from.width,H=from.height,m=S.view.m;if(u<=0){g.drawImage(from,0,0);return}if(u>=1){g.drawImage(to,0,0);return}
 const[x,y]=S.px,D=Math.max(Math.hypot(x,y),Math.hypot(W-x,y),Math.hypot(x,H-y),Math.hypot(W-x,H-y))+8*m,s=170*m,A=.42,B=.54;
 const r=u<A?lerp(D,s,1-(1-u/A)**2.6):u<B?s*(1-.10*Math.sin((u-A)/(B-A)*Math.PI)):lerp(s,D,((u-B)/(1-B))**2.3),k=smooth((u-A)/(B-A));
 g.drawImage(from,0,0);g.fillStyle='rgba(38,35,29,.68)';g.fillRect(0,0,W,H);
 const al=smooth((D*.86-r)/(D*.3)),q=al>0&&shades();if(q){g.globalAlpha=al;g.drawImage(q,0,0,W,H)}
 g.globalAlpha=1;g.save();g.beginPath();g.arc(x,y,r,0,TAU);g.clip();g.drawImage(u<A?from:to,0,0);if(u>=A&&k<1){g.globalAlpha=1-k;g.drawImage(from,0,0);g.globalAlpha=1}g.restore();
 // soft edge of the lens, all of it outside the bright part
 for(const[w,a]of[[3,.6],[9,.3],[20,.16]]){g.strokeStyle=`rgba(12,11,9,${a})`;g.lineWidth=w*m;g.beginPath();g.arc(x,y,r+w*m*.3,0,TAU);g.stroke()}}
const HP=new Path2D('M0 1C-.35 .55 -1.12 .1 -1.08 -.45C-1.05 -1 -.35 -1.12 0 -.5C.35 -1.12 1.05 -1 1.08 -.45C1.12 .1 .35 .55 0 1Z'),CRACK=[[.02,-.52],[-.17,-.2],[.13,.02],[-.1,.3],[.06,.52]];
// whole, blinking and empty hearts are inked once; only a heart that is being lost is drawn live
let HS,t=0;export const clock=s=>{t=s};export function heart(g,x,y,r,full,lost,n){if(lost>=0)return ink(g,x,y,r,full,lost,n);HS??=[[1,0],[1,1],[0,0]].map(([f,b])=>stamp(-36,-36,36,36,g=>ink(g,0,0,22,f,-1,0,b),2.5));
 const b=full?.05*Math.sin(t*6.2+n*1.4):0;g.save();g.translate(x,y+r);g.scale((1-b)*r/22,(1+b)*r/22);g.translate(0,-22);HS[!full?2:Math.sin(t*1.1+n*2.1)>.985?1:0](g);g.restore()}
function ink(g,x,y,r,full,lost,n,blink){const L=lost>=0,u=L?lost:full?0:1,gone=!L&&!full,wob=L?Math.sin(u*34)*.2*(1-u):0,z=L?1+.32*Math.sin(Math.PI*Math.min(1,u*1.25)):1,inkw=.2;g.save();g.translate(x,y);g.scale(r,r);g.lineCap=g.lineJoin='round';g.translate(0,1);g.rotate(wob);g.scale(z,z);g.translate(0,-1);
 g.lineWidth=inkw+.2;g.strokeStyle=gone?'rgba(243,239,227,.55)':'rgba(243,239,227,.8)';g.stroke(HP);g.save();g.translate(.035,.045);g.lineWidth=inkw;g.strokeStyle=INK;g.stroke(HP);g.restore();
 // the colour runs out from the top; what stays is a grey heart, cracked, with crossed eyes
 g.fillStyle='#8b8881';g.fill(HP);const c=1-smooth((u-.25)/.6);if(c>0){g.save();g.clip(HP);g.fillStyle=BL;g.fillRect(-1.3,1.1-2.2*c,2.6,2.3);g.restore()}
 g.fillStyle=c>.9?'#a9c8e6':'#aeaba2';g.beginPath();g.ellipse(-.62,-.56,.2,.12,-.7,0,TAU);g.fill();
 if(u>.12){const k=Math.min(1,(u-.12)/.2)*(CRACK.length-1);g.beginPath();g.moveTo(...CRACK[0]);for(let i=1;i<=Math.ceil(k);i++){const a=CRACK[i-1],b=CRACK[i],v=Math.min(1,k-i+1);g.lineTo(a[0]+(b[0]-a[0])*v,a[1]+(b[1]-a[1])*v)}g.strokeStyle=INK;g.lineWidth=.13;g.stroke()}
 for(const s of[-1,1]){const ex=s*(full&&!L?.3:.46);if(full&&!L){g.fillStyle=PAPER;g.beginPath();g.ellipse(ex,-.2,.2,blink?.04:.29,0,0,TAU);g.fill();if(!blink){g.fillStyle=INK;g.beginPath();g.moveTo(ex+.05,-.15);g.ellipse(ex+.05,-.15,.125,.19,0,-.1,TAU-1.1);g.fill()}}else{g.strokeStyle=INK;g.lineWidth=.13;for(const q of[-1,1]){g.beginPath();g.moveTo(ex-.15,-.18-.16*q);g.lineTo(ex+.15,-.18+.16*q);g.stroke()}}}
 if(full&&!L){g.strokeStyle=INK;g.lineWidth=.1;g.beginPath();g.arc(0,.14,.27,.35,2.79);g.stroke()}g.restore()}
