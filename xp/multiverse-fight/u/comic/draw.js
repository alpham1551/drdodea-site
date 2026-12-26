// Ink tools: brush strokes, flat shapes, costume pieces, dots. Everything is drawn on two canvases: colour and ink.
export const INK='#0b0714';
let sd=7;export const seed=n=>{sd=n};export const R=()=>(sd=(sd*16807)%2147483647)/2147483647,rr=(a,b)=>a+(b-a)*R(),lerp=(a,b,t)=>a+(b-a)*t,clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),smooth=u=>(u=clamp(u),u*u*(3-2*u));
export const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.lineCap=g.lineJoin='round';return g};
export const spline=(p,closed=true,n=9)=>{const o=[],N=p.length,at=i=>closed?p[(i+N)%N]:p[Math.max(0,Math.min(N-1,i))];
 for(let i=0;i<(closed?N:N-1);i++){const a=at(i-1),b=at(i),c=at(i+1),d=at(i+2),k=.5,m1=b[2]?[(c[0]-b[0])*.6,(c[1]-b[1])*.6]:[(c[0]-a[0])*k,(c[1]-a[1])*k],m2=c[2]?[(c[0]-b[0])*.6,(c[1]-b[1])*.6]:[(d[0]-b[0])*k,(d[1]-b[1])*k];
  for(let j=0;j<n;j++){const t=j/n,t2=t*t,t3=t2*t,h1=2*t3-3*t2+1,h2=t3-2*t2+t,h3=-2*t3+3*t2,h4=t3-t2;o.push([h1*b[0]+h2*m1[0]+h3*c[0]+h4*m2[0],h1*b[1]+h2*m1[1]+h3*c[1]+h4*m2[1]])}}
 if(!closed)o.push(p[N-1].slice(0,2));return o};
export const poly=p=>{const o=[];p.forEach((a,i)=>{const b=p[(i+1)%p.length];for(let j=0;j<5;j++)o.push([lerp(a[0],b[0],j/5),lerp(a[1],b[1],j/5)])});return o};
export const path=(g,s)=>{g.moveTo(s[0][0],s[0][1]);for(let i=1;i<s.length;i++)g.lineTo(s[i][0],s[i][1]);g.closePath()};
export const fill=(g,s,c)=>{g.beginPath();path(g,s);g.fillStyle=c;g.fill()};
const area=s=>s.reduce((a,p,i)=>{const q=s[(i+1)%s.length];return a+p[0]*q[1]-q[0]*p[1]},0);
export const contour=(g,s,w,sh=[-.6,.8])=>{const n=s.length,sg=area(s)>0?1:-1,out=[],inn=[];for(let i=0;i<n;i++){const a=s[(i-2+n)%n],b=s[(i+2)%n],dx=b[0]-a[0],dy=b[1]-a[1],m=Math.hypot(dx,dy)||1,nx=sg*dy/m,ny=-sg*dx/m,k=nx*sh[0]+ny*sh[1],t=w*(.42+.75*Math.max(0,k)+.12*Math.sin(i*.31));out.push([s[i][0]+nx*t*.75,s[i][1]+ny*t*.75]);inn.push([s[i][0]-nx*t*.35,s[i][1]-ny*t*.35])}
 g.fillStyle=INK;g.beginPath();for(let i=0;i<n;i++){const j=(i+1)%n;g.moveTo(...out[i]);g.lineTo(...out[j]);g.lineTo(...inn[j]);g.lineTo(...inn[i]);g.closePath()}g.fill('nonzero');g.strokeStyle=INK;g.lineWidth=w*.4;g.beginPath();path(g,s);g.stroke()};
export const flat1=()=>1;
export const brush=(g,p,w,prof=t=>Math.sin(Math.PI*Math.pow(t,.6)),col=INK)=>{const s=p.length>2?spline(p,false,10):[0,.25,.5,.75,1].map(t=>[lerp(p[0][0],p[1][0],t),lerp(p[0][1],p[1][1],t)]),l=[],r=[];s.forEach((q,i)=>{const a=s[Math.max(0,i-1)],b=s[Math.min(s.length-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],m=Math.hypot(dx,dy)||1,t=w/2*prof(i/(s.length-1))+.25;l.push([q[0]+dy/m*t,q[1]-dx/m*t]);r.push([q[0]-dy/m*t,q[1]+dx/m*t])});fill(g,[...l,...r.reverse()],col)};
export const dotPat=(g0,col,r,p=7)=>{const g=cv(p*2,p*2);g.fillStyle=col;for(const[x,y]of[[0,0],[p*2,0],[0,p*2],[p*2,p*2],[p,p]]){g.beginPath();g.arc(x,y,r,0,7);g.fill()}return g0.createPattern(g.canvas,'repeat')};
export const inClip=(g,s,f)=>{g.save();g.beginPath();path(g,s);g.clip();f(g);g.restore()};
export const cut=(K,s)=>{K.save();K.globalCompositeOperation='destination-out';fill(K,s,'#000');K.restore()};
export const cres=(g,s,dx,dy,c)=>inClip(g,s,()=>{g.beginPath();g.rect(-3000,-3000,8000,8000);path(g,s.map(p=>[p[0]-dx,p[1]-dy]));g.fillStyle=c;g.fill('evenodd')});
// a printed piece: flat colour, dotted half tone, solid shadow, light edge, ink
export const part=(C,K,s,c,o={})=>{const f=o.face||1,sx=-f*(o.s??11),sy=(o.s??11)*.55,h=o.h??4;fill(C,s,c);if(o.sh){cres(C,s,sx*1.9,sy*1.9,dotPat(C,o.sh,2.5,4));cres(C,s,sx,sy,o.sh)}if(o.hi)cres(C,s,f*h,-h*.7,o.hi);cut(K,s);if(o.k)inClip(K,s,o.k);contour(K,s,o.lw??5,[-f*.7,.7]);return s};
