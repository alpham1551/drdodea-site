// Computer world, the shapes: wire hulls with the direction of both neighbouring faces on every line, so the graphics chip can tell outline, crease and hidden line apart.
import{N,ARMS,add,sub,dot,nor,crs,mix}from'./rig.js';
const{sin,cos,PI,abs,min,max,sqrt}=Math,TAU=PI*2,mul=(a,k)=>a.map(c=>c*k),avg=l=>mul(l.reduce((a,b)=>add(a,b),[0,0,0]),1/l.length);
// line: ax ay az wa | bx by bz wb | n1 | n2 | width inner outline colour | bone0 bone1 order phase      (22 numbers)
// face: x y z w | n | glow | bone0 bone1                                                                 (10 numbers)
export class Mesh{constructor(){this.l=[];this.f=[]}
 line(a,b,n1,n2,w,i,o,c=0,B=[0,0],wa=0,wb=wa,ord=0,ph=-1){this.l.push(...a,wa,...b,wb,...(n1||[0,0,0]),...(n2||n1||[0,0,0]),w,i,o,c,B[0],B[1],ord,ph)}
 face(p,n,B=[0,0],w=0,glow=0){const W=i=>Array.isArray(w)?w[i]:w;for(let i=1;i<p.length-1;i++)for(const k of[0,i,i+1])this.f.push(...p[k],W(k),...n,glow,B[0],B[1])}
 path(p,n,w,i,c=1,B,wt=0){for(let k=0;k<p.length-1;k++)this.line(p[k],p[k+1],Array.isArray(n[0])?n[k]:n,null,w,i,i,c,B,Array.isArray(wt)?wt[k]:wt,Array.isArray(wt)?wt[k+1]:wt)}
 // stacked rings -> closed hull
 hull(R,B,o={}){const n=R[0].length,m=R.length,k=o.k??1,w=o.w??1.5,wt=i=>o.wt?o.wt[i]:0,cen=R.map(avg),nf=(i,j)=>{const a=R[i][j],b=R[i][(j+1)%n],d=R[i+1][j],e=R[i+1][(j+1)%n];let v=crs(sub(e,a),sub(d,b));if(dot(v,sub(avg([a,b,d,e]),mix(cen[i],cen[i+1],.5)))<0)v=mul(v,-1);return nor(v)},F=[];
  for(let i=0;i<m-1;i++){F[i]=[];for(let j=0;j<n;j++){F[i][j]=nf(i,j);const q=(j+1)%n;this.face([R[i][j],R[i][q],R[i+1][q],R[i+1][j]],F[i][j],B,[wt(i),wt(i),wt(i+1),wt(i+1)],o.glow||0)}}
  const c0=nor(sub(cen[0],cen[1])),c1=nor(sub(cen[m-1],cen[m-2]));this.face(R[0],c0,B,wt(0));this.face(R[m-1],c1,B,wt(m-1));
  for(let i=0;i<m;i++)for(let j=0;j<n;j++){const q=(j+1)%n;if(i<m-1&&!(o.skip&&j%o.skip))this.line(R[i][j],R[i+1][j],F[i][j],F[i][(j+n-1)%n],w,.33*k,1.18*k,0,B,wt(i),wt(i+1));else if(i<m-1)this.line(R[i][j],R[i+1][j],F[i][j],F[i][(j+n-1)%n],w,.12*k,1.15*k,0,B,wt(i),wt(i+1));
   const end=i==0||i==m-1;this.line(R[i][j],R[i][q],i?F[i-1][j]:c0,i<m-1?F[i][j]:c1,w*(end?1:.9),(end?o.end??.7:o.ring?.[i]??.28)*k,(end?.8:.85)*k,0,B,wt(i))}return R}
 // limb: profile [t along, half depth, half width, shift forward]
 seg(a,b,prof,B,hint=[0,0,1],o={}){const z=nor(sub(b,a)),x=nor(crs(hint,z)),y=crs(z,x),n=o.n??8,ph=o.ph??TAU/n/2;this.hull(prof.map(([t,rx,ry=rx,off=0])=>{const c=add(mix(a,b,t),x,off);return Array.from({length:n},(_,i)=>{const q=i/n*TAU+ph;return add(add(c,x,cos(q)*rx),y,sin(q)*ry)})}),B,o);
  const P=(t,q,up=1.05)=>{let i=0;while(i<prof.length-2&&prof[i+1][0]<t)i++;const A=prof[i],C=prof[i+1],u=(t-A[0])/(C[0]-A[0]),L=k=>(A[k]??(k==2?A[1]:0))*(1-u)+(C[k]??(k==2?C[1]:0))*u;return add(add(mix(a,b,t),x,L(3)+cos(q)*L(1)*up),y,sin(q)*L(2)*up)},Nn=q=>nor(add(mul(x,cos(q)),y,sin(q)));return{P,N:Nn,x,y,z}}
 trace(s,t,q,w,i,B,c=1){for(let k=0;k<t.length-1;k++)this.line(s.P(t[k],q[k]??q),s.P(t[k+1],q[k+1]??q),s.N(q[k]??q),null,w,i,i,c,B)}
 node(p,n,r,w,i,B,c=1,wt=0){const x=nor(crs(abs(n[1])>.9?[1,0,0]:[0,1,0],n)),y=crs(n,x),q=Array.from({length:6},(_,k)=>add(add(p,x,cos(k*PI/3)*r),y,sin(k*PI/3)*r));for(let k=0;k<6;k++)this.line(q[k],q[(k+1)%6],n,null,w,i,i,c,B,wt)}
 done(){const r={l:new Float32Array(this.l),f:new Float32Array(this.f)};this.l=this.f=null;return r}}

export function fighter(blue){const M=new Mesh();
 // --- torso: rings from the hips to the collar, bending at the waist. [height, depth, width, forward]
 const T=[[-.075,.085,.105,0],[-.03,.112,.142,-.004],[.035,.112,.150,-.002],[.105,.096,.128,.004],[.17,.094,.124,.008],[.245,.108,.142,.012],[.345,.128,.170,.017],[.44,.124,.186,.010],[.515,.088,.140,.002],[.56,.056,.068,.002]],TW=T.map(r=>min(1,max(0,(r[0]-.04)/.20))),n=10,B=[0,1];
 M.hull(T.map(([y,d,w,o])=>Array.from({length:n},(_,i)=>{const a=(i+.5)/n*TAU;return[o+cos(a)*d,y,sin(a)*w]})),B,{w:1.6,wt:TW,ring:[0,.55,.75,.35,.35,.25,.3,.4,.5]});
 const surf=(y,a,k=1.05)=>{let i=0;while(i<T.length-2&&T[i+1][0]<y)i++;const u=(y-T[i][0])/(T[i+1][0]-T[i][0]),L=q=>T[i][q]*(1-u)+T[i+1][q]*u;return{p:[L(3)+cos(a)*L(1)*k,y,sin(a)*L(2)*k],n:nor([cos(a)/L(1),0,sin(a)/L(2)]),w:TW[i]*(1-u)+TW[i+1]*u}},tr=(q,w,i,c=1)=>{for(let k=0;k<q.length-1;k++){const a=surf(...q[k]),b=surf(...q[k+1]);M.line(a.p,b.p,a.n,b.n,w,i,i*.8,c,B,a.w,b.w)}};
 for(const s of[1,-1]){tr([[.05,1.35*s],[.17,1.35*s],[.26,1.55*s],[.36,1.95*s],[.46,2.15*s]],2.3,1.0);tr([[.49,.95*s],[.40,.52*s],[.315,.12*s],[.30,0]],2.3,1.1);if(!blue)tr([[.42,.92*s],[.335,.46*s],[.262,.10*s],[.25,0]],2.1,1.0);tr([[.05,.62*s],[.12,.62*s],[.155,.40*s]],2.1,.85)}
 tr([[blue?.30:.25,0],[.05,0]],2.2,1);
 {const b=[];for(let i=0;i<=20;i++)b.push([.035,i/20*TAU]);tr(b,2.4,1.05)}
 // collar and neck
 M.hull([[.535,.066,.082],[.590,.054,.064]].map(([y,d,w],k)=>Array.from({length:8},(_,i)=>{const a=(i+.5)/8*TAU;return[.004+cos(a)*d+(k?.004:0),y,sin(a)*w]})),[1,2],{w:1.4,k:.9,wt:[0,.1]});
 M.hull([[.56,.044],[.60,.042],[.66,.040]].map(([y,d],k)=>Array.from({length:7},(_,i)=>{const a=i/7*TAU;return[.008+k*.008+cos(a)*d,y,sin(a)*d]})),[1,2],{w:1.2,k:.8,wt:[0,.4,1]});
 // back plate between the shoulders
 {const y0=.27,y1=.47,x=-.118,q=[[x+.012,y0,.05],[x+.012,y0,-.05],[x+.006,y1,-.075],[x+.006,y1,.075]],o=q.map((p,i)=>[p[0]-.034,p[1]+(i<2?.018:-.02),p[2]*.72]);M.hull([q,o],[1,1],{w:1.4,end:.8})}
 // --- helmet
 const H=N.head,hr=blue?[[-.150,.050,.048,.042],[-.108,.090,.074,.026],[-.045,.116,.094,.012],[.020,.127,.104,.004],[.080,.114,.094,-.008],[.122,.074,.064,-.018],[.143,.022,.020,-.022]]:[[-.150,.054,.036,.056],[-.108,.096,.070,.034],[-.045,.118,.094,.012],[.020,.126,.103,.002],[.075,.116,.092,-.012],[.115,.082,.058,-.026],[.142,.030,.018,-.040]],hB=[2,2],
 at=(y,a,k=1)=>{let i=0;while(i<hr.length-2&&hr[i+1][0]<y)i++;const u=(y-hr[i][0])/(hr[i+1][0]-hr[i][0]),L=q=>hr[i][q]*(1-u)+hr[i+1][q]*u;return[H[0]+L(3)+cos(a)*L(1)*k,H[1]+y,sin(a)*L(2)*k]},hn=a=>nor([cos(a)*.9,.08,sin(a)]);
 M.hull(hr.map(([y])=>Array.from({length:12},(_,i)=>at(y,(i+.5)/12*TAU))),hB,{w:1.5,ring:[0,.3,.25,.25,.3,.3]});
 // visor: a lit band round the front, open at the temples
 const vis=blue?[[.046,-.020],[.046,-.021],[.045,-.021],[.040,-.012],[.028,.004]]:[[.016,-.034],[.024,-.025],[.037,-.013],[.053,.006],[.066,.036]];
 for(const s of[1,-1]){const u=[],d=[],an=[];vis.forEach(([a,b],i)=>{const g=s*i*.40;an.push(hn(g));u.push(at(a,g,1.10));d.push(at(b,g,1.10))});for(let i=0;i<4;i++)M.face([u[i],u[i+1],d[i+1],d[i]],an[i],hB,0,1);M.path(u,an,2.4,1.5,1.45,hB);M.path(d,an,2.4,1.5,1.45,hB);M.line(u[4],d[4],an[4],null,2.2,1.4,1.4,1.45,hB);
  if(blue){M.node(at(-.018,s*1.92,1.05),hn(s*1.92),.026,2,1.2,hB);M.path([at(.028,s*2.1,1.04),at(.075,s*2.3,1.04),at(.105,s*2.6,1.05)],hn(s*2.3),2,1,1,hB);M.path([at(-.055,s*.55,1.05),at(-.082,s*.35,1.05),at(-.100,s*.30,1.05)],hn(s*.45),1.8,.9,1,hB)}
  else{M.path([at(-.045,s*1.45,1.05),at(-.085,s*1.1,1.05),at(-.105,s*.55,1.05)],hn(s*1.1),2.1,1,1,hB);M.path([at(-.055,s*.28,1.05),at(-.115,s*.24,1.05)],hn(s*.26),1.8,.9,1,hB);M.path([at(.02,s*1.75,1.04),at(-.03,s*2.0,1.04),at(-.09,s*2.1,1.04)],hn(s*2),1.8,.8,1,hB)}}
 if(!blue){// swept crest
  const up=[[.050,.142],[-.020,.208],[-.115,.222],[-.205,.170],[-.150,.098],[-.108,.020]],lo=[[.055,.112],[-.02,.126],[-.075,.112],[-.105,.080],[-.115,.045],[-.112,.0]],P=(p,z)=>[H[0]+p[0],H[1]+p[1],z];
  for(let i=0;i<5;i++)for(const s of[1,-1])M.face([P(up[i],.004*s),P(up[i+1],.004*s),P(lo[i+1],.020*s),P(lo[i],.020*s)],[0,0,s],hB);
  for(let i=0;i<5;i++)M.line(P(up[i],0),P(up[i+1],0),null,null,2.5,1.2,1.2,0,hB);for(const s of[1,-1])for(let i=1;i<5;i++)M.line(P(up[i],.004*s),P(lo[i],.02*s),[0,0,s],null,1.2,.5,.5,0,hB)}
 else{// low keel along the dome
  const k=[[.085,.098],[.03,.142],[-.045,.150],[-.105,.112],[-.128,.045]].map(p=>[H[0]+p[0],H[1]+p[1]]);for(let i=0;i<4;i++)M.line([...k[i],0],[...k[i+1],0],null,null,2.2,.9,.9,0,hB)}
 // --- arms
 for(const s of[1,-1]){const A=ARMS[s],S=N.sh(s),E=add(S,A.U,.30),D=add(E,A.F,.29),bu=[A.B,A.B],bf=[A.B+1,A.B+1],bh=[A.B+2,A.B+2],hint=nor(crs(A.U,A.F)),o={n:7};
  const u=M.seg(S,E,[[-.08,.046],[.10,.064,.066],[.42,.062,.064],[.80,.048],[1.02,.044]],bu,hint,o),f=M.seg(E,D,[[-.07,.045],[.14,.054,.056],[.42,.052,.054],[.84,.034,.036]],bf,hint,o);
  // forearm guard, elbow cap, layered shoulder
  M.seg(E,D,[[.40,.060,.062],[.46,.063,.066],[.78,.047,.049]],bf,hint,{n:7,k:1.05,skip:2});M.seg(E,add(E,A.F,.1),[[-.42,.030],[-.2,.050],[.25,.052],[.42,.040]],bf,hint,{n:6,k:.95});
  M.seg(S,E,[[-.27,.030,.034],[-.18,.074,.080],[.02,.090,.096],[.22,.088,.096]],bu,hint,{n:7,k:1.1,w:1.6});M.seg(S,E,[[.18,.080,.086],[.36,.078,.084]],bu,hint,{n:7,k:.9,skip:2});
  for(const q of[1.1,1.1+PI]){M.trace(u,[.42,.86],[q,q],2.1,.95,bu);M.trace(f,[.86,.62],[q,q],2,.8,bf)}for(const q of[.2,.2+PI]){const g=M.seg.call({hull(){}},E,D,[[.40,.060,.062],[.46,.063,.066],[.78,.047,.049]],bf,hint,{n:7});M.trace(g,[.47,.76],[q,q],2.1,1.0,bf)}
  // fist: four finger rings round the staff, a thumb, the back of the hand
  const pd=A.pd,W=(()=>{let w=crs(pd,nor(sub([0,0,s],mul(pd,pd[2]*s)))).map(c=>c*s);return w[1]<0?mul(w,-1):w})(),Z=crs(W,pd),ring=(c,r,r2,n=6)=>Array.from({length:n},(_,i)=>{const a=i/n*TAU;return add(add(c,pd,cos(a)*r),Z,sin(a)*r2)});
  for(let q=0;q<4;q++){const c=add(D,W,(q-1.5)*.025);M.hull([ring(add(c,W,-.0112),.039,.041),ring(add(c,W,.0112),.039,.041)],bh,{w:1.1,end:.5,k:.95})}
  M.hull([ring(add(add(D,pd,.040),W,-.030),.022,.034),ring(add(add(D,pd,.044),W,.038),.018,.028)],bh,{w:1.2,end:.6});M.hull([ring(add(add(D,Z,-.034),W,.028),.014,.014,5),ring(add(add(add(D,Z,-.026),W,.066),pd,-.012),.011,.011,5)],bh,{w:1.1,end:.6})}
 // --- legs: the same shape on both sides
 for(const b of[9,12]){const bt=[b,b],bs=[b+1,b+1],bf=[b+2,b+2],Hp=[...N.hip],K=[...N.knee],A=[...N.ankle],z=[0,0,1];
  const t=M.seg(Hp,K,[[-.05,.092,.082],[.10,.104,.094],[.42,.090,.084,.004],[.80,.066,.062],[1.0,.058,.056]],bt,z),s=M.seg(K,A,[[-.04,.058,.056],[.12,.062,.058,-.004],[.34,.066,.060,-.014],[.70,.046,.044,-.006],[.97,.037,.037]],bs,z);
  M.seg(Hp,K,[[.34,.100,.092,.004],[.40,.101,.093,.004],[.72,.078,.074]],bt,z,{k:1.05,skip:2});// thigh plate
  M.seg(K,A,[[.20,.068,.062,.004],[.26,.070,.064,.004],[.66,.053,.050,.002],[.70,.050,.048,.002]],bs,z,{k:1.05,skip:2});// shin plate
  {const r=(x,h,w)=>Array.from({length:6},(_,i)=>{const a=i/6*TAU;return[K[0]+x,K[1]+cos(a)*h,sin(a)*w]});M.hull([r(.030,.056,.050),r(.064,.046,.042),r(.082,.022,.020)],bs,{k:1.1,w:1.5});M.seg(K,add(K,[0,-.1,0]),[[-.5,.040],[-.2,.058],[.2,.058],[.5,.040]],bs,z,{n:7,k:.7})}
  M.seg(K,A,[[.80,.052,.052],[.86,.056,.056],[1.02,.052,.052]],bs,z,{k:.95,skip:2});
  for(const q of[PI/2,-PI/2]){const g=[[.40,.101,.093,.004],[.72,.078,.074]],P=M.seg.call({hull(){}},Hp,K,g,bt,z);M.trace(P,[.41,.71],[q-.25*Math.sign(q),q-.25*Math.sign(q)],2.2,1.1,bt);M.trace(t,[.06,.33],[q-.1*Math.sign(q),q-.25*Math.sign(q)],2.2,.95,bt);const Ps=M.seg.call({hull(){}},K,A,[[.26,.070,.064,.004],[.66,.053,.050,.002]],bs,z);M.trace(Ps,[.27,.65],[q-.2*Math.sign(q),q-.2*Math.sign(q)],2.2,1.1,bs)}
  // boot: heel to toe, flat sole
  const y=A[1]-.079,rg=[[-.078,.088,.040],[-.025,.118,.049],[.075,.088,.053],[.165,.055,.052],[.235,.028,.036]].map(([x,h,w])=>[[0,-w],[h*.7,-w],[h,-w*.45],[h,w*.45],[h*.7,w],[0,w]].map(([v,q])=>[A[0]+x,y+v,q]));M.hull(rg,bf,{w:1.5,ring:[0,.35,.35,.35]});
  for(const q of[1,-1])M.path(rg.map(r=>[r[5][0],r[5][1]+.014,r[5][2]*1.03*q]),[0,0,q],2.4,1.15,1,bf)}
 // --- staff, along x from the butt
 const W=[15,15],R=(x,r)=>Array.from({length:6},(_,i)=>[x,cos(i*PI/3)*r,sin(i*PI/3)*r]);M.hull([R(0,.013),R(1.155,.013)],W,{w:1.2,k:.8,glow:.55});M.line([.01,0,0],[1.15,0,0],null,null,3.6,1.15,1.15,1.35,W);M.line([.33,0,0],[1.12,0,0],null,null,1.9,1.3,1.3,2,W);
 for(const[x,l,r]of[[-.004,.034,.026],[.315,.016,.027],[.345,.010,.022],[1.118,.040,.025]])M.hull([R(x,r),R(x+l,r)],W,{w:1.4,k:1});
 return M.done()}

// far world, turned to where the camera mostly stands. phase >= 0: this shape rubs itself out and draws itself again now and then
export function world(yaw){const M=new Mesh();let sd=11;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647,rr=(a,b)=>a+(b-a)*rn(),ox=1.6,W=(x,y,z)=>[ox+x*cos(yaw)+z*sin(yaw),y,-x*sin(yaw)+z*cos(yaw)];
 const pyr=(x,z,s,h,c,k,rot,ph)=>{const b=[0,1,2,3].map(i=>W(x+cos(rot+i*PI/2)*s,0,z+sin(rot+i*PI/2)*s)),t=W(x,h,z),m=W(x,0,z),nn=b.map((p,i)=>{const q=b[(i+1)%4];let n=nor(crs(sub(q,p),sub(t,p)));return dot(n,sub(mix(p,q,.5),m))<0?mul(n,-1):n});
  b.forEach((p,i)=>{const q=b[(i+1)%4],n=nn[i];M.face([p,q,t],n);M.line(p,q,n,[0,-1,0],1.6,0,k,c);M.line(p,t,n,nn[(i+3)%4],1.9,k*1.0,k*1.15,c);for(let j=1;j<9;j++){const u=j/9;M.line(mix(p,t,u),mix(q,t,u),n,n,1,k*(.32+.22*u),0,c,[0,0],0,0,.05+(9-j)*.1,ph)}})};
 pyr(-15.5,-20,5.6,8.4,0,.62,.42,.10);pyr(-25,-28,5,6,0,.36,.7,.62);pyr(17.5,-22,5.2,7.2,1,.60,.28,.38);pyr(27,-31,5,5.6,1,.34,.6,.84);pyr(-33,-12,5,7.5,0,.40,.2,.27);pyr(35,-14,5,7,1,.40,.9,.55);pyr(-6.5,-44,3.4,4.2,0,.22,.3,.72);pyr(9,-47,3.4,4.6,1,.22,.5,.05);
 // mountains: one ridge all the way round what can be seen
 const n=64,hg=[],rows=[[88,1],[73,.55],[63,.17],[57,0]];for(let i=0;i<=n;i++){const x=abs(i/n*2-1),m=min(1,x*1.75)**1.5;hg.push((3.4+m*12.5)*(.45+.55*abs(sin(i*1.7)+.5*sin(i*2.9)))*(.7+.6*rn()))}
 const g=rows.map(([r,k],q)=>hg.map((h,i)=>{const a=(i/n*2-1)*1.32+(q?rr(-.012,.012):0);return W(sin(a)*r,h*k*(q?rr(.75,1.15):1),-cos(a)*r)}));
 for(let r=0;r<3;r++)for(let i=0;i<n;i++){const q=[g[r][i],g[r][i+1],g[r+1][i+1],g[r+1][i]];M.face(q,[0,0,1]);const x=i/n*2-1,c=x<0?0:1,k=(.24+.5*min(1,abs(x)*2))*(x<0?1:.9);M.line(q[0],q[1],null,null,r?1:1.8,(r?.36:.85)*k,0,c);M.line(q[0],q[3],null,null,1,.40*k,0,c);M.line(q[0],q[2],null,null,1,.22*k,0,c)}
 // far points of light
 for(let i=0;i<110;i++){const a=rr(-1.3,1.3),e=rr(.12,1.05),p=W(sin(a)*cos(e)*190,sin(e)*190,-cos(a)*cos(e)*190),s=rr(.10,.26);M.line([p[0]-s,p[1],p[2]],[p[0]+s,p[1],p[2]],null,null,rr(1.2,2),rr(.14,.6)**1.2,0,rn()<.72?0:1)}
 // --- the sphere (bone 1) around its own middle, radius 1; the outline (bone 2) always faces the camera
 for(let k=-8;k<=8;k++){const la=k/9*PI/2,c=cos(la),y=sin(la);for(let i=0;i<48;i++){const p=j=>[c*cos(j/48*TAU),y,c*sin(j/48*TAU)],a=p(i),b=p(i+1);M.line(a,b,a,a,1.1,.27,0,2,[1,1])}}
 for(let k=0;k<14;k++){const lo=k/14*TAU;for(let i=0;i<22;i++){const p=j=>{const la=(j/22-.5)*2.79;return[cos(la)*cos(lo),sin(la),cos(la)*sin(lo)]},a=p(i),b=p(i+1);M.line(a,b,a,a,1.1,.23,0,2,[1,1])}}
 for(let i=0;i<72;i++){const p=j=>[cos(j/72*TAU),sin(j/72*TAU),0];M.line(p(i),p(i+1),null,null,2.2,.72,0,2,[2,2])}
 // two small solids that hang in the sky and turn (bones 3 and 4)
 const solid=(V,E,b,c,k,ph)=>E.forEach(([i,j,f],q)=>M.line(V[i],V[j],null,null,1.3,k,k,c,[b,b],0,0,q/E.length*.85,ph)),oc=[[1,0,0],[-1,0,0],[0,1.35,0],[0,-1.35,0],[0,0,1],[0,0,-1]];solid(oc,[[0,4],[4,1],[1,5],[5,0],[0,2],[4,2],[1,2],[5,2],[0,3],[4,3],[1,3],[5,3]],3,0,.42,.45);
 const cu=[];for(const x of[-.8,.8])for(const y of[-.8,.8])for(const z of[-.8,.8])cu.push([x,y,z]);solid(cu,[[0,1],[1,3],[3,2],[2,0],[4,5],[5,7],[7,6],[6,4],[0,4],[1,5],[2,6],[3,7]],4,1,.42,.9);
 return M.done()}
