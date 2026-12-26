// Computer world, the moving parts: joints -> bones (quaternions) and the ribbons that hang from them. Bones and cloth copied from rooftop/rig.js.
import{RAD,clamp,lerp,smooth}from'../../body.js';
const{min,max,sqrt,sin,cos,hypot,abs,floor}=Math;
export const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],len=a=>hypot(a[0],a[1],a[2]),nor=a=>{const l=len(a)||1;return[a[0]/l,a[1]/l,a[2]/l]},crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],mix=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)],perp=(v,n)=>add(v,n,-dot(v,n)),sst=(a,b,x)=>smooth((x-a)/(b-a));
export const qmul=(a,b)=>[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]],qrot=(q,v)=>{const t=crs(q,v).map(c=>2*c),u=crs(q,t);return[v[0]+q[3]*t[0]+u[0],v[1]+q[3]*t[1]+u[1],v[2]+q[3]*t[2]+u[2]]},qinv=q=>[-q[0],-q[1],-q[2],q[3]],qn=q=>{const l=hypot(...q)||1;return q.map(c=>c/l)},qmix=(a,b,t)=>{const s=a[0]*b[0]+a[1]*b[1]+a[2]*b[2]+a[3]*b[3]<0?-1:1;return qn(a.map((c,i)=>lerp(c,b[i]*s,t)))};
const arc=(a,b)=>{const c=crs(a,b),w=1+dot(a,b);return w<1e-4?[0,1,0,0]:qn([...c,w])}; // shortest turn from a to b
// follow a direction smoothly: k = share of the way per call, safe when it flips over
const chase=(a,b,k)=>{if(!a||k>=1)return b;const d=clamp(dot(a,b),-1,1),t=Math.acos(d);if(t<.01)return b;let n=sub(b,a.map(c=>c*d));if(len(n)<1e-3)n=perp([.31,.87,.38],a);n=nor(n);const g=t*k;return nor(add(a.map(c=>c*cos(g)),n,sin(g)))};
function basis(x,y,z){const t=x[0]+y[1]+z[2];if(t>0){const s=sqrt(t+1)*2;return[(y[2]-z[1])/s,(z[0]-x[2])/s,(x[1]-y[0])/s,s/4]}if(x[0]>y[1]&&x[0]>z[2]){const s=sqrt(1+x[0]-y[1]-z[2])*2;return[s/4,(y[0]+x[1])/s,(z[0]+x[2])/s,(y[2]-z[1])/s]}if(y[1]>z[2]){const s=sqrt(1+y[1]-x[0]-z[2])*2;return[(y[0]+x[1])/s,s/4,(z[1]+y[2])/s,(z[0]-x[2])/s]}const s=sqrt(1+z[2]-x[0]-y[1])*2;return[(z[0]+x[2])/s,(z[1]+y[2])/s,s/4,(x[1]-y[0])/s]}
// neutral pose: mesh.js builds the bodies around it
export const N={sh:s=>[0,.506,.17*s],up:s=>nor([.55,-.38,.72*s]),fo:s=>nor([.92,-.16,-.12*s]),head:[.03,.75,0],spine:[0,.2,0],hip:[0,0,0],knee:[.0668,-.4753,0],ankle:[0,-.9506,0]},ARMS={};
export const REST=new Float32Array(48),setR=(b,v)=>REST.set(v,b*3);
setR(0,[0,0,0]);setR(1,N.spine);setR(2,N.head);
for(const s of[1,-1]){const B=s>0?3:6,S=N.sh(s),U=N.up(s),F=N.fo(s),E=add(S,U,.30),H=add(E,F,.29),pd=F.map(c=>-c),z=[0,0,s];let W=crs(pd,nor(perp(z,pd))).map(c=>c*s);if(W[1]<0)W=W.map(c=>-c);setR(B,S);setR(B+1,E);setR(B+2,H);ARMS[s]={B,U,F,hq:qinv(basis(W,pd,crs(W,pd))),pd}}
for(const B of[9,12]){setR(B,N.hip);setR(B+1,N.knee);setR(B+2,N.ankle)}
const TH=nor(sub(N.knee,N.hip)),SH=nor(sub(N.ankle,N.knee)),FX=nor([.19,-.06,0]),FQ=qinv(basis(FX,[-FX[1],FX[0],0],[0,0,1]));
function ik(a,b,l1,l2,pole){const d=sub(b,a),D=len(d)||1e-6,M=(l1+l2)*.997;if(D>M){l1*=D/M;l2*=D/M}const n=d.map(c=>c/D),x=(l1*l1-l2*l2+D*D)/(2*D),h=sqrt(max(0,l1*l1-x*x));return add(add(a,n,x),nor(perp(pole,n)),h)}
// --- small corrections to the shared pose, all smooth in time
const JN=['pelvis','neck','chest','head','shoulderN','shoulderF','hipN','hipF','elbowN','elbowF','handN','handF','kneeN','kneeF','ankleN','ankleF','toeN','toeF'],LOW={head:.17,neck:.14,pelvis:.13,elbowN:.07,elbowF:.07,handN:.06,handF:.06,kneeN:.08,kneeF:.08,ankleN:.06,ankleF:.06},hold=(w,d)=>({...w,butt:add(w.butt,d),grip:add(w.grip,d),tip:add(w.tip,d)}),
 flat=(p,a,b)=>{const x=b[0]-a[0],y=b[1]-a[1],t=clamp(((p[0]-a[0])*x+(p[1]-a[1])*y)/(x*x+y*y||1));return hypot(p[0]-a[0]-x*t,p[1]-a[1]-y*t)};
// red's lost staff comes down beside him instead of outside the picture
export const lying=j=>{if(j.side!='red'||j.q.free<.01)return j;const w=j.weapon,k=smooth((w.grip[0]-1.9)/2.85);return{...j,weapon:hold(w,[-1.2*k,0,.5*k])}};
export function settle(pose,s){let j=lying(pose[s]);const foe=pose[s=='red'?'blue':'red'],r=min(1,(1-cos(j.q.flip*RAD))*2.5),d=[0,0,0];
 if(r>0){// a roll rides just high enough that no part of the body goes into the floor, and its head keeps clear of the other one's legs
  let u=0;for(const k in LOW)u=max(u,LOW[k]-j[k][1]);d[1]=min(u,.5)*r;const h=add(j.head,[0,d[1],0]);let g=9;for(const K of['N','F'])g=min(g,flat(h,foe['hip'+K],foe['knee'+K]),flat(h,foe['knee'+K],foe['ankle'+K]));if(g<.52)d[0]=(.52-g)*r*(h[0]<foe.pelvis[0]?-1:1)}
 // when they run through each other blue passes on the viewer's side
 d[2]=(s=='blue'?.15:-.15)*smooth((.62-hypot(j.chest[0]-foe.chest[0],j.chest[1]-foe.chest[1]))/.3);
 if(!d[0]&&!d[1]&&!d[2])return j;const o={...j,off:d};for(const k of JN)o[k]=add(j[k],d);if(j.q.free<.5)o.weapon=hold(j.weapon,d);return o}
// dt = fight seconds since the last call; 1 = start fresh. Rolls and elbows chase their target, so nothing snaps.
export function bones(j,foe,o={},dt=1){const m=o.m??={},off=j.off||[0,0,0],K1=r=>dt>=1?1:1-Math.exp(-dt*r),rel=(n,v,q,r)=>{const w=chase(m[n]&&qrot(q,m[n]),v,K1(r));m[n]=qrot(qinv(q),w);return w};const q=j.q,Q=o.Q??=new Float32Array(64),O=o.O??=new Float32Array(48),set=(b,v,p)=>{Q.set(v,b*4);O.set(p,b*3);return v};
 const c=cos(q.yaw*RAD),s=sin(q.yaw*RAD),k=cos(q.flip*RAD),l=sin(q.flip*RAD),dir=(f,u,z)=>{const F=f*k+u*l,U=u*k-f*l;return[F*c-z*s,U,F*s+z*c]};
 const le=q.lean*RAD,lp=le*.42,Z=dir(0,0,1),pel=j.pelvis,Pq=set(0,basis(dir(cos(lp),-sin(lp),0),dir(sin(lp),cos(lp),0),Z),pel);
 const up=dir(sin(le),cos(le),0),tz=q.tw*RAD,sd=nor(perp(dir(-sin(tz),0,cos(tz)),up)),Cq=set(1,basis(crs(up,sd),up,sd),add(pel,up,.2)),chest=p=>add(add(pel,up,.2),qrot(Cq,sub(p,N.spine)));
 // the head looks at the other one as far as a neck allows
 {const f=j.fwd,d=nor(add(sub(foe.head,j.head),[0,0,.12])),w=sst(-.15,.6,dot(f,d))*.85;let U,F=nor(mix(f,d,w));const U0=nor(perp(j.up,F));F=rel('hf',F,Cq,22);U=nor(perp(U0,F));set(2,basis(F,U,crs(F,U)),j.head)}
 // weapon: x along it, y = cutting edge
 let w=j.weapon,W=w.dir;if(m.W&&dt<1&&!w.flying&&dot(m.W,W)<.55){W=chase(m.W,W,min(1,.55/Math.acos(clamp(dot(m.W,W),-1,1))));w={grip:w.grip,dir:W,butt:add(w.grip,W,-.205),tip:add(w.grip,W,.95)}}{const y=(.025-w.grip[1])/.95;if(!w.flying&&W[1]<y&&y<0&&y>-1){let x=W[0],z=W[2];if(hypot(x,z)<.2)x=(j.weapon.dir[0]<0?-1:1)*.2;const k=sqrt(1-y*y)/hypot(x,z);W=[x*k,y,z*k];w={grip:w.grip,dir:W,butt:add(w.grip,W,-.205),tip:add(w.grip,W,.95)}}}m.W=W;const az=q.az*RAD,ws=nor(perp(rel('ws',nor(perp(dir(-sin(az),0,cos(az)),W)),Cq,26),W)),zo=j.side=='blue'?.0045:-.0045;o.edge=crs(W,ws);o.wside=ws;const Bw=set(15,basis(W,o.edge,crs(W,o.edge)),add(w.butt,[0,0,1],zo));
 // arms belong to the body; which hand leads changes smoothly while he turns past the viewer
 const lead=sst(-.42,.42,c),low=add(w.grip,W,-.13);
 for(const S of[1,-1]){const A=ARMS[S],n=S>0?lead:1-lead,b=min(1,n*(1-n)*6),two=max(q.two,b),sh=chest(N.sh(S)),fr=q.free*(1-b),tN=mix(w.grip,add(sh,dir(q.mx,q.my,.06*S)),fr),tF=mix(add(sh,dir(q.hx,q.hy,q.hz*.4*S)),low,two),h0=mix(tF,tN,n),on=lerp(two,1-fr,n),sw=nor(sub(h0,sh)),h=mix(add(sh,rel('h'+S,sw,Cq,16),len(sub(h0,sh))),h0,sst(.2,.8,on));if(h[1]<.055)h[1]=.055;const pole=rel('e'+S,nor(perp(add(dir(-.25,-1,.10*S),[0,0,.35*(2*n-1)]),sw)),Cq,24),e=ik(sh,h,.30,.29,pole);if(e[1]<.06)e[1]=.06;
  const u=nor(sub(e,sh)),f=nor(sub(h,e)),Uc=qmul(arc(qrot(Cq,A.U),u),Cq);let Uq=Uc;if(m['u'+S]&&dt<1){const P=qmul(Cq,m['u'+S]);Uq=qmix(qmul(arc(qrot(P,A.U),u),P),Uc,K1(9));Uq=qmul(arc(qrot(Uq,A.U),u),Uq)}m['u'+S]=qmul(qinv(Cq),Uq);set(A.B,Uq,sh);const Fq=set(A.B+1,qmul(arc(qrot(Uq,A.F),f),Uq),e),pd=nor(perp(rel('p'+S,nor(add(perp(f.map(x=>-x),W),perp(qrot(Fq,A.pd),W),.25)),Cq,24),W)),Hq=qmul(basis(W,pd,crs(W,pd)),A.hq);{// the fist turns with what it holds; a change of grip takes a few frames instead of one
   let T=qmix(Fq,Hq,sst(.5,1,on));const st=on>.5,ref=st?Bw:Fq,p=m['g'+S];if(p&&dt<1){const was=p.st===st?qmul(ref,p.r):p.w;T=qmix(was,T,K1(32))}m['g'+S]={st,r:qmul(qinv(ref),T),w:T};set(A.B+2,T,h)}o['hand'+S]=h;o['elb'+S]=e;o['sh'+S]=sh}
 // legs belong to the side of the picture; the hips slide under the coat when he turns
 const nz=clamp(c*1.9,-1,1);const hz=.1*(1.5*nz-.5*nz**3);
 for(const[B,K,S,wx,wy]of[[9,'N',1,q.nx,q.ny],[12,'F',-1,q.fx,q.fy]]){const hip=add(pel,Z,hz*S),an=j['ankle'+K],kn=ik(hip,an,.48,.48,add(dir(1,.12,0),[0,0,.12*S])),t=nor(sub(kn,hip)),sn=nor(sub(an,kn)),Tq=set(B,qmul(arc(qrot(Pq,TH),t),Pq),hip),Sq=set(B+1,qmul(arc(qrot(Tq,SH),sn),Tq),kn);
  const f=dir(1,0,0),fl=max(.3,hypot(f[0],f[2])),gt=nor([wx+off[0]+f[0]/fl*.17-an[0],.02+wy-an[1],.12*S+off[2]+f[2]/fl*.17-an[2]]),ft=nor(add(f.map(x=>x*.8),sn,.55)),X=nor(mix(gt,ft,clamp(q.air+sst(.08,.4,wy))));if(an[1]+X[1]*.2<.02)X[1]=max(X[1],(.02-an[1])/.2);const Xn=rel('t'+K,nor(X),Pq,26),Zf=nor(perp(Z,Xn));set(B+2,qmul(basis(Xn,crs(Zf,Xn),Zf),FQ),an);o['hip'+K]=hip;o['knee'+K]=kn;o['ankle'+K]=an;o['toe'+K]=add(an,Xn,.2)}
 o.pel=pel;o.Pq=Pq;o.Cq=Cq;o.chest=chest;o.up=up;o.Z=Z;o.fwd=dir(1,0,0);o.neck=j.neck;o.head=j.head;o.Hq=[...Q.subarray(8,12)];o.w=w;return o}
// what the cloth bumps into: [ax,ay,az,bx,by,bz,ra,rb]
export function solids(o,torso){const c=[];const cap=(a,b,ra,rb)=>c.push(...a,...b,ra,rb);for(const K of['N','F']){cap(o['hip'+K],o['knee'+K],.112,.092);cap(o['knee'+K],o['ankle'+K],.096,.090);cap(o['ankle'+K],o['toe'+K],.082,.066)}cap(add(o.pel,o.Z,.05),add(o.pel,o.Z,-.05),.128,.128);cap(add(o.pel,o.up,.05),add(o.pel,o.up,.46),torso?.150:.140,torso?.165:.150);if(torso){cap(o.head,add(o.head,o.up,.01),.125,.125);for(const S of[1,-1])cap(o['sh'+S],o['elb'+S],.085,.07)}return c}
// --- cloth: a grid held by its first row
const P3=new Float32Array(4096);{let s=11;for(let i=0;i<4096;i++){s=Math.imul(s,1103515245)+12345|0;P3[i]=((s>>>16)&32767)/16383.5-1}}
const wob=x=>{const i=floor(x),f=x-i,u=f*f*(3-2*f);return lerp(P3[i&4095],P3[i+1&4095],u)};
export class Cloth{constructor(nu,nv,w0,rowLen,flare,pin,o){Object.assign(this,{nu,nv,rowLen,pin,o});const n=nu*nv;this.p=new Float32Array(n*3);this.q=new Float32Array(n*3);const C=[],id=(i,j)=>j*nu+i,w=j=>w0*(1+flare*(j/(nv-1))**.8),L=(a,b,l,k)=>C.push(a*3,b*3,l,k);
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){if(i<nu-1&&j)L(id(i,j),id(i+1,j),w(j),1);if(j<nv-1){L(id(i,j),id(i,j+1),rowLen,1);if(i<nu-1){const d=hypot(rowLen,(w(j)+w(j+1))/2);L(id(i,j),id(i+1,j+1),d,.35);L(id(i+1,j),id(i,j+1),d,.35)}}if(i<nu-2&&j)L(id(i,j),id(i+2,j),w(j)*2,o.bend);if(j<nv-2)L(id(i,j),id(i,j+2),rowLen*2,o.bend)}
  this.C=new Float32Array(C);this.a=new Float32Array(nu*3);this.b=new Float32Array(nu*3);this.phase=o.seed*7.3;this.live=0}
 pins(o,to){for(let i=0;i<this.nu;i++){const v=this.pin(o,i/(this.nu-1),0);to[i*3]=v[0];to[i*3+1]=v[1];to[i*3+2]=v[2]}}
 start(o){const{nu,nv,p,q}=this;for(let j=0;j<nv;j++)for(let i=0;i<nu;i++)p.set(this.pin(o,i/(nu-1),j/(nv-1)),(j*nu+i)*3);for(let k=1;k<p.length;k+=3)p[k]=max(p[k],.02);q.set(p);this.pins(o,this.b);this.live=1}
 // d: moved by this much at once (a jump in time, not a movement)
 shift(d){for(const a of[this.p,this.q,this.b])for(let k=0;k<a.length;k+=3){a[k]+=d[0];a[k+1]+=d[1];a[k+2]+=d[2]}}
 // carry: turn along with the body by a share of its turn, so that a somersault does not wrap the coat round the head
 carry(q,c,k){for(const a of[this.p,this.q])for(let i=this.nu*3;i<a.length;i+=3){const x=a[i]-c[0],y=a[i+1]-c[1],z=a[i+2]-c[2],v=qrot(q,[x,y,z]);a[i]+=(v[0]-x)*k;a[i+1]+=(v[1]-y)*k;a[i+2]+=(v[2]-z)*k}}
 step(o,cols,dt,time){if(!this.live)this.start(o);if(dt<=0)return;const{nu,nv,p,q,C,a:A,b:B,rowLen}=this,op=this.o,n=nu*nv,sub_=op.sub||3,h=dt/sub_,h2=h*h;A.set(B);this.pins(o,B);
  if(op.keep)for(let j=1;j<nv;j++){const k=op.keep*dt*(.4+.6*j/(nv-1));for(let i=0;i<nu;i++){const t=this.pin(o,i/(nu-1),j/(nv-1)),a=(j*nu+i)*3;for(let c=0;c<3;c++){const d=(t[c]-p[a+c])*k;p[a+c]+=d;q[a+c]+=d*.9}}}const gust=wob(time*.9+this.phase),w=op.wind(o,gust),damp=.985**(h*90),dr=op.drag;
  for(let s=1;s<=sub_;s++){const u=s/sub_,T=time+u*dt;for(let k=0;k<nu*3;k++){q[k]=p[k];p[k]=A[k]+(B[k]-A[k])*u}
   for(let j=1;j<nv;j++)for(let i=0;i<nu;i++){const a=(j*nu+i)*3,l=i?a-3:a,r=i<nu-1?a+3:a,U=a-nu*3,D=j<nv-1?a+nu*3:a,ax=p[r]-p[l],ay=p[r+1]-p[l+1],az=p[r+2]-p[l+2],bx=p[D]-p[U],by=p[D+1]-p[U+1],bz=p[D+2]-p[U+2];let nx=ay*bz-az*by,ny=az*bx-ax*bz,nz=ax*by-ay*bx;const L=sqrt(nx*nx+ny*ny+nz*nz)||1;nx/=L;ny/=L;nz/=L;
    const x=p[a],y=p[a+1],z=p[a+2];let vx=(x-q[a])/h,vy=(y-q[a+1])/h,vz=(z-q[a+2])/h;const sp=vx*vx+vy*vy+vz*vz;if(sp>196){const m=14/sqrt(sp);vx*=m;vy*=m;vz*=m}
    const t1=wob(x*2.1-T*3.1+this.phase+i*.13),t2=wob(z*2.7+T*2.3+j*.21+this.phase+40),wx=w[0]*(1+.8*t1)-vx,wy=w[1]*(1+1.2*t2)-vy+1.2*t1,wz=w[2]+2.2*t2-vz,f=clamp((wx*nx+wy*ny+wz*nz)*dr,-120,120);
    q[a]=x;q[a+1]=y;q[a+2]=z;p[a]=x+vx*h*damp+(f*nx+wx*dr*.13)*h2;p[a+1]=y+vy*h*damp+(f*ny-9.8+wy*dr*.06)*h2;p[a+2]=z+vz*h*damp+(f*nz+wz*dr*.05)*h2}
   for(let it=0;it<op.it;it++){for(let c=0;c<C.length;c+=4){const a=C[c],b=C[c+1],dx=p[b]-p[a],dy=p[b+1]-p[a+1],dz=p[b+2]-p[a+2],L=sqrt(dx*dx+dy*dy+dz*dz)+1e-9,pa=a<nu*3?0:1,pb=b<nu*3?0:1;if(pa+pb===0)continue;const e=(L-C[c+2])/L*C[c+3]/(pa+pb),E=e*pa,F=e*pb;p[a]+=dx*E;p[a+1]+=dy*E;p[a+2]+=dz*E;p[b]-=dx*F;p[b+1]-=dy*F;p[b+2]-=dz*F}
    // never longer than cut
    for(let j=1;j<nv;j++)for(let i=0;i<nu;i++){const a=(j*nu+i)*3,t=i*3,dx=p[a]-p[t],dy=p[a+1]-p[t+1],dz=p[a+2]-p[t+2],M=j*rowLen*1.02,d=dx*dx+dy*dy+dz*dz;if(d>M*M){const m=M/sqrt(d);p[a]=p[t]+dx*m;p[a+1]=p[t+1]+dy*m;p[a+2]=p[t+2]+dz*m}}
    if(it<op.it-1&&it!==(op.it>>1))continue;
    for(let k=nu*3;k<n*3;k+=3){let x=p[k],y=p[k+1],z=p[k+2],hit=0;for(let c=0;c<cols.length;c+=8){const X=cols[c],Y=cols[c+1],Z=cols[c+2],ex=cols[c+3]-X,ey=cols[c+4]-Y,ez=cols[c+5]-Z;let t=((x-X)*ex+(y-Y)*ey+(z-Z)*ez)/(ex*ex+ey*ey+ez*ez);t=t<0?0:t>1?1:t;const r=(cols[c+6]+(cols[c+7]-cols[c+6])*t)*(op.fat||1),dx=x-X-ex*t,dy=y-Y-ey*t,dz=z-Z-ez*t,d=dx*dx+dy*dy+dz*dz;if(d<r*r){const D=sqrt(d)||1e-5,m=min(.09,r-D)/D;x+=dx*m;y+=dy*m;z+=dz*m;hit=1}}
     if(y<.014){y=.014;hit=1}if(hit){p[k]=x;p[k+1]=y;p[k+2]=z;q[k]+=(x-q[k])*.18;q[k+1]+=(y-q[k+1])*.18;q[k+2]+=(z-q[k+2])*.18}}}}}}
// what each fighter wears: blue two sash tails at the hip, red a two-tailed scarf. The first row stands upright, so a ribbon shows its broad side.
export function wardrobe(blue){const NV=11,back=(o,k)=>o.fwd.map(c=>-c*k),wind=(k,y,z)=>(o,g)=>{const f=back(o,k*(1+.5*g));return[f[0],f[1]*.4+y*(1+.8*g),f[2]+z]},W=[],mk=(l,w,at,o)=>W.push(new Cloth(3,NV,w/2,l/(NV-1),-.55,(q,u,v)=>add(at(q,(u-.5)*w*(1-.5*v)),add(back(q,v*l*.8),[0,-v*l*.35,0])),{bend:.16,sub:2,it:4,...o}));
 if(blue){mk(.70,.15,(o,h)=>add(o.pel,qrot(o.Pq,[-.125,.045+h,.055])),{drag:3.0,seed:2,wind:wind(6.4,2.6,.5)});mk(.54,.13,(o,h)=>add(o.pel,qrot(o.Pq,[-.12,.03+h,-.06])),{drag:3.1,seed:7,wind:wind(5.8,2.0,-.5)})}
 else{mk(.88,.115,(o,h)=>o.chest([-.105,.525+h,.045]),{drag:3.3,seed:21,wind:wind(6.6,3.2,.6)});mk(.68,.10,(o,h)=>o.chest([-.10,.50+h,-.05]),{drag:3.2,seed:33,wind:wind(6.0,2.2,-.6)})}
 return W}
