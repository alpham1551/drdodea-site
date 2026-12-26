// Moon, the moving parts: joints -> bones (quaternions), and the backpack, hoses, straps and antenna that lag behind them.
import{RAD,clamp,lerp,smooth}from'../../body.js';
const{min,max,sqrt,sin,cos,hypot,abs,floor}=Math;
export const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],len=a=>hypot(a[0],a[1],a[2]),nor=a=>{const l=len(a)||1;return[a[0]/l,a[1]/l,a[2]/l]},crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],mix=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)],perp=(v,n)=>add(v,n,-dot(v,n)),sst=(a,b,x)=>smooth((x-a)/(b-a));
export const qmul=(a,b)=>[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]],qrot=(q,v)=>{const t=crs(q,v).map(c=>2*c),u=crs(q,t);return[v[0]+q[3]*t[0]+u[0],v[1]+q[3]*t[1]+u[1],v[2]+q[3]*t[2]+u[2]]},qinv=q=>[-q[0],-q[1],-q[2],q[3]],qn=q=>{const l=hypot(...q)||1;return q.map(c=>c/l)},qmix=(a,b,t)=>{const s=a[0]*b[0]+a[1]*b[1]+a[2]*b[2]+a[3]*b[3]<0?-1:1;return qn(a.map((c,i)=>lerp(c,b[i]*s,t)))};
const arc=(a,b)=>{const c=crs(a,b),w=1+dot(a,b);return w<1e-4?[0,1,0,0]:qn([...c,w])}; // shortest turn from a to b
// follow a direction smoothly: k = share of the way per call, safe when it flips over
const chase=(a,b,k)=>{if(!a||k>=1)return b;const d=clamp(dot(a,b),-1,1),t=Math.acos(d);if(t<.01)return b;let n=sub(b,a.map(c=>c*d));if(len(n)<1e-3)n=perp([.31,.87,.38],a);n=nor(n);const g=t*k;return nor(add(a.map(c=>c*cos(g)),n,sin(g)))};
function basis(x,y,z){const t=x[0]+y[1]+z[2];if(t>0){const s=sqrt(t+1)*2;return[(y[2]-z[1])/s,(z[0]-x[2])/s,(x[1]-y[0])/s,s/4]}if(x[0]>y[1]&&x[0]>z[2]){const s=sqrt(1+x[0]-y[1]-z[2])*2;return[s/4,(y[0]+x[1])/s,(z[0]+x[2])/s,(y[2]-z[1])/s]}if(y[1]>z[2]){const s=sqrt(1+y[1]-x[0]-z[2])*2;return[(y[0]+x[1])/s,s/4,(z[1]+y[2])/s,(z[0]-x[2])/s]}const s=sqrt(1+z[2]-x[0]-y[1])*2;return[(z[0]+x[2])/s,(z[1]+y[2])/s,s/4,(x[1]-y[0])/s]}
// the same neutral pose as tools/bake-moon.mjs
const N={sh:s=>[0,.506,.17*s],up:s=>nor([.55,-.38,.72*s]),fo:s=>nor([.92,-.16,-.12*s]),head:[.03,.75,0],spine:[0,.2,0],hip:[0,0,0],knee:[.0668,-.4753,0],ankle:[0,-.9506,0]},ARMS={};
export const NB=17,REST=new Float32Array(NB*3),setR=(b,v)=>REST.set(v,b*3);
setR(0,[0,0,0]);setR(1,N.spine);setR(2,N.head);
for(const s of[1,-1]){const B=s>0?3:6,S=N.sh(s),U=N.up(s),F=N.fo(s),E=add(S,U,.30),H=add(E,F,.29),pd=F.map(c=>-c),z=[0,0,s];let W=crs(pd,nor(perp(z,pd))).map(c=>c*s);if(W[1]<0)W=W.map(c=>-c);setR(B,S);setR(B+1,E);setR(B+2,H);ARMS[s]={B,U,F,hq:qinv(basis(W,pd,crs(W,pd))),pd}}
for(const B of[9,12]){setR(B,N.hip);setR(B+1,N.knee);setR(B+2,N.ankle)}
const TH=nor(sub(N.knee,N.hip)),SH=nor(sub(N.ankle,N.knee)),FX=nor([.19,-.06,0]),FQ=qinv(basis(FX,[-FX[1],FX[0],0],[0,0,1]));
function ik(a,b,l1,l2,pole){const d=sub(b,a),D=len(d)||1e-6,M=(l1+l2)*.997;if(D>M){l1*=D/M;l2*=D/M}const n=d.map(c=>c/D),x=(l1*l1-l2*l2+D*D)/(2*D),h=sqrt(max(0,l1*l1-x*x));return add(add(a,n,x),nor(perp(pole,n)),h)}
// dt = fight seconds since the last call; 1 = start fresh. Rolls and elbows chase their target, so nothing snaps.
export const HANDS=new Float32Array(18);for(const s of[1,-1]){const A=ARMS[s],p=A.pd,z=[0,0,s];let W=crs(p,nor(perp(z,p))).map(c=>c*s);if(W[1]<0)W=W.map(c=>-c);[W,p,crs(W,p).map(c=>c*s)].forEach((v,i)=>HANDS.set(v,((s>0?0:3)+i)*3))}
// The suit's legs are thicker than the bare figure's. A pole held low is slid along the line of sight, so the picture of it stays the same but it passes in front of the legs.
const POLE=1.155,BT=.205,ahead=(p,eye,d)=>add(p,nor(sub(eye,p)),d);
export const lowness=j=>smooth((.80-j.weapon.tip[1])/.45)*(1-min(1,(1-cos(j.q.flip*RAD))*2.5));
export function toward(w,eye,k){if(k<=0)return w;const butt=ahead(w.butt,eye,.13*k),dir=nor(sub(ahead(w.tip,eye,.36*k),butt));return{butt,grip:add(butt,dir,BT),tip:add(butt,dir,POLE),dir}}
// a pole nobody holds: red's comes down in front of him, flat on the ground and inside the picture. u = share of the flight
export function loosen(w,u){const k=smooth(u),a=-.30*k,d=w.dir,dir=nor([d[0]*cos(a)-d[2]*sin(a),d[1],d[0]*sin(a)+d[2]*cos(a)]),grip=add(w.grip,[-1.55*k,-.036*k,.70*k]);return{grip,dir,butt:add(grip,dir,-BT),tip:add(grip,dir,POLE-BT)}}
export function bones(j,foe,o={},dt=1,eye=null,free=0){const m=o.m??={},K1=r=>dt>=1?1:1-Math.exp(-dt*r),rel=(n,v,q,r)=>{const w=chase(m[n]&&qrot(q,m[n]),v,K1(r));m[n]=qrot(qinv(q),w);return w};const q=j.q,Q=o.Q??=new Float32Array(NB*4),O=o.O??=new Float32Array(NB*3),set=(b,v,p)=>{Q.set(v,b*4);O.set(p,b*3);return v};
 const c=cos(q.yaw*RAD),s=sin(q.yaw*RAD),k=cos(q.flip*RAD),l=sin(q.flip*RAD),dir=(f,u,z)=>{const F=f*k+u*l,U=u*k-f*l;return[F*c-z*s,U,F*s+z*c]};
 const le=q.lean*RAD,lp=le*.42,Z=dir(0,0,1),pel=j.pelvis,Pq=set(0,basis(dir(cos(lp),-sin(lp),0),dir(sin(lp),cos(lp),0),Z),pel);
 const up=dir(sin(le),cos(le),0),tz=q.tw*RAD,sd=nor(perp(dir(-sin(tz),0,cos(tz)),up)),Cq=set(1,basis(crs(up,sd),up,sd),add(pel,up,.2)),chest=p=>add(add(pel,up,.2),qrot(Cq,sub(p,N.spine)));
 // the head looks at the other one as far as a neck allows
 {const f=j.fwd,fd=sub(foe.head,[j.head[0],j.head[1],j.head[2]-(j.dz||0)+(foe.dz||0)]),d=nor(add(fd,[0,0,.18+.34*len(fd)])),w=sst(-.15,.6,dot(f,d))*.85;let U,F=nor(mix(f,d,w));const U0=nor(perp(j.up,F));F=rel('hf',F,Cq,22);U=nor(perp(U0,F));set(2,basis(F,U,crs(F,U)),j.head)}
 // weapon: x along it, y = cutting edge
 const lk=eye&&!free?lowness(j):0,w=toward(j.weapon,eye,lk),W=w.dir;const az=q.az*RAD,ws=nor(perp(rel('ws',nor(perp(dir(-sin(az),0,cos(az)),W)),Cq,26),W)),zo=j.side=='blue'?.0165:-.0165;o.edge=crs(W,ws);o.wside=ws;set(15,basis(W,o.edge,crs(W,o.edge)),add(w.butt,[0,0,1],zo));
 // arms belong to the body; which hand leads changes smoothly while he turns past the viewer
 const lead=sst(-.42,.42,c),low=add(w.grip,W,-.13);
 for(const S of[1,-1]){const A=ARMS[S],n=S>0?lead:1-lead,b=min(1,n*(1-n)*6),two=max(q.two,b),sh=chest(N.sh(S)),fr=q.free*(1-b),tN=mix(w.grip,add(sh,dir(q.mx,q.my,.06*S)),fr),tF=mix(add(sh,dir(q.hx,q.hy,q.hz*.4*S)),low,two),h0=mix(tF,tN,n),on=lerp(two,1-fr,n),sw=nor(sub(h0,sh)),h=mix(add(sh,rel('h'+S,sw,Cq,16),len(sub(h0,sh))),h0,sst(.2,.8,on)),pole=rel('e'+S,nor(perp(add(dir(-.25,-1,.10*S),[0,0,.35*(2*n-1)]),sw)),Cq,24),e=ik(sh,h,.30,.29,pole);
  const u=nor(sub(e,sh)),f=nor(sub(h,e)),Uc=qmul(arc(qrot(Cq,A.U),u),Cq);let Uq=Uc;if(m['u'+S]&&dt<1){const P=qmul(Cq,m['u'+S]);Uq=qmix(qmul(arc(qrot(P,A.U),u),P),Uc,K1(9));Uq=qmul(arc(qrot(Uq,A.U),u),Uq)}m['u'+S]=qmul(qinv(Cq),Uq);set(A.B,Uq,sh);const Fq=set(A.B+1,qmul(arc(qrot(Uq,A.F),f),Uq),e),pd=nor(perp(rel('p'+S,nor(add(perp(f.map(x=>-x),W),perp(qrot(Fq,A.pd),W),.25)),Cq,24),W)),Hq=qmul(basis(W,pd,crs(W,pd)),A.hq);set(A.B+2,qmix(Fq,Hq,sst(.5,1,on)),h);{const x=clamp(dot(sub(h,w.butt),W),0,POLE),off=len(sub(h,add(w.butt,W,x))),g0=lerp(1,free?.04:.45,sst(.03,.10,off)),i=S>0?0:1,G=o.gr??=new Float32Array([1,1]);G[i]=lerp(G[i],g0,K1(g0>G[i]?34:16))}o['hand'+S]=h;o['elb'+S]=e;o['sh'+S]=sh}
 // legs belong to the side of the picture; the hips slide under the coat when he turns
 const nz=clamp(c*1.9,-1,1);const hz=.1*(1.5*nz-.5*nz**3);
 for(const[B,K,S,wx,wy]of[[9,'N',1,q.nx,q.ny],[12,'F',-1,q.fx,q.fy]]){const hip=add(pel,Z,hz*S),an=j['ankle'+K],kn=ik(hip,an,.48,.48,add(dir(1,.12,0),[0,0,S>0?.12-.40*lk:-.12])),t=nor(sub(kn,hip)),sn=nor(sub(an,kn)),Tq=set(B,qmul(arc(qrot(Pq,TH),t),Pq),hip),Sq=set(B+1,qmul(arc(qrot(Tq,SH),sn),Tq),kn);
  const f=dir(1,0,0),fl=max(.3,hypot(f[0],f[2])),gt=nor([wx+f[0]/fl*.17-an[0],.02+wy-an[1],.12*S+(j.dz||0)+f[2]/fl*.17-an[2]]),ft=nor(add(f.map(x=>x*.8),sn,.55)),X=nor(mix(gt,ft,clamp(q.air+sst(.08,.4,wy))));if(an[1]+X[1]*.2<.02)X[1]=max(X[1],(.02-an[1])/.2);const Xn=rel('t'+K,nor(X),Pq,26),Zf=nor(perp(Z,Xn));set(B+2,qmul(basis(Xn,crs(Zf,Xn),Zf),FQ),an);o['hip'+K]=hip;o['knee'+K]=kn;o['ankle'+K]=an;o['toe'+K]=add(an,Xn,.2)}
 o.pel=pel;o.Pq=Pq;o.Cq=Cq;o.chest=chest;o.up=up;o.Z=Z;o.fwd=dir(1,0,0);o.neck=j.neck;o.head=j.head;o.Hq=[...Q.subarray(8,12)];o.w=w;return o}
// --- a stiff suit with a pack on its back needs room: near the ground the whole upper body is lifted, the feet stay
export function aside(j,z){if(!z)return j;const o={...j,dz:z},w=j.weapon,m=p=>[p[0],p[1],p[2]+z];for(const k in j)if(Array.isArray(j[k])&&k!='up'&&k!='fwd')o[k]=m(j[k]);o.weapon={...w,butt:m(w.butt),grip:m(w.grip),tip:m(w.tip)};return o}
export function lift(j,free=0){const ba=j.fwd.map(c=>-c),T=nor(sub(j.neck,j.pelvis)),low=(p,r)=>r-p[1],at=(u,b)=>add(add(j.pelvis,T,u),ba,b),turned=min(1,(1-cos(j.q.flip*RAD))*2.5);
 let d=max(0,low(at(.10,.34),.03),low(at(.70,.33),.03),low(j.head,.185),low(j.pelvis,.165));if(turned>0)d=max(d,turned*max(low(j.elbowN,.09),low(j.elbowF,.09),low(j.handN,.07),low(j.handF,.07)));
 if(d<=0)return j;const o={...j},up=p=>[p[0],p[1]+d,p[2]];for(const k of['pelvis','neck','head','chest'])o[k]=up(j[k]);o.dy=d;{const e=d*(1-free),u=p=>[p[0],p[1]+e,p[2]];o.weapon={...j.weapon,butt:u(j.weapon.butt),grip:u(j.weapon.grip),tip:u(j.weapon.tip)}}for(const K of['N','F']){const a=j['ankle'+K];o['ankle'+K]=[a[0],max(a[1]+(j.q.air>.5&&turned>.1&&j.pelvis[1]>.3?d:0),lerp(a[1],max(a[1],.10),turned)),a[2]]}return o}
// bend of every joint that creases: [inner side in the world, how much] ; axes along the limb in the neutral pose
export const AX=new Float32Array(NB*3);for(const s of[1,-1]){const B=s>0?3:6,A=ARMS[s];AX.set(A.U,B*3);AX.set(nor(add(A.U,A.F)),(B+1)*3)}for(const B of[9,12]){AX.set(TH,B*3);AX.set(nor(add(TH,SH)),(B+1)*3)}
export function bends(o){const J=o.J??=new Float32Array(NB*4),q=b=>[o.Q[b*4],o.Q[b*4+1],o.Q[b*4+2],o.Q[b*4+3]],put=(b,u,f)=>{const i=nor(sub(f,u));J.set([...i,Math.acos(clamp(dot(u,f),-1,1))/1.6],b*4)};for(const s of[1,-1]){const B=s>0?3:6,A=ARMS[s];put(B+1,qrot(q(B),A.U),qrot(q(B+1),A.F));const u=qrot(q(B),A.U),dn=qrot(q(1),[0,-1,0]);J.set([...nor(sub(u,dn)).map(c=>c),max(0,dot(u,dn)*-.5+.5)*.8],B*4)}for(const B of[9,12])put(B+1,qrot(q(B),TH),qrot(q(B+1),SH));return J}
// a weight on a spring: follows a moving point, overshoots, settles
const spring=(s,to,w,z,dt,m)=>{if(!s.p||dt>=1){s.p=[...to];s.v=[0,0,0];return[0,0,0]}const n=max(1,Math.ceil(dt*w/.35)),h=dt/n;for(let i=0;i<n;i++)for(let c=0;c<3;c++){const x0=s.p0?lerp(s.p0[c],to[c],(i+1)/n):to[c];s.v[c]+=((x0-s.p[c])*w*w-(s.v[c])*2*z*w)*h;s.p[c]+=s.v[c]*h}s.p0=[...to];const d=sub(s.p,to),l=len(d);if(l>m){const k=m*(1+.35*(1-Math.exp(-(l-m)/m)))/l;for(let c=0;c<3;c++)s.p[c]=to[c]+d[c]*min(1,k*1.0);return d.map(c=>c*k)}return d};
// a loose strap: points on a line, light gravity, no air
class Strap{constructor(L,n){this.n=n;this.l=L/(n-1);this.p=null}
 step(a,dir,cols,dt){const{n,l}=this;if(!this.p||dt>=1||len(sub(this.p[0],a))>.5){this.p=[...Array(n)].map((_,i)=>{const p=add(a,dir,i*l);p[1]=max(p[1],.012);return p});this.q=this.p.map(p=>[...p]);return}
  const S=3,h=dt/S,a0=this.p[0],q=this.q,p=this.p;for(let s=1;s<=S;s++){const A=mix(a0,a,s/S);for(let i=2;i<n;i++)for(let c=0;c<3;c++){let v=(p[i][c]-q[i][c])/(this.h||h);v=clamp(v,-3.5,3.5)*(1-5*h);q[i][c]=p[i][c];p[i][c]+=v*h-(c==1?7*h*h:0)}this.h=h;p[0]=A;p[1]=add(A,dir,l);
   for(let k=0;k<5;k++){for(let i=1;i<n-1;i++){const d=sub(p[i+1],p[i]),D=len(d)||1e-6,e=(D-l)/D;if(i==1)p[2]=add(p[2],d,-e);else{p[i]=add(p[i],d,e*.5);p[i+1]=add(p[i+1],d,-e*.5)}}for(let i=1;i<n-2;i++){const d=sub(p[i+2],p[i]),D=len(d)||1e-6,m=l*1.75;if(D<m)p[i+2]=add(p[i+2],d,(m-D)/D*.5)}
    for(let i=2;i<n;i++){for(const[A,B,r]of cols){const e=sub(B,A),t=clamp(dot(sub(p[i],A),e)/(dot(e,e)||1)),c=add(A,e,t),d=sub(p[i],c),D=len(d);if(D<r)p[i]=add(p[i],d,(r-D)/(D||1e-6)*.6)}if(p[i][1]<.012){p[i][1]=.012;for(const c of[0,2])q[i][c]=lerp(q[i][c],p[i][c],.5)}}}}
 }}
const cr=(P,x)=>{const n=P.length,i=min(n-2,floor(x)),u=x-i,g=k=>k<0?P[0].map((c,z)=>2*c-P[1][z]):k>=n?P[n-1].map((c,z)=>2*c-P[n-2][z]):P[k],a=g(i-1),b=g(i),c=g(i+1),d=g(i+2);return b.map((_,k)=>.5*(2*b[k]+(c[k]-a[k])*u+(2*a[k]-5*b[k]+4*c[k]-d[k])*u*u+(3*b[k]-a[k]-3*c[k]+d[k])*u*u*u))};
// ropes: 0-3 hoses from chest to pack, 4 antenna, 5 6 pack straps, 7 tether at the hip. Eight points each.
export const NR=8,NP=8;const HOSE=[[[.170,.205,.075],[.222,.160,.105],[.190,.095,.205],[.040,.075,.262],[-.120,.120,.272],[-.215,.200,.215]],[[.140,.245,.128],[.185,.225,.170],[.130,.170,.240],[.000,.165,.268],[-.140,.235,.262],[-.215,.290,.210]]],SHAPE=[];for(const h of HOSE)for(const s of[1,-1])SHAPE.push([...Array(NP)].map((_,i)=>cr(h,i/(NP-1)*(h.length-1)).map((c,k)=>k==2?c*s:c)));
const PC=[-.262,.335,0];setR(16,PC);
export function hang(o,dt){const s=o.s??={},P=o.rope??=new Float32Array(NR*NP*4),ch=o.chest,back=o.fwd;
 // the pack rides a little on its straps
 const c0=ch(PC),off=spring(s.pack??={},c0,34,.30,dt,.022),up=qrot(o.Cq,[0,1,0]),tilt=clamp(dot(off,up)*3.2,-.07,.07),Kq=qmul(o.Cq,[0,0,sin(tilt/2),cos(tilt/2)]);o.Q.set(Kq,64);const c1=add(c0,off);o.O.set(c1,48);const pk=p=>add(c1,qrot(Kq,sub(p,PC)));
 const put=(r,L)=>L.forEach((p,i)=>P.set(p,(r*NP+i)*4));
 for(let r=0;r<4;r++){const S=SHAPE[r],m=ch(S[4]),d=spring(s['h'+r]??={},m,r<2?17:21,.16,dt,.055),out=qrot(o.Cq,[0,0,r%2?-1:1]),k=dot(d,out);const D=k<-.012?add(d,out,-.012-k):d;put(r,S.map((p,i)=>{const u=i/(NP-1),q=u<.75?ch(p):mix(ch(p),pk(p),(u-.75)*4);return add(q,D,sin(u*Math.PI)**1.2)}))}
 {const b=[PC[0]-.01,PC[1]+.405,-.13],n=qrot(Kq,[-.10,.995,.0]),a=pk(b),L=.36,t=add(a,n,L),d=spring(s.ant??={},t,24,.075,dt,.13);put(4,[...Array(NP)].map((_,i)=>{const u=i/(NP-1);return add(add(a,n,L*u),d,u*u)}))}
 const cols=[[add(o.pel,up,.02),add(o.pel,up,.45),.20],[pk([PC[0],.16,.1]),pk([PC[0],.16,-.1]),.105],[o.hipN,o.kneeN,.125],[o.hipF,o.kneeF,.125],[o.kneeN,o.ankleN,.11],[o.kneeF,o.ankleF,.11]];
 for(const e of[1,-1]){const q=s['st'+e]??=new Strap(.31,NP);q.step(pk([PC[0]-.075,PC[1]-.235,.135*e]),qrot(Kq,[-.25,-.96,.10*e]),cols,dt);put(e>0?5:6,q.p)}
 {const q=s.te??=new Strap(.46,NP);q.step(add(o.pel,qrot(o.Pq,[.02,.105,.196])),qrot(o.Pq,[0,-.8,.6]),cols,dt);put(7,q.p)}return o}
