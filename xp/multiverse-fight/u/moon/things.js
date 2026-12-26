// Moon, plain solids far away (lander, flag, rover) and the stones: made in code while loading. Vertex = place 3, normal 3, colour 3, metal 1.
import{nor,sub,crs,add}from'./rig.js';
const{sin,cos,PI,hypot}=Math;
export function builder(){const d=[],x=[];
 const face=(ps,c,m)=>{const n=nor(crs(sub(ps[1],ps[0]),sub(ps[2],ps[0]))),k=d.length/10;for(const p of ps)d.push(...p,...n,...c,m);for(let i=1;i<ps.length-1;i++)x.push(k,k+i,k+i+1)};
 const box=(p,s,c,m=0,ry=0,rz=0)=>{const q=(a,b,e)=>{let X=a*s[0]/2,Y=b*s[1]/2,Z=e*s[2]/2;[X,Y]=[X*cos(rz)-Y*sin(rz),X*sin(rz)+Y*cos(rz)];return[p[0]+X*cos(ry)-Z*sin(ry),p[1]+Y,p[2]+X*sin(ry)+Z*cos(ry)]};for(const e of[1,-1]){face(e>0?[q(-1,-1,1),q(1,-1,1),q(1,1,1),q(-1,1,1)]:[q(1,-1,-1),q(-1,-1,-1),q(-1,1,-1),q(1,1,-1)],c,m);face(e>0?[q(1,-1,1),q(1,-1,-1),q(1,1,-1),q(1,1,1)]:[q(-1,-1,-1),q(-1,-1,1),q(-1,1,1),q(-1,1,-1)],c,m);face(e>0?[q(-1,1,1),q(1,1,1),q(1,1,-1),q(-1,1,-1)]:[q(-1,-1,-1),q(1,-1,-1),q(1,-1,1),q(-1,-1,1)],c,m)}};
 // a (tapered) prism from a to b
 const rod=(a,b,ra,rb,n,c,m=0,rough=0)=>{const A=nor(sub(b,a)),U=nor(crs(A,Math.abs(A[1])>.9?[1,0,.13]:[0,1,.13])),W=crs(A,U),ring=(o,r,k)=>[...Array(n)].map((_,i)=>{const t=i/n*2*PI,j=r*(1+rough*(sin(i*7.1+k*3.3)*.5));return add(add(o,U,cos(t)*j),W,sin(t)*j)}),steps=rough?4:1;let P=ring(a,ra,0);face([...P].reverse(),c,m);for(let s=1;s<=steps;s++){const u=s/steps,Q=ring([0,1,2].map(i=>a[i]+(b[i]-a[i])*u),ra+(rb-ra)*u,s<steps?s:0);for(let i=0;i<n;i++)face([P[i],P[(i+1)%n],Q[(i+1)%n],Q[i]],c.map(v=>v*(rough?.85+.3*((i*5+s*3)%7)/7:1)),m);P=Q}face(P,c,m)};
 return{face,box,rod,out:()=>({v:new Float32Array(d),i:new Uint16Array(x)})}}
export function lander(){const b=builder(),F=[.80,.46,.13],W=[.74,.73,.70],D=[.05,.052,.06],G=[.40,.41,.43];
 b.rod([0,1.15,0],[0,2.65,0],2.1,2.1,8,F,.8,.05);b.rod([0,2.66,0],[0,2.82,0],2.0,1.75,8,D);b.rod([0,2.8,0],[0,4.1,0],1.62,1.1,7,W);b.rod([0,4.05,0],[0,4.75,0],.95,.55,12,W);b.rod([0,4.75,0],[0,5.0,0],.5,.3,12,D);
 b.box([1.25,3.3,.55],[.95,.85,.75],W,0,.3);b.box([.2,3.2,1.45],[1.1,1.0,.5],W);b.box([.2,3.45,1.72],[.42,.36,.05],D);b.box([-.75,3.55,1.38],[.36,.30,.05],D);b.rod([-1.45,2.9,.2],[-1.2,4.0,.2],.44,.44,12,F,.7,.05);b.rod([0,.45,0],[0,1.2,0],.78,.38,14,D);b.rod([.9,4.6,0],[1.05,5.35,0],.04,.04,6,G);b.rod([1.05,5.35,0],[1.32,5.62,.25],.12,.62,14,W);b.rod([-.4,4.6,0],[-.5,6.5,0],.03,.02,5,W);
 for(const[x,y,z]of[[1.5,3.9,1.0],[-1.5,3.9,-.9],[1.4,3.9,-1.0],[-1.3,3.9,1.1]]){b.box([x,y,z],[.26,.26,.26],G);b.rod([x+.1,y,z],[x+.38,y,z],.05,.13,8,D)}
 for(let i=0;i<4;i++){const a=i*PI/2+.6,c=cos(a),s=sin(a);b.rod([c*1.9,2.5,s*1.9],[c*3.5,.25,s*3.5],.10,.08,7,W);b.rod([c*1.7,1.3,s*1.7],[c*3.1,.85,s*3.1],.06,.06,5,F,.6);b.rod([c*3.5,.02,s*3.5],[c*3.5,.16,s*3.5],.62,.56,14,F,.7);b.box([c*2.12,1.95,s*2.12],[.06,1.3,1.35],i%2?D:F,i%2?0:.8,a)}
 // ladder, flag
 for(let i=0;i<7;i++)b.box([cos(.6)*(2.2+i*.18),2.3-i*.27,sin(.6)*(2.2+i*.18)],[.05,.04,.55],W,0,.6);b.rod([-6.2,0,2.4],[-6.2,2.5,2.4],.03,.03,6,G);b.box([-5.5,2.05,2.4],[1.4,.85,.02],[.62,.62,.60]);b.box([-5.5,2.05,2.42],[1.4,.24,.02],[.10,.20,.55]);
 b.box([-.5,6.52,0],[.17,.17,.17],[5,1.5,.5],2);return b.out()}
export function rover(){const b=builder(),W=[.72,.71,.68],D=[.07,.07,.075],F=[.78,.46,.14],G=[.4,.41,.43];b.box([0,.62,0],[2.5,.16,1.3],G);b.box([-.85,.86,0],[.75,.4,1.2],F,.6);b.box([1.0,.82,0],[.45,.30,1.1],W);for(const z of[.36,-.36]){b.box([.05,.86,z],[.5,.07,.5],D);b.box([-.22,1.12,z],[.07,.55,.5],D,0,0,.15);
  // two small riders
  b.box([.0,1.2,z],[.34,.6,.42],W);b.box([-.26,1.28,z],[.22,.62,.4],W);b.rod([.02,1.52,z],[.02,1.86,z],.17,.14,9,W);b.box([.17,1.70,z],[.05,.17,.2],F,.9);b.box([.32,.98,z],[.6,.2,.34],W)}
 for(const x of[-.95,.95])for(const z of[.75,-.75]){b.rod([x,.41,z-.12],[x,.41,z+.12],.41,.41,14,D);b.rod([x,.41,z-.13],[x,.41,z+.13],.22,.22,10,G);b.box([x,.88,z],[.9,.04,.3],F,.5)}
 b.rod([1.1,.95,.3],[1.1,2.1,.3],.03,.03,6,G);b.rod([1.1,2.1,.3],[1.25,2.32,.42],.06,.46,14,W);b.rod([-1.1,1,-.4],[-1.2,2.7,-.4],.015,.01,4,W);return b.out()}
// an icosphere, 2 rounds
export function ball(r=2){let P=[],F=[];const t=(1+Math.sqrt(5))/2;for(const[a,b]of[[1,t],[-1,t],[1,-t],[-1,-t]])P.push([a===undefined?0:-a,b,0]);P=[[-1,t,0],[1,t,0],[-1,-t,0],[1,-t,0],[0,-1,t],[0,1,t],[0,-1,-t],[0,1,-t],[t,0,-1],[t,0,1],[-t,0,-1],[-t,0,1]].map(nor);F=[[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]];
 for(let k=0;k<r;k++){const m=new Map,mid=(a,b)=>{const q=a<b?a+'_'+b:b+'_'+a;if(!m.has(q)){m.set(q,P.length);P.push(nor([0,1,2].map(i=>P[a][i]+P[b][i])))}return m.get(q)};F=F.flatMap(([a,b,c])=>{const x=mid(a,b),y=mid(b,c),z=mid(c,a);return[[a,x,z],[b,y,x],[c,z,y],[x,y,z]]})}return{v:new Float32Array(P.flat()),i:new Uint16Array(F.flat())}}
