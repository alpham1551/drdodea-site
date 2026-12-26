// Rooftop, all shaders. Light is linear; `final` grades it like film.
export const glsl=hdr=>{
const C=`uniform mat4 VP,Lm;uniform vec3 eye,camR,camF;uniform vec4 cam;uniform vec2 res,ful;uniform float uMir,time,real;uniform vec3 bA[2],bB[2],bC[2],kD[2],kC[2],iP,iC;
uniform sampler3D noi;uniform sampler2D city;uniform highp sampler2DShadow sh;
float h1(float n){return fract(sin(n*12.9898)*43758.5453);}float h2(vec2 p){p=fract(p*vec2(.1031,.1030)+.07);p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13);}
float fb(vec3 p){return texture(noi,p).w*.5+texture(noi,p*2.03+.17).w*.3+texture(noi,p*4.1+.4).w*.2;}
`,L=C+`
float ggx(float nh,float r){float a=r*r;a*=a;float d=nh*nh*(a-1.)+1.;return a/(3.14159*d*d);}
float spec(vec3 N,vec3 V,vec3 L,float r,float f0){vec3 H=normalize(V+L);float nl=max(dot(N,L),0.),nv=max(dot(N,V),.04),k=(r+1.)*(r+1.)/8.;float x=1.-max(dot(V,H),0.),F=f0+(1.-f0)*x*x*x*x*x;return nl*F*ggx(max(dot(N,H),0.),r)/(4.*(nl*(1.-k)+k)*(nv*(1.-k)+k));}
// a blade is a line of light: diffuse in x, mirror in y
vec2 tube(vec3 p,vec3 N,vec3 V,vec3 a,vec3 b,float r,float f0){vec3 l0=a-p,l1=b-p;float d0=length(l0),d1=length(l1);float fall=2./(d0*d1+dot(l0,l1)+.07);float df=clamp(.5*(dot(N,l0)/d0+dot(N,l1)/d1)+.06,0.,1.)*fall;
 vec3 R=reflect(-V,N),ld=l1-l0;float RL=dot(R,ld),t=clamp((dot(R,l0)*RL-dot(l0,ld))/(dot(ld,ld)-RL*RL+1e-4),0.,1.);vec3 q=l0+ld*t;float dq=length(q);return vec2(df,spec(N,V,q/dq,max(r,.16),f0)*min(1./(dq*dq+.03),14.)*.42);}
float shad(vec3 p,float b){vec3 s=(Lm*vec4(p,1)).xyz*.5+.5;if(any(lessThan(s,vec3(0)))||any(greaterThan(s,vec3(1))))return 1.;s.z-=b;const vec2 e=vec2(.8,-.8)/1024.;return .5*(texture(sh,s+vec3(e.xx,0))+texture(sh,s+vec3(e.yy,0)));}
vec3 pano(vec3 d,float lod){float a=atan(d.x,-d.z),v=(944.-1159.*d.y/max(length(d.xz),.05))/1024.;vec3 c=textureLod(city,vec2((a+1.75)/2.65,max(v,.004)),lod).rgb;return c*c*1.6;}
vec3 envm(vec3 d,float lod){vec3 c=vec3(.010,.016,.026)*(1.+2.*max(d.y,0.));float z=dot(d,camF);if(z>.02)c+=pano(vec3(d.x,abs(d.y),d.z),lod)*smoothstep(.02,.4,z);
 c+=vec3(.08,.21,.35)*smoothstep(.55,1.,dot(d,normalize(-camR*.9-camF*.35+vec3(0,.45,0))));c+=vec3(.31,.07,.14)*smoothstep(.6,1.,dot(d,normalize(camR*.95-camF*.3+vec3(0,.35,0))));return c;}
`,SKIN=`layout(location=0) in vec3 p;layout(location=1) in vec2 ma;layout(location=2) in vec3 n;layout(location=3) in vec3 bn;uniform vec4 Q[16];uniform vec3 R[16],O[16];
vec3 rot(vec4 q,vec3 v){vec3 t=2.*cross(q.xyz,v);return v+q.w*t+cross(q.xyz,t);}
void skin(vec3 p,vec3 n,out vec3 P,out vec3 N){int a=int(bn.x),b=int(bn.y);float w=bn.z/255.;vec4 A=Q[a],B=Q[b];if(dot(A,B)<0.)B=-B;vec4 q=normalize(mix(A,B,w));P=rot(q,p-R[b])+mix(O[a]+rot(A,R[b]-R[a]),O[b],w);N=rot(q,n);}
`,
// smooth surface through the cloth points (uniform cubic B-spline, held at the ends)
CLO=`uniform sampler2D clo;uniform vec4 grid;uniform float flip;
vec3 cp(int i,int j){int nu=int(grid.y),nv=int(grid.z),r=int(grid.x);int a=clamp(i,0,nu-1),b=clamp(j,0,nv-1);vec3 p=texelFetch(clo,ivec2(a,r+b),0).xyz;if(i<0||i>=nu)p=2.*p-texelFetch(clo,ivec2(i<0?1:nu-2,r+b),0).xyz;if(j<0||j>=nv)p=2.*p-texelFetch(clo,ivec2(a,r+(j<0?1:nv-2)),0).xyz;return p;}
void surf(vec2 u,out vec3 P,out vec3 U,out vec3 V){vec2 g=u*(grid.yz-1.);ivec2 i=ivec2(min(floor(g),grid.yz-2.));vec2 f=g-vec2(i);vec4 bx=vec4((1.-f.x)*(1.-f.x)*(1.-f.x),3.*f.x*f.x*f.x-6.*f.x*f.x+4.,-3.*f.x*f.x*f.x+3.*f.x*f.x+3.*f.x+1.,f.x*f.x*f.x)/6.,by=vec4((1.-f.y)*(1.-f.y)*(1.-f.y),3.*f.y*f.y*f.y-6.*f.y*f.y+4.,-3.*f.y*f.y*f.y+3.*f.y*f.y+3.*f.y+1.,f.y*f.y*f.y)/6.,dx=vec4(-(1.-f.x)*(1.-f.x),3.*f.x*f.x-4.*f.x,-3.*f.x*f.x+2.*f.x+1.,f.x*f.x)*.5,dy=vec4(-(1.-f.y)*(1.-f.y),3.*f.y*f.y-4.*f.y,-3.*f.y*f.y+2.*f.y+1.,f.y*f.y)*.5;
 P=U=V=vec3(0);for(int b=0;b<4;b++){vec3 r=vec3(0),d=vec3(0);for(int a=0;a<4;a++){vec3 q=cp(i.x+a-1,i.y+b-1);r+=q*bx[a];d+=q*dx[a];}P+=r*by[b];U+=d*by[b];V+=r*dy[b];}}
`,MIRV=`gl_Position=VP*vec4(vW*vec3(1,uMir,1),1);`,
FULL=`out vec2 uv;void main(){uv=vec2(gl_VertexID==1?2.:0.,gl_VertexID==2?2.:0.);gl_Position=vec4(uv*2.-1.,Z,1);}`,FQ=FULL.replace('Z','0.'),FB=FULL.replace('Z','1.'),
// cloth, leather, skin and steel under wet light
SHADE=`uniform vec2 gn,gk;uniform float who;
vec3 shade(vec3 p,vec3 N,vec3 V,vec3 A,float r,float f0,float metal,float ao,float thin,float skn){vec3 c=vec3(0),S=mix(vec3(1),A*3.,metal);
 for(int i=0;i<2;i++){vec2 t=tube(p,N,V,bA[i],bB[i],r,f0);float g=i==0?gn.x:gn.y;c+=bC[i]*g*mix(.35,1.,ao)*(A*t.x*(.34+skn*.12)+S*t.y);}
 for(int i=0;i<2;i++){float s=i==0?shad(p+N*.012,.006):1.,nl=dot(N,kD[i]),g=(i==0?gk.x:gk.y)*s*mix(.4,1.,ao);c+=kC[i]*g*(A*max(nl,0.)*.36+S*spec(N,V,kD[i],r,f0));float e=1.-max(dot(N,V),0.);c+=kC[i]*g*e*e*e*clamp(nl*1.6+.35,0.,1.)*.17;c+=kC[i]*A*max(-nl,0.)*thin*g;}
 if(iC.x>0.){vec3 q=iP-p;float dd=dot(q,q);vec3 l=q/sqrt(dd+1e-5);c+=iC/(dd+.10)*(A*max(dot(N,l),0.)*.5+S*spec(N,V,l,max(r,.25),f0)*.35)*mix(.3,1.,ao);}
 float e=1.-max(dot(N,V),0.);float F=f0+(1.-f0)*e*e*e*e*e*(1.-r*.6);c+=envm(reflect(-V,N),2.5+r*5.)*mix(vec3(F),A*2.2,metal)*1.5*ao;
 c+=A*skn*ao*vec3(.16,.17,.20);c+=A*ao*(vec3(.050,.070,.105)*(.65+.35*N.y)+(who<.5?vec3(.03,.10,.30):vec3(.30,.055,.05))*(.55+.45*dot(N,V)));return c;}
`;
const HAIR=`uniform vec2 gn,gk;uniform vec3 alb;in vec3 vW,vT;in vec2 vS;out vec4 o;void main(){vec3 T=normalize(vT),V=normalize(eye*vec3(1,uMir,1)-vW);vec3 c=alb*(.10+.12*vS.y);float tv=dot(T,V),sv=sqrt(max(0.,1.-tv*tv));for(int i=0;i<2;i++){float tl=dot(T,kD[i]),d=sqrt(max(0.,1.-tl*tl)),k=max(0.,d*sv-tl*tv);float k2=k*k,k6=k2*k2*k2;c+=kC[i]*(i==0?gk.x:gk.y)*(alb*d*.13+.040*k6*k6*k6*k6+alb*k6*.06);vec3 q=mix(bA[i],bB[i],.45)-vW;float dd=dot(q,q);vec3 l=q/sqrt(dd);tl=dot(T,l);d=sqrt(max(0.,1.-tl*tl));k=max(0.,d*sv-tl*tv);k2=k*k;k6=k2*k2*k2;c+=bC[i]*(alb*d*.12+.03*k6*k6*k6)/(dd+.12)*(i==0?gn.x:gn.y);}o=vec4(c*(1.-.35*vS.x*vS.x),1);}`;
return{
 mkGrain:[FQ,`in vec2 uv;out vec4 o;uniform sampler3D noi;float g(vec2 p){return texture(noi,vec3(p*2.,.13)).w*.55+texture(noi,vec3(p*4.,.41)).w*.45;}void main(){float a=g(uv),e=1./512.;vec2 d=vec2(g(uv+vec2(e,0))-a,g(uv+vec2(0,e))-a);o=vec4(clamp(.5+d*1.1,0.,1.),a,texture(noi,vec3(uv*8.,.7)).w);}`],
 mkPud:[FQ,`in vec2 uv;out vec4 o;uniform sampler3D noi;float f(vec2 p){float s=0.,a=.5;vec2 k=vec2(5./32.);for(int i=0;i<6;i++){s+=a*texture(noi,vec3(p*k+vec2(i)/32.*3.,(float(i)*3.+.5)/32.)).w;k*=2.;a*=.5;}return s;}
  void main(){float a=f(uv),e=1./1024.;vec2 d=vec2(f(uv+vec2(e*2.,0))-a,f(uv+vec2(0,e*2.))-a);o=vec4(smoothstep(.475,.535,a),clamp(.5+d*7.,0.,1.),smoothstep(.40,.62,texture(noi,vec3(uv*2.,.8)).w*.6+texture(noi,vec3(uv*5.,.3)).w*.4));}`],
 ripple:[FQ,`in vec2 uv;out vec4 o;uniform float rt;float h(vec3 p){p=fract(p*vec3(.1031,.1130,.0973)+.13);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
  void main(){vec2 s=vec2(0),q=uv*6.,id=floor(q);for(int a=-1;a<=1;a++)for(int b=-1;b<=1;b++){vec2 c=id+vec2(a,b),w=mod(c,6.);float r=h(vec3(w,3.))*.5+1.1,T=rt*r+h(vec3(w,9.))*7.,k=floor(T),t=fract(T);if(h(vec3(w,k))>.62)continue;vec2 d=q-c-vec2(h(vec3(w,k+20.)),h(vec3(w,k+51.)));float l=length(d),R=t*.95;s+=d/(l+1e-3)*sin((l-R)*30.)*exp(-pow((l-R)*8.,2.))*(1.-t)*(1.-t);}o=vec4(clamp(.5+.5*s,0.,1.),0,1);}`],
 depth:[C+SKIN+`void main(){vec3 P,N;skin(p*2.,n,P,N);gl_Position=VP*vec4(P,1);}`,`void main(){}`],
 depthC:[C+CLO+`layout(location=0) in vec2 u;void main(){vec3 P,U,V;surf(u,P,U,V);gl_Position=VP*vec4(P,1);}`,`void main(){}`],
 body:[C+SKIN+`out vec3 vW,vN,vR;flat out int vM;out vec2 vA;void main(){skin(p*2.,n,vW,vN);vR=p*2.;vM=int(ma.x);vA=vec2(ma.y/255.,smoothstep(.42,.62,textureLod(noi,vR*vec3(.35,.16,.35)+.3,0.).w));${MIRV}}`,
  L+SHADE+`in vec3 vW,vN,vR;flat in int vM;in vec2 vA;out vec4 o;
  const vec4 MB[11]=vec4[](vec4(.017,.034,.082,.42),vec4(.013,.014,.018,.34),vec4(.32,.30,.27,.30),vec4(.022,.028,.045,.7),vec4(.014,.018,.028,.5),vec4(.010,.011,.014,.27),vec4(.016,.018,.024,.38),vec4(.20,.135,.105,.42),vec4(.013,.013,.019,.42),vec4(.022,.13,.58,.6),vec4(.02,.02,.02,.4)),
   MR[11]=vec4[](vec4(.078,.015,.017,.42),vec4(.015,.012,.012,.34),vec4(.32,.30,.27,.30),vec4(.035,.022,.022,.7),vec4(.024,.015,.016,.5),vec4(.012,.010,.010,.27),vec4(.022,.014,.014,.38),vec4(.22,.145,.11,.42),vec4(.030,.011,.010,.42),vec4(.48,.022,.026,.6),vec4(.055,.010,.012,.40));
  void main(){vec4 m=who<.5?MB[vM]:MR[vM];bool sk=vM==7,me=vM==2,lea=vM==1||vM==5||vM==6;vec3 N=normalize(vN),V=normalize(eye-vW);
   vec3 g=texture(noi,vR*1.3).xyz-.5,g2=texture(noi,vR*7.).xyz-.5;float wet=vA.y;N=normalize(N+g*(sk?.04:me?.05:lea?.10:.26)+g2*(sk?.05:me?0.:lea?.10:.20));if(dot(N,V)<0.)N=normalize(N-V*dot(N,V)*1.02);
   float r=mix(m.a,m.a*.62,sk?wet*.8:wet);vec3 A=m.rgb;
   if(vM==0){float seam=smoothstep(.006,.003,abs(abs(vR.z)-.118-.02*vR.y))*step(.1,vR.y)*step(vR.x,0.);A*=1.-.5*seam;}
   o=vec4(shade(vW,N,V,A,r,me?.6:sk?.035:.05,me?1.:0.,vA.x,0.,sk?1.:0.),1);}`],
 cloth:[C+CLO+`layout(location=0) in vec2 u;out vec3 vW,vN,vU;void main(){vec3 U,V;surf(u,vW,U,V);vN=cross(U,V);vec3 rp=vec3(u*vec2(.55,.86),flip*.3+grid.x*.07);vU=vec3(u,smoothstep(.42,.62,textureLod(noi,rp*vec3(.5,.25,.5),0.).w));${MIRV}}`,
  L+SHADE+`in vec3 vW,vN,vU;out vec4 o;uniform vec4 grid;uniform float flip;
  void main(){vec3 N=normalize(vN),V=normalize(eye-vW);bool sk=grid.w<.5;float side=dot(N,V)*flip;bool inn=sk&&side<0.;if(dot(N,V)<0.)N=-N;bool B=who<.5;
   vec3 rp=vec3(vU.xy*vec2(.55,.86),flip*.3+grid.x*.07);vec3 g=texture(noi,rp*1.4).xyz-.5,g2=texture(noi,rp*7.).xyz-.5;
   // soft folds that run down from the belt
   float fo=sin(vU.x*38.+6.*texture(noi,vec3(vU.x*.3,vU.y*.10,grid.x*.1)).w);N=normalize(N+g*.24+g2*.18+(sk?.16:0.)*fo*(1.-vU.y*.75)*normalize(cross(N,vec3(0,1,0))+1e-4));
   vec3 A=sk?(inn?(B?vec3(.018,.115,.55):vec3(.44,.017,.021)):(B?vec3(.017,.034,.082):vec3(.078,.015,.017))):(B?vec3(.022,.13,.58):vec3(.48,.022,.026));float ao=1.;
   if(sk){float ed=min(min(vU.x,1.-vU.x)*.62,(1.-vU.y)*.86);A=mix(A,B?vec3(.03,.17,.70):vec3(.60,.03,.03),smoothstep(.011,.007,ed)*.85);A*=1.-.45*smoothstep(.0025,.0010,abs(ed-.020));ao=.30+.70*smoothstep(0.,.45,vU.y);if(inn)ao*=.80;}
   float wet=vU.z;o=vec4(shade(vW,N,V,A,mix(sk?.42:.60,sk?.27:.42,wet),.05,0.,ao,inn?.20:sk?.02:.16,0.),1);}`],
 // cheaper copies for the mirror in the water
 bodyLow:[C+SKIN+`out vec3 vC;uniform vec2 gn,gk;uniform float who;void main(){vec3 vW,N;skin(p*2.,n,vW,N);int m=int(ma.x);vec3 A=m==7?vec3(.2,.13,.1):m==9?(who<.5?vec3(.02,.13,.58):vec3(.48,.02,.03)):who<.5?vec3(.016,.030,.070):vec3(.066,.015,.016);vC=A*(who<.5?vec3(.09,.17,.40):vec3(.36,.12,.12));for(int i=0;i<2;i++){vC+=kC[i]*(i==0?gk.x:gk.y)*max(dot(N,kD[i]),0.)*(A*.36+.012);vec3 q=mix(bA[i],bB[i],.5)-vW;float d=dot(q,q);vC+=bC[i]*(i==0?gn.x:gn.y)*max(dot(N,q)/sqrt(d),0.)/(d+.15)*(A*.6+.01);}${MIRV}}`,`in vec3 vC;out vec4 o;void main(){o=vec4(vC,1);}`],
 clothLow:[C+CLO+`layout(location=0) in vec2 u;out vec3 vW,vN;void main(){vec3 U,V;surf(u,vW,U,V);vN=cross(U,V);${MIRV}}`,C+`in vec3 vW,vN;uniform vec4 grid;uniform float flip,who;uniform vec2 gn,gk;out vec4 o;void main(){vec3 N=normalize(vN),V=eye*vec3(1,-1,1)-vW;bool B=who<.5,inn=grid.w>.5||dot(N,V)*flip<0.;if(dot(N,V)<0.)N=-N;vec3 A=inn?(B?vec3(.02,.12,.55):vec3(.44,.02,.02)):(B?vec3(.016,.030,.070):vec3(.066,.015,.016));vec3 c=A*(B?vec3(.09,.17,.40):vec3(.36,.12,.12));for(int i=0;i<2;i++){float nl=dot(N,kD[i]);c+=kC[i]*(i==0?gk.x:gk.y)*(max(nl,0.)*(A*.36+.012)+max(-nl,0.)*A*.15);}o=vec4(c,1);}`],
 hair:[C+SKIN.replace(/layout\(location=[0-3]\) in \w+ \w+;/g,'').replace(/void skin[\s\S]*/,'')+`layout(location=0) in vec3 p;layout(location=1) in vec3 n;layout(location=2) in vec2 s;out vec3 vW,vT;out vec2 vS;void main(){vec4 q=Q[2];float t=s.y*s.y;vec3 l=p+t*.008*vec3(sin(time*7.+p.z*40.),sin(time*9.+p.x*50.),sin(time*6.+p.y*40.));vec3 P=rot(q,l)+O[2],T=rot(q,n);vec3 V=normalize(eye*vec3(1,uMir,1)-P);vec3 d=normalize(cross(T,V)+1e-5);vW=P+d*s.x;vT=T;vS=vec2(sign(s.x),s.y);${MIRV}}`,C+HAIR],
 pony:[C+CLO+`layout(location=0) in vec4 a;layout(location=1) in vec2 b;out vec3 vW,vT;out vec2 vS;void main(){vec3 P,U,V;surf(vec2(.5,a.x),P,U,V);vec3 T=normalize(V),X=normalize(U-T*dot(U,T)+1e-5),Y=cross(T,X);float w=.017+.050*sin(3.1416*min(1.,a.x*.86+.05))*(.6+.4*a.x);float sw=sin(a.x*9.+b.x*20.)*.12*a.x;P+=w*(X*(a.y+sw)+Y*(a.z*.8+sw));vec3 E=normalize(eye*vec3(1,uMir,1)-P);vW=P+normalize(cross(T,E)+1e-5)*a.w*.0050*(1.-.8*b.y*b.y);vT=T;vS=vec2(a.w,b.x);${MIRV}}`,C+HAIR],
 // steel with one incandescent edge
 blade:[C+`layout(location=0) in vec3 p;layout(location=1) in vec3 n;uniform vec4 Q[16];uniform vec3 O[16];out vec3 vW,vN;out vec2 vB;vec3 rot(vec4 q,vec3 v){vec3 t=2.*cross(q.xyz,v);return v+q.w*t+cross(q.xyz,t);}void main(){vW=O[15]+rot(Q[15],p);vN=rot(Q[15],n);vB=vec2(p.x,p.y/.0205);${MIRV}}`,
  L+`in vec3 vW,vN;in vec2 vB;out vec4 o;uniform float id,heat;void main(){vec3 N=normalize(vN),V=normalize(eye*vec3(1,uMir,1)-vW);if(dot(N,V)<0.)N=-N;bool B=id<.5;vec3 c=B?vec3(.05,.34,1.25):vec3(1.25,.10,.05);float x=vB.x,y=vB.y;
   float g=texture(noi,vec3(x*3.,y*.4,.3)).w;vec3 s=envm(reflect(-V,normalize(N+vec3(0,0,(g-.5)*.12))),3.)*1.1+vec3(.020,.024,.030);for(int i=0;i<2;i++)s+=kC[i]*spec(N,V,kD[i],.34,.55)*.5;s*=.65+.5*g;
   float w=.62+.10*sin(x*52.+3.*g)+.06*sin(x*131.);float hot=smoothstep(w-.10,w+.16,y),tip=smoothstep(1.092,1.15,x)*smoothstep(-1.3,-.3,y);hot=max(hot,tip*.9);float glow=exp(-max(w-y,0.)*3.0);
   float cut=smoothstep(.10,.04,abs(y+.42))*step(.42,x)*step(x,1.02)*(.6+.4*sin(x*9.-real*5.));float fl=.93+.07*sin(real*31.+x*20.)*sin(real*17.);
   vec3 e=c*(glow*.85+cut*1.3)+hot*mix(c*5.5,vec3(5.2,5.4,5.8)+c*2.5,smoothstep(.78,1.,y)*.75);o=vec4(s+e*fl*heat,1);}`],
 trail:[C+`layout(location=0) in vec4 a;layout(location=1) in vec4 b;out float v_;out vec4 c;out vec3 w;void main(){v_=a.w;c=b;w=a.xyz;gl_Position=VP*vec4(a.xyz,1);}`,C+`in float v_;in vec4 c;in vec3 w;out vec4 o;void main(){float v=clamp(v_,.001,1.);float n=texture(noi,vec3(v*1.5,c.a*.05,.3)).w;float e=smoothstep(.80,.97,v)*smoothstep(1.,.985,v),b=pow(v,2.5)*(.05+.34*smoothstep(.3,.75,n));float k=clamp(c.a,0.,1.);o=vec4(c.rgb*k*(e*2.6+b)+vec3(1)*k*k*e,0);}`],
 sky:[FB,L+`in vec2 uv;out vec4 o;uniform vec4 fly[6];
  void main(){vec2 q=uv*ful;float X=q.x-cam.x,Y=cam.y-(ful.y-q.y);vec3 d=camF*cam.z+camR*X+vec3(0,uMir<0.?-Y:Y,0);float el=d.y/cam.z;if(el<-.02){o=vec4(0);return;}vec3 c=pano(d,.0);float a=atan(d.x,-d.z);
  // slow air traffic: soft lamps between the towers
  for(int i=0;i<6;i++){vec4 F=fly[i];float l=length(vec2(a-F.x,(el-F.y)*.8))*1159.;if(l<8.)c+=(F.w>.5?vec3(1.,.30,.22):vec3(.75,.9,1.))*smoothstep(7.5,5.5,l)*(.75+.03*l)*F.z*.55;}
  // searchlight shafts through the rain haze, turning slowly
  float X1=a+1.05,Y1=1.05-el;float sa=atan(X1,Y1);float sf=smoothstep(.45,.75,texture(noi,vec3(sa*.42+real*.0025,.3,.1)).w)*smoothstep(1.7,.2,length(vec2(X1,Y1)));
  float n=fb(vec3(a*.10+real*.0012,el*.16,real*.0009)),low=smoothstep(.42,-.02,el);vec3 hc=mix(vec3(.045,.12,.17),vec3(.17,.075,.12),smoothstep(-.85,.45,a+.3*(n-.5)))+vec3(.06,.15,.20)*sf*1.5;
  c=mix(c,hc*(.55+1.5*(n-.25)),(.20+.42*low)*(.55+.8*n));o=vec4(c,0);}`],
 prop:[C+`layout(location=0) in vec3 p;layout(location=1) in vec3 n;layout(location=2) in vec3 e;out vec3 vW,vN,vE;void main(){vW=p;vN=n;vE=e;${MIRV}}`,
  L+`in vec3 vW,vN,vE;out vec4 o;void main(){float fl=.94+.06*sin(real*13.)*sin(real*7.3);if(dot(vE,vec3(1))>0.){o=vec4(vE*1.15*fl,1);return;}vec3 N=vN,d=eye*vec3(1,uMir,1)-vW,V=normalize(d);float g=fb(vW*vec3(.10,.035,.10)),z=length(d);vec3 A=vec3(.034,.041,.050)*(.4+1.3*g),c=A*(.06+.10*max(N.y,0.));for(int i=0;i<2;i++){c+=kC[i]*(A*max(dot(N,kD[i]),0.)*.35+spec(N,V,kD[i],.42,.04)*.35);vec3 q=mix(bA[i],bB[i],.5)-vW;float k=dot(q,q);c+=bC[i]*max(dot(N,normalize(q)),0.)/(k+1.)*(A*1.6+.02);}
  c+=vec3(.05,.45,.55)*A*4./(.3+dot(vW-vec3(-6.4,2.7,-2.4),vW-vec3(-6.4,2.7,-2.4)))+vec3(.9,.12,.2)*A*4./(.3+dot(vW-vec3(4.9,2.6,-6.6),vW-vec3(4.9,2.6,-6.6)));vec3 R=reflect(-V,N);c+=envm(R,5.)*(.03+.35*pow(1.-max(dot(N,V),0.),5.));
  float hz=1.-exp(-max(z-5.,0.)*.055);c=mix(c,mix(vec3(.040,.10,.14),vec3(.12,.06,.09),smoothstep(-6.,9.,vW.x)),hz*.62);o=vec4(c,1);}`],
 soft:[FQ,`in vec2 uv;out vec4 o;uniform sampler2D bg;uniform vec2 px;void main(){vec4 c=texture(bg,uv)*1.2;float w=1.2;for(int i=0;i<9;i++){float a=float(i)*2.39996,r=sqrt((float(i)+.7)/9.)*2.5;c+=min(texture(bg,uv+vec2(cos(a),sin(a))*r*px),vec4(9.));w+=1.;}o=c/w;}`],
 back:[FB,`in vec2 uv;out vec4 o;uniform sampler2D bg;void main(){o=vec4(texture(bg,uv).rgb,1);}`],
 ground:[C+`out vec3 vW;void main(){vec2 q=vec2(gl_VertexID==1?260.:-60.,gl_VertexID==2?260.:-60.);vW=vec3(q.x,0,q.y);gl_Position=VP*vec4(vW,1);}`,
  L+`in vec3 vW;out vec4 o;uniform sampler2D grain,pud,rip,refl,bg;uniform vec4 feet[6],rings[6];uniform int nr;
  void main(){vec3 p=vW,V=eye-p;float dist=length(V);V/=dist;vec2 uv=gl_FragCoord.xy/ful;vec4 B=texture(bg,uv);if(B.a>.995){o=vec4(B.rgb,1);return;}
  vec4 P=texture(pud,p.xz/11.),g=texture(grain,p.xz/1.1);float pu=P.x,m=g.z;float det=smoothstep(13.,3.,dist);vec2 rp=(texture(rip,p.xz).rg-.502)*2.+(texture(rip,p.zx*1.73+.3).rg-.502)*1.3;
  for(int i=0;i<nr;i++){vec4 r=rings[i];vec2 d=p.xz-r.xy;float l=length(d),R=.08+r.z*1.25,k=r.z/1.1;rp+=d/(l+.01)*sin((l-R)*52.)*exp(-pow((l-R)*13.,2.))*(1.-k)*(1.-k)*r.w*1.1;}
  vec2 nx=mix((g.xy-.502)*1.5*det+(P.yz-.502)*.35+rp*.06,rp*.20*det+(P.yz-.502)*.02,pu);vec3 N=normalize(vec3(-nx.x,1,-nx.y));
  vec2 tl=abs(fract(p.xz/vec2(2.5,1.25)+.13)-.5)*vec2(2.5,1.25);float aw=max(.012,dist*.0035);float seam=(1.-smoothstep(.0,aw,min(1.25-tl.x,.625-tl.y)))*.8;
  float rd=length(p.xz-vec2(1.2,-.3));float ring=smoothstep(.055,.040,abs(rd-3.35))+smoothstep(.032,.018,abs(rd-3.10));ring=min(ring,1.)*(.35+.65*P.w);
  vec3 A=mix(vec3(.030,.033,.039),vec3(.012,.013,.017),pu)*(.45+1.1*m)*(1.-.6*seam)+ring*vec3(.17,.125,.045)*mix(1.,.5,pu);float r=mix(.42,.10,pu);
  float e=1.-max(dot(N,V),0.),F=.03+.97*e*e*e*e*e;F=mix(F*.62,F,pu);
  vec2 off=vec2(dot(N.xz,camR.xz),dot(N.xz,camF.xz)*1.7)*.40;float ld=mix(3.0,.6,pu);vec3 R=vec3(0);float w=0.;for(int i=-1;i<=1;i++){float k=i==0?1.:.6;R+=min(textureLod(refl,clamp(uv+off+vec2(0,float(i)*mix(.042,.008,pu)),vec2(.003),vec2(.997)),ld).rgb,vec3(9.))*k;w+=k;}
  vec3 c=R/w*F*mix(.95,1.2,pu);
  for(int i=0;i<2;i++){vec2 t=tube(p,N,V,bA[i],bB[i],max(r,.24),.03);c+=bC[i]*(A*t.x*1.35+t.y*mix(1.0,.22,pu));float s=i==0?shad(p,.002):1.;c+=kC[i]*mix(.35,1.,s)*A*max(kD[i].y,0.)*.42;if(i==0)c+=kC[0]*s*spec(N,V,kD[0],max(r,.26),.03)*.30;}
  if(iC.x>0.){vec3 q=iP-p;float dd=dot(q,q);c+=iC/(dd+.2)*(A*max(q.y,0.)/sqrt(dd)*1.6+spec(N,V,normalize(q),max(r,.25),.04)*.5);}
  float oc=1.;for(int i=0;i<6;i++){vec3 f=feet[i/1].xyz-p;float R2=feet[i].w*feet[i].w,h=f.y*f.y;oc*=1.-.72*R2/(R2+dot(f.xz,f.xz)*1.6+h*1.3+.002)*step(.0,1.);}c*=oc;
  c+=A*.05;float hz=1.-exp(-max(dist-5.,0.)*.055);c=mix(c,mix(vec3(.040,.10,.14),vec3(.12,.06,.09),smoothstep(-6.,9.,p.x)),hz*.55);o=vec4(c*(1.-B.a)+B.rgb,1);}`],
 // rain and splashes need no buffers: every drop is computed from its number
 rain:[C+`uniform float rt;uniform int mode;out vec3 vC;out vec2 vS;float hh(float n){return fract(sin(n*78.233+1.7)*43758.5453);}
  void main(){float i=float(gl_InstanceID);vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1);vec3 a,b;float w,k;if(mode==0){vec3 S=vec3(15,7.5,13),v=vec3(-.7,-10.5,.35),base=eye+camF*6.1-vec3(7.5,0,6.5);base.y=-.2;a=mod(vec3(hh(i),hh(i+.31),hh(i+.67))*S+v*rt*(.9+.2*hh(i+.5))-base,S)+base;b=a-v*(.017+.012*hh(i+.9));w=.7+.8*hh(i+.2);k=.30+.70*hh(i+.4);}
   else{float T=rt*(2.6+hh(i))+hh(i+.3)*9.,c=floor(T),t=fract(T);vec2 g=vec2(hh(i+c*.37),hh(i+c*.71+.2))*vec2(13,9)+vec2(-6.5,-6.);vec3 o=vec3(eye.x+camF.x*4.7,0,0);o.xz+=g;o.z+=.5;float an=hh(i+c*.9+.7)*6.283;vec3 v=vec3(cos(an)*.32,1.05+.7*hh(i+c),sin(an)*.32);float s=t*.20;a=o+v*s-vec3(0,4.9*s*s,0);a.y=max(a.y,.002);b=a+(v-vec3(0,9.8*s,0))*.012;w=.8;k=(1.-t)*1.5;}
   vec4 A=VP*vec4(a,1),B=VP*vec4(b,1);vec4 r=q.y<.5?A:B;vC=vec3(0);vS=vec2(q.x*2.-1.,q.y);if(A.w<.7||B.w<.7){gl_Position=vec4(9,9,9,1);return;}vec2 d=(B.xy/B.w-A.xy/A.w)*ful;d=normalize(d+vec2(1e-4,0));float sz=ful.y/900.;r.xy+=vec2(-d.y,d.x)*vS.x*(w+.35)*sz/ful*1.15*(A.w<2.4?1.7:1.)*r.w;gl_Position=r;
   vec3 l=vec3(.020,.028,.036)+mix(vec3(.05,.13,.19),vec3(.20,.07,.09),smoothstep(-2.,3.5,dot(a-eye,camR)))*(mode==0?.42:1.1);vec3 m=(a+b)*.5;for(int j=0;j<2;j++){vec3 e=bA[j]-m,f=bB[j]-bA[j];float t=clamp(-dot(e,f)/dot(f,f),0.,1.);vec3 z=e+f*t;l+=bC[j]*.055/(dot(z,z)+.05);}vec3 z=iP-m;l+=iC*.05/(dot(z,z)+.08);vC=l*k*vec3(.72,.88,1.05);}`,`in vec3 vC;in vec2 vS;out vec4 o;void main(){o=vec4(vC*(1.-vS.x*vS.x)*sin(3.1416*clamp(vS.y,.02,.98)),0);}`],
 streak:[C+`layout(location=0) in vec3 a;layout(location=1) in vec3 b;layout(location=2) in vec4 c;out vec3 vC;out vec2 vS;void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1);vec3 M=vec3(1,uMir,1);vec4 A=VP*vec4(a*M,1),B=VP*vec4(b*M,1),r=q.y<.5?A:B;vS=vec2(q.x*2.-1.,q.y);vC=vec3(0);if(A.w<.4||B.w<.4){gl_Position=vec4(9,9,9,1);return;}vec2 d=(B.xy/B.w-A.xy/A.w)*ful;float ln=length(d);d=ln>1e-3?d/ln:vec2(1,0);float w=(abs(c.w)+.5)*ful.y/900.*1.25;r.xy+=(vec2(-d.y,d.x)*vS.x+d*(q.y<.5?-1.:1.))*w/ful*r.w;gl_Position=r;vec3 l=vec3(1);if(c.w<0.){l=vec3(.35,.45,.55);for(int j=0;j<2;j++){vec3 e=bA[j]-a,f=bB[j]-bA[j];float t=clamp(-dot(e,f)/dot(f,f),0.,1.);vec3 z=e+f*t;l+=bC[j]*.30/(dot(z,z)+.10);}vec3 z=iP-a;l+=iC*.25/(dot(z,z)+.1);}vC=c.rgb*l;}`,`in vec3 vC;in vec2 vS;out vec4 o;void main(){float w=1.-vS.x*vS.x;o=vec4(vC*w*smoothstep(1.,.2,vS.y),0);}`],
 star:[C+`uniform float v;out vec2 q;void main(){q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;vec4 c=VP*vec4(iP,1);float r=cam.z/cam.w*.62;c.xy+=q*r/ful*2.*c.w;c.z-=.02*c.w;gl_Position=c;}`,C+`in vec2 q;out vec4 o;uniform float v,spin;void main(){float d=length(q)*150.,a=atan(q.y,q.x)+spin,k=min(v,1.3);float ray=pow(abs(sin(a*2.5+sin(a*3.)*.6)),14.)+.6*pow(abs(sin(a*3.5+1.3)),22.);vec3 c=vec3(1.,.86,.74)*(k*5.*exp(-d*d/(26.*k+4.))+k*.55*exp(-d/10.)+k*.55*ray*exp(-d/(20.*k+3.)));o=vec4(c*smoothstep(1.,.7,length(q)),0);}`],
 down:[FQ,`in vec2 uv;out vec4 o;uniform sampler2D t;uniform vec2 px;uniform float first;void main(){vec3 c=vec3(0);float s=first>.5?1.:1.;for(int a=-1;a<=1;a+=2)for(int b=-1;b<=1;b+=2){vec3 q=texture(t,uv+vec2(a,b)*px*s).rgb;if(first>.5){q=min(q,vec3(14.));}c+=q;}o=vec4(c*.25,1);}`],
 up:[FQ,`in vec2 uv;out vec4 o;uniform sampler2D t;uniform vec2 px;void main(){vec3 c=texture(t,uv).rgb*4.;c+=(texture(t,uv+vec2(px.x,0)).rgb+texture(t,uv-vec2(px.x,0)).rgb+texture(t,uv+vec2(0,px.y)).rgb+texture(t,uv-vec2(0,px.y)).rgb)*2.;c+=texture(t,uv+px).rgb+texture(t,uv-px).rgb+texture(t,uv+vec2(px.x,-px.y)).rgb+texture(t,uv+vec2(-px.x,px.y)).rgb;o=vec4(c/16.*1.0,1);}`],
 final:[FQ,C+`in vec2 uv;out vec4 o;uniform sampler2D t,b;uniform vec2 out_;uniform float bar,frm,sharp;vec3 aces(vec3 x){x*=.78;return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
  void main(){vec2 q=gl_FragCoord.xy;if(q.y<bar||q.y>out_.y-bar){o=vec4(0,0,0,1);return;}vec2 c=uv-.5,ca=c*dot(c,c)*.0055,e=1./ful;vec3 x=vec3(texture(t,uv+ca).r,texture(t,uv).g,texture(t,uv-ca).b);
  if(sharp>.5){vec3 n=(texture(t,uv+vec2(e.x,e.y)*.8).rgb+texture(t,uv-vec2(e.x,e.y)*.8).rgb)*.5;x=max(x+clamp(x-n,-.12,.12)*.5,0.);}
  x=x*.94+texture(b,uv).rgb*.060;x*=1.-.58*smoothstep(.34,1.,length(c*vec2(1.,.95))*1.35);
  vec3 g=pow(aces(x*1.3),vec3(1./2.2));float l=dot(g,vec3(.3,.59,.11));g=mix(g,g*g*(3.-2.*g),.50);g+=(1.-l)*(1.-l)*vec3(-.004,.006,.014);g=mix(vec3(l),g,1.07);
  float gr=h2(q+frm*17.3)+h2(floor(q*.5)+frm*7.7)-1.;g+=gr*.020*(1.-.6*l);o=vec4(g,1);}`],
 wipe:[FQ,`in vec2 uv;out vec4 o;uniform sampler2D old,neu;uniform sampler3D noi;uniform vec2 out_,hitP;uniform float u,m,seed;
  float N(vec2 p,float z){return texture(noi,vec3(p/32.,z+seed)).w;}
  float ar(vec2 d){return length(vec2(d.x,d.y>0.?d.y*.66:d.y*1.35));}
  float h(vec2 p,float k){float s=N(vec2(p.x*.085,p.y*.010-u*9.),.1)*.6+N(vec2(p.x*.030,p.y*.006-u*4.),.4)*.9+N(vec2(p.x*.19,p.y*.035-u*14.),.7)*.28;return s*smoothstep(0.,.10,k)*(1.-smoothstep(.45,1.,k));}
  void main(){vec2 p=vec2(uv.x,1.-uv.y)*out_,q=p/m,H=hitP/m,d=q-H;vec2 s=out_/m;float M=max(max(ar(-H),ar(vec2(s.x,0)-H)),max(ar(vec2(0,s.y)-H),ar(s-H)));
  float fing=(N(vec2(q.x*.045,3.),.2)-.5)*.16+(N(vec2(q.x*.14,8.),.6)-.5)*.07+(N(q*.02,.9)-.5)*.06;float a=clamp(ar(d)/M+fing*smoothstep(0.,.25,ar(d)/M),0.,1.),bw=.62,k=(u*(1.+bw)-a)/bw;
  vec2 v=vec2(uv.x,uv.y);if(k<=0.){o=vec4(texture(old,vec2(v.x,1.-v.y)).rgb,1);return;}if(k>=1.){o=vec4(texture(neu,v).rgb,1);return;}
  float e=1.6,c=h(q,k);vec2 g=vec2(h(q+vec2(e,0),k)-c,h(q+vec2(0,e),k)-c)/e;float lip=smoothstep(0.,.05,k)*smoothstep(.13,.05,k);g+=normalize(d+1e-3)*lip*.045;vec2 r=g*vec2(1.,.8)*300.*m/out_;r=clamp(r,vec2(-.09),vec2(.09));
  vec2 vo=clamp(v+vec2(r.x,-r.y),0.,1.);vec3 A=texture(old,vec2(vo.x,1.-vo.y)).rgb,B=texture(neu,vo).rgb;float w=smoothstep(.20,.33,k+(c-.6)*.34);vec3 x=mix(A,B,w);float sp=clamp(dot(g,normalize(vec2(-.6,-.8)))*7.,-1.,1.)*(1.-smoothstep(.5,1.,k));x=x*(1.+min(sp,0.)*.35)+max(sp,0.)*max(sp,0.)*(.12+.30*dot(x,vec3(.33)))*vec3(.85,.95,1.);o=vec4(x,1);}`]
}};
