// Cut glass and lead as triangles. One vertex = 36 bytes: place, colour, glass coordinates, seed, kind, middle of its pane.
// kinds: 0 glass, 1 glass with painted vines, 2 glass painted as chain mail, 3 lead, 4 thin painted line, 5 soft shadow line, 6 lead dot, 7 painted dot
export const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
export const pack=(c,k=1,a=1)=>{const f=v=>Math.max(0,Math.min(255,v*k))|0;return(f(c[0])|f(c[1])<<8|f(c[2])<<16|((a*255)&255)<<24)>>>0};
let seed=11;export const reseed=s=>{seed=s},rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647},R=(a,b)=>a+(b-a)*rnd();
export const vary=(h,a=.12)=>{const c=typeof h=='string'?rgb(h):h,k=1+R(-a,a);return c.map(v=>v*k*(1+R(-a,a)*.35))};
export const LEAD=pack([255,255,255]),INK=[26,14,8],ink=a=>pack(INK,1,a);
// a glass recipe for a pane with n corners at glass coordinates uv (x,y,x,y,...)
export function glass(uv,hex,o={}){const n=uv.length/2,c=vary(hex,o.v??.12),a=o.a??R(0,6.283);let mx=0,my=0,r=1;for(let i=0;i<n;i++){mx+=uv[2*i]/n;my+=uv[2*i+1]/n}for(let i=0;i<n;i++)r=Math.max(r,hyp(uv[2*i]-mx,uv[2*i+1]-my));
 const col=new Uint32Array(n),d=o.drift??.24;for(let i=0;i<n;i++)col[i]=pack(c,.97+d*((uv[2*i]-mx)*Math.cos(a)+(uv[2*i+1]-my)*Math.sin(a))/r);return{n,uv:Float32Array.from(uv),col,mid:pack(c),mx,my,seed:o.seed??rnd(),kind:o.kind||0,c}}
const CORN=new Int32Array(4096),S=9;export const hyp=(x,y)=>Math.sqrt(x*x+y*y);
export class Batch{
 constructor(nv=4096,ni=12288){this.f=new Float32Array(nv*S);this.u=new Uint32Array(this.f.buffer);this.i=new Uint32Array(ni);this.v=this.n=0;this.cx=this.cy=0;this.under=null;this.uw=7}
 clear(){this.v=this.n=0}
 room(v,n){if((this.v+v)*S>this.f.length){const f=new Float32Array(Math.max(this.f.length*2,(this.v+v)*S));f.set(this.f);this.f=f;this.u=new Uint32Array(f.buffer)}if(this.n+n>this.i.length){const i=new Uint32Array(Math.max(this.i.length*2,this.n+n));i.set(this.i);this.i=i}}
 put(x,y,c,u,v,p,k){const o=this.v++*S,f=this.f;f[o]=x;f[o+1]=y;this.u[o+2]=c;f[o+3]=u;f[o+4]=v;f[o+5]=p;f[o+6]=k;f[o+7]=this.cx;f[o+8]=this.cy}
 mid(P,n){let x=0,y=0;for(let i=0;i<n;i++){x+=P[2*i];y+=P[2*i+1]}this.cx=x/n;this.cy=y/n}
 // fill seen from its own middle; right for every shape that is not too bent
 fan(P,g){const n=g.n;this.room(n+1,n*3);this.mid(P,n);const b=this.v,I=this.i;this.put(this.cx,this.cy,g.mid,g.mx,g.my,g.seed,g.kind);for(let i=0;i<n;i++)this.put(P[2*i],P[2*i+1],g.col[i],g.uv[2*i],g.uv[2*i+1],g.seed,g.kind);let k=this.n;for(let i=0;i<n;i++){I[k++]=b;I[k++]=b+1+i;I[k++]=b+1+(i+1)%n}this.n=k}
 // fill between two sides: corners 0..m-1 go down one side, m..2m-1 come back up the other
 strip(P,g,uv=g.uv){const n=g.n,m=n>>1;this.room(n,m*6);this.mid(P,n);const b=this.v,I=this.i;for(let i=0;i<n;i++)this.put(P[2*i],P[2*i+1],g.col[i],uv[2*i],uv[2*i+1],g.seed,g.kind);let k=this.n;for(let i=0;i<m-1;i++){const a=b+i,c=b+n-1-i;I[k++]=a;I[k++]=a+1;I[k++]=c;I[k++]=c;I[k++]=a+1;I[k++]=c-1}this.n=k}
 line(P,n,w,closed,kind=3,col=LEAD){if(n<2)return;const h=w/2,H=kind==5?w:h+1.3,N=closed?n+1:n;this.room(N*2,N*6);const b=this.v,I=this.i;
  const f=this.f,U=this.u,mx=this.cx,my=this.cy;let o=b*S,ax,ay,la,sh=0;{const a=closed?n-1:0;ax=P[0]-P[2*a];ay=P[1]-P[2*a+1];la=Math.sqrt(ax*ax+ay*ay);if(la>1e-4){ax/=la;ay/=la}}
  for(let k=0;k<N;k++){const i=k<n?k:0,c=i+1<n?i+1:closed?0:i,x=P[2*i],y=P[2*i+1];let bx=P[2*c]-x,by=P[2*c+1]-y;const q=Math.sqrt(bx*bx+by*by);if(q>1e-4){bx/=q;by/=q}else{bx=ax;by=ay}if(la<=1e-4){ax=bx;ay=by}
   let tx=ax+bx,ty=ay+by;const t=Math.sqrt(tx*tx+ty*ty);if(t<.05){tx=ax;ty=ay}else{tx/=t;ty/=t}const cs=tx*ax+ty*ay,mi=H*(cs<.59?1.7:1/cs),nx=-ty*mi,ny=tx*mi;if(kind==3&&k<n&&(closed||k&&k<n-1)&&ax*bx+ay*by<.72)CORN[sh++]=i;
   f[o]=x+nx;f[o+1]=y+ny;U[o+2]=col;f[o+3]=H;f[o+4]=h;f[o+5]=0;f[o+6]=kind;f[o+7]=mx;f[o+8]=my;o+=9;f[o]=x-nx;f[o+1]=y-ny;U[o+2]=col;f[o+3]=-H;f[o+4]=h;f[o+5]=0;f[o+6]=kind;f[o+7]=mx;f[o+8]=my;o+=9;ax=bx;ay=by;la=1}
  this.v=b+N*2;
  let k=this.n;for(let j=0;j<N-1;j++){const a=b+2*j;I[k++]=a;I[k++]=a+1;I[k++]=a+2;I[k++]=a+2;I[k++]=a+1;I[k++]=a+3}this.n=k;
  for(let i=0;i<sh;i++)this.dot(P[2*CORN[i]],P[2*CORN[i]+1],h*1.06,6,col);
  if(!closed&&kind!=5){this.dot(P[0],P[1],h,kind==3?6:7,col);this.dot(P[2*n-2],P[2*n-1],h,kind==3?6:7,col)}}
 dot(x,y,r,kind,col){const h=r+1.3;this.room(4,6);const b=this.v,I=this.i;this.put(x-h,y-h,col,-h,-h,r,kind);this.put(x+h,y-h,col,h,-h,r,kind);this.put(x+h,y+h,col,h,h,r,kind);this.put(x-h,y+h,col,-h,h,r,kind);let k=this.n;I[k++]=b;I[k++]=b+1;I[k++]=b+2;I[k++]=b;I[k++]=b+2;I[k++]=b+3;this.n=k}
 // a pane: glass, a smear of old dirt along the lead, the lead itself; and its outline for the thick lead around the whole figure
 pane(P,g,w=4.6,o){let ar=0,pe=1;const n=g.n;for(let i=0,j=n-1;i<n;j=i++){ar+=P[2*j]*P[2*i+1]-P[2*i]*P[2*j+1];pe+=hyp(P[2*i]-P[2*j],P[2*i+1]-P[2*j+1])}const th=Math.max(.22,Math.min(1,Math.abs(ar)/pe/6.5));/* a sliver gets a thin lead, so folded glass never turns into a black knot */this.thin=th;w*=th;if(o&&o.strip)this.strip(P,g,o.uv);else this.fan(P,g);if(w){if(!(o&&o.clean))this.line(P,g.n,w+9*th,1,5,ink(.30));this.line(P,g.n,w,1)}if(this.under)this.under.line(P,g.n,w+this.uw*Math.max(.45,th),1,3,BLACK)}
}
export const BLACK=pack([120,120,120]);
// smooth curve through points; closed or open; returns flat [x,y,...]
const cr=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);
export function smooth(p,k,closed){const n=p.length,o=[],q=i=>closed?p[(i+n)%n]:p[Math.max(0,Math.min(n-1,i))];for(let i=0;i<(closed?n:n-1);i++)for(let j=0;j<k;j++)for(const z of[0,1])o.push(cr(q(i-1)[z],q(i)[z],q(i+1)[z],q(i+2)[z],j/k));if(!closed)o.push(...p[n-1]);return o}
export const table=(l,y)=>{let i=0;while(i<l.length-2&&l[i+1][0]<y)i++;const a=l[i],b=l[i+1],u=Math.max(0,Math.min(1,(y-a[0])/(b[0]-a[0])));return a[1]+(b[1]-a[1])*u};
