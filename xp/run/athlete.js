// Rigged athletes: anatomical body, separate kit, running motion from joint angles.
import * as T from './lib/three.module.min.js';
const R=Math.PI/180,clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lerp=(a,b,u)=>a+(b-a)*u;
const K=[0,.12,.27,.40,.55,.72,.88];
// joint angles in degrees through one stride, foot strike = 0. hip flexion, knee flexion, ankle (+ = toes down)
const GAIT={
 run:{th:[31,20,-6,-20,14,46,41],kn:[13,38,26,38,98,78,26],pl:[-4,-16,6,20,8,-2,-6],arm:[34,24],el:92,lean:6,yaw:8,air:.045},
 sprint:{th:[36,14,-14,-19,40,80,62],kn:[22,34,20,52,128,96,34],pl:[2,-10,16,30,10,-6,-8],arm:[62,42],el:88,lean:7,yaw:11,air:.055}};
function key(v,t){t=((t%1)+1)%1;const n=K.length;let i=n-1;for(let j=0;j<n-1;j++)if(t>=K[j]&&t<K[j+1]){i=j;break}
 const at=j=>K[((j%n)+n)%n]+Math.floor(j/n),val=j=>v[((j%n)+n)%n],a=at(i),b=at(i+1),u=(t-a)/(b-a)+(t<a?1/(b-a):0),m1=(val(i+1)-val(i-1))/(b-at(i-1))*(b-a),m2=(val(i+2)-val(i))/(at(i+2)-a)*(b-a),u2=u*u,u3=u2*u;
 return(2*u3-3*u2+1)*val(i)+(u3-2*u2+u)*m1+(-2*u3+3*u2)*val(i+1)+(u3-u2)*m2}
const cache={};
export async function loadAthlete(sex){return cache[sex]||=(async()=>{const b=await(await fetch(new URL(`./models/${sex}.bin`,import.meta.url))).arrayBuffer(),l=new DataView(b).getUint32(0,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,l))),o=4+l;h.geo={};h.low={};
 for(const k in h.parts){const p=h.parts[k],g=new T.BufferGeometry(),A=(C,off,n,s,norm)=>new T.BufferAttribute(new C(b.slice(o+off,o+off+n*s*C.BYTES_PER_ELEMENT)),s,norm);
  const P=new Float32Array(p.n*3),q=new Int16Array(b.slice(o+p.P,o+p.P+p.n*6));for(let i=0;i<P.length;i++)P[i]=q[i]/16000;g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',A(Int8Array,p.N,p.n,4,true));g.setAttribute('skinIndex',A(Uint8Array,p.Bi,p.n,4,false));g.setAttribute('skinWeight',A(Uint8Array,p.Bw,p.n,4,true));g.setAttribute('cut',A(Int8Array,p.cut,p.n,4,true));
  g.setIndex(A(p.n>65535?Uint32Array:Uint16Array,p.ix,p.i,1,false));h.geo[k]=g;const w=g.clone();w.setIndex(A(p.n>65535?Uint32Array:Uint16Array,p.lx,p.li,1,false));h.low[k]=w}return h})()}
// hems and hairlines are cut per pixel, so they stay smooth however close the camera gets
export function cutMat(m,extra=''){m.onBeforeCompile=s=>{s.vertexShader='attribute vec4 cut;varying float vCut;varying vec3 vRest;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvCut=cut.x;vRest=position;');s.fragmentShader='varying float vCut;varying vec3 vRest;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nif(vCut<0.)discard;\n'+extra)};m.customProgramCacheKey=()=>'cut'+extra;return m}
const PAR={spine:'hips',chest:'spine',neck:'chest',head:'neck',thighR:'hips',shinR:'thighR',footR:'shinR',toeR:'footR',thighL:'hips',shinL:'thighL',footL:'shinL',toeL:'footL',armR:'chest',foreR:'armR',handR:'foreR',armL:'chest',foreL:'armL',handL:'foreL'};
const X=new T.Vector3(1,0,0),Yv=new T.Vector3(0,1,0),Z=new T.Vector3(0,0,1),q=(ax,a)=>new T.Quaternion().setFromAxisAngle(ax,a),qx=a=>q(X,a),qy=a=>q(Yv,a),qz=a=>q(Z,a);
export class Athlete{
 constructor(parent,data,mats,{scale=1,low=false,shadow=true}={}){this.data=data;const J=data.joints,rest=n=>{const s=/[RL]$/.test(n)?n.slice(-1):'',v=J[s?n.slice(0,-1):n];return new T.Vector3(s==='R'?-v[0]:v[0],v[1],v[2])};
  this.root=new T.Group();this.b={};this.body=new T.Group();this.root.add(this.body);this.body.rotation.y=Math.PI;this.body.scale.setScalar(scale);parent.add(this.root);
  const bones=data.bones.map(n=>{const b=new T.Bone(),p=PAR[n];b.name=n;b.position.copy(rest(n));if(p)b.position.sub(rest(p));this.b[n]=b;return b});for(const n of data.bones)PAR[n]?this.b[PAR[n]].add(this.b[n]):this.body.add(this.b[n]);
  this.restHip=rest('hips');this.root.updateMatrixWorld(true);this.meshes={};
  const inv=data.bones.map(n=>{const v=rest(n);return new T.Matrix4().makeTranslation(-v.x,-v.y,-v.z)}),sk=new T.Skeleton(bones,inv);
  const src=low?data.low:data.geo;for(const k in src){if(!mats[k])continue;const m=new T.SkinnedMesh(src[k],mats[k]);m.bind(sk,new T.Matrix4());m.castShadow=shadow;m.receiveShadow=shadow;m.frustumCulled=false;m.customDepthMaterial=mats.depth;this.body.parent.add(m);this.meshes[k]=m}
  this.tmp=new T.Vector3()}
 set visible(v){this.root.visible=v}
 // t stride phase, g 0 = distance running .. 1 = sprint, effort 0..1 scales the stride
 pose(t,g=0,{lean=0,tired=0,look=0,swing=1}={}){const A=GAIT.run,B=GAIT.sprint,m=k=>typeof A[k]==='number'?lerp(A[k],B[k],g):A[k].map((v,i)=>lerp(v,B[k][i],g)),th=m('th'),kn=m('kn'),pl=m('pl'),arm=m('arm'),b=this.b;
  const c=Math.cos(2*Math.PI*(t-.76)),yaw=m('yaw')*R*c,ln=(m('lean')+lean+tired*6)*R,roll=Math.sin(2*Math.PI*(t-.14))*3.2*R;
  b.hips.quaternion.copy(qy(-yaw*.8)).multiply(qz(roll)).multiply(qx(ln*.55+4*R));
  b.spine.quaternion.copy(qy(yaw*.8)).multiply(qz(-roll*.7)).multiply(qx(ln*.2-2*R));b.chest.quaternion.copy(qy(yaw*1.15)).multiply(qz(-roll*.5)).multiply(qx(ln*.3+tired*5*R));
  b.neck.quaternion.copy(qy(-yaw*.6)).multiply(qx(-ln*.45+3*R+tired*8*R));b.head.quaternion.copy(qy(-yaw*.45+look)).multiply(qx(-ln*.45+tired*6*R));
  for(const[s,k,d]of[['R',-1,0],['L',1,.5]]){const u=t+d,h=key(th,u),n=key(kn,u),p=key(pl,u);
   b['thigh'+s].quaternion.copy(qx(-ln*.55-4*R)).multiply(qx(-h*R)).multiply(qz(-k*(.15+.02*g)));b['shin'+s].quaternion.copy(qz(-k*-.03)).multiply(qx((n-4)*R));b['foot'+s].quaternion.copy(qx(p*R));b['toe'+s].quaternion.copy(qx(-clamp((p-4)*1.1,0,34)*R*(u%1<.5&&u%1>.2?1:0)));
   const sw=(arm[0]-arm[1])/2-(arm[0]+arm[1])/2*Math.cos(2*Math.PI*(u-.76))*-1*swing,el=m('el')+(sw>0?14:-10)*(Math.abs(sw)/40)-tired*8;
   b['arm'+s].quaternion.copy(qx(-ln*.6-sw*R)).multiply(qy(-k*(.20+.16*clamp(sw/40,-.4,1)))).multiply(qz(-k*.17));b['fore'+s].quaternion.copy(qz(-k*.12)).multiply(qx(-(el-18)*R)).multiply(qy(-k*.1));b['hand'+s].quaternion.copy(qx(8*R)).multiply(qy(k*.9))}
  this.air=m('air');const w=((t%.5)+.5)%.5;this.ground(w>.27&&w<.5?Math.sin((w-.27)/.23*Math.PI)*this.air:0);return this}
 // set crouch: hands and front foot on the line
 crouch(up=0){const b=this.b,L=(a,c)=>lerp(a,c,up),e=(n,...a)=>{const o=new T.Quaternion();for(const[ax,v]of a)o.multiply(q(ax,v*R));b[n].quaternion.copy(o)};
  e('hips',[X,L(84,72)]);e('spine',[X,8]);e('chest',[X,L(10,4)]);e('neck',[X,-14]);e('head',[X,-6]);
  e('thighL',[X,L(-142,-118)],[Z,-8]);e('shinL',[X,L(108,84)]);e('footL',[X,-22]);e('toeL',[X,-24]);e('thighR',[X,L(-96,-74)],[Z,8]);e('shinR',[X,L(104,64)]);e('footR',[X,-10]);e('toeR',[X,-34]);
  for(const[s,k]of[['R',-1],['L',1]]){e('arm'+s,[X,L(-104,-84)],[Y3,0],[Z,-k*8]);e('fore'+s,[Z,-k*8],[X,14]);e('hand'+s,[X,-52])}
  // tip the body until the hands reach the line
  const hp=b.hips.quaternion.clone(),tl=b.thighL.quaternion.clone(),tr=b.thighR.quaternion.clone();let lo=-40,hi=60,a=0;for(let i=0;i<14;i++){a=(lo+hi)/2;b.hips.quaternion.copy(qx(a*R)).multiply(hp);b.thighL.quaternion.copy(hp).invert().multiply(qx(-a*R)).multiply(hp).multiply(tl);b.thighR.quaternion.copy(hp).invert().multiply(qx(-a*R)).multiply(hp).multiply(tr);this.ground(0);const y=this.handLow();y>0?lo=a:hi=a}return this}
 handLow(){const w=new T.Vector3();this.b.handL.localToWorld(w.set(.01,-.085,.02));return w.y-this.root.getWorldPosition(new T.Vector3()).y}
 // standing people. arms: 'down' | 'up' | 'clap' | 'reach' (right arm offers something) | 'back' (right arm stretched back, looking over the right shoulder, ready for the baton)
 stand({arms='down',t=0,bend=0,look=0,lean=0}={}){const b=this.b,e=(n,...a)=>{const o=new T.Quaternion();for(const[ax,v]of a)o.multiply(q(ax,v*R));b[n].quaternion.copy(o)},w=Math.sin(t*2*Math.PI);
  const back=arms==='back',bd=back?Math.max(bend,.55):bend;e('hips',[X,lean+(back?14:0)]);e('spine',[X,back?8:2]);e('chest',[Yv,back?-16:0],[X,back?4:0]);e('neck',[Yv,back?-30:look*.4],[X,-lean*.4]);e('head',[Yv,back?-42:look*.6],[X,back?-10:-lean*.4]);
  for(const[s,k]of[['R',-1],['L',1]]){const f=back?(s==='L'?46:-4):bd*30,kn=back?(s==='L'?52:34):bd*56;e('thigh'+s,[X,-f-lean-(back?14:0)],[Z,-k*7]);e('shin'+s,[X,kn]);e('foot'+s,[X,back?(s==='L'?-8:12):-bd*26]);e('toe'+s,[X,back&&s==='R'?-24:0]);
   if(arms==='up'){e('arm'+s,[Z,k*(118+10*w)],[X,-14]);e('fore'+s,[Z,k*(26+8*w)],[X,-14]);e('hand'+s,[X,0])}
   else if(arms==='clap'){e('arm'+s,[X,-46],[Yv,-k*30],[Z,-k*14]);e('fore'+s,[Yv,-k*(24+10*w)],[X,-74]);e('hand'+s,[Z,k*10])}
   else if(arms==='reach'&&s==='R'){e('arm'+s,[X,-70],[Yv,-k*4],[Z,-k*10]);e('fore'+s,[X,-14]);e('hand'+s,[X,0])}
   else if(back&&s==='R'){e('arm'+s,[X,62],[Z,-k*4]);e('fore'+s,[X,14]);e('hand'+s,[X,10],[Yv,k*50])}
   else if(back){e('arm'+s,[X,-34],[Z,-k*12]);e('fore'+s,[X,-72]);e('hand'+s,[X,0])}
   else{e('arm'+s,[X,-4],[Z,-k*11]);e('fore'+s,[X,-14]);e('hand'+s,[X,0])}}
  this.ground(0);return this}
 // an empty group that sits in the fist; its y axis runs along whatever is being held (thumb side up)
 socket(s='R'){if(this['sock'+s])return this['sock'+s];const g=this.data.grip[s],J=this.data.joints.hand,o=new T.Group(),h=new T.Vector3(s==='R'?-J[0]:J[0],J[1],J[2]),f=new T.Vector3(...g.fwd),p=new T.Vector3(...g.palm),y=new T.Vector3().crossVectors(f,p).normalize();if(y.z<0)y.negate();
  o.position.set(...g.at).sub(h);o.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(new T.Vector3().crossVectors(y,f).normalize(),y,f));this.b['hand'+s].add(o);return this['sock'+s]=o}
 ground(air,hands){const b=this.b;b.hips.position.set(0,this.restHip.y,0);this.root.updateMatrixWorld(true);let low=9;const s=this.body.scale.x,rt=this.root.getWorldPosition(new T.Vector3()).y;
  for(const k of['R','L'])for(const[n,v]of[['foot'+k,[0,-.10,-.06]],['toe'+k,[0,-.03,-.01]],['toe'+k,[0,-.004,.085]]]){this.tmp.set(...v);b[n].localToWorld(this.tmp);low=Math.min(low,this.tmp.y)}
  this.lift=(rt-low)/s+air;b.hips.position.y=this.restHip.y+this.lift;this.root.updateMatrixWorld(true)}
}
const Y3=Yv;
