// Every word in Art Match. Change only what sits between the backticks ` `, save, then refresh the page.
const WORDS = {
  tab: `Art Match`,
  description: `Swipe on works of art and match with an era.`,

  // The first wall
  title: `Art Match`,
  intro: `Twenty works of art. Keep the ones you like, drop the rest. At the end, one era matches with you. Some works play music.`,
  start: `Enter the gallery`,

  // Top of the screen
  count: `{n} of {all}`,
  skip: `Skip practice`,
  further: `A bit further`,

  // Practice. touch = on a phone, mouse = on a computer
  lesson: {
    left:      { touch: `Swipe left to drop it`, mouse: `Drag it left, or press ←` },
    leftDone:  `Dropped. It is in the basement now.`,
    right:     { touch: `Swipe right to keep it`, mouse: `Drag it right, or press →` },
    rightDone: `Kept. The red dot means it is yours.`,
    wrong:     `Other way`,
  },

  // The labels on the wall. text = the artist talking (up to about 130 letters)
  works: {
    // the two practice drawings: the first is dropped, the second is kept
    sunLeft:   { title: `My Sun`, year: `2026`, from: `Andrei Dodea`, text: `Practice, first try. He came out grumpy. Drop him.` },
    sunRight:  { title: `My Sun`, year: `2026`, from: `Andrei Dodea`, text: `Practice, second try. Much better. Keep him.` },

    // Ancient Greece and Rome
    pantheon:  { title: `The Pantheon, inside`, year: `about 126`, from: `Hadrian’s architect`, text: `The hole in the roof has no glass, so it rains inside. I built a temple for all the gods, and nobody wrote down my name.` },
    alexander: { title: `The Alexander Mosaic`, year: `about 100 BC`, from: `the unknown makers`, text: `One and a half million tiny stones, and they put it on the floor. People walked on it. We try not to think about that.` },
    seikilos:  { title: `The Song of Seikilos`, year: `1st or 2nd century`, from: `Seikilos`, text: `The oldest complete song you have. I cut it in stone: shine while you live, because life is short.` },
    // Gothic
    chapelle:  { title: `Sainte-Chapelle, inside`, year: `1248`, from: `the builders of King Louis IX`, text: `Our chapel cost the King 40,000 livres. The relics to put in it cost him 135,000. We did not take it personally.` },
    unicorn:   { title: `The Lady and the Unicorn`, year: `about 1500`, from: `the unknown weavers`, text: `Five of our tapestries show the five senses. This is number six. We never said what it means, and people are still guessing.` },
    giotto:    { title: `The Lamentation`, year: `about 1305`, from: `Giotto`, text: `Look up: the angels are crying too. I wanted a sky that takes part.` },
    january:   { title: `January, from the Very Rich Hours`, year: `about 1415`, from: `the Limbourg brothers`, text: `Our boss gives a feast. He is the one in blue, on the right. We know who pays for the paint.` },
    // Renaissance
    olimpico:  { title: `Teatro Olimpico, inside`, year: `opened 1585`, from: `Andrea Palladio`, text: `My last theatre. I died before it opened. Those long streets behind the doors are a trick. They are far shorter than they look.` },
    athens:    { title: `The School of Athens`, year: `about 1510`, from: `Raphael`, text: `Every great thinker in one room, for the Pope. I am in there too, on the far right, looking at you.` },
    venus:     { title: `The Birth of Venus`, year: `about 1485`, from: `Sandro Botticelli`, text: `Her neck is too long and nobody can sail a shell. So far, no complaints.` },
    palestrina:{ title: `Mass for Pope Marcellus`, year: `about 1562`, from: `Giovanni da Palestrina`, text: `The Pope I named it after lasted three weeks. The music is doing better.` },
    // Baroque
    judith:    { title: `Judith Slaying Holofernes`, year: `about 1620`, from: `Artemisia Gentileschi`, text: `Caravaggio painted this scene too. His Judith looks disgusted. Mine rolled up her sleeves.` },
    winter:    { title: `Winter`, year: `1725`, from: `Antonio Vivaldi`, text: `Those shivering violins? People freezing. I put the weather in the music.` },
    meninas:   { title: `Las Meninas`, year: `1656`, from: `Diego Velázquez`, text: `That is me on the left, painting. The King and Queen are the small blur in the mirror. I decide who gets the space.` },
    mirrors:   { title: `Hall of Mirrors, inside`, year: `1684`, from: `Jules Hardouin-Mansart`, text: `More than 350 mirrors, so the King could be seen from every side. He did not ask for subtle.` },
    // Neoclassicism
    horatii:   { title: `Oath of the Horatii`, year: `1784`, from: `Jacques-Louis David`, text: `Three brothers, three swords, zero doubts. The women on the right can already see how this ends.` },
    mozart:    { title: `Eine kleine Nachtmusik`, year: `1787`, from: `Wolfgang Amadeus Mozart`, text: `I wrote it down in my list and never published it. You know how it goes anyway.` },
    odalisque: { title: `La Grande Odalisque`, year: `1814`, from: `Jean-Auguste-Dominique Ingres`, text: `The critics said her back has two or three bones too many. I was drawing a line, not a skeleton.` },
    // Romanticism
    liberty:   { title: `Liberty Leading the People`, year: `1830`, from: `Eugène Delacroix`, text: `I did not fight on the barricades. I told my brother the least I could do was paint them.` },
    grieg:     { title: `In the Hall of the Mountain King`, year: `1875`, from: `Edvard Grieg`, text: `I told a friend it reeked of cowpats and I could not bear to hear it. So of course it became the hit.` },
    medusa:    { title: `The Raft of the Medusa`, year: `1819`, from: `Théodore Géricault`, text: `Thirteen days adrift, and that dot on the horizon is a ship. I talked to survivors and built a model of the raft.` },
    third:     { title: `The Third of May 1808`, year: `1814`, from: `Francisco Goya`, text: `You see his face and his white shirt. You do not see one soldier’s face. That is the point.` },
    // Impressionism
    boating:   { title: `Luncheon of the Boating Party`, year: `1881`, from: `Pierre-Auguste Renoir`, text: `The woman with the dog replaced a model who annoyed me. Later I married her. The woman, not the dog.` },
    cradle:    { title: `The Cradle`, year: `1872`, from: `Berthe Morisot`, text: `My sister Edma, watching her daughter sleep. I could not sell it. It is in the Musée d’Orsay now.` },
    scrapers:  { title: `The Floor Scrapers`, year: `1875`, from: `Gustave Caillebotte`, text: `The jury found it vulgar: working men, no shirts, a floor. So I showed it with the Impressionists.` },
    clair:     { title: `Clair de lune`, year: `1905`, from: `Claude Debussy`, text: `I began it around 1890 and published it in 1905. Good moonlight takes a while.` },
    // Post-Impressionism
    starry:    { title: `The Starry Night`, year: `1889`, from: `Vincent van Gogh`, text: `The view from my window at the asylum. The village was not there. I felt it needed one.` },
    cards:     { title: `The Card Players`, year: `about 1895`, from: `Paul Cézanne`, text: `Farm workers from around my family’s house. Nobody talks, nobody wins. I liked it so much I painted it five times.` },
    jatte:     { title: `A Sunday on La Grande Jatte`, year: `1884 to 1886`, from: `Georges Seurat`, text: `Two years of tiny dots, for one afternoon off. There is a monkey on the right. Take your time.` },
    moulin:    { title: `At the Moulin Rouge`, year: `about 1893`, from: `Henri de Toulouse-Lautrec`, text: `My usual place. The short man at the back, walking next to the tall one, is me.` },
    // Japanese prints
    beauties:  { title: `Three Beauties of the Present Day`, year: `1793`, from: `Kitagawa Utamaro`, text: `Three famous faces of the day. Two of them served tea. The third one did not have to.` },
    oniji:     { title: `The Actor Otani Oniji III`, year: `1794`, from: `Toshusai Sharaku`, text: `He plays the villain. I made prints for ten months, then disappeared. You still do not know who I was.` },
    skeleton:  { title: `Takiyasha the Witch and the Skeleton`, year: `about 1844`, from: `Utagawa Kuniyoshi`, text: `The princess reads a spell, and this comes in. One sheet of paper was not enough, so I used three.` },
    ghost:     { title: `The Ghost of Oiwa`, year: `about 1831`, from: `Katsushika Hokusai`, text: `Her husband betrayed her, so she came back as a lantern. Be nice to people.` },
    // Art Nouveau
    kiss:      { title: `The Kiss`, year: `1908`, from: `Gustav Klimt`, text: `That is real gold leaf. My father was a gold engraver. Some of us bring our work home.` },
    gismonda:  { title: `Gismonda`, year: `1894`, from: `Alphonse Mucha`, text: `A rush job for Sarah Bernhardt over Christmas. By January, all of Paris knew my name.` },
    tassel:    { title: `Hôtel Tassel, inside`, year: `1893`, from: `Victor Horta`, text: `I drew everything, down to the door handles. If it stood still, I put a curve on it.` },
    satie:     { title: `Gymnopédie No. 1`, year: `1888`, from: `Erik Satie`, text: `Slow and painful. That is not a review, I wrote it on the sheet music.` },
  },

  // The last room
  match: `It’s a match:`,
  room: `Your room`,
  kept: `{yes} kept, {no} in the basement`,
  again: `Empty the room and start again`,
  // The tag on each label, and the line before the artist speaks. {name} = the from: of each work
  kinds: { painting: `Painting`, music: `Music`, building: `Architecture` },
  from: `From {name}:`,

  eras: {
    ancient:     { name: `Ancient Greece and Rome`, joke: `You both peaked early and still look good in marble.` },
    gothic:      { name: `Gothic`,             joke: `You both aim very high and never turn on the heating.` },
    renaissance: { name: `Renaissance`,        joke: `You both like columns, balance and being called a genius.` },
    baroque:     { name: `Baroque`,            joke: `You both walk into a room and think: more drama.` },
    neoclassic:  { name: `Neoclassicism`,      joke: `You both stand up very straight and have opinions about Rome.` },
    romantic:    { name: `Romanticism`,        joke: `You both stare at bad weather and call it a personality.` },
    impressionism: { name: `Impressionism`,   joke: `You both look best from a few steps away, in good light.` },
    postimp:     { name: `Post-Impressionism`, joke: `You both see the world as it is, then fix the colours.` },
    japan:       { name: `Japanese prints`,    joke: `You both say more with one line than others do in a speech.` },
    nouveau:     { name: `Art Nouveau`,        joke: `You both take the curve, even when there is a straight way.` },
  },
  // No to everything, quickly / no to everything, slowly / yes to everything
  hater:  { title: `You’re a hater`,           joke: `You turned down 2,000 years of art. The wall is relieved you left it up.` },
  apathy: { title: `You matched with apathy`,  joke: `You took your time, felt nothing and left. Apathy says it is fine, whatever.` },
  all:    { title: `You matched with everyone`, joke: `You have no type. The gift shop would like a word.` },

  credits: `Credits`,
  close: `Close`,
  creditsText: [
    `The artists’ lines are made up for this game. The facts in them are not.`,
    `Pictures: Wikimedia Commons, public domain, except these photos, cropped or made smaller:`,
    `Pantheon by Livioandronico2013, Teatro Olimpico by Didier Descouens and Seikilos stone by Artem.G (<a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener">CC BY-SA 4.0</a>), Hall of Mirrors by Myrabella (<a href="https://creativecommons.org/licenses/by-sa/3.0/" target="_blank" rel="noopener">CC BY-SA 3.0</a>), Sainte-Chapelle by Didier B (<a href="https://creativecommons.org/licenses/by-sa/2.5/" target="_blank" rel="noopener">CC BY-SA 2.5</a>).`,
    `Music, all shortened: Mozart by the Advent Chamber Orchestra (<a href="https://creativecommons.org/licenses/by-sa/2.0/" target="_blank" rel="noopener">CC BY-SA 2.0</a>), Vivaldi by John Harrison (<a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener">CC BY-SA 4.0</a>), Seikilos by Marcus Harvey (<a href="https://creativecommons.org/licenses/by-sa/2.5/" target="_blank" rel="noopener">CC BY-SA 2.5</a>), Satie by Kevin MacLeod (<a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>). Grieg by the Musopen Symphony Orchestra, Palestrina from the European Archive and Debussy are public domain.`,
  ],
}
