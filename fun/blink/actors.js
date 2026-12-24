// Everything alive: people, birds, bats, kites, the whale. Nothing here is a picture; each body is built from
// limbs (tapered strokes and triangles) and posed again on every frame, so it moves like a body and not like a sticker.
import{SCENES}from'./scenes.js';
const D=23.4,CX=960,HZ=596,TAU=Math.PI*2,PX=57.2958*D; // PX = pixels per radian, so a metre at distance d is PX/d pixels
const {sin,cos,abs,min,max,hypot,atan2,sqrt,floor,PI}=Math;
const cl=(x,a=0,b=1)=>max(a,min(b,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},mx=(a,b,u)=>a+(b-a)*u;
const h1=(i,s=0)=>{const x=sin(i*127.1+s*311.7)*43758.5453;return x-floor(x)},hr=(i,s,a,b)=>a+(b-a)*h1(i,s);
const hx=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255),mix3=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
export const STRIDE=12,CAPS=5200;
export const AV=`#version 300 es
in vec2 q;in vec4 p0,p1,c;uniform mat3 uR;uniform vec2 uF;out vec2 vP;flat out vec4 v0,v1,vC;
void main(){vec2 a=min(p0.xy,p0.zw),b=max(p0.xy,p0.zw);float r=max(p1.z,p1.w)+2.;if(p1.w<-1.5)r=max(p1.x,p1.y)+2.;else if(p1.w<0.){a=min(a,p1.xy);b=max(b,p1.xy);}a-=r;b+=r;vP=mix(a,b,q);v0=p0;v1=p1;vC=c;vec2 w=vec2(vP.x-960.,596.-vP.y)/1340.7212;
 vec3 v=vec3(sin(w.x)*cos(w.y),sin(w.y),-cos(w.x)*cos(w.y))*uR;gl_Position=vec4(v.xy/uF,0.,-v.z);}`;
export const AF=`#version 300 es
precision highp float;in vec2 vP;flat in vec4 v0,v1,vC;uniform float uC;out vec4 o;
void main(){float d;vec2 p=vP;if(v1.w<-1.5){vec2 e=(p-v0.xy)/v1.xy;float k=length(e);d=k*(k-1.)/max(length(e/v1.xy),1e-4);}else if(v1.w<0.){vec2 a=v0.xy,b=v0.zw,c=v1.xy,e0=b-a,e1=c-b,e2=a-c,x0=p-a,x1=p-b,x2=p-c;vec2 q0=x0-e0*clamp(dot(x0,e0)/max(dot(e0,e0),1e-4),0.,1.),q1=x1-e1*clamp(dot(x1,e1)/max(dot(e1,e1),1e-4),0.,1.),q2=x2-e2*clamp(dot(x2,e2)/max(dot(e2,e2),1e-4),0.,1.);float s=sign(e0.x*e2.y-e0.y*e2.x);
  vec2 m=min(min(vec2(dot(q0,q0),s*(x0.x*e0.y-x0.y*e0.x)),vec2(dot(q1,q1),s*(x1.x*e1.y-x1.y*e1.x))),vec2(dot(q2,q2),s*(x2.x*e2.y-x2.y*e2.x)));d=-sqrt(m.x)*sign(m.y)-v1.z;}
 else{vec2 a=p-v0.xy,b=v0.zw-v0.xy;float h=clamp(dot(a,b)/max(dot(b,b),1e-4),0.,1.);d=length(a-b*h)-mix(v1.z,v1.w,h);}
 float w=max(length(fwidth(p))*.55,1e-3),k=smoothstep(w,-w,d)*vC.a*smoothstep(uC+w,uC-w,p.y);if(k<.004)discard;o=vec4(vC.rgb*k,k);}`;

export function createActors({mobile=false,emit=()=>{},spark}){
 const buf=new Float32Array(CAPS*STRIDE);let n=0,m=[1,0,0,1,0,0],st=[],S=null,memo={};
 /* ---- drawing with strokes ---- */
 const push=(x,y,s=1,flip=1,rot=0)=>{st.push(m);const[a,b,c,d,e,f]=m,C=cos(rot)*s,Q=sin(rot)*s;const A=C*flip,B=Q*flip;m=[a*A+c*B,b*A+d*B,-a*Q+c*C,-b*Q+d*C,a*x+c*y+e,b*x+d*y+f]},pop=()=>{m=st.pop()};
 const T=(x,y)=>[m[0]*x+m[2]*y+m[4],m[1]*x+m[3]*y+m[5]],sc=()=>hypot(m[0],m[1]);
 const raw=(a,b,c,d,e,f,g,h,k,al)=>{if(n>=CAPS)return;const o=n++*STRIDE;buf[o]=a;buf[o+1]=b;buf[o+2]=c;buf[o+3]=d;buf[o+4]=e;buf[o+5]=f;buf[o+6]=g;buf[o+7]=h;buf[o+8]=k[0];buf[o+9]=k[1];buf[o+10]=k[2];buf[o+11]=al};
 const cap=(x0,y0,r0,x1,y1,r1,c,al=1)=>{const k=sc();raw(m[0]*x0+m[2]*y0+m[4],m[1]*x0+m[3]*y0+m[5],m[0]*x1+m[2]*y1+m[4],m[1]*x1+m[3]*y1+m[5],0,0,r0*k,r1*k,c,al)};
 const tri=(x0,y0,x1,y1,x2,y2,r,c,al=1)=>{raw(m[0]*x0+m[2]*y0+m[4],m[1]*x0+m[3]*y0+m[5],m[0]*x1+m[2]*y1+m[4],m[1]*x1+m[3]*y1+m[5],m[0]*x2+m[2]*y2+m[4],m[1]*x2+m[3]*y2+m[5],r*sc(),-1,c,al)};
 const quad=(a,b,c,d,r,k,al=1)=>{tri(a[0],a[1],b[0],b[1],c[0],c[1],r,k,al);tri(a[0],a[1],c[0],c[1],d[0],d[1],r,k,al)};
 const disc=(x,y,r,c,al=1)=>cap(x,y,r,x,y,r,c,al);
 const chain=(p,r0,r1,c,al=1)=>{for(let i=1;i<p.length;i++){const a=mx(r0,r1,(i-1)/(p.length-1)),b=mx(r0,r1,i/(p.length-1));cap(p[i-1][0],p[i-1][1],a,p[i][0],p[i][1],b,c,al)}};
 // a real colour as it looks in this scene's light
 const lit=(c,k=.72)=>memo[c+k]||=(()=>{const d=S.dim;return mix3(mix3(hx(c),hx(S.sky[3]),d*.35),hx(S.fg),cl(d*k*1.15,0,.82))})(),pure=c=>memo[c]||=hx(c);
 const on=(x,f,up=0)=>{const d=hypot(x,f);return[CX+atan2(x,f)*PX,HZ+Math.atan((1.7-up)/d)*PX,PX/d]};
 const ell=(x,y,rx,ry,c,al)=>raw(x,y,x,y,rx,ry,0,-2,c,al),shade=(X,Y,w,a=.26)=>ell(X,Y,w*1.15,w*.17,pure(S.fg),S.snow?a*.7:a);
 const pan=X=>cl((X-CX)/900,-1,1),once={},every=(key,i,f)=>{if(once[key]!==i){const first=once[key]===undefined;once[key]=i;if(!first||i>=0)f()}};

 /* ---- people ---- */
 const AD={th:.245,sh:.245,to:.3,sw:.09,hw:.05,hd:.066,nk:.115,ua:.15,fa:.145,r:1},KI={th:.205,sh:.2,to:.3,sw:.085,hw:.05,hd:.095,nk:.14,ua:.135,fa:.125,r:1.12};
 const run=(p,k=1)=>({legs:[p,p+PI].map(q=>[.78*k*sin(q)+.12,.28+1.15*k*max(0,cos(q))]),arms:[p+PI,p].map(q=>[.85*k*sin(q),1.45]),lean:.16*k,hop:.045*k*abs(cos(p))});
 const walk=(p,k=1)=>({legs:[p,p+PI].map(q=>[.42*k*sin(q)+.04,.1+.62*k*max(0,cos(q))]),arms:[p+PI,p].map(q=>[.36*k*sin(q),.25]),lean:.05,hop:0});
 // o: X,Y (feet), s (pixels per metre), h (height in metres), dir, wide (0 side view, 1 seen from the front or back), colours, pose
 function person(o){const B=o.kid?KI:AD,w=o.wide??.15,H=o.s*o.h,q={top:'#e8554e',bot:'#2f4a6a',skin:'#d99a72',hair:'#3a2420',shoe:'#2a2226',...o};push(o.X,o.Y,H,o.dir||1,o.rot||0);
  const L=o.legs||[[0,0],[0,0]],A=o.arms||[[.1,.2],[-.1,.2]],lean=o.lean||0,sw=mx(.018,B.sw,w),hw=mx(.012,B.hw,w),skin=lit(q.skin),top=lit(q.top),bot=lit(q.bot),hair=lit(q.hair),R=B.r;
  const dep=L.map(([a,k])=>B.th*cos(a)+B.sh*cos(a-k)),hy=o.hipY!==undefined?-o.hipY:-(max(...dep)+.022)-(o.hop||0),nx=sin(lean)*B.to,ny=hy-cos(lean)*B.to,px=cos(lean),py=sin(lean);
  const leg=i=>{const g=i?-1:1,[a,k]=L[i],s=o.splay||0,x=g*hw,kx=x+sin(a)*B.th+g*s*B.th,ky=hy+cos(a)*B.th,fx=kx+sin(a-k)*B.sh+g*s*.4*B.sh,fy=ky+cos(a-k)*B.sh,c=i?mix3(bot,lit('#000000'),.12):bot,lo=q.shorts?(i?mix3(skin,pure(S.fg),.12):skin):c;
   if(o.wet!==undefined){const u=min(1,max(0,(-o.wet-hy)/B.th));if(u>0)cap(x,hy,.046*R,mx(x,kx,u),mx(hy,ky,u),.04*R,q.shorts?bot:c);return}
   cap(kx,ky,.034*R,fx,fy,.021*R,lo);cap(x,hy,.05*R,q.shorts?mx(x,kx,.8):kx,q.shorts?mx(hy,ky,.8):ky,.036*R,c);if(q.shorts)cap(mx(x,kx,.8),mx(hy,ky,.8),.034*R,kx,ky,.034*R,lo);
   const fa=o.flat?0:(a-k)*.6,fl=w>.6?.03:.062;cap(fx,fy+.004,.022*R,fx+cos(fa)*fl*(w>.6?g*.6:1),fy-sin(fa)*fl+.006,.017*R,q.shorts&&!q.boots?skin:lit(q.shoe))};
  const hands=[],arm=i=>{const g=i?-1:1,[a,e]=A[i],bx=nx+g*sw*px,by=ny+g*sw*py+.012,out=w>.6?g:1,ex=bx+sin(a)*B.ua*out,ey=by+cos(a)*B.ua,hx0=ex+sin(a+e)*B.fa*out,hy0=ey+cos(a+e)*B.fa,c=i&&w<.6?mix3(top,pure(S.fg),.14):top;
   cap(ex,ey,.026*R,hx0,hy0,.019*R,q.bare?skin:c);cap(bx,by,.034*R,ex,ey,.027*R,q.bare===2?skin:c);disc(hx0,hy0,.024*R,q.glove?lit(q.glove):skin);hands[i]=T(hx0,hy0)};
  if(q.cape){const cw=o.flap||0;tri(nx-.02,ny-.01,nx-.2-cw*.12,hy+.2+cw*.03,nx+.05,hy+.17,.02,lit(q.cape))}
  if(w<.6)arm(1);if(!o.noLegs){leg(1);leg(0)}
  if(q.dress){const hem=hy+.17,sg=(o.sway||0)*.05;quad([nx-sw*.8,ny+.06],[nx+sw*.8,ny+.06],[hw+.11+sg,hem],[-hw-.1+sg,hem],.022,top)}
  if(w>.4){const a=[nx-sw*px,ny-sw*py],b=[nx+sw*px,ny+sw*py];cap(-hw*.8,hy,.045*R,hw*.8,hy,.045*R,q.dress?top:bot);quad(a,b,[hw,hy],[-hw,hy],.034*R,top)}else{cap(-.004,hy+.004,.05*R,.004,hy-.012,.05*R,q.dress?top:bot);cap(0,hy-.03,.05*R,nx*.98,ny+.012,.052*R,top);cap(nx*.45,mx(hy,ny,.45),.052*R,nx,ny+.02,.056*R,top)}
  const ha=lean*.55+(o.nod||0),cx=nx+sin(ha)*B.nk,cy=ny-cos(ha)*B.nk,r=B.hd;cap(nx,ny,.026*R,cx,cy,.026*R,skin);
  if(q.style==='long')cap(cx-.012,cy,r*.95,cx-r*(w>.6?0:.7)-(o.flow||0)*.09,cy+r*1.9-(o.flow||0)*.03,r*.42,hair);if(q.style==='pony'){const fl=o.flow||0;cap(cx-r*.8,cy-r*.35,r*.34,cx-r*1.55-fl*.05,cy+r*(.7-fl*.7),r*.16,hair)}
  if(o.back)disc(cx,cy,r,hair);else{disc(cx-(w>.6?0:r*.14),cy-r*.12,r*1.03,hair);disc(cx+(w>.6?0:r*.24),cy+r*.2,r*.8,skin);if(w<.6)cap(cx+r*.98,cy+r*.22,r*.13,cx+r*.98,cy+r*.24,r*.12,skin)}
  if(q.style==='bun')disc(cx-(w>.6?0:r*.5),cy-r*1.1,r*.42,hair);
  if(q.scarf){const sc1=lit(q.scarf),fl=o.flow??.5;cap(nx-.03,ny-.018,.03*R,nx+.03,ny-.014,.03*R,sc1);cap(nx-.03,ny-.01,.022,nx-.11-fl*.07,ny+.07-fl*.08,.02,sc1);cap(nx-.11-fl*.07,ny+.07-fl*.08,.02,nx-.17-fl*.1,ny+.1-fl*.11+.015*sin((o.t||0)*9),.018,sc1)}
  if(q.beanie){const c=lit(q.beanie);cap(cx-r*.75,cy-r*.42,r*.3,cx+r*.75,cy-r*.42,r*.3,c);cap(cx-r*.35,cy-r*.75,r*.5,cx+r*.3,cy-r*.75,r*.5,c);cap(cx-r*.85,cy-r*.3,r*.2,cx+r*.85,cy-r*.3,r*.2,mix3(c,[1,1,1],.35));disc(cx,cy-r*1.35,r*.3,lit('#fff6ea'))}
  if(q.santa){const c=lit('#d8342e',.4),wv=(o.flow??.5);tri(cx-r*.95,cy-r*.45,cx+r*.9,cy-r*.5,cx-r*.5,cy-r*1.7,r*.12,c);cap(cx-r*.5,cy-r*1.65,r*.22,cx-r*1.5-wv*r*.4,cy-r*1.1,r*.14,c);disc(cx-r*1.6-wv*r*.4,cy-r*1.02,r*.26,lit('#ffffff',.3));cap(cx-r*.95,cy-r*.38,r*.2,cx+r*.95,cy-r*.42,r*.2,lit('#ffffff',.3))}
  if(q.witch){const c=lit(q.witch);cap(cx-r*1.7,cy-r*.45,r*.13,cx+r*1.6,cy-r*.6,r*.13,c);tri(cx-r*.95,cy-r*.55,cx+r*.9,cy-r*.65,cx-r*.35,cy-r*2.5,r*.08,c);cap(cx-r*.35,cy-r*2.45,r*.14,cx-r*.85,cy-r*2.7,r*.05,c);cap(cx-r*.85,cy-r*.75,r*.15,cx+r*.8,cy-r*.82,r*.15,lit('#f08a2c',.2))}
  if(q.hood){const c=lit(q.hood);cap(cx-r*.2,cy-r*.05,r*1.16,cx-r*.1,cy+r*.5,r*1.02,c);disc(cx+r*.42,cy+r*.15,r*.68,skin)}
  arm(0);if(w>=.6)arm(1);
  const out={hands,head:T(cx,cy),hip:T(0,hy),neck:T(nx,ny),r:r*H};pop();return out}
 // sitting on the ground, seen from the side
 const SIT={legs:[[2.42,2.12],[2.24,1.98]],hipY:.055,flat:1};

 /* ---- animals on four legs ---- */
 const knee=(ax,ay,bx,by,l1,l2,g)=>{const dx=bx-ax,dy=by-ay,d=min(hypot(dx,dy),(l1+l2)*.999),a=atan2(dy,dx),k=Math.acos(cl((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1));return[ax+cos(a+g*k)*l1,ay+sin(a+g*k)*l1]};
 // o: X,Y,s (pixels per unit; the back stands at 1), dir, p (gait phase or null), graze 0..1, c, kind
 function beast(o){const stag=o.kind!=='dog',c=lit(o.c),c2=mix3(c,pure(S.fg),.26),lt=mix3(c,lit('#fff1dc'),.6);push(o.X,o.Y,o.s,o.dir||1);const g=o.graze||0,bob=o.p!=null?.016*sin(o.p*2):0,L=stag?.36:.3,by=(stag?-.84:-.72)+bob;
  const leg=(x,ph,far,hind)=>{let fx=x+(hind?-.03:.015),fy=0;if(o.p!=null){fx+=cos(ph)*(o.gait||.2);fy=-max(0,sin(ph))*.13}const y0=by+(hind?.02:.06),k=far?c2:c,rs=stag?1:1.25;
   if(hind){const hx=x+.05,[kx,ky]=knee(x,y0,fx,fy-.02,-(y0)*.42,-(y0)*.63,-1);cap(x-.01,y0,.1*rs,kx,ky,.036*rs,k);cap(kx,ky,.032*rs,fx,fy-.03,.017*rs,k)}else{const l=-(y0)*.507,[kx,ky]=knee(x,y0,fx,fy-.02,l,l,-1);cap(x,y0,.066*rs,kx,ky,.028*rs,k);cap(kx,ky,.027*rs,fx,fy-.03,.017*rs,k)}
   cap(fx,fy-.022,.02*rs,fx+.035,fy-.014,.016*rs,stag?pure(S.fg):k)};
  leg(L*.98,(o.p||0)+PI,1,0);leg(-L*.98,o.p||0,1,1);
  const wag=o.wag?sin(o.wag*14)*.12:0;if(stag)cap(-L-.12,by-.04,.036,-L-.17,by+.07,.02,lt);else{cap(-L-.08,by-.05,.032,-L-.2,by-.18+wag*.6,.026,c);cap(-L-.2,by-.18+wag*.6,.026,-L-.2+wag*.5,by-.34+wag,.012,c)}
  cap(-L,by,.135,0,by+.012,.125,c);cap(0,by+.012,.125,L*.86,by+.012,.152,c);cap(-L*.5,by+.1,.028,L*.7,by+.128,.034,lt,.6);
  leg(L*.84,o.p||0,0,0);leg(-L*.86,(o.p||0)+PI,0,1);
  const na=mx(stag?.62:.7,stag?2.32:1.95,g),nl=stag?.4:.25,bx=L*.98,bw=by-.05,nx=bx+sin(na)*nl,ny=bw-cos(na)*nl;cap(bx-.03,bw+.02,stag?.115:.12,mx(bx,nx,.55),mx(bw,ny,.55),stag?.072:.09,c);cap(mx(bx,nx,.55),mx(bw,ny,.55),stag?.072:.09,nx,ny,stag?.05:.08,c);const ha=mx(1.85,2.7,g)+(o.look||0),hl=stag?.17:.15,hx1=nx+sin(ha)*hl,hy1=ny-cos(ha)*hl,er=.03*sin((o.t||0)*2.3)*max(0,sin((o.t||0)*.7));
  if(o.kind==='stag'){const an=(f,k)=>{push(nx-.005,ny-.035,1,1,(na-.62)*.5+(o.look||0)*.6+f*.12);const Z=[[0,0],[-.06*f-.02,-.13],[-.03*f,-.26],[.07*f+.02,-.37]];chain(Z,.013,.007,k);cap(-.03*f-.01,-.07,.01,.1,-.14,.005,k);cap(-.06*f-.02,-.15,.01,.05*f+.07,-.24,.005,k);cap(-.03*f,-.26,.009,-.12*f,-.35,.005,k);pop()};an(-1,c2);an(1,mix3(c,lit('#ecd2ac'),.55))}
  if(stag){cap(nx-.015,ny-.02,.024,nx-.12,ny-.055+er,.01,c);cap(nx-.03,ny-.022,.011,nx-.1,ny-.047+er,.005,lt)}
  cap(nx,ny,stag?.056:.085,hx1,hy1,stag?.026:.042,c);disc(hx1+.008,hy1-.004,stag?.016:.022,pure(S.fg));disc(nx+.05,ny+.002,stag?.009:.011,pure(S.fg));if(!stag){cap(nx-.03,ny-.045,.036,nx-.075,ny+.07,.034,c2);cap(mx(bx,nx,.6)-.05,mx(bw,ny,.6)-.04,.022,mx(bx,nx,.6)+.07,mx(bw,ny,.6)+.05,.022,lit('#d8443c'))}pop()}

 /* ---- wings: worked out in three dimensions, so they beat, twist and fold from any side ---- */
 // p, v: position and speed in metres (x right, y up, z ahead); a: flap phase; k: 1 beating, 0 gliding
 function wings(p,v,o,a,k,bank=0){const[x,y,z]=p,h=hypot(x,z),d=hypot(h,y);if(z<1&&abs(x)<1)return;const s=PX/d,X0=CX+atan2(x,z)*PX,Y0=HZ-atan2(y,h)*PX,b=o.span/2,rt=[z/h,0,-x/h],up=[-x*y/(h*d),h/d,-z*y/(h*d)];if(b*s<.8)return;
  let q=hypot(...v)||1;const F=[v[0]/q,v[1]/q*.6,v[2]/q];q=hypot(F[2],F[0])||1;const sd=[F[2]/q,0,-F[0]/q],ub=[F[1]*sd[2]-F[2]*sd[1],F[2]*sd[0]-F[0]*sd[2],F[0]*sd[1]-F[1]*sd[0]],cb=cos(bank),sb=sin(bank),Sd=[0,1,2].map(i=>sd[i]*cb+ub[i]*sb),U=[0,1,2].map(i=>ub[i]*cb-sd[i]*sb);
  const dot=(a,c)=>a[0]*c[0]+a[1]*c[1]+a[2]*c[2],fr=dot(F,rt),fu=dot(F,up),sr=dot(Sd,rt),su=dot(Sd,up),ur=dot(U,rt),uu=dot(U,up),lift=-.09*b*k*sin(a-.5);
  const P=(f,sv,u)=>[X0+(f*fr+sv*sr+(u+lift)*ur)*s*b,Y0-(f*fu+sv*su+(u+lift)*uu)*s*b],bat=o.kind==='bat',am=bat?.95:o.kind==='goose'?.72:.8;
  // the down-beat is slower than the up-beat, and the hand of the wing follows the arm
  const w=a+.38*sin(a),t1=mx(o.dihedral??.14,.08+am*sin(w),k),t2=t1+mx(o.droop??-.12,am*.75*sin(w-1.15)-.12,k),fold=1-k*.24*max(0,cos(w)),r=min(.9,.02*b*s+.25),far=dot(Sd,[x,y,z])>0?1:-1;
  const one=g=>{const l1=.44*fold,l2=.6*fold,wy=cos(t1)*l1,wu=sin(t1)*l1,ty=wy+cos(t2)*l2,tu=wu+sin(t2)*l2,sw=o.sweep??.22,root=P(.16,g*.05,.02),rb=P(-.2,g*.05,.02),wr=P(.22,g*wy,wu),wb=P(-.12+(bat?-.2:0),g*wy*.96,wu),tp=P(.16-sw-k*.1*(1-fold)*4,g*ty,tu),ar=(wr[0]-root[0])*(rb[1]-root[1])-(wr[1]-root[1])*(rb[0]-root[0]),under=(ar>0)===(g>0),c=under?o.under:o.over;
   if(bat){const f1=P(-.34,g*mx(wy,ty,.62),mx(wu,tu,.62)-.04),f2=P(-.44,g*mx(wy,ty,.16),mx(wu,tu,.16)-.05),hp=P(-.36,g*.05,0),n1=P(-.16,g*mx(wy,ty,.42),mx(wu,tu,.42)),n2=P(-.2,g*wy*.62,wu*.62);raw(...root,...wr,...n2,r,-1,c,1);raw(...root,...n2,...hp,r,-1,c,1);raw(...wr,...n2,...f2,r,-1,c,1);raw(...wr,...f2,...n1,r,-1,c,1);raw(...wr,...n1,...f1,r,-1,c,1);raw(...wr,...f1,...tp,r,-1,c,1);return}
   const mid=P(-.17,g*mx(wy,ty,.45),mx(wu,tu,.45));raw(...root,...wr,...wb,r,-1,c,1);raw(...root,...wb,...rb,r,-1,c,1);raw(...wr,...mid,...wb,r,-1,c,1);raw(...wr,...tp,...mid,r,-1,o.tip||c,1)};
  one(far);const tl=o.kind==='swallow'?-.95:-.6,B=(f0,u0,r0,f1,u1,r1,c)=>{const a=P(f0,0,u0),e=P(f1,0,u1);raw(a[0],a[1],e[0],e[1],0,0,r0*b*s,r1*b*s,c,1)};
  if(o.kind==='swallow'){for(const g of[-1,1])raw(...P(-.3,g*.03,0),...P(-.42,0,0),...P(tl,g*.16,0),r,-1,o.over,1)}else if(!bat)raw(...P(-.3,0,0),...P(tl,.14,0),...P(tl,-.14,0),r,-1,o.tip||o.over,1);
  B(-.42,0,.035,.05,0,.105,o.body);B(.05,0,.105,.3,.02,.07,o.body);if(o.kind==='goose'){B(.28,.02,.05,.74,.07,.032,o.neck);B(.74,.07,.042,.84,.06,.022,o.neck);B(-.1,-.04,.075,.2,-.03,.07,o.under)}else{B(.3,.03,.075,.36,.04,.07,o.body);if(!bat)B(.4,.03,.03,.52,.01,.008,o.beak||o.over);else for(const g of[-1,1])raw(...P(.38,g*.07,.08),...P(.32,g*.02,.08),...P(.38,g*.08,.24),r,-1,o.body,1)}
  one(-far)}
 // a bird that follows a smooth path; the speed comes from the path itself
 const fly=(path,t,o,freq,ph,k=1)=>{const a=path(t),b=path(t+.05),c=path(t+.1),v=[0,1,2].map(i=>(b[i]-a[i])/.05),v2=[0,1,2].map(i=>(c[i]-b[i])/.05),turn=(v[2]*v2[0]-v[0]*v2[2])/((v[0]*v[0]+v[2]*v[2])||1)/.05;wings(a,v,o,t*freq*TAU+ph,k,cl(turn*.9,-1,1))};
 const glide=(t,s,a=.5)=>ss(-.15,.35,sin(t*a+s)+.35*sin(t*a*2.7+s*3)); // now and then a rest from flapping

 /* ---- small things ---- */
 const heart=(x,y,s,c,rot=0,al=1)=>{push(x,y,s,1,rot);cap(-.42,-.36,.5,0,.72,.06,c,al);cap(.42,-.36,.5,0,.72,.06,c,al);cap(-.55,-.52,.13,-.34,-.64,.1,[1,1,1],.55*al);pop()};
 const thread=(a,b,sag,c,al,r=.8,N=12)=>{let p=a;for(let i=1;i<=N;i++){const u=i/N,q=[mx(a[0],b[0],u),mx(a[1],b[1],u)+sag*4*u*(1-u)];cap(p[0],p[1],r,q[0],q[1],r,c,al);p=q}};
 // drops thrown up from a point: k = how many, u = seconds since
 const splash=(X,Y,s,u,N,c,seed,hi=5,wd=2.4)=>{if(u<0||u>2.4)return;for(let i=0;i<N;i++){const vx=hr(i,seed,-wd,wd),vy=hr(i,seed+1,.35,1)*hi,y=vy*u-4.9*u*u;if(y<0)continue;spark(X+vx*u*s,Y-y*s,hr(i,seed+2,.018,.05)*s/PX*2,0,c,.95*cl(1.6-u*.6))}};
 const foam=(X,Y,w,al)=>{for(let i=0;i<5;i++)cap(X-w*(1-i*.12)+sin(i*2.1)*w*.2,Y+i*w*.05,w*.022,X+w*(1-i*.17),Y+i*w*.05,w*.022,pure(S.foam),al*(1-i*.17))};

 /* ======== the twelve moments ======== */
 const GULL=()=>({span:1.45,over:lit('#aab6bf'),under:lit('#ffffff'),body:lit('#ffffff'),tip:lit('#3c4650'),beak:lit('#f2a53a'),sweep:.3,dihedral:.16,droop:-.2}),SWAL=()=>({kind:'swallow',span:.52,over:lit('#23405e'),under:lit('#8c97a4'),body:lit('#23405e'),sweep:.62,dihedral:.05,droop:-.1});
 const gulls=(N,z=2.6)=>({z,draw(t){const o=GULL();for(let i=0;i<N;i++){const w=hr(i,1,.1,.17)*(i%2?-1:1),R=hr(i,2,5,10),cx=hr(i,3,-7,8),cz=hr(i,4,21,33),y0=hr(i,5,5.5,11);fly(t=>[cx+cos(t*w+i*2)*R+sin(t*.05+i)*4,y0+sin(t*.37+i)*1.1,cz+sin(t*w+i*2)*R],t,o,2.4+.4*h1(i,6),i*1.7,glide(t,i*2.3))}}});
 const swallows=(N,z=5.6)=>({z,draw(t){const o=SWAL();for(let i=0;i<N;i++){const w=hr(i,1,.42,.62),A=hr(i,2,5,8),ph=hr(i,3,0,6.3),z0=hr(i,4,13,19);fly(t=>[A*sin(t*w+ph)+1.5*sin(t*w*2.3+ph),1.2+hr(i,5,.6,2.6)+1.5*sin(t*w*1.7+ph*2),z0+4*cos(t*w+ph)],t,o,6.5+h1(i,6),i,glide(t,i*3.1,1.7))}}});

 const balloonAt=(i,e)=>{const[u0,r,sw]=[[0,.1,1.2],[.2,.075,.8],[.45,.05,1]][i],q=1-Math.pow(1-cl(u0+e/46),2.2);return[sin(e*.05*sw+i*2)*.028,-r*2.2*(1-q)+sin(e*.32+i)*.0025,sin(e*.4*sw+i)*.018]};
 const KITES=[{x:-2.1,f:8.6,c:['#e8443e','#ffb52e','#ffe08a'],top:'#ffce54',bot:'#2f6f9c',hair:'#2e1c18',style:'short',h:1.22,k:[430,250]},{x:.35,f:9,c:['#2fa6b8','#fff1d6','#e8443e'],top:'#e8554e',bot:'#3a3f6a',hair:'#7a4326',style:'pony',h:1.12,k:[830,205]},{x:2.2,f:8.3,c:['#8a5ad0','#ffd04a','#ff7a9c'],top:'#57b894',bot:'#5a3a30',hair:'#241a1c',style:'short',h:1.3,k:[1120,330]}];
 const kitePos=(K,i,t)=>{const w=.62+.09*i;return[K.k[0]+118*sin(t*w+i*2)+34*sin(t*w*2.7+i),K.k[1]+58*sin(t*w*2+i*3.3)+22*sin(t*w*3.1)]};
 const BALL=[[-1.85,13.6],[-.25,12],[1.75,13.4],[.75,17.6]];const seq=[0];for(let i=1;i<400;i++){let b=floor(h1(i,17)*4);if(b===seq[i-1])b=(b+1+floor(h1(i,18)*3))%4;seq.push(b)}
 const LAN=Array.from({length:mobile?14:20},(_,i)=>i);

 const ACTS=[
 /* spring, sunrise: hot-air balloons rise over the bay */
 ()=>[swallows(6),{z:2.45,draw(t,e){[[866,470,30],[438,336,20],[1050,420,11]].forEach(([X,Y,r],i)=>{const[a,p,q]=balloonAt(i,e),per=7.5+i*2.2,f=(e+i*2.4+2.2)%per,on1=f<1.5?1:0;every('burn'+i,floor((e+i*2.4+2.2)/per),()=>emit('burner',pan(X),r/30));const x=X+a*PX,y=Y-p*PX,k=on1*(.75+.25*sin(t*41));if(k){spark(x,y-r*.5,r*.0052,1,[1,.72,.32],k);spark(x,y-r*1.9,r*.011,1,[1,.55,.25],k*.55);cap(x,y,r*.09,x,y-r*.55,r*.02,[1,.86,.5],k)}})}}],
 /* the 14th of February */
 ()=>{const up=[];for(let i=0;i<26;i++)up.push({t0:i<16?.25+i*.16:6+(i-16)*2.6,x:hr(i,1,700,1120),s:hr(i,2,17,34),v:hr(i,3,46,84),c:['#e5304c','#ff6f91','#ffffff','#f7a1b5','#c81f45'][i%5],w:hr(i,4,0,6)});
  return[{z:2.7,draw(t,e){for(const b of up){const L=11+800/b.v,u=((e-b.t0)%32+32)%32;if(e<b.t0||u>L)continue;const y=640-u*b.v,x=b.x+30*sin(u*.7+b.w)+u*4*sin(b.w),r=.12*sin(u*1.1+b.w),al=cl(u*2);let p=[x,y+b.s*.75];for(let k=1;k<6;k++){const q=[x-r*40*k*.2+3*sin(u*3+k*1.3+b.w),y+b.s*.75+k*b.s*.42];cap(p[0],p[1],.7,q[0],q[1],.7,pure(S.fg),.45*al);p=q}heart(x,y,b.s,lit(b.c,.3),r,al)}}},
  {z:7.4,draw(t){for(let i=0;i<6;i++){const X=[330,1500,420,1430,250,1340][i]+46*sin(t*.5+i*2)+20*sin(t*1.3+i),Y=[900,870,985,960,860,1010][i]+26*sin(t*.9+i*1.7)+12*sin(t*2.3+i),w=.25+.75*abs(sin(t*8.5+i*2)),c=lit(['#ffb52e','#ffffff','#ff8a4c','#ffd65c','#9ad0f0','#ffffff'][i],.3),r=.5*sin(t*.8+i);push(X,Y,13+3*h1(i,2),1,r);for(const g of[-1,1]){tri(0,-.1,g*w*1.05,-.95,g*w*1.1,-.1,.16,c);tri(0,0,g*w*.8,.1,g*w*.55,.75,.14,mix3(c,pure(S.fg),.12))}cap(0,-.45,.07,0,.5,.05,pure(S.fg));pop()}}},
  {z:5.1,draw(t,e){const[X,Y,s]=on(-.04,5.35),br=sin(t*1.5)*.004,li=.5+.5*sin(e*.55-1.2),kiss=ss(.55,.95,li);shade(X,Y+4,s*.62,.2);
   // seen from behind, side by side, shoulders touching
   const body=(dx,top,hair,h,g,style)=>{const x=X+dx*s,hy=Y-.1*s,sy=Y-(h+br)*s,ln=g*(.05+.035*kiss)*s,c=lit(top),sk=lit('#e0a07a'),jn=lit(g>0?'#33506e':'#b23a4c');cap(x-.15*s,hy+.03*s,.1*s,x+.15*s,hy+.03*s,.1*s,jn);cap(x-g*.16*s,hy+.03*s,.075*s,x-g*.42*s,hy-.02*s,.06*s,jn);quad([x-.17*s+ln,sy],[x+.17*s+ln,sy],[x+.125*s,hy],[x-.125*s,hy],.05*s,c);const hx1=x+ln*1.25+g*kiss*.02*s,hy1=sy-.2*s;cap(x+ln,sy,.05*s,hx1,hy1,.05*s,sk);disc(hx1,hy1,.118*s,lit(hair));
     if(style==='long'){cap(hx1,hy1+.02*s,.12*s,hx1-g*.02*s,hy1+.27*s,.085*s,lit(hair));cap(hx1-.05*s,hy1-.07*s,.02*s,hx1+.03*s,hy1-.095*s,.02*s,lit('#ffffff'),.25)}else cap(hx1-.05*s,hy1+.07*s,.06*s,hx1+.05*s,hy1+.07*s,.06*s,lit(hair));return[x,sy,ln]};
   body(-.2,'#3f7fae','#33211d',.62,1,'short');body(.2,'#fff3e2','#7c3f22',.57,-1,'long');
   cap(X-.33*s,Y-.56*s,.055*s,X-.06*s,Y-.44*s,.045*s,lit('#3f7fae'));cap(X-.06*s,Y-.44*s,.045*s,X+.27*s,Y-.42*s,.04*s,lit('#3f7fae'));disc(X+.3*s,Y-.42*s,.045*s,lit('#e0a07a')); // his arm around her
   // she holds three heart balloons
   const hd=[X+.5*s,Y-.34*s];cap(X+.35*s,Y-.52*s,.045*s,X+.46*s,Y-.33*s,.036*s,lit('#fff3e2'));cap(X+.46*s,Y-.33*s,.036*s,hd[0],hd[1]-.05*s,.034*s,lit('#e0a07a'));[[.44,-1.55,'#e5304c',.15],[.78,-1.36,'#ff7f9d',.13],[.6,-1.8,'#ffffff',.13]].forEach(([a,b,c,r],i)=>{const x=X+a*s+sin(t*.9+i)*8,y=Y+b*s+sin(t*1.3+i*2)*5;thread([hd[0],hd[1]-.05*s],[x,y+r*s*.75],-6,pure(S.fg),.55,.9,7);heart(x,y,r*s,lit(c,.3),.08*sin(t*.9+i))})}}]},
 /* spring, sunset: children running with kites */
 ()=>[swallows(4,2.7),{z:4.9,draw(t,e){KITES.forEach((K,i)=>{const T0=t*.55+i*2.1,x=K.x+1.15*sin(T0),vx=1.15*.55*cos(T0),f=K.f+.35*cos(T0*1.3),[X,Y,s]=on(x,f),dir=vx>0?1:-1,sp=abs(vx)/.63,ph=t*9.2+i,mv=ss(.18,.5,sp),r=run(ph,.35+.65*mv),k=kitePos(K,i,t),k2=kitePos(K,i,t+.06),vX=(k2[0]-k[0])/.06,vY=(k2[1]-k[1])/.06;shade(X,Y,.24*s);
    const aim=PI-cl(atan2((k[0]-X)*dir,Y-1*s-k[1]),-.7,.9);const legs=mv>.05?r.legs:[[.12,.1],[-.1,.1]];const P=person({X,Y,s,h:K.h,kid:1,dir,wide:.12,legs,arms:[[aim,.12],mv>.3?r.arms[1]:[aim-.35,.25]],lean:-.05+.14*mv,nod:-.3,hop:r.hop*mv,top:K.top,bot:K.bot,shorts:1,hair:K.hair,style:K.style,flow:mv,boots:1,shoe:'#f4efe4'});
    const rot=atan2(vX,-vY+150)*.75+.12*sin(t*3+i);thread(P.hands[0],[k[0]+sin(rot)*-6,k[1]+8],26+8*sin(t*.8+i),pure(S.fg),.5,.75,14);
    // the tail is where the kite has just been
    let q=null;for(let j=0;j<16;j++){const o=kitePos(K,i,t-j*.052),x=o[0]-sin(rot)*40*cl(1-j/8)+sin(t*7-j*.75+i)*j*.55,y=o[1]+cos(rot)*40*cl(1-j*.0)+j*4.6;if(q){cap(q[0],q[1],1.5,x,y,1.4,lit(K.c[0],.4));if(j%4===0){const a=atan2(y-q[1],x-q[0])+1.57;push(x,y,1,1,a);tri(0,0,-9,-5,-9,5,.6,lit(K.c[1],.3));tri(0,0,9,-5,9,5,.6,lit(K.c[1],.3));pop()}}q=[x,y]}
    push(k[0],k[1],i===1?1.02:.94,1,rot);const[a,b,c]=K.c.map(v=>lit(v,.3));if(i===2){tri(0,-44,0,30,-66,26,1,a);tri(0,-44,0,30,66,26,1,b);tri(0,-18,-22,44,22,44,1,c)}else{tri(0,-54,-38,-6,0,-6,.8,a);tri(0,-54,38,-6,0,-6,.8,b);tri(-38,-6,0,-6,0,54,.8,c);tri(38,-6,0,-6,0,54,.8,a)}cap(0,-54,1,0,52,1,pure(S.fg),.4);if(i<2)cap(-37,-6,1,37,-6,1,pure(S.fg),.4);pop();
    if(abs(vX)>70)every('kite'+i,floor(t*.62/PI*(1+.14*i)+i*.3),()=>emit('flutter',pan(k[0]),1));every('kid'+i,floor((t+i*3.1)/7),()=>emit('whoop',pan(X),i))})}}],
 /* summer, sunrise: a whale */
 ()=>[gulls(3),{z:3.3,cut:636,draw(t,e){const per=9.5,u=((e-1.5)%per+per)%per,X=1010,Y=636,s=PX/64,go=e>1.5,k=floor((e-1.5)/per);if(!go)return;every('whale',k,()=>emit('breach',pan(X),1));
   const N=16,GL=17.5,dk=lit('#35506a',.55),bl=lit('#dfe6e4',.5);if(u>=3.1)return;const v=u/3.1,th=mx(1.28,-.62,ss(.12,1,v)),bend=mx(-.012,.062,ss(.2,.75,v)),nose=[X-42+v*150,Y+34-262*sin(PI*cl(v*1.02))**.82],pts=[nose];for(let i=0,A0=th;i<N;i++){pts.push([pts[i][0]-cos(A0)*GL,pts[i][1]+sin(A0)*GL]);A0+=bend}
   const wR=i=>[5,17,26,32,36,38,38,36,33,29,25,20.5,16,12,9,6.5,5][i],nr=i=>{const a=pts[max(0,i-1)],b=pts[min(N,i+1)],l=hypot(b[0]-a[0],b[1]-a[1])||1;return[(b[1]-a[1])/l,-(b[0]-a[0])/l]};
   // belly side is the one away from the back; the long fins are thrown wide
   const fin=(i,sd,ln,k)=>{const q=nr(i),p=pts[i],A1=atan2(q[1],q[0])*1+(sd>0?.55:-.5)+.22*sin(u*2.6),o=[p[0]+q[0]*sd*wR(i)*.55,p[1]+q[1]*sd*wR(i)*.55],e=[o[0]+cos(A1)*sd*ln*.6,o[1]+sin(A1)*sd*ln*.6],f=[e[0]+cos(A1+.45)*sd*ln*.45,e[1]+sin(A1+.45)*sd*ln*.45];cap(...o,11,...e,9.5,k);cap(...e,9.5,...f,3,k)};
   fin(5,1,104,mix3(dk,pure(S.fg),.2));for(let i=0;i<N;i++)cap(...pts[i],wR(i),...pts[i+1],wR(i+1),dk);
   for(let i=0;i<9;i++){const a=nr(i),b=nr(i+1),q=wR(i)*.44,r=wR(i+1)*.44,k=1-i/11;cap(pts[i][0]+a[0]*q,pts[i][1]+a[1]*q,wR(i)*.55*k,pts[i+1][0]+b[0]*r,pts[i+1][1]+b[1]*r,wR(i+1)*.55*(1-(i+1)/11),bl)}
   for(let j=0;j<5;j++)for(let i=1;i<7;i++){const a=nr(i),b=nr(i+1),q=wR(i)*(.2+j*.17),r=wR(i+1)*(.2+j*.17);cap(pts[i][0]+a[0]*q,pts[i][1]+a[1]*q,.9,pts[i+1][0]+b[0]*r,pts[i+1][1]+b[1]*r,.9,dk,.5)}
   {const q=nr(2),r=nr(4);disc(pts[2][0]-q[0]*3,pts[2][1]-q[1]*3,2.3,pure(S.fg));disc(pts[2][0]-q[0]*3+.8,pts[2][1]-q[1]*3-.8,.8,[1,1,1]);const f=pts[10],w=nr(10);tri(f[0]-w[0]*22,f[1]-w[1]*22,pts[11][0]-w[0]*34,pts[11][1]-w[1]*34,pts[12][0]-w[0]*12,pts[12][1]-w[1]*12,2,dk)}
   fin(5,1,92,mix3(dk,bl,.45));
   {const f=nr(N-1),tp=pts[N],d=[pts[N][0]-pts[N-1][0],pts[N][1]-pts[N-1][1]],l=hypot(...d)||1;for(const g of[-1,1])tri(tp[0]-d[0]/l*4,tp[1]-d[1]/l*4,tp[0]+d[0]/l*24+f[0]*g*52,tp[1]+d[1]/l*24+f[1]*g*52,tp[0]+d[0]/l*14,tp[1]+d[1]/l*14,3.5,dk)}
   // water pouring off
   for(let i=0;i<40;i++){const k=floor(h1(i,4)*N),q=h1(i,floor(t*9)),p=pts[k];if(p[1]<Y-6)spark(p[0]+(h1(i,6)-.5)*wR(k)*1.8,p[1]+q*70+wR(k)*.6,.004+.004*h1(i,7),0,pure(S.foam),.8*(1-q))}}},
  {z:3.35,draw(t,e){const per=9.5,u=((e-1.5)%per+per)%per,X=1010,Y=637,s=PX/64,c=pure(S.foam);if(e<1.5)return;every('fall',floor((e-1.5-2.1)/per),()=>e>4&&emit('crash',pan(X),1));splash(X-55,Y,s,u-.1,mobile?50:80,c,3,8,3.4);splash(X+70,Y,s,u-2.05,mobile?80:150,c,9,13,6);splash(X+20,Y,s,u-2.35,mobile?50:90,c,19,8,8);foam(X-50,Y+2,70*cl(u*1.4,.2,1.5),cl(1.5-u*.4)*cl(u*6));if(u>2)foam(X+50,Y+3,150*cl((u-2)*.9,.2,1.5),cl(2.2-(u-2)*.4))}}],
 /* summer, midday: a ball game in the water */
 ()=>[gulls(5),{z:4.2,draw(t,e){const T1=1.28,k=floor(e/T1),u=e/T1-k,A=seq[k%400],B=seq[(k+1)%400],Z=seq[(k+2)%400],wob=i=>[BALL[i][0]+.25*sin(t*.5+i*2),BALL[i][1]+.3*cos(t*.4+i)],a=wob(A),b=wob(B),up=1.35+(1.5+.8*h1(k,5))*4*u*(1-u),x=mx(a[0],b[0],u),f=mx(a[1],b[1],u);every('hit',k,()=>{emit('hit',pan(on(...a)[0]),1);if(k%5===4)emit('laugh',pan(on(...a)[0]),k)});
   const LK=[{top:'#e2574c',bot:'#e2574c',hair:'#4a2a1e',skin:'#dba27c',style:'pony',h:1.68},{top:'#c98a62',bot:'#f2b632',hair:'#231a1a',skin:'#c98a62',style:'short',h:1.8},{top:'#e6b08c',bot:'#2f6fae',hair:'#c98f4a',skin:'#e6b08c',style:'short',h:1.78},{top:'#7a4cc0',bot:'#7a4cc0',hair:'#2a1c1c',skin:'#a86c48',style:'bun',h:1.66}];
   [3,2,0,1].forEach(i=>{const[wx,wf]=wob(i),[X,Y,s]=on(wx,wf),L=LK[i],hit=max(i===A?1-u*3.2:0,i===B?ss(.45,1,u):0),jump=i===B?.3*Math.pow(max(0,sin((u-.62)/.38*PI*.5)),2)*(u>.62?1:0):i===A?.3*max(0,1-u*2.6):0,side=(x-wx)>0?1:-1,wy=.86+.05*sin(t*1.3+i*2)-jump,re=PI-.35;
    const ar=hit>.02?[[mx(1,re,hit),mx(.9,.25,hit)],[mx(1,re-.1,hit),mx(.9,.2,hit)]]:[[1.05+.25*sin(t*2.2+i),.7],[1.05+.25*sin(t*2.2+i+1),.7]];cap(X-.55*s,Y+6,2,X+.55*s,Y+6,2,pure(S.sea[2]),.4);person({X,Y:Y+wy*s,s,h:L.h,dir:side,wide:.85,legs:[[.1,.2],[-.1,.2]],arms:ar,lean:.08*sin(t*.9+i),nod:0,wet:(wy)/L.h,...L,shorts:1,bare:i===1||i===2?2:2});
    const wc=mix3(pure(S.sea[1]),pure(S.sea[2]),cl((Y-690)/190));quad([X-.24*s,Y+3],[X+.24*s,Y+3],[X+.2*s,Y+.22*s],[X-.2*s,Y+.22*s],3,wc);cap(X-.42*s,Y+1,2.2,X+.42*s,Y+1,2.2,pure(S.foam),.85);cap(X-.62*s-6*sin(t+i),Y+5,1.3,X+.6*s,Y+5,1.3,pure(S.foam),.5);if(i===A&&k%2===0)splash(X,Y,s,u*T1,16,pure(S.foam),k%50,2.6,1.6)});
   const[X,Y]=on(x,f,up),s=PX/hypot(x,f),r=.2*s,ro=t*5;cap(on(x,f)[0]-r,on(x,f)[1],1.6,on(x,f)[0]+r,on(x,f)[1],1.6,pure(S.sea[2]),.5);disc(X,Y,r,lit('#fff6e2'));for(let i=0;i<3;i++){const g=ro+i*2.094;tri(X,Y,X+cos(g)*r*.86,Y+sin(g)*r*.86,X+cos(g+.95)*r*.86,Y+sin(g+.95)*r*.86,r*.1,lit(['#ef6f51','#2f8f9c','#ffce54'][i]))}disc(X-r*.35,Y-r*.4,r*.2,[1,1,1],.6)}},
  {z:3.9,draw(t){const X=640+40*sin(t*.07),Y=716+4*sin(t*.9),s=58,r=.1*sin(t*.7);push(X,Y,s,1,r);cap(-.62,.05,.2,.62,.05,.2,lit('#ff8fb0'));cap(-.6,-.02,.09,.6,-.02,.09,lit('#ffd0de'));cap(-.35,-.12,.13,.12,-.2,.13,lit('#d99a72'));cap(.12,-.2,.07,.72,-.08,.05,lit('#d99a72'));cap(.72,-.08,.05,.98,.02,.04,lit('#d99a72'));cap(-.2,-.17,.14,.16,-.18,.12,lit('#2f8f9c'));disc(-.56,-.24,.13,lit('#3a2420'));cap(-.7,-.38,.05,-.44,-.4,.05,lit('#ffe08a'));cap(-.62,-.42,.09,-.52,-.42,.09,lit('#ffe08a'));pop();cap(X-52,Y+14,1.8,X+54,Y+14,1.8,pure(S.foam),.7)}}],
 /* summer, sunset: a fire, a guitar and paper lanterns */
 ()=>[gulls(2),{z:2.8,draw(t,e){for(const i of LAN){const L=46,u=((e+hr(i,1,0,L)*(i<8?.35:1))%L)/L,x0=hr(i,2,560,1330),x=x0+60*sin(u*5+i)+u*70*hr(i,3,-1,1),y=600-u*hr(i,4,430,560),s=hr(i,5,9,17)*(1-u*.45),f=cl(u*9)*cl((1-u)*5),fl=.86+.14*sin(t*7+i*3);if(f<=0)continue;spark(x,y,s*.0062,1,[1,.55,.2],.65*f*fl);push(x,y,s,1,.1*sin(t*.8+i));quad([-.62,-.85],[.62,-.85],[.46,.75],[-.46,.75],.16,[1,.62,.27],f);quad([-.42,-.2],[.42,-.2],[.36,.72],[-.36,.72],.1,[1,.86,.52],f*fl);cap(-.44,.86,.07,.44,.86,.07,[.45,.16,.12],f);pop();if(y>470)spark(x,1204-y,s*.004,1,[1,.55,.2],.25*f)}}},
  {z:5.45,draw(t,e){const s=236,Y=1030,fl=.5+.5*sin(t*11)*sin(t*7.3),strum=sin(t*7.4),warm=(X,g)=>{};
   shade(845,Y+3,.4*s);const A=person({X:850,Y,s,h:1.74,dir:1,wide:.1,...SIT,arms:[[.62+.05*strum,1.25+.34*strum],[1.2,.62]],lean:.12+.02*sin(t*1.85),nod:.16+.05*sin(t*1.85),top:'#c9583c',bot:'#33405e',hair:'#2a1a1a',boots:1,noRim:1});
   {const h=A.hip;push(h[0]+.17*s,h[1]-.36*s,s,1,-.4);const w=lit('#c07a3c',.35),d=lit('#3a1c18',.6);cap(-.17,.02,.135,-.12,.01,.13,w);cap(.02,0,.105,.03,0,.105,w);disc(-.035,.005,.042,d);cap(.08,-.01,.024,.52,-.03,.02,d);cap(.52,-.03,.03,.6,-.035,.026,d);cap(-.2,.005,.004,.55,-.03,.004,lit('#ffe6b0',.2),.8);pop();const H=A.hands[0];cap(A.neck[0]+4,A.neck[1]+10,.03*s,H[0]-10,H[1]-20,.028*s,lit('#c9583c'));disc(H[0],H[1],.036*s,lit('#d99a72'))}
   shade(1232,Y+3,.4*s);const B=person({X:1236,Y,s,h:1.66,dir:-1,wide:.1,...SIT,arms:[[1.15+.03*sin(t*.8),.42],[.9,.6]],lean:.1+.025*sin(t*.9),nod:-.05,top:'#f0c46a',bot:'#6a3a5a',hair:'#5a2c1c',style:'long',boots:1,noRim:1});{const H=B.hands[0],q=[H[0]-.62*s,H[1]-.02*s+4*sin(t*.8)];cap(H[0]+20,H[1]+2,2.4,q[0],q[1],1.8,lit('#4a2a20'));cap(q[0]-5,q[1],8,q[0]+7,q[1],8,mix3(lit('#fff3e0',.1),[1,.75,.4],.3))}
   every('strum',floor(t*7.4/TAU/2),()=>emit('strum',-.2,floor(t*7.4/TAU/2)))}}],
 /* autumn, sunrise: starlings in one great moving cloud, and a stag */
 ()=>{const N=mobile?170:300,B=Array.from({length:N},(_,i)=>{const a=h1(i,1)*TAU,z=h1(i,2)*2-1,r=Math.cbrt(h1(i,3)),q=sqrt(1-z*z);return[cos(a)*q*r,sin(a)*q*r,z*r,h1(i,4)]});
  return[{z:2.7,draw(t,e){const cx=760+300*sin(t*.17)+70*sin(t*.41),cy=250+66*sin(t*.23+1),c=lit('#241a26',1),sp=1+.25*sin(t*.37),tw=t*.55;for(let i=0;i<N;i++){const b=B[i],lag=b[0]*.9,k=1+.35*sin(t*.8+b[0]*3+b[2]*2),st1=1+.55*sin(tw*.7+lag);let x=b[0]*215*sp*st1,y=(b[1]*62*k+46*sin(b[0]*2.6+t*.9))*(1.2-.3*st1),z=b[2];const X=cx+x+z*50*sin(t*.6+b[0]),Y=cy+y-z*26*cos(t*.5+b[1]*2)+20*sin(t*.35+b[0]*2),s=(2.9+1.8*(z*.5+.5))*(mobile?1.2:1),f=sin(t*(38+9*b[3])+i),d=.35*cos(t*.17)+.3*sin(b[0]*2+t*.9);tri(X,Y,X-s*1.7,Y-f*s*.95-d*s,X+s*.2,Y+s*.42,.35,c,.92);tri(X,Y,X+s*1.7,Y-f*s*.95+d*s,X-s*.2,Y+s*.42,.35,c,.92)}every('murmur',floor(t*.17/PI*2),()=>emit('murmur',pan(cx),1))}},
  {z:4.6,draw(t,e){const g=ss(-.1,.5,sin(e*.33-1.1));shade(1078,872,92);beast({kind:'stag',X:1075,Y:872,s:186,dir:1,graze:g,look:.12*sin(t*.6)*(1-g),t,c:'#8a5232'});const g2=ss(-.2,.5,sin(e*.41+1.9));shade(1236,846,52);beast({X:1236,Y:846,s:118,dir:-1,graze:g2*.95,t,c:'#a5683e',kind:'doe'});every('stag',floor((e+4)/13),()=>e>5&&emit('stag',.2,1))}}]},
 /* autumn, midday: a storm comes in over the sea */
 ()=>{let fl=[];return[{z:2.62,draw(t,e){const o={kind:'goose',span:1.6,over:lit('#6a5644'),under:lit('#cbbba4'),body:lit('#7a6450'),neck:lit('#1f1a1c'),beak:lit('#1f1a1c'),tip:lit('#3c3028'),sweep:.18,dihedral:.1,droop:-.1};for(let i=0;i<13;i++){const s=i%2?1:-1,k=Math.ceil(i/2),T0=e%46;fly(q=>[-25+q*1.75+sin(q*.5+i)*.3-k*1.75,13.5+sin(q*.35+i*.8)*.4+k*(s>0?1.02:-.62)+q*.02,40+k*s*.5-q*.1],T0,o,2.7+.25*h1(i,3),i*.55+k*.5,.55+.45*glide(t,i,.6))}every('honk',floor(e/3.7),()=>emit('honk',cl(-.8+(e%46)*.04,-1,1),1))}},
  {z:2.35,draw(t,e){const k=floor(e/5.2),u=e-k*5.2-hr(k,1,.4,2.2);every('bolt',k,()=>{});if(u>0&&u<.7){const x0=hr(k,2,720,1010),b=(u<.1?1:u<.17?.25:u<.3?.9:cl((.7-u)*2.2));every('thunder',k,()=>emit('thunder',pan(x0),hr(k,3,.6,1)));let p=[x0,392];for(let i=1;i<=9;i++){const q=[x0+(h1(i,k+5)-.5)*74,392+i*22.6];cap(p[0],p[1],3.4-i*.2,q[0],q[1],3.2-i*.2,[1,.97,.86],b);if(i===3||i===5){const w=[q[0]+(h1(i,k+9)-.5)*130,q[1]+58],v=[mx(q[0],w[0],.5)+10,mx(q[1],w[1],.4)];cap(q[0],q[1],1.7,v[0],v[1],1.3,[1,.95,.85],b*.8);cap(v[0],v[1],1.3,w[0],w[1],.6,[1,.95,.85],b*.8)}p=q}spark(x0,450,.62,1,[.85,.88,1],b*.55);spark(x0,600,.5,1,[1,.92,.8],b*.4)}}},
  {z:4.72,draw(t,e){const v=.95,L=8.4,P0=(e*v+2.4)%(L*2),dir=P0<L?1:-1,x=dir>0?-4.2+P0:-4.2+2*L-P0,f=8.9,[X,Y,s]=on(x,f),ph=e*v/1.32*TAU,w=walk(ph);shade(X,Y,.3*s);const gust=.5+.5*sin(t*1.7);
    const o=person({X,Y,s,h:1.68,dir,wide:.12,legs:w.legs,arms:[[1.25,1.35],[w.arms[1][0],.3]],lean:.1+.05*gust,top:'#f2b81f',bot:'#2c4458',boots:1,shoe:'#c43c34',hood:'#f2b81f',dress:1,sway:sin(ph)-gust*dir});const H=o.hands[0];push(H[0],H[1],s,dir,.2+.09*gust*dir);cap(0,.08,.011,0,-.62,.011,lit('#3a2a26'));const c=lit('#d8342e'),c2=lit('#f2664e');{const Q=v=>[sin(v*1.42)*.62,-.44-.5*cos(v*1.42)];for(let i=0;i<12;i++){const a=Q(-1+i/6),b=Q(-1+(i+1)/6),k=floor(i/2)%2?c:c2;tri(0,-.62,a[0],a[1],b[0],b[1],.012,k);if(i%2===0){const d=Q(-1+(i+2)/6);tri(0,-.62,a[0],a[1],d[0],d[1],.012,k)}}}cap(0,-.92,.012,0,-.98,.008,lit('#3a2a26'));pop();
    const dx=dir*(1.05+.35*sin(e*.7)),[Xd,Yd,sd]=on(x+dx,f-.15);shade(Xd,Yd,.3*sd);beast({kind:'dog',X:Xd,Y:Yd,s:.62*sd,dir,p:ph*1.7,gait:.24,c:'#c98a4e',graze:.12+.1*sin(e),wag:t,t});thread(o.hands[1],[Xd-dir*.0*sd+dir*.2*sd,Yd-.52*sd],10,lit('#d8342e'),.8,1.1,8);every('bark',floor((e+3)/8.5),()=>e>4&&emit('bark',pan(Xd),1))}},
  {z:8.5,draw(t,e){const N=mobile?70:130,k=ss(.5,4,e);for(let i=0;i<N*k;i++){const d=hr(i,1,.5,1),x=((h1(i,2)*2900+t*-420*d)%2900+2900)%2900-500,y=((h1(i,3)*1500+t*1500*d)%1500+1500)%1500-160,l=54*d;cap(x,y,.75*d,x-l*.28,y+l,.75*d,pure('#f2f4ee'),.34*d)}}}]},
 /* Halloween */
 ()=>{const N=mobile?18:28;return[{z:6.6,draw(t,e){const o={kind:'bat',span:.74,over:pure('#1a0d20'),under:pure('#3b1c34'),body:pure('#140a1a'),sweep:.3};for(let i=0;i<N;i++){const t0=.15+i*.045,w=hr(i,1,.35,.6)*(i%3?1:-1),A=hr(i,2,3.2,7),z0=hr(i,3,9,19),y0=hr(i,4,2,6.6),ph=hr(i,5,0,TAU);const path=q=>{const u=ss(0,2.6,q-t0),j=.22;return[mx(4.6+.6*sin(i),-1+hr(i,6,-3,3)+A*sin(q*w+ph),u)+j*sin(q*5.3+i*2)*u,mx(1.9+.5*cos(i*2),y0+1.2*sin(q*w*1.9+ph)+j*sin(q*7.1+i),u),mx(10,z0+3.5*cos(q*w+ph),u)]};if(e<t0)continue;fly(path,e,o,7.5+2*h1(i,7),i*1.3,.72+.28*sin(e*2.1+i))}every('bats',floor(e/5),()=>emit('bats',0,e<1?1.6:.8))}},
  {z:4.75,draw(t,e){const v=.72,L=9.6,x0=-4.7+(e*v+1.6)%L,W=[['ghost',0,1.05],['witch',-.95,1.18],['vamp',-1.85,1.28]];W.forEach(([k,dx,h],i)=>{const x=x0+dx,f=8.1+.25*sin(i*2),[X,Y,s]=on(x,f),ph=e*v/.98*TAU+i*2.1,w=walk(ph,1.05);shade(X,Y,.25*s);let H;
     if(k==='ghost'){const c=lit('#fff4e4',.42),H0=h*s,b=abs(sin(ph))*.02*H0,sw=.03*sin(ph)*H0;for(const g of w.legs.map(([a])=>a))cap(X+g*.1*H0,Y-.06*H0,.03*H0,X+g*.2*H0,Y-.01*H0,.026*H0,lit('#3a2a3a'));cap(X,Y-.82*H0-b,.13*H0,X,Y-.5*H0-b,.17*H0,c);quad([X-.16*H0,Y-.55*H0-b],[X+.16*H0,Y-.55*H0-b],[X+.23*H0+sw,Y-.12*H0],[X-.25*H0+sw,Y-.12*H0],.03*H0,c);for(let j=0;j<4;j++)disc(X+(-.2+j*.135)*H0+sw,Y-.11*H0+((j%2)*.02)*H0,.055*H0,c);cap(X+.05*H0,Y-.6*H0-b,.06*H0,X+.27*H0,Y-.56*H0-b,.05*H0,c);disc(X+.05*H0,Y-.84*H0-b,.022*H0,pure(S.fg));disc(X+.11*H0,Y-.84*H0-b,.02*H0,pure(S.fg));H=[X+.3*H0,Y-.55*H0-b]}
     else H=person({X,Y,s,h,kid:1,dir:1,wide:.12,...w,arms:[[.95+.06*sin(ph),.5],w.arms[1]],top:k==='witch'?'#7a3fa0':'#e8e2ea',bot:k==='witch'?'#e07a28':'#2a1c2c',shoe:'#1c1016',hair:k==='witch'?'#c8542a':'#1a1018',style:k==='witch'?'long':'short',witch:k==='witch'?'#33204a':0,dress:k==='witch',cape:k==='vamp'?'#a01c2c':0,flap:.5+.5*sin(t*4),sway:sin(ph)}).hands[0];
     const gl=.8+.2*sin(t*13+i*4),y=H[1]+.17*s+3*sin(ph);cap(H[0],H[1],1.2,H[0],y-.08*s,1.2,pure(S.fg));spark(H[0],y,.13,1,[1,.5,.14],.62*gl);cap(H[0]-.035*s,y,.07*s,H[0]+.035*s,y,.07*s,[.96,.5,.16]);cap(H[0]-.03*s,y-.02*s,.012*s,H[0]-.03*s,y-.015*s,.012*s,[1,.93,.6]);cap(H[0]+.03*s,y-.02*s,.012*s,H[0]+.03*s,y-.015*s,.012*s,[1,.93,.6]);cap(H[0]-.03*s,y+.025*s,.01*s,H[0]+.03*s,y+.025*s,.01*s,[1,.93,.6])});every('trick',floor((e+2)/9),()=>e>2&&emit('giggle',pan(on(x0,8)[0]),1))}}]},
 /* winter, sunrise: the first snow, and a sled */
 ()=>[{z:7.6,draw(t,e){const C=19,u=(e+18.8)%C,P=[[-260,850],[-60,884],[210,962],[400,1040],[560,1078],[760,1066],[980,1052],[1130,1046]],at=v=>{v=cl(v,0,.9999)*(P.length-1);const i=floor(v),f=v-i,g=k=>P[cl(i+k,0,P.length-1)],h=c=>.5*((2*g(0)[c])+(-g(-1)[c]+g(1)[c])*f+(2*g(-1)[c]-5*g(0)[c]+4*g(1)[c]-g(2)[c])*f*f+(-g(-1)[c]+3*g(0)[c]-3*g(1)[c]+g(2)[c])*f*f*f);return[h(0),h(1)]};
   const sld=(X,Y,s,r,dir)=>{push(X,Y,s,dir,r);const R=lit('#c23f38'),W=lit('#c58a52');cap(-.42,-.03,.018,.36,-.03,.018,R);cap(.36,-.03,.018,.5,-.12,.018,R);cap(.5,-.12,.018,.47,-.2,.018,R);for(const o of[-.3,0,.26])cap(o,-.03,.014,o,-.17,.014,lit('#7a4a34'));cap(-.42,-.19,.026,.38,-.19,.026,W);pop()},look={h:1.18,kid:1,top:'#e4572e',bot:'#2c4a7a',boots:1,shoe:'#3a2a2a',hair:'#4a2a1e',beanie:'#2f8f9c',scarf:'#ffd04a',glove:'#ffd04a',t};
   const sz=Y=>PX/(1.7/Math.tan((Y-HZ)/PX));
   if(u<3.6||u>=17){const v=u>=17?0:1-Math.pow(1-u/3.6,1.9),[X,Y]=at(v),[X2,Y2]=at(v+.012),r=u>3.3||u>=17?0:atan2(Y2-Y,X2-X),s=sz(Y),go=u<3.4?1-u/3.6:0;every('sled',floor((e+18.8)/C),()=>0);if(u<1.5)every('slide',floor((e+18.8)/C),()=>emit('sled',-.6,1));shade(X,Y,.45*s,.2);sld(X,Y,s,r,1);person({X:X-.08*s,Y:Y-.18*s,s,...look,rot:r*.8,dir:1,wide:.1,legs:[[1.5,.35],[1.42,.3]],hipY:.05,flat:1,lean:-.28+.2*(1-go),arms:u>1.1&&u<3.3?[[2.5+.2*sin(t*12),.2],[2.3+.2*sin(t*11),.2]]:[[1.15,.4],[1,.4]],flow:go*1.4});
     if(u<3.3)for(let i=0;i<46;i++){const a=h1(i,floor(t*14)),b=h1(i,floor(t*14)+3);spark(X-.5*s*cos(r)-a*110*go,Y-b*46*go-3,.006+.012*h1(i,2)*go,0,[1,1,1],.85*go*(1-a*.8))}}
   else{const up=u<5?0:(u-5)/12,back=1-up,[X,Y]=at(back),[X2,Y2]=at(cl(back+.035)),s=sz(Y),ph=u*5.4,w=u<5?{legs:[[.05,0],[-.05,0]],arms:[[2.7+.25*sin(t*9),.2],[2.7+.25*sin(t*9+2),.2]],lean:0}:walk(ph,1.1),sl=[cl(X+.95*s,-400,1240),0];if(u<5){sld(X,Y,s,0,1);shade(X,Y,.4*s,.2);person({X:X-.62*s,Y:Y+4,s,...look,dir:1,wide:.7,...w,hop:.05*abs(sin(t*7))})}else{const q=at(cl(back+.95*s/1390)),q2=at(cl(back+.95*s/1390+.02));sl[0]=X+.95*s;sl[1]=X+.95*s>1130?1046:q[1];sld(sl[0],sl[1],s,sl[0]>1130?0:-atan2(q2[1]-q[1],q2[0]-q[0])*-1,-1);shade(X,Y,.22*s,.2);const o=person({X,Y,s,...look,dir:-1,wide:.12,...w,lean:.17,arms:[w.arms[0],[-.6,.15]],flow:.4});thread(o.hands[1],[sl[0]-.48*s,sl[1]-.2*s],8,lit('#5a3a2a'),.9,1.4,8);every('step',floor(ph/PI),()=>emit('step',pan(X),1))}}}}],
 /* Christmas: skaters on the frozen bay */
 ()=>[{z:4.1,draw(t,e){const LK=[{top:'#d8342e',bot:'#2c3a5a',scarf:'#ffffff',beanie:0,santa:1,h:1.72,r:[3.1,1.5,.3,13.6],w:.44},{top:'#2f8f6a',bot:'#4a3040',scarf:'#ffd04a',beanie:'#d8342e',h:1.2,kid:1,r:[2.5,.9,2.6,11.6],w:.6},{top:'#6a4cb0',bot:'#6a4cb0',dress:1,scarf:'#ffb0c8',beanie:'#ffffff',h:1.64,r:[.7,.3,4,14.6],w:.2,spin:1}],q=LK.map((L,i)=>{const a=t*L.w*(i%2?-1:1)+L.r[2],x=-.45+L.r[0]*sin(a),f=L.r[3]+L.r[1]*sin(a*2);return{L,i,a,x,f}}).sort((a,b)=>b.f-a.f);
   for(const{L,i,a,x,f}of q){const[X,Y,s]=on(x,f),vx=cos(a)*(i%2?-1:1),dir=vx>0?1:-1,c={...L,boots:1,shoe:'#e8edf2',hair:i===2?'#6a3420':'#2a1c1c',style:i===2?'long':'short',glove:'#ffffff',t};cap(X-.35*s,Y+3,2.4,X+.35*s,Y+3,2.4,pure(S.near),.28);
    if(L.spin&&sin(t*.45)>-.1){const sp=cos(t*7.5),k=ss(-.1,.2,sin(t*.45));person({X,Y,s,...c,dir:sp>0?1:-1,wide:abs(sin(t*7.5)),legs:[[0,0],[.5*k,1.1*k]],arms:[[2.7*k+.4,.25],[2.7*k+.4,.25]],lean:0,flow:1,sway:sin(t*7.5)});every('spin',floor(t*.45/TAU),()=>emit('spin',pan(X),1));for(let j=0;j<8;j++)spark(X+cos(t*7+j)*.3*s,Y-2-h1(j,floor(t*9))*8,.004,0,[1,1,1],.8*k)}
    else{const ph=t*3.1+i*2,l=sin(ph),sm=ss(.1,.5,abs(vx));person({X,Y,s,...c,dir,wide:.14+.5*(1-sm),legs:l>0?[[.35,.55],[-.75*l,.12]]:[[.75*l,.12],[.35,.55]],arms:[[-.9*l,.5],[.9*l,.5]],lean:.36*sm,nod:-.2,flow:1});every('skate'+i,floor(ph/PI),()=>emit('skate',pan(X),1));if(abs(l)>.7)for(let j=0;j<5;j++)spark(X-dir*(.3+.25*h1(j,floor(t*12)))*s,Y-h1(j,floor(t*12)+2)*10,.004,0,[1,1,1],.8)}}}}],
 /* New Year's Eve */
 ()=>{const W=[[-1.75,9.1,1.8,'#26304e','#d8342e',1],[-1.05,8.9,1.66,'#7a2c3e','#ffd04a',0],[-.42,8.7,1.16,'#c8622c','#2f8f9c',1],[.2,9,1.74,'#2c4a44','#e8e2d8',0]];return[{z:4.85,draw(t,e){W.forEach(([x,f,h,top,bean,sp],i)=>{const[X,Y,s]=on(x,f),j=max(0,sin(t*2.1+i*1.9))**6,cheer=ss(.2,.7,sin(t*.6+i*1.3)),kid=h<1.3;shade(X,Y,.26*s,.3);const wv=.22*sin(t*(sp?9:4)+i),P=person({X,Y,s,h,kid,dir:1,wide:1,back:1,legs:[[.03,0],[-.03,0]],splay:.12,arms:[[mx(.35,2.75+wv,sp?1:cheer),mx(.3,.2,cheer)],[mx(.3,2.7-wv,cheer),.25]],hop:.07*j,top,bot:'#1e2238',hair:'#2a1a1c',beanie:bean,scarf:0,boots:1,glove:bean,nod:0});
     if(sp){const H=P.hands[0],Q=[H[0]+wv*30+6,H[1]-.26*s];cap(H[0],H[1],1.3,Q[0],Q[1],1.1,pure('#8a90a8'));spark(...Q,.11,1,[1,.78,.42],.7);const n1=mobile?18:30;for(let k=0;k<n1;k++){const q=floor(t*18+k*.37),a=h1(k,q)*TAU,r=(.3+.7*h1(k,q+7))*36;cap(Q[0]+cos(a)*r*.45,Q[1]+sin(a)*r*.45,.55,Q[0]+cos(a)*r,Q[1]+sin(a)*r,.4,[1,.9,.62],.85);if(k%4===0)spark(Q[0]+cos(a)*r,Q[1]+sin(a)*r,.005,0,[1,.97,.85],1)}every('spk'+i,floor(t*2.5),()=>emit('sparkler',pan(X),1))}})}}]},
 ];
 return{buf,get n(){return n},reset(){n=0},balloonAt,
  // the living things of scene i, as extra layers for the renderer
  cast(i){memo={};S=SCENES[i];for(const k in once)delete once[k];return ACTS[i]().map(a=>({z:a.z,cut:a.cut??1e5,act:a.draw}))},
  use(i){if(S!==SCENES[i]){S=SCENES[i];memo={}}}}}
