// The round. T[i] is the time in the original recording of half-beat i+14, measured at the note attacks.
// Steps arranged for the game from the Sugar Plum solo tradition (after Ivanov), with classroom steps added.
import{POSES,flat,flip}from'./dancer.js';
export const CUT=7.80,END=46.6;
const T=[7.97,8.54,9.09,9.63,10.17,10.71,11.25,11.78,12.33,12.86,13.41,13.94,14.49,15.00,15.54,16.06,16.60,17.14,17.67,18.22,18.78,19.30,19.84,20.40,20.94,21.45,22.01,22.52,23.05,23.58,24.14,24.65,25.18,25.72,26.27,26.80,27.34,27.87,28.43,28.97,29.52,30.09,30.65,31.19,31.75,32.28,32.83,33.36,33.88,34.41,34.94,35.46,35.98,36.52,37.06,37.60,38.15,38.68,39.20,39.74,40.29,40.82,41.36,41.92,42.47,43.03,43.57,44.10,44.63,45.18,45.72],at=i=>T[i-14];
export const BEATS=T.filter((_,i)=>i%2===0);
// every step: gather (the way in), hit (the accent on the beat), grow (the way it keeps moving)
// a leap is carried by the hips: they rise from standing height and come back down as the legs close under her
export function leap(u,q=()=>1){for(let i=0;i<CHART.length;i++){const c=CHART[i];if(!c.jump||u<c.t+.03)continue;const d=Math.min(.86,(CHART[i+1].t-c.t)*.94),p=(u-c.t-.03)/d,s=v=>{v=Math.min(1,v);return v*v*(3-2*v)};if(p<1)return{air:c.jump*4*p*(1-p)*q(i),fly:s(p/.2)*s((1-p)/.2)*q(i)}}return{air:0,fly:null}}
const S={
 bourree:['releve1','bourree','bourree2',{run:1}],tendu:['coupe','tendu','tendu2'],plie:['echappe','plie','plie2'],passe:['gather','passe1','passe2'],
 arabesque:['coupe','arabesque','arabesque2'],attitude:['passe1','attitude','attitude2'],pirouette:['fourth','pirouette','pirouette2',{spin:1}],
 developpe:['passe1','developpe','developpe2'],releve:['gather','releve1','releve2'],echappe:['gather','echappe','echappe2'],battement:['coupe','battement','battement2'],
 pasdechat:['gather','pasdechat','pasdechat2',{jump:140}],grandjete:['lunge','grandjete','grandjete2',{jump:165}],fouette:['gather','fouette','pirouette',{spin:1,late:1}],
 chaines:['releve1','releve1','releve1',{spin:1}],finale:['fourth','finale','finale2']};
// [half-beat, key, step, stage position, side, hold until]
const C=[[18,'W','bourree',-120,1],[20,'A','tendu',-150,1],[22,'S','plie',-120,1],[23,'W','releve',-90,1],[24,'A','arabesque',0,1],[26,'S','plie',20,1],[27,'W','passe',30,1],[28,'D','pirouette',30,1],[30,'A','developpe',20,1],[32,'S','plie',40,1],[33,'W','echappe',50,1],
 [34,'A','arabesque',70,-1,37],[38,'D','pasdechat',-60,-1],[39,'S','plie',-90,-1],[40,'W','releve',-100,-1],[41,'A','attitude',-110,-1],[42,'D','chaines',0,1],[43,'D','chaines',110,1],[44,'A','developpe',130,-1],[46,'S','plie',110,-1],[47,'D','pirouette',80,-1],
 [49,'W','bourree',-60,-1],[51,'A','battement',-140,1],[53,'S','plie',-150,1],[54,'D','grandjete',110,1],[56,'S','plie',130,1],[57,'W','passe',120,-1],[58,'A','attitude',100,-1,61],[62,'D','pasdechat',-20,-1],[63,'S','plie',-40,-1],[64,'W','echappe',-30,1],[65,'A','tendu',-20,-1],
 [66,'W','releve',-10,1],[67,'S','plie',0,1],[68,'D','fouette',0,1],[70,'D','fouette',0,1],[72,'D','fouette',0,1],[74,'A','arabesque',10,1],[75,'S','plie',60,-1],[76,'D','grandjete',-130,-1],[78,'A','tendu',-110,1],[79,'S','plie',-70,1],[80,'D','chaines',10,1],[81,'W','finale',0,1,84]];
export const CHART=C.map(([i,k,s,x,side,to])=>({t:at(i),k,step:s,name:WORDS.steps[s],x,side,to:to&&at(to),...S[s][3]}));
const P=(n,side)=>flat(side<0?flip(POSES[n]):POSES[n]);
// one key list for the whole solo; between two keys the body is always on its way
export const KEYSET=(()=>{const K=[{t:CUT-3,v:P('ready',1),x:-150},{t:at(16),v:P('rest2',1),x:-150}];CHART.forEach((c,j)=>{const[g,h,w]=S[c.step],n=CHART[j+1],stop=n?n.t:END,D=stop-c.t;
  K.push({t:c.t,v:P(g,c.side),x:null});K.push({t:c.t+(c.k==='A'?Math.min(.36,D*.5):Math.min(.24,D*.42)),v:P(h,c.side),x:c.run||c.jump||c.spin?null:c.x});
  if(c.jump&&D>.8){K.push({t:c.t+.5,v:P(w,c.side),x:null});K.push({t:c.t+.86,v:P('landing',c.side),x:c.x});return}
  const gt=c.to?c.to-.05:stop-Math.min(.5,D*.46);if(gt-c.t>.3)K.push({t:gt,v:P(w,c.side),x:c.x});else K.at(-1).x??=c.x});
 K.push({t:END+1,v:P('finale2',1),x:0});return K})();
function track(K,get){const I=K.filter(k=>get(k)!=null),t=I.map(k=>k.t),v=I.map(k=>[].concat(get(k))),n=I.length,s=v.map((a,i)=>a.map((q,c)=>{if(!i||i===n-1)return 0;const h0=t[i]-t[i-1],h1=t[i+1]-t[i],d0=(q-v[i-1][c])/h0,d1=(v[i+1][c]-q)/h1;return d0*d1<=0?0:3*(h0+h1)/((2*h1+h0)/d0+(h1+2*h0)/d1)}));
 return u=>{let i=0;while(i<n-2&&u>=t[i+1])i++;const h=t[i+1]-t[i],w=Math.min(1,Math.max(0,(u-t[i])/h)),a=w*w,b=a*w;return v[i].map((q,c)=>(2*b-3*a+1)*q+(b-2*a+w)*h*s[i][c]+(3*a-2*b)*v[i+1][c]+(b-a)*h*s[i+1][c])}}
export const bodyAt=track(KEYSET,k=>k.v),xAt=track(KEYSET,k=>k.x);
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
