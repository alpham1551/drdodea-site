// The two covers. Front: the battlefield, the evening the war came. A child stands in it with a sword as long as he is, and everything round him was made for grown men.
import { mix, ridge, karst } from './art.js';
import { board } from './layout.js';
import { smokeColumn, arrowsInGround, fallenField, banner, crows, embers, spear, kabuto } from './war.js';

export const cover = board({ pal: 'blood', surf: 'grass', pace: 1.3, amb: { wind: .7, crow: .4 }, g: t => .872 - .01 * Math.sin(t * 5 + .5), draw: S => {
  S.sky(); smokeColumn(S, .14, .82, 640, { lean: .3 }); smokeColumn(S, .93, .8, 480, { lean: .2 }); S.sun(.5, .735, .17); // the sun is behind him: he is the darkest thing on the page
  S.far(ridge(S.B, 704, .845, .05), .3); S.mist(.79, 4, .3);
  const y = x => S.Y(.848 - .008 * Math.sin((x - S.x) / S.w * 6)), p = new Path2D(); p.moveTo(S.x - 40, S.Y(1)); for (let x = S.x - 40; x < S.x + S.w + 50; x += 20) p.lineTo(x, y(x)); p.lineTo(S.x + S.w + 50, S.Y(1)); p.closePath();
  const c = S.far([p, S.Y(.83), S.Y(.9)], .7, .3); fallenField(c, y, S, .02, .34, 3, { s: 80, col: mix(S.P[2], S.P[3], .6) }); fallenField(c, y, S, .7, .98, 3, { s: 80, col: mix(S.P[2], S.P[3], .6) });
  // spears and banners of grown men, two and three times his height, lean in from both sides
  S.ground((c, g) => { for (const [u, h, a] of [[.05, 520, .1], [.13, 400, -.07], [.25, 330, .16], [.77, 360, -.14], [.95, 540, -.09]]) spear(c, S.X(u), g(S.X(u)) + 4, h, a, false); arrowsInGround(c, g, S.X(.27), S.X(.36), 4, 66, { light: S.P[4] }); arrowsInGround(c, g, S.X(.66), S.X(.76), 4, 62, { light: S.P[4], seed: 9 }); kabuto(c, S.X(.7), g(S.X(.7)) + 2, 54, { tilt: .25, light: S.P[4], horn: true }); });
  banner(S, .19, 470, .8, { lean: -.05 }); banner(S, .87, 420, .7, { lean: .06 }); crows(S, .6, 3, { size: 17 });
  S.walker(); S.grass(1.2, 26); embers(S, 16, { foot: .84 }); } }, 900);
// Back: the same land with nothing on it, the sun almost down, nobody on the road
export const back = board({ pal: 'wine', surf: 'grass', amb: { wind: .4, night: .3 }, g: t => .872 - .012 * Math.sin(t * 5 + 2), draw: S => {
  S.sky(); S.sun(.5, .8, .07); S.far(karst(S.B, 214, 9, .86, .05, .16), .15); S.mist(.78, 5, .4); S.far(ridge(S.B, 216, .9, .09, 3), .6); S.mist(.85, 4, .4); S.ground(); S.grass(1.2, 34); S.fall('fire', 12); } }, 940);
