// The printing press: a colour plate (rgb) and an ink plate (alpha: 1 = no ink) drawn together, then printed as CMY dots, slightly out of register, on cream paper.
export const DEEP=5; // metres from lens to fight plane, for the mild foreshortening
const HEAD=`#version 300 es
precision highp float;precision highp int;
uniform vec4 T;  // zoom*cos, zoom*sin, focus on the page x, y
uniform vec4 V;  // pixels per page unit, offset x, offset y, metres to 250 units (size of the drawing)
uniform vec2 R;  // picture size
uniform vec4 G;  // focus in metres x, y, pixels per metre, ground line on the page
uniform vec4 A;  // seconds, step on twos, speed-line strength, warmth of the burst
`;
const POS=`
vec4 page(vec2 q){vec2 d=q-T.zw;d=vec2(d.x*T.x-d.y*T.y,d.x*T.y+d.y*T.x)+T.zw;d=d*V.x+V.yz;return vec4(d.x/R.x*2.-1.,1.-d.y/R.y*2.,0.,1.);}
vec4 world(vec3 p){float k=${DEEP.toFixed(1)}/(${DEEP.toFixed(1)}-min(p.z,2.5));vec4 o=page(T.zw+vec2(p.x-G.x,G.y-p.y)*G.z*k);o.z=clamp(-p.z*.3,-.98,.98);return o;}
`;
const FRAG=`
vec2 spot(){vec2 d=(vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)-V.yz)/V.x-T.zw;float z=dot(T.xy,T.xy);return vec2(d.x*T.x+d.y*T.y,-d.x*T.y+d.y*T.x)/z+T.zw;}
float h1(float n){return fract(sin(n*127.1)*43758.5453);}
float h2(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*43.);}
// round dots on a slanted grid; v = how much is covered; px = grid step
float dots(vec2 p,float px,float v){p=mat2(.7071,-.7071,.7071,.7071)*p/px;vec2 f=fract(p)-.5;float r=sqrt(max(v,0.))*.72,d=length(f)-r;return v<=0.?0.:clamp(.5-d*px/1.3,0.,1.);}
`;
const FULL=`void main(){gl_Position=vec4(vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.,0.,1.);}`;
const S={};
S.sky=[HEAD+`void main(){gl_Position=vec4(vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.,.99,1.);}`,HEAD+FRAG+`out vec4 o;
void main(){vec2 q=spot();float x=q.x/1600.+(q.y-60.)*.00008;
 vec3 c=mix(vec3(.60,0.,.42),vec3(.93,.13,.55),smoothstep(-.1,.34,x));c=mix(c,vec3(1.,.50,.36),smoothstep(.34,.5,x));c=mix(c,vec3(.16,.72,.90),smoothstep(.52,.68,x));c=mix(c,vec3(0.,.36,.70),smoothstep(.68,1.1,x));
 c=mix(c,vec3(.17,.06,.40),smoothstep(150.,-900.,q.y)*.85);
 float e=clamp(length((q-vec2(800.,390.))*vec2(1.,1.15))/900.,0.,1.);
 // clouds: two slow bands of dots
 float cl=sin(q.x*.006+A.x*.05+sin(q.y*.012)*1.3)+sin(q.x*.0037-A.x*.03+q.y*.021);
 float v=pow(e,1.5)*.95+.0;v=mix(v,v*.35,smoothstep(.35,.9,cl)*(1.-smoothstep(250.,540.,q.y)));
 c=mix(c,mix(vec3(.45,0.,.40),vec3(.03,.22,.55),smoothstep(620.,980.,q.x)),dots(q,16.,v));
 // moon
 {vec2 d=q-vec2(1010.-G.x*9.,-96.);float r=length(d);float a=clamp((118.-r)*V.x+.5,0.,1.);vec3 mc=mix(vec3(1.,.95,.72),vec3(1.,.72,.42),dots(q,11.,smoothstep(20.,150.,length(d-vec2(-34.,-30.)))*.8));c=mix(c,mc,a);}
 o=vec4(c,1.);}`];
S.city=[HEAD+POS+`layout(location=0)in vec3 p;layout(location=1)in vec4 w;layout(location=2)in vec3 c;layout(location=3)in vec3 l;layout(location=4)in vec2 s;uniform vec4 E;
out vec2 u;flat out vec2 n;flat out vec3 cc;flat out vec3 cl;flat out float sd;
void main(){u=w.xy;n=w.zw;cc=c;cl=l;sd=s.x;float X=p.x-E.x;if(s.y!=0.&&(X*s.y)>0.){gl_Position=vec4(2.,2.,2.,1.);return;}
 float Y=p.y*E.z-p.z*E.y,Z=p.y*E.y+p.z*E.z,f=640.,r=-.13,a=X*f,b=-Y*f;vec2 q=vec2(a*cos(r)-b*sin(r),a*sin(r)+b*cos(r))+vec2(800.,330.+E.w)*Z;
 vec2 d=q-T.zw*Z;d=vec2(d.x*T.x-d.y*T.y,d.x*T.y+d.y*T.x)+T.zw*Z;d=d*V.x+V.yz*Z;gl_Position=vec4(d.x/R.x*2.-Z,Z-d.y/R.y*2.,(s.x>=100.?.9:.9)*Z*(p.z*.001+.2),Z);}`,
HEAD+FRAG+`in vec2 u;flat in vec2 n;flat in vec3 cc;flat in vec3 cl;flat in float sd;out vec4 o;
void main(){vec2 q=spot(),g=u*n,f=fract(g),i=floor(g),w=fwidth(g)*.6;vec2 a=smoothstep(vec2(.2,.22)-w,vec2(.2,.22)+w,f)*(1.-smoothstep(vec2(.8,.78)-w,vec2(.8,.78)+w,f));
 float k=h2(i+sd*17.3),on=step(h2(i*1.31+sd*7.7+floor(A.x*.09+k)*3.1),.34);
 vec3 c=mix(cc,cc*.45,dots(q,10.,smoothstep(.75,.0,u.y)*.75));c=mix(c,mix(vec3(.075,.035,.21),cl,on),a.x*a.y);
 vec2 e=min(u,1.-u)/fwidth(u);float d=min(e.x,u.y>.5?e.y:1e3),lw=max(1.2,1.7*V.x),ink=1.-smoothstep(lw-.6,lw+.6,d);
 o=vec4(c,1.-ink);}`];
S.floor=[HEAD+POS+`uniform vec2 H;out vec2 q;void main(){float x=(gl_VertexID&1)==0?-2400.:4000.;q=vec2(x,gl_VertexID<2?G.w-126.*V.w-(x-800.)*.035:4200.);gl_Position=page(q);gl_Position.z=-.5;}`,
HEAD+FRAG+`in vec2 q;out vec4 o;uniform vec2 H;
void main(){float z=V.w,y=q.y+(q.x-800.)*.035-G.w,s=z*250.;vec3 c;float ink=0.,b=-76.*z;
 float px=1./V.x/length(T.xy),X=H.x+(q.x-800.)/s;
 if(y<b){ // parapet
  c=vec3(.48,.23,.63);c=mix(c,vec3(.17,.07,.38),dots(q,7.,smoothstep(-108.*z,b,y)*.9));if(y<-116.*z)c=vec3(1.,.82,.42);
  float sx=abs(fract(X*.92/.44)-.5)*.44/.92*s;ink=max(ink,(1.-smoothstep(1.4,1.4+px*1.4,.44/.92*.5*s-sx))*step(-114.*z,y));
  ink=max(ink,1.-smoothstep(3.4*z,3.4*z+px,abs(y+123.*z)));ink=max(ink,1.-smoothstep(3.4*z,3.4*z+px,b-y));ink=max(ink,1.-smoothstep(1.3*z,1.3*z+px,abs(y+115.*z)));
 }else{float vp=-230.*z,k=(y-vp)/(-vp),W=H.x+(q.x-800.)/(s*k),D=6.*(1.-1./k);
  float t=length((q-vec2(T.z,G.w+20.))*vec2(1.,1.25))/760.+(1.-A.w)*.30;
  c=t<.3?mix(vec3(1.,.78,.35),vec3(1.,.44,.47),t/.3):t<.62?mix(vec3(1.,.44,.47),vec3(.66,.22,.61),(t-.3)/.32):mix(vec3(.66,.22,.61),vec3(.20,.125,.48),min((t-.62)/.38,1.));
  c=mix(c,vec3(.13,.05,.33),dots(q,9.,smoothstep(90.*z,520.*z,y)*.8));
  vec2 g=vec2(W/.62,D/.62),f=abs(fract(g)-.5),l=(.5-f)/fwidth(g);float lw=(1.0+1.4*k)*V.x*z*.85;ink=1.-smoothstep(lw-.6,lw+.6,min(l.x,l.y));
  // wet-looking shine, a few tiles only
  vec2 id=floor(g);float sh=step(.86,h2(id+3.));vec2 r=fract(g);c=mix(c,min(c*1.25+.1,1.),sh*step(abs(r.x-r.y*.6-.2),.13)*step(.12,r.y)*step(r.y,.88));}
 o=vec4(c,1.-ink);}`];
S.pic=[HEAD+POS+`layout(location=0)in vec4 a;out vec2 u;uniform float Y;void main(){u=a.zw;gl_Position=page(a.xy);gl_Position.z=Y;}`,HEAD+`in vec2 u;uniform sampler2D I;uniform sampler2D K;uniform float M;out vec4 o;void main(){if(M<.5){o=texture(I,u);}else o=vec4(0.,0.,0.,texture(K,u).r);}`];
S.tri=[HEAD+POS+`layout(location=0)in vec2 a;layout(location=1)in vec4 b;out vec4 k;void main(){k=b;gl_Position=page(a);}`,HEAD+`in vec4 k;out vec4 o;void main(){o=k;}`];
S.burst=[HEAD+POS+`uniform vec4 B;uniform vec4 F;uniform float M;out vec2 q;void main(){q=(vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.)*(B.w>.5?F.z*1.4:M>.5?F.y*1.32:max(F.x*1.02,F.y*1.32))+vec2(0.);gl_Position=page(B.xy+q);}`,
HEAD+FRAG+`in vec2 q;uniform vec4 B;uniform vec4 F;uniform float M;out vec4 o; // B: x,y,seed,front; F: dots size, star size, core size, -
float star(vec2 p,float n,float r0,float r1,float ph,float j){float w=3.14159/n,a=atan(p.y,p.x)-ph,i=floor(a/(2.*w)+.5);a=abs(a-i*2.*w);float R=r1*(1.+(h1(mod(i+n,n)+B.z)-.5)*2.*j);vec2 k=length(p)*vec2(cos(a),sin(a)),A_=vec2(R,0.),C_=r0*vec2(cos(w),sin(w)),d=C_-A_;return dot(k-A_,normalize(vec2(-d.y,d.x)));}
void main(){float px=1./V.x/length(T.xy);vec4 c=vec4(0.);float ink=0.;vec2 p=q*vec2(1.,1.06);
 #define PUT(col,d) {float a_=clamp((d)/px+.5,0.,1.);c=mix(c,vec4(col,1.),a_);ink*=1.-a_;}
 #define INK(d) {ink=max(ink,clamp((d)/px+.5,0.,1.));}
 if(B.w<.5){float r=length(p),v=clamp((F.x-r)/(F.x*.55+1.),0.,1.);
  if(F.x>4.){float a=dots(q+B.xy,14.,v*1.15);c=mix(c,vec4(1.,.795,.133,1.),a);ink=0.;}
  if(F.y>4.){float s=F.y;float d=star(p,15.,s*.53,s,.1,.24);INK(d+5.)PUT(vec3(1.,.176,.54),d);INK(min(d,2.4-d))d=star(p,15.,s*.42,s*.76,.1,.2);INK(d+3.)PUT(vec3(1.,.88,.12),d);float e=star(p,13.,s*.26,s*.53,.3,.2);
    c=mix(c,vec4(1.,.54,.11,1.),step(0.,d)*dots(q,9.,.5-abs(r/s-.52)*3.));PUT(vec3(1.,.99,.94),e);}}
 else{float s=F.z;float d=star(q,9.,s*.27,s,.2,.35);INK(d+3.2)PUT(vec3(1.),d);d=star(q,9.,s*.15,s*.52,.2,.2);PUT(vec3(1.,.95,.48),d);}
 o=M<.5?vec4(c.rgb*c.a,c.a):vec4(0.,0.,0.,ink);}`];
// ---- fighters: every point hangs on one frame (centre + three axes) that is written anew each picture
const MAN=`layout(location=0)in vec3 P;layout(location=1)in vec3 N;layout(location=2)in vec2 U;layout(location=3)in vec3 I;uniform sampler2D Fr;
vec3 c0,ax,ay,az;vec3 put(){int i=int(I.x+.5);ivec2 t=ivec2((i&127)*4,i>>7);c0=texelFetch(Fr,t,0).xyz;ax=texelFetch(Fr,t+ivec2(1,0),0).xyz;ay=texelFetch(Fr,t+ivec2(2,0),0).xyz;az=texelFetch(Fr,t+ivec2(3,0),0).xyz;return c0+ax*P.x+ay*P.y+az*P.z;}
vec3 nor(){return normalize(ax*N.x/max(dot(ax,ax),1e-6)+ay*N.y/max(dot(ay,ay),1e-6)+az*N.z/max(dot(az,az),1e-6)+1e-6);}
`;
S.body=[HEAD+POS+MAN+`out vec3 n;out vec2 u;flat out vec2 m;void main(){vec3 p=put();n=nor();u=U;m=vec2(I.y,step(127.5,I.x));gl_Position=world(p);}`,
HEAD+FRAG+`in vec3 n;in vec2 u;flat in vec2 m;uniform sampler2D I;uniform sampler2D K;uniform vec3 L[2];uniform vec3 M[60];out vec4 o;
void main(){vec3 a=texture(I,u).rgb,N=normalize(n);float ink=texture(K,u).r;int i=int(m.x+.5)*3;vec3 b=M[i],s=M[i+1],h=M[i+2],l=L[int(m.y+.5)];
 float mi=m.x+.5;bool cl=(mi>1.&&mi<2.)||(mi>12.&&mi<13.)||(mi>17.&&mi<18.)||mi>19.,hd=cl||(mi>7.&&mi<8.)||(mi>14.&&mi<15.)||(mi>16.&&mi<17.);if(cl)N=N.z<0.?-N:N;float d=dot(N,l)+.03*(h1(A.y+m.x)-.5),w=fwidth(d)*.8+.004;vec2 q=gl_FragCoord.xy/V.x;
 vec3 sh=clamp(s+(a-b)*.42,0.,1.);
 float k=max(1.-smoothstep(-.10-w,-.10+w,d),dots(q,5.6,smoothstep(.24,-.10,d)*.62*step(d,.24)));
 vec3 c=mix(a,sh,k);
 // light edge on the side of the blow
 float r=dot(normalize(N.xy+1e-4),normalize(l.xy)),e=smoothstep(.40,.45,r)*(1.-smoothstep(.44,.50,N.z));c=mix(c,h,e*(1.-k));
 // spotted blacks with feathered edge
 vec2 t=u*vec2(2048.,2560.);float f=abs(fract(t.y/11.+h1(m.x)+.0*A.y)-.5)*2.;float bl=1.-smoothstep(-w,w,d+(hd?1.6:.74)-.20*f*step(.5,1.)+N.z*.12);ink=max(ink,bl);
 o=vec4(c,1.-ink);}`];
S.line=[HEAD+POS+MAN+`uniform vec4 E;uniform vec3 L[2];out float nz;float h(float n){return fract(sin(n*127.1)*43758.5453);}
void main(){vec3 p=put(),n=nor();nz=n.z;float l=length(n.xy);vec2 d=n.xy/max(l,.45);vec2 s=-normalize(L[I.x>127.5?1:0].xy*vec2(1.,1.));
 float w=.5+.62*max(0.,dot(d,s))+.16*(h(floor(P.y*23.+P.x*9.)+A.y+I.x)-.5);w=(E.x*w+E.y)*(I.y>18.5&&I.x<128.&&I.x>80.?.55:1.);float rp=max(I.z-1.,0.);if(E.w>0.)w*=rp;float zz=mix(p.z,c0.z,step(.5,I.z))+E.z*step(.5,I.z);
 // E.w: the line where a limb crosses its own body. It lies a hair in front of the limb's visible side (the far point of the tube carried through to the near one), so it shows only along the edge
 if(E.w>0.){float t=ay.z*ay.z/max(dot(ay,ay),1e-6);zz=p.z+2.*(c0.z-p.z)/max(1.-t,.45)+E.w*rp-(1.-rp)*.2;}
 vec4 o=world(p);vec2 r=vec2(d.x*T.x+d.y*T.y,-d.x*T.y+d.y*T.x)/length(T.xy);r=vec2(d.x*T.x+d.y*T.y,d.y*T.x-d.x*T.y)/length(T.xy);o.xy+=r*w*V.x/R*2.;o.z=clamp(-zz*.3,-.98,.98);gl_Position=o;}`,
HEAD+`uniform vec4 C;out vec4 o;void main(){o=C;}`];
// only the rim of a limb, never its inside: a limb that dips into a body gives a line there, not a black hole
S.edge=[S.line[0],HEAD+`uniform vec4 C;in float nz;out vec4 o;void main(){if(abs(nz)>.42)discard;o=C;}`];
S.shade=[HEAD+POS+MAN+`uniform vec2 H;void main(){vec3 p=put();float s=H[I.x>127.5?1:0],y=max(p.y,0.);vec2 q=vec2(T.z+(p.x+y*s-G.x)*G.z,G.w+3.+(p.z*.20+y*.055)*G.z);gl_Position=page(q);}`,HEAD+`out vec4 o;void main(){o=vec4(0.);}`];
S.blob=[HEAD+POS+`layout(location=0)in vec4 a;layout(location=1)in vec4 b;layout(location=2)in vec4 c;flat out vec4 k;void main(){int i=gl_VertexID/3,j=gl_VertexID%3;float n=b.z;k=c;if(float(i)>=n){gl_Position=vec4(2.,2.,2.,1.);return;}
 float t=(float(i)+(j==2?1.:0.))*6.28318/n;vec2 e=j==0?vec2(0.):vec2(cos(t),sin(t))*vec2(1.,b.x)*a.w;float s=sin(b.y),q=cos(b.y);gl_Position=world(vec3(a.xy+vec2(e.x*q-e.y*s,e.x*s+e.y*q),a.z));gl_Position.z-=b.w;}`,HEAD+`flat in vec4 k;out vec4 o;void main(){o=k;}`];
S.smear=[HEAD+POS+`layout(location=0)in vec2 a;layout(location=1)in vec4 b;out vec4 k;void main(){k=b;gl_Position=world(vec3(a,-1.));}`,
HEAD+FRAG+`in vec4 k;uniform vec3 C[4];out vec4 o; // k: across 0..1 (1 = tip), age 0..1, width in metres, who
void main(){float w=max(k.z,1e-4),v=k.x/w,px=max(fwidth(v),1e-4),a=k.y;int i=k.w>.5?2:0;float e=min(v,1.-v)/px;vec3 c=mix(C[i],C[i+1],smoothstep(.45,.5,v));
 float lw=min((2.6+3.2*(1.-a))*V.x*V.w,.20/px),ink=1.-smoothstep(lw-.7,lw+.7,min(v/px*1.5,(1.-v)/px));
 for(float j=0.;j<4.;j++){float at=.16+.19*j+.05*h1(j+k.w*5.),l=.25+.6*h1(j*3.+k.w+1.),t=(1.-a/l)*2.6*V.x;ink=max(ink,step(a,l)*(1.-smoothstep(t-.6,t+.6,abs(v-at)/px)));}
 c=mix(c,vec3(1.),dots(gl_FragCoord.xy/V.x,8.,smoothstep(.5,1.,a)*.8));o=vec4(c,1.-ink);}`];
S.print=[HEAD+FULL,HEAD+`uniform sampler2D I;uniform vec2 H;out vec4 o;
float scr(float v,vec2 p,vec2 a,float s){vec2 u=vec2(p.x*a.x+p.y*a.y,-p.x*a.y+p.y*a.x)/s*6.2832;float t=.5+.25*(cos(u.x)+cos(u.y));return clamp((v-(1.-t))*3.2+.5,0.,1.);}
void main(){vec2 f=gl_FragCoord.xy,p=vec2(f.x,R.y-f.y);float s=H.x,mg=20.*s;vec2 e2=min(p,R-p);float e=min(e2.x,e2.y),n=fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453)-.5;
 vec3 pap=vec3(.980,.953,.886)+n*.02;if(e<mg-3.5*s){o=vec4(pap,1.);return;}
 vec4 k=texture(I,f/R);vec3 v=1.-vec3(texture(I,(f+vec2(2.6,.9)*s)/R).r,texture(I,(f+vec2(-1.8,-1.8)*s)/R).g,k.b),d=1.-abs(v*2.-1.);float g=5.*max(s,.72);
 vec3 r=vec3(scr(v.r,p,vec2(.966,.259),g),scr(v.g,p,vec2(.259,.966),g),scr(v.b,p,vec2(1.,0.),g));v=mix(v,r,.25*d);
 vec3 c=pap*(1.-v*.965);float ink=max(1.-k.a,1.-smoothstep(mg+3.,mg+4.,e));c*=1.-ink*(.95-abs(n)*.06);o=vec4(c,1.);}`];
export function press(canvas){const gl=canvas.getContext('webgl2',{antialias:false,alpha:false,depth:false,stencil:false,powerPreference:'high-performance',preserveDrawingBuffer:true});if(!gl)throw Error('no webgl2');
 const pr={};for(const n in S){const p=gl.createProgram(),o=S[n].map((s,i)=>{const o=gl.createShader(i?gl.FRAGMENT_SHADER:gl.VERTEX_SHADER);gl.shaderSource(o,s);gl.compileShader(o);gl.attachShader(p,o);return o});gl.linkProgram(p);pr[n]={p,o,u:{}}}
 const ready=()=>{for(const n in pr){const q=pr[n];if(!gl.getProgramParameter(q.p,gl.LINK_STATUS))throw Error(n+': '+q.o.map(o=>gl.getShaderInfoLog(o)).join('')+gl.getProgramInfoLog(q.p));for(let i=0,c=gl.getProgramParameter(q.p,gl.ACTIVE_UNIFORMS);i<c;i++){const a=gl.getActiveUniform(q.p,i),k=a.name.replace('[0]','');q.u[k]=gl.getUniformLocation(q.p,a.name)}q.o.forEach(o=>gl.deleteShader(o))}};
 const P={gl,ready};let cur,com;
 P.common=o=>{com=o};
 P.use=(n,o={})=>{cur=pr[n];gl.useProgram(cur.p);const u=cur.u;for(const s of[com,o])for(const k in s){const l=u[k],v=s[k];if(!l)continue;if(typeof v=='number')k=='I'||k=='K'||k=='Fr'?gl.uniform1i(l,v):gl.uniform1f(l,v);else if(k=='L'||k=='M'&&v.length>4||k=='C'&&v.length==12)gl.uniform3fv(l,v);else gl['uniform'+v.length+'fv'](l,v)}};
 P.vao=(l,idx)=>{const v=gl.createVertexArray();gl.bindVertexArray(v);const bs=l.map(([data,stride,at,div])=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);if(data)gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);for(const[loc,n,off]of at){gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,n,gl.FLOAT,false,stride*4,off*4);if(div)gl.vertexAttribDivisor(loc,1)}return b});if(idx){const b=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,b);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,idx,gl.STATIC_DRAW)}gl.bindVertexArray(null);return{v,bs}};
 P.fill=(b,d)=>{gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,d,gl.STREAM_DRAW)};
 P.tex=(unit,src,o={})=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!!o.pre);if(o.one)gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,gl.RED,gl.UNSIGNED_BYTE,src);else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,src);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);for(const w of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,w,gl.CLAMP_TO_EDGE);return t};
 // frames of the bodies: 128 frames of 4 vectors, one row per fighter
 P.frames=unit=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA32F,512,2);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.NEAREST],[gl.TEXTURE_MAG_FILTER,gl.NEAREST]])gl.texParameteri(gl.TEXTURE_2D,k,v);return d=>{gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,512,2,gl.RGBA,gl.FLOAT,d)}};
 let fb,rb,db,out,ot,W=0,H=0;P.size=(w,h)=>{if(w==W&&h==H)return;W=w;H=h;for(const x of[rb,db])if(x)gl.deleteRenderbuffer(x);if(ot)gl.deleteTexture(ot);fb=fb||gl.createFramebuffer();out=out||gl.createFramebuffer();
  const sm=Math.min(4,gl.getParameter(gl.MAX_SAMPLES));gl.bindFramebuffer(gl.FRAMEBUFFER,fb);rb=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,rb);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,sm,gl.RGBA8,W,H);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,rb);db=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,db);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,sm,gl.DEPTH24_STENCIL8,W,H);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_STENCIL_ATTACHMENT,gl.RENDERBUFFER,db);
  gl.bindFramebuffer(gl.FRAMEBUFFER,out);ot=gl.createTexture();gl.activeTexture(gl.TEXTURE7);gl.bindTexture(gl.TEXTURE_2D,ot);gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA8,W,H);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,ot,0)};
 P.begin=()=>{gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,W,H);gl.depthMask(true);gl.clearDepth(1);gl.clearStencil(0);gl.stencilMask(255);gl.clear(gl.DEPTH_BUFFER_BIT|gl.STENCIL_BUFFER_BIT);gl.disable(gl.STENCIL_TEST);gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);gl.colorMask(true,true,true,true)};
 P.end=(H2)=>{gl.colorMask(true,true,true,true);gl.disable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.disable(gl.BLEND);gl.bindFramebuffer(gl.READ_FRAMEBUFFER,fb);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,out);gl.blitFramebuffer(0,0,W,H,0,0,W,H,gl.COLOR_BUFFER_BIT,gl.NEAREST);gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER,[gl.COLOR_ATTACHMENT0,gl.DEPTH_STENCIL_ATTACHMENT]);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,W,H);P.use('print',{I:7,H:H2});gl.bindVertexArray(P.none);gl.drawArrays(gl.TRIANGLES,0,3)};
 P.none=gl.createVertexArray();
 // colour first, then ink, for things with soft edges
 P.two=(n,o,draw)=>{gl.enable(gl.BLEND);for(const M of[0,1]){if(M)gl.blendFuncSeparate(gl.ZERO,gl.ONE,gl.ZERO,gl.ONE_MINUS_SRC_ALPHA);else gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);P.use(n,{...o,M});draw()}gl.disable(gl.BLEND)};
 return P}
