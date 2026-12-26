// Where each card of words.js appears: seg + at = the place in the run, side = left or right. Same order as the cards there.
const PLACES=[
{seg:'track',at:.13,side:'r'},
{seg:'track',at:.42,side:'l'},
{seg:'track',at:.72,side:'r'},
{seg:'mount',at:.20,side:'r'},
{seg:'mount',at:.52,side:'l'},
{seg:'mount',at:.85,side:'r'},
{seg:'road',at:.07,side:'l'},
{seg:'road',at:.19,side:'r'},
{seg:'road',at:.31,side:'l'},
{seg:'road',at:.45,side:'r'},
{seg:'road',at:.60,side:'l'},
{seg:'road',at:.90,side:'r'},
{seg:'race',at:.17,len:.47,side:'l'},
{seg:'race',at:.80,side:'r',after:1},
{seg:'pace',at:.15,side:'l'},
{seg:'pace',at:.37,side:'r'},
{seg:'pace',at:.59,side:'l'},
{seg:'pace',at:.83,side:'r'},
];
export const CARDS=PLACES.map((p,i)=>({...p,...WORDS.cards[i]}));
