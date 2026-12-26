// 10 ROOFTOP: night rain, wet roof, neon city out of focus. Raw WebGL2. Bodies are baked (tools/bake-rooftop.mjs), everything that moves is live (rooftop/rig.js).
import{qmul,qinv,bones,solids,wardrobe,REST,add,sub,nor,crs,dot,len,mix}from'./rooftop/rig.js';import{clamp,lerp,smooth}from'../body.js';import{glsl}from'./rooftop/shaders.js';import{sound}from'./rooftop/sound.js';
const{min,max,sin,cos,hypot,abs,sqrt,floor,PI,random}=Math,rr=(a,b)=>a+(b-a)*random(),F1=1109,NEAR=.3,FAR=70;
export default async function(){
 const base=new URL('./rooftop/',import.meta.url),canvas=document.createElement('canvas');canvas.width=canvas.height=16;
 const gl=canvas.getContext('webgl2',{antialias:false,alpha:false,depth:false,powerPreference:'high-performance',preserveDrawingBuffer:true});if(!gl)throw Error('no WebGL2');
 const G=gl,hdr=!!G.getExtension('EXT_color_buffer_float');G.getExtension('OES_texture_float_linear');
 const FMT=hdr?[G.R11F_G11F_B10F,G.RGB,G.UNSIGNED_INT_10F_11F_11F_REV]:[G.RGBA8,G.RGBA,G.UNSIGNED_BYTE];
 const[buf,pic]=await Promise.all([fetch(new URL('body.bin',base)).then(r=>r.arrayBuffer()),fetch(new URL('city.webp',base)).then(r=>r.blob()).then(b=>createImageBitmap(b,{premultiplyAlpha:'none',colorSpaceConversion:'none'}))]);
 // --- programs: started together, checked together
 const progs={};for(const[k,[v,f]]of Object.entries(glsl(hdr))){const p=G.createProgram(),sh=[G.VERTEX_SHADER,G.FRAGMENT_SHADER].map((t,i)=>{const s=G.createShader(t);G.shaderSource(s,'#version 300 es\nprecision highp float;precision highp int;precision highp sampler3D;precision highp sampler2DShadow;\n'+[v,f][i]);G.compileShader(s);G.attachShader(p,s);return s});G.linkProgram(p);progs[k]={p,sh}}
 for(const k in progs){const o=progs[k];if(!G.getProgramParameter(o.p,G.LINK_STATUS))throw Error(k+': '+o.sh.map(s=>G.getShaderInfoLog(s)).join('')+G.getProgramInfoLog(o.p));const u=o.u={},n=G.getProgramParameter(o.p,G.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=G.getActiveUniform(o.p,i),nm=a.name.replace('[0]','');u[nm]=[G.getUniformLocation(o.p,a.name),a.type,a.size]}}
 let P;const use=(k,o={})=>{P=progs[k];G.useProgram(P.p);set(o)};
 const set=o=>{for(const k in o){const u=P.u[k];if(!u)continue;const[l,t]=u,v=o[k];switch(t){case G.FLOAT:v.length?G.uniform1fv(l,v):G.uniform1f(l,v);break;case G.FLOAT_VEC2:G.uniform2fv(l,v);break;case G.FLOAT_VEC3:G.uniform3fv(l,v);break;case G.FLOAT_VEC4:G.uniform4fv(l,v);break;case G.FLOAT_MAT4:G.uniformMatrix4fv(l,false,v);break;case G.INT:G.uniform1i(l,v);break;default:G.uniform1i(l,v)}}};
 // --- textures
 let unit=0;const UN={},tex=(name,target,f)=>{const t=G.createTexture();UN[name]??=unit++;G.activeTexture(G.TEXTURE0+UN[name]);G.bindTexture(target,t);f();return t},par=(t,mi,ma,w,w2=w)=>{G.texParameteri(t,G.TEXTURE_MIN_FILTER,mi);G.texParameteri(t,G.TEXTURE_MAG_FILTER,ma);G.texParameteri(t,G.TEXTURE_WRAP_S,w);G.texParameteri(t,G.TEXTURE_WRAP_T,w2)};
 const bind=(name,t,target=G.TEXTURE_2D)=>{UN[name]??=unit++;G.activeTexture(G.TEXTURE0+UN[name]);G.bindTexture(target,t)};
 let sd=5;const rn=()=>{sd=(sd+0x6D2B79F5)>>>0;let t=Math.imul(sd^sd>>>15,1|sd);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
 tex('noi',G.TEXTURE_3D,()=>{const n=32,d=new Uint8Array(n**3*4);for(let i=0;i<d.length;i++)d[i]=rn()*256;G.texImage3D(G.TEXTURE_3D,0,G.RGBA8,n,n,n,0,G.RGBA,G.UNSIGNED_BYTE,d);G.generateMipmap(G.TEXTURE_3D);par(G.TEXTURE_3D,G.LINEAR_MIPMAP_NEAREST,G.LINEAR,G.REPEAT);G.texParameteri(G.TEXTURE_3D,G.TEXTURE_WRAP_R,G.REPEAT)});
 tex('city',G.TEXTURE_2D,()=>{G.texImage2D(G.TEXTURE_2D,0,G.RGBA8,G.RGBA,G.UNSIGNED_BYTE,pic);G.generateMipmap(G.TEXTURE_2D);par(G.TEXTURE_2D,G.LINEAR_MIPMAP_LINEAR,G.LINEAR,G.CLAMP_TO_EDGE)});
 const target=(w,h,fmt=FMT,o={})=>{const t=G.createTexture();G.activeTexture(G.TEXTURE15);G.bindTexture(G.TEXTURE_2D,t);G.texStorage2D(G.TEXTURE_2D,o.mips||1,fmt[0],w,h);par(G.TEXTURE_2D,o.mips?G.LINEAR_MIPMAP_LINEAR:G.LINEAR,G.LINEAR,o.wrap||G.CLAMP_TO_EDGE);const f=G.createFramebuffer();G.bindFramebuffer(G.FRAMEBUFFER,f);G.framebufferTexture2D(G.FRAMEBUFFER,G.COLOR_ATTACHMENT0,G.TEXTURE_2D,t,0);let d;if(o.depth){d=G.createRenderbuffer();G.bindRenderbuffer(G.RENDERBUFFER,d);G.renderbufferStorage(G.RENDERBUFFER,G.DEPTH_COMPONENT24,w,h);G.framebufferRenderbuffer(G.FRAMEBUFFER,G.DEPTH_ATTACHMENT,G.RENDERBUFFER,d)}return{t,f,d,w,h,free(){G.deleteTexture(t);G.deleteFramebuffer(f);d&&G.deleteRenderbuffer(d)}}};
 const SM=1024;let smT,smF=G.createFramebuffer();tex('sh',G.TEXTURE_2D,()=>{smT=G.getParameter(G.TEXTURE_BINDING_2D);G.texStorage2D(G.TEXTURE_2D,1,G.DEPTH_COMPONENT24,SM,SM);par(G.TEXTURE_2D,G.LINEAR,G.LINEAR,G.CLAMP_TO_EDGE);G.texParameteri(G.TEXTURE_2D,G.TEXTURE_COMPARE_MODE,G.COMPARE_REF_TO_TEXTURE)});G.bindFramebuffer(G.FRAMEBUFFER,smF);G.framebufferTexture2D(G.FRAMEBUFFER,G.DEPTH_ATTACHMENT,G.TEXTURE_2D,smT,0);G.drawBuffers([G.NONE]);
 const empty=G.createVertexArray(),go=(f,w,h)=>{G.bindFramebuffer(G.FRAMEBUFFER,f);G.viewport(0,0,w,h)},full=()=>{G.bindVertexArray(empty);G.drawArrays(G.TRIANGLES,0,3)};
 // roof surface, painted once: asphalt grain (tile) and puddles
 G.disable(G.DEPTH_TEST);const once=(name,prog,n)=>{const T=target(n,n,[G.RGBA8],{mips:Math.log2(n)+1,wrap:G.REPEAT});go(T.f,n,n);use(prog);full();bind(name,T.t);G.generateMipmap(G.TEXTURE_2D);const e=G.getExtension('EXT_texture_filter_anisotropic');e&&G.texParameterf(G.TEXTURE_2D,e.TEXTURE_MAX_ANISOTROPY_EXT,4);return T};
 {use('mkGrain',{noi:UN.noi});}
 once('grain','mkGrain',512);once('pud','mkPud',1024);const ripT=target(256,256,[G.RGBA8],{mips:5,wrap:G.REPEAT});
 // --- meshes
 const vbo=(d,t=G.ARRAY_BUFFER,u=G.STATIC_DRAW)=>{const b=G.createBuffer();G.bindBuffer(t,b);G.bufferData(t,d,u);return b},vao=(at,ix)=>{const a=G.createVertexArray();G.bindVertexArray(a);for(const[l,b,n,t,nz,st,of,dv]of at){G.bindBuffer(G.ARRAY_BUFFER,b);G.enableVertexAttribArray(l);G.vertexAttribPointer(l,n,t,nz,st,of);if(dv)G.vertexAttribDivisor(l,1)}if(ix)G.bindBuffer(G.ELEMENT_ARRAY_BUFFER,ix);G.bindVertexArray(null);return a};
 const head=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,0,1024))),bodies=[];{let o=1024;const al=n=>n+(4-n%4)%4;for(const h of head){const v=new Uint8Array(buf,o,h.nv*16);o+=al(h.nv*16);const small=h.nv<65536,xi=small?new Uint16Array(buf,o,h.ni):new Uint32Array(buf,o,h.ni);o+=al(h.ni*(small?2:4));const S=new Int16Array(buf,o,h.ns*24);o+=al(h.ns*48);
   // the second leg is the first one tied to other bones
   const ln=h.nv-h.lv,li=h.ni-h.li,V=new Uint8Array((h.nv+ln)*16);V.set(v);V.set(v.subarray(h.lv*16),h.nv*16);for(let i=h.nv;i<h.nv+ln;i++){V[i*16+12]+=3;V[i*16+13]+=3}const X=new Uint32Array(h.ni+li);X.set(xi);for(let i=0;i<li;i++)X[h.ni+i]=xi[h.li+i]+ln;
   const b=vbo(V),x=vbo(X,G.ELEMENT_ARRAY_BUFFER);const m={a:vao([[0,b,3,G.SHORT,true,16,0],[1,b,2,G.UNSIGNED_BYTE,false,16,6],[2,b,3,G.BYTE,true,16,8],[3,b,3,G.UNSIGNED_BYTE,false,16,12]],x),n:X.length};
   if(h.ns){const d=new Float32Array(h.ns*8*2*8),ix=new Uint32Array(h.ns*7*6);let k=0,q=0;for(let s=0;s<h.ns;s++){const at=i=>[0,1,2].map(c=>S[(s*8+i)*3+c]/32767);for(let i=0;i<8;i++){const p=at(i),t=nor(sub(at(min(7,i+1)),at(max(0,i-1))));for(const e of[-1,1]){d.set([...p,...t,e*(h.ns>1200?.0031:.0034)*(1-.70*(i/7)**2),i/7],k*8);if(i<7&&e<0){ix.set([k,k+1,k+2,k+1,k+3,k+2],q);q+=6}k++}}}const hb=vbo(d);m.hair={a:vao([[0,hb,3,G.FLOAT,false,32,0],[1,hb,3,G.FLOAT,false,32,12],[2,hb,2,G.FLOAT,false,32,24]],vbo(ix,G.ELEMENT_ARRAY_BUFFER)),n:q}}
   bodies.push(m)}}
 const grid=(nu,nv)=>{const d=[],x=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){d.push(i/nu,j/nv);if(i<nu&&j<nv){const a=j*(nu+1)+i;x.push(a,a+1,a+nu+1,a+1,a+nu+2,a+nu+1)}}return{a:vao([[0,vbo(new Float32Array(d)),2,G.FLOAT,false,0,0]],vbo(new Uint16Array(x),G.ELEMENT_ARRAY_BUFFER)),n:x.length}};
 const gSkirt=grid(33,33),gRib=grid(6,40);
 // ponytail strands: along, offset in the bundle, length, side
 const pony=(()=>{const d=[],x=[];let k=0;for(let s=0;s<170;s++){const a=rn()*6.283,r=sqrt(rn()),L=.55+.45*rn()**.6,g=rn();for(let i=0;i<=14;i++)for(const e of[-1,1]){d.push(i/14*L,cos(a)*r,sin(a)*r,e,g,i/14);if(i<14&&e<0)x.push(k,k+1,k+2,k+1,k+3,k+2);k++}}const b=vbo(new Float32Array(d));return{a:vao([[0,b,4,G.FLOAT,false,24,0],[1,b,2,G.FLOAT,false,24,16]],vbo(new Uint16Array(x),G.ELEMENT_ARRAY_BUFFER)),n:x.length}})();
 // cloth points live in a small float texture; the vertex shader draws a smooth surface through them
 const CW=12,wear={blue:wardrobe(true),red:wardrobe(false)},all=[...wear.blue,...wear.red];let row=0;for(const w of all){w.row=row;row+=w.nv}const CH=row,cd=new Float32Array(CW*CH*4);tex('clo',G.TEXTURE_2D,()=>{G.texStorage2D(G.TEXTURE_2D,1,G.RGBA32F,CW,CH);par(G.TEXTURE_2D,G.NEAREST,G.NEAREST,G.CLAMP_TO_EDGE)});
 // blades: x along, y across (1 = edge), flat with a ground bevel and a slanted point
 const blade=(()=>{const d=[],x=[],hw=.0205,s0=.335,L=1.158,q=(p,n)=>{const k=d.length/6;for(const[a,b,c]of p)d.push(a,b*hw,c*.0032,n[0],n[1],n[2]);for(let i=1;i<p.length-1;i++)x.push(k,k+i,k+i+1)};for(const s of[1,-1]){q([[s0,-1,.35*s],[L-.018,-1,.35*s],[L-.030,.05,s],[s0,.05,s]],[0,-.12,s]);q([[s0,.05,s],[L-.030,.05,s],[L-.062,1,0],[s0,1,0]],[0,.45,.89*s]);q([[L-.018,-1,.35*s],[L,-.55,0],[L-.062,1,0],[L-.030,.05,s]],[.4,.2,.89*s])}return{a:vao([[0,vbo(new Float32Array(d)),3,G.FLOAT,false,24,0],[1,G.getParameter(G.ARRAY_BUFFER_BINDING),3,G.FLOAT,false,24,12]],vbo(new Uint16Array(x),G.ELEMENT_ARRAY_BUFFER)),n:x.length}})();
 // roof furniture: plain boxes, seen out of focus. [x,y,z, w,h,l, turn, r,g,b]
 const props=(()=>{const d=[],x=[],bx=(X,Y,Z,w,h,l,rot=0,em)=>{const c=cos(rot),s=sin(rot),ax=[[c*w/2,0,s*w/2],[0,h/2,0],[-s*l/2,0,c*l/2]];for(let a=0;a<3;a++)for(const e of[1,-1]){const n=nor(ax[a]).map(v=>v*e),o=add([X,Y,Z],ax[a],e),u=ax[(a+1)%3],v=ax[(a+2)%3],k=d.length/9;for(const[i,j]of[[-1,-1],[1,-1],[1,1],[-1,1]])d.push(...add(add(o,u,i),v,j),...n,...(em||[0,0,0]));x.push(k,k+1,k+2,k,k+2,k+3)}};
  const cy=[.3,2.3,2.8],pk=[2.9,.34,.62],am=[2.6,1.5,.55];
  // parapet and railing: back and left
  bx(4,.42,-9.2,44,.84,.3);bx(4,.87,-9.2,44,.06,.42);bx(4,1.55,-9.2,44,.05,.05);bx(4,1.22,-9.2,44,.03,.03);for(let i=0;i<37;i++)bx(-18+i*1.2,1.2,-9.2,.04,.7,.04);
  bx(-17,.42,-1,.3,.84,18);bx(-17,1.55,-1,.05,.05,18);
  // stair house
  const on=(X,Z,R)=>(lx,y,lz,...a)=>bx(X+lx*cos(R)-lz*sin(R),y,Z+lx*sin(R)+lz*cos(R),a[0],a[1],a[2],R,a[3]);
  {const b=on(-8.4,-3.4,-.12);b(0,1.9,0,3.6,3.8,3);b(0,3.85,0,3.9,.16,3.3);b(1.9,2.75,.75,.10,.12,1.0,cy);for(let i=0;i<4;i++)b(1.86,1.9,-1.05+i*.13,.07,3.7,.07);b(1.84,1.3,.35,.10,2.2,1.0);b(1.95,2.55,.35,.26,.06,1.25);b(1.95,2.44,.35,.05,.05,.8,am);b(.6,4.25,.2,.9,.65,.9);b(-.4,4.9,.3,.05,1.9,.05);b(1.3,4.6,-.9,.04,1.4,.04)}
  {const b=on(-5.6,-4.6,.1);b(0,.55,0,1.1,1.1,.9);b(0,1.13,0,1.2,.06,1.0);for(let i=0;i<6;i++)b(0,.3+i*.12,.47,.85,.03,.06);b(0,1.24,0,.6,.16,.6)}
  // vents and the twin pink tubes
  {const b=on(3.4,-6.6,.12);b(0,.75,0,1.9,1.5,1.3);b(0,1.55,0,2.0,.08,1.4);for(let i=0;i<9;i++)b(0,.35+i*.115,.68,1.5,.03,.08);b(-.45,1.75,0,.75,.32,.75);b(-.45,1.93,0,.82,.05,.82);b(.5,1.75,0,.62,.32,.62);b(1.35,2.6,-.4,.07,2.1,.07,pk);b(1.70,2.6,-.4,.05,2.1,.05,pk);b(2.2,2.4,-.5,.12,4.8,.12);b(2.2,3.6,-.5,1.3,.06,.06);b(2.2,4.2,-.5,.9,.05,.05)}
  bx(1.0,.35,-5.4,.35,.7,.35);bx(1.0,.75,-5.4,.5,.1,.5);bx(-1.4,.16,-7.6,5,.10,.10);bx(-1.4,.34,-7.75,5,.10,.10);bx(-.6,.5,-8.2,.8,1,.8);
  // water tank on legs, second house with an amber window and a sign
  {const b=on(8.2,-7.4,.3);for(const[i,j]of[[-1,-1],[1,-1],[1,1],[-1,1]])b(i*.8,1.1,j*.8,.12,2.2,.12);b(0,2.25,0,2.1,.12,2.1);for(let i=0;i<4;i++)bx(8.2,3.35,-7.4,1.9,2.1,.8,.3+i*PI/4);b(0,4.5,0,1.2,.2,1.2)}
  {const b=on(13.2,-5.6,-.25);b(0,1.7,0,4.4,3.4,3);b(0,3.45,0,4.7,.15,3.3);b(-1.0,2.2,1.52,1.2,.55,.05,am.map(v=>v*.45));b(1.2,2.9,1.55,1.3,.09,.08,cy);b(1.2,2.45,1.55,1.3,.05,.08,pk);for(let i=0;i<5;i++)b(-1.9+i*.2,4.1,0,.06,1.2,.06)}
  bx(6.0,.45,-6.2,1.0,.9,.8,.2);bx(6.0,.95,-6.2,1.1,.06,.9,.2);bx(10.6,.3,-5.2,1.4,.6,.6,-.2);
  const b=vbo(new Float32Array(d));return{a:vao([[0,b,3,G.FLOAT,false,36,0],[1,b,3,G.FLOAT,false,36,12],[2,b,3,G.FLOAT,false,36,24]],vbo(new Uint16Array(x),G.ELEMENT_ARRAY_BUFFER)),n:x.length}})();
 // loose bits: sparks, drops, spray. One buffer of streaks: from, to, colour, width
 const MAXP=900,pd=new Float32Array(MAXP*10),pb=vbo(pd,G.ARRAY_BUFFER,G.DYNAMIC_DRAW),pa=vao([[0,pb,3,G.FLOAT,false,40,0,1],[1,pb,3,G.FLOAT,false,40,12,1],[2,pb,4,G.FLOAT,false,40,24,1]]);
 const TN=36,td=new Float32Array(2*TN*2*8),tb=vbo(td,G.ARRAY_BUFFER,G.DYNAMIC_DRAW),ta=vao([[0,tb,4,G.FLOAT,false,32,0],[1,tb,4,G.FLOAT,false,32,16]]);
 // --- picture-size targets
 let W=0,H=0,Q=1,T={},hi={},lo={},view;function build(old,Q){for(const k in old)old[k]?.free?.();const T={q:Q},w=max(8,Math.round(W*Q)),h=max(8,Math.round(H*Q)),hw=w*.42|0,hh=h*.42|0;T.w=w;T.h=h;
  const ms=G.createFramebuffer(),c=G.createRenderbuffer(),d=G.createRenderbuffer(),n=min(globalThis.__ms||4,G.getParameter(G.MAX_SAMPLES));G.bindRenderbuffer(G.RENDERBUFFER,c);G.renderbufferStorageMultisample(G.RENDERBUFFER,n,FMT[0],w,h);G.bindRenderbuffer(G.RENDERBUFFER,d);G.renderbufferStorageMultisample(G.RENDERBUFFER,n,G.DEPTH_COMPONENT24,w,h);G.bindFramebuffer(G.FRAMEBUFFER,ms);G.framebufferRenderbuffer(G.FRAMEBUFFER,G.COLOR_ATTACHMENT0,G.RENDERBUFFER,c);G.framebufferRenderbuffer(G.FRAMEBUFFER,G.DEPTH_ATTACHMENT,G.RENDERBUFFER,d);
  T.ms={f:ms,free(){G.deleteFramebuffer(ms);G.deleteRenderbuffer(c);G.deleteRenderbuffer(d)}};T.col=target(w,h);T.bg=target(hw,hh,hdr?[G.RGBA16F]:[G.RGBA8],{depth:1});T.bg2=target(hw,hh,hdr?[G.RGBA16F]:[G.RGBA8]);T.refl=target(hw,hh,FMT,{depth:1,mips:5});T.b=[];let x=w>>2,y=h>>2;for(let i=0;i<5;i++){const b=target(max(2,x),max(2,y));T.b.push(b);T['b'+i]=b;x>>=1;y>>=1}return T}
 // --- state
 const rig={blue:{},red:{}};let last=null,fresh=1,simT=0,rainT=0,imp={p:[0,1.6,0],v:0},grind=null,parts=[],trail={blue:null,red:null},slow=[],born=0,noTrail=0,shotDt=1/60;
 const reset=()=>{fresh=1;last=null;parts=[];rings=[];slip=null;imp.v=0;grind=null;noTrail=.0};
 const other={blue:'red',red:'blue'};
 function live(S){let d=last?S.t-last.t:0;const still=S.st=='miss'||S.st=='ko'||S.st=='end'||S.st=='won';let dt=fresh?1/60:still?S.dt:max(d>0&&d<.3?d:0,(S.st=='start'?.6:.3)*S.dt);dt=min(dt,1/24);simT+=dt;rainT+=min(.05,S.st=='fight'&&last?max(dt,.12*S.dt):S.dt*.9);
  for(const s of['blue','red']){const j=S.pose[s],o=rig[s];if(last&&!fresh){const p=last[s],q=j.pelvis,m=sub(q,p);if(len(m)>.34)for(const w of wear[s])w.shift(m)}if(fresh)o.m=null;const Pq=o.Pq,fl=o.flip??0;bones(j,S.pose[other[s]],o,fresh?1:dt);o.flip=j.q.flip;const df=abs(j.q.flip-fl);if(!fresh&&df>2&&df<60){const q=qmul(o.Pq,qinv(Pq)),k=clamp((df-2)/9)*.5;for(const w of wear[s].slice(0,2))w.carry(q,o.pel,k)}const a=solids(o),b=solids(o,1);wear[s].forEach((w,i)=>{if(fresh)w.live=0;w.step(o,i<2?a:b,fresh?1/60:dt,simT)});if(fresh)for(let k=0;k<6;k++)wear[s].forEach((w,i)=>w.step(o,i<2?a:b,1/60,simT))}
  last={t:S.t,blue:[...S.pose.blue.pelvis],red:[...S.pose.red.pelvis]};fresh=0;return dt}
 // --- loose bits
 const spark=(p,v,l,k,o)=>{if(parts.length<MAXP-8)parts.push({p:[...p],v,l,a:0,k,w:1,...o})};
 function burst(c,n,pw,dir){for(let i=0;i<n;i++){const a=rr(0,6.283),e=random()**1.7,v=lerp(.7,7.2,e)*(.6+.5*pw);spark(c,[cos(a)*v+(dir?dir[0]*v*.6:0),sin(a)*v*.8+rr(-.2,1.5),rr(-1,1)*v*.6],rr(.12,.55)*(1.15-.45*e),0,{w:rr(.7,1.5),h:rr(.5,1.5)})}}
 function spray(x,z,n,v,dir=0){for(let i=0;i<n;i++){const a=rr(0,6.283),s=v*rr(.25,1);spark([x+cos(a)*.05,.012,z+sin(a)*.05],[cos(a)*s*.75+dir*s*.8,s*rr(.7,1.7),sin(a)*s*.6],rr(.16,.42),1,{w:rr(.7,1.5),h:rr(.5,1.2)})}rings.unshift([x,z,0,v]);rings.length=min(rings.length,6)}
 let rings=[],slip=null;
 function tick(dt){imp.v*=Math.exp(-dt*9);if(imp.v<.004)imp.v=0;for(const r of rings)r[2]+=dt;rings=rings.filter(r=>r[2]<1.1);const sl=slowNow;
  parts=parts.filter(q=>{const h=dt*sl;q.a+=h;if(q.a>q.l)return 0;const g=q.k?9.8:7.5;q.v[1]-=g*h;const dr=Math.exp(-h*(q.k==1?1.2:2.4));for(let i=0;i<3;i++){q.v[i]*=dr;q.p[i]+=q.v[i]*h}if(q.p[1]<.008){if(q.k)return 0;q.p[1]=.008;q.v[1]*=-rr(.25,.5);q.v[0]*=.7;q.v[2]*=.7}return 1})}
 let slowNow=1;
 // --- one picture
 const m4=(a,b,c,d)=>new Float32Array([a[0],b[0],c[0],d[0],a[1],b[1],c[1],d[1],a[2],b[2],c[2],d[2],a[3],b[3],c[3],d[3]]);
 const LK={blue:{gn:[1.0,.26],gk:[1.05,.34]},red:{gn:[.30,1.0],gk:[.50,1.05]}};
 const KC=[[3.0,6.6,9.4],[9.4,4.0,3.4]],BC=[[.12,.85,2.2],[2.45,.22,.13]];
 function camera(S){const Q=T.q,v=S.view,m=v.m,t=S.real,calm=S.calm?.15:1,yaw=(24+9*sin(t*.23+.6)*calm+(1.1*sin(t*.71)+.6*sin(t*1.27+1))*calm)*PI/180,ey=.58+.05*sin(t*.31)*calm+.008*sin(t*1.9)*calm,D=F1/S.k.s,sn=sin(yaw),cs=cos(yaw),fo=S.focus,f=F1*m*Q,px=(S.focusPx[0]*m+v.ox)*Q,py=(S.focusPx[1]*m+v.oy)*Q,eye=[fo[0]+sn*D,ey,fo[2]+cs*D],cR=[cs,0,-sn],cF=[-sn,0,-cs],hy=py+f/D*(fo[1]-ey),w=T.w,h=T.h,r=(v,k)=>[v[0]*k,v[1]*k,v[2]*k,-dot(v,eye)*k],Z=r(cF,1),X=r(cR,2*f/w).map((q,i)=>q+(2*px/w-1)*Z[i]),Y=r([0,1,0],2*f/h).map((q,i)=>q+(1-2*hy/h)*Z[i]),a=(FAR+NEAR)/(FAR-NEAR),b=-2*FAR*NEAR/(FAR-NEAR);
  return{VP:m4(X,Y,Z.map((q,i)=>q*a+(i==3?b:0)),Z),eye,cR,cF,cam:[px,hy,f,D],yaw,py}}
 function light(d,c,s){const x=nor(crs([0,1,0],d)),y=crs(d,x);return m4([...x.map(v=>v/s),-dot(x,c)/s],[...y.map(v=>v/s),-dot(y,c)/s],[...d.map(v=>-v/5),dot(d,c)/5],[0,0,0,1])}
 function figures(C,U,lod){for(let i=0;i<2;i++){const s=i?'red':'blue',o=rig[s],b=bodies[i+(lod?2:0)];set({...U,Q:o.Q,R:REST,O:o.O,...LK[s],who:i});G.bindVertexArray(b.a);G.drawElements(G.TRIANGLES,b.n,G.UNSIGNED_INT,0)}}
 const clothDraw=(g,w,who,kind,flip)=>{set({grid:[w.row,w.nu,w.nv,kind],who,flip,...LK[who?'red':'blue']});G.bindVertexArray(g.a);G.drawElements(G.TRIANGLES,g.n,G.UNSIGNED_SHORT,0)};
 function cloths(){for(let i=0;i<2;i++){const w=wear[i?'red':'blue'];clothDraw(gSkirt,w[0],i,0,1);clothDraw(gSkirt,w[1],i,0,-1);clothDraw(gRib,w[2],i,1,1);if(!i)clothDraw(gRib,w[3],i,1,1)}}
 function hairs(U){use('hair',U);for(let i=0;i<2;i++){const o=rig[i?'red':'blue'],b=bodies[i];set({Q:o.Q,R:REST,O:o.O,who:i,...LK[i?'red':'blue'],alb:i?[.105,.030,.026]:[.050,.050,.068]});G.bindVertexArray(b.hair.a);G.drawElements(G.TRIANGLES,b.hair.n,G.UNSIGNED_INT,0)}tail(U)}
 function tail(U){use('pony',U);const w=wear.red[3];set({grid:[w.row,w.nu,w.nv,0],who:1,...LK.red,alb:[.30,.035,.028]});G.bindVertexArray(pony.a);G.drawElements(G.TRIANGLES,pony.n,G.UNSIGNED_SHORT,0)}
 function blades(U){use('blade',U);G.bindVertexArray(blade.a);for(let i=0;i<2;i++){const o=rig[i?'red':'blue'];set({Q:o.Q,R:REST,O:o.O,id:i,heat:1+imp.v*.5});G.drawElements(G.TRIANGLES,blade.n,G.UNSIGNED_SHORT,0)}}
 function trails(S,U){// the edge burns a short line of light into the air and the rain
  const n=9,gap=.013,q2=S.at(gap*2);if(!['blue','red'].some(s=>len(sub(q2[s].weapon.tip,S.pose[s].weapon.tip))>gap*2*2.6))return;const past=[S.pose,S.at(gap),q2];for(let i=3;i<n;i++)past.push(S.at(i*gap));let any=0;use('trail',U);G.bindVertexArray(ta);
  ['blue','red'].forEach((s,f)=>{const A=past.map(p=>p[s].weapon.tip),B=past.map(p=>mix(p[s].weapon.grip,p[s].weapon.tip,.30)),v=A.map((a,i)=>i<n-1?len(sub(a,A[i+1]))/gap:0),cr=(L,x)=>{const i=min(n-2,floor(x)),u=x-i,g=k=>L[clamp(k,0,n-1)],a=g(i-1),b=g(i),c=g(i+1),d=g(i+2);return b.map((_,k)=>.5*(2*b[k]+(c[k]-a[k])*u+(2*a[k]-5*b[k]+4*c[k]-d[k])*u*u+(3*b[k]-a[k]-3*c[k]+d[k])*u*u*u))};let jump=n;for(let i=0;i<n-1;i++)if(v[i]>70){jump=i;break}
   for(let i=0;i<TN;i++){const x=i/(TN-1)*(n-1.001),q=min(n-1,floor(x)),sp=lerp(v[q],v[min(n-2,q+1)],x-q),k=x>=jump-1?0:smooth((sp-3.2)/9)*(1-i/(TN-1))**1.4,a=cr(A,x),b=cr(B,x),o=(f*TN*2+i*2)*8;if(k>.01)any=1;td.set([...a,1,...BC[f],k],o);td.set([...b,0,...BC[f],k],o+8)}});
  if(any){G.bindBuffer(G.ARRAY_BUFFER,tb);G.bufferSubData(G.ARRAY_BUFFER,0,td);G.drawArrays(G.TRIANGLE_STRIP,0,TN*2);G.drawArrays(G.TRIANGLE_STRIP,TN*2,TN*2)}}
 function frame(S){view=S.view;if(!T.w||W!=canvas.width||H!=canvas.height)size(canvas.width,canvas.height);
  // while two universes are on screen this one draws a smaller picture
  T=low>0||sound.leaving?lo:hi;low--;sound.seen();const dt=live(S);slowNow=S.dt>0?clamp(dt/S.dt,.3,1):1;
  if(grind&&S.t>=grind.t0-.01&&S.t<grind.t1&&S.dt>0){burst(S.focus,random()<.8?3:1,.55,[0,-.3]);imp.v=max(imp.v,.30+.12*sin(S.real*37)*sin(S.real*23));imp.p=[...S.focus]}
  // rain bursting on shoulders, heads and sleeves
  if(S.dt>0)for(const s of['blue','red'])for(let i=0;i<4;i++){const o=rig[s],k=random(),a=k<.3?add(o.head,[rr(-.07,.07),.115,rr(-.06,.06)]):k<.7?add(mix(o.sh1,o['sh-1'],random()),[rr(-.04,.04),.075,0]):add(mix(o['sh'+(k<.85?1:-1)],o['elb'+(k<.85?1:-1)],random()),[0,.06,0]);spark(a,[rr(-.7,.7),rr(.3,1.1),rr(-.5,.5)],rr(.05,.12),2,{w:rr(.5,.9),h:rr(.3,.9)})}
  // a long slide keeps throwing water
  if(slip&&S.dt>0){slip.l-=dt;const o=rig[slip.s];for(const K of['N','F'])for(let i=0;i<2;i++){const a=o['ankle'+K];if(a[1]<.2)spark([a[0]+rr(-.1,.1),.02,a[2]+rr(-.06,.06)],[rr(-.4,.4)+o.fwd[0]*rr(.5,2.2),rr(.6,2.1),rr(-.7,.7)],rr(.15,.4),1,{w:rr(.7,1.4),h:rr(.5,1.2)})}if(slip.l<=0)slip=null}
  // cloth to the graphics chip
  for(const w of all)for(let j=0;j<w.nv;j++)for(let i=0;i<w.nu;i++){const a=(j*w.nu+i)*3,b=((w.row+j)*CW+i)*4;cd[b]=w.p[a];cd[b+1]=w.p[a+1];cd[b+2]=w.p[a+2]}bind('clo',cloT);G.texSubImage2D(G.TEXTURE_2D,0,0,0,CW,CH,G.RGBA,G.FLOAT,cd);
  const C=camera(S),kd=[nor(add(add(C.cR.map(c=>-c*.78),C.cF,.72),[0,1,0],.52)),nor(add(add(C.cR.map(c=>c*.80),C.cF,.66),[0,1,0],.50))],mid=[(rig.blue.pel[0]+rig.red.pel[0])/2,.95,0],Lm=light(kd[0],mid,2.9);
  const ba=[],bb=[];for(const s of['blue','red']){const w=rig[s].w;ba.push(...add(w.butt,w.dir,.36));bb.push(...add(w.butt,w.dir,1.13))}
  const U={VP:C.VP,eye:C.eye,camR:C.cR,camF:C.cF,cam:C.cam,res:[T.w,T.h],ful:[T.w,T.h],uMir:1,bA:ba,bB:bb,bC:BC.flat().map(v=>v*(1+imp.v*.35)),kD:kd.flat(),kC:KC.flat(),Lm,iP:imp.p,iC:[1,.80,.60].map(c=>c*imp.v*2.6),time:simT,real:S.real%600,noi:UN.noi,city:UN.city,sh:UN.sh,clo:UN.clo,grain:UN.grain,pud:UN.pud,rip:UN.rip??=unit++,refl:UN.refl??=unit++,bg:UN.bg??=unit++,t:UN.t??=unit++,b:UN.b??=unit++};
  const mk=api.mark;mk?.('');G.disable(G.BLEND);G.disable(G.DEPTH_TEST);G.depthMask(true);
  // rings on the water
  if(odd=!odd){go(ripT.f,256,256);use('ripple',{...U,rt:rainT});full();bind('rip',ripT.t);G.generateMipmap(G.TEXTURE_2D)}
  mk?.('ripple');// shadow of the left back light
  G.enable(G.DEPTH_TEST);G.depthFunc(G.LEQUAL);bind('sh',null);go(smF,SM,SM);G.clear(G.DEPTH_BUFFER_BIT);use('depth',{...U,VP:Lm});figures(C,{},1);use('depthC',{...U,VP:Lm});cloths();bind('sh',smT);
  mk?.('shadow');// city and roof furniture, half size, then softened
  const hw=T.bg.w,hh=T.bg.h;go(T.bg.f,hw,hh);G.clearColor(0,0,0,0);G.clear(G.DEPTH_BUFFER_BIT);G.depthMask(false);{const h=n=>{n=sin(n*12.9898)*43758.5453;return n-floor(n)};U.fly=[0,1,2,3,4,5].flatMap(f=>{const s=h(f+3)*.5+.5;return[((h(f)*3.4+S.real*.012*s*(h(f+9)>.5?1:-1))%3.4+3.4)%3.4-2.1,.16+.4*h(f+5)+.01*sin(S.real*.3+f),.45+.55*smooth((sin(S.real*(1+s)+f*2)+.2)/.8),h(f+2)>.5?1:0]})}use('sky',U);full();G.depthMask(true);use('prop',U);G.bindVertexArray(props.a);G.drawElements(G.TRIANGLES,props.n,G.UNSIGNED_SHORT,0);
  G.disable(G.DEPTH_TEST);go(T.bg2.f,hw,hh);bind('bg',T.bg.t);use('soft',{...U,px:[1/hw,1/hh]});full();bind('bg',T.bg2.t);
  mk?.('bg');// mirror image
  G.enable(G.DEPTH_TEST);const R=T.refl;bind('refl',null);go(R.f,R.w,R.h);G.clear(G.DEPTH_BUFFER_BIT);G.depthMask(false);use('sky',{...U,uMir:-1});full();G.depthMask(true);const M={...U,uMir:-1};use('prop',M);G.bindVertexArray(props.a);G.drawElements(G.TRIANGLES,props.n,G.UNSIGNED_SHORT,0);use('bodyLow',M);figures(C,M,1);use('clothLow',M);cloths();tail(M);blades(M);G.depthMask(false);G.enable(G.BLEND);G.blendFunc(G.ONE,G.ONE);sparks(S,C,M,1);G.disable(G.BLEND);G.depthMask(true);bind('refl',R.t);G.generateMipmap(G.TEXTURE_2D);
  mk?.('refl');// the picture
  go(T.ms.f,T.w,T.h);G.clear(G.DEPTH_BUFFER_BIT);
  use('cloth',U);cloths();mk?.('cloth');G.enable(G.CULL_FACE);use('body',U);figures(C,{},0);G.disable(G.CULL_FACE);mk?.('body');hairs(U);blades(U);mk?.('hair');
  const feet=[];for(const s of['blue','red'])for(const k of['ankleN','ankleF','pel']){const p=rig[s][k];feet.push(p[0],p[1],p[2],k=='pel'?.42:.17)}
  const rg=new Float32Array(24);rings.forEach((r,i)=>rg.set(r,i*4));
  use('ground',{...U,feet,rings:rg,nr:rings.length});full();mk?.('ground');
  G.depthMask(false);use('back',U);full();mk?.('back');
  G.enable(G.BLEND);G.blendFunc(G.ONE,G.ONE);use('rain',{...U,rt:rainT,mode:0});G.bindVertexArray(empty);G.drawArraysInstanced(G.TRIANGLE_STRIP,0,4,2400);set({mode:1});G.drawArraysInstanced(G.TRIANGLE_STRIP,0,4,1100);trails(S,U);sparks(S,C,U);
  if(imp.v>.02){use('star',{...U,v:imp.v,spin:imp.s||0});G.bindVertexArray(empty);G.drawArrays(G.TRIANGLE_STRIP,0,4)}
  mk?.('rain');G.disable(G.BLEND);G.disable(G.DEPTH_TEST);G.depthMask(true);
  G.bindFramebuffer(G.READ_FRAMEBUFFER,T.ms.f);G.bindFramebuffer(G.DRAW_FRAMEBUFFER,T.col.f);G.blitFramebuffer(0,0,T.w,T.h,0,0,T.w,T.h,G.COLOR_BUFFER_BIT,G.NEAREST);G.invalidateFramebuffer(G.READ_FRAMEBUFFER,[G.COLOR_ATTACHMENT0,G.DEPTH_ATTACHMENT]);
  mk?.('resolve');// glow
  let src=T.col;for(let i=0;i<5;i++){const b=T.b[i];go(b.f,b.w,b.h);bind('t',src.t);use('down',{...U,px:[1/src.w,1/src.h],first:i?0:1});full();src=b}G.enable(G.BLEND);for(let i=3;i>=0;i--){const b=T.b[i],s=T.b[i+1];go(b.f,b.w,b.h);bind('t',s.t);use('up',{...U,px:[1/s.w,1/s.h]});G.blendFunc(G.ONE,G.ONE);full()}G.disable(G.BLEND);mk?.('bloom');
  go(null,W,H);bind('t',T.col.t);bind('b',T.b[0].t);use('final',{...U,out_:[W,H],bar:Math.round(30*S.view.m),frm:floor(S.real*24)%97,sharp:1});full();mk?.('final');
  // keep the pace: drop the inner resolution if this chip cannot follow
  if(S.dt>0&&S.st=='fight'&&++born>30){slow.push(S.dt);if(slow.length>=90){slow.sort((a,b)=>a-b);const d=slow[45];slow=[];if(d>.0215&&Q>.62)want=max(.6,Q-.14)}}}
 let want=.88,odd=false;const cloT=(()=>{G.activeTexture(G.TEXTURE0+UN.clo);return G.getParameter(G.TEXTURE_BINDING_2D)})();
 function sparks(S,C,U){if(!parts.length)return;let n=0;for(const q of parts){const f=1-q.a/q.l;let c,len_;if(!q.k){const h=q.h*(f*1.25)**1.5;c=[10*h,5*h*(.35+.65*f),1.9*h*f*f];len_=.016}else{const h=q.h*min(1,f*2)*(q.k==1?.30:.22);c=[h*.8,h*.95,h*1.1];len_=q.k==1?.012:.006}const o=n*10;for(let i=0;i<3;i++){pd[o+i]=q.p[i];pd[o+3+i]=q.p[i]-q.v[i]*len_;pd[o+6+i]=c[i]}pd[o+9]=q.k?-q.w:q.w;n++}
  use('streak',U);G.bindVertexArray(pa);G.bindBuffer(G.ARRAY_BUFFER,pb);G.bufferSubData(G.ARRAY_BUFFER,0,pd,0,n*10);G.drawArraysInstanced(G.TRIANGLE_STRIP,0,4,n)}
 function size(w,h,v){built=want;W=w;H=h;Q=want*min(1,sqrt(1600*900/(w*h)));hi=build(hi,Q);lo=build(lo,Q*.72);T=hi}
 // --- way in: a sheet of rain runs down the lens
 let oldT=null,oW=0,oH=0;function into(g,from,to,u,S){low=2;if(u<=0){g.drawImage(from,0,0);return}if(u>=1){g.drawImage(to,0,0);return}
  if(!oldT||oW!=W||oH!=H){oldT&&(G.deleteTexture(oldT.a),G.deleteTexture(oldT.b));const mk=F=>{const t=G.createTexture();G.activeTexture(G.TEXTURE15);G.bindTexture(G.TEXTURE_2D,t);G.texStorage2D(G.TEXTURE_2D,1,F,W,H);par(G.TEXTURE_2D,G.LINEAR,G.LINEAR,G.CLAMP_TO_EDGE);return t};oldT={a:mk(G.RGBA8),b:mk(G.RGB8)};oW=W;oH=H}
  go(null,W,H);bind('old',oldT.a);G.texSubImage2D(G.TEXTURE_2D,0,0,0,G.RGBA,G.UNSIGNED_BYTE,from);bind('neu',oldT.b);G.copyTexSubImage2D(G.TEXTURE_2D,0,0,0,0,0,W,H);G.disable(G.BLEND);G.disable(G.DEPTH_TEST);use('wipe',{old:UN.old,neu:UN.neu,noi:UN.noi,out_:[W,H],hitP:S.px,u,m:S.view.m,seed:wipeSeed});full();g.drawImage(canvas,0,0)}
 let low=0,wipeSeed=0,warmN=0,built=0;
 // --- hearts: bent neon tube
 const hp=(g,r)=>{g.beginPath();g.moveTo(0,r*.95);g.bezierCurveTo(-r*1.7,-r*.1,-r*.95,-r*1.25,0,-r*.4);g.bezierCurveTo(r*.95,-r*1.25,r*1.7,-r*.1,0,r*.95);g.closePath()};
 function heart(g,x,y,r,on,lost,n){let l=on?1:0;if(lost>=0)l=lost>.8?0:(lost<.12?1.25:lost<.22?.25:lost<.42?.85:lost<.52?.12:.5*(1-lost));g.save();g.translate(x,y);g.lineJoin=g.lineCap='round';const line=(c,w,a,sb=0)=>{g.globalAlpha=a;g.shadowColor='#1c63ff';g.shadowBlur=sb*g.getTransform().a;g.strokeStyle=c;g.lineWidth=w;hp(g,r*.92);g.stroke()};
  line('rgba(6,10,20,.75)',9,1);line('#33486a',5.5,1);line('#a9bddc',1.6,on?.45:.85);if(l>0){line('#1d5dff',6.5,min(1,l)*.95,17);line('#1d5dff',6.5,min(1,l)*.8,7);line('#8fc4ff',3.6,min(1,l));line('#f0f8ff',1.7,min(1,l)*.95)}
  g.shadowBlur=0;g.globalAlpha=1;g.fillStyle='#11161f';for(const s of[-1,1]){g.fillRect(s*r*.62-2.2,-r*.96,4.4,6)}g.restore()}
 const api={canvas,time:.46,size,frame,into,heart,sound,tick,
  enter(){reset();sound.leaving=false;warmN=0;wipeSeed=random()*50;if(want!=built&&W)size(W,H)},
  // half a second is asked for; a third of it at half the rate settles the cloth and keeps the switch smooth
  warm(S){if(++warmN>10&&warmN%2==0)live({...S,dt:1/30})},
  hit(h,S){imp={p:[...h.c.slice(0,2),0],v:.55+.6*h.power,s:random()*6};burst(h.c,26+80*h.power|0,h.power);grind=h.grind?{t0:h.t,t1:h.t+h.hold}:null},
  event(e,p){const j=p[e.s];if(!j)return;if(e.k=='step'){const a=j.ankleF[1]<j.ankleN[1]?j.ankleF:j.ankleN;spray(a[0],a[2],7+8*e.v|0,.8+.5*e.v)}if(e.k=='land')for(const a of[j.ankleF,j.ankleN])spray(a[0],a[2],26,1.9);if(e.k=='slide'){slip={s:e.s,l:max(.25,e.d||.3)};for(const a of[j.ankleF,j.ankleN])spray(a[0],a[2],10,1.4,Math.sign(j.fwd[0])*.6)}if(e.k=='fall'){for(let i=0;i<5;i++){const a=mix(j.head,j.ankleF,i/4);spray(a[0],rr(-.2,.2),16,1.7)}}if(e.k=='drop')spray(j.weapon.grip[0],0,14,1.2);
   if(e.k=='hurt'||e.k=='thud'){const c=j.chest;for(let i=0;i<(e.k=='hurt'?46:24);i++)spark(add(c,[rr(-.1,.1),rr(-.15,.2),rr(-.1,.15)]),[rr(-1,1)*2.4,rr(-.2,1)*2.2,rr(-1,1)*1.6],rr(.15,.4),2,{w:rr(.8,1.5),h:rr(1,2.2)})}},gl,dbg:{T:()=>T,rig,wear,get Q(){return Q},set Q(v){want=v;size(W,H)}}};
 // first use compiles the last bits of every program: do it here, not on the first click
 return api}
