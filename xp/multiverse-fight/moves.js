// The fight, second by second. B = blue, R = red. Keys name only what changes. hit() = the moment the weapons touch.
import{REST,RAD,V,frame,aim,joints,clamp,lerp,smooth,TIP}from'./body.js';
let D=0; // everything written after a longer middle part keeps its old times; D moves them along
const K={blue:[],red:[]},B=(t,o)=>K.blue.push({t:t+D,...o}),R=(t,o)=>K.red.push({t:t+D,...o});
export const beats=[],clashes=[],fly=[];
// c = contact point, b/r = weapon angles (from where each one faces), hold = seconds the weapons stay locked, then c2/b2/r2
const hit=(n,t,c,b,r,o={})=>{t+=D;const h={n,t,c:[...c,0],b,r,hold:0,power:.7,...o};if(h.back)h.back+=D;clashes.push(h);if(n)beats.push(h)};
const st=(x,back,front)=>({x,back,front}); // feet: back foot, front foot
const feet=(n,f)=>({nx:n,fx:f});

// 0 walk up
B(0,{x:-1.85,y:.92,lean:3,yaw:0,...feet(-2.0,-1.68),gx:.16,gy:-.42,a:-48,two:0,hx:.02,hy:-.5});R(0,{x:1.85,y:.92,lean:3,yaw:180,...feet(1.68,2.0),gx:.16,gy:-.42,a:-48,two:0,hx:.02,hy:-.5});
B(.45,{x:-1.85,y:.92,a:-48,two:0,gx:.16,gy:-.42,lean:3,...feet(-2.0,-1.68)});R(.6,{x:1.85,y:.92,a:-48,two:0,gx:.16,gy:-.42,lean:3,...feet(1.68,2.0)});
B(.85,{x:-1.85,y:.82,lean:12,a:72,two:1,gx:.3,gy:-.2,...feet(-2.15,-1.55)});R(.95,{x:1.85,y:.84,lean:10,a:75,two:1,gx:.3,gy:-.15,...feet(1.55,2.15)});
B(1.62,{x:-1.25,y:.88,lean:16,a:128,gx:0.3,gy:0.3});R(1.64,{x:1.2,y:.93,lean:10,a:138,gx:0.3,gy:0.3});
// 1 the lock
B(2,{x:-.78,y:.80,lean:18,...feet(-1.45,-.40)});R(2,{x:.70,y:.88,lean:8,...feet(.30,1.30)});hit(1,2,[0,1.6],58,49,{hold:.42,c2:[-.05,1.56],b2:64,r2:42,power:1});
B(2.42,{x:-.82,y:.78,lean:10,...feet(-1.45,-.40)});R(2.42,{x:.62,y:.84,lean:17,...feet(.30,1.30)});
// 2 low sweep
B(2.66,{x:-1.0,y:.86,lean:-8,a:85,gx:.25,gy:-.1});R(2.62,{x:.6,y:.86,lean:20,a:30,gx:.42,gy:-.1});
R(2.9,{x:.86,y:.7,lean:26,a:42,az:-135,gx:.12,gy:-.32,tw:-35});
B(3.2,{x:-.72,y:.76,lean:14,...feet(-1.25,-.42)});R(3.2,{x:.92,y:.6,lean:34,az:0,tw:15,...feet(.42,1.5)});hit(2,3.2,[-.12,.44],-66,-24,{power:.7});
// 3 from above
B(3.45,{x:-.74,y:.74,lean:8,a:-20,gx:.36,gy:-.2});R(3.66,{x:.76,y:.95,lean:-6,a:150,gx:0.22,gy:0.48,tw:0});
B(4,{x:-.66,y:.74,lean:4,...feet(-1.15,-.38)});R(4,{x:.62,y:.94,lean:18,...feet(.28,1.12)});hit(3,4,[-.25,2.01],35,56,{hold:.12,c2:[-.25,1.95],b2:32,r2:50,power:.95});
// 4 blue spins
B(4.12,{x:-.66,y:.72,lean:2,yaw:0,...feet(-1.15,-.38)});R(4.12,{x:.62,y:.9,lean:20});
B(4.4,{x:-.8,y:.8,lean:4,yaw:-140,a:58,az:-60,gx:.32,gy:.02,tw:0});B(4.53,{a:72});B(4.68,{x:-.78,y:.8,lean:8,yaw:-300,a:52,az:-60,gx:.34,gy:0});R(4.55,{x:.7,y:.88,lean:4,a:95,gx:.28,gy:-.22});
B(4.9,{x:-.70,y:.76,lean:14,yaw:-360,az:0,tw:0,...feet(-1.25,-.36)});R(4.9,{x:.68,y:.86,lean:6,...feet(.36,1.2)});hit(4,4.9,[0.2,1.56],46,86,{hold:.1,c2:[.24,1.56],b2:44,r2:96,power:.85});
// 5 apart, weapon twirl, run, clash in the air
B(5,{x:-.70,y:.76,lean:10,yaw:-360,two:1,...feet(-1.25,-.36)});R(5,{x:.74,y:.84,lean:2,yaw:180,two:1,...feet(.36,1.2)});
B(5.45,{x:-1.75,y:.8,lean:6,a:40,gx:.3,gy:-.25,two:0,hx:.3,hy:-.15,...feet(-2.1,-1.45)});R(5.5,{x:1.8,y:.82,lean:6,a:50,gx:.3,gy:-.25,two:0,hx:.25,hy:-.2,...feet(1.5,2.15)});
B(5.95,{x:-1.7,y:.76,lean:14,a:-310,gx:.32,gy:-.2,two:0,...feet(-2.1,-1.45)});R(6.0,{x:1.78,y:.78,lean:12,a:410,gx:.32,gy:-.2,two:0,...feet(1.5,2.15)});
B(6.5,{x:-1.02,y:.7,lean:24,a:-250,gx:0.3,gy:0.3,two:1,air:0,...feet(-1.35,-.8)});R(6.52,{x:1.02,y:.72,lean:22,a:480,gx:0.3,gy:0.3,two:1,air:0,...feet(.8,1.35)});
B(6.66,{x:-.92,y:1.1,lean:8,air:.75,lnx:-.35,lny:-.8,lfx:.34,lfy:-.42});R(6.68,{x:.92,y:1.12,lean:8,air:.75,lnx:.36,lny:-.4,lfx:-.32,lfy:-.8});
B(7,{x:-.56,y:1.52,lean:14,air:1,lnx:-.5,lny:-.55,lfx:.3,lfy:-.4});R(7,{x:.56,y:1.56,lean:12,air:1,lnx:.3,lny:-.4,lfx:-.5,lfy:-.55});hit(5,7,[0,2.3],-360+46,360+50,{hold:.06,c2:[0,2.32],b2:-360+52,r2:360+56,power:1});
// 6 they land back to back
B(7.06,{x:-.50,y:1.53,yaw:-360,flip:0,lean:14,air:1,lnx:-.5,lny:-.55,lfx:.3,lfy:-.4});R(7.06,{x:.50,y:1.57,yaw:180,lean:12,air:1,lnx:.3,lny:-.4,lfx:-.5,lfy:-.55});
B(7.38,{x:.34,y:1.0,lean:14,a:-330,gx:.3,gy:-.1,air:.7,lnx:.1,lny:-.8,lfx:.25,lfy:-.8,...feet(.3,.9)});R(7.38,{x:-.38,y:1.02,lean:14,a:380,gx:.3,gy:-.1,air:.7,lnx:.2,lny:-.8,lfx:.05,lfy:-.85,...feet(-.9,-.3)});
B(7.52,{x:.5,y:.62,lean:26,air:0,two:1,...feet(.2,.9)});R(7.52,{x:-.6,y:.64,lean:24,air:0,yaw:180,...feet(-.95,-.2)});
B(7.82,{x:.5,y:.76,lean:14,a:-215,gx:0.22,gy:0.48,two:0,hx:.25,hy:-.3});R(7.86,{x:-.72,y:.84,lean:0,yaw:330,a:360+4,az:-95,gx:.2,gy:-.02});
B(8.1,{x:.48,y:.78,lean:16,two:0,...feet(.2,.9)});R(8.1,{x:-.74,y:.82,lean:16,yaw:360,az:0,...feet(-1.2,-.42)});hit(6,8.1,[.12,1.16],-112,360-12,{power:.85,pb:[-.06,.34]});
// 7 8 9 quick: blue has turned round, now on the right
B(8.36,{x:.62,y:.84,yaw:-250,lean:6,a:-250,gx:0.3,gy:0.3,two:1});R(8.5,{x:-.74,y:.88,lean:2,a:360+130,gx:0.3,gy:0.3});
B(8.9,{x:.72,y:.84,lean:9,yaw:-180,a:-300,two:1,...feet(.34,1.22)});R(8.9,{x:-.70,y:.86,lean:14,...feet(-1.22,-.34)});hit(7,8.9,[0,1.72],-300,360+38,{power:.7});
R(9.22,{x:-.74,y:.76,lean:18,a:360+50,az:110,gx:.34,gy:-.15});B(9.22,{x:.76,y:.8,lean:10,a:-330,gx:.32,gy:-.1});
B(9.6,{x:.74,y:.72,lean:18});R(9.6,{x:-.76,y:.68,lean:24});hit(8,9.6,[.04,.66],-360-48,360-34,{power:.65});
B(9.95,{x:.72,y:.88,lean:0,a:-360+125,gx:0.3,gy:0.3});R(9.95,{x:-.74,y:.8,lean:8,a:360+40,gx:.32,gy:-.15});
B(10.3,{x:.68,y:.88,lean:15,yaw:-180,...feet(.34,1.22)});R(10.3,{x:-.74,y:.82,lean:6,...feet(-1.22,-.34)});hit(9,10.3,[-.02,1.74],-360+34,360+62,{hold:.14,c2:[0,1.7],b2:-360+36,r2:360+58,power:.8});
// 10 the kick, the slide, the leap
B(10.44,{x:.68,y:.86,lean:12,...feet(.34,1.22)});R(10.44,{x:-.7,y:.86,lean:2,fy:0,...feet(-1.05,-.34),fx:-.34,nx:-1.05});
R(10.7,{x:-.52,y:.92,lean:-26,fx:.44,fy:.92,nx:-.72,a:360+80,gx:.25,gy:-.2});B(10.7,{x:.68,y:.84,lean:10,a:-360+60,gx:.26,gy:-.1,...feet(.34,1.22)});
B(10.86,{x:.95,y:.8,lean:34,a:-360+30,gx:.34,gy:-.05,...feet(.7,1.4)});R(10.98,{x:-.4,y:.84,lean:6,fx:.1,fy:0,nx:-.72});
B(11.55,{x:2.75,y:.56,lean:26,a:-360-30,gx:.4,gy:-.25,...feet(2.4,3.2),slide:1});R(11.35,{x:-.1,y:.8,lean:14,a:360+70,gx:.25,gy:-.15,...feet(-.4,.2)});
R(12.08,{x:1.2,y:.68,lean:26,a:360+115,gx:0.3,gy:0.3,air:0,...feet(.95,1.5)});B(12.15,{x:2.86,y:.5,lean:12,a:-360-10,gx:.38,gy:-.1,...feet(2.45,3.3)});
R(12.28,{x:1.42,y:1.2,lean:2,a:360+150,gx:0.22,gy:0.48,air:.9,lnx:-.35,lny:-.55,lfx:.2,lfy:-.45});
R(12.6,{x:1.94,y:1.28,lean:32,air:1,lnx:-.5,lny:-.6,lfx:.1,lfy:-.6,...feet(1.55,2.3)});B(12.6,{x:2.94,y:.44,lean:-6,...feet(2.55,3.36)});hit(10,12.6,[2.45,1.27],-360+40,360-62,{hold:.1,c2:[2.46,1.23],b2:-360+36,r2:360-64,power:1});
// 11 roll away, strike upward
R(12.7,{x:1.96,y:1.2,lean:32,air:1});R(12.92,{x:1.9,y:.66,lean:26,air:0,a:360-20,gx:.36,gy:-.25,...feet(1.5,2.3)});
B(12.7,{x:2.94,y:.42,lean:-4,flip:0,air:0,...feet(2.55,3.36)});B(12.98,{x:3.3,y:.36,lean:56,flip:-120,air:1,lnx:.36,lny:-.12,lfx:.32,lfy:-.2,a:-360+70,gx:.2,gy:-.1});B(13.1,{lean:34});B(13.28,{x:3.85,y:.42,lean:30,flip:-330,air:1,lnx:.3,lny:-.35,lfx:.1,lfy:-.4,...feet(3.55,4.2)});
B(13.45,{x:3.85,y:.55,lean:26,flip:-360,air:0,a:-360-35,gx:.2,gy:-.4,...feet(3.55,4.2)});R(13.45,{x:2.3,y:.88,lean:4,a:360+110,gx:0.3,gy:0.3,...feet(1.8,2.65)});
B(13.62,{a:-360-60,gx:.1,gy:-.38,tw:25});B(13.9,{x:3.58,y:.82,lean:12,tw:0,...feet(3.25,4.05)});R(13.9,{x:2.36,y:.84,lean:14,...feet(1.85,2.7)});hit(11,13.9,[2.98,1.5],-360+36,360+40,{hold:.22,c2:[2.95,1.62],b2:-360+58,r2:360+58,power:.9});
// 12 twist, pinned to the ground
B(14.12,{x:3.56,y:.84,lean:10,...feet(3.25,4.05)});R(14.12,{x:2.36,y:.84,lean:12});
B(14.5,{x:3.6,y:.9,lean:-2,a:-360+118,gx:0.3,gy:0.3});R(14.5,{x:2.3,y:.9,lean:-2,a:360+118,gx:0.3,gy:0.3});
B(15,{x:3.55,y:.68,lean:30,...feet(3.2,4.0)});R(15,{x:2.32,y:.68,lean:30,...feet(1.8,2.68)});hit(12,15,[2.94,.3],-360-50,360-50,{hold:.36,c2:[2.9,.28],b2:-360-46,r2:360-52,power:.85});
// 13 up on red's shoulder and over
B(15.36,{x:3.52,y:.66,lean:32,...feet(3.2,4.0),flip:-360});R(15.36,{x:2.34,y:.66,lean:34,...feet(1.8,2.68)});
B(15.95,{x:4.35,y:.8,lean:8,a:-360+20,gx:.3,gy:-.25,...feet(4.0,4.75)});R(15.9,{x:2.25,y:.84,lean:10,a:360+60,gx:.3,gy:-.15});
B(16.45,{x:3.3,y:.78,lean:24,yaw:-180,a:-360-10,gx:.2,gy:-.3,two:0,hx:.3,hy:0,air:0,...feet(2.95,3.6),ny:0});R(16.5,{yaw:360,x:2.3,y:.8,lean:16,a:360+30,gx:.34,gy:-.1,...feet(1.8,2.68)});
B(16.68,{x:2.78,y:1.72,lean:18,air:1,lnx:.28,lny:-.5,lfx:-.3,lfy:-.75,flip:-360+18});R(16.72,{x:2.3,y:.62,lean:36,a:360-20,gx:.35,gy:-.2});
B(16.96,{x:2.1,y:2.22,lean:26,yaw:-180,flip:-360+190,lnx:.25,lny:-.4,lfx:.2,lfy:-.45,a:-360+10,gx:.25,gy:-.15});R(16.98,{x:2.42,y:.8,lean:4,yaw:450,a:360+85,gx:.36,gy:0});
B(17.2,{x:1.5,y:1.45,lean:16,yaw:-180-180,flip:0,two:1,air:1,lnx:-.1,lny:-.7,lfx:.32,lfy:-.5,...feet(1.1,1.75)});R(17.2,{x:2.62,y:.86,lean:10,yaw:540,...feet(2.3,3.12)});hit(13,17.2,[2.23,1.88],-360-2,360+90,{power:1});
// 14 land into a sweep
B(17.46,{x:1.34,y:.54,lean:30,yaw:-360,flip:0,air:0,a:-360+10,gx:.3,gy:-.25,...feet(.95,1.65)});R(17.6,{x:2.68,y:.88,lean:2,a:360+80,gx:.26,gy:-.1});
B(17.9,{x:1.3,y:.56,lean:26,a:-360+48,az:130,gx:.2,gy:-.25,tw:30});B(18.3,{x:1.34,y:.58,lean:34,az:0,tw:-12,...feet(.75,1.85)});R(18.3,{x:2.72,y:.78,lean:14,...feet(2.4,3.2)});hit(14,18.3,[2.12,.46],-360-22,360-66,{power:.75});
// 15 16 17 blue pushes
B(18.62,{x:1.48,y:.84,lean:0,a:-360+125,gx:0.3,gy:0.3,tw:0});R(18.65,{x:2.75,y:.82,lean:6,a:360+20,gx:.34,gy:-.1});
B(19,{x:1.52,y:.86,lean:15,...feet(1.0,1.88)});R(19,{x:2.86,y:.84,lean:4,...feet(2.5,3.35)});hit(15,19,[2.2,1.72],-360+38,360+58,{power:.75});
B(19.32,{x:1.62,y:.76,lean:18,a:-360+50,az:-110,gx:.34,gy:-.15});R(19.35,{x:2.95,y:.8,lean:6,a:360+20,gx:.34,gy:-.1});
B(19.7,{x:1.66,y:.68,lean:24,az:0,...feet(1.15,2.05)});R(19.7,{x:3.08,y:.72,lean:14,...feet(2.72,3.55)});hit(16,19.7,[2.42,.68],-360-34,360-46,{power:.7});
B(20.02,{x:1.82,y:.88,lean:0,a:-360+128,gx:0.3,gy:0.3});R(20.05,{x:3.16,y:.8,lean:2,a:360+30,gx:.32,gy:-.1});
B(20.4,{x:1.92,y:.86,lean:16,...feet(1.4,2.28)});R(20.4,{x:3.26,y:.8,lean:0,...feet(2.9,3.75)});hit(17,20.4,[2.65,1.74],-360+42,360+58,{hold:.08,c2:[2.67,1.7],b2:-360+40,r2:360+60,power:.9});
// ---- the middle part, added 26.12.2026 so that the fight lasts about a minute ----
// 18 red thrusts, blue turns it aside
B(20.48,{x:1.94,y:.84,lean:14,...feet(1.4,2.28)});R(20.48,{x:3.26,y:.78,lean:0,...feet(2.9,3.75)});
B(20.8,{x:1.9,y:.86,lean:4,a:-360+60,gx:.3,gy:-.15});R(20.85,{x:3.2,y:.84,lean:8,a:360+20,gx:.2,gy:-.2});
B(21.4,{x:1.62,y:.85,lean:4,a:-360+80,gx:.26,gy:-.12,...feet(1.15,2.0)});R(21.5,{x:3.3,y:.8,lean:-4,a:360+3,gx:-.06,gy:-.22,...feet(2.85,3.7)});
B(21.9,{x:1.5,y:.8,lean:8,...feet(1.0,1.85)});R(21.9,{x:2.72,y:.72,lean:27,...feet(2.25,3.35)});hit(18,21.9,[1.9,0.82],-360-38,360-4,{hold:.08,c2:[1.88,.68],b2:-360-50,r2:360-16,power:.75});
// 19 quick answer
B(22.32,{x:1.55,y:.87,lean:0,a:-360+112,gx:0.3,gy:0.3});R(22.34,{x:2.8,y:.8,lean:8,a:360+45,gx:.3,gy:-.15});
B(22.75,{x:1.68,y:.85,lean:16,...feet(1.15,2.05)});R(22.75,{x:2.95,y:.82,lean:2,...feet(2.6,3.42)});hit(19,22.75,[2.35,1.67],-360+42,360+62,{hold:.1,c2:[2.35,1.63],b2:-360+40,r2:360+60,power:.8});
// 20 both spin and meet
B(22.85,{x:1.68,y:.84,lean:14});R(22.85,{x:2.95,y:.82,lean:2});
B(23.45,{x:1.18,y:.82,lean:8,a:-360+35,gx:.3,gy:-.2,...feet(.8,1.6)});R(23.45,{x:3.45,y:.82,lean:8,a:360+35,gx:.3,gy:-.2,...feet(3.1,3.9)});
B(24.0,{x:1.3,y:.76,lean:14,yaw:-360,a:-360+8,az:0,gx:.3,gy:-.15});R(24.0,{x:3.35,y:.76,lean:14,yaw:540,a:360+8,az:0,gx:.3,gy:-.15});
B(24.36,{x:1.48,y:.82,lean:6,yaw:-500,a:-360+8,az:-60,gx:.36,gy:-.08});R(24.36,{x:3.2,y:.82,lean:6,yaw:680,a:360+8,az:60,gx:.36,gy:-.08});
B(24.72,{x:1.66,y:.82,lean:8,yaw:-655,a:-360+12,az:-72});R(24.72,{x:3.08,y:.82,lean:8,yaw:835,a:360+12,az:72});
B(25,{x:1.76,y:.78,lean:15,yaw:-720,az:0,...feet(1.2,2.12)});R(25,{x:3.04,y:.8,lean:13,yaw:900,az:0,...feet(2.68,3.6)});hit(20,25,[2.4,1.51],-360+38,360+36,{hold:.14,c2:[2.4,1.55],b2:-360+44,r2:360+42,power:1.05});
// 21 blue jumps over a sweep and comes down on it
B(25.14,{x:1.76,y:.78,lean:12,...feet(1.2,2.12)});R(25.14,{x:3.04,y:.8,lean:12,...feet(2.68,3.6)});
R(25.5,{x:3.1,y:.62,lean:26,a:360-6,az:-125,gx:.12,gy:-.32,tw:-30});B(25.5,{x:1.72,y:.66,lean:18,a:-360+70,gx:.2,gy:-.1,air:0});
R(25.8,{x:2.98,y:.58,lean:32,a:360-26,az:0,gx:.42,gy:-.35,tw:10});R(26.02,{x:2.98,y:.6,lean:26,a:360-24,az:85,gx:.25,gy:-.3,tw:25});
B(25.78,{x:1.78,y:1.2,lean:12,air:.95,lnx:.22,lny:-.42,lfx:.3,lfy:-.36,a:-360+115,gx:0.3,gy:0.3});B(26.12,{x:1.84,y:1.5,lean:4,air:1,lnx:.1,lny:-.45,lfx:.28,lfy:-.4,a:-360+145,gx:0.22,gy:0.48});
R(26.3,{x:3.04,y:.62,lean:4,a:360+40,az:0,gx:.34,gy:.3,tw:0});
B(26.5,{x:1.96,y:1.2,lean:32,air:1,lnx:-.45,lny:-.62,lfx:.12,lfy:-.6,...feet(1.5,2.3)});R(26.5,{x:3.08,y:.64,lean:4,...feet(2.68,3.6)});hit(21,26.5,[2.82,1.85],-360+34,360+38,{hold:.1,c2:[2.82,1.8],b2:-360+30,r2:360+34,power:1});
// 22 shoulder barge, red rolls back, blue runs in
B(26.6,{x:1.98,y:1.14,lean:32,air:1});R(26.6,{x:3.08,y:.62,lean:4});B(26.86,{x:2.02,y:.62,lean:26,air:0,a:-360+30,gx:.28,gy:-.2,...feet(1.6,2.45)});R(26.95,{x:3.08,y:.84,lean:6,a:360+60,gx:.28,gy:-.15,...feet(2.68,3.55)});
B(27.18,{x:2.5,y:.8,lean:36,a:-360+82,gx:.16,gy:-.12,tw:35,...feet(2.0,2.9)});R(27.15,{x:3.08,y:.84,lean:6});B(27.5,{x:2.6,y:.84,lean:12,a:-360+60,gx:.28,gy:-.15,tw:0});
R(27.32,{x:3.45,y:.72,lean:-24,flip:0,air:.2,a:360+70,...feet(3.05,3.85)});R(27.4,{flip:0});R(27.401,{flip:360});R(27.8,{lean:34});R(27.66,{x:3.95,y:.62,lean:50,flip:240,air:1,lnx:.36,lny:-.12,lfx:.32,lfy:-.2,a:360+70,gx:.2,gy:-.1});R(27.96,{x:4.42,y:.42,lean:30,flip:30,air:1,lnx:.3,lny:-.35,lfx:.1,lfy:-.4,...feet(4.05,4.8)});R(28.14,{x:4.42,y:.56,lean:22,flip:0,air:0,a:360+20,gx:.3,gy:-.2,...feet(4.05,4.8)});
B(28.3,{x:3.0,y:.88,lean:4,a:-360+132,gx:0.3,gy:0.3,...feet(2.6,3.4)});
B(28.75,{x:3.28,y:.84,lean:19,...feet(2.72,3.62)});R(28.75,{x:4.34,y:.62,lean:6,...feet(3.95,4.78)});hit(22,28.75,[3.9,1.55],-360+42,360+57,{hold:.12,c2:[3.9,1.5],b2:-360+38,r2:360+54,power:.95});
// 23 blue slides under a high swing and strikes from behind
B(28.87,{x:3.28,y:.82,lean:19});R(28.87,{x:4.33,y:.6,lean:6});B(29.45,{x:2.3,y:.8,lean:10,a:-360+30,gx:.3,gy:-.22,...feet(1.9,2.7)});R(29.45,{x:4.25,y:.88,lean:4,a:360+30,gx:.3,gy:-.05,...feet(3.85,4.65)});
R(29.8,{x:4.2,y:.9,lean:0,a:360+2,az:-120,gx:.14,gy:.08,tw:-30});B(29.85,{x:2.95,y:.72,lean:18,a:-360+5,gx:.26,gy:-.3,...feet(2.5,3.35)});
B(30.12,{x:3.55,y:.36,lean:-38,a:-360-4,gx:.1,gy:-.3,...feet(3.05,4.12),slide:1});R(30.14,{x:4.1,y:.92,lean:8,a:360+4,az:0,gx:.42,gy:.1,tw:10});R(30.4,{x:4.0,y:.9,lean:6,az:110,gx:.2,gy:.05,tw:35});
B(30.5,{x:4.62,y:.36,lean:-34,yaw:-720,...feet(4.2,5.15),slide:1});B(30.82,{x:4.86,y:.6,lean:22,yaw:-600,a:-360-55,gx:.12,gy:-.34});R(30.86,{x:3.85,y:.88,lean:4,yaw:800,a:360+82,az:0,gx:.38,gy:-.1,tw:0});
B(31.2,{x:4.74,y:.8,lean:14,yaw:-540,...feet(4.4,5.2)});R(31.2,{x:3.66,y:.84,lean:6,yaw:720,...feet(3.2,4.0)});hit(23,31.2,[4.2,1.52],-360+46,360+74,{hold:.1,c2:[4.18,1.56],b2:-360+52,r2:360+80,power:.95});
// 24 stand-off, then they charge past each other
B(31.3,{x:4.72,y:.8,lean:12,...feet(4.4,5.2)});R(31.3,{x:3.64,y:.84,lean:4,...feet(3.2,4.0)});
B(31.95,{x:4.35,y:.84,lean:6,a:-360+50,gx:.3,gy:-.2,...feet(3.95,4.75)});R(31.95,{x:1.95,y:.84,lean:6,a:360+50,gx:.3,gy:-.2,...feet(1.55,2.35)});
B(32.35,{x:4.4,y:.68,lean:24,a:-360-160,gx:-.02,gy:-.34,tw:30});R(32.35,{x:1.9,y:.68,lean:24,a:360+150,gx:0.22,gy:0.48,tw:0});B(32.75,{x:4.38,y:.66,lean:26,a:-360-162,tw:32,...feet(3.95,4.75)});R(32.75,{x:1.92,y:.66,lean:26,a:360+152,...feet(1.55,2.35)});
B(33.2,{x:3.74,y:.74,lean:13,tw:0,...feet(3.2,4.15)});R(33.2,{x:2.46,y:.76,lean:11,...feet(2.02,2.98)});hit(24,33.2,[3.1,1.42],-360+46,360+44,{power:1.2});
B(33.44,{x:2.6,y:.7,lean:26,a:-360+100,gx:.3,gy:.05});R(33.44,{x:3.55,y:.7,lean:26,a:360-40,gx:.36,gy:-.2});
B(33.66,{x:2.15,y:.6,lean:26,yaw:-540,a:-360+128,gx:.25,gy:.2,...feet(1.65,2.6)});R(33.66,{x:3.98,y:.6,lean:28,yaw:720,a:360-52,gx:.3,gy:-.25,...feet(3.5,4.4)});
B(33.95,{x:2.12,y:.6,lean:24,yaw:-540,a:-360+130});R(33.95,{x:4.0,y:.6,lean:26,yaw:720,a:360-52});
B(34.3,{x:2.02,y:.82,lean:10,yaw:-720,a:-360+50,gx:.3,gy:-.15,...feet(1.4,2.28)});R(34.3,{x:3.5,y:.82,lean:6,yaw:900,a:360+30,gx:.3,gy:-.2,...feet(2.9,3.75)});
D=14.1;
// ---- and on as before ----
// 25 the weapon in the air
B(20.48,{x:1.94,y:.84,lean:14});R(20.48,{x:3.26,y:.78,lean:0});R(20.72,{x:3.18,y:.7,lean:20,a:360-40,gx:.2,gy:-.4});B(20.74,{x:1.98,y:.86,lean:6,a:-360+50,gx:.3,gy:-.15,two:1,free:0});
B(20.98,{x:1.92,y:.88,lean:-6,two:0,hx:.1,hy:-.1,mx:.25,my:.3,free:0});R(20.98,{x:3.02,y:.86,lean:10,...feet(2.68,3.5)});hit(0,20.98,[2.41,1.6],-360+30,360+44,{power:.9});
fly.push({side:'blue',t0:D+21.0,t1:D+22.36,up:2.0,spin:-900});
B(21.02,{free:1});B(21.25,{x:1.72,y:.8,lean:-4,mx:.3,my:.1,hx:.3,hy:0,...feet(1.3,2.05)});R(21.22,{x:2.86,y:.84,lean:2,a:360+30,az:120,gx:.15,gy:-.05});
B(21.44,{x:1.66,y:.46,lean:48,mx:.32,my:-.3,hx:.1,hy:-.4,...feet(1.25,2.05)});R(21.46,{x:2.62,y:.84,lean:14,a:360+40,az:-20,gx:.36,gy:0,...feet(2.25,3.1)});R(21.62,{az:-110,a:360+58,gx:.28,gy:-.05,lean:12});
B(21.75,{x:1.5,y:.84,lean:-8,mx:.2,my:-.1});R(21.86,{x:2.5,y:.84,lean:14,a:360+4,az:0,gx:.42,gy:-.05,...feet(2.05,2.9)});B(21.92,{x:1.24,y:.76,lean:-34,mx:.15,my:.2,hx:.1,hy:.2,...feet(.8,1.6)});R(22.0,{az:70,gx:.3});
B(22.18,{x:1.1,y:.66,lean:4,mx:.28,my:.3,air:0,...feet(.75,1.5)});B(22.36,{x:1.06,y:1.12,lean:-4,mx:.27,my:.48,gx:.27,gy:.47,free:1,air:.9,lnx:-.05,lny:-.9,lfx:.15,lfy:-.75,a:-360+88,two:0});R(22.4,{x:2.4,y:.92,lean:-4,a:360+140,az:0,gx:0.3,gy:0.3});
B(22.4,{free:0});B(22.6,{x:1.05,y:.78,lean:4,air:0,a:-360+60,gx:.2,gy:.2,two:.6,...feet(.6,1.4)});
B(22.8,{x:1.06,y:.7,lean:6,two:1,...feet(.6,1.4)});R(22.8,{x:2.3,y:.9,lean:18,...feet(1.95,2.8)});hit(25,22.8,[1.56,1.54],-360+48,360+34,{hold:.15,c2:[1.55,1.5],b2:-360+44,r2:360+28,power:1});
// 26 the long lock
B(22.95,{x:1.06,y:.68,lean:4});R(22.95,{x:2.3,y:.88,lean:20});B(23.35,{x:.8,y:.86,lean:0,a:-360+80,gx:.26,gy:-.12,...feet(.35,1.15)});R(23.3,{x:2.38,y:.88,lean:4,a:360+75,gx:.26,gy:-.1,...feet(2.0,2.8)});
B(23.95,{x:.72,y:.86,lean:4,a:-360+130,gx:0.3,gy:0.3});R(23.95,{x:2.3,y:.92,lean:2,a:360+140,gx:0.3,gy:0.3});
B(24.4,{x:.86,y:.8,lean:16,...feet(.22,1.22)});R(24.4,{x:2.24,y:.88,lean:12,...feet(1.85,2.85)});hit(26,24.4,[1.43,1.75],-360+68,360+56,{hold:1.25,c2:[1.21,1.37],b2:-360+76,r2:360+36,power:1,grind:1});
B(25.65,{x:.8,y:.5,lean:2,...feet(.22,1.12)});R(25.65,{x:1.98,y:.8,lean:30,...feet(1.62,2.7)});
// 27 the last charge
B(25.85,{x:.86,y:.78,lean:22,a:-360+80,gx:.42,gy:.1});R(25.85,{x:2.2,y:.86,lean:-16,a:360+80,gx:.3,gy:.05});
B(26.18,{x:.2,y:.7,lean:14,a:-360-150,gx:.0,gy:-.36,tw:30,...feet(-.25,.55)});R(26.2,{x:2.85,y:.8,lean:8,a:360+135,gx:0.3,gy:0.3,...feet(2.5,3.3)});
B(26.45,{x:.24,y:.64,lean:24,a:-360-155,gx:-.04,gy:-.36,tw:34,...feet(-.25,.55)});R(26.42,{x:2.75,y:.76,lean:14,a:360+145});
B(26.8,{x:.86,y:.66,lean:26,tw:0,...feet(.18,1.32)});R(26.8,{x:2.08,y:.86,lean:14,...feet(1.75,2.65)});hit(27,26.8,[1.45,1.76],-360+28,360+48,{power:1.3,back:25.9});
// won: red goes down
fly.push({side:'red',t0:D+26.84,t1:D+28.0,up:1.5,spin:760,to:[4.75,.06],end:360+182,win:1});
B(27.15,{x:1.12,y:.78,lean:14,a:-360+118,gx:.26,gy:.32,...feet(.4,1.55)});B(28.3,{x:1.12,y:.86,lean:6,a:-360+100,gx:.3,gy:.1,...feet(.6,1.5)});B(29.4,{x:1.12,y:.92,lean:2,a:-360-52,gx:.16,gy:-.42,two:0,hx:0,hy:-.5,...feet(.95,1.3)});B(31,{x:1.12,y:.92});
R(26.86,{free:0,two:1});R(26.95,{free:1,two:0,mx:.35,my:.25,hx:.3,hy:.3,x:2.2,y:.95,lean:-10,air:0,flip:0});R(27.3,{x:2.7,y:1.12,lean:-16,flip:-48,air:1,lnx:.3,lny:-.75,lfx:.45,lfy:-.6,mx:.35,my:.3});R(27.72,{x:3.3,y:.2,lean:-6,flip:-88,air:1,lnx:.2,lny:-.85,lfx:.35,lfy:-.55,mx:-.1,my:.4,hx:0,hy:.35});R(27.95,{x:3.42,y:.24,flip:-86,lny:-.88,lfy:-.7});R(28.25,{x:3.5,y:.13,lean:0,flip:-90,lnx:.02,lny:-.93,lfx:.2,lfy:-.7,mx:-.05,my:-.45,hx:.05,hy:.3});R(31,{x:3.5});
export const LAST=D+26.8,END=D+31;

// ---- turn the keys into curves -------------------------------------------------
const FEET={nx:'ny',fx:'fy'},T={blue:{},red:{}},hitT=clashes.map(h=>h.t),near=(t,u)=>Math.abs(t-u)<1e-4;
clashes.sort((a,b)=>a.t-b.t);for(const s in K)K[s].sort((a,b)=>a.t-b.t);
const build=s=>{for(const p in REST){const l=K[s].filter(k=>(p=='gz'?'gx':p)in k).map(k=>[k.t,k[p]??0,hitT.some(h=>near(h,k.t))]);if(!l.length)l.push([0,REST[p],0]);T[s][p]=l}};build('blue');build('red');
function curve(l,t){let i=0;const n=l.length;if(t<=l[0][0])return l[0][1];if(t>=l[n-1][0])return l[n-1][1];while(l[i+1][0]<=t)i++;const[t0,v0,h0]=l[i],[t1,v1,h1]=l[i+1],d=t1-t0,u=(t-t0)/d,s=v1-v0;
 const tan=(j,out)=>{if(j<=0||j>=n-1)return 0;const a=(l[j][1]-l[j-1][1])/(l[j][0]-l[j-1][0]),b=(l[j+1][1]-l[j][1])/(l[j+1][0]-l[j][0]);if(a*b<=0)return 0;return 2*a*b/(a+b)};
 const m0=h0?0:tan(i)*d,m1=h1?1.9*s:tan(i+1)*d,u2=u*u,u3=u2*u;return(2*u3-3*u2+1)*v0+(u3-2*u2+u)*m0+(-2*u3+3*u2)*v1+(u3-u2)*m1}
// feet take real steps: one at a time, planted in between
const steps={blue:[],red:[]};
for(const s in K){const ks=K[s].filter(k=>'nx'in k&&'fx'in k),out={nx:[],fx:[]};for(let i=0;i+1<ks.length;i++){const a=ks[i],b=ks[i+1],dn=b.nx-a.nx,df=b.fx-a.fx,m=Math.max(Math.abs(dn),Math.abs(df));if(m<.02)continue;
  if(b.slide){for(const p of['nx','fx'])out[p].push([a.t,b.t,a[p],b[p],0]);continue}
  const mid=(dn+df)/2,k=Math.max(1,Math.round(m/.8)),L=(b.t-a.t),w=L/(2*k),first=(mid>0)===(a.nx<a.fx)?'nx':'fx',ord=[first,first=='nx'?'fx':'nx'];
  for(let q=0;q<2*k;q++){const p=ord[q%2],r=q>>1,d=b[p]-a[p];if(Math.abs(d)<.02)continue;const t0=a.t+q*w-(q?w*.18:0),t1=Math.min(b.t,a.t+(q+1)*w+w*.12);out[p].push([t0,t1,a[p]+d*r/k,a[p]+d*(r+1)/k,1])}}
 steps[s]=out}
function foot(s,p,t){const l=steps[s][p];let x=T[s][p][0][1],y=0;for(const[t0,t1,a,b,up]of l){if(t<t0)break;const u=clamp((t-t0)/(t1-t0));x=lerp(a,b,up?smooth(u):1-(1-u)**2.2);y=up&&u<1?Math.sin(u*Math.PI)*Math.min(.2,.06+Math.abs(b-a)*.2):0}return[x,y]}
export function numbers(s,t){const q={};for(const p in REST)q[p]=curve(T[s][p],t);for(const p in FEET){const[x,y]=foot(s,p,t),k=FEET[p];q[p]=x;q[k]=Math.max(y,q[k])}
 // a kicking foot is keyed on its own
 for(const p in FEET){const l=T[s][p],k=K[s].filter(o=>FEET[p]in o&&o[FEET[p]]>.3);for(const o of k){const w=1-clamp(Math.abs(t-o.t)/.26);if(w>0){q[p]=lerp(q[p],o[p],smooth(w));q[FEET[p]]=lerp(0,o[FEET[p]],smooth(w))}}}
 // rolling over the head: the body rises just enough that the head never goes into the ground
 const up=1-Math.cos(q.flip*RAD);if(up>.2){const F=frame(q),l=F.le*.6,k=.14-F.at(F.ch[0],F.ch[1],0)[1]-F.dir(Math.sin(l)*.2+.03,Math.cos(l)*.2,0)[1];if(k>-.4)q.y+=(k+Math.hypot(k,.04))/2*smooth(clamp(up*1.5-.3))}return q}
// where the hands must be so that the weapon passes through the contact point
function solve(q,ang,c,pr=[.34,-.06]){const F=frame(q),d=aim({...q,a:ang-0,az:0},{dir:(f,u,z)=>frame({...q,flip:0}).dir(f,u,z)}),pref=V.add(F.chest,frame({...q,flip:0}).dir(...pr,0)),s=clamp(V.dot(V.sub(c,pref),d),.2,.86);return{grip:V.add(c,d,-s),dir:d,s}}
export const warnings=[];
for(const h of clashes)for(const[s,a,a2]of[['blue',h.b,h.b2??h.b],['red',h.r,h.r2??h.r]])for(const[t,ang,c]of h.hold?[[h.t,a,h.c],[h.t+h.hold,a2,[...h.c2,0]]]:[[h.t,a,h.c]]){const q=numbers(s,t),w=solve(q,ang,c,s=='blue'?h.pb:h.pr),F=frame(q),g=F.from(w.grip,F.chest),j=joints({...q},s,{grip:w.grip,dir:w.dir});if(j.over>.012)warnings.push(`${h.n||'x'} ${s} t${t.toFixed(2)} arm short by ${(j.over*100).toFixed(0)}cm`);
 for(const[p,v]of[['a',ang+q.flip*0],['az',0],['gx',g[0]],['gy',g[1]],['gz',g[2]]]){const l=T[s][p],i=l.findIndex(k=>near(k[0],t));if(i>=0)l.splice(i,1);l.push([t,v,near(t,h.t)||t>h.t]);l.sort((x,y)=>x[0]-y[0])}}
export function lockAt(t){return clashes.find(h=>t>=h.t-1e-6&&t<=h.t+h.hold+1e-6)}
export function weaponAt(s,t,q){const f=fly.find(f=>f.side==s&&t>f.t0&&(t<f.t1||f.to));if(f){const u=clamp((t-f.t0)/(f.t1-f.t0)),A=joints(numbers(s,f.t0),s).weapon,E=f.to?{grip:[...f.to,0]}:joints({...numbers(s,f.t1),free:0},s).weapon,g=V.mix(A.grip,E.grip,u);g[1]+=4*f.up*u*(1-u);
  const ang=w=>Math.atan2(w.dir[1],w.dir[0]),a0=ang(A),a1=f.to?0:ang(E),turn=Math.round(f.spin/360)*Math.PI*2,a=lerp(a0,a1+turn,u);return{grip:g,dir:[Math.cos(a),Math.sin(a),0],fixed:1,flying:1}}
 const h=lockAt(t);if(h){const u=h.hold?smooth((t-h.t)/h.hold):0,c=h.hold?V.mix(h.c,[...h.c2,0],u):h.c,k=s=='blue'?'b':'r',shake=h.grind?Math.sin(t*61)*.006:0,w=solve(q,lerp(h[k],h[k+'2']??h[k],u),[c[0]+shake,c[1],0],h['p'+k]);return{grip:w.grip,dir:w.dir}}return null}
export function contactAt(t){const h=lockAt(t);if(!h)return null;return h.hold?V.mix(h.c,[...h.c2,0],smooth((t-h.t)/h.hold)):h.c}
export function poseAt(t){const o={};for(const s of['blue','red']){const q=numbers(s,t);o[s]=joints(q,s,weaponAt(s,t,q))}return o}

// ---- a missed prompt: blue is hit, staggers, comes back into the same pose; or stays down --------------
const HIT=.16,DOWN=.55,BACK=1.25;
export const MISS=BACK,KO=1.7;
export function missPose(h,u,ko){const o={},back=h.back??h.t,w=u<HIT?1-(1-u/HIT)**2:u<DOWN||ko?1:1-smooth((u-DOWN)/(BACK-DOWN)),from=u<DOWN||ko?h.t:back,sd=numbers('blue',h.t).x<numbers('red',h.t).x?1:-1;
 for(const s of['blue','red']){const q=numbers(s,from),near=(v,m,o=0)=>Math.round((v-o)/m)*m+o,S={...q},f=s=='blue'?sd:-sd,yaw=near(q.yaw,360,f>0?0:180),base=Math.round(q.a/360)*360;S.yaw=yaw;S.flip=near(q.flip,360);S.az=0;S.gz=0;S.tw=0;S.free=0;S.two=s=='red'?1:0;
  if(s=='blue'){const k=smooth(clamp((u-HIT*.8)/.3));Object.assign(S,{x:q.x-f*(.1+.42*k),y:.78,lean:lerp(-30,24,ko?0:k),air:0,nx:q.x-f*(.55+.3*k),fx:q.x-f*(-.1+.3*k),ny:0,fy:0,gx:.05,gy:-.34,a:base+lerp(75,-58,k),two:0,hx:lerp(.3,.16,k),hy:lerp(.12,-.3,k)});
   if(ko){const v=smooth(clamp((u-.12)/.5));S.x-=f*.75*v;S.flip-=90*v;S.y=lerp(.8,.13,v*v)+Math.sin(v*Math.PI)*.18;S.lean=lerp(-34,0,v);S.air=v;S.lnx=.02;S.lny=-.93;S.lfx=.2;S.lfy=-.7;S.gx=.12;S.gy=lerp(-.3,-.14,v);S.a=base+lerp(20,-72,v);S.hx=.02;S.hy=-.4}}
  else{const k=ko?smooth(clamp((u-.6)/.8)):smooth(clamp((u-.24)/.3));Object.assign(S,{x:q.x+f*lerp(.2,.05,k),y:lerp(.76,.92,k),lean:lerp(30,4,k),air:0,nx:q.x-.45,fx:q.x+.45,ny:0,fy:0,gx:lerp(.42,.2,k),gy:lerp(-.14,-.3,k),a:base+lerp(-8,ko?-50:62,k),two:ko?1-k:1,hx:0,hy:-.5})}
  const m={};for(const p in REST)m[p]=lerp(q[p],S[p],w);o[s]=joints(m,s)}return o}

// ---- camera: one track shared by every universe ----------------------------------------
const HZ=60,N=Math.ceil((END+.1)*HZ),raw=[];for(let i=0;i<N;i++){const b=numbers('blue',i/HZ),r=numbers('red',i/HZ),d=Math.abs(b.x-r.x),hi=Math.max(b.y,r.y);raw.push([(b.x+r.x)/2,Math.min(clamp(760/(d/2+1.75),195,290),750/(hi+1.4)),0])}
const G=[...Array(61)].map((_,i)=>Math.exp(-(((i-30)/13)**2))),cam=raw.map((_,i)=>[0,1,2].map(k=>{let a=0,w=0;for(let j=-30;j<=30;j++){const v=raw[clamp(i+j,0,N-1)];a+=v[k]*G[j+30];w+=G[j+30]}return a/w}));
export function camAt(t){const f=clamp(t*HZ,0,N-1.001),i=f|0,u=f-i;const[x,s,y]=cam[i].map((v,k)=>lerp(v,cam[Math.min(N-1,i+1)][k],u));return{x,s,y}} // s = pixels per metre, y = lift; ground line sits at 780 of 900
// the point the fight is about right now: runs smoothly through every contact point. 3D universes shift their lens so that it lands on project(focusAt(t),camAt(t)).
const FP=[[0,0,1.3]];for(const h of clashes){FP.push([h.t,h.c[0],h.c[1]]);if(h.hold)FP.push([h.t+h.hold,h.c2[0],h.c2[1]])}FP.push([D+28.2,2.2,.8],[END,2.2,.9]);
export function focusAt(t){let i=0;while(i<FP.length-2&&FP[i+1][0]<=t)i++;const h=lockAt(t);if(h)return contactAt(t);const a=FP[i],b=FP[i+1],u=smooth((t-a[0])/(b[0]-a[0]));return[lerp(a[1],b[1],u),lerp(a[2],b[2],u),0]}
export const project=(p,c)=>[800+(p[0]-c.x)*c.s,780-(p[1]-c.y)*c.s];

// ---- sounds follow the bodies: steps and swings are read off the curves ----------------
export const events=[];
for(const s of['blue','red']){for(const p in FEET)for(const[t0,t1,a,b,up]of steps[s][p])if(numbers(s,t1).air<.3)events.push({t:t1,k:up?'step':'slide',s,v:Math.min(1,Math.abs(b-a)),d:t1-t0});
 let on=0,best=0,bt=0,pv=null;for(let t=0;t<END;t+=1/120){const q=numbers(s,t),j=joints(q,s,weaponAt(s,t,q)),v=pv?V.len(V.sub(j.weapon.tip,pv))*120:0;pv=j.weapon.tip;if(v>6.5){on=1;if(v>best){best=v;bt=t}}else if(on){events.push({t:Math.max(0,bt-.06),k:'swing',s,v:clamp(best/22)});on=best=0}}
 const A=T[s].air;for(let i=1;i<A.length;i++)if(A[i-1][1]>.6&&A[i][1]<.1)events.push({t:A[i][0],k:'land',s,v:1})}
events.push({t:10.7,k:'thud',s:'blue',v:.9},{t:16.66,k:'thud',s:'red',v:.5},{t:27.2,k:'thud',s:'red',v:.9},{t:D+22.36,k:'catch',s:'blue',v:.8},{t:D+27.72,k:'fall',s:'red',v:1},{t:D+28,k:'drop',s:'red',v:.8});events.forEach(e=>{if(e.k=='slide')e.t-=e.d});events.sort((a,b)=>a.t-b.t);
