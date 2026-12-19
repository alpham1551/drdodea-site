/* Sport catalogue, draft 19.12.2026. name|family|people|setting|medium|season|equipment|icon
   people: S solo, D one-on-one, P pairs, T 3-5 a side, M 6-11 a side, L 12+ a side
   setting: I indoor, O outdoor; medium: l land, w water, s snow/ice, m rock/mountain, a air, u urban
   season: A all year, S summer, W winter
   equipment: 0 none, 1 minimal, 2 mandatory, 3 heavy (animal, vehicle, aircraft, built track)
   icon: g: = game-icons.net (CC BY 3.0), m: = Material Design Icons (Apache 2.0) */
const RAW=`Walking|end|S|O|lu|A|0|m:walk
Hiking|end|S|O|lm|A|1|g:hiking
Road running|end|S|O|lu|A|1|g:run
Track running|end|S|IO|l|A|1|m:run-fast
Trail running|end|S|O|lm|A|1|g:mountain-road
Ultramarathon|end|S|O|lm|A|1|g:running-shoe
Mountain running|end|S|O|m|S|1|g:mountaintop
Race walking|end|S|O|l|A|1|g:walk
Nordic walking|end|S|O|l|A|1|m:hiking
Orienteering|end|S|O|l|A|1|g:compass
Rogaining|end|PT|O|l|A|1|g:treasure-map
Tower running|end|S|I|u|A|0|g:3d-stairs
Obstacle course racing|end|ST|O|l|S|1|g:spiked-fence
Adventure racing|end|T|O|lwm|S|2|g:camping-tent
Triathlon|end|S|O|lw|S|2|g:podium
Duathlon|end|S|O|l|A|2|g:wingfoot
Rope skipping|end|S|IO|l|A|1|g:jumping-rope
Road cycling|whl|SM|O|l|S|2|g:cycling
Track cycling|whl|ST|I|l|A|2|m:bike-fast
Mountain biking|whl|S|O|lm|S|2|m:bike-pedal-mountain
Downhill biking|whl|S|O|m|S|2|m:bike
Gravel cycling|whl|S|O|l|S|2|g:dutch-bike
Cyclo-cross|whl|S|O|l|W|2|m:bicycle
BMX racing|whl|S|O|l|S|2|m:bike-pedal
BMX freestyle|whl|S|O|u|S|2|m:bike-pedal-clipless
Indoor cycling|whl|S|I|l|A|2|g:star-cycle
Artistic cycling|whl|SP|I|l|A|2|m:bicycle-penny-farthing
Cycle ball|whl|P|I|l|A|2|g:cycle
Unicycling|whl|S|IO|lu|A|2|g:unicycle
Inline speed skating|whl|S|O|l|S|2|m:rollerblade
Roller derby|whl|T|I|l|A|2|g:roller-skate
Roller figure skating|whl|SP|I|l|A|2|m:roller-skate
Pool swimming|swm|S|I|w|A|1|m:swim
Open-water swimming|swm|S|O|w|S|1|g:wave-crest
Winter swimming|swm|S|O|w|W|1|m:snowflake-thermometer
Diving|swm|SP|I|w|A|1|g:pool-dive
High diving|swm|S|O|w|S|1|m:diving
Artistic swimming|swm|SPM|I|w|A|1|m:waves
Water polo|swm|M|I|w|A|1|g:water-polo
Freediving|swm|S|O|w|S|2|m:diving-snorkel
Scuba diving|swm|P|O|w|S|2|m:diving-scuba
Finswimming|swm|S|I|w|A|2|g:swimfins
Underwater hockey|swm|M|I|w|A|2|m:hockey-puck
Underwater rugby|swm|M|I|w|A|2|g:diving-helmet
Lifesaving sport|swm|ST|IO|w|A|1|m:lifebuoy
Rowing|pad|SPTM|O|w|S|2|m:rowing
Indoor rowing|pad|S|I|l|A|2|g:pulley-hook
Coastal rowing|pad|SPT|O|w|S|2|g:boat-horizon
Canoe sprint|pad|SPT|O|w|S|2|g:canoe
Canoe slalom|pad|S|O|w|S|2|g:wood-canoe
Wildwater canoeing|pad|SP|O|w|S|2|g:big-wave
Sea kayaking|pad|S|O|w|S|2|m:kayaking
Canoe polo|pad|T|IO|w|S|2|g:caged-ball
Dragon boat|pad|L|O|w|S|2|g:dragon-head
Outrigger canoe|pad|TM|O|w|S|2|g:paper-boat
Whitewater rafting|pad|TM|O|w|S|2|g:raft
Stand-up paddleboarding|pad|S|O|w|S|2|g:surf-board
Dinghy sailing|sai|SP|O|w|S|2|m:sail-boat
Yacht racing|sai|TM|O|w|S|3|g:sailboat
Windsurfing|sai|S|O|w|S|2|g:sail
Kitesurfing|sai|S|O|w|S|2|m:kitesurfing
Wing foiling|sai|S|O|w|S|2|g:kite
Ice yachting|sai|S|O|s|W|3|g:shooner-sailboat
Land sailing|sai|S|O|l|A|3|g:small-fishing-sailboat
Surfing|brd|S|O|w|S|2|g:wave-surfer
Bodyboarding|brd|S|O|w|S|1|m:surfing
Skimboarding|brd|S|O|w|S|1|m:wave
Wakeboarding|brd|S|O|w|S|3|g:boat-engine
Water skiing|brd|S|O|w|S|3|m:ski-water
Skateboarding|brd|S|O|u|A|1|g:skateboarding-01
Longboarding|brd|S|O|u|S|1|m:skateboard
Scootering|brd|S|O|u|A|1|g:kick-scooter
Mountainboarding|brd|S|O|m|S|2|g:skateboarding-02
Sandboarding|brd|S|O|l|S|1|g:skateboard
Alpine skiing|snw|S|O|s|W|2|g:skier
Cross-country skiing|snw|S|O|s|W|2|m:ski-cross-country
Ski jumping|snw|S|O|s|W|3|m:ski
Freestyle skiing|snw|S|O|s|W|2|g:skis
Ski mountaineering|snw|S|O|sm|W|2|g:ski-boot
Telemark skiing|snw|S|O|s|W|2|m:snowflake-variant
Nordic combined|snw|S|O|s|W|3|m:snowflake
Biathlon|snw|S|O|s|W|2|m:biathlon
Snowboarding|snw|S|O|s|W|2|g:snowboard
Snowshoeing|snw|S|O|s|W|1|m:snowshoeing
Ice skating|snw|S|IO|s|A|1|g:ice-skate
Figure skating|snw|SP|I|s|A|2|m:human-female-dance
Speed skating|snw|S|IO|s|W|2|m:skate
Short track|snw|ST|I|s|A|2|g:tension-snowflake
Ice hockey|snw|M|I|s|A|2|m:hockey-sticks
Bandy|snw|M|O|s|W|2|g:hockey
Curling|snw|T|I|s|A|1|m:curling
Ice stock sport|snw|T|IO|s|W|1|g:curling-stone
Bobsleigh|snw|PT|O|s|W|3|m:sledding
Luge|snw|SP|O|s|W|3|m:sledding
Skeleton|snw|S|O|s|W|3|m:sledding
Ice climbing|snw|SP|O|sm|W|2|m:terrain
Bouldering|clm|S|IO|m|A|1|g:stone-block
Sport climbing|clm|P|IO|m|A|2|g:carabiner
Speed climbing|clm|S|I|m|A|2|m:human-handsup
Trad climbing|clm|P|O|m|S|2|g:rope-coil
Mountaineering|clm|PT|O|ms|A|2|g:mountains
Via ferrata|clm|S|O|m|S|2|g:rope-bridge
Canyoning|clm|T|O|mw|S|2|g:waterfall
Caving|clm|T|O|m|A|2|g:cave-entrance
Slacklining|clm|S|O|l|S|1|g:tightrope
Highlining|clm|S|O|m|S|2|g:ropeway
Strength training|stg|S|I|l|A|2|m:dumbbell
Resistance-band training|stg|S|IO|l|A|1|m:arm-flex
Powerlifting|stg|S|I|l|A|2|g:weight-lifting-up
Olympic weightlifting|stg|S|I|l|A|2|g:weight-lifting-down
Strongman|stg|S|IO|l|A|2|g:strong-man
Kettlebell sport|stg|S|I|l|A|1|m:kettlebell
Functional fitness racing|stg|SP|I|l|A|2|g:gym-bag
Bodybuilding|stg|S|I|l|A|2|g:muscle-fat
Arm wrestling|stg|D|I|l|A|0|g:strong
Grip sport|stg|S|I|l|A|1|g:grab
Highland games|stg|S|O|l|S|2|g:wood-stick
Tug of war|stg|M|IO|l|A|1|g:pull
Calisthenics|bod|S|IO|l|A|0|g:muscle-up
Street workout|bod|S|O|u|A|0|m:human
Artistic gymnastics|bod|S|I|l|A|2|m:gymnastics
Rhythmic gymnastics|bod|ST|I|l|A|1|g:spinning-ribbons
Trampoline|bod|SP|I|l|A|2|m:human-handsdown
Tumbling|bod|S|I|l|A|2|g:cartwheel
Acrobatic gymnastics|bod|PT|I|l|A|1|g:acrobatic
Aerobic gymnastics|bod|SPT|I|l|A|0|m:human-female
Parkour|bod|S|O|u|A|0|g:running-ninja
Freerunning|bod|S|O|u|A|0|g:jump-across
Tricking|bod|S|IO|l|A|0|g:pendulum-swing
Cheerleading|bod|L|I|l|A|1|g:ribbon-medal
Pole sport|bod|S|I|l|A|2|m:dance-pole
Aerial silks|bod|S|I|a|A|2|g:tree-swing
Circus acrobatics|bod|SP|I|l|A|2|g:juggler
Yoga|bod|S|IO|l|A|0|m:yoga
Pilates|bod|S|I|l|A|1|g:meditation
Ballet|bod|S|I|l|A|1|g:ballerina-shoes
Contemporary dance|bod|S|I|l|A|0|m:human-female-dance
Hip-hop dance|bod|ST|I|l|A|0|g:boombox
Breaking|bod|D|I|l|A|0|g:barefoot
Ballroom dance|bod|P|I|l|A|1|m:dance-ballroom
Folk dance|bod|L|IO|l|A|0|g:carnival-mask
Boxing|str|D|I|l|A|1|g:boxing-glove
Shadowboxing|str|S|IO|l|A|0|g:punch
Kickboxing|str|D|I|l|A|1|m:boxing-gloves
Muay Thai|str|D|I|l|A|1|g:boot-kick
Karate|str|D|I|l|A|1|m:karate
Taekwondo|str|D|I|l|A|1|g:high-kick
Savate|str|D|I|l|A|1|g:high-punch
Sanda|str|D|I|l|A|1|g:fulguro-punch
Lethwei|str|D|I|l|A|1|g:armor-punch
Wushu taolu|str|S|I|l|A|1|g:crescent-staff
Capoeira|str|D|IO|l|A|0|g:dodging
Krav Maga|str|D|I|l|A|1|g:punch-blast
Freestyle wrestling|grp|D|I|l|A|1|m:kabaddi
Greco-Roman wrestling|grp|D|I|l|A|1|g:fist
Judo|grp|D|I|l|A|1|g:black-belt
Brazilian jiu-jitsu|grp|D|I|l|A|1|g:belt
Submission grappling|grp|D|I|l|A|1|g:grapple
Sambo|grp|D|I|l|A|1|g:mailed-fist
Sumo|grp|D|IO|l|A|1|g:bear-face
Jujutsu|grp|D|I|l|A|1|g:kimono
Aikido|grp|D|I|l|A|1|g:hand
Schwingen|grp|D|O|l|S|1|g:charging-bull
Glima|grp|D|I|l|A|1|g:viking-helmet
MMA|grp|D|I|l|A|1|g:boxing-ring
Fencing|wpn|D|I|l|A|2|g:fencer
Kendo|wpn|D|I|l|A|2|g:katana
HEMA|wpn|D|I|l|A|2|g:two-handed-sword
Eskrima|wpn|D|I|l|A|1|g:telescopic-baton
Iaido|wpn|S|I|l|A|2|g:samurai-helmet
Naginata|wpn|D|I|l|A|2|g:spear-hook
Lightsaber duelling|wpn|D|I|l|A|2|g:light-sabers
Target archery|tgt|S|IO|l|A|2|g:archery-target
Field archery|tgt|S|O|lm|A|2|g:bowman
3D archery|tgt|S|O|l|A|2|g:target-dummy
Kyudo|tgt|S|I|l|A|2|g:bow-string
Crossbow|tgt|S|IO|l|A|2|g:crossbow
Rifle shooting|tgt|S|IO|l|A|2|g:rifle
Pistol shooting|tgt|S|I|l|A|2|g:pistol-gun
Air rifle|tgt|S|I|l|A|2|g:winchester-rifle
Trap & skeet|tgt|S|O|l|A|2|g:shotgun
Practical shooting|tgt|S|IO|l|A|2|g:crossed-pistols
Darts|tgt|SD|I|l|A|1|g:dart
Pool billiards|tgt|D|I|l|A|1|g:eight-ball
Snooker|tgt|D|I|l|A|1|g:pool-triangle
Ten-pin bowling|tgt|ST|I|l|A|1|g:bowling-strike
Pétanque|tgt|SPT|O|l|S|1|g:striking-balls
Bocce|tgt|SPT|O|l|S|1|g:three-burning-balls
Lawn bowls|tgt|SPT|O|l|S|1|g:bowling-propulsion
Golf|tgt|SP|O|l|S|2|g:golf-flag
Disc golf|tgt|S|O|l|A|1|g:disc-golf-basket
Mini golf|tgt|S|O|l|S|1|g:golf-tee
Croquet|tgt|DP|O|l|S|1|m:golf
Axe throwing|tgt|S|I|l|A|1|g:axe-in-stump
Cornhole|tgt|P|IO|l|A|1|g:beach-bag
Tennis|net|DP|IO|l|A|2|g:tennis-racket
Table tennis|net|DP|I|l|A|1|g:ping-pong-bat
Badminton|net|DP|I|l|A|1|g:shuttlecock
Squash|net|D|I|l|A|1|g:tennis-ball
Padel|net|P|IO|l|A|2|m:tennis
Pickleball|net|DP|IO|l|A|1|m:tennis-ball
Racquetball|net|D|I|l|A|1|m:racquetball
Real tennis|net|D|I|l|A|2|g:tennis-court
Basque pelota|net|DP|IO|l|A|1|m:badminton
Volleyball|net|M|I|l|A|1|g:volleyball-ball
Beach volleyball|net|P|O|l|S|1|g:beach-ball
Sepak takraw|net|T|I|l|A|1|g:mesh-ball
Footvolley|net|P|O|l|S|1|g:soccer-kick
Teqball|net|DP|IO|l|A|2|m:table-tennis
Fistball|net|T|O|l|S|1|g:throwing-ball
Roundnet|net|P|O|l|S|1|g:spikeball
Football|inv|M|O|l|A|1|g:soccer-ball
Futsal|inv|T|I|l|A|1|m:soccer
Beach soccer|inv|T|O|l|S|1|m:soccer-field
Basketball|inv|T|I|l|A|1|g:basketball-ball
3x3 basketball|inv|T|O|lu|A|1|g:basketball-basket
Handball|inv|M|I|l|A|1|m:handball
Rugby union|inv|L|O|l|W|1|m:rugby
Rugby league|inv|L|O|l|W|1|g:rugby-conversion
Rugby sevens|inv|M|O|l|A|1|m:rugby
American football|inv|M|O|l|W|2|g:american-football-helmet
Australian rules football|inv|L|O|l|W|1|m:football-australian
Gaelic football|inv|L|O|l|S|1|m:football
Hurling|inv|L|O|l|S|2|g:baseball-bat
Field hockey|inv|M|O|l|A|2|g:hockey
Lacrosse|inv|M|O|l|S|2|g:bug-net
Ultimate|inv|M|O|l|A|1|g:frisbee
Netball|inv|M|I|l|A|1|g:basket
Korfball|inv|M|I|l|A|1|m:basketball-hoop
Floorball|inv|M|I|l|A|1|m:hockey-sticks
Kabaddi|inv|M|I|l|A|0|m:kabaddi
Roller hockey|inv|T|I|l|A|2|g:roller-skate
Quadball|inv|M|O|l|A|1|g:snitch-quidditch-ball
Cricket|bat|M|O|l|S|2|g:cricket-bat
Baseball|bat|M|O|l|S|2|m:baseball-bat
Softball|bat|M|O|l|S|2|g:baseball-glove
Oină|bat|M|O|l|S|1|m:baseball
Rounders|bat|M|O|l|S|1|m:baseball-diamond
Pesäpallo|bat|M|O|l|S|2|m:baseball-diamond
Lapta|bat|M|O|l|S|1|m:cricket
Show jumping|eqn|S|IO|l|A|3|m:horse-human
Dressage|eqn|S|IO|l|A|3|g:horse-head
Eventing|eqn|S|O|l|S|3|m:horse-variant
Horse racing|eqn|S|O|l|A|3|m:horse-variant-fast
Endurance riding|eqn|S|O|l|S|3|m:horse
Polo|eqn|T|O|l|S|3|m:polo
Equestrian vaulting|eqn|ST|I|l|A|3|g:cloaked-figure-on-horseback
Rodeo|eqn|S|O|l|S|3|g:horseshoe
Horseback archery|eqn|S|O|l|S|3|g:bow-arrow
Sled dog racing|eqn|S|O|s|W|3|g:sniffing-dog
Canicross|eqn|S|O|l|A|1|g:jumping-dog
Dog agility|eqn|S|IO|l|A|1|m:dog-side
Karting|mot|S|O|l|A|3|m:go-kart
Circuit racing|mot|S|O|l|S|3|g:f1-car
Rally|mot|P|O|l|A|3|g:race-car
Motocross|mot|S|O|l|S|3|m:motorbike
Enduro|mot|S|O|lm|S|3|g:full-motorcycle-helmet
Motorcycle trials|mot|S|O|m|A|3|m:racing-helmet
Powerboat racing|mot|SP|O|w|S|3|g:speed-boat
Jet ski racing|mot|S|O|w|S|3|g:boat-propeller
Skydiving|mot|ST|O|a|S|3|g:parachute
Paragliding|mot|S|O|a|S|3|m:paragliding
Hang gliding|mot|S|O|a|S|3|g:hang-glider
Gliding|mot|S|O|a|S|3|g:glider
Wingsuit flying|mot|S|O|a|S|3|g:icarus
Aerobatics|mot|S|O|a|S|3|g:biplane
Drone racing|mot|S|IO|a|A|2|m:quadcopter
Chess|mnd|D|I|l|A|1|g:chess-knight
Go|mnd|D|I|l|A|1|g:empty-chessboard
Draughts|mnd|D|I|l|A|1|m:chess-pawn
Bridge|mnd|P|I|l|A|1|g:card-ace-spades
Speedcubing|mnd|S|I|l|A|1|g:cube
Sim racing|mnd|S|I|l|A|2|g:gear-stick
Team esports|mnd|T|I|l|A|2|g:gamepad`;
