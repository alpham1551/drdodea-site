// Draws the painted layers, the living sea, the weather and the eyelids. One fixed spot; only the direction you look changes.
import{SCENES}from'./scenes.js';import{D,CX,HZ,paint,duneY}from'./paint.js';import{createActors,AV,AF,STRIDE,CAPS}from'./actors.js';
const RAD=Math.PI/180,rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255),yaw=x=>(x-CX)/D*RAD,pit=y=>(HZ-y)/D*RAD;
const NOISE=`float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}`;
const FULL=`#version 300 es
in vec2 q;uniform mat3 uR;uniform vec2 uF;out vec3 vD;out vec2 vP;void main(){vP=q;vD=uR*vec3(q*uF,-1.);gl_Position=vec4(q,0,1);}`;
const SKY=`#version 300 es
precision highp float;in vec3 vD;out vec4 o;uniform vec3 uS[5],uSun,uSunC;uniform float uT,uGlow,uRays,uStars,uSunR;${NOISE}
void main(){vec3 d=normalize(vD);float p=degrees(asin(clamp(d.y,-1.,1.)));
 vec3 c=mix(uS[4],uS[3],smoothstep(0.,7.,p));c=mix(c,uS[2],smoothstep(5.,14.5,p));c=mix(c,uS[1],smoothstep(12.,22.,p));c=mix(c,uS[0],smoothstep(19.,32.,p));c*=1.-.28*smoothstep(30.,80.,p);
 float a=degrees(acos(clamp(dot(d,uSun),-1.,1.)));
 if(uStars>0.){vec2 g=vec2(atan(d.x,-d.z)*60.,p*.95);vec2 i=floor(g);float h=h2(i);if(h>.93){vec2 f=fract(g)-.5-(vec2(h2(i+3.),h2(i+7.))-.5)*.6;f.x*=cos(radians(p));float s=smoothstep(.09,.0,length(f))*(.45+.55*sin(uT*1.3+h*400.));c+=uSunC*s*uStars*smoothstep(13.,26.,p);}}
 // the sun: a small bright disc melting into haze, with soft slow rays
 c=mix(c,mix(uS[4],uSunC,.55),uGlow*.62*exp(-a*a/190.));c=mix(c,uS[4],uGlow*.34*exp(-a/17.));
 vec3 e=normalize(cross(uSun,vec3(0,1,0))),u=cross(e,uSun);float an=atan(dot(d,u),dot(d,e));
 float r=smoothstep(.42,.95,n2(vec2(an*7.+uT*.015,1.3))*.62+n2(vec2(an*17.-uT*.02,5.7))*.42);c=mix(c,mix(uS[4],uSunC,.35),uRays*.24*r*exp(-a/34.)*smoothstep(2.,9.,a));
 c=mix(c,uSunC,exp(-max(a-uSunR,0.)*1.15)*.8*uGlow);c=mix(c,mix(uSunC,vec3(1),.35),smoothstep(uSunR+.09,uSunR-.09,a));
 o=vec4(c,1);}`;
const GROUND=`#version 300 es
precision highp float;in vec3 vD;out vec4 o;uniform vec3 uS4,uSea[3],uSand[2],uGl,uFo,uFg,uSunC;uniform float uT,uGlint,uIce,uSnow,uSunY,uPx,uRough,uCalm;${NOISE}
float lens(vec2 f,float w){float x=(f.x-.5)/w;return smoothstep(0.,.12,(1.-x*x*4.)*.42-abs(f.y-.5));}
// rows of thin strokes that keep their spacing with distance
float strokes(float lt,float az,float k,float dens,float sp,float seed){float v=lt*k,row=floor(v),h=h2(vec2(row,seed)),u=az*(26.+h*26.)*sp+h*91.+uT*(.05+h*.09)*(h>.5?1.:-1.);float c=floor(u),r=h2(vec2(c,row+seed*7.));if(r>dens)return 0.;float w=.35+.6*h2(vec2(c+9.,row));return lens(vec2(fract(u),fract(v)),w)*(.6+.4*sin(uT*(.6+r*9.)+r*50.));}
float shore(float x){return 9.3+1.1*sin(x*.16+1.2)+.5*sin(x*.41)+min(x*x*.0035,5.);}
void main(){vec3 d=normalize(vD);if(d.y>.0008)discard;float dn=max(-d.y,1e-5),t=1.7/dn,p=degrees(asin(dn));vec2 w=vec2(d.x,-d.z)*t;float az=atan(d.x,-d.z),lt=log(t),px=uPx*t*t/1.7;
 vec3 sea=mix(uSea[0],uSea[1],smoothstep(0.,6.8,p));sea=mix(sea,uSea[2],smoothstep(5.6,13.,p));
 float s=shore(w.x),wob=n2(vec2(w.x*.55,uT*.09)),run=(.75*sin(uT*.42+w.x*.06)+.35*sin(uT*.71+2.))*mix(1.,.55,uCalm)*mix(1.,1.6,uRough)*(1.-uIce*.8),dd=w.y-s-run*.55-(wob-.5)*1.1;
 float vis=smoothstep(.7,2.2,p);
 sea=mix(sea,uSea[0],strokes(lt,az,17.,.3,1.,1.)*.2*vis);sea=mix(sea,uSea[2],strokes(lt,az,15.,.28,.9,2.)*.24*vis);
 float ga=degrees(abs(mod(az-uSunY+3.14159,6.28318)-3.14159)),gw=1.3+p*.62,gd=exp(-ga*ga/(gw*gw));
 float gl=max(strokes(lt,az,19.,gd*1.05,1.15,3.),strokes(lt,az,13.,gd*.8,.75,4.))*smoothstep(.25,.9,p)+exp(-ga*ga/9.)*smoothstep(1.2,.1,p)*.6;sea=mix(sea,uGl,clamp(gl*uGlint,0.,.95));
 // waves walking in
 for(int i=0;i<4;i++){float ph=fract((float(i)+uT*mix(.045,.07,uRough))/4.),L=(1.-ph)*mix(9.,14.,uRough)+.35+(n2(vec2(w.x*.33+float(i)*13.,uT*.04))-.5)*1.5,th=(.05+.16*ph+.1*uRough)*(.35+1.1*n2(vec2(w.x*.8+float(i)*5.,uT*.1)));sea=mix(sea,uFo,smoothstep(th+px,th-px*.5,abs(dd-L))*smoothstep(0.,.35,ph)*mix(.8,.4,uCalm)*(1.-uIce));}
 // ice: whole near the shore, breaking into floes further out
 if(uIce>0.){vec2 g=w*vec2(.62,.62),ig=floor(g),f=fract(g);float m1=9.,m2=9.,id=0.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 b=vec2(x,y),r=b+.5+.42*sin(6.28*vec2(h2(ig+b),h2(ig+b+17.)))-f;float q=dot(r,r);if(q<m1){m2=m1;m1=q;id=h2(ig+b+5.);}else if(q<m2)m2=q;}
  float ed=sqrt(m2)-sqrt(m1),cov=1.-smoothstep(uIce*7.,uIce*21.+3.,dd),gap=mix(.34,.035,smoothstep(.35,1.,cov)*uIce),aa=px*.7,on=step(id,cov*1.08);vec3 ic=mix(uSand[0],uSea[0],.25+.25*id);float body=smoothstep(gap,gap+aa+.02,ed)*on*smoothstep(26.,16.,dd);sea=mix(sea,mix(uSea[2],uSea[1],.5),smoothstep(gap+aa,gap,ed)*on*.35*uIce);sea=mix(sea,ic,body*.94);sea=mix(sea,vec3(1),body*smoothstep(gap+.1,gap+.02,ed)*.5);sea=mix(sea,uGl,body*exp(-ga*ga/(gw*gw*2.))*.4*uGlint);}
 // sand or snow
 float near=smoothstep(8.5,1.3,length(w)),fe=smoothstep(1.5,3.6,length(w));vec3 sa=mix(uSand[0],uSand[1],near*.9);sa=mix(sa,uSand[1],strokes(lt,az,26.,.26,.42,6.)*.3*fe);sa=mix(sa,mix(uSand[0],uFo,.4),strokes(lt,az,23.,.24,.36,7.)*.26*fe);
 {vec2 g=w*2.1,ig=floor(g);float h=h2(ig+31.);if(h>(uSnow>.5?.992:.965)){vec2 f=fract(g)-.5-(vec2(h2(ig+2.),h2(ig+4.))-.5)*.5;f.x+=f.y*(h-.96)*4.;float r=.02+.05*h2(ig+8.);sa=mix(sa,mix(uSand[1],uFg,.45),smoothstep(r+px*2.,r-px,length(f*vec2(1.,1.35)))*.7);}}
 if(uSnow>.5){float h=h2(floor(w*46.));sa+=step(.9965,h)*.35*(.5+.5*sin(uT*2.+h*900.))*smoothstep(9.,3.,t);}
 float wet=smoothstep(-2.3-px,-2.3+px,dd+.35*sin(w.x*.7));vec3 we=mix(uSand[1],uSea[1],mix(.42,.6,uSnow));we=mix(we,mix(uSea[0],uSunC,.3),exp(-ga*ga/70.)*.78*uGlint);sa=mix(sa,we,wet);
 vec3 c=mix(sa,sea,smoothstep(-px,px,dd));
 float ft=(.1+.13*n2(vec2(w.x*1.4,uT*.13)))*(1.+uRough*.6);c=mix(c,uFo,smoothstep(ft+px,ft-px*.5,abs(dd+.02))*.95);
 float f2=abs(dd+1.15+.5*sin(w.x*.5+uT*.1));c=mix(c,uFo,smoothstep(.03+px,.0,f2)*.28*(1.-uSnow));
 c=mix(c,uSunC,smoothstep(.12,.0,p)*.35);
 o=vec4(c,1);}`;
const LV=`#version 300 es
in vec2 u;uniform mat3 uR;uniform vec2 uF;uniform vec4 uB,uM;uniform vec3 uW;uniform vec2 uA;out vec2 vU;
void main(){vU=vec2(u.x,1.-u.y);vec2 a=mix(uB.xy,uB.zw,u);float h=u.y*u.y;a.x+=uW.x*h*(sin(uW.y+u.x*3.)+.4*sin(uW.y*2.3+u.x*7.));a.y+=uW.x*.3*h*sin(uW.y*1.3+u.x*4.);
 vec2 d=(a-uA)*uM.w;float c=cos(uM.z),s=sin(uM.z);d.y*=uW.z;a=uA+vec2(d.x*c-d.y*s,d.x*s+d.y*c)+uM.xy;
 vec3 v=vec3(sin(a.x)*cos(a.y),sin(a.y),-cos(a.x)*cos(a.y))*uR;gl_Position=vec4(v.xy/uF,0.,-v.z);}`;
const LF=`#version 300 es
precision mediump float;in vec2 vU;uniform sampler2D uX;uniform float uO;out vec4 o;void main(){o=texture(uX,vU)*uO;}`;
const MISTF=`#version 300 es
precision highp float;in vec3 vD;out vec4 o;uniform vec3 uC;uniform float uM,uT;${NOISE}
void main(){vec3 d=normalize(vD);float p=degrees(asin(d.y)),a=atan(d.x,-d.z);float n=n2(vec2(a*5.+uT*.02,p*.35))*.6+n2(vec2(a*13.-uT*.03,p*.8+3.))*.4;float w=mix(1.6,4.6,uM),m=exp(-pow((p-.2)/w,2.))*uM*.62+smoothstep(.45,.8,n)*exp(-pow((p-1.5)/(w*1.8),2.))*uM*.7;m=clamp(m,0.,.93);o=vec4(uC*m,m);}`;
const PV=`#version 300 es
in vec3 a;in vec2 b;in vec4 c;uniform mat3 uR;uniform vec2 uF;uniform float uH;out vec4 vC;out vec2 vK;void main(){vec3 v=a*uR;gl_Position=vec4(v.xy/uF,0.,-v.z);gl_PointSize=max(b.x*uH,1.);vC=c;vK=vec2(floor(b.y),fract(b.y)*6.2832);}`;
const PF=`#version 300 es
precision mediump float;in vec4 vC;in vec2 vK;out vec4 o;void main(){vec2 p=gl_PointCoord*2.-1.;float r=length(p),a;if(vK.x<.5)a=smoothstep(1.,.7,r);else if(vK.x<1.5)a=pow(max(1.-r,0.),2.2);else{float s=sin(vK.y),c=cos(vK.y);p=vec2(p.x*c-p.y*s,p.x*s+p.y*c);if(vK.x>2.5){vec2 h=vec2(abs(p.x)*1.15,-p.y*1.15+.28);float d=h.y+h.x>1.?sqrt(dot(h-vec2(.25,.75),h-vec2(.25,.75)))-.3535:sqrt(min(dot(h-vec2(0,1),h-vec2(0,1)),dot(h-.5*max(h.x+h.y,0.),h-.5*max(h.x+h.y,0.))))*sign(h.x-h.y);a=smoothstep(.05,-.05,d);}else a=smoothstep(1.,.86,length(p*vec2(1.,2.1)));}a*=vC.a;o=vec4(vC.rgb*a,vK.x>.5&&vK.x<1.5?0.:a);}`;
const POST=`#version 300 es
precision highp float;in vec2 vP;out vec4 o;uniform sampler2D uX;uniform float uK,uBl,uT,uAs,uDk,uWm;${NOISE}
void main(){vec2 u=vP*.5+.5;vec3 c;if(uBl>.02){float l=uBl*5.;vec2 e=vec2(1./uAs,1.)*uBl*.012;c=vec3(0);for(int i=0;i<8;i++){float a=float(i)*.785+.3;c+=textureLod(uX,u+e*vec2(cos(a),sin(a)),l*.72).rgb;}c/=8.;}else c=texture(uX,u).rgb;
 c*=1.-.16*dot(vP,vP)*.5;c+=(h2(gl_FragCoord.xy+fract(uT)*61.)-.5)*.022;
 // eyelids: two curved lids, the upper one travels further
 float x=vP.x*min(1.,.55+.45*uAs),cur=x*x,op=1.-uK,up=mix(-.34,1.75,op)-cur*mix(.16,.55,op),lo=mix(-.34,-1.6,op)+cur*mix(.02,.42,op),sf=mix(.05,.34,op);
 float m=smoothstep(up+sf*.25,up-sf,vP.y)*smoothstep(lo-sf*.25,lo+sf*.7,vP.y);if(uK>.985)m=0.;if(uK<.004)m=1.;
 vec3 lid=vec3(.028,.012,.012)*uWm*(1.-smoothstep(.6,1.,uK)*.7);c=mix(lid,c*mix(.72,1.,op),m);o=vec4(c*(1.-uDk),1);}`;

export function createView(cv,{mobile=false,still=false}={}){
 const gl=cv.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'high-performance',preserveDrawingBuffer:still});if(!gl)return null;
 const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(x));return x};
 const prog=(v,f,at)=>{const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,v));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,f));at.forEach((n,i)=>gl.bindAttribLocation(p,i,n));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));const U={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i),k=a.name.replace('[0]','');U[k]=gl.getUniformLocation(p,a.name)}return{p,U}};
 let S={},vaoQ,vaoL,vaoP,vaoA,pbuf,abuf,back=[],front=[],nIdx,fbo,ftex,fw=0,fh=0;const NP=5200,pd=new Float32Array(NP*9);
 const sets=[{i:-1,L:[]},{i:-1,L:[]}];let cur=0,job=0,worker=null,queue=[],scale=1;
 function init(){
  S={sky:prog(FULL,SKY,['q']),ground:prog(FULL,GROUND,['q']),mist:prog(FULL,MISTF,['q']),post:prog(FULL,POST,['q']),layer:prog(LV,LF,['u']),pts:prog(PV,PF,['a','b','c']),act:prog(AV,AF,['q','p0','p1','c'])};
  const buf=(d,t=gl.ARRAY_BUFFER,u=gl.STATIC_DRAW)=>{const b=gl.createBuffer();gl.bindBuffer(t,b);gl.bufferData(t,d,u);return b},vao=f=>{const v=gl.createVertexArray();gl.bindVertexArray(v);f();gl.bindVertexArray(null);return v};
  vaoQ=vao(()=>{buf(new Float32Array([-1,-1,3,-1,-1,3]));gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0)});
  const nx=40,ny=24,v=[],ix=[];for(let y=0;y<=ny;y++)for(let x=0;x<=nx;x++)v.push(x/nx,y/ny);for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){const a=y*(nx+1)+x;ix.push(a,a+1,a+nx+1,a+1,a+nx+2,a+nx+1)}nIdx=ix.length;
  vaoL=vao(()=>{buf(new Float32Array(v));gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);buf(new Uint16Array(ix),gl.ELEMENT_ARRAY_BUFFER)});
  vaoP=vao(()=>{pbuf=buf(pd,gl.ARRAY_BUFFER,gl.DYNAMIC_DRAW);[[0,3,0],[1,2,12],[2,4,20]].forEach(([i,n,o])=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,36,o)})});
  vaoA=vao(()=>{buf(new Float32Array([0,0,1,0,0,1,1,1]));gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);abuf=buf(CAPS*STRIDE*4,gl.ARRAY_BUFFER,gl.DYNAMIC_DRAW);for(let i=0;i<3;i++){gl.enableVertexAttribArray(i+1);gl.vertexAttribPointer(i+1,4,gl.FLOAT,false,STRIDE*4,i*16);gl.vertexAttribDivisor(i+1,1)}});
  fbo=gl.createFramebuffer();ftex=null;fw=0;gl.disable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA)}
 init();
 const K=still?1.25:mobile?.95:Math.min(1.4,Math.max(1,innerWidth*Math.min(devicePixelRatio,1.5)/1920*1.05));
 const texOf=src=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!(typeof ImageBitmap!=='undefined'&&src instanceof ImageBitmap));gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);for(const w of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,w,gl.CLAMP_TO_EDGE);return t};
 const waits={};
 const take=(m,src)=>{const s=sets.find(x=>x.job===m.job);if(!s){src?.close?.();return}if(m.done){s.ready=true;s.L.sort((a,b)=>a.z-b.z);waits[m.job]?.();delete waits[m.job];return}s.L.push({...m,bmp:null,t:texOf(src)});src.close?.()};
 try{if(typeof OffscreenCanvas!=='undefined'&&new OffscreenCanvas(1,1).getContext('2d')){worker=new Worker(new URL('./paint-worker.js',import.meta.url),{type:'module'});worker.onmessage=e=>{queue.push(e.data);if(queue.length===1)setTimeout(drain,0)};worker.onerror=()=>{const again=sets.filter(s=>s.job&&!s.ready);worker.onmessage=null;worker.terminate();worker=null;queue.length=0;again.forEach(s=>local(s))}}}catch{worker=null}
 function drain(){const m=queue.shift();if(m)take(m,m.bmp);if(queue.length)setTimeout(drain,sets[cur].ready?14:0)}
 function local(s){s.L.forEach(l=>gl.deleteTexture(l.t));s.L=[];const it=paint(s.i,K),my=s.job;const step=()=>{if(s.job!==my)return;let r;try{r=it.next()}catch(e){console.error(e);r={done:1}}if(r.done){take({job:my,done:1});return}take({job:my,...r.value,c:null},r.value.c);setTimeout(step,0)};step()}
 const drop=s=>{const w=waits[s.job];delete waits[s.job];w?.()}; // whoever waited for a replaced painting is told, and asks again
 function load(slot,i){const s=sets[slot];if(s.i===i&&s.job)return s.ready?Promise.resolve():new Promise(r=>{const o=waits[s.job];waits[s.job]=()=>{o?.();r()}});drop(s);s.L.forEach(l=>gl.deleteTexture(l.t));Object.assign(s,{i,L:[],ready:false,job:++job});const p=new Promise(r=>waits[s.job]=r);worker?worker.postMessage({i,K,job:s.job}):local(s);return p}
 // the scene now, and the next one painted in the background
 let turn=0,pending=0;const show=async i=>{const my=++turn;pending++;try{while(my===turn&&!(sets[cur].i===i&&sets[cur].ready)){const o=1-cur,s=sets[o];await load(o,i);if(my===turn&&s.i===i&&s.ready){cur=o;fw&&seedAir(i)}}}finally{pending--}};
 const prepare=i=>pending||load(1-cur,i),isReady=i=>sets.some(s=>s.i===i&&s.ready);

 /* weather and small lives, all computed as directions from the eye */
 let air=[],shells=[],nextShell=0,rnd=(a,b)=>a+Math.random()*(b-a);
 function seedAir(i){const s=SCENES[i],n={snow:s.few?300:620,petals:s.few?46:110,hearts:70,leaves:s.few?34:80,fireflies:64,none:0}[s.fall]*(mobile?.75:1);air=[];shells=[];nextShell=0;
  const all=[...sets[cur].L,...(sets[cur].i===i?A.cast(i):[])].sort((a,b)=>a.z-b.z);back=all.filter(l=>l.z<3);front=all.filter(l=>l.z>=3);
  for(let k=0;k<n;k++)air.push({x:rnd(-9,9),y:rnd(-1.7,7),z:rnd(-9,3),s:Math.random(),p:rnd(0,6.28),c:k});}
 let np=0;const put=(x,y,z,size,shape,c,a)=>{if(np>=NP)return;const o=np++*9;pd[o]=x;pd[o+1]=y;pd[o+2]=z;pd[o+3]=size;pd[o+4]=shape;pd[o+5]=c[0];pd[o+6]=c[1];pd[o+7]=c[2];pd[o+8]=a};
 const dir=(a,p)=>[Math.sin(a)*Math.cos(p),Math.sin(p),-Math.cos(a)*Math.cos(p)];
 const HE=['#e5405c','#ff8aa3','#ffd3dc','#f2607c'].map(rgb),FW=['#ffd76a','#ff7a8c','#8fd8ff','#ffffff','#c79aff','#8ff0c0'].map(rgb),W1=[1,1,1];
 function burst(t){const p=dir(yaw(rnd(620,1290)),pit(rnd(150,330)));shells.push({t,a:Math.atan2(p[0],-p[2]),p:Math.asin(p[1]),c:FW[Math.random()*6|0],c2:FW[Math.random()*6|0],n:mobile?56:84,r:rnd(.13,.25),ring:Math.random()<.18,j:Array.from({length:92},()=>[Math.random()*6.283,Math.sqrt(Math.random()),Math.random()])});onburst?.('burst',Math.max(-1,Math.min(1,p[0]*2.4)),1)}
 let onburst=null;const A=createActors({mobile,emit:(n,p,k)=>onburst?.(n,p,k),spark:(X,Y,size,shape,c,a)=>put(...dir(yaw(X),pit(Y)),size,shape,c,a)});
 function weather(s,t,dt,front){
  if(!front){if(!s.props.includes('fireworks'))return;if(t>nextShell){burst(t);if(Math.random()<.3)burst(t+.18);nextShell=t+rnd(.45,1.1)}
   shells=shells.filter(b=>t-b.t<3.1);for(const b of shells){const e=t-b.t;if(e<0)continue;const rise=.42;if(e<rise){const u=e/rise,h=pit(585)+(b.p-pit(585))*(1-(1-u)*(1-u)),d=dir(b.a,h);put(...d,.014,1.0,b.c,.9);put(...dir(b.a,h-.012),.009,1,b.c,.5);continue}
    const q=(e-rise)/2.6,ex=1-Math.pow(1-Math.min(q*1.5,1),3.2),f=Math.pow(1-q,1.5);if(q<.3)put(...dir(b.a,b.p),.6,1,b.c,.32*(1-q/.3));
    for(let k=0;k<b.n;k++){const[a,r0,m]=b.j[k],R=(b.ring?.9+.1*r0:.25+.75*r0)*b.r,c=k%4?b.c:b.c2,tw=q>.5?.4+.6*Math.sin(t*26+m*40):1;
     for(let h=0;h<5;h++){const qq=q-h*.022;if(qq<0)break;const ex=1-Math.pow(1-Math.min(qq*1.4,1),3.2),x=b.a+Math.cos(a)*R*ex,y=b.p+Math.sin(a)*R*ex-qq*qq*.09,z=f*tw*(1-h*.19);put(...dir(x,y),.021*(1-h*.14),1.0,c,Math.min(1,z*1.15));if(h<3)put(...dir(x,y),.0052-h*.0011,0,c,z);if(!h)put(...dir(x,y),.0026,0,W1,z*.8);if(!h&&k%2)put(...dir(b.a+(x-b.a)*1.05,-y*.42-.012+Math.sin(k)*.004),.012,1,c,f*.4)}}}return}
  const P=s,k=s.fall,wind=Math.sin(t*.21)*.5+.5;
  for(const q of air){
   if(k==='fireflies'){const x=q.x+Math.sin(t*.3+q.p)*.8,z=q.z*.75-1.2,y=-1.35+((q.y+1.7)/8.7)*1.5+Math.sin(t*.5+q.p*2)*.16,l=Math.hypot(x,y,z),b=Math.pow(.5+.5*Math.sin(t*1.1+q.p*3),2);if(z>-1.4)continue;put(x/l,y/l,z/l,.3/l*(.5+b*.5),1.0,[1,.86,.48],.75*b);put(x/l,y/l,z/l,.03/l,0,[1,.97,.8],b);continue}
   const sp=k==='snow'?.55+.4*q.s:k==='petals'||k==='hearts'?.42+.3*q.s:.75+.4*q.s;q.y-=sp*dt;q.x+=(k==='snow'?-.25:-.75-.7*wind)*dt+Math.sin(t*1.2+q.p)*dt*.35;if(q.y<-1.7){q.y=6.5;q.x=rnd(-9,9);q.z=rnd(-9,3)}if(q.x<-9)q.x+=18;
   const l=Math.hypot(q.x,q.y,q.z);const nr=k==='snow'?1.1:2.3;if(l<nr)continue;const fd=Math.min(1,(l-nr)*1.5)*Math.min(1,(6.5-q.y)*1.2);
   if(k==='snow')put(q.x/l,q.y/l,q.z/l,(.028+.03*q.s)/l+.0016,0,W1,.92*fd);else if(k==='hearts')put(q.x/l,q.y/l,q.z/l,(.095+.05*q.s)/l+.002,3+((.5+.09*Math.sin(t*1.1+q.p)*(q.c&1?1:-1)+(q.s-.5)*.12+.5)%1),HE[q.c&3],fd);else{const c=P._leaf[k==='petals'?1+(q.c&1):q.c%3];put(q.x/l,q.y/l,q.z/l,(k==='petals'?.075:.11)/l*(.7+.5*q.s)+.002,2+((t*.22*(q.s+.4)+q.p)%1),c,fd)}}
  if(s.props.includes('fire')){for(let i=0;i<22;i++){const u=(t*.32+i*.137)%1,a=yaw(1040+Math.sin(i*7+t*1.6+u*5)*26*(.3+u)),p=pit(985-u*230);put(...dir(a,p),.0062*(1-u*.6),1.0,[1,.62,.25],(1-u)*1.1)}put(...dir(yaw(1040),pit(970)),.42,1,[1,.5,.18],.34+.06*Math.sin(t*11)+.04*Math.sin(t*17))}
 }
 SCENES.forEach(s=>{s._=Object.fromEntries(['sun','glint','foam','fg'].map(k=>[k,rgb(s[k])]));s._sky=new Float32Array(s.sky.flatMap(rgb));s._sea=new Float32Array(s.sea.flatMap(rgb));s._sand=new Float32Array(s.sand.flatMap(rgb));s._leaf=[0,1,2].map(i=>rgb(s.leaf[i]||s.leaf[0]))});

 /* how each moving layer moves: [yaw, pitch, turn, size, swing, squash, opacity] */
 const M={balloon0:e=>[...A.balloonAt(0,e),1,0,1,1],balloon1:e=>[...A.balloonAt(1,e),1,0,1,1],balloon2:e=>[...A.balloonAt(2,e),1,0,1,1],sway:t=>[0,0,0,1,.0045,1,1],bob:t=>[Math.sin(t*.13)*.012,Math.sin(t*.8)*.0022,Math.sin(t*.63)*.025,1,0,1,1],sail:t=>[t*.0006%.12,0,Math.sin(t*.7)*.03,1,0,1,1],glow:t=>[0,0,0,1,0,1,.93+.05*Math.sin(t*9)+.02*Math.sin(t*23)],twinkle:t=>[0,0,0,1,.0045,1,.72+.28*Math.sin(t*2.1)],flame:t=>[0,0,0,1+.05*Math.sin(t*9),.012,1+.13*Math.sin(t*12)+.07*Math.sin(t*19),1]};
 const layer=(l,m,t)=>{const U=S.layer.U,b=[yaw(l.r[0]),pit(l.r[3]),yaw(l.r[2]),pit(l.r[1])];gl.uniform4f(U.uB,...b);gl.uniform4f(U.uM,m[0],m[1],m[2],m[3]);gl.uniform3f(U.uW,m[4],t*(l.anim==='flame'?7:.9),m[5]);gl.uniform2f(U.uA,(b[0]+b[2])/2,l.anim==='flame'?b[1]:(b[1]+b[3])/2);gl.uniform1f(U.uO,m[6]);gl.bindTexture(gl.TEXTURE_2D,l.t);gl.drawElements(gl.TRIANGLES,nIdx,gl.UNSIGNED_SHORT,0)};

 const st={yaw:0,pitch:0,lid:0,blur:0,dark:0};let F=[1,1],Rm=new Float32Array(9),W=1,H=1,lastT=0,t0=0;
 function size(){const dpr=still?1:Math.min(devicePixelRatio||1,mobile?1.75:1.5);W=cv.clientWidth||innerWidth;H=cv.clientHeight||innerHeight;const w=Math.max(2,Math.round(W*dpr*scale)),h=Math.max(2,Math.round(H*dpr*scale));if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
  const as=w/h,vf=as>=1.5?52:as>1?52+(1.5-as)*16:60+Math.min(12,(1-as)*22),ty=Math.tan(vf*RAD/2);F=[ty*as,ty];
  if(F[0]>1.05){F=[1.05,1.05/as]}
  if(fw!==w||fh!==h){fw=w;fh=h;if(ftex)gl.deleteTexture(ftex);ftex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,ftex);gl.texStorage2D(gl.TEXTURE_2D,Math.floor(Math.log2(Math.max(w,h)))+1,gl.RGBA8,w,h);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);for(const q of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,q,gl.CLAMP_TO_EDGE);gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,ftex,0)}}
 const full=(s)=>{gl.useProgram(s.p);if(s.U.uR)gl.uniformMatrix3fv(s.U.uR,false,Rm);if(s.U.uF)gl.uniform2f(s.U.uF,...F);gl.bindVertexArray(vaoQ)};
 const points=()=>{if(!np)return;gl.useProgram(S.pts.p);gl.uniformMatrix3fv(S.pts.U.uR,false,Rm);gl.uniform2f(S.pts.U.uF,...F);gl.uniform1f(S.pts.U.uH,fh/F[1]/2);gl.bindVertexArray(vaoP);gl.bindBuffer(gl.ARRAY_BUFFER,pbuf);gl.bufferSubData(gl.ARRAY_BUFFER,0,pd.subarray(0,np*9));gl.drawArrays(gl.POINTS,0,np);np=0};
 function frame(ms){
  if(gl.isContextLost())return;const t=ms/1000,dt=Math.min(.05,Math.max(0,t-lastT));lastT=t;size();
  const set=sets[cur],s=SCENES[Math.max(0,set.i)],y=-st.yaw,p=st.pitch+Math.sin(t*.45)*.0022,cy=Math.cos(y),sy=Math.sin(y),cp=Math.cos(p),sp=Math.sin(p);
  Rm.set([cy,0,-sy, sy*sp,cp,cy*sp, sy*cp,-sp,cy*cp]);
  gl.bindFramebuffer(gl.FRAMEBUFFER,st.dark<1?fbo:null);gl.viewport(0,0,fw,fh);
  if(st.dark<1&&st.lid<.99){
   const sun=dir(s.at[0]*RAD,s.at[1]*RAD);
   full(S.sky);let U=S.sky.U;gl.uniform3fv(U.uS,s._sky);gl.uniform3f(U.uSun,...sun);gl.uniform3f(U.uSunC,...s._.sun);gl.uniform1f(U.uT,t);gl.uniform1f(U.uGlow,s.glow);gl.uniform1f(U.uRays,s.rays);gl.uniform1f(U.uStars,s.stars||0);gl.uniform1f(U.uSunR,s.time==='midday'?2.1:2.75);gl.drawArrays(gl.TRIANGLES,0,3);
   const useL=()=>{gl.useProgram(S.layer.p);gl.uniformMatrix3fv(S.layer.U.uR,false,Rm);gl.uniform2f(S.layer.U.uF,...F);gl.bindVertexArray(vaoL)};const e=t-t0;
   const draw=L=>{useL();for(const l of L){if(l.act){A.reset();l.act(t,e,dt);if(A.n){gl.useProgram(S.act.p);gl.uniformMatrix3fv(S.act.U.uR,false,Rm);gl.uniform2f(S.act.U.uF,...F);gl.uniform1f(S.act.U.uC,l.cut);gl.bindVertexArray(vaoA);gl.bindBuffer(gl.ARRAY_BUFFER,abuf);gl.bufferSubData(gl.ARRAY_BUFFER,0,A.buf.subarray(0,A.n*STRIDE));gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,A.n)}points();useL();continue}if(l.anim==='dolphin'){const ph=(e*.2+.07)%1;for(let k=0;k<3;k++){const u=(ph-k*.085)/.34;if(u<=0||u>=1)continue;const x=[0,-86,-168][k]+u*150+150;gl.enable(gl.SCISSOR_TEST);horizonClip();layer(l,[x/D*RAD,(Math.sin(u*Math.PI)*46-34)/D*RAD,(.5-u)*1.9,[.84,.72,.62][k],0,1,1],t);gl.disable(gl.SCISSOR_TEST)}continue}if(l.anim==='cloud'){const c=(yaw(l.r[0])+yaw(l.r[2]))/2,q=(pit(l.r[1])+pit(l.r[3]))/2,x=Math.sin(t*.006+c)*.03+t*.0002;layer(l,[x,0,-Math.atan(Math.tan(q)*Math.sin(Math.max(-1.4,Math.min(1.4,c+x-st.yaw)))),1,0,1,1],t);continue}layer(l,l.anim?M[l.anim](l.anim.startsWith('balloon')?e:t):[0,0,0,1,0,1,1],t)}};
   draw(back);weather(s,t,dt,false);points();
   full(S.ground);U=S.ground.U;gl.uniform3fv(U.uSea,s._sea);gl.uniform3fv(U.uSand,s._sand);gl.uniform3f(U.uGl,...s._.glint);gl.uniform3f(U.uFo,...s._.foam);gl.uniform3f(U.uFg,...s._.fg);gl.uniform3f(U.uSunC,...s._.sun);const G=(k,v)=>U[k]&&gl.uniform1f(U[k],v);G('uT',t);G('uGlint',s.glints);G('uIce',s.ice||0);G('uSnow',s.snow||0);G('uSunY',s.at[0]*RAD);G('uPx',2*F[1]/fh);G('uRough',s.rough||0);G('uCalm',s.calm||0);gl.drawArrays(gl.TRIANGLES,0,3);
   if(s.props.includes('fireworks')){weather(s,t,0,false);reflectOnly();points()}
   draw(front.filter(l=>l.z<4));full(S.mist);gl.uniform3f(S.mist.U.uC,...s._sky.subarray(12,15));gl.uniform1f(S.mist.U.uM,s.mist);gl.uniform1f(S.mist.U.uT,t);gl.drawArrays(gl.TRIANGLES,0,3);
   draw(front.filter(l=>l.z>=4));weather(s,t,dt,true);points()}
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,fw,fh);full(S.post);const U=S.post.U;gl.bindTexture(gl.TEXTURE_2D,ftex);const bl=st.blur;if(bl>.02){gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)}else gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.uniform1f(U.uK,st.lid);gl.uniform1f(U.uBl,bl);gl.uniform1f(U.uT,still?0:t);gl.uniform1f(U.uAs,fw/fh);gl.uniform1f(U.uDk,st.dark);gl.uniform1f(U.uWm,s.dim>.2?1:1.5);gl.drawArrays(gl.TRIANGLES,0,3)}
 // keep only the mirrored sparks (below the horizon) for the pass that sits on the water
 function reflectOnly(){let n=0;for(let i=0;i<np;i++)if(pd[i*9+1]<0){pd.copyWithin(n*9,i*9,i*9+9);n++}np=n}
 // dolphins are cut off at the water line
 function horizonClip(){const p=Math.tan(pit(612)-st.pitch)/F[1],y=Math.round((p*.5+.5)*fh);gl.scissor(0,Math.max(0,y),fw,Math.max(1,fh-y))}
 cv.addEventListener('webglcontextlost',e=>e.preventDefault());cv.addEventListener('webglcontextrestored',()=>{init();const i=sets[cur].i;sets.forEach(s=>{const w=s.job;Object.assign(s,{i:-1,L:[],job:0,ready:false});waits[w]?.();delete waits[w]});pending||show(i)});
 return{st,show:async i=>{await show(i);seedAir(i);t0=lastT},prepare,isReady,frame,get scene(){return sets[cur].i},setScale(v){scale=v},get fov(){return F},set onburst(f){onburst=f}}}
