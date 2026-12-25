// Night stadium, three parts on one straight track (forward = -z, seen from the +x side, so forward is to the right):
// race = the 100 m, played by the clock; pace = the marathon against a line of light; finish = the tape, then a new start line with your lane empty.
const HERO_T=[0,1.89,2.88,3.78,4.64,5.47,6.29,7.10,7.92,8.75,9.58],REACT=.146;
// lane, finish time, steps over 100 m, body scale, extra lean, metres of slowing down, surges [second, width, metres]
const RUNNERS=[
 {k:6,T:9.58,steps:41,size:1.05,lean:0,D:37,surge:[]},
 {k:7,T:9.93,steps:45,size:.98,lean:1,D:33.5,surge:[[1.5,1,-.45],[4.4,1.1,1.0],[7.4,.9,-.6]]},
 {k:5,T:9.84,steps:43,size:1.02,lean:-1,D:36,surge:[[1.4,.8,-.6],[4.1,1,-.9],[7,1,.55]]},
 {k:4,T:9.71,steps:44,size:1,lean:1,D:35,surge:[[2.2,1.1,1.05],[5.2,1,-.8],[7.8,1,.3]]},
 {k:3,T:10,steps:46,size:.97,lean:3,D:32,surge:[[2,1,-.5],[4.1,.9,.6],[6.6,1.1,1.5]]},
 {k:2,T:9.93,steps:44,size:1,lean:-2,D:34,surge:[[1.8,1,.6],[3.6,1,-.45],[5.9,1,1.25],[8,.8,-.4]]},
 {k:1,T:10,steps:45,size:.99,lean:0,D:30.5,surge:[[2.4,1.3,1.9],[6,1.1,-.6],[8.1,.8,.4]]},
 {k:0,T:10.34,steps:47,size:.96,lean:2,D:31,surge:[[1.7,.9,.9],[4.9,1.3,.9],[7.4,1,-.3]]}];
const STEP=1/60,END=26;                       // the race is worked out once, 60 times a second, for 26 s
const PACE0=30,PER=20,LEN=6.4*PER,TAPE=PACE0+LEN+6; // marathon: metres at its start, metres per screen, place of the tape
const MX=.61;                                 // the marathon runner's sideways place on the track

export default async function(S){
const{T,lerp,clamp,span,smooth,LANE,laneX}=S,ease=(x,a,b)=>smooth(span(x,a,b)),R=Math.PI/180,rnd=S.seeded(41);
const scene=new T.Scene();scene.background=new T.Color(S.INK);scene.fog=new T.Fog(S.INK,17,64);scene.environmentRotation.set(0,Math.PI/2,0);
const cam=new T.PerspectiveCamera(24,1.6,.1,220);scene.add(cam);let vw=1440,vh=900;
const L=S.rig(scene,{keyPos:[-9,7,7],fillPos:[9,5,-6],span:12});L.key.shadow.camera.far=45;
S.track(scene,{from:-70,to:260});const line=S.std(0xf4f4f0,{roughness:.7,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
const bar=(p,s,w=.1)=>{const b=S.floor(8*LANE,w,line,0,.004,-s);p.add(b);return b};
const crowd=S.stand(scene,{side:-1,x:13.5,from:-70,to:260,rows:12,gap:.72,soft:3}),TINT=new T.Color(0x8f98aa);

{const g=crowd.mesh.geometry.attributes;for(let i=0;i<4;i++){g.position.setX(i,g.position.getX(i)*.66);g.uv.setX(i,.5+(g.uv.getX(i)-.5)*.66)}
 const m=crowd.mesh.material;m.vertexShader=m.vertexShader.replace('void main(){','void main(){float yy=mix(step(1.3,at.y)*.22,1.,uv.y);').replace('w.y+=position.y',`w.y+=yy*${g.position.getY(0).toFixed(3)}`).replace('uv.y*.985','yy*.985')} // narrower cards, hidden feet left out: same people, far fewer pixels to fill
scene.add(S.box(.16,1.0,330,S.std(0x0d0e11,{roughness:.7}),-13.3,1.32,-95)); // front wall of the stand, up to the waist of the first row
// ---- floodlights behind the stand, and camera flashes in it ----
const lamps=[];for(let s=-60;s<=250;s+=11){const g=S.glow(7,0xeaf1ff,1);g.position.set(-31,12.6,-s);scene.add(g);lamps.push(g)}
const flash=(()=>{const n=900,g=new T.BufferGeometry(),P=new Float32Array(n*3),D=new Float32Array(n);for(let i=0;i<n;i++){const r=Math.floor(rnd()*12);P.set([-(14.6+r*.82),1.15+r*.46+1.45,-(-70+rnd()*330)],i*3);D[i]=rnd()}g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('d',new T.BufferAttribute(D,1));
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{t:{value:0},on:{value:0},px:{value:900}},vertexShader:'attribute float d;uniform float t,on,px;varying float a;void main(){float k=t*7.+d*50.,h=fract(sin(floor(k)*12.99+d*781.)*43758.5);a=step(1.-on*.035,h)*(1.-fract(k));vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=a>0.?px*projectionMatrix[1][1]*.3/-p.z:0.;}',
 fragmentShader:'varying float a;void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vec3(.93,.96,1.),a*(exp(-r*r*9.)+.25*exp(-r*3.))*(1.-smoothstep(.8,1.,r)));}'});
 const o=new T.Points(g,m);o.frustumCulled=false;scene.add(o);return m.uniforms})();
// ---- confetti: a box of falling paper that always surrounds the camera's subject ----
const paper=(()=>{const n=S.small()?420:900,g=new T.InstancedBufferGeometry(),q=new T.PlaneGeometry(.055,.10);g.index=q.index;g.setAttribute('position',q.attributes.position);const A=new Float32Array(n*4),B=new Float32Array(n*3),C=[[.83,1,.12],[.96,.96,.94],[.96,.96,.94],[.45,.47,.5]];for(let i=0;i<n;i++){A.set([rnd(),rnd(),rnd(),rnd()],i*4);B.set(C[Math.floor(rnd()*4)],i*3)}g.setAttribute('r',new T.InstancedBufferAttribute(A,4));g.setAttribute('c',new T.InstancedBufferAttribute(B,3));g.instanceCount=n;
 const m=new T.ShaderMaterial({side:T.DoubleSide,transparent:true,uniforms:{t:{value:0},front:{value:9},on:{value:0},lit:{value:1},at:{value:new T.Vector3()}},
 vertexShader:`attribute vec4 r;attribute vec3 c;uniform float t,front;uniform vec3 at;varying vec3 col;varying float a;void main(){vec3 z=vec3(17.,9.,24.),p=vec3(r.x*z.x+.5*sin(t*1.3+r.w*40.),r.y*9.-t*(1.1+.7*r.w),r.z*z.z+.5*cos(t*1.1+r.x*30.));
 p.xz=mod(p.xz-at.xz+z.xz*.5,z.xz)-z.xz*.5+at.xz;p.y=mod(p.y,9.);a=smoothstep(front-.3,front+.6,p.y)*smoothstep(0.,.35,p.y);float u=t*(3.+4.*r.w)+r.z*30.,v=r.x*20.+t*2.*r.y;vec3 n=normalize(vec3(sin(u)*cos(v),cos(u),sin(u)*sin(v))),e=normalize(cross(n,vec3(sin(v),.2,cos(v)))),b=cross(n,e);
 col=c*(.32+.9*pow(abs(dot(n,normalize(vec3(-.6,.6,.5)))),1.5));vec4 mv=viewMatrix*vec4(p+e*position.x+b*position.y,1.);a*=smoothstep(2.5,5.,-mv.z);gl_Position=projectionMatrix*mv;}`,
 fragmentShader:'uniform float on,lit;varying vec3 col;varying float a;void main(){if(a*on<.02)discard;gl_FragColor=vec4(col*lit,a*on);}'});const o=new T.Mesh(g,m);o.frustumCulled=false;scene.add(o);m.uniforms.mesh=o;return m.uniforms})();const paperMesh=paper.mesh;delete paper.mesh;

// ---- things that belong to the 100 m only ----
const race=new T.Group();scene.add(race);bar(race,0);bar(race,100,.12);
const dark=S.std(0x0c0d10,{roughness:.55}),BX=-7.4;race.add(S.box(.12,.96,260,dark,BX,.5,-70));
for(let d=10;d<=100;d+=10){const n=S.sign(d===100?WORDS.signs.finish:String(d),.56,'#f1f2ee',{stretch:72});n.rotation.y=Math.PI/2;n.position.set(BX+.075,.5,-d-n.geometry.parameters.width/2-.14);race.add(n);race.add(S.box(.02,.96,.05,new T.MeshBasicMaterial({color:0xf1f2ee,toneMapped:false}),BX+.07,.5,-d))}
const trail=S.box(.03,.05,1,new T.MeshBasicMaterial({color:S.VOLT,toneMapped:false}),BX+.075,1.0,0);race.add(trail); // light strip that follows the leader along the board
for(const x of[-5.45,5.45])race.add(S.box(.045,1.2,.045,S.std(0xe6e6e2,{roughness:.5}),x,.6,-100));

// ---- poses: freeze a pose once, mix it in later ----
const store=a=>{const q={};for(const n in a.b)q[n]=a.b[n].quaternion.clone();return{q,y:a.b.hips.position.y}};
const mix=(a,p,w)=>{if(w>0)for(const n in p.q)a.b[n].quaternion.slerp(p.q[n],w)},ARMS=['armL','armR','foreL','foreR','handL','handR'],mixArms=(a,p,w)=>{if(w>0)for(const n of ARMS)a.b[n].quaternion.slerp(p.q[n],w)};
const hand=new T.Vector3(),SOLE=[['foot',0,-.10,-.06],['toe',0,-.03,-.01],['toe',0,-.004,.085]];
// put the lowest shoe exactly `air` metres above the track, whatever the body is doing
function settle(a,air){a.root.position.y=0;a.root.updateMatrixWorld(true);let low=9;for(const k of['L','R'])for(const[n,x,y,z]of SOLE)low=Math.min(low,a.b[n+k].localToWorld(hand.set(x,y,z)).y);a.root.position.y=air-low;a.root.updateMatrixWorld(true)}
const flight=p=>{const w=p%.5;return w>.27?Math.sin((w-.27)/.23*Math.PI):0};
function starts(a){const o={};for(const up of[0,1]){a.root.position.set(0,0,0);a.root.rotation.y=0;a.crouch(up);const p=store(a);a.b.handL.localToWorld(hand.set(.01,-.085,.02));p.back=-hand.z+.03;o[up]=p;
  if(up)for(const k of['L','R']){a.b['toe'+k].localToWorld(hand.set(0,0,0));o['foot'+k]=[hand.x,hand.y,hand.z+p.back]}}return o}
const crouched=(a,c,up,x,s)=>{for(const n in a.b)a.b[n].quaternion.slerpQuaternions(c[0].q[n],c[1].q[n],up);a.root.rotation.set(0,0,0);a.root.position.set(x,0,-s+lerp(c[0].back,c[1].back,up));a.b.hips.position.set(0,lerp(c[0].y,c[1].y,up),0);a.root.updateMatrixWorld(true)};

// ---- the race, worked out in advance ----
const slope=HERO_T.map((t,i)=>{if(i===0)return 0;if(i===10)return 12.05;const a=10/(t-(i===1?REACT:HERO_T[i-1])),b=10/(HERO_T[i+1]-t);return i===1?8.4:2*a*b/(a+b)});
const heroAt=t=>{if(t<=REACT)return 0;let i=0;while(i<9&&t>HERO_T[i+1])i++;const a=i?HERO_T[i]:REACT,h=HERO_T[i+1]-a,u=(t-a)/h,u2=u*u,u3=u2*u;return i*10+10*(3*u2-2*u3)+h*(slope[i]*(u3-2*u2+u)+slope[i+1]*(u3-u2))};
const N=Math.round(END/STEP)+1;
for(const r of RUNNERS){r.s=new Float32Array(N);r.p=new Float32Array(N);r.v=new Float32Array(N);
 const at=t=>{let s=heroAt(t*9.58/r.T);const w=ease(t,.2,1.1)*(1-ease(t,r.T-1.1,r.T));for(const[c,d,m]of r.surge)s+=w*m*Math.exp(-(((t-c)/d)**2));return s},v0=(at(r.T)-at(r.T-.01))/.01;
 for(let i=0;i<N;i++){const t=i*STEP;r.s[i]=t<=r.T?at(t):100+r.D*(1-Math.exp(-(t-r.T)*v0/r.D))}
 let p=0,p100=0;for(let i=1;i<N;i++){const v=r.v[i]=(r.s[i]-r.s[i-1])/STEP,st=r.s[i]<100?lerp(2.5,5,1-Math.exp(-r.s[i]/8)):lerp(1.5,5,Math.pow(clamp(v/11.5),.75));p+=v*STEP/st;r.p[i]=p;if(r.s[i]<100)p100=p}
 for(let i=0;i<N;i++)r.p[i]=.5+r.p[i]*r.steps/2/p100}
const tab=(a,t)=>{const x=clamp(t/STEP,0,N-1.001),i=Math.floor(x);return lerp(a[i],a[i+1],x-i)};
// camera: middle and width of the whole field, smoothed over about a second
const mid=new Float32Array(N),wide=new Float32Array(N);{const a=[],b=[];for(let i=0;i<N;i++){let lo=1e9,hi=-1e9;for(const r of RUNNERS){lo=Math.min(lo,r.s[i]);hi=Math.max(hi,r.s[i])}a.push((lo+hi)/2);b.push(hi-lo)}for(let i=0;i<N;i++){let x=0,y=0,w=0;for(let j=-40;j<=40;j++){const k=clamp(i+j-6,0,N-1),g=Math.exp(-j*j/500);x+=a[k]*g;y+=b[k]*g;w+=g}mid[i]=x/w;wide[i]=y/w}}

// ---- people ----
const kit=(i,o={})=>({...S.FIELD[i],shoe:0xe4e4df,sole:0x8d9096,...o});
// detailed runners up close, but the simple body is enough for their shadows
const ghost=new T.MeshBasicMaterial({colorWrite:false,depthWrite:false}),lowShadow=a=>{for(const k in a.meshes)a.meshes[k].castShadow=false;for(const k of['skin','top','shorts','shoe']){const m=new T.SkinnedMesh(a.data.low[k],ghost);m.bind(a.meshes.skin.skeleton,new T.Matrix4());m.castShadow=true;m.frustumCulled=false;m.customDepthMaterial=a.meshes[k].customDepthMaterial;a.root.add(m)}};
RUNNERS.forEach((r,i)=>{r.a=S.person(scene,'male',i?kit(i):S.HERO,{scale:r.size,low:i>0&&r.k<5});if(i&&r.k>4)lowShadow(r.a);r.c=starts(r.a);r.a.stand({arms:'up',t:.1});r.up=store(r.a);r.a.stand({arms:'down',bend:i%2?.45:.1,lean:i%2?16:4});r.rest=store(r.a)});
const hero=RUNNERS[0],lead=hero.a;
const PACERS=[[2.3,-1.7],[1.45,-.95],[1.5,.95],[2.35,1.75],[-1.1,-1.0],[-1.2,1.05],[3.0,.1]].map(([d,x],i)=>({d,x,ph:(i*.37)%1,size:.95+(i*3%5)*.012,a:S.person(scene,'male',kit(i,{top:0x0c0d10,shorts:0x0c0d10,skin:S.SKIN[[2,0,5,1,3,6,4][i]]}),{scale:.95+(i*3%5)*.012,low:true})}));
const second=S.person(scene,'male',kit(1,{skin:S.SKIN[0],top:0xf1f1ec}),{scale:.97,low:true});
for(const a of[...RUNNERS,...PACERS].map(r=>r.a).concat(second))a.meshes.hair.castShadow=a.meshes.sole.castShadow=false; // their shadows fall inside the others
second.stand({arms:'clap',t:.1});const clap=store(second);
// starting blocks, one set per lane, on the race's line and on the last one
{const f=hero.c,M=new T.Matrix4(),Q=new T.Quaternion(),E=new T.Euler(),P=new T.Vector3(),one=new T.Vector3(1,1,1),metal=S.std(0x8b9098,{roughness:.35,metalness:.6}),pad=S.std(0x4a4e55,{roughness:.8}),rail=new T.InstancedMesh(new T.BoxGeometry(.07,.035,1.0),metal,16),foot=new T.InstancedMesh(new T.BoxGeometry(.12,.17,.05),pad,32),leg=new T.InstancedMesh(new T.BoxGeometry(.05,.03,.2),metal,32);
 for(let j=0;j<16;j++){const x=laneX(j%8),s=j<8?0:TAPE;rail.setMatrixAt(j,M.makeTranslation(x,.02,-s+(f.footL[2]+f.footR[2])/2+.12));['footL','footR'].forEach((n,i)=>{Q.setFromEuler(E.set(-.62,0,0));foot.setMatrixAt(j*2+i,M.compose(P.set(x+Math.sign(f[n][0])*.11,.10,-s+f[n][2]+.13),Q,one));Q.setFromEuler(E.set(.5,0,0));leg.setMatrixAt(j*2+i,M.compose(P.set(x+Math.sign(f[n][0])*.11,.055,-s+f[n][2]+.21),Q,one))})}
 for(const m of[rail,foot,leg]){m.castShadow=m.receiveShadow=true;m.frustumCulled=false;scene.add(m)}var blocks=[rail,foot,leg]}

// ---- the two-hour line: a wall of light across the lanes ----
const WW=8*LANE+.6,WH=2.35,wall=new T.Group();scene.add(wall);
const wu={on:{value:1},t:{value:0},hit:{value:-1}};const wm=(fs,o={})=>new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:wu,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform float on,t,hit;varying vec2 v;'+fs,...o});
const sheet=new T.Mesh(new T.PlaneGeometry(WW,WH),wm(`void main(){float s=.5+.5*sin(v.x*210.)*sin(v.x*57.+t*.7);float a=(.05+.42*exp(-v.y*5.5)+.10*s*exp(-v.y*2.))*smoothstep(1.,.75,v.y);a+=.9*exp(-abs(v.x-.997)*260.)*(1.-.35*v.y)+.25*exp(-(1.-v.x)*26.)*(1.-v.y);
 float hole=hit<0.?1.:smoothstep(hit*1.5-.25,hit*1.5,length(vec2((v.x-.5)*1.7-.06,(v.y-.42)*.55)));gl_FragColor=vec4(mix(vec3(.72,1.,.10),vec3(1.),clamp(a*.55,0.,.7)),a*on*hole);}`));sheet.position.y=WH/2;wall.add(sheet);
const spill=new T.Mesh(new T.PlaneGeometry(WW+3,5),wm('void main(){float d=abs(v.y-.5)*5.,e=smoothstep(0.,.14,v.x)*smoothstep(1.,.86,v.x);float a=.95*(1.-smoothstep(.028,.05,d))*step(.115,v.x)*step(v.x,.885)+(.42*exp(-d*3.4)+.10*exp(-d*1.1))*e*smoothstep(2.5,1.6,d);gl_FragColor=vec4(mix(vec3(.74,1.,.10),vec3(1.),1.-smoothstep(.02,.09,d)),a*on);}'));spill.rotation.x=-Math.PI/2;spill.position.y=.012;wall.add(spill);
const tag=S.sign('2:00:00',.34,'#0a0b0c',{stretch:72,bg:'#d4ff1f',pad:.16});tag.rotation.y=Math.PI/2;wall.add(tag);tag.material.fog=false;const tagW=tag.geometry.parameters.width/2;
// the wall in pieces: w 0 = whole, 1 = gone
const shard=(()=>{const nx=84,ny=22,n=nx*ny,g=new T.InstancedBufferGeometry(),b=new T.BufferGeometry();b.setAttribute('position',new T.BufferAttribute(new Float32Array([-.5,-.5,0,.5,-.35,0,.1,.5,0]),3));g.setAttribute('position',b.attributes.position);const A=new Float32Array(n*4),B=new Float32Array(n*2);for(let i=0;i<n;i++){A.set([rnd(),rnd(),rnd(),rnd()],i*4);B.set([((i%nx)+rnd())/nx*WW-WW/2,(Math.floor(i/nx)+rnd())/ny*WH],i*2)}g.setAttribute('r',new T.InstancedBufferAttribute(A,4));g.setAttribute('o',new T.InstancedBufferAttribute(B,2));g.instanceCount=n;
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{w:{value:0},t:{value:0},x0:{value:MX}},vertexShader:`attribute vec4 r;attribute vec2 o;uniform float w,x0,t;varying float a;varying vec3 c;void main(){vec2 d=vec2(o.x-x0,o.y-1.15);float D=length(d),k=max(0.,w*1.5-D*.10);vec3 p=vec3(o.x,o.y,0.);float f=1.-exp(-k*3.2);
 p.z-=f*(.8+2.8*r.x)*exp(-D*.16);p.x+=f*(d.x*.35+(r.y-.5)*1.6);p.y+=f*(d.y*.5+1.5*r.z)-k*k*1.6;p.y=max(p.y,.03);float s=(.028+.10*r.w*r.w*r.w)*(1.-.45*k)*(1.-.5*smoothstep(1.5,4.5,o.x));vec3 A=vec3(k*(6.+9.*r.x)+r.y*6.+t*.6*step(.001,k),k*(4.+8.*r.z)+r.x*6.,r.w*6.+k*5.);vec3 q=position*s*vec3(1.,1.5,1.);
 q.yz=mat2(cos(A.x),sin(A.x),-sin(A.x),cos(A.x))*q.yz;q.xz=mat2(cos(A.y),sin(A.y),-sin(A.y),cos(A.y))*q.xz;a=step(.001,k)*(1.-smoothstep(.75,1.35,k))*(.35+.65*abs(sin(A.x*1.3)));c=mix(vec3(.74,1.,.10),vec3(1.),r.z*.8);vec4 mv=modelViewMatrix*vec4(p+q,1.);a*=smoothstep(2.6,5.2,-mv.z);gl_Position=projectionMatrix*mv;}`,fragmentShader:'varying float a;varying vec3 c;void main(){gl_FragColor=vec4(c,a);}'});
 const o=new T.Mesh(g,m);o.frustumCulled=false;scene.add(o);return{o,u:m.uniforms}})();

// ---- finish tape: one ribbon that wraps round the chest and then trails behind ----
const TN=80,TW=1.75,tape=new T.Group();scene.add(tape);bar(tape,TAPE,.1);const ribbonG=new T.BufferGeometry(),RP=new Float32Array((TN+1)*6);{const ix=[];for(let i=0;i<TN;i++){const a=i*2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}ribbonG.setIndex(ix);ribbonG.setAttribute('position',new T.BufferAttribute(RP,3));ribbonG.setAttribute('normal',new T.BufferAttribute(new Float32Array(RP.length),3))}
const ribbon=new T.Mesh(ribbonG,S.std(0xffffff,{side:T.DoubleSide,roughness:.6,emissive:0xffffff,emissiveIntensity:.22}));ribbon.castShadow=true;ribbon.frustumCulled=false;tape.add(ribbon);
for(const k of[-1,1]){tape.add(S.box(.03,1.32,.03,S.std(0x8b9098,{roughness:.4,metalness:.5}),MX+k*(TW+.03),.66,-TAPE));tape.add(S.box(.3,.03,.3,S.std(0x2a2d33),MX+k*(TW+.03),.015,-TAPE))}
const chest=new T.Vector3();
function drawTape(d,time,gone=0){ // d = metres the chest is past the line; the ends let go after 0.5 m
 const pull=clamp(d,0,.5),free=ease(d,.45,2.2),fall=Math.max(0,gone-1);for(let i=0;i<=TN;i++){const q=i/TN*2-1,l=Math.abs(q)*TW,k=Math.sign(q)||1,front=Math.min(l,.2),rest=l-front,A=lerp(Math.atan2(pull,TW),1.32,free);
  let x,y,z;if(d<=0){x=MX+q*TW;y=1.24;z=-TAPE}else{const wv=free*rest*(.16*Math.sin(l*5.5+time*7+k)+.07*Math.sin(l*11-time*9));x=chest.x+k*(front+rest*Math.cos(A)*lerp(TW/(TW-.2),1,free))+wv*k*.5;z=chest.z-.15*(1-(front/.2)**2*.8)+rest*Math.sin(A);y=lerp(1.24,chest.y,ease(d,0,.4))-free*rest*rest*.10-ease(fall,.6,8)*rest*.75+wv;y=Math.max(.08,y)}
  RP.set([x,y+.045,z,x,y-.045,z],i*6)}ribbonG.attributes.position.needsUpdate=true;ribbonG.computeVertexNormals()}

// ---- the last picture: volt light on the empty lane ----
const spot=new T.SpotLight(S.VOLT,0,16,.092,.45,1);spot.position.set(laneX(7)-1.6,9.5,-TAPE+3.4);spot.target.position.set(laneX(7),0,-TAPE+.35);scene.add(spot,spot.target);
// one lamp does two jobs (glow of the line, light on the empty lane), because every lamp costs speed
function shine(c,far,angle,soft,decay,x,y,z,tx,ty,tz){spot.color.setHex(c);spot.distance=far;spot.angle=angle;spot.penumbra=soft;spot.decay=decay;spot.position.set(x,y,z);spot.target.position.set(tx,ty,tz)}
const beam=(()=>{const h=10.2,g=new T.CylinderGeometry(.07,.92,h,64,1,true);g.translate(0,-h/2,0);const m=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.FrontSide,blending:T.AdditiveBlending,uniforms:{on:{value:0}},vertexShader:'varying vec2 v;varying float f;void main(){v=uv;vec4 p=modelViewMatrix*vec4(position,1.);f=abs(dot(normalize(normalMatrix*normal),normalize(-p.xyz)));gl_Position=projectionMatrix*p;}',fragmentShader:'uniform float on;varying vec2 v;varying float f;void main(){gl_FragColor=vec4(.83,1.,.12,on*pow(f,2.6)*(.12+.6*v.y*v.y)*smoothstep(0.,.16,v.y));}'}),o=new T.Mesh(g,m);o.position.copy(spot.position);o.quaternion.setFromUnitVectors(new T.Vector3(0,-1,0),spot.target.position.clone().sub(spot.position).normalize());scene.add(o);return m.uniforms.on})();

// ---- camera ----
const P=new T.Vector3(),A=new T.Vector3();
// stand at `dist` from a point beside the track; yaw > 0 = ahead of the runners, looking back. sx, sy move the subject on the screen (-1..1)
function shoot(x,s,yaw,dist,cy,ty,fov,sx,sy,f,cut=.52,px=sx*.25,py=.30){A.set(x,ty,-s);P.set(x+dist*Math.cos(yaw*R),cy,-s-dist*Math.sin(yaw*R));frameIt(fov,sx,sy,f,cut,px,py)}
function frameIt(fov,sx,sy,f,cut,px,py){ // px, py = the same shift on phones
 const as=f.aspect,n=1-span(as,.7,1.3),half=Math.tan(fov*R/2);cam.position.copy(P);cam.lookAt(A);cam.fov=as>=1.6?fov:2*Math.atan(half*1.6*lerp(1,cut,n)/as)/R;cam.setViewOffset(vw,vh,-lerp(sx,px,n)*vw/2,lerp(sy,py,n)*vh/2,vw,vh)}
const row=new Float64Array(16),rows=(K,u)=>{let i=0;while(i<K.length-2&&u>K[i+1][0])i++;const w=ease(u,K[i][0],K[i+1][0]);for(let j=1;j<K[i].length;j++)row[j-1]=lerp(K[i][j],K[i+1][j],w);return row};
// light, crowd, stand lamps, noise
function mood(key,fill,house,lampsOn,amb){L.key.intensity=4.6*key;L.fill.intensity=1.5*fill;L.hemi.intensity=.25*amb;scene.environmentIntensity=.18*amb;crowd.u.tint.value.copy(TINT).multiplyScalar(house);for(let i=0;i<lamps.length;i++)lamps[i].material.opacity=lampsOn}

// ---- race ----
let raceT=-1,shown=false;const breath=(t,a)=>Math.sin(t*.9)*a+Math.sin(t*1.7+1)*a*.5;
function runRace(f){const u=f.u.race,forced=typeof window.__race==='number';
 if(forced)raceT=window.__race;else if(u<.24)raceT=-1;else if(raceT<0){if(u>=.72)raceT=END-.1;else if(u>=.30){raceT=0;f.sound.gun()}}else raceT=Math.min(END-.1,raceT+f.dt);
 const t=Math.max(0,raceT),up=raceT>=0?1:ease(u,.15,.25);
 for(let i=0;i<8;i++){const r=RUNNERS[i],a=r.a,x=laneX(r.k);if(t<=REACT){crouched(a,r.c,up,x,0);continue}
  const s=tab(r.s,t),v=tab(r.v,t),after=t-r.T,off=lerp(-r.c[1].back,-.25,ease(t,REACT,1.3)),dip=Math.exp(-((after/.16)**2)),stop=after<0?0:1-ease(v,.5,2.2),cheer=i?0:ease(after,.7,1.6);
  const tilt=1-ease(s,.5,26);a.root.position.set(x,0,-(s+off-.55*tilt*ease(t,.3,.9)));a.root.rotation.x=-35*R*tilt*ease(t,REACT,.6);a.root.rotation.y=i?-stop*(.2+.5*((i*3)%4)/3):-1.05*ease(after,3.5,7.5);
  a.pose(tab(r.p,t),after<0?1:span(v,3,10.5),{lean:20*tilt+r.lean+15*dip-7*ease(after,.4,1.6)*(1-stop),tired:.25*ease(after,1,4)*(i?1:0)});
  const w=ease(t,REACT,.62);mix(a,r.c[1],1-w);mix(a,r.rest,stop);mixArms(a,r.up,cheer);
  settle(a,flight(tab(r.p,t))*.055*w*(1-stop)*lerp(1,.4,tilt))}
 // picture: three-quarter view of the blocks, then straight from the side for the whole race
 const go=ease(t,.1,2.4),done=ease(t,9.7,11.8),pan=ease(u,.58,.68)*ease(t,8.7,9.7)*lerp(.6,.06,done),card=(1-ease(u,.26,.34))*(1-go),c=lerp(tab(mid,t),tab(hero.s,t),Math.max(done*.75,f.aspect<1?.9:0)),w=lerp(Math.max(8.2,tab(wide,t)+4.6),8.6,done);
 const dist=lerp(12.4,17,go),yaw=lerp(37,12,go)+ease(u,0,.3)*-3*(1-go),fov=lerp(27.5,2*Math.atan(w/2/1.6/17)/R,go);
 shoot(lerp(1.4,.4,go),c+lerp(-.55,1,go),yaw+breath(f.time,.05),dist,lerp(1.15,1.75,go),lerp(1.05,1.75,go)+breath(f.time+4,.004),fov,.22*card-pan,0,f,.56,.05*card,lerp(-.02,.30,Math.max(1-ease(u,.26,.34),ease(u,.58,.68))));
 const crowdUp=lerp(.55,1,ease(t,0,9))*(1-.35*ease(t,18,25));mood(1,1,crowdUp,.85,1);crowd.cheer(raceT<0?.03:lerp(.12,.35,span(t,0,8))+.6*ease(t,8.6,9.8)-.35*ease(t,15,24));flash.on.value=raceT<0?.5:1+1.6*ease(t,8,9.6)*(1-ease(t,13,20));
 trail.scale.z=Math.max(.01,Math.min(100,tab(hero.s,t)));trail.position.z=-trail.scale.z/2;
 paper.on.value=t>9.58?1-ease(t,21,25):0;paper.front.value=9-(t-9.7)*2.2;paper.lit.value=1;paper.at.value.set(1.5,0,-tab(hero.s,t));
 L.at(0,0,-c);if(u<.72&&raceT>=0)f.clock(Math.min(9.58,t).toFixed(2));f.clockDone=raceT>=9.58;
 f.auto=raceT>0&&t<14;f.steps(tab(hero.p,t),.9);f.sound.levels(.05,raceT<0?.08:t<9.58?.25+.05*t:.2+.75*Math.exp(-(t-9.58)*.16));
 if(u<.09)f.veil('#e8f1ff',1-ease(u,0,.085));
 const out=ease(u,.955,1);if(out>0){mood(1-out,1-out,crowdUp*(1-out),.85*(1-out),1-out);paper.lit.value=1-out;flash.on.value*=1-out}}

// ---- marathon against the line ----
// progress, metres the line is ahead of the runner, strength of the line
const GAP=[[0,-7.5,1],[.10,3.0,1],[.21,3.3,1],[.34,-2.35,.5],[.45,-2.35,.5],[.53,2.5,1],[.64,1.75,1],[.72,1.55,1],[.765,1.25,1],[.80,-.28,1],[.92,-6,0]];
// progress, yaw, distance, camera height, look height, fov, screen x
const SHOT=[[0,9,13,1.25,1.5,27,.02],[.10,13,13,1.15,1.6,27,.14],[.21,17,12.4,1.1,1.6,27,.14],[.33,19,11.8,1.3,1.5,30,-.40],[.45,25,11,1.2,1.45,30,-.40],[.55,-30,9.2,1.0,1.35,31,.26],[.66,-24,8.2,.95,1.35,30,.24],[.755,0,8.6,1.1,1.45,28,-.22],[.80,8,7.8,1.1,1.4,28,-.26],[.89,24,9.2,1.15,1.45,30,-.32],[1,34,8.6,1.05,1.3,29,-.08]];
// progress, key light, fill, crowd light, stand lamps, ambient, share of people jumping
const LIGHT=[[0,0,0,0,0,.25,0],[.03,.38,.34,.02,.05,.6,0],[.12,.62,.55,.035,.05,.8,0],[.23,.62,.55,.035,.05,.8,0],[.27,.35,.4,.05,.05,.8,0],[.34,1.12,1.1,.28,.35,1,.1],[.45,1.12,1.1,.28,.35,1,.1],[.50,.4,.5,.2,.1,.8,.1],[.57,.8,.8,.5,.5,1,.18],[.69,.8,.8,.62,.55,1,.3],[.765,.9,.9,.8,.7,1,.5],[.81,1.12,1.05,1.2,1,1,.97],[1,1.05,1,1.15,1,1,.95]];
const put=(a,x,s,p,o)=>{a.root.rotation.set(0,0,0);a.root.position.set(x,0,-s);a.pose(p,0,o)},plain={lean:0,tired:0},hard={lean:0,tired:0};
function runPace(f){const u=f.u.pace,s=PACE0+LEN*u,G=rows(GAP,u),gap=G[0],on=G[1],push=ease(u,.62,.78)*(1-ease(u,.82,.9));
 hard.lean=2.5*push;put(lead,MX,s,s/S.PHASE.run/hero.size,hard);
 const inn=ease(u,.215,.335),out=ease(u,.45,.55);for(let i=0;i<7;i++){const p=PACERS[i],away=p.d>0?1:-1,o=p.d+away*((1-inn)*(13+i*.7)+out*(15+i*.9)),ps=s+o;p.a.visible=u>.2&&u<.56;if(p.a.root.visible)put(p.a,MX+p.x,ps,ps/S.PHASE.run/p.size+p.ph,plain)}
 const s2=s-lerp(9,2.1,ease(u,.66,.80))-.5*ease(u,.9,1);second.visible=u>.64;if(second.root.visible)put(second,MX-1.25,s2,s2/S.PHASE.run/.97+.33,plain);
 const hit=span(u,.788,.90),lz=-(s+gap);wall.visible=u<.86;wall.position.z=lz;wu.on.value=on*(1-ease(hit,.12,.5));wu.hit.value=hit>0?hit*2.2:-1;tag.material.opacity=Math.max(.55,on)*(1-ease(hit,0,.18))*(1-ease(u,.44,.48)*(1-ease(u,.72,.75)));{const n=ease(u,.60,.72);tag.scale.setScalar(lerp(1,.6,n));tag.position.set(WW/2,lerp(WH-.17,1.72,n),tagW*lerp(1,.6,n))}
 shine(0xd9ff4a,11,1.45,.9,1.6,MX+1.5,2.3,lz,MX,0,lz);spot.intensity=1.5*(u<.86?1:0)*on*(1-ease(hit,.1,.8))*lerp(12,4.5,ease(u,.03,.12));shard.o.visible=hit>0&&hit<1;shard.o.position.z=-(PACE0+LEN*.796)-hit*5;shard.u.w.value=hit;
 const K=rows(SHOT,u),yaw=K[0]+breath(f.time,.12),fov=K[4]*(1+.012*Math.sin(f.time*2.4)*push+.03*f.rush);shoot(MX,s,yaw,K[1],K[2],K[3],fov,K[5],0,f,u<.24||(u>.5&&u<.74)?.66:.56,lerp(-.38,K[5]*.25,ease(u,.2,.28)));
 const M=rows(LIGHT,u);mood(M[0],M[1],M[2],M[3],M[4]);crowd.cheer(M[5]);flash.on.value=2.4*ease(u,.74,.82)+.5*ease(u,.52,.6)*(1-ease(u,.7,.74));
 paper.on.value=ease(u,.80,.82);paper.front.value=9-span(u,.80,.92)*11;paper.lit.value=1;paper.at.value.set(1,0,-s);L.at(0,0,-s);
 f.steps(s/S.PHASE.run/hero.size,.8);f.sound.levels(lerp(.22,.06,ease(u,.1,.7)),.04+.2*M[2]*(1-ease(u,.77,.82))+.95*ease(u,.77,.82))}

// ---- finish, and a new start ----
const LAST=[8.6,1.0,-6.9],LOOK=[1.35,1.18,.1],P1=new T.Vector3(),A1=new T.Vector3();
function runFinish(f){const u=f.u.finish,d=u*2*PER-6,s=TAPE+(d<0?d:4.6*(1-Math.exp(-d/4.6))),past=Math.max(0,d),night=ease(u,.43,.51),day=ease(u,.51,.66),runs=u<.51;
 const run=lead.root;run.visible=runs;if(runs){const p=(TAPE-6)/S.PHASE.run/hero.size+(s-TAPE+6)/S.PHASE.run/hero.size;const halt=ease(past,5.5,11);hard.lean=-5*ease(past,0,2);put(lead,MX,s,p,hard);lead.root.rotation.y=-.75*ease(past,2,11);mix(lead,hero.up,halt);mixArms(lead,hero.up,ease(past,.1,2.2));settle(lead,flight(p)*.045*(1-halt));lead.b.chest.localToWorld(chest.set(0,.10,0));chest.z-=.075;
  const s2=s-2.6-1.6*ease(u,.05,.3);put(second,MX-1.25,s2,s2/S.PHASE.run/.97+.33,plain);mix(second,clap,halt);settle(second,flight(s2/S.PHASE.run/.97+.33)*.045*(1-halt))}second.visible=runs;
 tape.visible=true;ribbon.visible=runs;ribbon.material.emissiveIntensity=.22*(1-night);if(runs)drawTape(Math.max(0,-TAPE-chest.z),f.time,past);for(let i=1;i<tape.children.length;i++)if(tape.children[i]!==ribbon)tape.children[i].visible=runs;
 for(let i=1;i<8;i++){const r=RUNNERS[i];r.a.visible=!runs;if(!runs)crouched(r.a,r.c,ease(u,.72,.9),laneX(r.k===7?6:r.k),TAPE)}
 // glide from the side of the runner to the low view of the line
 const g=ease(u,.36,.56),yaw=lerp(34,43,ease(u,0,.2))*R,ds=lerp(8.6,7.6,ease(u,0,.2)),fs=Math.min(s,TAPE+4.2);A.set(MX,1.3,-fs);P.set(MX+ds*Math.cos(yaw),1.05,-fs-ds*Math.sin(yaw));P1.set(LAST[0],LAST[1],-TAPE+LAST[2]);A1.set(LOOK[0],LOOK[1],-TAPE+LOOK[2]);P.lerp(P1,g);A.lerp(A1,g);
 frameIt(lerp(29,26.5,g),lerp(-.08,.06,g),lerp(0,-.12,g),f,lerp(.6,.72,g),.30*g,lerp(.2,-.22,g));
 const lit=1-night;mood(1.05*lit+.8*day,1.45*lit+day*.8,1.15*lit+.34*day,lit+.35*day,lit+day);crowd.cheer(lit>.02?.97:.04);flash.on.value=2.4*lit+.35*day;
 paper.on.value=1-ease(u,.30,.48);paper.front.value=-1;paper.lit.value=lit;paper.at.value.set(1,0,-TAPE);L.at(.5,0,-TAPE);
 const v=ease(u,.51,.57);shine(S.VOLT,16,.092,.45,1,laneX(7)-1.6,9.5,-TAPE+3.4,laneX(7),0,-TAPE+.35);spot.intensity=620*v;beam.value=v;wall.visible=shard.o.visible=false;
 f.steps(s/S.PHASE.run/hero.size,runs?.7*lit:0);f.sound.levels(.05+.1*v,.95*lit+.05+.07*day)}

return{scene,cam,resize(w,h){vw=w;vh=h;flash.px.value=h*Math.min(devicePixelRatio,1.5)},reset(){raceT=-1},
 update(f){const part=f.part==='finish'||f.u.pace>=1?2:f.u.race>=1?1:0;crowd.u.t.value=flash.t.value=paper.t.value=wu.t.value=shard.u.t.value=f.time;
  race.visible=part===0;for(const r of RUNNERS)r.a.visible=part===0;lead.visible=true;for(const p of PACERS)p.a.visible=false;second.visible=false;wall.visible=shard.o.visible=false;for(const b of blocks)b.visible=part===0||(part===2&&f.u.finish>=.51);tape.visible=part===2||(part===1&&f.u.pace>.6);ribbon.visible=true;
  for(const c of tape.children)c.visible=true;spot.intensity=0;beam.value=0;
  if(part===0)runRace(f);else{if(typeof window.__race!=='number')raceT=Math.max(raceT,END-.1);f.clockDone=true;if(part===1){drawTape(0,0);runPace(f)}else runFinish(f)}
  paperMesh.visible=paper.on.value>0}}}
