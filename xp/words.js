// Every word on drdodea.com/xp. Change only what sits between the backticks ` `, save, look, then tell Claude "push".
// Each experience keeps its own words in its own folder (ballet/words.js, blink/words.js ...). Nothing here changes them.
const WORDS = {

  // Browser tab, and the text shown by Google and in link previews
  tab: `Experiences`,
  description: `Small experiences by Andrei Dodea, each played in its own way.`,

  // Button in the bottom bar (up to about 20 letters) and the sideways title in its menu (up to about 14)
  button: `Experiences`,
  menuTitle: `Experiences`,
  search: `Search:`,
  nothingFound: `Nothing found. Try another word.`,

  // name = in the menu, under its icon on the desktop and at the top of the window (up to about 28 letters). The menu puts them in alphabetical order by itself.
  // find = extra words people may search for. They are never shown.
  // Do not change the part before the colon (run, ballet ...): that is the folder.
  experiences: {
    run:     { name: `Running`, find: `history marathon olympia sprint scroll sport` },
    ballet:  { name: `Ballet`,                 find: `dance music rhythm timing tchaikovsky` },
    samurai: { name: `Manga`,  find: `samurai japan manga walk child` },
    fit:     { name: `Fitness`,                find: `fit fitness weight strength running calories waist shape 3d` },
    blink:   { name: `Blink`,                  find: `camera webcam eyes beach year` },
    'art-match': { name: `Art match`, find: `swipe dating tinder painting music architecture museum gallery mozart van gogh` },
    leaf:    { name: `Leaf`,                   find: `microphone breath blow wind forest` },
    'literal-maze': { name: `Literal maze`, find: `words text letters labyrinth 3d first person baba typography game` },
    'multiverse-fight': { name: `Multi-verse fight`, find: `multiverse fight sword battle stickman timing comic moon universe game` },
    stickman: { name: `Stickman`, find: `stick figure fight paint draw delete cursor learns ai desktop apps game` },
  },

  // The first two icons on the desktop. After them comes every experience, in alphabetical order.
  postersIcon: `Posters`,
  secretsIcon: `All of my secrets`,
  secretsTitle: `All of my secrets`,      // top of its window
  secretsVideo: `dQw4w9WgXcQ`,            // the YouTube video it plays: the part after watch?v= in the address

  // The Posters folder. The part before the colon is the file name, leave it.
  // A new poster with no line here shows its file name as its title.
  posters: {
    '5-ballet':                 `Ballet`,
    'between-war-and-peace':    `Manga`,
    '3-blink':                  `Blink`,
    'body-model':               `Fitness`,
    'life-of-a-leaf':           `Leaf`,
    '5-what-a-run-is-made-of':  `Running`,
    'multiverse-fight':         `Multi-verse fight`,
    'literal-maze':             `Literal maze`,
    'art-match':                `Art match`,
  },
  postersTitle: `Posters`,
  postersMenu: [`File`, `Edit`, `View`, `Help`],
  postersCount: `{n} object(s)`,          // {n} becomes the number of posters
  postersError: `The posters did not load. Refresh the page to try again.`,

  // The document that is open when the page loads. It has no icon: once closed, it comes back with a refresh.
  instructionsTitle: `Instructions - WordPad`,
  instructionsMenu: [`File`, `Edit`, `View`, `Insert`, `Format`, `Help`],
  instructionsBar: [`Press the X in the top-right corner`, `XP`],
  heading: `Instructions`,
  intro: `These are small experiences I built. Each one is played in its own way, with a different catch.`,
  // Numbered list: bold part, then the rest. Add or remove whole lines.
  steps: [
    { bold: `Experiences.`,   text: `Double-click / tap one on the desktop icons, or click Experiences (bottom left).` },
    { bold: `Posters.`,       text: `Double-click / tap the Posters folder on the desktop. Each experience explained in 1 visual.` },
    { bold: `One at a time.`, text: `Every experience opens on this page and fills the screen. Opening another experience closes any other existing ones.` },
  ],
  outro: `All pictures and sound stay on your device.`,

  loading: `Loading...`,
};
