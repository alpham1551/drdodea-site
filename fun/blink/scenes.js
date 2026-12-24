// The 12 moments. Pictures are laid out in "px": 23.4 px = 1 degree, x 960 = straight ahead, y 596 = the horizon.
const N=(season,time,o)=>({season,time,...o});
export const SCENES=[
N('spring','sunrise',{sky:['#2f7899','#62afbd','#b5d8c4','#fbd0a4','#ffe9bd'],sun:'#fffbea',far:'#c4d0b8',near:'#3a7a72',sea:['#ffe0b6','#8ecabf','#36808e'],glint:'#fff3d8',sand:['#ecc59b','#b08f78'],foam:'#fff6e4',fg:'#1f4040',leaf:['#4a6a4c','#8dac62','#f2b3c0'],cloud:['#fff3da','#a9d0c8'],
 cap:0.42,at:[-11.5,3.2],mist:.75,rays:.8,glow:1,glints:.9,dim:.35,fall:'none',props:['boat','flowers','balloon0','balloon1','balloon2']}),
// the 14th of February
N('spring','midday',{sky:['#2a80b0','#55aaca','#8fcdd4','#c6e7dc','#eef5dc'],sun:'#ffffff',far:'#a5cdc4',near:'#35806a',sea:['#cdeee0','#5cc0c4','#1f7d9c'],glint:'#ffffff',sand:['#f2dcac','#d3b384'],foam:'#ffffff',fg:'#235443',leaf:['#c06a8c','#ef9fb8','#ffdfe7'],cloud:['#ffffff','#cde6ea'],
 cap:0.34,at:[-6,18],mist:.12,rays:.5,glow:.7,glints:.35,dim:.08,fall:'hearts',props:['boatsea','flowers','rug','sandheart']}),
N('spring','sunset',{sky:['#4a3a78','#8d4f93','#d9708f','#f9a18a','#ffd9a8'],sun:'#fff6dc',far:'#dd8f98',near:'#4a3566',sea:['#ffc39a','#b8688f','#4a3a78'],glint:'#ffeac8',sand:['#cb8d88','#704d6a'],foam:'#ffdcc4',fg:'#281d42',leaf:['#7a3a66','#cf688f','#f9b0ba'],cloud:['#ffb79a','#a8588f'],
 cap:0.3,at:[-.5,3.1],mist:.2,rays:.8,glow:1,glints:1,dim:.42,fall:'petals',stars:.25,props:['boat','flowers','basket']}),
N('summer','sunrise',{sky:['#1d5a72','#4a9298','#a6c6a0','#fbd07e','#fff0b8'],sun:'#fffdf0',far:'#dcc48e',near:'#285c60',sea:['#ffe6a0','#78b5a4','#1c5c6c'],glint:'#fff8d4',sand:['#dbac6b','#806d53'],foam:'#fff4d0',fg:'#113136',leaf:['#143c3e','#2f7053','#a8b552'],cloud:['#fff0b8','#7fb0a4'],
 cap:0.12,at:[-11.5,3.4],mist:.3,rays:1,glow:1,glints:1,dim:.34,calm:1,fall:'none',props:['log','surfboard','heron','towelrolled']}),
N('summer','midday',{sky:['#0f6fb8','#2f9bd2','#6cc3e0','#aee2e6','#e8f7e4'],sun:'#ffffff',far:'#93cbd0',near:'#267a60',sea:['#b8ecdf','#2fb9c4','#0c6f9e'],glint:'#ffffff',sand:['#f9dfa0','#e2b970'],foam:'#ffffff',fg:'#14463e',leaf:['#195541','#328a53','#92c755'],cloud:['#ffffff','#bfe3ee'],
 cap:0.07,at:[-6,21],mist:.06,rays:.5,glow:.7,glints:.4,dim:.03,fall:'none',props:['log','towels','parasol','surfboard','castle','ball','cooler','dolphins']}),
N('summer','sunset',{sky:['#33244f','#7d3560','#d9534f','#f98d4a','#ffcd78'],sun:'#fff0c2',far:'#f0854f',near:'#3a1a3c',sea:['#fbaa5c','#c4505a','#4a2350'],glint:'#ffe2a0',sand:['#a04a50','#512743'],foam:'#ffc790',fg:'#1b0e25',leaf:['#1f1029','#3a1737','#702943'],cloud:['#ff9f5c','#a23f5c'],
 cap:0.05,at:[-.5,3.1],mist:.16,rays:.8,glow:1,glints:1,dim:.5,fall:'fireflies',stars:.6,props:['log','towelone','surfboard','fire','sail']}),
N('autumn','sunrise',{sky:['#4b5f86','#93849f','#d99a8c','#f6b57c','#ffdfa4'],sun:'#fff8e4',far:'#d2b6a0',near:'#6a5254',sea:['#fbd29c','#b58f92','#4d6080'],glint:'#ffeecb',sand:['#cf9f7c','#85645a'],foam:'#fbe8d0',fg:'#33252c',leaf:['#6a2a22','#b5482a','#ee8a3c'],cloud:['#ffdcb0','#a79b9c'],
 cap:0.16,at:[-11.5,3],mist:1,rays:.6,glow:1,glints:.7,dim:.4,fall:'leaves',few:1,props:['log','litter']}),
N('autumn','midday',{sky:['#38566e','#5f8293','#93a8a6','#c9c4a6','#efdcb0'],sun:'#fffdf2',far:'#d0b184',near:'#8a4a2c',sea:['#e6e6c8','#7fb0b4','#2f6a86'],glint:'#fffbe2',sand:['#eac890','#bb9163'],foam:'#fffaf0',fg:'#45261f',leaf:['#8c2f1e','#d8582a','#f7a63c'],cloud:['#fffbec','#c3d3cc'],
 cap:0.27,at:[-6,16],mist:.1,rays:.5,glow:.7,glints:.35,dim:.1,fall:'leaves',rough:1,props:['log','litter','stormbank']}),
N('autumn','sunset',{sky:['#1c1733','#43234f','#8f2f4a','#e0582f','#ffae4a'],sun:'#ffeeb8',far:'#c2553c',near:'#2a1630',sea:['#ff9c4a','#8a3348','#221a3a'],glint:'#ffd890',sand:['#7a3a40','#341f38'],foam:'#ffb880',fg:'#120b1c',leaf:['#3a1424','#8a2a2a','#e0602c'],cloud:['#ff8a3c','#5c2848'],
 cap:0.38,at:[-.5,2.6],mist:.45,rays:.7,glow:1,glints:1,dim:.5,rough:1,fall:'leaves',few:1,stars:.8,props:['log','litter','pumpkins','ghosts','moon']}),
N('winter','sunrise',{sky:['#2c4f7f','#5e87ad','#a9b9cc','#efc4b8','#ffe6c8'],sun:'#fffaf0',far:'#c9bfd0',near:'#274364',sea:['#f3d3c6','#8fb0c8','#3a6488'],glint:'#fff3e0',sand:['#e6e6ee','#8fa8c4'],foam:'#ffffff',fg:'#13243d',leaf:['#13243d'],cloud:['#ffe0cf','#8fa9c6'],
 cap:1,at:[-11.5,2.8],mist:.2,rays:.7,glow:1,glints:1,dim:.35,snow:1,ice:.25,fall:'snow',props:['log']}),
N('winter','midday',{sky:['#4a8fc4','#7db4d8','#aed3e6','#d8eaf0','#f8faf4'],sun:'#ffffff',far:'#c9deea',near:'#5583a2',sea:['#e4f2f4','#9cc8dc','#4a8ab0'],glint:'#ffffff',sand:['#fafcff','#c6d9ec'],foam:'#ffffff',fg:'#264a66',leaf:['#264a66'],cloud:['#ffffff','#c6dcea'],
 cap:1,at:[-6,12.5],mist:.15,rays:.5,glow:.8,glints:.3,dim:.08,snow:1,ice:1,fall:'snow',few:1,props:['log','xmas','snowman','garland']}),
N('winter','sunset',{sky:['#0b1230','#1c2454','#43386f','#8f5680','#f2a07e'],sun:'#ffe6c8',far:'#7d6692',near:'#1c234c',sea:['#e09a8c','#4f4a80','#121a40'],glint:'#ffd0b4',sand:['#8e93c4','#3a4478'],foam:'#d6dcff',fg:'#0a1026',leaf:['#0a1026'],cloud:['#d98a94','#3d3868'],
 cap:1,at:[-.5,.6],mist:.2,rays:.5,glow:.9,glints:.8,dim:.45,snow:1,ice:1,fall:'snow',few:1,stars:1,props:['log','xmas','snowmanparty','garland','fireworks']}),
];
