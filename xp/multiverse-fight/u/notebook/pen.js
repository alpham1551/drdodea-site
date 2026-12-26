// The biro. Strokes are kept as points (x, y, half width, strength) instead of pixels, so the graphics chip can re-ink them every frame.
// Everything here runs once, while loading.
export const VN=4; // redrawings of every part, for the line boil
let b=1,w=1;const nx=s=>(s*48271)%2147483647;
export const seed=(n,v=0)=>{b=(n*7919+13)%2147483646+1;w=(n*104729+v*15485863+7)%2147483646+1};
const rnd=()=>{b=nx(b);w=nx(w);return(b*.8+w*.2)/2147483647};
export const R=(a,c)=>a+(c-a)*rnd();
export const NT=new Float32Array(65536);{let s=12345;for(let i=0;i<65536;i++)NT[i]=(s=nx(s))/2147483647}
const h2=(x,y)=>NT[(x&255)+(y&255)*256],sm=t=>t*t*(3-2*t);
export const n2=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),u=sm(x-i),v=sm(y-j),a=h2(i,j),b=h2(i+1,j),c=h2(i,j+1),d=h2(i+1,j+1);return a+(b-a)*u+(c-a+(a-b-c+d)*u)*v};
const n1=(x,s)=>n2(x,s*7.31+.5)*2-1;
export const V=(a,b)=>[a[0]-b[0],a[1]-b[1]],len=a=>Math.hypot(a[0],a[1]),mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
export function spline(p,closed){const o=[],n=p.length;if(n<3)return p;const at=i=>closed?p[(i+n)%n]:p[Math.max(0,Math.min(n-1,i))];for(let i=0;i<(closed?n:n-1);i++){const a=at(i-1),b=at(i),c=at(i+1),d=at(i+2),m=Math.max(2,Math.ceil(len(V(c,b))/6));for(let k=0;k<m;k++){const t=k/m,t2=t*t,t3=t2*t;o.push([0,1].map(q=>.5*(2*b[q]+(c[q]-a[q])*t+(2*a[q]-5*b[q]+4*c[q]-d[q])*t2+(3*b[q]-a[q]-3*c[q]+d[q])*t3)))}}o.push(closed?o[0]:p[n-1]);return o}
function resample(p,st){const o=[p[0]];let need=st;for(let i=1;i<p.length;i++){let a=p[i-1],b=p[i],L=len(V(b,a));while(L>=need){a=mix(a,b,need/L);o.push(a);L-=need;need=st}need-=L}const e=p[p.length-1];if(len(V(e,o[o.length-1]))>.4||o.length<2)o.push(e);return o}
// where strokes go; T moves and scales whatever is drawn next
let S=[],F=[];export const T={x:0,y:0,s:1,a:1};export const begin=()=>{S=[];F=[]},taken=()=>({S,F});
export function raw(p,c,w,a,wob,o={}){if(p.length<2)return;const st=o.st||4.5,q=resample(p,st),s=R(0,999),N=q.length,P=[];w*=o.tw||1;
 for(let i=0;i<N;i++){const t=i*st,x=q[i][0]+n1(t*.018+s,1)*wob+n1(t*.11+s,3)*wob*.28,y=q[i][1]+n1(t*.018+s,5)*wob+n1(t*.11+s,7)*wob*.28,e=N<4?(i&&i<N-1?1:.62):Math.min(1,.55+Math.min(i,N-1-i)*.2),f=.74+.42*n2(t*.035+s,9);P.push([T.x+x*T.s,T.y+y*T.s,w*f*e*.5*T.s,Math.min(1,a*f*(.75+.25*e)*T.a)])}
 S.push({p:P,c});if(o.blot!==0&&R(0,1)<Math.min(.25,N/140)){const j=R(0,1)<.6?N-1:Math.floor(R(0,N-1)),z=P[j];S.push({p:[[z[0]-.7,z[1],w*.42*T.s,.9*T.a],[z[0]+.8,z[1]+.3,w*.38*T.s,.9*T.a]],c})}}
// one confident line = two slightly different passes
export function pen(p,c,o={}){const{w=1.9,a=.85,wob=1,n=2,close=0,sharp=0}=o;for(let i=0;i<n;i++){let q=p.map(v=>[v[0]+R(-1,1)*wob*.55*(i?1:.3),v[1]+R(-1,1)*wob*.55*(i?1:.3)]);if(!sharp)q=spline(q,close);else if(close)q=[...q,q[0],mix(q[0],q[1],R(.02,.12))];raw(q,c,w*(i?.75:1),a*(i?.7:1),wob,o)}}
export const inside=(p,x,y)=>{let r=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[i],b=p[j];if((a[1]>y)!=(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])r=!r}return r};
const grow=(p,m)=>{let A=0;p.forEach((v,i)=>{const n=p[(i+1)%p.length];A+=v[0]*n[1]-n[0]*v[1]});const s=A>0?1:-1;return p.map((v,i)=>{const a=p[(i+p.length-1)%p.length],c=p[(i+1)%p.length],d=V(c,a),l=len(d)||1;return[v[0]+d[1]/l*m*s,v[1]-d[0]/l*m*s]})};
// blank paper inside a shape: strokes already there are cut away, and the shape is remembered as a fill
export function knock(poly,m=2.2,col){const p=grow(poly.map(v=>[T.x+v[0]*T.s,T.y+v[1]*T.s]),m*T.s);let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const v of p){x0=Math.min(x0,v[0]);x1=Math.max(x1,v[0]);y0=Math.min(y0,v[1]);y1=Math.max(y1,v[1])}
 const o=[];for(const s of S){let cur=[],hit=0;for(const v of s.p){if(v[0]>x0&&v[0]<x1&&v[1]>y0&&v[1]<y1&&inside(p,v[0],v[1])){hit=1;if(cur.length>1)o.push({p:cur,c:s.c});cur=[]}else cur.push(v)}if(!hit)o.push(s);else if(cur.length>1)o.push({p:cur,c:s.c})}S=o;F.push({p,col})}
// hatching by scanline, ends overshoot a little, lines bow slightly
export function hatch(p,c,o={}){const{ang=60,gap=4.5,w=1.15,a=.6,wob=.5,over=1.5,bow=2,skip=.03}=o,t=ang*Math.PI/180,C=Math.cos(t),Sn=Math.sin(t),r=p.map(v=>[v[0]*C+v[1]*Sn,-v[0]*Sn+v[1]*C]);let y0=1e9,y1=-1e9;for(const v of r){y0=Math.min(y0,v[1]);y1=Math.max(y1,v[1])}const bk=(x,y)=>[x*C-y*Sn,x*Sn+y*C];
 for(let y=y0+gap*R(.2,.8);y<y1;y+=gap*R(.72,1.28)){const xs=[];for(let i=0;i<r.length;i++){const a1=r[i],b1=r[(i+1)%r.length];if((a1[1]>y)!=(b1[1]>y))xs.push(a1[0]+(y-a1[1])/(b1[1]-a1[1])*(b1[0]-a1[0]))}xs.sort((q,z)=>q-z);
  for(let i=0;i+1<xs.length;i+=2){const l=xs[i+1]-xs[i],k=R(0,1),A=xs[i]+R(-over,over),B=xs[i+1]+R(-over,over),j1=R(-.6,.6),j2=R(-.6,.6),aa=a*R(.75,1.1);if(l<2.5||k<skip)continue;const b=Math.min(bow,l*.05);raw([bk(A,y+j1),bk((A+B)/2,y+b),bk(B,y+j2)],c,w,aa,wob,{st:Math.max(3,Math.min(o.st||9,l/2)),blot:0})}}}
export const part=(p,c,o={})=>{knock(o.sharp?p:spline(p,1).slice(0,-1),o.m??2.2,o.fill);if(o.h)for(const h of[].concat(o.h))hatch(h.p||p,c,h);if(o.line!==0)pen(p,c,{w:2.4,a:.93,wob:.9,close:1,sharp:o.sharp||0,...o.l})};
export const circ=(x,y,r,n=14,k=1)=>Array.from({length:n},(_,i)=>[x+Math.cos(i/n*6.283)*r,y+Math.sin(i/n*6.283)*r*k]);
export const place=(o,ang,s=1)=>(u,v)=>{const C=Math.cos(ang),n=Math.sin(ang);u*=s;v*=s;return[o[0]+u*C-v*n,o[1]+u*n+v*C]};
// polygon to triangles
export function ears(p){let A=0;p=p.filter((v,i)=>{const n=p[(i+1)%p.length];return Math.hypot(v[0]-n[0],v[1]-n[1])>.05});p.forEach((v,i)=>{const n=p[(i+1)%p.length];A+=v[0]*n[1]-n[0]*v[1]});if(A<0)p=p.slice().reverse();const id=p.map((_,i)=>i),o=[],cr=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);let g=0;
 while(id.length>3&&g++<4000){let ok=0;for(let i=0;i<id.length;i++){const a=p[id[(i+id.length-1)%id.length]],b=p[id[i]],c=p[id[(i+1)%id.length]];if(cr(a,b,c)<=0)continue;let clear=1;for(const k of id){const q=p[k];if(q===a||q===b||q===c)continue;if(cr(a,b,q)>=0&&cr(b,c,q)>=0&&cr(c,a,q)>=0){clear=0;break}}if(clear){o.push(a,b,c);id.splice(i,1);ok=1;break}}if(!ok)break}
 if(id.length==3)o.push(...id.map(i=>p[i]));return o}
// flat list for the fast emitters: x, y, half width (minus = first point of a stroke), strength (minus = blank paper)
export const flat=S=>{let n=0;for(const s of S)n+=s.p.length;const f=new Float32Array(n*4);let o=0;for(const s of S)s.p.forEach((v,i)=>{f[o++]=v[0];f[o++]=v[1];f[o++]=i?v[2]:-v[2];f[o++]=s.c=='W'?-v[3]:v[3]});return f};
let id=1;
// draw a part in all its redrawings; fn draws around 0,0
export function bake(fn){const n=id++,r={v:[],tri:null};for(let v=0;v<VN;v++){seed(n,v);begin();fn(v);r.v.push(flat(S));if(!v)r.tri=F.map(f=>({t:Float32Array.from(ears(f.p).flat()),col:f.col}))}return r}
