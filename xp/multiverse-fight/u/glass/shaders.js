// Light through glass. Passes: patterns once, wall once per screen size; then every frame glass+lead, blurred light, the finished picture.
const H='#version 300 es\nprecision highp float;\n';
export const VQ=H+'out vec2 v;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);v=p;gl_Position=vec4(p*2.-1.,0.,1.);}';
const NO=`float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p,vec2 T){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec2 a=mod(i,T),b=mod(i+1.,T);return mix(mix(h1(a),h1(vec2(b.x,a.y)),f.x),mix(h1(vec2(a.x,b.y)),h1(b),f.x),f.y);}
float fb(vec2 p,vec2 T){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n2(p,T);p=p*2.;p+=7.;T*=2.;a*=.5;}return s;}`;
// one tile of glass: r streaks, g mottling, b bubbles, a fine grain. Repeats every 440 units.
export const NOISE=H+`in vec2 v;out vec4 o;${NO}
void main(){vec2 w=vec2(n2(v*5.,vec2(5.)),n2(v*5.+3.,vec2(5.)))-.5;float st=fb(vec2(v.x*5.,v.y*31.+w.x*7.),vec2(5.,31.)),mo=fb(v*12.,vec2(12.));float b=0.;
 for(int i=0;i<2;i++){float N=i==0?27.:12.;vec2 q=v*N,g=floor(q),f=fract(q)-.5;vec2 c=(vec2(h1(g+.3),h1(g+9.1))-.5)*.6;float r=(i==0?.075:.06)*(.5+h1(g+3.7));float l=length((f-c)*vec2(1.,.72)),on=step(.66,h1(g+5.9));b+=on*(smoothstep(r,r*.5,length((f-c+vec2(.02,.03))*vec2(1.,.72)))*.55-smoothstep(r*.35,0.,abs(l-r))*.45);}
 o=vec4(st,mo,.5+.5*b,fb(v*64.,vec2(64.)));}`;
export const VG=H+`layout(location=0)in vec2 p;layout(location=1)in vec4 c;layout(location=2)in vec4 q;layout(location=3)in vec2 m;
uniform vec4 T;uniform vec4 D;uniform vec4 hits[4];uniform float t;out vec4 col;out vec4 g;out vec2 s;out float k;
void main(){s=p*T.xy+T.zw;vec2 mm=m*T.xy+T.zw;float f=1.;
 if(q.w<2.5){for(int i=0;i<4;i++){vec2 d=mm-hits[i].xy;f+=hits[i].z*exp(-dot(d,d)/hits[i].w)*(.55+.9*fract(q.z*17.31));}f*=1.+.05*sin(t*(.25+.5*fract(q.z*7.7))+q.z*40.);}
 k=f;col=q.w<2.5?vec4(pow(c.rgb,vec3(2.64)),c.a):c;g=q;gl_Position=vec4((s.x*D.x+D.y)*2.-1.,1.-(s.y*D.z+D.w)*2.,0.,1.);}`;
export const FG=H+`in vec4 col;in vec4 g;in vec2 s;in float k;out vec4 o;uniform sampler2D nz,pat;uniform float px,t,sky;uniform vec2 sun;
void main(){float kd=g.w;
 if(kd>2.5){
  if(kd<3.5||(kd>5.5&&kd<6.5)){float r=kd<4.5?g.y:g.z,e=kd<4.5?abs(g.x):length(g.xy),a=smoothstep(r+px*.6,r-px*.6,e);vec2 n=kd<4.5?vec2(dFdx(g.x),-dFdy(g.x))*sign(g.x):vec2(g.x,g.y);n/=length(n)+1e-6;float h=min(e/r,1.);
   vec3 N=vec3(n*h*.92,sqrt(max(0.,1.-h*h*.85)));float d=max(dot(N,normalize(vec3(-.5,-.72,.42))),0.);float grain=texture(nz,s/150.).a;vec3 c=vec3(.010,.010,.013)+vec3(.085,.09,.105)*d*d*(.4+1.2*grain)*smoothstep(1.,.55,h)*(col.r*2.-.94);o=vec4(sqrt(c*.5),a*col.a);return;}
  float a=kd<4.5?smoothstep(g.y+px*.6,g.y-px*.6,abs(g.x)):kd<5.5?exp(-3.2*g.x*g.x/(g.y*g.y)):smoothstep(g.z+px*.6,g.z-px*.6,length(g.xy));o=vec4(col.rgb*col.rgb*.7,a*col.a);return;}
 vec2 u=mat2(.94,-.34,.34,.94)*g.xy/440.+vec2(g.z*7.3,g.z*3.1);vec4 n=texture(nz,u);vec3 c=col.rgb;
 float f=.60+.86*n.r+.40*(n.g-.5);f*=1.+(n.b-.5)*1.3;
 vec2 d=s-sun;float D=dot(d,d),cl=texture(nz,s*vec2(.00045,.0007)+vec2(t*.0052,t*.0011)).g;float L=(.62+.55*exp(-D/34000.)+.50*exp(-D/250000.))*(.70+.70*cl);
 vec3 T=c*f*mix(1.,L,sky)*k*1.16+vec3(1.,.95,.8)*.02*f*dot(c,vec3(.33));
 if(kd>.5){float m=kd<1.5?texture(pat,g.xy/92.).r*.62:texture(pat,g.xy/vec2(6.8,9.6)).g*.85;T=mix(T,vec3(.012,.006,.003),m);}
 o=vec4(sqrt(min(T,2.)*.5),col.a);}`;
export const BLUR=H+`in vec2 v;out vec4 o;uniform sampler2D a;uniform vec2 d;uniform float first;void main(){vec3 c=vec3(0);if(first>.5){for(int y=0;y<2;y++)for(int x=0;x<2;x++){vec3 e=texture(a,v+(vec2(x,y)*2.-1.)*d).rgb;c+=first>1.5?e:e*e*2.;}o=vec4(first>1.5?c*.25:sqrt(c*.125),1.);return;}
 float w=0.;for(int i=-4;i<=4;i++){float x=float(i)/2.1,k=exp(-x*x*.5);vec3 e=texture(a,v+d*float(i)).rgb;c+=e*e*k;w+=k;}o=vec4(sqrt(c/w),1.);}`;
// dusty shafts, small
export const RAYS=H+`in vec2 v;out vec4 o;uniform sampler2D a;uniform vec2 c;void main(){vec3 r=vec3(0);for(int i=0;i<18;i++){float f=(float(i)+.5)/18.;vec3 e=texture(a,mix(v,c,f*.55)).rgb;r+=e*e*2.*(1.-f);}o=vec4(sqrt(r/9.*.5),1.);}`;
// the wall, worked out once for a screen: r brightness of the stone, gb its slope, a 1 = stone, 0 = opening
export const WALL=H+`in vec2 v;out vec4 o;uniform vec4 V;uniform vec2 A[28];uniform vec2 B[14];uniform vec3 rd;uniform vec4 lc;uniform float floorY;${NO}
float sg(vec2 p,vec2 a,vec2 b){vec2 q=p-a,e=b-a;return length(q-e*clamp(dot(q,e)/dot(e,e),0.,1.));}
float main_(vec2 p){p.x=abs(p.x-800.);float d=1e9;bool in_=false;for(int i=0;i<27;i++){vec2 a=A[i],b=A[i+1];d=min(d,sg(p,a,b));if((a.y>p.y)!=(b.y>p.y)&&p.x<a.x+(b.x-a.x)*(p.y-a.y)/(b.y-a.y))in_=true;}return in_?-d:d;}
float lan(vec2 p){p.x-=800.;float c=lc.x+lc.y*round(max(0.,(abs(p.x)-lc.x)/lc.y));p.x=abs(abs(p.x)-c);float d=1e9;bool in_=false;for(int i=0;i<13;i++){vec2 a=B[i],b=B[i+1];d=min(d,sg(p,a,b));if((a.y>p.y)!=(b.y>p.y)&&p.x<a.x+(b.x-a.x)*(p.y-a.y)/(b.y-a.y))in_=true;}return in_?-d:d;}
float S(vec2 p,out vec2 sm){float a=main_(p),b=lan(p)*1.25,c=(length(vec2(abs(p.x-800.)-rd.x,p.y-rd.y))-rd.z)*1.3;sm=vec2(min(a,min(b/1.25,c/1.3)),0.);return min(a,min(b,c));}
float prof(float d){float h=1.;h=mix(h,.90,smoothstep(38.,34.,d));h=mix(h,.70,smoothstep(33.,29.,d));h=mix(h,.86,smoothstep(27.,21.,d));h=mix(h,.70,smoothstep(17.,13.,d));h=mix(h,.42,smoothstep(12.,5.,d));h=mix(h,.22,smoothstep(5.,0.,d));return h;}
void main(){vec2 s=vec2(mix(V.x,V.y,v.x),mix(V.w,V.z,v.y)),sm,z;float d=S(s,sm),h=prof(d);vec2 G=vec2(prof(S(s+vec2(1.6,0.),z))-prof(S(s-vec2(1.6,0.),z)),prof(S(s+vec2(0.,1.6),z))-prof(S(s-vec2(0.,1.6),z)));vec2 Z=vec2(4096.);
 float fl=smoothstep(floorY-1.,floorY+1.,s.y);vec2 q=s;float rowH=74.,W=164.;float row=floor(q.y/rowH);q.x+=mod(row,2.)*82.+row*13.;
 if(fl>.5){float k=130./(s.y-floorY+90.);q=vec2((s.x-800.)*k*1.25+4000.,k*620.+1000.);row=floor(q.y/rowH);q.x+=mod(row,2.)*82.;}
 vec2 bf=vec2(mod(q.x,W),mod(q.y,rowH));float flat_=max(smoothstep(.95,.995,h),fl);vec2 ed=vec2(min(bf.x,W-bf.x),min(bf.y,rowH-bf.y));if(fl>.5){float k=130./(s.y-floorY+90.);ed/=vec2(k*1.25,k*k*4.77);}float jn=min(ed.x,ed.y)+2.4*(n2(s*.12+50.,Z)-.5);float joint=(1.-smoothstep(.6,2.6,jn))*flat_,tone=h1(vec2(floor(q.x/W),row)+.5);
 vec2 s5=s+5000.;float t1=fb(s5*.02,Z),t2=fb(s5*.16,Z),e1=fb((s5+vec2(1.5,0.))*.16,Z)-t2,e2=fb((s5+vec2(0.,1.5))*.16,Z)-t2;
 vec2 N=-G*9.*(1.-fl)-vec2(e1,e2)*2.2;N.y-=(smoothstep(4.5,1.5,bf.y)-smoothstep(rowH-4.5,rowH-1.5,bf.y))*.35*flat_*(1.-fl);
 float al=(.62+.45*t1+.35*t2)*(.80+.34*tone)*(1.-.55*joint)*mix(1.,.55,smoothstep(floorY-14.,floorY-2.,s.y)*(1.-fl));al*=1.-.35*smoothstep(.5,.75,fb(s5*vec2(.03,.006),Z));al*=mix(.5,1.,smoothstep(0.,.55,mix(h,1.,fl)));
 o=vec4(clamp(al*.6,0.,1.),clamp(N*.25+.5,0.,1.),smoothstep(-.6,.6,mix(sm.x,1.,fl)));}`;
export const FINAL=H+`in vec2 v;out vec4 o;uniform sampler2D li,b1,b2,b3,ry,w;uniform vec4 V;uniform vec3 F;
vec3 Q(sampler2D a,vec2 p){vec3 c=texture(a,p).rgb;return c*c*2.;}
void main(){vec2 s=vec2(mix(V.x,V.y,v.x),mix(V.w,V.z,v.y)),e=vec2(1./(V.y-V.x),1./(V.w-V.z));vec4 S=texture(w,v),G=texture(li,v),A=texture(ry,v);S.a*=1.-G.a;vec3 c=G.rgb*G.rgb*2.;
 if(S.a>.005){vec3 B1=Q(b1,v),B2=Q(b2,v),B3=Q(b3,v);vec2 N2=(S.gb-.5)*4.;vec3 N=normalize(vec3(N2,1.)),al=vec3(.44,.40,.35)*S.r/.6;
  vec3 W=vec3(.33);vec2 g3=vec2(dot(Q(b2,v+vec2(14.,0.)*e)-Q(b2,v-vec2(14.,0.)*e),W),-dot(Q(b2,v+vec2(0.,14.)*e)-Q(b2,v-vec2(0.,14.)*e),W)),dl=normalize(g3+1e-5);
  float inc=max(dot(N,normalize(vec3(dl*1.15,.30))),0.);vec3 room=vec3(.056,.055,.062)*(.35+.65*max(dot(N,normalize(vec3(-.3,-.75,.55))),0.));
  vec3 sc=al*(room*1.9+B1*inc*3.+B2*(inc*3.2+.3)+B3*(.7+.8*inc));
  // the coloured light of the whole window lies stretched on the floor and moves with it
  float fl=smoothstep(F.x-1.,F.x+4.,s.y);if(fl>0.){float yy=(s.y-F.x)/F.y;vec3 p=vec3(0);vec2 sv=vec2(800.+(s.x-800.)*(1.-.05*yy),800.-yy*F.z);for(int i=-2;i<=2;i++){vec2 q=sv+vec2(float(i)*5.,float(i)*5.)+N2*14.;p+=Q(b1,vec2((q.x-V.x)*e.x,1.-(q.y-V.z)*e.y));}p*=.2;sc=mix(sc,al*(room*1.6+B3*.8+p*3.6*(1.-.45*yy)),fl);sc*=1.+.7*(1.-smoothstep(0.,3.,abs(s.y-F.x-4.)));}
  c+=sc*S.a*(1.-.62*A.a);}
 vec3 hl=A.rgb;c+=hl*hl*.25;
 vec2 u=v-.5;c*=1.-dot(u,u)*.45;c*=1.05;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);c=pow(clamp(c,0.,1.),vec3(1./2.2));c+=(fract(sin(dot(s,vec2(12.9898,78.233)))*43758.5)-.5)*.012;o=vec4(c,1.);}`;
export const MASK=H+'in vec2 v;out vec4 o;uniform sampler2D w;void main(){o=vec4(0.,0.,0.,texture(w,v).a);}';
// glow round bright panes and the shafts, added up small so that the big picture only reads one texture
export const HALO=H+`in vec2 v;out vec4 o;uniform sampler2D b1,b2,b3,ry,nz,li,w;uniform vec4 V;uniform float t;vec3 Q(sampler2D a,vec2 p){vec3 c=texture(a,p).rgb;return c*c*2.;}
void main(){vec2 s=vec2(mix(V.x,V.y,v.x),mix(V.w,V.z,v.y));float a=atan(s.y+500.,s.x-800.);vec3 c=Q(b1,v)*.055+Q(b2,v)*.03+Q(b3,v)*.014+Q(ry,v)*.036*(.25+1.5*smoothstep(.35,.75,texture(nz,vec2(a*1.4+t*.002,.37)).g));
 // where a fighter stands in front of the stone: his soft shadow on it
 vec2 e=vec2(1./(V.y-V.x),1./(V.w-V.z));float z=0.;for(int i=0;i<5;i++){vec2 q=v+(vec2(-7.,11.)+(i<4?vec2(i&1,i>>1)*18.-9.:vec2(0.)))*e;z+=texture(li,q).a*texture(w,q).a;}o=vec4(sqrt(c*4.),z/5.);}`;
