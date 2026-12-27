// Literal maze. ?level=1   For pictures: ?level=room&shot=1&at=x,z,turn,tilt
import * as T from 'three';
import{geo}from'./letters.js';
import{levels}from'./levels.js';
import KINDS from'./kinds.js';
import{life,effects}from'./life.js';
import{Sound}from'./music.js';
import W from'./words.js';
const q=new URLSearchParams(location.search),NAME=levels[q.get('level')]?q.get('level'):'1',SHOT=q.has('shot');
const C=3,H=3,EYE=1.6,BODY=.45,SPEED=+(q.get('speed')||3.4);
const WALL_WORDS=+(q.get('walls')||5);          // how many of the 8 places on each wall piece hold a word
const DARK=!!levels[NAME].dark;if(DARK)document.body.classList.add('dark');
const INK=DARK?{wall:0x767b87,floor:0x33363f,button:0xff5a4f,key:0xff5a4f,exit:0xff5a4f,lever:0xff5a4f,river:0x4d8dff,thing:0xdfe2e8,alive:0xc792ea,garden:0x5fcf8e,off:0x555a66,fire:0xffb347,lamp:0xffd27a,grass:0x2f6246}:{wall:0xa0a3aa,floor:0xdcdee2,button:0xe0241b,key:0xe0241b,exit:0xe0241b,river:0x1558d6,thing:0x3b3e46,alive:0x8a3fb0,garden:0x23824a,off:0xc3c6cc,fire:0xe07a10,grass:0xb9dcc4};

/* drawing helpers ------------------------------------------------------ */
const R=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:SHOT});R.setPixelRatio(SHOT?1:Math.min(devicePixelRatio,1.5));R.localClippingEnabled=true;document.body.prepend(R.domElement);
const S=new T.Scene(),paper=new T.Color(DARK?0x0b0c10:0xffffff);S.background=paper;S.fog=DARK?new T.Fog(paper,1,7):new T.Fog(paper,8,32);
const cam=new T.PerspectiveCamera(68,1,.05,36);cam.rotation.order='YXZ';
const blank=new T.MeshBasicMaterial({color:paper,fog:false,side:T.DoubleSide});
const inks={};
function ink(kind,k=1){return inks[kind+k]??=(c=>[c,c.clone().lerp(paper,.55)].map(color=>new T.MeshBasicMaterial({color,fog:kind!=='fire'&&kind!=='lamp'})))(new T.Color(INK[kind]??(DARK?0xf2f3f5:0x111214)).multiplyScalar(k))}
function word(t,{h,w,d=.1,mat=ink(t)}){const g=geo(t),m=new T.Mesh(g,mat),s=h?h/g.userData.h:w/g.userData.w;m.scale.set(w?w/g.userData.w:s,s,d);return m}
const plane=(w,h)=>new T.Mesh(new T.PlaneGeometry(w,h),blank);
function many(t,mats,list){if(!list.length)return;const m=new T.InstancedMesh(geo(t),mats,list.length);list.forEach((x,i)=>m.setMatrixAt(i,x));m.instanceMatrix.needsUpdate=true;S.add(m)}
const ground=plane(200,200);ground.rotation.x=-Math.PI/2;ground.position.y=-.02;S.add(ground);

/* read the drawing ----------------------------------------------------- */
const LV=levels[NAME],rows=LV.map.trim().split('\n'),nz=(rows.length-1)/2,nx=(rows[0].length-1)/3,cell=(x,z)=>rows[z*2+1]?.[x*3+1]||' ';
const X=i=>(i-(nx-1)/2)*C,Z=j=>(j-(nz-1)/2)*C;
const solid=[],faces=[],flats=[],river=[],arches=[],buttons=[],doors=[];let start,exit,keyAt=null;
const block=(ax,az,bx,bz,tall=false)=>{const s={ax,az,bx,bz,on:true,tall};solid.push(s);return s};
const rnd=(a,b,c)=>{const v=Math.sin(a*127.1+b*311.7+c*74.7)*43758.5453;return v-Math.floor(v)};

/* walls: 4 lines of 2 words, with some places left empty ---------------- */
const behind=[],mapAt={},boards=[],wallSpots={},o=new T.Object3D(),hung={};for(const[w,i,j,s]of LV.hang||[]){const[x,z]=s==='N'?[X(i),Z(j)-C/2]:s==='S'?[X(i),Z(j)+C/2]:s==='W'?[X(i)-C/2,Z(j)]:[X(i)+C/2,Z(j)];hung[[x,z,s==='N'||s==='W'?0:1]]=w;if(w==='map')mapAt[[x,z,s==='N'||s==='W'?0:1]]=[i,j]}
function wall(x,z,turn){const g=new T.Group();g.position.set(x,0,z);g.rotation.y=turn;const b=plane(C,H);b.position.y=H/2;g.add(b);S.add(g);
 for(const s of[0,Math.PI]){const id=[x*2+s,z*2,turn];
  // the fullest order: always something on both halves, high and low, then the rest at random
  const flip=rnd(...id)<.5?0:1,first=[[flip,rnd(id[0],id[1],9)<.5?1:2],[1-flip,rnd(id[0],id[1],5)<.5?0:3]],rest=[];
  for(let r=0;r<4;r++)for(let c=0;c<2;c++)if(!first.some(f=>f[0]===c&&f[1]===r))rest.push([c,r,rnd(id[0]+r,id[1]+c,3+turn)]);
  const pic=hung[[x,z,s?1:0]];let spots=[...first,...rest.sort((a,b)=>a[2]-b[2])].slice(0,WALL_WORDS);
  if(pic==='map'){board(g,s,mapAt[[x,z,s?1:0]]);spots=[]}
  else if(pic){const k=KINDS[pic],m=word(pic,{w:k.w,h:k.h,d:.06,mat:ink('thing')}),f=new T.Group();f.rotation.y=s;m.position.set(0,1.62-m.scale.y*geo(pic).userData.h/2,.05);m.rotation.z=k.tilt||0;f.add(m);g.add(f);behind.push({t:pic,face:turn?[s?-1:1,0]:[0,s?-1:1],x:x+(turn?(s?-1:1)*.06:0),z:z+(turn?0:(s?-1:1)*.06),turn,w:geo(pic).userData.w*m.scale.x,y0:m.position.y,y1:m.position.y+geo(pic).userData.h*m.scale.y});spots=[[0,0],[1,0],[id[0]&1,3]]}
  for(const[c,r]of spots){const e=new T.Object3D(),u=geo('wall').userData;e.position.set(c?.74:-.74,.12+r*.73,.04);e.scale.set(1.3/u.w,.56/u.h,.02);
   o.position.copy(g.position);o.rotation.set(0,turn+s,0);o.scale.setScalar(1);o.updateMatrix();e.updateMatrix();(wallSpots[[x/12|0,z/12|0]]??=[]).push(o.matrix.clone().multiply(e.matrix))}}
 block(...ends(x,z,turn),true)}
// a map on the wall: plain paper (black in the dark level, so it needs your lamp), its border is the word "map", and inside only the landmarks on your way, first one on top
function board(g,s,at){const f=new T.Group(),W=2.4,V=2.1,b=new T.Mesh(new T.PlaneGeometry(W,V),new T.MeshBasicMaterial({color:paper})),edge=DARK?[new T.MeshBasicMaterial({color:0x9a9faa}),new T.MeshBasicMaterial({color:0x3a3d46})]:[new T.MeshBasicMaterial({color:0x3b3e46}),new T.MeshBasicMaterial({color:0xb5b8be})];f.rotation.y=s;b.position.set(0,1.55,.05);f.add(b);g.add(f);
 const put=(x,y)=>{const m=word('map',{w:.3,d:.03,mat:edge});m.position.set(x,y,.07);f.add(m)};for(let i=0;i<7;i++){const x=(i/6-.5)*(W-.34);put(x,1.55+V/2-.25);put(x,1.55-V/2+.05)}for(let i=1;i<6;i++){const y=1.55-V/2+.05+i*(V-.3)/6;put(-W/2+.17,y);put(W/2-.17,y)}
 boards.push({f,at,words:[]});const p=f.getWorldPosition(new T.Vector3()),a=g.rotation.y+s;behind.push({t:'map',x:p.x+Math.sin(a)*.06,z:p.z+Math.cos(a)*.06,turn:g.rotation.y,face:[Math.sin(a),Math.cos(a)],w:W,y0:.5,y1:2.6,key:true})}
const ends=(x,z,turn)=>turn?[x,z-C/2,x,z+C/2]:[x-C/2,z,x+C/2,z];
// opens until it lies along a side wall, with the hinge 20 cm off that wall so it never cuts into it; with no side wall it folds right round, against the wall next to it
const AJAR=1.5,ROUND=2.93,HINGE=.2;
// which way a door opens: hinge left or right, swing forward or back. Best is a side where the open door only covers plain wall, never a way through, a map, an object or a goal
const goalNear=(x,z)=>{let k=0;for(let j=0;j<nz;j++)for(let i=0;i<nx;i++)if('EYBAV'.includes(cell(i,j))&&Math.hypot(X(i)-x,Z(j)-z)<4.6)k+=5;return k};
function swing(x,z,turn){let best=null;for(const e of[-1,1])for(const f of[-1,1]){const w=(a,b)=>turn?[x+b,z-a]:[x+a,z+b],[cx,cz]=w(0,f*C/2),[sx,sz]=w(e*C/2,f*C/2),i=Math.round(cx/C+(nx-1)/2),j=Math.round(cz/C+(nz-1)/2);
  const edge=turn?rows[(j+(sz>cz?1:0))*2]?.[i*3+1]:rows[j*2+1]?.[(i+(sx>cx?1:0))*3],[lx,lz]=w(e*(C/2-.35),f*1.4),busy=(LV.things||[]).filter(([,a,b,p,q])=>Math.hypot(X(a)+p-lx,Z(b)+q-lz)<1.7).length,hang=hung[[sx,sz,turn?(sz>cz?1:0):(sx>cx?1:0)]];
  const bad=('-|'.includes(edge)?0:100)+(hang==='map'?50:hang?3:0)+busy*10+(cell(i,j)==='E'?20:0)+goalNear(lx,lz)+(e<0&&f<0?0:.1);if(!best||bad<best.bad)best={e,f,bad,far:AJAR};
  const [nxt,nzt]=w(e*C,0),next=turn?rows[Math.round((nzt/C+(nz-1)/2))*2+1]?.[Math.round(nxt/C+nx/2)*3]:rows[Math.round(nzt/C+nz/2)*2]?.[Math.round(nxt/C+(nx-1)/2)*3+1],[fx,fz]=w(e*(C/2+1.1),f*.4),near=(LV.things||[]).filter(([,a,b,p,q])=>Math.hypot(X(a)+p-fx,Z(b)+q-fz)<1.6).length,pic=hung[[nxt,nzt,f>0?0:1]];
  const worse=(edge===' '&&'-|'.includes(next??'x')?1:100)+(pic==='map'?50:pic?3:0)+near*10+goalNear(fx,fz);if(worse<best.bad)best={e,f,bad:worse,far:ROUND}}return best}
function door(x,z,turn,lock){const g=new T.Group(),w=C-HINGE*2,b=plane(w,H),{e:side,f:way,bad,far}=swing(x,z,turn);g.position.set(x+(turn?0:side*w/2),0,z-(turn?side*w/2:0));g.rotation.y=turn;b.position.set(-side*w/2,H/2,0);g.add(b);
 for(const s of[0,Math.PI]){const m=word('door',{h:2.7,w:2.4,d:.06});m.position.set(-side*w/2,0,s?-.04:.04);m.rotation.y=s;g.add(m)}S.add(g);for(const e of[-1,1]){const p=plane(HINGE,H);p.position.set(x+(turn?0:e*(C-HINGE)/2),H/2,z+(turn?e*(C-HINGE)/2:0));p.rotation.y=turn;S.add(p)}
 doors.push({g,x,z,turn,lock,bad,far,sign:side*way,open:0,want:0,passed:false,block:block(...ends(x,z,turn),true)})}

/* things ---------------------------------------------------------------- */
const thing=(t,x,y,z,opt)=>{const g=new T.Group(),m=word(t,opt);g.add(m);g.position.set(x,y,z);S.add(g);faces.push(g);return Object.assign(g,{word:m,t})};
const things=[],marks=[],props=[];
function place(t,x,z){const k=KINDS[t]||{w:1.1,y:.7,solid:1},mat=ink(k.ink||'thing');if(k.flat)return flat(t,x,z,{w:k.w,d:.04,mat});
 const g=thing(t,x,k.y,z,{w:k.w,d:.1,mat});g.kind=k;g.size=1;g.times=0;g.mat=mat;if(k.can)g.can=k.can;g.sx=g.word.scale.x;g.sy=g.word.scale.y;g.n=x+z;g.x0=x;g.z0=z;if(k.move!=='steam'&&k.move!=='buzz'){const u=geo(t).userData,b=plane(u.w*g.sx+.16,u.h*g.sy+.12);b.position.set(0,u.h*g.sy/2,-.08);g.add(b);g.back=b;g.f=1;props.push(g)}   // hides what is written behind it
 if(k.move)g.live=life[k.move];if(k.move||k.can)things.push(g);if(!k.move||k.move==='sway'||k.move==='tick'||k.move==='flicker'||k.move==='shake')marks.push([t,x,z,k.solid?0:1]);if(k.solid)block(x-.12,z,x+.12,z)}
function button(x,z){const g=new T.Group(),t=new T.Group(),m=word('button',{h:.6,d:1});t.rotation.x=-.75;m.position.y=.05;t.add(m);g.add(t);g.position.set(x,.06,z);S.add(g);faces.push(g);
 const b=Object.assign(g,{m,down:false,set(v){g.up=v;m.scale.z=v;m.position.z=v/2}});b.set(.62);buttons.push(b)}
const flat=(t,x,z,opt)=>{const g=new T.Group(),m=word(t,opt);m.rotation.x=-Math.PI/2;m.position.z=(opt.h||m.scale.y*geo(t).userData.h)/2;g.add(m);g.position.set(x,0,z);S.add(g);flats.push(g);return g};
let key=null,lamp=null,lever=null;const keep=(LV.garden||[]).map(String);
const put={S:(x,z)=>start=[x,z],E(x,z){exit=[x,z];thing('exit',x,.75,z,{h:.8,d:.12})},B:button,Y(x,z){key=thing('key',x,.9,z,{w:.9,d:.12});keyAt=[x,z]},
 A(x,z){lamp=thing('lamp',x,1.1,z,{w:1,d:.12});lamp.home=[x,z]},V(x,z){lever=thing('lever',x,.5,z,{w:1.3,d:.14});lever.home=[x,z]}};
for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const c=cell(i,j),x=X(i),z=Z(j);put[c]?.(x,z);const wild=keep.includes(String([i,j]));if(wild)for(let k=0;k<3;k++)flat('grass',x+(rnd(i,j,k)-.5)*1.7,z-1+k*.95,{h:.36,d:.03});
 if(c===' '&&!wild&&rnd(i,j,1)<.3)flat('floor',x+rnd(i,j,2)-.5,z+rnd(i,j,3)-.5,{h:.36,d:.03});
 const over=c==='b'||c==='v';if(over)arch(x,z,c==='v');if(c==='r'||over)for(const s of[-1,1]){block(x+s*(over?1.15:C/2),z-C/2,x+s*(over?1.15:C/2),z+C/2);if(c==='r')block(x-C/2,z+s*C/2,x+C/2,z+s*C/2)}
 if('rbv'.includes(c)&&!'rbv'.includes(cell(i-1,j))){let n=1;while('rbv'.includes(cell(i+n,j)))n++;flow(x-C/2,n*C,z)}}
for(let j=0;j<=nz;j++)for(let i=0;i<nx;i++){const e=rows[j*2][i*3+1];if(e==='-')wall(X(i),Z(j)-C/2,0);if(e==='d'||e==='k')door(X(i),Z(j)-C/2,0,e==='k')}
for(let j=0;j<nz;j++)for(let i=0;i<=nx;i++){const e=rows[j*2+1][i*3];if(e==='|')wall(X(i)-C/2,Z(j),Math.PI/2);if(e==='d'||e==='k')door(X(i)-C/2,Z(j),Math.PI/2,e==='k')}
for(const[t,i,j,dx,dz]of LV.things||[])place(t,X(i)+dx,Z(j)+dz);
for(const k in wallSpots)many('wall',ink('wall'),wallSpots[k]);

/* river: the word runs from end to end, cut off exactly at the banks ----- */
function flow(x0,len,z){const clip=[new T.Plane(new T.Vector3(1,0,0),-x0),new T.Plane(new T.Vector3(-1,0,0),x0+len)],P=2.5,n=Math.ceil(len/P)+1;
 for(let r=0;r<4;r++)for(let i=0;i<n;i++){const mat=ink('river',r%2?.8:1).map(m=>{m=m.clone();m.clippingPlanes=clip;return m}),g=flat('river',0,z-1.1+r*.74,{h:.5,d:.1,mat});river.push(Object.assign(g,{r,i,x0,span:n*P,P,z0:z}))}}

/* bridge: an arch. Planks are the word, and so are both railings --------- */
// drops = true: the pieces wait in the air until the lever is pulled and you come near, then fall into place one by one
function arch(x,z,drops){const span=3.9,rise=1,rad=(span*span/4+rise*rise)/(2*rise),y=u=>Math.sqrt(Math.max(0,rad*rad-u*u))-(rad-rise),max=Math.asin(span/2/rad),wide=2.3;
 const g=new T.Group();g.position.set(x,0,z);S.add(g);const A={x,z,span,y,drops,pieces:[],gates:drops?[-1,1].map(e=>block(x-C/2,z+e*C/2,x+C/2,z+e*C/2)):[],since:0};arches.push(A);
 const ribbon=(a,b)=>{const p=[],N=24;for(let i=0;i<N;i++){const[s,t]=[i,i+1].map(k=>(k/N*2-1)*max),A=a(s),B=b(s),D=a(t),E=b(t);p.push(...A,...B,...D,...B,...E,...D)}const e=new T.BufferGeometry();e.setAttribute('position',new T.Float32BufferAttribute(p,3));g.add(new T.Mesh(e,blank))};
 const at=(s,k)=>[Math.sin(s)*k,Math.cos(s)*k-(rad-rise)];                // along, up
 ribbon(s=>{const[u,v]=at(s,rad-.04);return[-wide/2,v,u]},s=>{const[u,v]=at(s,rad-.04);return[wide/2,v,u]});
 const N=6;for(let i=0;i<N;i++){const s=((i+.5)/N*2-1)*max,[u,v]=at(s,rad),tilt=new T.Group(),yaw=new T.Group(),m=word('bridge',{h:.52,w:wide-.25,d:.08});m.rotation.x=-Math.PI/2;m.position.set(0,.05,.26);yaw.add(m);tilt.add(yaw);tilt.position.set(0,v,u);tilt.rotation.x=s;g.add(tilt);A.pieces.push(tilt);flats.push(Object.assign(yaw,{bridge:z}))}
 for(const e of[-1,1]){const px=e*wide/2;ribbon(s=>{const[u,v]=at(s,rad-.14);return[px,v,u]},s=>{const[u,v]=at(s,rad+.6);return[px,v,u]});
  for(const f of[-1,1]){const rail=new T.Group();rail.position.x=px+f*.04;rail.rotation.y=f*Math.PI/2;g.add(rail);
   const L=[...'bridge'],k=.52/700*1000/1.05,gap=.07,ws=L.map(c=>geo(c).userData.w*k),tot=ws.reduce((a,b)=>a+b)+gap*5,room=max*2*rad*.9,z1=room/tot;let run=-room/2;
   L.forEach((c,i)=>{const w=ws[i]*z1,s=(run+w/2)/rad;run+=w+gap*z1;const m=new T.Mesh(geo(c),ink('bridge')),[u,v]=at(s,rad+.1+geo(c).userData.drop*k);m.scale.set(k*z1,k,.05);m.position.set(u,v,0);m.rotation.z=-s;rail.add(m);A.pieces.push(m)})}}
 A.pieces.sort((a,b)=>spot(a)-spot(b));for(const m of A.pieces)m.userData.y=m.position.y;A.skins=g.children.filter(m=>m.isMesh)}
function spot(m){return m.parent.rotation.y?-m.position.x*Math.sign(m.parent.rotation.y):m.position.z}   // how far along the bridge

/* you -------------------------------------------------------------------- */
const me={x:0,z:0,a:0,p:-.06},keys={},$=s=>document.querySelector(s),hint=$('#hint'),card=$('#card');let playing=false,done=false,clock=0,say='',sayTo=0,seconds=0;
/* phones: thumbs instead of keys ------------------------------------------ */
let touching=false,stick=null,eye=null;
function phone(){if(touching)return;touching=true;document.body.classList.add('touch');$('#mute').textContent=W.music;card.children[3].textContent=W.turn;if(!playing&&!done&&!SHOT)show(card.children[0].textContent,W.start,W.how)}
function show(a,b,c){if(touching&&c===W.how){b=W.start.replace('click','tap');c=W.howTouch}else if(touching)c=c.replace('click','tap');card.children[0].textContent=a;card.children[1].textContent=b;card.children[2].textContent=c;card.classList.remove('off')}
let light=0,goalText='',goalAt='';
function reset(){[me.x,me.z]=start;me.p=-.06;const j=Math.round(start[1]/C+(nz-1)/2),i=Math.round(start[0]/C+(nx-1)/2);
 me.a=rows[j*2][i*3+1]===' '?0:rows[j*2+1][i*3]===' '?Math.PI/2:rows[j*2+1][i*3+3]===' '?-Math.PI/2:Math.PI;done=false;seconds=0;for(const b of buttons){b.down=false;b.m.material=ink('button')}light=0;goalAt='';for(const g of things){g.off=false;g.times=0;g.size=1;g.actAt=null;if(g.word.material!==g.mat)g.word.material=g.mat;g.f=1;if(g.bits){g.bits.forEach(m=>g.remove(m));g.bits=null;g.broken=false;g.word.visible=true;if(g.back)g.back.visible=true}}for(const a of arches)if(a.drops){a.since=0;a.crossed=false;a.gates.forEach(b=>b.on=true)}if(lever)lever.down=false;if(lamp){lamp.held=false;lamp.scale.setScalar(1);lamp.position.set(lamp.home[0],1.1,lamp.home[1])}
 for(const d of doors){d.passed=false;d.want=0;d.block.on=true}if(key){key.state='lying';key.scale.setScalar(1);key.visible=true;key.position.set(keyAt[0],.9,keyAt[1])}}
reset();if(SHOT){card.style.display='none';const a=q.get('at');if(a)[me.x,me.z,me.a,me.p]=a.split(',').map(Number)}else{show(NAME==='1'?W.title:W.level+' '+NAME,W.start,W.how);if(matchMedia('(pointer:coarse)').matches)phone()}
const NEXT=levels[+NAME+1]?+NAME+1:0;
card.onclick=()=>{if(done&&NEXT)return void(location.search='?level='+NEXT);if(done)reset();playing=true;card.classList.add('off');if(!sound)try{sound=new Sound(DARK?'night':'house');if(muted)sound.hush(true)}catch{}sound?.A.resume?.();if(!touching)try{Promise.resolve(R.domElement.requestPointerLock()).catch(()=>{})}catch{}};
/* what you can do, and what to do next ----------------------------------- */
const close=(p,d)=>Math.hypot(me.x-p[0],me.z-p[1])<d,near=()=>buttons.find(b=>!b.down&&close([b.position.x,b.position.z],2.2)),byLamp=()=>lamp&&!lamp.held&&close(lamp.home,2.2),byLever=()=>lever&&!lever.down&&close(lever.home,2.2),keyNear=()=>key?.state==='lying'&&close(keyAt,1.9),shut=()=>doors.find(d=>!d.want&&close([d.x,d.z],2)),gap=()=>arches.find(a=>a.drops&&!a.since&&!lever.down&&close([a.x,a.z],3.4));
const toy=()=>{let best=null,score=.55;for(const g of things)if(g.can&&!g.broken){const dx=g.position.x-me.x,dz=g.position.z-me.z,l=Math.hypot(dx,dz);if(l>2)continue;const v=l<.01?1:(-Math.sin(me.a)*dx-Math.cos(me.a)*dz)/l;if(v-l*.1>score){score=v-l*.1;best=g}}return best};
const open=d=>{d.want=d.far;d.block.on=false};
// the closest object to a door or bridge, on the side you can already walk to
function landmark(x,z){const c0=maze.cellAt(x-.8,z-.8),c1=maze.cellAt(x+.8,z+.8),seen=new Set([maze.cellAt(me.x,me.z)]),q=[...seen];for(const c of q)for(const d of maze.ways(c))if(!seen.has(d)){seen.add(d);q.push(d)}
 const s=[c0,c1,...maze.ways(c0),...maze.ways(c1)].find(c=>seen.has(c))??c0,far=new Map([[s,0]]),w=[s];for(const c of w)for(const d of maze.ways(c))if(!far.has(d)&&seen.has(d)){far.set(d,far.get(c)+1);w.push(d)}
 return marks.map(([t,a,b,small])=>[(far.get(maze.cellAt(a,b))??99)*3+Math.hypot(a-x,b-z)*.5+small*2,t]).sort((a,b)=>a[0]-b[0])[0]?.[1]||'wall'}
// what a wall map shows: the first landmark outside the room, the ones where the way turns or splits, then the goal itself
function signs([i,j],to){const room=(LV.rooms||[]).findIndex(([x,y])=>i>=x&&i<x+2&&j>=y&&j<y+2),inRoom=c=>(LV.rooms||[]).findIndex(([x,y])=>c%nx>=x&&c%nx<x+2&&(c/nx|0)>=y&&(c/nx|0)<y+2);
 const walk=c=>{const i=c%nx,j=c/nx|0,o=[],ok=(e,k)=>{if(' dk'.includes(e)&&cell(k%nx,k/nx|0)!=='r')o.push(k)};ok(rows[j*2][i*3+1],c-nx);ok(rows[j*2+2][i*3+1],c+nx);ok(rows[j*2+1][i*3],c-1);ok(rows[j*2+1][i*3+3],c+1);return o};
 const a=j*nx+i,b=maze.cellAt(to[0],to[1]),from=new Map([[b,b]]),q=[b];for(const c of q)for(const d of walk(c))if(!from.has(d)){from.set(d,c);q.push(d)}const way=[];for(let c=a;c!==b&&from.has(c);)way.push(c=from.get(c));
 const seen=new Set([room]),list=[];for(const c of way){if(c===b)break;const r=inRoom(c);if(r>=0){if(seen.has(r))continue;seen.add(r)}if('bv'.includes(cell(c%nx,c/nx|0))){list.push(['bridge',9]);continue}
  const m=marks.filter(([t,x,z])=>r>=0?inRoom(maze.cellAt(x,z))===r:maze.cellAt(x,z)===c).sort((p,q)=>p[3]-q[3])[0];if(m)list.push([m[0],r>=0?4:walk(c).length>2?3:1])}
 if(list[0])list[0][1]=8;const keep=[...list].sort((p,q)=>q[1]-p[1]).slice(0,3);return[...new Set(list.filter(l=>keep.includes(l)).map(l=>l[0]))]}
const pair=(a,b)=>[a,b].map(color=>new T.MeshBasicMaterial({color})),RED=DARK?pair(0xff5a4d,0x6b2723):pair(0xe0241b,0xf0a8a4),BLACK=DARK?pair(0xf2f3f5,0x5b5e67):pair(0x111214,0xb5b8be);
function drawMaps(w,p){const spot={lamp:lamp?.home,lever:lever?.home,button:buttons[0]&&[buttons[0].position.x,buttons[0].position.z],key:keyAt,exit,bridge:buttons[0]&&[buttons[0].position.x,buttons[0].position.z],door:p&&[p.x,p.z],lock:p&&[p.x,p.z]}[w],last=w==='bridge'?'button':w==='lock'?'door':w;if(!spot)return;
 for(const b of boards){b.words.forEach(m=>b.f.remove(m));const L=[...signs(b.at,spot),last];b.list=L;const gap=Math.min(.4,1.45/L.length);b.words=L.map((t,i)=>{const g=geo(t).userData,h=Math.min(.27,1.6/g.w*g.h),m=word(t,{h,d:.03,mat:i===L.length-1?RED:BLACK});m.position.set(0,1.5+((L.length-1)/2-i)*gap-.1,.07);b.f.add(m);return m})}}
const put_=(text,p)=>text.replace('{}',landmark(p.x,p.z));

function goal(){const plain=doors.find(d=>!d.lock),lock=doors.find(d=>d.lock),b=buttons[0],a=arches.find(a=>a.drops);
 if(lamp&&!lamp.held)return['lamp'];if(lever&&!lever.down)return['lever'];if(a&&!a.crossed)return['bridge',a];if(b&&!b.down)return['button'];if(plain&&!plain.passed)return['door',plain];if(key?.state==='lying')return['key'];if(lock&&!lock.want)return['lock',lock];return['exit']}
// true when pressing would do something right now
const useful=()=>{if(near()||keyNear()||byLamp()||byLever())return true;const d=shut();return d?d.lock&&key?.state==='held':!!toy()};
const verb=g=>g.off&&g.can[4]||g.can[0];
function prompt(){if(near())return W.press;if(keyNear()||byLamp())return W.take;if(byLever())return W.pull;const d=shut();if(d)return d.lock?key?.state==='held'?W.unlock:W.locked:W.closed;const g=toy();return g?verb(g):gap()?W.nobridge:''}
let sound=null,muted=false;try{muted=sessionStorage.quiet==='1'}catch{}
const hear=(n,p,k=1)=>sound&&!muted&&sound.play(n,k*(p?Math.max(0,1-Math.hypot(p.x-me.x,p.z-me.z)/9):1)),radioOff=()=>things.some(g=>g.t==='radio'&&g.off);
// words that fly out of things
const flying=[];function fly(t,p,i=0){const g=new T.Group(),m=word(t,{h:.24,d:.05,mat:ink('thing')});g.add(m);g.visible=false;S.add(g);flying.push({g,at:clock+i*.22,x:p.x+(Math.random()-.5)*.5,y:(p.y||0)+.75,z:p.z+(Math.random()-.5)*.5})}
function touch(g){const[,how,says,snd]=g.can;g.actAt=clock;g.times++;if(g.can[4])g.off=!g.off;const again=g.can[4]&&!g.off;if(!again||g.t==='radio'||g.t==='lamp')says.forEach((w,i)=>fly(w,g.position,i));hear(again&&how==='light'?'click':snd);
 if(how==='light')g.word.material=ink(g.off?'off':g.kind.ink||'thing');if(g.t==='cat'){g.nap=clock+5;g.sleepy=false}if(g.t==='radio')sound?.hush(g.off||muted);
 if(how==='break'){g.broken=true;g.word.visible=false;if(g.back)g.back.visible=false;const L=[...g.t],s=g.sy;let x=-geo(g.t).userData.w*g.sx/2;g.bits=L.map(c=>{const u=geo(c).userData,m=new T.Mesh(geo(c),g.mat);m.scale.set(g.sx,s,.1);m.position.set(x+u.w*g.sx/2,0,0);x+=u.w*g.sx+.04;m.v=[(Math.random()-.5)*2,1.5+Math.random(),(Math.random())*1.2,(Math.random()-.5)*9];g.add(m);return m})}}
function press(){if(!playing)return;const b=near(),d=shut(),g=toy();
 if(b){b.down=true;b.m.material=ink('button',.8);const p=doors.find(d=>!d.lock);say=put_(W.opened,p);sayTo=clock+5;doors.filter(d=>!d.lock).forEach(open);hear('press');hear('open')}
 else if(byLamp()){lamp.held=true;hear('take')}
 else if(byLever()){lever.down=true;say=put_(W.dropped,arches.find(a=>a.drops));sayTo=clock+5;hear('press')}
 else if(keyNear()){key.state='held';hear('take')}
 else if(d){if(d.lock&&key?.state==='held'){key.state='used';key.to=d;open(d);hear('open')}else hear('thud')}
 else if(g)touch(g)}
const quiet=()=>{muted=!muted;try{sessionStorage.quiet=muted?'1':''}catch{}sound?.hush(muted||radioOff());$('#mute').classList.toggle('no',muted)};$('#mute').classList.toggle('no',muted);$('#mute').onclick=quiet;
addEventListener('keydown',e=>{if(e.code==='Space'||e.code.startsWith('Arrow'))e.preventDefault();if(!e.repeat&&(e.code==='KeyE'||e.code==='Space'))press();if(e.code==='KeyM'&&!e.repeat)quiet();keys[e.code]=1});addEventListener('keyup',e=>keys[e.code]=0);addEventListener('blur',()=>{for(const k in keys)keys[k]=0;stick=eye=null});
let drag=null;const look=(dx,dy,k)=>{me.a-=dx*k;me.p=T.MathUtils.clamp(me.p-dy*k,-1.2,1.2)};
R.domElement.onpointerdown=e=>{if(e.pointerType==='touch'){phone();if(!playing)return;const p={id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,dy:0};if(e.clientX<innerWidth/2&&!stick)stick=p;else if(!eye)eye=p;return}if(document.pointerLockElement)return press();drag=[e.clientX,e.clientY]};addEventListener('pointerup',()=>drag=null);
for(const n of['pointerup','pointercancel'])addEventListener(n,e=>{if(e.pointerId===stick?.id)stick=null;if(e.pointerId===eye?.id)eye=null});
addEventListener('pointerdown',e=>{if(e.pointerType==='touch')phone()},true);$('#act').onpointerdown=e=>{e.preventDefault();press()};for(const n of['contextmenu','gesturestart'])addEventListener(n,e=>touching&&e.preventDefault());
addEventListener('pointermove',e=>{if(!playing)return;if(e.pointerType==='touch'){if(e.pointerId===stick?.id){const dx=e.clientX-stick.x,dy=e.clientY-stick.y,k=Math.min(1,48/(Math.hypot(dx,dy)||1));stick.dx=dx*k/48;stick.dy=dy*k/48}else if(e.pointerId===eye?.id){me.a+=(e.clientX-eye.x)*-.0062;me.p=T.MathUtils.clamp(me.p-(e.clientY-eye.y)*.0042,-1.2,1.2);eye.x=e.clientX;eye.y=e.clientY}return}if(document.pointerLockElement)look(e.movementX,e.movementY,.0024);else if(drag){look(drag[0]-e.clientX,drag[1]-e.clientY,.004);drag=[e.clientX,e.clientY]}});
const push=()=>pushOut(me,BODY);
function pushOut(p,size){for(let n=0;n<2;n++)for(const s of solid){if(!s.on)continue;if(Math.min(s.ax,s.bx)-p.x>1||p.x-Math.max(s.ax,s.bx)>1||Math.min(s.az,s.bz)-p.z>1||p.z-Math.max(s.az,s.bz)>1)continue;const dx=s.bx-s.ax,dz=s.bz-s.az,k=T.MathUtils.clamp(((p.x-s.ax)*dx+(p.z-s.az)*dz)/(dx*dx+dz*dz),0,1),ox=p.x-s.ax-dx*k,oz=p.z-s.az-dz*k,l=Math.hypot(ox,oz);if(l<size&&l>1e-6){p.x=s.ax+dx*k+ox/l*size;p.z=s.az+dz*k+oz/l*size}}}
// what the animals know: which places join up (never the river, never a door)
const maze={X,Z,nx,push:pushOut,cellAt:(x,z)=>Math.round(z/C+(nz-1)/2)*nx+Math.round(x/C+(nx-1)/2),next(c){const i=c%nx,j=c/nx|0,o=[];if(rows[j*2][i*3+1]===' ')o.push(c-nx);if(rows[j*2+2][i*3+1]===' ')o.push(c+nx);if(rows[j*2+1][i*3]===' ')o.push(c-1);if(rows[j*2+1][i*3+3]===' ')o.push(c+1);return o.filter(k=>!'rbvASBYEV'.includes(cell(k%nx,k/nx|0)))},
 // where you can walk right now
 ways(c){const i=c%nx,j=c/nx|0,o=[],ok=(e,k)=>{if(e===' '&&cell(k%nx,k/nx|0)!=='r'&&!(cell(k%nx,k/nx|0)==='v'&&!lever?.down))o.push(k)};ok(rows[j*2][i*3+1],c-nx);ok(rows[j*2+2][i*3+1],c+nx);ok(rows[j*2+1][i*3],c-1);ok(rows[j*2+1][i*3+3],c+1);return o},
 toward(a,b){const from=new Map([[b,b]]),q=[b];for(const c of q){if(c===a)return from.get(a);for(const d of maze.next(c).concat(maze.ways(c).filter(k=>k===a)))if(!from.has(d)){from.set(d,c);q.push(d)}}return null},
 say:(t,g)=>fly(t,g.position),sound:(n,g,k)=>hear(n,g.position,k)};
maze.cat=things.find(g=>g.t==='cat');maze.mouse=things.find(g=>g.t==='mouse');
/* no word blocks another: whatever stands between you and something else turns see-through --------- */
const crosses=(ax,az,bx,bz,s)=>{const o=(px,pz,qx,qz,rx,rz)=>(qx-px)*(rz-pz)-(qz-pz)*(rx-px);return o(ax,az,bx,bz,s.ax,s.az)*o(ax,az,bx,bz,s.bx,s.bz)<0&&o(s.ax,s.az,s.bx,s.bz,ax,az)*o(s.ax,s.az,s.bx,s.bz,bx,bz)<0};
const sees=(x,z)=>!solid.some(s=>s.tall&&s.on&&crosses(me.x,me.z,x,z,s));
// what a word takes up of your view: left and right as angles, bottom and top as slopes
function view(t){const dx=t.x-me.x,dz=t.z-me.z,d=Math.hypot(dx,dz)||.01,[ux,uz]=t.turn==null?[-dz/d,dx/d]:[Math.cos(t.turn),-Math.sin(t.turn)],h=t.w/2,mid=Math.atan2(dx,-dz),side=k=>{const a=Math.atan2(dx+ux*h*k,-(dz+uz*h*k))-mid;return Math.atan2(Math.sin(a),Math.cos(a))},a=side(-1),b=side(1),eye=EYE+height();return{d,dx,dz,mid,a:Math.min(a,b),b:Math.max(a,b),lo:(t.y0-eye)/d,hi:(t.y1-eye)/d,ends:[[t.x,t.z],[t.x+ux*h*.8,t.z+uz*h*.8],[t.x-ux*h*.8,t.z-uz*h*.8]]}}
// how far away t is in direction a (a wall, a map or a door reaches closer at one end than in its middle)
const depth=(t,a)=>{if(t.turn==null)return t.d;const nx_=Math.sin(t.turn),nz_=Math.cos(t.turn),k=Math.sin(a)*nx_-Math.cos(a)*nz_;return Math.abs(k)<.02?t.d:Math.max(0,(t.dx*nx_+t.dz*nz_)/k)||t.d};
const box=(g,key)=>({g,t:g.t,x:g.position.x,z:g.position.z,w:geo(g.t).userData.w*g.word.scale.x+(key?0:.16),y0:g.position.y,y1:g.position.y+geo(g.t).userData.h*g.word.scale.y+(key?0:.06),key});
const roams=t=>['cat','mouse','roll','perch','leap'].includes(t.g?.kind?.move);
function clearView(now){const far=DARK?20:26,near_=t=>Math.hypot(t.x-me.x,t.z-me.z)<far,want=toy(),P=props.filter(g=>!g.broken&&g.word.visible).map(g=>box(g)).filter(near_);
 const goals=[...buttons.map(b=>({t:'button',x:b.position.x,z:b.position.z,w:1.7,y0:.05,y1:.75,key:true})),...faces.filter(g=>g.t==='exit'||g===lever||g===lamp&&!lamp.held||g===key&&key.state==='lying').map(g=>box(g,true)),...doors.filter(d=>!d.want).map(d=>({t:'door',x:d.x,z:d.z,turn:d.turn,w:C-HINGE*2,y0:0,y1:2.7,key:true})),...behind].filter(near_);
 const all=[...P,...goals].map(t=>Object.assign(t,view(t))).filter(t=>t.ends.some(p=>sees(...p)));for(const g of props)g.fade=1;
 for(const p of all){if(!p.g||!props.includes(p.g))continue;const moves=roams(p);
  for(const t of all){if(t===p||roams(t)||(!t.key&&(moves||p.g===want)))continue;const m=Math.atan2(Math.sin(p.mid-t.mid),Math.cos(p.mid-t.mid)),left=Math.max(t.a,m+p.a),over=Math.min(t.b,m+p.b)-left,up=Math.min(t.hi,p.hi)-Math.max(t.lo,p.lo),k=p.g.f<.9?.5:1;
   if(over>(t.b-t.a)*(t.key?.02:t.turn!=null?.04:.12)*k&&up>(t.hi-t.lo)*(t.key?.02:t.turn!=null?.04:.12)*k&&p.d<depth(t,t.mid+left+over/2)-(t.turn!=null?.08:.3)){p.g.fade=.1;break}}}
 if(now)for(const g of props){g.f=g.fade;ghost(g)}}
// its own see-through copy of the ink, only while it is needed
function ghost(g){const w=g.word;if(w.material!==g.thin)g.full=w.material;if(g.f>.985){if(w.material!==g.full)w.material=g.full;g.back.material=blank;return}
 if(g.thinOf!==g.full){g.thinOf=g.full;g.thin=g.full.map(m=>{m=m.clone();m.transparent=true;return m})}g.thinBack??=Object.assign(blank.clone(),{transparent:true,depthWrite:false});for(const m of g.thin)m.opacity=g.f;g.thinBack.opacity=Math.max(0,(g.f-.4)/.6);w.material=g.thin;g.back.material=g.thinBack}
let looked=0;
function height(){for(const a of arches)if(Math.abs(me.x-a.x)<1.15&&Math.abs(me.z-a.z)<a.span/2)return a.y(me.z-a.z);return 0}
const turnTo=(g,want,k)=>{const d=want-g.rotation.y;g.rotation.y+=Math.atan2(Math.sin(d),Math.cos(d))*k};
const size=()=>{R.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.fov=cam.aspect<1?84:68;cam.updateProjectionMatrix()};addEventListener('resize',size);size();
if(SHOT)setTimeout(()=>{const[w,p]=goal();drawMaps(w,p);frame(0);window.ready=true});
if(SHOT&&q.has('pressed')){playing=true;for(const b of buttons)b.down=true;doors.forEach(open);if(lamp)lamp.held=true;light=1;for(const a of arches)if(a.drops)a.since=-99;if(lever)lever.down=true}
if(SHOT&&q.has('lit')&&lamp){lamp.held=true;light=1}

let last=0;
function frame(ms){const t=SHOT?3.1:ms/1000,dt=SHOT?.05:Math.min(.05,Math.max(0,t-last)),ease=k=>SHOT?1:1-Math.exp(-dt*k);last=t;clock=t;
 if(playing&&!done){seconds+=dt;me.a+=((keys.ArrowLeft?1:0)-(keys.ArrowRight?1:0))*dt*1.9;
  let f=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0),s=(keys.KeyD?1:0)-(keys.KeyA?1:0);if(stick&&Math.hypot(stick.dx,stick.dy)>.18){f-=stick.dy;s+=stick.dx}const l=Math.max(1,Math.hypot(f,s)),v=SPEED*dt/l,c=Math.cos(me.a),n=Math.sin(me.a);
  me.x+=(-n*f+c*s)*v;me.z+=(-c*f-n*s)*v;push();
  if(exit&&Math.hypot(me.x-exit[0],me.z-exit[1])<.9){done=true;playing=false;stick=eye=null;hear('done');$('#goal').textContent='';document.exitPointerLock?.();const r=Math.round(seconds);show('exit',`${W.level} ${NAME} ${W.done} ${r/60|0}:${String(r%60).padStart(2,'0')}`,NEXT?W.next+' '+NEXT:W.again)}}
 cam.position.set(me.x,EYE+height(),me.z);cam.rotation.set(me.p,me.a,0);
 for(const g of faces)turnTo(g,Math.atan2(me.x-g.position.x,me.z-g.position.z),1);
 for(const g of flats){const z=g.bridge??g.z0;turnTo(g,z!=null?(me.z>z?0:Math.PI):Math.atan2(me.x-g.position.x,me.z-g.position.z),ease(7))}
 for(const g of river){g.position.x=g.x0-g.P/2+(((g.i*g.P+g.r*1.05+t*1.1)%g.span)+g.span)%g.span;g.position.y=.05+Math.sin(t*2+g.position.x*1.1+g.r)*.04}
 for(const g of things)if(Math.hypot(g.position.x-me.x,g.position.z-me.z)<30){if(g.can){g.word.position.set(0,0,0);g.word.rotation.set(0,0,0)}
  g.live?.(g,t,dt,me,maze);if(g.can){if(g.actAt!=null)effects[g.can[1]](g,t-g.actAt);const s=g.size;if(g.live!==life.flicker||g.off)g.word.scale.set(g.sx*s,g.sy*s,.1);if(g.back)g.back.scale.setScalar(s)}
  if(g.bits)for(const m of g.bits){m.v[1]-=9*dt;m.position.x+=m.v[0]*dt;m.position.z+=m.v[2]*dt;m.position.y+=m.v[1]*dt;m.rotation.z+=m.v[3]*dt;const f=.04-g.position.y;if(m.position.y<f){m.position.y=f;m.v=[0,0,0,0];m.rotation.x=-1.35}}}
 if(SHOT)clearView(true);else{if(t-looked>.1){looked=t;clearView()}for(const g of props){g.f+=((g.fade??1)-g.f)*ease(9);ghost(g)}}
 for(let i=flying.length;i--;){const f=flying[i],k=(t-f.at)/1.7;if(k<0)continue;if(k>=1){S.remove(f.g);flying.splice(i,1);continue}f.g.visible=true;f.g.position.set(f.x,f.y+k*1.1,f.z);f.g.scale.setScalar(Math.min(1,k*8)*Math.min(1,(1-k)*3)+.001);f.g.rotation.y=Math.atan2(me.x-f.x,me.z-f.z)}
 if(key){const c=Math.cos(me.a),n=Math.sin(me.a),e=ease(6);if(key.state==='lying')key.position.y=.9+Math.sin(t*2)*.1;
  else{const[x,y,z,s]=key.state==='held'?[me.x-n*1.1+c*.62,EYE+height()-.5+Math.sin(t*2)*.03,me.z-c*1.1-n*.62,.3]:[key.to.x,1.4,key.to.z,.01];key.position.x+=(x-key.position.x)*(key.state==='held'?ease(14):e);key.position.y+=(y-key.position.y)*e;key.position.z+=(z-key.position.z)*(key.state==='held'?ease(14):e);key.scale.setScalar(key.scale.x+(s-key.scale.x)*e);if(key.scale.x<.03)key.visible=false}}
 for(const d of doors)if(d.want&&close([d.x,d.z],.9))d.passed=true;for(const a of arches)if(a.drops&&close([a.x,a.z],1))a.crossed=true;
 if(lever)lever.word.rotation.z+=((lever.down?-.5:.5)-lever.word.rotation.z)*ease(8);
 for(const a of arches)if(a.drops){if(lever?.down&&!a.since&&Math.hypot(me.x-a.x,me.z-a.z)<9.5){a.since=t||.001;hear('fall')}const gone=a.since?t-a.since:-1;for(const m of a.skins)m.visible=gone>=0;a.pieces.forEach((m,i)=>{const k=Math.min(1,Math.max(0,(gone-i*.05)/.45));m.visible=k>0;m.position.y=m.userData.y+(1-k*k)*5});if(gone>a.pieces.length*.05+.45)a.gates.forEach(b=>b.on=false)}
 if(lamp){light+=((lamp.held?1:0)-light)*ease(3);const c=Math.cos(me.a),n=Math.sin(me.a);if(lamp.held){const e=ease(14);lamp.position.x+=(me.x-n*1.1-c*.62-lamp.position.x)*e;lamp.position.z+=(me.z-c*1.1+n*.62-lamp.position.z)*e;lamp.position.y+=(EYE+height()-.5+Math.sin(t*1.7)*.03-lamp.position.y)*ease(6);lamp.scale.setScalar(lamp.scale.x+(.3-lamp.scale.x)*ease(6))}else lamp.position.y=1.1+Math.sin(t*2)*.08;
  const f=Math.sin(t*9)*.12+Math.sin(t*5.3)*.12;S.fog.near=1+light*2.5+f*light;S.fog.far=8+light*12+f*light}
 for(const b of buttons)b.set(b.up+((b.down?.05:.62)-b.up)*ease(9));for(const d of doors){d.open+=((d.want||0)-d.open)*ease(2);d.g.rotation.y=d.turn+d.open*d.sign}
 const offer=playing?prompt():'';const go=touching&&playing&&useful(),act=$('#act');act.classList.toggle('on',!!go);if(go&&act.textContent!==offer)act.textContent=offer;const line=go?'':offer;hint.textContent=line&&line!==W.closed?line:clock<sayTo?say:line;
 if(touching){const el=$('#stick'),on=playing&&stick;el.classList.toggle('on',!!on);if(on){el.style.left=stick.x+'px';el.style.top=stick.y+'px';el.firstChild.style.transform=`translate(${stick.dx*48}px,${stick.dy*48}px)`}}
 if(playing){const[w,p]=goal();if(w!==goalAt){goalAt=w;goalText=p?put_(W.goals[w],p):W.goals[w];$('#goal').textContent=goalText;drawMaps(w,p)}}
 if(sound&&!muted){const steps=['lamp','lever','bridge','button','door','key','lock','exit'],k=steps.indexOf(goalAt);sound.upto(sound.A.currentTime+.6,k>=4?1:k===2||k===3?DARK?.5:0:0)}R.render(S,cam)}
if(SHOT){frame(0);frame(0)}else R.setAnimationLoop(frame);
window.game={scene:S,cam,frame,clearView,props,behind,light:()=>light,me,keys,rows,nx,nz,X,Z,buttons,doors,things,lamp,lever,arches,touch,toy,goal,get goalText(){return goalText},get sound(){return sound},Sound,boards,drawMaps,get flying(){return flying.length},get key(){return key},keyAt,get done(){return done},get seconds(){return seconds},info:R.info.render};
