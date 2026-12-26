// Scene 1: the start line, 100 metres in the runner's own eyes over two rows of hurdles, and handing over the baton.
export default async function(S){
const{T,lerp,clamp,span,smooth,laneX,LANE,PHASE}=S,PI=Math.PI,V3=T.Vector3,small=S.small();
const scene=new T.Scene();scene.background=new T.Color(S.INK);const fog=scene.fog=new T.Fog(S.INK,16,62);
const cam=new T.PerspectiveCamera(27,1,.02,400);scene.add(cam);const L=S.rig(scene,{span:12});

const rim=new T.DirectionalLight(0xeaf1ff,0);scene.add(rim,rim.target); // second edge light for the straight

// ---- distances in metres from the start line ----
const EZ=.36; // the eyes are this far in front of the feet at full speed
const HX=laneX(6),V=20,T0=.17,T1=1.5,RUN=V*(T1-T0)*.5+V*(1.7-T1),HUR=[RUN+44,RUN+74],HH=.96; // V = metres per screen of scroll
const dist=t=>{const u=span(t,T0,T1);return V*(T1-T0)*(u*u*u-u*u*u*u/2)+V*Math.max(0,t-T1)};
// stride phase after s metres: short first steps, take-off foot exactly in front of each hurdle, both feet off the ground above it
const A=PHASE.sprint,B=2.5,C=7,OFF=2.1,ON=1.35,steps=s=>(s+C*(Math.log(A-B*Math.exp(-s/C))-Math.log(A-B)))/A;
const gait=(p0,flip)=>{const to=.43+flip,k=(Math.round(steps(HUR[0]-OFF)+p0-to)+to-p0)/steps(HUR[0]-OFF),gap=HUR[1]-HUR[0]-OFF-ON,n=Math.round(gap/A+.07)-.07;
 const p1=p0+k*steps(HUR[0]-OFF);return s=>{if(s<HUR[0]-OFF)return p0+k*steps(Math.max(0,s));let x=s-HUR[0]+OFF;if(x<OFF+ON)return p1+.07*x/(OFF+ON);x-=OFF+ON;if(x<gap)return p1+.07+n*x/gap;x-=gap;if(x<OFF+ON)return p1+.07+n+.07*x/(OFF+ON);return p1+.14+n+(x-OFF-ON)/A}};
const near=s=>Math.abs(s-HUR[0])<Math.abs(s-HUR[1])?s-HUR[0]:s-HUR[1],hop=x=>{const u=(x+OFF)/(OFF+ON);return u>0&&u<1?4*u*(1-u):0},over=x=>smooth(span(x,-OFF,-.75))*(1-smooth(span(x,.25,ON)));

// ---- the stadium ----
const TR=S.track(scene,{from:-60,to:260});TR.bar(0);
const box1=new T.BoxGeometry(1,1,1),M=new T.Matrix4(),Q=new T.Quaternion(),Ps=new V3(),Sc=new V3(),Eu=new T.Euler(),Co=new T.Color();
// many boxes in one draw: [w,h,d, x,y,z, colour, rotX, rotZ]
const boxes=(list,mat,shadow=false)=>{const m=new T.InstancedMesh(box1,mat,list.length);list.forEach((b,i)=>{m.setMatrixAt(i,M.compose(Ps.set(b[3],b[4],b[5]),Q.setFromEuler(Eu.set(b[7]||0,0,b[8]||0)),Sc.set(b[0],b[1],b[2])));m.setColorAt(i,Co.set(b[6]??0xffffff))});m.castShadow=m.receiveShadow=shadow;m.frustumCulled=false;scene.add(m);return m};
const crowds=[S.stand(scene,{side:-1,x:14,to:230,rows:small?9:11,gap:small?.9:.78,seed:5}),S.stand(scene,{side:1,x:13,to:230,rows:small?9:11,gap:small?.9:.78,seed:9})],tint=new T.Color(0x8f98aa);
// trim the empty borders of the crowd cards: far fewer pixels to draw
for(const c of crowds){const p=c.mesh.geometry.attributes.position,q=c.mesh.geometry.attributes.uv;for(let i=0;i<4;i++){p.setX(i,p.getX(i)*.60);q.setX(i,.5+(q.getX(i)-.5)*.60);if(q.getY(i)>.5){p.setY(i,p.getY(i)*.93);q.setY(i,.93)}}}
// floodlights along the roof edge, on masts
const lamps=[],masts=[],glows=[];for(let i=-2;i<13;i++)for(const s of[-1,1]){const z=-(i*18+12),x=s*27;masts.push([.28,14,.28,x+s*1.2,6,z,0x0d0e11],[.3,1.5,7.4,x+s*.3,12.4,z,0x0d0e11]);for(let k=0;k<6;k++)for(const h of[0,.62])lamps.push([.1,.44,.86,x,12.1+h,z+(k-2.5)*1.15]);const g=S.glow(11,0xe6eeff,.5);g.position.set(x-s*.4,12.4,z);scene.add(g);glows.push(g)}
boxes(masts,S.std(0xffffff,{roughness:.9}));const lampM=new T.MeshBasicMaterial({color:0xffffff,fog:false,toneMapped:false});const lampI=boxes(lamps,lampM);
// thin light bars on the barrier in front of the crowd
const dotM=new T.MeshBasicMaterial({color:0xffffff}),bars=[],barM=new T.MeshBasicMaterial({color:0xc9d4e6});for(let s=-30;s<220;s+=6)bars.push([.02,.035,3.6,-13.88,.86,-s],[.02,.035,3.6,12.88,.86,-s]);boxes(bars,barM);
// dark ground beside the lanes, with a row of small lights along each edge
const TX=4*LANE,edgeT=S.grain();edgeT.repeat.set(4,130);const edgeM=new T.MeshLambertMaterial({transparent:true,color:0x1c1d20,map:edgeT,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});{const dots=[];for(const s of[-1,1])scene.add(S.floor(9,300,edgeM,s*(4*LANE+4.9),.002,-110));for(let s=9;s<230;s+=3)for(const k of[-1,1])dots.push([.035,.014,.34,k*(4*LANE+.4),.007,-s]);boxes(dots,dotM)}
// coaches, helpers and photographers along the barrier: they rush past and fill the dark strip
const helpers=[];{const R=S.seeded(21);for(let s=16;s<190;s+=2.6+R()*5)for(const k of[-1,1])if(R()>.28)helpers.push([k*(TX+(k<0?5.4:4.6)+R()*2.4),0,-(s+R()*2)])}
const side2=S.crowd(scene,helpers,{soft:1,seed:14,vary:.4});crowds.push({mesh:side2.mesh,u:side2.u,cheer(){side2.cheer(.18)},still:true});
// distance boards beside the track, lane numbers on it
const boards=[];for(let m=10;m<=130;m+=10){const a=S.sign(m+' M',.34,'#fff',{stretch:66});// left and right take turns, so no board sits behind a text card
for(const s of[-1,1]){if(s<0?m>40&&m<100:(m>10&&m<60)||(m>70&&m<120))continue;const x=s*(TX+1.15);boards.push([1.24,.62,.07,x,.35,-m,0x0b0c0e,-.16]);const b=s<0?a:a.clone();b.position.set(x,.355,-m+.045);b.rotation.x=-.16;scene.add(b)}}boxes(boards,S.std(0xffffff,{roughness:.55}),true);
for(let k=0;k<8;k++){const a=S.sign(String(k+1),1.05,'#e9e9e4',{stretch:60});a.rotation.x=-PI/2;for(const s of[24,HUR[0]+15,RUN+100]){const b=a.clone();b.position.set(laneX(k),.006,-s);scene.add(b)}}
// hurdles
const hl=[];for(const h of HUR)for(let k=0;k<8;k++){const x=laneX(k),z=-h;hl.push([.62,.075,.026,x,HH-.0375,z,0xf4f4f0]);for(const s of[-1,1])hl.push([.24,.075,.026,x+s*.43,HH-.0375,z,0x14161a],[.026,HH-.06,.026,x+s*.49,(HH-.06)/2,z,0xaeb4bd],[.034,.03,.66,x+s*.49,.017,z+.31,0xaeb4bd]);hl.push([.96,.022,.022,x,.045,z+.62,0xaeb4bd])}boxes(hl,S.std(0xffffff,{roughness:.42,metalness:.15}),true);

// ---- tailoring: the vest hangs loose instead of clinging, shorts flare, smaller nose, thumb on the baton, cropped hair, ears ----
// every vertex of a part moves by fn(v, normal); normals are rebuilt so that seams stay invisible
const reshape=(g,fn)=>{const P=g.attributes.position,Nn=g.attributes.normal,n=P.count,o=new Float32Array(n*3),nn=new Float32Array(n*3),a=new V3(),m=new V3(),ab=new V3(),ac=new V3(),I=g.index.array,ids=new Int32Array(n),seen=new Map();
 for(let i=0;i<n;i++){a.fromBufferAttribute(P,i);const k=a.x.toFixed(4)+a.y.toFixed(4)+a.z.toFixed(4);if(!seen.has(k))seen.set(k,i);ids[i]=seen.get(k);m.fromBufferAttribute(Nn,i);fn(a,m,i);a.toArray(o,i*3)}
 const at=(w,i)=>w.set(o[i*3],o[i*3+1],o[i*3+2]);for(let i=0;i<I.length;i+=3){at(a,I[i]);at(ab,I[i+1]).sub(a);at(ac,I[i+2]).sub(a);ab.cross(ac);for(let j=0;j<3;j++){const k=ids[I[i+j]]*3;nn[k]+=ab.x;nn[k+1]+=ab.y;nn[k+2]+=ab.z}}
 for(let i=0;i<n;i++){const k=ids[i]*3;a.set(nn[k],nn[k+1],nn[k+2]);if(a.lengthSq()<1e-20)a.fromBufferAttribute(Nn,i);a.normalize().toArray(nn,i*3)}
 return[new T.BufferAttribute(o,3),new T.BufferAttribute(nn,3)]};
// cloth: how far it stands off the body axis, per height and direction, with every hollow bridged
const drape=(g,y0,y1,upright)=>{const NA=72,NY=Math.round((y1-y0)/.02)+1,G=new Float32Array(NA*NY),H=new Float32Array(NA),P=g.attributes.position,cz=.03,TA=2*PI/NA;
 for(let i=0;i<P.count;i++){const y=(P.getY(i)-y0)/.02,j=Math.round(y);if(j<0||j>=NY)continue;const x=P.getX(i),z=P.getZ(i)-cz,k=(Math.round(Math.atan2(z,x)/TA)+NA)%NA;G[j*NA+k]=Math.max(G[j*NA+k],Math.hypot(x,z))}
 for(let j=0;j<NY;j++)for(let w=0;w<8;w++)for(let k=0;k<NA;k++)if(!G[j*NA+k])G[j*NA+k]=Math.max(G[j*NA+(k+1)%NA],G[j*NA+(k+NA-1)%NA])*.999;
 if(upright)for(let k=0;k<NA;k++)for(let j=0;j<NY;j++){let b=G[j*NA+k];for(let a=0;a<j;a++)for(let c=j+1;c<NY;c++)b=Math.max(b,G[a*NA+k]+(G[c*NA+k]-G[a*NA+k])*(j-a)/(c-a));H[k]=0;G[j*NA+k]=b}
 for(let j=0;j<NY;j++){for(let k=0;k<NA;k++){H[k]=0;for(let a=0;a<NA;a++)H[k]=Math.max(H[k],G[j*NA+a]*Math.cos((a-k)*TA))}for(let k=0;k<NA;k++){let b=9;for(let a=0;a<NA;a++){const c=Math.cos((a-k)*TA);if(c>.2)b=Math.min(b,H[a]/c)}G[j*NA+k]=b}}
 return(x,y,z)=>{const f=clamp((y-y0)/.02,0,NY-1.001),j=Math.floor(f),t=(Math.atan2(z-cz,x)/TA+NA)%NA,k=Math.floor(t)%NA,k1=(k+1)%NA,u=t-Math.floor(t);return lerp(lerp(G[j*NA+k],G[j*NA+k1],u),lerp(G[(j+1)*NA+k],G[(j+1)*NA+k1],u),f-j)}};
let cloth;const tailor=(a,fine=true)=>{const D=a.data.geo,bone=D.skin.attributes.skinIndex;
 if(!cloth){const vest=drape(D.top,.90,1.44,true),sh=drape(D.shorts,.80,1.06,false);cloth={
  top:reshape(D.top,v=>{const w=smooth(span(v.y,1.44,1.28));if(!w)return;const z=v.z-.03,d=Math.hypot(v.x,z),k=lerp(1,(Math.max(d,vest(v.x,Math.max(v.y,.97),v.z))+.005)/d,w*.85);v.x*=k;v.z=.03+z*k}),
  shorts:reshape(D.shorts,(v,m)=>{const w=smooth(span(v.y,.86,.94)),z=v.z-.03,d=Math.hypot(v.x,z);if(w){const k=lerp(1,Math.max(d,sh(v.x,v.y,v.z))/d,w*.8);v.x*=k;v.z=.03+z*k}const f=.016*smooth(span(v.y,.92,.72)),l=Math.hypot(m.x,m.z)||1;v.x+=m.x/l*f;v.z+=m.z/l*f}),
  hair:reshape(D.hair,(v,m)=>v.addScaledVector(m,-.0055)),
  skin:reshape(D.skin,(v,m,i)=>{if(v.y>1.585&&v.y<1.73&&v.z>.095){const x=Math.abs(v.x);if(v.y>1.645)v.z-=Math.max(0,v.z-.160)*.42*(1-smooth(span(x,.022,.034)));v.z+=.010*Math.exp(-(((v.y-1.614)/.014)**2))*(1-smooth(span(x,.012,.045)));v.z+=.004*Math.exp(-(((v.y-1.640)/.007)**2))*(1-smooth(span(x,.010,.028)));}if(v.z>.098&&Math.abs(v.x)<.05&&v.y>1.575&&(v.y<1.603||bone.getX(i)===3))v.z=.098;
   if(v.y>.862&&v.y<.93&&v.z>.150){const x=Math.abs(v.x);if(x>.31&&x<.376){const w=smooth(span(v.z,.152,.196));v.y-=.0135*w;v.x-=Math.sign(v.x)*-.006*w}}})};
  // a little more skin under the collar, so no gap opens when the head turns far round
  const c=D.skin.attributes.cut.clone();for(let i=0;i<c.count;i++)if(D.skin.attributes.position.getY(i)>1.47&&Math.abs(D.skin.attributes.position.getX(i))<.13)c.array[i*4]=Math.min(127,c.array[i*4]+34);cloth.cut=c;
  // the back of the vest follows the hips, not the legs, so it never pinches in the middle
  const si=D.top.attributes.skinIndex.clone(),pt=D.top.attributes.position;for(let i=0;i<si.count;i++)if(pt.getZ(i)<.05)for(let j=0;j<4;j++)if(si.array[i*4+j]>4&&si.array[i*4+j]<13)si.array[i*4+j]=0;cloth.si=si}
 for(const k in cloth){const m=a.meshes[k];if(!m)continue;const g=m.geometry.clone();g.setAttribute('position',cloth[k][0]);g.setAttribute('normal',cloth[k][1]);if(k==='skin')g.setAttribute('cut',cloth.cut);if(k==='top'){g.setAttribute('skinIndex',cloth.si);if(fine)g.setIndex(D.top.index)}m.geometry=g}
 const mt=a.meshes.hair.material;a.meshes.hair.material=S.cutMat(new T.MeshLambertMaterial({color:mt.color,side:T.DoubleSide}),HAIR);a.meshes.skin.material.roughness=.52;const tp=a.meshes.top.material;a.meshes.top.material=S.cutMat(new T.MeshLambertMaterial({color:tp.color,side:T.DoubleSide}),HEM);a.meshes.shorts.material=S.cutMat(new T.MeshLambertMaterial({color:a.meshes.shorts.material.color,side:T.DoubleSide}));
 for(const s of[-1,1]){const e=new T.Mesh(EAR,a.meshes.skin.material.userData.ear||=new T.MeshStandardMaterial({color:a.meshes.skin.material.color,roughness:.6}));e.scale.x=s;e.position.set(s*.081,1.702-1.6,.046-.045);a.b.head.add(e)}return a};
// close-cropped hair: fine curls, and an edge that thins out instead of ending in a line
const HEM='if(vRest.y<.945)discard;diffuseColor.rgb*=.97+.03*sin(vRest.x*900.)*sin(vRest.y*900.);';
const HAIR='float hN=fract(sin(dot(floor(vRest*900.),vec3(12.99,78.23,37.72)))*43758.5);if(vCut<.30*hN)discard;diffuseColor.rgb*=.55+.9*hN;';
const EAR=(()=>{const g=new T.SphereGeometry(1,20,16),P=g.attributes.position;for(let i=0;i<P.count;i++){let x=P.getX(i),y=P.getY(i),z=P.getZ(i);const r=Math.hypot(y,z);if(x>0)x*=1-1.5*Math.exp(-(((r-.45)/.28)**2))*(z>-.5?1:.6);const n=y<0?1+.35*y:1;P.setXYZ(i,x*.009+.006*(-z*n+.4),y*.032,z*.0185*n-y*.006)}g.computeVertexNormals();return g})();

// ---- the eight runners ----
const SK=S.SKIN,KIT=[[0x101114,0x101114],[S.VOLT,0x101114],[0xe9e9e6,0x15161a],[0x101114,0x24262b],[0x33363d,0x101114],[0xe9e9e6,0x101114],[0x1a1b1f,0x1a1b1f],[0x33363d,0x15161a]];
// lead over you in metres, at distances from the start: places keep changing
const AT=[0,3,RUN,RUN+22,RUN+44,RUN+62,RUN+80,RUN+100],LEAD=[[0,-1.1,2.3,3.2,1.5,2.7,4.4,5.5],null,[0,-.2,2.1,3.1,4.2,1.8,-3,-3],[0,.4,2.8,1.1,2.4,4.6,6.2,8],[0,.1,.9,3.6,5.6,4.2,2.6,3.6],[0,.5,3.6,5.2,3.4,2.1,4.9,7],[0,-.1,2,1.4,3.8,6.4,5.4,4.4],[0,.3,4.4,6,7.2,5.6,8,10]];
const lead=(a,d)=>{let i=0;while(i<AT.length-2&&d>AT[i+1])i++;return lerp(a[i],a[i+1],smooth(span(d,AT[i],AT[i+1])))};
const keep=a=>Object.fromEntries(Object.entries(a.b).map(([n,b])=>[n,b.quaternion.clone()])),v=new V3(),v2=new V3(),q=new T.Quaternion(),q2=new T.Quaternion();
const crew=KIT.map(([top,shorts],i)=>{const a=S.person(scene,'male',{skin:SK[i],top,shorts},{scale:.97+((i*37)%7)/100,low:true});tailor(a,i<4);a.crouch(1);a.b.handL.getWorldPosition(v);const z0=.09-v.z;a.root.position.set(laneX(7-i),0,z0);
 return{a,i,z0,set:keep(a),names:Object.keys(a.b),ph:gait(.74+[.03,0,-.04,.05,-.02,.04,-.05,.02][i],i%2?.5:0),flip:i%2?.5:0}});
const hero=crew[1],mix=(a,from,w)=>{for(const n in from){q.copy(a.b[n].quaternion);a.b[n].quaternion.copy(from[n]).slerp(q,w)}};
// the shape of a body above a hurdle: front leg straight out, back leg folded to the side
const X=new V3(1,0,0),Y=new V3(0,1,0),Z=new V3(0,0,1),e=(...r)=>{const o=new T.Quaternion();for(const[ax,d]of r)o.multiply(q2.setFromAxisAngle(ax,d*PI/180));return o};
const hurdle=f=>{const s=f?'R':'L',o=f?'L':'R',k=f?-1:1;return{hips:e([X,26]),spine:e([X,10]),chest:e([Y,k*-10],[X,10]),neck:e([X,-14]),head:e([X,-18]),
 ['thigh'+s]:e([X,-26],[X,-84],[Z,k*-4]),['shin'+s]:e([X,16]),['foot'+s]:e([X,-6]),['toe'+s]:e(),['thigh'+o]:e([X,-26],[Z,-k*78],[X,-22]),['shin'+o]:e([X,106]),['foot'+o]:e([X,4]),['toe'+o]:e(),
 ['arm'+o]:e([X,-104],[Z,k*6]),['fore'+o]:e([X,-26]),['hand'+o]:e(),['arm'+s]:e([X,26],[Z,k*22]),['fore'+s]:e([X,-84]),['hand'+s]:e()}};
const HP=[hurdle(0),hurdle(.5)];
// one runner after s metres
const place=(r,s)=>{const a=r.a;a.root.position.z=r.z0-s;const x=near(s),w=over(x);if(s<=0){mix(a,r.set,0);a.ground(0);return}
 a.pose(r.ph(s),1,{lean:30*Math.exp(-s/5)});const u=smooth(span(s,0,1.5));if(u<1){mix(a,r.set,u);a.ground(a.air*0)}
 if(w>0){const H=HP[r.flip?1:0];for(const n in H)a.b[n].quaternion.slerp(H[n],w);a.ground(0);const h=a.b.hips;h.position.y=lerp(h.position.y,a.restHip.y+.40*hop(x),w);a.root.updateMatrixWorld(true)}};

// the baton: a hollow tube with rounded lips. "flat" turns it into the pure page colour for the change of scene
const flat={value:0},tube=(()=>{const r=.0185,p=[],h=.145,w=.003;p.push([r-w,-h+.002],[r-w*.5,-h],[r-.0004,-h+.0006],[r,-h+.002],[r,h-.002],[r-.0004,h-.0006],[r-w*.5,h],[r-w,h-.002],[r-w,-h+.002]);return new T.LatheGeometry(p.map(a=>new T.Vector2(...a)),64)})();
const batM=new T.MeshStandardMaterial({color:S.VOLT,roughness:.36,emissive:S.VOLT,emissiveIntensity:0});batM.onBeforeCompile=s=>{s.uniforms.flatU=flat;s.fragmentShader='uniform float flatU;\n'+s.fragmentShader.replace('#include <dithering_fragment>','#include <dithering_fragment>\ngl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(.8314,1.,.1216),flatU);')};
const bat=new T.Mesh(tube,batM),bat0=new T.Mesh(tube,batM.clone());bat.castShadow=bat0.castShadow=true;bat.frustumCulled=false;scene.add(bat);hero.a.socket('R').add(bat0);bat0.position.y=.05;

// ---- the team mate who waits ----
const mate=S.person(scene,'male',{skin:SK[3],top:0xdedcd6,shorts:0xc4c2bc},{scale:1}),GRIP=.056;tailor(mate);mate.stand({arms:'back'});
const axis=new V3(.10,.62,-.78).normalize(); // direction of the baton while both hold it
const turn=(a,s,ax,w)=>{const h=a.b['hand'+s];a.socket(s).getWorldQuaternion(q);v.set(0,1,0).applyQuaternion(q);if(v.dot(ax)<0)v.negate();q2.setFromUnitVectors(v,ax);h.getWorldQuaternion(q);q2.multiply(q);h.parent.getWorldQuaternion(q).invert().multiply(q2);h.quaternion.slerp(q,w);h.updateMatrixWorld(true)};
turn(mate,'R',axis,1);const wait=keep(mate),mateHigh=mate.meshes.skin.geometry,mateLow=mateHigh.clone();mateLow.setIndex(mate.data.low.skin.index);v2.set(0,1,0).applyQuaternion(mate.socket('R').getWorldQuaternion(q));const mateUp=v2.dot(axis)<0?-1:1;
const END=.36,X9=9,Z9=hero.z0-RUN-V*5-X9-EZ;mate.socket('R').getWorldPosition(v);const hand=new V3(2.42,v.y,Z9-.50),MX=hand.x-v.x,MZ=hand.z-v.z;mate.root.position.set(MX,0,MZ);mate.root.updateMatrixWorld(true);
const ARM=['armR','foreR','handR']; // this arm stays stretched back until the picture has gone into the baton
for(const a of[mate,...crew.map(r=>r.a)])for(const k of['sole','hair'])a.meshes[k].castShadow=false; // the body already covers these in the shadow
// marked zone
const zl=S.std(0xf4f4f0,{roughness:.7,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});for(const s of[-MZ-9,-MZ+11])TR.bar(s,.07);
{const g=new T.BufferGeometry(),p=[];for(let k=0;k<8;k++)for(const[s,d]of[[-MZ-9,1],[-MZ+11,-1]]){const x=laneX(k);p.push(x-.32,.005,-(s+d*.25),x+.32,.005,-(s+d*.25),x,.005,-(s+d*1.15));if(d<0){const n=p.length;for(let i=0;i<3;i++){const t=p[n-9+i];p[n-9+i]=p[n-6+i];p[n-6+i]=t}}}g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals();const m=new T.Mesh(g,zl);m.receiveShadow=true;scene.add(m)}

// ---- your own arms ----
const fp=S.firstPerson({skin:SK[1],band:false});cam.add(fp.group);
// draw only the arms of that body, not the hidden rest
{const m=fp.athlete.meshes.skin,g=m.geometry.clone();g.setAttribute('position',cloth.skin[0]);g.setAttribute('normal',cloth.skin[1]);m.material.roughness=.52;const P=g.attributes.position,I=g.index.array,o=[],arm=i=>Math.abs(P.getX(i))>.232&&P.getY(i)>.70;for(let i=0;i<I.length;i+=3)if(arm(I[i])||arm(I[i+1])||arm(I[i+2]))o.push(I[i],I[i+1],I[i+2]);g.setIndex(o);m.geometry=g}
// wrist band shaped from the forearm itself, so it sits tight on the skin
{const P=fp.athlete.data.geo.skin.attributes.position,J=fp.athlete.data.joints,N=40,H=4,h0=new V3(-J.hand[0],J.hand[1],J.hand[2]),e0=new V3(-J.fore[0],J.fore[1],J.fore[2]),d=h0.clone().sub(e0),len=d.length();d.normalize();const s1=new V3().crossVectors(d,Z).normalize(),s2=new V3().crossVectors(d,s1),c0=len*.76,R=[],Cx=[0,0,0];
 for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i);if(v.x>-.2)continue;v.sub(e0);const y=v.dot(d)-c0;if(Math.abs(y)<.022&&v.length()<.4){const a=v.dot(s1),b=v.dot(s2);if(a*a+b*b<.0036){R.push([y,a,b]);Cx[0]+=a;Cx[1]+=b;Cx[2]++}}}
 const ca=Cx[0]/Cx[2],cb=Cx[1]/Cx[2],pos=[],ix=[],F=[0,0,0,0,0],bin=new Float32Array(N*2);
 for(const[,a,b]of R){const x=a-ca,z=b-cb,i=Math.floor((Math.atan2(z,x)/(2*PI)+1)*N)%N;bin[i*2]+=Math.hypot(x,z);bin[i*2+1]++}
 let nb=0;for(let i=0;i<N;i++)if(bin[i*2+1]){const m=bin[i*2]/bin[i*2+1],t=(i+.5)/N*2*PI;nb++;[1,2*Math.cos(t),2*Math.sin(t),2*Math.cos(2*t),2*Math.sin(2*t)].forEach((c,k)=>F[k]+=c*m)}F.forEach((x,k)=>F[k]=x/nb);
 const prof=[[-.0170,.0008],[-.0160,.0040],[.0160,.0040],[.0170,.0008]];
 for(let j=0;j<H;j++)for(let i=0;i<N;i++){const t=i/N*2*PI,r=F[0]+F[1]*Math.cos(t)+F[2]*Math.sin(t)+F[3]*Math.cos(2*t)+F[4]*Math.sin(2*t)+prof[j][1];v.set(0,0,0).addScaledVector(d,c0+prof[j][0]).addScaledVector(s1,ca+Math.cos(t)*r).addScaledVector(s2,cb+Math.sin(t)*r);pos.push(v.x,v.y,v.z)}
 for(let j=0;j<H-1;j++)for(let i=0;i<N;i++){const a=j*N+i,b=j*N+(i+1)%N;ix.push(a,a+N,b,b,a+N,b+N)}
 for(const s of['R','L']){const f=fp.athlete.b['fore'+s];for(const o of[...f.children])if(o.isMesh)f.remove(o);const g=new T.BufferGeometry(),p=pos.slice();if(s==='L')for(let i=0;i<p.length;i+=3)p[i]*=-1;g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();const m=new T.Mesh(g,S.std(S.VOLT,{roughness:.75,side:T.DoubleSide}));m.frustumCulled=false;f.add(m)}}
const to=[0,0,0],off=new V3();
const key0=new V3(-9,7,7),key1=new V3(-7,5.6,-10),fill0=new V3(9,5,-6),fill1=new V3(5,5,9);
const bez=(o,a,b,c,d,u)=>{const k=1-u;return o.set(0,0,0).addScaledVector(a,k*k*k).addScaledVector(b,3*k*k*u).addScaledVector(c,3*k*u*u).addScaledVector(d,u*u*u)};
const P0=new V3(5.03,1,-6.6-hero.z0),P1=new V3(5.6,1.3,1.5),P2=new V3(1.1,2.2,4.4),P3=new V3(.40,1.84,-EZ),L0=new V3(-1.9,1.27,.28-hero.z0),L1=new V3(.1,1.15,-.3),L2=new V3(.1,1.5,-3),L3=new V3(0,1.45,-12);
const eye=new V3(),look=new V3(),A0=new V3(),dir=new V3(),ax=new V3(),qe=new T.Quaternion(),qb=new T.Quaternion(),up=new V3(0,1,0),side=new V3(1,.18,.42),LM=new T.Matrix4();
let last=0;

function update(f){
 const t=f.t,u=f.u.baton,D=dist(t),go=smooth(span(t,.42,1.62)),inside=t>=1.62,phone=f.aspect<.8;
 const slow=X9*(1-Math.pow(1-clamp(u/END),V*2.6*END/X9)),me=u>0?RUN+V*5+slow:D,p=hero.ph(me);
 const dark=smooth(span(u,.46,.66));
 // runners
 for(const r of crew){if(r.i===1)continue;let s=Math.max(0,D+lead(LEAD[r.i],D));if(r.i===2&&D>RUN+80)s=Math.min(s,me+lerp(.4,-3,span(D,RUN+80,RUN+92)));const d=s-me;r.a.visible=!(inside&&(d<-.9||d>62))&&dark<.98;if(r.a.root.visible)place(r,s)}
 hero.a.visible=!inside;if(!inside)place(hero,D);
 // light: rim light from behind the runners at the start, from far ahead once you run
 const lt=smooth(span(t,.7,1.6));L.keyPos.copy(key0).lerp(key1,lt);L.fillPos.copy(fill0).lerp(fill1,lt);
edgeM.opacity=smooth(span(t,.45,.95));
 const mt=smooth(span(u,.08,.3));L.key.intensity=lerp(lerp(4.6,5.4,lt),lerp(4.2,6.5,dark),mt);rim.intensity=lerp(3.4*lt,2,mt);batM.emissiveIntensity=.16*dark;rim.target.position.set(HX,0,-me);rim.position.set(HX+9,4.2,-me-8);L.fill.intensity=lerp(1.5,.22,dark);L.at(lerp(1,HX-1,lt),0,-me-(inside?5*(1-span(u,.1,.36)):0)+(u>.3?0:0));
 fog.near=lerp(lerp(16,20,lt),phone?1.1:.82,dark);fog.far=lerp(lerp(62,78,lt),phone?1.9:1.45,dark);
 for(const c of crowds){c.u.t.value=f.time;c.cheer(lerp(.12,.55,lt));c.u.soft.value=c.still?1:lerp(3,2,lt);c.u.tint.value.copy(tint).multiplyScalar(.8*(1-dark))}
 for(const g of glows)g.material.opacity=.5*(1-dark);lampM.color.setScalar(1-dark);lampI.visible=dark<.97;for(const c of crowds)c.mesh.visible=dark<.98;for(const g of glows)g.visible=dark<.98;dotM.color.setScalar(1-dark);barM.color.setHex(0xc9d4e6).multiplyScalar(lerp(.35,.8,lt)*(1-dark));

 // camera
 let fov;const hz=hero.z0-me;
 if(!inside){{const g=span(go,0,.90),n=smooth(span(go,.86,1));bez(eye,P0,P1,P2,P3,g);eye.x*=1-n;eye.y=lerp(eye.y,1.66,n);bez(look,L0,L1,L2,L3,go)}if(phone){eye.x+=2.6*(1-go);eye.z-=3.4*(1-go);look.x+=1.25*(1-go);look.y+=1.55*(1-go);look.lerp(v.set(.1,1.3,-.9),smooth(span(go,0,.3))*(1-smooth(span(go,.66,.98))))}eye.x+=HX;eye.z+=hz;look.x+=HX;look.z+=hz;cam.position.copy(eye);cam.up.set(0,1,0);cam.lookAt(look);fov=lerp(phone?31:28.5,phone?80:64,smooth(span(go,.15,1)));
  hero.a.visible=go<.5||eye.z>hz-EZ+.05}
 const own=span(t,1.38,1.66)*(1-span(u,.50,.57));fp.show(own>0);bat.visible=own>0||u>.3;
 if(inside){const x=near(me),amp=1-.75*smooth(span(u,.1,END)),h=hop(x),dip=smooth(span(x,-8,-1.5))*(1-smooth(span(x,-.2,1.6)));
  eye.set(lerp(HX,hand.x+.03,smooth(span(u,0,.30)))+.014*Math.sin(p*2*PI)*amp,1.66-.028*Math.cos((p-.1)*4*PI)*amp*(1-over(x))+.40*h,hz-EZ);cam.position.copy(eye);
  const see=smooth(span(u,.10,.34));cam.rotation.order='YXZ';cam.rotation.set(-.055-.27*dip+.006*Math.sin(p*4*PI)*amp-.30*see,.10*see,.007*Math.sin(p*2*PI)*amp);cam.up.set(0,1,0);fov=(phone?80-10*see:64)+5*f.rush*(1-see)-4*see}
 cam.fov=fov;cam.updateMatrixWorld(true);

 // team mate: waits, then goes
 mate.visible=me>RUN+48;mate.meshes.skin.geometry=u>.16?mateHigh:mateLow;if(mate.root.visible){const g=span(u,.46,1),s=2.5*Math.pow(g,1.5),w=smooth(span(u,.47,.72));mate.root.position.z=MZ-s;if(w>0){mate.pose(.26+s/A,1,{lean:10*(1-g),swing:.8});mix(mate,wait,w);for(const n of ARM)mate.b[n].quaternion.copy(wait[n])}else mix(mate,wait,0);mate.ground(0)}

 // arms and baton
 if(own>0){const x=near(me),w=over(x);fp.group.position.y=-.34*(1-smooth(own));fp.run(p,lerp(.95,.45,smooth(span(u,.1,END))),0);
  if(w>0){to[0]=-.34;to[1]=-.12;to[2]=-.44;fp.reach(w*.8,'L',to);to[0]=.36;to[1]=-.24;to[2]=-.30;fp.reach(w*.8,'R',to)}
  if(u>.12){to[0]=-.36;to[1]=-.75;to[2]=-.2;fp.reach(smooth(span(u,.12,.3)),'L',to)}
  const r=smooth(span(u,.14,.345))*(1-smooth(span(u,.45,.53)));if(r>0){off.set(0,0,0);for(let i=0;i<3;i++){v2.copy(hand).addScaledVector(axis,-2*GRIP).sub(off);cam.worldToLocal(v2);to[0]=v2.x;to[1]=v2.y;to[2]=v2.z;fp.reach(i?1:r,'R',to);if(!i&&r<1){turn(fp.athlete,'R',axis,r);break}turn(fp.athlete,'R',axis,r);fp.R.getWorldPosition(off);fp.athlete.b.handR.getWorldPosition(v);off.sub(v)}}}
 if(bat.visible){mate.socket('R').getWorldQuaternion(qb);v2.set(0,mateUp,0).applyQuaternion(qb);mate.socket('R').getWorldPosition(A0);A0.addScaledVector(v2,-GRIP);if(mateUp<0){q2.setFromAxisAngle(Z,PI);qb.multiply(q2)}
  const k=smooth(span(u,.31,.36));if(k<1&&own>0){fp.R.getWorldQuaternion(qe);fp.R.getWorldPosition(v);v2.set(0,1,0).applyQuaternion(qe);v.addScaledVector(v2,GRIP);bat.position.copy(v).lerp(A0,k);bat.quaternion.copy(qe).slerp(qb,k)}else{bat.position.copy(A0);bat.quaternion.copy(qb)}}

 // leave the eyes: glide to the hand that now holds the baton, and into its colour
 flat.value=.3*smooth(span(u,.62,.82))+.7*smooth(span(u,.82,.95));
 if(u>.5){const g=smooth(span(u,.5,.71)),z=smooth(span(u,.69,.95));ax.set(0,1,0).applyQuaternion(bat.quaternion);
  A0.copy(bat.position).addScaledVector(ax,lerp(GRIP*.5,-.052,z));dir.copy(side).addScaledVector(ax,-side.dot(ax)*z).normalize();
  v.copy(eye).sub(A0);const d0=v.length();v.normalize();v.lerp(dir,g).normalize();const d=lerp(lerp(d0,phone?1.15:.86,g),.052,1-Math.pow(1-z,1.6));
  qe.copy(cam.quaternion);cam.position.copy(A0).addScaledVector(v,d);cam.quaternion.setFromRotationMatrix(LM.lookAt(cam.position,A0,up));qb.copy(cam.quaternion);cam.quaternion.copy(qe).slerp(qb,smooth(span(u,.5,.66)));
  cam.fov=lerp(lerp(fov,28,smooth(span(u,.5,.64))),14,z);cam.updateMatrixWorld(true)}
 f.veil('#d4ff1f',span(u,.965,.99));

 // sound
 f.steps(p,u>.3||t<T0?0:.9);f.sound.levels(.1+.3*lt*f.rush,lerp(.16,.42,lt)*(1-dark));const n=(me>HUR[0]-1)+(me>HUR[1]-1);if(n!==last){if(n>last&&f.dt>0)f.sound.whoosh();last=n}
}
return{scene,cam,update}}
