// The two rubber-hose fellows: blue bulldog with bowler and umbrella, red crow with top hat and cane.
// Everything round is a chain of balls in 3D, so turning, flipping and lying come from the joints; loose things (hat, tail, nose, crest, hoses) hang on springs.
// Units: 250 = one metre, x right, y down, ground at 0.
import{RAD,frame}from'../../body.js';
export const INK='#151412',PAPER='#f3efe3',BL='#6d9ac8',BLD='#527aa3',RD='#cb6757',RDD='#9c4a3f';
export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lerp=(a,b,u)=>a+(b-a)*u,smooth=u=>(u=clamp(u),u*u*(3-2*u));
const U=250,hyp=Math.hypot,TAU=6.2832;export const X=p=>[p[0]*U,-p[1]*U];
const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k],mix=(a,b,k)=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k],unit=(v,f)=>{const l=hyp(v[0],v[1]);return l<1e-3?f:[v[0]/l,v[1]/l]};
// ---------------------------------------------------------------- shapes
const cr=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);
// points on a smooth line through q
export function sp(q,n=6){const o=[],N=q.length;for(let i=0;i<N-1;i++){const a=q[Math.max(0,i-1)],b=q[i],c=q[i+1],d=q[Math.min(N-1,i+2)];for(let k=0;k<n;k++)o.push(b.map((_,z)=>cr(a[z],b[z],c[z],d[z],k/n)))}o.push(q[N-1]);return o}
// a hose: smooth outline around balls [x,y,r]; always runs the same way round, so that several in one path add up
export function hose(p,q,n=6,smoothed){const s=smoothed?q:sp(q,n),N=s.length,l=[],r=[];let t0,t1;for(let i=0;i<N;i++){const a=s[Math.max(0,i-1)],b=s[Math.min(N-1,i+1)];let dx=b[0]-a[0],dy=b[1]-a[1],h=hyp(dx,dy);if(h<.01){dx=1;dy=0;h=1}dx/=h;dy/=h;if(!i)t0=Math.atan2(dy,dx);if(i==N-1)t1=Math.atan2(dy,dx);const w=Math.max(.1,s[i][2]);l.push(s[i][0]-dy*w,s[i][1]+dx*w);r.push(s[i][0]+dy*w,s[i][1]-dx*w)}
 p.moveTo(l[0],l[1]);for(let i=1;i<N;i++)p.lineTo(l[i*2],l[i*2+1]);p.arc(s[N-1][0],s[N-1][1],Math.max(.1,s[N-1][2]),t1+1.5708,t1-1.5708,true);for(let i=N-1;i>=0;i--)p.lineTo(r[i*2],r[i*2+1]);p.arc(s[0][0],s[0][1],Math.max(.1,s[0][2]),t0-1.5708,t0-4.7124,true);p.closePath();return p}
export const ball=(p,x,y,r)=>{p.moveTo(x+r,y);p.arc(x,y,r,0,TAU,true);p.closePath();return p};
export const blob=(p,q)=>{const N=q.length;let a=q[N-1],b=q[0];p.moveTo((a[0]+b[0])/2,(a[1]+b[1])/2);for(let i=0;i<N;i++){a=q[i];b=q[(i+1)%N];p.quadraticCurveTo(a[0],a[1],(a[0]+b[0])/2,(a[1]+b[1])/2)}p.closePath();return p};
export const poly=(p,q,open)=>{q.forEach((a,i)=>p[i?'lineTo':'moveTo'](a[0],a[1]));if(!open)p.closePath();return p};
// inked cel: the line sits outside the colour and is heavier at the lower right, like a brush
export const cel=(g,p,col,w=5.4,o=1)=>{g.lineWidth=w;g.strokeStyle=INK;g.translate(.8*o,o);g.stroke(p);g.translate(-.8*o,-o);g.fillStyle=col;g.fill(p)};
export const line=(g,q,w,col=INK)=>{g.beginPath();q.forEach((a,i)=>g[i?'lineTo':'moveTo'](a[0],a[1]));g.lineWidth=w;g.strokeStyle=col;g.stroke()};
// brush stroke that swells in the middle
export const brush=(g,q,w,col=INK,n=3)=>{const s=sp(q,n),N=s.length,p=new Path2D;hose(p,s.map((a,i)=>[a[0],a[1],w*(.16+.42*Math.sin(Math.PI*i/(N-1)))]),1,1);g.fillStyle=col;g.fill(p)};
// things that keep their shape are inked once, larger than needed, and then only placed
export const stamp=(x0,y0,x1,y1,fn,R=1.7)=>{const c=document.createElement('canvas');c.width=Math.ceil((x1-x0)*R);c.height=Math.ceil((y1-y0)*R);const g=c.getContext('2d');g.setTransform(R,0,0,R,-x0*R,-y0*R);g.lineCap=g.lineJoin='round';fn(g);return g=>g.drawImage(c,x0,y0,c.width/R,c.height/R)};
// a pie-cut eye: o = how open (0 = squeezed shut), look = where the pupil goes, cross = knocked out
export function eye(g,x,y,a,b,rot,o,lx,ly,cross,sg=1){g.save();g.translate(x,y);g.rotate(rot);if(cross){const p=new Path2D;p.ellipse(0,0,a,b,0,0,TAU);cel(g,p,PAPER,4.6);line(g,[[-a*.55,-b*.45],[a*.55,b*.45]],4.6);line(g,[[a*.55,-b*.45],[-a*.55,b*.45]],4.6);g.restore();return}
 if(o<.3){const k=a*1.05;line(g,[[-k*sg,-b*.42],[k*.7*sg,b*.05],[-k*sg,b*.5]],5.4);g.restore();return}
 const B=b*Math.min(1.25,o),A=a*(o>1?1+(o-1)*.5:1),p=new Path2D;p.ellipse(0,0,A,B,0,0,TAU);cel(g,p,PAPER,4.8);const pr=o>1?.56:.72,px=clamp(lx,-1,1)*A*(1-pr)*.95,py=clamp(ly,-1,1)*B*(1-pr)*.9;g.fillStyle=INK;g.save();g.translate(px,py);g.scale(A*pr,B*pr);g.beginPath();g.moveTo(0,0);g.arc(0,0,1,-.12,TAU-1.05);g.closePath();g.fill();g.restore();g.restore()}
// ---------------------------------------------------------------- springs
const fol=()=>({x:0,y:0,vx:0,vy:0,px:0,py:0,on:0});
function lag(s,tx,ty,k,c,rel,max,dt){if(!s.on){s.on=1;s.x=s.px=tx;s.y=s.py=ty;s.vx=s.vy=0;return}if(dt>0){const ax=clamp((tx-s.px)/dt,-4000,4000)*rel,ay=clamp((ty-s.py)/dt,-4000,4000)*rel,h=dt/2;for(let i=0;i<2;i++){s.vx+=(k*(tx-s.x)-c*(s.vx-ax))*h;s.vy+=(k*(ty-s.y)-c*(s.vy-ay))*h;s.x+=s.vx*h;s.y+=s.vy*h}}s.px=tx;s.py=ty;const dx=s.x-tx,dy=s.y-ty,d=hyp(dx,dy);if(d>max){s.x=tx+dx/d*max;s.y=ty+dy/d*max;const n=(s.vx*dx+s.vy*dy)/d/d;if(n>0){s.vx-=dx*n*.8;s.vy-=dy*n*.8}}}
const one=()=>({x:0,v:0}),spring=(s,t,k,c,dt)=>{const h=dt/2;for(let i=0;i<2;i++){s.v+=(k*(t-s.x)-c*s.v)*h;s.x+=s.v*h}};
// a big round body that rolls or lies is lifted, so that head and back stay on the street
const KEYS=['pelvis','neck','chest','head','shoulderN','shoulderF','elbowN','elbowF','handN','handF','hipN','hipF','kneeN','kneeF','ankleN','ankleF','toeN','toeF'];
export const loose=j=>Math.hypot(j.weapon.grip[0]-j.handN[0],j.weapon.grip[1]-j.handN[1])>.16;
const HAT={blue:[[60,-3],[41,25],[26,50],[0,56]],red:[[50,-7],[36,72]]}; // corners of the hats: half width, height above the brim
const reach=(side,ux,uy)=>Math.max(...HAT[side].map(([v,u])=>Math.abs(v*ux)-(u+(side=='blue'?47:50))*uy)); // how far the hat reaches below the head
export function lifted(j){const low=(k,r)=>r-j[k][1],w=Math.min(1,(1-Math.cos(j.q.flip*RAD))*2.5),d=w*Math.min(.55,Math.max(0,low('head',Math.max(.19,(reach(j.side,j.up[0],j.up[1])-14)/U)),low('neck',.15),low('pelvis',.19),low('elbowN',.07),low('elbowF',.07),low('handN',.08),low('handF',.08),low('kneeN',.07),low('kneeF',.07),low('ankleN',.08),low('ankleF',.08)));if(d<=0)return j;const o={...j},up=p=>[p[0],p[1]+d,p[2]];for(const k of KEYS)o[k]=up(j[k]);if(!loose(j))o.weapon={...j.weapon,butt:up(j.weapon.butt),grip:up(j.weapon.grip),tip:up(j.weapon.tip)};return o}
// ---------------------------------------------------------------- hats, drawn once
const BOWL={dome:blob(new Path2D,[[-39,6],[-41,-22],[-26,-49],[0,-55],[26,-49],[41,-22],[39,6]]),band:blob(new Path2D,[[-39,2],[-39.5,-15],[-20,-10],[0,-8],[20,-10],[39.5,-15],[39,2],[20,6],[0,8],[-20,6]]),brim:blob(new Path2D,[[-60,-8],[-42,3],[0,7],[42,3],[60,-8],[50,11],[24,17],[0,18],[-24,17],[-50,11]])};
const TOP={pipe:blob(new Path2D,[[-31,4],[-29,-12],[-27,-32],[-36,-68],[-30,-71],[0,-73],[30,-71],[36,-68],[27,-32],[29,-12],[31,4]]),lid:new Path2D,band:poly(new Path2D,sp([[-29.5,-3],[-28,-21],[0,-16],[28,-21],[29.5,-3],[0,3],[-29.5,-3]],4)),brim:new Path2D};TOP.lid.ellipse(0,-66,34,6.5,0,0,TAU);TOP.brim.ellipse(0,0,50,9.5,0,0,TAU);
export function man(side){const B=side=='blue',C=B?BL:RD,CD=B?BLD:RDD;// k = size of the far end (nearer the viewer = bigger), e = how much of it is seen end-on, over = only the part in front of the fists
 function weapon(g,W,k=1,e=0,over=0){if(e>0){if(B)cel(g,hose(new Path2D,[[...W(104,0),15.5*lerp(1,k,.3)],[...W(190,0),12*lerp(1,k,.65)],[...W(268,0),4.5*k]],3),'#45566a',5.2)}if(over&&!B){line(g,[W(80,0),W(288,0)],14.5*lerp(1,k,.6));line(g,[W(82,0),W(262,0)],7.6*lerp(1,k,.6),'#393631');if(e>.4)cel(g,ball(new Path2D,...W(286,0),lerp(6,8.4,e)*k),'#393631',5);cel(g,ball(new Path2D,...W(287,0),lerp(4.4,5.4,e)*k),PAPER,lerp(5,3.4,e));return}
  if(B){if(!over){const c=sp([W(100,0),W(40,0),W(0,0),W(-17,-3),W(-25,-14),W(-19,-26),W(-7,-27)],5);line(g,c,14);line(g,c,7.6,'#d6d2c6')}line(g,[W(262,0),W(286,0)],9.5);line(g,[W(264,0),W(285,0)],3.8,PAPER);if(e>.02&&!over)return;
   const can=[...sp([W(92,-15),W(130,-15.5),W(190,-12),W(240,-7.5),W(270,-4)],4),...sp([W(270,4),W(240,7.5),W(190,12),W(130,15.5),W(92,15)],4),W(84,11),W(93,7),W(83,0),W(93,-7),W(84,-11)];cel(g,poly(new Path2D,can),'#45566a',5.2);for(const[a,b]of[[6,2.5],[-6,-2.5]])line(g,sp([W(94,a),W(170,a*.85),W(262,b*.5)],4),2.8);brush(g,[W(100,-10.5),W(150,-11),W(232,-5)],4.6,'#b9c6d2');cel(g,poly(new Path2D,[W(192,-13.5),W(201,-13),W(203,0),W(201,13),W(192,13.5),W(195,0)]),'#93b8dc',3.4);if(e>.02)cel(g,ball(new Path2D,...W(282,0),lerp(1.9,5.6,e)*k),PAPER,4.6)}
  else{line(g,[W(0,0),W(288,0)],14.5);line(g,[W(3,0),W(262,0)],7.6,'#393631');line(g,[W(56,-1.8),W(118,-1.8)],2.6,'#efeade');line(g,[W(132,-1.8),W(238,-1.8)],2.6,'#a5a299');line(g,[W(264,0),W(287,0)],8.4,PAPER);cel(g,ball(new Path2D,...W(-4,0),12.5),'#e08d7e',5);const a=W(-4,0);brush(g,[[a[0]-7,a[1]-2],[a[0]-4,a[1]-7],[a[0]+3,a[1]-7]],3.6,'#fffdf4')}}
 let on=0,tuck=false,G={},t=0,blink=3,bl=0;
 const head=fol(),nose=fol(),crest=fol(),ear=fol(),mids={},tail=[],feath=[],sq=one(),rot=one(),hat={h:0,v:0,t:0,tv:0},hs=one(),open=one(),jaw=one(),look=[one(),one()],turn=one();for(const k of['elbowN','elbowF','kneeN','kneeF'])mids[k]=fol();for(let i=0;i<3;i++){tail.push(fol());feath.push(fol())}
 const hatS=stamp(-68,-84,68,28,g=>{if(B){cel(g,BOWL.dome,'#34322e');cel(g,BOWL.band,'#93b8dc',3.6);cel(g,BOWL.brim,'#2f2d29');brush(g,[[-46,4],[-22,10],[6,11]],3.6,'#8d8a81',5);brush(g,[[8,-46],[23,-38],[30,-22]],7,'#d9d5c9',5)}else{cel(g,TOP.pipe,'#2f2d29');cel(g,TOP.lid,'#56534d',3.8);cel(g,TOP.band,'#e08d7e',3.6);cel(g,TOP.brim,'#2f2d29');brush(g,[[-40,-1],[-20,4],[10,5]],3.6,'#a5a299',5);brush(g,[[19,-58],[15,-42],[16,-27]],6.5,'#cbc7bb',5)}}),armS=stamp(-40,-40,300,34,g=>weapon(g,(u,v)=>[u,v]));
 const all=[head,nose,crest,ear,...Object.values(mids),...tail,...feath];let py=0,vy=0;
 const M={side,again(){on=0;tuck=false;for(const s of all)s.on=0;for(const s of[sq,rot,hs,open,jaw,...look])s.x=s.v=0;open.x=1;hat.h=hat.v=hat.t=hat.tv=0},
  // knocks from the outside: p = how hard
  land(p){sq.v+=5.2*p;hat.v+=260*p;hat.tv+=(Math.random()-.5)*5*p},jolt(p,d=0){hs.v+=5*p;hat.v+=330*p;hat.tv+=d*6*p;rot.v+=d*3.4*p},
  get G(){return G}};
 // mood: squint, wide (0..1), worry, dead, target [x,y] to look at
 M.move=(j0,dt,o)=>{const j=lifted(j0),q=j.q,yw=q.yaw,a=yw*RAD,cy=Math.cos(a);t+=dt;// everything is turned a little towards the viewer, about its own axis, so that it still faces him when it is upside down; front > 0 hurries past the straight front view
  const fr=frame(q),base=(k,le,front=0)=>{const s=Math.sin(le),c=Math.cos(le),f=fr.dir(c,-s,0),z=fr.dir(0,0,1);let r=k*cy*RAD;if(front){const lv=Math.atan2(z[2],f[2]);let d=r-lv;d-=TAU*Math.round(d/TAU);r+=d*front*Math.min(1,hyp(z[2],f[2]))*Math.exp(-((d/RAD/30)**2))}const C=Math.cos(r),Q=Math.sin(r);return{F:f.map((x,i)=>x*C+z[i]*Q),U:fr.dir(s,c,0),Z:z.map((x,i)=>x*C-f[i]*Q)}};
  const le=q.lean*RAD,J={};for(const k of KEYS)J[k]=X(j[k]);const wp=j.weapon;
  // squash and stretch of everything above the hips
  const v=on&&dt>0?(J.pelvis[1]-py)/dt:0;if(on&&dt>0)vy=lerp(vy,v,1-Math.exp(-dt*30));else vy=0;py=J.pelvis[1];spring(sq,-clamp(Math.abs(vy)/1500,0,.16)*(j.q.air>.4?1:0)*Math.max(0,Math.cos(q.flip*RAD)),300,13,dt);sq.x=clamp(sq.x,-.22,.3);
  const S=sq.x,gy=j.q.air>.5?J.pelvis[1]:0,sy=y=>gy+(y-gy)*(1-S*.55);for(const k of['pelvis','neck','chest','head','shoulderN','shoulderF','hipN','hipF'])J[k]=[J[k][0],sy(J[k][1])];
  const inv=1-clamp(Math.cos(q.flip*RAD)*1.2),Hb=base(35+18*inv,le*.22,B?0:1.5*(1-inv)),He=base(55+14*inv,le*.22,B?0:.5*(1-inv)),Bb=base(30,le),Bo=base(0,le);
  // rubber arms keep clear: an empty far hand never peeks out from behind the coat without its sleeve, an empty near hand reaches out in front of the face
  {const push=(k,v,a)=>{J['hand'+k]=add(J['hand'+k],v,a);J['elbow'+k]=add(J['elbow'+k],v,a*.55)},ax=unit([J.neck[0]-J.pelvis[0],J.neck[1]-J.pelvis[1]],[0,-1]),n=[-ax[1],ax[0]],h=[J.handF[0]-J.pelvis[0],J.handF[1]-J.pelvis[1]],d=h[0]*n[0]+h[1]*n[1],u=(h[0]*ax[0]+h[1]*ax[1])/132,R=B?50:41,need=R+74,D=Math.abs(d),free=clamp((.5-q.two)*4)*smooth((u+.25)/.25)*smooth((1.3-u)/.25);
   // high up it reaches out with its sleeve; low down, by the other fist, it stays behind the coat
   const k=smooth((u-.2)/.15),m=(D<need?(need-D)*smooth((D-R+42)/18)*k:0)-Math.max(0,D-R+46)*(1-k)*smooth((R+30-D)/25);if(free>0&&m)push('F',n,Math.sign(d)*m*free);
   const up=clamp(Math.cos(q.flip*RAD)*2-1),f=[Bo.F[0],-Bo.F[1]],l=clamp((hyp(wp.grip[0]-j.handN[0],wp.grip[1]-j.handN[1])-.08)/.12)*up,e=[J.handN[0]-J.head[0],J.handN[1]-J.head[1]],a=e[0]*f[0]+e[1]*f[1];if(l>0&&a<128)push('N',f,(128-a)*l*smooth((a+40)/50)*smooth((62-e[1])/50)*smooth((e[1]+150)/50))}
  // head on its hose neck
  let tx=J.head[0],ty=Math.min(J.head[1],-46);
  // the neck is rubber: the head gives way, back and up, so that no fist ends up in the mouth
  {const up=clamp(Math.cos(q.flip*RAD)),f=[Hb.F[0],-Hb.F[1]],u=[Hb.U[0],-Hb.U[1]],R=B?74:62,m=[tx+f[0]*50-u[0]*14,ty+f[1]*50-u[1]*14];let ex=0,ey=0;if(up>0&&!o.dead)for(const[h,r,own=.6]of[[J.handN,R,.2],[J.handF,R*.9,.2],...(o.fists||[]).map(h=>[h,R]),...(o.nose?[[o.nose,88]]:[])]){const d=[m[0]-h[0],m[1]-h[1]],l=hyp(d[0],d[1]);if(l<r){const e=unit([d[0]*own-f[0]*18+u[0]*28,d[1]*own-f[1]*18+u[1]*28],[0,-1]),k=r-l;ex+=e[0]*k;ey+=e[1]*k}}const l=hyp(ex,ey)||1,k=up*58*Math.tanh(l/58)/l;tx+=ex*k;ty+=ey*k}lag(head,tx,ty,1100,40,.8,26,dt);const fs=clamp(Bo.F[0]*3,-1,1);spring(rot,clamp((head.x-tx)*-.006,-.3,.3)+(B?-.05:-.06)*fs*Math.cos(q.flip*RAD),260,15,dt);spring(hs,0,420,13,dt);
  const Hc=[head.x,Math.min(head.y,-44)];const r=clamp(rot.x,-.7,.7),cR=Math.cos(r),sR=Math.sin(r),w=clamp(1+hs.x*.7+S*.45,.75,1.35),h=1/w;
  // upside down the head stops on the street: first it is held up, then the hat is crushed
  let crush=1;{const a=Hb.U,x=a[0]*cR+a[1]*sR,y=a[1]*cR-a[0]*sR;if(y<.2){const n=reach(side,x,y),over=n+Hc[1]-7;if(over>0){Hc[1]-=Math.min(over,16);crush=clamp(1-Math.max(0,over-16)/70,.45,1)}}}
  const V=v=>[v[0]*cR+v[1]*sR,v[0]*sR-v[1]*cR]; // 3D direction to the picture, turned with the head
  // a fist that still covers the muzzle or the eyes goes behind the head, so the face stays whole; an arm raised past the eyes bends round the back of the head instead
  {const f=V(Hb.F),u=V(Hb.U),at=(a,b)=>[Hc[0]+f[0]*a+u[0]*b,Hc[1]+f[1]*a+u[1]*b],near=p=>Math.min(...[J.handN,J.handF].map(h=>hyp(p[0]-h[0],p[1]-h[1]))),E=B?at(24,23):at(21,17),a=J.elbowN,H=J.handN,b=[H[0]-a[0],H[1]-a[1]],z=clamp(((E[0]-a[0])*b[0]+(E[1]-a[1])*b[1])/(b[0]*b[0]+b[1]*b[1]+1)),ed=hyp(E[0]-a[0]-b[0]*z,E[1]-a[1]-b[1]*z),over=(H[0]-E[0])*u[0]+(H[1]-E[1])*u[1],free=Math.cos(q.flip*RAD)>.9&&!loose(j);
   tuck=free&&(B&&(near(at(44,-17))<(tuck?48:38)||ed<(tuck?48:40)&&over<24)||near(E)<(tuck?50:42));
   if(B&&free&&!tuck){const k=70*clamp((62-ed)/26)*smooth((over-14)/20);J.elbowN=add(J.elbowN,f,-k)}}
  lag(nose,Hc[0],Hc[1],620,13,.55,13,dt);lag(crest,Hc[0],Hc[1],300,12,.35,26,dt);lag(ear,Hc[0],Hc[1],420,11,.4,14,dt);const nz=[nose.x-Hc[0],nose.y-Hc[1]],ct=[crest.x-Hc[0],crest.y-Hc[1]],er=[ear.x-Hc[0],ear.y-Hc[1]];
  // the hat flies on its own while it is off the head; it always comes back
  const hacc=on&&dt>0?clamp(-(vy-(G.vy0||0))/dt,-9000,9000):0;if(dt>0){const H=Math.min(dt,.033)/2;for(let i=0;i<2;i++){hat.v+=(-1900-hacc*.12)*H;hat.h+=hat.v*H;if(hat.h<0){hat.h=0;hat.v=hat.v<-70?-hat.v*.32:0}if(hat.h>58){hat.h=58;hat.v=Math.min(hat.v,0)}hat.tv+=(-170*hat.t-9*hat.tv)*H;hat.t+=hat.tv*H}}
  // rubber hoses wobble about their joints
  const mid=(k,g)=>{const m=mids[k];lag(m,J[k][0],J[k][1],520,15,.6,20,dt);return[J[k][0]+(m.x-J[k][0])*g,Math.min(-9,J[k][1]+(m.y-J[k][1])*g)]};
  // tail behind: every knot hangs on the one before
  const back=[-Bo.F[0],Bo.F[1]],ux=[Bo.U[0],-Bo.U[1]],bk=hyp(back[0],back[1]),an=[J.pelvis[0]+back[0]*32+ux[0]*(B?20:8),J.pelvis[1]+back[1]*32+ux[1]*(B?20:8)];
  const string=(l,A,len,dn,stiff)=>{let p=A,d0=[back[0]*.95-ux[0]*dn[0],back[1]*.95-ux[1]*dn[0]+.12];l.forEach((n,i)=>{const e=[back[0]-ux[0]*dn[i],back[1]-ux[1]*dn[i]+.25],L=hyp(e[0],e[1])||1,k=len[i]*(.35+.65*Math.min(1,bk*1.2+.2)),wv=Math.sin(t*(2.6+i*.4)+i*1.3+(B?0:2))*3*(i+1);let X1=p[0]+e[0]/L*k,Y1=p[1]+e[1]/L*k+wv;if(Y1>-8){Y1=-8-i*2;const w=Math.sqrt(Math.max(0,k*k-(Y1-p[1])**2));X1=p[0]+(Math.abs(ux[0])>.4?-Math.sign(ux[0]):Math.sign(e[0])||1)*Math.max(w,Math.abs(e[0]/L*k))}lag(n,X1,Y1,stiff[i],[17,13,10][i],.25,[26,40,54][i],dt);{const ax=n.x-p[0],ay=n.y-p[1],h=hyp(ax,ay)||1;if(h<k*.72){const q=k*.72/h;n.x=p[0]+ax*q;n.y=p[1]+ay*q}}n.y=Math.min(-5,n.y);p=[n.x,n.y]})};
  if(B)string(tail,an,[40,36,34],[.25,.05,-.15],[420,260,170]);else{string(tail,an,[46,42,38],[.12,-.12,-.4],[380,230,150]);string(feath,add(an,ux,-14),[34,28,24],[.55,.5,.4],[420,280,200])}
  // face
  blink-=dt;if(blink<0){blink=1.6+Math.random()*3;bl=.13}bl=Math.max(0,bl-dt);spring(open,o.squint>.1?0:bl>0?.2:1+.42*o.wide,1500,70,dt);spring(jaw,Math.max(o.wide*.55,o.hurt||0,o.squint>.1?0:o.pant||0),700,30,dt);const T=o.target||[Hc[0]+fs*200,Hc[1]],ld=unit([T[0]-Hc[0],T[1]-Hc[1]],[fs,0]);spring(look[0],ld[0],260,30,dt);spring(look[1],ld[1]+.12,260,30,dt);
  // shoes
  const zz=Bo.Z,foot=k=>{const A=j['ankle'+k],T=j['toe'+k];let d=[T[0]-A[0],T[1]-A[1],T[2]-A[2]];const L=hyp(...d)||1;d=d.map(x=>x/L);const up=[zz[1]*d[2]-zz[2]*d[1],zz[2]*d[0]-zz[0]*d[2],zz[0]*d[1]-zz[1]*d[0]],c=.954,s=.301;return{A:X(A),a:[c*d[0]+s*up[0],-(c*d[1]+s*up[1])],b:[-s*d[0]+c*up[0],s*d[1]-c*up[1]]}};
  G={j,out:loose(j),J,S,Hc,V,w,h,Hb,He,Bb,Bo,fs,nz,ct,er,up:V(Hb.U),footN:foot('N'),footF:foot('F'),wb:X(wp.butt),wt:X(wp.tip),wg:X(wp.grip),elbowN:mid('elbowN',.8),elbowF:mid('elbowF',.8),kneeN:mid('kneeN',.65),kneeF:mid('kneeF',.65),an,crush,tuck,inv,wz:wp.dir[2],two:q.two,bzf:Bo.F[2],o,vy0:vy,q};on=1};
 // point of a round part: centre c, radius r, l degrees round from straight ahead, u along the axis; what turns away slides to the rim
 const deco=(b,V,l,rim=90)=>{const lv=Math.atan2(b.Z[2],b.F[2])/RAD;const rel=clamp(l-lv,-rim,rim),k=(lv+rel)*RAD,c=Math.cos(k),s=Math.sin(k);return{v:V([b.F[0]*c+b.Z[0]*s,b.F[1]*c+b.Z[1]*s]),w:Math.max(0,Math.cos((l-lv)*RAD)),c:Math.cos(lv*RAD),rel}};
 // ---------------------------------------------------------------- drawing
 M.draw=(g,later)=>{if(!on)return;const{J,S,Hc,V,w,h,Hb,He,Bb,fs,nz,ct,er,up,two,o}=G,fat=1+S*.5;g.lineCap=g.lineJoin='round';
  const leg=(k,far)=>{const c=sp([J['hip'+k],G['knee'+k],J['ankle'+k]],8),F=G['foot'+k],n=c.length-1;
   if(B){cel(g,hose(new Path2D,c.map((p,i)=>[p[0],p[1],lerp(16,12.5,i/n)]),1,1),far?'#a09d95':'#bfbcb2');if(!far)line(g,c.slice(9,14).map(p=>[p[0]+5,p[1]-1]),3,'#dedbd0')}
   else{cel(g,hose(new Path2D,c.map(p=>[p[0],p[1],8.6]),1,1),far?'#24221f':'#1b1a18',3);line(g,c.slice(5,13).map(p=>[p[0]+3,p[1]-1.5]),2.8,far?'#6d6a64':'#99958b')}
   const s=(x,y)=>[F.A[0]+F.a[0]*x+F.b[0]*y,F.A[1]+F.a[1]*x+F.b[1]*y],col=B?'#2c2a27':far?'#d3cfc3':PAPER;
   cel(g,hose(new Path2D,[[...s(-3,-4),16],[...s(22,-7.5),12.6],[...s(55,-2.5),17.6]],6),col);
   const so=sp([s(-17,-12),s(-8,-18.5),s(20,-19),s(56,-19),s(71,-10)],4);line(g,so,B?6.5:6);brush(g,[s(44,8),s(57,10),s(68,2)],5,B?'#efeade':'#fffdf4');
   cel(g,hose(new Path2D,[[...s(-6,9),7.5],[...s(6,9),7.5]],2),PAPER,4.4);
   if(B){const q=c.slice(0,8),e=q[7],d=unit([e[0]-c[5][0],e[1]-c[5][1]],[0,1]),nn=[-d[1],d[0]],col=far?BLD:C;const p=new Path2D,P=q.map((a,i)=>[a[0],a[1],lerp(27,28,i/7)]);poly(p,[...P.map((a,i)=>{const b=P[Math.min(7,i+1)],z=P[Math.max(0,i-1)],u=unit([b[0]-z[0],b[1]-z[1]],[0,1]);return[a[0]-u[1]*a[2],a[1]+u[0]*a[2]]}),...P.map((a,i)=>{const b=P[Math.min(7,i+1)],z=P[Math.max(0,i-1)],u=unit([b[0]-z[0],b[1]-z[1]],[0,1]);return[a[0]+u[1]*a[2],a[1]-u[0]*a[2]]}).reverse()]);cel(g,p,col);
     const hm=[add(e,nn,-28.5),add(add(e,nn,28.5),[0,0])];line(g,hm,15.5);line(g,hm,9.6,far?'#7195b8':'#93b8dc');return P[0]}};
  const arm=(k,far)=>{const c=sp([J['shoulder'+k],G['elbow'+k],J['hand'+k]],9),n=(()=>{let i=Math.round((c.length-1)*.8);const h=c[c.length-1];while(i<c.length-2&&hyp(c[i][0]-h[0],c[i][1]-h[1])>29)i++;return i})(),q=c.slice(0,n+1),w0=B?far?16:19:far?14:16.5,w1=B?far?13:15:far?11.5:13,P=q.map((p,i)=>[p[0],p[1],lerp(w0,w1,i/n)]);cel(g,hose(new Path2D,P,1,1),far?CD:C);
   if(!far){const a=add(J.shoulderN,unit([J.pelvis[0]-J.neck[0],J.pelvis[1]-J.neck[1]],[0,1]),2);g.fillStyle=C;g.beginPath();g.arc(a[0],a[1],w0-1.6,0,TAU);g.fill();brush(g,q.slice(4,11).map((p,i)=>[p[0]-w0*.45,p[1]-w0*.3]).filter((_,i)=>i%3==0),4.6,B?'#a9c8e6':'#e59a8c')}
   return unit([c[c.length-1][0]-c[n][0],c[c.length-1][1]-c[n][1]],[1,0])};
  const wv=[G.wt[0]-G.wb[0],G.wt[1]-G.wb[1]],wl=hyp(wv[0],wv[1]),wd=unit(wv,[0,-1]),near=Math.max(0,G.wz),wk=1+.5*near,end=smooth((.8-wl/289)/.45)*(near>.3?1:0),W=(u,v)=>{const s=v*lerp(1,wk,u/289);return[G.wb[0]+wv[0]*u/289-wd[1]*s,G.wb[1]+wv[1]*u/289+wd[0]*s]};
  // white glove: grip 1 = fist round the weapon, 0 = open hand with spread fingers
  const glove=(H,ad,grip,k)=>{const sd=(fs<0?-1:1)*Math.max(.55,Math.abs(fs)),L=(u,v)=>[H[0]+(wd[0]*u-wd[1]*v*sd)*k,H[1]+(wd[1]*u+wd[0]*v*sd)*k],n=[-ad[1]*sd,ad[0]*sd],O=(u,v)=>[H[0]+(ad[0]*u+n[0]*v)*k,H[1]+(ad[1]*u+n[1]*v)*k],Q=(a,b)=>mix(b,a,grip),cu=add(H,ad,-24*k),N=[-ad[1],ad[0]];
   cel(g,blob(new Path2D,[Q(L(-20,-6),O(-14,-13)),Q(L(-19,-20),O(-2,-19)),Q(L(0,-26),O(10,-18)),Q(L(19,-20),O(18,-8)),Q(L(23,-4),O(18,8)),Q(L(15,11),O(8,18)),Q(L(-15,11),O(-13,13))]),PAPER,5);
   cel(g,hose(new Path2D,[[...add(cu,N,-13*k),5.6*k],[...add(cu,N,13*k),5.6*k]],2),PAPER,4.6);
   const F=[-14,0,14].map((u,i)=>[Q(L(u,-7),O(10,(i-1)*10)),Q(L(u+1,6),O(24,(i-1)*17)),Q(L(u-1,17),O(37,(i-1)*24))]);for(const f of F){line(g,sp(f,3),16.4*k);line(g,sp(f,3),10.6*k,PAPER)}
   const th=sp([Q(L(16,-15),O(-2,-14)),Q(L(25,-3),O(4,-25)),Q(L(20,9),O(14,-31))],3);line(g,th,16*k);line(g,th,10.2*k,PAPER);
   for(const u of[-8,1,10])line(g,[Q(L(u,-20),O(-4,u*.8)),Q(L(u,-14),O(4,u*.9))],2.6)};
  // ---- behind the body
  const behind=G.bzf>-.35,tailD=()=>{const T=(l,ws,A,col,notch,wi=5.4)=>{const c=sp([A,...l.map(n=>[n.x,n.y])],5),N=c.length-1,L=[],R=[];for(let i=0;i<=N;i++){const a=c[Math.max(0,i-1)],b=c[Math.min(N,i+1)],u=unit([b[0]-a[0],b[1]-a[1]],[1,0]),s=i/N*(ws.length-1),k=Math.min(ws.length-2,s|0),q=lerp(ws[k],ws[k+1],s-k);L.push([c[i][0]-u[1]*q,c[i][1]+u[0]*q]);R.push([c[i][0]+u[1]*q,c[i][1]-u[0]*q]);if(i==N&&notch)L.push([c[i][0]-u[0]*notch,c[i][1]-u[1]*notch])}cel(g,poly(new Path2D,[...L,...R.reverse()]),col,wi);return c};
    if(B){const c=T(tail,[17,21,17,23],G.an,C,20);brush(g,c.slice(2,13).filter((_,i)=>i%5==0),4)}
    else{for(const s of[1,-1]){const A=add(G.an,[0,s*8]),l=feath.map((n,i)=>({x:n.x+s*i*5,y:n.y+s*(i+1)*7}));T(l,[13,12,8,2],A,'#201e1b',0,3.6)}const A=add(G.an,up,-6);T(tail.map((n,i)=>({x:n.x-(i+1)*3*-fs*0,y:n.y+(i+1)*13})),[18,22,17,3],add(G.an,[0,10]),CD,0);const c=T(tail.map((n,i)=>({x:n.x,y:n.y-(i+1)*3})),[18,23,17,3],G.an,C,0);brush(g,c.slice(3,14).filter((_,i)=>i%5==0),4)}};
  const arms=()=>{if(end>0)weapon(g,W,wk,end);else{g.save();g.transform(wv[0]/289,wv[1]/289,-wd[1],wd[0],G.wb[0],G.wb[1]);armS(g);g.restore()}};
  const wOn=two>.5&&!G.out;let adF;
  if(G.out)arms();// a weapon in the air passes behind him, never across the face
  adF=arm('F',1);if(!wOn)glove(J.handF,adF,0,.86);
  const hands=()=>{if(!G.out)arms();if(wOn)glove(J.handF,adF,smooth((two-.5)*4),.86);const adN=arm('N',0);glove(J.handN,adN,G.out?0:1,1);if(end>.02&&!G.out)weapon(g,W,wk,end,1)},away=G.bzf<-.55;
  const p0=leg('F',1);if(behind)tailD();const p1=leg('N',0);
  // ---- body
  if(away)hands();
  const p=J.pelvis,k=J.neck,ax=unit([k[0]-p[0],k[1]-p[1]],[0,-1]),len=hyp(k[0]-p[0],k[1]-p[1]),nx=[-ax[1]*-1,ax[0]*-1],fw=Bb.F[0]*nx[0]-Bb.F[1]*nx[1];
  const at=(u,v=0)=>[p[0]+ax[0]*len*u+nx[0]*v,p[1]+ax[1]*len*u+nx[1]*v],bow=B?-5:3,prof=B?[[0,40,-2],[.24,50,2],[.5,48,-1],[.8,37,-5],[1,21,0]]:[[.02,33,0],[.26,42,4],[.52,41,0],[.8,31,-3],[1,17,0]];
  const nodes=prof.map(([u,r,f])=>[...at(u,f*fw),r*fat]);
  if(B){const h=new Path2D;ball(h,...at(-.05),36);cel(g,h,C);g.fillStyle=C;for(const q of[p1])if(q){g.beginPath();g.arc(q[0],q[1],25,0,TAU);g.fill()}}else{cel(g,hose(new Path2D,[[...at(-.12,-5*fw),30],[...at(.06,0),35]],4),'#1f1d1a')}
  // neck hose
  const nk=[at(.9),mix(at(1.02),Hc,.4),Hc];if(!B)cel(g,hose(new Path2D,sp(nk,4).map(a=>[a[0],a[1],14.5]),1,1),'#1f1d1a',3);else cel(g,hose(new Path2D,sp(nk,4).map(a=>[a[0],a[1],20]),1,1),'#b3b0a6');
  const body=hose(new Path2D,nodes,6);cel(g,body,C);
  // things on the round body: u up the axis, l degrees round
  const Vb=v=>[v[0],-v[1]],rad=u=>{for(let i=0;i<prof.length-1;i++)if(u<=prof[i+1][0]||i==prof.length-2){const a=prof[i],b=prof[i+1],z=smooth((u-a[0])/(b[0]-a[0]));return[lerp(a[1],b[1],z)*fat,lerp(a[2],b[2],z)]}},on3=(u,l,rim=86)=>{const d=deco(Bb,Vb,l,rim),[r,f]=rad(u),s=(d.v[0]*nx[0]+d.v[1]*nx[1])*r+f*fw;return{p:at(u,s),w:d.w}},dp=(u,l)=>on3(u,l).p,front=deco(Bb,Vb,0).c;
  g.save();g.clip(body);g.lineWidth=17;g.strokeStyle=B?'rgba(40,70,105,.30)':'rgba(95,28,20,.28)';g.translate(-5,-6);g.stroke(body);g.translate(5,6);
  if(front>-.6){if(B){cel(g,blob(new Path2D,[dp(1.12,-46),dp(1.12,46),dp(.8,30),dp(.55,13),dp(.36,0),dp(.55,-13),dp(.8,-30)]),PAPER,5);line(g,sp([dp(.4,0),dp(.2,3),dp(-.1,8)],4),3.6);for(const u of[.27,.08]){const b=on3(u,-13);if(b.w>.1)cel(g,ball(new Path2D,...b.p,4.8),PAPER,3.4)}
    for(const l of[-58,58]){const b=on3(.2,l);if(b.w>.25){const q=(u,v)=>add(add(b.p,ax,u),nx,v*b.w);cel(g,poly(new Path2D,[q(8,-13),q(8,13),q(-8,12),q(-8,-12)]),'#93b8dc',3.6)}}}
   else{cel(g,blob(new Path2D,[dp(1.12,-40),dp(1.12,40),dp(.86,36),dp(.5,36),dp(.16,27),dp(.02,0),dp(.16,-27),dp(.5,-36),dp(.86,-36)]),PAPER,5);for(const u of[.68,.47,.26]){const b=on3(u,0);if(b.w>.05){g.fillStyle=INK;g.beginPath();g.arc(...b.p,4.4,0,TAU);g.fill()}}
    for(const l of[-1,1])cel(g,blob(new Path2D,[dp(1.1,l*24),dp(1.04,l*60),dp(.74,l*62),dp(.34,l*32),dp(.62,l*30)]),'#e08d7e',4)}}
  g.restore();
  if(!behind)tailD();
  // collar and bow
  {const c=mix(at(1.0),Hc,B?.14:.1),q=add(c,nx,14*fw*(front>0?1:.6));cel(g,hose(new Path2D,[[...add(c,nx,-14),7.5],[...add(c,nx,14),7.5]],2),PAPER,4.6);if(front>-.4){const s=B?1:.8,d=(u,v)=>add(add(q,ax,u*s-4),nx,v*s);cel(g,blob(new Path2D,[d(0,0),d(11,-17),d(3,-21),d(-9,-17),d(0,0),d(-9,17),d(3,21),d(11,17)]),B?'#24221f':'#24221f',2.6);g.fillStyle=B?'#24221f':'#24221f';g.beginPath();g.arc(...d(0,0),5*s,0,TAU);g.fill()}}
  if(G.tuck&&!away)hands();
  // ---- head
  const HV=v=>{const a=V(v);return a},hd=(b,f,u,z)=>{const a=V(b.F),c=V(b.U),e=V(b.Z);return[Hc[0]+(a[0]*f+e[0]*z)*w+c[0]*u*h,Hc[1]+(a[1]*f+e[1]*z)*w+c[1]*u*h]},uu=V(Hb.U),upA=Math.atan2(uu[0],-uu[1]);
  const dc=(C0,r,b,l,u,rim)=>{const d=deco(b,V,l,rim);return{p:[C0[0]+d.v[0]*r*w+uu[0]*u*h,C0[1]+d.v[1]*r*w+uu[1]*u*h],w:d.w,c:d.c,rel:d.rel}},see=deco(He,V,0).c,wor=o.worry||0,op=open.x,jw=clamp(jaw.x,-.05,1.1);
  const brow=(C0,r,ls,wd0)=>{for(const s of[-1,1]){const e=ls[0],q=[[6,lerp(23,41,wor)+op*3],[e*.9,lerp(37,44,wor)+op*4],[e*1.75,lerp(46,33,wor)+op*3]].map(([l,u])=>dc(C0,r,He,s*l,u,84));if(q[1].w>.12)brush(g,q.map(a=>a.p),wd0)}};
  const eyes=(C0,r,l,u,a,b)=>{for(const s of(deco(He,V,l).w>deco(He,V,-l).w?[-1,1]:[1,-1])){const d=dc(C0,r,He,s*l,u);if(d.w>.16)eye(g,...d.p,a*clamp(d.w*1.12,.25,1),b*h,upA,op,look[0].x*Math.cos(upA)+look[1].x*Math.sin(upA),-look[0].x*Math.sin(upA)+look[1].x*Math.cos(upA),o.dead,d.rel<0?-1:1)}};
  if(B){const skin='#c3c0b5',mz=add(hd(Hb,47,-15,0),nz),jy=add(hd(Hb,30,-24-jw*15,0),nz,.6),sk=hd(Hb,-5,2,0);
   // ears
   const E=(s)=>{const a=dc(sk,45,Hb,s*112,30,180);const q=add(a.p,er,.5),o1=add(q,[(a.p[0]-sk[0])*.34,-7]);cel(g,hose(new Path2D,[[...a.p,11],[...o1,12.5]],3),skin,5);g.fillStyle='#8d8a81';g.beginPath();g.arc(...o1,5.6,0,TAU);g.fill()};if(see>-.2){E(-1);E(1)}
   const hp=new Path2D;hose(hp,[[...add(sk,uu,8*h),45*w],[...add(sk,uu,-10*h),46*w]],2);hose(hp,[[...hd(Hb,8,-20,0),33*w],[...jy,30*w]],3);hose(hp,[[...hd(Hb,20,-4,0),30*w],[...mz,34*w]],3);cel(g,hp,skin);
   if(see>-.45){const ml=new Path2D;for(const s of[-1,1])ball(ml,...dc(mz,12,He,s*48,2,90).p,24*w);ball(ml,...mz,25*w);g.fillStyle='#dedbd0';g.fill(ml);
    // mouth: teeth clenched, or wide open
    const up_=[],lo=[],mid=[];for(let i=0;i<=10;i++){const t=i/5-1,l=t*80,c=1-t*t;up_.push(dc(mz,33,He,l,1-7*c+3*Math.abs(t)).p);lo.push(dc(mz,33,He,l,1-c*(25+jw*19)).p);mid.push(dc(mz,33.5,He,l,1-7*c-c*8).p)}
    const m=poly(new Path2D,[...up_,...lo.slice(1,-1).reverse()]);if(jw>.14){cel(g,m,'#2a201e',4.6);g.save();g.clip(m);g.fillStyle='#a9a59a';g.beginPath();g.arc(...dc(mz,24,He,0,-26-jw*20).p,17,0,TAU);g.fill();g.restore();const tt=poly(new Path2D,[...up_,...mid.slice(1,-1).reverse()]);g.fillStyle=PAPER;g.fill(tt);line(g,mid,2.6)}else{cel(g,m,PAPER,4.6);line(g,mid,2.5)}
    {g.beginPath();for(const i of[2,3.5,5,6.5,8]){const a=i|0,f=i-a,x=mix(up_[a],up_[a+1],f),y=jw>.14?mix(mid[a],mid[a+1],f):mix(lo[a],lo[a+1],f);g.moveTo(...x);g.lineTo(...y)}g.lineWidth=2.5;g.strokeStyle=INK;g.stroke()}
    for(const s of[-1,1]){const a=dc(mz,33,He,s*82,7),b=dc(mz,33,He,s*88,-1),c=dc(mz,33,He,s*80,-8);if(dc(mz,33,He,s*70,0).w>.05)brush(g,[a.p,b.p,c.p],5)}
    // nose
    const np=new Path2D,n0=dc(mz,30,He,0,15);{const a=dc(mz,29,He,-24,14.5).p,b=dc(mz,29,He,24,14.5).p;hose(np,[[...a,7.2*h],[...n0.p,10*h],[...b,7.2*h]],4)}cel(g,np,'#262421',3);brush(g,[dc(mz,31,He,-6,20).p,dc(mz,32,He,6,21).p,dc(mz,31,He,16,19).p],4.4,'#cfcbc0');
    eyes(sk,41,21,21,12,18.5);brow(sk,45,[22],9.4)}
  }else{const blk='#201e1b',sk=hd(Hb,-3,0,0),jo=jw*17;
   // crest
   const crestD=()=>{for(const[f,u,b1,b2]of[[-72,24,18,36],[-82,2,-6,20],[-66,-20,-26,-2]]){const a=hd(Hb,-14,b1,0),b=hd(Hb,-14,b2,0),e=add(hd(Hb,f,u,0),ct,1.1),mid1=mix(mix(a,e,.55),hd(Hb,f*.6,u-9,0),.4);const q=new Path2D;q.moveTo(...a);q.quadraticCurveTo(...mid1,...e);q.quadraticCurveTo(...mix(mix(b,e,.5),hd(Hb,f*.55,u+9,0),.5),...b);q.closePath();cel(g,q,blk,3);if(Hb.F[2]<-.35)brush(g,[mix(a,b,.5),mid1,e],3.4,'#6d6a64')}};if(Hb.F[2]>=-.35)crestD();
   const tuft=hd(Hb,-20,-34,0);for(const x of[-16,0]){const q=new Path2D;const e=add(hd(Hb,-34+x,-46-x*.5,0),ct,.7);q.moveTo(...hd(Hb,-26,-18,0));q.quadraticCurveTo(...tuft,...e);q.quadraticCurveTo(...tuft,...hd(Hb,4,-34,0));cel(g,q,blk,3)}
   cel(g,hose(new Path2D,[[...add(sk,uu,6*h),38*w],[...add(sk,uu,-6*h),38*w]],2),blk,3.4);if(Hb.F[2]<-.35)crestD();
   const beakD=()=>{if(see<-.45)return;const flat=1-Math.min(1,Math.abs(V(Hb.F)[0]*uu[1]-V(Hb.F)[1]*uu[0])/.8),L=(f,u,k=1)=>add(hd(Hb,f,u-Math.max(0,f-20)*.42*smooth(flat),0),nz,k);if(1){const lb=new Path2D;hose(lb,[[...L(24,-17-jo*.3,.4),12*w],[...L(50,-22-jo,.7),9.5*w],[...L(72,-27-jo*1.35,.9),4]],5);cel(g,lb,'#9d9a90',5);const mo=new Path2D;hose(mo,[[...L(24,-11-jo*.2,.4),9],[...L(52,-14-jo*.55,.7),4+jo*.35],[...L(66,-18-jo*.8,.9),1.5]],4);g.fillStyle='#2a201e';g.fill(mo)}
    const ub=new Path2D;hose(ub,[[...L(22,-1,.3),14.5*w],[...L(48,0,.6),13*w],[...L(76,-8,.9),8.5*w],[...L(101,-22,1.1),2.6]],6);cel(g,ub,'#c9c6bb',5.2);brush(g,[L(40,8,.6),L(56,8,.7),L(74,1,.9)],5,'#fffdf4');for(const s of[-1,1]){const n=add(L(50,3,.7),V(Hb.Z),s*8);if(s*Hb.Z[2]>-.3)brush(g,[add(n,uu,1),add(n,V(Hb.F),6),add(add(n,V(Hb.F),10),uu,-4)],3.6)}};
   // the white mask, eyes on it, the beak in front
   if(see>-.45){const m=[[-50,14],[-40,34],[-20,38],[0,30],[20,38],[40,34],[50,14],[34,-6],[0,-2],[-34,-6]].map(([l,u])=>dc(sk,39,He,l,u,88).p);g.fillStyle=PAPER;g.fill(blob(new Path2D,m));eyes(sk,37,18,15,10.8,18);brow(sk,40,[20],8.8)}
   if(Hb.F[2]>-.45)beakD();
  }
  // hat
  {const tilt=(B?-.21:-.17)*clamp(Hb.F[0]*1.3,-1,1)*(Math.cos(G.q.flip*RAD)<0?-1:1)+hat.t*.5,q=add(hd(Hb,B?-15:-6,B?47:43+10*G.inv,0),uu,hat.h);if(hat.h>9&&!o.calm)for(const s of[-1,1]){const n=[-uu[1],uu[0]],a=add(hd(Hb,-8,48,0),n,s*40);brush(g,[add(a,uu,-2),add(a,uu,hat.h*.35),add(a,uu,hat.h*.7)],3.6)}
   g.save();g.translate(...q);g.rotate(upA+tilt);g.scale(w*(1+(1-G.crush)*.35),h*clamp(1-hat.v*-.0002,.9,1.12)*G.crush);hatS(g);g.restore()}
  M.top=[Hc[0],Hc[1]-lerp(B?66:62,B?92:112,Math.max(0,-uu[1]))];M.upv=uu;
  // ---- weapon, then hands around it, near arm on top
  M.late=null;if(!away&&!G.tuck){if(end>.02&&later)M.late=hands;else hands()}};
 return M}
