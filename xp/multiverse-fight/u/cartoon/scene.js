// The crooked street (painted in advance, moved in true perspective), the living lamp, the hydrant, and the old film on top.
import{GX,S as AS,SP}from'./atlas.js';import{INK,PAPER,clamp,lerp,smooth,sp,hose,blob,ball,poly,cel,line,brush,stamp,eye}from'./men.js';
const TAU=6.2832,cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]},rnd=(a,b)=>a+Math.random()*(b-a);
const HY=575,MID=2.1,D=7;
const load=async n=>{const r=await fetch(new URL(`./${n}.webp`,import.meta.url));return createImageBitmap(await r.blob())};
export async function street(){const[at,gr,sky]=await Promise.all(['street','ground','sky'].map(load));
 const round=(st,n=256)=>{const[c,g]=cv(n,n),q=g.createRadialGradient(n/2,n/2,0,n/2,n/2,n/2);for(const[a,b]of st)q.addColorStop(a,b);g.fillStyle=q;g.fillRect(0,0,n,n);return c};
 const pool=round([[0,'rgba(246,242,230,.80)'],[.42,'rgba(246,242,230,.46)'],[1,'rgba(246,242,230,0)']]),dark=round([[0,'rgba(12,11,9,.62)'],[.55,'rgba(12,11,9,.42)'],[1,'rgba(12,11,9,0)']],128),puff=round([[0,'rgba(92,90,84,.5)'],[.5,'rgba(92,90,84,.3)'],[1,'rgba(92,90,84,0)']],64);
 const houses=[0,1,2,3,4,5,6].flatMap(i=>['f','s'].flatMap(k=>[-1,1].map(s=>SP.find(q=>q.k==k&&q.s==s&&q.i==i)))).filter(Boolean),far=SP.find(q=>q.k=='far'),clouds=SP.filter(q=>q.k=='cloud');
 const img=q=>[at,q.ax,q.ay,q.w,q.h];let thump=0,tv=0;
 const sky0=[[220,180,1.5,0,9],[980,95,1.7,1,6],[1500,250,1.3,2,11],[560,-190,2.1,1,7],[1240,-420,2.3,0,5],[-200,-60,1.8,2,8],[2000,40,1.7,1,7],[760,-700,2.4,2,5]];
 return{dark,thump(v){tv+=v},
 // g already carries the camera: 800,780 in the picture = the middle of the street where they fight
 draw(g,k,v,t,dt,calm){const c=k.x-MID,z=v.sc,vis=v.half+20,base=g.getTransform();{const h=Math.min(dt,.033)/2;for(let i=0;i<2;i++){tv+=(-150*thump-9*tv)*h;thump+=tv*h}}
  g.drawImage(sky,-900,-1100,3400,1740);
  for(const[x,y,s,n,sp0]of sky0){const q=clouds[n],W=q.w*2*s,X=((x-c*14+t*sp0*(calm?.4:1)+900)%3500+3500)%3500-900-W/2;if(X>800+vis||X+W<800-vis||y<v.top-300)continue;g.globalAlpha=.85;g.drawImage(...img(q),X,y,W,q.h*2*s)}g.globalAlpha=1;
  g.drawImage(...img(far),far.x-c*6,far.y,far.w/AS,far.h/AS);
  // the ground slants with the camera: every row slides exactly as far as its distance asks
  g.save();g.transform(1,0,-c/.82,1,c*HY/.82,0);g.drawImage(gr,800-GX,HY,GX*2,1130-HY);g.restore();
  const bob=calm?.35:1;for(const q of houses){let a=1,e=0,sh=0,kk=1,f=0,b=0;const s=q.s,ph=q.i*1.7+(s>0?2.4:0);
   if(q.k=='s'){const kx=(D-s*c)/D,bo=Math.sin(t*3.1+ph),k1=1+bob*(.011*bo+.05*thump*(1-q.i*.08)),sw=bob*.016*Math.sin(t*1.55+ph*1.3)*s,m=.103*s;a=kx+sw*m;e=800*(1-kx)+sw*(HY-m*800);sh=-sw;kk=k1;b=(1-k1)*m;f=(1-k1)*(HY-m*800);const l=a*q.x+e,r=a*(q.x+q.w/AS)+e;if(r<800-vis||l>800+vis)continue;
    // chimneys puff in time
    if(q.i<5&&q.i>1){for(let i=0;i<3;i++){const u=((t*.22+i/3+q.i*.21)%1),cx=q.chim[0]*kx+800*(1-kx)+s*-u*46+Math.sin(u*7+ph)*5,cy=q.chim[1]-u*95,R=(9+u*30)*(11/q.z+.35);g.globalAlpha=Math.min(1,u*6)*(1-u)*.8;g.drawImage(puff,cx-R,cy-R,R*2,R*2)}g.globalAlpha=1}}
   else{e=-c*1250/q.z;const l=q.x+e;if(l>800+vis||l+q.w/AS<800-vis)continue}
   g.save();g.transform(a,b,sh,kk,e,f);g.drawImage(...img(q),q.x,q.y,q.w/AS,q.h/AS);g.restore()}
  // near pavement, only tall screens see it
  if(v.bottom>1080){const y0=1086,L=800-vis,W=vis*2;g.fillStyle='#24221f';g.fillRect(L,y0-3,W,46);g.fillStyle='#8d8a81';g.fillRect(L,y0+24,W,12);const q=g.createLinearGradient(0,y0+30,0,1700);q.addColorStop(0,'#76736b');q.addColorStop(1,'#2b2926');g.fillStyle=q;g.fillRect(L,y0+34,W,1400);g.strokeStyle='rgba(20,18,16,.55)';g.lineWidth=5;const cx=k.x;for(let X=Math.floor(cx-3);X<cx+3;X+=.9){const x=y=>800+(X-cx)*(y-HY)/.82;g.beginPath();g.moveTo(x(y0+34),y0+34);g.lineTo(x(2100),2100);g.stroke();g.beginPath();g.moveTo(x(y0),y0);g.lineTo(x(y0+24),y0+24);g.stroke()}for(const y of[1310,1720]){g.beginPath();g.moveTo(L,y);g.lineTo(L+W,y);g.stroke()}}
  g.globalAlpha=.95;g.drawImage(pool,140,-40,1320,1060);g.globalAlpha=1}}}
// ---------------------------------------------------------------- the lamp: watches, flinches, sweats, and hops along when the fight moves on
export function lamp(){let x=null,hop=null,bx=0,bv=0,sq=0,sv=0,fear=0,fr=0,blink=2,lx=0,ly=0,drops=[],dodge=0;
 const face={jaw:blob(new Path2D,[[-33,56],[-31,70],[-22,80],[0,83],[22,80],[31,70],[33,56],[0,64]]),glass:blob(new Path2D,[[-36,66],[-50,10],[-55,-38],[-30,-48],[0,-46],[30,-48],[55,-38],[50,10],[36,66],[0,69]]),roof:blob(new Path2D,[[-70,-30],[-62,-42],[-34,-62],[0,-86],[34,-62],[62,-42],[70,-30],[34,-39],[0,-43],[-34,-39]]),foot:blob(new Path2D,[[-42,6],[-37,-22],[-20,-42],[0,-42],[20,-42],[37,-22],[42,6],[0,8]])};
 const footS=stamp(-50,-50,50,16,g=>{cel(g,face.foot,'#6e6b64',5);brush(g,[[-26,-8],[-22,-22],[-12,-32]],5,'#b8b4a8',5)}),headS=stamp(-165,-165,165,165,g=>{g.globalAlpha=.55;const gl=g.createRadialGradient(0,0,24,0,0,165);gl.addColorStop(0,'rgba(255,250,232,.9)');gl.addColorStop(1,'rgba(255,250,232,0)');g.fillStyle=gl;g.fillRect(-165,-165,330,330);g.globalAlpha=1;cel(g,face.jaw,'#6e6b64',5);cel(g,face.glass,'#f2eee0',5.2)},1.5),roofS=stamp(-80,-104,80,-20,g=>{cel(g,face.roof,'#625f58',5.2);cel(g,ball(new Path2D,0,-84,9),'#918e85',4.6);brush(g,[[-46,-46],[-24,-60],[-6,-72]],4.6,'#c0bcb0',5)});
 return{again(){x=null;hop=null;bx=bv=sq=sv=fear=0;drops=[]},startle(p,d){fear=Math.min(1,fear+.55*p);bv-=d*170*p;sv+=2.2*p;for(let i=0;i<3*p;i++)drops.push({x:rnd(-60,60),y:rnd(-60,-20),vx:rnd(-150,150),vy:rnd(-230,-90),a:0})},
 move(S,dt){const v=S.view,want=S.k.x+(Math.max(v.x0+118,214)-800)/S.k.s;if(x==null||Math.abs(want-x)>5)x=want;
  if(!hop&&Math.abs(want-x)>.62)hop={a:x,b:x+clamp(want-x,-1.15,1.15)*1.06,u:0};if(hop){hop.u+=dt/.44;if(hop.u>=1){x=hop.b;hop=null;sv+=3.4}else x=lerp(hop.a,hop.b,smooth(hop.u*1.15-.1))}
  const h=Math.min(dt,.033)/2;for(let i=0;i<2;i++){const acc=hop?(hop.a<hop.b?-1:1)*(hop.u<.5?760:-900):0;bv+=(-95*bx-6.5*bv+acc)*h;bx+=bv*h;sv+=(-240*sq-10*sv)*h;sq+=sv*h}bx=clamp(bx,-70,70);fear*=Math.exp(-dt*1.5);fr=lerp(fr,fear>.25?1:0,1-Math.exp(-dt*16));blink-=dt;if(blink<-.12)blink=rnd(1.5,4);
  for(const d of drops){d.a+=dt;d.x+=d.vx*dt;d.y+=d.vy*dt;d.vy+=720*dt}drops=drops.filter(d=>d.a<.7);
  const hx=x*250+14+bx,hy=-480,f=[S.focus[0]*250-hx,-S.focus[1]*250-hy],l=Math.hypot(...f)||1,e=1-Math.exp(-dt*12);lx=lerp(lx,f[0]/l,dt?e:1);ly=lerp(ly,f[1]/l,dt?e:1)},
 draw(g,t,calm){if(x==null)return;const u=hop?hop.u:0,up=hop?Math.sin(clamp((u-.12)/.8)*Math.PI)*58:0,cr=hop&&u<.14?u/.14*.10:0,q=clamp(sq*.22,-.16,.16)+cr,X=x*250,Y=-8-up,dn=calm?0:Math.sin(t*3.1)*7,B=bx+dn,ht=k=>k*(1-q)-Math.abs(dn)*.4;
  g.save();g.translate(X,Y);
  const post=sp([[0,-20],[5,ht(-108)],[-15+B*.12,ht(-232)],[-28+B*.42,ht(-338)],[2+B*.86,ht(-424)]],7);cel(g,hose(new Path2D,post.map((p,i)=>[p[0],p[1],lerp(12.5,8,i/(post.length-1))]),1,1),'#625f58',5);brush(g,post.slice(4,25).filter((_,i)=>i%4==0).map(p=>[p[0]-3.5,p[1]]),4.6,'#b8b4a8');
  footS(g);for(const i of[2,12]){const p=post[i],e=new Path2D;e.ellipse(p[0],p[1],i>5?18:20,7,0,0,TAU);cel(g,e,'#918e85',4)}
  const tip=post[post.length-1],rot=.16+B*.0045+(calm?0:Math.sin(t*1.55)*.03);g.translate(tip[0]+10,tip[1]-62+q*40);g.rotate(rot);g.scale(1+q*.7,1-q*.7);
  headS(g);const ho=fr*13;g.translate(0,-ho);roofS(g);g.translate(0,ho);
  const c=Math.cos(rot),s=Math.sin(rot),px=lx*c+ly*s,py=ly*c-lx*s,o=blink<0?.1:1+.25*fr;for(const[ex,r]of[[-17,12.5],[17,13.5]]){if(o<.3)line(g,[[ex-11,-8],[ex,-4],[ex+11,-8]],4.6);else eye(g,ex,-8,r,18.5,0,o,px,py,0)}
  brush(g,[[-35,-31-ho*.3],[-23,-39-ho*.5],[-8,-34-ho*.6]],7);brush(g,[[35,-31-ho*.3],[23,-39-ho*.5],[8,-34-ho*.6]],7);const m=new Path2D;m.ellipse(3,35,lerp(6.5,10,fr),lerp(5,14,fr),0,0,TAU);cel(g,m,'#24221f',3.4);
  for(const d of drops)drop(g,d.x,d.y,1.15,clamp((.7-d.a)*5));g.restore()},get x(){return x}}}
export const drop=(g,x,y,s,al=1)=>{g.save();g.globalAlpha=al;g.translate(x,y);g.scale(s,s);const p=new Path2D;p.moveTo(0,-11);p.quadraticCurveTo(7,0,5,4);p.arc(0,4,5,0,Math.PI);p.quadraticCurveTo(-7,0,0,-11);cel(g,p,PAPER,4);g.restore()};
export function hydrant(X){let q=0,v=0;const body=blob(new Path2D,[[-28,2],[-25,-14],[-24,-62],[-31,-88],[0,-90],[31,-88],[24,-62],[25,-14],[28,2],[0,4]]),pic=stamp(-54,-138,54,16,g=>{cel(g,ball(new Path2D,-34,-52,11),'#8d8a81',5);cel(g,ball(new Path2D,35,-52,11),'#8d8a81',5);cel(g,body,'#a9a59a',5.2);cel(g,blob(new Path2D,[[-37,6],[-36,-13],[0,-12],[36,-13],[37,6],[0,8]]),'#8d8a81',5);cel(g,ball(new Path2D,0,-121,8.5),'#a9a59a',5);cel(g,blob(new Path2D,[[-38,-78],[-28,-106],[0,-120],[28,-106],[38,-78],[0,-74]]),'#7d7a72',5.2);cel(g,ball(new Path2D,0,-50,14),'#cbc7bb',4.4);cel(g,ball(new Path2D,0,-50,5.5),'#5c5953',2);brush(g,[[-17,-70],[-18,-42],[-17,-18]],5,'#e8e4d7',5);brush(g,[[-22,-92],[-14,-105],[-3,-110]],5,'#c0bcb0',5);});
 return{X,again(){q=v=0},thump(p){v+=3*p},move(S,dt){let d=9;for(const s of['red','blue'])d=Math.min(d,Math.abs(S.pose[s].pelvis[0]-X)+Math.max(0,S.pose[s].pelvis[1]-1.4));const w=.42*smooth((1.15-d)/.5),h=Math.min(dt,.033)/2;for(let i=0;i<2;i++){v+=(190*(w-q)-9*v)*h;q+=v*h}q=clamp(q,-.25,.55)},
 draw(g){g.save();g.translate(X*250,-26);g.scale((1+q*.32)*.92,(1-q*.75)*.92);pic(g);g.restore()}}}
// ---------------------------------------------------------------- the film itself
export function film(){let gate=null,tiles=[],specks=[],scr=[],hair=null,tick=-1;const N=384;
 for(let k=0;k<4;k++){const[c,g]=cv(N,N),im=g.createImageData(N,N),d=im.data;for(let i=0;i<d.length;i+=4){const n=Math.random()+Math.random()+Math.random()-1.5,w=n>0;d[i]=d[i+1]=d[i+2]=w?255:0;d[i+3]=Math.min(255,Math.abs(n)*(w?26:44))}g.putImageData(im,0,0);tiles.push(c)}
 return{size(W,H,v){if(!gate)gate=cv(W,H)[0];gate.width=W;gate.height=H;const g=gate.getContext('2d');g.save();g.translate(W/2,H/2);g.scale(W/2/.866,H/2/.742);const q=g.createRadialGradient(0,0,0,0,0,1.3);for(let i=0;i<=16;i++){const r=i/16*1.3,a=.64*Math.min(1,Math.max(0,r*r-.24)**1.35);q.addColorStop(i/16,`rgba(10,9,7,${a.toFixed(3)})`)}g.fillStyle=q;g.fillRect(-2,-2,4,4);g.restore();
  const m=v.m,e=Math.min(17*m,W*.02),R=34*m;g.fillStyle='#0b0a08';const cut=(i,a)=>{g.globalAlpha=a;g.beginPath();g.rect(0,0,W,H);g.roundRect(e-i,e*.85-i,W-2*(e-i),H-1.7*e+2*i,R);g.fill('evenodd')};cut(-1.6*m,.25);cut(-.7*m,.4);cut(.3*m,1);g.globalAlpha=1},
 draw(g,S){const{W,H,m}=S.view,f=Math.floor(S.real*(S.calm?6:14));if(!gate||gate.width!=W||gate.height!=H)this.size(W,H,S.view);
  if(f!=tick){tick=f;specks=[];for(let i=0;i<(S.calm?2:5);i++)specks.push([Math.random()*W,Math.random()*H,rnd(.7,2.3)*m,rnd(.6,1.6)*m,rnd(0,3),Math.random()>.42]);scr=scr.filter(s=>s.n-->0);if(scr.length<3&&Math.random()<.10)scr.push({x:Math.random()*W,n:rnd(6,30)|0,a:rnd(.14,.34),w:rnd(.7,1.3)*m,y:rnd(-.4,.5)*H,l:rnd(.5,1.4)*H});for(const s of scr)s.x+=rnd(-1.2,1.2)*m;if(hair&&hair.n--<0)hair=null;if(!hair&&Math.random()<.012){const x=rnd(.1,.9)*W,y=rnd(.08,.35)*H;hair={n:rnd(3,9)|0,p:[0,1,2,3,4].map(i=>[x+i*13*m+rnd(-9,9)*m,y+rnd(-17,17)*m])}}}
  g.lineCap='round';for(const s of scr){g.strokeStyle=`rgba(255,252,240,${s.a})`;g.lineWidth=s.w;g.beginPath();g.moveTo(s.x,s.y);g.lineTo(s.x+m,s.y+s.l);g.stroke()}
  for(const s of specks){g.fillStyle=s[5]?'rgba(255,252,240,.62)':'rgba(12,11,9,.55)';g.beginPath();g.ellipse(s[0],s[1],s[2],s[3],s[4],0,TAU);g.fill()}if(hair)line(g,sp(hair.p,5),1.4*m,'rgba(12,11,9,.55)');
  const o=tiles[f&3],ox=(f*137)%N,oy=(f*211)%N;for(let y=-oy;y<H;y+=N)for(let x=-ox;x<W;x+=N)g.drawImage(o,x,y);g.drawImage(gate,0,0)}}}
