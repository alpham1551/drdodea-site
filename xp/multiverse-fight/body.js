// The shared skeleton. moves.js gives a few numbers per moment; this turns them into 3D joints for any time.
// Metres; x right, y up, z towards the viewer. Every universe draws these joints, so switches always join.
export const RAD=Math.PI/180,LEG=.48,ARM=.30,BUTT=.205,TIP=.95;
export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lerp=(a,b,u)=>a+(b-a)*u,smooth=u=>(u=clamp(u),u*u*(3-2*u));
const V={add:(a,b,s=1)=>[a[0]+b[0]*s,a[1]+b[1]*s,a[2]+b[2]*s],sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],len:a=>Math.hypot(...a),mul:(a,s)=>a.map(x=>x*s),mix:(a,b,u)=>a.map((x,i)=>lerp(x,b[i],u))};
export {V};
// numbers that describe a fighter, with their resting values. Angles in degrees, all relative to where he faces.
export const REST={x:0,y:.88,lean:8,yaw:0,flip:0,tw:0,gx:.34,gy:-.2,gz:0,a:60,az:0,air:0,two:1,nx:0,ny:0,fx:0,fy:0,lnx:-.1,lny:-.75,lfx:.2,lfy:-.6,hx:.1,hy:-.35,hz:.25,mx:.1,my:-.4,free:0};
// body frame at a set of numbers
export function frame(q){const c=Math.cos(q.yaw*RAD),s=Math.sin(q.yaw*RAD),k=Math.cos(q.flip*RAD),l=Math.sin(q.flip*RAD);
 const dir=(f,u,z)=>{const F=f*k+u*l,U=u*k-f*l;return[F*c-z*s,U,F*s+z*c]};const pel=[q.x,q.y,0];
 const le=q.lean*RAD,ch=[Math.sin(le)*.55,Math.cos(le)*.55],at=(f,u,z)=>V.add(pel,dir(f,u,z)),chest=at(ch[0]*.92,ch[1]*.92,0);return{dir,at,chest,ch,le,from:(p,o)=>{const d=V.sub(p,o),F=d[0]*c+d[2]*s,z=-d[0]*s+d[2]*c;return[F*k-d[1]*l,F*l+d[1]*k,z]}}}
export const aim=(q,F)=>{const e=q.a*RAD,z=q.az*RAD;return F.dir(Math.cos(e)*Math.cos(z),Math.sin(e),Math.cos(e)*Math.sin(z))};
function ik(a,b,l1,l2,pole){let d=V.sub(b,a),D=V.len(d)||1e-6;const M=(l1+l2)*.998;if(D>M){b=V.add(a,d,M/D);d=V.sub(b,a);D=M}const n=V.mul(d,1/D),x=(l1*l1-l2*l2+D*D)/(2*D),h=Math.sqrt(Math.max(0,l1*l1-x*x));let p=V.add(pole,n,-V.dot(pole,n));const L=V.len(p)||1;p=V.mul(p,1/L);return[V.add(V.add(a,n,x),p,h),b]}
// weapon = {grip,dir,fixed} world override, or null
export function joints(q,side,weapon){const F=frame(q),{dir,at,ch}=F,j={side,q};j.pelvis=[q.x,q.y,0];j.neck=at(...ch,0);j.chest=F.chest;const hl=F.le*.6;j.head=V.add(j.neck,dir(Math.sin(hl)*.2+.03,Math.cos(hl)*.2,0));j.headR=.13;j.up=dir(Math.sin(hl),Math.cos(hl),0);j.fwd=dir(Math.cos(hl),-Math.sin(hl),0);
 const tz=q.tw*RAD,sh=z=>at(ch[0]*.92-Math.sin(tz)*z,ch[1]*.92,Math.cos(tz)*z);
 const nz=Math.cos(q.yaw*RAD)>=0?1:-1; // "n" = the limb nearer the viewer
 j.shoulderN=sh(.17*nz);j.shoulderF=sh(-.17*nz);j.hipN=at(0,0,.1*nz);j.hipF=at(0,0,-.1*nz);
 let W=weapon&&weapon.dir||aim(q,F),grip=weapon?weapon.grip:V.add(F.chest,dir(q.gx,q.gy,q.gz||0));
 if(!weapon||!weapon.fixed){for(const s of q.two>.5?[j.shoulderN,j.shoulderF]:[j.shoulderN]){const d=V.sub(grip,s),D=V.len(d);j.over=Math.max(j.over||0,D-.575);if(D>.575)grip=V.add(s,d,.575/D)}
  // a weapon that would go through the floor sweeps round towards the viewer
  const tip=grip[1]+W[1]*TIP;if(tip<.02&&!weapon){const y=clamp((.02-grip[1])/TIP,-1,1),z=W[2]+(y-W[1])*1.3,r=Math.hypot(W[0],z)||1,m=Math.sqrt(1-y*y)/r;W=[W[0]*m,y,z*m]}}
 j.weapon={butt:V.add(grip,W,-BUTT),grip,tip:V.add(grip,W,TIP),dir:W};
 const pole=dir(-.25,-1,0),hN=q.free>.01?V.mix(grip,V.add(j.shoulderN,dir(q.mx,q.my,.06*nz)),q.free):V.add(grip,[0,0,.02*nz*nz]),low=V.add(grip,W,-.13),hF=V.mix(V.add(j.shoulderF,dir(q.hx,q.hy,-q.hz*.4*nz)),low,q.two);
 [j.elbowN,j.handN]=ik(j.shoulderN,hN,ARM,ARM-.01,V.add(pole,[0,0,.35]));[j.elbowF,j.handF]=ik(j.shoulderF,hF,ARM,ARM-.01,V.add(pole,[0,0,-.35]));
 for(const[k,S,wx,wy,lx,ly]of[['N',1,q.nx,q.ny,q.lnx,q.lny],['F',-1,q.fx,q.fy,q.lfx,q.lfy]]){const hip=j['hip'+k],z=.12*S,g=[wx,wy+.08,z],loc=V.add(hip,dir(lx,ly,0));let an=V.mix(g,loc,q.air);const d=V.sub(an,hip),D=V.len(d),M=LEG*2*.985;if(D>M)an=V.add(hip,d,M/D);
  const [kn]=ik(hip,an,LEG,LEG,dir(1,.12,.12*nz*S));j['knee'+k]=kn;j['ankle'+k]=an;
  const f=dir(1,0,0),shin=V.mul(V.sub(an,kn),1/LEG),fl=Math.hypot(f[0],f[2])||1,ground=[an[0]+f[0]/fl*.2,.02,an[2]+f[2]/fl*.2],gt=V.sub([wx+f[0]/fl*.17,.02+wy,z+f[2]/fl*.17],an),gl=V.len(gt)||1;
  let ft=V.add(V.mul(dir(1,0,0),.8),shin,.55);ft=V.mul(ft,.2/(V.len(ft)||1));let toe=V.mix(V.add(an,V.mul(gt,.2/gl)),V.add(an,ft),clamp(q.air+(wy>.25?1:0)));if(toe[1]<.02)toe[1]=.02;j['toe'+k]=toe}
 for(const k of['pelvis'])if(j[k][1]<.1)j[k][1]=.1;return j}
