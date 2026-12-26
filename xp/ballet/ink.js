// Ink and blush: a dry brush whose line is redrawn a little differently each time.
export function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
export function spline(P,step=5){if(P.length<3){P=[P[0],[(P[0][0]+P[1][0])/2,(P[0][1]+P[1][1])/2],P[1]]}
 const out=[],n=P.length;for(let i=0;i<n-1;i++){const a=P[i-1]||P[i],b=P[i],c=P[i+1],d=P[i+2]||c,L=Math.hypot(c[0]-b[0],c[1]-b[1]),k=Math.max(2,Math.ceil(L/step));
  // centripetal keeps long and short spans from overshooting
  const T=(p,q)=>Math.max(1e-3,Math.sqrt(Math.hypot(q[0]-p[0],q[1]-p[1]))),t1=T(a,b),t2=T(b,c),t3=T(c,d);
  const m=j=>{const m1=i?t2*((b[j]-a[j])/t1-(c[j]-a[j])/(t1+t2)+(c[j]-b[j])/t2):c[j]-b[j],m2=i<n-2?t2*((c[j]-b[j])/t2-(d[j]-b[j])/(t2+t3)+(d[j]-c[j])/t3):c[j]-b[j];return[m1,m2]},mx=m(0),my=m(1);
  for(let s=0;s<k;s++){const u=s/k,u2=u*u,u3=u2*u,h=[2*u3-3*u2+1,u3-2*u2+u,-2*u3+3*u2,u3-u2];out.push([h[0]*b[0]+h[1]*mx[0]+h[2]*c[0]+h[3]*mx[1],h[0]*b[1]+h[1]*my[0]+h[2]*c[1]+h[3]*my[1]])}}
 out.push(P[n-1]);return out}
// low-frequency wobble, new for every seed: the line is redrawn, the shape stays
function wobble(pts,r,amp){const n=Math.max(3,Math.min(9,Math.round(pts.length/11)+2)),K=Array.from({length:n},()=>[(r()-.5)*2*amp,(r()-.5)*2*amp]);return pts.map((p,i)=>{const u=i/(pts.length-1)*(n-1),k=Math.min(n-2,Math.floor(u)),f=u-k,s=f*f*(3-2*f);return[p[0]+K[k][0]*(1-s)+K[k+1][0]*s,p[1]+K[k][1]*(1-s)+K[k+1][1]*s]})}
function ribbon(g,pts,wf){const L=[],R=[],n=pts.length;for(let i=0;i<n;i++){const a=pts[Math.max(0,i-1)],b=pts[Math.min(n-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,w=wf(i/(n-1))/2,nx=-(b[1]-a[1])/l*w,ny=(b[0]-a[0])/l*w;L.push([pts[i][0]+nx,pts[i][1]+ny]);R.push([pts[i][0]-nx,pts[i][1]-ny])}
 g.beginPath();g.moveTo(...L[0]);for(const p of L)g.lineTo(...p);const e=pts[n-1];g.arc(e[0],e[1],Math.max(.2,wf(1)/2),0,7);for(const p of R.reverse())g.lineTo(...p);g.closePath();g.fill();g.beginPath();g.arc(pts[0][0],pts[0][1],Math.max(.2,wf(0)/2),0,7);g.fill()}
const st={color:'#15110f',w:5.6,amp:2,taper:.12};
const hash=s=>{let h=7;for(let i=0;i<s.length;i++)h=h*31+s.charCodeAt(i)|0;return h>>>0};
export function draw(g,S,seed,idle=1){for(const s of S){if(s.erase){g.globalCompositeOperation='destination-out';g.globalAlpha=1;g.fillStyle='#000';g.beginPath();s.pts.forEach((p,k)=>k?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.fill();g.globalCompositeOperation='source-over';continue}
 // the pressure pattern belongs to the stroke, the wobble to the redraw
 const id=hash(s.name),r=rng(seed*977+id),fixed=rng(id),ph=fixed()*6.3,fr=1+fixed()*1.4,jit=r()*.5*idle,base=st.w*(/face|lash|brow|ear/.test(s.name)?.72:1)*s.w,line=spline(s.pts,6),pts=wobble(line,r,st.amp*idle),tp=st.taper;
 const wf=u=>{const e=Math.min(1,Math.min(u,1-u)/.09),t=tp+(1-tp)*Math.sqrt(Math.max(0,e));return Math.max(.5,base*t*(1+.62*Math.sin(u*6.28*fr+ph+jit)-.05))};
 g.fillStyle=s.col||st.color;g.globalAlpha=s.fine?.55:1;ribbon(g,pts,wf);if(!s.fine&&s.w>.6){g.globalAlpha=.55;ribbon(g,wobble(line,r,st.amp*(1.2+1.2*idle)),u=>.9+.5*Math.sin(u*9+ph))}g.globalAlpha=1}}
// paper grain bites into the line; drawn once into tiles, then reused
const tiles=[];export function grain(g,[X,Y,w,h],seed,size){const k=seed&3;if(!tiles[k]){const t=document.createElement('canvas');t.width=t.height=512;const c=t.getContext('2d'),r=rng(k+3);for(let i=0;i<5200;i++){c.globalAlpha=.35+.5*r();const q=size*1.3;c.fillRect(r()*512,r()*512,q*(.5+r()),q*(.5+r()))}tiles[k]=t}
 g.save();g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='destination-out';g.beginPath();g.rect(X,Y,w,h);g.clip();for(let x=X-X%512;x<X+w;x+=512)for(let y=Y-Y%512;y<Y+h;y+=512)g.drawImage(tiles[k],x,y);g.restore()}
