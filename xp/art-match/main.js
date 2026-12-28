// Art Match: a gallery you walk through. Each bay of wall holds one work; every choice walks you to the next.
const $ = s => document.querySelector(s), W = WORDS

// size = width / height of the picture as it hangs; pos = which part stays when it is cropped
const WORKS = {
  pantheon:  { era: 'ancient', size: 1.314 },
  alexander: { era: 'ancient', size: 1.671 },
  seikilos:  { era: 'ancient', size: .66, pos: '50% 40%', music: 'seikilos' },
  chapelle:  { era: 'gothic', size: .62, pos: '50% 0' },
  unicorn:   { era: 'gothic', size: 1.2 },
  giotto:    { era: 'gothic', size: 1.063 },
  january:   { era: 'gothic', size: .66 },
  olimpico:  { era: 'renaissance', size: 1.4, pos: '50% 0' },
  athens:    { era: 'renaissance', size: 1.289 },
  venus:     { era: 'renaissance', size: 1.592 },
  palestrina:{ era: 'renaissance', size: .776, music: 'palestrina' },
  judith:    { era: 'baroque', size: .822 },
  winter:    { era: 'baroque', size: .811, img: 'vivaldi', music: 'vivaldi' },
  meninas:   { era: 'baroque', size: .869 },
  mirrors:   { era: 'baroque', size: 1.4 },
  horatii:   { era: 'neoclassic', size: 1.298 },
  mozart:    { era: 'neoclassic', size: .8, pos: '50% 0', music: 'mozart' },
  odalisque: { era: 'neoclassic', size: 1.65 },
  liberty:   { era: 'romantic', size: 1.246 },
  grieg:     { era: 'romantic', size: .8, pos: '50% 20%', music: 'grieg' },
  medusa:    { era: 'romantic', size: 1.465 },
  third:     { era: 'romantic', size: 1.294 },
  boating:   { era: 'impressionism', size: 1.35 },
  cradle:    { era: 'impressionism', size: .821 },
  scrapers:  { era: 'impressionism', size: 1.424 },
  clair:     { era: 'impressionism', size: .78, pos: '50% 20%', img: 'debussy', music: 'debussy' },
  starry:    { era: 'postimp', size: 1.263 },
  cards:     { era: 'postimp', size: 1.219 },
  jatte:     { era: 'postimp', size: 1.48 },
  moulin:    { era: 'postimp', size: 1.143 },
  beauties:  { era: 'japan', size: .69 },
  oniji:     { era: 'japan', size: .67 },
  skeleton:  { era: 'japan', size: 2 },
  ghost:     { era: 'japan', size: .72 },
  kiss:      { era: 'nouveau', size: .997 },
  gismonda:  { era: 'nouveau', size: .58, pos: '50% 12%' },
  tassel:    { era: 'nouveau', size: 1.181 },
  satie:     { era: 'nouveau', size: .78, pos: '50% 20%', music: 'satie' },
}
// the tag on the label: music if it has a sound, architecture if listed here, everything else is a painting
const BUILDINGS = ['pantheon', 'chapelle', 'olimpico', 'mirrors', 'tassel']
const kindOf = id => WORKS[id]?.music ? 'music' : BUILDINGS.includes(id) ? 'building' : 'painting'
const ICON = {
  painting: '<path d="M20 3c-5 2-9 6-11 10l2 2c4-2 8-6 10-11z"/><path d="M8 14c-3 0-4 2-4 4 0 1-1 2-2 2 4 2 9 1 9-3 0-2-1-3-3-3z"/>',
  music: '<path d="M8 4l12-2v14a3.500 3 0 11-2-2.700V7l-8 1.400V18a3.500 3 0 11-2-2.700z"/>',
  building: '<path d="M12 2l10 5v2H2V7zM4 10h3v8H4zM10.500 10h3v8h-3zM17 10h3v8h-3zM2 19h20v3H2z"/>',
}
const DRAWN = {
  sunLeft: `<svg class="pic" viewBox="0 0 100 80"><path fill="#fffdf6" d="M0 0h100v80H0z"/><g fill="none" stroke-linecap="round" stroke-linejoin="round"><path stroke="#f7b500" stroke-width="3.4" d="M50 15l-1-9M66 21l7-7M72 37l11-1M66 52l8 7M50 58l1 9M34 52l-8 7M28 37l-11 1M34 21l-7-8"/><circle cx="50" cy="36" r="15.500" fill="#ffd23e" stroke="#f7b500" stroke-width="3"/><path stroke="#3b2a1a" stroke-width="2.200" d="M42 29l5 2.500M58 29l-5 2.500M45 34v1.500M55 34v1.500M43 45c4-5 10-5 14 0"/><path stroke="#3fa34d" stroke-width="4" d="M4 75l6-6 5 6 6-7 6 7 6-6 6 6 6-7 6 7 6-6 6 6 6-7 6 7 6-6 6 6 7-6"/></g></svg>`,
  sunRight: `<svg class="pic" viewBox="0 0 100 80"><path fill="#fffdf6" d="M0 0h100v80H0z"/><g fill="none" stroke-linecap="round" stroke-linejoin="round"><path stroke="#f7b500" stroke-width="3.4" d="M50 15l-1-9M66 21l7-7M72 37l11-1M66 52l8 7M50 58l1 9M34 52l-8 7M28 37l-11 1M34 21l-7-8"/><circle cx="50" cy="36" r="15.500" fill="#ffd23e" stroke="#f7b500" stroke-width="3"/><path stroke="#3b2a1a" stroke-width="2.200" d="M44.500 32v1.500M55.500 32v1.500M42 40c4 6 12 6 16-.500"/><path stroke="#3fa34d" stroke-width="4" d="M4 75l6-6 5 6 6-7 6 7 6-6 6 6 6-7 6 7 6-6 6 6 6-7 6 7 6-6 6 6 7-6"/></g></svg>`,
}
const COLOURS = ['#47604f', '#6e2f33', '#2f4763', '#6f5a36', '#4d4353', '#3a5f63', '#7a4637']
const LAMP = `<svg class="lamp" viewBox="0 0 26 34"><path d="M11 0h4v10h-4z" fill="#26282a"/><path d="M5 9h16l3 19H2z" fill="#1b1c1e"/><path d="M2 28h22l-3 5H5z" fill="#fff3cd"/></svg>`
const SLOW = 7000 // no to everything: above this many ms per work it is apathy, below it is hate
const TOTAL = Math.min(20, Object.keys(WORKS).length), ERAS = [...new Set(Object.values(WORKS).map(w => w.era))]
const TILE = 460  // one repeat of the marble floor, in pixels

const strip = $('#strip'), hall = $('#hall'), floor = $('#floor'), roof = $('#roof'), body = document.body
let bays = [], order = [], at = 0, bayW = 0, wallH = 0, P = 1000, busy = false, choices = [], arrived = 0, practice = false, drag = null, tellTimer, run = 0
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches
const wait = ms => new Promise(r => setTimeout(r, ms))
const fill = (s, o) => s.replace(/\{(\w+)\}/g, (_, k) => o[k])
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[a[i], a[j]] = [a[j], a[i]] } return a }
const el = (cls, html = '') => { const e = document.createElement('div'); e.className = cls; e.innerHTML = html; return e }

function picture(id, lazy) {
  if (DRAWN[id]) return DRAWN[id]
  const w = WORKS[id]
  return `<img ${lazy ? 'data-' : ''}src="art/${w.img || id}.webp" alt="" draggable="false" style="object-position:${w.pos || '50% 50%'}">`
}
const BARS = `<div class="bars">${'<i></i>'.repeat(7)}</div>`

// a unit = one bay of wall and, under it, its shine on the marble
function addBay(kind, id) {
  const unit = el('unit'), b = el(`bay ${kind}`); unit.style.setProperty('--c', COLOURS[bays.length % COLOURS.length]); b.dataset.id = id || ''; b.unit = unit
  b.innerHTML = `<div class="light"></div><div class="beam"></div>${LAMP}`
  unit.append(el('mirror'), b)
  if (kind === 'work') {
    const tag = kindOf(id), t = W.works[id], w = WORKS[id] || { size: 1.25 }
    b.size = w.size
    b.append(el('hang', `<div class="ghost"></div><div class="frame">${picture(id, true)}<div class="glass"></div>${w.music ? BARS : ''}</div>`), el('label', `<div class="dot"></div><div class="tag"><svg viewBox="0 0 24 24" fill="currentColor">${ICON[tag]}</svg>${W.kinds[tag]}</div><h2>${t.title}</h2><small>${t.year}</small><p><b>${fill(W.from, { name: t.from })}</b>${t.text}</p>`))
    unit.querySelector('.mirror').append(el('m-frame'))
  }
  b.insertAdjacentHTML('beforeend', '<div class="skirting"></div><div class="shade"></div><div class="cornice"></div><div class="pillar"></div>')
  if (kind !== 'work') b.append(el('wing'))
  if (!bays.length) b.classList.add('on') // the first wall is lit from the start
  strip.append(unit); bays.push(b); return b
}

// Neighbours never share an era and never both play music
const apart = (x, y) => !x || !y || WORKS[x].era !== WORKS[y].era && !(WORKS[x].music && WORKS[y].music)
function spread(list, before) {
  let best = list, bad = 99
  for (let i = 0; i < 300 && bad; i++) { const t = shuffle([...list]), n = t.filter((id, k) => !apart(k ? t[k - 1] : before, id)).length; if (n < bad) { bad = n; best = t } }
  return best
}
// First one work from every era, then the rest of the round leans towards the eras you liked
const firstDeal = () => spread(ERAS.map(e => shuffle(Object.keys(WORKS).filter(id => WORKS[id].era === e))[0]))
function secondDeal() {
  const liked = new Set(choices.filter(c => c.yes).map(c => WORKS[c.id].era)), left = shuffle(Object.keys(WORKS).filter(id => !order.includes(id))), need = TOTAL - order.length
  const pick = [], per = {}
  const take = (from, max, cap) => from.forEach(id => { const e = WORKS[id].era; if (pick.length < max && !pick.includes(id) && (per[e] || 0) < cap) { pick.push(id); per[e] = (per[e] || 0) + 1 } })
  take(left.filter(id => liked.has(WORKS[id].era)), Math.ceil(need * .7), 3); take(left.filter(id => !liked.has(WORKS[id].era)), need, 2); take(left, need, 9)
  return spread(pick, order.at(-1))
}

function build(withLesson) {
  strip.replaceChildren(); bays = []; order = firstDeal(); choices = []
  const first = addBay('first')
  if (withLesson) {
    first.append(el('title', W.title), el('intro', W.intro)); const go = document.createElement('button'); go.className = 'go'; go.id = 'start'; go.textContent = W.start; go.onclick = start; first.append(go)
    addBay('work', 'sunLeft'); addBay('work', 'sunRight')
  }
  order.forEach(id => addBay('work', id)); addBay('end'); layout()
}
function dealMore() {
  bays.pop().unit.remove(); const more = secondDeal(); order.push(...more); more.forEach(id => addBay('work', id)); addBay('end'); layout()
}


function layout() {
  const vw = innerWidth, vh = innerHeight, wide = vw >= vh
  bayW = wide ? Math.min(vw, Math.max(900, Math.round(vw * .74))) : vw
  P = Math.max(640, Math.min(1150, bayW * .85)); eyeY = vh * .4
  const root = document.documentElement.style
  wallH = vh - $('#ruler').offsetHeight
  floorW = Math.ceil((vw * 1.5 + 2 * TILE) / TILE) * TILE
  for (const [k, v] of [['bay', bayW], ['wall', wallH], ['p', P], ['eye', eyeY], ['fw', floorW / 2], ['fd', P * .8]]) root.setProperty('--' + k, v + 'px')
  // A hidden wall measures 0, so every wall is shown while its label is measured. All reading first, then all writing
  bays.forEach(b => b.unit.style.display = '')
  const read = bays.map(b => { if (!b.size) return; const l = b.querySelector('.label'), cs = getComputedStyle(b); return { lw: l.offsetWidth, lh: l.offsetHeight, gap: parseFloat(cs.rowGap), room: wallH - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom) } })
  bays.forEach((b, i) => {
    b.unit.style.left = i * bayW - bayW / 2 + 'px'
    if (!b.size) return
    const f = b.querySelector('.frame'), m = b.unit.querySelector('.m-frame').style, { lw, lh, gap, room } = read[i], w = Math.min(bayW, 1300)
    const maxH = wide ? room - 10 : room - lh - gap, maxW = wide ? w - 120 - lw - 60 : w - 60
    const h = Math.min(maxH, maxW / b.size, 640), fw = h * b.size; f.style.height = h + 'px'; f.style.width = fw + 'px'
    const left = wide ? (bayW - fw - gap - lw) / 2 : (bayW - fw) / 2, below = wide ? (room - h) / 2 : (room - h - gap - lh) / 2 + gap + lh
    b.unit.style.setProperty('--lx', left + fw / 2 + 'px')
    m.left = left + 'px'; m.width = fw + 'px'; m.height = h + 'px'; m.top = below + parseFloat(getComputedStyle(b).paddingBottom) + 'px'
  })
  if (bays.at(-1).done) bays.at(-1).done()
  show(...shown); if (!busy) see(rest(at))
}

// ---- the camera. You stand z pixels from the wall, in front of x. The walls are one flat strip; only floor and ceiling lie in perspective
let eyeY = 0, floorW = 0, shown = [0]
const rest = i => ({ x: i * bayW, z: P })
function see({ x, z }) {
  const k = P / z, dx = innerWidth / 2 - k * x, flat = k === 1
  strip.style.transform = `translate(${flat ? Math.round(dx) : dx}px,${flat ? 0 : (1 - k) * eyeY}px) scale(${k})`
  // the floor slides along under your feet in whole tiles, so it never ends and never jumps
  const u = Math.round(x / TILE) * TILE - floorW / 2 - x
  floor.style.transform = `translate3d(${u}px,${wallH}px,${P - z}px) rotateX(90deg) scale(2)`
  roof.style.display = flat ? 'none' : ''; if (!flat) roof.style.transform = `translate3d(${u}px,0,${P - z}px) rotateX(90deg) scale(2)`
}
function show(...on) { shown = on; const k = on.length > 1 ? 2 : 1, a = Math.min(...on) - k, b = Math.max(...on) + k; bays.forEach((e, i) => e.unit.style.display = i >= a && i <= b ? '' : 'none') }
// pictures load two works ahead, never all at once
const fetchNear = i => Promise.all(bays.slice(Math.max(0, i), i + 3).flatMap(b => [...b.querySelectorAll('img[data-src]')]).map(m => { m.src = m.dataset.src; m.removeAttribute('data-src'); return m.decode().catch(() => {}) }))
const light = to => bays.forEach((b, i) => b.classList.toggle('on', i === to))
const soft = p => (1 - Math.cos(p * Math.PI)) / 2
const during = (ms, f) => new Promise(done => { let t0; const go = now => { t0 ??= now; const p = Math.min(1, (now - t0) / ms); f(p); p < 1 ? requestAnimationFrame(go) : done() }; requestAnimationFrame(go) })
const steps = n => { let k = -1; return p => { const s = Math.floor(p * (n + .99)); if (s > k && s < n) { k = s; Sound.step(s) } } }

// step back from the wall, drift along it, step in close again
async function stroll(from, to) {
  show(from, to); light(to); const st = steps(4)
  await during(1750 + 250 * (Math.abs(to - from) - 1), p => { st(p); const x = soft(Math.max(0, Math.min(1, (p - .12) / .76))); see({ x: (from + (to - from) * x) * bayW, z: P + P * .5 * Math.sin(Math.PI * p) ** 1.5 }) })
}

async function walk(to) {
  busy = true; const from = at, work = i => bays[i].classList.contains('work')
  body.classList.toggle('steady', work(from) && work(to)); body.dataset.at = 'walk'; tell()
  fetchNear(to); await Promise.all([...bays[to].querySelectorAll('img')].map(i => i.decode().catch(() => {})))
  if (calm) light(to); else await stroll(from, to)
  at = to; show(at); see(rest(at)); arrive(); fetchNear(at)
}

const id = () => bays[at]?.dataset.id, LESSON = { sunLeft: 'left', sunRight: 'right' }
function arrive() {
  const b = bays[at]; practice = id() in LESSON
  $('#skip').hidden = !practice
  if (b.classList.contains('work')) {
    body.dataset.at = 'work'; busy = false; arrived = performance.now()
    const n = choices.length + 1; $('#count').textContent = practice ? '' : fill(W.count, { n, all: TOTAL })
    if (practice) { ask(); nudge() } else if (WORKS[id()].music) { Sound.play(WORKS[id()].music); dance() }
    order.slice(choices.length).map(k => WORKS[k].music).filter(Boolean).slice(0, 1).forEach(Sound.load)
  }
}

// In practice the drawing pulls itself a little the right way and springs back, until you take over
async function nudge() {
  const here = at, dir = LESSON[id()] === 'left' ? -1 : 1, mine = () => at === here && !busy && !drag, far = limit() * .72
  await wait(650)
  while (at === here && !busy) {
    if (mine() && !calm) { await during(620, p => mine() && pull(dir * far * soft(p))); if (mine()) await wait(260); if (mine()) letGo() }
    await wait(1250)
  }
}

function tell(text, good, ms) {
  clearTimeout(tellTimer); const t = $('#tell'); t.classList.toggle('show', !!text)
  if (text) { t.textContent = text; t.classList.toggle('good', !!good); if (ms) tellTimer = setTimeout(() => practice && !busy ? ask() : tell(), ms) }
}
const ask = () => tell(W.lesson[LESSON[id()]][matchMedia('(pointer:coarse)').matches ? 'touch' : 'mouse'])

// x = how far the hand has pulled the work, in pixels
function pull(x) {
  const b = bays[at], f = b.querySelector('.frame'), dot = b.querySelector('.dot'), p = Math.min(1, Math.abs(x) / limit())
  f.style.transition = 'none'; f.style.transform = `translate(${x * .8}px,${x < 0 ? -x * .12 : 0}px) rotate(${x / 24}deg)`
  f.style.filter = x < 0 ? `brightness(${1 - .25 * p})` : ''
  dot.style.opacity = x > 0 ? p : 0; dot.style.transform = `scale(${2.4 - 1.2 * p})`
  $('#yes').classList.toggle('hot', x > 0 && p === 1); $('#no').classList.toggle('hot', x < 0 && p === 1)
}
const limit = () => Math.min(110, innerWidth * .22)
function letGo() {
  const b = bays[at], f = b.querySelector('.frame'), dot = b.querySelector('.dot')
  f.style.transition = 'transform .42s cubic-bezier(.3,1.7,.5,1),filter .2s'; f.style.transform = f.style.filter = ''; dot.style.opacity = dot.style.transform = ''
  $('#yes').classList.remove('hot'); $('#no').classList.remove('hot')
}

async function choose(yes, pulled) {
  if (busy || body.dataset.at !== 'work') return
  if (practice && yes !== (LESSON[id()] === 'right')) { letGo(); Sound.back(); tell(W.lesson.wrong, false, 1100); return }
  busy = true; const game = run, b = bays[at], f = b.querySelector('.frame'), btn = $(yes ? '#yes' : '#no'), wasPractice = practice
  if (!practice) { choices.push({ id: id(), yes, ms: performance.now() - arrived }) }
  Sound.stop(); navigator.vibrate?.(12)
  // arrow keys and buttons swing the work first, so it moves as if pulled by hand
  if (!pulled && !calm) { pull(yes ? limit() : -limit()); f.style.transition = 'transform .15s ease-out,filter .15s'; await wait(150) }
  if (yes) { letGo(); b.classList.add('kept'); Sound.keep() }
  else {
    b.classList.add('gone'); b.unit.classList.add('gone'); Sound.drop(); b.querySelector('.dot').style.opacity = 0
    f.style.transition = 'transform .5s cubic-bezier(.5,0,.9,.6),filter .3s'; f.style.transform += ` translateY(${innerHeight}px) rotate(-16deg)`
  }
  btn.classList.add('hot')
  if (wasPractice) { $('#skip').hidden = true; tell(W.lesson[yes ? 'rightDone' : 'leftDone'], true); await wait(2100) } else await wait(520)
  btn.classList.remove('hot'); if (game !== run) return
  if (choices.length === order.length && order.length < TOTAL) dealMore()
  if (at + 1 === bays.length - 1) finish()
  await walk(at + 1)
  if (bays[at].classList.contains('end')) { busy = false; body.dataset.at = 'end'; $('#count').textContent = '' }
}

function result() {
  const yes = choices.filter(c => c.yes), slow = choices.reduce((s, c) => s + c.ms, 0) / choices.length
  if (!yes.length) return slow > SLOW ? 'apathy' : 'hater'
  if (yes.length === choices.length) return 'all'
  // most kept works wins; on a tie, the larger share kept, then the faster yes
  const score = {}; yes.forEach(c => { const e = WORKS[c.id].era, s = score[e] ||= { n: 0, ms: 0, seen: choices.filter(k => WORKS[k.id].era === e).length }; s.n++; s.ms += c.ms })
  return Object.entries(score).sort(([, a], [, b]) => b.n - a.n || b.n / b.seen - a.n / a.seen || a.ms / a.n - b.ms / b.n)[0][0]
}

function finish() {
  const r = result(), era = W.eras[r], yes = choices.filter(c => c.yes).map(c => c.id), b = bays.at(-1)
  const big = yes.find(i => WORKS[i].era === r && !WORKS[i].music) || yes.find(i => WORKS[i].era === r) || yes[0], rest = yes.filter(i => i !== big)
  rest.sort((x, y) => (WORKS[y].era === r) - (WORKS[x].era === r))
  b.querySelectorAll('.title,.salon,.label').forEach(e => e.remove())
  const salon = el('salon')
  b.append(el('title', era ? `${W.match}<br>${era.name}` : W[r].title), salon, el('label', `<h2>${W.room}</h2><small>${fill(W.kept, { yes: yes.length, no: choices.length - yes.length })}</small><p>${(era || W[r]).joke}</p>`))
  b.done = () => {
    const wide = innerWidth >= innerHeight, cs = getComputedStyle(b), used = [...b.children].filter(e => e.matches('.title,.label')).reduce((s, e) => s + e.offsetHeight + parseFloat(cs.rowGap), 0)
    const H = Math.max(60, Math.min(420, wallH - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom) - used)), room = Math.min(bayW, 1300) - (wide ? 160 : 44)
    const hang = (i, h) => `<div class="frame${h < 60 ? ' tiny' : ''}" style="height:${h}px;width:${h * WORKS[i].size}px">${picture(i)}</div>`
    if (!big) { const H2 = Math.min(H, (room - 32) / 1.6); salon.innerHTML = [[.7, .8], [.95, .75], [.6, 1.2]].map(([h, s]) => `<div class="empty" style="height:${H2 * h * .8}px;width:${H2 * h * .8 * s}px"></div>`).join(''); return }
    // try more rows until everything fits beside the big one
    for (let k = 1; k > .3; k -= .04) {
      for (const rows of rest.length < 3 ? [Math.max(1, rest.length)] : rest.length < 9 ? [2, 3] : H < 150 ? [4, 3, 2, 1] : [3, 4]) {
        const h = (H * k - 13 * (rows - 1)) / rows; salon.style.setProperty('--rows', rows)
        salon.innerHTML = hang(big, H * k) + (rest.length ? `<div class="small">${rest.map(i => hang(i, Math.min(h, H * k * .46))).join('')}</div>` : '')
        if (salon.scrollWidth <= room + 1 && salon.offsetWidth <= room + 1 && salon.offsetHeight <= H + 1) return
      }
    }
  }
  b.unit.style.display = '' // a hidden room cannot be measured
  b.done(); setTimeout(() => Sound[era || r === 'all' ? 'match' : r](), 650)
}

function start() { Sound.wake(); if (busy) return; walk(new URLSearchParams(location.search).get('lesson') === '0' ? 3 : 1) }
function again() { if (busy) return; run++; const last = bays.at(-1); build(false); bays[0].unit.replaceWith(last.unit); bays[0] = last; at = 0; show(0); see(rest(0)); layout(); light(0); see(rest(0)); walk(1) }

$('#skip').onclick = () => { if (busy) return; walk(3) }
$('#yes').onclick = () => choose(true); $('#no').onclick = () => choose(false)
$('#mute').onclick = () => { Sound.mute(!Sound.muted); $('#mute').setAttribute('aria-pressed', Sound.muted) }
$('#again').onclick = again
$('#credits').onclick = () => $('#who').showModal(); $('#who button').onclick = () => $('#who').close()

hall.addEventListener('pointerdown', e => { if (busy || drag || body.dataset.at !== 'work' || e.button) return; drag = { id: e.pointerId, x: e.clientX, dx: 0, t: performance.now() }; hall.setPointerCapture(e.pointerId) })
hall.addEventListener('pointermove', e => { if (drag?.id !== e.pointerId || busy) return; drag.dx = e.clientX - drag.x; pull(drag.dx) })
const up = cancel => e => {
  if (drag?.id !== e.pointerId) return
  const { dx, t } = drag, quick = Math.abs(dx) > 45 && Math.abs(dx) / (performance.now() - t) > .5; drag = null
  if (busy) return
  if (!cancel && (Math.abs(dx) >= limit() || quick)) return choose(dx > 0, true)
  letGo(); if (Math.abs(dx) > 14) { Sound.back(); tell(W.further, false, 1100) }
}
hall.addEventListener('pointerup', up(false)); hall.addEventListener('pointercancel', up(true))
addEventListener('keydown', e => {
  if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || $('#who').open || drag) return
  const k = e.key.toLowerCase(); if (k === 'arrowright' || k === 'd') choose(true); else if (k === 'arrowleft' || k === 'a') choose(false)
})
let resizing; addEventListener('resize', () => { clearTimeout(resizing); resizing = setTimeout(layout, 80) })
document.addEventListener('visibilitychange', () => Sound.sleep(document.hidden))

// the bars move with the real music, only while there is some
function dance() { const b = bays[at]?.querySelector('.bars'); if (!b || busy) return; const l = Sound.levels(7); [...b.children].forEach((e, i) => e.style.transform = `scaleY(${Math.max(.12, l[i])})`); requestAnimationFrame(dance) }

document.title = W.tab; $('#skip').textContent = W.skip; $('#again').textContent = W.again; $('#credits').textContent = W.credits
$('#who div').innerHTML = W.creditsText.map(p => `<p>${p}</p>`).join(''); $('#who button').textContent = W.close
body.dataset.at = 'first'
document.fonts.ready.then(() => { build(true); bays[0].classList.add('on'); body.dataset.ready = 1; fetchNear(2) })
