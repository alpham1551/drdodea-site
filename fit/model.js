// Weekly body simulation. Pure functions, no page code. Sources are listed at the bottom of the page.
{
const REG = ['neck', 'chest', 'arm', 'waist', 'hip', 'thigh'], clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const C = {
  net: { strength: 3.5, run: 7.2 },                 // kcal per kg per hour, above resting
  lean: { none: .25, run: .20, strength: .10 },     // share of the lost weight that is not fat
  power: {                                          // girth follows weight to this power (tape data from diet trials)
    male:   { neck: .41, chest: .50, arm: .55, waist: .75, hip: .52, thigh: .54 },
    female: { neck: .41, chest: .50, arm: .55, waist: .83, hip: .56, thigh: .58 } },
  // how strongly kept or new muscle shows on the tape
  strengthSite: { neck: .3, chest: .4, arm: .7, waist: .03, hip: .32, thigh: .5 },
  runSite: { neck: 0, chest: 0, arm: 0, waist: 0, hip: .3, thigh: .6 },
  floor: { male: 12, female: 22 }, store: .68,                                       // share of a surplus that is stored; the rest is burned off
  // Lean mass per height squared where muscle growth tapers off. It rises with body fat (Broyles 2011: +9.2 kg lean per e-fold of fat),
  // because heavier people carry more muscle already; one fixed limit stopped them from growing at all.
  ffmi: { male: 25, female: 24 }, carry: 9.2, gain: .055, tau: 45,
  fuel: .65, enough: 300,                           // a surplus speeds muscle growth, fully from about 300 kcal a day; anything beyond goes to fat
};
// US Navy tape formula, metric
const bodyFat = b => { const l = Math.log10, m = b.sex === 'male'; return clamp(495 / (m ? 1.0324 - .19077 * l(Math.max(b.waist - b.neck, 5)) + .15456 * l(b.height) : 1.29579 - .35004 * l(Math.max(b.waist + b.hip - b.neck, 5)) + .221 * l(b.height)) - 450, 4, 65); };
const dose = p => ({ s: 1 - Math.exp(-p.hours * p.strength / 1.3), r: 1 - Math.exp(-p.hours * (1 - p.strength) / 2) });
// daily burn: Mifflin resting energy, light daily activity, plus workouts
const burn = (b, W, p) => (10 * W + 6.25 * b.height - 5 * (b.age || 30) + (b.sex === 'male' ? 5 : -161)) * 1.4 + (C.net.strength * p.strength + C.net.run * (1 - p.strength)) * p.hours * W / 7;

// b: body, p: { hours, strength 0..1, deficit kcal a day }. A negative deficit is a surplus: food then stays fixed at
// today's maintenance plus the surplus, so the gain slows as the heavier body burns more.
function simulate(b, p, weeks = 105) {
  const bf0 = bodyFat(b), W0 = b.weight, F0 = W0 * bf0 / 100, L0 = W0 - F0, d = dose(p), out = [], P = C.power[b.sex];
  const keepS = (C.lean.none - C.lean.strength) * d.s, keepR = (C.lean.none - C.lean.run) * d.r * (1 - d.s), byS = keepS / (keepS + keepR || 1), floor = C.floor[b.sex];
  let F = F0, L = L0, fed = 0; const over = p.deficit < 0, plate = burn(b, W0, p) - p.deficit;
  for (let w = 0; w < weeks; w++) {
    const W = F + L, bf = 100 * F / W, r = { week: w, weight: W, fat: F, lean: L, bodyFat: bf }, t = 1 - Math.exp(-w / 26);
    // the tape of someone with this much fat who only dieted, then the muscle that training kept or built
    const ref = over ? L0 + fed : L0 - C.lean.none / (1 - C.lean.none) * (F0 - F), q = over ? (ref + F) / W0 : Math.min(1, (ref + F) / W0), big = Math.max(q, .8), kept = (L - ref) / L0;
    for (const k of REG) r[k] = b[k] * (k === 'waist' ? big ** P[k] * (q / big) ** .65 : q ** P[k]) * (1 + C.strengthSite[k] * (kept * byS + .03 * d.s * t) + C.runSite[k] * kept * (1 - byS));
    r.waist -= .8 * d.r * t; r.muscle = (L - ref) * (.35 + .65 * byS) + 2.5 * d.s * t - 2 * (1 - d.s) * (1 - .5 * d.r) * t;
    r.built = Math.max(0, L - (over ? ref : L0)); // muscle added on top of today's body
    r.burn = burn(b, W, p); const gap = over ? Math.min(0, r.burn - plate) : Math.min(p.deficit, 69 * F) * clamp((bf - floor) / 4, 0, 1) * clamp((W / (b.height / 100) ** 2 - 18.5) / 2, 0, 1); r.food = r.burn - gap; r.gap = gap; out.push(r);
    const share = clamp(C.lean.none - keepS - keepR + .03 * Math.max(0, p.deficit - 500) / 250, .05, .35), loss = 7 * gap / ((1 - share) * 9400 + share * 1800);
    const m2 = (b.height / 100) ** 2, extra = clamp(-gap / C.enough, 0, 1), lit = clamp((bf - floor) / 4, 0, 1), room = clamp((C.ffmi[b.sex] + C.carry * Math.log(Math.max(F, 10) / 10) / m2 - L / m2) / 4, .1, 1);
    const grow = C.gain * Math.min(L0, 70) * d.s * room * (gap < 0 ? 1 + C.fuel * extra : clamp(1 - gap / 500, bf > floor + 12 ? .03 : 0, 1)) * Math.exp(-w / C.tau) / C.tau;
    if (over) { // leaner people put on relatively more lean tissue
      const lean = clamp(10.4 / (10.4 + F) * .8, .12, .4), gain = -7 * gap * C.store / ((1 - lean) * 9400 + lean * 1800); F += (1 - lean) * gain - grow * (.5 - .3 * extra) * lit; fed += lean * gain; L += lean * gain + grow; F = Math.max(F, .04 * (F + L)); continue;
    }
    F += -(1 - share) * loss - (gap < 500 ? grow * .5 * lit : 0); L += -share * loss + grow; F = Math.max(F, .04 * W);
  }
  return out;
}
globalThis.MODEL = { REG, C, simulate, bodyFat, burn };
}
