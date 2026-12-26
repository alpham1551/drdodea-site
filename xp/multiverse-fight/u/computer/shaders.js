// Computer world, everything the graphics chip does. Lines are steady in pixels: each one is a flat strip with its own soft edge.
const skin=`uniform mat4 VP;uniform vec4 Q[16],O[16];uniform vec3 R[16];uniform vec3 eye;uniform vec4 jlt;uniform float mir;
vec3 rot(vec4 q,vec3 v){vec3 t=2.*cross(q.xyz,v);return v+q.w*t+cross(q.xyz,t);}
vec3 at(vec3 p,float w,ivec2 b){vec3 a=O[b.x].xyz+rot(Q[b.x],(p-R[b.x])*O[b.x].w);if(w>.001)a=mix(a,O[b.y].xyz+rot(Q[b.y],(p-R[b.y])*O[b.y].w),w);return a;}
vec3 dir(vec3 n,float w,ivec2 b){vec3 a=rot(Q[b.x],n);if(w>.001)a=mix(a,rot(Q[b.y],n),w);return a;}
// a blow shakes the signal: slices of the body jump sideways for a moment
float h1(float n){return fract(sin(n*12.9898)*43758.5453);}
vec3 jolt(vec3 p){if(jlt.x>0.){float r=h1(floor(p.y*11.+jlt.y*3.)+jlt.y*7.);p.x+=(r-.5)*step(.45,h1(r*91.+jlt.y))*jlt.x;}return p;}`;
// strip from A to B, w pixels wide
const strip=`uniform vec2 res;uniform float px;out vec3 vC;out vec4 vE;out float vI;
void put(vec4 A,vec4 B,float w,float bias){int c=gl_VertexID;float e=float(c>>1),s=float(c&1)*2.-1.;
 if(A.w<.25&&B.w<.25){gl_Position=vec4(2.,2.,2.,1.);return;}if(A.w<.25)A=mix(B,A,(B.w-.25)/(B.w-A.w));if(B.w<.25)B=mix(A,B,(A.w-.25)/(A.w-B.w));
 vec2 a=A.xy/A.w*res*.5,b=B.xy/B.w*res*.5,d=b-a;float L=length(d);d=L>1e-4?d/L:vec2(1.,0.);float t=w*px,W=max(t,1.05)*.5;vI*=min(1.,t/1.05);float g=W+1.;vec4 P=e<.5?A:B;vec2 o=vec2(-d.y,d.x)*s*g+d*(e*2.-1.)*g;P.xy+=o/res*2.*P.w;P.z-=bias*P.w;vE=vec4(s*g,e<.5?-g:L+g,L,W);gl_Position=P;}`;
const lineF=`in vec3 vC;in vec4 vE;in float vI;out vec4 o;void main(){float x=vE.y<0.?-vE.y:max(0.,vE.y-vE.z),d=length(vec2(vE.x,x)),a=clamp(vE.w+.5-d,0.,1.);o=vec4(vC*vI*a,1.);}`;
const fs=`void main(){vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.;u=p*.5+.5;gl_Position=vec4(p,0.,1.);}`;
export const glsl=()=>({
line:[`layout(location=0)in vec4 a;layout(location=1)in vec4 b;layout(location=2)in vec3 n1;layout(location=3)in vec3 n2;layout(location=4)in vec4 s;layout(location=5)in vec4 k;
${skin}${strip}uniform vec3 cA,cL,cW,cR,mid;uniform float gain,wide,rt,wor;
void main(){ivec2 B=ivec2(k.xy);vec3 p=jolt(at(a.xyz,a.w,B)),q=jolt(at(b.xyz,b.w,B)),e=eye*vec3(1.,mir,1.);float w=(a.w+b.w)*.5,f1=1.,f2=1.;vec3 v=normalize(e-(p+q)*.5);
 if(dot(n1,n1)>.01){f1=smoothstep(-.045,.045,dot(normalize(dir(n1,w,B)),v));f2=smoothstep(-.045,.045,dot(normalize(dir(n2,w,B)),v));}
 float sil=f1+f2-2.*f1*f2;vI=(f1*f2*s.y+sil*s.z)*gain;
 // rub out and draw again
 if(k.w>=0.){float c=fract(rt+k.w),g=c<.10?1.-c/.10:min(1.,(c-.12)/.26);float r=clamp((g*1.16-k.z)/.16,0.,1.);if(c>.10&&c<.12)r=0.;q=mix(p,q,r);vI*=r<=0.?0.:1.+1.3*step(r,.995);}
 if(vI<.003){gl_Position=vec4(2.,2.,2.,1.);return;}
 float c=s.w;if(wor>.5){if(c>1.5)c=smoothstep(-.10,.10,dot((p+q)*.5-mid,cR));vC=mix(cA,cL,c);}else vC=c<=1.?mix(cA,cL,c):mix(cL,cW,c-1.);
 if(mir<0.){vI*=wor>.5?.20*exp((gl_VertexID<2?p.y:q.y)*-.10):.40*exp(-(gl_VertexID<2?p.y:q.y)*1.05);}
 p.y*=mir;q.y*=mir;put(VP*vec4(p,1.),VP*vec4(q,1.),s.x*wide*(.85+.85*sil),wor>.5?.00002:.0009);}`,lineF],
face:[`layout(location=0)in vec4 a;layout(location=1)in vec4 n;layout(location=2)in vec2 k;${skin}uniform vec3 cA,cL,lP[3],lC[3];uniform float wor;out vec3 vC;
void main(){ivec2 B=ivec2(k);vec3 p=jolt(at(a.xyz,a.w,B));if(wor>.5)vC=vec3(0.);else{vec3 N=normalize(dir(n.xyz,a.w,B)),v=normalize(eye*vec3(1.,mir,1.)-p);vec3 c=cA*(.016+.050*pow(1.-clamp(dot(N,v),0.,1.),2.)+.020*max(0.,N.y));
  for(int i=0;i<3;i++){vec3 d=lP[i]-p;float r=dot(d,d);c+=lC[i]*max(0.,dot(N,d)/sqrt(r))/(.25+r)*(.10+.90*cA);}vC=mix(c,cL*.95,n.w)*(mir<0.?.34*exp(-p.y*1.05):1.);}
 p.y*=mir;gl_Position=VP*vec4(p,1.);}`,`in vec3 vC;out vec4 o;void main(){o=vec4(vC,1.);}`],
// ribbons, splinters, ghosts: made on the processor every picture
dline:[`layout(location=0)in vec4 a;layout(location=1)in vec4 b;layout(location=2)in vec4 c;uniform mat4 VP;uniform float mir,gain,bias;${strip}
void main(){vec3 p=a.xyz,q=b.xyz;float y=gl_VertexID<2?p.y:q.y;vC=c.rgb;vI=(gl_VertexID<2?a.w:b.w)*gain*(mir<0.?.40*exp(-y*1.05):1.);p.y*=mir;q.y*=mir;put(VP*vec4(p,1.),VP*vec4(q,1.),c.w,bias);}`,lineF],
dface:[`layout(location=0)in vec3 a;layout(location=1)in vec3 c;uniform mat4 VP;uniform float mir;out vec3 vC;void main(){vC=c*(mir<0.?.34*exp(-a.y*1.05):1.);gl_Position=VP*vec4(a*vec3(1.,mir,1.),1.);}`,`in vec3 vC;out vec4 o;void main(){o=vec4(vC,1.);}`],
// the floor: every line is measured in pixels, so nothing crawls at the horizon
floor:[`out vec2 u;${fs}`,`in vec2 u;out vec4 o;uniform vec2 res,rol,foc;uniform vec3 eye,camR,camF;uniform vec4 cam,tiles[12],puls[4];uniform vec3 tcol[12],lP[2],cA,cB;uniform float px,time;uniform int nt,np;
float h2(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13);}
// share of the pixel that a line of half width h covers
float ln(float d,float h,float f){return clamp((h+f*.5-d)/f,0.,1.);}
vec2 grid(vec2 p,vec2 f,float c,float w){vec2 q=abs(fract(p/c-.5)-.5)*c;vec2 h=f*w*.5;return vec2(ln(q.x,h.x,f.x),ln(q.y,h.y,f.y))*clamp((c/f-3.)/9.,0.,1.);}
vec3 duo(float x){return cA*(1.-x)*(1.-x)+cB*x*x;}
void main(){vec2 s=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y);{vec2 d=s-foc;s=foc+vec2(d.x*rol.x-d.y*rol.y,d.x*rol.y+d.y*rol.x);}
 float y=s.y-cam.y;if(y<.6){o=vec4(0.);return;}float z=eye.y*cam.z/y;vec3 r=camF*z+camR*(z*(s.x-cam.x)/cam.z);vec2 p=eye.xz+r.xz;
 vec2 dx=camR.xz*z/cam.z,dy=r.xz/y,f=sqrt(dx*dx+dy*dy)+1e-5;float dist=length(r.xz);
 vec2 a=grid(p,f,.5,1.*px),b=grid(p,f,2.,1.5*px);float fog=exp(-dist*.030),A=max(a.x,a.y),B=max(b.x,b.y);
 // light of the two fighters on the lines
 vec2 q0=p-lP[0].xz,q1=p-lP[1].xz;float l0=1./(1.+dot(q0,q0)*.75),l1=1./(1.+dot(q1,q1)*.75);
 float side=dot(p-(lP[0].xz+lP[1].xz)*.5,camR.xz);vec3 base=mix(vec3(.035,.20,.32),vec3(.20,.075,.075),smoothstep(-2.,9.,side))*(.55+1.1*exp(-dist*.09));
 float who=l1*l1/(l0*l0+l1*l1);vec3 lit=base*(1.-.5*max(l0,l1))+duo(smoothstep(.30,.70,who))*(l0+l1)*1.05;vec3 c=lit*(A*.34+B*.62)*fog;
 // haze of light where the far lines melt together
 c+=base*.30*(1.-clamp((.5/max(f.x,f.y)-3.)/9.,0.,1.))*exp(-dist*.021);
 // pulses that run along the lines
 {vec2 id=floor(p/.5+.5);vec2 g=abs(p-id*.5);for(int i=0;i<2;i++){float n=i==0?id.x:id.y,w=i==0?g.x:g.y,F=i==0?f.x:f.y,x=i==0?p.y:p.x,k=h2(vec2(n,3.+float(i)*17.));if(k<.30)continue;float sp=(2.2+5.*h2(vec2(n,9.)))*(k<.65?-1.:1.),L=15.+16.*h2(vec2(n,5.)),t=fract((x*sign(sp)-abs(sp)*time)/L+k*7.)*L;t=L-t;float along=i==0?f.y:f.x;
   float tail=exp(-t*2.1)*smoothstep(0.,along*1.5+.02,t)*clamp(.25/along,0.,1.);c+=mix(vec3(.20,.72,1.),vec3(1.,.34,.10),step(.72,h2(vec2(n,21.))))*tail*ln(w,F*px*1.1,F)*1.25*exp(-dist*.07);}}
 // rings after a hit: the tiles pass it on in steps
 vec2 tc=(floor(p/.5)+.5)*.5,te=abs(p-tc);float ed=max(ln(.25-te.x,f.x*px*1.0,f.x),ln(.25-te.y,f.y*px*1.0,f.y));
 for(int i=0;i<np;i++){float d=length(tc-puls[i].xy),R=puls[i].z,w=smoothstep(R-1.1,R,d)*step(d,R)*puls[i].w;c+=duo(smoothstep(-.8,.8,dot(tc-puls[i].xy,camR.xz)))*w*(ed*1.5+.055)*fog;}
 // a tile lights up under a foot
 for(int i=0;i<nt;i++){vec2 d=abs(p-tiles[i].xy);if(max(d.x,d.y)>.30)continue;float in_=step(d.x,.25)*step(d.y,.25),q=max(d.x,d.y),k=tiles[i].z,edg=ln(abs(q-.25),max(f.x,f.y)*px*1.1,max(f.x,f.y)),r2=.25*tiles[i].w,e2=ln(abs(q-r2),max(f.x,f.y)*px*.8,max(f.x,f.y));c+=tcol[i]*k*(in_*.16+edg*1.3+e2*.7*step(q,.25));}
 o=vec4(c,1.);}`],
down:[`out vec2 u;${fs}`,`in vec2 u;out vec4 o;uniform sampler2D t;uniform vec2 pxl;uniform float first;void main(){vec3 s=vec3(0.);
 vec3 a=texture(t,u+pxl*vec2(-1.,-1.)).rgb,b=texture(t,u+pxl*vec2(1.,-1.)).rgb,c=texture(t,u+pxl*vec2(-1.,1.)).rgb,d=texture(t,u+pxl*vec2(1.,1.)).rgb,m=texture(t,u).rgb;o=vec4((a+b+c+d)*.2+m*.2,1.);}`],
up:[`out vec2 u;${fs}`,`in vec2 u;out vec4 o;uniform sampler2D t;uniform vec2 pxl;uniform float k;void main(){vec3 s=texture(t,u).rgb*4.;for(int i=0;i<4;i++){vec2 d=vec2(i&1,i>>1)*2.-1.;s+=texture(t,u+pxl*d).rgb;}s+=2.*(texture(t,u+pxl*vec2(1.,0.)).rgb+texture(t,u-pxl*vec2(1.,0.)).rgb+texture(t,u+pxl*vec2(0.,1.)).rgb+texture(t,u-pxl*vec2(0.,1.)).rgb);o=vec4(s/16.*k,1.);}`],
final:[`out vec2 u;${fs}`,`in vec2 u;out vec4 o;uniform sampler2D t,g;uniform float seed,rows,amt;uniform vec2 res;float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
void main(){vec2 p=u-.5;vec3 q=texture(t,u).rgb*1.05+texture(g,u).rgb*amt;
 // too bright turns pale, red by way of orange and never pink or yellow
 float l=max(q.r,max(q.g,q.b)),w=smoothstep(.95,2.9,l);vec3 pale=q.r>q.b?vec3(1.,.70,.50):vec3(.76,.95,1.);float n=min(q.r,q.b)/(l+1e-4);pale=mix(pale,vec3(1.,.97,.93),smoothstep(.45,.8,n));q=mix(q,l*pale,w*.80);q=1.-exp(-q*1.45);
 q*=.945+.055*cos(gl_FragCoord.y*6.28318/rows);q*=1.-dot(p,p)*.62;q+=vec3(.004,.007,.012)+(h(gl_FragCoord.xy+seed)-.5)*.013;q=max(q,0.);o=vec4(q*(1.16-.16*q)+.02*sqrt(q)*(1.-q),1.);}`],
// the way in: from the hit outward the old picture goes dark and keeps only its outlines and its colours, then squares of the grid open the new one
wipe:[`out vec2 u;${fs}`,`in vec2 u;out vec4 o;uniform sampler2D from_,to_;uniform vec2 res,hit;uniform float t,m,sd;float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031+sd*.017);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec3 F(vec2 p){return texture(from_,p/res).rgb;}
void main(){vec2 p=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y),r=(p-hit)/m;float far=length(max(hit,res-hit))/m,d=length(r*vec2(.8,1.));
 vec3 A=F(p),B=texture(to_,vec2(p.x,res.y-p.y)/res).rgb;
 vec3 tint=mix(vec3(.10,.55,1.),vec3(1.,.24,.06),smoothstep(-160.,160.,r.x));
 float a=smoothstep(0.,1.,(t*2.5-d/far*.62)/.62);vec3 L=A;
 if(a>0.){float e=1.7*m;vec3 x=F(p+vec2(e,0.))-F(p-vec2(e,0.)),y=F(p+vec2(0.,e))-F(p-vec2(0.,e));float g=sqrt(dot(x,x)+dot(y,y)),lo=min(A.r,min(A.g,A.b));
  // grey and white go out, blue and red stay: both fighters can be seen all the way
  vec3 c=A-lo;L=mix(A,c*.78+A*.07+(tint*.8+c*.5)*smoothstep(.16,.62,g),a);}
 // squares of 50, counted from the hit
 vec2 id=floor(r/50.+.5),q=abs(r-id*50.);float D=length(id*50.*vec2(.8,1.)),k=clamp((t-.20-.50*D/far-.05*h(id))/.24,0.,1.),n=smoothstep(0.,1.,k);
 float ed=smoothstep(2.2,.8,25.-max(q.x,q.y))*sin(3.14159*sqrt(k));
 vec3 c=max(L*(1.-n),B*n);c+=tint*ed*.34;o=vec4(c,1.);}`]});
