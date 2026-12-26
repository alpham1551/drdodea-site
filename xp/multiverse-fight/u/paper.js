// Universe 9: a cut-paper theatre at night. Stiff card puppets on brass pins in front of sheets that stand up like a pop-up book. Canvas 2D only.
import{atlas,cl,lerp,smooth}from'./paper/cut.js';import*as men from'./paper/men.js';import*as scene from'./paper/scene.js';import*as things from'./paper/things.js';import{sound}from'./paper/sound.js';
const rnd=(a,b)=>a+Math.random()*(b-a);
export default async function(){const canvas=document.createElement('canvas');canvas.width=1600;canvas.height=900;const g=canvas.getContext('2d',{alpha:false});
 const A=atlas(2048),kits={blue:men.make(A,'blue'),red:men.make(A,'red')},Q=scene.build(A),K=things.make(A);A.pack();
 const th=scene.theatre(g,A,Q,K),fx=things.effects(g,A,K,th.put),P={red:men.puppet(g,A,kits.red,'red'),blue:men.puppet(g,A,kits.blue,'blue')};
 let T0=null,R0=0,idle=0,last=null,pop=1,popAt=-9,drawn=1;
 const begin=S=>{for(const s in P)P[s].begin(S,S.view.m,S.view.ox,S.view.oy)};
 const live=(S,dt)=>{begin(S);th.reach(S,last?dt:null);for(const s in P)P[s].move(S.pose[s],dt);last=S.pose};
 function frame(S){const real=S.real-R0;R0=S.real;let dt=cl(Math.max(S.dt,real<.12?real:0),0,.05),rate=1;if(S.st=='fight'&&T0!=null&&dt>0)rate=cl(Math.abs(S.t-T0)/dt,.12,1);idle=S.st=='fight'&&T0===S.t?idle+dt:0;T0=S.t;live(S,dt*rate);paint(S)}
 function paint(S){if(S.real-popAt>.12)pop=1;drawn=pop;const{m,ox,oy}=S.view;begin(S);th.set(S,pop);th.back();
  for(const s of['red','blue'])th.shade(S.pose[s],S.k.s);P.red.back();P.blue.back();fx.stars(S);
  const mul=cl(1-(idle-.09)/.14);if(mul>0){const q=S.at(.022),q2=S.at(.08);let past=null;for(const s of['red','blue']){const a=S.pose[s].weapon.tip,b=q[s].weapon.tip;const w=q2[s].weapon.tip;if(Math.hypot(a[0]-b[0],a[1]-b[1])<.08&&Math.hypot(w[0]-b[0],w[1]-b[1])<.22)continue;past??=[...Array(10)].map((_,i)=>i?S.at(i*.012):S.pose);fx.fan(S,past,s,men.COL[s],mul,m,ox,oy)}}
  P.red.axe();P.blue.axe();fx.confetti(S);P.red.head();P.blue.head();P.red.front();P.blue.front();fx.draw(S);th.front();g.setTransform(1,0,0,1,0,0);g.globalAlpha=1}
 return{canvas,time:.5,frame,sound,kits,atlas:A,
 enter(){P.red.again();P.blue.again();fx.clear();T0=last=null;idle=0;R0=-9;pop=1;popAt=-9},
 warm(S){R0=S.real;live(S,S.dt)},
 tick(dt){fx.tick(dt,last);th.tick(dt)},
 hit(h){fx.burst(h.c[0],h.c[1],h.power);if(h.power>.8)th.shock(cl(h.power));if(h.grind)fx.grind(h)},
 event(e,p){const j=p[e.s],o=p[e.s=='blue'?'red':'blue'],aw=j.pelvis[0]>o.pelvis[0]?1:-1;
  if(e.k=='step'){const a=j.ankleN[1]<j.ankleF[1]?j.ankleN:j.ankleF;fx.curl(a[0]-.05,-1,.45+.3*e.v);if(e.v>.5)fx.curl(a[0]+.08,1,.42,.03)}
  else if(e.k=='land'){for(const d of[-1,1])for(let i=0;i<3;i++)fx.curl(j.pelvis[0]+d*(.12+i*.1),d*(1+i*.4),1-.18*i,i*.03)}
  else if(e.k=='slide')fx.slide(e,-aw);
  else if(e.k=='thud'){const c=e.t>16&&e.t<17?j.shoulderN:j.chest;fx.burst(c[0],c[1],.35+.3*e.v,1);P[e.s].hurt()}
  else if(e.k=='hurt'){const c=j.chest;fx.burst(c[0],c[1],.6,1);for(let i=0;i<16;i++)fx.bit(c[0],c[1],.9,e.s,{s:rnd(1.1,2.1),l:rnd(.8,1.3)});P[e.s].hurt()}
  else if(e.k=='fall'){for(let i=-4;i<=4;i++)if(i)fx.curl(j.chest[0]+i*.13,Math.sign(i)*1.5,1.2-.12*Math.abs(i),Math.abs(i)*.02);for(let i=0;i<14;i++)fx.bit(j.chest[0]+rnd(-.4,.4),.1,.6,e.s);P[e.s].hurt();th.shock(1)}
  else if(e.k=='drop'){const c=j.weapon.grip;for(const d of[-1,1])fx.curl(c[0]+d*.15,d,.7)}
  else if(e.k=='catch')fx.burst(j.handN[0],j.handN[1],.2,1)},
 // torn open from the hit; behind the tear the sheets stand up one after another
 into(G,from,to,u,S){pop=u<=0?0:cl(u/.96);popAt=S.real;if(u>=.12&&u<1&&Math.abs(pop-drawn)>.3)paint(S);things.tear(G,from,to,u,S,A,K)},
 heart:fx.heart}}
