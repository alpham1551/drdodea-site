// A round is written fresh every time by compose(): the first two moves are fixed (one press, one hold), everything after them is drawn by lot.
import{POSES,flat,flip}from'./dancer.js';
// The songs. T = the time of every beat a press may fall on, measured at the note attacks. cut = where the file starts, end = when the round is over,
// first = the beat of the first press, hold = how many beats a hold lasts, last = the beat of the final hold, quick = how many pairs of quick presses. Words are in words.js, under the same id.
const grid=(...t)=>t;
export const SONGS=[
 {id:'sugarPlum',file:'music/sugar-plum.mp3',cut:7.80,end:46.6,first:4,hold:3,last:66,quick:14,T:grid(7.97,8.54,9.09,9.63,10.17,10.71,11.25,11.78,12.33,12.86,13.41,13.94,14.49,15.00,15.54,16.06,16.60,17.14,17.67,18.22,18.78,19.30,19.84,20.40,20.94,21.45,22.01,22.52,23.05,23.58,24.14,24.65,25.18,25.72,26.27,26.80,27.34,27.87,28.43,28.97,29.52,30.09,30.65,31.19,31.75,32.28,32.83,33.36,33.88,34.41,34.94,35.46,35.98,36.52,37.06,37.60,38.15,38.68,39.20,39.74,40.29,40.82,41.36,41.92,42.47,43.03,43.57,44.10,44.63,45.18,45.72)},
 {id:'swanLake',file:'music/swan-lake.mp3',cut:0,end:41,first:3,hold:3,last:67,quick:14,T:grid(0.63,1.19,1.74,2.30,2.85,3.41,3.96,4.52,5.08,5.63,6.19,6.74,7.30,7.85,8.41,8.96,9.51,10.07,10.63,11.19,11.75,12.31,12.87,13.43,13.99,14.55,15.11,15.67,16.22,16.78,17.33,17.87,18.42,18.97,19.53,20.08,20.63,21.18,21.73,22.29,22.85,23.41,23.96,24.52,25.07,25.63,26.18,26.73,27.29,27.84,28.39,28.95,29.51,30.07,30.62,31.18,31.74,32.30,32.86,33.42,33.97,34.53,35.08,35.63,36.18,36.73,37.28,37.83,38.38,38.94,39.49,40.05,40.61)},
 {id:'russianDance',file:'music/russian-dance.mp3',cut:0,end:36.9,first:7,hold:4,last:83,quick:8,T:grid(0.30,0.71,1.13,1.54,1.95,2.36,2.76,3.17,3.58,3.99,4.40,4.81,5.22,5.63,6.04,6.46,6.87,7.28,7.69,8.10,8.51,8.92,9.33,9.74,10.15,10.56,10.98,11.39,11.80,12.21,12.62,13.03,13.44,13.85,14.25,14.66,15.07,15.48,15.89,16.30,16.71,17.12,17.54,17.95,18.36,18.77,19.18,19.60,20.01,20.42,20.83,21.24,21.65,22.06,22.47,22.88,23.29,23.69,24.11,24.52,24.94,25.36,25.78,26.19,26.61,27.03,27.44,27.85,28.26,28.66,29.06,29.46,29.86,30.26,30.66,31.06,31.46,31.86,32.25,32.65,33.05,33.45,33.85,34.25,34.65,35.05,35.46,35.87,36.28)}];
export let CUT,END,BEATS,CHART,KEYSET,bodyAt,xAt;
// every step: gather (the way in), hit (the accent on the beat), grow (the way it keeps moving)
// a leap is carried by the hips: they rise from standing height and come back down as the legs close under her
export function leap(u,q=()=>1){for(let i=0;i<CHART.length;i++){const c=CHART[i];if(!c.jump||u<c.t+.03)continue;const d=Math.min(.86,(CHART[i+1].t-c.t)*.94),p=(u-c.t-.03)/d,s=v=>{v=Math.min(1,v);return v*v*(3-2*v)};if(p<1)return{air:c.jump*4*p*(1-p)*q(i),fly:s(p/.2)*s((1-p)/.2)*q(i)}}return{air:0,fly:null}}
const S={
 bourree:['releve1','bourree','bourree2',{run:1}],tendu:['coupe','tendu','tendu2'],plie:['echappe','plie','plie2'],passe:['gather','passe1','passe2'],
 arabesque:['coupe','arabesque','arabesque2'],attitude:['passe1','attitude','attitude2'],pirouette:['fourth','pirouette','pirouette2',{spin:1}],
 developpe:['passe1','developpe','developpe2'],releve:['gather','releve1','releve2'],echappe:['gather','echappe','echappe2'],battement:['coupe','battement','battement2'],
 pasdechat:['gather','pasdechat','pasdechat2',{jump:140}],grandjete:['lunge','grandjete','grandjete2',{jump:165}],fouette:['gather','fouette','pirouette',{spin:1,late:1}],
 chaines:['releve1','releve1','releve1',{spin:1}],finale:['fourth','finale','finale2']};
const P=(n,side)=>flat(side<0?flip(POSES[n]):POSES[n]);
// ---- writing a round. Which steps each control can ask for: slow = there is time to finish them, quick = two of them share the time of one
const SLOW={W:['bourree','passe','releve','echappe'],A:['tendu','arabesque','attitude','developpe','battement'],S:['plie'],D:['pirouette','pasdechat','grandjete','fouette']},
 QUICK={W:['releve','echappe','passe'],A:['tendu','attitude','battement'],S:['plie'],D:['chaines','pasdechat']},HOLDS=['arabesque','attitude','developpe'],TRAVEL={bourree:1,pasdechat:.8,grandjete:1.5,chaines:.9};
export function compose(song,rnd=Math.random){const{T,first,hold,last}=song,pick=a=>a[Math.floor(rnd()*a.length)],mix=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
 // 1. the rhythm, in blocks of two beats: one slow press, two quick ones, or a long hold. Never more than three quick pairs together (never two in the fast song)
 const span=hold+2-hold%2,from=first+6+span,n=(last-from)/2-span,run=song.quick>10?3:1;let R;
 do{R=mix([...Array(song.quick).fill('q'),...Array(n-song.quick).fill('s'),'h','h'])}while(R.join('').includes('q'.repeat(run+1))||/^h|h.{0,3}h|h.{0,3}$/.test(R.join('')));
 const N=[[first,'W','releve'],[first+4,'A','arabesque',first+4+hold]];let at=from;
 for(const r of R){if(r==='q'){N.push([at,0,'q']);N.push([at+1,0,'q']);at+=2}else if(r==='h'){N.push([at,'A','h',at+hold]);at+=span}else{N.push([at,0,'s']);at+=2}}
 N.push([last,pick('WWA'),'end',last+hold]);
 // 2. the moves: no arrow three times in a row (except a row of fouettés), no step twice in a row, a jump or a turn likes a plié before it
 const used={W:0,A:0,S:0,D:0};let whip=0;
 N.forEach((c,i)=>{const p=N[i-1],q=N[i-2];if(i<2)return;if(c[2]==='h'){c[2]=pick(HOLDS.filter(s=>s!==p[2]));whip=0;return}if(c[2]==='end'){c[2]=c[1]==='W'?'finale':pick(HOLDS.filter(s=>s!==p[2]));return}
  const slow=c[2]==='s',next=N[i+1];if(whip&&slow){whip--;c[1]='D';c[2]='fouette';return}whip=0;
  const W=Object.entries(slow?SLOW:QUICK).map(([k,L])=>{const O=L.filter(s=>s!==p[2]&&!(s==='fouette'&&p[1]==='D'));let w=O.length&&!(p[1]===k&&q[1]===k)&&!(next[1]===k&&p[1]===k)?1/(1+used[k]*.35):0;if(k===p[1])w*=.35;if(k==='D'&&p[1]==='S')w*=3;if(k==='S'&&slow)w*=.45;return[k,w,O]}),sum=W.reduce((s,w)=>s+w[1],0);let u=rnd()*sum,w=W.find(w=>(u-=w[1])<0&&w[1])||W.find(w=>w[1]);
  c[1]=w[0];c[2]=pick(w[2]);used[w[0]]++;if(c[2]==='fouette'&&next[2]==='s')whip=N[i+2]?.[2]==='s'&&rnd()<.5?2:1});
 // 3. where she dances: travelling steps cross the stage towards the emptier side, the others stay close; she faces the way she goes
 let x=-140,side=1;CHART=N.map(([b,k,s,to],i)=>{const D=(i<N.length-1?T[N[i+1][0]]:song.end)-T[b];if(i===0){x=-120}else if(i===1){x=-50}else if(i===N.length-1){x=0;side=1}else if(TRAVEL[s]){const d=x>60?-1:x<-60?1:rnd()<.5?-1:1;side=d;x=Math.max(-150,Math.min(150,x+d*Math.min(240,D*150*TRAVEL[s]*(.85+.3*rnd()))))}else{x=Math.max(-150,Math.min(150,x+(rnd()-.5)*90));if(s!=='fouette'&&rnd()<.35)side=-side}
  return{t:T[b],k,step:s,name:WORDS.steps[s],x:Math.round(x),side,to:to&&T[to],...S[s][3]}});
 CUT=song.cut;END=song.end;BEATS=T.filter((_,i)=>(i-first)%2===0);
 // one key list for the whole solo; between two keys the body is always on its way
 const K=[{t:CUT-3,v:P('ready',1),x:-150},{t:CHART[0].t-1.07,v:P('rest2',1),x:-150}];CHART.forEach((c,j)=>{const[g,h,w]=S[c.step],n=CHART[j+1],stop=n?n.t:END,D=stop-c.t;
  K.push({t:c.t,v:P(g,c.side),x:null});K.push({t:c.t+(c.k==='A'?Math.min(.36,D*.5):Math.min(.24,D*.42)),v:P(h,c.side),x:c.run||c.jump||c.spin?null:c.x});
  if(c.jump&&D>.75){K.push({t:c.t+Math.min(.5,D*.47),v:P(w,c.side),x:null});K.push({t:c.t+Math.min(.86,D*.82),v:P('landing',c.side),x:c.x});return}
  const gt=c.to?c.to-.05:stop-Math.min(.5,D*.46);if(gt-c.t>.3)K.push({t:gt,v:P(w,c.side),x:c.x});else K.at(-1).x??=c.x});
 K.push({t:END+1,v:P(S[CHART.at(-1).step][2],CHART.at(-1).side),x:0});KEYSET=K;bodyAt=track(K,k=>k.v);xAt=track(K,k=>k.x);return CHART}
function track(K,get){const I=K.filter(k=>get(k)!=null),t=I.map(k=>k.t),v=I.map(k=>[].concat(get(k))),n=I.length,s=v.map((a,i)=>a.map((q,c)=>{if(!i||i===n-1)return 0;const h0=t[i]-t[i-1],h1=t[i+1]-t[i],d0=(q-v[i-1][c])/h0,d1=(v[i+1][c]-q)/h1;return d0*d1<=0?0:3*(h0+h1)/((2*h1+h0)/d0+(h1+2*h0)/d1)}));
 return u=>{let i=0;while(i<n-2&&u>=t[i+1])i++;const h=t[i+1]-t[i],w=Math.min(1,Math.max(0,(u-t[i])/h)),a=w*w,b=a*w;return v[i].map((q,c)=>(2*b-3*a+1)*q+(b-2*a+w)*h*s[i][c]+(3*a-2*b)*v[i+1][c]+(b-a)*h*s[i+1][c])}}
// Explanations; their words are in words.js, under the same step. Arrows: [body part, where the note sits (sideways, height) in figure units, height on a phone (null = left out)].
export const MOVES=[
 {p:'plie',step:'plie',a:[['kneeL',300,330,null],['hipR',-300,470,650],['heelR',-290,60]]},
 {p:'tendu',step:'tendu',a:[['toeL',330,200,390],['kneeL',320,400,null],['heelR',-270,170]]},
 {p:'releve2',step:'releve',a:[['calfL',290,300],['ankleR',-290,190],['toeL',290,90,60]]},
 {p:'passe2',step:'passe',a:[['kneeL',330,520,610],['toeL',310,190],['back',-290,560]]},
 {p:'arabesque2',step:'arabesque',a:[['chest',-250,930],['hipR',270,430,330],['toeL',-330,420]]},
 {p:'pasdechat',step:'pasdechat',air:90,a:[['kneeL',330,520,125],['toeR',-290,110],['chest',-300,560]]},
 {p:'pirouette',step:'pirouette',a:[['head',290,900],['kneeL',330,300,190],['toeR',-280,120]]},
 {p:'grandjete',step:'grandjete',air:330,a:[['toeL',250,190],['hipL',-200,190],['chest',-270,800]]},
 {p:'developpe2',step:'developpe',a:[['hipL',300,330],['thighL',-300,470],['kneeR',-280,220]]},
 {p:'fouette',step:'fouette',a:[['toeL',290,300],['heelR',-280,150],['handR',-290,860]]}].map(m=>({...m,name:WORDS.steps[m.step],text:WORDS.moves[m.step].text,a:m.a.map(([part,...at],i)=>[part,WORDS.moves[m.step].notes[i],...at])}));
export const PERFECT=.075,WINDOW=.21;
// 70 % timing, 15 % holds, 15 % consistency. A wrong key counts as a miss.
export function grade(R,stray){const v=e=>e==null?0:Math.abs(e)<=.03?1:Math.max(.15,1-(Math.abs(e)-.03)/.15*.85),n=R.length,T=R.reduce((s,r)=>s+v(r.err),0)/n,H=R.filter(r=>r.hold!=null),h=H.reduce((s,r)=>s+r.hold,0)/H.length,hit=R.filter(r=>r.err!=null),miss=1-hit.length/n,mean=hit.reduce((s,r)=>s+r.err,0)/(hit.length||1),sd=Math.sqrt(hit.reduce((s,r)=>s+(r.err-mean)**2,0)/(hit.length||1)),c=hit.length<5?0:Math.max(0,1-Math.max(0,sd-.03)/.1-miss*1.5);
 const s=Math.max(0,.7*T+.15*h*(1-miss)+.15*c-Math.min(.3,stray*.012));return{score:s,grade:Math.max(1,Math.min(10,Math.round(s*10)))}}
