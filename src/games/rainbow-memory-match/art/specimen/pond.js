// Redrawn after the second review: the stickleback, the frog and froglet, the dragonfly nymph and the earthworm.
// Each is a fine-line engraving first (a thin contour, parallel hatching on the shade side, anatomy that can be named),
// with one thin watercolour wash under it.
import { spline, r2, ellipsePath } from '../svg.js';
import { rng } from '../../logic/order.js';
import { strip } from './body.js';
import { fit } from './animals.js';

const water = (pl, seed, y0, y1, col = '#7CC0DE') => {
  const r = rng(seed); let d = '';
  pl.ground(`<rect x="9" y="${y0}" width="82" height="${y1 - y0}" fill="${col}" opacity=".32"/>`);
  for (let i = 0; i < 10; i += 1) d += `M${r2(12 + r() * 62)} ${r2(y0 + 4 + r() * (y1 - y0 - 8))}q5 -2 10 0t10 0`;
  pl.ground(`<path d="${d}" stroke="#2B6A8A" stroke-width=".5" fill="none" opacity=".7"/>`);
};

/** The three-spined stickleback, side view, nose to the right: spines, plates, red throat. */
export function stickleback(pl) {
  fit(pl, 1.0, 4, 50, 56);
  water(pl, 11, 22, 96);
  const body = spline([[88, 55], [80, 45], [64, 39], [44, 40], [28, 47], [18, 52], [18, 59], [28, 63], [46, 70], [66, 70], [80, 64]], true, 0.5);
  // tail fin and the two soft fins
  pl.shape(spline([[19, 52], [6, 42], [10, 55.5], [6, 69], [19, 59]], true, 0.35), '#B9C4C0', { w: 0.7, hatch: false, op: 0.7 });
  pl.line('M18 55.5L7 44M18 55.5L9 55.5M18 55.5L7 67', 0.35, 0.7);
  pl.shape(spline([[28, 46], [32, 38], [40, 40], [42, 44]], true, 0.4), '#B9C4C0', { w: 0.6, hatch: false, op: 0.7 });
  pl.shape(spline([[30, 63], [34, 72], [44, 71], [46, 68]], true, 0.4), '#B9C4C0', { w: 0.6, hatch: false, op: 0.7 });
  pl.shape(body, '#A8B5AA');
  // olive back, silver flank, red throat and belly
  pl.clipped(body, '<path d="M10 36H96V50Q60 46 14 54Z" fill="#7C8A52" opacity=".75"/><path d="M58 62Q72 68 94 58V76H58Z" fill="#D9482B" opacity=".8"/>');
  // lateral plates: short upright bars along the flank
  let plates = '';
  for (let i = 0; i < 17; i += 1) { const x = 26 + i * 2.7; plates += `M${r2(x)} ${r2(48.5 + Math.abs(i - 8) * 0.18)}v8`; }
  pl.line(plates, 0.4, 0.55);
  // three spines on the back, each with a little web, and the pelvic spine
  for (const x of [38, 49, 60]) {
    pl.shape(spline([[x - 3, 40.4], [x + 2, 27], [x + 4.5, 40]], true, 0.2), '#C9D2CE', { w: 0.6, hatch: false, op: 0.85 });
    pl.line(`M${x - 1} 40L${x + 2} 27.5`, 0.5, 1);
  }
  pl.shape(spline([[62, 69.5], [67, 82], [69.5, 69.5]], true, 0.2), '#C9D2CE', { w: 0.6, hatch: false, op: 0.85 });
  pl.shape(spline([[66, 56], [58, 62], [60, 66], [70, 61]], true, 0.4), '#C0CAC4', { w: 0.6, hatch: false, op: 0.8 });
  // gill cover, eye, mouth
  pl.line('M71 46Q66 56 72 66', 0.55, 0.85);
  pl.inkRaw('<circle cx="78" cy="51" r="3.7" fill="#E6E2C6" stroke="#241F2B" stroke-width=".6"/><circle cx="78.6" cy="51" r="2" fill="#241F2B"/>');
  pl.crisp('<circle cx="79.4" cy="50.2" r=".7" fill="#fff"/>');
  pl.line('M88 56Q84 59 80 57.6', 0.55, 1);
}

/** Frog and froglet share a body plan: sitting, three quarters to the right, folded hind legs, eye with a bar pupil. */
function frogPlan(pl, { young = false } = {}) {
  const g = young ? '#7C9248' : '#7A8E3C';
  const dark = '#3F4F22';
  const k = young ? 0.8 : 1;
  const bx = 50; const by = 88;
  const S = (x, y) => [bx + (x - bx) * k, by + (y - by) * k];
  const P = (pts) => pts.map(([x, y]) => S(x, y));
  // a lily pad to sit on
  pl.shape(spline([[12, 90], [20, 83], [50, 80], [80, 83], [88, 90], [74, 96], [50, 98], [26, 96]], true, 0.5), '#4F8A3A', { w: 0.8 });
  pl.line('M50 90L50 82M50 90L30 84M50 90L72 84', 0.35, 0.6);
  // far hind foot and the near hind leg, folded: thigh, shin, a long webbed foot
  pl.shape(spline(P([[20, 88], [26, 82], [40, 80], [42, 88], [30, 90]]), true, 0.5), '#5E7230', { w: 0.7 });
  const thigh = spline(P([[26, 70], [34, 58], [50, 60], [56, 74], [46, 86], [30, 86]]), true, 0.5);
  pl.shape(thigh, g);
  pl.clipped(thigh, `<ellipse cx="${r2(S(40, 70)[0])}" cy="${r2(S(40, 70)[1])}" rx="3" ry="2" fill="${dark}" opacity=".6"/><ellipse cx="${r2(S(46, 78)[0])}" cy="${r2(S(46, 78)[1])}" rx="2.4" ry="1.6" fill="${dark}" opacity=".6"/>`);
  const shin = strip(P([[30, 84], [20, 90], [12, 94]]), [6.6 * k, 4.8 * k, 3.2 * k], { round: true });
  pl.shape(shin.d, '#6F8438', { w: 0.7 });
  // toes spread on the pad, with the web between them
  const toes = [[12, 94, 4, 96], [12, 94, 6, 92], [12, 94, 9, 98], [12, 94, 15, 99]];
  for (const [x1, y1, x2, y2] of toes) { const [a, b] = S(x1, y1); const [c, d] = S(x2, y2); pl.line(`M${r2(a)} ${r2(b)}L${r2(c)} ${r2(d)}`, 1.2, 1); }
  // the body: back arched, white throat, olive with dark blotches
  const body = spline(P([[22, 84], [22, 62], [34, 46], [52, 40], [68, 44], [76, 56], [76, 72], [66, 84], [44, 90]]), true, 0.5);
  pl.shape(body, g);
  pl.clipped(body, `<path d="M26 54Q50 36 76 48L76 40L24 40Z" fill="${dark}" opacity=".25"/><ellipse cx="${r2(S(62, 82)[0])}" cy="${r2(S(62, 82)[1])}" rx="${r2(12 * k)}" ry="${r2(6 * k)}" fill="#E9E2BE" opacity=".85"/>`);
  let spots = '';
  const rr = rng(young ? 4 : 5);
  for (let i = 0; i < 13; i += 1) { const [sx, sy] = S(30 + rr() * 42, 50 + rr() * 28); spots += `<ellipse cx="${r2(sx)}" cy="${r2(sy)}" rx="${r2((1.6 + rr() * 2.2) * k)}" ry="${r2((1.2 + rr() * 1.6) * k)}" fill="${dark}" opacity=".62" transform="rotate(${Math.floor(rr() * 90)} ${r2(sx)} ${r2(sy)})"/>`; }
  pl.clipped(body, spots);
  // the head: broad, low, a dark patch behind the eye, a nostril and a wide mouth
  const head = spline(P([[62, 52], [66, 40], [78, 36], [92, 44], [94, 54], [84, 62], [68, 62]]), true, 0.5);
  pl.shape(head, g);
  const [hx, hy] = S(76, 46);
  pl.clipped(head, `<ellipse cx="${r2(S(70, 52)[0])}" cy="${r2(S(70, 52)[1])}" rx="${r2(5 * k)}" ry="${r2(3.6 * k)}" fill="#2a2a18" opacity=".85" transform="rotate(20 ${r2(S(70, 52)[0])} ${r2(S(70, 52)[1])})"/>`);
  pl.shape(ellipsePath(hx, hy - 3 * k, 5.4 * k, 5.2 * k, 0), g, { w: 0.7, hatch: false });
  pl.inkRaw(`<circle cx="${r2(hx)}" cy="${r2(hy - 3 * k)}" r="${r2(3.9 * k)}" fill="#E2BF63" stroke="#241F2B" stroke-width=".6"/><ellipse cx="${r2(hx + 0.2)}" cy="${r2(hy - 3 * k)}" rx="${r2(2.3 * k)}" ry=".95" fill="#241F2B"/>`);
  pl.crisp(`<circle cx="${r2(hx + 1.4)}" cy="${r2(hy - 4.4 * k)}" r=".6" fill="#fff"/>`);
  const [nx, ny] = S(91, 46); const [m1x, m1y] = S(93, 56); const [m2x, m2y] = S(70, 60);
  pl.inkRaw(`<circle cx="${r2(nx)}" cy="${r2(ny)}" r=".7" fill="#241F2B"/>`);
  pl.line(`M${r2(m1x)} ${r2(m1y)}Q${r2((m1x + m2x) / 2)} ${r2(m1y + 4 * k)} ${r2(m2x)} ${r2(m2y)}`, 0.6, 1);
  // front legs: short, straight, four fingers on the pad
  const [f1x, f1y] = S(66, 66); const [f2x, f2y] = S(70, 84);
  pl.shape(strip([[f1x, f1y], [f2x - 2, f2y - 8], [f2x, f2y]], [5 * k, 3.8 * k, 3.4 * k], { round: true }).d, '#6F8438', { w: 0.7 });
  for (const o of [-3.6, -1.2, 1.2, 3.6]) pl.line(`M${r2(f2x)} ${r2(f2y)}l${r2(o * k)} ${r2(4.4 * k)}`, 1, 1);
  // a froglet keeps a short stump of tail
  if (young) pl.shape(spline([[22, 78], [14, 80], [9, 85], [16, 84], [22, 83]], true, 0.4), '#6F8438', { w: 0.6, hatch: false });
}
export const frog = (pl) => { fit(pl, 1.0, -2, 50, 70); water(pl, 19, 78, 98); frogPlan(pl); };
export const froglet = (pl) => { fit(pl, 1.12, -4, 50, 70); water(pl, 17, 78, 98); frogPlan(pl, { young: true }); };

/** The dragonfly nymph, walking along a submerged stem: mask, big eyes, wing buds, six jointed legs, three tail points. */
export function dragonfly(pl) {
  fit(pl, 1.0, -2, 50, 60);
  water(pl, 23, 24, 96, '#8CC8D8');
  pl.inkRaw('<path d="M6 83L94 80" stroke="#4A3320" stroke-width="5" stroke-linecap="round" fill="none"/><path d="M6 83L94 80" stroke="#8A6A45" stroke-width="2.4" stroke-linecap="round" fill="none"/><path d="M30 82Q34 70 40 66M70 81Q76 92 82 94" stroke="#4A3320" stroke-width="1.6" fill="none"/>');
  // six legs, three each side, jointed and clinging to the stem
  const leg = (x, far) => {
    const kx = x + (far ? 4 : -4); const d = `M${x} 64L${kx + (far ? 3 : -3)} 72L${kx + (far ? 1 : -1)} 80`;
    pl.inkRaw(`<path d="${d}" stroke="#241F2B" stroke-width="${far ? 2.4 : 3.4}" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="${d}" stroke="${far ? '#6E6038' : '#8E7E4C'}" stroke-width="${far ? 1.2 : 2}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`);
  };
  [51, 59, 67].forEach((x) => leg(x, true));
  const abd = spline([[8, 56], [20, 50], [34, 48], [48, 49], [52, 58], [48, 67], [34, 68], [20, 65]], true, 0.5);
  pl.shape(abd, '#76653A');
  pl.inkClipped(abd, '<path d="M14 49V68M19 48V67M24 47V68M29 47V68M34 47V68M39 47V68M44 48V68" stroke="#2f2412" stroke-width=".6" opacity=".85"/>');
  // dorsal spines and the three points of the tail
  for (let x = 16; x < 46; x += 6) pl.line(`M${x} ${r2(51 - (x > 36 ? 0 : 0))}l1.4 -3.6`, 0.7, 1);
  pl.line('M8 56L2 52M8 58L1 58M8 60L2 65', 1.4, 1);
  // thorax with two pairs of wing buds, head with the eyes, mask folded below
  const thor = spline([[44, 49], [56, 46], [66, 50], [68, 60], [62, 68], [48, 67]], true, 0.5);
  pl.shape(thor, '#867546');
  pl.shape(spline([[46, 48], [56, 38], [66, 42], [62, 49]], true, 0.5), '#9A8A54', { w: 0.7 });
  pl.line('M50 46L57 40M54 47L62 42', 0.35, 0.8);
  pl.shape(spline([[40, 48], [46, 40], [54, 40], [50, 49]], true, 0.5), '#8A7A4A', { w: 0.7 });
  const head = spline([[64, 50], [72, 46], [82, 50], [86, 60], [80, 68], [68, 68]], true, 0.5);
  pl.shape(head, '#7D6D40');
  pl.shape(ellipsePath(77, 52, 6.4, 6.2, 0), '#A7B850', { w: 0.8, hatch: false });
  pl.inkRaw('<circle cx="78" cy="52.5" r="2.4" fill="#241F2B"/>');
  pl.crisp('<circle cx="79" cy="51.2" r=".8" fill="#fff"/>');
  pl.shape(spline([[72, 64], [84, 66], [92, 74], [86, 78], [80, 72], [72, 72]], true, 0.4), '#6A5A34', { w: 0.8 });
  pl.line('M88 74l5 -4M85 77l5 0', 1.2, 1);
  for (const x of [47, 55, 63]) leg(x, false);
}

/** The earthworm: a ringed, tapering body, the pale saddle, resting on dark soil with stones and a few grass blades. */
export function worm(pl) {
  fit(pl, 1.0, 0, 50, 70);
  // the soil bank
  pl.shape(spline([[8, 72], [24, 62], [50, 66], [76, 60], [92, 68], [92, 98], [8, 98]], true, 0.4), '#7A5A3A', { w: 0.8 });
  const r = rng(77); let d = '';
  for (let i = 0; i < 50; i += 1) d += `M${r2(12 + r() * 76)} ${r2(74 + r() * 22)}l1.4 .8`;
  pl.ground(`<path d="${d}" stroke="#2f2012" stroke-width="1.3" stroke-linecap="round" opacity=".7"/>`);
  for (const [x, y, w] of [[22, 84, 5], [70, 88, 6], [48, 92, 4]]) pl.shape(ellipsePath(x, y, w, w * 0.62, 0.2), '#A89A80', { w: 0.6 });
  let blades = '';
  for (const x of [14, 20, 78, 84, 88]) blades += `M${x} 66q-1 -7 -3 -10M${x} 66q1 -8 2 -11`;
  pl.line(blades, 0.7, 0.9);
  // the worm: pointed at the head (right), blunt tail, a pale saddle a third of the way along
  const path = [[10, 68], [22, 58], [36, 62], [50, 52], [64, 56], [76, 46], [88, 42]];
  const st = strip(path, [3.5, 8.6, 9.4, 9.6, 9.6, 8.6, 5.6], { round: true });
  pl.shape(st.d, '#B0645A');
  pl.inkClipped(st.d, `<path d="${st.sides[0]}" stroke="#6a2f2a" stroke-width="3" fill="none" opacity=".5"/>`);
  let seg = '';
  for (let i = 0; i < 36; i += 1) {
    const u = i / 35; const kk = u * (path.length - 1); const a = Math.floor(Math.min(kk, path.length - 2)); const t = kk - a;
    const x = path[a][0] + (path[a + 1][0] - path[a][0]) * t; const y = path[a][1] + (path[a + 1][1] - path[a][1]) * t;
    const tx = path[a + 1][0] - path[a][0]; const ty = path[a + 1][1] - path[a][1]; const m = Math.hypot(tx, ty); const nx = -ty / m; const ny = tx / m;
    const w = 4.8 * (0.5 + Math.sin(Math.min(1, u * 1.15 + 0.1) * 1.6)) * (u > 0.9 ? 0.55 : 1);
    seg += `M${r2(x - nx * w)} ${r2(y - ny * w)}Q${r2(x + tx / m * 1.6)} ${r2(y + ty / m * 1.6)} ${r2(x + nx * w)} ${r2(y + ny * w)}`;
  }
  pl.inkClipped(st.d, `<path d="${seg}" stroke="#5d2622" stroke-width=".7" fill="none" opacity=".9"/>`);
  pl.clipped(st.d, '<ellipse cx="62" cy="55" rx="8" ry="6.4" fill="#E2AF98" opacity=".9" transform="rotate(8 62 55)"/>');
  pl.inkRaw('<path d="M55 49.4Q62 46 69 50.4M55 61Q62 63 69 60.4" stroke="#6a2f2a" stroke-width=".7" fill="none"/>');
  pl.inkRaw('<circle cx="90" cy="41.2" r=".8" fill="#241F2B"/>');
}
