// ALL THE WORDS OF THE RUNNING WEBSITE. Change only what stands between the ` ` marks, save, then Ctrl+Shift+R in the browser.
// ' and " are safe to type. Do not type a ` inside a text, and keep the commas. Press Enter inside a title for a new line on the page.
// Elsewhere: the browser tab title and the texts for Google and for shared links are at the top of index.html. The fonts have no ă ș ț (â and î are fine).
const WORDS = {

  // The first screen
  intro: {
    title: `2,800 years
of running`,
    text: `From one sprint at Olympia to a marathon in under two hours. Scroll to run it.`,
    start: `Start running`,
  },

  // The cards, in the order you run past them. Keep all 18, in this order: each has its fixed place along the run (story.js).
  // big = the huge word (over 7 letters it gets smaller letters), title = the line under it.
  // The facts were checked on 24.12.2026. If you change a number, change its source below too
  cards: [
    // The track
    { big: `776 BC`, title: `The first name we know`,
      text: `Koroibos of Elis wins the foot race at Olympia. One straight line, about 192 metres. For the first 13 recorded Games, it is the only event.` },
    { big: `Men only`, title: `The first hurdle`,
      text: `Only freeborn Greeks may race, and women may not compete at all. Married women may not even watch.` },
    { big: `160 m`, title: `So women get their own race`,
      text: `At the games for the goddess Hera, unmarried girls run in the same stadium. Their course is about a sixth shorter. The winner takes an olive crown.` },
    // The mountain
    { big: `490 BC`, title: `Athens to Sparta, on foot`,
      text: `Before the Battle of Marathon, the runner Philippides is sent to ask Sparta for help. Herodotus says he arrives the next day. Today’s race on that route is 245 km.` },
    { big: `A legend`, title: `He did not die at the finish`,
      text: `The messenger who runs from Marathon, announces victory and collapses enters the story some 500 years later. The marathon is built on it anyway.` },
    { big: `Silence`, title: `The Games fade away`,
      text: `After more than 1,000 years the ancient Games end, probably in the 400s. Nobody knows the exact year. Then come almost 1,500 years without them.` },
    // The marathon road
    { big: `1896`, title: `The marathon becomes real`,
      text: `Athens brings the Games back. Spyridon Louis wins the first Olympic marathon in 2:58:50, over about 40 km.` },
    { big: `Next day`, title: `The first woman runs it`,
      text: `Women may not enter, so Stamata Revithi runs from Marathon to Athens a day later. A newspaper of the time gives her 5 hours 30 minutes.` },
    { big: `42.195`, title: `An odd number, by accident`,
      text: `London, 1908. The course goes from Windsor Castle to the royal box in the stadium. In 1921 that length becomes the rule for everyone.` },
    { big: `Barefoot`, title: `Rome, 1960, by torchlight`,
      text: `His new shoes give him blisters, so Abebe Bikila runs without any. He wins in 2:15:16, the first Black African to take Olympic gold.` },
    { big: `No. 261`, title: `Boston tries to stop her`,
      text: `In 1966 Bobbi Gibb runs Boston without a number. In 1967 Kathrine Switzer has one. An official grabs her to tear it off. She finishes.` },
    { big: `1984`, title: `88 years after Revithi`,
      text: `Women get their own Olympic marathon at last. In Los Angeles, Joan Benoit breaks away early and wins in 2:24:52, almost a minute and a half ahead.` },
    // The sprint
    { big: `Berlin`, title: `16 August 2009, 100 metres`,
      text: `The next 9.58 seconds play at true speed. Watch the bright vest: Usain Bolt. He needs 41 steps.` },
    { big: `9.58`, title: `Nobody has been faster`,
      text: `Bolt’s world record still stands in December 2026. Now a different question: how fast can a human go for 42 kilometres?` },
    // The two-hour line
    { big: `2:00:00`, title: `The bright line runs at two hours`,
      text: `Keeping up with it means about 17 seconds for every 100 metres, 422 times in a row. For most of this story, nobody comes close.` },
    { big: `1:59:40`, title: `Vienna, 2019. Real, but unofficial`,
      text: `Eliud Kipchoge is the first to cover the distance in under two hours. Rotating pacemakers and a pace car help him, so it is not a record.` },
    { big: `2:00:35`, title: `Chicago, 2023. So close`,
      text: `Kelvin Kiptum sets the official world record. Over a whole marathon, he is 35 seconds short of the line.` },
    { big: `1:59:30`, title: `London, 26 April 2026`,
      text: `Sabastian Sawe breaks two hours in an official race. Eleven seconds later Yomif Kejelcha does it too. That day Tigst Assefa runs 2:15:41, a women-only record.` },
  ],

  clock: `seconds, at true speed`, // under the clock in the 100 metres

  // The last screen
  end: {
    title: `Your turn`,
    text: `On the day the barrier fell, 59,830 people finished that same London Marathon. The next start line is yours.`,
    again: `Back to the top`,
    madeBy: `Made by Andrei Dodea.`,
    sources: `Sources`, // the link, and the title of the list it opens
    close: `Close`,
  },

  // The buttons that are always there
  home: `Andrei Dodea`, // top left, leads to drdodea.com
  soundOn: `Sound on`,
  soundOff: `Sound off`,

  // The names on the line at the bottom. Keep all seven, in this order
  parts: [`Start line`, `Track`, `Mountain`, `Marathon`, `Sprint`, `Two hours`, `Finish`],

  // Painted inside the 3D world. Keep them short
  signs: { water: `WATER`, road: `30 KM`, finish: `100 FINISH` },

  // The list of sources: [the words, the link]
  sources: [
    [`776 BC and the first 13 Games: Eusebius, list of Olympic victors`, `https://www.attalus.org/translate/eusebius2.html`],
    [`Length of the Olympia track: Archaeology Magazine`, `https://archive.archaeology.org/online/features/olympics/stadia.html`],
    [`Who could compete: Perseus Project, Tufts University`, `https://www.perseus.tufts.edu/Olympics/faq4.html`],
    [`Races for Hera: Pausanias 5.16`, `https://www.perseus.tufts.edu/hopper/text?doc=Perseus:text:1999.01.0160:book=5:chapter=16`],
    [`Athens to Sparta: Herodotus 6.105`, `https://www.perseus.tufts.edu/hopper/text?doc=Perseus:text:1999.01.0126:book=6:chapter=105`],
    [`The marathon legend: Perseus Project`, `https://www.perseus.tufts.edu/Olympics/faq10.html`],
    [`End of the ancient Games: Journal of Hellenic Studies`, `https://www.cambridge.org/core/journals/journal-of-hellenic-studies/article/abs/end-of-the-ancient-olympics-and-other-contests-why-the-agonistic-circuit-collapsed-in-late-antiquity/CB0A74BBB381A7C9537AE62FE85CD65B`],
    [`1896, Louis: World Athletics`, `https://worldathletics.org/heritage/news/1896-olympic-marathon-spiridon-louis-125-anniversary-breal-cup`],
    [`1896, Revithi: Olympedia`, `https://www.olympedia.org/athletes/1202145`],
    [`1908 and 42.195 km: Olympedia`, `https://www.olympedia.org/results/56369`],
    [`1960, Bikila: World Athletics`, `https://worldathletics.org/heritage/news/abebe-bikila-1960-olympic-marathon-victory`],
    [`Gibb and Switzer: Boston Athletic Association`, `https://www.baa.org/races/boston-marathon/history/`],
    [`1984, Benoit: World Athletics`, `https://worldathletics.org/heritage/news/joan-benoit-olympic-marathon-1984-los-angeles`],
    [`Bolt, 9.58, splits and steps: Track & Field News`, `https://trackandfieldnews.com/wp-content/uploads/2019/08/Bolt-Berlin-WRs.pdf`],
    [`Kipchoge in Vienna: World Athletics`, `https://worldathletics.org/news/report/eliud-kipchoge-breaks-two-hours-vienna`],
    [`Sawe, Kejelcha, Kiptum and Assefa: World Athletics`, `https://worldathletics.org/news/press-releases/ratified-world-records-sawe-ehammer-charlton-mcrae-yan-duplantis-assefa`],
    [`59,830 finishers: London Marathon Events`, `https://www.londonmarathonevents.co.uk/london-marathon/article/2026-tcs-london-marathon-breaks-guinness-world-records-title-largest-number`],
  ],

  // Read aloud to people who cannot see the page
  reader: { parts: `Parts of the run` },
};
