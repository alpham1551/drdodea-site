// Every sound except the piano is made here, live. Each scene has its own set, and what you see (a ball, a whale, thunder) makes its own noise at that moment.
let A,out,lid,room,noise,G={},piano,el,cur=null,timer=0,muted=false,pianoTo=0,on=false,strings={};
const r=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0],now=()=>A.currentTime,hz=m=>440*2**((m-69)/12);
const F=(t,f,q=.7)=>{const b=A.createBiquadFilter();b.type=t;b.frequency.value=f;b.Q.value=q;return b},V=(v=0)=>{const g=A.createGain();g.gain.value=v;return g},P=p=>{const n=A.createStereoPanner?A.createStereoPanner():V(1);if(n.pan)n.pan.value=Math.max(-1,Math.min(1,p));return n};
const loop=()=>{const s=A.createBufferSource();s.buffer=noise;s.loop=true;s.start(0,Math.random()*3);return s};
export function start(){if(A){A.resume();return}try{A=new(window.AudioContext||window.webkitAudioContext)()}catch{return}
 noise=A.createBuffer(1,A.sampleRate*5,A.sampleRate);const d=noise.getChannelData(0);let b=0;for(let i=0;i<d.length;i++){const w=Math.random()*2-1;b=(b+.03*w)/1.03;d[i]=w*.3+b*4}
 out=V(muted?0:1);const cmp=A.createDynamicsCompressor();cmp.threshold.value=-14;cmp.ratio.value=5;lid=F('lowpass',18000,.4);lid.connect(out).connect(cmp).connect(A.destination);A.tap=cmp;
 // an open-air echo
 const L=A.sampleRate*2.6|0,ir=A.createBuffer(2,L,A.sampleRate);for(let c=0;c<2;c++){const x=ir.getChannelData(c);let l=0;for(let i=0;i<L;i++){l+=((Math.random()*2-1)-l)*(.55-.4*i/L);x[i]=l*Math.pow(1-i/L,3.2)}}room=A.createConvolver();room.buffer=ir;room.connect(V(.9)).connect(lid);room.connect(lid);
 G.sea=V(.5);G.sea.connect(lid);for(const[f,q,g,p]of[[520,.085,.5,-.35],[900,.058,.34,.4],[260,.11,.5,0]]){const k=V(g*.55),o=A.createOscillator(),og=V(g*.45);o.frequency.value=q;o.connect(og).connect(k.gain);o.start(A.currentTime+Math.random());loop().connect(F('lowpass',f,.5)).connect(k).connect(P(p)).connect(G.sea)}
 el=new Audio('music/gymnopedie-1.mp3');el.loop=true;el.preload='auto';piano=V(0);try{A.createMediaElementSource(el).connect(F('lowpass',5200,.3)).connect(piano).connect(lid)}catch{}
 el.play().catch(()=>{})} // started silent inside the tap, so phones allow it later
const pset=(v,tc)=>piano.gain.setTargetAtTime(v,now(),tc);
export function musicOn(){if(!A)return;on=true;el.currentTime=0;el.play().catch(()=>{});pset(pianoTo,1.6)}
export function musicOff(tc=1.2){if(!A)return;on=false;pset(0,tc);const e=el;setTimeout(()=>{if(!on)e.pause()},tc*5000)}

/* ---- the instruments ---- */
// everything plays into the present scene's own channel, so it can be cut when that moment ends
const to=(node,pan,wet)=>{const p=P(pan||0);node.connect(p);p.connect(cur.g);if(wet){const w=V(wet);p.connect(w);w.connect(cur.w)}};
const env=(g,t,a,p,d)=>{g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(p,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d)};
// pts: [seconds, pitch] pairs, so a note can slide like a voice or a beak
const osc=(type,t,pts,end)=>{const o=A.createOscillator();o.type=type;pts.forEach(([u,f],i)=>i?o.frequency.exponentialRampToValueAtTime(f,t+u):o.frequency.setValueAtTime(f,t+u));o.start(t);o.stop(t+end);return o};
const note=(t,pts,v,{a=.012,d=.2,pan=0,wet=0,type='sine',vib=0,vr=6}={})=>{const o=osc(type,t,pts,a+d+.05),g=V();if(vib){const l=A.createOscillator(),k=V(vib);l.frequency.value=vr;l.connect(k).connect(o.frequency);l.start(t);l.stop(t+a+d)}env(g,t,a,v,d);o.connect(g);to(g,pan,wet)};
const puff=(t,type,f,q,v,a,d,{pan=0,wet=0,f2=0}={})=>{const s=A.createBufferSource(),b=F(type,f,q),g=V();s.buffer=noise;if(f2){b.frequency.setValueAtTime(f,t);b.frequency.exponentialRampToValueAtTime(f2,t+a+d)}env(g,t,a,v,d);s.connect(b).connect(g);to(g,pan,wet);s.start(t,Math.random()*3,a+d+.1)};
const bell=(t,f,v,d,{pan=0,wet=.4,parts=[[1,1,1],[2.76,.45,.5],[5.4,.22,.3],[8.9,.1,.18]]}={})=>{for(const[m,k,l]of parts)note(t,[[0,f*m]],v*k,{a:.002,d:d*l,pan,wet})};
const BIG=[[.5,.7,1.1],[1,1,1],[1.19,.6,.8],[1.5,.4,.7],[2,.55,.6],[2.74,.3,.4],[4.1,.16,.25]];
// a throat: a buzz shaped by three resonances
const voice=(t,pts,v,{d=.4,a=.03,pan=0,wet=.25,form=[850,1500,3100],q=7,vib=0,vr=6,air=.12}={})=>{const o=osc('sawtooth',t,pts,a+d+.05),g=V();if(vib){const l=A.createOscillator(),k=V(vib);l.frequency.value=vr;l.connect(k).connect(o.frequency);l.start(t);l.stop(t+a+d)}const s=A.createBufferSource();s.buffer=noise;const sg=V(air);s.connect(sg);s.start(t,Math.random()*3,a+d+.1);form.forEach((f,i)=>{const b=F('bandpass',f,q),k=V([1,.55,.22][i]);o.connect(b);sg.connect(b);b.connect(k).connect(g)});env(g,t,a,v*2.2,d);to(g,pan,wet)};
// a plucked string, worked out once for each pitch
const pluck=(t,m,v,{pan=0,wet=.2,d=2.2,soft=.5}={})=>{let b=strings[m+soft];if(!b){const R=A.sampleRate,N=R/hz(m),L=R*2.4|0,n=N|0,fr=N-n;b=A.createBuffer(1,L,R);const x=b.getChannelData(0);let l=0;for(let i=0;i<n+1;i++){l+=((Math.random()*2-1)-l)*soft;x[i]=l}for(let i=n+1;i<L;i++){const p=x[i-n]*(1-fr)+x[i-n-1]*fr,q=x[i-n+1>i-1?i-1:i-n+1]*(1-fr)+x[i-n]*fr;x[i]=.9965*(.5*p+.5*q)}strings[m+soft]=b}const s=A.createBufferSource(),g=V();s.buffer=b;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0005,t+d);s.connect(g);to(g,pan,wet);s.start(t,0,d+.05)};
const bed=(type,f,q,v,{lfo=0,depth=0,sweep=0,a=.25,pan=0}={})=>{const b=F(type,f,q),g=V();g.gain.setTargetAtTime(v,now(),a);const s=loop();s.connect(b).connect(g);to(g,pan);cur.stop.push(s);if(lfo){const o=A.createOscillator();o.frequency.value=lfo;o.start();cur.stop.push(o);if(depth){const k=V(v*depth);o.connect(k).connect(g.gain)}if(sweep){const k=V(sweep);o.connect(k).connect(b.frequency)}}};

/* ---- the animals, people and things ---- */
const Z={
 bird(p=r(-.9,.9)){const t=now()+.03,f=r(2300,3700),n=3+Math.random()*5|0,k=pick(['up','down','trill']);for(let i=0;i<n;i++){const u=t+i*(k==='trill'?.062:r(.11,.17)),a=f*r(.88,1.18);note(u,[[0,a],[.03,a*(k==='down'?1.25:.86)],[.075,a*(k==='down'?.8:1.2)]],r(.05,.1),{a:.008,d:.075,pan:p,wet:.5})}},
 blackbird(p=r(-.7,.7)){const t=now()+.03,s=pick([[0,4,7,5],[7,5,9,2],[0,7,4,9,5],[5,2,0]]);let u=t;for(const x of s){const f=hz(86+x),d=r(.13,.27);note(u,[[0,f*.96],[.04,f],[d*.7,f*r(.97,1.05)],[d,f*.93]],.1,{a:.02,d,pan:p,wet:.8});u+=d+r(.02,.09)}for(let i=0;i<5;i++)note(u+i*.045,[[0,r(3200,5200)],[.03,r(2800,5600)]],.035,{a:.004,d:.03,pan:p,wet:.6})},
 swallow(p=r(-.9,.9)){const t=now()+.03;for(let i=0;i<8;i++)note(t+i*r(.05,.075),[[0,r(3600,5600)],[.03,r(4200,6600)]],r(.025,.05),{a:.004,d:.035,pan:p+i*.05,wet:.3})},
 cuckoo(p=.55,n=3){const t=now()+.05;for(let i=0;i<n;i++){note(t+i*1.25,[[0,hz(78)*.97],[.05,hz(78)]],.15,{a:.03,d:.24,pan:p,wet:1});note(t+i*1.25+.33,[[0,hz(74)],[.3,hz(74)*.985]],.15,{a:.03,d:.36,pan:p,wet:1})}},
 dove(p=.5){const t=now()+.05;[[0,.24],[.36,.55],[1.02,.3]].forEach(([u,d])=>note(t+u,[[0,430],[d*.4,510],[d,440]],.11,{a:.05,d,pan:p,wet:.5,vib:9,vr:17}))},
 gull(p=r(-.8,.8),n=3+Math.random()*3|0){const t=now()+.03;for(let i=0;i<n;i++){const f=r(980,1180)*(1-i*.02),u=t+i*r(.3,.36);voice(u,[[0,f*.72],[.06,f*1.18],[.16,f*1.05],[.3,f*.62]],.2,{a:.02,d:.3,pan:p,wet:.5,form:[1500,2700,4200],q:3.2,air:.05})}},
 cheep(){Z.bird()},
 crickets(){const t=now()+.02,p=r(-.9,.9),f=r(4100,4700);for(let k=0;k<3;k++)for(let i=0;i<4;i++)note(t+k*.34+i*.036,[[0,f]],.032,{a:.005,d:.026,pan:p,type:'triangle'})},
 crackle(){puff(now()+.01,'bandpass',r(1200,4200),1.6,r(.12,.55),.001,r(.012,.05),{pan:r(-.2,.3),wet:.1})},
 woodpecker(p=.7){const t=now()+.05;for(let i=0;i<17;i++){const u=t+i*.052;note(u,[[0,950],[.02,620]],.2*(1-i*.035),{a:.001,d:.03,pan:p,wet:.9,type:'triangle'});puff(u,'bandpass',1700,2,.24*(1-i*.035),.001,.018,{pan:p,wet:.8})}},
 crow(p=r(-.7,.7),n=3){const t=now()+.05;for(let i=0;i<n;i++)voice(t+i*.46,[[0,440],[.07,520],[.26,390]],.17,{a:.02,d:.25,pan:p,wet:.9,form:[1150,1750,2900],q:3,air:1.1,vib:55,vr:62})},
 stag(){const t=now()+.05;voice(t,[[0,105],[.35,215],[1.1,235],[1.9,150]],.3,{a:.12,d:1.9,pan:.25,wet:1,form:[420,850,2100],q:4,vib:7,vr:21,air:.5});[2.15,2.5,2.8].forEach(u=>voice(t+u,[[0,170],[.2,115]],.2,{a:.02,d:.22,pan:.25,wet:.9,form:[400,800,1900],q:4,air:.7}))},
 honk(p=0){const t=now()+.02;for(let i=0;i<5;i++){const u=t+i*r(.2,.42),f=r(330,440),q=p+r(-.25,.25);voice(u,[[0,f],[.06,f*1.05],[.09,f*1.45],[.2,f*1.32]],r(.1,.19),{a:.012,d:.2,pan:q,wet:.7,form:[780,1350,2600],q:4,air:.25})}},
 owl(p=-.6){const t=now()+.05;[[0,.3],[.5,.14],[.74,.14],[1,.7]].forEach(([u,d])=>note(t+u,[[0,340],[d*.4,372],[d,338]],.2,{a:.05,d,pan:p,wet:1,vib:5,vr:9}))},
 howl(p=-.7){const t=now()+.05;for(const[u,k,q]of[[0,1,p],[1.1,1.19,p+.5]])voice(t+u,[[0,240*k],[.6,470*k],[1.7,500*k],[2.8,330*k]],.17,{a:.35,d:2.8,pan:q,wet:1.4,form:[520,1050,2500],q:5,vib:6,vr:5,air:.12})},
 bats(p=0,k=1){const t=now()+.01;for(let i=0;i<26*k;i++){const u=t+Math.random()*1.9,q=r(-1,1);note(u,[[0,r(6200,9200)],[.03,r(3800,5200)]],r(.03,.075),{a:.002,d:.03,pan:q,wet:.35});if(i%2)puff(u,'bandpass',r(260,620),1.2,.34,.015,.05,{pan:q})}},
 bark(p=0){const t=now()+.02;for(const u of[0,.27])voice(t+u,[[0,300],[.04,520],[.13,240]],.34,{a:.008,d:.13,pan:p,wet:.55,form:[620,1250,2600],q:2.4,air:1})},
 // children and grown-ups
 whoop(p=0,i=0){const t=now()+.02,f=[520,610,470][i%3];voice(t,[[0,f],[.22,f*1.75],[.5,f*1.55],[.62,f*1.1]],.16,{a:.05,d:.6,pan:p,wet:.5,form:[950,1750,3300],vib:10,vr:7})},
 laugh(p=0,k=0,h=0){const t=now()+.02,f=(k%2?330:250)*(h||1);for(let i=0;i<6;i++)voice(t+i*.145,[[0,f*(1.25-i*.05)],[.09,f*(1-i*.04)]],.15*(1-i*.1),{a:.012,d:.085,pan:p,wet:.4,form:[780,1450,2900],q:5,air:.7})},
 giggle(p=0){Z.laugh(p,1,1.75);soon(260,()=>Z.laugh(p-.15,0,2.4))},
 cheer(){const t=now()+.05;puff(t,'bandpass',1150,.7,.5,.35,2.6,{wet:.5});puff(t,'bandpass',2300,.9,.22,.3,2.2,{wet:.5});for(let i=0;i<20;i++){const f=r(210,560);voice(t+r(0,.9),[[0,f],[.3,f*r(1.2,1.6)],[1.2,f*r(.85,1.1)]],.045,{a:.12,d:r(.7,1.5),pan:r(-.8,.8),wet:.6,form:[800,1350,2900],vib:6})}},
 // things
 burner(p=0,k=1){const t=now()+.01;puff(t,'lowpass',620,.5,.62*Math.sqrt(k),.09,1.65,{pan:p,wet:.5});puff(t,'bandpass',1500,.6,.3*Math.sqrt(k),.05,1.45,{pan:p,wet:.4})},
 flutter(p=0){const t=now()+.01;for(let i=0;i<15;i++)puff(t+i*.047+r(0,.008),'bandpass',r(500,900),1.3,.6*Math.sin(Math.PI*(i+1)/16),.006,.036,{pan:p,wet:.1})},
 breach(p=0){const t=now()+.01;puff(t,'lowpass',300,.6,.9,.12,1.1,{pan:p,wet:.6,f2:1500});puff(t+.35,'bandpass',1300,.8,.5,.02,.8,{pan:p,wet:.7});note(t+.2,[[0,160],[.8,330],[1.6,250],[2.6,120]],.26,{a:.2,d:2.5,pan:p,wet:1.6,vib:4,vr:4});note(t+.2,[[0,320],[.8,665],[1.6,500],[2.6,240]],.08,{a:.2,d:2.2,pan:p,wet:1.6})},
 whalesong(p=.2){const t=now()+.05,k=pick([[[0,220],[1.1,470],[1.9,330]],[[0,520],[.8,260],[2,300]],[[0,180],[.5,240],[1.5,700]]]);note(t,k,.17,{a:.25,d:2.1,pan:p,wet:2,vib:5,vr:5});note(t,k.map(([u,f])=>[u,f*2.01]),.045,{a:.3,d:1.9,pan:p,wet:2})},
 crash(p=0){const t=now()+.01;puff(t,'lowpass',210,.6,1.3,.008,1.1,{pan:p,wet:.6});puff(t,'lowpass',2600,.4,.8,.015,1.7,{pan:p,wet:.6,f2:500});puff(t+.2,'highpass',2600,.5,.3,.2,1.9,{pan:p,wet:.4})},
 hit(p=0){const t=now()+.005;note(t,[[0,390],[.05,235],[.16,205]],.5,{a:.002,d:.15,pan:p,wet:.25});puff(t,'bandpass',1500,1,.35,.001,.03,{pan:p});puff(t+.05,'bandpass',1700,.7,.34,.02,.3,{pan:p,wet:.2,f2:700})},
 strum(p=-.2,k=0){const t=now()+.01,C=[[50,57,62,66],[45,57,61,64],[47,54,62,66],[43,55,59,67]][(k>>1)%4],M=[[74,73,69],[73,71,69],[71,74,78],[79,78,74]][(k>>1)%4];C.forEach((m,i)=>pluck(t+i*.02,m,.34,{pan:p}));[.42,.63,.85].forEach((u,i)=>pluck(t+u,C[1+i%3]+12*(i%2),.17,{pan:p}));[.85,1.06,1.27].forEach((u,i)=>k%2&&pluck(t+u,M[i],.26,{pan:p,wet:.4}));pluck(t+1.06,C[0]+12,.16,{pan:p})},
 murmur(p=0){const t=now()+.01;puff(t,'bandpass',620,.8,.75,1.1,2,{pan:p,wet:.4,f2:1500});for(let i=0;i<24;i++)note(t+r(0,2.4),[[0,r(3000,5200)],[.05,r(2400,5600)]],r(.012,.03),{a:.006,d:.06,pan:p+r(-.4,.4),wet:.3})},
 thunder(p=0,k=1){const t=now()+r(.12,.4);puff(t,'highpass',1300,.5,.5*k,.002,.22,{pan:p,wet:.8});puff(t,'lowpass',420,.5,1.5*k,.01,.9,{pan:p,wet:.7});for(let i=0;i<6;i++)puff(t+.25+i*r(.28,.5),'lowpass',r(90,170),.7,r(.9,1.8)*k*(1-i*.12),.09,r(.7,1.3),{pan:p+r(-.4,.4),wet:.4})},
 sled(p=0){const t=now()+.01;puff(t,'bandpass',900,.7,.62,.5,2.5,{pan:p,wet:.2,f2:380});puff(t,'highpass',3000,.6,.22,.4,2.4,{pan:p+.2});Z.whoop(p+.1,1);soon(2500,()=>Z.laugh(.1,1,1.8));for(let i=0;i<14;i++)Z.jingle(.28,t+i*.19,p+i*.05)},
 jingle(v=.4,t=now()+.01,p=0){for(const f of[5230,6470,7560,8900])note(t+r(0,.012),[[0,f*r(.985,1.015)]],.05*v*2,{a:.001,d:r(.07,.16),pan:p,wet:.25});puff(t,'highpass',7000,.7,.1*v,.001,.04,{pan:p})},
 step(p=0){const t=now()+.01;for(let i=0;i<5;i++)puff(t+i*.022+r(0,.01),'bandpass',r(900,2300),1.1,r(.12,.26),.004,.045,{pan:p})},
 skate(p=0){const t=now()+.01;puff(t,'bandpass',2600,2.2,.5,.07,.34,{pan:p,wet:.3,f2:4300});puff(t,'highpass',6000,.6,.11,.05,.28,{pan:p})},
 spin(p=0){const t=now()+.01;for(let i=0;i<7;i++)puff(t+i*.21,'bandpass',3400,2.4,.26,.05,.13,{pan:p+(i%2?.12:-.12),wet:.3})},
 sparkler(p=0){const t=now()+.01;for(let i=0;i<7;i++)puff(t+r(0,.4),'highpass',r(4200,7500),1,r(.06,.17),.001,.02,{pan:p})},
 burst(p=0){const t=now()+r(.16,.32);puff(t,'lowpass',190,.6,1.5,.004,.75,{pan:p,wet:.8});puff(t,'lowpass',1200,.4,.6,.002,.2,{pan:p,wet:.6});for(let i=0;i<20;i++)puff(t+.3+r(0,1)**1.4*1.3,'bandpass',r(2400,6500),1.4,r(.05,.2),.001,r(.015,.04),{pan:p+r(-.25,.25),wet:.3})},
 rocket(p=r(-.5,.5)){note(now()+.02,[[0,620],[.8,1900]],.05,{a:.1,d:.8,pan:p,wet:.6,vib:26,vr:19})},
 pat(){puff(now()+r(0,.08),'bandpass',r(700,1700),2.2,r(.08,.26),.001,.03,{pan:r(.05,.5)})},
 creak(){const t=now()+.02;for(let i=0;i<22;i++)note(t+i*(.05-.0012*i),[[0,190+i*5],[.015,130]],.09,{a:.002,d:.022,type:'sawtooth',pan:.6,wet:.5})}};
// a small tune: [step in sixteenths, note] pairs
const tune=(N,step,play,wait=.12)=>{const t=now()+wait;for(const[s,m]of N)play(t+s*step,m)};
const box=v=>(t,m)=>bell(t,hz(m),v,1.5,{wet:.6,pan:r(-.15,.15)}),every=(s,f)=>{const c=cur;let next=now()+s;c.jobs.push(()=>{if(now()>=next){next=now()+s;f()}})};
const LOVE=[[0,78],[0,62],[2,81],[3,86],[4,69],[6,85],[7,83],[8,81],[8,61],[10,78],[12,76],[12,69],[14,73],[16,74],[16,59],[18,78],[19,83],[20,66],[22,81],[23,78],[24,79],[24,55],[26,83],[28,81],[28,62],[30,78]];
const JB=[[0,78],[2,78],[4,78],[8,78],[10,78],[12,78],[16,78],[18,81],[20,74],[23,76],[24,78],[32,79],[34,79],[36,79],[39,79],[40,79],[42,78],[44,78],[47,78],[48,81],[50,81],[52,79],[54,76],[56,74]],JBB=[[0,62],[8,62],[16,62],[24,62],[32,55],[40,62],[48,57],[56,62]];
const AULD=[[0,69],[4,74],[10,73],[12,74],[16,78],[20,76],[26,74],[28,76],[32,78],[36,74],[42,74],[44,78],[48,81],[52,83]];

// for each scene: sea, piano, the sound it opens with, and what may be heard now and then [name, chance each .3 s]
const SC=[
 {sea:.3,piano:.3,open(){bed('bandpass',500,.6,.05,{lfo:.09,depth:.6});[0,140,330,600,900].forEach(d=>soon(d,()=>Z.bird()));soon(1500,()=>Z.blackbird())},life:[['bird',.3],['blackbird',.07],['swallow',.09]]},
 {sea:.26,piano:0,open(){const go=()=>tune(LOVE,.165,box(.17));go();every(6.2,go);soon(900,()=>Z.dove())},life:[['dove',.035],['bird',.05]]},
 {sea:.4,piano:.3,open(){bed('bandpass',640,.8,.2,{lfo:.23,depth:.6,sweep:220});Z.flutter(-.4);Z.whoop(-.3,1);soon(700,()=>Z.cuckoo(.6,2))},life:[['cuckoo',.018],['swallow',.05]]},
 {sea:.62,piano:.22,open(){Z.whalesong(.1);soon(300,()=>Z.gull(-.5,2))},life:[['gull',.03],['whalesong',.035]]},
 {sea:.6,piano:.12,open(){Z.gull(.4,4);Z.laugh(-.1,1);bed('bandpass',900,.7,.035,{lfo:.3,depth:.6});soon(500,()=>Z.whoop(.2,0))},life:[['gull',.09],['laugh',.035],['whoop',.02]]},
 {sea:.2,piano:0,open(){bed('lowpass',330,.6,.2,{lfo:3.1,depth:.25});for(let i=0;i<8;i++)soon(i*60,Z.crackle)},life:[['crackle',.95],['crackle',.8],['crackle',.55],['crickets',.5],['crickets',.35],['laugh',.012]]},
 {sea:.2,piano:.3,open(){bed('bandpass',380,1,.24,{lfo:.12,depth:.5,sweep:120});Z.woodpecker(.7);soon(1300,()=>Z.crow(-.6))},life:[['crow',.03],['woodpecker',.025],['bird',.03]]},
 {sea:.8,piano:.1,open(){bed('highpass',1900,.4,.26);bed('bandpass',850,.6,.16);bed('bandpass',470,2.2,.3,{lfo:.17,depth:.6,sweep:170});Z.thunder(.1,1)},life:[['pat',.95],['pat',.9],['pat',.8],['pat',.6]]},
 {sea:.22,piano:0,open(){bed('bandpass',560,9,.75,{lfo:.13,depth:.6,sweep:230});const c=cur;for(const[m,v]of[[47,.055],[53,.04],[59,.022]]){const o=A.createOscillator(),g=V(),f=F('lowpass',420);o.type='sawtooth';o.frequency.value=hz(m);g.gain.setTargetAtTime(v,now()+.2,1.2);o.connect(f).connect(g);to(g,0,.5);o.start();c.stop.push(o)}Z.howl();const go=()=>tune([[0,83],[2,78],[4,82],[6,77],[8,81],[10,76],[12,80],[14,77]],.21,box(.07));soon(3000,go);every(7.5,go)},life:[['owl',.045],['creak',.03],['howl',.012]]},
 {sea:.1,piano:.3,open(){bed('bandpass',1500,.5,.09,{lfo:.08,depth:.6,sweep:500})},life:[['bird',.012]]},
 {sea:0,piano:0,open(){bed('bandpass',1300,.5,.035);const go=()=>{tune(JB,.142,box(.17));tune(JBB,.142,(t,m)=>pluck(t,m,.2,{wet:.4}));for(let i=0;i<32;i++)Z.jingle(i%2?.3:.55,now()+.12+i*.284,.25)};go();every(10.6,go)},life:[['laugh',.02],['whoop',.012]]},
 {sea:.05,piano:0,open(){Z.cheer();const strike=()=>bell(now()+.05,hz(50),.26,3.6,{parts:BIG,wet:1,pan:-.35});strike();every(2.6,strike);soon(2600,()=>tune(AULD,.17,box(.11)));every(13,()=>tune(AULD,.17,box(.11)))},life:[['rocket',.16],['cheer',.012],['laugh',.02],['whoop',.03]]}];
const soon=(ms,f)=>{const c=cur;setTimeout(()=>{if(c===cur&&ok())f()},ms)},ok=()=>A&&!document.hidden&&A.state==='running';
function drop(tc=.09){if(!cur)return;const c=cur;cur=null;c.g.gain.setTargetAtTime(0,now(),tc);c.w.gain.setTargetAtTime(0,now(),tc*5);setTimeout(()=>{for(const s of c.stop)try{s.stop()}catch{}c.g.disconnect();c.w.disconnect()},tc*12000+400)}
export function scene(k){if(!A)return;drop();const S=SC[k];cur={g:V(0),w:V(0),stop:[],jobs:[]};cur.g.connect(lid);cur.w.connect(room);cur.g.gain.setTargetAtTime(1,now(),.05);cur.w.gain.setTargetAtTime(.5,now(),.05);
 G.sea.gain.setTargetAtTime(S.sea,now(),.3);pianoTo=S.piano;if(on)pset(pianoTo,.5);clearInterval(timer);const c=cur;
 // the eyes are still shut here; the new sound begins as they open
 setTimeout(()=>{if(c!==cur)return;S.open();timer=setInterval(()=>{if(!ok()||c!==cur)return;for(const j of c.jobs)j();if(!muted)for(const[n,p]of S.life)if(Math.random()<p)Z[n]()},300)},110)}
export function event(n,p,k){if(cur&&ok()&&!muted&&Z[n])Z[n](p,k)}
export function eyelid(closed){if(A)lid.frequency.setTargetAtTime(closed?300:18000,now(),closed?.03:.16)}
export function quiet(v){if(!A)return;clearInterval(timer);drop(v===2?.1:.5);G.sea.gain.setTargetAtTime(v===2?.05:.2,now(),.8);if(v===1&&on)pset(.3,1)}
export function mute(v){muted=v;if(A)out.gain.setTargetAtTime(v?0:1,now(),.06)}
// "it worked": two rising notes, past the eyelid filter, so they are clear even while the lids are down
export function yes(){if(!A||muted)return;[[659.3,0],[987.8,.11]].forEach(([f,d])=>{const o=A.createOscillator(),g=A.createGain(),t=now()+d;o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.16,t+.012);g.gain.exponentialRampToValueAtTime(.0005,t+.55);o.connect(g).connect(out);o.start(t);o.stop(t+.6)})}
export const ctx=()=>A;
document.addEventListener('visibilitychange',()=>{if(!A)return;if(document.hidden){A.suspend();el?.pause()}else{A.resume();if(on)el.play().catch(()=>{})}});
// after a call or Siri, a phone only lets sound back in on a touch
addEventListener('pointerup',()=>{if(A&&A.state!=='running'&&!document.hidden){A.resume();if(on)el.play().catch(()=>{})}});
