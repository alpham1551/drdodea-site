// How things that are not still behave. Each gets the object g, the time t, the step dt, you, and the maze.
const {sin,cos,floor,hypot,PI,min,exp,abs}=Math;
export const life={
 sway:(g,t)=>g.word.rotation.z=sin(t*.9+g.n)*.04,
 tick:(g,t)=>g.word.rotation.z=(floor(t)%2?1:-1)*.05,
 shake:(g,t)=>{if(g.off)return;g.word.position.y=Math.abs(sin(t*7))*.03;g.word.rotation.z=sin(t*3.5)*.03},
 flicker:(g,t)=>{if(g.off)return;const s=1+sin(t*13+g.n)*.05+sin(t*23)*.04;g.word.scale.y=g.sy*s},
 steam:(g,t)=>{const k=(t*.35)%1;g.word.position.y=k*.5;g.word.scale.set(g.sx*(1-k*.8),g.sy*(1-k*.8),g.word.scale.z)},
 float:(g,t)=>{g.word.position.y=sin(t*1.3+g.n)*.05;g.word.rotation.z=sin(t*.8+g.n)*.06},
 thread:(g,t)=>g.position.y=1.35+sin(t*.6)*.75,
 buzz:(g,t)=>g.word.position.set(sin(t*3.1)*.5+sin(t*7)*.12,sin(t*4.3)*.25,cos(t*2.3)*.4),
 // pushed along when you walk into it
 roll(g,t,dt,me,maze){const dx=g.position.x-me.x,dz=g.position.z-me.z,l=hypot(dx,dz);if(l<.75&&l>.01){g.vx=dx/l*3.6;g.vz=dz/l*3.6}
  g.vx=(g.vx||0)*(1-dt*1.3);g.vz=(g.vz||0)*(1-dt*1.3);const x=g.position.x,z=g.position.z;g.position.x+=g.vx*dt;g.position.z+=g.vz*dt;maze.push(g.position,.35);
  if(dt){if(Math.abs((g.position.x-x)/dt)<Math.abs(g.vx)*.5)g.vx*=-.6;if(Math.abs((g.position.z-z)/dt)<Math.abs(g.vz)*.5)g.vz*=-.6}g.word.rotation.z-=hypot(g.vx,g.vz)*dt*2},
 // sits on its perch, flies up when you come close
 perch(g,t,dt,me){const near=hypot(g.position.x-me.x,g.position.z-me.z)<2.6;g.up=(g.up||0)+((near?1.5:0)-(g.up||0))*min(1,dt*3);g.word.position.y=g.up+sin(t*9)*.08*g.up;g.word.rotation.z=sin(t*14)*.15*g.up},
 // jumps out of the river every few seconds
 leap(g,t,dt,me,maze){const k=((t+g.n)%5)/1.1;g.word.visible=k<1;if(k>=1){g.wet=0;return}if(!g.wet){g.wet=1;maze.sound('splash',g,.5)}g.word.position.set((k-.5)*1.5,sin(PI*k)*1.5-.3,0);g.word.rotation.z=(.5-k)*1.6},
 // hunts the mouse, never quite gets it, then needs a nap
 cat(g,t,dt,me,maze){const m=maze.mouse;if(t<(g.nap||0)){if(t>(g.z||0)&&g.sleepy){g.z=t+1.6;maze.say('zzz',g)}return}g.sleepy=false;if(!m)return;const d=hypot(g.position.x-m.position.x,g.position.z-m.position.z);
  if(d<.6){m.dash=t+3;maze.say('squeak',m);maze.sound('squeak',m);g.nap=t+7;g.sleepy=true;g.z=t+1.5;g.goal=null;g.at=null;return}
  g.word.rotation.z=sin(t*13)*.07;g.word.position.y=abs(sin(t*8))*.06;const a=maze.cellAt(g.position.x,g.position.z);if(a===maze.cellAt(m.position.x,m.position.z)){const v=min(d,2.5*dt);g.position.x+=(m.position.x-g.position.x)/d*v;g.position.z+=(m.position.z-g.position.z)/d*v;g.goal=null;g.at=null;return}
  step(g,dt,2.3,maze,()=>maze.toward(g.at,maze.cellAt(m.position.x,m.position.z)))},
 // runs from the cat, and from you
 mouse(g,t,dt,me,maze){const c=maze.cat,from=[me];if(c&&!(t<(c.nap||0)))from.push(c.position);const far=(x,z)=>Math.min(...from.map(p=>hypot(p.x-x,p.z-z))),l=far(g.position.x,g.position.z),dash=t<(g.dash||0);if(l>3&&!dash&&!g.goal)return;
  step(g,dt,dash?4.6:3,maze,list=>{const o=list.filter(k=>k!==g.from),use=o.length?o:list;return use.map(k=>[far(maze.X(k%maze.nx),maze.Z(floor(k/maze.nx))),k]).sort((a,b)=>b[0]-a[0])[0][1]})},
};
function step(g,dt,speed,maze,choose){if(!g.goal){g.at??=maze.cellAt(g.position.x,g.position.z);const list=maze.next(g.at),c=list.length?choose(list):null;if(c==null)return;g.from=g.at;g.at=c;g.goal=[maze.X(c%maze.nx)+(Math.random()-.5)*1.2,maze.Z(floor(c/maze.nx))+(Math.random()-.5)*1.2]}
 const dx=g.goal[0]-g.position.x,dz=g.goal[1]-g.position.z,l=hypot(dx,dz),v=min(l,speed*dt);if(l<.06){g.goal=null;return}g.position.x+=dx/l*v;g.position.z+=dz/l*v}
// What a thing does for a moment after you press E. a = seconds since then
export const effects={
 hop:(g,a)=>{if(a<.7)g.word.position.y+=abs(sin(a/.7*PI*2))*.35*(1-a/.7)},
 shake:(g,a)=>{if(a<.8)g.word.rotation.z+=sin(a*38)*.09*(1-a/.8)},
 swing:(g,a)=>{if(a<2.5)g.word.rotation.z+=sin(a*7)*.45*exp(-a*1.7)},
 spin:(g,a)=>{if(a<1.6)g.word.rotation.y+=PI*4*(1-(1-a/1.6)**3)},
 grow:(g,a)=>{g.size+=((1+min(g.times,4)*.14)-g.size)*min(1,a*2)},
 topple:(g,a)=>{const k=min(1,a/.45),down=g.off?k*k:1-k;g.word.rotation.z-=down*1.25;g.word.position.x+=down*.25;g.word.position.y-=down*Math.min(.1,g.position.y)},
 open:(g,a)=>{const k=min(1,a/.5),e=k*(2-k);g.word.rotation.y+=(g.off?e:1-e)*.95},
 light(){},
 break(){},
};
