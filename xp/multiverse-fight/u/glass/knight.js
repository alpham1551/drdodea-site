// A knight cut from glass. Every body part is a set of panes hinged at the joints; body, head and skirt are read off round shapes, so they turn.
// Units: 250 per metre, y down, 0 = ground.
import{glass,smooth,table,ink,pack,rgb,R,reseed,hyp}from'./batch.js';
const PAL={blue:{a:'#1238c8',b:'#0a2796',c:'#2f6bea',p:'#a3bce2',q:'#4a78cc',m:'#5f78ac',cape:['#0f36c4','#2a62e6','#0b237e','#1d4ed6','#3f86ee'],pl:['#2d70ee','#7db4ff','#1743cc'],g:'#3a2a80',j:'#1b4ee0'},
 red:{a:'#c00a1c',b:'#8a0616',c:'#e42a2c',p:'#dcc3bb',q:'#c23a34',m:'#8f6a66',cape:['#b80a1c','#e0262a','#7a0514','#cc1420','#ee4a34'],pl:['#e02a26','#ff8f6a','#b00c1c'],g:'#5c1420',j:'#d01424'}};
const GOLD='#f2b02a',GOLD2='#d98a14',FLESH='#f2cfa8',TAU=Math.PI*2,D=Math.PI/180;
const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x,lerp=(a,b,u)=>a+(b-a)*u,X=p=>[p[0]*250,-p[1]*250];
const I=(w,a)=>[w,ink(a)];
// a limb plate: widths in front (F) and behind (K) along the bone; both facings share the same corners
function plate(ts,F,K,len,hex,k=2){const mk=(A,B)=>smooth([...ts.map((t,i)=>[t*100,A[i]]),...ts.map((t,i)=>[t*100,-B[i]]).reverse()],k,1),r=mk(F,K),l=mk(K,F),n=r.length/2,t=new Float32Array(n),a=new Float32Array(n),b=new Float32Array(n),uv=[];for(let i=0;i<n;i++){t[i]=r[2*i]/100;a[i]=r[2*i+1];b[i]=l[2*i+1];uv.push(t[i]*len,a[i])}return{n,t,a,b,g:glass(uv,hex,{v:.06})}}
const poly=(pts,hex,o)=>({n:pts.length,p:pts,g:glass(pts.flat(),hex,{v:.05,...o})});
const FF=[[-.02,9],[.08,22],[.24,31],[.42,33],[.6,27],[.82,25]],KK=[[-.02,12],[.08,26],[.24,31],[.42,29],[.6,23],[.82,23]],WW=[[-.02,14],[.08,33],[.24,39],[.42,37],[.6,31],[.82,29]],ROW=[-.02,.05,.14,.27,.42,.58,.7,.8];
const NOSE=[[-.62,.86],[-.35,.87],[-.22,.88],[0,.97],[.14,1.08],[.24,1.13],[.32,1.03],[.37,.94],[.45,.97],[.55,.99],[.62,.95],[.66,.95],[.73,.97],[.82,.92],[.95,.94],[1.08,.86],[1.18,.74],[1.24,.5]],FY=[-.6,-.35,-.22,0,.14,.24,.32,.37,.45,.55,.63,.73,.82,.95,1.08,1.18,1.24];
const FW=[[-.6,.70],[.1,.72],[.5,.66],[.9,.52],[1.1,.36],[1.24,.12]],BK=[[-1.36,.1],[-1.3,.34],[-1.16,.58],[-.95,.80],[-.7,.96],[-.42,1.03],[.1,1.08],[.4,1.07],[.66,1.0],[.8,.8]],FR=[[-1.36,.1],[-1.3,.38],[-1.16,.62],[-.95,.86],[-.7,.97],[-.42,1.0],[.8,.92]],HWd=[[-1.36,.1],[-1.3,.34],[-1.16,.58],[-.95,.78],[-.7,.87],[-.42,.9],[.1,.9],[.5,.86],[.8,.74]];
const EP=[[-.46,66],[-.36,86],[.2,94],[.7,103]],EF=[[-.46,40],[-.36,46],[.2,50],[.7,45]];
const PLUME={blue:[[-.3,-.95,.2],[-.62,-1.48,.32],[-1.28,-1.65,.4],[-1.95,-1.33,.45],[-2.48,-.65,.42],[-3,-.3,.04]],red:[[-.3,-.95,.2],[-.45,-1.7,.25],[-1.05,-2.18,.39],[-1.92,-2.1,.4],[-2.7,-1.7,.32],[-3.5,-2.1,.04]]},PF=[-.95,-1.35,-1.7,-1.95,-2.08,-2.25];
const NR=9;
export function knight(side){const c=PAL[side],B=side=='blue';reseed(B?101:211);
 const G={tr:plate([-.26,-.2,-.04,.3,.65,1],[7,21,28,28,22,15],[7,20,26,25,18,13],112,c.p),th:plate([0,.3,.65,1],[25,28,22,15],[25,24,18,13],112,c.p),sh:plate([0,.2,.5,.8,1],[14,15,13.5,10,10],[12,20,18,11,10],112,c.p),
  ft:plate([-.24,-.08,.22,.62,1.02,1.26],[3,10,9.5,6,2.5,-1],[9,20,18,10,7.5,3.5],50,c.q),ua:plate([-.1,.3,.7,1],[12,16,13,11],[14,16,13,11],75,c.m),fa:plate([0,.3,.7,1],[11,13.5,10.5,11],[11,13,10,11],64,c.p),
  pa:plate([-.3,-.18,.12,.42,.5],[4,17,23,19,4],[4,17,23,19,4],75,c.p)};G.ua.g.kind=2;
 const cop=poly([[-19,-3],[-15,11],[-5,18],[6,18],[16,11],[19,-3],[13,-13],[0,-16],[-13,-13]],GOLD),wing=poly([[-17,2],[-20,-15],[-8,-24],[8,-24],[20,-15],[17,2]],GOLD2),elb=poly([0,1,2,3,4,5,6,7].map(i=>[Math.cos(i*.785)*(i%2?11.5:14),Math.sin(i*.785)*(i%2?11.5:14)]),GOLD),
  hand=poly([[-11,-9],[0,-11],[11,-9],[13,1],[11,9],[0,11],[-11,9],[-13,1]],c.q);
 const seat=poly([0,1,2,3,4,5,6,7,8,9].map(i=>[Math.cos(i*.6283)*29,Math.sin(i*.6283)*27]),c.b);
 const blade=[0,1,2].map(i=>glass([0,-10,60,-10,60,10,0,10],i%2?'#c4dcf2':'#e4effa',{v:.03,drift:.1})),tip=glass([0,-8,20,0,0,8],'#e8f2fc',{v:.02,drift:.05}),grip=glass([0,-4,40,-4,40,4,0,4],c.g),guard=(()=>{const p=smooth([[-5,-27],[-1,-13],[-4.5,0],[-1,13],[-5,27],[4,28],[6,12],[5,0],[6,-12],[4,-28]],2,1);return{n:p.length/2,p,g:glass(p,GOLD,{v:.03})}})(),pom=poly([...Array(10)].map((_,i)=>[Math.cos(i*.6283)*8.6,Math.sin(i*.6283)*8.6]),GOLD),jew=pack(rgb(c.j),1.1);
 const rows=(m,hex,o)=>glass(Array.from({length:2*m},(_,i)=>i<m?[14,i/m*90]:[-14,(2*m-1-i)/m*90]).flat(),hex,{v:.10,...o});
 const AB=[-180,-130,-85,-35,0,35,85,130,180],TC=[c.b,c.a,c.c,c.a,c.b,c.c,c.a,c.b],torso=TC.map(h=>rows(ROW.length,h)),NS=15,skirt=[...Array(NS)].map((_,i)=>rows(4,[c.a,c.c,c.b,c.a,c.b][i%5])),belt=rows(9,GOLD,{drift:.1}),star=(()=>{const o=[];if(B)for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?6.5:15.5;o.push([Math.cos(a)*r,Math.sin(a)*r])}else o.push([-19,13],[0,-9],[19,13],[19,24],[0,3],[-19,24]);return{n:o.length,p:o,g:glass(o.flat(),GOLD,{v:.03})}})();
 const face=rows(FY.length,FLESH,{v:.03,drift:.12}),hood=rows(7,c.m,{kind:2}),dome=rows(6,c.p,{drift:.14}),cur=[0,1].map(()=>rows(6,c.p)),band=rows(9,GOLD,{drift:.1}),white=pack(rgb('#fff4de')),pl=[...Array(6)].map((_,i)=>rows(4,c.pl[i%3]));
 const cape=[...Array(NR-1)].map((_,i)=>{const e=i%2?.055:-.055,k=[0,R(.36,.42)+e,R(.70,.75)+e,1];return[0,1,2].map(j=>{const m=j==2?7:6,uv=[];for(let q=0;q<m;q++)uv.push(0,(k[j]+(k[j+1]-k[j])*q/5)*230);for(let q=m-1;q>=0;q--)uv.push(38,(k[j]+(k[j+1]-k[j])*q/5)*230);return{t0:k[j],t1:k[j+1],m,g:glass(uv,c.cape[(i*2+j*3+(i>>1))%5],{v:.13})}})});
 const LEN=B?[150,226,250,294,276,290,244,226,176]:[156,218,276,282,304,270,258,200,170],AN=B?[153,229]:[147,226];
 // ---- what swings behind the body
 let new_=1,beta=0,th=new Float32Array(NR),om=new Float32Array(NR),t2=new Float32Array(NR),o2=new Float32Array(NR),root=[],len=new Float32Array(NR),hem=[...Array(7)].map(()=>[0,0,0,0]),plu=[...Array(6)].map(()=>[0,0,0,0]),pv=[0,0],vel=[0,0],J=null,real=0,front=false,lift=0;const Pt=[...Array(6)].map(()=>[0,0]);
 // the sword as it is drawn: never shorter than about .6 of itself; while it points at the viewer its direction swings round quickly, over the top, instead of jumping
 let wa=null,W0={x:1,y:0,l:1,z:0,p:1},tuck=0;const sm=u=>(u=clamp(u),u*u*(3-2*u));
 const blade2=(j,dt,fresh)=>{const d=j.weapon.dir,l=hyp(d[0],d[1]),an=l>.02?Math.atan2(-d[1],d[0]):wa??0;if(wa==null||fresh)wa=an;else{let e=an-wa;e-=Math.round(e/TAU)*TAU;if(Math.abs(e)>2&&Math.sin(wa+e/2)>0)e-=Math.sign(e)*TAU;const m=(16+32*l)*dt,c=Math.PI*(1-sm((l-.3)/.6));e-=clamp(e,-m,m);e-=Math.round(e/TAU)*TAU;wa=an-clamp(e,-c,c)}W0={x:Math.cos(wa),y:Math.sin(wa),l:hyp(l,.6*d[2]),z:d[2],p:l}},ends=()=>{const g=X(J.weapon.grip),a=51.25*W0.l,z=tuck>.5&&W0.y>.1?Math.min(237.5*W0.l,Math.max(90,(12-g[1])/W0.y)):237.5*W0.l;/* in a roll the point stops at the ground */return[[g[0]-W0.x*a,g[1]-W0.y*a],[g[0]+W0.x*z,g[1]+W0.y*z]]};
 function geo(j){const q=j.q,psi=q.yaw*D,cs=Math.cos(psi),sn=Math.sin(psi),nk=X(j.neck),pel=X(j.pelvis),dx=pel[0]-nk[0],dy=pel[1]-nk[1],L=hyp(dx,dy)||1,d=[dx/L,dy/L],n=[d[1],-d[0]],ul=hyp(j.up[0],j.up[1])||1,hu=[j.up[0]/ul,-j.up[1]/ul];
  return{j,psi,cs,sn,nk,pel,d,n,L,to:(t,o)=>[nk[0]+dx*t+n[0]*o,nk[1]+dy*t+n[1]*o],hc:X(j.head),hd:[-hu[0],-hu[1]],hr:[-hu[1],hu[0]]}}
 function targets(g){const{cs,sn,nk,d,n}=g,wp=cs>0?cs*cs:0,wm=cs<0?cs*cs:0,ws=sn*sn;let b=Math.atan2(d[0],d[1]);/* turn of the body, anticlockwise */b+=Math.round((beta-b)/TAU)*TAU;beta=b;const out=[];
  for(let i=0;i<NR;i++){const u=i/(NR-1),v=1-u,r=wp*lerp(2,-24,u)-wm*lerp(2,-24,v)+ws*lerp(-30,30,u),e=wp*lerp(-10,36,u)+wm*lerp(-10,36,v)+ws*(4+10*Math.sin(Math.PI*u));root[i]=[nk[0]+n[0]*r+d[0]*e,nk[1]+n[1]*r+d[1]*e];len[i]=wp*LEN[i]+wm*LEN[NR-1-i]+ws*(205+25*Math.sin(Math.PI*u));
   const a=wp*lerp(AN[0],AN[1],u)+wm*lerp(540-AN[1],540-AN[0],u)+ws*lerp(198,342,u);out.push(a*D+b)}
  // skirt: from the leg that is furthest forward to the one furthest back
  const ang=k=>{const h=X(g.j['hip'+k]),m=X(g.j['knee'+k]),x=m[0]-h[0],y=m[1]-h[1];let a=Math.atan2(x*n[0]+y*n[1],x*d[0]+y*d[1]);const f=cs<0?-1:1;a*=f;if(a<-1.75)a+=TAU;return Math.min(a,2.2)*f},aN=ang('N'),aF=ang('F'),up=k=>{const h=X(g.j['hip'+k]),m=X(g.j['knee'+k]);return-((m[0]-h[0])*d[0]+(m[1]-h[1])*d[1])/120},tk=sm(((up('N')+up('F'))/2-.3)/.35)/* knees drawn up to the chest */,h0=Math.max(aN,aF)+.34,l0=Math.min(aN,aF)-.34,hi=cs<0?Math.max(h0,-.2):h0,lo=cs<0?l0:Math.min(l0,.2),mid=lerp((hi+lo)/2,(cs<0?-1:1)*.35,tk),hw=lerp(clamp((hi-lo)/2,.46,1.2),.62,tk),bp=g.to(.82,0),H=[];
  for(let i=0;i<7;i++){const a=mid+hw*(1-i/3),l=lerp(84,60,tk)+(i==3?6:0);tuck=tk;let x=n[0]*Math.sin(a)+d[0]*Math.cos(a),y=n[1]*Math.sin(a)+d[1]*Math.cos(a)+.22;const q=hyp(x,y)||1,o=lerp(24,-24,i/6);H.push([bp[0]+n[0]*o+x/q*l,bp[1]+n[1]*o+y/q*l])}
  const s2=sn*sn,PL=PLUME[side].map((p,i)=>{const x=p[0]*cs*34.5,y=lerp(p[1],PF[i],s2)*34.5;return[g.hc[0]+g.hr[0]*x+g.hd[0]*y,g.hc[1]+g.hr[1]*x+g.hd[1]*y]});return{out,H,PL}}
 function move(j,dt,rl,calm){J=j;real=rl;blade2(j,Math.max(0,dt),new_);const g=geo(j),T=targets(g);if(g.sn<-.12)front=true;else if(g.sn>-.04)front=false;
  if(new_){new_=0;for(let i=0;i<NR;i++){th[i]=t2[i]=T.out[i];om[i]=o2[i]=0}T.H.forEach((p,i)=>hem[i]=[...p,0,0]);T.PL.forEach((p,i)=>plu[i]=[...p,0,0]);pv=g.nk;vel=[0,0];return}
  if(dt<=0)return;const v=[clamp((g.nk[0]-pv[0])/dt,-2200,2200),clamp((g.nk[1]-pv[1])/dt,-2200,2200)],q=1-Math.exp(-dt*22);vel[0]+=(v[0]-vel[0])*q;vel[1]+=(v[1]-vel[1])*q;pv=g.nk;
  const n=Math.max(1,Math.ceil(dt*100)),h=dt/n,fl=calm?.015:.05;for(let s=0;s<n;s++){
   for(let i=0;i<NR;i++){const tg=T.out[i]+fl*Math.sin(rl*2.1+i*.75)+fl*.6*Math.sin(rl*3.7-i*1.3),dr=a=>-(Math.cos(a)*-vel[1]-Math.sin(a)*vel[0])*.05-Math.cos(a)*7;om[i]+=((tg-th[i])*120-om[i]*12+dr(th[i]))*h;th[i]=clamp(th[i]+om[i]*h,tg-.95,tg+.95);o2[i]+=((th[i]-t2[i])*75-o2[i]*8+dr(t2[i])*1.2)*h;t2[i]=clamp(t2[i]+o2[i]*h,th[i]-.95,th[i]+.95)}
   for(const a of[th,t2])for(let k=0;k<2;k++)for(let i=0;i<NR-1;i++){const e=a[i+1]-a[i];const f=e<.065?(.065-e)/2:e>.5?(.5-e)/2:0;a[i]-=f;a[i+1]+=f}
   for(let i=0;i<7;i++){const p=hem[i],t=T.H[i];p[2]+=((t[0]-p[0])*330-p[2]*15)*h;p[3]+=((t[1]-p[1])*330-p[3]*15)*h;p[0]+=p[2]*h;p[1]+=p[3]*h;const x=p[0]-t[0],y=p[1]-t[1],l=hyp(x,y);if(l>34){p[0]=t[0]+x*34/l;p[1]=t[1]+y*34/l}}
   for(let i=0;i<6;i++){const p=plu[i],t=T.PL[i],k=[0,1500,700,420,300,240][i],m=i*9;if(!i){p[0]=t[0];p[1]=t[1];continue}p[2]+=((t[0]-p[0])*k-p[2]*Math.sqrt(k)*.62)*h;p[3]+=((t[1]-p[1])*k-p[3]*Math.sqrt(k)*.62)*h;p[0]+=p[2]*h;p[1]+=p[3]*h;const x=p[0]-t[0],y=p[1]-t[1],l=hyp(x,y);if(l>m){p[0]=t[0]+x*m/l;p[1]=t[1]+y*m/l}}}}
 // ---- drawing
 const P=new Float32Array(160);let g,b;const put=(i,p)=>{P[2*i]=p[0];P[2*i+1]=p[1]};
 const fr=(A,Bb)=>{const x=Bb[0]-A[0],y=Bb[1]-A[1],l=hyp(x,y)||1,n=[y/l,-x/l];return{A,x,y,l,n,at:(t,o)=>[A[0]+x*t+n[0]*o,A[1]+y*t+n[1]*o]}};
 const pl8=(f,p,w,m)=>{const u=(1+m)/2;for(let i=0;i<p.n;i++){const o=p.b[i]+(p.a[i]-p.b[i])*u;P[2*i]=f.A[0]+f.x*p.t[i]+f.n[0]*o;P[2*i+1]=f.A[1]+f.y*p.t[i]+f.n[1]*o}b.pane(P,p.g,w)};
 const put8=(p,C,ax,ay,w,o)=>{for(let i=0;i<p.n;i++){const q=p.p.length>p.n?[p.p[2*i],p.p[2*i+1]]:p.p[i];P[2*i]=C[0]+ax[0]*q[0]+ay[0]*q[1];P[2*i+1]=C[1]+ax[1]*q[0]+ay[1]*q[1]}b.pane(P,p.g,w,o)};
 const ln=(f,l,w,a,m=1,kind=4)=>{for(let i=0;i<l.length;i++)put(i,f.at(l[i][0],l[i][1]*m));b.line(P,l.length,w,0,kind,ink(a))};
 // half widths of a round body to the right and to the left
 const wide=(cs,sn,f,k,w)=>[hyp((cs>0?f:k)*cs,w*sn),hyp((cs>0?k:f)*cs,w*sn)],ex=(phi,r)=>{const x=Math.cos(phi*D);return x>0?x*r[0]:x*r[1]},norm=a=>{a%=360;if(a<-180)a+=360;if(a>=180)a-=360;return a};
 function leg(k){const h=X(J['hip'+k]),m=X(J['knee'+k]),a=X(J['ankle'+k]),t=X(J['toe'+k]),T=fr(h,m),S=fr(m,a),F=fr(a,t),cs=g.cs;
  pl8(T,tuck>.5?G.tr:G.th,4.6,cs);if(tuck<=.5)ln(T,[[0,-20],[.5,-17],[1,-10]],11,.34,cs,5);ln(T,[[.2,14],[.6,13],[.9,7]],1.4,.8,cs);ln(T,[[.3,-14],[.65,-9],[.9,-6]],1.1,.55,cs);
  pl8(S,G.sh,4.6,cs);ln(S,[[.05,-15],[.5,-14],[1,-8]],10,.34,cs,5);ln(S,[[.16,3],[.5,3],[.95,2]],1.5,.8,cs);ln(S,[[.2,-9],[.5,-9],[.8,-4]],1,.55,cs);for(const u of[.88,.95])ln(S,[[u,-11],[u-.015,0],[u,11]],1.1,.75);
  // foot: the side of the shin is up; seen from the front it is short and wide
  const up=clamp(((m[0]-a[0])*F.n[0]+(m[1]-a[1])*F.n[1])/45,-1,1),fw=1+.5*clamp(1-F.l/42);F.n=[F.n[0]*fw,F.n[1]*fw];pl8(F,G.ft,4.2,up);for(let i=0;i<6;i++){const u=.1+i*.17,z=1-i*.12;ln(F,[[u,10*z],[u+.09,-2*z],[u+.05,-17*z]],1.2,.75,up)}
  // knee: gilt cop with its fan behind
  const d=[T.x/T.l+S.x/S.l,T.y/T.l+S.y/S.l],l=hyp(d[0],d[1]);if(l<.25){d[0]=T.x/T.l;d[1]=T.y/T.l}else{d[0]/=l;d[1]/=l}const n=[d[1]*(cs*.999||.001),-d[0]*(cs*.999||.001)],nn=Math.abs(cs)<.35?[d[1]*.35*(cs<0?-1:1),-d[0]*.35*(cs<0?-1:1)]:n,wd=Math.abs(cs)<.35?.35:Math.abs(cs),q=[nn[0]/wd,nn[1]/wd];
  if(Math.abs(cs)>.2)put8(wing,m,d,[q[0]*Math.abs(cs),q[1]*Math.abs(cs)],3.6);put8(cop,m,d,[q[0]*(.82+.18*Math.abs(cs)),q[1]*(.82+.18*Math.abs(cs))],4);const K={at:(t,o)=>[m[0]+d[0]*t+q[0]*o,m[1]+d[1]*t+q[1]*o]};for(const u of[-8,8])ln(K,[[u*.8,-12],[u,3],[u*.7,15]],1.2,.7)}
 function arm(k){const a=X(J['shoulder'+k]),e=X(J['elbow'+k]),h=X(J['hand'+k]),U=fr(a,e),Lf=fr(e,[e[0]+(h[0]-e[0])*.86,e[1]+(h[1]-e[1])*.86]),cs=g.cs;pl8(U,G.ua,4,cs);
  pl8(Lf,G.fa,4,cs);ln(Lf,[[0,-10],[1,-8]],8,.32,cs,5);ln(Lf,[[.1,3],[.9,2]],1.4,.75,cs);ln(Lf,[[.86,-12],[.83,0],[.86,12]],1.2,.75);
  const ax=[Lf.x/Lf.l,Lf.y/Lf.l];put8(elb,e,ax,[-ax[1],ax[0]],3.6);b.dot(e[0],e[1],2.6,7,ink(.7));
  pl8(U,G.pa,4.4,cs);ln(U,[[-.28,-14],[.1,-17],[.45,-12]],10,.30,cs,5);for(const u of[.02,.2,.36])ln(U,[[u-.08,-21],[u,-8],[u,8],[u-.08,21]],1.4,.8)}
 function fist(k){const h=X(J['hand'+k]),e=X(J['elbow'+k]),[bt,tp]=ends();let x=tp[0]-bt[0],y=tp[1]-bt[1],l=hyp(x,y)||1;x/=l;y/=l;const off=Math.abs((h[0]-bt[0])*y-(h[1]-bt[1])*x),al=(h[0]-bt[0])*x+(h[1]-bt[1])*y,far=clamp((Math.max(off,al-90,-al)-9)/16);if(far>0){let u=h[0]-e[0],v=h[1]-e[1];const m=hyp(u,v)||1;u/=m;v/=m;if(u*x+v*y<0){x=-x;y=-y}x=lerp(x,u,far);y=lerp(y,v,far);l=hyp(x,y)||1;x/=l;y/=l}
  const ax=[x,y],ay=[-y,x];put8(hand,h,ax,ay,3.8);const K={at:(t,o)=>[h[0]+x*t-y*o,h[1]+y*t+x*o]};for(const a of[-6,0,6])ln(K,[[a,-8],[a+1,0],[a,7]],1.3,.8)}
 function sword(){const[bt,tp]=ends(),F=fr(bt,tp),N=F.l,x=[F.x/N,F.y/N],y=F.n,gd=.232*N,e=Math.min(22,N*.1),pz=1.4*W0.z*(1-W0.l),q=(a,o)=>{o*=1+pz*(a/N-.3);return[bt[0]+x[0]*a+y[0]*o,bt[1]+x[1]*a+y[1]*o]},wA=u=>11.4-4*(u-gd)/(N-gd);
  for(let i=0;i<3;i++){const a=gd+(N-e-gd)*i/3,z=gd+(N-e-gd)*(i+1)/3;put(0,q(a,-wA(a)));put(1,q(z,-wA(z)));put(2,q(z,wA(z)));put(3,q(a,wA(a)));b.pane(P,blade[i],4.4,{clean:1})}
  put(0,q(N-e,-wA(N-e)));put(1,q(N+3,0));put(2,q(N-e,wA(N-e)));b.pane(P,tip,4.2,{clean:1});ln({at:q},[[gd+4,0],[N-e-4,0]],1.4,.6);
  const s=Math.min(1,N/150);put(0,q(6*s,-4));put(1,q(gd-4*s,-4));put(2,q(gd-4*s,4));put(3,q(6*s,4));b.pane(P,grip,3.2,{clean:1});for(let i=1;i<5;i++)ln({at:q},[[lerp(6*s,gd,i/5),-4],[lerp(6*s,gd,(i+.4)/5),4]],1.1,.8);
  put8(guard,q(gd,0),[x[0]*s,x[1]*s],y,3.4,{clean:1});put8(pom,q(-3*s,0),x,y,3.4,{clean:1});const p=q(-3*s,0);b.dot(p[0],p[1],3.8,7,jew)}
 const Pa=[0,0],bz=(i,t,o)=>{const r=root[i],L=len[i],x1=r[0]+Math.cos(th[i])*L*.52,y1=r[1]-Math.sin(th[i])*L*.52,x2=x1+Math.cos(t2[i])*L*.5,y2=y1-Math.sin(t2[i])*L*.5,u=1-t;o[0]=u*u*r[0]+2*u*t*x1+t*t*x2;let y=u*u*r[1]+2*u*t*y1+t*t*y2;const f=2+i*1.3;if(y>f-14){const e=y-f+14;y=f-14+14*(1-Math.exp(-e/14))}o[1]=y;return o};
 function wings(bt){b=bt;const A=[0,0],C=[0,0];for(let i=0;i<NR-1;i++)for(const p of cape[i]){const m=p.m,n=2*m;for(let q=0;q<6;q++){const t=p.t0+(p.t1-p.t0)*q/5;bz(i,t,A);bz(i+1,t,C);P[2*q]=A[0];P[2*q+1]=A[1];P[2*(n-1-q)]=C[0];P[2*(n-1-q)+1]=C[1]}
   if(m==7){const r=root[i],mx=(A[0]+C[0])/2,my=(A[1]+C[1])/2,l=hyp(mx-r[0],my-r[1])||1,k=(i%2?9:18)/l;for(const[s,f]of[[6,.34],[7,.66]]){P[2*s]=lerp(A[0],C[0],f)+(mx-r[0])*k;P[2*s+1]=Math.min(12,lerp(A[1],C[1],f)+(my-r[1])*k)}}
   b.pane(P,p.g,5,{strip:1});if(b.thin>.45)for(const z of[.3,.64]){const s0=z<.5?p.t0:lerp(p.t0,p.t1,.3);for(let q=0;q<6;q++){const t=lerp(s0,p.t1-.02,q/5);bz(i,t,A);bz(i+1,t,C);put(q,[lerp(A[0],C[0],z),lerp(A[1],C[1],z)])}if(z<.5)b.line(P,6,9,0,5,ink(.22));b.line(P,6,(z<.5?2.2:1.4)*(1.25-.6*p.t1),0,4,ink(.72))}}}
 function skirtDraw(){const{psi}=g,ps=psi/D,rt=wide(g.cs,g.sn,25,23,29),Hx=[];for(let k=0;k<NS;k++){let f=norm(ps+k*24),e=f+24;const p1=clamp(f,0,180),p2=clamp(e,0,180);if(p2-p1<1.5)continue;const uf=p=>lerp((1-Math.cos(p*D))/2,p/180,.6),u1=uf(p1),u2=uf(p2);
   for(const[s,ph,u]of[[0,p1,u1],[1,p2,u2]]){const T=g.to(.77,lerp(rt[0],-rt[1],u)),v=u*6,i=Math.min(5,v|0),w=v-i,q=z=>hem[clamp(z,0,6)],hx=k0=>{const a=q(i-1)[k0],b0=q(i)[k0],c0=q(i+1)[k0],d0=q(i+2)[k0];return .5*(2*b0+(c0-a)*w+(2*a-5*b0+4*c0-d0)*w*w+(3*b0-a-3*c0+d0)*w*w*w)},E=[hx(0),Math.min(8,hx(1))],zig=((k+s)%2?5:-4)*Math.sin(Math.PI*clamp(u*1.0,.12,.88)),l=hyp(E[0]-T[0],E[1]-T[1])||1;E[0]+=(E[0]-T[0])/l*zig;E[1]+=(E[1]-T[1])/l*zig;
    const bx=-g.d[0]*4,by=-g.d[1]*4,M=[lerp(T[0],E[0],.5)+bx+g.n[0]*(u<.5?1:-1)*5*Math.abs(1-2*u),lerp(T[1],E[1],.5)+by+g.n[1]*(u<.5?1:-1)*5*Math.abs(1-2*u)];for(let z=0;z<4;z++){const t=z/3,r=1-t,i2=s?7-z:z;P[2*i2]=r*r*T[0]+2*r*t*M[0]+t*t*E[0];P[2*i2+1]=r*r*T[1]+2*r*t*M[1]+t*t*E[1]}}
   b.pane(P,skirt[k],4.4*Math.min(1,(p2-p1)/13),{strip:1});const Z=(p2-p1)/24;if(Z>.4){const A=[];for(let z=0;z<4;z++)A.push([lerp(P[2*z],P[2*(7-z)],.45),lerp(P[2*z+1],P[2*(7-z)+1],.45)]);A.forEach((p,i)=>put(i,p));b.line(P,4,8,0,5,ink(.24));b.line(P,4,1.5,0,4,ink(.72*Z))}}}
 function body(){const ps=g.psi/D,W=ROW.map(t=>wide(g.cs,g.sn,table(FF,t),table(KK,t),table(WW,t))),m=ROW.length;
  for(let k=0;k<8;k++){const w=AB[k+1]-AB[k],f=norm(ps+AB[k]),p1=clamp(f,0,180),p2=clamp(f+w,0,180);if(p2-p1<2)continue;for(let i=0;i<m;i++){put(i,g.to(ROW[i],ex(p1,W[i])));put(2*m-1-i,g.to(ROW[i],ex(p2,W[i])))}b.pane(P,torso[k],4.4*Math.min(1,(p2-p1)/16),{strip:1});const pm=f+w*.5;if(pm>12&&pm<168)ln({at:g.to},[1,2,3,4,5,6].map(i=>[ROW[i],ex(pm,W[i])]),1.5,.72)}
  // soft shade under the arms and at the far edge
  ln({at:g.to},[.1,.3,.5,.72].map(t=>[t,g.cs>=0?-20:20]),16,.30*Math.abs(g.cs),1,5);
  // charge on the breast stays on the side we see
  {let f=norm(ps-90);const a=Math.abs(f),z=clamp((150-a)/30);if(z>.05){const ph=90+f*.34,s=Math.sin(ph*D)*z,C=g.to(.43,ex(ph,W[4])*.9);put8(star,C,[g.n[0]*s,g.n[1]*s],[g.d[0]*z,g.d[1]*z],3.4,{clean:1})}}
  // belt with studs that travel round
  const rb=wide(g.cs,g.sn,28,26,32);for(let i=0;i<9;i++){const o=ex(i*22.5,rb),sag=.016*Math.sin(i*22.5*D);put(i,g.to(.735+sag,o));put(17-i,g.to(.835+sag,o))}b.pane(P,belt,3.8,{strip:1,clean:1});for(let i=0;i<18;i++){const f=norm(ps+i*20);if(f>6&&f<174){const p=g.to(.785+.016*Math.sin(f*D),ex(f,rb));b.dot(p[0],p[1],1.7*Math.sqrt(Math.sin(f*D)),7,ink(.8))}}}
 function head(){const{hc,hr,hd,cs,sn}=g,ps=g.psi/D,K=34.5,at=(x,y)=>[hc[0]+(hr[0]*x+hd[0]*y)*K,hc[1]+(hr[1]*x+hd[1]*y)*K],as=Math.abs(sn),H=(y)=>wide(cs,sn,table(FR,y),table(BK,y),table(HWd,y)),T={at};
  const side2=(ys,wf,p1,p2,gl,w,o)=>{const m=ys.length;let any=0;for(let i=0;i<m;i++){const r=wf(ys[i]),a=typeof p1=='number'?p1:p1(ys[i]),c2=typeof p2=='number'?p2:p2(ys[i]);any=Math.max(any,Math.abs(ex(a,r)-ex(c2,r)));put(i,at(ex(a,r),ys[i]));put(2*m-1-i,at(ex(c2,r),ys[i]))}if(any>.09)b.pane(P,gl,w,{strip:1,...o});return any>.09};
  // plume, feather by feather
  {const pts=smooth(plu.map(p=>{const e=p[1]+26;/* it lies down on the ground, never through it */return[p[0],e>0?-26+18*(1-Math.exp(-e/18)):p[1]]}),3,0),n=19,wd=i=>{const u=i/3,k=Math.min(4,u|0);return lerp(PLUME[side][k][2],PLUME[side][k+1][2],u-k)*K},L=[],Rr=[];for(let i=0;i<=15;i++){const a=Math.max(0,i-1),z=Math.min(15,i+1),x=pts[2*z]-pts[2*a],y=pts[2*z+1]-pts[2*a+1],l=hyp(x,y)||1,w=wd(i);L.push([pts[2*i]-y/l*w,pts[2*i+1]+x/l*w]);Rr.push([pts[2*i]+y/l*w,pts[2*i+1]-x/l*w])}
   for(let f=0;f<5;f++){for(let i=0;i<4;i++){put(i,L[f*3+i]);put(7-i,Rr[f*3+i])}b.pane(P,pl[f],4,{strip:1});for(let i=0;i<4;i++)put(i,[pts[2*(f*3+i)],pts[2*(f*3+i)+1]]);b.line(P,4,1.6,0,4,ink(.7));for(let i=0;i<3;i++)for(const S of[L,Rr]){const o=[pts[2*(f*3+i)],pts[2*(f*3+i)+1]],e=S[f*3+i+1];put(0,o);put(1,[lerp(o[0],e[0],.8),lerp(o[1],e[1],.8)]);if(hyp(pts[2*(f*3+3)]-pts[2*f*3],pts[2*(f*3+3)+1]-pts[2*f*3+1])>14)b.line(P,2,1,0,4,ink(.5))}}}
  // mail hood
  side2([-.3,.2,.7,1.1,1.5,1.85,2.02],y=>wide(cs,sn,table([[-.3,.3],[.7,.5],[1.1,.74],[1.5,.82],[1.85,.7],[2.02,.35]],y),table([[-.3,.9],[.2,1.05],[1.1,1.15],[1.5,1.2],[1.85,1.08],[2.02,.6]],y),table([[-.3,.8],[.7,.9],[1.5,1.08],[1.85,1.0],[2.02,.5]],y)),0,180,hood,4.4);
  // face: only the part that looks our way
  const f0=norm(ps-90)+90,E=y=>lerp(table(EP,y),table(EF,y),as),fw=y=>wide(cs,sn,table(NOSE,y),.7,table(FW,y)),vis=(a,b0)=>[clamp(a,0,180),clamp(b0,0,180)];
  if(f0>-90&&f0<270&&side2(FY,fw,y=>clamp(f0-E(y),0,180),y=>clamp(f0+E(y),0,180),face,3.8)){
   const q=(a,y,r=.98)=>{const ph=f0+a;return at(ex(clamp(ph,0,180),fw(y))*r,y)},sf=a=>clamp(Math.sin((f0+a)*D)*3.2-.15),fl=(l,w,a,kind=4)=>{l.forEach((p,i)=>put(i,q(p[0],p[1])));b.line(P,l.length,w,0,kind,ink(a))},lk=(a,c2)=>lerp(a,c2,as),mir=cs>=0?1:-1;
   // shade under the helmet's edge and along the jaw
   for(const s of[-1,1])if(sf(s*lk(80,50))>.02)fl([[s*lk(78,52),-.4],[s*lk(76,54),.2],[s*lk(66,44),.8],[s*lk(40,24),1.1]],11,.26*sf(s*lk(80,50)),5);fl([0,1,2,3].map(i=>[lerp(Math.max(3,f0-62),Math.min(177,f0+62),i/3)-f0,-.42]),9,.34,5);
   for(const s of[-1,1]){const m=lk(42,25),h=lk(16,12.5),v=sf(s*m);if(v<.03)continue;const a=x=>s*(m+x*h);
    fl([[a(1.15),-.27],[a(.2),-.39],[a(-1.05),-.28]],2.7,.95*v);
    const ey=[[a(.9),-.01],[a(.1),-.10],[a(-.85),-.03],[a(.05),.05]];ey.forEach((p,i)=>put(i,q(p[0],p[1])));if(v>.3){const w=glassWhite;b.fan(P,w)}fl([[a(1.1),0],[a(.1),-.13],[a(-1),-.04]],1.9,.95*v);fl([[a(.8),.03],[a(0),.075],[a(-.8),.02]],1.1,.7*v);const e=q(a(-.12),-.025);b.dot(e[0],e[1],2.6*Math.sqrt(v),7,ink(v));
    fl([[a(.7),.16],[a(0),.2],[a(-.6),.17]],.9,.5*v)}
   // nose, mouth
   for(const s of[-1,1]){const v=sf(s*lk(10,8));fl([[s*lk(16,9),-.2],[s*lk(13,7),.05],[s*lk(17,13),.22],[s*lk(8,9),.33],[s*2,.35]],1.3,.75*v)}
   {const m=lk(36,21),l=[-1,-.5,0,.5,1].map(k=>[k*m,.575-.012*Math.abs(k)]);fl(l,1.9,.92);fl([[-m*.5,.70],[0,.72],[m*.5,.70]],1.1,.6)}
   if(!B){for(let i=-8;i<=8;i++){const a=i*lk(10,7),v=sf(a),t=Math.abs(i);if(v>.03)fl([[a,.64+(t<3?.12:0)-t*.022],[a*.97,.92],[a*.9,1.17-.012*t]],1.3,.75*v)}for(let i=-4;i<=4;i++)if(i){const v=sf(i*8);if(v>.03)fl([[i*lk(8,5),.42],[i*lk(9.5,6),.52]],1.3,.8*v)}}
   else for(const s of[-1,1]){const v=sf(s*lk(52,32));if(v>.03)fl([[s*lk(50,30),.3],[s*lk(56,34),.46],[s*lk(50,31),.62]],1,.5*v)}}
  // helmet: cheek pieces, dome, gilt circlet
  const YC=[-.46,-.3,-.05,.2,.45,.74],s0=norm(ps+180),e2=s0<=0?s0+360:s0;// left piece: from the face's edge back to 180
  {side2(YC,H,y=>clamp(e2-(180-E(y)),0,180),clamp(e2,0,180),cur[0],4.6);const f1=norm(ps-180);side2(YC,H,clamp(f1,0,180),y=>clamp(f1+(180-E(y)),0,180),cur[1],4.6)}
  side2([-1.36,-1.3,-1.16,-.95,-.7,-.4],H,0,180,dome,4.8);{const S=cs>=0?-1:1;ln(T,[[.3*S,-1.1],[.62*S,-.85],[.78*S,-.5],[.84*S,0]],12,.30*Math.abs(cs),1,5)}
  for(const a of[-55,0,55,125,180,235]){const f=norm(ps+a);if(f>8&&f<172)ln(T,[-1.28,-1.12,-.9,-.66].map(y=>[ex(f,H(y)),y]),1.4,.62*Math.sin(f*D))}
  const cy=f=>lerp(-.53,-.2,(1-Math.cos((f-ps)*D))/2)+.05*Math.sin(f*D);for(let i=0;i<9;i++){const f=i*22.5,y=cy(f);put(i,at(ex(f,H(y))*1.05,y-.13));put(17-i,at(ex(f,H(y))*1.05,y+.12))}b.pane(P,band,3.6,{strip:1,clean:1});for(let i=0;i<14;i++){const f=norm(ps+i*360/14);if(f>7&&f<173){const y=cy(f),p=at(ex(f,H(y))*1.05,y);b.dot(p[0],p[1],(i%2?1.5:2.7)*Math.sqrt(Math.sin(f*D)),7,ink(.78))}}}
 const glassWhite=glass([0,0,5,-3,10,0,5,3],'#fff6e4',{v:0,drift:0});
 return{side,move,again(){new_=1;front=false},get g(){return g},prep(){g=geo(J)},wings,capeInFront:()=>front,
  get turned(){return W0.p},get rolled(){return tuck>.5},far(bt){b=bt;const T=tuck>.5;/* rolled up: the thighs lie on the body, not under the skirt */arm('F');leg('F');if(!T)leg('N');put8(seat,[g.pel[0]+g.d[0]*7,g.pel[1]+g.d[1]*7],g.n,g.d,4.4);skirtDraw();body();if(T)leg('N');if(front)wings(b);head()},handF(bt){b=bt;fist('F')},sword(bt){b=bt;sword()},near(bt){b=bt;arm('N');fist('N')}}}
