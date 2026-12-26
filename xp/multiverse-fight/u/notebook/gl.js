// Paper and ink on the graphics chip. One paper pass, then ink lines and blank-paper fills in painter's order.
import{NT}from'./pen.js';
const COMMON=`#version 300 es
precision highp float;precision highp int;
uniform sampler2D N;uniform vec4 C;uniform vec4 Q;`; // C: page to pixels (scale x, offset x, offset y, page units per pixel). Q: W,H,desk edge left,right
const SHADE=`
float lamp(vec2 f){vec2 q=vec2(f.x/Q.x,1.-f.y/Q.y)*vec2(1600.,900.);float a=1.07-.30*smoothstep(200.,1500.,length((q-vec2(480.,180.))*vec2(.78,1.05)));return a*(1.-.40*smoothstep(480.,1080.,distance(q,vec2(760.,430.))));}
vec3 blank(vec2 p,out vec4 n){n=texture(N,p/512.);vec4 l=texture(N,p/2300.+.37);float t=.952+.030*(n.r-.5)+.034*(n.g-.5);float sw=(l.a-.5)*.055+(texture(N,p/900.).a-.5)*.018;return vec3(t,t*.982,t*.93)*(1.+sw);}
float spine(float x){return(1.-.42*exp(-max(0.,x-Q.z)/26.))*(1.-.12*exp(-max(0.,Q.w-x)/18.));}
vec3 tone(vec3 v){v*=vec3(1.015,.985,.95);return mix(v,.86+(1.-exp(-(v-.86)*6.))*.14,step(.86,v));}
`;
const PAGE_VS=`#version 300 es
void main(){gl_Position=vec4(vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.,0.,1.);}`;
const PAGE_FS=COMMON+SHADE+`out vec4 o;uniform float M;
float ln(float q,float s){q=abs(fract(q/25.+.5)-.5)*25.;return exp(-q*q/(s*s))*.62/s;}
void main(){vec2 p=vec2((gl_FragCoord.x-C.y)/C.x,(Q.y-gl_FragCoord.y-C.z)/C.x);vec4 n;vec3 c=blank(p,n);
 vec2 w=(vec2(texture(N,vec2(.21,p.y/2400.)).a,texture(N,vec2(p.x/2400.,.63)).a)-.5)*3.;float s=max(.62,.62*C.w);vec2 g=p-w*.7+vec2(6.,-5.);
 float gd=max(ln(g.x,s),ln(g.y,s))*(.30+.16*n.r);c*=1.-gd*vec3(.50,.27,.10);
 float mg=(p.x-Q.z-72.5)/max(.9,.8*C.w);c*=1.-exp(-mg*mg)*.5*vec3(.12,.62,.52);
 float L=lamp(gl_FragCoord.xy),re=Q.w+w.x*.6,le=Q.z,aa=C.w*.7;
 float hy=(fract((p.y-26.)/37.+.5)-.5)*37.,hd=length(max(vec2(abs(p.x-Q.z-30.),abs(hy))-3.,0.))-4.5;
 float pap=smoothstep(le-aa,le+aa,p.x)*(1.-smoothstep(re-aa,re+aa,p.x))*smoothstep(-.6-aa*.5,.8+aa*.5,hd);
 vec3 col=c*spine(p.x)*L;
 if(pap<.999){float gr=texture(N,vec2(p.x*.0045+texture(N,p/3000.).a*.08,p.y*.00035)).a*.55+texture(N,vec2(p.x*.02+.3,p.y*.0011)).a*.3+texture(N,vec2(p.x/260.,p.y/5200.)).r*.25;float wd=.42+.75*gr;
  float ds=p.x>re?.30+.7*smoothstep(0.,34.,p.x-re):p.x<le?.45+.55*smoothstep(0.,30.,le-p.x):.30;vec3 d=vec3(.33,.205,.125)*wd*ds;
  if(p.x>re&&p.x<re+5.)d=vec3(.9,.9,.82)*(.55+.22*fract((p.x-re)*.5));col=mix(d*L,col,pap);}
 o=vec4(tone(col)+(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5)-.5)*.012,1.);}`;
const LINE_VS=`#version 300 es
precision highp float;uniform vec4 C;uniform vec4 Q;
layout(location=0)in vec3 A;layout(location=1)in vec3 B;layout(location=2)in vec3 D;layout(location=3)in vec3 E;layout(location=4)in vec4 cb;layout(location=5)in vec4 cd;
out vec4 c;out vec2 e;out vec2 p;
vec2 nrm(vec2 v){float l=length(v);return l>1e-4?vec2(-v.y,v.x)/l:vec2(0.);}
void main(){if(D.z<0.||(cb.a+cd.a)==0.){gl_Position=vec4(2.,2.,2.,1.);return;}
 float k=float(gl_VertexID>>1),s=float(gl_VertexID&1)*2.-1.;vec2 n=nrm(D.xy-B.xy),m=n;
 if(k<.5){if(B.z>0.)m=n+nrm(B.xy-A.xy);}else if(E.z>0.)m=n+nrm(E.xy-D.xy);
 float l=length(m);m=l>.3?m/l:n;m/=max(.6,dot(m,n));
 vec2 q=mix(B.xy,D.xy,k);float h=mix(abs(B.z),D.z,k),w=max(h,.3*C.w)+.8*C.w;e=vec2(s*w,h);c=mix(cb,cd,k);p=q+m*s*w;
 vec2 x=vec2(p.x*C.x+C.y,p.y*C.x+C.z);gl_Position=vec4(x.x/Q.x*2.-1.,1.-x.y/Q.y*2.,0.,1.);}`;
const LINE_FS=COMMON+SHADE+`in vec4 c;in vec2 e;in vec2 p;out vec4 o;
void main(){float a=c.a*clamp((e.y-abs(e.x))/C.w+.5,0.,1.)*step(Q.z,p.x)*step(p.x,Q.w);vec4 n=texture(N,p/512.);vec3 b=vec3(.952,.935,.885);if(c.b<.99)a*=.50+.62*smoothstep(.18,.62,n.b);a=min(a,1.);o=vec4(tone(b*c.rgb*spine(p.x)*lamp(gl_FragCoord.xy))*a,a);}`;
const FILL_VS=`#version 300 es
precision highp float;uniform vec4 C;uniform vec4 Q;layout(location=0)in vec2 A;layout(location=1)in vec4 cb;out vec4 c;out vec2 p;
void main(){c=cb;p=A;vec2 x=vec2(p.x*C.x+C.y,p.y*C.x+C.z);gl_Position=vec4(x.x/Q.x*2.-1.,1.-x.y/Q.y*2.,0.,1.);}`;
const FILL_FS=COMMON+SHADE+`in vec4 c;in vec2 p;out vec4 o;void main(){vec4 n;vec3 b=blank(p,n);float a=c.a*step(Q.z,p.x)*step(p.x,Q.w);if(c.b<.99)a*=.86+.28*n.g;o=vec4(tone(b*c.rgb*spine(p.x)*lamp(gl_FragCoord.xy))*a,a);}`;
const PIC_VS=`#version 300 es
precision highp float;uniform vec4 C;uniform vec4 Q;uniform vec4 R;uniform vec4 T;out vec2 u;out vec2 p;
void main(){vec2 k=vec2(gl_VertexID&1,gl_VertexID>>1);u=mix(T.xy,T.zw,k);p=mix(R.xy,R.zw,k);vec2 x=vec2(p.x*C.x+C.y,p.y*C.x+C.z);gl_Position=vec4(x.x/Q.x*2.-1.,1.-x.y/Q.y*2.,0.,1.);}`;
const PIC_FS=COMMON+SHADE+`in vec2 u;in vec2 p;uniform sampler2D I;out vec4 o;void main(){vec4 t=texture(I,u);float l=lamp(gl_FragCoord.xy);o=vec4(t.rgb*l,t.a);}`;

export function press(canvas){
 const gl=canvas.getContext('webgl2',{antialias:false,alpha:false,depth:false,stencil:false,powerPreference:'high-performance',preserveDrawingBuffer:true});if(!gl)throw Error('no webgl2');
 const prog=(v,f)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));gl.attachShader(p,o)}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));const u={};for(const n of['N','C','Q','M','I','R','T'])u[n]=gl.getUniformLocation(p,n);return{p,u}};
 const page=prog(PAGE_VS,PAGE_FS),line=prog(LINE_VS,LINE_FS),fill=prog(FILL_VS,FILL_FS),pic=prog(PIC_VS,PIC_FS);
 // paper noise, repeats every 512: fine grain, fibres, tooth, slow swell
 {const Z=512,d=new Uint8Array(Z*Z*4),h=(x,y,m)=>NT[((x%m+m)%m)+((y%m+m)%m)*256&65535],s=t=>t*t*(3-2*t),tab=(n,ny,sd)=>{const px=new Float32Array(Z),ix=new Int32Array(Z);for(let i=0;i<Z;i++){const q=i*n/Z;ix[i]=q|0;px[i]=s(q-(q|0))}return(x,y)=>{const q=y*ny/Z,j=q|0,v=s(q-j),i=ix[x],u=px[x],j1=(j+1)%ny,i1=(i+1)%n,a=NT[(i+j*317+sd)&65535],b=NT[(i1+j*317+sd)&65535],c=NT[(i+j1*317+sd)&65535],e=NT[(i1+j1*317+sd)&65535];return a+(b-a)*u+(c-a+(a-b-c+e)*u)*v}};
  const a=tab(400,400,1),b=tab(160,140,999),c1=tab(48,500,77),c2=tab(500,48,4177),t1=tab(230,230,3111),l1=tab(6,6,55),l2=tab(13,13,9001),l3=tab(29,29,501);
  for(let y=0,o=0;y<Z;y++)for(let x=0;x<Z;x++){d[o++]=255*(a(x,y)*.65+b(x,y)*.35);d[o++]=255*(c1(x,y)*.5+c2(x,y)*.5);d[o++]=255*(a(x,y)*.4+t1(x,y)*.6);d[o++]=255*(l1(x,y)*.6+l2(x,y)*.27+l3(x,y)*.13)}
  const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,Z,Z,0,gl.RGBA,gl.UNSIGNED_BYTE,d);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)}
 const LV=gl.createVertexArray(),FV=gl.createVertexArray(),EV=gl.createVertexArray(),SV=gl.createVertexArray(),LB=gl.createBuffer(),FB=gl.createBuffer(),SB=gl.createBuffer();
 const lp=o=>{gl.vertexAttribPointer(0,3,gl.FLOAT,false,16,o);gl.vertexAttribPointer(1,3,gl.FLOAT,false,16,o+16);gl.vertexAttribPointer(2,3,gl.FLOAT,false,16,o+32);gl.vertexAttribPointer(3,3,gl.FLOAT,false,16,o+48);gl.vertexAttribPointer(4,4,gl.UNSIGNED_BYTE,true,16,o+28);gl.vertexAttribPointer(5,4,gl.UNSIGNED_BYTE,true,16,o+44)};
 for(const[v,b]of[[LV,LB],[SV,SB]]){gl.bindVertexArray(v);gl.bindBuffer(gl.ARRAY_BUFFER,b);for(let i=0;i<6;i++){gl.enableVertexAttribArray(i);gl.vertexAttribDivisor(i,1)}lp(0)}
 gl.bindVertexArray(FV);gl.bindBuffer(gl.ARRAY_BUFFER,FB);gl.enableVertexAttribArray(0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(0,2,gl.FLOAT,false,12,0);gl.vertexAttribPointer(1,4,gl.UNSIGNED_BYTE,true,12,8);gl.bindVertexArray(null);
 // what gets drawn this frame
 const LN=90000,FN=60000,P={gl,L:new Float32Array(LN*4),ln:1,F:new Float32Array(FN*3),fn:0,runs:[],mode:0,at:0};P.LU=new Uint32Array(P.L.buffer);P.FU=new Uint32Array(P.F.buffer);P.L[2]=-1;
 const cut=m=>{if(P.mode==m)return;const e=P.mode==1?P.ln:P.fn;if(P.mode&&e>P.at)P.runs.push([P.mode,P.at,e-P.at]);P.mode=m;P.at=m==1?P.ln:P.fn};
 P.lines=n=>{cut(1);return P.ln+n<LN-4};P.fills=n=>{cut(2);return P.fn+n<FN};
 P.start=()=>{P.ln=1;P.fn=0;P.runs.length=0;P.mode=0};
 let sb=[];P.still=(f,cols,buckets)=>{sb=buckets;const u=new Uint32Array(f.buffer);for(let i=0,k=0;i<f.length;i+=4,k++)u[i+3]=cols[k];gl.bindBuffer(gl.ARRAY_BUFFER,SB);gl.bufferData(gl.ARRAY_BUFFER,f,gl.STATIC_DRAW)};
 P.picture=(c,rep)=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);const w=rep?gl.REPEAT:gl.CLAMP_TO_EDGE;gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,w);gl.activeTexture(gl.TEXTURE0);return t};
 const use=(p,C,Q)=>{gl.useProgram(p.p);gl.uniform1i(p.u.N,0);if(p.u.I)gl.uniform1i(p.u.I,1);gl.uniform4f(p.u.C,...C);gl.uniform4f(p.u.Q,...Q)};
 P.print=(C,Q,under,over)=>{cut(0);gl.viewport(0,0,Q[0],Q[1]);gl.disable(gl.BLEND);gl.bindVertexArray(EV);use(page,C,Q);gl.drawArrays(gl.TRIANGLES,0,3);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  const pics=l=>{if(!l.length)return;gl.bindVertexArray(EV);use(pic,C,Q);gl.activeTexture(gl.TEXTURE1);for(const q of l){gl.bindTexture(gl.TEXTURE_2D,q.t);gl.uniform4f(pic.u.R,...q.r);gl.uniform4f(pic.u.T,...q.uv);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}gl.activeTexture(gl.TEXTURE0)};
  pics(under);use(line,C,Q);use(fill,C,Q);
  {const x0=-C[1]/C[0],x1=(Q[0]-C[1])/C[0],y0=-C[2]/C[0],y1=(Q[1]-C[2])/C[0];gl.bindVertexArray(SV);gl.bindBuffer(gl.ARRAY_BUFFER,SB);gl.useProgram(line.p);for(const b of sb)if(b.x0<x1&&b.x1>x0&&b.y0<y1&&b.y1>y0){lp((b.a-1)*16);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,b.n)}}
  P.L[P.ln*4+2]=-1;P.L[P.ln*4+6]=-1;P.L[P.ln*4+10]=-1;gl.bindBuffer(gl.ARRAY_BUFFER,FB);gl.bufferData(gl.ARRAY_BUFFER,P.F.subarray(0,P.fn*3),gl.STREAM_DRAW);gl.bindBuffer(gl.ARRAY_BUFFER,LB);gl.bufferData(gl.ARRAY_BUFFER,P.L.subarray(0,(P.ln+3)*4),gl.STREAM_DRAW);
  for(const[m,a,n]of P.runs)if(m==1){gl.useProgram(line.p);gl.bindVertexArray(LV);lp((a-1)*16);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,n)}else{gl.useProgram(fill.p);gl.bindVertexArray(FV);gl.drawArrays(gl.TRIANGLES,a,n)}
  pics(over);gl.bindVertexArray(null)};
 return P}
