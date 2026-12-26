// The dancer: a small 3D skeleton (dancer's left = +x, up = +y, forward = +z) turned into 2D strokes.
import{spline}from'./ink.js';
const D=Math.PI/180,len=v=>Math.hypot(...v)||1,nrm=v=>{const l=len(v);return v.map(a=>a/l)},add=(a,b,k=1)=>a.map((v,i)=>v+b[i]*k),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),mx=(a,b,u)=>a+(b-a)*u,lim=(v,a,b)=>Math.min(b,Math.max(a,v));
const m=v=>[-v[0],v[1],v[2]];
const ARMS={high:[[.6,.76,.22],[-.3,.92,.2],[-.78,.58,.15]],second:[[.95,-.12,.3],[.92,-.22,.32],[.93,-.3,.2]],low:[[.5,-.86,.16],[-.02,-.94,.34],[-.55,-.7,.45]],first:[[.5,-.42,.75],[-.32,-.05,.94],[-.75,.05,.6]],front:[[.02,.34,.94],[.02,.4,.92],[.02,.3,.95]],back:[[.5,-.02,-.86],[.42,-.1,-.9],[.4,-.22,-.9]],up:[[.42,.88,.2],[.1,.98,.12],[-.22,.96,.1]]};
const DOWN=[[0,-1,.03],[0,-1,0],[0,-1,.02]],FIFTH=[[-.055,-1,.05],[-.055,-1,.05],[-.03,-1,.02]];
const L=(...a)=>a,B=(o)=>({yaw:0,pitch:0,roll:0,arch:6,head:1,tilt:0,skirt:[0,0],air:0,sup:.5,...o});
// l, r = legs [thigh, shin, foot]; al, ar = arms [upper, fore, hand]; sup 0 = stands on the left foot, 1 = right, .5 = both
export const POSES={
 ready:B({yaw:-24,sup:1,l:[[.16,-.98,-.12],[.02,-.78,-.62],[0,-.86,-.5]],r:[[.02,-1,.02],[0,-1,0],[-.62,-.12,.78]],al:ARMS.low,ar:ARMS.low.map(m),tilt:3}),
 bourree:B({yaw:-22,l:FIFTH,r:FIFTH.map(v=>[-v[0],v[1],-v[2]]),al:ARMS.second,ar:ARMS.second.map(m),tilt:5}),
 releve:B({yaw:14,head:-1,tilt:-5,l:FIFTH,r:FIFTH.map(v=>[-v[0],v[1],-v[2]]),al:ARMS.high,ar:ARMS.high.map(m)}),
 plie:B({yaw:0,head:1,tilt:-4,l:[[.66,-.68,.32],[-.52,-.83,-.2],[.86,-.1,.5]],r:[[-.66,-.68,.32],[.52,-.83,-.2],[-.86,-.1,.5]],al:ARMS.second,ar:ARMS.second.map(m)}),
 tendu:B({yaw:58,sup:1,pitch:13,arch:-6,tilt:-13,skirt:[6,0],l:[[.12,-.7,.7],[.12,-.71,.69],[.1,-.6,.79]],r:[[-.4,-.8,.44],[.2,-.93,-.3],[-.72,-.1,.68]],al:ARMS.first,ar:ARMS.high.map(m)}),
 passe:B({sup:1,yaw:4,l:[[.88,-.33,.34],[-.74,-.64,-.2],[-.76,-.63,-.1]],r:DOWN,al:ARMS.high,ar:ARMS.high.map(m),tilt:4}),
 pirouette:B({sup:1,yaw:0,l:[[.88,-.33,.34],[-.74,-.64,-.2],[-.76,-.63,-.1]],r:DOWN,al:ARMS.first,ar:ARMS.first.map(m),tilt:0}),
 arabesque:B({yaw:84,sup:1,pitch:20,arch:24,tilt:9,skirt:[12,0],l:[[.06,.27,-.96],[.04,.34,-.94],[.03,.3,-.95]],r:DOWN,ar:ARMS.front,al:ARMS.back}),
 developpe:B({yaw:-6,sup:1,roll:5,head:1,tilt:6,skirt:[0,13],l:[[.88,.4,.24],[.85,.47,.24],[.84,.46,.26]],r:DOWN,al:ARMS.second.map(v=>[v[0],v[1]+.25,v[2]]),ar:ARMS.high.map(m)}),
 pasdechat:B({yaw:-12,air:135,head:1,tilt:4,l:[[.82,-.2,.5],[-.62,-.72,-.3],[-.6,-.78,-.2]],r:[[-.8,-.34,.5],[.66,-.7,-.28],[.6,-.78,-.2]],al:ARMS.second,ar:ARMS.high.map(m)}),
 grandjete:B({yaw:86,air:170,pitch:2,arch:16,tilt:8,skirt:[-4,0],l:[[.04,.06,.99],[.02,.02,1],[0,-.12,.99]],r:[[-.04,.05,-.99],[-.02,.12,-.99],[0,.02,-1]],ar:ARMS.front,al:ARMS.back.map(v=>[v[0],v[1]+.2,v[2]])}),
 fouette:B({yaw:4,sup:1,roll:0,l:[[.95,.0,.3],[.96,.03,.28],[.96,-.02,.28]],r:DOWN,al:ARMS.second,ar:ARMS.second.map(m),tilt:2,skirt:[0,3]}),
 finale:B({yaw:-168,sup:.5,head:-1,tilt:-4,l:[[-.2,-.98,-.1],[-.2,-.98,-.1],[-.12,-.99,-.05]],r:[[.13,-.99,.1],[.13,-.99,.1],[.08,-1,.05]],ar:ARMS.up.map(m),al:ARMS.second.map(v=>[v[0],v[1]-.12,v[2]])}),
 coupe:B({sup:1,yaw:10,l:[[.55,-.78,.36],[-.5,-.86,-.12],[-.3,-.92,-.1]],r:[[-.34,-.86,.4],[.2,-.95,-.3],[-.72,-.1,.68]],al:ARMS.low,ar:ARMS.low.map(m),pitch:4,tilt:-6}),
 gather:B({yaw:0,pitch:4,l:[[.46,-.82,.36],[-.36,-.9,-.24],[.82,-.1,.56]],r:[[-.46,-.82,.36],[.36,-.9,-.24],[-.82,-.1,.56]],al:ARMS.low,ar:ARMS.low.map(m),tilt:-8}),
 fourth:B({yaw:-14,sup:.6,l:[[.3,-.8,.52],[.02,-.97,-.24],[.7,-.1,.7]],r:[[-.34,-.88,-.34],[-.1,-.88,-.46],[-.84,-.12,.5]],al:ARMS.first,ar:ARMS.second.map(m),pitch:5,tilt:-3}),
 lunge:B({yaw:74,sup:0,pitch:15,arch:4,l:[[.1,-.72,.7],[0,-.96,-.28],[.2,-.12,.97]],r:[[-.1,-.72,-.7],[-.04,-.66,-.75],[0,-.72,-.7]],al:ARMS.low,ar:ARMS.back.map(v=>[-v[0],v[1]-.25,v[2]]),tilt:-6}),
 echappe:B({yaw:6,l:[[.4,-.92,.06],[.4,-.92,.04],[.3,-.95,.04]],r:[[-.4,-.92,.06],[-.4,-.92,.04],[-.3,-.95,.04]],al:ARMS.second.map(v=>[v[0],v[1]+.3,v[2]]),ar:ARMS.second.map(v=>[-v[0],v[1]+.3,v[2]]),tilt:5}),
 attitude:B({yaw:52,sup:1,pitch:12,arch:22,tilt:8,skirt:[12,6],l:[[.5,.12,-.86],[-.5,.3,-.8],[-.4,.32,-.85]],r:DOWN,al:ARMS.high,ar:ARMS.second.map(m)}),
 battement:B({yaw:64,sup:1,pitch:-5,arch:4,tilt:7,skirt:[-12,0],l:[[.14,.52,.84],[.12,.58,.8],[.1,.52,.85]],r:DOWN,al:ARMS.second,ar:ARMS.high.map(m)}),
 landing:B({yaw:80,sup:0,pitch:12,arch:16,skirt:[8,0],l:[[.1,-.84,.52],[0,-.95,-.32],[.25,-.12,.95]],r:[[-.06,-.05,-1],[-.04,.05,-1],[0,.05,-1]],ar:ARMS.front,al:ARMS.second,tilt:3}),
 stumble:B({yaw:16,sup:1,pitch:16,arch:-8,roll:9,tilt:-12,skirt:[10,5],l:[[.42,-.86,.3],[.12,-.86,-.5],[.3,-.5,.8]],r:[[-.34,-.84,.42],[.1,-.94,-.34],[-.5,-.12,.86]],al:[[.9,.3,.3],[.72,.6,.3],[.8,.1,.55]],ar:[[-.84,-.36,.4],[-.78,.3,.55],[-.8,.45,.4]]})};
const up=(P,a,b,ex={})=>({...P,al:a||P.al,ar:b||P.ar,...ex}),lift=(L3,d)=>L3.map(v=>nrm([v[0],v[1]+d,v[2]])),hi=ARMS.high,hiR=hi.map(m),sec=ARMS.second,secR=sec.map(m),fi=ARMS.first,fiR=fi.map(m),lo=ARMS.low,loR=lo.map(m);
Object.assign(POSES,{
 bourree2:up(POSES.bourree,ARMS.up,secR,{yaw:12,tilt:-7,roll:-4}),
 tendu2:up(POSES.tendu,sec,secR,{pitch:-4,arch:12,tilt:6,yaw:40}),
 plie2:up(POSES.plie,lo,loR,{pitch:7,tilt:-13,l:[nrm([.7,-.62,.34]),nrm([-.54,-.8,-.24]),POSES.plie.l[2]],r:[nrm([-.7,-.62,.34]),nrm([.54,-.8,-.24]),POSES.plie.r[2]]}),
 passe1:up(POSES.passe,fi,fiR,{tilt:-3}),passe2:up(POSES.passe,hi,hiR,{tilt:7,arch:12,yaw:14}),
 arabesque2:up(POSES.arabesque,ARMS.back.map(v=>[v[0],v[1]+.22,v[2]]),lift(ARMS.front,.2),{pitch:27,arch:32,yaw:92,l:lift(POSES.arabesque.l,.17),skirt:[18,0],tilt:14}),
 attitude2:up(POSES.attitude,hi,hiR,{yaw:74,pitch:16,l:lift(POSES.attitude.l,.14),tilt:13}),
 pirouette2:up(POSES.pirouette,hi,hiR),
 developpe2:up(POSES.developpe,hi,hiR,{l:lift(POSES.developpe.l,.2),roll:8,tilt:11,skirt:[0,17]}),
 releve1:up(POSES.releve,fi,fiR,{head:1,yaw:-8}),releve2:up(POSES.releve,hi,hiR,{arch:22,pitch:-5,tilt:9,yaw:8}),
 echappe2:up(POSES.echappe,hi,hiR,{tilt:-7,yaw:-8}),
 battement2:up(POSES.battement,hi,hiR,{l:lift(POSES.battement.l,.12),pitch:-8}),
 pasdechat2:up(POSES.pasdechat,hi,secR,{tilt:-5}),
 grandjete2:up(POSES.grandjete,lift(ARMS.back,.3),lift(ARMS.front,.25),{pitch:-3}),
 finale2:up(POSES.finale,ARMS.second.map(v=>[v[0],v[1]+.12,v[2]]),lift(ARMS.up,.12).map(m),{yaw:-158,arch:18,pitch:-6,tilt:7}),
 rest2:up(POSES.ready,sec.map(v=>[v[0]*.8,v[1]-.5,v[2]]),secR.map(v=>[v[0]*.8,v[1]-.5,v[2]]),{yaw:-12,tilt:-4,roll:-2}),
 rest3:up(POSES.ready,fi,loR,{yaw:-34,tilt:8,roll:2})});
export const flip=p=>({...p,yaw:-p.yaw,roll:-p.roll,head:-p.head,sup:1-p.sup,skirt:[p.skirt[0],-p.skirt[1]],l:p.r.map(m),r:p.l.map(m),al:p.ar.map(m),ar:p.al.map(m)});
const KEYS=['yaw','pitch','roll','arch','head','tilt','air','sup'];
// index ranges let every body part follow at its own speed
export const LAG=[...KEYS.map(k=>({yaw:18,head:22,tilt:11,sup:24}[k]||15)),9,9,...Array(6).fill(24),...Array(3).fill(20),...Array(6).fill(24),...Array(3).fill(20),18,18,18,14,14,14,9.5,9.5,9.5,18,18,18,14,14,14,9.5,9.5,9.5];
export const flat=p=>[...KEYS.map(k=>p[k]),...p.skirt,...p.l.flat(),...p.r.flat(),...p.al.flat(),...p.ar.flat()];
export const unflat=a=>{const o={};KEYS.forEach((k,i)=>o[k]=a[i]);let i=KEYS.length;o.skirt=[a[i++],a[i++]];for(const k of['l','r','al','ar']){o[k]=[];for(let j=0;j<3;j++){o[k].push(nrm([a[i],a[i+1],a[i+2]]));i+=3}}return o};
// an unsure version of a pose: softer knee, lower heel, limbs not finished
// limbs swing along an arc: after every small step each direction is put back to full length, so none can pass through zero and flip
export function arc(c,v){for(let i=c.length-36;i<c.length;i+=3){const l=Math.hypot(c[i],c[i+1],c[i+2])||1;for(let j=0;j<3;j++)c[i+j]/=l;if(v){const r=v[i]*c[i]+v[i+1]*c[i+1]+v[i+2]*c[i+2];for(let j=0;j<3;j++)v[i+j]-=r*c[i+j]}}return c}
export function weaken(p,u){const q=JSON.parse(JSON.stringify(p)),s=p.sup>.4?'r':'l',w=s==='r'?'l':'r',low=(v,t,k)=>nrm(v.map((a,i)=>mx(a,t[i],k)));if(p.air){q.air*=1-.6*u}else{q[s]=[low(q[s][0],[s==='l'?.5:-.5,-.8,.5],.55*u),low(q[s][1],[0,-.9,-.45],.5*u),low(q[s][2],[s==='l'?.5:-.5,-.2,.85],.75*u)]}
 q[w]=q[w].map(v=>low(v,[v[0]*.6,-.8,v[2]*.6],.5*u));q.al=q.al.map(v=>low(v,[.6,-.5,.4],.45*u));q.ar=q.ar.map(v=>low(v,[-.6,-.5,.4],.3*u));q.roll+=9*u;q.pitch+=6*u;q.tilt-=8*u;return q}

const LEG=[[0,38,44],[.35,37,40],[.7,29,27],[.93,22,19],[1,23,18],[1.12,18,21],[1.35,15,30],[1.6,13,24],[1.85,11,12],[2,11,11],[2.18,16,15],[2.5,15,10],[2.8,10,8],[3,7,7]];
const ARM=[[0,16,15],[.4,13,14],[.85,10,11],[1.15,10.5,11],[1.45,9.5,10],[1.8,6.5,7],[2,6,6],[2.3,9,7],[2.65,6,6.5],[2.88,3,4],[3,1.5,2]];
const RING=[[42,46,32,38],[88,35,27,25],[135,47,42,32],[178,56,49,35],[205,50,36,34],[234,19,17,17],[284,17,15,15]];
function limb(J,prof,w){const dir=k=>{k=lim(k,0,2);const p=J[k],q=J[k+1],l=Math.hypot(q[0]-p[0],q[1]-p[1]);return l<4?[0,0]:[(q[0]-p[0])/l,(q[1]-p[1])/l]},mix=(e,f,k)=>{const x=mx(e[0],f[0],k),y=mx(e[1],f[1],k),l=Math.hypot(x,y)||1;return[x/l,y/l]},turn=k=>{const a=dir(k-1),b=dir(k);return[a[0]*b[1]-a[1]*b[0],a[0]*b[0]+a[1]*b[1]]},bend=[null,turn(1),turn(2)],A=[],B=[];
 for(const[t,f,b]of prof){const i=Math.min(2,Math.floor(t)),u=t-i,R=.22;let d=dir(i);if(u<R&&i>0)d=mix(dir(i-1),dir(i),.5+u/R/2);else if(u>1-R&&i<2)d=mix(dir(i),dir(i+1),(u-1+R)/R/2);
  const x=mx(J[i][0],J[i+1][0],u),y=mx(J[i][1],J[i+1][1],u),c=(f+b)/2,h=(f-b)/2*w,skip=s=>[1,2].some(k=>Math.abs(t-k)<(k===1?.32:.2)&&t!==k&&bend[k][1]<.55&&(bend[k][0]>0)===(s>0));
  if(!skip(1))A.push([x-d[1]*(c+h),y+d[0]*(c+h)]);if(!skip(-1))B.push([x+d[1]*(c-h),y-d[0]*(c-h)])}return{A,B}}
const soft=J=>{const g=[];for(let i=0;i<3;i++){const a=J[i-1]||[2*J[0][0]-J[1][0],2*J[0][1]-J[1][1]],b=J[i],c=J[i+1],d=J[i+2]||[2*c[0]-b[0],2*c[1]-b[1]];g.push(u=>[0,1].map(j=>.5*(2*b[j]+(c[j]-a[j])*u+(2*a[j]-5*b[j]+4*c[j]-d[j])*u*u+(3*b[j]-a[j]-3*c[j]+d[j])*u*u*u)))}return t=>{const i=Math.min(2,Math.floor(t));return g[i](t-i)}};
function bow(J,prof,side){const f=soft(J),A=[],B=[];for(const[t,p,q]of prof){const c=f(t),a=f(Math.max(0,t-.18)),b=f(Math.min(3,t+.18)),l=Math.max(6,Math.hypot(b[0]-a[0],b[1]-a[1])),nx=-(b[1]-a[1])/l*side,ny=(b[0]-a[0])/l*side;A.push([c[0]+nx*p,c[1]+ny*p]);B.push([c[0]-nx*q,c[1]-ny*q])}return{A,B}}
const HEAD={face:[[27,45],[38,30],[43,14],[42,6],[52,-7],[50,-11],[44,-13],[48,-19],[44,-23],[47,-28],[41,-33],[43,-42],[34,-50],[18,-44],[0,-32],[-8,-18]],hair:[[38,31],[20,49],[-10,54],[-38,40],[-49,12],[-42,-14],[-26,-28]],line:[[36,32],[22,22],[8,8],[-4,-8],[-14,-20],[-27,-28]],ear:[[-1,4],[-9,7],[-11,-4],[-4,-13],[0,-8]],lash:[[29,2],[34,-2],[39,1]],brow:[[27,14],[34,18],[40,15]],bun:[[-34,42],[-40,64],[-62,68],[-76,50],[-70,30],[-50,24],[-40,40],[-50,56],[-65,48],[-60,34]],wisp:[[14,42],[-12,38],[-36,30]],wisp2:[[4,22],[-18,18],[-42,24]]};
// seen from behind while the head whips round in a turn
const NAPE={hair:[[-30,-26],[-41,4],[-36,36],[-14,54],[12,54],[35,37],[41,5],[30,-26],[8,-40],[-14,-38],[-30,-26]],bun:[[-20,34],[-26,54],[-8,72],[14,68],[24,48],[12,30],[-8,30],[-14,46],[2,58],[12,46]],wisp:[[-30,14],[-18,24],[-10,32]],wisp2:[[30,12],[20,22],[12,30]]};

const FRONT={hair:[[-33,-4],[-39,16],[-32,42],[-12,55],[12,55],[32,42],[39,16],[33,-4]],face:[[-32,4],[-29,-20],[-17,-40],[0,-50],[17,-40],[29,-20],[32,4]],line:[[-33,8],[-17,28],[0,36],[17,28],[33,8]],lash:[[-20,0],[-14,-4],[-8,-1]],lash2:[[8,-1],[14,-4],[20,0]],brow:[[-3,-6],[-4,-15],[2,-17]],ear:[[-7,-28],[0,-31],[7,-28]],bun:[[-20,48],[-22,66],[-6,78],[14,74],[22,58],[14,46],[-6,46],[-10,60],[4,66]]};
export function skeleton(p,x=0){const br=p.breath||0,c=Math.cos(p.yaw*D),s=Math.sin(p.yaw*D),rot=v=>[v[0]*c+v[2]*s,v[1],-v[0]*s+v[2]*c];
 // spine: the lean fades towards the head so the upper back lifts
 const cr=Math.cos(p.roll*D),sr=Math.sin(p.roll*D),X=[cr,sr,0],up=h=>{const a=(p.pitch-p.arch*lim((h-40)/190,0,1))*D;return[-sr*Math.cos(a),cr*Math.cos(a),Math.sin(a)]},fw=h=>{const a=(p.pitch-p.arch*lim((h-40)/190,0,1))*D;return[sr*Math.sin(a),-cr*Math.sin(a),Math.cos(a)]},sp=h=>{let v=[0,0,0],n=8;for(let i=0;i<n;i++)v=add(v,up(h*(i+.5)/n),h/n);return v};
 const chain=(o,d,l)=>{const J=[o];d.forEach((v,i)=>J.push(add(J[i],nrm(v),l[i])));return J},lift=a=>lim(a[0][1],0,1)*16;
 const l=chain(add(sp(-4),X,25),p.l,[215,200,72]),r=chain(add(sp(-4),X,-25),p.r,[215,200,72]),al=chain(add(add(sp(203),X,63),[0,lift(p.al)+5*br,0]),p.al,[112,102,62]),ar=chain(add(add(sp(203),X,-63),[0,lift(p.ar)+5*br,0]),p.ar,[112,102,62]);
 const lowest=J=>Math.min(J[3][1]-9*lim(1-Math.abs(J[3][1]-J[2][1])/72,0,1),J[2][1]-13),gy=-Math.min(lowest(l),lowest(r)),y=p.fly==null?gy+p.air:mx(gy,Math.max(gy,425+p.air),p.fly),tl=rot(l[3]),tr=rot(r[3]),ox=x-mx(tl[0],tr[0],p.sup)*(p.air>1?Math.max(0,1-p.air/60):1);
 const pr=v=>{const q=rot(v);return[q[0]+ox,q[1]+y-q[2]*.15,q[2]]};
 return{p,pr,rot,sp,up,fw,X,l,r,al,ar,pt:(h,phi,k=1)=>{const g=ring(h).map(v=>v*(1+.05*br*lim(1-Math.abs(h-160)/70,0,1))),S=Math.sin(phi*D),C=Math.cos(phi*D);return add(add(sp(h),X,g[0]*S*k),fw(h),(C>0?g[1]:g[2])*C*k)},out:(phi,h)=>rot(add(X.map(v=>v*Math.sin(phi*D)),fw(h),Math.cos(phi*D)))[2]}}
const fwd=K=>K.fw(200);
const ring=h=>{let i=0;while(i<RING.length-2&&h>RING[i+1][0])i++;const a=RING[i],b=RING[i+1],u=lim((h-a[0])/(b[0]-a[0]),0,1);return[1,2,3].map(k=>mx(a[k],b[k],u))};

export function strokes(p,x=0){const K=skeleton(p,x),S=[],put=(name,pts,w=1,o)=>S.push({name,pts,w,...o}),erase=pts=>S.push({erase:true,pts});
 const leg=(n,J3,q)=>{const J=J3.map(K.pr),k3=K.rot(add(add(nrm(add(J3[1],J3[0],-1)),nrm(add(J3[2],J3[1],-1)),-1).map(v=>v*2),[n==='l'?.8:-.8,0,.5],.35)),dx=J[2][0]-J[0][0],dy=J[2][1]-J[0][1],l=Math.hypot(dx,dy)||1,w=lim((-dy*k3[0]+dx*k3[1])/l*1.6,-1,1),{A,B}=limb(J,LEG,w);
  erase([...spline(A),...spline(B).reverse()]);put(n+'A',A,w>0?1.15:.95);put(n+'B',B,w>0?.95:1.15);const at=(u,q)=>{const z=limb(J,[[u,q,q]],0);return z.A[0]&&z.B[0]?[z.A[0],z.B[0]]:null},v=at(2.42,13),r1=at(1.76,12),r2=at(1.92,11);
  if(v&&Math.hypot(J[3][0]-J[2][0],J[3][1]-J[2][1])>34){const ax=(J[2][0]-J[3][0])*.09,ay=(J[2][1]-J[3][1])*.09;put(n+'vamp',[v[0],[(v[0][0]+v[1][0])/2+ax,(v[0][1]+v[1][1])/2+ay],v[1]],.5);if(r1&&r2){put(n+'rib1',[v[0],r2[1],r1[0]],.45);put(n+'rib2',[v[1],r2[0],r1[1]],.45)}}put(n+'box',at(3,7),1.1)};
 const arm=(n,J3)=>{const J=J3.map(K.pr),sd=n==='al'?-1:1,{A,B}=bow(J,ARM,sd);erase([...spline(A),...spline(B).reverse()]);put(n+'A',A,1);put(n+'B',B,.85);const h=bow(J,[[2.2,6,6],[2.42,11,12],[2.62,12,13],[2.5,1,1],[2.92,4,3]],sd);put(n+'thumb',h.B.slice(0,3),.55);put(n+'finger',h.A.slice(3),.45)};
 // skirt: a wavy disc that tips with the pelvis
 const a=(p.skirt[0]+p.pitch*.3)*D,b=(p.skirt[1]+p.roll*.5)*D,sx=[Math.cos(b),Math.sin(b),0],sz=[0,-Math.sin(a),Math.cos(a)],c0=K.sp(20),rim=(t,k)=>K.pr(add(add(add(c0,sx,Math.sin(t)*170*k*(1+.03*Math.sin(t*9+1)+.02*Math.sin(t*14))),sz,Math.cos(t)*170*k*(1+.03*Math.sin(t*9+1)+.02*Math.sin(t*14))),[0,(5+Math.abs(p.bob||0)*.12)*Math.sin(t*11)*k-6*k+(p.bob||0)*k*k,0])),cz=K.pr(c0);
 const N=56,half=(k,front)=>{const v0=-p.yaw*D,o=[];for(let i=0;i<=N/2;i++)o.push(rim(v0+(front?-Math.PI/2:Math.PI/2)+Math.PI*i/(N/2),k));return front?o:o.reverse()};
 const skirtBack=()=>{put('sk1',half(1,false),.8);put('sk2',half(.8,false).slice(5,-6),.4)},skirtFront=()=>{const e=half(1,true),n=e.length;erase([...spline(e),[mx(cz[0],e[n-1][0],.25),cz[1]+12],[mx(cz[0],e[0][0],.25),cz[1]+12]]);put('sk3',e,1.15);put('sk4',e.slice(2,-3).map(([u,v],i)=>[u,v-9-3*Math.sin(i*1.7)]),.55);put('sk5',half(.72,true).slice(3,-4),.4);
  const v0=-p.yaw*D;for(let i=0;i<15;i++){const g=Math.round(v0/.21)*.21-1.47+i*.21,q=rim(g,.97),r=rim(g,.32+.12*Math.sin(i*2.3));put('tulle'+i,[r,[(q[0]+r[0])/2+3*Math.sin(i),(q[1]+r[1])/2-3],q],.32,{fine:true})}};
 const edge=(h,sg)=>{const c1=K.pr(K.sp(h)),c2=K.pr(K.sp(h+6)),dx=c2[0]-c1[0],dy=c2[1]-c1[1],l=Math.hypot(dx,dy)||1,nx=dy/l*sg,ny=-dx/l*sg;let best=null,bv=-1e9;for(let f=0;f<360;f+=15){const q=K.pr(K.pt(h,f)),v=(q[0]-c1[0])*nx+(q[1]-c1[1])*ny;if(v>bv){bv=v;best=q}}return[c1[0]+nx*bv,c1[1]+ny*bv]};
 const torso=()=>{const sh=[K.pr(K.al[0]),K.pr(K.ar[0])],E={};for(const sg of[-1,1]){const j=sh.reduce((a,b)=>(b[0]-a[0])*sg>0?b:a),e=edge(203,sg),c=K.pr(K.sp(203)),o=(j[0]-e[0])*sg>0?[j[0]+4*sg,j[1]+11]:[e[0],e[1]+6],nk=edge(236,sg);E[sg]={n:[edge(284,sg),nk,[mx(nk[0],o[0],.45),mx(nk[1],o[1],.62)],o],s:[178,135,88,42].map(h=>edge(h,sg))}}
  erase([...spline([...E[-1].n,...E[-1].s]),...spline([...E[1].n,...E[1].s]).reverse()]);for(const sg of[-1,1]){put('neck'+sg,E[sg].n,1);put('side'+sg,E[sg].s,1.1)}
  // marks on the body that appear only when that side faces us
  const mark=(n,L,w)=>{let run=[];const end=()=>{if(run.length>2)put(n+S.length,run.filter((_,i)=>i%2===0||i===run.length-1),w);run=[]};const F=[];for(let i=0;i<L.length-1;i++)for(let j=0;j<4;j++)F.push([mx(L[i][0],L[i+1][0],j/4),mx(L[i][1],L[i+1][1],j/4)]);F.push(L.at(-1));for(const[phi,h]of F)K.out(phi,h)>.22?run.push(K.pr(K.pt(h,phi,.97))):end();end()};
  mark('spine',[[180,240],[180,190],[180,130],[180,72]],.85);mark('scap',[[222,196],[212,170],[222,146]],.55);mark('scap',[[138,196],[148,170],[138,146]],.55);mark('scoop',[[112,190],[140,150],[160,118],[180,110],[200,118],[220,150],[248,190]],.6);
  mark('heart',[[-72,192],[-34,166],[0,176],[34,166],[72,192]],.6);mark('collar',[[-14,221],[-40,220]],.5);mark('collar',[[14,221],[40,220]],.5)};
 const head=()=>{const n=K.pr(K.sp(234)),u=K.up(234),q=K.rot(u),t=Math.atan2(q[0],q[1]),f=p.head>=0?1:-1,back=Math.abs(p.head)<.5,ta=(back?0:p.tilt*f)*D-t*.5,c=Math.cos(ta),s=Math.sin(ta),hx=n[0]+Math.sin(t)*70+(back?0:7*f),hy=n[1]+94*Math.cos(t*.7),H=(T,k)=>T[k].map(([a,b])=>[hx+f*a*c-b*s,hy+f*a*s+b*c]);
  const T=back?(K.rot(fwd(K))[2]>0&&!p.nape?FRONT:NAPE):HEAD;erase(spline(H(T,'bun').slice(0,7)));erase([...spline(H(T,'hair')),...(T===NAPE?[]:spline(H(T,'face')).reverse())]);for(const[k,w]of[['bun',.9],['face',.9],['hair',1.2],['line',.7],['ear',.5],['lash',.7],['lash2',.7],['brow',.45],['wisp',.38],['wisp2',.38]])if(T[k])put(k,H(T,k),w)};
 const dz=J=>(K.pr(J[1])[2]+K.pr(J[2])[2])/2,A=[['al',K.al],['ar',K.ar]],GL=[['l',K.l],['r',K.r]].sort((a,b)=>dz(a[1])-dz(b[1]));
 for(const[n,J]of A)if(dz(J)<-12)arm(n,J);
 skirtBack();const over=J=>dz(J)>30&&K.pr(J[1])[1]>K.pr(J[0])[1]+20;for(const[n,J]of GL)if(!over(J))leg(n,J);torso();skirtFront();for(const[n,J]of GL)if(over(J))leg(n,J);
 for(const[n,J]of A)if(dz(J)>=-12&&dz(J)<=34)arm(n,J);head();for(const[n,J]of A)if(dz(J)>34)arm(n,J);return S}
