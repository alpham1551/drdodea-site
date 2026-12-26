// The rules of the game, without any drawing: the course ahead and how the leaf moves. tools/fair.mjs plays it thousands of metres to prove it is passable.
export const RULES={
 top:3.05,        // metres, the leaf cannot go higher
 fall:.62,        // sinking speed, m/s
 rise:1.75,       // climbing speed at a full blow, m/s
 speed0:1.75,     // forward speed at the start, m/s
 speed1:2.55,     // forward speed later on
 hardAt:450,      // metres until it is at its hardest
 gust:2.1,        // extra speed in a gust
 rest:1.7,        // seconds on the ground before the wind picks it up
 r:.12};          // size of the leaf for hits
export const rng=s=>()=>{s|=0;s=s+0x6d2b79f5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const lerp=(a,b,t)=>a+(b-a)*t,cl=x=>Math.min(1,Math.max(0,x)),sst=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
export const PLACES=['meadow','forest','village'];
// what can stand in the way, by place. box: [from x, to x, bottom, top] around its own x
export const THINGS={
 log:{at:['forest','meadow'],box:[[-.36,.36,0,.95]]},
 stump:{at:['forest'],box:[[-.45,.45,0,1.22]]},
 fence:{at:['meadow','village'],box:[[-.1,.1,0,1.12]]},
 wall:{at:['village'],box:[[-.28,.28,0,1.08]]},
 branch:{at:['forest','meadow'],box:[[-.55,.95,2.22,9]]},
 lamp:{at:['village'],box:[[-.22,.22,1.95,9]]},
 washing:{at:['village'],box:[[-1.55,1.55,1.78,9]]},
 pool:{at:PLACES,w:2.7},
 river:{at:PLACES,w:2.9},
 bird:{at:PLACES,bird:1}};
export class Run{
 constructor(seed=1,off=0){this.off=off;this.R=rng(seed);this.x=0;this.y=1.9;this.vy=0;this.v=RULES.speed0;this.t=0;this.places=[];this.things=[];this.wets=[];this.gusts=[];this.nx=15;this.n=0;this.last='';this.ground=0;this.gustT=0;this.over=null;this.lift=0;this.plan(130)}
 placeAt(x){for(const p of this.places)if(x<p.to)return p.name;return this.places.at(-1).name}
 plan(to){const R=this.R;while(!this.places.length||this.places.at(-1).to<to+90){const a=this.places.at(-1),from=a?a.to:-60,o=PLACES.filter(p=>p!==a?.name);this.places.push({name:a?o[R()*o.length|0]:'forest',from,to:a?from+55+R()*32:58})}
  while(this.nx<to){const hard=cl((this.nx+this.off)/RULES.hardAt),first=['log','branch','pool'][this.n];let k=first;
   if(this.n&&this.n%5===0&&!this.rested){this.gusts.push({x:this.nx+.5,to:this.nx+9});this.nx+=15;this.rested=1;continue}this.rested=0;
   const pl=this.placeAt(this.nx);if(!k||!THINGS[k].at.includes(pl)){const o=Object.keys(THINGS).filter(q=>THINGS[q].at.includes(pl)&&q!==this.last&&!(q==='bird'&&this.n<4)&&!(q==='river'&&this.n<6)&&!(THINGS[q].w&&this.last&&THINGS[this.last].w));k=o[R()*o.length|0]}
   const T=THINGS[k],half=T.w||Math.max(...(T.box||[[0,.4]]).map(b=>b[1])),x=this.nx+(T.w||(T.box?-T.box[0][0]:.4)),e={k,x,id:this.n,s:R()};
   // two places must not cut a thing in half
   const edge=this.places.find(p=>Math.abs(p.to-x)<half+3);if(edge){this.nx=edge.to+4;continue}
   if(T.w)this.wets.push(e);if(T.bird){e.y=R()<.5?.8+R()*.3:2+R()*.4;e.bx=x;e.on=0;e.ph=R()*6;e.by=e.y}
   this.things.push(e);this.last=k;this.n++;this.nx=x+half+lerp(8.4,5.6,hard)+R()*lerp(4,2,hard)+(T.bird?1.5:0)}
  this.things=this.things.filter(e=>e.x>this.x-30);this.wets=this.wets.filter(e=>e.x>this.x-45);this.gusts=this.gusts.filter(g=>g.to>this.x-10);while(this.places.length>1&&this.places[0].to<this.x-60)this.places.shift()}
 wetD(x,z){let m=9;for(const e of this.wets){const dx=(x-e.x)/THINGS[e.k].w;if(Math.abs(dx)>4)continue;let d;if(e.k==='river')d=Math.abs(dx+(Math.sin(z*.33+e.x)*.55+Math.sin(z*.12+e.x*2)*1.6*sst(1.5,14,Math.abs(z)))/2.9);else{const q=(z+.25)/1.5,a=Math.atan2(q,dx);d=Math.hypot(dx,q)*(1+.09*Math.sin(a*3+1)+.05*Math.sin(a*5))}if(d<m)m=d}return m}
 h(x,z){let b=.10*Math.sin(x*.31+z*.4)+.07*Math.sin(x*.17-z*.7)-.55*sst(1.6,5,z);if(z<-12)b+=sst(-13,-60,z)*3;return lerp(-.62,b,sst(.72,1.12,this.wetD(x,z)))}
 step(dt,blow){const S=RULES;if(this.over)return;this.t+=dt;blow=cl(blow);const hard=cl((this.x+this.off)/S.hardAt),g=this.gusts.find(g=>this.x>g.x&&this.x<g.to);
  if(g&&!g.used){g.used=1;this.gustT=2.6;this.say='gust'}this.gustT=Math.max(0,this.gustT-dt);const gu=sst(0,.7,this.gustT)*(this.gustT>2.2?(2.6-this.gustT)/.4:1);this.gu=gu;
  const gy=Math.max(-.1,this.h(this.x,0))+.06,low=this.y<=gy+.015,wet=this.wetD(this.x,0)<.93;
  if(wet&&this.y<.02){this.over='water';return}
  if(low&&blow<.12&&this.lift<=0&&!gu){this.ground+=dt;if(this.ground>S.rest){this.lift=1.15;this.ground=0;this.say='pick'}}else if(!low)this.ground=0;
  this.lift=Math.max(0,this.lift-dt);
  const sway=low?0:.16*Math.sin(this.t*2.3),up=Math.max(blow,this.lift>0?.62:0,gu*.34);
  let vy=-(S.fall)+sway+up*(S.rise+S.fall);const cap=sst(S.top,S.top-.5,this.y);if(vy>0)vy*=cap;this.vy+=(vy-this.vy)*Math.min(1,dt*(up>.1?5:2.6));this.y+=this.vy*dt;if(this.y<gy&&!wet){this.y=gy;this.vy=Math.max(0,this.vy)}
  const cr=lerp(S.speed0,S.speed1,hard)+gu*S.gust,want=low&&up<.12?0:cr*(this.lift>0?.8:1);this.v+=(want-this.v)*Math.min(1,dt*(want?2.2:3.2));this.x+=this.v*dt;
  for(const e of this.things){if(e.k==='bird'){if(!e.on&&e.x-this.x<12.5){e.on=1;this.say='bird'}if(e.on){e.bx-=1.15*dt;e.by=e.y+.2*Math.sin(this.t*1.5+e.ph)}if(e.on&&Math.abs(e.bx-this.x)<.42&&Math.abs(e.by-this.y)<.27){this.over='bird';this.hit=e;return}continue}
   const b=THINGS[e.k].box;if(!b||Math.abs(e.x-this.x)>2.5)continue;for(const q of b)if(this.x+S.r>e.x+q[0]&&this.x-S.r<e.x+q[1]&&this.y+S.r*.6>q[2]&&this.y-S.r*.6<q[3]){this.over=e.k;this.hit=e;return}}
  if(this.nx<this.x+115)this.plan(this.x+130)}
 take(){const s=this.say;this.say=0;return s}}

// a simple player: used behind the title screen and by the fairness test
export function pilot(r,m={on:0}){let hi=2.75,lo=.12;for(const e of r.things){const T=THINGS[e.k],d=(e.k==='bird'?(e.bx-r.x)*.62:e.x-r.x),half=T.w||(T.box?Math.max(-T.box[0][0],T.box[0][1]):.5);if(d<-half-.35||d>half+4.2)continue;
 if(T.w)lo=Math.max(lo,.55);else if(e.k==='bird'){if(e.y>1.6)hi=Math.min(hi,e.y-.62);else lo=Math.max(lo,e.y+.62)}else if(T.box[0][2]>0)hi=Math.min(hi,T.box[0][2]-.35);else lo=Math.max(lo,T.box[0][3]+.3)}
 const want=Math.min(hi-.1,Math.max(lo+.22,Math.min(1.5,hi-.35)));return m.on=r.y+r.vy*.35<want-(m.on?-.12:.12)?1:0}
