// ALL THE WORDS OF THE LEAF GAME. Change only what stands between the ` ` marks, save, then Ctrl+Shift+R in the browser.
// ' and " are safe to type. Do not type a ` inside a text, and keep the commas. {m} and {best} are replaced by the metres.
// Elsewhere: the browser tab title and the Google description are at the top of index.html.
const WORDS = {

  // The start screen
  menu: {
    title: `Life of a Leaf`, // up to about 16 letters
    lead: `Blow, and the leaf rises. Stop, and it sinks.`,
    rules: `Land on the grass and the wind will pick you up. Stay out of the water, the branches and the way of birds.`,
    start: `Open the microphone`,
    small: `The game needs your microphone to feel your breath. The sound stays on your device and is never saved.`,
    noGraphics: `This browser cannot draw the forest. Please try the latest Chrome, Edge, Firefox or Safari.`,
  },

  // Just before the flight
  ready: {
    asking: `Allow the microphone to begin`,
    quiet: `Quiet for a moment`,
    blow: `Now blow`,
    blowHint: `Towards the microphone, like cooling a cup of tea`,
    loud: `I can’t feel your breath yet. Come closer, or blow a little harder`,
  },

  // During the flight
  play: {
    metres: `m`,
  },

  // After the flight
  end: {
    water: `The water kept it.`,
    bird: `A bird was faster.`,
    caught: `Caught.`,
    distance: `{m} m`,
    best: `Your best: {best} m`,
    record: `Your longest flight so far`,
    again: `Blow to fly again`,
    againButton: `Fly again`,
  },

  // When the microphone is missing
  mic: {
    blocked: `The microphone is blocked. Allow it from the icon in the address bar, then try again.`,
    missing: `No microphone found. Plug one in, then try again.`,
    lost: `The microphone was closed. Open it again to keep flying.`,
    retry: `Try again`,
  },

  // Read aloud by screen readers, and shown when the mouse rests on a button
  labels: {
    sound: `Music and sounds`,
    home: `Back to drdodea.com`,
    breath: `Your breath`,
  },
};
