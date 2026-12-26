// ALL THE WORDS OF THE GAME. Change only what stands between the ` ` marks, save, then Ctrl+Shift+R in the browser.
// ' and " are safe to type. Do not type a ` inside a text, and keep the commas at the ends of the lines.
// The font has no ă ș ț (â and î are fine).

// The title: three lines on the cover, one line on the back cover and in the browser tab. The cover and the back turn it into capitals.
export const title = [`Between`, `War and`, `Peace`];

// The text panel of each page. big = the large word, small = the line under it (leave it empty, ``, for none).
// "up to" = about how many characters the small line can have. Much longer and the page stops with an error.
export const pages = {
  1: { big: `RUN!`, small: `That was the last thing my mother said.` }, // the village burns; up to 45
  2: { big: `SHHH!`, small: `If I don't move, I'm not here.` }, // the field; up to 30
  3: { big: `FAR!`, small: `Is this far enough?` }, // the boat; up to 30
  4: { big: `PLEASE!`, small: `I knocked on every door.` }, // the rain; up to 45
  5: { big: `FASTER!`, small: `It was scared too.` }, // the horse; up to 30
  6: { big: `NO!`, small: `Even the wind takes things from me.` }, // the storm; up to 45
  7: { big: `OH NO!`, small: `` }, // the waterfall; up to 90
  8: { big: `?!`, small: `Where am I?` }, // the shore; up to 45
  9: { big: `light`, small: `It turned on when I walked by.` }, // the lamps; up to 70
  10: { big: `safe`, small: `"You're safe now. Come, eat. The rice is warm."` }, // the temple; up to 130
};

// The back cover, under the title: a small line and a large line.
export const credits = [`Inspired by the following works of art:`, `Vagabond, Samurai Jack, and Limbo`];

// Instructions on the cover, and the button on the back cover.
export const help = {
  computer: `Walk with the arrow keys`, // the two arrows are added after it
  phoneFirst: `Tap to begin`,
  phoneThen: `Hold the right side to walk`,
  back: `Back to the cover`,
};

// Read aloud to people who cannot see the picture.
export const picture = `A small, scared child in a big hat and a red scarf runs through the panels of a manga book`;

// Only the description shown by Google, and the title it sees first, are elsewhere: index.html, lines 6 and 7.
