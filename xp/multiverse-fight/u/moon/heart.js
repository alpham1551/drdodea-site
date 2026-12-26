// Hearts: embroidered mission patches. Losing one pulls the thread out of its edge and the colour goes with it.
const path=(g,r)=>{g.beginPath();g.moveTo(0,r*.95);g.bezierCurveTo(-r*1.7,-r*.1,-r*.95,-r*1.25,0,-r*.4);g.bezierCurveTo(r*.95,-r*1.25,r*1.7,-r*.1,0,r*.95);g.closePath()};
const LEN=6.05,cache={};// length of the outline for r=1
function patch(on){if(cache[on])return cache[on];const c=document.createElement('canvas'),R=88;c.width=c.height=R*3;const g=c.getContext('2d');g.translate(R*1.5,R*1.5);
 g.save();g.shadowColor='rgba(0,0,0,.6)';g.shadowBlur=R*.12;g.shadowOffsetY=R*.05;path(g,R);g.fillStyle=on?'#1b5cff':'#74757a';g.fill();g.restore();g.save();path(g,R);g.clip();
 // satin stitch: short slanted threads, each a little lighter or darker
 let s=7;const rn=()=>(s=s*16807%2147483647)/2147483647;g.lineWidth=R*.042;g.lineCap='round';for(let y=-R;y<R;y+=R*.046)for(let x=-R*1.3;x<R*1.3;x+=R*.27){const k=rn(),X=x+(rn()-.5)*R*.12;g.strokeStyle=on?`rgba(${k>.5?'140,180,255':'4,20,110'},${.10+.24*Math.abs(k-.5)})`:`rgba(${k>.5?'255,255,255':'0,0,0'},${.05+.16*Math.abs(k-.5)})`;g.beginPath();g.moveTo(X,y);g.lineTo(X+R*.27,y-R*.11);g.stroke()}
 // the Moon and the path of a ship round it
 g.fillStyle=on?'#eef1f6':'#8f9094';g.beginPath();g.arc(-R*.06,-R*.02,R*.23,0,7);g.fill();g.fillStyle=on?'#b9c2d2':'#7d7e82';for(const[x,y,q]of[[-.13,-.07,.055],[.03,.05,.07],[-.02,-.13,.035]]){g.beginPath();g.arc(x*R,y*R,q*R,0,7);g.fill()}
 g.strokeStyle=on?'#ffffff':'#8f9094';g.lineWidth=R*.045;g.beginPath();g.ellipse(-R*.06,-R*.02,R*.52,R*.17,-.45,-.35,Math.PI+.35);g.stroke();
 const l=g.createLinearGradient(-R,-R,R,R);l.addColorStop(0,'rgba(255,255,255,.20)');l.addColorStop(.5,'rgba(255,255,255,0)');l.addColorStop(1,'rgba(0,0,0,.25)');g.fillStyle=l;g.fillRect(-2*R,-2*R,4*R,4*R);g.restore();return cache[on]=c}
const draw=(g,x,y,r,on,lost=-1,n=0)=>{const u=lost<0?-1:Math.min(1,lost),D=r*3,L=LEN*r;g.save();g.translate(x,y);if(u>=0)g.rotate(.10*Math.sin(u*22)*(1-u));
 g.drawImage(patch(!!on),-D/2,-D/2,D,D);if(u>=0&&!on){g.globalAlpha=1-u;g.drawImage(patch(true),-D/2,-D/2,D,D);g.globalAlpha=1}
 g.lineJoin='round';g.lineCap='butt';
 // needle holes stay behind when the thread is gone
 path(g,r*.98);if(!on){g.strokeStyle='rgba(20,21,24,.75)';g.lineWidth=r*.07;g.setLineDash([r*.055,r*.125]);g.stroke()}
 const left=on?1:u>=0?1-u:0;if(left>0){g.lineWidth=r*.20;g.strokeStyle='#0c2f9c';g.setLineDash([L*left,L*2]);g.stroke();g.lineWidth=r*.16;g.strokeStyle='#f3f5fa';const d=[];for(let a=0;a<L*left;a+=r*.115)d.push(r*.088,r*.027);d.push(0,L*2);g.setLineDash(d);g.stroke()}
 g.setLineDash([]);
 // the loose end: whips away while it is being pulled, then hangs
 if(!on){const k=u>=0?u:1,f=u>=0?1-.75*u:.0,w=u>=0?Math.sin(u*17+n):.0;g.strokeStyle=u>=0?`rgba(243,245,250,${1-.35*u})`:'rgba(190,192,198,.75)';g.lineWidth=r*.075;g.lineCap='round';g.beginPath();g.moveTo(0,r*.93);g.bezierCurveTo(r*(.25+.5*f),r*(1.15+.2*w),r*(-.25+1.3*f*k),r*(1.35-.9*f),r*(.12+1.9*f*k),r*(1.62-1.5*f*k+.25*w));g.stroke()}
 g.restore()};
// at rest each heart is one small ready-made picture, sharp at the size of the screen; only the breaking one is drawn live
const rest={};let made=0;export const heart=(g,x,y,r,on,lost=-1,n=0)=>{if(lost>=0)return draw(g,x,y,r,on,lost,n);const k=Math.hypot(g.getTransform().a,g.getTransform().b)||1,s=Math.max(8,Math.ceil(r*4*k)),id=(on?'a':'b')+s;let c=rest[id];if(!c){if(++made>8){for(const i in rest)delete rest[i];made=1}c=rest[id]=document.createElement('canvas');c.width=c.height=s;const q=c.getContext('2d');q.scale(s/(r*4),s/(r*4));draw(q,r*2,r*2,r,on)}g.drawImage(c,x-r*2,y-r*2,r*4,r*4)};
