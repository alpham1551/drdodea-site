// Brush, paper and water on the graphics chip. Everything that moves is brushed into one wet layer (F); then the layer is soaked into the paper together with the landscape.
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
export const NT=new Float32Array(65536);{let s=77;for(let i=0;i<65536;i++){s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;NT[i]=((t^t>>>14)>>>0)/4294967296}}
const HEAD=`#version 300 es
precision highp float;precision highp int;uniform sampler2D B;uniform vec4 C;uniform vec4 Q;`; // C: page to pixels (scale, offset x, offset y, page units per pixel). Q: W,H,boil,-
const VS=HEAD+`layout(location=0)in vec4 A;layout(location=1)in vec2 L;layout(location=2)in vec4 c;layout(location=3)in vec4 q;out vec4 uv;out vec2 len;out vec4 col;out vec4 par;out vec2 pg;
void main(){uv=vec4(A.zw,0.,0.);len=L;col=c;par=q*255.;pg=A.xy;vec2 x=A.xy*C.x+C.yz;gl_Position=vec4(x.x/Q.x*2.-1.,1.-x.y/Q.y*2.,0.,1.);}`;
// par: seed, dryness 0..200, kind, nominal width. len: half width (or length), total length
const FS=HEAD+`in vec4 uv;in vec2 len;in vec4 col;in vec4 par;in vec2 pg;out vec4 o;
void main(){int k=int(par.z+.5);float sd=par.x*.137,aa=C.w,dry=par.y/200.;vec3 ink=col.rgb;
 if(k==0){ // one stroke of a bristle brush: uv = across -1..1, along in page units
  float hw=len.x,s=uv.y,x=uv.x,r=max(hw*.75,.5),e=max(0.,1.-min(s,len.y-s)/r);
  vec4 n=texture(B,vec2(x*par.w/430.+sd,s/1500.+sd*3.7)),w=texture(B,vec2(s/310.+sd*1.7+Q.z*.37,x*.02+sd));
  n.g=texture(B,vec2(x*par.w/520.+sd*1.3,s/620.+sd*2.9)).g;float d=hw*(1.-length(vec2(x,e)))+(w.b-.5)*min(hw*.5,1.9)+(w.a-.5)*min(hw*.45,2.4);
  float a=smoothstep(-.5*aa,.9*aa,d),g=n.r*.62+n.g*.38,cv=dry<.02?1.:smoothstep(dry*.86-.13,dry*.86+.09,g+.03);
  a*=cv*col.a*(.86+.30*n.g);o=vec4(ink,1.)*min(a,1.);return;}
 if(k==1){ // cloth full of ink, brushed along the fall: uv = across 0..1, along 0..1 (a little over 1: bristles leave the hem)
  float f=uv.x,v=uv.y,X=f*par.w;vec4 n=texture(B,vec2(X/430.+sd,v*len.x/1500.+sd*3.1)),m=texture(B,vec2(X/1900.+sd*2.3,v*.05+sd));
  float hem=smoothstep(.80,1.07,v)*len.y,g=n.r*.6+n.g*.4;float cut=smoothstep(hem*1.05-.10,hem*1.05+.03,g+.06);
  float fold=smoothstep(.66,.95,m.g)*smoothstep(.02,.35,v),D=.05+.55*fold+.42*hem+dry*.4;float cv=smoothstep(D-.16,D+.10,g+.05);
  float wet=.95+.05*smoothstep(.3,.6,m.a);vec3 c=mix(vec3(1.),ink,cv*wet*col.a);
  float ed=min(f,1.-f)*par.w*.7;float a=cut*smoothstep(0.,1.2,ed+(n.b-.5)*2.);o=vec4(c,1.)*a;return;}
 if(k==2){ // cloth left white, with a wet grey shade on one side and along the folds
  float f=uv.x,v=uv.y,X=f*par.w;vec4 m=texture(B,vec2(X/1500.+sd*2.3,v*.045+sd)),n=texture(B,pg/420.);vec4 n2=texture(B,vec2(X/520.+sd,v*len.x/1700.));
  float e=(m.b-.5)*.22,t=smoothstep(.42+e,1.05+e,f)*1.1+(1.-smoothstep(.0,.22+e,f))*.35+smoothstep(.55,.95,m.g)*.75*smoothstep(0.,.3,v);
  t*=(.72+.5*n.a)*(.78+.4*n2.g);t+=smoothstep(.7,1.,v)*.18;t=clamp(t*dry*1.9,0.,.8);o=vec4(mix(vec3(1.),ink,t),1.)*col.a;return;}
 if(k==3){vec4 n=texture(B,pg/420.);o=vec4(mix(vec3(1.),ink,dry*(.7+.6*n.a)),1.)*col.a;return;} // plain fill, dry = how much ink
 if(k==4){ // a drop that blooms: uv -1..1, dry = age 0..1
  float r=length(uv.xy),an=atan(uv.y,uv.x);vec2 u=uv.xy;vec4 n=texture(B,pg/300.+sd),w=texture(B,vec2(cos(an),sin(an))*.09+sd);float R=.32+.34*sqrt(dry)+(w.a-.5)*.20+(w.b-.5)*.16*dry+(n.a-.5)*.22*dry;
  float a=1.-smoothstep(R-.05-.42*dry,R+.03+.12*dry,r),rim=smoothstep(R-.22,R-.02,r)*a;float k2=mix(1.,.20,smoothstep(0.,.55,dry))*(1.-smoothstep(.55,1.,dry));
  a=clamp(a*k2+rim*.30*smoothstep(.1,.5,dry)*(1.-smoothstep(.5,1.,dry)),0.,1.);o=vec4(ink,1.)*a*col.a;return;}
 if(k==5){ // soft wash cloud: dry = age
  float r=length(uv.xy);vec4 n=texture(B,pg/520.+sd-vec2(0.,dry*.03)),m=texture(B,pg/190.+sd);float f=1.-r+(n.a-.5)*.9+(m.a-.5)*.35;float a=smoothstep(.08+dry*.35,.75+dry*.2,f)*(1.-dry)*(1.-smoothstep(.75,1.,r));o=vec4(ink,1.)*a*col.a;return;}
 if(k==6){ // the sweep of a blade: across 0..1 (0 = inside), along in page units; dry = age 0..1, len.x = thinning at the ends
  float x=uv.x,s=uv.y;vec4 n=texture(B,vec2(x*par.w/270.+sd,s/1700.+sd*3.)),m=texture(B,vec2(x*par.w/1500.+sd*2.,s/900.));vec4 p=texture(B,pg/300.);
  float g=n.r*.6+n.g*.4,D=.40+.42*dry+(1.-len.x)*.72+(1.-x)*.20;float a=smoothstep(D-.09,D+.12,g+(m.g-.5)*.22);a+=.16*(1.-dry)*len.x*x;
  a*=(1.-smoothstep(.45,1.,dry+(p.a-.5)*.5))*smoothstep(0.,.35,len.x)*smoothstep(0.,.05,x)*smoothstep(1.,.965,x+(n.b-.5)*.03);o=vec4(ink,1.)*clamp(a,0.,1.)*col.a;return;}
 o=vec4(0.);}`;
const FULL=`#version 300 es
void main(){gl_Position=vec4(vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.,0.,1.);}`;
// landscape, mist, paper, and the wet layer drawn into the fibres. M: blooming drop (x,y px, front radius px, 0..1)
const SOAK=HEAD+`uniform sampler2D F;uniform sampler2D N;uniform sampler2D S1;uniform sampler2D S2;uniform sampler2D S3;uniform vec4 V;uniform vec4 K;uniform vec4 M;out vec4 o;
// V: design unit in pixels, offset x,y, seconds. K: camera x, y, zoom, drift
vec2 lay(vec2 d,float par,float dr){float z=mix(1.,K.z,par);vec2 c=vec2(800.,640.);return(d-c)/z+c+vec2(K.x*250.*par+K.w*dr,-K.y*250.*par);}
float K2=0.;
float pic(sampler2D s,vec2 p,vec4 r){vec2 u=(p-r.xy)/r.zw;vec2 q=smoothstep(vec2(0.),vec2(.03),u)*smoothstep(vec2(1.),vec2(.97),u);return(1.-textureLod(s,u,K2).r)*q.x*q.y;}
void main(){vec2 fc=vec2(gl_FragCoord.x,Q.y-gl_FragCoord.y),p=(fc-C.yz)/C.x,d=(fc-V.yz)/V.x;
 vec4 fine=texture(B,p/420.),fib=texture(N,p/900.);float t=0.;
 // paper: slow swell, grain, long fibres, a little darker to the edges
 float sw=texture(B,p/2700.).a-.5,ve=length((fc/Q.xy-vec2(.5,.48))*vec2(1.,.9));float q=sw*22.+(fine.b-.5)*9.+(fine.a-.5)*5.-pow(ve*1.42,3.)*17.;vec3 pap=vec3(243.+q,236.+q*1.05,219.+q*1.25)/255.;pap+=(fib.r-.5)*vec3(.17,.18,.20);
 vec2 w=(vec2(fine.b,fine.a)-.5);
 // landscape, each layer behind its own mist
 float T=V.w;K2=max(0.,log2(1.1/V.x));vec2 a=lay(d,.07,1.),b=lay(d,.26,.7),c=lay(d,.13,.45);
 float m1=.5,m2=.5;if(d.y>300.){m1=textureLod(B,vec2(a.x/2600.-T*.0042,a.y/900.),0.).a*.6+textureLod(B,vec2(a.x/1300.+T*.0030,a.y/520.+.4),0.).a*.4;m2=textureLod(B,vec2(b.x/3000.-T*.0075,b.y/800.+.3),0.).a*.6+textureLod(B,vec2(b.x/1500.+T*.0052,b.y/430.+.7),0.).a*.4;}
 float b1=smoothstep(.42,.70,m1)*smoothstep(330.,470.,a.y),b2=smoothstep(.40,.68,m2)*smoothstep(400.,560.,b.y);
 float s1=pic(S1,a+w*3.,vec4(-360.,-100.,2360.,860.));s1*=(1.-.75*b1)*smoothstep(-90.,190.,a.y);
 float s2=0.;if(b.y>300.)s2=pic(S2,b+w*3.,vec4(-360.,300.,2700.,520.));s2*=1.-.85*b2;t=s1*(1.-.55*smoothstep(0.,.25,s2)*smoothstep(330.,500.,b.y));t=1.-(1.-t)*(1.-s2);
 t+=.045*smoothstep(.45,.75,m2)*smoothstep(520.,640.,b.y)*(1.-smoothstep(690.,800.,b.y));
 vec2 br=vec2(sin(T*.6+c.y*.008)*1.6+sin(T*1.31+c.x*.013)*1.1,sin(T*.9+c.x*.012)*1.3)*smoothstep(1650.,1350.,c.x);
 float s3=0.;if(c.x>1020.)s3=pic(S3,c+br+w*1.6,vec4(1030.,-330.,1100.,1240.));t=1.-(1.-t)*(1.-s3);
 t*=1.-.30*fine.a*(1.-t);vec3 col=pap*mix(vec3(1.),vec3(.078,.075,.086),clamp(t,0.,1.));
 // the wet layer: edges follow the fibres, a thin bleed runs further, thin ink settles in the grain
 vec4 g2=texture(B,p/150.+.31);vec2 px=1./Q.xy;vec4 g3=texture(B,p/260.+.77);vec2 e=vec2(g3.a-.5,g2.a-.5)*2.3+(vec2(g2.b,fib.r)-.5)*.7;vec2 uv=vec2(fc.x,Q.y-fc.y)*px,sc=px*C.x*vec2(1.,-1.);
 vec4 f=texture(F,uv+e*sc*1.25);vec4 h=texture(F,uv+(vec2(g3.b,g2.b)-.5)*sc*12.);
 float dk=1.-dot(f.rgb+(1.-f.a),vec3(.333)),dh=1.-dot(h.rgb+(1.-h.a),vec3(.333));
 col=col*(1.-f.a)+pap*f.rgb;float gr=(fine.a*.6+g2.b*.4);col+=(pap-col)*.09*gr*smoothstep(.0,.5,dk)*(1.-dk*.72);
 float bl=max(0.,dh-dk)*.17*smoothstep(.45,.8,gr+.1);col*=mix(vec3(1.),h.a>.01?clamp(h.rgb/max(h.a,.01),0.,1.):vec3(1.),bl);
 float al=1.;
 if(M.z>0.){ // the drop: ink runs out through the fibres in feathered fingers; behind the front it soaks away and the picture stays
  vec2 r=fc-M.xy;float l=length(r)/V.x,an=atan(r.y,r.x);vec2 dir=r/max(length(r),1.);float R=M.z/V.x;
  float n1=texture(B,dir*.13+.2).a-.5,n2=texture(B,dir*.42+.6).a-.5,n3=texture(B,vec2(dir.x,dir.y)*1.15+l*.00016).a-.5,n4=texture(B,p/360.+.5).a-.5,n5=texture(B,p/120.).a-.5;
  float fing=pow(abs(sin(an*17.+n2*14.+n4*2.2)),3.)*.5+pow(abs(sin(an*41.+n3*16.+n4*5.)),4.)*.35;float grow=min(1.,R/260.);
  float x=l-R*(1.+n1*.34+n2*.20)-(n4*70.+n5*34.+n3*46.+fing*62.-30.)*grow; // <0 = already soaked
  al=smoothstep(4.,-10.,x);float band=smoothstep(3.,-3.,x)*(1.-smoothstep(-16.,-(46.+90.*grow),x));float edge=smoothstep(3.,-1.,x)*(1.-smoothstep(-3.,-15.,x));
  float dn=clamp(band*(.34+.6*(n4+.5)*(.6+n5))+edge*.55,0.,.9)*(1.-M.w*.35);float inner=(1.-smoothstep(0.,130.,l))*(1.-smoothstep(.06,.34,M.w))*.48;dn=max(dn,inner*step(x,0.));
  float halo=smoothstep(46.*grow+3.,0.,x)*(1.-al)*.20*(.5+fine.a);
  col=mix(col,pap*vec3(.085,.08,.095),dn);o=vec4(col*al,al+halo);return;}
 o=vec4(col+(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5)-.5)*.008,al);}`;

export function press(canvas,pics){
 const gl=canvas.getContext('webgl2',{antialias:false,alpha:true,premultipliedAlpha:true,depth:false,stencil:false,powerPreference:'high-performance',preserveDrawingBuffer:true});if(!gl)throw Error('no webgl2');
 const prog=(v,f)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);gl.attachShader(p,o)}gl.linkProgram(p);return p},un=p=>{if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p)+gl.getAttachedShaders(p).map(s=>gl.getShaderInfoLog(s)).join('\n'));const u={};for(const n of['B','C','Q','F','N','S1','S2','S3','V','K','M'])u[n]=gl.getUniformLocation(p,n);return u};
 const br=prog(VS,FS),so=prog(FULL,SOAK),tex=(unit,fmt,w,h,data,o={})=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);if(w)gl.texImage2D(gl.TEXTURE_2D,0,fmt[0],w,h,0,fmt[1],gl.UNSIGNED_BYTE,data);else gl.texImage2D(gl.TEXTURE_2D,0,fmt[0],fmt[1],gl.UNSIGNED_BYTE,data);const r=o.repeat?gl.REPEAT:gl.CLAMP_TO_EDGE;gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,r);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,r);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,o.mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);if(o.mip)gl.generateMipmap(gl.TEXTURE_2D);return t};
 // bristles and grain, repeats: r fine bristles (even spread 0..1, so a dryness of .3 leaves 30% white), g broad bristles, b grain, a clouds
 {const Z=512,s=t=>t*t*(3-2*t),tab=(n,ny,sd)=>{const px=new Float32Array(Z),ix=new Int32Array(Z);for(let i=0;i<Z;i++){const q=i*n/Z;ix[i]=q|0;px[i]=s(q-(q|0))}return(x,y)=>{const q=y*ny/Z,j=q|0,v=s(q-j),i=ix[x],u=px[x],j1=(j+1)%ny,i1=(i+1)%n,a=NT[(i+j*317+sd)&65535],b=NT[(i1+j*317+sd)&65535],c=NT[(i+j1*317+sd)&65535],e=NT[(i1+j1*317+sd)&65535];return a+(b-a)*u+(c-a+(a-b-c+e)*u)*v}};
  const N=Z*Z,f=[[tab(256,14,1),tab(120,40,999)],[tab(58,7,77),tab(97,11,4177)],[tab(256,256,3111),tab(140,140,55)],[tab(9,9,9001),tab(21,21,501),tab(47,47,777)]],w=[[.72,.28],[.6,.4],[.6,.4],[.52,.3,.18]],d=new Uint8Array(N*4),v=new Float32Array(N);
  for(let c=0;c<4;c++){const F=f[c],W=w[c],H=new Uint32Array(1025);for(let y=0,i=0;y<Z;y++)for(let x=0;x<Z;x++,i++){let q=F[0](x,y)*W[0]+F[1](x,y)*W[1];if(F[2])q+=F[2](x,y)*W[2];v[i]=q;H[q*1024|0]++}for(let i=1;i<1025;i++)H[i]+=H[i-1];for(let i=0;i<N;i++){const h=H[v[i]*1024|0]/N;d[i*4+c]=255*(c==3?h*.6+v[i]*.4:h)}}tex(0,[gl.RGBA,gl.RGBA],Z,Z,d,{repeat:1,mip:1})}
 // the long fibres of rice paper
 {const Z=1024,c=document.createElement('canvas');c.width=c.height=Z;const g=c.getContext('2d');g.fillStyle='#808080';g.fillRect(0,0,Z,Z);let k=0;const r=(a,b)=>a+(b-a)*NT[k++&65535];for(let i=0;i<620;i++){const x=r(0,Z),y=r(0,Z),a=r(0,6.28),l=r(12,70),q=r(-.6,.6),li=r(0,1)<.6;g.strokeStyle=li?`rgba(200,200,200,${r(.2,.7)})`:`rgba(70,70,70,${r(.1,.42)})`;g.lineWidth=r(.5,1.2);for(const ox of[0,-Z,Z])for(const oy of[0,-Z,Z]){if(x+ox<-70||x+ox>Z+70||y+oy<-70||y+oy>Z+70)continue;g.beginPath();g.moveTo(x+ox,y+oy);g.quadraticCurveTo(x+ox+Math.cos(a+q)*l*.5,y+oy+Math.sin(a+q)*l*.5,x+ox+Math.cos(a)*l,y+oy+Math.sin(a)*l);g.stroke()}}tex(1,[gl.R8,gl.RED],0,0,c,{repeat:1,mip:1});c.width=1}
 pics.forEach((b,i)=>{tex(2+i,[gl.R8,gl.RED],0,0,b,{mip:1});b.close?.()});
 // the wet layer
 const ft=tex(5,[gl.RGBA,gl.RGBA],4,4,null),fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,ft,0);let fw=0,fh=0;
 const VA=gl.createVertexArray(),VB=gl.createBuffer(),EA=gl.createVertexArray();gl.bindVertexArray(VA);gl.bindBuffer(gl.ARRAY_BUFFER,VB);
 [[0,4,gl.FLOAT,false,0],[1,2,gl.FLOAT,false,16],[2,4,gl.UNSIGNED_BYTE,true,24],[3,4,gl.UNSIGNED_BYTE,true,28]].forEach(([i,n,t,z,o])=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,t,z,32,o)});gl.bindVertexArray(null);
 const MAX=120000,A=new Float32Array(MAX*8),U=new Uint32Array(A.buffer),P={n:0,gl};let ub,us,last=null;
 gl.bindBuffer(gl.ARRAY_BUFFER,VB);gl.bufferData(gl.ARRAY_BUFFER,A.byteLength,gl.STREAM_DRAW);
 P.v=(x,y,u,v,a,b,c,p)=>{if(P.n>=MAX)return;const o=P.n++*8;A[o]=x;A[o+1]=y;A[o+2]=u;A[o+3]=v;A[o+4]=a;A[o+5]=b;U[o+6]=c;U[o+7]=p};
 const set=(u,C,Q)=>{gl.uniform1i(u.B,0);gl.uniform4f(u.C,...C);gl.uniform4f(u.Q,...Q)};
 P.brush=(C,Q)=>{ub??=un(br);const W=Q[0],H=Q[1];if(fw!=W||fh!=H){fw=W;fh=H;gl.activeTexture(gl.TEXTURE5);gl.bindTexture(gl.TEXTURE_2D,ft);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,W,H,0,gl.RGBA,gl.UNSIGNED_BYTE,null)}
  gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,W,H);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.useProgram(br);set(ub,C,Q);gl.bindVertexArray(VA);gl.bindBuffer(gl.ARRAY_BUFFER,VB);gl.bufferData(gl.ARRAY_BUFFER,A.byteLength,gl.STREAM_DRAW);gl.bufferSubData(gl.ARRAY_BUFFER,0,A,0,P.n*8);gl.drawArrays(gl.TRIANGLES,0,P.n);P.n=0};
 P.soak=(C,Q,V,K,M)=>{if(!us){us=un(so);gl.useProgram(so);for(const[n,i]of[['N',1],['S1',2],['S2',3],['S3',4],['F',5]])gl.uniform1i(us[n],i)}last=[C,Q,V,K];gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,Q[0],Q[1]);gl.disable(gl.BLEND);gl.useProgram(so);set(us,C,Q);gl.uniform4f(us.V,...V);gl.uniform4f(us.K,...K);gl.uniform4f(us.M,...(M||[0,0,0,0]));gl.bindVertexArray(EA);gl.drawArrays(gl.TRIANGLES,0,3)};
 P.again=M=>last&&P.soak(...last,M);
 return P}

// ---------------------------------------------------------------- the brush: few points in, a pressed and tapering stroke out
export const rgba=(r,g,b)=>[r,g,b],K=[20,19,22],IND=[27,52,122],VER=[196,44,24],WH=[255,255,255];
const cc=(c,a)=>(c[0]|c[1]<<8|c[2]<<16|cl(a)*255<<24)>>>0,pp=(s,d,k,w)=>((s*53|0)&255|cl(d,0,1.25)*200<<8|k<<16|cl(w,1,255)<<24)>>>0,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
const MX=400,sx=new Float32Array(MX),sy=new Float32Array(MX),sp=new Float32Array(MX),sl=new Float32Array(MX);let sn=0;
export function curve(p,step=9){sn=0;const n=p.length;for(let i=0;i<n-1;i++){const a=p[i?i-1:0],b=p[i],c=p[i+1],d=p[i+2<n?i+2:n-1],m=Math.max(1,Math.min(14,Math.ceil(Math.hypot(c[0]-b[0],c[1]-b[1])/step))),pb=b[2]??1,pc=c[2]??1;for(let k=0;k<m&&sn<MX-1;k++){const t=k/m,t2=t*t,t3=t2*t;for(let q=0;q<2;q++)(q?sy:sx)[sn]=.5*(2*b[q]+(c[q]-a[q])*t+(2*a[q]-5*b[q]+4*c[q]-d[q])*t2+(3*b[q]-a[q]-3*c[q]+d[q])*t3);sp[sn++]=pb+(pc-pb)*t}}const e=p[n-1];sx[sn]=e[0];sy[sn]=e[1];sp[sn++]=e[2]??1;return sn}
export const samples=()=>({x:sx,y:sy,n:sn});
export function brush(P){const v=P.v,Z={};
 Z.br=(pts,o)=>{const n=curve(pts,o.step||12);if(n<2)return;const{w=10,ink=.9,dry=0,dryEnd=.3,a=.15,b=.45,s0=.35,s1=.05,col=K,seed=1,off=0}=o;let L=0;sl[0]=0;for(let i=1;i<n;i++)sl[i]=L+=Math.hypot(sx[i]-sx[i-1],sy[i]-sy[i-1]);if(L<.5)return;const c=cc(col,ink),si=seed*131|0;let px=0,py=0,qx=0,qy=0,ph=0,pq=0,ps=0;
  for(let i=0;i<n;i++){const i0=i?i-1:0,i1=i<n-1?i+1:i,dx=sx[i1]-sx[i0],dy=sy[i1]-sy[i0],l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l,t=sl[i]/L,k=t*5+si,j=k|0,f=k-j,nz=NT[j&65535]+(NT[j+1&65535]-NT[j&65535])*f,h=Math.max(.35,w*.5*sp[i]*Math.min(s0+(1-s0)*ss(0,a,t),1+(s1-1)*ss(1-b,1,t))*(.86+.28*nz)),m=(h+1.7)/h,ox=off*w*sp[i]*nx,oy=off*w*sp[i]*ny,ax=sx[i]+ox+nx*h*m,ay=sy[i]+oy+ny*h*m,bx=sx[i]+ox-nx*h*m,by=sy[i]+oy-ny*h*m,q=pp(seed,dry+dryEnd*t*t,0,w);
   if(i){const s=sl[i];v(px,py,pq,ps,ph,L,c,q);v(ax,ay,m,s,h,L,c,q);v(bx,by,-m,s,h,L,c,q);v(px,py,pq,ps,ph,L,c,q);v(bx,by,-m,s,h,L,c,q);v(qx,qy,-pq,ps,ph,L,c,q)}px=ax;py=ay;qx=bx;qy=by;ph=h;pq=m;ps=sl[i]}};
 // filled shape (its outline is a stroke on top)
 Z.blob=(pts,col,ink,seed=1,raw)=>{const p=raw?pts:[...pts,pts[0],pts[1],pts[2]];const n=raw?0:curve(p,7);const c=cc(col,1),q=pp(seed,ink,3,1);let mx=0,my=0;const m=pts.length;for(const a of pts){mx+=a[0]/m;my+=a[1]/m}for(let i=1;i<n;i++){v(mx,my,0,0,0,0,c,q);v(sx[i-1],sy[i-1],0,0,0,0,c,q);v(sx[i],sy[i],0,0,0,0,c,q)}};
 // cloth between two edges
 const M=16,NF=6,ex=new Float32Array(3*(M+1)),ey=new Float32Array(3*(M+1)),ed=(p,o)=>{const n=curve(p,8);let L=0;sl[0]=0;for(let i=1;i<n;i++)sl[i]=L+=Math.hypot(sx[i]-sx[i-1],sy[i]-sy[i-1]);let j=0;for(let k=0;k<=M;k++){const t=k/M*L;while(j<n-2&&sl[j+1]<t)j++;const u=cl((t-sl[j])/(sl[j+1]-sl[j]||1));ex[o+k]=sx[j]+(sx[j+1]-sx[j])*u;ey[o+k]=sy[j]+(sy[j+1]-sy[j])*u}return L};
 Z.panel=(A,B,o={})=>{const{dark,tone=.13,col=K,ink=1,w=90,over=0,rag=1,seed=1,top=0,bot=0,folds=[],line=5,hem=1,rim=0,edges=1,lines=1,topline,mid}=o,L=(ed(A,0)+ed(B,M+1))/2,O=M+1;if(mid)ed(mid,2*O);
  const at=(E,f,k)=>{const j=Math.min(M-1,k|0),u=k-j,a=E[j]+(E[j+1]-E[j])*u,b=E[O+j]+(E[O+j+1]-E[O+j])*u;if(!mid)return a+(b-a)*f;const m=E[2*O+j]+(E[2*O+j+1]-E[2*O+j])*u,c=2*m-.5*(a+b),g=1-f;return a*g*g+2*f*g*c+b*f*f},X=(f,k)=>at(ex,f,k),Y=(f,k)=>at(ey,f,k)+4*f*(1-f)*(top+(bot-top)*k/M);
  const run=(f,s=0,e=1,x=0)=>{const r=[],m=6;for(let i=0;i<=m;i++){const k=(s+(e-s)*i/m)*M;r.push([X(f,k),Y(f,k),1])}if(x){const a=r[m],b=r[m-1],l=Math.hypot(a[0]-b[0],a[1]-b[1])||1;r.push([a[0]+(a[0]-b[0])/l*x,a[1]+(a[1]-b[1])/l*x,1])}return r};
  if(rim)for(const f of[0,1]){const p=run(f,.02,.94);Z.br(p,{w:rim,ink:1,col:WH,s0:.6,s1:.4,a:.1,b:.2,seed:seed+f,step:14})}
  const c=cc(col,dark?ink:1),q=pp(seed,dark?(o.dry||0):tone,dark?1:2,w),R=dark&&over?M+2:M;const pt=(i,k,f)=>{if(k<=M){v(X(f,k),Y(f,k),f,k/M,L,rag,c,q);return}const x=X(f,M),y=Y(f,M),dx=x-X(f,M-1.5),dy=y-Y(f,M-1.5),l=Math.hypot(dx,dy)||1,e=over*(k-M)/2;v(x+dx/l*e,y+dy/l*e,f,1+.09*(k-M)/2,L,rag,c,q)};
  for(let k=0;k<R;k++)for(let i=0;i<NF;i++){const a=i/NF,b=(i+1)/NF;pt(i,k,a);pt(i,k,b);pt(i,k+1,b);pt(i,k,a);pt(i,k+1,b);pt(i,k+1,a)}
  if(dark){for(const f of folds)Z.br(run(f,.10+.2*NT[seed*7+f*90|0],.95),{w:2.8,ink:.85,dry:.12,dryEnd:.5,col:WH,s0:.05,s1:.1,a:.4,b:.5,seed:seed+f*20,step:14});if(edges)for(const f of[0,1])Z.br(run(f,0,1,over*.7),{w:4.6,ink:.96,dry:0,dryEnd:.5,s0:.7,s1:.3,a:.06,b:.25,col,seed:seed+3+f,step:14})}
  else{if(lines)for(const f of folds){const s=.02+.28*NT[(seed*13+f*170|0)&65535],e=.72+.24*NT[(seed*17+f*230|0)&65535];Z.br(run(f,s,e),{w:line*(.8+.45*NT[(seed*5+f*70|0)&65535]),ink:.92,dry:.02,dryEnd:.5,s0:.9,s1:.03,a:.08,b:.75,col,seed:seed+f*20,step:14})}
   const wob=p=>{for(let i=0;i<p.length;i++)p[i][2]=.62+.7*NT[(seed*3+i*11)&65535];return p};if(edges){Z.br(wob(run(0)),{w:line*1.5,ink:.95,dryEnd:.15,s0:.7,s1:.4,a:.06,b:.25,col,seed:seed+5,step:14});Z.br(wob(run(1)),{w:line*1.25,ink:.95,dryEnd:.15,s0:.7,s1:.4,a:.06,b:.25,col,seed:seed+6,step:14})}
   if(topline){const h=[];for(let i=0;i<=5;i++)h.push([X(i/5,0),Y(i/5,0),1]);Z.br(h,{w:line,ink:.92,s0:.8,s1:.3,b:.5,col,seed:seed+8})}
   if(hem){const h=[];for(let i=0;i<=6;i++){const x=X(i/6,M),y=Y(i/6,M),dx=x-X(i/6,M-1.5),dy=y-Y(i/6,M-1.5),l=Math.hypot(dx,dy)||1,e=i%2?3.5:-3;h.push([x+dx/l*e,y+dy/l*e,.55+.6*NT[(seed*9+i*7)&65535]])}Z.br(h,{w:line*1.1,ink:.9,dry:.02,dryEnd:.1,s0:.6,s1:.6,b:.2,col,seed:seed+7})}}
  return run};
 const quad=(x,y,rx,ry,c,q,an=0)=>{const a=Math.cos(an),b=Math.sin(an),f=(u,w)=>v(x+u*rx*a-w*ry*b,y+u*rx*b+w*ry*a,u,w,rx,0,c,q);f(-1,-1);f(1,-1);f(1,1);f(-1,-1);f(1,1);f(-1,1)};
 Z.drop=(x,y,r,age,al,seed,col=K)=>quad(x,y,r,r,cc(col,al),pp(seed,age,4,1));
 Z.cloud=(x,y,rx,ry,age,al,seed,col=K)=>quad(x,y,rx,ry,cc(col,al),pp(seed,age,5,1));
 // sweep of a blade: rows of [inner x,y, outer x,y, strength, age, distance so far]
 Z.sweep=(r,al,seed,col=K)=>{const c=cc(col,al);for(let i=1;i<r.length;i++){const a=r[i-1],b=r[i],qa=pp(seed,a[5],6,150),qb=pp(seed,b[5],6,150);for(let k=0;k<4;k++){const u=k/4,w=(k+1)/4,g=(e,f,q)=>v(e[0]+(e[2]-e[0])*f,e[1]+(e[3]-e[1])*f,f,e[6],e[4],0,c,q);g(a,u,qa);g(a,w,qa);g(b,w,qb);g(a,u,qa);g(b,w,qb);g(b,u,qb)}}};
 return Z}
