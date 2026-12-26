// ALL THE WORDS OF THE BODY MODEL (drdodea.com/xp/fit). Change only what stands between the ` ` marks, save, then Ctrl+Shift+R in the browser.
// ' and " are safe to type. Do not type a ` inside a text, and keep the commas. Press Enter inside a text for a new line on the page.
// Words in { } are numbers or words the page fills in. Move them anywhere in the sentence, but keep their names.
// Elsewhere: the browser tab title and the Google description are at the top of index.html. The font has no ă ș ț (â and î are fine).
const WORDS = {

  // The large line and the sentence under it, top left
  head: {
    today: `Today`,
    later: `{waist} cm waist in {time}`,
    todayText: `{weight} kg and {fat}% body fat.`,
    noChange: `Your weight holds. Your shape stays close to today.`,
    // the next lines are used in turn, depending on what changes. {lose} becomes one of the two words below
    fatAndLean: `You {lose} {fat} kg of fat and {lean} kg of muscle and other lean mass.`, // both go the same way
    fatAgainstLean: `You {lose} {fat} kg of fat and {lose2} {lean} kg of muscle.`, // one goes up, the other down
    fatDown: `You {lose} {fat} kg of fat and almost no muscle.`,
    fatUp: `You {lose} {fat} kg of fat and little muscle.`,
    leanOnly: `You {lose} {lean} kg of muscle and other lean mass.`,
    lose: `lose`, gain: `gain`,
    nearLimit: `This is near the lower limit the model allows, so the deficit fades out.`, // added at the end, computers only
  },

  // How a stretch of time is written, in the large line and in the table
  time: { month: `1 month`, months: `{n} months`, year: `1 year`, years: `{n} years` },

  // The three sliders
  plan: {
    strength: `Strength`, running: `Running`,
    workouts: `Workouts per week`, hours: `{n} h`,
    calories: `Calories per day`, under: `kcal under`, over: `kcal over`, maintenance: `Maintenance`,
  },

  // The small text under the sliders
  note: {
    eatLess: `You would eat about {food} kcal a day at the start.`,
    eatMore: `You would eat about {food} kcal every day.`,
    eatSame: `You would eat what you burn, about {food} kcal a day.`,
    small: `For adults. An estimate, not medical advice. Changes can be off by about 25%.`,
  },

  // The health warnings, in orange. They keep people safe: change the wording, not the meaning
  warning: {
    underweight: `You are already underweight for your height. A deficit is not safe for you, so this model does not apply one. Please talk to a doctor.`,
    lean: `You are already lean. This model does not apply the full deficit, and you should not either.`,
    tooLittle: `That leaves {food} kcal a day, below the usual minimum of {minimum}. Do not eat this little without a doctor.`,
    laterTooLittle: `Later this falls to about {food} kcal a day, below the usual minimum of {minimum}. Choose a smaller deficit.`,
    tooFast: `That is {rate}% of your weight a week. Losing faster than about 1% is likely to cost more muscle.`,
  },

  // The measurements table
  body: {
    male: `Male`, female: `Female`, today: `Today`, later: `Later`, inTime: `In {time}`,
    age: `Age`, height: `Height`, weight: `Weight`, neck: `Neck`, chest: `Chest`, arm: `Upper arm`, waist: `Waist`, hip: `Hips`, thigh: `Thigh`, bodyFat: `Body fat`,
    years: `yrs`, // the unit after the age
    range: `{name} can be {low} to {high} {unit}.`,
    waistNeck: `The waist must be at least 15 cm more than the neck.`, // 15 is fixed in the code
    kept: `Kept {value}.`,
    estimated: `Tape sizes estimated for {weight} kg. Type over any you have measured.`,
  },

  // The buttons
  buttons: {
    outline: `Starting outline`, reset: `Reset numbers`,
    parts: { all: `Body`, chest: `Chest`, arm: `Arms`, abs: `Abs`, back: `Back`, glutes: `Glutes`, thigh: `Thighs`, calf: `Calves` },
    tabs: { plan: `Plan`, body: `Measurements`, view: `Look closer` }, // phones only
  },

  // The marks under the timeline
  timeline: { today: `Today`, month6: `6 months`, year1: `1 year`, month18: `1.5 years`, year2: `2 years` },

  // Top right, next to the body
  hint: {
    mouse: `Drag to turn
Scroll to zoom`,
    touch: `Drag to turn
Pinch to zoom`,
  },

  // Shown when the browser cannot draw in 3D
  no3D: { title: `No 3D here`, text: `This browser has 3D graphics (WebGL) switched off. The numbers still work.` },

  // Read aloud to people who cannot see the page
  reader: {
    model: `3D model of the body. Drag or use the arrow keys to turn it, Shift and the up and down keys to move along it, plus and minus to zoom, Escape to reset.`,
    split: `Share of workout time spent on strength training`, gender: `Gender`, parts: `Look closer`, months: `Months from now`,
    play: `Play 2 years`, pause: `Pause`, calories: `{number} {side} maintenance`,
  },
};
