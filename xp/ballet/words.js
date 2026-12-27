// ALL THE WORDS OF THE BALLET GAME. Change only what stands between the ` ` marks, save, then Ctrl+Shift+R in the browser.
// ' and " are safe to type. Do not type a ` inside a text, and keep the commas. Press Enter inside a text for a new line on the page.
// Elsewhere: the browser tab title and the Google description are at the top of index.html. Romanian letters are all in the fonts.
const WORDS = {

  // The start screen
  intro: {
    title: `Ballet.`,
    text: `Press each arrow as it reaches the ring. She dances on without stopping, so your timing shapes every move. Hold the long ones. On replays a new song is randomly picked.`,
    keyboard: `On a keyboard, use the arrow keys or W, A, S, D.`, // computers only
    loading: `Loading music`, // the button, until the music is there
    play: `Play`,
    failed: `Music did not load`,
  },

  // The three songs. One is picked by chance for every round; its name stands next to the Play button
  songs: {
    sugarPlum: { title: `Dance of the Sugar Plum Fairy`, by: `Tchaikovsky, 35 seconds` },
    swanLake: { title: `Swan Lake`, by: `Tchaikovsky, 40 seconds` },
    russianDance: { title: `Russian Dance`, by: `Tchaikovsky, 35 seconds` },
  },

  // The slow-motion lesson, only in the first round on a device. {arrow} becomes up, left, down or right
  lesson: {
    press: `Press the {arrow} arrow now`,
    where: `On your keyboard or on the screen.`, // computers
    whereTouch: `At the bottom of the screen.`, // phones
    rated: `That was perfect`,
    ratedHow: `Every press gets a rating. It depends on where the arrow is when you press.`,
    early: `Before the ring`, perfect: `Inside the ring`, late: `Past the ring`,
    go: `Press any arrow to go on`,
    hold: `Now press the {arrow} arrow and hold it`,
    holding: `Keep holding`,
    holdHow: `Let go when the red trail is gone.`,
    again: `You let go too soon`,
    againHow: `Press the {arrow} arrow again and hold it until the red trail is gone.`,
    done: `Well held`, doneHow: `The rest is up to you.`,
  },

  // Under the four arrows, on the start screen and on the phone buttons. Keep them this short
  keys: { up: `Rise`, left: `Extend`, down: `Bend`, right: `Turn, jump` },

  // Said while you play. {arrow} becomes one of the four words under it
  play: {
    perfect: `Perfect`, early: `Early`, late: `Late`, missed: `Missed`, held: `Held`, holdLonger: `Hold longer`,
    wrong: `That was {arrow}`, arrows: { up: `up`, left: `left`, down: `down`, right: `right` },
  },

  // The steps, as they pass by. The same names stand on the end screen
  steps: {
    bourree: `Bourrée`, tendu: `Tendu`, plie: `Plié`, passe: `Passé`, arabesque: `Arabesque`, attitude: `Attitude`, pirouette: `Pirouette`,
    developpe: `Développé`, releve: `Relevé`, echappe: `Échappé`, battement: `Battement`, pasdechat: `Pas de chat`, grandjete: `Grand jeté`,
    fouette: `Fouetté`, chaines: `Chaînés`, finale: `Finale`,
  },

  // The end screen: a different move each time. notes = the three handwritten arrows; each arrow points at a fixed part of her body, so keep their order
  moves: {
    plie: { text: `The bend that starts and lands almost every jump and turn.`,
      notes: [`The knee opens over the toes`, `The turnout has to start here, in the hip`, `The heels stay down`] },
    tendu: { text: `The foot slides along the floor to a full point. It is practised every day of a career.`,
      notes: [`The toes never leave the floor`, `This knee stays straight`, `Her weight stays over this foot`] },
    releve: { text: `The rise onto the toes. One study suggests 15 single-leg rises in a row before a student is ready for pointe shoes.`,
      notes: [`The calves lift the whole body`, `The ankle must not roll in or out`, `All of her stands on the flat tip of the shoe`] },
    passe: { text: `The shape she has to hold inside every pirouette.`,
      notes: [`The knee is pulled out to the side`, `The toe meets the standing knee`, `Even here, her lower back keeps adjusting`] },
    arabesque: { text: `It looks like a leg exercise. In 59 elite dancers, most of the movement in the spine came from the upper back.`,
      notes: [`The real bend is up here, in the upper back`, `This side must stay lifted`, `The leg lengthens as well as lifts`] },
    pasdechat: { text: `The step of the cat: a sideways leap with both knees drawn up, one after the other.`,
      notes: [`Both knees tuck up, one after the other`, `The feet point the moment they leave the floor`, `The upper body shows none of the effort`] },
    pirouette: { text: `A full turn on one foot. In one study, novices swayed nearly twice as much as experienced dancers while finishing it.`,
      notes: [`The eyes hold one point, the head whips round last`, `The knee stays out to the side`, `The whole turn happens on this flat tip`] },
    grandjete: { text: `Both legs are thrown to about 90 degrees. Small studies measured landings at 3.6 to 4.5 times body weight.`,
      notes: [`She lands on this foot, on several times her weight`, `The hips open into a split in mid-air`, `The upper body must not help the jump`] },
    developpe: { text: `The foot climbs to the knee, then the leg unfolds and stays there. No swing, no momentum.`,
      notes: [`The hips have to stay level`, `Muscles deep in the hip hold the leg up`, `This leg carries everything`] },
    fouette: { text: `Friction slows every turn, so she has to rebuild the spin each time. Swan Lake asks for 32.`,
      notes: [`This leg whips round to feed the spin`, `The heel drops and rises on every turn`, `The arms open and close with the leg`] },
  },

  // The words next to the grade, from 1/10 to 10/10. Always ten of them
  grades: [`Finding the beat`, `Finding the beat`, `Warming up`, `Warming up`, `In step`, `In step`, `Musical`, `Musical`, `Precise`, `On every beat`],
  end: { grade: `A game grade, for rhythm only`, again: `Replay` },

  // The line at the bottom. The two links between these words stay: the licence of the music asks for them
  credit: { before: `Sugar Plum Fairy: Kevin MacLeod,`, after: `excerpt, faded`,
    swan: `Swan Lake: Gene Gajewski,`, swanAfter: `excerpt`,
    russian: `Russian Dance: Philip Milman, Lud and Schlatt's Musical Emporium,`, russianAfter: `excerpt` },

  // Read aloud to people who cannot see the four buttons
  reader: { up: `Up: rise`, left: `Left: extend`, down: `Down: bend`, right: `Right: turn or jump` },
};
