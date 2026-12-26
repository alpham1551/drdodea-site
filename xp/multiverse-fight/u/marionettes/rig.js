// Marionettes, the moving parts: joints -> rigid wooden parts (quaternions), a little play in every joint, coat skirts, hair, plumes and strings.
import{RAD,clamp,lerp,smooth}from'../../body.js';
const{min,max,sqrt,sin,cos,hypot,abs,floor,PI}=Math;
export const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],len=a=>hypot(a[0],a[1],a[2]),nor=a=>{const l=len(a)||1;return[a[0]/l,a[1]/l,a[2]/l]},crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],mix=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)],perp=(v,n)=>add(v,n,-dot(v,n)),sst=(a,b,x)=>smooth((x-a)/(b-a));
export const qmul=(a,b)=>[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]],qrot=(q,v)=>{const t=crs(q,v).map(c=>2*c),u=crs(q,t);return[v[0]+q[3]*t[0]+u[0],v[1]+q[3]*t[1]+u[1],v[2]+q[3]*t[2]+u[2]]},qinv=q=>[-q[0],-q[1],-q[2],q[3]],qn=q=>{const l=hypot(...q)||1;return q.map(c=>c/l)},qmix=(a,b,t)=>{const s=a[0]*b[0]+a[1]*b[1]+a[2]*b[2]+a[3]*b[3]<0?-1:1;return qn(a.map((c,i)=>lerp(c,b[i]*s,t)))};
const arc=(a,b)=>{const c=crs(a,b),w=1+dot(a,b);return w<1e-4?[0,1,0,0]:qn([...c,w])}; // shortest turn from a to b
// follow a direction smoothly: k = share of the way per call, safe when it flips over
const chase=(a,b,k)=>{if(!a||k>=1)return b;const d=clamp(dot(a,b),-1,1),t=Math.acos(d);if(t<.01)return b;let n=sub(b,a.map(c=>c*d));if(len(n)<1e-3)n=perp([.31,.87,.38],a);n=nor(n);const g=t*k;return nor(add(a.map(c=>c*cos(g)),n,sin(g)))};
function basis(x,y,z){const t=x[0]+y[1]+z[2];if(t>0){const s=sqrt(t+1)*2;return[(y[2]-z[1])/s,(z[0]-x[2])/s,(x[1]-y[0])/s,s/4]}if(x[0]>y[1]&&x[0]>z[2]){const s=sqrt(1+x[0]-y[1]-z[2])*2;return[s/4,(y[0]+x[1])/s,(z[0]+x[2])/s,(y[2]-z[1])/s]}if(y[1]>z[2]){const s=sqrt(1+y[1]-x[0]-z[2])*2;return[(y[0]+x[1])/s,s/4,(z[1]+y[2])/s,(z[0]-x[2])/s]}const s=sqrt(1+z[2]-x[0]-y[1])*2;return[(z[0]+x[2])/s,(z[1]+y[2])/s,s/4,(x[1]-y[0])/s]}
// the same neutral pose as tools/bake-marionettes.mjs
const N={sh:s=>[0,.506,.17*s],up:s=>nor([.55,-.38,.72*s]),fo:s=>nor([.92,-.16,-.12*s]),head:[.03,.75,0],spine:[0,.2,0],hip:[0,0,0],knee:[.0668,-.4753,0],ankle:[0,-.9506,0]},ARMS={};
export const REST=new Float32Array(54),setR=(b,v)=>REST.set(v,b*3);
setR(0,[0,0,0]);setR(1,N.spine);setR(2,N.head);
for(const s of[1,-1]){const B=s>0?3:6,S=N.sh(s),U=N.up(s),F=N.fo(s),E=add(S,U,.30),H=add(E,F,.29),pd=F.map(c=>-c),z=[0,0,s];let W=crs(pd,nor(perp(z,pd))).map(c=>c*s);if(W[1]<0)W=W.map(c=>-c);setR(B,S);setR(B+1,E);setR(B+2,H);ARMS[s]={B,U,F,hq:qinv(basis(W,pd,crs(W,pd))),pd}}
for(const B of[9,12]){setR(B,N.hip);setR(B+1,N.knee);setR(B+2,N.ankle)}
const TH=nor(sub(N.knee,N.hip)),SH=nor(sub(N.ankle,N.knee)),FX=nor([.19,-.06,0]),FQ=qinv(basis(FX,[-FX[1],FX[0],0],[0,0,1]));
function ik(a,b,l1,l2,pole){const d=sub(b,a),D=len(d)||1e-6,M=(l1+l2)*.997;if(D>M){l1*=D/M;l2*=D/M}const n=d.map(c=>c/D),x=(l1*l1-l2*l2+D*D)/(2*D),h=sqrt(max(0,l1*l1-x*x));return add(add(a,n,x),nor(perp(pole,n)),h)}
// dt = fight seconds since the last call; 1 = start fresh. Rolls and elbows chase their target, so nothing snaps.
const spin=(a,t)=>[a[0]*sin(t/2),a[1]*sin(t/2),a[2]*sin(t/2),cos(t/2)];
export function bones(j,foe,o={},dt=1){const m=o.m??={},K1=r=>dt>=1?1:1-Math.exp(-dt*r),rel=(n,v,q,r)=>{const w=chase(m[n]&&qrot(q,m[n]),v,K1(r));m[n]=qrot(qinv(q),w);return w};const q=j.q,Q=o.Q??=new Float32Array(72),O=o.O??=new Float32Array(54),set=(b,v,p)=>{Q.set(v,b*4);O.set(p,b*3);return v};
 const j2=i=>(o.rat??0)*sin((o.ratT??0)*(31+i*5.3)+i*2.1);
 const c=cos(q.yaw*RAD),s=sin(q.yaw*RAD),k=cos(q.flip*RAD),l=sin(q.flip*RAD),dir=(f,u,z)=>{const F=f*k+u*l,U=u*k-f*l;return[F*c-z*s,U,F*s+z*c]};
 const le=q.lean*RAD,lp=le*.42,Z=dir(0,0,1),pel=j.pelvis,Pq=set(0,basis(dir(cos(lp),-sin(lp),0),dir(sin(lp),cos(lp),0),Z),pel);
 const up=dir(sin(le),cos(le),0),tz=q.tw*RAD,sd=nor(perp(dir(-sin(tz),0,cos(tz)),up)),Cq=set(1,basis(crs(up,sd),up,sd),add(pel,up,.2)),chest=p=>add(add(pel,up,.2),qrot(Cq,sub(p,N.spine)));
 // the head looks at the other one as far as a neck allows
 {const f=j.fwd,d=nor(add(sub(foe.head,j.head),[0,0,.12])),w=sst(-.15,.6,dot(f,d))*.85;let U,F=nor(mix(f,d,w));const U0=nor(perp(j.up,F));F=rel('hf',F,Cq,22);U=nor(perp(U0,F));const n=o.nod??=[0,0,0,0];set(2,qmul(basis(F,U,crs(F,U)),qn([n[1]*.5,0,n[0]*.5,1])),j.head)}
 // weapon: x along it, y = cutting edge
 let w=j.weapon,W=w.dir;if(m.W&&dt<1&&!w.flying&&dot(m.W,W)<.55){W=chase(m.W,W,min(1,.55/Math.acos(clamp(dot(m.W,W),-1,1))));w={grip:w.grip,dir:W,butt:add(w.grip,W,-.205),tip:add(w.grip,W,.95)}}m.W=W;const az=q.az*RAD,ws=nor(perp(rel('ws',nor(perp(dir(-sin(az),0,cos(az)),W)),Cq,26),W)),zo=j.side=='blue'?.0045:-.0045;o.edge=crs(W,ws);o.wside=ws;set(15,basis(W,o.edge,crs(W,o.edge)),add(w.butt,[0,0,1],zo));
 // arms belong to the body; which hand leads changes smoothly while he turns past the viewer
 const lead=sst(-.42,.42,c),low=add(w.grip,W,-.13);
 for(const S of[1,-1]){const A=ARMS[S],n=S>0?lead:1-lead,b=min(1,n*(1-n)*6),two=max(q.two,b),sh=chest(N.sh(S)),fr=q.free*(1-b),tN=mix(w.grip,add(sh,dir(q.mx,q.my,.06*S)),fr),tF=mix(add(sh,dir(q.hx,q.hy,q.hz*.4*S)),low,two),h0=mix(tF,tN,n),on=lerp(two,1-fr,n),sw=nor(sub(h0,sh)),h=mix(add(sh,rel('h'+S,sw,Cq,16),len(sub(h0,sh))),h0,sst(.2,.8,on)),pole=rel('e'+S,nor(perp(add(dir(-.25,-1,.10*S),[0,0,.35*(2*n-1)]),sw)),Cq,24),e0=ik(sh,h,.30,.29,pole),f0=nor(sub(h,e0));
  const pd=nor(perp(rel('p'+S,nor(add(perp(f0.map(x=>-x),W),perp(nor(add(pole,S>0?Z:Z.map(x=>-x),.2)),W),.12)),Cq,24),W)),Hq0=qmul(basis(W,pd,crs(W,pd)),A.hq);
  const solve=wr=>{const e=ik(sh,wr,.30,.235,pole),u=nor(sub(e,sh)),f=nor(sub(wr,e)),Uc=qmul(arc(qrot(Cq,A.U),u),Cq);let Uq=Uc;if(m['u'+S]&&dt<1){const P=qmul(Cq,m['u'+S]);Uq=qmix(qmul(arc(qrot(P,A.U),u),P),Uc,K1(9));Uq=qmul(arc(qrot(Uq,A.U),u),Uq)}return{e,u,f,Uq,Fq:qmul(arc(qrot(Uq,A.F),f),Uq)}};
  const k=sst(.5,1,on),Q0=k<1?solve(add(h,f0,-.055)).Fq:Hq0,Hq=k<1?qmix(Q0,Hq0,k):Hq0,wr=add(h,qrot(Hq,A.pd),.055),{e,u,f,Uq,Fq}=solve(wr);m['u'+S]=qmul(qinv(Cq),Uq);
  set(A.B,qmul(spin(u,j2(S)*.6),Uq),sh);set(A.B+1,qmul(spin(f,j2(S+3)),Fq),e);set(A.B+2,Hq,h);o['hand'+S]=h;o['elb'+S]=e;o['sh'+S]=sh}
 // legs belong to the side of the picture; the hips slide under the coat when he turns
 const nz=clamp(c*1.9,-1,1);const hz=.1*(1.5*nz-.5*nz**3);
 for(const[B,K,S,wx,wy]of[[9,'N',1,q.nx,q.ny],[12,'F',-1,q.fx,q.fy]]){const hip=add(pel,Z,hz*S),an=j['ankle'+K],kn=ik(hip,an,.48,.48,add(dir(1,.12,0),[0,0,.12*S])),t=nor(sub(kn,hip)),sn=nor(sub(an,kn)),Tq=set(B,qmul(arc(qrot(Pq,TH),t),Pq),hip),Sq=set(B+1,qmul(spin(sn,j2(S*2)),qmul(arc(qrot(Tq,SH),sn),Tq)),kn);
  const f=dir(1,0,0),fl=max(.3,hypot(f[0],f[2])),gt=nor([wx+f[0]/fl*.17-an[0],.02+wy-an[1],.12*S+f[2]/fl*.17-an[2]]),ft=nor(add(f.map(x=>x*.8),sn,.55)),X=nor(mix(gt,ft,clamp(q.air+sst(.08,.4,wy))));if(an[1]+X[1]*.2<.02)X[1]=max(X[1],(.02-an[1])/.2);const Xn=rel('t'+K,nor(X),Pq,26),Zf=nor(perp(Z,Xn));set(B+2,qmul(basis(Xn,crs(Zf,Xn),Zf),FQ),an);o['hip'+K]=hip;o['knee'+K]=kn;o['ankle'+K]=an;o['toe'+K]=add(an,Xn,.2)}
 o.pel=pel;o.Pq=Pq;o.Cq=Cq;o.chest=chest;o.up=up;o.Z=Z;o.fwd=dir(1,0,0);o.neck=j.neck;o.head=j.head;o.Hq=[...Q.subarray(8,12)];o.w=w;hang(o);return o}
// how the coat is cut to hang: 0 = freely from the waist; 1 = lying or head over heels, where the stiff brocade stays wrapped over the seat and along the thighs
const ROWS=10;function hang(o){const T=o.wrap=sst(.72,.12,o.up[1]),X=qrot(o.Pq,[1,0,0]),Y=qrot(o.Pq,[0,1,0]),t=nor(sub(mix(o.kneeN,o.kneeF,.5),o.pel)),th=clamp(Math.atan2(dot(t,X),-dot(t,Y)),-.4,2.3)*T;o.bend=th;let c=add(o.pel,Y,.105);const R=o.rows??=[],st=.54*lerp(.84,.70,T)/(ROWS-1);for(let j=0;j<ROWS;j++){const a=th*sst(0,.55,j/(ROWS-1)),C=cos(a),S=sin(a);if(j)c=add(add(c,Y,-C*st),X,S*st);R[j]={c,f:add(X.map(v=>v*C),Y,S)}}}
// what the cloth bumps into: [ax,ay,az,bx,by,bz,ra,rb]
export function solids(o){const c=[];const cap=(a,b,ra,rb)=>c.push(...a,...b,ra,rb);for(const K of['N','F']){cap(o['hip'+K],o['knee'+K],.112,.086);cap(o['knee'+K],o['ankle'+K],.070,.050)}cap(add(o.pel,o.Z,.05),add(o.pel,o.Z,-.05),.128,.128);cap(add(o.pel,o.up,.05),add(o.pel,o.up,.42),.128,.150);return c}
// --- cloth: a grid held by its first row
const P3=new Float32Array(4096);{let s=11;for(let i=0;i<4096;i++){s=Math.imul(s,1103515245)+12345|0;P3[i]=((s>>>16)&32767)/16383.5-1}}
const wob=x=>{const i=floor(x),f=x-i,u=f*f*(3-2*f);return lerp(P3[i&4095],P3[i+1&4095],u)};
const COL=new Float64Array(90),G1=new Float64Array(512),G2=new Float64Array(512);
export class Cloth{constructor(nu,nv,w0,rowLen,flare,rest,o){Object.assign(this,{nu,nv,rowLen,rest,o});const n=nu*nv,Vt=[];this.p=new Float64Array(n*3);this.q=new Float64Array(n*3);const C=[],id=(i,j)=>j*nu+i,w=j=>w0*(1+flare*(j/(nv-1))**.8),L=(a,b,l,k)=>{C.push([a*3,b*3,l,k]);Vt.push((b/nu|0)>(a/nu|0)?sst(.25,.75,a%nu/(nu-1)):0)};
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){if(i<nu-1&&j)L(id(i,j),id(i+1,j),w(j),1);if(j<nv-1){L(id(i,j),id(i,j+1),rowLen,1);if(i<nu-1){const d=hypot(rowLen,(w(j)+w(j+1))/2);L(id(i,j),id(i+1,j+1),d,.35);L(id(i+1,j),id(i,j+1),d,.35)}}if(i<nu-2&&j)L(id(i,j),id(i+2,j),w(j)*2,o.bend);if(j<nv-2)L(id(i,j),id(i,j+2),rowLen*2,o.bend)}
  this.A=Int32Array.from(C,c=>c[0]);this.B=Int32Array.from(C,c=>c[1]);this.L0=Float64Array.from(C,c=>c[2]);this.L=this.L0.slice();this.K=Float64Array.from(C,c=>c[3]);this.R=new Float64Array(n*3);this.V=Vt;this.give=0;this.a=new Float32Array(nu*3);this.b=new Float32Array(nu*3);this.phase=o.seed*7.3;this.live=0}
 pins(o,to){this.rest(o,to,1)}
 start(o){const{nu,nv,p,q}=this;this.rest(o,p,nv);for(let k=1;k<p.length;k+=3)p[k]=max(p[k],.02);q.set(p);this.pins(o,this.b);this.live=1}
 // d: moved by this much at once (a jump in time, not a movement)
 shift(d){for(const a of[this.p,this.q,this.b])for(let k=0;k<a.length;k+=3){a[k]+=d[0];a[k+1]+=d[1];a[k+2]+=d[2]}}
 // carry: turn along with the body by a share of its turn, so that a somersault does not wrap the coat round the head
 carry(q,c,k){for(const a of[this.p,this.q])for(let i=this.nu*3;i<a.length;i+=3){const x=a[i]-c[0],y=a[i+1]-c[1],z=a[i+2]-c[2],v=qrot(q,[x,y,z]);a[i]+=(v[0]-x)*k;a[i+1]+=(v[1]-y)*k;a[i+2]+=(v[2]-z)*k}}
 step(o,cols,dt,time){if(!this.live)this.start(o);if(dt<=0)return;const{nu,nv,p,q,A:CA,B:CB,L:LL,K,R,a:A,b:B,rowLen}=this,op=this.o,n=nu*nv,sub_=op.sub||3,h=dt/sub_,h2=h*h;A.set(B);this.pins(o,B);{const g=.75*o.wrap*clamp((o.bend||0)/1.6);if(abs(g-this.give)>.002||g==0&&this.give){this.give=g;for(let c=0;c<this.L0.length;c++)LL[c]=this.L0[c]*(1+g*this.V[c])}}
  const NC=cols.length/8*9,F=COL;for(let c=0,k=0;c<cols.length;c+=8,k+=9){const f=op.fat||1,x=cols[c+3]-cols[c],y=cols[c+4]-cols[c+1],z=cols[c+5]-cols[c+2];F[k]=cols[c];F[k+1]=cols[c+1];F[k+2]=cols[c+2];F[k+3]=x;F[k+4]=y;F[k+5]=z;F[k+6]=cols[c+6]*f;F[k+7]=(cols[c+7]-cols[c+6])*f;F[k+8]=1/(x*x+y*y+z*z)}this.rest(o,R,nv);for(let j=1;j<nv;j++){const k=min(.7,lerp(op.keep,55,o.wrap)*dt*(.4+.6*j/(nv-1)));for(let i=0;i<nu;i++){const a=(j*nu+i)*3;for(let c=0;c<3;c++){const d=(R[a+c]-p[a+c])*k;p[a+c]+=d;q[a+c]+=d*.9}}}const gust=wob(time*.9+this.phase),w=op.wind(o,gust),damp=.985**(h*90),dr=op.drag*(1-.7*o.wrap),G=9.8*(1-.85*o.wrap);
  for(let s=1;s<=sub_;s++){const u=s/sub_,T=time+u*dt;for(let k=0;k<nu*3;k++){q[k]=p[k];p[k]=A[k]+(B[k]-A[k])*u}
   for(let j=1;j<nv;j++)for(let i=0;i<nu;i++){const a=(j*nu+i)*3,l=i?a-3:a,r=i<nu-1?a+3:a,U=a-nu*3,D=j<nv-1?a+nu*3:a,ax=p[r]-p[l],ay=p[r+1]-p[l+1],az=p[r+2]-p[l+2],bx=p[D]-p[U],by=p[D+1]-p[U+1],bz=p[D+2]-p[U+2];let nx=ay*bz-az*by,ny=az*bx-ax*bz,nz=ax*by-ay*bx;const L=sqrt(nx*nx+ny*ny+nz*nz)||1;nx/=L;ny/=L;nz/=L;
    const x=p[a],y=p[a+1],z=p[a+2];let vx=(x-q[a])/h,vy=(y-q[a+1])/h,vz=(z-q[a+2])/h;const sp=vx*vx+vy*vy+vz*vz;if(sp>196){const m=14/sqrt(sp);vx*=m;vy*=m;vz*=m}
    const e=j*nu+i;if(s==1){G1[e]=wob(x*2.1-T*3.1+this.phase+i*.13);G2[e]=wob(z*2.7+T*2.3+j*.21+this.phase+40)}const t1=G1[e],t2=G2[e],wx=w[0]*(1+.8*t1)-vx,wy=w[1]*(1+1.2*t2)-vy+1.2*t1,wz=w[2]+2.2*t2-vz,f=clamp((wx*nx+wy*ny+wz*nz)*dr,-120,120);
    q[a]=x;q[a+1]=y;q[a+2]=z;p[a]=x+vx*h*damp+(f*nx+wx*dr*.13)*h2;p[a+1]=y+vy*h*damp+(f*ny-G+wy*dr*.06)*h2;p[a+2]=z+vz*h*damp+(f*nz+wz*dr*.05)*h2}
   for(let it=0;it<op.it;it++){for(let c=0;c<CA.length;c++){const a=CA[c],b=CB[c],dx=p[b]-p[a],dy=p[b+1]-p[a+1],dz=p[b+2]-p[a+2],L=sqrt(dx*dx+dy*dy+dz*dz)+1e-9,pa=a<nu*3?0:1,pb=b<nu*3?0:1;if(pa+pb===0)continue;const e=(L-LL[c])/L*K[c]/(pa+pb),E=e*pa,F=e*pb;p[a]+=dx*E;p[a+1]+=dy*E;p[a+2]+=dz*E;p[b]-=dx*F;p[b+1]-=dy*F;p[b+2]-=dz*F}
    // never longer than cut
    for(let j=1;j<nv;j++)for(let i=0;i<nu;i++){const a=(j*nu+i)*3,t=i*3,dx=p[a]-p[t],dy=p[a+1]-p[t+1],dz=p[a+2]-p[t+2],M=j*rowLen*1.02*(1+this.give*sst(.25,.75,i/(nu-1))),d=dx*dx+dy*dy+dz*dz;if(d>M*M){const m=M/sqrt(d);p[a]=p[t]+dx*m;p[a+1]=p[t+1]+dy*m;p[a+2]=p[t+2]+dz*m}}
    if(it<op.it-1&&it!==(op.it>>1))continue;
    for(let k=nu*3;k<n*3;k+=3){let x=p[k],y=p[k+1],z=p[k+2],hit=0;for(let c=0;c<NC;c+=9){const X=F[c],Y=F[c+1],Z=F[c+2],ex=F[c+3],ey=F[c+4],ez=F[c+5];let t=((x-X)*ex+(y-Y)*ey+(z-Z)*ez)*F[c+8];t=t<0?0:t>1?1:t;const r=F[c+6]+F[c+7]*t,dx=x-X-ex*t,dy=y-Y-ey*t,dz=z-Z-ez*t,d=dx*dx+dy*dy+dz*dz;if(d<r*r){const D=sqrt(d)||1e-5,m=min(.09,r-D)/D;x+=dx*m;y+=dy*m;z+=dz*m;hit=1}}
     if(y<.014){y=.014;hit=1}if(hit){p[k]=x;p[k+1]=y;p[k+2]=z;q[k]+=(x-q[k])*.18;q[k+1]+=(y-q[k+1])*.18;q[k+2]+=(z-q[k+2])*.18}}}}}}
// coat skirts, two halves, open in front
export function wardrobe(blue){const L=.54,NV=ROWS,NU=12,a0=.60,a1=PI+.12,back=(o,k)=>o.fwd.map(c=>-c*k),wind=(k,y,z)=>(o,g)=>{const f=back(o,k*(1+.3*g)),l=5*(1-min(1,abs(o.up[1])*1.5))*(1-o.wrap);return[f[0]*(1-l/7)-o.up[0]*l,f[1]*.4*(1-l/7)+y*(1+.5*g)-o.up[1]*l,f[2]+z-o.up[2]*l]};
 // where the cut wants every point to be: a flared bell round the waist, or (wrap) a sleeve along the folded thighs
 const rest=s=>(o,R,rows)=>{const P=o.pel,X=qrot(o.Pq,[1,0,0]),Y=qrot(o.Pq,[0,1,0]),Z=o.Z,w=o.wrap;for(let j=0,k=0;j<rows;j++){const v=j/(NV-1),d=v*L*.84,r=o.rows[j],up=.105-d*.55,lat=.128+.125*sst(0,.5,v);for(let i=0;i<NU;i++){const a=lerp(a0,a1,i/(NU-1)),c=cos(a),S=sin(a)*s,x=c*(.117+.17*v)-v*.17,z=S*(.121+.17*v),f=c*(.125+.05*v)-.015*v;for(let q=0;q<3;q++,k++){let p=P[q]+X[q]*x+Y[q]*up+Z[q]*z-(q==1?d*.45:0);if(w>.002)p+=(r.c[q]+r.f[q]*f+Z[q]*S*lat-p)*w;R[k]=p}}}};
 return[1,-1].map(s=>new Cloth(NU,NV,(a1-a0)*.122/(NU-1),L/(NV-1),1.55,rest(s),{fat:1.08,bend:.22,sub:2,it:3,keep:3.6,drag:2.0,seed:s+3+(blue?0:9),wind:wind(1.5,.4,s*.3)}))}
// blue's ribbon tail / red's long curls: a short chain from the back of the head
export class Tail{constructor(blue){this.b=blue;this.at=blue?[-.13,-.075,0]:[-.095,-.075,0];this.d=blue?nor([-.225+.13,-.033,0]):nor([-.10,-1,0]);this.l=blue?[.10,.12]:[.115,.13];this.p=null}
 step(o,dt,fresh){const a=add(o.head,qrot(o.Hq,this.at)),d=qrot(o.Hq,this.d);if(!this.p||fresh){this.p=[a,add(a,d,this.l[0]),add(a,d,this.l[0]+this.l[1])];this.q=this.p.map(p=>[...p])}if(dt>0&&!fresh){const n=2,h=dt/n,a0=this.p[0];for(let k=1;k<=n;k++){this.p[0]=mix(a0,a,k/n);for(let i=1;i<3;i++){const p=this.p[i],v=sub(p,this.q[i]),m=len(v)/h,f=(m>9?9/m:1)*.975;this.q[i]=p;const rest=add(this.p[i-1],i>1?nor(sub(this.p[1],this.p[0])):d,this.l[i-1]);this.p[i]=add(add(add(p,v,f),[0,-9.8*h*h*(this.b?.55:.8),0]),sub(rest,p),1-Math.exp(-h*(this.b?7:5)))}
   for(let it=0;it<3;it++)for(let i=1;i<3;i++){const c=sub(this.p[i],this.p[i-1]),l=len(c)||1;this.p[i]=add(this.p[i-1],c,this.l[i-1]/l);const s0=add(o.pel,o.up,.12),e=sub(o.neck,s0),t=clamp(dot(sub(this.p[i],s0),e)/dot(e,e)),x=add(s0,e,t),g=sub(this.p[i],x),r=len(g)||1,R=this.b?.12:.150;if(r<R)this.p[i]=add(x,g,R/r);if(this.p[i][1]<.03)this.p[i][1]=.03}}}
  this.p[0]=a;const Q=o.Q,O=o.O;let P=[Q[8],Q[9],Q[10],Q[11]];for(let i=0;i<2;i++){const v=nor(sub(this.p[i+1],this.p[i]));P=qmul(arc(qrot(P,this.d),v),P);Q.set(P,64+i*4);O.set(this.p[i],48+i*3)}}
 rest(R){R.set(add(N.head,this.at),48);R.set(add(add(N.head,this.at),this.d,this.l[0]),51);return R}}
// where the strings are tied: bone, place in the neutral pose, which way the eye points, spread at the top
const kn=N.knee,hd=s=>{const A=ARMS[s],H=add(add(N.sh(s),A.U,.30),A.F,.29);return[A.B+2,add(H,A.pd,.042),A.pd]};
export const TIES=[[...hd(1),.26],[...hd(-1),.20],[10,add(kn,[.046,.010,0]),[1,0,0],-.24],[13,add(kn,[.046,.010,0]),[1,0,0],.16],[1,[0,.575,.165],[0,1,0],-.05],[1,[0,.575,-.165],[0,1,0],-.02],[2,add(N.head,[-.022,.193,.012]),[0,1,0],0],[1,[-.085,.43,0],[-.5,.85,0],-.14]];
const SN=16;
export class Strings{constructor(seed){this.s=TIES.map((_,i)=>({L:0,h:0,tw:0,ph:seed*3.1+i*1.7,sd:sin(seed*9.1+i*5.3)>0?1:-1}));this.x=null;this.SN=SN}
 // out: SN points for every string. limp 0..1 = let go from above
 step(o,dt,T,top,limp,fresh){const cx=o.pel[0];if(this.x==null||fresh)this.x=cx;this.x+=(cx-this.x)*(1-Math.exp(-dt*7));return this.s.map((s,i)=>{const[b,r,n,off]=TIES[i],Q=o.Q,q=[Q[b*4],Q[b*4+1],Q[b*4+2],Q[b*4+3]],a=add([o.O[b*3],o.O[b*3+1],o.O[b*3+2]],qrot(q,sub(r,[REST[b*3],REST[b*3+1],REST[b*3+2]]))),e=qrot(q,n),t=[this.x+off+(a[0]-this.x)*.45,top,a[2]*.7-.03],d=sub(t,a),D=len(d);
   if(!s.L||fresh){s.L=D;s.h=0;s.tw=0}if(D>=s.L){const g=(D-s.L)/max(dt,.004);if(s.h>.03||g>4)s.tw=min(1,s.tw+.25);s.L=D}const slack=s.L-D;if(limp<=0)s.L-=min(slack,(1.6+slack*9)*dt);const want=limp>0?.10+.55*limp:.16*(1-Math.exp(-sqrt(max(0,slack)*1.6)/.16*.55));s.h+=(want-s.h)*(1-Math.exp(-dt*(limp>0?5:want>s.h?16:26)));s.tw*=Math.exp(-dt*5);
   const P=[],lift=max(0,-e[1])*.16+.02,side=s.sd*(i%2?1:-1);for(let k=0;k<SN;k++){const u=(k/(SN-1))**1.6,w=Math.exp(-u*D/.16),c=4*u*(1-u),lo=c*(1-u)*1.7,x=add(a,d,u),B=s.h*lo;const vib=s.tw*.007*sin(PI*u*3)*sin(T*70+s.ph);P.push([x[0]+side*B*(.8+.2*sin(T*2.1+s.ph))+vib+e[0]*lift*(1-w)*Math.exp(-u*D/.5),x[1]-limp*.25*c*sin(u*9+s.ph)*.4,x[2]+B*.45*cos(s.ph+T*1.3)+e[2]*lift*(1-w)*Math.exp(-u*D/.5)+(e[1]<0?-e[1]*.17*(1-w)*Math.exp(-u*D/.55):0)])}
   return{P,a,e,slack:s.h}})}}
