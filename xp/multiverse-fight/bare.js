// bare stickmen: the plain drawer used to judge the moves
export const COL={blue:'#1b5cff',red:'#e5231b'};
const L=(g,P,pts,w)=>{g.lineWidth=w;g.beginPath();pts.forEach((p,i)=>g[i?'lineTo':'moveTo'](...P(p)));g.stroke()};
export function fighter(g,j,P,s,col=COL[j.side]){g.lineCap=g.lineJoin='round';g.strokeStyle=g.fillStyle=col;const w=.064*s,z=k=>j['knee'+k][2]+j['ankle'+k][2]+j['elbow'+k][2];const[f,n]=z('F')<=z('N')?['F','N']:['N','F'];
 const arm=k=>L(g,P,[j['shoulder'+k],j['elbow'+k],j['hand'+k]],w*.86),leg=k=>L(g,P,[j['hip'+k],j['knee'+k],j['ankle'+k],j['toe'+k]],w);
 g.globalAlpha=.78;leg(f);arm(f);g.globalAlpha=1;leg(n);L(g,P,[j.pelvis,j.neck],w*1.15);const h=P(j.head);g.beginPath();g.arc(h[0],h[1],j.headR*s,0,7);g.fill();weapon(g,j,P,s);g.strokeStyle=col;arm(n)}
export function weapon(g,j,P,s){const W=j.weapon,m=[0,1,2].map(i=>W.grip[i]+W.dir[i]*.1);g.lineCap='round';g.strokeStyle='#23262b';L(g,P,[m,W.tip],.036*s);g.strokeStyle='#8a5a2b';L(g,P,[W.butt,m],.05*s)}
