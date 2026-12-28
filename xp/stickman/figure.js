// The stickman: a pose is a handful of targets, always eased into, so no change of move ever snaps.
export const RED='#ff2418';
const T=30,A=17,L=21,lerp=(a,b,u)=>a+(b-a)*u;
function ik(ax,ay,bx,by,l,bend){let dx=bx-ax,dy=by-ay,d=Math.hypot(dx,dy)||.01;const m=l*1.99;if(d>m){dx*=m/d;dy*=m/d;d=m}const h=Math.sqrt(Math.max(0,l*l-d*d/4))*bend;return[ax+dx/2-dy/d*h,ay+dy/2+dx/d*h,ax+dx,ay+dy]}
export const newRig=()=>({p:{hip:40,lean:0,ax:12,ay:6,bx:16,by:-2,cx:-7,cy:0,dx:8,dy:0,hd:0},ph:0});
// what the body wants to do right now, x forward, y down; hands from the shoulder, feet from the ground point
export function target(h,t){const s=Math.sin,q=Math.cos,r=h.rig,p={hip:40+s(t*3.2)*1.2,lean:.08,ax:13,ay:1+s(t*3.2)*1.5,bx:19,by:-6+s(t*3.2+1)*1.5,cx:-9,cy:0,dx:9,dy:0,hd:s(t*1.3)*.08};
 const run=()=>{const a=r.ph;Object.assign(p,{hip:37+Math.abs(s(a))*4,lean:.34,cx:q(a)*21,cy:-Math.max(0,s(a))*17,dx:-q(a)*21,dy:-Math.max(0,-s(a))*17,ax:-q(a)*18+3,ay:14-Math.abs(q(a))*5,bx:q(a)*18+3,by:14-Math.abs(q(a))*5,hd:-.1})};
 const air=()=>{const u=h.vy<0;Object.assign(p,u?{lean:.15,ax:-12,ay:16,bx:16,by:-22,cx:-12,cy:3,dx:9,dy:-16}:{lean:.05,ax:-22,ay:-12,bx:22,by:-14,cx:-9,cy:-6,dx:12,dy:-12})};
 switch(h.st){
 case'free':if(!h.ground)air();else if(Math.abs(h.vx)>40)run();if(h.leap&&!h.ground)Object.assign(p,{ax:20,ay:-24,bx:25,by:-18,lean:.3,cx:-18,cy:-6,dx:-6,dy:-14});break;
 case'crouch':Object.assign(p,{hip:22,lean:.65,ax:-22,ay:4,bx:-18,by:9,cx:-12,dx:12,hd:-.45});break;
 case'latch':Object.assign(p,{hip:38,lean:s(t*21)*.25,ax:2,ay:-33,bx:8,by:-32,cx:-10+s(t*17)*12,cy:-3,dx:8+s(t*17+2)*12,dy:-5});break;
 case'held':Object.assign(p,{hip:38,lean:s(t*15)*.2,ax:s(t*23)*24,ay:-14+q(t*19)*14,bx:q(t*21)*24,by:-14+s(t*25)*14,cx:s(t*22)*15-4,cy:-6,dx:q(t*20)*15+4,dy:-8});break;
 case'hurt':Object.assign(p,{hip:40,lean:-.35,ax:20,ay:-16,bx:26,by:-4,cx:14,cy:-10,dx:22,dy:-20,hd:-.5});break;
 case'lying':Object.assign(p,{hip:40,lean:.04,ax:-9,ay:29,bx:12,by:29,cx:-6,cy:0,dx:8,dy:-2-s(t*2)*1});break;
 case'rise':Object.assign(p,{hip:20,lean:.8,ax:20,ay:22,bx:14,by:24,cx:-14,dx:10});break;
 case'caged':Object.assign(p,{hip:34,lean:.2,ax:20+Math.max(0,s(t*16))*13,ay:-4,bx:20+Math.max(0,-s(t*16))*13,by:-6,cx:-13,dx:9});break;
 case'windup':{const u=h.t;Object.assign(p,u<.42?{hip:35,lean:-.35,ax:-6,ay:-31,bx:4,by:-32,cx:-15,dx:14}:{hip:33,lean:.6,ax:31,ay:3,bx:27,by:9,cx:-19,dx:17});break}
 case'steal':case'kick':Object.assign(p,h.st==='kick'?{hip:39,lean:-.4,ax:-14,ay:8,bx:10,by:-10,cx:-5,dx:34,dy:-34}:{hip:38,lean:.3,ax:29,ay:-8,bx:26,by:-13});break;
 case'slash':{const a=lerp(-2.3,1,Math.min(1,h.t/.16));Object.assign(p,{hip:34,lean:.35,bx:q(a)*32,by:s(a)*32,ax:-12,ay:12,cx:-18,dx:17});break}
 case'refuse':Object.assign(p,{hip:40,lean:-.05,ax:9,ay:15,bx:-7,by:14,cx:-9,dx:9,hd:s(t*13)*.3});break;
 case'look':Object.assign(p,{hip:39,lean:.12,ax:20,ay:-2+s(t*5)*5,bx:24,by:2-s(t*5)*5,hd:.45});break;
 case'blown':Object.assign(p,{hip:40,lean:-.3,ax:27,ay:-16+s(t*31)*7,bx:30,by:-3+s(t*27)*7,cx:18+s(t*25)*8,cy:-9,dx:24,dy:-19+s(t*29)*7});break;
 case'dizzy':Object.assign(p,{hip:36+s(t*6)*2,lean:s(t*5)*.42,ax:-24,ay:-4+s(t*9)*12,bx:25,by:-4-s(t*9)*12,cx:-12+s(t*5)*9,dx:12+s(t*5)*9,dy:-Math.max(0,s(t*5))*8,hd:q(t*5)*.4});break;
 case'ballet':Object.assign(p,{hip:43,lean:0,ax:-9,ay:-31,bx:9,by:-31,cx:0,cy:0,dx:12,dy:-24,hd:0});break;
 case'blind':Object.assign(p,{hip:37,lean:.12+s(t*3)*.1,ax:27,ay:-9+s(t*7)*8,bx:30,by:3-s(t*7)*8,cx:-10+s(t*4)*5,dx:10-s(t*4)*5,hd:s(t*4)*.35});break;
 case'buried':Object.assign(p,{hip:19,lean:.75,ax:-4,ay:-20,bx:6,by:-21,cx:-13,dx:12,hd:.3});break;
 case'groove':case'dance':{const b=t*9.4;Object.assign(p,{hip:35+Math.abs(s(b))*6,lean:s(b)*.22,ax:-20,ay:-22+s(b)*9,bx:20,by:-22-s(b)*9,cx:-11,cy:-Math.max(0,s(b))*13,dx:11,dy:-Math.max(0,-s(b))*13,hd:s(b)*.25});break}}
 if(h.carry&&h.st==='free')Object.assign(p,{ax:-5,ay:-31,bx:7,by:-32,lean:0});
 if(h.sword&&h.st==='free')Object.assign(p,{bx:18,by:4});return p}
export function ease(h,t,dt){if(h.st==='frozen')return;const r=h.rig,g=target(h,t),k=1-Math.exp(-dt*(h.st==='slash'||h.st==='windup'?34:h.st==='free'&&h.ground&&Math.abs(h.vx)>40?30:17));for(const i in g)r.p[i]=lerp(r.p[i],g[i],k);r.ph+=Math.abs(h.vx)*dt/19}
export function solve(h){const p=h.rig.p,f=h.f,S=h.scale||1,c=Math.cos(h.rot),n=Math.sin(h.rot),w=(x,y)=>{x*=f*S;y=(y+p.hip)*S;return[h.x+x*c-y*n,h.y-p.hip*S+x*n+y*c]};
 const hx=0,hy=-p.hip,sx=Math.sin(p.lean)*T,sy=hy-Math.cos(p.lean)*T,ha=p.lean*.7+p.hd,hd=[sx+Math.sin(ha)*17,sy-Math.cos(ha)*17];
 const a=ik(sx,sy,sx+p.ax,sy+p.ay,A,1),b=ik(sx,sy,sx+p.bx,sy+p.by,A,1),c1=ik(hx,hy,p.cx,p.cy,L,-1),d=ik(hx,hy,p.dx,p.dy,L,-1);
 return{hip:w(hx,hy),neck:w(sx,sy),head:w(...hd),a1:w(a[0],a[1]),a2:w(a[2],a[3]),b1:w(b[0],b[1]),b2:w(b[2],b[3]),c1:w(c1[0],c1[1]),c2:w(c1[2],c1[3]),d1:w(d[0],d[1]),d2:w(d[2],d[3]),S,ang:h.rot+ha*f}}
export function draw(g,h,j,col=RED,w=8){const S=j.S,P=(...a)=>{g.moveTo(...a[0]);for(let i=1;i<a.length;i++)g.lineTo(...a[i])};g.lineCap=g.lineJoin='round';g.lineWidth=w*S;g.strokeStyle=g.fillStyle=col;g.beginPath();P(j.a2,j.a1,j.neck,j.hip,j.c1,j.c2);P(j.b2,j.b1,j.neck);P(j.hip,j.d1,j.d2);P(j.neck,j.head);g.stroke();g.beginPath();g.arc(...j.head,(8.5+w/2)*S,0,7);g.fill()}
// other ways to draw him, for Multi-verse fight
let tiny;export function drawIn(style,g,h,j){if(style===0){for(let i=0;i<3;i++){g.save();g.translate((Math.random()-.5)*4,(Math.random()-.5)*4);draw(g,h,j,'#222',2.2);g.restore()}}
 else if(style===1){draw(g,h,j,'#000',15);draw(g,h,j,'#ffd400',8)}
 else if(style===2){g.save();g.shadowColor='#0ff';g.shadowBlur=22;draw(g,h,j,'#e8ffff',5);draw(g,h,j,'#e8ffff',5);g.restore()}
 else{tiny||=document.createElement('canvas');tiny.width=34;tiny.height=34;const t=tiny.getContext('2d');t.setTransform(1/6,0,0,1/6,17-h.x/6,24-(h.y-40)/6);draw(t,h,j,'#3cff5a',10);g.imageSmoothingEnabled=false;g.drawImage(tiny,h.x-102,h.y-184,204,204);g.imageSmoothingEnabled=true}}
