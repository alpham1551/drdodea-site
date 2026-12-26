// Scissors: shapes, paper grain, and sheets of card. Everything is cut once while loading and kept as small pictures.
export const TAU=Math.PI*2,lerp=(a,b,t)=>a+(b-a)*t,cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),smooth=u=>(u=cl(u),u*u*(3-2*u));
let R;export const seed=s=>{R=()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};seed(41);export const rr=(a,b)=>a+(b-a)*R();
export const cv=(w,h)=>{const c=document.createElement('canvas');c.width=Math.ceil(w);c.height=Math.ceil(h);return c};
export const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),mix=(a,b,t)=>{a=hex(a);b=hex(b);return'#'+a.map((v,i)=>Math.round(lerp(v,b[i],t)).toString(16).padStart(2,'0')).join('')};
// smooth line through points [x,y,halfwidth]; a point given twice is a sharp corner
export const spl=(p,closed=false,step=4)=>{const o=[],n=p.length,at=i=>closed?p[(i+n)%n]:p[cl(i,0,n-1)];for(let i=0;i<(closed?n:n-1);i++){const a=at(i-1),b=at(i),c=at(i+1),d=at(i+2),m=Math.max(1,Math.ceil(Math.hypot(c[0]-b[0],c[1]-b[1])/step));for(let k=0;k<m;k++){const t=k/m,f=j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t);o.push([f(0),f(1),b[2]==null?0:f(2)])}}if(!closed)o.push([p[n-1][0],p[n-1][1],p[n-1][2]||0]);return o};
export const fill=(g,p)=>{g.beginPath();p.forEach((q,i)=>g[i?'lineTo':'moveTo'](q[0],q[1]));g.closePath();g.fill()};
export const cut=(g,p)=>fill(g,spl(p,true));
export const limb=(g,p,step=4)=>{const s=spl(p,false,step),l=[],r=[];s.forEach((q,i)=>{const a=s[Math.max(0,i-1)],b=s[Math.min(s.length-1,i+1)],m=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/m,ny=(b[0]-a[0])/m;l.push([q[0]+nx*q[2],q[1]+ny*q[2]]);r.push([q[0]-nx*q[2],q[1]-ny*q[2]])});fill(g,[...l,...r.reverse()]);for(const q of[s[0],s[s.length-1]]){g.beginPath();g.arc(q[0],q[1],Math.max(.1,q[2]),0,TAU);g.fill()}};
export const leaf=(g,x,y,a,l,w)=>{const c=Math.cos(a),s=Math.sin(a);g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+c*l*.45-s*w,y+s*l*.45+c*w,x+c*l,y+s*l);g.quadraticCurveTo(x+c*l*.45+s*w,y+s*l*.45-c*w,x,y);g.fill()};
export const star=(g,x,y,r,n=5,k=.42,a0=-Math.PI/2)=>{g.beginPath();for(let i=0;i<n*2;i++){const a=a0+i*Math.PI/n,q=i%2?r*k:r;g[i?'lineTo':'moveTo'](x+Math.cos(a)*q,y+Math.sin(a)*q)}g.closePath();g.fill()};
export const disc=(g,x,y,r)=>{g.beginPath();g.arc(x,y,r,0,TAU);g.fill()};
export const punch=(g,f)=>{g.save();g.globalCompositeOperation='destination-out';f(g);g.restore()};
// paper grain: mottled pulp, laid fibres, relief lit from above; tiles without a seam
let GR;export function grain(){if(GR)return GR;const N=512,TB=new Float32Array(65536);seed(5);for(let i=0;i<65536;i++)TB[i]=R();const h=new Float32Array(N*N);
 for(const[c,a]of[[2,.8],[1,.75],[8,.9]]){const M=N/c;for(let y=0;y<N;y++){const Y=y/c,j=Y|0,v0=Y-j,v=v0*v0*(3-2*v0),r0=j%M*N%65536,r1=(j+1)%M*N%65536;for(let x=0;x<N;x++){const X=x/c,i=X|0,u0=X-i,u=u0*u0*(3-2*u0),p=i%M+c*7,q=(i+1)%M+c*7;h[y*N+x]+=a*((TB[r0+p&65535]*(1-u)+TB[r0+q&65535]*u)*(1-v)+(TB[r1+p&65535]*(1-u)+TB[r1+q&65535]*u)*v)}}}
 GR=cv(N,N);const g=GR.getContext('2d'),I=g.createImageData(N,N),D=new Uint32Array(I.data.buffer);for(let y=0;y<N;y++)for(let x=0;x<N;x++){const k=y*N+x,e=h[k]-h[(y+N-1)%N*N+(x+N-1)%N],v=cl(128+e*66+(h[k]-1.22)*12,0,255)|0;D[k]=0xff000000|v<<16|v<<8|v}g.putImageData(I,0,0);
 g.lineCap='round';for(let i=0;i<240;i++){const x=rr(0,N),y=rr(0,N),a=rr(0,TAU),l=rr(8,30),bx=rr(-9,9),by=rr(-9,9);g.strokeStyle=R()<.5?'rgba(255,255,255,.13)':'rgba(0,0,0,.12)';g.lineWidth=rr(.6,1.3);for(const ox of[-N,0,N])for(const oy of[-N,0,N]){if(x+ox<-40||x+ox>N+40||y+oy<-40||y+oy>N+40)continue;g.beginPath();g.moveTo(x+ox,y+oy);g.quadraticCurveTo(x+ox+bx,y+oy+by,x+ox+Math.cos(a)*l,y+oy+Math.sin(a)*l);g.stroke()}}
 return GR}
/* a sheet = one finished picture, w x h drawing units from corner x,y at d pixels per unit, built from cards glued on top of each other */
export function sheet(x,y,w,h,d){const c=cv(w*d,h*d),G=c.getContext('2d'),W=c.width,H=c.height,mk=()=>cv(W,H),M=mk(),E=mk(),T=mk(),m=M.getContext('2d'),e=E.getContext('2d'),t=T.getContext('2d'),SM=mk(),sm=SM.getContext('2d');
 const base=g=>g.setTransform(d,0,0,d,-x*d,-y*d),clr=g=>{g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.clearRect(0,0,W,H)};
 const s={c,g:G,x,y,w,h,d,card(shape,col,o={}){const{lift=8,glow=0,glowCol='#ffd58a',gr=560,sh=.5,edge=.55,cx=800,cy=352,grad=null,ga=.55}=o;
  clr(m);base(m);m.fillStyle=m.strokeStyle='#000';m.lineCap=m.lineJoin='round';shape(m);
  clr(e);e.drawImage(M,0,0);e.globalCompositeOperation='source-in';base(e);if(grad){const q=e.createLinearGradient(...grad.v);grad.c.forEach((k,i)=>q.addColorStop(i/(grad.c.length-1),k));e.fillStyle=q}else e.fillStyle=col;e.fillRect(x,y,w+2,h+2);
  e.globalCompositeOperation='source-atop';if(glow){const q=e.createRadialGradient(cx,cy,10,cx,cy,gr),[a,b,k]=hex(glowCol);q.addColorStop(0,`rgba(${a},${b},${k},${glow})`);q.addColorStop(.5,`rgba(${a},${b},${k},${glow*.36})`);q.addColorStop(1,`rgba(${a},${b},${k},0)`);e.fillStyle=q;e.fillRect(x,y,w+2,h+2)}
  e.setTransform(1,0,0,1,0,0);if(edge){const rim=(dx,dy,k,al)=>{clr(t);t.fillStyle=k;t.fillRect(0,0,W,H);t.globalCompositeOperation='destination-out';t.drawImage(M,dx,dy);e.globalAlpha=al;e.drawImage(T,0,0);e.globalAlpha=1};rim(.7*d,1.35*d,'#fff3d2',edge);rim(-.7*d,-1.2*d,'#14061c',edge*.55)}
  // grain only where there is paper
  clr(t);t.drawImage(E,0,0);t.globalCompositeOperation='overlay';t.globalAlpha=ga;t.fillStyle=t.createPattern(grain(),'repeat');const ox=rr(0,512)|0;t.translate(-ox,-ox);t.fillRect(0,0,W+512,H+512);t.setTransform(1,0,0,1,0,0);t.globalAlpha=1;t.globalCompositeOperation='destination-in';t.drawImage(M,0,0);
  if(sh)for(const[b,oy,al]of[[lift*2.6,lift*1.1,sh],[lift*.7,lift*.35,sh*.9]]){G.save();G.shadowColor=`rgba(26,6,30,${al})`;G.shadowBlur=b*d;G.shadowOffsetY=oy*d;G.drawImage(M,0,0);G.restore()}
  G.drawImage(T,0,0);sm.drawImage(M,0,0);return s},
  mask:SM,free(){for(const k of[M,E,T,SM])k.width=k.height=0;return s}};return s}
// all small pieces share one picture, so the graphics chip draws them in one go
export function atlas(N=2048){const c=cv(16,16),L=[];const add=k=>{const r=[0,0,k.width,k.height];L.push([k,r]);return r};
 return{c,add,
 // tallest first, in rows; then the single cuttings are thrown away
 pack(){L.sort((a,b)=>b[1][3]-a[1][3]);let x=0,y=0,row=0;for(const[,r]of L){if(x+r[2]+3>N){x=0;y+=row+3;row=0}r[0]=x;r[1]=y;x+=r[2]+3;row=Math.max(row,r[3])}c.width=N;c.height=y+row+2;const g=c.getContext('2d');for(const[k,r]of L){g.drawImage(k,r[0],r[1]);k.width=k.height=0}L.length=0;return c.height},
 /* piece: cards -> picture, pale edge (thickness of the card), soft shadow */
 piece(b,cards,o={}){const d=o.d||1.32,p=o.pad??3,s=sheet(b[0]-p,b[1]-p,b[2]-b[0]+2*p,b[3]-b[1]+2*p,d);for(const k of cards)s.card(k[0],k[1],{lift:2.5,sh:.45,edge:.3,...k[2]});const r={x:s.x,y:s.y,w:s.w,h:s.h,m:add(s.c)};
  if(o.flat!==1){const t=cv(s.c.width,s.c.height),q=t.getContext('2d');q.drawImage(s.mask,0,0);q.globalCompositeOperation='source-in';q.fillStyle=o.rim||'#ffeccb';q.fillRect(0,0,t.width,t.height);if(!o.tents)r.e=add(t);
   const bl=o.blur??7,z=.5,P=bl*2.2,u=cv((s.w+2*P)*d*z,(s.h+2*P)*d*z),v=u.getContext('2d');v.shadowColor='#1a061e';v.shadowBlur=bl*2*d*z;v.shadowOffsetX=5000;v.drawImage(s.mask,P*d*z-5000,P*d*z,s.w*d*z,s.h*d*z);r.sx=s.x-P;r.sy=s.y-P;r.sw=s.w+2*P;r.sh=s.h+2*P;
   // a piece that bends: its shadow in overlapping lengths that fade into each other
   if(o.tents){const n=o.tents,L=o.len/n;r.t=[];for(let k=0;k<n;k++){const c=(k+.5)*L,a=k?c-L:r.sx,b=k<n-1?c+L:r.sx+r.sw,q=cv((b-a)*d*z,u.height),w=q.getContext('2d');w.drawImage(u,(r.sx-a)*d*z,0);w.globalCompositeOperation='destination-in';const G=w.createLinearGradient(0,0,q.width,0),m=(c-a)/(b-a);G.addColorStop(0,k?'rgba(0,0,0,0)':'#000');G.addColorStop(m,'#000');G.addColorStop(1,k<n-1?'rgba(0,0,0,0)':'#000');w.fillStyle=G;w.fillRect(0,0,q.width,q.height);r.t.push({s:add(q),x:a,w:b-a,c})}u.width=0}else r.s=add(u)}
  s.free();return r}}}
