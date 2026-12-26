// 15 COMPUTER WORLD: early 1980s, black space, people of glowing wire on a mirror grid. Raw WebGL2, nothing to download. Shapes: computer/mesh.js, movement: computer/rig.js.
import{qmul,qinv,bones,solids,wardrobe,settle,lying,REST,add,sub,nor,crs,dot,len,mix}from'./computer/rig.js';import{clamp,lerp,smooth}from'../body.js';import{glsl}from'./computer/shaders.js';import{fighter,world}from'./computer/mesh.js';import{sound}from'./computer/sound.js';
const{min,max,sin,cos,hypot,abs,sqrt,floor,PI,random}=Math,rr=(a,b)=>a+(b-a)*random(),F1=1142,NEAR=.25,FAR=260,YAW=.30;
const BLUE=[.08,.52,1],RED=[1,.155,.028],LIT=[[.50,.92,1],[1,.205,.045]],WHITE=[[.86,.97,1],[1,.60,.36]],STAFF=[[.22,.72,1],[1,.20,.040]],SIDE=['blue','red'];
export default async function(){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=16;
 const G=canvas.getContext('webgl2',{antialias:false,alpha:false,depth:false,powerPreference:'high-performance',preserveDrawingBuffer:true});if(!G)throw Error('no WebGL2');
 const hdr=!!G.getExtension('EXT_color_buffer_float'),FMT=hdr?G.R11F_G11F_B10F:G.RGBA8;
 const progs={};for(const[k,src]of Object.entries(glsl())){const p=G.createProgram(),sh=[G.VERTEX_SHADER,G.FRAGMENT_SHADER].map((t,i)=>{const s=G.createShader(t);G.shaderSource(s,'#version 300 es\nprecision highp float;precision highp int;\n'+src[i]);G.compileShader(s);G.attachShader(p,s);return s});G.linkProgram(p);progs[k]={p,sh}}
 for(const k in progs){const o=progs[k];if(!G.getProgramParameter(o.p,G.LINK_STATUS))throw Error(k+': '+o.sh.map(s=>G.getShaderInfoLog(s)).join('')+G.getProgramInfoLog(o.p));o.sh.forEach(s=>G.deleteShader(s));const u=o.u={},n=G.getProgramParameter(o.p,G.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=G.getActiveUniform(o.p,i);u[a.name.replace('[0]','')]=[G.getUniformLocation(o.p,a.name),a.type]}}
 let P;const use=(k,o)=>{P=progs[k];G.useProgram(P.p);set(o)},set=o=>{for(const k in o){const u=P.u[k];if(!u)continue;const[l,t]=u,v=o[k];switch(t){case G.FLOAT:v.length?G.uniform1fv(l,v):G.uniform1f(l,v);break;case G.FLOAT_VEC2:G.uniform2fv(l,v);break;case G.FLOAT_VEC3:G.uniform3fv(l,v);break;case G.FLOAT_VEC4:G.uniform4fv(l,v);break;case G.FLOAT_MAT4:G.uniformMatrix4fv(l,false,v);break;default:G.uniform1i(l,v)}}};
 const bind=(n,t)=>{G.activeTexture(G.TEXTURE0+n);G.bindTexture(G.TEXTURE_2D,t)},mkT=(w,h,F)=>{const t=G.createTexture();bind(7,t);G.texStorage2D(G.TEXTURE_2D,1,F,w,h);for(const[a,b]of[[G.TEXTURE_MIN_FILTER,G.LINEAR],[G.TEXTURE_MAG_FILTER,G.LINEAR],[G.TEXTURE_WRAP_S,G.CLAMP_TO_EDGE],[G.TEXTURE_WRAP_T,G.CLAMP_TO_EDGE]])G.texParameteri(G.TEXTURE_2D,a,b);return t};
 const target=(w,h)=>{const t=mkT(w,h,FMT),f=G.createFramebuffer();G.bindFramebuffer(G.FRAMEBUFFER,f);G.framebufferTexture2D(G.FRAMEBUFFER,G.COLOR_ATTACHMENT0,G.TEXTURE_2D,t,0);return{t,f,w,h,free(){G.deleteTexture(t);G.deleteFramebuffer(f)}}};
 const empty=G.createVertexArray(),go=(f,w,h)=>{G.bindFramebuffer(G.FRAMEBUFFER,f);G.viewport(0,0,w,h)},full=()=>{G.bindVertexArray(empty);G.drawArrays(G.TRIANGLES,0,3)};
 const vbo=(d,u=G.STATIC_DRAW)=>{const b=G.createBuffer();G.bindBuffer(G.ARRAY_BUFFER,b);G.bufferData(G.ARRAY_BUFFER,d,u);return b},vao=(b,st,at,dv)=>{const a=G.createVertexArray();G.bindVertexArray(a);G.bindBuffer(G.ARRAY_BUFFER,b);for(const[l,n,of]of at){G.enableVertexAttribArray(l);G.vertexAttribPointer(l,n,G.FLOAT,false,st*4,of*4);if(dv)G.vertexAttribDivisor(l,1)}G.bindVertexArray(null);return a};
 const up=m=>({l:vao(vbo(m.l),22,[[0,4,0],[1,4,4],[2,3,8],[3,3,11],[4,4,14],[5,4,18]],1),nl:m.l.length/22,f:vao(vbo(m.f),10,[[0,4,0],[1,4,4],[2,2,8]]),nf:m.f.length/10}),men=[up(fighter(true)),up(fighter(false))],far=up(world(YAW));
 const ML=2600,dl=new Float32Array(ML*12),dlb=vbo(dl,G.DYNAMIC_DRAW),dla=vao(dlb,12,[[0,4,0],[1,4,4],[2,4,8]],1),MF=1200,df=new Float32Array(MF*6),dfb=vbo(df,G.DYNAMIC_DRAW),dfa=vao(dfb,6,[[0,3,0],[1,3,3]]);let nl=0,nf=0;
 const ln=(a,b,c,w,i,j=i)=>{if(nl<ML&&(i>.004||j>.004)){const o=nl++*12;dl[o]=a[0];dl[o+1]=a[1];dl[o+2]=a[2];dl[o+3]=i;dl[o+4]=b[0];dl[o+5]=b[1];dl[o+6]=b[2];dl[o+7]=j;dl[o+8]=c[0];dl[o+9]=c[1];dl[o+10]=c[2];dl[o+11]=w}},tri=(a,b,c,col,k)=>{for(const p of[a,b,c]){const o=nf++*6;df[o]=p[0];df[o+1]=p[1];df[o+2]=p[2];df[o+3]=col[0]*k;df[o+4]=col[1]*k;df[o+5]=col[2]*k}};
 // --- picture-size targets
 let W=0,H=0,T=null,want=1,Q=1;function size(w,h){if(T)for(const x of[T.ms,T.col,...T.b])x.free();W=w;H=h;Q=want*min(1,sqrt(1600*900/(w*h)));const a=max(8,Math.round(W*Q)),b=max(8,Math.round(H*Q));T={w:a,h:b,b:[]};
  const f=G.createFramebuffer(),c=G.createRenderbuffer(),d=G.createRenderbuffer(),n=min(2,G.getParameter(G.MAX_SAMPLES));G.bindRenderbuffer(G.RENDERBUFFER,c);G.renderbufferStorageMultisample(G.RENDERBUFFER,n,FMT,a,b);G.bindRenderbuffer(G.RENDERBUFFER,d);G.renderbufferStorageMultisample(G.RENDERBUFFER,n,G.DEPTH_COMPONENT24,a,b);G.bindFramebuffer(G.FRAMEBUFFER,f);G.framebufferRenderbuffer(G.FRAMEBUFFER,G.COLOR_ATTACHMENT0,G.RENDERBUFFER,c);G.framebufferRenderbuffer(G.FRAMEBUFFER,G.DEPTH_ATTACHMENT,G.RENDERBUFFER,d);
  T.ms={f,free(){G.deleteFramebuffer(f);G.deleteRenderbuffer(c);G.deleteRenderbuffer(d)}};T.col=target(a,b);let x=a>>1,y=b>>1;for(let i=0;i<5;i++){T.b.push(target(max(2,x),max(2,y)));x>>=1;y>>=1}}
 // --- state
 const rig={blue:{},red:{}},wear={blue:wardrobe(true),red:wardrobe(false)},other={blue:'red',red:'blue'},O4=[new Float32Array(64),new Float32Array(64)];
 let last=null,fresh=1,simT=0,clock=0,slowNow=1,shards=[],rings=[],puls=[],tiles=[],ghosts=[],gl0={blue:null,red:null},core=null,grind=null,slip=null,jolt={blue:0,red:0},imp={p:[0,1.5,0],v:0},spin=0,slow=[],born=0,calm=0;
 const reset=()=>{fresh=1;last=null;shards=[];rings=[];puls=[];tiles=[];ghosts=[];gl0={blue:null,red:null};core=grind=slip=null;jolt={blue:0,red:0};imp.v=0};
 function live(S){const d=last?S.t-last.t:0,still=S.st=='miss'||S.st=='ko'||S.st=='end'||S.st=='won';let dt=fresh?1/60:still?S.dt:max(d>0&&d<.3?d:0,(S.st=='start'?.6:.3)*S.dt);dt=min(dt,1/24);simT+=dt;
  for(const s of SIDE){const j=settle(S.pose,s),o=rig[s];if(last&&!fresh){const m=sub(S.pose[s].pelvis,last[s]);if(len(m)>.34)for(const w of wear[s])w.shift(m)}if(fresh)o.m=null;const Pq=o.Pq,fl=o.flip??0;bones(j,S.pose[other[s]],o,fresh?1:dt);o.flip=j.q.flip;
   const df=abs(j.q.flip-fl);if(!fresh&&df>2&&df<60){const q=qmul(o.Pq,qinv(Pq)),k=clamp((df-2)/9)*.25;for(const w of wear[s])w.carry(q,o.pel,k)}
   const a=solids(o,1);for(const w of wear[s]){if(fresh)w.live=0;for(let k=fresh?7:1;k--;)w.step(o,a,fresh?1/60:dt,simT)}
   // the staff leaves a copy of itself every so many centimetres of a fast swing
   const w=o.w,A=add(w.butt,w.dir,.36),B=w.tip,g=gl0[s];if(g&&!fresh){const v=len(sub(B,g.b));if(v>1.2)g.d=0;else{const speed=v/max(dt,1e-3);let q=g.d+v;const st=.17;if(speed>3.4&&S.st!='end'){let k=0;while(q>=st&&k++<8){q-=st;const u=v>0?1-q/v:1;const a=mix(g.a,A,u),b=mix(g.b,B,u);ghosts.push({s,a,b,p:g.l||g.b,age:0});g.l=b}}else{q=min(q,st*.99);g.l=null}g.d=q}g.a=A;g.b=B}else gl0[s]={a:A,b:B,d:0,l:null}}
  for(const g of ghosts)g.age+=dt;ghosts=ghosts.filter(g=>g.age<.2);if(ghosts.length>60)ghosts.splice(0,ghosts.length-60);
  last={t:S.t,blue:[...S.pose.blue.pelvis],red:[...S.pose.red.pelvis]};fresh=0;return dt}
 // --- loose bits
 function shard(p,v,l,c,o={}){if(shards.length<220)shards.push({p:[...p],v,l,a:0,c,n:random()<.55?3:4,s:rr(.018,.055),q:rr(0,6.3),w:rr(-9,9),t:rr(0,6.3),tw:rr(-7,7),...o})}
 function burst(c,n,pw,col,k=1){for(let i=0;i<n;i++){const a=rr(0,6.283),v=(.8+4.6*random()**1.6)*(.55+.5*pw)*k,x=cos(a),q=col??(abs(x)<.28?2:x<0?0:1);shard(add(c,[x*.05,sin(a)*.05,0]),[x*v,sin(a)*v*.85+.5,rr(-1,1)*v*.45],rr(.22,.62),q,{s:rr(.016,.05)*(.8+.4*pw),line:i%3==0?1:0})}}
 const CC=[BLUE,RED,[.85,.95,1]],tile=(x,z,who,k=1)=>{const X=(floor(x/.5)+.5)*.5,Z=(floor(z/.5)+.5)*.5,o=tiles.find(t=>t.x==X&&t.z==Z);if(o){o.a=0;o.k=max(k,o.k*(1-o.a/.5));o.who=who}else{tiles.unshift({x:X,z:Z,a:0,k,who});tiles.length=min(tiles.length,12)}},pulse=(x,z,k)=>{puls.unshift({x,z,a:0,k});puls.length=min(puls.length,4)};
 function tick(dt){clock+=dt;spin+=dt;const h=dt*slowNow;imp.v*=Math.exp(-h*8);if(imp.v<.004)imp.v=0;for(const s of SIDE)jolt[s]=max(0,jolt[s]-h*3.6);for(const t of tiles)t.a+=h;tiles=tiles.filter(t=>t.a<.55);for(const p of puls)p.a+=h;puls=puls.filter(p=>p.a<.85);for(const r of rings)r.a+=h;rings=rings.filter(r=>r.a<r.l);if(core&&(core.a+=h)>.16)core=null;
  shards=shards.filter(q=>{q.a+=h;if(q.a>q.l)return 0;const k=Math.exp(-h*3.2);for(let i=0;i<3;i++){q.v[i]*=k;q.p[i]+=q.v[i]*h}q.v[1]-=2.6*h;q.q+=q.w*h;q.t+=q.tw*h;if(q.p[1]<.02){q.p[1]=.02;q.v[1]*=-.4}return 1})}
 // --- camera: a low glide round the fight; the lens is shifted so that the weapons meet where the game says
 const m4=(a,b,c,d)=>new Float32Array([a[0],b[0],c[0],d[0],a[1],b[1],c[1],d[1],a[2],b[2],c[2],d[2],a[3],b[3],c[3],d[3]]);
 function camera(S){const v=S.view,m=v.m,t=S.real,c=S.calm?.12:1,yaw=YAW+c*(.25*sin(t*.47+.4)+.05*sin(t*1.13)),ey=.52+c*(.13*sin(t*.36+1)+.02*sin(t*1.4)),rol=c*.020*sin(t*.41+1.9),D=F1/S.k.s,sn=sin(yaw),cs=cos(yaw),fo=S.focus,f=F1*m*Q,px=(S.focusPx[0]*m+v.ox)*Q,py=(S.focusPx[1]*m+v.oy)*Q,eye=[fo[0]+sn*D,ey,fo[2]+cs*D],cR=[cs,0,-sn],cF=[-sn,0,-cs],w=T.w,h=T.h,hy=py+f/D*(fo[1]-ey),r=(v,k)=>[v[0]*k,v[1]*k,v[2]*k,-dot(v,eye)*k];
  // rows in pixels from the hit point (y down), turned by the roll, then to clip space
  const Z=r(cF,1),X0=r(cR,f),Y0=r([0,-1,0],f).map((q,i)=>q+(hy-py)*Z[i]),cr=cos(rol),sr=sin(rol),X1=X0.map((q,i)=>q*cr+Y0[i]*sr),Y1=X0.map((q,i)=>-q*sr+Y0[i]*cr),X=X1.map((q,i)=>q*2/w+(2*px/w-1)*Z[i]),Y=Y1.map((q,i)=>-q*2/h+(1-2*py/h)*Z[i]),a=(FAR+NEAR)/(FAR-NEAR),b=-2*FAR*NEAR/(FAR-NEAR);
  return{VP:m4(X,Y,Z.map((q,i)=>q*a+(i==3?b:0)),Z),eye,cR,cF,cam:[px,hy,f,D],rol:[cr,-sr],foc:[px,py],yaw}}
 // --- one picture
 const fQ=new Float32Array(64),fO=new Float32Array(64),fR=new Float32Array(48);for(let i=0;i<16;i++){fQ[i*4+3]=1;fO[i*4+3]=1}
 function build(S,C){nl=nf=0;const up=[0,1,0],R=C.cR;
  // ribbons: lit rims, faint rungs
  SIDE.forEach((s,i)=>{const col=i?RED:BLUE;for(const w of wear[s]){const p=w.p,nv=w.nv,at=(k,j)=>{const o=(j*3+k)*3;return[p[o],p[o+1],p[o+2]]};let a=at(0,0),b=at(2,0),m=at(1,0);ln(a,b,col,1.6,.8);for(let j=1;j<nv;j++){const f=1-(j-.5)/(nv-1)*.55,a1=at(0,j),b1=at(2,j),m1=at(1,j);const n=nor(crs(sub(b,a),sub(a1,a))),v=nor(sub(C.eye,a)),k=.022+.055*(1-abs(dot(n,v)))+.02*abs(n[1]);tri(a,m,m1,col,k*f);tri(a,m1,a1,col,k*f);tri(m,b,b1,col,k*f);tri(m,b1,m1,col,k*f);
    ln(a,a1,col,2.3,1.1*f);ln(b,b1,col,2.3,1.1*f);if(j==nv-1)ln(a1,b1,col,1.8,.7);else{ln(a1,m1,col,1.1,.36*f);ln(m1,b1,col,1.1,.36*f)}ln(j%2?a:b,j%2?b1:a1,col,1,.20*f);a=a1;b=b1;m=m1}}});const n0=nl;
  // ghosts of the staffs
  for(const g of ghosts){const i=g.s=='red'?1:0,k=(1-g.age/.2)**1.7,c=STAFF[i];ln(g.a,g.b,c,2.3,.10*k,.95*k);ln(g.p,g.b,c,1.7,.75*k);const h=.026,t=g.b,q=[[h,0,0],[0,h,0],[-h,0,0],[0,-h,0]].map(d=>add(t,d));for(let e=0;e<4;e++)ln(q[e],q[(e+1)%4],LIT[i],1.4,.7*k)}
  // rings of light round the hit: many-sided, broken, opening in steps
  const F=C.cF,pt=(c,a,r,z=0)=>add(add(add(c,R,cos(a)*r),up,sin(a)*r),F,z);
  for(const r of rings){if(r.a<0)continue;const u=r.a/r.l,e=1-(1-u)**2.4,rad=r.r0+(r.r1-r.r0)*floor(e*14+.999)/14,k=r.k*(1-u)**1.5;for(let i=0;i<r.n;i++){if(r.gap&&((i*7+r.sd)%5<r.gap))continue;const a=(i+r.o)/r.n*2*PI,b=(i+1+r.o)/r.n*2*PI,x=cos((a+b)/2),c=abs(x)<.2?CC[2]:x<0?LIT[0]:LIT[1];ln(pt(r.c,a,rad,.2),pt(r.c,b,rad,.2),c,r.w,k);if(r.t)ln(pt(r.c,a,rad,.2),pt(r.c,a,rad+r.t,.2),c,1.2,k*.8,0)}}
  for(const q of shards){const f=1-q.a/q.l,k=min(1,f*1.7)**1.3,c=q.c==2?CC[2]:LIT[q.c];if(q.line){const v=q.v,l=.022;ln(q.p,add(q.p,v,-l),c,1.8,1.1*k,.05*k);continue}const ct=cos(q.t),n=q.n,s=q.s*(.6+.4*f);let a=null,a0=null;for(let i=0;i<n;i++){const g=q.q+i/n*2*PI,x=cos(g)*s*1.15,y=sin(g)*s*1.15,p=add(add(add(q.p,R,x),up,y*ct),F,y*sin(q.t));if(a)ln(a,p,c,1.5,.95*k);else a0=p;a=p}ln(a,a0,c,1.5,.95*k)}
  const n1=nl;if(core){const k=(1-core.a/.16)**1.4;for(let i=0;i<8;i++){const a=i*PI/4+core.r,r=(i%2?.13:.26)*core.p*(1+core.a*3);ln(core.c,pt(core.c,a,r),CC[2],2.3,1.15*k,0)}}return[n0,n1,nl]}
 function men_(M,line){SIDE.forEach((s,i)=>{const o=rig[s],q=O4[i];for(let b=0;b<16;b++){q[b*4]=o.O[b*3];q[b*4+1]=o.O[b*3+1];q[b*4+2]=o.O[b*3+2];q[b*4+3]=1}set({Q:o.Q,O:q,R:REST,cA:i?RED:BLUE,cL:LIT[i],cW:WHITE[i],jlt:[jolt[s]>0&&!calm?.16*jolt[s]:0,floor(jolt[s]*9),0,0]});const m=men[i];G.bindVertexArray(line?m.l:m.f);if(line)G.drawArraysInstanced(G.TRIANGLE_STRIP,0,4,m.nl);else G.drawArrays(G.TRIANGLES,0,m.nf)})}
 const frameQ=(x,y,z)=>{const t=x[0]+y[1]+z[2];if(t>0){const s=sqrt(t+1)*2;return[(y[2]-z[1])/s,(z[0]-x[2])/s,(x[1]-y[0])/s,s/4]}const s=sqrt(max(1e-6,1+z[2]-x[0]-y[1]))*2;return[(z[0]+x[2])/s,(z[1]+y[2])/s,s/4,(x[1]-y[0])/s]};
 const wq=(ax,a)=>{const n=nor(ax),s=sin(a/2);return[n[0]*s,n[1]*s,n[2]*s,cos(a/2)]};let shown=0;
 function frame(S){if(!T||W!=canvas.width||H!=canvas.height)size(canvas.width,canvas.height);calm=S.calm;const dt=live(S);slowNow=S.dt>0?clamp(dt/S.dt,.3,1):1;sound.seen?.();
  if(grind&&S.t>=grind.t0-.01&&S.t<grind.t1&&S.dt>0){if(random()<.65)burst(S.focus,2,.4,undefined,.8);imp.v=max(imp.v,.35);imp.p=[...S.focus]}
  if(slip&&S.dt>0){slip.l-=dt;const o=rig[slip.s],i=slip.s=='red'?1:0;for(const K of['N','F']){const a=o['ankle'+K];if(a[1]<.25){tile(a[0],a[2],i,.8);if(random()<.7)shard([a[0],.03,a[2]],[rr(-.6,.6),rr(.5,1.7),rr(-.7,.7)],rr(.15,.35),i,{s:rr(.012,.03)})}}if(slip.l<=0)slip=null}
  const C=camera(S),px=S.view.m*Q*sqrt(clamp(S.k.s/255,.7,1.25)),px0=S.view.m*Q,w=[rig.blue.w,rig.red.w].map(w=>add(w.grip,w.dir,.5));
  const lP=[...w[0],...w[1],...imp.p],lC=[...STAFF[0].map(c=>c*.055),...STAFF[1].map(c=>c*.055),...[.9,.95,1].map(c=>c*.13*imp.v)];
  // the far shapes: sphere follows the camera half way, so that it stays behind the fight
  {const az=lerp(YAW,C.yaw,.62),c=[1.6-sin(az)*128,33,-cos(az)*128],t=S.real;fQ.set(qmul(wq([.25,0,1],.32),wq([0,1,0],t*.11)),4);fO.set([...c,30],4);{const n=nor(sub(C.eye,c)),x=nor(crs([0,1,0],n)),y=crs(n,x),d=len(sub(C.eye,c));fQ.set(frameQ(x,y,n),8);fO.set([...c,30/sqrt(1-(30/d)**2)],8)}
   const a3=-.33-YAW,a4=.47-YAW;fQ.set(qmul(wq([1,0,.4],.4),wq([0,1,0],t*.35)),12);fO.set([1.6+sin(a3)*70,29+sin(t*.4),-cos(a3)*70,2.6],12);fQ.set(qmul(wq([1,0,-.6],.7),wq([0,1,0],-t*.28)),16);fO.set([1.6+sin(a4)*66,27+sin(t*.33+2),-cos(a4)*66,2.3],16)}
  const U={VP:C.VP,eye:C.eye,res:[T.w,T.h],px,lP,lC,rt:S.real*(S.calm?.03:.06),cR:C.cR,mid:[fO[4],fO[5],fO[6]]},FAR_={Q:fQ,O:fO,R:fR,cA:[.09,.42,.80],cL:[.86,.20,.075],wor:1,jlt:[0,0,0,0]};
  const[n0,n1,n2]=build(S,C);G.bindBuffer(G.ARRAY_BUFFER,dlb);G.bufferSubData(G.ARRAY_BUFFER,0,dl,0,nl*12);G.bindBuffer(G.ARRAY_BUFFER,dfb);G.bufferSubData(G.ARRAY_BUFFER,0,df,0,nf*6);
  const lines=(from,n)=>{if(n<=0)return;G.bindVertexArray(dla);G.bindBuffer(G.ARRAY_BUFFER,dlb);for(let i=0;i<3;i++)G.vertexAttribPointer(i,4,G.FLOAT,false,48,from*48+i*16);G.drawArraysInstanced(G.TRIANGLE_STRIP,0,4,n)};
  go(T.ms.f,T.w,T.h);G.disable(G.BLEND);G.enable(G.DEPTH_TEST);G.depthFunc(G.LEQUAL);G.depthMask(true);G.clearColor(0,0,0,1);G.clear(G.COLOR_BUFFER_BIT|G.DEPTH_BUFFER_BIT);
  const pass=mir=>{const V={...U,mir};
   use('face',{...V,...FAR_});G.bindVertexArray(far.f);G.drawArrays(G.TRIANGLES,0,far.nf);
   use('line',{...V,...FAR_,gain:1,wide:1,px:px0});G.depthMask(false);G.enable(G.BLEND);G.blendEquation(G.MAX);G.blendFunc(G.ONE,G.ONE);G.bindVertexArray(far.l);G.drawArraysInstanced(G.TRIANGLE_STRIP,0,4,far.nl);
   G.disable(G.BLEND);G.depthMask(true);G.clear(G.DEPTH_BUFFER_BIT);G.enable(G.POLYGON_OFFSET_FILL);G.polygonOffset(1,2);use('face',{...V,wor:0});men_(mir,0);use('dface',V);G.bindVertexArray(dfa);G.drawArrays(G.TRIANGLES,0,nf);G.disable(G.POLYGON_OFFSET_FILL);
   G.depthMask(false);G.enable(G.BLEND);use('line',{...V,wor:0,gain:1,wide:1});men_(mir,1);if(mir>0){G.depthFunc(G.GREATER);set({gain:.055});men_(mir,1);G.depthFunc(G.LEQUAL)}
   use('dline',{...V,gain:1,bias:.0006});lines(0,n0);G.blendEquation(G.FUNC_ADD);set({bias:0});lines(n0,n1-n0);G.depthMask(true)};
  pass(-1);
  // the floor lies over its own mirror picture
  G.disable(G.DEPTH_TEST);const ta=new Float32Array(48),tc=new Float32Array(36),pu=new Float32Array(16);tiles.forEach((t,i)=>{const u=t.a/.55;ta.set([t.x,t.z,t.k*(1-u)**1.6,1-floor(u*5)/5],i*4);tc.set(t.who?RED:BLUE,i*3)});puls.forEach((p,i)=>pu.set([p.x,p.z,.3+p.a*9.5,p.k*(1-p.a/.85)**1.5],i*4));
  use('floor',{...U,nt:tiles.length,np:puls.length,px:px0,rol:C.rol,foc:C.foc,camR:C.cR,camF:C.cF,cam:C.cam,tiles:ta,tcol:tc,puls:pu,lP:[rig.blue.pel[0],0,.0,rig.red.pel[0],0,0],cA:BLUE,cB:RED,time:S.real*(S.calm?.4:1)%4096}),G.enable(G.SCISSOR_TEST),G.scissor(0,0,T.w,clamp(Math.ceil(T.h-C.cam[1]+abs(C.rol[1])*T.w+3),0,T.h)),full(),G.disable(G.SCISSOR_TEST);
  G.enable(G.DEPTH_TEST);G.clear(G.DEPTH_BUFFER_BIT);pass(1);G.disable(G.DEPTH_TEST);if(n2>n1){use('dline',{...U,mir:1,gain:1,bias:0});lines(n1,n2-n1)}G.disable(G.BLEND);
  G.bindFramebuffer(G.READ_FRAMEBUFFER,T.ms.f);G.bindFramebuffer(G.DRAW_FRAMEBUFFER,T.col.f);G.blitFramebuffer(0,0,T.w,T.h,0,0,T.w,T.h,G.COLOR_BUFFER_BIT,G.NEAREST);G.invalidateFramebuffer(G.READ_FRAMEBUFFER,[G.COLOR_ATTACHMENT0,G.DEPTH_ATTACHMENT]);
  // glow
  {let src=T.col;for(const b of T.b){go(b.f,b.w,b.h);bind(0,src.t);use('down',{t:0,pxl:[1/src.w,1/src.h]});full();src=b}G.enable(G.BLEND);G.blendFunc(G.ONE,G.ONE);for(let i=3;i>=0;i--){const b=T.b[i],s=T.b[i+1];go(b.f,b.w,b.h);bind(0,s.t);use('up',{t:0,pxl:[1/s.w,1/s.h],k:.86});full()}G.disable(G.BLEND)}
  go(null,W,H);bind(0,T.col.t);bind(1,T.b[0].t);use('final',{t:0,g:1,res:[W,H],rows:max(3,Math.round(3*S.view.m)),seed:floor(S.real*24)%89*1.7,amt:.50});full();shown=1;
  if(S.dt>0&&S.st=='fight'&&++born>30){slow.push(S.dt);if(slow.length>=90){slow.sort((a,b)=>a-b);const d=slow[45];slow=[];if(d>.0215&&want>.65)want-=.14}}}
 // --- way in
 let wt=null;function into(g,from,to,u,S){if(u<=0){g.drawImage(from,0,0);return}if(u>=1&&shown){g.drawImage(to,0,0);return}
  if(!wt||wt.w!=W||wt.h!=H){if(wt){G.deleteTexture(wt.a);G.deleteTexture(wt.b)}wt={a:mkT(W,H,G.RGBA8),b:mkT(W,H,G.RGB8),w:W,h:H}}G.disable(G.BLEND);G.disable(G.DEPTH_TEST);go(null,W,H);
  // the canvas holds a clean new picture only if it was drawn since the last call
  if(shown){bind(1,wt.b);G.copyTexSubImage2D(G.TEXTURE_2D,0,0,0,0,0,W,H);shown=0}bind(0,wt.a);G.texSubImage2D(G.TEXTURE_2D,0,0,0,G.RGBA,G.UNSIGNED_BYTE,from);use('wipe',{from_:0,to_:1,res:[W,H],hit:S.px,t:u,m:S.view.m,sd:seed});full();g.drawImage(canvas,0,0)}
 let seed=1;
 const api={canvas,time:.5,size,frame,into,tick,sound,heart:null,
  enter(){reset();seed=random()*40;if(want!=1&&W&&T.w!=Math.round(W*want*min(1,sqrt(1600*900/(W*H)))))size(W,H)},
  warm:(n=>S=>{if(fresh)n=0;if(n++%2==0)live({...S,dt:1/30})})(0),
  hit(h,S){const c=[h.c[0],h.c[1],0],p=h.power;burst(c,14+22*p|0,p);core={c,a:0,p:.6+.6*p,r:rr(-.2,.2)};imp={p:c,v:.5+.5*p};
   [[.03,.13,8,1.15,.20,0],[.06,.26,8,1.05,.27,.05],[.10,.44,8,.9,.34,.06],[.16,.68,12,.7,.42,0],[.22,.98,14,.45,.5,0]].forEach(([a,b,n,k,l,t],i)=>rings.push({c,r0:a,r1:b*(.6+.5*p),n,k:k*(.6+.4*p),l,t,a:-i*.012,o:i*.13+rr(0,.1),w:2-.1*i,gap:i>2?2:i>1?1:0,sd:random()*5|0}));if(rings.length>14)rings.splice(0,rings.length-14);
   pulse(c[0],0,.5+.6*p);grind=h.grind?{t0:h.t,t1:h.t+h.hold}:null},
  event(e,p){const j=p[e.s],i=e.s=='red'?1:0;if(!j)return;const k=e.k;if(k=='step'){const a=j.ankleF[1]<j.ankleN[1]?j.toeF:j.toeN;tile(a[0],a[2],i,.75+.25*e.v)}
   if(k=='land'){for(const a of[j.toeF,j.toeN])tile(a[0],a[2],i,1.3);pulse(j.pelvis[0],0,.55);for(let n=0;n<8;n++)shard([j.pelvis[0]+rr(-.3,.3),.03,rr(-.2,.2)],[rr(-1.6,1.6),rr(.8,2.2),rr(-.8,.8)],rr(.2,.4),i,{s:rr(.014,.03)})}
   if(k=='slide')slip={s:e.s,l:max(.25,e.d||.3)};
   if(k=='fall'){for(let n=0;n<6;n++){const a=mix(j.head,j.ankleF,n/5);tile(a[0],a[2],i,1.3)}pulse(j.pelvis[0],0,1);jolt[e.s]=.8;for(let n=0;n<22;n++){const a=mix(j.head,j.ankleF,random());shard([a[0],.04,rr(-.2,.2)],[rr(-1.8,1.8),rr(.8,2.8),rr(-1,1)],rr(.25,.55),i)}}
   if(k=='drop'){const a=lying(j).weapon.grip;tile(a[0],a[2],i,1);for(let n=0;n<10;n++)shard([a[0]+rr(-.4,.4),.04,a[2]],[rr(-1,1),rr(.8,2),rr(-.6,.6)],rr(.2,.4),i,{s:rr(.014,.03)})}
   if(k=='hurt'||k=='thud'){jolt[e.s]=k=='hurt'?1:.75*e.v;burst(j.chest,k=='hurt'?26:14,.7,i)}if(k=='catch')burst(j.weapon.grip,8,.4,i,.6)},gl:G,dbg:{rig,wear,T:()=>T}};
 // --- hearts: hollow wire hearts that sway slowly, all three together, so that they are always the same width; a lost one comes apart into its lines
 {const out=[];for(let i=0;i<16;i++){const a=i/16*2*PI,x=16*sin(a)**3,y=13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a);out.push([x/17,-(y+2.2+(i?0:1.3))/16])}
  const lay=[[0,1],[.30,.74],[.44,.36]],seg=[],P=(i,l,s)=>{const[z,k]=lay[l],o=out[i%16];return[o[0]*k,o[1]*k-.02*(1-k),z*s]};
  for(let i=0;i<16;i++){seg.push([P(i,0,1),P(i+1,0,1),0]);for(const s of[1,-1]){seg.push([P(i,1,s),P(i+1,1,s),s]);if(i%2==0){seg.push([P(i,0,s),P(i,1,s),s],[P(i,1,s),P(i,2,s),s]);seg.push([P(i,2,s),P(i+2,2,s),s])}}}
  let sd=3;const rn=()=>(sd=sd*16807%2147483647)/2147483647;for(const q of seg)q.push(rn()*2-1,rn()*2-1,rn()*8-4);
  api.heart=(g,x,y,r,on,lost,n)=>{const a=(calm?.3:.6)*sin(clock*.9),c=cos(a),s=sin(a),Rr=r*1.08,br=lost>=0?lost:on?0:1;g.save();g.translate(x,y);g.lineCap='round';
   g.beginPath();out.forEach((p,i)=>g[i?'lineTo':'moveTo'](p[0]*c*Rr*1.06,p[1]*Rr*1.06));g.closePath();g.fillStyle='rgba(2,8,18,.72)';g.fill();
   if(br>=1||lost>=0){g.beginPath();out.forEach((p,i)=>g[i?'lineTo':'moveTo'](p[0]*c*Rr,p[1]*Rr));g.closePath();g.strokeStyle='#04101e';g.lineWidth=5;g.stroke();g.strokeStyle='#5f9dc6';g.lineWidth=2.4;g.setLineDash([5,3.6]);g.stroke();g.setLineDash([])}
   if(br<1){const L=[[],[],[]],f=br;for(const[p,q,sg,u,v,w]of seg){const T=p=>[p[0]*c+p[2]*s,p[1],-p[0]*s+p[2]*c];let A=T(p),B=T(q);const front=sg==0?1:(sg*c)>-.05?2:0;if(f>0){const mx=(A[0]+B[0])/2,my=(A[1]+B[1])/2,e=f*(2-f),dx=mx*e*1.1+u*e*.8,dy=my*e*1.0+v*e*.6+f*f*1.3,k=w*f,ck=cos(k),sk=sin(k),m=(P)=>{const X=P[0]-mx,Y=P[1]-my;return[mx+dx+X*ck-Y*sk,my+dy+X*sk+Y*ck]};A=m(A);B=m(B)}L[front].push(A,B)}
    const st=(l,col,w,al)=>{g.beginPath();for(let i=0;i<l.length;i+=2){g.moveTo(l[i][0]*Rr,l[i][1]*Rr);g.lineTo(l[i+1][0]*Rr,l[i+1][1]*Rr)}g.strokeStyle=col;g.lineWidth=w;g.globalAlpha=al*(1-br);g.stroke()};st(L[0],'#0f5fae',1,.5);st(L[2],'#1477ff',3.4,.22);st(L[1],'#0a6cff',8,.22);st(L[1],'#1b8bff',4.6,.5);st(L[2],'#4db4ff',1.25,.95);st(L[1],'#c4ecff',2.1,1)}g.restore()}}
 return api}
