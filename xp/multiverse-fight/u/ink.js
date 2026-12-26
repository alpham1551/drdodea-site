// Universe 4: an ink painting that is still wet. Chinese and Japanese brush on rice paper.
import{press,brush,NT}from'./ink/gl.js';import{man,X,tuck}from'./ink/men.js';import{ground,birds,water,sweeps,hearts,heart}from'./ink/things.js';import{sound}from'./ink/sound.js';
const rnd=(a,b)=>a+Math.random()*(b-a),clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lerp=(a,b,u)=>a+(b-a)*u,smooth=u=>(u=clamp(u),u*u*(3-2*u));
const HERE=new URL('./ink/',import.meta.url).href;
export default async function(){const canvas=document.createElement('canvas');canvas.width=1600;canvas.height=900;
 const pics=await Promise.all(['far','near','pine'].map(async n=>createImageBitmap(await(await fetch(HERE+n+'.webp')).blob())));
 const P=press(canvas,pics),Z=brush(P),men={red:man(Z,true),blue:man(Z,false)};
 // a body that rolls or lies is lifted so that it stays on the ground line
 const KEYS=['pelvis','neck','chest','head','shoulderN','shoulderF','elbowN','elbowF','handN','handF','hipN','hipF','kneeN','kneeF','ankleN','ankleF','toeN','toeF'];
 const lifted=j=>{const low=(k,r)=>r-j[k][1],w=Math.min(1,(1-Math.cos(j.q.flip*Math.PI/180))*2.5),d=w*Math.min(.45,Math.max(0,low('head',.15),low('neck',.14),low('pelvis',.14),low('elbowN',.07),low('elbowF',.07),low('handN',.06),low('handF',.06),low('kneeN',.11),low('kneeF',.11),low('ankleN',.08),low('ankleF',.08)));if(d<=0)return j;const o={...j},up=p=>[p[0],p[1]+d,p[2]];for(const k of KEYS)o[k]=up(j[k]);if(!j.weapon.flying)o.weapon={...j.weapon,butt:up(j.weapon.butt),grip:up(j.weapon.grip),tip:up(j.weapon.tip)};return o};
 let T0=null,last=null,idle=0;const W_=water(),SW=sweeps();hearts();const IND=[27,52,122],K=[20,19,22];
 const move=(S,dt)=>{const d=S.pose.blue.pelvis[0]-S.pose.red.pelvis[0];for(const s of['red','blue'])men[s].move(lifted(tuck(S.pose[s])),dt,S.real,clamp((s=='blue'?d:-d)*4,-1,1))};
 function frame(S){const{k,view:{W,H,m,ox,oy}}=S,z=k.s/250,sc=z*m,C=[sc,(800-800*z-k.x*k.s)*m+ox,(780-780*z+k.y*k.s)*m+oy,1/sc],boil=Math.floor(S.real*(S.calm?2:6)),Q=[W,H,(boil*7)%16,0];
  let rate=1;if(S.st=='fight'&&T0!=null&&S.dt>0)rate=clamp((S.t-T0)/S.dt,.12,1);T0=S.t;last=S.pose;move(S,S.dt*rate);SW.feed(S,rate,S.dt,1);
  const x0=-C[1]/sc,x1=(W-C[1])/sc,y1=(H-C[2])/sc;birds(Z,S.real,d=>[(d[0]*m+ox-C[1])/sc,(d[1]*m+oy-C[2])/sc],m/sc);ground(Z,S.real,x0,x1,false,S.calm);
  for(const s of['red','blue']){const p=X(S.pose[s].pelvis),h=clamp((780-p[1])/250-.75),lie=clamp(1.6-(780-p[1])/110);Z.cloud(p[0],788,(150+70*lie)*(1-.3*h),21*(1-.3*h),.06,.62*(1-.65*h),s=='red'?31:77)}
  SW.draw(Z);const h=['red','blue'].map(s=>X(S.pose[s].head)),near=Math.hypot(h[0][0]-h[1][0],h[0][1]-h[1][1]);W_.back(Z,h);
  // loose ends of cloth first, so that no scarf lies over the other man's blade; a face right behind the other one stays in shadow
  const r=men.red.draw(boil,S.calm,1-smooth((near-42)/40)),b=men.blue.draw(boil,S.calm);r();b();W_.front(Z,h);ground(Z,S.real,x0,x1,true,S.calm);
  P.brush(C,Q);P.soak(C,Q,[m,ox,oy,S.real],[k.x,k.y,z,Math.sin(S.real*.11)*(S.calm?8:26)])}
 const away=(p,s)=>p[s].pelvis[0]>p[s=='blue'?'red':'blue'].pelvis[0]?1:-1;
 return{canvas,time:.5,frame,heart,sound,enter(){men.red.again();men.blue.again();T0=null;W_.clear();SW.clear()},
 warm(S){last=S.pose;move(S,S.dt);SW.feed(S,1,S.dt)},
 tick(dt){W_.tick(dt,last)},
 hit(h){const c=X(h.c);W_.splash(c[0],c[1],h.power);if(h.grind)W_.add({k:'grind',p:c,q:X(h.c2),l:h.hold})},
 event(e,p){const j=p[e.s];if(e.k=='step'){const a=j.ankleN[1]<j.ankleF[1]?j.ankleN:j.ankleF,x=X(a)[0];W_.puff(x-14,782,44+22*e.v,22+8*e.v,-26,.42,.8);if(e.v>.4)W_.puff(x+16,782,34,18,22,.34,.7,.03)}
  else if(e.k=='land'){const x=X(j.pelvis)[0];for(const d of[-1,1])for(let i=0;i<3;i++)W_.puff(x+d*(24+i*30),782,64-8*i,34-5*i,d*(50+i*26),.5,1,i*.03);for(let i=0;i<7;i++)W_.drop(x+rnd(-40,40),778,rnd(-330,330),rnd(-420,-120),rnd(.7,2.6),K)}
  else if(e.k=='slide')W_.add({k:'slide',s:e.s,d:-away(p,e.s),l:Math.max(.2,e.d||.3)});
  else if(e.k=='thud'){const c=X(e.t>16&&e.t<17?j.shoulderN:j.chest);W_.splash(c[0],c[1],.35+.3*e.v,1)}
  else if(e.k=='fall'){const x=X(j.chest)[0];for(let i=-3;i<=3;i++)W_.puff(x+i*48,784,84-9*Math.abs(i),40-4*Math.abs(i),i*24,.5,1.2,Math.abs(i)*.025);for(let i=0;i<16;i++)W_.drop(x+rnd(-90,90),776,rnd(-420,420),rnd(-560,-150),.8+3.6*Math.random()**2,K)}
  else if(e.k=='drop'){const c=X(j.weapon.grip);W_.puff(c[0],782,56,24,20,.42,.8);for(let i=0;i<8;i++)W_.drop(c[0]+rnd(-40,40),776,rnd(-260,260),rnd(-360,-100),rnd(.7,2.4),K)}
  else if(e.k=='catch'){const c=X(j.handN);W_.splash(c[0],c[1],.2,1)}
  else if(e.k=='hurt'){const c=X(j.chest),d=away(p,e.s);W_.add({k:'wash',x:c[0]+d*34,y:c[1]-6,r:130,l:1.2,col:IND,n:41});W_.splash(c[0],c[1],.45,1);for(let i=0;i<20;i++)W_.drop(c[0],c[1],d*rnd(60,900),rnd(-520,200),.8+4*Math.random()**3,i%3?IND:K)}},
 // one drop of ink falls where the blades met and blooms through the wet paper; where it has soaked, this picture stays
 into(g,from,to,u,S){if(u>=1){g.drawImage(to,0,0);return}g.drawImage(from,0,0);if(u<=0)return;const[x,y]=S.px,W=from.width,H=from.height,m=S.view.m;const F=.09;
  if(u<F){const f=u/F,d=(1-f)*(1-f*.3)*170*m,r=8*m;g.fillStyle='rgba(20,19,22,.95)';g.beginPath();g.moveTo(x,y-d-r*4.2);g.bezierCurveTo(x+r*.5,y-d-r*1.8,x+r,y-d-r*.8,x+r,y-d);g.arc(x,y-d,r,0,Math.PI);g.bezierCurveTo(x-r,y-d-r*.8,x-r*.5,y-d-r*1.8,x,y-d-r*4.2);g.fill()}
  const v=clamp((u-F*.75)/(1-F*.75));if(v<=0)return;const far=Math.hypot(Math.max(x,W-x),Math.max(y,H-y)),e=.16*Math.sqrt(v)+.84*v**1.9;P.again([x,y,Math.max(1,e*(far/.70+190*m)),v]);g.drawImage(canvas,0,0)}}}
