// Turns a word into solid 3D letters, from the outlines in letters.json
import * as T from 'three';
const font=await(await fetch('letters.json')).json(),U=700,cache={};
// outlines -> shapes with holes, by which outline sits inside which
function shapes(sp){const cs=sp.subPaths.map(p=>p.getPoints(5).filter((v,i,a)=>v.distanceTo(a[(i+1)%a.length])>1e-4));
 const inside=(p,c)=>{let o=false;for(let i=0,j=c.length-1;i<c.length;j=i++)if((c[i].y>p.y)!==(c[j].y>p.y)&&p.x<(c[j].x-c[i].x)*(p.y-c[i].y)/(c[j].y-c[i].y)+c[i].x)o=!o;return o};
 const hole=cs.map((c,i)=>cs.filter((o,j)=>j!==i&&inside(c[0],o)).length%2===1),wind=(c,cw)=>T.ShapeUtils.isClockWise(c)===cw?c:c.slice().reverse();
 return cs.flatMap((c,i)=>{if(hole[i])return[];const s=new T.Shape(wind(c,false));cs.forEach((h,j)=>{if(hole[j]&&inside(h[0],c))s.holes.push(new T.Path(wind(h,true)))});return[s]})}
// userData: w and h of the word, drop = how far it hangs below the writing line
export function geo(t){if(cache[t])return cache[t];const cap=[],side=[];let x0=0;
 for(const ch of t){if(ch===' '){x0+=.3;continue}const g=font[ch],sp=new T.ShapePath();
  for(const[c,...a]of g.p){const n=a.map(v=>v/U);c==='M'?sp.moveTo(...n):c==='L'?sp.lineTo(...n):c==='Q'?sp.quadraticCurveTo(...n):sp.bezierCurveTo(...n)}
  const e=new T.ExtrudeGeometry(shapes(sp),{depth:1,bevelEnabled:false}),p=e.attributes.position;
  for(const gr of e.groups)for(let i=gr.start;i<gr.start+gr.count;i++)(gr.materialIndex?side:cap).push(p.getX(i)+x0,p.getY(i),p.getZ(i)-.5);
  x0+=g.w/U}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([...cap,...side],3));g.addGroup(0,cap.length/3,0);g.addGroup(cap.length/3,side.length/3,1);
 g.computeBoundingBox();const b=g.boundingBox;g.translate(-(b.min.x+b.max.x)/2,-b.min.y,0);g.userData={w:b.max.x-b.min.x,h:b.max.y-b.min.y,drop:b.min.y};return cache[t]=g}
