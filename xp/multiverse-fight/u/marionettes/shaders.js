// Marionettes, all shaders. Light is linear; `final` grades it like the still picture.
const lin=h=>[1,3,5].map(i=>{const v=parseInt(h.slice(i,i+2),16)/255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4}),v3=h=>`vec3(${lin(h).map(x=>x.toFixed(4)).join()})`;
const dir=(x,y,z)=>{const l=Math.hypot(x,y,z);return`vec3(${[x,y,z].map(v=>(v/l).toFixed(4)).join()})`};
export const KEY=[-3.3,3.6,6.2],BACK=[-3.15,4.2,-1.6];
export const glsl=()=>{
// the picture is kept as c/(1+c): the four samples of an edge pixel then mix as the eye sees them, and bright steel or sparks get smooth edges too
const TM=`vec3 tm(vec3 c){c=max(c,0.);return c/(1.+c);}vec3 um(vec3 c){c=min(c,.965);return c/(1.-c);}
`,C=TM+`uniform mat4 VP,Lk,Lb;uniform vec3 eye,camR,camF,iP,iC,mid;uniform vec2 ful;uniform float time,real;uniform sampler3D noi;uniform highp sampler2DShadow sk,sb;
float h1(float n){return fract(sin(n*12.9898)*43758.5453);}float h2(vec2 p){p=fract(p*vec2(.1031,.1030)+.07);p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13);}
float ns(vec3 p){return texture(noi,p/32.).w*2.-1.;}
`,L=C+`const vec3 KD=${dir(...KEY)},FD=${dir(4,3.2,5.6)},B1=${dir(...BACK)},B2=${dir(3.15,4.2,-1.6)};
const vec3 KC=vec3(1.,.73,.42)*1.75,FC=vec3(1.,.60,.29)*.62,BC=vec3(1.,.80,.52)*1.45;
float sh4(highp sampler2DShadow t,mat4 M,vec3 p,float b){vec3 s=(M*vec4(p,1)).xyz*.5+.5;if(any(lessThan(s,vec3(0)))||any(greaterThan(s,vec3(1))))return 1.;s.z-=b;const vec2 e=vec2(.7,-.7)/1024.;return .25*(texture(t,s+vec3(e.xx,0))+texture(t,s+vec3(e.yy,0))+texture(t,s+vec3(e.xy,0))+texture(t,s+vec3(e.yx,0)));}
float ggx(float nh,float r){float a=r*r;a*=a;float d=nh*nh*(a-1.)+1.;return a/(3.14159*d*d);}
float spec(vec3 N,vec3 V,vec3 l,float r,float f0){vec3 H=normalize(V+l);float nl=max(dot(N,l),0.),nv=max(dot(N,V),.04),k=(r+1.)*(r+1.)/8.;float x=1.-max(dot(V,H),0.),F=f0+(1.-f0)*x*x*x*x*x;return nl*F*ggx(max(dot(N,H),0.),r)/(4.*(nl*(1.-k)+k)*(nv*(1.-k)+k));}
// what brass and varnish see: a dark house, its candles, the row of footlights, warm boards
vec3 envm(vec3 R,float r){float w=.10+r*.55;vec3 c=vec3(.030,.013,.008)+vec3(.13,.060,.026)*max(-R.y,0.);float f=smoothstep(-.1,.5,R.z);float a=atan(R.x,R.z);c+=vec3(1.5,.86,.40)*f*exp(-pow((R.y-.32)/w,2.))*(.55+.45*sin(a*19.)*max(0.,1.-r*2.2))*(.30/w);c+=vec3(1.7,.62,.18)*f*exp(-pow((R.y+.38)/w,2.))*(.25/w);
 c+=vec3(1.,.8,.52)*1.6*(pow(max(dot(R,B1),0.),mix(40.,3.,r))+pow(max(dot(R,B2),0.),mix(40.,3.,r)))*mix(1.6,.35,r);return c;}
vec3 lit(vec3 p,vec3 N,vec3 V,vec3 A,float r,float metal,float ao,float thin){{vec3 n1=dFdx(N),n2=dFdy(N);float k=r*r;r=sqrt(sqrt(k*k+min(.55*(dot(n1,n1)+dot(n2,n2)),.30)));}vec3 D=A*(1.-metal),S=mix(vec3(1),A*1.05,metal);float f0=mix(.045,1.,metal);
 float s=sh4(sk,Lk,p+N*.012,.0035);float nk=dot(N,KD);vec3 c=KC*(s*.94+.06)*(D*max(nk,0.)*.318+S*spec(N,V,KD,r,f0));
 c+=FC*mix(.5,1.,ao)*(D*max(dot(N,FD),0.)*.318+S*spec(N,V,FD,r,f0));
 c+=BC*mix(.35,1.,ao)*(D*(max(dot(N,B1),0.)+max(dot(N,B2),0.))*.318+S*(spec(N,V,B1,r,f0)+spec(N,V,B2,r,f0))*.8);
 if(thin>0.)c+=D*thin*(BC*(max(-dot(N,B1),0.)+max(-dot(N,B2),0.))+KC*s*max(-nk,0.))*.2;
 vec3 d=vec3(0,.10-p.y,2.05-p.z);float q=length(d);d/=q;float ft=1.25/(q+.35);c+=vec3(1.,.40,.115)*ft*mix(.35,1.,ao)*(D*clamp(dot(N,d)*.85+.15,0.,1.)*.42+S*spec(N,V,d,max(r,.3),f0)*.55);
 c+=D*ao*mix(vec3(.050,.022,.012),vec3(.085,.055,.036),N.y*.5+.5)*1.5;
 float e=1.-max(dot(N,V),0.),F=f0+(1.-f0)*e*e*e*e*e*(1.-r*.8);c+=envm(reflect(-V,N),r)*S*F*mix(.45,1.,ao)*.85;
 if(iC.x>0.){vec3 z=iP-p;float dd=dot(z,z);vec3 l=z/sqrt(dd+1e-5);c+=iC/(dd+.12)*(D*max(dot(N,l),0.)*.5+S*spec(N,V,l,max(r,.25),f0)*.4)*mix(.3,1.,ao);}
 return c;}
// brocade: flowers in rows, joined by stalks
float dam(vec2 q){float row=floor(q.y),x=fract(q.x+mod(row,2.)*.5)-.5,y=q.y-row-.5,d=length(vec2(x,y*1.05)),a=atan(y,x),w=clamp(fwidth(q.y)*.8,.01,.4);float f=smoothstep(w,-w,d-(.27+.10*cos(a*6.)))*smoothstep(-w,w,d-.09),s=smoothstep(w,-w,abs(abs(x)-.36-.10*sin(y*6.28))-.045)*.8;return max(f,s)*(1.-smoothstep(.35,.8,w));}
const vec3 COAT[2]=vec3[](${v3('#1438a8')},${v3('#a80f18')}),COAT2[2]=vec3[](${v3('#4f86ee')},${v3('#ec5a3c')}),LIN[2]=vec3[](${v3('#24469c')},${v3('#7d1f1c')}),VEST[2]=vec3[](${v3('#e9dcb8')},${v3('#2a1418')}),BREE[2]=vec3[](${v3('#ddd0b2')},${v3('#3a1a1f')}),HAIR[2]=vec3[](${v3('#6b3f22')},${v3('#1c1512')}),SHOE[2]=vec3[](${v3('#1a1a22')},${v3('#3a0c0c')}),HAT[2]=vec3[](${v3('#142250')},${v3('#380a10')});
const vec3 GOLD=${v3('#d9a441')};
uniform int who;
`,SK=`uniform vec4 Q[18];uniform vec3 R[18],O[18];vec3 rot(vec4 q,vec3 v){vec3 t=2.*cross(q.xyz,v);return v+q.w*t+cross(q.xyz,t);}
`,SKIN=`layout(location=0) in vec3 p;layout(location=1) in vec2 ma;layout(location=2) in vec3 n;layout(location=3) in vec3 bn;`+SK+`
void skin(vec3 p,vec3 n,out vec3 P,out vec3 N){int a=int(bn.x),b=int(bn.y);float w=bn.z/255.;vec4 A=Q[a],B=Q[b];if(dot(A,B)<0.)B=-B;vec4 q=normalize(mix(A,B,w));P=rot(q,p-R[b])+mix(O[a]+rot(A,R[b]-R[a]),O[b],w);N=rot(q,n);}
`,CLO=`uniform sampler2D clo;uniform vec4 grid;uniform float flip;
vec3 cp(int i,int j){int nu=int(grid.y),nv=int(grid.z),r=int(grid.x);int a=clamp(i,0,nu-1),b=clamp(j,0,nv-1);vec3 p=texelFetch(clo,ivec2(a,r+b),0).xyz;if(i<0||i>=nu)p=2.*p-texelFetch(clo,ivec2(i<0?1:nu-2,r+b),0).xyz;if(j<0||j>=nv)p=2.*p-texelFetch(clo,ivec2(a,r+(j<0?1:nv-2)),0).xyz;return p;}
void surf(vec2 u,out vec3 P,out vec3 U,out vec3 V){vec2 g=u*(grid.yz-1.);ivec2 i=ivec2(min(floor(g),grid.yz-2.));vec2 f=g-vec2(i),e=1.-f;vec4 bx=vec4(e.x*e.x*e.x,3.*f.x*f.x*f.x-6.*f.x*f.x+4.,-3.*f.x*f.x*f.x+3.*f.x*f.x+3.*f.x+1.,f.x*f.x*f.x)/6.,by=vec4(e.y*e.y*e.y,3.*f.y*f.y*f.y-6.*f.y*f.y+4.,-3.*f.y*f.y*f.y+3.*f.y*f.y+3.*f.y+1.,f.y*f.y*f.y)/6.,dx=vec4(-e.x*e.x,3.*f.x*f.x-4.*f.x,-3.*f.x*f.x+2.*f.x+1.,f.x*f.x)*.5,dy=vec4(-e.y*e.y,3.*f.y*f.y-4.*f.y,-3.*f.y*f.y+2.*f.y+1.,f.y*f.y)*.5;
 P=U=V=vec3(0);for(int b=0;b<4;b++){vec3 r=vec3(0),d=vec3(0);for(int a=0;a<4;a++){vec3 q=cp(i.x+a-1,i.y+b-1);r+=q*bx[a];d+=q*dx[a];}P+=r*by[b];U+=d*by[b];V+=r*dy[b];}
 U*=grid.y-1.;V*=grid.z-1.;
 // stiff pleats, deeper towards the hem
 vec3 N=normalize(cross(U,V)+1e-6)*flip;float k=.026*pow(u.y,.85)*(1.-.5*smoothstep(.93,1.,u.x)),a=u.x*30.+1.3*sin(u.y*2.2+grid.x*.3)+grid.x*.4,h=k*(sin(a)+.7);P+=N*h;P.y=max(P.y,.010+.004*u.y);U+=N*k*cos(a)*30.;V+=N*(.026*.85*pow(u.y+.02,-.15)*sin(a)+k*cos(a)*2.86*cos(u.y*2.2+grid.x*.3));}
`,FQ=`out vec2 uv;void main(){uv=vec2(gl_VertexID==1?2.:0.,gl_VertexID==2?2.:0.);gl_Position=vec4(uv*2.-1.,0,1);}`,FB=FQ.replace(',0,1)',',1,1)');
const RIB=`vec4 A=VP*vec4(a,1),B=VP*vec4(b,1),r=q.y<.5?A:B;vec2 d=(B.xy/B.w-A.xy/A.w)*ful;float ln=length(d);d=ln>1e-3?d/ln:vec2(1,0);`;
return{
 // eight boards, 1.216 x 2.6 m, painted once
 mkWood:[FQ,C+`in vec2 uv;out vec4 o;float T(vec2 p,vec2 f,float z){return texture(noi,vec3(p*f/32.,z)).w;}void main(){vec2 q=uv*vec2(8,1);float b=floor(q.x),f=fract(q.x),hh=h1(b+3.),jz=fract(uv.y+hh);vec2 p=vec2(uv.x,uv.y+hh);float g=T(p,vec2(128,8),hh)*.5+T(p,vec2(256,32),hh+.3)*.3+T(p,vec2(512,32),hh+.6)*.2,g2=T(p,vec2(1024,32),hh+.8);
  float kn=0.;for(int i=0;i<2;i++){vec2 c=vec2(.25+.5*h1(b*3.+float(i)),h1(b*7.+float(i)*2.+1.));vec2 d=vec2(f-c.x,(jz-c.y)*17.*.55);float l=length(d);kn+=exp(-l*l*60.);g+=.16*sin(l*46.)*exp(-l*5.);}
  vec3 c=mix(vec3(.17,.070,.026),vec3(.42,.215,.095),clamp(g*1.5-.35+(hh-.5)*.5,0.,1.))*(.62+.66*g2);c*=1.-.6*clamp(kn,0.,1.);float e=min(f,1.-f),w=T(uv,vec2(32,32),.2)*.6+T(uv,vec2(64,64),.5)*.4;c=mix(c,vec3(.34,.25,.17),smoothstep(.55,.75,w)*.28);c*=mix(.12,1.,smoothstep(0.,.045,e))*mix(.2,1.,smoothstep(0.,.0028,min(jz,1.-jz)));
  // nail heads
  vec2 nl=vec2(abs(f-.5)-.30,(min(jz,1.-jz)-.012)*17.);c*=1.-.6*smoothstep(.045,.03,length(nl));o=vec4(sqrt(c),clamp(.35+.5*g2+.35*g*(1.-kn),0.,1.));}`],
 depth:[C+SKIN+`void main(){vec3 P,N;skin(p*2.,n,P,N);gl_Position=VP*vec4(P,1);}`,`void main(){}`],
 depthC:[C+CLO+`layout(location=0) in vec2 u;void main(){vec3 P,U,V;surf(u,P,U,V);gl_Position=VP*vec4(P,1);}`,`void main(){}`],
 body:[C+SKIN+`out vec3 vW,vN,vR;flat out ivec2 vM;out float vA;void main(){skin(p*2.,n,vW,vN);vR=p*2.;vM=ivec2(int(ma.x),int(bn.x));vA=ma.y/255.;gl_Position=VP*vec4(vW,1);}`,
  L+`in vec3 vW,vN,vR;flat in ivec2 vM;in float vA;out vec4 o;uniform vec3 R[18],axs[18];const vec3 HX=vec3(0.99504,-0.09950,0.00000),HY=vec3(0.09932,0.99320,0.06080),HZ=vec3(-0.00605,-0.06049,0.99815);
  void main(){int m=vM.x,b=vM.y;vec3 N=normalize(vN),V=normalize(eye-vW);if(dot(N,V)<0.)N=normalize(N-V*dot(N,V)*1.02);vec3 A;float r=.5,me=0.,ao=vA,bump=0.;
   vec3 q=vR-R[b],ax=axs[b];float a=dot(q,ax);vec3 rd=q-ax*a;float tg=-1.,rl=length(rd);rd/=rl+1e-5;
   // gold edges are drawn here, not taken from the corners of the mesh: they stay sharp and even
   if(b==2&&(m==3||m==9)){vec3 h=q-vec3(-.012,.098,0);h=vec3(dot(h,HX),dot(h,HY),dot(h,HZ));float rr=length(h.xz),e=rr-.205+.026*(1.-cos(3.*atan(h.z,h.x))),w=max(fwidth(e),1e-4)*.7,b0=abs(h.y-.012)-.008,w2=max(fwidth(b0),1e-4)*.7;m=9;tg=max(smoothstep(-w,w,e),rr<.125?smoothstep(w2,-w2,b0):0.);}
   else if((b==3||b==6)&&(m==2||m==3)){float k=(a-.157)/.088,w=max(fwidth(k),1e-4)*.7;m=2;tg=rl>.066&&k>-.08?max(smoothstep(-w,w,k-.80),smoothstep(w,-w,k-.12)):0.;}
   else if(b==0&&m>=2&&m<=4){float y=vR.y-.06,s=abs(atan(vR.z,vR.x)),op=s-.34-.15*clamp(y/.355,0.,1.),w=max(fwidth(op),1e-4)*.7,bl=length(vec2(s*.13-.095,mod(y+.5,.052)-.026))-.0125,wb=max(fwidth(bl),1e-4)*.7;m=op<.07&&y<.39?4:2;tg=smoothstep(-w,w,op)*smoothstep(w,-w,op-.15)*step(y,.405);if(op>.05&&op<.42&&y>-.01&&y<.355)tg=max(tg,smoothstep(wb,-wb,bl));}vec3 pv=vec3(vR.xy,abs(vR.z));float sd=float(b)*3.1+float(who)*7.;
   if(m<=1){// turned wood under old varnish
    if(b==5||b==8||b==2){a=vR.x*2.;rd=vR*vec3(6,9,9);}float g=ns(vec3(a*7.+sd,rd.xy*7.))*.55+ns(vec3(a*16.+sd,rd.yz*24.))*.45+.18*sin(a*260.+3.*ns(rd*3.+sd))*ns(vec3(a*9.,rd.xy*3.)+4.);float k=clamp(.42+g*.95,0.,1.);A=m==0?mix(${v3('#8a5227')},${v3('#d49a5c')},k):mix(${v3('#5a2f12')},${v3('#a86a34')},k);r=.30+.16*k;bump=.05;A*=1.-.35*smoothstep(.25,.7,ns(vR*26.+9.))*smoothstep(.4,.9,1.-ao);}
   else if(m==2){float u,v;if(b>=3){vec3 e=normalize(cross(ax,vec3(0,1,.3))),f=cross(ax,e);u=atan(dot(rd,f),dot(rd,e))/3.14159*4.;v=a/.052;}else{u=atan(vR.z,vR.x)/3.14159*6.;v=(vR.y-.06)/.055;}float d=dam(vec2(u,v));A=mix(COAT[who],COAT2[who],d*(who==0?.42:.50));r=mix(.62,.34,d);me=d*.35;bump=.10;}
   else if(m==3){A=GOLD;r=.30+.12*ns(vR*300.);me=.95;bump=.10;}
   else if(m==4){float s=atan(vR.z,vR.x),d=dam(vec2(s*7.,(vR.y-.06)/.034));bool bt=abs(s)<.055&&fract((vR.y+.5)/.045)<.4;A=bt?GOLD:mix(VEST[who],GOLD,d*.38);r=.45;me=bt?.95:d*.3;}
   else if(m==5){A=${v3('#f4eddd')}*(.80+.2*ns(vR*190.));r=.8;bump=.06;}
   else if(m==6){A=BREE[who]*(.92+.22*ns(vR*30.));r=.55;bump=.10;
    // the seat is lined with the coat's own cloth, so that a tumbling puppet stays dressed
    float st=smoothstep(.030,.022,vR.x+.25*smoothstep(-.07,-.17,vR.y));if(st>0.){float d=dam(vec2(atan(vR.z,vR.x)/3.14159*6.,(vR.y-.06)/.055));A=mix(A,mix(COAT[who],COAT2[who],d*(who==0?.42:.50)),st);r=mix(r,mix(.62,.34,d),st);me=d*.35*st;}}
   else if(m==7||m==12){vec3 h=vR-R[2];float x=h.x,y=h.y,c=h.z,e=abs(c),sg=sign(c);if(m==12){vec3 g=vec3(x-.089,y-.013,e-.038)/.0205;float qd=acos(clamp(dot(normalize(g),normalize(vec3(.80,-.05,.60))),-1.,1.));A=y>.0215?${v3('#a8603e')}:y>.0190?vec3(.012,.005,.003):qd<.30?vec3(.003):qd<.60?(who==0?${v3('#2c6fd0')}:${v3('#7a3b12')}):qd<.66?vec3(.01):${v3('#e9dfca')};r=.10;}
    else{float g=ns(vec3(x*34.,y*7.+sd,c*34.))*.5+ns(vec3(x*70.,y*16.,c*70.))*.35;A=mix(${v3('#eab98c')},${v3('#c08050')},clamp(.24+g*.8,0.,1.));A=mix(A,${v3('#d2553f')},.55*exp(-((y+.024)*(y+.024)+(e-.058)*(e-.058))/.00055)*smoothstep(.02,.06,x));float lp=length(vec2((y+.0665)/.0145,c/.028));if(x>.085)A=mix(${v3('#a3241f')},A,smoothstep(.93,1.06,lp));
     float by=.056+(who==0?.20*(.03-abs(e-.036)):.42*(e-.03));if(x>.05)A=mix(HAIR[who]*.85,A,max(smoothstep(.0052,.0068,abs(y-by)),max(smoothstep(.013,.011,e),smoothstep(.063,.066,e))));float w=ns(vR*42.)+.4*ns(vR*110.);A=mix(A,${v3('#9a5f30')},.5*smoothstep(.85,.95,w));r=.27;}}
   else if(m==8){A=HAIR[who]*(.95+.6*ns(vec3(vR.x*60.,vR.y*22.,vR.z*60.)));r=.36;bump=.06;}
   else if(m==9){A=HAT[who]*(.85+.4*ns(vR*40.));r=.72;bump=.08;}
   else if(m==10){A=SHOE[who];r=.24;}else if(m==11){A=${v3('#8a2a1c')};r=.4;}else if(m==13){A=vec3(.024,.011,.006);r=.55;}else{A=COAT2[who];r=.4;me=.1;}
   if(tg>=0.){bump*=1.-.7*tg;A=mix(A,GOLD,tg);r=mix(r,.33,tg);me=mix(me,.95,tg);}
   if(bump>0.)N=normalize(N+(texture(noi,vR*4.7).xyz-.5)*bump+(texture(noi,vR*13.).xyz-.5)*bump);
   o=vec4(tm(lit(vW,N,V,A,r,me,ao,0.)),1);}`],
 cloth:[C+CLO+`layout(location=0) in vec2 u;out vec3 vW,vN;out vec2 vU;void main(){vec3 U,V;surf(u,vW,U,V);vN=cross(U,V)*flip;vU=u;gl_Position=VP*vec4(vW,1);vec4 nr=VP*vec4(vW-camF*.016,1);gl_Position.z=nr.z/nr.w*gl_Position.w;}`,
  L+`in vec3 vW,vN;in vec2 vU;out vec4 o;uniform vec4 grid;uniform float flip;
  void main(){vec3 N=normalize(vN),V=normalize(eye-vW);bool inn=dot(N,V)<0.;if(inn)N=-N;float e=min((1.-vU.y)*.54,vU.x*.80),u=vU.x*10.+.5*flip,v=vU.y*9.8;vec3 A;float r,me=0.;
   if(inn){A=LIN[who]*(.92+.08*sin(vU.x*420.));r=.42;}else{float d=dam(vec2(u,v));A=mix(COAT[who],COAT2[who],d*(who==0?.42:.50));r=mix(.62,.34,d);me=d*.35;}
   float w=fwidth(e),g=max(smoothstep(.026+w,.026,e),smoothstep(w,0.,abs(e-.040)-.0035)*(inn?0.:1.));float br=.75+.5*texture(noi,vec3(vU*vec2(11.,8.),.3)).w;A=mix(A,GOLD*br,g);r=mix(r,.32,g);me=mix(me,.92,g);
   N=normalize(N+(texture(noi,vec3(vU*vec2(5.,4.),.6)).xyz-.5)*.12);float ao=(inn?.62:1.)*mix(.55,1.,smoothstep(0.,.35,vU.y));o=vec4(tm(lit(vW,N,V,A,r,me,ao,inn?.35:.12)),1);}`],
 // ostrich feathers: a spine and drooping barbs, bent by gravity and by the way the head moves
 plume:[C+SK+`layout(location=0) in vec4 a;layout(location=1) in vec4 b;uniform vec3 sway,down;out vec3 vC,vT;flat out int vK;out float vL;uniform float pw;
  vec3 sp(float t,vec3 k){return vec3(-t*k.x,k.y*sin(t*2.25)-.13*t*t*t,k.z*t)+sway*t*t+down*.05*t*t;}
  vec3 pt(float t,float s,vec3 k,vec3 dd){float l=(.030+.070*sin(min(t*1.05,1.)*2.70+.25))*(.62+.55*b.y);vec3 up=normalize(cross(dd,vec3(0,0,1))),v=normalize(up*b.w*.95+dd*.75+vec3(0,0,(b.z-.35)*.9));float ru=.0035*sin(time*3.+t*9.+b.z*5.);return sp(t,k)+(v*s+dd*.35*s*s+(down*.5+sway*.9)*s*s*s+vec3(0,ru,ru)*s)*l;}
  void main(){vec3 k=b.x<.5?vec3(.40,.17,.035):b.x<1.5?vec3(.45,.23,-.01):vec3(.38,.13,.075);vec3 dd=normalize(sp(a.x+.01,k)-sp(a.x,k)),X,Y;if(b.w==0.){X=sp(a.x,k);Y=sp(a.x+.02,k);}else{X=pt(a.x,a.y,k,dd);Y=pt(a.x,a.y+.06,k,dd);}
   vec3 o0=vec3(-.02,.145,.10);X+=o0;Y+=o0;vec3 P=O[2]+rot(Q[2],X),T=rot(Q[2],normalize(Y-X)),E=normalize(eye-P);float w=b.w==0.?.0034*(1.-.7*a.x):.0024*(1.-.6*a.y);w=max(w,pw*dot(P-eye,camF)*.40);P+=normalize(cross(T,E)+1e-5)*a.z*w;P.y=max(P.y,.012+.01*b.z);vT=T;vK=int(b.x);vL=b.w==0.?.50:(.30+.55*a.y)*(.70+.55*b.z);vC=P;gl_Position=VP*vec4(P,1);}`,
  L+`in vec3 vC,vT;in float vL;flat in int vK;out vec4 o;void main(){vec3 A=vK==1?(who==0?${v3('#3f8dff')}:${v3('#d8261c')}):(who==0?${v3('#f5efe0')}:${v3('#f2d9a8')}),V=normalize(eye-vC),T=normalize(vT);A*=vL;vec3 c=A*vec3(.085,.055,.036)*1.6;float s=sh4(sk,Lk,vC,.004);vec3 D[4]=vec3[](KD,FD,B1,B2),K[4]=vec3[](KC*(s*.9+.1),FC,BC*.9,BC*.9);float tv=dot(T,V),sv=sqrt(max(0.,1.-tv*tv));for(int i=0;i<4;i++){float tl=dot(T,D[i]),d=sqrt(max(0.,1.-tl*tl)),h=max(0.,d*sv-tl*tv);h*=h;h*=h;h*=h;c+=K[i]*(A*d*.16+.08*h*A);}float q=length(vec2(.1-vC.y,2.05-vC.z));c+=vec3(1.,.40,.115)*A*.42/(q+.35);o=vec4(tm(c),1);}`],
 // p = along the blade, side (-1 edge, 0 ridge, 1 edge), thickness. Never thinner than a few pixels
 blade:[C+SK+`layout(location=0) in vec3 p;layout(location=1) in vec3 n;out vec3 vW,vN;out float vX,vE;uniform float pw;void main(){float u=(p.x-.26)/.895,k=min(1.,(1.-u)/.045);vec3 c=O[15]+rot(Q[15],vec3(p.x,0,0));float w=max(.0128*(1.-.5*pow(max(u,0.),1.2)),pw*dot(c-eye,camF)*1.7)*max(k,.06);vW=O[15]+rot(Q[15],vec3(p.x,p.y*w,p.z*w*.62));vN=rot(Q[15],n);vX=u;vE=p.y;gl_Position=VP*vec4(vW,1);}`,
  L+`in vec3 vW,vN;in float vX,vE;out vec4 o;void main(){vec3 N=normalize(vN),V=normalize(eye-vW);if(dot(N,V)<0.)N=-N;
  // polished steel: one long facet catches the lamps, the other stays dark, a thin dark edge keeps it readable on a bright garden; a glint runs from hilt to point
  vec3 np=N-V*dot(N,V);float f=smoothstep(-.10,.10,dot(np/(length(np)+.02),normalize(vec3(-.42,.74,.10)))),g=fract(real*.36+float(who)*.47)*2.1-.15,gl=exp(-pow((vX-g)/.055,2.)),sh=.82+.36*texture(noi,vec3(vX*.35+real*.012,.2,.4)).w;
  vec3 c=mix(vec3(.13,.14,.18),vec3(1.05,1.01,.92),f)*sh+envm(reflect(-V,N),.22)*.30;c+=vec3(2.1,1.75,1.25)*gl*(.35+.65*f);float fe=fwidth(vE);c=min(c,vec3(1.7));c*=1.-.88*smoothstep(.95-1.1*fe,1.-.2*fe,abs(vE));if(iC.x>0.){vec3 z=iP-vW;c+=iC*(.25+.75*f)*.055/(dot(z,z)+.03);}o=vec4(tm(c),1);}`],
 // threads
 string:[C+`layout(location=0) in vec4 a;layout(location=1) in vec4 t;out vec3 vW;out float vS;uniform float px;void main(){vW=a.xyz;vec4 A=VP*vec4(a.xyz,1),B=VP*vec4(a.xyz+t.xyz*.02,1);vec2 d=(B.xy/B.w-A.xy/A.w)*ful;d=normalize(d+vec2(1e-5,1e-4));A.xy+=vec2(-d.y,d.x)*a.w*(px+1.)/ful*2.*A.w;vS=a.w*(px+1.);gl_Position=A;}`,
  L+`in vec3 vW;in float vS;out vec4 o;uniform float px;void main(){float s=sh4(sk,Lk,vW,.004);vec3 c=${v3('#f3e6c6')}*(KC*s*.13+FC*.12+BC*.17+vec3(.05,.03,.018)+vec3(1.,.4,.115)*.12/(1.+vW.y));if(iC.x>0.){vec3 z=iP-vW;c+=iC*.10/(dot(z,z)+.08);}float k=clamp(px+.5-abs(vS),0.,1.)*.95;c*=1.-.45*smoothstep(0.,px+.5,abs(vS));o=vec4(tm(c*mix(1.,.55,smoothstep(1.6,3.4,vW.y)))*k,k);}`],
 trail:[C+`layout(location=0) in vec4 a;layout(location=1) in vec4 b;out float v_;out vec4 c;out vec3 w;void main(){v_=a.w;c=b;w=a.xyz;gl_Position=VP*vec4(a.xyz,1);}`,C+`in float v_;in vec4 c;in vec3 w;out vec4 o;void main(){float v=clamp(v_,.001,1.),n=texture(noi,vec3(v*.55,c.a*.05,.3)).w,k=clamp(c.a,0.,1.);float e=smoothstep(0.,.75,v)*smoothstep(1.,.80,v);float hl=smoothstep(.35,.8,n);o=vec4(tm(c.rgb*k*k*e*(.05+.10*hl)),0);}`],
 // painted flats and garden. rect = x0,x1,y0,y1 at depth fz; tone = tint and light on the cloth
 flat:[C+`uniform vec4 rect;uniform vec3 fz;out vec2 uv;out vec3 vW;void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1);vW=vec3(mix(rect.x,rect.y,q.x),mix(rect.z,rect.w,q.y),fz.x);uv=vec2((vW.x-fz.y)/fz.z,0);gl_Position=VP*vec4(vW,1);}`,
  L+`in vec2 uv;in vec3 vW;out vec4 o;uniform sampler2D pic;uniform vec3 tone;uniform vec4 fh;void main(){float dr=.004*sin(vW.y*1.3+real*.33+fh.w)+.003*sin(vW.x*.9+real*.21);vec2 t=vec2(uv.x+dr*fh.z,1.-(vW.y-fh.x)/fh.y);t.y=max(t.y,.004);vec4 c=texture(pic,t);vec3 A=c.rgb/max(c.a,.004);A*=A*(.3*A+.7);
   vec2 d=(vW.xy-vec2(mid.x*fh.z+(1.-fh.z)*1.9,1.25))/vec2(3.3,2.3);float g=exp(-dot(d,d)*.8);vec3 l=tone*(.10+.40*g)*(1.-.75*smoothstep(1.8,4.4,vW.y));l+=vec3(1.,.36,.10)*.10*exp(-vW.y*1.1)*(fh.w<1.5?1.:.4);if(fh.w<1.5)l*=.55+.45*sh4(sk,Lk,vW,.003);
   vec3 h=vec3(.0105,.0066,.0040)*(.25+g)*(-vW.z*.16);o=vec4((A*l+h)*c.a,c.a);}`],
 // light shafts of the two lamps behind, thick with dust
 beam:[C+`uniform vec4 ba,bb;out vec2 q;out vec3 vW;void main(){q=vec2(gl_VertexID&1,gl_VertexID>>1);vec3 a=ba.xyz,b=bb.xyz,d=normalize(b-a),s=normalize(cross(d,camF));float w=mix(ba.w,bb.w,q.y);vW=mix(a,b,q.y)+s*w*(q.x*2.-1.);q.x=q.x*2.-1.;gl_Position=VP*vec4(vW,1);q.x*=w;q.y=w;}`,
  C+`in vec2 q;in vec3 vW;out vec4 o;uniform float ga;void main(){float x=q.x/q.y,e=1.-x*x;float s=texture(noi,vec3(vW.xy*.055+vec2(real*.0035,-real*.002),.1+real*.0012)).w*.6+texture(noi,vec3(vW.xy*.13+vec2(-real*.004,real*.003),.6)).w*.4;float a=e*e*(.25+1.15*s*s*1.6)*smoothstep(-.1,.9,vW.y)*smoothstep(5.2,1.6,vW.y);o=vec4(vec3(1.,.80,.52)*a*ga,0);}`],
 copy:[FB,TM+`in vec2 uv;out vec4 o;uniform sampler2D bg;void main(){o=vec4(tm(texture(bg,uv).rgb),0);}`],
 floor:[C+`uniform vec4 rect;out vec3 vW;void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1);vW=vec3(mix(rect.x,rect.y,q.x),0,mix(rect.z,rect.w,q.y));gl_Position=VP*vec4(vW,1);}`,
  L+`in vec3 vW;out vec4 o;uniform sampler2D wood;uniform vec4 feet[6];void main(){vec3 p=vW,V=normalize(eye-p);vec4 w=texture(wood,p.xz/vec2(1.216,2.6));vec3 A=w.rgb*w.rgb;float n=w.a-.5;vec3 N=normalize(vec3((texture(noi,p*vec3(1.3,1.,.2)).x-.5)*.05+n*.03,1,n*.05));
   float sk_=sh4(sk,Lk,p,.0022),sb_=sh4(sb,Lb,p,.0022);vec2 d=(p.xz-vec2(mid.x,-.1))/vec2(2.9,1.75);float pool=smoothstep(1.45,.15,length(d+.05*vec2(sin(real*.5),0)));vec2 d2=(p.xz-vec2(mid.x,-.2))/vec2(3.2,2.1);float bk=smoothstep(1.3,.5,length(d2));
   float r=mix(.52,.34,w.a);vec3 c=KC*pool*(sk_*.96+.04)*(A*KD.y*.46+spec(N,V,KD,r,.045)*.55)+FC*(.15+.55*pool)*A*FD.y*.22;c+=BC*bk*(A*B1.y*(.52*sb_+.16)+(spec(N,V,B1,r,.05)*sb_+spec(N,V,B2,r,.05))*.42);
   vec3 f=vec3(0,.10,2.05-p.z);float q=length(f);c+=vec3(1.,.40,.115)*A*(.30/(q*q+.10)+.32/(q+.5))*(.8+.2*sin(p.x*13.96+1.57))*.34;
   float e=1.-max(dot(N,V),0.),F=.035+.9*e*e*e*e*e;c+=vec3(.16,.105,.060)*F*(1.-r)*(.35+pool)*smoothstep(-6.,0.,p.z)*.75;
   float oc=1.;for(int i=0;i<6;i++){vec3 z=feet[i].xyz-p;float R2=feet[i].w*feet[i].w,h=z.y*z.y;oc*=1.-.86*R2/(R2+dot(z.xz,z.xz)*1.6+h*1.3+.002);}c*=oc;
   if(iC.x>0.){vec3 z=iP-p;float dd=dot(z,z);c+=iC/(dd+.2)*A*max(z.y,0.)/sqrt(dd)*.6;}c+=A*vec3(.05,.03,.02)*oc;c*=.80*mix(.62,1.,pool);o=vec4(tm(c*mix(.45,1.,smoothstep(-5.,-1.2,p.z))),0);}`],
 // house pieces glued to the picture: quads in clip space. kind 0 valance, 1 drape, 2 gilt column, 3 pit
 house:[C+`uniform vec4 rect,uvr;uniform vec2 zz;out vec2 uv,sc;void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1);sc=mix(rect.xy,rect.zw,q);uv=mix(uvr.xy,uvr.zw,q);gl_Position=vec4(sc.x*zz.x*2.-1.,1.-sc.y*zz.y*2.,0,1);}`,
  C+`in vec2 uv,sc;out vec4 o;uniform sampler2D pic;uniform int kind;uniform vec4 opt;uniform float gain;void main(){vec2 t=uv;if(kind==0){float k=smoothstep(.35,1.,t.y);t.x+=.0035*k*sin(real*.7+t.x*9.)+.0018*k*sin(real*1.3+t.x*23.);t.y+=.006*k*sin(real*.9+t.x*12.6);}else if(kind==1){float k=smoothstep(0.,.5,1.-abs(t.y-.35));float w=t.y>.62?smoothstep(.62,1.,t.y):smoothstep(.62,.1,t.y);t.x+=w*(.008*sin(real*.6+t.y*5.+opt.x)+.004*sin(real*1.1+t.y*11.));}
   vec2 tc=t;if(kind==0)tc.y=max(tc.y,.012);vec4 c=texture(pic,tc,kind==1?.7:0.);if(c.a<.003)discard;
   if(kind==3){float up=texture(pic,t-vec2(.0016,.018)).a;float rim=max(c.a-up,0.);c.a*=smoothstep(1.,.62,t.y);rim*=smoothstep(.9,.4,t.y);o=vec4(vec3(.0085,.0040,.0032)*c.a+vec3(.22,.095,.030)*rim*opt.x,c.a);return;}
   vec3 A=c.rgb/c.a;A=pow(A,vec3(2.2))*2.;float f=1.;
   if(kind==0){f=mix(.12,.62,smoothstep(-.3,.75,t.y))*(.66+.34*exp(-pow((sc.x-800.)/640.,2.)));A*=mix(vec3(1.05,.80,.85),vec3(1.25,1.22,.75),smoothstep(.16,.34,A.g/max(A.r,.001)));}
   else if(kind==1){f=.46*mix(.55,1.05,smoothstep(1.,.25,t.y))*mix(.55,1.,smoothstep(.05,.45,t.x));f*=mix(.35,1.,smoothstep(.04,.30,t.y));A*=vec3(1.05,.72,.78);}
   else if(kind==2){f=.42+.50*exp(-max(836.-sc.y,0.)*.0042)+.16*exp(-pow((sc.y-430.)/240.,2.));f*=opt.y*mix(1.05,.70,t.x);A*=mix(vec3(1.10,.95,.72),vec3(1.22,.88,.55),exp(-max(836.-sc.y,0.)*.005));}
   f*=gain;vec2 hd=(sc-opt.zw)/420.;A*=f+iC.x*.10*exp(-dot(hd,hd));o=vec4(tm(A)*c.a,c.a);}`],
 // the edge of the stage: lamps behind brass shells, a gilt border, darkness
 apron:[C+`uniform vec4 rect;uniform vec2 zd;out vec3 vW;void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1);vW=vec3(mix(rect.x,rect.y,q.x),mix(rect.z,rect.w,q.y),zd.x);gl_Position=VP*vec4(vW,1);}`,
  C+`in vec3 vW;out vec4 o;uniform vec2 zd;uniform sampler2D pic,pic2;void main(){if(zd.y>.5){if(vW.y<-.17){o=vec4(vec3(.010,.0045,.0035)*smoothstep(-1.6,-.17,vW.y),1);return;}vec4 c=texture(pic2,vec2(vW.x/.36,-vW.y/.17));o=vec4(tm(pow(c.rgb,vec3(2.2))*vec3(1.15,.85,.75)),1);return;}
   float k=floor(vW.x/.45+.5),x=vW.x-k*.45;vec2 tc=vec2(x/.45+.5,1.-(vW.y+.012)/.18);vec4 c=textureGrad(pic,tc,dFdx(vW.xy)/vec2(.45,-.18),dFdy(vW.xy)/vec2(.45,-.18));c*=step(vW.y,.166)*step(-.011,vW.y)*step(abs(x),.22);vec3 A=pow(c.rgb/max(c.a,.01),vec3(2.2))*1.7;float fl=.88+.12*sin(real*7.+k*2.3)*sin(real*4.3+k*1.1)+.06*sin(real*17.+k);
   float d=length(vec2(x,(vW.y-.135)*.75));vec3 g=vec3(1.,.62,.25)*(exp(-d*d/.00016)*5.+exp(-d/.034)*.20)*fl*(1.-c.a*.92);g+=vec3(1.,.55,.2)*c.a*exp(-pow((vW.y-.128)/.010,2.))*.6*fl;float ed=smoothstep(.225,.15,abs(x))*smoothstep(.42,.25,vW.y);A*=.16+.42*smoothstep(.06,.150,vW.y);o=vec4(tm(A)*c.a+tm(g*ed),c.a);}`],
 // dust hanging in the light; every mote is computed from its number
 mote:[C+`out vec3 vC;out vec2 vS;float hh(float n){return fract(sin(n*78.233+1.7)*43758.5453);}void main(){float i=float(gl_InstanceID);vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;vec3 S=vec3(9.,3.6,5.),b=vec3(eye.x+camF.x*7.5-4.5,.05,-3.2);vec3 v=vec3(.05*(hh(i+.5)-.35),.03*(hh(i+.8)-.6),.03*(hh(i+.2)-.5));vec3 a=mod(vec3(hh(i),hh(i+.31),hh(i+.67))*S+v*real-b,S)+b;a+=.05*vec3(sin(real*.37+i),sin(real*.29+i*2.),0);vec4 p=VP*vec4(a,1);float sz=(.8+1.5*pow(hh(i+.9),5.))*ful.y/900.*1.25;p.xy+=q*sz/ful*2.*p.w;vS=q;
   float bm=0.;for(int k=0;k<2;k++){float s=k==0?-1.:1.;float cx=mid.x+s*(.35+.75*a.y);bm+=exp(-pow((a.x-cx)/(.75-.05*a.y),2.));}float tw=.6+.4*sin(real*(.6+hh(i+.4))+i*3.);vC=vec3(1.,.78,.46)*(.10+.62*bm)*(.25+pow(hh(i+.77),3.)*1.2)*tw;gl_Position=p;}`,TM+`in vec3 vC;in vec2 vS;out vec4 o;void main(){float d=dot(vS,vS);o=vec4(tm(vC*smoothstep(1.,.1,d)*.8),0);}`],
 // sparks and glitter (streaks), and soft puffs of dust
 streak:[C+`layout(location=0) in vec3 a;layout(location=1) in vec3 b;layout(location=2) in vec4 c;out vec3 vC;out vec2 vS;void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1);${RIB}vS=vec2(q.x*2.-1.,q.y);vC=vec3(0);if(A.w<.4||B.w<.4){gl_Position=vec4(9,9,9,1);return;}float w=((c.w+.45)*1.1+.5)*ful.y/900.;r.xy+=(vec2(-d.y,d.x)*vS.x+d*(q.y<.5?-1.:1.))*w/ful*r.w;gl_Position=r;vC=c.rgb;}`,TM+`in vec3 vC;in vec2 vS;out vec4 o;void main(){float w=max(0.,1.-vS.x*vS.x);o=vec4(tm(vC*w*(1.-smoothstep(.2,1.,vS.y))),0);}`],
 puff:[C+`layout(location=0) in vec4 a;layout(location=1) in vec4 b;out vec2 q;out vec4 vC;out float vR;void main(){q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;vec4 p=VP*vec4(a.xyz,1);vec3 w=a.xyz+(camR*q.x+vec3(0,1,0)*q.y)*a.w;w.y=max(w.y,.004);gl_Position=VP*vec4(w,1);vC=b;vR=b.w;}`,C+`in vec2 q;in vec4 vC;in float vR;out vec4 o;void main(){float d=length(q);if(d>1.)discard;float n=texture(noi,vec3(q*.055+vR*7.,vR*3.)).w*.6+texture(noi,vec3(q*.12+vR*3.,vR)).w*.4;float k=smoothstep(1.,.0,d+(n-.5)*.9);o=vec4(tm(vC.rgb*k*k*(.4+1.2*n)),0);}`],
 star:[C+`uniform float v,rad;out vec2 q;void main(){q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;vec4 c=VP*vec4(iP,1);c.xy+=q*rad/ful*2.*c.w;gl_Position=c;}`,C+`in vec2 q;out vec4 o;uniform float v,spin;void main(){float d=length(q)*130.,k=min(v,1.2);vec2 z=q*130.;float st=0.;for(int i=0;i<4;i++){float a=spin+float(i)*.7854;vec2 r=vec2(cos(a)*z.x+sin(a)*z.y,-sin(a)*z.x+cos(a)*z.y);st+=.55/(abs(r.y)+.8)*exp(-abs(r.x)/(i==0?26.*k+4.:14.*k+3.));}vec3 c=vec3(1.,.82,.52)*(k*3.*exp(-d*d/(12.*k+4.))+k*.10*exp(-d/12.)+k*.7*st);o=vec4(tm(c*smoothstep(1.,.6,length(q))),0);}`],
 down:[FQ,TM+`in vec2 uv;out vec4 o;uniform sampler2D t;uniform vec2 px;uniform float first;void main(){vec3 c=vec3(0);for(int a=-1;a<=1;a+=2)for(int b=-1;b<=1;b+=2){vec3 q=texture(t,uv+vec2(a,b)*px).rgb;if(first>.5){q=min(um(q),vec3(9.));q*=.25+.75*smoothstep(.35,1.4,max(q.r,q.g));}c+=q;}o=vec4(c*.25,1);}`],
 up:[FQ,`in vec2 uv;out vec4 o;uniform sampler2D t;uniform vec2 px;void main(){vec3 c=texture(t,uv).rgb*4.;c+=(texture(t,uv+vec2(px.x,0)).rgb+texture(t,uv-vec2(px.x,0)).rgb+texture(t,uv+vec2(0,px.y)).rgb+texture(t,uv-vec2(0,px.y)).rgb)*2.;c+=texture(t,uv+px).rgb+texture(t,uv-px).rgb+texture(t,uv+vec2(px.x,-px.y)).rgb+texture(t,uv+vec2(-px.x,px.y)).rgb;o=vec4(c/16.,1);}`],
 final:[FQ,C+`in vec2 uv;out vec4 o;uniform sampler2D t,b;uniform float frm,sharp;void main(){vec2 p=(uv-.5)*vec2(min(ful.x/ful.y,1.9),1.),e=1./ful;float rr=dot(p,p);vec3 c=um(texture(t,uv).rgb);if(sharp>0.){vec3 n=um((texture(t,uv+e*.8).rgb+texture(t,uv-e*.8).rgb)*.5);c+=clamp(c-n,-.25*c,.12+0.*c)*.30*sharp;}
  c+=texture(b,uv).rgb*vec3(1.,.82,.60)*.075;c+=vec3(1.,.55,.22)*.005*smoothstep(.55,0.,length(p));c*=1.-.60*smoothstep(.28,1.05,rr);c*=1.12;c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);c=pow(clamp(c,0.,1.),vec3(1./2.2));c=mix(c,c*c*(3.-2.*c),.28);float l=dot(c,vec3(.3,.6,.1));c+=mix(vec3(.006,-.002,.010),vec3(.010,.004,-.012),smoothstep(.1,.7,l));c+=(h2(gl_FragCoord.xy+frm*17.3)-.5)*.015;o=vec4(c,1);}`],
 // the way in: two bunches of velvet run from the hit to both sides; the new puppets already stand in front of them
 curtain:[FQ,C+`in vec2 uv;out vec4 o;uniform sampler2D old,neu,msk;uniform vec2 out_,hitP;uniform float u,m,seed,has;
  float fold(float s,float y,float g){float w=s+.05*sin(y*2.1+seed)+.02*sin(y*4.7+s*3.);return sin(w*g)+.30*sin(w*g*1.73+1.3+y*.5)+.10*sin(w*g*3.1+y*.9);}
  void main(){vec2 p=vec2(uv.x,1.-uv.y)*out_/m,H=hitP/m,s=out_/m,d=p-H;vec3 A=texture(old,vec2(uv.x,1.-uv.y)).rgb,B=texture(neu,uv).rgb;float M=max(H.x,s.x-H.x)+60.,yy=p.y/300.;
   // it opens out of the hit as a slit, then hangs straight
   float sl=max(0.,abs(d.y)-u*u*9000.-u*700.)*.75;float ax=abs(d.x)+sl;float lagT=.5+.5*sin(clamp(p.y/s.y,0.,1.)*3.1416);
   float e1=pow(clamp(u/.80,0.,1.),1.25),e2=pow(clamp((u-.10)/.90,0.,1.),1.45);float wav=(16.*sin(yy*2.3+u*9.+seed)+9.*sin(yy*5.1-u*7.));
   float lead=e1*(M+130.)+(wav-26.*lagT)*smoothstep(0.,.12,u),trail=e2*(M+130.)+(wav*.7-46.*lagT)*smoothstep(.10,.25,u)-60.*(1.-smoothstep(.10,.3,u));trail=min(trail,lead);
   float k=ax-trail,W=max(lead-trail,1.);float a=texture(msk,uv).a*has;
   if(u<=0.){o=vec4(A,1);return;}if(u>=1.){o=vec4(B,1);return;}
   if(ax>lead){float sh=exp(-(ax-lead)/34.)*.55*smoothstep(0.,.1,u);o=vec4(A*(1.-sh),1);return;}
   if(ax<trail){float sh=exp(-(trail-ax)/26.)*.55;o=vec4(B*(1.-sh*(1.-a)),1);return;}
   // velvet: folds from the slope of a wavy sheet, light from above and from the lamps below
   float g=6.2832*(2.2+W/125.),q=k/W,e=.004,h=fold(q,yy,g),dh=(fold(q+e,yy,g)-h)/e/g;vec3 N=normalize(vec3(-dh*.95*sign(d.x),.10+.12*sin(yy*3.+q*9.),1.));float V=N.z,dif=max(dot(N,normalize(vec3(-.45,.55,.7))),0.),ft=max(dot(N,normalize(vec3(.1,-.75,.6))),0.)*smoothstep(150.,900.,p.y);float occ=smoothstep(-1.7,.7,h);
   vec3 c=vec3(.120,.0040,.0068)*(dif*1.25+.06)*(.10+.90*occ)*(.93+.14*texture(noi,vec3(p*vec2(.02,.004),seed*.1)).w)+vec3(.10,.018,.004)*ft*.5*occ+vec3(.20,.016,.014)*pow(1.-V,2.5)*occ*.55;c*=1.-.5*smoothstep(.55,0.,p.y/s.y);
   // gold galloon and fringe on both edges
   float ed=min(k,lead-ax);if(ed<15.){float tw=.55+.45*sin(p.y*1.1+ed*.55);float bar=smoothstep(0.,1.5,ed)*smoothstep(15.,13.5,ed);c=mix(c,vec3(.50,.25,.055)*(.20+.95*dif)*tw*(ed<9.?.75+.25*sin(p.y*2.4):1.05),bar);}
   c+=vec3(.010,.004,.002);c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);c=pow(clamp(c,0.,1.),vec3(1./2.2));c+=(h2(gl_FragCoord.xy)-.5)*.015;
   // the puppets are in front and throw a soft shadow on the cloth
   float sd=0.;for(int i=0;i<6;i++){float t=float(i)*1.047;sd+=texture(msk,uv+(vec2(9.,-14.)+vec2(cos(t),sin(t))*9.)*m/out_*vec2(-1.,1.)).a/6.;}c*=1.-.55*sd*has;
   o=vec4(mix(c,B,smoothstep(.15,.85,a)*smoothstep(0.,40.,k+30.)),1);}`]
}};
