// The two paper puppets: stiff card pieces on brass pins, a cape of overlapping strips, a folded axe.
import{RAD}from'../../body.js';import{TAU,lerp,cl,smooth,hex,mix,spl,fill,cut,limb,leaf,star,disc,punch}from'./cut.js';
const GOLD='#ffd98a',M=250; // pieces are drawn at 250 units per metre
export const COL={blue:{d:'#15307e',m:'#1f4cab',l:'#3f82d6',p:'#8cc4ea',k:'#0c1a4c'},red:{d:'#7a1226',m:'#b92334',l:'#e04c3a',p:'#f79a6b',k:'#4a0a1c'}};
const rot=(p,a,o=[0,0])=>{const c=Math.cos(a),s=Math.sin(a);return p.map(q=>{const x=q[0]-o[0],y=q[1]-o[1];return[x*c-y*s,x*s+y*c,...q.slice(2)]})};
const LEN=[1.24,1.2,1.1,.98,.84,.7],WID=[31,36,37,36,33,29],SG=5;
// what is punched out of the capes: blue has the night, red has suns
const cutouts={blue:{big:g=>{g.beginPath();g.arc(0,0,17,.5,5.2);g.arc(7,-2,12.6,4.95,.75,true);g.closePath();g.fill()},mid:g=>{g.lineCap='round';for(let i=0;i<3;i++){g.lineWidth=3.2-i*.4;g.beginPath();g.arc(0,8,20-i*6.6,Math.PI*1.08,Math.PI*1.92);g.stroke()}},dot:g=>star(g,0,0,7.5,4,.32)},
 red:{big:g=>{disc(g,0,0,8);for(let i=0;i<12;i++){const a=i*TAU/12;leaf(g,Math.cos(a)*10.5,Math.sin(a)*10.5,a,i%2?8:12,3.6)}},mid:g=>{disc(g,0,0,5);for(let i=0;i<8;i++){const a=.3+i*TAU/8;leaf(g,Math.cos(a)*7,Math.sin(a)*7,a,i%2?5:8,2.8)}},dot:g=>{g.beginPath();g.ellipse(0,0,5,2.8,.6,0,TAU);g.fill()}}};
const MOT={blue:[[[.62,'big',0,1],[.36,'dot',0,1],[.8,'dot',0,1]],[[.44,'dot',0,1.1],[.74,'mid',0,.95]],[[.56,'big',0,1.3],[.8,'dot',0,1]],[[.5,'dot',0,.8],[.7,'mid',0,1]],[[.66,'mid',0,1],[.45,'dot',0,.7]],[[.64,'dot',0,1]]],red:[[[.6,'big',0,1.05],[.38,'dot',0,1]],[[.42,'mid',0,1],[.68,'big',0,1.15]],[[.56,'big',0,1.25],[.8,'dot',0,1]],[[.46,'dot',0,1],[.68,'mid',0,1.05]],[[.64,'big',0,.8]],[[.62,'mid',0,.9]]]};
export function make(A,side){const B=side=='blue',C=COL[side],K={C},st={ga:.6};
 const T=p=>rot(p,-18*RAD,[605,580]),N=p=>rot(p,-18*RAD,[647,449]),H=p=>rot(p,-10.8*RAD);
 for(const[n,c,band]of[['N',C.m,1],['F',C.d,.8]]){const dk=n=='N'?C.d:C.k;
  K['thigh'+n]=A.piece([-28,-28,142,28],[[g=>limb(g,[[0,0,25],[60,0,23.5],[120,0,19]]),c,st]]);
  K['shin'+n]=A.piece([-20,-21,134,21],[[g=>limb(g,[[0,0,19],[54,0,17],[117,0,11]]),c,st],[g=>{g.lineCap='butt';g.lineWidth=4.5;for(const t of[.42,.56,.7,.84]){const q=17.6-7*t;g.beginPath();g.moveTo(t*120-1,-q);g.lineTo(t*120+3,q);g.stroke()}},n=='N'?C.p:mix(C.p,C.d,.35),{lift:1.2,sh:.3}]]);
  const bt=rot([[-13,-16],[-13,-16],[12,-20],[14,-4],[43,2],[59,11],[60,18],[55,20],[31,20],[-15,20],[-17,0]],-17.5*RAD);K['boot'+n]=A.piece([-22,-24,66,24],[[g=>cut(g,bt),dk,st],[g=>{const l=rot([[-15,16.5,1.6],[20,17,1.6],[56,16.6,1.4]],-17.5*RAD);limb(g,l)},mix(dk,C.p,.4),{sh:0,edge:0}]]);
  K['arm'+n]=A.piece([-21,-21,93,21],[[g=>limb(g,[[0,0,19],[45,0,18],[75,0,16]]),n=='N'?C.l:C.d,st]]);
  K['fore'+n]=A.piece([-17,-18,78,18],[[g=>limb(g,[[0,0,16],[29,0,14],[56,0,11],[66,0,9.5]]),n=='N'?C.l:C.d,st],[g=>limb(g,[[24,0,15.5],[54,0,12.5]]),n=='N'?C.d:C.k,{lift:2.5}],[g=>{star(g,31,0,5.5,4,.4);star(g,46,0,5.5,4,.4)},GOLD,{lift:.8,sh:.3,edge:0}]])}
 K.body=A.piece([-52,-150,56,28],[[g=>cut(g,T([[628,440],[628,440],[668,444],[681,488],[655,540],[654,580],[650,592],[610,600],[566,590],[562,566],[584,506]])),C.l,{...st,grad:{v:[0,-140,0,30],c:[C.l,mix(C.l,C.m,.75)]}}],
  [g=>{limb(g,T([[566,561,8],[608,573,9],[656,567,8]]));const q=T([[612,574]])[0];disc(g,...q,13);punch(g,g=>star(g,...q,8.5,B?4:6,B?.4:.5))},GOLD,{lift:2.5,sh:.5}]]);
 K.petal=A.piece([-24,-8,24,70],[[g=>cut(g,[[-20,-6],[-20,-6],[20,-6],[20,-6],[20,28],[1,67],[1,67],[-19,30]]),C.m,{...st,grad:{v:[0,-8,0,70],c:[C.l,C.m]}}],[g=>leaf(g,0,12,1.57,25,5.5),C.p,{lift:1.2,sh:.3}]],{blur:5});
 const face=H([...spl([[4,-27],[18,-24],[24,-13],[23,-6]]),...spl([[24,-4],[33,8],[32,12],[26,12]]),...spl([[29,16],[27,19],[29,22],[26,24],[26,31],[17,36],[4,30],[-4,14],[-4,-10]])]);
 for(const shut of[0,1])K['hood'+shut]=A.piece([-60,-52,42,66],[[g=>cut(g,H([[12,-34],[-16,-34],[-32,-6],[-26,26],[2,40],[20,34],[26,0]])),C.k,{lift:4}],[g=>fill(g,face),'#ffe9c4',{lift:2,sh:.4,edge:.5}],
  [g=>{if(shut){const q=H([[7,0,1.2],[14,3,1.6],[21,0,1]]);limb(g,q);fill(g,H([[5,-7],[22,-10],[22,-13],[8,-12]]))}else{leaf(g,...H([[9,-3]])[0],-.11,13,3.6);fill(g,H([[5,-11],[22,-7],[22,-9.8],[8,-15.5]]))}},C.k,{lift:.6,sh:.2,edge:0}],
  [g=>{cut(g,H([[24,-33],[24,-33],[6,-46],[-20,-46],[-41,-33],[-46,-12],[-42,14],[-46,44],[-46,44],[-8,60],[30,52],[30,52],[18,38],[2,24],[-8,2],[-2,-18],[10,-27]]));punch(g,g=>{for(const[x,y,a]of[[-6,-34,-2.9],[-22,-26,-2.5],[-30,-10,-2],[-28,8,-1.6],[-22,26,-1.2]])leaf(g,...H([[x,y]])[0],a-.19,11,3)})},C.l,{...st,lift:6,grad:{v:[0,-46,0,60],c:[mix(C.l,C.p,.3),C.m]}}]]);
 K.tip=A.piece([-62,-26,30,34],[[g=>cut(g,[[18,-22],[-14,-15],[-54,-17],[-54,-17],[-26,6],[-10,28],[22,26]]),C.l,{...st,grad:{v:[-54,0,10,0],c:[mix(C.l,C.p,.3),C.m]}}]]);
 K.capelet=A.piece([-66,-34,62,72],[[g=>{cut(g,N(B?[[626,428],[626,428],[662,432],[694,452],[694,452],[690,476],[678,472],[672,492],[658,484],[646,502],[634,488],[616,498],[610,480],[592,480],[592,480],[606,450]]:[[622,428],[622,428],[658,430],[690,450],[690,450],[686,474],[674,470],[668,490],[654,482],[642,500],[630,486],[612,496],[606,478],[588,478],[588,478],[602,448]]));punch(g,g=>{for(const[x,y]of[[620,474],[638,476],[656,472],[674,462]])leaf(g,...N([[x,y-14]])[0],1.57-.31,16,4.5)})},C.m,{...st,lift:5}],
  [g=>{const q=N([[664,441]])[0];disc(g,...q,8.5);punch(g,g=>star(g,...q,5.4,B?4:6,.42))},GOLD,{lift:2,sh:.45}]]);
 K.hand=A.piece([-15,-13,15,13],[[g=>{g.beginPath();g.roundRect(-13,-11,26,22,8);g.fill()},'#ffe3b8',{edge:.6}],[g=>{g.lineWidth=1.6;for(const u of[-6,0,6]){g.beginPath();g.moveTo(u,-1);g.lineTo(u,9);g.stroke()}},'#b8754e',{sh:0,edge:0}]],{blur:4});
 {const e=289,Q=[[e-47,-4],[e-34,-9.5],[e,0],[e-34,9.5],[e-47,4]],L=[[e-80,4],[e-56,4],[e-52,14],[e-40,27],[e-18,36],...spl([[e-18,36],[e-30,47],[e-52,54],[e-78,54],[e-100,46],[e-116,33]]),[e-94,27],[e-83,15]],J=[[e-76,-4],[e-60,-4],[e-58,-16],[e-46,-38],[e-70,-20]],rg=spl([[e-18,36],[e-42,41],[e-68,42],[e-92,38],[e-116,33]]),F={sh:0,edge:0};
  K.axe=A.piece([-6,-42,294,60],[[g=>fill(g,[[-4,-5],[e-46,-4.4],[e-46,4.4],[-4,5]]),'#f7dca0',{edge:.6}],[g=>fill(g,[[-4,.4],[e-46,.4],[e-46,4.4],[-4,5]]),'#c98d4c',F],[g=>{for(const u of[4,e-108,e-60])fill(g,[[u,-6.8],[u+9,-6.8],[u+9,6.8],[u,6.8]])},C.k,{lift:1.5,sh:.4}],[g=>{fill(g,Q);fill(g,L);fill(g,J)},'#fff6df',{lift:4,sh:.5,edge:.8}],
   [g=>{fill(g,[[e-47,0],[e,0],[e-34,9.5],[e-47,4]]);fill(g,[[e-68,4],[e-56,4],[e-52,14],[e-40,27],[e-18,36],...rg.filter(q=>q[0]>e-68)]);fill(g,[[e-76,-4],[e-68,-4],[e-46,-38],[e-70,-20]])},C.p,F],[g=>fill(g,[[e-68,4],[e-80,4],[e-83,15],[e-94,27],[e-116,33],...rg.slice().reverse().filter(q=>q[0]<e-68)]),mix(C.l,C.p,.35),F]])}
 K.pin=A.piece([-7,-7,7,7],[[g=>disc(g,0,0,5.6),'#d9a441',{edge:.9,ga:.2}],[g=>disc(g,-1,-1.2,3.3),'#ffe39a',{sh:0,edge:0,ga:.1}],[g=>fill(g,[[-3.4,-.7],[3.4,.3],[3.4,1.3],[-3.4,.3]]),'#8a5a1c',{sh:0,edge:0,ga:0}]],{blur:2.5,rim:'#fff3cf'});
 // the strips of the cape, cut flat; they are bent while they are drawn
 const pap=[C.l,mix(C.l,C.m,.42),mix(C.l,C.m,.8)];K.strip=LEN.map((l,i)=>{const L=l*M,W=WID[i],n=16,hw=t=>W*(.34+.66*smooth(t/.62)),e=13/16,line=(ins,a=0)=>{const p=[];for(let k=a*n;k<=e*n;k++)p.push([k/n*L,hw(k/n)-ins]);return p},shape=(g,half)=>{const p=line(0),q=e*L,h=hw(e);g.beginPath();if(half)g.moveTo(0,0);else{g.moveTo(0,-hw(0));for(const[x,y]of p)g.lineTo(x,-y);g.quadraticCurveTo(L*.93,-h*.28,L,0)}if(half)g.lineTo(L,0);g.quadraticCurveTo(L*.93,h*.28,q,h);for(const[x,y]of p.reverse())g.lineTo(x,y);g.closePath()};
  const c=pap[i%3==0?0:i%3==1?2:1],F={sh:0,edge:0},lace=g=>{g.setLineDash([7,6.5]);g.lineWidth=2.7;for(const s of[-1,1]){const p=line(8,.375);g.beginPath();p.forEach(([x,y],i)=>g[i?'lineTo':'moveTo'](x,s*y));g.quadraticCurveTo(L*.91,s*W*.2,L-13,0);g.stroke()}g.setLineDash([])},mot=g=>{for(const[t,k,off,s]of MOT[side][i]){g.save();g.translate(t*L,off);g.scale(s,s);cutouts[side][k](g);g.restore()}},holes=g=>{lace(g);mot(g)};
  return A.piece([0,-W,L,W],[[g=>{shape(g);g.fill()},c,{ga:.6,edge:.2,sh:0}],[g=>{shape(g,1);g.fill()},mix(c,B?'#0a0f50':'#4a0024',.2),{ga:.6,...F}],[holes,GOLD,F],[g=>{holes(g);punch(g,g=>{g.translate(-.2,.8);lace(g)});punch(g,g=>{g.translate(-.4,1.7);mot(g)})},'#7a3c22',F],[g=>{shape(g);g.save();g.clip();g.lineWidth=2.6;g.stroke();g.restore()},'#ffeccb',{...F,ga:.2}]],{tents:4,len:L,blur:6})});
 return K}

// ---------------------------------------------------------------- the living puppet
const spring=(o,to,k,c,dt)=>{o.w+=((to-o.a)*k-o.w*c)*dt;o.a+=o.w*dt};
export function puppet(g,A,K,side){let lift=0,inv=0,tb=null,spun=0,tuck=0,axA=null,m=1,ox=0,oy=0,sc=1,P,J,S,on=0,ch,flow=[0,0],v=[0,0],last,hurt=0,lw=1;const tip={a:0,w:0},cap={a:0,w:0},pt=[0,1,2,3].map(()=>({a:0,w:0}));
 // put one piece: px,py design position, (ax,ay) and (bx,by) = where one unit along x and y goes
 const put=(p,px,py,ax,ay,bx,by,lift=4,al=.5)=>{const s=A.c;px=px*m+ox;py=py*m+oy;ax*=m;ay*=m;bx*=m;by*=m;
  if(p.s&&lift){g.globalAlpha=al;g.setTransform(ax,ay,bx,by,px,py+lift*sc*m);g.drawImage(s,p.s[0],p.s[1],p.s[2],p.s[3],p.sx,p.sy,p.sw,p.sh);g.globalAlpha=1}
  if(p.e){g.setTransform(ax,ay,bx,by,px-.55*m,py-1.25*m);g.drawImage(s,p.e[0],p.e[1],p.e[2],p.e[3],p.x,p.y,p.w,p.h)}
  g.setTransform(ax,ay,bx,by,px,py);g.drawImage(s,p.m[0],p.m[1],p.m[2],p.m[3],p.x,p.y,p.w,p.h)};
 // a card between two joints; if it points at us it gets shorter but never vanishes
 const bone=(p,a,b,L,lift,al)=>{let dx=b[0]-a[0],dy=b[1]-a[1];const d=Math.hypot(dx,dy)||1e-3,k=Math.max(d/(L*sc),.42),x=dx/d*sc,y=dy/d*sc,o=(k*L*sc-d)/2;put(p,a[0]-dx/d*o,a[1]-dy/d*o,x*k,y*k,-y,x,lift,al)};
 const pin=a=>put(K.pin,a[0],a[1],sc,0,0,sc,1.5,.6);
 // directions of the torso card on screen: w = how much of its face we see (sign = side it looks to)
 function card(up){const U=[up[0],-up[1]],l=Math.hypot(...U)||1,n=[-U[1]/l,U[0]/l],w=turn;return{x:[n[0]*w,n[1]*w],y:[-U[0]/l*Math.max(l,.45),-U[1]/l*Math.max(l,.45)],w,c:w}}
 function sizes(){return{t:card(J.neck.map((x,i)=>(x-J.pelvis[i])/.55)),h:card(J.up)}}
 // turning round = the card is flipped: a quick half turn as soon as the body has passed square-on, never a mirror image from one frame to the next
 let turn=1,ang=0;function flip(dt){const c=Math.cos(J.q.yaw*RAD),to=(on?c+(ang<Math.PI/2?.02:-.02):c)<0?Math.PI:0;ang=on?ang+cl(to-ang,-dt*24,dt*24):to;turn=Math.cos(ang);if(Math.abs(turn)<.16)turn=turn<0?-.16:.16}
 let Z;
 // a card cannot point at us: when the real axe does (end = 1), the paper one tips up (or down, if it was low) towards the other man, so it always reads as an axe in his hands
 let end=0,axL=1,low=1;function aimAxe(dt){const w=J.weapon,x=(w.tip[0]-w.butt[0])/1.155,y=(w.tip[1]-w.butt[1])/1.155,f=Math.hypot(x,y),o=S.pose[side=='red'?'blue':'red'];if(f>.8||!on)low=y<-.25?-1:1;end=w.flying?0:1-smooth((f-.3)/.35);
  const X=x+end*.6*(o.pelvis[0]<J.pelvis[0]?-1:1),Y=y+end*.6*low,to=Math.atan2(-Y,X),mx=f>.85?9:dt*40;axL=cl(Math.hypot(X,Y),w.flying?.15:.55,1);axA=on&&axA!=null?axA+cl(Math.atan2(Math.sin(to-axA),Math.cos(to-axA)),-mx,mx):to}
 // the far hand stays on the shaft as it is drawn
 const farHand=()=>{const h=at('handF');if(!two()||!end)return h;const o=P(J.weapon.grip),q=.13*axL*S.k.s;return mixp(h,[o[0]-Math.cos(axA)*q,o[1]-Math.sin(axA)*q],end)};
 function move(j,dt){J=j;lift=Math.max(0,.17-j.head[1],.12-j.neck[1]);flip(dt);aimAxe(dt);Z=sizes();const root=[J.neck[0],J.neck[1]+lift],w=Z.t.w;if(!on){last=[...root];v=[0,0];flow=[-w,-1.6];lw=w;ch=LEN.map((L,i)=>[...Array(SG)].map((_,k)=>{const a=(i*.12-.55)*Math.sign(w);return{x:root[0]+Math.sin(a)*L*k/(SG-1),y:root[1]-Math.cos(a)*L*k/(SG-1),vx:0,vy:0}}));on=1}
  let dx=root[0]-last[0],dy=root[1]-last[1];if(Math.hypot(dx,dy)>.6){for(const c of ch)for(const n of c){n.x+=dx;n.y+=dy}dx=dy=0}last=[...root];hurt=Math.max(0,hurt-dt);
  if(dt<1e-4)return;const vx=cl(dx/dt,-9,9),vy=cl(dy/dt,-9,9),f=1-Math.exp(-dt*22),px=v[0],py=v[1];v[0]+=(vx-v[0])*f;v[1]+=(vy-v[1])*f;const axx=(v[0]-px)/dt,ayy=(v[1]-py)/dt;
  // upside down (rolls, the flip) the cape belongs to the body: it stays fanned along his back and turns with him
  const tr=J.neck.map((x,i)=>(x-J.pelvis[i])/.55),tl=Math.hypot(tr[0],tr[1])||1,sw=w<0?-1:1,ta=Math.atan2(tr[1],tr[0]);inv=smooth((.45-tr[1])/.5);tuck=inv>(tuck?.35:.6)?1:0;
  {let da=tb==null?0:Math.atan2(Math.sin(ta-tb),Math.cos(ta-tb));tb=ta;if(Math.abs(da)>1e-3)spun=Math.sign(da);da*=inv;if(Math.abs(da)>1e-4){const c=Math.cos(da),s=Math.sin(da),tn=(o,a,b,x=0,y=0)=>{const X=o[a]-x,Y=o[b]-y;o[a]=x+X*c-Y*s;o[b]=y+X*s+Y*c};tn(flow,0,1);for(const q of ch)for(const p of q){tn(p,'x','y',...root);tn(p,'vx','vy')}}}
  // the cape: every strip aims where the air pushes it, and the strips spread like a hand of cards
  const gust=.75+.35*Math.sin(S.real*1.7+(side=='red'?2:0))+.2*Math.sin(S.real*4.1),spin=cl((w-lw)/dt,-14,14);lw=w;
  const lie=smooth((.62-root[1])/.32)*smooth((.75-Math.abs(Z.t.y[1]))/.4),tfx0=(1-lie)*(-w*(1.75+gust*(S.calm?.3:1))-v[0]*1.05+spin*.12)+lie*Z.t.y[0]*3,tfy0=(1-lie)*(-1.75-v[1]*.8)-lie*.15,lay=smooth((.8-tr[1])/.4),wide=lerp(.2,.045,lie),bk=ta+Math.PI-sw*(.12+3.7*wide),tfx=lerp(tfx0,Math.cos(bk)*3,inv),tfy=lerp(tfy0,Math.sin(bk)*3,inv),ff=1-Math.exp(-dt*(11+14*inv));flow[0]+=(tfx-flow[0])*ff;flow[1]+=(tfy-flow[1])*ff;
  const fa=Math.atan2(flow[1],flow[0]),ft=Math.hypot(...flow),open=lerp(lerp(.10,.235,smooth(cl((Math.abs(flow[0])+Math.max(0,flow[1]))/4.2)))*(1-.8*lie),wide,inv),sd=inv>.5?sw:flow[0]*1+(-w)*.5>0?-1:1,B=Z.t.y;S0(sd,dt);
  const n=Math.max(1,Math.ceil(dt/.009)),h=dt/n;for(let q=0;q<n;q++)for(let i=0;i<6;i++){const c=ch[i],L=LEN[i]/(SG-1),r=c[0];r.x=root[0]+B[0]*i*.042-Z.t.x[0]*.06;r.y=root[1]-B[1]*i*.042+Z.t.x[1]*.06;
   let a=fa+fan*(1.3-i)*open*-1;if(lay>0){const lo=(.06+.022*(5-i)-r.y)/LEN[i],s=Math.sin(a);if(s<lo){const t=Math.asin(cl(lo,-1,1)),z=tr[0]>0?Math.PI-t:t;a+=Math.atan2(Math.sin(z-a),Math.cos(z-a))*lay}}
   // the whole strip swings round its pin, the way the body rolls, instead of folding through itself
   const pull=26*Math.max(inv,.4*lay);if(pull>.05){const e=c[SG-1];let d=a-Math.atan2(e.y-r.y,e.x-r.x);d=Math.atan2(Math.sin(d),Math.cos(d));if(Math.abs(d)>1.9&&d*spun<0)d+=TAU*spun;d*=1-Math.exp(-h*pull);const C=Math.cos(d),Q=Math.sin(d);for(let k=1;k<SG;k++){const p=c[k],x=p.x-r.x,y=p.y-r.y;p.x=r.x+x*C-y*Q;p.y=r.y+x*Q+y*C}}const ux=Math.cos(a),uy=Math.sin(a);
   for(let k=1;k<SG;k++){const p=c[k],K1=[0,150,95,66,50][k]*(1+1.6*inv),D1=7.5+15*inv,e=k*L,wob=.05*k*k*.12*Math.sin(S.real*7-k*1.1+i*.7)*cl(ft/3);const X=r.x+ux*e-uy*wob,Y=Math.max(.05,r.y+uy*e+ux*wob);p.vx+=((X-p.x)*K1-(p.vx-v[0]*.35*(1-inv))*D1)*h;p.vy+=((Y-p.y)*K1-(p.vy-v[1]*.35*(1-inv))*D1)*h;p.x+=p.vx*h;p.y+=p.vy*h;
    const o=c[k-1];let ex=p.x-o.x,ey=p.y-o.y;
    // card bends, it does not crumple: only so much at every fold
    if(k>1){const b=c[k-2],px=o.x-b.x,py=o.y-b.y,t=Math.atan2(px*ey-py*ex,px*ex+py*ey),q=t-cl(t,-.5,.5);if(q){const s=Math.sin(-q),C=Math.cos(q),X=ex*C-ey*s;ey=ex*s+ey*C;ex=X}}const l=Math.hypot(ex,ey)||1e-4,z=L/l;const nx=o.x+ex*z,ny=Math.max(.035,o.y+ey*z);const kv=.25*(1-inv);p.vx+=cl((nx-p.x)/h*kv,-6,6);p.vy+=cl((ny-p.y)/h*kv,-6,6);p.x=nx;p.y=ny}}
  // small loose pieces, in the frame of the body: x = where he looks, y = down
  const sg=w<0?-1:1,X=Z.t.x,Y=Z.t.y,xl=Math.abs(w)||1,lx=(v[0]*X[0]-v[1]*X[1])/xl,ly=v[0]*Y[0]-v[1]*Y[1],al=(axx*X[0]-ayy*X[1])/xl;
  const sag=-(X[1]/xl)*.35; // gravity seen from the tilted body
  for(let q=0;q<n;q++){spring(tip,cl(ly*.10-al*.004+.05*Math.sin(S.real*2.3),-.7,.7),190,9,h);spring(cap,cl(lx*.045,-.22,.22),260,15,h);
   const lg=k=>{const a=J['hip'+k],b=J['knee'+k],ex=b[0]-a[0],ey=b[1]-a[1];return Math.atan2(-(ex*X[0]-ey*X[1])/xl,Math.max(.12,ex*Y[0]-ey*Y[1]))},a1=lg('N'),a2=lg('F'),f0=Math.min(a1,a2),b0=Math.max(a1,a2);
   [[-1.0,.62],[-.33,.30],[.33,.30],[1,.62]].forEach(([u,k],i)=>{const leg=u>0?f0:b0;spring(pt[i],cl(-u*.34+leg*k+lx*.07+sag,-1.25,1.25),170,13,h)})}}
 let fan=1;function S0(sd,dt){fan+=(sd*1-fan)*(1-Math.exp(-dt*9))}
 const SX=new Float32Array(16),SY=new Float32Array(16);
 // how much a strip turns along its length: a nearly straight one needs fewer pieces
 const bent=Q=>{let s=0;for(let j=1;j<Q.length-1;j++){const x=Q[j][0]-Q[j-1][0],y=Q[j][1]-Q[j-1][1],u=Q[j+1][0]-Q[j][0],v=Q[j+1][1]-Q[j][1];s+=Math.abs(Math.atan2(x*v-y*u,x*u+y*v))}return s};
 function strip(i){const c=ch[i],p=K.strip[i],e=A.c,Q=c.map(p=>S.P([p.x,p.y])),N=bent(Q)>.4?14:8,L=LEN[i]*M,sd=turn<0?-1:1,wy=lerp(.55,1,cl(Math.abs(turn)*1.4))*sc*m*sd*-1,at=x=>{const k=cl(x/L)*(SG-1),j=Math.min(SG-2,k|0),t=k-j,a=Q[Math.max(0,j-1)],b=Q[j],d=Q[j+1],e=Q[Math.min(SG-1,j+2)],f=z=>.5*(2*b[z]+(d[z]-a[z])*t+(2*a[z]-5*b[z]+4*d[z]-e[z])*t*t+(3*b[z]-a[z]-3*d[z]+e[z])*t*t*t);return[f(0)*m+ox,f(1)*m+oy]};
  for(let k=0;k<=N;k++){const q=at(k/N*L);SX[k]=q[0];SY[k]=q[1]}
  g.globalAlpha=.5;for(const t of p.t){const a=at(t.c-L*.11),b=at(t.c+L*.11),o=at(t.c),dx=(b[0]-a[0])/(L*.22),dy=(b[1]-a[1])/(L*.22),l=Math.hypot(dx,dy)||1;g.setTransform(dx,dy,-dy/l*wy,dx/l*wy,o[0]-dx*t.c+1.2*m,o[1]-dy*t.c+5*sc*m);g.drawImage(e,t.s[0],t.s[1],t.s[2],t.s[3],t.x,p.sy,t.w,p.sh)}g.globalAlpha=1;
  // bent like paper: in short lengths, each reaching over the next by as much as the bend asks so that no gap opens on the outside of a curve
  const u=L/N,R=p.m,kx=R[2]/p.w;for(let k=0;k<N;k++){const dx=(SX[k+1]-SX[k])/u,dy=(SY[k+1]-SY[k])/u,l=Math.hypot(dx,dy)||1,x0=k?k*u-1:p.x,x1=k<N-1?Math.min(L,(k+1)*u+1.6+Math.abs((dx*(SY[k+2]-SY[k+1])-dy*(SX[k+2]-SX[k+1]))/u)/(l*l)*WID[i]*1.05):p.x+p.w;g.setTransform(dx,dy,-dy/l*wy,dx/l*wy,SX[k]-dx*k*u,SY[k]-dy*k*u);g.drawImage(e,R[0]+(x0-p.x)*kx,R[1],(x1-x0)*kx,R[3],x0,p.y,x1-x0,p.h)}}
 const at=k=>P(J[k]),mixp=(a,b,u)=>[lerp(a[0],b[0],u),lerp(a[1],b[1],u)];
 function leg(k){const h0=P(J.pelvis),h=mixp(h0,at('hip'+k),.55),kn=at('knee'+k),an=at('ankle'+k),a=J['ankle'+k],t=J['toe'+k],q=J['knee'+k];bone(K['shin'+k],kn,an,120,5);
  // the boot is a small card of its own: along the foot, and square to it away from the shin
  let f=[0,1,2].map(i=>(t[i]-a[i])/.2),s=[0,1,2].map(i=>a[i]-q[i]);const d=(s[0]*f[0]+s[1]*f[1]+s[2]*f[2])/(f[0]*f[0]+f[1]*f[1]+f[2]*f[2]||1);s=s.map((x,i)=>x-f[i]*d);const l=Math.hypot(...s)||1;s=s.map(x=>x/l);
  let bx=s[0],by=-s[1];const bl=Math.hypot(bx,by)||1;bx/=bl;by/=bl;const ax=by*turn,ay=-bx*turn;put(K['boot'+k],an[0],an[1],ax*sc,ay*sc,bx*sc,by*sc,3);
  bone(K['thigh'+k],h,kn,120,6);pin(kn)}
 const body=(p,o,z,a=0,lift=6,px=0,py=0)=>{const c=Math.cos(a),s=Math.sin(a),x=z.x,y=z.y,X=o[0]+(x[0]*px+y[0]*py)*sc,Y=o[1]+(x[1]*px+y[1]*py)*sc;put(p,X,Y,(x[0]*c+y[0]*s)*sc,(x[1]*c+y[1]*s)*sc,(-x[0]*s+y[0]*c)*sc,(-x[1]*s+y[1]*c)*sc,lift)};
 const hand=k=>{const h=k=='F'?farHand():at('hand'+k),e=at('elbow'+k),q=J.q,on=k=='N'?q.free<.5:q.two>.5,fl=J.weapon.flying;let x=on&&!fl?Math.cos(axA):h[0]-e[0],y=on&&!fl?Math.sin(axA):h[1]-e[1];const d=Math.hypot(x,y)||1;x=x/d*sc;y=y/d*sc;const s=Z.t.w<0?-1:1;put(K.hand,h[0],h[1],x,y,-y*s,x*s,3)};
 const sho=k=>mixp(P(J.chest),at('shoulder'+k),.1+.6*Math.abs(turn)),two=()=>J.q.two>.5&&!J.weapon.flying;
 return{move,hurt(){hurt=.55},again(){on=0;inv=tuck=0;tb=axA=null;hurt=0;tip.a=tip.w=cap.a=cap.w=0;for(const p of pt)p.a=p.w=0},get pose(){return J},
 begin(s,mm,x,y){S=s;P=q=>s.P([q[0],q[1]+lift]);sc=s.k.s/M;m=mm;ox=x;oy=y},
 back(){for(let i=5;i>=0;i--)strip(i);const sF=sho('F'),eF=at('elbowF');bone(K.armF,sF,eF,75,5);if(!two())hand('F');bone(K.foreF,eF,farHand(),72,4);pin(eF);leg('F');leg('N');
  const p=P(J.pelvis),z=Z.t;for(const[i,x]of[[0,-27],[3,27],[1,-9],[2,10]])body(K.petal,p,z,pt[i].a,4,x*.95,-4);body(K.body,p,z,0,6)},
 // axes, stars and swing marks all lie under the heads, so nothing ever covers a face; in a roll the near arm is tucked away there too
 axe,head(){if(tuck)arm();const hd=at('head');body(K.tip,hd,Z.h,tip.a,5,-28,-20);body(K['hood'+(hurt>0||(S.real*.31+(side=='red'?.4:0))%1>.965?1:0)],hd,Z.h,0,6)},
 front(){if(!tuck)arm();body(K.capelet,at('neck'),Z.t,cap.a,5)}};
 function axe(){const w=J.weapon,o=P(w.grip),dx=Math.cos(axA),dy=Math.sin(axA),l=axL*sc,s=Z.t.w<0?-1:1,bw=s*lerp(.3,1,cl(Math.abs(Z.t.c)*1.6))*sc;put(K.axe,o[0]-dx*l*51.3,o[1]-dy*l*51.3,dx*l,dy*l,-dy*bw,dx*bw,7,.55);
  if(two())hand('F')}
 function arm(){hand('N');const sN=sho('N'),eN=at('elbowN');bone(K.foreN,eN,at('handN'),72,4);bone(K.armN,sN,eN,75,5);pin(eN)}}
