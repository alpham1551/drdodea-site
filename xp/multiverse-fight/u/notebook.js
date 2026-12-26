// Universe 2: a bored student's masterpiece, alive. Ballpoint on squared maths paper under a desk lamp.
import{press}from'./notebook/gl.js';import{page,movers,rgb,BL,RD,BK,LEFT,RIGHT}from'./notebook/scene.js';import{flat,NT}from'./notebook/pen.js';import{make,man,tools,X}from'./notebook/men.js';import{binding,biro,coffee,marks,heart,into,ready,sound}from'./notebook/things.js';
const rnd=(a,b)=>a+Math.random()*(b-a),clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),TAU=6.2832;
export default async function(){const canvas=document.createElement('canvas');canvas.width=1600;canvas.height=900;
 const P=press(canvas),Z=tools(P),pg=page(),mv=movers(),mk=marks(),kit=make(),men={red:man(P,Z,kit.red,kit.S,true),blue:man(P,Z,kit.blue,kit.S,false)},bk=rgb(BK),ink={red:rgb(RD),blue:rgb(BL)};
 // the still part of the page goes to the graphics chip once, in tiles, so that only what the camera sees is drawn
 {const g=new Map;for(const s of pg.S){const[x,y]=s.p[0],k=Math.floor(x/260)*10+(y<-20?0:y<880?1:2);if(!g.has(k))g.set(k,[]);g.get(k).push(s)}const pad={p:[[0,0,0,0]],c:BK},all=[pad],tiles=[];let a=1;for(const l of g.values()){const b={a,n:0,x0:1e9,x1:-1e9,y0:1e9,y1:-1e9};for(const s of l){for(const v of s.p){b.n++;b.x0=Math.min(b.x0,v[0]-3);b.x1=Math.max(b.x1,v[0]+3);b.y0=Math.min(b.y0,v[1]-3);b.y1=Math.max(b.y1,v[1]+3)}all.push(s)}a+=b.n;tiles.push(b)}for(let i=0;i<3;i++)all.push(pad);
  const f=flat(all),c=new Uint32Array(f.length/4);for(let i=0;i<f.length;i+=4)if(f[i+2]===0)f[i+2]=-.01;let k=0;for(const s of all)for(const v of s.p)c[k++]=(rgb(s.c)|(Math.min(255,v[3]*255)<<24))>>>0;P.still(f,c,tiles)}
 const wire={t:P.picture(binding(),1),r:[LEFT-46,-3700+7.5,LEFT+54,3700+7.5],uv:[0,0,1,200]},under=[{t:P.picture(coffee()),r:[1855,690,2115,950],uv:[0,0,1,1]}],over=[{t:P.picture(biro()),r:[1330,828,1930,938],uv:[0,0,1,1]},wire];
 // a body that rolls or lies is lifted so that its helmet stays on the drawn ground
 const KEYS=['pelvis','neck','chest','head','shoulderN','shoulderF','elbowN','elbowF','handN','handF','hipN','hipF','kneeN','kneeF','ankleN','ankleF','toeN','toeF'];
 const lifted=j=>{const low=(k,r)=>r-j[k][1],w=Math.min(1,(1-Math.cos(j.q.flip*Math.PI/180))*2.5),d=w*Math.min(.45,Math.max(0,low('head',.17),low('neck',.14),low('pelvis',.13),low('elbowN',.07),low('elbowF',.07),low('handN',.08),low('handF',.08),low('kneeN',.08),low('kneeF',.08),low('ankleN',.06),low('ankleF',.06)));if(d<=0)return j;const o={...j},up=p=>[p[0],p[1]+d,p[2]];for(const k of KEYS)o[k]=up(j[k]);if(!j.weapon.flying)o.weapon={...j.weapon,butt:up(j.weapon.butt),grip:up(j.weapon.grip),tip:up(j.weapon.tip)};return o};
 const move=(S,dt)=>{for(const s of['red','blue'])men[s].move(lifted(S.pose[s]),dt,S.real)};
 let T0=null,idle=0,bits=[],fx=[],last=null;
 const chip=(x,y,v,c)=>{const a=rnd(-Math.PI,0),s=rnd(180,560)*v;bits.push({k:1,x:x+Math.cos(a)*18,y:y+Math.sin(a)*18,vx:Math.cos(a)*s,vy:Math.sin(a)*s-60,r:rnd(0,6),w:rnd(-9,9),a:0,l:rnd(.55,1),n:Math.random()*3|0,s:rnd(.6,1.1),c})},
  dot=(x,y,v,c)=>{const a=rnd(0,TAU),s=rnd(250,900)*v;bits.push({k:0,x:x+Math.cos(a)*14,y:y+Math.sin(a)*14,vx:Math.cos(a)*s,vy:Math.sin(a)*s,a:0,go:rnd(.08,.2),l:rnd(.7,1.4),s:rnd(.8,2.7),c})},
  dust=(x,y,d,s=1,w=0)=>fx.push({k:'dust',x,y,d,s:s*rnd(.85,1.15),a:-w,l:rnd(.42,.6),r:rnd(0,1)}),
  burst=(x,y,v,o={})=>{fx.push({k:'burst',x,y,v,a:0,l:.42,r:rnd(0,TAU),...o});const n=Math.round(4+7*v);for(let i=0;i<n;i++)chip(x,y,.6+v*.5,[ink.blue,ink.red,bk][i%3]);for(let i=0;i<n*2.5;i++)dot(x,y,.5+v*.6,Math.random()<.5?ink.blue:ink.red)};
 const px=new Float32Array(64),py=new Float32Array(64),ph=new Float32Array(64),pa=new Float32Array(64);
 // quick biro strokes along the path of a swinging pencil
 function smear(past,s,v,mul){const n=past.length,g=past.map(p=>{const w=p[s].weapon;return[...X(w.grip),...X(w.tip),w.flying]});for(let l=0;l<11;l++){const f=.34+.68*(l/10)+(NT[l*17+v*311]-.5)*.05,cut=.45+.55*NT[l*29+v*77],c=k=>[g[k][0]+(g[k][2]-g[k][0])*f,g[k][1]+(g[k][3]-g[k][1])*f];let m=0,any=0;
   for(let i=0;i<(n-1)*3+1;i++){const k=Math.min(n-2,i/3|0),u=i/3-k,a=c(Math.max(0,k-1)),b=c(k),d=c(k+1),e=c(Math.min(n-1,k+2)),q=z=>.5*(2*b[z]+(d[z]-a[z])*u+(2*a[z]-5*b[z]+4*d[z]-e[z])*u*u+(3*b[z]-a[z]-3*d[z]+e[z])*u*u*u),sp=Math.hypot(d[0]-b[0],d[1]-b[1])/(250*.013),age=i/((n-1)*3);px[m]=q(0);py[m]=q(1);const al=clamp((sp-4.5)/5)*clamp(1-age/cut)**.7*mul*(.5+.5*NT[l*5+v*13]);pa[m]=Math.min(1,al*1.15);ph[m]=(.8+1.5*NT[l*11+v*41])*(1-age*.6);any=Math.max(any,al);m++}
   if(any>.03)Z.poly(px,py,ph,pa,m,ink[s])}}
 function ambient(tb,v,fc){Z.aff(mv.sun,v,1010,128,1,0,0,1,bk,.9);[[560,104,1],[1240,92,.72],[1900,96,1],[2200,60,.7],[900,-160,.9],[1700,-190,1.1],[300,-330,.8],[1250,-640,1]].forEach(([x,y,s],i)=>Z.aff(mv.cloud,v+i,x+Math.sin(tb*.12+i*2)*26,y,s,0,0,s,bk,.9));
  pg.flags.forEach((f,i)=>Z.aff(mv.flag[f.c==RD?0:1],Math.floor(tb*9)+i,f.x,f.y,f.s,0,0,f.s,ink[f.c==RD?'red':'blue'],.85));
  {const a=tb*.55,c=Math.cos(a),s=Math.sin(a);Z.aff(mv.sails,v,2090,622,c,s,-s,c,bk,.85)}
  for(let i=0;i<4;i++){const x=(tb*13+[640,674,632,1900][i])%2500-60;Z.aff(mv.bird,Math.floor(tb*4.5)+i,x,238+[0,-15,-18,-60][i]+Math.sin(tb*.7+i)*5,1,0,0,1,bk,.85)}
  // the dragon goes round and round above the castle, and puffs
  const w=tb*.26+2.2,x=1400+Math.cos(w)*250,y=176+Math.sin(w)*30+Math.sin(tb*3.2)*4,d=clamp(-Math.sin(w)*3,-1,1),dd=(d<0?-1:1)*Math.max(.42,Math.abs(d)),al=.4+.6*clamp((Math.hypot(x-fc[0],(y-fc[1])*1.2)-170)/160),z=.92,tl=-.06,fl=Math.sin(tb*5.2),W=k=>.38+.62*k;
  const wing=(p,ox,k)=>Z.aff(p,v,x+ox*dd*z,y-2*z,dd*z,0,.18*(1-k)*dd,z*k,bk,.9*al);wing(mv.wingF,12,W(.5+.5*fl)*(1));Z.aff(mv.dragon,v,x,y,dd*z,tl*z,0,z,bk,.95*al);wing(mv.wingN,2,W(.5+.5*Math.sin(tb*5.2-.35)));
  const f=(tb+3)%6.4;if(f<1.1){const s=Math.min(1,f*4)*(f>.85?(1.1-f)*4:1);Z.aff(mv.fire,v,x+78*dd*z,y-29*z,dd*s,0,0,s,ink.red,.9*al)}if(f>.9&&f<2.6){const u=(f-.9)/1.7;for(let i=0;i<2;i++)Z.aff(mv.puff,v+i,x+(88+i*17+u*26)*dd*z,y-(32+i*9+u*36)*z,.5+u*.6,0,0,.5+u*.6,bk,(1-u)*.8*al)}}
 function frame(S){const{k,view:{W,H,m,ox,oy}}=S,z=k.s/250,sc=z*m,C=[sc,(800-800*z-k.x*k.s)*m+ox,(780-780*z+k.y*k.s)*m+oy,1/sc],Q=[W,H,LEFT,RIGHT],bt=S.calm?3:9,b=Math.floor(S.real*bt),v=b&3,tb=b/bt;
  let rate=1;if(S.st=='fight'&&T0!=null&&S.dt>0)rate=clamp((S.t-T0)/S.dt,.12,1);idle=S.st=='fight'&&T0===S.t?idle+S.dt:0;T0=S.t;last=S.pose;move(S,S.dt*rate);
  P.start();ambient(tb,v,X(S.focus));
  for(const e of fx)if(e.k=='burst'){const u=e.a/e.l,g=clamp(.35+e.a*13,0,1)*(.62+.45*e.v),o=clamp((1-u)*2.2),a=(v-1.5)*.045,c=Math.cos(a)*g,s=Math.sin(a)*g;Z.aff(mk.star,0,e.x,e.y,c,s,-s,c,0,.52*o);const g2=g*(.8+.5*u);mk.rays.forEach((r,i)=>Z.aff(r,v,e.x,e.y,g2,0,0,g2,[ink.blue,ink.red,bk][i],o))}
  for(const s of['red','blue']){const h=Math.max(0,S.pose[s].pelvis[1]-.75),x=X(S.pose[s].pelvis)[0],g=1-.35*clamp(h);Z.aff(mk.shade,v,x,781,g,0,0,1,bk,clamp(1-h*.8)*.8)}
  const mul=clamp(1-(idle-.09)/.14);if(mul>0){const past=[];for(let i=0;i<9;i++)past.push(i?S.at(i*.013):S.pose);smear(past,'red',v,mul);smear(past,'blue',v,mul)}
  men.red.draw(v);men.blue.draw((v+1)&3);
  for(const e of fx){const u=e.a/e.l;if(e.a<0)continue;if(e.k=='burst'&&e.v>.6&&!e.soft&&u<.75)Z.aff(mk.crack,v,e.x,e.y,.7+e.v*.5,0,0,.7+e.v*.5,bk,clamp((1-u/.75)*2)*.9);
   else if(e.k=='dust'){const g=e.s*(.35+.75*Math.sqrt(u)),q=e.d*(u*34+3);Z.aff(mk.dust,v,e.x+q,e.y-15*g-u*u*12,g*(e.d<0?-1:1),0,0,g,bk,clamp((1-u)*2.4)*.95)}
   else if(e.k=='minus'){const g=u<.08?1.5-u*6.2:1;Z.aff(mk.minus,v,e.x,e.y-u*12,g,0,0,g,ink.red,clamp((1-u)*3))}
   else if(e.k=='slash')Z.aff(mk.slash,v,e.x,e.y,1,0,0,1,ink.red,clamp((1-u)*2.6))}
  for(const e of bits){const u=e.a/e.l;if(e.k){const c=Math.cos(e.r)*e.s,s=Math.sin(e.r)*e.s;Z.aff(mk.curl[e.n],v,e.x,e.y,c,s,-s,c,e.c,clamp((1-u)*3))}else{const f=e.a<e.go?1:0,l=Math.hypot(e.vx,e.vy)||1;const ux=f?e.vx/l:1,uy=f?e.vy/l:0,tl=f?7+e.s*3:e.s;for(let i=0;i<4;i++){const q=[-tl,-.5*e.s,.5*e.s,e.s][i];px[i]=e.x+ux*q;py[i]=e.y+uy*q;ph[i]=e.s*[f?.2:.35,.87,.87,.35][i];pa[i]=.9*clamp((1-u)*2.5)}Z.poly(px,py,ph,pa,4,e.c)}}
  P.print(C,Q,under,over)}
 return{canvas,time:.45,size:ready,frame,heart,into,sound,
 enter(){men.red.again();men.blue.again();T0=null;idle=0;bits=[];fx=[]},
 warm(S){last=S.pose;move(S,S.dt)},
 tick(dt){for(const l of[bits,fx])for(const e of l)e.a+=dt;for(const e of bits){if(e.k){e.vy+=1500*dt;e.x+=e.vx*dt;e.y+=e.vy*dt;e.r+=e.w*dt;if(e.y>772&&e.vy>0){e.y=772;e.vy*=-.35;e.vx*=.55;e.w*=.5}}else if(e.a<e.go){e.x+=e.vx*dt;e.y+=e.vy*dt;e.vx*=1-3*dt;e.vy*=1-3*dt}}
  for(const e of fx)if(e.k=='grind'){const u=clamp(e.a/e.l),n=e.n;e.n+=dt;if((n*22|0)!=(e.n*22|0)){const x=e.p[0]+(e.q[0]-e.p[0])*u,y=e.p[1]+(e.q[1]-e.p[1])*u;chip(x,y,.45,bk);dot(x,y,.5,ink.red);dot(x,y,.5,ink.blue)}}else if(e.k=='slide'&&last){const n=e.n;e.n+=dt;if((n*17|0)!=(e.n*17|0)){const f=X(last[e.s].ankleF),g=X(last[e.s].ankleN);dust(f[0],779,e.d,.8);dust(g[0],779,e.d,.6)}}
  bits=bits.filter(e=>e.a<e.l);fx=fx.filter(e=>e.a<e.l)},
 hit(h){const c=X(h.c);burst(c[0],c[1],h.power);if(h.grind)fx.push({k:'grind',p:c,q:X(h.c2),a:0,n:0,l:h.hold})},
 event(e,p){const j=p[e.s];if(e.k=='step'){const a=j.ankleN[1]<j.ankleF[1]?j.ankleN:j.ankleF,x=X(a)[0];dust(x-16,779,-1,.42+.3*e.v);if(e.v>.5)dust(x+14,779,1,.4,.03)}
  else if(e.k=='land'){const x=X(j.pelvis)[0];for(const d of[-1,1])for(let i=0;i<4;i++)dust(x+d*(26+i*22),779,d*(1+i*.3),1-.16*i,i*.03)}
  else if(e.k=='slide'){const o=p[e.s=='blue'?'red':'blue'],d=j.pelvis[0]>o.pelvis[0]?-1:1;fx.push({k:'slide',s:e.s,d,a:0,n:0,l:Math.max(.2,e.d||.3)})}
  else if(e.k=='thud'){const c=X(e.t>16?j.shoulderN:j.chest);burst(c[0],c[1],.35+.35*e.v,{soft:1})}
  else if(e.k=='fall'){const c=X(j.chest)[0];for(let i=-4;i<=4;i++)if(i)dust(c+i*34,779,Math.sign(i)*1.4,1.25-.13*Math.abs(i),Math.abs(i)*.022)}
  else if(e.k=='drop'){const c=X(j.weapon.grip);for(const d of[-1,1])dust(c[0]+d*40,779,d,.7);for(let i=0;i<4;i++)chip(c[0],770,.5,ink[e.s])}
  else if(e.k=='catch'){const c=X(j.handN);burst(c[0],c[1],.2,{soft:1})}
  else if(e.k=='hurt'){const c=X(j.chest),h=X(j.head),o=p[e.s=='blue'?'red':'blue'],d=j.pelvis[0]>o.pelvis[0]?1:-1;fx.push({k:'slash',x:c[0],y:c[1],a:0,l:.7},{k:'minus',x:h[0]+d*130,y:h[1]-92,a:0,l:1.3});for(let i=0;i<16;i++)dot(c[0],c[1],.7,ink.red);for(let i=0;i<4;i++)chip(c[0],c[1],.7,ink.blue)}}}}
