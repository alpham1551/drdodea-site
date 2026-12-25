// Marathon: one winding road, seen through the eyes of a runner, from a burning evening through the night
// to a merciless noon and into the stadium tunnel. Distances in metres; s = metres run along the road,
// x = metres to the right of its centre line, u = 0..1 of the scroll.
export default async function(S){
const{T,lerp,clamp,span,smooth}=S,PI=Math.PI,R=PI/180,sm=(x,a,b)=>smooth(span(x,a,b)),pick=(r,a)=>a[Math.floor(r()*a.length)];
const scene=new T.Scene(),cam=new T.PerspectiveCamera(60,1,.03,900);scene.add(cam);
const ROAD=462,TUN=48,MOUTH=467,HALF=3.25;

// ---- scroll -> metres: a little slower where there is something to see ----
const PACE=[[0,1],[.63,1],[.665,.72],[.735,.72],[.75,.95],[.768,.62],[.83,.62],[.85,.9],[1,1]],SN=1200,ST=new Float32Array(SN+1);
for(let i=1;i<=SN;i++)ST[i]=ST[i-1]+S.keyed(PACE,(i-.5)/SN);for(let i=0,m=ST[SN];i<=SN;i++)ST[i]*=ROAD/m;
const at=u=>{const k=clamp(u)*SN,i=Math.min(SN-1,Math.floor(k));return lerp(ST[i],ST[i+1],k-i)};

// ---- the road's curve: direction in degrees (0 = -z, + = right), then summed up into points every 0.25 m ----
const UT=at(.792),UR=4.9,ULEN=PI*UR; // the U-turn: middle and radius
const TURN=[[-90,0],[0,0],[at(.045),-6],[at(.10),-30],[at(.16),6],[at(.215),36],[at(.275),-4],[at(.33),-30],[at(.39),2],[at(.445),26],[at(.50),-14],[at(.555),-40],[at(.61),-20],[at(.652),0],[UT-ULEN/2,0],[UT+ULEN/2,-180],[UT+ULEN/2+4,-180],[UT+ULEN/2+24,-128],[at(.885),-122],[at(.925),-168],[at(.955),-146],[620,-146]];
const DS=.25,S0=-80,N=Math.round(680/DS),PX=new Float32Array(N+1),PZ=new Float32Array(N+1),PA=new Float32Array(N+1),PY=new Float32Array(N+1),KA=new Float32Array(N+1);
{const raw=new Float32Array(N+1);for(let i=0;i<=N;i++){const s=S0+i*DS;let k=0;while(k<TURN.length-2&&s>TURN[k+1][0])k++;const[a,p]=TURN[k],[b,q]=TURN[k+1],u=span(s,a,b);raw[i]=lerp(p,q,Math.abs(q-p)===180?u:smooth(u))*R}
 let tmp=raw;for(let r=0;r<2;r++){const o=new Float32Array(N+1),w=6;for(let i=0;i<=N;i++){let v=0;for(let j=-w;j<=w;j++)v+=tmp[clamp(i+j,0,N)];o[i]=v/(2*w+1)}tmp=o}PA.set(tmp);
 const hill=s=>(1.15*Math.sin(s/31+.6)+.35*Math.sin(s/13))*sm(s,8,40)*(1-sm(s,at(.61),at(.65))*(1-sm(s,UT+30,UT+50)))*(1-sm(s,430,455));
 const z=Math.round(-S0/DS);for(let i=z+1;i<=N;i++){PX[i]=PX[i-1]+Math.sin(PA[i])*DS;PZ[i]=PZ[i-1]-Math.cos(PA[i])*DS}for(let i=z-1;i>=0;i--){PX[i]=PX[i+1]-Math.sin(PA[i])*DS;PZ[i]=PZ[i+1]+Math.cos(PA[i])*DS}
 for(let i=0;i<=N;i++){PY[i]=hill(S0+i*DS);KA[i]=(PA[Math.min(N,i+1)]-PA[Math.max(0,i-1)])/(2*DS)}}
const P={x:0,y:0,z:0,a:0,k:0},pt=s=>{const f=clamp((s-S0)/DS,0,N-1.001),i=Math.floor(f),u=f-i;P.x=lerp(PX[i],PX[i+1],u);P.y=lerp(PY[i],PY[i+1],u);P.z=lerp(PZ[i],PZ[i+1],u);P.a=lerp(PA[i],PA[i+1],u);P.k=KA[i];return P};
// put something on the road, facing the running direction (turn = extra turn to the left)
const place=(o,s,x=0,turn=0,dy=0)=>{pt(s);o.position.set(P.x+Math.cos(P.a)*x,P.y+dy,P.z+Math.sin(P.a)*x);o.rotation.y=-P.a+turn;return o};

// ---- noise and the lie of the land ----
const hash=(x,y)=>{const v=Math.sin(x*127.1+y*311.7)*43758.5453;return v-Math.floor(v)},noise=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),u=smooth(x-i),v=smooth(y-j);return lerp(lerp(hash(i,j),hash(i+1,j),u),lerp(hash(i,j+1),hash(i+1,j+1),u),v)},fbm=(x,y)=>noise(x,y)*.55+noise(x*2.1+7,y*2.1)*.28+noise(x*4.3,y*4.3+3)*.17;
const near={d:0,y:0,s:0},land=(x,z)=>{let d=1e9,w=0,y=0,b=0;for(let i=0;i<=N;i+=10){const q=(PX[i]-x)**2+(PZ[i]-z)**2;if(q<d){d=q;b=i}const v=1/((q+4)*(q+4));w+=v;y+=v*PY[i]}if(d<900)for(let i=Math.max(0,b-10);i<=Math.min(N,b+10);i++){const q=(PX[i]-x)**2+(PZ[i]-z)**2;if(q<d){d=q;b=i}}near.d=Math.sqrt(d);near.s=S0+b*DS;
 const n=fbm(x*.028+9,z*.028),far=sm(near.d,7,58),flat=1-.85*sm(near.s,at(.86),at(.93)),tn=sm(near.s,MOUTH-4,MOUTH+4)*(1-sm(near.d,16,30));near.y=y/w-.13+far*(n*13-2.4)*flat+(fbm(x*.21,z*.21)-.5)*.5*sm(near.d,5.5,12)-tn*1.2;return near};
const VERGE=[[3.05,-.02],[3.9,-.05],[5.1,-.1],[7.2,-.42]],vergeY=x=>{x=Math.abs(x);if(x<3.05)return 0;for(let i=1;i<4;i++)if(x<VERGE[i][0])return lerp(VERGE[i-1][1],VERGE[i][1],span(x,VERGE[i-1][0],VERGE[i][0]));return-9};
const groundAt=(s,x)=>{pt(s);const y=P.y,px=P.x+Math.cos(P.a)*x,pz=P.z+Math.sin(P.a)*x;return Math.abs(x)<4.2?y+vergeY(x):Math.max(y+vergeY(x),land(px,pz).y)};
// stand something on whatever ground is there
const stick=(o,s,x,turn=0)=>{const y=groundAt(s,x);place(o,s,x,turn);o.position.y=y;return o};

// ---- air: every surface fades into the same sky, brighter towards the sun ----
const A={uHz:{value:new T.Vector3()},uZn:{value:new T.Vector3()},uGl:{value:new T.Vector3()},uRd:{value:new T.Vector3()},uSun:{value:new T.Vector3(0,.2,-1)},uSunC:{value:new T.Color()},uD:{value:80},uDisc:{value:1},uStar:{value:0},uT:{value:0},uUpY:{value:0}};
// soft noise kept in a small repeating picture, 16 cells wide: far cheaper than computing it per pixel
const noiT=(()=>{const n=256,d=new Uint8Array(n*n*4),rr=S.seeded(91),g=Array.from({length:256},()=>rr());for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=x>>4,j=y>>4,u=smooth((x&15)/16),v=smooth((y&15)/16),q=(a,b)=>g[(a&15)+(b&15)*16],w=lerp(lerp(q(i,j),q(i+1,j),u),lerp(q(i,j+1),q(i+1,j+1),u),v)*255,k=(y*n+x)*4;d[k]=d[k+1]=d[k+2]=w;d[k+3]=255}const t=new T.DataTexture(d,n,n);t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t})();A.uNz={value:noiT};A.uUp={value:0};A.uCl={value:.42};
const HAZE='uniform vec3 uHz,uGl,uSun;uniform float uD;varying vec3 vAir;vec3 hazeAt(vec3 d){float m=max(dot(d,uSun),0.);return uHz+uGl*(.55*pow(m,7.)+.45*pow(m,60.));}\n',NOI='float nh(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}uniform sampler2D uNz;float vn(vec2 p){return texture2D(uNz,p*.0625).r;}\n';
const air=(m,{leaf=0,up=0,head='',vhead='',vert='',color='',key=''}={})=>{const old=m.onBeforeCompile,ok=m.customProgramCacheKey?.()||'';m.onBeforeCompile=s=>{old?.call(m,s);Object.assign(s.uniforms,A);
  s.vertexShader='varying vec3 vAir;\n'+vhead+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvAir=(vec4(mvPosition.xyz,0.)*viewMatrix).xyz;\n'+vert);
  s.fragmentShader='uniform vec3 uSunC;uniform float uT,uUp,uUpY;\n'+HAZE+NOI+head+s.fragmentShader.replace('#include <fog_fragment>','{float L=length(vAir);float a=1.-exp(-pow(L/uD,1.6));gl_FragColor.rgb=mix(gl_FragColor.rgb,hazeAt(vAir/L),a)+(nh(gl_FragCoord.xy)-.5)/255.;}').replace('#include <color_fragment>','#include <color_fragment>\n'+color)
   .replace('#include <opaque_fragment>',(up?'float hy=vAir.y+cameraPosition.y-uUpY;outgoingLight+=diffuseColor.rgb*vec3(.88,.94,1.)*uUp*(.16+1.5*exp(-max(hy-4.6,0.)*.16)*step(4.4,hy)+.5*smoothstep(12.,18.5,hy));\n':'')+(leaf?`outgoingLight+=diffuseColor.rgb*uSunC*${leaf.toFixed(2)}*pow(max(dot(normalize(vAir),uSun),0.),4.);\n`:'')+'#include <opaque_fragment>');if(leaf)s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal=normalize(vNormal);')};
 m.customProgramCacheKey=()=>'air'+leaf+up+key+'|'+ok;return m};
scene.fog=new T.Fog(0,10,100);
const sky=new T.Mesh(new T.SphereGeometry(800,48,32),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:A,vertexShader:'varying vec3 vAir;void main(){vAir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'uniform vec3 uZn,uRd;uniform float uDisc,uStar,uCl;\n'+HAZE+NOI+`float fb(vec2 p){return vn(p)*.5+vn(p*2.03+3.1)*.25+vn(p*4.1+1.7)*.15+vn(p*8.3)*.1;}
 void main(){vec3 d=normalize(vAir);vec3 h=hazeAt(d);float up=max(d.y,0.);vec3 c=mix(h,uZn+uGl*.10*pow(max(dot(d,uSun),0.),6.),pow(smoothstep(0.,.62,up),.62));
 vec2 q=d.xz/(up+.16);float cl=smoothstep(.50,.80,fb(q*vec2(.9,2.1)+4.))*smoothstep(.02,.16,up)*(1.-smoothstep(.35,.8,up));c=mix(c,h*1.12+uGl*.18,cl*uCl);
 float ds=dot(d,uSun);c+=uDisc*vec3(1.,.96,.86)*smoothstep(.99955,.99978,ds);c+=uDisc*uGl*.35*pow(max(ds,0.),420.);
 vec2 sp=vec2(atan(d.x,d.z)*95.,d.y*130.);float st=nh(floor(sp));vec2 sf=fract(sp)-.5;c+=uStar*step(.988,st)*smoothstep(.17,.0,length(sf))*(.35+.65*nh(floor(sp)+9.))*smoothstep(.06,.35,up);
 if(d.y<.15){vec2 r=normalize(d.xz);for(int i=0;i<3;i++){float k=float(i);float t=(.085-.028*k)*(.25+1.2*fb(r*(2.4+k*1.7)+k*7.3))+.004*vn(r*70.+k);float e=fwidth(d.y)*.8;c=mix(c,mix(uRd,h,.80-.24*k),1.-smoothstep(t-e,t+e,d.y));}}
 gl_FragColor=vec4(c+(nh(gl_FragCoord.xy)-.5)/200.,1.);}`}));sky.renderOrder=5;sky.frustumCulled=false;scene.add(sky);

// ---- hour of the day, along the scroll ----
const hx=h=>{const c=new T.Color(h).getRGB({r:0,g:0,b:0},T.SRGBColorSpace);return[c.r,c.g,c.b]};
//  u, horizon, zenith, glow round the sun, hills, haze depth, sun colour, strength, direction, height, fill, ambient, reflections, roof of ambient light, crowd light, disc, stars, road roughness
const DAY=[
[0,  '#c98a4e','#15110f','#a07848','#2a1a12',70,'#ffb060',7.2, 6, 9,.7,.55,.22,'#a88a78','#d9a878',1,0,.82],
[.13,'#b8703a','#110f11','#a86a38','#20140f',78,'#ff9a48',7.0, 4, 7,.6,.50,.20,'#8c7a80','#c98f62',1,0,.82],
[.235,'#84523c','#0c0c12','#8e5434','#160f0f',72,'#ff9458',5.4,0, 4.5,.5,.46,.18,'#6c6880','#a87058',1,.05,.80],
[.30,'#37303f','#07080d','#6a3424','#0d0c11',60,'#ff8a5c',1.7,-6, 6,.75,.62,.18,'#5c6488','#a08074',0,.4,.70],
[.37,'#141a28','#050609','#1a1c26','#08090d',52,'#9fb4e0',1.3,12,26,.35,.45,.12,'#4c5c88','#7c6a64',0,.9,.60],
[.42,'#080b12','#030406','#04060a','#050609',42,'#a0b6e8',1.5,24,32,.14,.26,.07,'#3a4870','#4a4a56',0,1,.55],
[.495,'#090d15','#030406','#04060a','#050609',42,'#a0b6e8',1.5,10,30,.14,.26,.07,'#3a4870','#4a4a56',0,1,.55],
[.54,'#41566c','#0c121b','#3a4450','#16202b',52,'#b8d0ff',2.6,-52, 9,.9,.7,.18,'#7c94bc','#8496b0',0,.25,.62],
[.61,'#97a6b0','#1d2835','#7a7262','#2c3740',74,'#fff0dc',5.4,-36,20,.9,.62,.22,'#90a4c0','#b0b6bc',0,0,.78],
[.67,'#d2d2cb','#33434f','#3a362e','#59605f',105,'#fff8ea',6.8,-62,40,.9,.70,.24,'#a4b6cc','#dcdad4',0,0,.86],
[.74,'#e6e0d2','#33424e','#2a2820','#6b6a62',100,'#fffaf0',7.4,-112,46,.7,.70,.24,'#b4bec8','#e4dfd6',0,0,.88],
[.77,'#ece6d8','#364550','#23231e','#6b6c68',95,'#fffdf6',7.6,-124,47,.7,.72,.24,'#b8c0c8','#e4dfd6',0,0,.88],
[.83,'#f1e9d9','#434e55','#191816','#8a857a',72,'#fff9ec',8.0,-142,48,.6,.74,.24,'#c4c2bc','#e6dccc',0,0,.90],
[.872,'#efe4d0','#4a5052','#1c1a16','#a39a89',42,'#fff6e4',7.8,-158,42,.6,.72,.23,'#bebab0','#e0d2bc',0,0,.90],
[.905,'#d9cdb8','#3c3f42','#262019','#7a7266',50,'#fff0d8',7.4,-168,34,.6,.66,.22,'#b8b0a4','#d8c8b0',0,0,.88],
[.945,'#2c303a','#07080b','#1d2026','#14161b',62,'#f2f5ff',5.4,-150,30,.7,.40,.16,'#7484a0','#8c93a0',0,.2,.74],
[.97,'#12151b','#050608','#1c2026','#090a0d',70,'#ffffff',5.6,-146,30,.8,.28,.15,'#5c6c88','#8a92a2',0,.3,.66],
[1,  '#101318','#050608','#181b20','#08090b',70,'#ffffff',5.6,-146,30,.8,.26,.14,'#5c6c88','#868e9e',0,.3,.62]
].map(d=>d.flatMap((v,i)=>typeof v==='string'?(i===6||i===13||i===14?new T.Color(v).toArray():hx(v)):[v]));
const D=new Float32Array(DAY[0].length),hour=u=>{let i=0;while(i<DAY.length-2&&u>DAY[i+1][0])i++;const k=smooth(span(u,DAY[i][0],DAY[i+1][0]));for(let j=0;j<D.length;j++)D[j]=lerp(DAY[i][j],DAY[i+1][j],k)};
const L=S.rig(scene,{span:17}),SH=L.key.shadow.camera;Object.assign(SH,{left:-20,right:20,top:16,bottom:-16,near:-34,far:44});SH.updateProjectionMatrix();

// matt surfaces: no reflections, so they cost much less to draw
const matt=(o={})=>{delete o.roughness;delete o.metalness;return new T.MeshLambertMaterial(o)};

// ---- a bag collects many small pieces into one mesh ----
class Bag{constructor(){this.p=[];this.n=[];this.t=[];this.c=[];this.i=[];this.m=new T.Matrix4();this.v=new T.Vector3()}
 vert(x,y,z,nx,ny,nz,u,v,c){this.v.set(x,y,z).applyMatrix4(this.m);this.p.push(this.v.x,this.v.y,this.v.z);this.v.set(nx,ny,nz).transformDirection(this.m);this.n.push(this.v.x,this.v.y,this.v.z);this.t.push(u,v);Array.isArray(c)?this.c.push(...c):this.c.push(c,c,c);return this.p.length/3-1}
 quad(a,b,c,d,s=1,o=0){const e=(p,q)=>[q[0]-p[0],q[1]-p[1],q[2]-p[2]],x=e(a,b),y=e(a,d),n=[x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]],l=Math.hypot(...n)||1,w=Math.hypot(...x),h=Math.hypot(...y),q=[[a,0,0],[b,w,0],[c,w,h],[d,0,h]].map(([p,u,v])=>this.vert(p[0],p[1],p[2],n[0]/l,n[1]/l,n[2]/l,u+o,v+o*.7,s));this.i.push(q[0],q[1],q[2],q[0],q[2],q[3])}
 box(w,h,d,x=0,y=0,z=0,s=1,o=0){const a=x-w/2,b=x+w/2,c=y-h/2,e=y+h/2,f=z-d/2,g=z+d/2;this.quad([a,c,g],[b,c,g],[b,e,g],[a,e,g],s,o);this.quad([b,c,f],[a,c,f],[a,e,f],[b,e,f],s,o);this.quad([a,c,f],[a,c,g],[a,e,g],[a,e,f],s,o);this.quad([b,c,g],[b,c,f],[b,e,f],[b,e,g],s,o);this.quad([a,e,g],[b,e,g],[b,e,f],[a,e,f],s,o);this.quad([a,c,f],[b,c,f],[b,c,g],[a,c,g],s,o)}
 // round bar between two points
 bar(a,b,r,r2=r,k=6,s=1){const d=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]),l=d.length(),x=new T.Vector3(Math.abs(d.y)>.9*l?1:0,Math.abs(d.y)>.9*l?0:1,0).cross(d).normalize(),y=new T.Vector3().crossVectors(d,x).normalize();let p=0;for(let i=0;i<=k;i++){const t=i/k*2*PI,c=Math.cos(t),e=Math.sin(t),n=[x.x*c+y.x*e,x.y*c+y.y*e,x.z*c+y.z*e],q=this.vert(a[0]+n[0]*r,a[1]+n[1]*r,a[2]+n[2]*r,...n,i/k,0,s);this.vert(b[0]+n[0]*r2,b[1]+n[1]*r2,b[2]+n[2]*r2,...n,i/k,l,s);if(i)this.i.push(p,p+1,q,q,p+1,q+1);p=q}}
 add(g,s=1){const a=g.attributes,o=this.p.length/3;for(let i=0;i<a.position.count;i++)this.vert(a.position.getX(i),a.position.getY(i),a.position.getZ(i),a.normal.getX(i),a.normal.getY(i),a.normal.getZ(i),a.uv?.getX(i)||0,a.uv?.getY(i)||0,s);for(const i of g.index?g.index.array:Array.from({length:a.position.count},(_,i)=>i))this.i.push(i+o)}
 on(s,x=0,turn=0,dy=0,sc=1){const o=Bag.o||=new T.Object3D();place(o,s,x,turn,dy);o.scale.setScalar(sc);o.updateMatrix();this.m.copy(o.matrix);return this}
 onGround(s,x,turn=0,dy=0){const y=groundAt(s,x);this.on(s,x,turn);this.m.elements[13]=y+dy;return this}
 geo(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(this.n,3));g.setAttribute('uv',new T.Float32BufferAttribute(this.t,2));g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));g.setIndex(this.i);return g}
 mesh(mat,to=scene,cast=true){const m=new T.Mesh(this.geo(),mat);m.castShadow=cast;m.receiveShadow=true;to.add(m);return m}}

// ---- painted textures ----
const canvas=(w,h,draw,{tile=1,srgb=true}={})=>{const cv=document.createElement('canvas');cv.width=w;cv.height=h;draw(cv.getContext('2d'),w,h);const t=new T.CanvasTexture(cv);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(1/tile,1/tile);t.anisotropy=8;if(srgb)t.colorSpace=T.SRGBColorSpace;return t};
const speckle=(g,w,h,amt,seed=5)=>{const im=g.getImageData(0,0,w,h),d=im.data,r=S.seeded(seed);for(let i=0;i<d.length;i+=4){const v=(r()-.5)*amt;d[i]+=v;d[i+1]+=v;d[i+2]+=v}g.putImageData(im,0,0)};
// irregular courses of rough stone; wraps left to right and top to bottom
const stoneT=canvas(1024,1024,(g,w,h)=>{const r=S.seeded(31);g.fillStyle='#3c3831';g.fillRect(0,0,w,h);let y=0;while(y<h){let ch=58+r()*62;if(h-y-ch<58)ch=h-y;let x=0,off=r()*w;while(x<w){let sw=62+r()*r()*190;if(w-x-sw<62)sw=w-x;const v=128+r()*84,wm=r()*16-4,m=5;
  for(const dx of[0,-w]){const X=x+off+dx,k=8,pts=[];for(const[a,b,c,d]of[[X+m,y+m,X+sw-m,y+m],[X+sw-m,y+m,X+sw-m,y+ch-m],[X+sw-m,y+ch-m,X+m,y+ch-m],[X+m,y+ch-m,X+m,y+m]])for(let i=0;i<k;i++)pts.push([lerp(a,c,(i+.5)/k)+Math.sin(i*9+x+y)*3.2,lerp(b,d,(i+.5)/k)+Math.cos(i*7+x*3)*3.2]);
   const pa=()=>{g.beginPath();pts.forEach((p,i)=>{const q=pts[(i+1)%pts.length];g.quadraticCurveTo(p[0],p[1],(p[0]+q[0])/2,(p[1]+q[1])/2)});g.closePath()};g.fillStyle=`rgb(${v+wm},${v},${v-wm*1.5})`;pa();g.fill();g.save();pa();g.clip();const gr=g.createLinearGradient(0,y,0,y+ch);gr.addColorStop(0,'rgba(255,255,255,.20)');gr.addColorStop(.3,'rgba(255,255,255,0)');gr.addColorStop(.75,'rgba(0,0,0,.04)');gr.addColorStop(1,'rgba(0,0,0,.38)');g.fillStyle=gr;g.fillRect(X,y,sw,ch);
   for(let i=0;i<16;i++){g.fillStyle=`rgba(${r()>.5?'255,250,235':'20,16,10'},${.04+r()*.09})`;g.beginPath();g.ellipse(X+r()*sw,y+r()*ch,3+r()*22,2+r()*9,r()*3,0,7);g.fill()}g.restore()}x+=sw}y+=ch}speckle(g,w,h,44)},{tile:2.6});
const plasterT=canvas(1024,1024,(g,w,h)=>{const r=S.seeded(12);g.fillStyle='#c4bcae';g.fillRect(0,0,w,h);for(let i=0;i<900;i++){const a=.02+r()*.05,x=r()*w,y=r()*h,q=10+r()*80;g.fillStyle=`rgba(${r()>.55?'255,252,244':'54,44,34'},${a})`;for(const dx of[0,-w,w]){g.beginPath();g.ellipse(x+dx,y,q,q*(.3+r()*.8),r()*3,0,7);g.fill()}}g.strokeStyle='rgba(40,32,26,.35)';for(let i=0;i<9;i++){let x=r()*w,y=r()*h;g.lineWidth=1+r();g.beginPath();g.moveTo(x,y);for(let k=0;k<14;k++)g.lineTo(x+=(r()-.5)*34,y+=8+r()*18);g.stroke()}speckle(g,w,h,26)},{tile:5});
const tileT=canvas(512,512,(g,w,h)=>{const r=S.seeded(8);for(let j=0;j<8;j++)for(let i=0;i<16;i++){const x=i*32,y=j*64,v=78+r()*46,gr=g.createLinearGradient(x,0,x+32,0);gr.addColorStop(0,`rgb(${v*.25},${v*.18},${v*.14})`);gr.addColorStop(.5,`rgb(${v*1.25},${v*.92},${v*.74})`);gr.addColorStop(1,`rgb(${v*.25},${v*.18},${v*.14})`);g.fillStyle=gr;g.fillRect(x,y,32,64);g.fillStyle='rgba(0,0,0,.45)';g.fillRect(x,y+57,32,7)}speckle(g,w,h,24)},{tile:2.6});
const woodT=canvas(256,512,(g,w,h)=>{const r=S.seeded(4);g.fillStyle='#75685a';g.fillRect(0,0,w,h);for(let i=0;i<260;i++){g.fillStyle=`rgba(${r()>.5?'230,215,190':'22,16,10'},${.04+r()*.13})`;g.fillRect(r()*w,r()*h-80,1+r()*3,60+r()*300)}speckle(g,w,h,22)});
const concT=canvas(1024,1024,(g,w,h)=>{const r=S.seeded(21);g.fillStyle='#8b8d90';g.fillRect(0,0,w,h);for(let i=0;i<700;i++){g.fillStyle=`rgba(${r()>.5?'235,238,242':'22,24,28'},${.015+r()*.04})`;const q=8+r()*90;g.beginPath();g.ellipse(r()*w,r()*h,q,q*(.3+r()),r()*3,0,7);g.fill()}for(let i=0;i<60;i++){const x=r()*w,y=r()*h*.5,l=80+r()*400,gr=g.createLinearGradient(0,y,0,y+l);gr.addColorStop(0,'rgba(20,22,26,.16)');gr.addColorStop(1,'rgba(20,22,26,0)');g.fillStyle=gr;g.fillRect(x,y,3+r()*14,l)}g.fillStyle='rgba(16,17,20,.85)';g.fillRect(0,0,w,4);g.fillRect(0,0,4,h);g.fillStyle='rgba(255,255,255,.18)';g.fillRect(0,4,w,2);g.fillRect(4,0,2,h);for(const x of[.2,.8])for(const y of[.22,.78]){g.fillStyle='#26282b';g.beginPath();g.arc(x*w,y*h,10,0,7);g.fill()}speckle(g,w,h,20)},{tile:2.4});
// see-through cards of leaves. A small solid patch in the corner is used for trunks inside the foliage.
const leafT=(draw)=>canvas(512,512,(g,w,h)=>{draw(g,w,h,S.seeded(17));g.fillStyle='#3a3a3a';g.fillRect(0,h-14,14,14)});
const cypT=leafT((g,w,h,r)=>{g.lineCap='round';for(let i=0;i<620;i++){const t=r(),x=w/2+(r()-.5)*w*.80*Math.sqrt(1-t*.85),y=h-12-t*h*.86,v=70+r()*150,l=22+r()*44,a=(x-w/2)/w*1.5+(r()-.5)*.6;g.strokeStyle=`rgb(${v*.82},${v},${v*.72})`;g.lineWidth=5+r()*6;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+Math.sin(a)*l*.4,y-l*.6,x+Math.sin(a)*l,y-l*Math.cos(a));g.stroke()}});
const oliT=leafT((g,w,h,r)=>{for(let b=0;b<13;b++){const a0=r()*7,x0=w*(.32+r()*.36),y0=h*(.32+r()*.36);for(let i=0;i<30;i++){const t=i/30*210,x=x0+Math.cos(a0)*t*(.9)+Math.sin(i)*3,y=y0+Math.sin(a0)*t,v=88+r()*150,a=a0+(i%2?1:-1)*(.55+r()*.45);g.fillStyle=`rgb(${v*.90},${v*.97},${v*.80})`;g.save();g.translate(x,y);g.rotate(a);g.beginPath();g.ellipse(17,0,20,4.6,0,0,7);g.fill();g.restore()}}});
const grsT=leafT((g,w,h,r)=>{for(let i=0;i<120;i++){const x=w*(.18+.64*r()),l=h*(.30+.62*r()),b=(r()-.5)*170+(x-w/2)*.5,v=110+r()*130;g.strokeStyle=`rgb(${v},${v*.90},${v*.66})`;g.lineCap='round';for(let k=0;k<7;k++){const a=k/7,c=(k+1)/7,q=t=>[x+b*t*t,h-l*t*(1-.12*t*Math.abs(b)/90)];g.lineWidth=5.4*(1-a)+1.2;g.beginPath();g.moveTo(...q(a));g.lineTo(...q(c));g.stroke()}if(r()>.7){g.fillStyle=`rgb(${v},${v*.86},${v*.6})`;g.beginPath();g.ellipse(x+b,h-l*(1-.12*Math.abs(b)/90),4,15,b/200,0,7);g.fill()}}});

// ---- ground ----
const grT=S.grain();grT.repeat.set(1,1);
{// asphalt: grain, patches, cracks, worn lines, all drawn per pixel in road metres
 const W=[-3.55,-2,-.7,.7,2,3.55],pos=[],rd=[],nor=[],ix=[];let n=0;for(let i=0;i<=N;i+=2){const c=Math.cos(PA[i]),d=Math.sin(PA[i]);for(const x of W){pos.push(PX[i]+c*x,PY[i]-.012*(x/3)**2,PZ[i]+d*x);nor.push(0,1,0);rd.push(x,S0+i*DS)}if(i){for(let k=0;k<5;k++){const a=n-6+k,b=n+k;ix.push(a,a+1,b,b,a+1,b+1)}}n+=6}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('uv',new T.Float32BufferAttribute(rd,2));g.setIndex(ix);grT.repeat.set(1/1.4,1/1.4);
 // cracks, tar seams and mends, 6.6 x 13.2 m, repeated along the road
 const crT=canvas(1024,2048,(g,w,h)=>{const r=S.seeded(63);g.fillStyle='#fff';g.fillRect(0,0,w,h);const px=w/6.6,wrap=f=>{for(const d of[-h,0,h]){g.save();g.translate(0,d);f();g.restore()}};
  for(const[x,y,a,b,v]of[[.25,2.1,2.3,1.5,.62],[3.9,7.4,1.5,3.1,.70],[.9,10.6,1.1,.8,.56]])wrap(()=>{g.fillStyle=`rgba(0,0,0,${1-v})`;g.beginPath();for(let i=0;i<=60;i++){const q=i/15,k=Math.floor(q)%4,u=q%1,X=[x+a*u,x+a,x+a-a*u,x][k],Y=[y,y+b*u,y+b,y+b-b*u][k];g.lineTo((X+(r()-.5)*.02)*px,(Y+(r()-.5)*.02)*px)}g.fill();g.strokeStyle='rgba(0,0,0,.5)';g.lineWidth=5;g.stroke()});
  const walk=(x,y,a,l,q,dep)=>{const pts=[[x,y]];for(let i=0;i<l;i++){a+=(r()-.5)*.95;x+=Math.cos(a)*9;y+=Math.sin(a)*9;pts.push([x,y]);if(dep&&r()>.94)walk(x,y,a+(r()>.5?1:-1)*(.6+r()*.7),l*.45,q*.7,dep-1)}wrap(()=>{for(let i=1;i<pts.length;i++){g.strokeStyle=`rgba(0,0,0,${.62+.3*r()})`;g.lineWidth=Math.max(1,q*(.5+r()*.9)*(1-i/pts.length*.6));g.beginPath();g.moveTo(...pts[i-1]);g.lineTo(...pts[i]);g.stroke()}})};g.lineCap='round';
  for(let i=0;i<9;i++)walk(r()*w,r()*h,r()>.35?PI/2+(r()-.5):r()*7,60+r()*120,4.2,2);for(const e of[.09,.92])for(let i=0;i<9;i++)walk(w*e+(r()-.5)*70,r()*h,r()*7,26+r()*26,3,2);
  for(let i=0;i<2;i++){const y=(.2+i*.52)*h;let X=0,Y=y;g.strokeStyle='rgba(0,0,0,.72)';g.lineWidth=11;g.beginPath();g.moveTo(X,Y);while(X<w){X+=26;Y+=(r()-.5)*15;g.lineTo(X,Y)}g.stroke()}},{srgb:false});crT.repeat.set(1,1);A.uCr={value:crT};
 const m=air(S.std(0x2c2e32,{map:grT,bumpMap:grT,bumpScale:1.6}),{key:'road',vhead:'varying vec2 vR;\n',vert:'vR=uv;',head:'varying vec2 vR;uniform sampler2D uCr;\n',
  color:`float ex=abs(vR.x)+(vn(vec2(vR.x*.5+20.,vR.y*2.3))-.5)*.34+(vn(vec2(vR.x,vR.y*9.))-.5)*.10;if(ex>3.3)discard;
  float far=clamp(length(vAir)/26.,0.,1.);float pat=vn(vR*vec2(.9,.22))*.6+vn(vR*vec2(2.7,1.1)+5.)*.4;diffuseColor.rgb*=.62+.72*pat;
  diffuseColor.rgb*=1.-.22*exp(-pow((abs(vR.x)-1.45)/.42,2.));
  diffuseColor.rgb*=mix(1.,texture2D(uCr,vec2(vR.x/6.6+.5,vR.y/13.2)).r,.55+.45*vn(vR*.11+3.));
  float aa=fwidth(vR.x)*.8+.004;float wear=smoothstep(.30,.62,vn(vR*vec2(9.,2.2))*.45+vn(vR*31.)*.25+vn(vR*vec2(3.,.5))*.42);wear=mix(wear,.72,far);
  float ln=1.-smoothstep(.05-aa,.05+aa,abs(abs(vR.x)-2.86));float ce=(1.-smoothstep(.05-aa,.05+aa,abs(vR.x)))*step(fract(vR.y/6.),.42);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.61,.57)*(.8+.4*pat),max(ln,ce)*wear);
  diffuseColor.rgb*=1.-.35*smoothstep(2.95,3.3,ex);float dust=smoothstep(2.2,3.3,abs(vR.x)+vn(vR*vec2(1.5,.6))*.8-.3)*.5;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.17,.135,.095)*(.6+pat),dust);`});
 const road=new T.Mesh(g,m);road.receiveShadow=true;road.name='road';scene.add(road)}
const roadM=scene.getObjectByName('road').material;
{// gravel edge
 const pos=[],uv=[],nor=[],ix=[];let n=0;for(const sd of[-1,1]){let first=true;for(let i=0;i<=N;i+=2){const s=S0+i*DS,c=Math.cos(PA[i]),d=Math.sin(PA[i]),lim=KA[i]*sd>.01?.90/Math.abs(KA[i]):99;for(const[o,y]of VERGE){const x=sd*Math.min(o,lim);pos.push(PX[i]+c*x,PY[i]+y+(o>4&&o<7?(noise(s*.9,sd*9)-.5)*.10:0),PZ[i]+d*x);nor.push(sd*c*.05,1,sd*d*.05);uv.push(x,s)}if(!first)for(let k=0;k<3;k++){const a=n-4+k,b=n+k;sd>0?ix.push(a,a+1,b,b,a+1,b+1):ix.push(a,b,a+1,b,b+1,a+1)}first=false;n+=4}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);
 const m=new T.Mesh(g,air(matt({color:0x9a8564,map:grT,bumpMap:grT,bumpScale:5,roughness:.98}),{key:'verge',vhead:'varying vec2 vR;\n',vert:'vR=uv;',head:'varying vec2 vR;\n',color:'float q=vn(vR*2.1)*.45+vn(vR*7.)*.3+vn(vR*23.)*.25;diffuseColor.rgb*=.45+1.0*q;float peb=smoothstep(.80,.88,vn(vR*16.+3.));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.34,.31,.27),peb*.6);'}));m.receiveShadow=true;scene.add(m)}
{// open land
 let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(let i=0;i<=N;i+=20){x0=Math.min(x0,PX[i]);x1=Math.max(x1,PX[i]);z0=Math.min(z0,PZ[i]);z1=Math.max(z1,PZ[i])}const M=95,C=2.3;x0-=M;x1+=M;z0-=M;z1+=M;const nx=Math.ceil((x1-x0)/C),nz=Math.ceil((z1-z0)/C),pos=[],dist=[],ix=[];
 for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const x=x0+i*C,z=z0+j*C,n=land(x,z);pos.push(x,n.y,z);dist.push(n.d)}for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+nx+1;if(dist[a]>M&&dist[b+1]>M)continue;ix.push(a,b,a+1,b,b+1,a+1)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(ix);g.computeVertexNormals();
 const m=new T.Mesh(g,air(matt({color:0x8d7a58}),{key:'land',vhead:'varying vec3 vP;\n',vert:'vP=position;',head:'varying vec3 vP;\n',color:'float q=vn(vP.xz*.13)*.5+vn(vP.xz*.7)*.3+vn(vP.xz*4.)*.2;diffuseColor.rgb*=.40+1.0*q;diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.70,.78,.62),smoothstep(.45,.7,vn(vP.xz*.05+5.)));diffuseColor.rgb*=.8+.4*vn(vP.xz*11.);'}));m.receiveShadow=true;scene.add(m)}

// ---- places along the road (metres) ----
const V0=at(.268),V1=at(.368),AID0=at(.662),AID1=at(.735),T0=at(.388),T1=at(.512),WALL0=UT-ULEN/2,END0=at(.948);
const stoneM=air(matt({color:0xb9ad9a,map:stoneT,bumpMap:stoneT,bumpScale:7,roughness:.96,vertexColors:true}),{key:'st'});
const plasterM=air(matt({color:0xcfc4b2,map:plasterT,bumpMap:plasterT,bumpScale:2,roughness:.95,vertexColors:true}),{key:'st'}),tileM=air(matt({color:0x9c7a68,map:tileT,bumpMap:tileT,bumpScale:6,roughness:.9,vertexColors:true}),{key:'st'}),woodM=air(matt({color:0xa09282,map:woodT,roughness:.92,vertexColors:true}),{key:'st'}),plainM=air(matt({roughness:.75,vertexColors:true}),{key:'st'}),steelM=air(new T.MeshStandardMaterial({color:0x9da3ab,roughness:.38,metalness:.75,vertexColors:true}),{key:'st'});
const paneU={value:0},paneM=new T.MeshBasicMaterial({color:0xffb665,vertexColors:true,fog:true});

// dry-stone wall that follows the road; h may change along it
const stoneWall=(b,s0,s1,x,h,th=.46,seed=1)=>{const r=S.seeded(seed*97+3),n=Math.round((s1-s0)/.62),top=[];for(let i=0;i<=n;i++)top.push(h*(.92+r()*.16)*Math.min(1,.55+Math.min(i,n-i)*.25));b.m.identity();
 const q=(i,sd,y)=>{const s=s0+(s1-s0)*i/n,X=x+sd*(th/2)*(y>.1?1:1.25);pt(s);return[P.x+Math.cos(P.a)*X,P.y+y+(y>.1?0:-.35),P.z+Math.sin(P.a)*X]};const nrm=(s,sd)=>{pt(s);return[Math.cos(P.a)*sd,.12,Math.sin(P.a)*sd]};
 for(let i=0;i<n;i++){const s=s0+(s1-s0)*i/n,e=s0+(s1-s0)*(i+1)/n;for(const sd of[-1,1]){const N0=nrm(s,sd),N1=nrm(e,sd),a=b.vert(...q(i,sd,0),...N0,s,-.35,.42),c=b.vert(...q(i+1,sd,0),...N1,e,-.35,.42),d=b.vert(...q(i+1,sd,top[i+1]),...N1,e,top[i+1],1),f=b.vert(...q(i,sd,top[i]),...N0,s,top[i],1);sd<0?b.i.push(a,c,d,a,d,f):b.i.push(a,d,c,a,f,d)}
  const a=b.vert(...q(i,-1,top[i]),0,1,0,s,0,1.05),c=b.vert(...q(i+1,-1,top[i+1]),0,1,0,e,0,1.05),d=b.vert(...q(i+1,1,top[i+1]),0,1,0,e,.45,1.05),f=b.vert(...q(i,1,top[i]),0,1,0,s,.45,1.05);b.i.push(a,c,d,a,d,f)}
 for(const i of[0,n]){const a=q(i,-1,0),c=q(i,1,0),d=q(i,1,top[i]),f=q(i,-1,top[i]);i?b.quad(a,c,d,f,.9):b.quad(c,a,f,d,.9)}};
{const b=new Bag();stoneWall(b,at(.055),at(.128),-5.7,.85,.5,2);stoneWall(b,at(.15),at(.205),5.9,.8,.5,3);stoneWall(b,at(.225),V0-1,-5.6,.9,.5,4);stoneWall(b,at(.545),at(.60),-5.8,.8,.5,5);stoneWall(b,at(.585),at(.645),5.8,.85,.5,6);stoneWall(b,at(.395),at(.44),6.2,.8,.5,7);stoneWall(b,at(.865),at(.925),5.6,.75,.5,8);
 // the wall between the two arms of the U-turn: low enough to see who is coming back
 stoneWall(b,WALL0-17,WALL0+.3,-UR,.80,.62,9);b.mesh(stoneM)}
{// THE WALL: stands across the road, the only way is round
 const g=new T.Group();place(g,WALL0,0);scene.add(g);const b=new Bag(),r=S.seeded(77),Z=-UR-HALF-1.7,X0=-34,X1=22,n=70,H=i=>5.9+.5*fbm(i*.21,3)+(r()-.5)*.30-(i>58?(i-58)*.16:0)-(i<9?(9-i)*.3:0),tp=Array.from({length:n+1},(_,i)=>H(i));
 for(let i=0;i<n;i++){const a=lerp(X0,X1,i/n),c=lerp(X0,X1,(i+1)/n),K=6;for(let k=0;k<K;k++){const y0=k/K,y1=(k+1)/K,v=(i,y)=>[lerp(X0,X1,i/n),tp[i]*y-.3,Z-y*.35+(fbm(i*.8,y*7)-.5)*.16],sh=y=>.40+.60*Math.min(1,y*3.2);const p=[[i,y0],[i+1,y0],[i+1,y1],[i,y1]].map(([i,y])=>{const q=v(i,y);return b.vert(...q,(fbm(i*.9,y*9)-.5)*.35,.06,1,q[0]*.6,q[1]*.6,sh(y)*(.80+.34*fbm(i*.35,y*2.2)))});b.i.push(p[0],p[1],p[2],p[0],p[2],p[3])}
  b.quad([a,tp[i]-.3,Z-.35],[c,tp[i+1]-.3,Z-.35],[c,tp[i+1]-.35,Z-1.5],[a,tp[i]-.35,Z-1.5],1.05);if(i%2===0&&r()>.45)b.box(.5+r()*.5,.24+r()*.2,.7,a+.4,tp[i]-.2,Z-.8,.9,r()*9)}
 b.mesh(stoneM,g);
 // painted long ago, flaking
 const t=canvas(2048,640,(c,w,h)=>{c.font='extra-condensed 800 640px Anybody';c.textAlign='center';c.textBaseline='alphabetic';c.fillStyle='#f4f1ea';c.fillText(WORDS.signs.road,w/2,h-88,w-120);c.globalCompositeOperation='destination-out';const r=S.seeded(6);for(let i=0;i<5200;i++){c.globalAlpha=.25+r()*.6;c.beginPath();const q=r()*r();c.ellipse(r()*w,r()*h,1+q*17,1+q*7,r()*3,0,7);c.fill()}for(let y=0;y<h;y+=71+r()*40){c.globalAlpha=.55;c.fillRect(0,y,w,5)}for(let i=0;i<70;i++){c.globalAlpha=.4;c.fillRect(r()*w,Math.floor(r()*9)*71,5,70)}});
 const p=new T.Mesh(new T.PlaneGeometry(9.6,3.0),air(new T.MeshStandardMaterial({map:t,color:new T.Color(2.1,2.05,1.95),transparent:true,depthWrite:false,roughness:.95,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}),{key:'pt'}));p.position.set(-1.1,2.95,Z+.10);p.rotation.x=-.06;p.receiveShadow=true;g.add(p)}

// ---- village: the road narrows between houses, people at every door ----
const wires=[];const wire=(a,b,sag=.5)=>{let p=a;for(let k=1;k<=10;k++){const u=k/10,q=[lerp(a[0],b[0],u),lerp(a[1],b[1],u)-sag*4*u*(1-u),lerp(a[2],b[2],u)];wires.push(...p,...q);p=q}},onRoad=(s,x,y)=>{pt(s);return[P.x+Math.cos(P.a)*x,P.y+y,P.z+Math.sin(P.a)*x]};
const bulbs=[];
{const pl=new Bag(),st=new Bag(),ro=new Bag(),wo=new Bag(),gl=new Bag(),r=S.seeded(41);
 const house=(s,side,w,d,h,stone)=>{const b=stone?st:pl,off=side*(8.4+r()*.8);for(const q of[pl,st,ro,wo,gl]){q.on(s,off,side>0?PI/2:-PI/2);const o=new T.Matrix4().makeTranslation(0,0,-d/2);q.m.multiply(new T.Matrix4().makeRotationY(PI)).multiply(o)}
  // local: x along the street, +z = towards the road
  b.box(w,h+1,d,0,h/2-.5,0,stone?.9:.82+r()*.2,r()*20);st.box(w+.10,.9,d+.10,0,.05,0,.66,r()*9);const e=.45,rh=1.5+r()*.5,zf=d/2+e,X=w/2+.28,y=h-.05;
  ro.quad([-X,y-.18,zf],[X,y-.18,zf],[X,y+rh,0],[-X,y+rh,0],1,r()*5);ro.quad([X,y-.18,-zf],[-X,y-.18,-zf],[-X,y+rh,0],[X,y+rh,0],.8);wo.box(2*X,.14,.08,0,y-.24,zf-.02,.4);wo.box(2*X,.05,e,0,y-.28,zf-e/2,.3);
  for(const q of[-1,1]){const a=[q*w/2,y-.05,d/2],c=[q*w/2,y-.05,-d/2],t=[q*w/2,y+rh-.02,0];q>0?b.quad(a,c,t,t,.85):b.quad(c,a,t,t,.85)}
  const F=d/2,open=(x,y,ww,hh,door)=>{const lit=r()>.42&&!door||door&&r()>.7;st.box(ww+.34,.17,.16,x,y+hh/2+.09,F+.04,.95,r()*9);st.box(ww+.3,.12,.2,x,y-hh/2-.05,F+.05,.95,r()*9);for(const q of[-1,1])st.box(.15,hh,.13,x+q*(ww/2+.075),y,F+.03,.92,r()*9);
   if(door)wo.box(ww,hh,.05,x,y,F+.02,lit?.5:.35);else{gl.box(ww,hh,.02,x,y,F+.012,lit?1:.035);wo.box(.05,hh,.05,x,y,F+.035,.3);wo.box(ww,.05,.05,x,y+hh*.12,F+.035,.3);if(r()>.25)for(const q of[-1,1]){const sx=x+q*(ww+.12+ww/4-.02);wo.box(ww/2,hh+.06,.05,sx,y,F+.05,.50);for(let k=0;k<7;k++)wo.box(ww/2-.1,.05,.03,sx,y-hh/2+.14+k*(hh-.2)/6.4,F+.085,.36)}}};
  const n=Math.max(2,Math.round(w/2.5)),dr=Math.floor(r()*n);for(let i=0;i<n;i++){const x=(i+.5)/n*w-w/2;i===dr?open(x,1.12,1.0,2.24,true):open(x,1.55,.86,1.15);if(h>4.6)open(x,4.05,.8,1.1)}
  if(r()>.4){ro.box(.55,1.2,.55,w*.28,h+rh*.9,-.6,.6)}};
 for(const side of[-1,1]){let s=V0+(side>0?1.5:4.5);while(s<V1-3){const w=5.4+r()*3.4;house(s+w/2,side,w,6+r()*2,r()>.35?5.5+r()*.8:3.3+r()*.4,r()>.5);s+=w+(r()>.6?1.9:.12)}}
 pl.mesh(plasterM);st.mesh(stoneM);ro.mesh(tileM);wo.mesh(woodM);const g=gl.mesh(paneM,scene,false);g.receiveShadow=false;
 for(let s=V0+3,k=0;s<V1-1;s+=4.6,k++){const a=onRoad(s,-8,4.7),b=onRoad(s+(k%2?2.2:-1.4),8,4.7);wire(a,b,.85);for(let i=1;i<18;i++){const u=i/18;bulbs.push(lerp(a[0],b[0],u),lerp(a[1],b[1],u)-.85*4*u*(1-u)-.05,lerp(a[2],b[2],u))}}}
const bulbG=new T.BufferGeometry();bulbG.setAttribute('position',new T.Float32BufferAttribute(bulbs,3));const dotT=canvas(64,64,g=>{const q=g.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'#fff');q.addColorStop(.16,'#fff');q.addColorStop(.26,'rgba(255,190,110,.45)');q.addColorStop(1,'rgba(255,150,70,0)');g.fillStyle=q;g.fillRect(0,0,64,64)});dotT.repeat.set(1,1);
const bulbM=new T.PointsMaterial({map:dotT,size:.30,transparent:true,depthWrite:false,blending:T.AdditiveBlending,color:0xffd9a0,fog:false}),bulbO=new T.Points(bulbG,bulbM);scene.add(bulbO);

// ---- poles and wires ----
{const b=new Bag(),line=(a,z,x)=>{let p=null;for(let s=a;s<=z;s+=21){b.onGround(s,x,.03*Math.sin(s));b.bar([0,-.6,0],[.05*Math.sin(s*3),7.1,0],.13,.085,9,.8);b.box(1.7,.11,.11,0,6.55,0,.7);const y=groundAt(s,x);pt(s);const c=Math.cos(P.a),d=Math.sin(P.a),X=P.x+c*x,Z=P.z+d*x,q=[-.72,0,.72].map(o=>[X+c*o,y+6.72,Z+d*o]);for(const o of[-.72,0,.72])b.bar([o,6.6,0],[o,6.74,0],.03,.022,6,1.6);if(p)q.forEach((v,i)=>wire(p[i],v,.45));p=q}};
 line(-26,at(.262),7.6);line(at(.375),at(.655),-7.8);line(UT+22,at(.93),7.4);b.mesh(woodM)}
{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(wires,3));scene.add(new T.LineSegments(g,new T.LineBasicMaterial({color:0x0b0b0d,fog:true})))}

// ---- trees and grass ----
const card=(b,p,n,w,h,roll,shade)=>{const N3=new T.Vector3(...n).normalize(),f=new T.Vector3(N3.x+Math.sin(roll*7)*.7,N3.y*.35+Math.cos(roll*5)*.25,N3.z+Math.cos(roll*9)*.7).normalize(),x=new T.Vector3(0,1,0).cross(f).normalize(),y=new T.Vector3().crossVectors(f,x),c=Math.cos(roll),s=Math.sin(roll),X=x.clone().multiplyScalar(c).addScaledVector(y,s).multiplyScalar(w/2),Y=y.clone().multiplyScalar(c).addScaledVector(x,-s).multiplyScalar(h/2),q=[[-1,-1,.03,.03],[1,-1,.97,.03],[1,1,.97,.99],[-1,1,.03,.99]].map(([i,j,u,v])=>b.vert(p[0]+X.x*i+Y.x*j,p[1]+X.y*i+Y.y*j,p[2]+X.z*i+Y.z*j,N3.x,N3.y,N3.z,u,v,shade));b.i.push(q[0],q[1],q[2],q[0],q[2],q[3])};
const cypG=seed=>{const b=new Bag(),r=S.seeded(seed),rad=t=>.74*Math.pow(Math.sin(PI*Math.pow(t,.55)*.985+.02),.75)*(1-.25*t);for(let i=0;i<300;i++){const t=Math.pow(r(),.85),a=i*2.39996,q=rad(t)*(.78+r()*.30);card(b,[Math.cos(a)*q,.35+t*7.35,Math.sin(a)*q],[Math.cos(a),.35,Math.sin(a)],.62+r()*.22,.95+r()*.4,(r()-.5)*.5,.62+.5*r()*(.6+.4*t))}
 const m=9,k=9;let p=[];for(let j=0;j<=k;j++){const c=[];for(let i=0;i<=m;i++){const a=i/m*2*PI,q=rad(j/k)*.72;c.push(b.vert(Math.cos(a)*q,.25+j/k*7.1,Math.sin(a)*q,Math.cos(a),.2,Math.sin(a),.01,.01,.35))}if(j)for(let i=0;i<m;i++)b.i.push(p[i],c[i],p[i+1],p[i+1],c[i],c[i+1]);p=c}return b.geo()};
const oliG=seed=>{const r=S.seeded(seed),w=new Bag(),b=new Bag(),tips=[];const limb=(p,d,l,q,n)=>{let c=p;const D=new T.Vector3(...d);for(let i=0;i<4;i++){D.x+=(r()-.5)*.5;D.z+=(r()-.5)*.5;D.normalize();const e=[c[0]+D.x*l/4,c[1]+D.y*l/4,c[2]+D.z*l/4];w.bar(c,e,q*(1-i*.15),q*(1-(i+1)*.15),8,.75);c=e}if(n)for(let k=0;k<3;k++){const a=r()*7;limb(c,[Math.cos(a)*.9,.75,Math.sin(a)*.9],1.0+r()*.5,q*.5,n-1)}else tips.push(c)};
 for(let k=0;k<3;k++){const a=k*2.1+r();limb([Math.cos(a)*.13,-.2,Math.sin(a)*.13],[Math.cos(a)*.35,1,Math.sin(a)*.35],1.5+r()*.4,.17,1)}
 for(const p of tips){const q=.72+r()*.42;for(let i=0;i<46;i++){const z=r()*2-1,a=r()*7,h=Math.sqrt(1-z*z),v=q*(.62+.45*r());card(b,[p[0]+h*Math.cos(a)*v*1.15,p[1]+.25+z*v*.8,p[2]+h*Math.sin(a)*v*1.15],[h*Math.cos(a)+p[0]*.4,z+.35,h*Math.sin(a)+p[2]*.4],.62+r()*.3,.62+r()*.3,r()*6,(.55+.35*r())*(z>-.2?1:.6))}}return{wood:w.geo(),leaf:b.geo()}};
const leafM=(map,color,k,o={})=>air(matt({map,color,roughness:.85,vertexColors:true,side:T.DoubleSide,alphaTest:.42,alphaToCoverage:true,...o}),{leaf:k,key:'lf'});
const cypM=leafM(cypT,0x3d4a30,.05),oliM=leafM(oliT,0x808a68,.07),grsM=leafM(grsT,0xa8987a,.05,{vertexColors:false});
map1(cypT);map1(oliT);map1(grsT);function map1(t){t.repeat.set(1,1);t.wrapS=t.wrapT=T.ClampToEdgeWrapping}
const ob=new T.Object3D(),col=new T.Color();
// one instanced mesh per ~60 m of road, so that what is out of sight costs nothing
const scatter=(geo,mat,list,{cast=true,tint}={})=>{const by=new Map();for(const q of list){const k=Math.floor(q.s/60);by.has(k)?by.get(k).push(q):by.set(k,[q])}for(const l of by.values()){const m=new T.InstancedMesh(geo,mat,l.length);l.forEach((q,i)=>{ob.position.set(q.x,q.y,q.z);ob.rotation.set(q.tx||0,q.r,q.tz||0);ob.scale.set(q.k*(q.w||1),q.k,q.k*(q.w||1));ob.updateMatrix();m.setMatrixAt(i,ob.matrix);if(tint)m.setColorAt(i,tint(q,col))});m.castShadow=cast;m.receiveShadow=true;m.computeBoundingSphere();scene.add(m)}};
{const r=S.seeded(23),cy=[[],[]],ol=[[],[]],gr=[],spot=(s,x)=>{const y=groundAt(s,x);pt(s);return{s,x:P.x+Math.cos(P.a)*x,y:y-.05,z:P.z+Math.sin(P.a)*x,r:r()*7,k:1}},clear=(s,x)=>{const q=spot(s,x);land(q.x,q.z);return near.d>5.2?q:null};
 // rows of cypresses
 const row=(a,b,x,step)=>{for(let s=a;s<b;s+=step*(.9+r()*.25)){const q=clear(s,x+(r()-.5)*.6);if(q){q.k=.78+r()*.40;q.w=.9+r()*.3;q.tx=(r()-.5)*.05;cy[r()>.5?1:0].push(q)}}};
 row(-14,at(.085),-7.8,5.2);row(at(.085),at(.15),7.4,6);row(at(.17),at(.235),-7.6,6.5);row(at(.52),at(.60),8.6,8);row(at(.865),at(.90),-8.5,9);
 for(let i=0;i<70;i++){const s=r()*430,x=(r()>.5?1:-1)*(16+r()*46),q=clear(s,x);if(q&&near.d>12&&!(s>UT-60&&s<UT+40&&x<0)){q.k=.7+r()*.6;cy[r()>.5?1:0].push(q)}}
 for(let i=0;i<120;i++){const s=-20+r()*450,x=(r()>.5?1:-1)*(8.6+r()*r()*40);if(s>V0-6&&s<V1+6&&Math.abs(x)<20||s>AID0-4&&s<AID1+4&&Math.abs(x)<11||s>WALL0-46&&s<UT+34&&Math.abs(x)<18)continue;const q=clear(s,x);if(q&&near.d>7.6&&ol.flat().concat(cy.flat()).every(o=>(o.x-q.x)**2+(o.z-q.z)**2>14)){q.k=.85+r()*.4;ol[r()>.5?1:0].push(q)}}
 const G=S.small()?4200:8200;for(let i=0;i<G;i++){const s=-20+r()*(MOUTH+12),e=r(),x=(r()>.5?1:-1)*(3.55+e*e*7.5);if(s>V0-1&&s<V1&&Math.abs(x)>3.9||s>AID0-2&&s<AID1+2&&Math.abs(x)>3.7||s>END0&&Math.abs(x)>3.8)continue;const den=noise(s*.23,x>0?3:8);if(den*1.25<r())continue;pt(s);if(Math.abs(P.k)>.04&&P.k*x>0)continue;const px=P.x+Math.cos(P.a)*x,pz=P.z+Math.sin(P.a)*x,gy=groundAt(s,x);land(px,pz);if(near.d<3.4)continue;gr.push({s,x:px,y:gy-.03,z:pz,r:r()*7,k:(.24+r()*.34)*(.65+.6*e),w:1.1+r()*.7,v:r()})}
 const c0=cypG(5),c1=cypG(18),o0=oliG(3),o1=oliG(29);scatter(c0,cypM,cy[0]);scatter(c1,cypM,cy[1]);for(const[o,l]of[[o0,ol[0]],[o1,ol[1]]]){scatter(o.wood,woodM,l);scatter(o.leaf,oliM,l)}
 const tb=new Bag();for(let k=0;k<3;k++){const a=k*PI/3+.2,c=Math.cos(a)*.62,d=Math.sin(a)*.62,q=[[-c,0,-d,.03,.01],[c,0,d,.97,.01],[c,1.15,d,.97,.99],[-c,1.15,-d,.03,.99]].map(v=>tb.vert(v[0],v[1],v[2],Math.sin(a)*.25,.95,-Math.cos(a)*.25,v[3],v[4],1));tb.i.push(q[0],q[1],q[2],q[0],q[2],q[3])}
 scatter(tb.geo(),grsM,gr,{cast:false,tint:(q,c)=>c.setHSL(.115+.05*q.v,.12+.13*q.v,.42+.34*hash(q.s,q.v))})}

// ---- lamps: torches, village lights and tunnel strips share two real lights that slide along the road ----
const lamps=[],flames=[];
{const b=new Bag();for(let s=T0,k=0;s<T1;s+=5.4,k++){const x=(k%2?1:-1)*(3.75+.25*Math.sin(k*5));b.onGround(s,x,k);const g=groundAt(s,x);b.bar([0,-.3,0],[.03,1.62,.02],.032,.028,8,.42);b.bar([.03,1.58,.02],[.035,1.88,.022],.034,.062,10,.22);b.bar([.03,1.62,.02],[.03,1.66,.02],.05,.05,10,.5);
  const f=S.flame();pt(s);f.position.set(P.x+Math.cos(P.a)*x,g+1.82,P.z+Math.sin(P.a)*x);f.scale.set(.40,.52,.4);const h=S.glow(2.6,0xff7a28,.42);h.material.depthTest=true;h.position.copy(f.position).setY(g+2.02);scene.add(f,h);flames.push({f,h,s,k});lamps.push({s,x:f.position.x,y:g+2.2,z:f.position.z,c:new T.Color(0xff9a52),p:52})}b.mesh(woodM)}
for(let s=V0+1;s<V1;s+=7.5){const q=onRoad(s,0,3.6);lamps.push({s,x:q[0],y:q[1],z:q[2],c:new T.Color(0xffa050),p:17})}
for(let s=MOUTH+2;s<MOUTH+60;s+=5){const q=onRoad(s,0,2.85);lamps.push({s,x:q[0],y:q[1],z:q[2],c:new T.Color(0xe2ecff),p:7})}
lamps.sort((a,b)=>a.s-b.s);const PL=[0,1].map(()=>{const l=new T.PointLight(0xffffff,0,15,1.7);scene.add(l);return l});
{// shoes left at the roadside
 const s=at(.447),g=new T.Group();stick(g,s,2.62,.5);g.position.y+=.004;const m=air(S.std(0x8a8479,{roughness:.8}),{key:'sh'}),k=air(S.std(0x15130f,{roughness:.9}),{key:'sh'}),sole=air(S.std(0x3a342c),{key:'sh'});
 const loft=(rows,mat,cap)=>{const b=new Bag(),n=20;let p=null;for(const[z,w,h,y]of rows){const c=[];for(let i=0;i<=n;i++){const a=i/n*2*PI,cx=Math.sign(Math.cos(a))*Math.pow(Math.abs(Math.cos(a)),.8),sy=Math.sin(a);c.push(b.vert(cx*w+(z>.05?(z-.05)*.12:0),y+Math.max(0,h*(.5+.5*sy)),-z,Math.cos(a),Math.sin(a),0,0,0,1))}if(p)for(let i=0;i<n;i++)b.i.push(p[i],p[i+1],c[i],p[i+1],c[i+1],c[i]);p=c}const q=b.geo();q.computeVertexNormals();const o=new T.Mesh(q,mat);mat.side=T.DoubleSide;o.castShadow=true;return o};
 for(const[x,z,r,t]of[[-.09,0,.12,0],[.10,.07,-.45,1]]){const o=new T.Group();o.add(loft([[-.135,.008,.03,.018],[-.125,.028,.080,.016],[-.09,.036,.086,.016],[-.03,.036,.080,.016],[.02,.040,.070,.016],[.08,.045,.052,.016],[.12,.040,.040,.016],[.145,.022,.028,.018],[.155,.004,.016,.022]],m),loft([[-.142,.012,.02,0],[-.12,.036,.022,0],[-.02,.038,.02,0],[.08,.050,.02,0],[.13,.040,.02,0],[.16,.006,.018,.003]],sole));const h=new T.Mesh(new T.SphereGeometry(1,16,10),k);h.scale.set(.026,.010,.052);h.position.set(0,.092,.075);h.rotation.x=.08;o.add(h);for(let i=0;i<4;i++){const l=new T.Mesh(new T.CylinderGeometry(.0028,.0028,.055,6),k);l.rotation.z=PI/2+(i%2?.35:-.35);l.position.set(.002,.084-.0085*i,-.005-.022*i);o.add(l)}o.position.set(x,0,z);o.rotation.y=r;if(t){o.rotation.z=1.35;o.position.y=.045}g.add(o)}scene.add(g)}

// ---- aid station ----
const cupOf=(p,n)=>new T.LatheGeometry(p.map(p=>new T.Vector2(...p)),n),cupG=cupOf([[0,0],[.0265,0],[.0275,.002],[.0372,.096],[.0385,.098],[.0385,.0995],[.0362,.099],[.0265,.004]],28),cupS=cupOf([[0,0],[.027,0],[.038,.098],[.036,.098],[.026,.004]],12),cupM=air(matt({color:0xf3f1ec,side:T.DoubleSide}),{key:'c'}),waterM=air(S.std(0x9fb6c2,{roughness:.05,metalness:.1}),{key:'c'});
const banOf=(n,m)=>{const b=new Bag();let p=null;for(let j=0;j<=n;j++){const t=j/n,a=(t-.5)*1.45,r=.0175*Math.pow(Math.sin(PI*clamp(t*.90+.06)),.42)*(t>.88?lerp(1,.30,span(t,.88,.93)):1)*(t<.04?.65:1),cy=Math.sin(a)*.115,cz=(Math.cos(a)-1)*.115,c=[];for(let i=0;i<=m;i++){const q=i/m*2*PI,k=r*(1-.07*Math.cos(q*5)),nx=Math.cos(q),nz=Math.sin(q),tip=t<.035||t>.985,st=t>.90;const cc=tip?[.05,.035,.02]:st?[.42,.42,.10]:[.80+.04*Math.sin(j),.52+.1*t*0,.055];c.push(b.vert(nx*k,cy-Math.sin(a)*nz*k,cz+Math.cos(a)*nz*k,nx,-Math.sin(a)*nz,Math.cos(a)*nz,0,0,cc))}if(p)for(let i=0;i<m;i++)b.i.push(p[i],c[i],p[i+1],p[i+1],c[i],c[i+1]);p=c}return b.geo()},banG=banOf(26,10),banS=banOf(11,6),banM=air(matt({vertexColors:true,roughness:.52,side:T.DoubleSide}),{key:'st'});
const aid=[],mkCup=()=>{const g=new T.Group(),c=new T.Mesh(cupG,cupM),w=new T.Mesh(new T.CircleGeometry(.0355,24),waterM);c.castShadow=true;w.rotation.x=-PI/2;w.position.y=.088;g.add(c,w);g.position.set(0,-.012,.024);g.scale.setScalar(.92);const o=new T.Group();o.add(g);o.g=g;return o},mkBan=()=>{const g=new T.Group(),c=new T.Mesh(banG,banM);c.castShadow=true;c.position.y=.02;g.add(c);return g};
{const b=new Bag(),cups=[],bans=[],r=S.seeded(9),lay=(l,s,x,y,rx,ry,rz,k=1,ky=1)=>{pt(s);ob.position.set(P.x+Math.cos(P.a)*x,P.y+y,P.z+Math.sin(P.a)*x);ob.rotation.set(rx,ry-P.a,rz,'YXZ');ob.scale.set(k,k*ky,k);ob.updateMatrix();l.push(ob.matrix.clone())};
 for(const[s0,n,x]of[[AID0+4,4,4.55],[AID0+16.5,4,4.55],[AID0+7,3,-4.75]])for(let i=0;i<n;i++){const s=s0+i*2.02,sd=Math.sign(x);b.on(s,x);b.box(.78,.035,1.98,0,.79,0,.86);b.box(.02,.30,1.98,-sd*.392,.645,0,.80);b.box(.80,.30,.02,0,.645,.985,.72);b.box(.80,.30,.02,0,.645,-.985,.72);for(const p of[-.32,.32])for(const q of[-.85,.85])b.box(.035,.78,.035,p,.39,q,.10);
  const fruit=x>0&&(i===2||i===0&&s0>AID0+10||i===3);if(!fruit)for(let j=0;j<18;j++)for(let k=0;k<5;k++){if(r()>.90)continue;lay(cups,s-.86+j*.1,x-sd*(.31-k*.105)+(r()-.5)*.014,.808,0,r()*6,0)}
  else for(let j=0;j<8;j++)for(let q=0;q<2;q++){const cs=s-.78+j*.225+(r()-.5)*.05,cx=x-sd*(.20-q*.33),t=r()*6;for(let k=0;k<5;k++){const a=t+(k-2)*.30;pt(cs);ob.position.set(0,0,0);ob.rotation.set(-1.42,a,0,'YXZ');lay(bans,cs+Math.cos(a)*.03,cx+Math.sin(a)*.03,.828+Math.abs(k-2)*-.002+.012*(k%2),-1.45+(k%2)*.12,a,0,1.12)}}}
 b.mesh(plainM);
 // dropped cups: some whole, some stepped on
 for(let i=0;i<150;i++){const s=AID0+5+Math.pow(r(),.8)*(AID1-AID0+10),x=2.9-Math.pow(r(),1.4)*5.8,cr=r()>.5;lay(cups,s,x,cr?.012:.036,cr?PI/2:PI/2+.10,r()*7,0,1,1);if(cr){const m=cups[cups.length-1];ob.position.setFromMatrixPosition(m);ob.scale.set(1.15,.95,.30);ob.updateMatrix();m.copy(ob.matrix)}}
 for(const[g,m,l]of[[cupS,cupM,cups],[banS,banM,bans]]){const q=new T.InstancedMesh(g,m,l.length);l.forEach((v,i)=>q.setMatrixAt(i,v));q.castShadow=true;q.receiveShadow=true;q.computeBoundingSphere();scene.add(q);aid.push(q)}
 // spilled water
 const wet=canvas(256,256,(g,w)=>{const r=S.seeded(3);g.fillStyle='#000';g.fillRect(0,0,w,w);for(let i=0;i<46;i++){const q=6+r()*36,a=r()*7,d=r()*70;const gr=g.createRadialGradient(w/2+Math.cos(a)*d,w/2+Math.sin(a)*d*.7,0,w/2+Math.cos(a)*d,w/2+Math.sin(a)*d*.7,q);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.35,'rgba(255,255,255,.55)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,w,w)}}),wm=air(new T.MeshStandardMaterial({color:0x0c0d10,alphaMap:wet,roughness:.16,transparent:true,opacity:.5,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}),{key:'w'});wet.repeat.set(1,1);
 const wp=[];for(let i=0;i<9;i++){lay(wp,AID0+5+r()*26,.6+r()*2.2,.004,-PI/2,r()*6,0,.7+r()*1.2);}const w=new T.InstancedMesh(new T.PlaneGeometry(1,1),wm,wp.length);wp.forEach((v,i)=>w.setMatrixAt(i,v));w.receiveShadow=true;w.computeBoundingSphere();scene.add(w);
 // overhead sign
 const g=new T.Group();place(g,AID0+2,0);const t=new Bag();for(const q of[-1,1])t.bar([q*4.0,-.1,0],[q*4.0,4.2,0],.045,.045,12,.5);t.bar([-4,4.15,0],[4,4.15,0],.04,.04,10,.5);t.bar([-4,3.25,0],[4,3.25,0],.03,.03,10,.5);t.mesh(steelM,g);const pn=new Bag();pn.box(7.9,.86,.02,0,3.70,0,[.012,.013,.016]);pn.mesh(plainM,g);const sg=S.sign(WORDS.signs.water,.52,'#ffffff',{stretch:110});sg.position.set(0,3.70,.03);sg.material.side=T.FrontSide;g.add(sg);scene.add(g)}
// steel barriers in front of the crowd
{const b=new Bag(),bar=(s0,s1,x)=>{for(let s=s0;s<s1;s+=2.28){b.on(s,x);const w=1.08;for(const y of[.18,1.06])b.bar([0,y,-w],[0,y,w],.019,.019,6);for(const z of[-w,w]){b.bar([0,.03,z],[0,1.06,z],.019,.019,6)}for(let i=1;i<10;i++)b.bar([0,.18,-w+i*w/5],[0,1.06,-w+i*w/5],.007,.007,4,.8);b.box(.62,.03,.05,0,.02,-w*.72,.6);b.box(.62,.03,.05,0,.02,w*.72,.6)}};
 bar(AID0-6,AID1+3,5.65);bar(AID0-6,AID1-3,-5.65);bar(END0,MOUTH-4,3.95);bar(END0,MOUTH-4,-3.95);b.mesh(steelM)}

// ---- crowds ----
const crowds=[],line=(s0,s1,xs,gap,seed,skip)=>{const r=S.seeded(seed),l=[];for(let k=xs.length-1;k>=0;k--)for(let s=s0+r();s<s1;s+=gap*(.75+r()*.6)){const x=xs[k]+Math.sign(xs[k])*(r()*.25);if(skip?.(s,x)||Math.abs(x)<4.2&&r()>.75)continue;pt(s);l.push([P.x+Math.cos(P.a)*x,k>1?P.y+vergeY(Math.min(Math.abs(x),5.1)):groundAt(s,Math.sign(x)*Math.min(Math.abs(x),5.0)),P.z+Math.sin(P.a)*x])}
 const c=S.crowd(scene,l,{soft:0,seed,vary:.5,trim:.68});crowds.push({c,s0,s1});return c};
for(const q of[-1,1]){line(at(.287),V1,[q*4.9,q*5.6,q*6.3,q*7.0],.62,11+q);line(AID0-5,AID1+(q>0?3:-3),q>0?[6.1,6.75,7.4,8.1]:[-6.1,-6.75,-7.4],.60,21+q);line(END0,MOUTH-5,[q*4.4,q*5.0,q*5.7,q*6.4,q*7.2],.58,31+q);line(at(.555),at(.645),[q*5.3],3.2,41+q);q>0&&line(WALL0-15,WALL0-5,[6.3],1.9,52)}

// ---- the stadium ----
const conc=(o={},up=0)=>air(new T.MeshStandardMaterial({color:0xb4b8be,map:concT,bumpMap:concT,bumpScale:2.5,roughness:.86,vertexColors:true,...o}),{key:'st',up}),stad=new T.Group(),halo=[];place(stad,MOUTH,0);scene.add(stad);
const lampM=new T.MeshBasicMaterial({color:0xffffff,fog:false,toneMapped:false});
{const b=new Bag(),RD=96,cz=-RD,on=a=>{b.m.makeRotationY(-a);b.m.setPosition(0,0,cz);return b};
 // ribs, rings and the base wall of a bowl
 const DA=.036;for(let k=-30;k<=30;k++){const a=k*DA;if(Math.abs(k)>1){on(a).box(DA*RD+.02,4.6,.6,0,2.2,RD-.35,.42,k)}else if(k===0){on(0);for(const q of[-1,1])b.box(2.6,4.6,.6,q*3.95,2.2,RD-.35,.5,2);b.box(5.3,1.15,.6,0,3.92,RD-.35,.5,5);b.box(5.9,.3,1.6,0,3.5,RD+.3,.8,3)}
  const n=9;for(let j=0;j<n;j++){const t=j/n,t2=(j+1)/n,f=t=>[4.5+t*13.5,RD+.6-1.2*Math.sin(t*PI)+t*4.2];on(a+DA/2);const[y,z]=f(t),[y2,z2]=f(t2),w=.24;b.quad([-w,y,z],[w,y,z],[w,y2,z2],[-w,y2,z2],.9);b.quad([w,y,z],[w,y,z-1.8],[w,y2,z2-1.8],[w,y2,z2],.6);b.quad([-w,y,z-1.8],[-w,y,z],[-w,y2,z2],[-w,y2,z2-1.8],.6)}
  on(a);b.box(DA*RD+.05,.7,1.6,0,4.7,RD-.1,.75,k);b.box(DA*RD+.05,.5,1.2,0,10.6,RD-.4,.5,k);b.box(DA*(RD+4.6)+.05,1.1,2.4,0,18.4,RD+3.9,.9,k);b.box(DA*RD,13,.2,0,11,RD-2.6,.06,k)}
 b.mesh(conc({},1),stad,false);A.uUpY.value=stad.position.y;
 const m=new Bag(),l=new Bag();for(const a of[-.62,-.30,.30,.62]){m.m.makeRotationY(-a);m.m.setPosition(0,0,cz);l.m.copy(m.m);const z=RD+1;for(const q of[-.7,.7])m.bar([q,8,z],[q*.6,31,z],.16,.12,8,.4);for(let y=9;y<31;y+=2)m.bar([-.7,y,z],[.7,y+2,z],.05,.05,5,.4);m.box(5.6,3.2,.3,0,32,z,.2);for(let i=0;i<6;i++)for(let j=0;j<3;j++)l.box(.62,.62,.1,-2.25+i*.9,31.1+j*.95,z+.2,1);
  const h=S.glow(17,0xdfe9ff,.5),c=S.glow(46,0xa9c0ea,.16);for(const o of[h,c]){o.material.depthTest=false;o.position.set(Math.sin(a)*z,32,cz+Math.cos(a)*z);stad.add(o);halo.push(o);o.userData.o=o.material.opacity}}
 m.mesh(steelM,stad,false);const lm=l.mesh(lampM,stad,false);lm.receiveShadow=false}
// ---- the tunnel under the stands ----
const tun=new T.Group(),TL=57;stad.add(tun);const endM=new T.MeshBasicMaterial({color:0xe8f1ff,fog:false,toneMapped:false});
{const b=new Bag(),w=2.6,h=3.25;b.m.identity();for(let z=0;z<TL;z+=2.4){for(const q of[-1,1]){const x=q*w;q<0?b.quad([x,-.05,-z],[x,-.05,-z-2.4],[x,h,-z-2.4],[x,h,-z],.8,0):b.quad([x,-.05,-z-2.4],[x,-.05,-z],[x,h,-z],[x,h,-z-2.4],.8,0);b.box(.14,.16,2.42,q*(w-.07),.08,-z-1.2,.3)}b.quad([-w,h,-z],[-w,h,-z-2.4],[w,h,-z-2.4],[w,h,-z],.34);if(Math.round(z/2.4)%2===0)b.box(2*w,.28,.34,0,h-.14,-z-1.2,.5,z)}
 b.mesh(conc(),tun,false);
 const f=new T.Mesh(new T.PlaneGeometry(2*w,TL+1),air(new T.MeshStandardMaterial({color:0x33363b,map:grT,bumpMap:grT,bumpScale:.5,roughness:.30}),{key:'tf',color:'diffuseColor.rgb*=.75+.5*vn(vMapUv*2.);'}));f.rotation.x=-PI/2;f.position.set(0,.012,-TL/2-.5);f.receiveShadow=true;tun.add(f);
 const p=new Bag();p.box(5.2,.03,.16,0,.005,.02,.5);for(const[x,y,r]of[[-2.42,2.86,.06],[-2.25,2.92,.04],[2.42,2.86,.05]]){p.bar([x,y,0],[x,y,-TL],r,r,10,.55);for(let z=1;z<TL;z+=3)p.box(.2,.03,.05,x,y+r+.015,-z,.3)}p.mesh(steelM,tun,false);
 const l=new Bag();for(let z=2;z<TL-3;z+=2.5)l.box(.13,.05,1.75,0,h-.32,-z-.8,1);const lm=l.mesh(lampM,tun,false);lm.receiveShadow=false;
 const e=new T.Mesh(new T.PlaneGeometry(2*w,h+.1),endM);e.position.set(0,h/2,-TL+.02);tun.add(e)}
const endGlow=S.glow(9,0xe8f1ff,.9),endGlow2=S.glow(26,0xcfe0ff,.35);for(const g of[endGlow,endGlow2]){g.position.set(0,1.7,-TL+.6);g.material.depthTest=false;tun.add(g)}

// ---- people ----
const skin=S.SKIN,OFF=0xe9e9e6,INKY=0x101114,GREY=0x33363d,who=(sex,kit,o={})=>{const a=S.person(scene,sex,{shoe:0xb9bcc2,...kit},{low:!o.fine,...o});for(const k in a.meshes)air(a.meshes[k].material,{key:'p'});if(o.fine){const sk=a.meshes.skin.skeleton,none=new T.MeshBasicMaterial({colorWrite:false,depthWrite:false});for(const k in a.meshes)a.meshes[k].castShadow=false;for(const k of['skin','top','shorts','shoe']){const m=new T.SkinnedMesh(a.data.low[k],none);m.bind(sk,new T.Matrix4());m.castShadow=true;m.frustumCulled=false;m.customDepthMaterial=a.meshes[k].customDepthMaterial;a.root.add(m)}}else a.meshes.hair.castShadow=a.meshes.sole.castShadow=false;a.visible=false;return a};
const qt=new T.Quaternion(),ax=new T.Vector3(1,0,0),ay=new T.Vector3(0,1,0),az=new T.Vector3(0,0,1),bend=(b,x,y=0,z=0)=>{b.quaternion.setFromAxisAngle(ax,x*R);if(y)b.quaternion.multiply(qt.setFromAxisAngle(ay,y*R));if(z)b.quaternion.multiply(qt.setFromAxisAngle(az,z*R))};
// runners: visible for u in [a,b]; go(s) = where they are when you are at s; x = place across the road
const runners=[],run=(sex,kit,a,b,go,x,o={})=>{const p=who(sex,kit,o),r={p,a,b,go,x:typeof x==='function'?x:()=>x,ph:runners.length*.37%1,g:o.g||0,tired:o.tired||0,look:o.look||0};runners.push(r);return r};
const from=(u,d,k)=>{const s0=at(u);return s=>s0+d+(s-s0)*k}; // d metres ahead of you when you are at u, running at k times your speed
run('male',{skin:skin[2],top:OFF,shorts:INKY},0,.15,from(.03,5.2,1.10),-1.25);run('male',{skin:skin[5],top:GREY,shorts:INKY},0,.15,from(.05,8.5,1.16),.95);run('male',{skin:skin[0],top:INKY,shorts:OFF},0,.17,from(.04,13.5,1.2),-.2);run('male',{skin:skin[6],top:OFF,shorts:OFF},0,.10,from(.045,1.7,.80),1.9,{fine:1});run('male',{skin:skin[3],top:INKY,shorts:INKY},0,.17,from(.04,17,1.25),1.6);
// alone, a day later
run('female',{skin:skin[5],top:0xf1ede2,shorts:0xe6e1d4,hair:0x1c130d,shoe:0xcfc8ba},.10,.30,s=>s+lerp(lerp(46,7.2,sm(s,at(.115),at(.172))),-4,sm(s,at(.232),at(.278))),s=>lerp(-1.15,-1.9,sm(s,at(.22),at(.25))),{fine:1});
run('male',{skin:skin[3],top:OFF,shorts:INKY},.27,.41,from(.33,6.2,1.04),.95);run('male',{skin:skin[1],top:INKY,shorts:GREY},.27,.41,from(.33,10.5,1.1),-.8);run('male',{skin:skin[5],top:GREY,shorts:OFF},.27,.40,from(.34,3.4,.86),1.7,{fine:1});
const bare=run('male',{skin:skin[0],top:0x8f8a80,shorts:INKY},.385,.525,s=>s+lerp(26,7.4,sm(s,at(.39),at(.425)))+lerp(0,30,sm(s,at(.485),at(.525))),-.95);
{const m=bare.p.meshes;m.shoe.visible=m.sole.visible=false;const old=m.skin.material.onBeforeCompile;m.skin.material.onBeforeCompile=s=>{old(s);s.fragmentShader=s.fragmentShader.replace('if(vCut<0.)discard;','if(vCut<0.&&vRest.y>.14)discard;')};m.skin.material.customProgramCacheKey=()=>'bare'}
// 261
const lady=run('female',{skin:skin[5],top:0x8d929b,shorts:GREY,hair:0x2a1a10},.525,.675,s=>s+lerp(24,4.9,sm(s,at(.53),at(.572)))+lerp(0,13,sm(s,at(.635),at(.672))),.95,{fine:1});
{const bib=S.sign('261',.17,'#0c0d10',{bg:'#f4f3ee',stretch:100,pad:.16});bib.material.dispose();const g=bib.geometry.parameters,c=new T.PlaneGeometry(g.width,g.height,12,2),p=c.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,-2.6*p.getX(i)*p.getX(i));c.computeVertexNormals();bib.geometry=c;const map=bib.material.map;bib.material=air(new T.MeshStandardMaterial({map,roughness:.7}),{key:'c'});bib.rotation.set(.10,PI,0);bib.position.set(0,.085,-.128);lady.p.b.chest.add(bib)}
run('male',{skin:skin[3],top:INKY,shorts:GREY},.53,.68,from(.60,3.5,1.03),2.15,{fine:1});run('male',{skin:skin[2],top:OFF,shorts:INKY},.53,.68,from(.60,7.4,1.05),-.75);run('male',{skin:skin[1],top:GREY,shorts:INKY},.53,.68,from(.60,9.6,.98),1.9);run('male',{skin:skin[6],top:INKY,shorts:OFF},.53,.68,from(.60,13,1.06),.3);
run('male',{skin:skin[4],top:OFF,shorts:GREY},.655,.765,from(.70,8.2,1.06),-.9);run('female',{skin:skin[3],top:GREY,shorts:INKY},.655,.765,from(.70,12.5,1.12),.8);
// both arms of the U-turn: those ahead come back towards you, those behind are still on the way in
for(const[d,x,sex,sk,t,h]of[[20.5,.9,'male',1,INKY,OFF],[25,-.9,'female',5,OFF,INKY],[28.5,1.1,'male',3,GREY,INKY],[33,-.3,'male',0,OFF,GREY],[39,1.0,'female',2,INKY,INKY],[-8,1.2,'male',2,OFF,INKY],[-12.5,-.6,'female',6,GREY,INKY],[-17,.9,'male',4,INKY,OFF],[-22,-.2,'male',5,OFF,GREY]])run(sex,{skin:skin[sk],top:t,shorts:h},.72,d>0?.812:.845,s=>s+d,x,{tired:.35});
// after the wall: they fade back, she goes
run('male',{skin:skin[5],top:OFF,shorts:INKY},.825,.93,from(.87,3.0,.72),-1.5,{tired:1,fine:1});run('male',{skin:skin[1],top:INKY,shorts:GREY},.835,.92,from(.885,2.2,.66),1.3,{tired:1});
run('female',{skin:skin[2],top:OFF,shorts:GREY,hair:0x1d120c},.845,.985,s=>s+lerp(8,14,sm(s,at(.85),at(.90)))+lerp(0,20,sm(s,at(.945),at(.985))),-1.0);
// tunnel
run('male',{skin:skin[0],top:INKY,shorts:INKY},.955,2.1,s=>s+7.5+(s-ROAD)*.10,-.95);run('female',{skin:skin[4],top:GREY,shorts:INKY},.955,2.1,s=>s+11.5+(s-ROAD)*.12,.75);
// walkers and the spent: standing still or nearly
const still=[],put=(sex,kit,s,x,turn,a,b,fn,o)=>{const p=who(sex,kit,o);stick(p.root,s,x,turn);still.push({p,a,b,s,x,turn,fn});return p};
const spent=p=>{p.stand({lean:0});const b=p.b;bend(b.hips,58);bend(b.spine,10);bend(b.chest,8);bend(b.neck,8);bend(b.head,14);for(const[q,k]of[['R',-1],['L',1]]){bend(b['thigh'+q],-84,0,-k*8);bend(b['shin'+q],30);bend(b['foot'+q],-4);bend(b['arm'+q],-66,0,k*4);bend(b['fore'+q],-16);bend(b['hand'+q],-10)}p.ground(0)};
const walk=(p,t)=>{const b=p.b;p.stand({lean:9});for(const[q,k,d]of[['R',-1,0],['L',1,.5]]){const c=Math.sin((t+d)*2*PI),w=Math.max(0,Math.cos((t+d)*2*PI));bend(b['thigh'+q],-20*c-7,0,-k*3);bend(b['shin'+q],6+44*w*w);bend(b['foot'+q],c>0?-6:4+10*-c);bend(b['arm'+q],14*c,0,-k*9);bend(b['fore'+q],-18)}bend(b.neck,18);bend(b.head,14);p.ground(0)};
put('male',{skin:skin[3],top:GREY,shorts:INKY},at(.842),2.75,-.9,.80,.90,spent);put('female',{skin:skin[5],top:INKY,shorts:GREY},at(.892),-3.1,.8,.84,.94,spent);
const walkers=[['male',{skin:skin[2],top:INKY,shorts:OFF},.850,-2.35],['female',{skin:skin[6],top:OFF,shorts:INKY},.876,2.35],['male',{skin:skin[0],top:GREY,shorts:GREY},.836,-2.5]].map(([sex,k,u,x])=>({p:who(sex,k),s:at(u),x,a:u-.07,b:u+.045}));
// people cheering close to the road
const cheerer=(s,x,sex,sk,t,arms,o)=>{let ph=still.length*.31;put(sex,{skin:skin[sk],top:t,shorts:sk%2?0x2a2d33:0x55565c,shoe:0x77797e},s,x,x>0?PI/2-.35:-PI/2+.35,-1,-1,(p,f)=>p.stand({arms,t:f.time*(arms==='clap'?1.9:1.1)+ph}),{shadow:true,...o})};
const F3=['clap','up','clap'];let n3=0;for(const u of[.292,.301,.311,.325,.338,.352])for(const q of[-1,1])if((n3+(q>0?1:0))%2===0||u>.33){cheerer(at(u)+q*.8,q*4.0,n3%2?'female':'male',[2,5,3,1,6,5,2,4][n3%8],[OFF,GREY,0x9aa0aa,INKY,0xc9ccd2][n3%5],F3[n3%3]);n3++}else n3++;
for(const[s,x,sx,k,t,a]of[[AID0+2.5,-4.3,'female',5,OFF,'clap'],[AID0+15,-4.2,'male',3,GREY,'up'],[AID0+18.5,-4.3,'female',2,0xc9ccd2,'clap'],[AID0+23,-4.2,'male',1,OFF,'clap']])cheerer(s,x,sx,k,t,a);
// two dark figures at the end of the tunnel
for(const[d,x,t]of[[45,-2.05,-.9],[49,2.0,1.1]]){const p=who(x<0?'male':'female',{skin:skin[1],top:INKY,shorts:INKY});place(p.root,MOUTH+d,x,PI*.5*Math.sign(x)+.4*Math.sign(x));still.push({p,a:.985,b:3,s:MOUTH+d,fn:(p,f)=>p.stand({arms:'clap',t:f.time*1.7+d})})}

// ---- you: where you run across the road, and your eyes ----
const LANEX=[[0,.35],[.12,.5],[.2,.75],[.27,.5],[.40,.5],[.447,1.15],[.50,.5],[.55,-.55],[.62,-.45],[.655,.6],[.675,1.75],[.735,1.75],[.755,.4],[.778,-1.35],[.812,-1.25],[.835,.2],[.90,.5],[.95,0],[1,0]],myX=u=>{let i=0;while(i<LANEX.length-2&&u>LANEX[i+1][0])i++;return lerp(LANEX[i][1],LANEX[i+1][1],smooth(span(u,LANEX[i][0],LANEX[i+1][0])))};
const fp=S.firstPerson();cam.add(fp.group);const eye=(u,s)=>{pt(s);const x=myX(u);cam.position.set(P.x+Math.cos(P.a)*x,P.y+1.66,P.z+Math.sin(P.a)*x)};

// ---- the two who hold something out to you: their hand is placed exactly where yours will be ----
const uCup=.6905,uBan=.7165,gifts=[];
// a cap and sport sunglasses, measured on the head itself
const wear=(p,cap)=>{const g=new T.Group(),m=S.std(cap,{roughness:.8,side:T.DoubleSide}),dome=new T.Mesh(new T.SphereGeometry(1,36,16,0,PI*2,0,PI/2),m);dome.scale.set(.0985,.104,.114);dome.position.set(0,.15,.004);
 const BG=new T.BufferGeometry(),bp=[],bi=[],N=24,M=6;for(let j=0;j<=M;j++)for(let i=0;i<=N;i++){const a=(i/N*2-1)*1.12,k=j/M,x=Math.sin(a)*.0975,z=.004+Math.cos(a)*.112,ext=.078*Math.pow(Math.cos(a/1.12*PI/2),.55)*k;bp.push(x*(1-.06*k),.152-.10*x*x*8*k-.016*k,z+ext)}for(let j=0;j<M;j++)for(let i=0;i<N;i++){const q=j*(N+1)+i;bi.push(q,q+N+1,q+1,q+1,q+N+1,q+N+2)}BG.setAttribute('position',new T.Float32BufferAttribute(bp,3));BG.setIndex(bi);BG.computeVertexNormals();
 const GG=new T.BufferGeometry(),gp=[],gi=[],K=40;for(let i=0;i<=K;i++){const a=(i/K*2-1)*1.62,l=Math.abs(a),x=Math.sin(a)*.0925,z=Math.cos(a)*.131,h=l<.12?lerp(.009,.017,l/.12):l<1?.017:lerp(.017,.004,clamp((l-1)/.35)),y=.117+.004*Math.min(l,1);gp.push(x,y+h,z*.985,x,y-h,z)}for(let i=0;i<K;i++){const q=i*2;gi.push(q,q+1,q+2,q+1,q+3,q+2)}GG.setAttribute('position',new T.Float32BufferAttribute(gp,3));GG.setIndex(gi);GG.computeVertexNormals();
 g.add(dome,new T.Mesh(BG,m),new T.Mesh(GG,S.std(0x08090b,{roughness:.12,metalness:.6,side:T.DoubleSide})));p.b.head.add(g)};
const offer=(sex,kit,u,item,mine)=>{const p=who(sex,kit,{fine:true}),s=at(u);eye(u,s);pt(s);const f=[Math.sin(P.a),-Math.cos(P.a)],r=[Math.cos(P.a),Math.sin(P.a)],goal=new T.Vector3(cam.position.x+f[0]*.50+r[0]*.37,0,cam.position.z+f[1]*.50+r[1]*.37);place(p.root,s+.9,3.0,PI/2+.30);p.stand({arms:'reach'});wear(p,0xf0f0ec);p.socket('R').add(item);p.root.updateMatrixWorld(true);const h=p.socket('R').getWorldPosition(new T.Vector3());p.root.position.x+=goal.x-h.x;p.root.position.z+=goal.z-h.z;p.root.updateMatrixWorld(true);p.socket('R').getWorldPosition(h);fp.R.add(mine);mine.visible=false;
 still.push({p,a:.63,b:.76,s,fn:(p,fr)=>p.stand({arms:'reach',bend:.12+.05*Math.sin(fr.time*2)*0})});gifts.push({u,h,item,mine})};
offer('female',{skin:skin[5],top:OFF,shorts:0x2a2d33,hair:0x1a100b,shoe:0x8a8d92},uCup,mkCup(),mkCup());offer('male',{skin:skin[1],top:0xc9ccd2,shorts:0x2a2d33,shoe:0x8a8d92},uBan,mkBan(),mkBan());
{const mk=(sex,kit,s,x,item)=>{const p=who(sex,kit);place(p.root,s,x,x>0?PI/2+.35:-PI/2-.35);p.socket('R').add(item);still.push({p,a:.63,b:.77,s,fn:(p,f)=>p.stand({arms:'reach',t:0})})};mk('male',{skin:skin[3],top:GREY,shorts:0x2a2d33,shoe:0x8a8d92},AID0+8.4,3.45,mkCup());mk('female',{skin:skin[2],top:OFF,shorts:0x2a2d33,shoe:0x8a8d92},AID0+11.5,-3.55,mkCup())}

// ---- every frame ----
const V=new T.Vector3(),lx=new T.Vector3(),ly=new T.Vector3(),lz=new T.Vector3(),to=[0,0,0],roll=[0,0,0],eul=new T.Euler(0,0,0,'YXZ'),show=(o,v)=>{if(o.root.visible!==v)o.visible=v};
const fpAct=(f,u)=>{let any=false;for(const g of gifts){const near=sm(u,g.u-.0125,g.u-.001),got=u>=g.u,drink=sm(u,g.u+.0015,g.u+.0075),drop=sm(u,g.u+.0125,g.u+.0185);g.item.visible=!got;g.mine.visible=got&&drop<.98;if(near<=0||drop>=1)continue;any=true;
  if(!got){V.copy(g.h);cam.worldToLocal(V);to[0]=clamp(V.x,.1,.62);to[1]=V.y;to[2]=clamp(V.z,-.66,-.2)}else{to[0]=lerp(lerp(.37,.10,drink),.34,drop);to[1]=lerp(lerp(-.27,-.155,drink),-.72,drop);to[2]=lerp(lerp(-.50,-.37,drink),-.30,drop)}
  roll[0]=lerp(-.25,.10,drink);roll[1]=0;roll[2]=lerp(0,g.u===uCup?.25:-.35,drink);fp.reach(near*(1-drop*.0),'R',to,roll)}return any};
const NL=lamps.length;
return{scene,cam,enter(){},update(f){
 const ur=f.u.road,ut=f.u.tunnel,inT=ut>0,s=inT?ROAD+ut*TUN:at(ur),u=ur+ut,ph=s/S.PHASE.run,time=f.time;
 hour(ur);
 // eyes: look a little ahead round the bend, bob with every step; tired = heavier, uneven, head sinking
 const pain=sm(ur,.828,.875)*(1-.65*sm(ur,.935,.965))*(1-sm(ut,0,.2)),hit=Math.sin(ph*4*PI+.6),half=Math.sin(ph*2*PI),slump=pain*(.5+.5*Math.sin(s*.19+1.4));eye(ur,s);const mx=myX(ur),px=P.x,pz=P.z,py=P.y,pa=P.a;
 cam.position.y+=.022*hit*(1+.6*pain)-.05*pain-.06*slump*pain;cam.position.x+=Math.cos(pa)*half*(.014+.03*pain);cam.position.z+=Math.sin(pa)*half*(.014+.03*pain);
 const uT=sm(s,WALL0-12,WALL0-3)*(1-sm(s,UT+ULEN/2-2,UT+ULEN/2+8)),ah=lerp(8.5,5.2,uT);pt(s+ah);const ax2=mx*.72*(1-uT),tx=P.x+Math.cos(P.a)*ax2-cam.position.x,tz=P.z+Math.sin(P.a)*ax2-cam.position.z;let peek=0;for(const g of gifts)peek=Math.max(peek,sm(ur,g.u-.013,g.u-.003)*(1-sm(ur,g.u+.002,g.u+.009)));
 const ph0=f.aspect<.8,yaw=Math.atan2(tx,-tz)+peek*(ph0?.42:.15),climb=(P.y-py)/ah;
 eul.set(Math.atan(climb)*.8-(ph0?.17:.062)-.05*peek-.13*slump*pain-(inT?.0:0),-yaw,-.006*half*(1+2*pain)+.02*uT*1.2+.018*pain*Math.sin(s*.31));cam.quaternion.setFromEuler(eul);cam.far=Math.max(150,lerp(D[13],120,sm(ut,.04,.26))*2.5);sky.scale.setScalar(cam.far*.97/800);cam.fov=(ph0?74:60)+f.rush*5+uT*(ph0?0:5);cam.updateProjectionMatrix();cam.updateMatrixWorld(true);
 // light and air
 const d=D,tn=sm(ut,.04,.26);A.uHz.value.set(d[1],d[2],d[3]);A.uZn.value.set(d[4],d[5],d[6]);A.uGl.value.set(d[7],d[8],d[9]);A.uRd.value.set(d[10],d[11],d[12]);A.uD.value=lerp(d[13],120,tn);
 const el=d[19]*R*(1-.62*tn),azm=d[18]*R,ce=Math.cos(el);A.uSun.value.set(Math.sin(azm)*ce,Math.sin(el),-Math.cos(azm)*ce);A.uSunC.value.setRGB(d[14]*d[17],d[15]*d[17],d[16]*d[17]);A.uCl.value=.42*(1-.8*sm(ur,.62,.74)*(1-sm(ur,.92,.95)));A.uDisc.value=d[29];A.uStar.value=d[30];A.uT.value=time;
 const fg=scene.fog;fg.color.setRGB(d[1]+d[7]*.12,d[2]+d[8]*.12,d[3]+d[9]*.12,T.SRGBColorSpace);fg.near=A.uD.value*.22;fg.far=A.uD.value*1.9;
 L.key.color.setRGB(d[14],d[15],d[16]);L.key.intensity=d[17]*(1-.25*tn);L.fill.intensity=d[20]*(1-.75*tn);L.hemi.intensity=d[21]*(1-.55*tn);scene.environmentIntensity=d[22]*(1-.3*tn);L.hemi.color.setRGB(d[23],d[24],d[25]);roadM.roughness=d[31];
 L.keyPos.copy(A.uSun.value).multiplyScalar(14);L.fillPos.set(Math.sin(yaw+PI-.7)*9,6,-Math.cos(yaw+PI-.7)*9);
 // the shadow area moves in whole shadow pixels, so edges do not shimmer
 lz.copy(A.uSun.value);lx.set(0,1,0).cross(lz).normalize();ly.crossVectors(lz,lx);V.set(cam.position.x+Math.sin(yaw)*11,py,cam.position.z-Math.cos(yaw)*11);const tex=40/L.key.shadow.mapSize.x,a=V.dot(lx),b=V.dot(ly);V.addScaledVector(lx,Math.round(a/tex)*tex-a).addScaledVector(ly,Math.round(b/tex)*tex-b);L.at(V.x,V.y,V.z);
 sky.position.copy(cam.position);sky.visible=ut<.35;stad.visible=ur>.86;tun.visible=ur>.93;
 const flood=sm(ur,.915,.96);grsM.color.setHex(0xa8987a).multiplyScalar(1-.6*flood);for(const h of halo)h.material.opacity=h.userData.o*flood*(1-sm(ut,.05,.16));A.uUp.value=.55*flood*(1-tn);lampM.color.setScalar(lerp(.35,1,flood));endGlow.material.opacity=lerp(.25,1,ut)*sm(ut,0,.2);endGlow2.material.opacity=.6*ut*sm(ut,0,.3);endGlow.scale.setScalar(lerp(5,17,ut*ut));
 // lamps
 const dusk=sm(ur,.255,.30)*(1-sm(ur,.5,.53));bulbM.opacity=dusk;bulbO.visible=dusk>.01&&ur<.45;paneM.color.setRGB(1.0*lerp(.12,1,dusk),.47*lerp(.12,1,dusk),.16*lerp(.12,1,dusk));
 let k=0;while(k<NL-2&&lamps[k+1].s<s+4)k++;const c=k+clamp((s+4-lamps[k].s)/(lamps[k+1].s-lamps[k].s),-3,4);for(let j=0;j<2;j++){let q=Math.round((c-j)/2)*2+j;const l=PL[j];if(q<0||q>=NL){l.intensity=0;continue}const m=lamps[q];l.position.set(m.x,m.y,m.z);l.color.copy(m.c);const fl=m.p>30?1+.10*Math.sin(time*11+q*3)+.07*Math.sin(time*17.3+q):1;l.intensity=m.p*fl*smooth(clamp(1.05-Math.abs(q-c)))*(m.s>MOUTH?1:dusk)}
 for(const t of flames){const v=t.s>s-3&&t.s<s+75&&dusk>.01;t.f.visible=t.h.visible=v;if(v){t.f.material.uniforms.t.value=time+t.k*1.7;t.f.quaternion.setFromAxisAngle(ay,-yaw);t.h.material.opacity=(.40+.05*Math.sin(time*13+t.k*2))*dusk}}
 // people
 for(const r of runners){const q=r.go(s),on=u>=r.a&&u<=r.b&&q>s-(uT>0||ur>.8?45:1.2)&&q<s+80;show(r.p,on);if(on){place(r.p.root,q,r.x(s));r.p.pose(q/S.PHASE.run+r.ph,r.g,{tired:r.tired,lean:r.tired*3})}}
 for(const w of walkers){const on=u>w.a&&u<w.b;show(w.p,on);if(on){const q=w.s+(s-w.s)*.3;place(w.p.root,q,w.x);walk(w.p,q/1.35)}}
 for(const w of still){const on=w.a<0?w.s>s-1&&w.s<s+27:u>w.a&&u<w.b&&w.s>s-1.5;show(w.p,on);if(on)w.fn(w.p,f)}
 for(const c of crowds){c.c.mesh.visible=c.s1>s-4&&c.s0<s+90||ur>.74&&ur<.86;c.c.u.t.value=time;c.c.u.tint.value.setRGB(d[26],d[27],d[28]);c.c.cheer(.62)}
 for(const q of aid)q.visible=s>AID0-34&&s<AID1+22;
 // your hands
 fp.run(ph,lerp(1,.42,pain),pain*.9);fpAct(f,ur);
 f.steps(ph,inT?.6:1);const loud=Math.max(sm(ur,.27,.30)*(1-sm(ur,.36,.385)),sm(ur,.64,.67)*(1-sm(ur,.735,.76)),sm(ur,.935,.97)*(1-.5*ut));f.sound.levels?.(.35-.2*loud,.8*loud);
 f.tired(.62*pain);if(ur<.03)f.veil('#ffd9a0',1-smooth(span(ur,0,.03)));if(ut>.86)f.veil('#e8f1ff',smooth(span(ut,.86,.995)))}}}
