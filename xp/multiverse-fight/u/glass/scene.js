// The window: stone openings, the fixed panes of the sky, the long strip of hills and castles that slides behind the fight, the frame of jewels.
import{Batch,glass,smooth,vary,ink,R,rnd,reseed,pack,rgb}from'./batch.js';
export const HW=585,BOT=834,GOLD='#f2b02a',GOLD2='#d98a14',WHT='#f3efdc';
const bez=(a,b,c,d,t)=>{const u=1-t;return[0,1].map(i=>u*u*u*a[i]+3*u*u*t*b[i]+3*u*t*t*c[i]+t*t*t*d[i])};
// everything that depends on the shape of the screen
export function plan(v){const lift=Math.max(0,(-v.y0-90)*.62),A=[[0,BOT],[HW,BOT]],B=[[0,BOT],[56,BOT]];for(let i=0;i<26;i++)A.push(bez([HW,352-lift],[HW,190-lift],[352,66-lift],[0,14-lift],i/25));for(let i=0;i<12;i++)B.push(bez([56,300],[56,230],[25,184],[0,150],i/11));
 return{lift,A,B,rd:[532,92-lift,44],lc:[716,176],sun:[800,322-lift*.55],top:14-lift,floor:846,fh:Math.max(54,(v.y1-846)*.8)}}
const flat=p=>p.flat(),add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k],unit=a=>{const l=Math.hypot(...a)||1;return[a[0]/l,a[1]/l]};
const cut=(b,p,hex,w=4.6,o={})=>{const P=flat(p);b.pane(P,glass(P,hex,{v:.15,...o}),w,o)},gr=(b,p,w=1.4,a=.7,k=6)=>{const P=p.length>2&&k?smooth(p,k):flat(p);b.line(P,P.length/2,w,0,4,ink(a))};
// sky: rays of cut glass round a sun that belongs to the window
export function sky(pl){const b=new Batch(20000,60000),C=pl.sun;reseed(11);const N=34,as=[];let t=0;for(let i=0;i<N;i++){t+=R(.6,1.4);as.push(t)}const sc=6.28319/t;as.forEach((v,i)=>as[i]=v*sc);
 const rings=[0,74,146,232,335,455,600,800,1050,1400],cols=[['#ffd45c','#ffc53e','#ffdd7a'],['#f0a624','#fac040','#e8941c'],['#d97c1c','#e89a2c','#c9641e'],['#b0602a','#c98a34','#8c5a3a','#b8903e'],['#3a7076','#5a7a6a','#7c6e4a','#446a86'],['#27566a','#38507e','#33695f','#554a7c'],['#1f3f5c','#2f356a','#43305f','#25525a']];
 const jag=as.map(()=>rings.map((r,j)=>r*(1+(j?R(-.13,.13):0)))),mr=Math.hypot(HW,Math.max(C[1]-pl.top,BOT-C[1]))+60;
 for(let j=8;j>=0;j--)for(let i=0;i<N;i++){const st=j<1?2:1;if(j<1&&i%2||rings[j]*.87>mr)continue;const k=(i+1)%N,k2=(i+st)%N,a0=as[i],a1=as[k2]+(k2<=i?6.28319:0),q=(a,r)=>[C[0]+Math.cos(a)*r,C[1]+Math.sin(a)*r];
  const p=j<1?[C,q(a0,jag[i][1]),q(as[k],jag[k][1]*1.02),q(a1,jag[k2][1])]:[q(a0,jag[i][j]*.98),q(a0,jag[i][j+1]),q(a1,jag[k2][j+1]),q(a1,jag[k2][j]*.98)],cl=cols[Math.min(6,j)];
  cut(b,p,cl[Math.floor(rnd()*cl.length)],j<2?3:4.2,{kind:j>2?1:0,v:.12,strip:j>0});
  if(j<3&&j>0)for(let z=1;z<4;z++){const a=a0+(a1-a0)*z*.25;gr(b,[q(a,rings[j]*1.03),q(a,rings[j+1]*.96)],1.1,.3,0)}}
 // the sun itself: a rose of gold with short flames
 for(let i=0;i<16;i++){const a=i/16*6.2832,L=i%2?118:86,d=[Math.cos(a),Math.sin(a)],n=[-d[1],d[0]];cut(b,[add(C,d,34),add(add(C,d,L*.62),n,i%2?8:6),add(C,d,L),add(add(C,d,L*.62),n,i%2?-8:-6)],i%2?'#ffcf52':'#f08a1e',2.8,{clean:1})}
 for(let i=0;i<8;i++){const a=i*.7854,c=a+.7854,q=(t,r)=>[C[0]+Math.cos(t)*r,C[1]+Math.sin(t)*r];cut(b,[q(a,14),q(a,40),q((a+c)/2,42),q(c,40),q(c,14)],i%2?'#ffb52e':'#ffd25a',3,{clean:1})}
 cut(b,Array.from({length:16},(_,i)=>[C[0]+Math.cos(i*.3927)*15,C[1]+Math.sin(i*.3927)*15]),'#fff0b8',3,{clean:1});return b}
const ST=['#7d6a8c','#665f90','#94788a','#5b5a86'];
function castle(b,x,y,w,h,roof,rc,warm){for(let j=0;j<h/42;j++){const y0=y+j*42,y1=Math.min(y+h,y0+42),o=j%2?.38:.64;for(const[a,c,i]of[[0,o,j+1],[o,1,j]])cut(b,[[x+w*a,y0],[x+w*c,y0],[x+w*c,y1],[x+w*a,y1]],ST[(i+(warm?2:0))%4],4)}
 cut(b,[[x-9,y+1],[x+w/2,y-roof],[x+w+9,y+1]],rc,4);cut(b,[[x+w/2-7,y+46],[x+w/2-7,y+26],[x+w/2,y+15],[x+w/2+7,y+26],[x+w/2+7,y+46]],'#ffd24a',2.8,{clean:1})}
// far strip: towns; it slides at .45 of the speed of the fight. x = 0 is the middle of the first picture
export function far(){const b=new Batch(9000,30000);reseed(77);const Y=-780;const c=(...a)=>castle(b,a[0],a[1]+Y,...a.slice(2));
 c(-690,560,62,190,110,'#3b7ba0');c(-538,452,66,280,102,'#b8482e');c(-470,520,58,210,80,'#c2602e');c(-592,600,50,130,64,'#b8482e',1);
 c(470,430,60,300,114,'#2f6a9c');c(406,510,62,220,84,'#3b7ba0');c(536,560,54,170,76,'#3b7ba0',1);
 c(760,500,64,240,120,'#b8482e');c(826,430,56,310,130,'#c2602e');c(884,540,60,200,80,'#b8482e',1);
 c(1090,470,70,270,140,'#2f6a9c',1);c(1162,550,58,190,84,'#6a4a9a');c(1330,500,60,240,110,'#b8482e');return b}
const hill=(b,f,n,cs,y1,x0,x1)=>{for(let i=0;i<n;i++){const a=x0+(x1-x0)*i/n,c=x0+(x1-x0)*(i+1)/n,m=(a+c)/2;cut(b,[[a,f(a)],[m,f(m)],[c,f(c)],[c+(i%2?14:-12),y1],[a+(i%2?-12:14),y1]],cs[(i*5+(i>>1))%cs.length],4.4);for(let k=0;k<3;k++)gr(b,[[a+3,f(a)+14+k*13],[m,f(m)+11+k*13],[c-3,f(c)+14+k*13]],1.1,.4,4)}};
function tree(b,x,y,h,c){for(let i=2;i>=0;i--){const w=h*(.13+.045*i),y0=y-h+h*.27*i,y1=y0+h*.46;cut(b,(p=>Array.from({length:p.length/2},(_,i)=>[p[2*i],p[2*i+1]]))(smooth([[x,y0],[x+w*.7,y0+h*.2],[x+w,y1-h*.04],[x,y1],[x-w,y1-h*.04],[x-w*.7,y0+h*.2]],3,1)),c[i%c.length],3.4);gr(b,[[x,y0+8],[x,y1-4]],1.2,.55,0);for(const s of[-1,1])gr(b,[[x,y0+h*.2],[x+s*w*.6,y0+h*.33]],1,.5,0)}}
export function hills(){const f=x=>-112+26*Math.sin((x+800)*.0062+1.2)+9*Math.sin(x*.017),b=new Batch(9000,30000);reseed(5);for(const[x,h]of[[-330,96],[-292,70],[268,82],[610,104],[655,74],[980,90],[1240,100],[1290,72],[1560,90],[-700,90]])tree(b,x,f(x)+14,h,['#2f6b3c','#4a8040','#1f5a48']);hill(b,f,24,['#46704a','#647c42','#2c5f50','#7c8444'],40,-1000,1850);return b}
export function near(){const b=new Batch(9000,30000);reseed(9);hill(b,x=>-52+9*Math.sin((x+800)*.011+.4)+4*Math.sin(x*.023),30,['#1f4c38','#38602f','#173f3a','#4d6a30'],40,-1050,2080);return b}
// the ground under the feet: exactly the line they stand on
export function ground(){const b=new Batch(9000,30000);reseed(3);const cs=['#8a5a2a','#a9742e','#6d4a2c','#b98a3c'];for(const[y0,y1,o]of[[38,84,45],[-4,40,0]])for(let i=0,x=-1100+o;x<2200;i++){const w=R(70,108),t=R(-7,7);cut(b,[[x,y0],[x+w,y0],[x+w+t,y1],[x+t*.3,y1]],cs[(i*3+(i>>2)+(o?1:0))%4],4.4);for(let k=0;k<3;k++)gr(b,[[x+4,y0+10+k*10],[x+w/2,y0+8+k*10],[x+w-4,y0+11+k*10]],1.1,.42,4);x+=w}return b}
// jewelled border, side windows, round eyes: in front of the fighters, fixed to the wall
export function rim(pl,v){const b=new Batch(16000,50000);reseed(21);const bd=['#1a46c4','#c81a24','#e8b030','#2a8a5a'],L=800-HW,Rr=800+HW;let i=0;for(let y=BOT;y>pl.A[2][1];y-=33,i++)for(const x of[L,Rr-17])cut(b,[[x,y],[x+17,y],[x+17,y-33],[x,y-33]],bd[(i+(x>800?2:0))%4],3.6);
 for(let x=L+17,k=0;x<Rr-18;x+=1136/19,k++)cut(b,[[x,816],[x+1136/19,816],[x+1136/19,BOT],[x,BOT]],bd[(k+1)%4],3.6);
 {const P=pl.A.slice(2).flatMap(p=>[800+p[0],p[1]]),Q=pl.A.slice(2).flatMap(p=>[800-p[0],p[1]]);b.line(P,26,9,0);b.line(Q,26,9,0)}
 for(let c=pl.lc[0];800-c>v.x0-70||c==pl.lc[0];c+=pl.lc[1])for(const s of[-1,1]){const cx=800+s*c;for(let y=108;y<870;y+=52)for(let x=-84;x<85;x+=28){const o=Math.round(x/28)%2?26:0,a=[cx+x,y+o];cut(b,[add(a,[0,-26]),add(a,[28,0]),add(a,[0,26]),add(a,[-28,0])],['#93a888','#aaa878','#7f9f94','#b39a5c'][Math.floor(rnd()*4)],3.4);gr(b,[add(a,[-8,5]),add(a,[0,-9]),add(a,[8,5])],1.2,.55,0);gr(b,[add(a,[0,-9]),add(a,[0,12])],1.1,.55,0)}
  const m=s<0?['#1c4cd0','#3f86ee']:['#c41420','#ee5a3a'],q=(y,t,r)=>[cx+Math.cos(t)*r,y+Math.sin(t)*r],disc=(y,r,h,w)=>cut(b,Array.from({length:28},(_,i)=>q(y,i*.2244,r)),h,w);for(const y of[330,520,710]){disc(y,43,m[0],5);for(let i=0;i<8;i++){const a=i*.7854,c=a+.7854,u=smooth([q(y,(a+c)/2,12),q(y,a+.12,27),q(y,(a+c)/2,37),q(y,c-.12,27)],3,1);b.pane(u,glass(u,i%2?GOLD:m[1]),3)}disc(y,11,WHT,3)}}
 for(const s of[-1,1]){const x=800+s*pl.rd[0],y=pl.rd[1],q=(t,k)=>[x+Math.cos(t)*k,y+Math.sin(t)*k];for(let i=0;i<6;i++){const a=i*1.0472-1.57,p=[q(a,12)];for(let k=0;k<=5;k++)p.push(q(a+1.0472*k/5,46));p.push(q(a+1.0472,12));cut(b,p,i%2?(s<0?'#1b48cc':'#c4182a'):'#e9a92e',4)}cut(b,Array.from({length:20},(_,i)=>q(i*.31416,14)),WHT,3.6)}
 return b}
// painted patterns: red = vines (92 x 92 units), green = rings of chain mail (6.8 x 9.6)
export function patterns(){const N=256,c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,N,N);g.globalCompositeOperation='lighter';g.lineCap='round';
 g.save();g.scale(N/92,N/92);g.strokeStyle=g.fillStyle='#f00';for(let yy=-1;yy<3;yy++)for(let xx=-1;xx<3;xx++){const e=(xx+yy)&1?1:-1,o=[xx*46+23,yy*46+23],pt=[];for(let u=0;u<=22;u++){const z=u/22,an=z*8.2*e+(e>0?0:3.14),rr=23*(1-z*.86);pt.push([o[0]+Math.cos(an)*rr,o[1]+Math.sin(an)*rr])}g.lineWidth=1.15;g.beginPath();pt.forEach((p,i)=>g[i?'lineTo':'moveTo'](...p));g.stroke();
  for(const u of[3,8,13]){const D=unit([pt[u][0]-o[0],pt[u][1]-o[1]]),n=[-D[1],D[0]],b=pt[u],l=smooth([b,add(add(b,D,-3),n,3*e),add(b,n,9*e),add(add(b,D,2.4),n,4*e)],5,1);g.beginPath();for(let i=0;i<l.length;i+=2)g[i?'lineTo':'moveTo'](l[i],l[i+1]);g.fill()}g.beginPath();g.arc(...o,2.4,0,7);g.fill()}g.restore();
 g.save();g.scale(N/6.8,N/9.6);g.strokeStyle='#0f0';g.lineWidth=1.05;for(const[x,y]of[[0,0],[6.8,0],[3.4,4.8],[0,9.6],[6.8,9.6],[-3.4,4.8],[10.2,4.8],[3.4,-4.8]]){g.beginPath();g.arc(x,y,3.3,.15,2.99);g.stroke()}g.restore();return c}
