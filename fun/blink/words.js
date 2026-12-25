// ALL THE WORDS OF THE BLINK GAME. Change only what stands between the ` ` marks, save, then Ctrl+Shift+R in the browser.
// ' and " are safe to type. Do not type a ` inside a text, and keep the commas.
// Elsewhere: the browser tab title and the Google description are at the top of index.html. ă ș ț are only in the font of the quote.
const WORDS = {

  // The start screen
  menu: {
    title: `Blink`, // up to about 5 letters: a longer word is cut off
    lead: `One beach, one year. Every time you blink, time moves on.`,
    step1: `Allow the camera, so the game can see you blink.`,
    step2: `Move your mouse to look around.`, // computer
    step2phone: `Drag with a finger to look around.`, // phone
    step3: `Blink, and the next moment comes. You can’t go back.`,
    start: `Start`,
    noCamera: `Play without a camera`, // this button is also on the camera screen
    small: `The camera picture is read on your device. It is never saved or sent. Best with sound and light on your face.`,
    noGraphics: `This browser cannot draw the beach. Please try the latest Chrome, Edge, Firefox or Safari.`,
  },

  // The camera screen, before the game
  camera: {
    waking: `Waking up the camera`,
    slow: `Getting ready to see your eyes. The first time takes a few seconds`,
    look: `Look at the screen`,
    blink: `Blink three times`, // three is fixed in the code
    noEyes: `I can’t see your eyes. Face the camera, with light on your face`,
    blocked: `The camera is blocked. You can allow it in the address bar, or play without it`,
    notFound: `No camera found. You can play without one`,
    failed: `The camera did not start. You can play without it`,
    back: `Back`,
  },

  // The short hints at the bottom, while you play
  hints: {
    camera: `Move your mouse to look around`,
    cameraPhone: `Drag to look around`,
    noCamera: `Space or click to blink, move to look around`,
    noCameraPhone: `Tap to blink, drag to look around`,
    lostEyes: `I can’t see your eyes. Press space to blink instead`,
    lostEyesPhone: `I can’t see your eyes. Tap to blink instead`,
  },

  // The last page. The stars gather into these lines, so the same quote stands here twice: cut for a wide screen and for a phone.
  // The letters shrink to fit the longest line
  quote: {
    wide: [`Tell me, what is it`, `you plan to do with your`, `one wild and precious life?`],
    phone: [`Tell me,`, `what is it you`, `plan to do with`, `your one wild`, `and precious`, `life?`],
    author: `Mary Oliver`,
    poem: `The Summer Day`,
  },

  // The line at the bottom. The two links between these words stay: the licence of the music asks for them
  credit: { before: `Music: “Gymnopedie No 1”, Kevin MacLeod`, after: `softened` },

  // Read aloud to people who cannot see the picture
  reader: { picture: `A quiet beach seen from one spot, with the sea ahead and a leaning tree on the right`, sound: `Sound` },
};
