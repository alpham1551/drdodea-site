/* Physical Build model, draft v0.2 (19.12.2026).
   Everything marked "pending" was drafted by Claude and still needs a source or Andrei's review.
   Demo character values are made up. */

/* ---- 16 stats (the "skill list" of the character) ---- */
const STATS = [
  {k:'str', n:'Strength',           d:'Maximum force you can produce.',                         t:'1-rep max or push-up / pull-up max, relative to body weight', by:'Strength training, calisthenics, grappling, rowing'},
  {k:'pow', n:'Power',              d:'Force produced fast: jumps, throws, punches.',          t:'Standing broad jump, vertical jump, medicine-ball throw',      by:'Olympic lifting, sprinting, striking, jumps'},
  {k:'spd', n:'Speed',              d:'How fast you move from A to B.',                         t:'30 m sprint time',                                             by:'Sprinting, team games, racket sports'},
  {k:'agi', n:'Agility',            d:'Changing direction quickly and under control.',          t:'Illinois or 5-10-5 agility run',                               by:'Team games, racket sports, combat'},
  {k:'aer', n:'Aerobic endurance',  d:'Keeping going for a long time.',                         t:'VO2max estimate, Cooper 12-minute run, 5 km time',              by:'Running, cycling, swimming, rowing, walking'},
  {k:'ana', n:'Anaerobic capacity', d:'Repeated hard efforts of 10 s to 2 min.',                t:'400 m time, repeated-sprint test',                             by:'Intervals, combat rounds, team games'},
  {k:'mus', n:'Muscular endurance', d:'Many reps or long holds before failure.',                t:'Max push-ups, plank hold, squats in 60 s',                     by:'Calisthenics, bands, paddling, climbing'},
  {k:'mob', n:'Mobility',           d:'Range of motion you can use with control.',              t:'Sit-and-reach, deep-squat and shoulder tests',                  by:'Yoga, gymnastics, dance, BJJ'},
  {k:'bal', n:'Balance',            d:'Staying stable on small or moving supports.',            t:'Single-leg stance with eyes closed (seconds)',                 by:'Board sports, skiing, yoga, slacklining'},
  {k:'coo', n:'Coordination',       d:'Linking body parts in time and rhythm.',                 t:'Skill-specific drills, juggling and rope tests',               by:'Dance, gymnastics, racket and ball sports'},
  {k:'pre', n:'Precision',          d:'Hitting a small target on purpose.',                     t:'Target score at a fixed distance',                             by:'Archery, shooting, darts, golf, billiards'},
  {k:'rea', n:'Reaction time',      d:'How fast you respond to what you see or hear.',          t:'Light-board or ruler-drop test (ms)',                          by:'Combat, fencing, racket sports, goalkeeping'},
  {k:'gri', n:'Grip',               d:'Hand and forearm strength and endurance.',               t:'Hand dynamometer (kg), dead hang (s)',                         by:'Climbing, grappling, rowing, strongman'},
  {k:'foc', n:'Focus',              d:'Holding attention and calm under load.',                  t:'Pending: no adult sport norm found yet',                       by:'Shooting, archery, endurance, chess'},
  {k:'ner', n:'Nerve',              d:'Acting well despite risk, height or speed.',             t:'Pending: rated by discipline level, not a lab test',            by:'Skeleton, ski jumping, surfing, combat, riding'},
  {k:'dur', n:'Durability',         d:'Taking impact and volume without breaking down.',        t:'Pending: training-load history and injury-free weeks',          by:'Ultra running, rugby, grappling, MMA'}
];
const SK = STATS.map(s => s.k);
const STAT_BY = Object.fromEntries(STATS.map(s => [s.k, s]));

/* ---- level curve 1–100: RuneScape-shaped, XP to reach level L ---- */
const XP_AT = (() => { const a = [0, 0]; let p = 0; for (let l = 1; l < 100; l++) { p += Math.floor(l + 300 * Math.pow(2, l / 7)); a.push(Math.floor(p / 4)); } return a; })();
const levelOf = xp => { let L = 1; while (L < 100 && XP_AT[L + 1] <= xp) L++; return L; };
const RANKS = [[1,'Rookie'],[10,'Amateur'],[25,'Contender'],[45,'Pro'],[65,'Elite'],[85,'Legend']];
const rankOf = L => RANKS.filter(r => L >= r[0]).pop()[1];
/* session XP = MET x minutes x effort multiplier (effort 1 → 0.6, 10 → 1.5), split by the sport's stat profile */
const effortMult = e => 0.5 + e / 10;

/* ---- families ---- */
const FAMILIES = [
  ['end','Endurance on foot','#38e0b4'],['whl','Cycling & wheels','#2fc6e6'],['swm','Swimming & diving','#4f9dff'],['pad','Paddle & row','#7f9cff'],
  ['sai','Sailing & wind','#a7b9ff'],['brd','Board & action','#9a86ff'],['snw','Snow & ice','#d6ecff'],['clm','Climbing & mountain','#e0a86a'],
  ['stg','Strength & lifting','#c38cff'],['bod','Gymnastics, dance & body','#5fe3ff'],['str','Striking combat','#ff5d5d'],['grp','Grappling combat','#ff79c6'],
  ['wpn','Weapon combat','#ff9a8a'],['tgt','Precision & shooting','#ffd25a'],['net','Racket & net','#a6e85a'],['inv','Invasion team games','#ff9a3d'],
  ['bat','Bat & field','#ffc773'],['eqn','Equestrian & animal','#e2bb8c'],['mot','Motor & air','#b7c0dd'],['mnd','Mind & e-sports','#9aa3cc']
].map(([id, name, color]) => ({id, name, color}));
const FAM = Object.fromEntries(FAMILIES.map(f => [f.id, f]));

/* ---- stat profiles (percent of a session's XP), family default + sport overrides; pending review ---- */
const P = s => Object.fromEntries(s.split(' ').map(x => [x.slice(0, 3), +x.slice(3)]));
const FAM_PROFILE = {
  end:P('aer30 mus20 dur20 ana10 foc10 mob5 bal5'), whl:P('aer30 mus20 pow15 ana10 bal10 dur10 foc5'), swm:P('aer30 mus20 mob15 coo10 str10 ana10 foc5'),
  pad:P('aer25 str20 mus20 pow10 bal10 gri10 coo5'), sai:P('bal20 coo15 foc15 str15 gri10 rea10 dur10 ner5'), brd:P('bal30 coo20 agi15 ner15 pow10 rea10'),
  snw:P('bal25 pow15 coo15 ner15 mus10 aer10 dur10'), clm:P('gri25 str20 mob15 foc10 ner10 bal10 mus10'), stg:P('str40 pow25 mus15 gri10 dur10'),
  bod:P('str20 mob20 bal20 coo20 mus10 foc10'), str:P('pow20 spd20 coo15 ana15 rea15 dur10 ner5'), grp:P('str20 mus20 ana15 mob10 dur15 bal10 ner10'),
  wpn:P('rea25 spd20 coo20 agi15 foc10 ner10'), tgt:P('pre40 foc30 bal10 ner10 coo10'), net:P('agi20 rea20 coo20 spd15 ana10 pre10 aer5'),
  inv:P('aer20 agi20 spd15 ana15 coo10 rea10 dur10'), bat:P('coo25 rea20 pre20 pow15 spd10 foc10'), eqn:P('bal25 coo20 ner20 str10 foc10 dur10 gri5'),
  mot:P('rea25 foc25 ner25 coo15 dur10'), mnd:P('foc60 rea20 coo10 pre10')
};
const SPORT_PROFILE = {
  'Walking':P('aer60 dur25 mus15'),'Hiking':P('aer45 dur25 mus20 bal10'),'Road running':P('aer45 mus20 dur20 foc10 spd5'),'Track running':P('spd30 pow20 ana20 aer20 coo10'),
  'Trail running':P('aer40 mus20 bal15 dur15 foc10'),'Ultramarathon':P('aer45 dur25 mus15 foc15'),'Triathlon':P('aer50 mus25 dur20 foc5'),
  'Cross-country skiing':P('aer45 mus25 coo15 bal15'),'Rowing':P('aer30 str20 pow20 mus20 ana10'),'Pool swimming':P('aer35 mus20 mob15 coo15 str10 ana5'),
  'Calisthenics':P('str35 mus20 bal15 gri15 mob10 coo5'),'Resistance-band training':P('str40 mus35 mob15 gri10'),'Strength training':P('str45 pow20 mus15 gri10 dur10'),
  'Powerlifting':P('str60 pow15 gri10 dur15'),'Olympic weightlifting':P('pow45 str30 mob15 coo10'),'Strongman':P('str45 gri20 pow15 dur20'),'Arm wrestling':P('str40 gri40 pow20'),
  'Artistic gymnastics':P('str25 mob20 bal20 coo20 pow10 ner5'),'Yoga':P('mob45 bal25 foc20 str10'),'Breaking':P('pow25 str20 coo20 mob20 agi15'),'Parkour':P('agi25 pow20 bal20 coo15 ner20'),
  'Boxing':P('pow20 spd20 ana20 rea20 dur10 coo10'),'Shadowboxing':P('coo25 spd20 ana20 agi15 aer10 pow10'),'MMA':P('str15 pow15 ana15 rea15 dur15 mus15 ner10'),
  'Brazilian jiu-jitsu':P('str15 mus20 mob20 ana10 dur10 foc15 bal10'),'Sumo':P('str40 pow30 bal20 dur10'),'Fencing':P('rea30 spd25 agi20 foc15 coo10'),
  'Football':P('aer25 agi20 spd15 ana15 coo15 rea10'),'Basketball':P('pow20 agi20 coo20 spd15 ana15 rea10'),'Tennis':P('agi20 rea20 coo20 pre15 spd15 ana10'),
  'Target archery':P('pre40 foc25 str15 mus10 ner10'),'Rifle shooting':P('pre45 foc35 ner15 bal5'),'Darts':P('pre55 foc35 coo10'),'Golf':P('pre35 coo25 foc25 pow15'),
  'Alpine skiing':P('bal25 pow20 ner20 mus15 coo10 rea10'),'Skeleton':P('ner35 pow25 spd20 foc20'),'Bobsleigh':P('pow35 spd25 str20 ner20'),'Luge':P('ner35 foc25 coo20 str20'),
  'Show jumping':P('bal25 ner25 coo20 foc15 str10 dur5'),'Bouldering':P('gri30 str25 mob15 pow15 foc15'),'Sport climbing':P('gri25 str20 mus20 foc15 mob10 ner10'),
  'Chess':P('foc80 rea10 pre10'),'Surfing':P('bal30 aer15 mus15 coo15 ner15 pow10')
};

/* ---- skills: family templates + sport-specific lists. [name, main stat]. All pending review. ---- */
const S = s => s.split(';').map(x => { const [n, k] = x.split(':'); return [n.trim(), k]; });
const FAM_SKILLS = {
  end:S('Pacing:foc;Cadence:coo;Aerobic base:aer;Threshold:ana;Hills:mus;Fuelling:foc;Recovery:dur;Long effort:aer'),
  whl:S('Pedal stroke:coo;Bike handling:bal;Cornering:ner;Climbing:mus;Sprinting:pow;Group riding:rea;Pacing:foc;Maintenance:foc'),
  swm:S('Breathing:aer;Body position:bal;Catch & pull:str;Kick:mus;Turns:coo;Starts:pow;Open-water sighting:foc;Pacing:foc'),
  pad:S('Catch:coo;Drive:pow;Recovery stroke:coo;Balance in the boat:bal;Steering:foc;Rate control:aer;Starts:pow;Endurance pieces:mus'),
  sai:S('Trim:foc;Helming:coo;Tacking:agi;Gybing:bal;Reading wind:foc;Hiking out:mus;Starts:rea;Rigging:foc'),
  brd:S('Stance:bal;Pop:pow;Carving:coo;Turns:agi;Falls & bails:dur;Spins:coo;Grabs:mob;Reading terrain:rea'),
  snw:S('Stance:bal;Edging:coo;Turns:agi;Speed control:ner;Terrain:bal;Starts:pow;Line choice:foc;Falls:dur'),
  clm:S('Footwork:bal;Grip positions:gri;Body tension:str;Route reading:foc;Clipping:coo;Falling:ner;Rope work:foc;Endurance burns:mus'),
  stg:S('Squat:str;Hinge:str;Press:str;Pull:str;Bracing:dur;Explosive lifts:pow;Accessories:mus;Programming:foc'),
  bod:S('Body line:str;Handstand:bal;Rolls:coo;Flexibility:mob;Jumps:pow;Spins:coo;Holds:mus;Choreography:foc'),
  str:S('Stance & guard:bal;Footwork:agi;Straight strikes:spd;Hooks & curves:pow;Kicks:mob;Defence:rea;Combinations:coo;Ring IQ:foc;Conditioning:ana'),
  grp:S('Base & posture:bal;Grips:gri;Takedowns:pow;Throws:coo;Pins:str;Escapes:mob;Submissions:foc;Scrambles:ana'),
  wpn:S('Guard:foc;Footwork:agi;Distance:rea;Attacks:spd;Parries:rea;Ripostes:coo;Feints:foc;Forms:coo'),
  tgt:S('Stance:bal;Grip:gri;Aiming:pre;Trigger or release:pre;Breathing:foc;Shot routine:foc;Reading conditions:foc;Equipment tuning:coo'),
  net:S('Grip:gri;Footwork:agi;Serve:pre;Return:rea;Forehand:coo;Backhand:coo;Net play:rea;Tactics:foc'),
  inv:S('First touch:coo;Passing:pre;Shooting:pow;Dribbling:agi;Defending:rea;Positioning:foc;Sprinting:spd;Repeated efforts:ana'),
  bat:S('Batting:coo;Bowling or pitching:pre;Catching:rea;Throwing:pow;Fielding:agi;Running between bases:spd;Game reading:foc'),
  eqn:S('Seat:bal;Aids:coo;Rhythm:coo;Partner care:foc;Jumping or obstacles:ner;Speed control:foc;Falls:dur'),
  mot:S('Line choice:foc;Braking:rea;Throttle control:coo;Race starts:rea;Body position:dur;Setup:foc;Risk control:ner'),
  mnd:S('Openings:foc;Tactics:foc;Strategy:foc;Endgame:foc;Time management:rea;Pattern memory:foc;Tilt control:ner')
};
const SPORT_SKILLS = {
  'Road running':S('Easy aerobic run:aer;Tempo:ana;Intervals:spd;Long run:aer;Cadence:coo;Downhill running:mus;Race pacing:foc;Strides:spd;Recovery:dur'),
  'Trail running':S('Technical downhill:bal;Power hiking:mus;Climbing:mus;Rock footwork:coo;Navigation:foc;Night running:foc;Fuelling:foc;Vertical metres:aer'),
  'Ultramarathon':S('Back-to-back long runs:dur;Fuelling plan:foc;Night section:foc;Heat & cold:dur;Drop-bag logistics:foc;Pace discipline:foc;Foot care:dur;Low and slow:aer'),
  'Walking':S('Daily steps:aer;Brisk pace:aer;Posture:bal;Distance:dur;Hills:mus'),
  'Hiking':S('Pack carry:mus;Ascent:aer;Descent:bal;Navigation:foc;Scrambling:gri;Multi-day:dur'),
  'Calisthenics':S('Push-up:str;Pull-up:str;Dip:str;Squat:mus;Hollow body:str;L-sit:str;Handstand:bal;Muscle-up:pow;Front lever:str;Back lever:str;Planche:str;Pistol squat:bal;Human flag:str;Dead hang:gri'),
  'Yoga':S('Sun salutation:mus;Forward folds:mob;Hip openers:mob;Backbends:mob;Twists:mob;Standing balances:bal;Arm balances:str;Inversions:bal;Breath control:foc;Meditation:foc'),
  'Shadowboxing':S('Stance:bal;Footwork:agi;Jab:spd;Cross:pow;Hook:pow;Uppercut:pow;Head movement:rea;Combinations:coo;Round pacing:ana'),
  'Boxing':S('Stance:bal;Footwork:agi;Jab:spd;Cross:pow;Hook:pow;Uppercut:pow;Slips & rolls:rea;Blocking:rea;Counters:rea;Combinations:coo;Clinch:str;Round pacing:ana'),
  'MMA':S('Striking:pow;Kicks:mob;Clinch:str;Takedowns:pow;Takedown defence:bal;Ground and pound:pow;Guard:mob;Submissions:foc;Get-ups:mus;Cage work:str;Scrambles:ana;Fight IQ:foc'),
  'Brazilian jiu-jitsu':S('Shrimping:mob;Closed guard:mob;Guard passing:str;Mount:bal;Side control:str;Back control:gri;Sweeps:coo;Escapes:mob;Chokes:gri;Joint locks:foc;Takedowns:pow;Leg locks:foc'),
  'Strength training':S('Back squat:str;Deadlift:str;Bench press:str;Overhead press:str;Barbell row:str;Pull-up:str;Lunge:bal;Hip thrust:pow;Carries:gri;Core:dur'),
  'Resistance-band training':S('Band row:str;Band press:str;Band squat:mus;Pull-apart:mus;Face pull:mob;Band deadlift:str;Pallof press:dur;Shoulder dislocates:mob'),
  'Powerlifting':S('Squat:str;Bench press:str;Deadlift:str;Bracing:dur;Commands & rules:foc;Peaking:foc;Accessory work:mus'),
  'Pool swimming':S('Freestyle:aer;Backstroke:coo;Breaststroke:coo;Butterfly:pow;Flip turns:coo;Dives:pow;Bilateral breathing:aer;Kick sets:mus'),
  'Road cycling':S('Pedalling cadence:coo;Climbing:mus;Descending:ner;Cornering:bal;Pack riding:rea;Time trial:aer;Sprinting:pow;Fuelling:foc'),
  'Football':S('First touch:coo;Short passing:pre;Long passing:pre;Shooting:pow;Heading:ner;Dribbling:agi;Tackling:rea;Positioning:foc;Pressing:ana;Set pieces:pre;Goalkeeping:rea'),
  'Basketball':S('Ball handling:coo;Jump shot:pre;Layup:coo;Free throw:pre;Passing:rea;Rebounding:pow;Defence:agi;Pick and roll:foc;Fast break:spd'),
  'Tennis':S('Forehand:coo;Backhand:coo;First serve:pow;Second serve:pre;Return:rea;Volley:rea;Overhead:pow;Footwork:agi;Slice:coo;Tactics:foc'),
  'Target archery':S('Stance:bal;Nocking:coo;Draw:str;Anchor:pre;Expansion:foc;Release:pre;Follow-through:bal;Aiming:pre;Wind reading:foc;Bow tuning:coo'),
  'Rifle shooting':S('Prone position:bal;Standing position:bal;Kneeling position:bal;Natural point of aim:pre;Trigger control:pre;Breathing:foc;Follow-through:foc;Reading wind:foc;Safe handling:foc'),
  'Alpine skiing':S('Snowplough:bal;Parallel turns:coo;Carving:coo;Moguls:agi;Off-piste:ner;Steeps:ner;Slalom gates:agi;Speed:ner;Falling safely:dur'),
  'Skeleton':S('Sprint start:spd;Loading onto the sled:coo;Body position:foc;Steering:coo;Line through curves:foc;G-force tolerance:dur;Sled preparation:foc'),
  'Bobsleigh':S('Push start:pow;Loading:coo;Driving:foc;Braking:rea;Team timing:coo;Sled preparation:foc'),
  'Show jumping':S('Seat:bal;Rhythm:coo;Distance seeing:foc;Turns:coo;Combinations:ner;Course walking:foc;Horse care:foc'),
  'Bouldering':S('Footwork:bal;Crimps:gri;Slopers:gri;Pinches:gri;Heel hooks:mob;Dynos:pow;Mantles:str;Compression:str;Route reading:foc;Falling:ner'),
  'Rowing':S('Catch:coo;Leg drive:pow;Body swing:mus;Finish:coo;Recovery:coo;Rate changes:ana;Steady state:aer;Starts:pow;Balance:bal'),
  'Surfing':S('Paddling:aer;Duck dive:mus;Pop-up:pow;Bottom turn:coo;Top turn:coo;Cutback:coo;Tube riding:ner;Reading waves:foc'),
  'Chess':S('Openings:foc;Tactics:foc;Calculation:foc;Strategy:foc;Endgames:foc;Time management:rea;Blitz:rea'),
  'Artistic gymnastics':S('Floor:coo;Pommel horse:str;Rings:str;Vault:pow;Parallel bars:str;High bar:gri;Handstand:bal;Flexibility:mob;Landings:dur')
};

/* ---- documented pivots (tier A = documented pathway, B = athlete-background statistics) from the research report ---- */
const DOC_PIVOTS = [
  ['Artistic gymnastics','Diving','A','AIS talent-transfer pathway'],['Artistic gymnastics','Sport climbing','A','AIS talent-transfer pathway'],
  ['Artistic gymnastics','Freestyle skiing','A','Gymnasts into aerial skiing (AIS)'],['Rowing','Track cycling','A','UK talent transfer'],
  ['Road running','Triathlon','A','Constituent discipline'],['Pool swimming','Triathlon','A','Constituent discipline'],['Road cycling','Triathlon','A','Constituent discipline'],
  ['Freestyle wrestling','MMA','B','Most common base of UFC champions'],['Brazilian jiu-jitsu','MMA','B','Second most common champion base'],
  ['Boxing','MMA','B','Third most common champion base'],['Road running','Ultramarathon','B','Median 7 years of running before a first ultra']
];

/* ---- archetypes: target levels (1–100), app-defined, pending review ---- */
const L = s => { const o = Object.fromEntries(SK.map(k => [k, 20])); s.split(' ').forEach(x => o[x.slice(0, 3)] = +x.slice(3)); return o; };
const ARCHETYPES = [
  {n:'Ultra runner',   c:'#38e0b4', t:L('aer85 mus70 dur80 foc65 bal45 str35 mob40 ana45')},
  {n:'Fighter',        c:'#ff5d5d', t:L('pow70 spd65 agi65 ana75 rea70 dur70 str60 coo65 ner65 aer55 mus55 mob45 gri50')},
  {n:'Hybrid athlete', c:'#ffd25a', t:L('aer70 str65 pow55 mus65 ana60 dur65 mob45 bal45 gri50 spd45 agi45 foc50')},
  {n:'Powerlifter',    c:'#c38cff', t:L('str90 pow70 gri75 dur70 mus45 foc50')},
  {n:'Gymnast',        c:'#5fe3ff', t:L('str75 mob85 bal85 coo85 pow70 mus65 ner55 foc55 gri60')},
  {n:'Climber',        c:'#e0a86a', t:L('gri90 str70 mob60 mus70 foc65 ner60 bal55 pow50')},
  {n:'Swimmer',        c:'#4f9dff', t:L('aer80 mus70 mob65 coo65 str55 ana60 pow45')},
  {n:'Marksman',       c:'#e9c46a', t:L('pre90 foc85 ner70 bal60 str35 gri40')},
  {n:'Team all-rounder', c:'#ff9a3d', t:L('aer65 agi70 spd70 ana65 coo65 rea65 pow55 dur55 pre45')}
];

/* ---- demo character (made up) ---- */
const DEMO_LEVELS = {str:38,pow:24,spd:27,agi:22,aer:61,ana:33,mus:47,mob:31,bal:35,coo:29,pre:12,rea:18,gri:34,foc:40,ner:21,dur:49};
const DEMO_FRAC = {str:.62,pow:.18,spd:.4,agi:.71,aer:.88,ana:.35,mus:.52,mob:.27,bal:.66,coo:.12,pre:.45,rea:.3,gri:.8,foc:.55,ner:.2,dur:.74};
const DEMO_SPORT_LEVEL = {'Walking':55,'Road running':48,'Hiking':41,'Trail running':37,'Calisthenics':33,'Ultramarathon':29,'Resistance-band training':26,'Yoga':21,'Shadowboxing':18,'Strength training':14,'MMA':9,'Pool swimming':6};
const DEMO_BODYFAT = 0.42; /* 0 lean … 1 heavy; made up */

/* ---- helpers ---- */
const parseSports = raw => raw.split('\n').map((r, i) => { const [n, f, p, s, m, se, e, ic] = r.split('|'); return {i, n, f, p:[...p], s:[...s], m:[...m], se, e:+e, ic}; });
const profileOf = sp => { const p = SPORT_PROFILE[sp.n] || FAM_PROFILE[sp.f]; const o = Object.fromEntries(SK.map(k => [k, 0])); for (const k in p) o[k] = p[k]; return o; };
const skillsOf = sp => SPORT_SKILLS[sp.n] ? {list:SPORT_SKILLS[sp.n], template:false} : {list:FAM_SKILLS[sp.f], template:true};
const cosine = (a, b) => { let d = 0, x = 0, y = 0; for (const k of SK) { d += a[k] * b[k]; x += a[k] ** 2; y += b[k] ** 2; } return d / Math.sqrt(x * y || 1); };
/* fit: how much of the sport's demand your levels already cover; level 60 counts as fully covered (app-defined) */
const fitOf = (sp, lv) => { const p = profileOf(sp); let s = 0; for (const k of SK) s += p[k] * Math.min(1, lv[k] / 60); return Math.round(s); };
const pivotsOf = (sp, all) => {
  const doc = DOC_PIVOTS.filter(d => d[0] === sp.n || d[1] === sp.n).map(d => ({o:all.find(x => x.n === (d[0] === sp.n ? d[1] : d[0])), t:d[2], why:d[3]})).filter(x => x.o);
  const p = profileOf(sp), seen = new Set(doc.map(d => d.o.n));
  const sim = all.filter(o => o !== sp && !seen.has(o.n)).map(o => ({o, v:cosine(p, profileOf(o)) + (o.f === sp.f ? .04 : 0)})).sort((a, b) => b.v - a.v).slice(0, Math.max(0, 6 - doc.length))
    .map(x => ({o:x.o, t:x.o.f === sp.f ? 'C' : 'D', why:`${Math.round(x.v * 100)}% similar stat demands`}));
  return doc.concat(sim);
};
/* projected levels if you specialise in one sport for about 2 years (illustrative, app-defined) */
const projectLevels = (lv, sp) => { const p = profileOf(sp), mx = Math.max(...Object.values(p)); return Object.fromEntries(SK.map(k => [k, Math.min(99, Math.round(lv[k] + 45 * p[k] / mx))])); };
const FAT_SHIFT = {'Sumo':.45,'Strongman':.2,'Arm wrestling':.12,'Powerlifting':.08,'Highland games':.12};
const projectFat = (fat, sp) => { const p = profileOf(sp); const burn = (p.aer + p.mus * .6 + p.ana * .6) / 100; return Math.max(.05, Math.min(1, fat - burn * .55 - .06 + (FAT_SHIFT[sp.n] || 0))); };

/* ---- body shape from levels: cartoon proportions (illustrative only) ---- */
const bodyParams = (lv, fat) => {
  const n = k => lv[k] / 100;
  const mass = n('str') * .45 + n('pow') * .25 + n('gri') * .15 + n('dur') * .15;
  const endur = n('aer') * .6 + n('mus') * .2 + n('ana') * .2;
  const legs = n('pow') * .35 + n('spd') * .3 + n('agi') * .15 + n('aer') * .2;
  const cl = x => Math.max(0, Math.min(1, x));
  const M = cl((mass - .22) / .5), E = cl((endur - .3) / .5), G = cl((legs - .2) / .45);
  return {sh:27 + M * 25 + fat * 5, arm:8 + M * 17 + fat * 8 - E * 2, fore:7 + M * 11 + fat * 4, ws:17 + fat * 44 + M * 5, hp:22 + fat * 18 + G * 4 + M * 4,
    th:12 + G * 14 + M * 12 + fat * 14, ca:9 + G * 10 + M * 3 + fat * 4, nk:8 + M * 12 + fat * 4, pec:M, abs:fat < .28 ? 1 - fat / .28 : 0, belly:cl((fat - .3) / .6)};
};
/* draws the character as SVG markup in a 200 x 330 box */
const drawBody = (b, shirt) => {
  const c = 100, o = '#0d1b18', skin = '#eab98e', sh2 = '#e0a77a';
  const limb = (pts, w) => `<polyline points="${pts}" fill="none" stroke="${o}" stroke-width="${w + 6}" stroke-linecap="round" stroke-linejoin="round"/><polyline points="${pts}" fill="none" stroke="${skin}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const leg = s => { const x = c + s * b.hp * .5; return limb(`${x},184 ${x + s * 2},248`, b.th) + limb(`${x + s * 2},248 ${x + s},300`, b.ca) + `<ellipse cx="${x + s * 5}" cy="309" rx="15" ry="8" fill="${o}"/>`; };
  const arm = s => { const x = c + s * (b.sh - 5); return limb(`${x},94 ${x + s * 12},144`, b.arm) + limb(`${x + s * 12},144 ${x + s * 15},188`, b.fore) + `<circle cx="${x + s * 15}" cy="${194}" r="${b.fore * .55 + 3}" fill="${skin}" stroke="${o}" stroke-width="3"/>`; };
  const bl = (b.belly || 0) * 24;
  const torso = `M${c - b.sh},86 Q${c - b.sh - 3},116 ${c - b.ws},150 Q${c - b.ws - bl},166 ${c - b.hp},180 L${c + b.hp},180 Q${c + b.ws + bl},166 ${c + b.ws},150 Q${c + b.sh + 3},116 ${c + b.sh},86 Q${c},78 ${c - b.sh},86Z`;
  const pecs = b.pec > .3 ? `<path d="M${c - b.sh * .62},112 Q${c - b.sh * .3},${118 + b.pec * 6} ${c - 3},112 M${c + 3},112 Q${c + b.sh * .3},${118 + b.pec * 6} ${c + b.sh * .62},112" fill="none" stroke="${o}" stroke-opacity=".45" stroke-width="2.5" stroke-linecap="round"/>` : '';
  const abs = b.abs > .05 ? `<g stroke="${o}" stroke-opacity="${(.15 + b.abs * .35).toFixed(2)}" stroke-width="2" stroke-linecap="round"><path d="M${c},124 V168"/><path d="M${c - 10},134 H${c - 3} M${c + 3},134 H${c + 10} M${c - 10},148 H${c - 3} M${c + 3},148 H${c + 10}"/></g>` : '';
  const shorts = `<path d="M${c - b.hp - 3},170 L${c + b.hp + 3},170 L${c + b.hp + 6},${206} L${c + 4},${206} L${c},${192} L${c - 4},${206} L${c - b.hp - 6},${206}Z" fill="#1d2b3a" stroke="${o}" stroke-width="3" stroke-linejoin="round"/>`;
  return `${leg(-1)}${leg(1)}${shorts}${arm(-1)}${arm(1)}
    <path d="${torso}" fill="${shirt}" stroke="${o}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M${c - b.sh * .55},86 Q${c},${110} ${c + b.sh * .55},86" fill="${skin}" stroke="${o}" stroke-width="3"/>${pecs}${abs}
    <rect x="${c - b.nk / 2}" y="62" width="${b.nk}" height="22" rx="4" fill="${sh2}" stroke="${o}" stroke-width="3"/>
    <circle cx="${c}" cy="44" r="24" fill="${skin}" stroke="${o}" stroke-width="3"/>
    <path d="M${c - 24},40 Q${c - 22},16 ${c},18 Q${c + 24},16 ${c + 24},38 Q${c + 12},28 ${c - 4},30 Q${c - 16},30 ${c - 24},40Z" fill="#2b1d14" stroke="${o}" stroke-width="3" stroke-linejoin="round"/>
    <circle cx="${c - 8}" cy="46" r="2.6" fill="${o}"/><circle cx="${c + 8}" cy="46" r="2.6" fill="${o}"/>
    <path d="M${c - 7},55 Q${c},60 ${c + 7},55" fill="none" stroke="${o}" stroke-width="2.5" stroke-linecap="round"/>`;
};
const lerpBody = (a, b, t) => Object.fromEntries(Object.keys(a).map(k => [k, a[k] + (b[k] - a[k]) * t]));
const iconSvg = (key, cls = '') => { const i = ICONS[key]; return i ? `<svg class="${cls}" viewBox="${i[0]}" aria-hidden="true">${i[1]}</svg>` : ''; };
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
