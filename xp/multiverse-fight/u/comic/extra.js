// Hearts, the way in, and the sounds: a heavy wooden bat on a hollow iron pipe.
import{clamp,lerp,smooth,INK,cv}from'./draw.js';
// ---------------------------------------------------------------- hearts
const heartP=[...Array(48)].map((_,i)=>{const t=i/48*6.2832,s=Math.sin(t);return[s*s*s*1.04,-(.8125*Math.cos(t)-.3125*Math.cos(2*t)-.125*Math.cos(3*t)-.0625*Math.cos(4*t))*1.06-.02]}),mk=(p,f=a=>a)=>{const o=new Path2D;p.forEach((a,i)=>{const b=f(a);o[i?'lineTo':'moveTo'](b[0],b[1])});o.closePath();return o};
const H=mk(heartP),OUT=mk(heartP,([x,y])=>{const l=Math.hypot(x,y)||1,w=.13+.09*Math.max(0,(x*-.5+y*.8)/l);return[x*(1+w/l),y*(1+w/l)]}),CR=[[.06,-.75],[.24,-.36],[-.14,-.12],[.20,.24],[-.08,.52],[.03,1.1]],half=s=>{const o=new Path2D;o.moveTo(s*1.8,-1.6);o.lineTo(CR[0][0],-1.6);CR.forEach(p=>o.lineTo(...p));o.lineTo(CR[5][0],1.7);o.lineTo(s*1.8,1.7);o.closePath();return o},HL=half(-1),HR=half(1),crack=new Path2D;CR.forEach((p,i)=>crack[i?'lineTo':'moveTo'](...p));
const D1=new Path2D,D2=new Path2D;for(let y=-1,j=0;y<1.1;y+=.17,j++)for(let x=-1.2+(j%2)*.085;x<1.2;x+=.17){const v=(y*.8-x*.5+.25)*.115;if(v>.015){const r=Math.min(.10,v);D1.moveTo(x+r,y);D1.arc(x,y,r,0,7)}}
const one=(g,dead)=>{g.fillStyle=INK;g.fill(OUT);g.fillStyle=dead?'#5b5478':'#1b6bff';g.fill(H);g.save();g.clip(H);g.fillStyle=dead?'#2c2546':'#0a2388';g.fill(D1);if(!dead){g.fillStyle='#fff';g.beginPath();g.ellipse(-.50,-.42,.24,.13,-.75,0,7);g.fill();g.beginPath();g.arc(-.74,-.10,.075,0,7);g.fill()}g.restore()};
// the three sit in a caption box of cream paper, inside the panel border
export function heart(g,x,y,r,full,lost,n){const t=g.getTransform(),m=Math.hypot(t.a,t.b)||1,W=g.canvas.width,H=g.canvas.height,e=(20*clamp(m*(Math.min(W,H)/m>1000?1.2:1),.62,1.5)+4)/m+9;x+=e+38-58;y+=e+33-58;
 if(!n){const box=(q,c)=>{g.beginPath();g.moveTo(x-38-q,y-33-q);g.lineTo(x+166+q,y-33-q);g.lineTo(x+160+q,y+33+q);g.lineTo(x-38-q,y+33+q);g.closePath();g.fillStyle=c;g.fill()};g.save();g.translate(5,6);box(2,'rgba(11,7,20,.75)');g.restore();box(2,INK);box(-2,'#faf3e2')}
 g.save();g.translate(x,y);const k=r*.98;g.scale(k,k);g.rotate([-.08,.04,-.03][n]||0);if(full)one(g,0);else{const u=lost>=0?lost:1,e=smooth(clamp((u-.18)/.5)),pop=lost>=0?1+.42*Math.sin(clamp(u/.3)*Math.PI):1;g.scale(pop,pop);for(const[c,s]of[[HL,-1],[HR,1]]){g.save();g.translate(s*.14*e,.07*e+(s>0?.05*e:0));g.rotate(s*.13*e);g.clip(c);one(g,u>.3);g.restore();if(e<.02&&u<.18)break}
  if(u<.18)one(g,0);g.strokeStyle=INK;g.lineJoin='miter';g.lineWidth=.09;if(e<.5){g.globalAlpha=1-e*2;g.stroke(crack)}if(lost>=0&&u<.7){g.globalAlpha=1;g.strokeStyle=INK;g.lineCap='round';for(let i=0;i<8;i++){const a=i*.785+.3,q=1.45+u*.7,w=.5*(1-u/.7);g.lineWidth=.16*(1-u/.7);g.beginPath();g.moveTo(Math.cos(a)*q,Math.sin(a)*q);g.lineTo(Math.cos(a)*(q+w),Math.sin(a)*(q+w));g.stroke()}}}g.restore()}
// ---------------------------------------------------------------- the way in: slanted panels slam in, the one with the hit first; dots grow until the colour is full
let M,tiles=[],tp=0;const N=16;
export function ready(W,H,m){if(!M)M=cv(8,8);if(M.canvas.width!=W||M.canvas.height!=H){M.canvas.width=W;M.canvas.height=H}const p=Math.max(5,Math.round(8*m));if(p!=tp){tp=p;tiles=[];for(let i=0;i<=N;i++){const g=cv(p*2,p*2),v=i/N,r=v*p*1.06;g.fillStyle='#000';if(i==N)g.fillRect(0,0,p*2,p*2);else for(const[x,y]of[[0,0],[p*2,0],[0,p*2],[p*2,p*2],[p,p]]){g.beginPath();g.arc(x,y,r,0,7);g.fill()}tiles.push(M.createPattern(g.canvas,'repeat'))}}}
const back=u=>{u=clamp(u);const c=1.35,v=u-1;return 1+(c+1)*v*v*v+c*v*v};
export function into(g,from,to,u,S){const W=from.width,H=from.height;g.drawImage(from,0,0);if(u<=0)return;if(u>=1){g.drawImage(to,0,0);return}const m=S.view.m;if(!M||M.canvas.width!=W||M.canvas.height!=H)ready(W,H,m);
 const[cx,cy]=S.px,sl=.20,k=Math.max(W,H*1.2)/1600,wide=W>H;
 // borders between the panels run through the whole picture, placed round the hit
 const w0=(wide?300:.36*W/m)*m,xs=[-W*.6,cx-w0,cx+w0*1.05,W*1.6],yL=cy+(wide?.02:.18)*H,yR=cy-(wide?.10:.22)*H,X=(x,y)=>x-(y-cy)*sl,ti=.07,cell=(a,b,y0,y1,s)=>[[X(a,y0),y0+(s?0:0)],[X(b,y0),y0],[X(b,y1),y1],[X(a,y1),y1]];
 const T=-H*.2,B=H*1.2,P=[{q:cell(xs[1],xs[2],T,B),d:[0,-1],t:0},{q:cell(xs[2],xs[3],T,yR),d:[1,-.2],t:.16},{q:cell(xs[0],xs[1],yL,B),d:[-1,.2],t:.25},{q:cell(xs[0],xs[1],T,yL),d:[-.6,-1],t:.36},{q:cell(xs[2],xs[3],yR,B),d:[.6,1],t:.45}];
 const shut=smooth(clamp((u-.74)/.24)),gut=13*m*k*(1-shut),far=Math.max(W,H)*.75;M.setTransform(1,0,0,1,0,0);M.globalCompositeOperation='source-over';M.clearRect(0,0,W,H);
 const live=[];for(const p of P){const v=clamp((u-p.t*.82)/.24);if(v<=0)continue;const e=back(v),o=1-e,dx=p.d[0]*far*o,dy=p.d[1]*far*o,mx=p.q.reduce((a,b)=>a+b[0]/4,0),my=p.q.reduce((a,b)=>a+b[1]/4,0),wx=Math.abs(p.q[1][0]-p.q[0][0])/2,wy=Math.abs(p.q[2][1]-p.q[0][1])/2,sx=1-gut/2/wx,sy=1-gut/2/wy+(shut>0?.004*shut:0);
  const c=p.q.map(([x,y])=>[mx+(x-mx)*(sx+(shut>0?.004*shut:0))+dx,my+(y-my)*sy+dy]),path=new Path2D;c.forEach((a,i)=>path[i?'lineTo':'moveTo'](...a));path.closePath();live.push({path,v,ink:clamp(.30+.70*smooth(clamp((u-p.t*.82-.10)/.42)))})}
 for(const l of live){const i=Math.min(N,Math.round(l.ink*N));M.save();M.clip(l.path);M.globalAlpha=1;M.fillStyle=tiles[i];M.fillRect(0,0,W,H);M.globalAlpha=.55+.45*l.ink;M.fillRect(0,0,W,H);M.restore()}
 M.globalCompositeOperation='source-in';M.globalAlpha=1;M.drawImage(to,0,0);
 // hard shadow, cream paper under each panel, then the picture, then the ink border
 const lw=9*m*k*(1-shut);for(const l of live){if(shut<1){g.save();g.translate(12*m*k*(1-shut),14*m*k*(1-shut));g.fillStyle='rgba(11,7,20,'+.55*(1-shut)+')';g.fill(l.path);g.restore()}g.fillStyle='#faf3e2';g.fill(l.path);g.save();g.clip(l.path);g.globalAlpha=.42;g.drawImage(to,0,0);g.restore()}
 g.drawImage(M.canvas,0,0);if(lw>.3){g.strokeStyle=INK;g.lineJoin='miter';g.lineWidth=lw;for(const l of live)g.stroke(l.path)}}
// ---------------------------------------------------------------- sound
// wood: a dead, short knock with a few low modes. pipe: free-free tube modes (1 : 2.76 : 5.40 : 8.93), hollow and damped by the hands that hold it.
const r=(a,b)=>a+Math.random()*(b-a);let shaper;
const wood=(k,v,at,p=1)=>{const f=r(205,240)*p;k.tone(f*1.25,f,.95*v,r(.07,.09),'sine',at);k.tone(f*2.7,f*2.45,.42*v,.045,'triangle',at);k.tone(f*4.9,f*4.6,.18*v,.022,'sine',at);k.hiss('bandpass',1500*p,620,.8,.7*v,.022,at,.0007)};
const pipe=(k,v,at,ring=1,p=1)=>{const f=r(318,352)*p;for(const[m,a,d]of[[1,.62,.30],[2.76,.50,.21],[5.40,.26,.11],[8.93,.10,.05]]){const x=f*m*r(.992,1.008);k.tone(x*1.006,x,.40*v*a,d*ring*r(.85,1.15),'sine',at);k.tone(x*1.017,x*1.012,.16*v*a,d*ring*.8,'sine',at)}k.hiss('bandpass',f*2.1,f*1.7,5,.55*v,.09*ring,at,.001)};
const thump=(k,v,at=0,f=78,d=.20)=>{k.tone(f*2.1,f*.52,v,d,'sine',at);k.hiss('lowpass',420,90,.7,.5*v,d*.5,at,.001)};
export const sound={
 clash(v,d,k){const e=.46+.31*v;wood(k,.62*e,0,r(.92,1.1));pipe(k,.55*e,.001,.75+.5*v,r(.9,1.1));thump(k,.85*e,.004,r(66,80),.16+.08*v);if(Math.random()<.55)wood(k,.20*e,r(.045,.075),r(1.15,1.35));pipe(k,.12*e,r(.05,.09),.6,r(1.0,1.15))},
 // a thick stick through the air: low, broad, two parts (body and end)
 swing(v,d,k){const D=.17+.07*v,f=r(.88,1.14);k.hiss('bandpass',190*f,560*f+160*v,1.5,.42+.62*v,D,0,D*.52);k.hiss('bandpass',420*f,980*f+260*v,2.2,.10+.20*v,D*.7,D*.16,D*.36);k.hiss('lowpass',260,140,.7,.18*v,D*.8,.02,D*.4)},
 // rubber sole: soft slap, a short squeak now and then
 step(v,d,k){k.hiss('lowpass',r(760,980),190,.8,.17+.10*v,.045);k.tone(r(118,140),66,.12+.05*v,.05);if(Math.random()<.4){const f=r(1050,1450);k.tone(f,f*r(1.12,1.3),.014+.012*v,.045,'triangle',.012)}},
 land(v,d,k){thump(k,.62,0,70,.18);k.hiss('lowpass',1100,170,.8,.5,.08);k.hiss('lowpass',800,170,.8,.26,.06,.035);const f=r(900,1150);k.tone(f,f*1.25,.02,.07,'triangle',.03)},
 slide(v,d,k){const D=Math.max(.28,d||.3);k.hiss('bandpass',r(620,760),420,1.1,.36,D,0,.04);k.hiss('bandpass',1700,1200,4,.10,D*.9,0,.05);let t=.02;while(t<D*.8){const f=r(880,1250);k.tone(f,f*r(1.02,1.16),.030*(1-t/D),r(.03,.06),'triangle',t);t+=r(.05,.10)}},
 thud(v,d,k){thump(k,.85*v,0,r(72,84),.20);k.hiss('lowpass',1300,240,.8,.6*v,.07);k.hiss('bandpass',700,320,1,.24*v,.09,.012,.004)},
 hurt(v,d,k){thump(k,.76,0,74,.24);wood(k,.27,0,.72);k.hiss('lowpass',1900,230,.8,.6,.10);k.hiss('bandpass',420,210,1.6,.26,.18,.05,.03)},
 fall(v,d,k){thump(k,.28,0,62,.30);k.hiss('lowpass',800,100,.8,.24,.20);thump(k,.21,.15,70,.18);k.hiss('lowpass',650,150,.8,.26,.10,.15);k.hiss('bandpass',900,500,.8,.12,.22,.05,.05)},
 // the pipe lands, bounces, rolls
 drop(v,d,k){let t=0,a=.42,g=.17;for(let i=0;i<6;i++){pipe(k,a,t,1.5*(1-i*.1),r(.96,1.08)*(i%2?1.12:1));if(i<2)thump(k,.3*a,t,90,.09);t+=g*r(.9,1.1);g*=.72;a*=.66}for(let i=0;i<5;i++)pipe(k,.05*(1-i*.16),t+.05+i*.075,.35,1.2)},
 catch(v,d,k){k.hiss('lowpass',1700,380,.8,.5,.045);wood(k,.32,.002,.86);k.tone(150,84,.28,.07)},
 // wood pressed along iron: groaning stick-slip, low, with small knocks
 grind(v,d,k){const D=d||1;k.hiss('bandpass',300,420,6,.30,D,0,.10);k.hiss('bandpass',860,1180,9,.12,D,0,.15);let t=.03;while(t<D-.04){const u=t/D,f=r(120,160)*(1+.35*u);k.tone(f,f*r(1.03,1.12),.10+.09*u,r(.03,.05),'sawtooth',t);if(Math.random()<.3)pipe(k,.05+.05*u,t,.35,r(.9,1.2));if(Math.random()<.25)wood(k,.08,t,r(1,1.3));t+=r(.035,.085)*(1-.4*u)}},
 on(k){if(!k.ctx)return;wood(k,.12,0,1.3);wood(k,.10,.07,1.15);wood(k,.09,.13,1.4)}};
