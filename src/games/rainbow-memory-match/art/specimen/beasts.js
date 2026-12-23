// More four-legged and sitting animals: each is a plan from body.js with the marks of its species.
import { spline, r2, INK, mix } from '../svg.js';
import { rng } from '../../logic/order.js';
import { quad, strip } from './body.js';
import { groundStrokes, fit } from './animals.js';

const young = (s, k = 0.66, extra = {}) => ({
  ...s, bl: s.bl * k, bh: s.bh * k * 1.05, legH: s.legH * k * 1.1, legW: (s.legW ?? 6) * k * 1.1,
  neck: [s.neck[0] * k, s.neck[1] * k], neckW: (s.neckW ?? s.bh * 0.8) * k, r: s.r * k * 1.5, ...extra,
});

const clipStripes = (pl, c, color, seed, n, w = 2.6, slant = 0.3) => {
  const r = rng(seed); let d = '';
  for (let i = 0; i < n; i += 1) {
    const x = c.x - c.bl * 0.95 + (i / (n - 1)) * c.bl * 1.9; const wob = (r() - 0.5) * 3;
    d += `M${r2(x)} ${r2(c.by - c.bh * 1.1)}q${r2(wob + 2)} ${r2(c.bh * 1.1)} ${r2(slant * 8)} ${r2(c.bh * 2.3)}`;
  }
  pl.inkClipped(c.body, `<path d="${d}" stroke="${color}" stroke-width="${w}" fill="none" stroke-linecap="round" opacity=".9"/>`);
};
const clipDots = (pl, c, color, seed, n, rMin, rMax, ring = false, region = null) => {
  const r = rng(seed); let d = '';
  const x0 = region?.x0 ?? c.x - c.bl * 0.95; const x1 = region?.x1 ?? c.x + c.bl * 1.0;
  for (let i = 0; i < n; i += 1) {
    const x = x0 + r() * (x1 - x0); const y = c.by - c.bh * 0.85 + r() * c.bh * 1.7; const rad = rMin + r() * (rMax - rMin);
    if (ring) d += `<circle cx="${r2(x)}" cy="${r2(y)}" r="${r2(rad)}" fill="none" stroke="${color}" stroke-width="1.5" stroke-dasharray="${r2(rad * 1.6)} ${r2(rad * 0.7)}"/><circle cx="${r2(x)}" cy="${r2(y)}" r="${r2(rad * 0.5)}" fill="#B07A2C" opacity=".5"/>`;
    else d += `<circle cx="${r2(x)}" cy="${r2(y)}" r="${r2(rad)}" fill="${color}"/>`;
  }
  pl.inkClipped(c.body, d);
};
const mane = (pl, c, color, n = 9) => {
  let d = '';
  for (let i = 0; i < n; i += 1) { const u = i / (n - 1); const x = c.sx + (c.hx - c.sx - c.r * 0.5) * u; const y = c.sy - 4 + (c.hy - c.sy - c.r * 0.7) * u; d += `M${r2(x - 1)} ${r2(y + 3)}l${r2(-2)} ${r2(-7)}`; }
  pl.inkRaw(`<path d="${d}" stroke="${color}" stroke-width="2.4" stroke-linecap="round" fill="none"/>`);
};

const DEER = {
  x: 46, gy: 90, bl: 22, bh: 12.5, legH: 28, legW: 5.6, neck: [13, -16], neckW: 9.5, r: 6.8, snout: 0.5, drop: 1.5,
  fill: '#B9733C', dark: '#8a5528', belly: '#E8D2A8', hoof: '#2a1f1a',
  ear: { kind: 'up', len: 9, w: 4.5, ang: -0.45, inner: '#F1E6C6' }, tail: { kind: 'stub', len: 3 },
  pattern(pl, c) {
    pl.paint(`<ellipse cx="${r2(c.x - c.bl * 0.9)}" cy="${r2(c.by - c.bh * 0.2)}" rx="5" ry="7.500" fill="#F4ECD8"/>`);
    pl.paint(`<ellipse cx="${r2(c.hx + c.r * 1.2)}" cy="${r2(c.hy + c.r * 0.35)}" rx="3" ry="2.2" fill="#2a2024"/>`);
  },
  extra(pl, c) {
    for (const o of [-0.1, 0.25]) pl.line(`M${r2(c.hx - c.r * 0.2 + o * 6)} ${r2(c.hy - c.r * 0.9)}l${r2(-2)} ${r2(-10)}l${r2(2.6)} ${r2(-4)}M${r2(c.hx - c.r * 0.2 + o * 6 - 1.5)} ${r2(c.hy - c.r * 0.9 - 7)}l${r2(4)} ${r2(-3)}`, 1.6, 1);
  },
};
const DOG = {
  x: 46, gy: 90, bl: 22, bh: 12, legH: 20, legW: 5.6, neck: [12, -9], neckW: 10, r: 8, snout: 0.5, drop: 1,
  fill: '#2f2b33', dark: '#1c1920', belly: '#F4EEDD', hoof: '#F4EEDD', legFill: '#F4EEDD',
  ear: { kind: 'flop', len: 9, w: 5, fill: '#2f2b33' }, tail: { kind: 'bush', len: 20, tip: '#F4EEDD' }, tailFill: '#2f2b33',
  pattern(pl, c) {
    pl.clipped(c.body, `<path d="M${c.hx + 1} ${c.hy - c.r}l-3 ${c.r * 2.2}l${c.r * 1.5} 0l-1 ${-c.r * 1.2}z" fill="#F4EEDD"/><path d="M${c.sx + 4} ${c.sy + 2}q8 14 6 ${c.bh}l-10 0q-4 -10 4 -${c.bh}z" fill="#F4EEDD"/>`);
    pl.paint(`<ellipse cx="${r2(c.hx + c.r * 1.3)}" cy="${r2(c.hy + c.r * 0.15)}" rx="2.600" ry="2" fill="#14101a"/>`);
  },
};
const FOX = {
  x: 46, gy: 90, bl: 21, bh: 11.5, legH: 21, legW: 4.8, neck: [12, -8], neckW: 9, r: 7.2, snout: 0.8, drop: 1.5,
  fill: '#CC6A2B', dark: '#7a3a18', belly: '#F4ECD8', legFill: '#2a2024', hoof: '#2a2024',
  ear: { kind: 'up', len: 9, w: 5.5, ang: -0.2, fill: '#2a2024' }, tail: { kind: 'bush', len: 24, tip: '#F4EEDD' }, tailFill: '#CC6A2B',
  pattern(pl, c) {
    pl.clipped(c.body, `<path d="M${c.hx + c.r * 0.5} ${c.hy + c.r * 0.2}q${c.r * 0.9} ${c.r * 0.8} ${c.r * 0.7} ${c.r * 1.0}l-${c.r * 1.6} ${c.r * 0.2}z" fill="#F4EEDD"/><path d="M${c.sx + 3} ${c.sy + 4}q6 10 4 ${c.bh * 1.5}l-9 0q-2 -8 5 -${c.bh * 1.5}z" fill="#F4EEDD"/>`);
    pl.paint(`<circle cx="${r2(c.hx + c.r * 1.75)}" cy="${r2(c.hy + c.r * 0.12)}" r="1.800" fill="#14101a"/>`);
  },
};
const BADGER = {
  x: 46, gy: 90, bl: 25, bh: 13, legH: 9, legW: 6.4, neck: [14, 2], neckW: 14, r: 8.2, snout: 0.55, drop: 3,
  fill: '#8E8E94', dark: '#4a4a52', belly: '#4a4a52', legFill: '#26232a', hoof: '#26232a',
  ear: { kind: 'up', len: 4, w: 5, ang: -0.1, fill: '#26232a' }, tail: { kind: 'stub', len: 5 }, tailFill: '#8E8E94',
  pattern(pl, c) {
    // white face with two black stripes
    pl.clipped(c.body, `<path d="M${c.hx - c.r * 0.4} ${c.hy - c.r * 1.1}L${c.hx + c.r * 1.9} ${c.hy + c.r * 0.5}L${c.hx + c.r * 0.4} ${c.hy + c.r * 1.0}L${c.hx - c.r * 0.7} ${c.hy + c.r * 0.5}z" fill="#F4EEDD"/>`);
    pl.inkClipped(c.body, `<path d="M${c.hx - c.r * 0.5} ${c.hy - c.r * 1.0}L${c.hx + c.r * 1.8} ${c.hy + c.r * 0.1}M${c.hx - c.r * 0.5} ${c.hy + c.r * 0.5}L${c.hx + c.r * 1.7} ${c.hy + c.r * 0.45}" stroke="#14101a" stroke-width="3.400" stroke-linecap="round" fill="none"/>`);
    clipStripes(pl, c, '#B9B9C0', 61, 9, 1.4, 0.1);
  },
  extra(pl, c) {
    pl.line(`M${r2(c.x + c.bl * 0.7)} ${r2(c.gy - 4)}l5 0M${r2(c.x + c.bl * 0.7)} ${r2(c.gy - 2)}l6 0`, 1.2, 1);
  },
};
const OTTER = {
  x: 50, gy: 90, bl: 27, bh: 8.5, legH: 7, legW: 5.6, neck: [13, -4], neckW: 10, r: 6.4, snout: 0.25, drop: 0.5,
  fill: '#7A5230', dark: '#4a3018', belly: '#CDB08A', hoof: '#3a2418',
  ear: { kind: 'up', len: 2.5, w: 3.5, ang: 0.2 }, tail: { kind: 'bush', len: 26, tip: null }, tailFill: '#7A5230',
  pattern(pl, c) {
    pl.paint(`<ellipse cx="${r2(c.hx + c.r * 0.6)}" cy="${r2(c.hy + c.r * 0.5)}" rx="${r2(c.r * 1.0)}" ry="${r2(c.r * 0.45)}" fill="#E2CBA4"/>`);
  },
  extra(pl, c) {
    pl.line(`M${r2(c.hx + c.r * 1.2)} ${r2(c.hy + c.r * 0.3)}l8 -2M${r2(c.hx + c.r * 1.2)} ${r2(c.hy + c.r * 0.45)}l8 1.500M${r2(c.hx + c.r * 1.1)} ${r2(c.hy + c.r * 0.55)}l7 4`, 0.5, 0.9);
  },
};
const HORSE = {
  x: 46, gy: 90, bl: 24, bh: 14, legH: 30, legW: 5, neck: [14, -16], neckW: 11, r: 7.4, snout: 0.7, drop: 2,
  fill: '#8A5530', dark: '#5a3418', belly: '#a06a3c', hoof: '#2a1f1a',
  ear: { kind: 'up', len: 6, w: 3.6, ang: -0.2 }, tail: { kind: 'down', len: 28, tuft: '#2a1f1a' }, tailFill: '#2a1f1a',
  pattern(pl, c) {
    mane(pl, c, '#2a1f1a', 10);
    pl.clipped(c.body, `<path d="M${r2(c.hx + c.r * 0.2)} ${r2(c.hy - c.r * 0.9)}l${r2(c.r * 0.9)} ${r2(c.r * 0.7)}l${r2(c.r * 0.5)} ${r2(c.r * 1.5)}l${r2(-c.r * 0.9)} ${r2(0)}z" fill="#F4EEDD"/>`);
  },
};
const ZEBRA = {
  ...HORSE, bl: 25, bh: 14.5, legH: 27, neck: [13, -14], neckW: 12.5, r: 7.8, hatch: false, fill: '#F4EEDD', dark: '#2a2630', belly: '#d8d0bc', hoof: '#1a1820', tail: { kind: 'down', len: 22, tuft: '#1a1820' }, tailFill: '#F4EEDD',
  ear: { kind: 'up', len: 6, w: 4, ang: -0.2, fill: '#F4EEDD' },
  pattern(pl, c) {
    clipStripes(pl, c, '#1a1820', 33, 17, 1.7, 0.5);
    pl.inkClipped(c.body, `<path d="M${r2(c.hx - 2)} ${r2(c.hy - c.r)}l3 ${r2(c.r * 2)}M${r2(c.hx + 4)} ${r2(c.hy - c.r * 0.9)}l2 ${r2(c.r * 1.9)}M${r2(c.hx - 7)} ${r2(c.hy - c.r * 0.8)}l2 ${r2(c.r * 1.8)}" stroke="#1a1820" stroke-width="2.600" fill="none"/>`);
    mane(pl, c, '#1a1820', 10);
    pl.paint(`<ellipse cx="${r2(c.hx + c.r * 1.5)}" cy="${r2(c.hy + c.r * 0.25)}" rx="${r2(c.r * 0.7)}" ry="${r2(c.r * 0.55)}" fill="#3a3038"/>`);
  },
};
const TIGER = {
  x: 46, gy: 90, bl: 25, bh: 14, legH: 17, legW: 8, neck: [13, 0], neckW: 15, r: 9.4, snout: 0.15, drop: 2.5,
  hatch: false, fill: '#E58F2E', dark: '#9a5418', belly: '#F4ECD8', hoof: '#F4ECD8',
  ear: { kind: 'up', len: 4.5, w: 5, ang: -0.1 }, tail: { kind: 'down', len: 26, tuft: '#241F2B' }, tailFill: '#D9822B',
  pattern(pl, c) {
    clipStripes(pl, c, '#1c1620', 41, 9, 2.6, 0.5);
    pl.inkClipped(c.body, `<path d="M${r2(c.hx - c.r * 0.6)} ${r2(c.hy - c.r)}l1 ${r2(c.r * 0.7)}M${r2(c.hx + c.r * 0.1)} ${r2(c.hy - c.r)}l0 ${r2(c.r * 0.6)}M${r2(c.hx - c.r)} ${r2(c.hy)}l${r2(c.r * 0.6)} ${r2(c.r * 0.2)}M${r2(c.hx - c.r)} ${r2(c.hy + c.r * 0.5)}l${r2(c.r * 0.6)} 0" stroke="#1c1620" stroke-width="2.200" fill="none" stroke-linecap="round"/>`);
    pl.paint(`<ellipse cx="${r2(c.hx + c.r * 1.0)}" cy="${r2(c.hy + c.r * 0.5)}" rx="${r2(c.r * 0.7)}" ry="${r2(c.r * 0.5)}" fill="#F4ECD8"/>`);
  },
  extra(pl, c) { pl.inkRaw(`<path d="M${r2(c.x - c.bl - 3)} ${r2(c.by + c.bh * 0.6)}q-2 8 0 14M${r2(c.x - c.bl - 1)} ${r2(c.by + c.bh * 0.8)}q-1 6 0 10" stroke="#1c1620" stroke-width="2.4" fill="none" opacity=".0"/>`); },
};
const GIRAFFE = {
  x: 44, gy: 90, bl: 17, bh: 12, legH: 33, legW: 4.8, neck: [8, -40], neckW: 7.5, r: 5.6, snout: 0.55, drop: 2,
  fill: '#E8C27A', dark: '#9a6a30', belly: '#F4E4B8', hoof: '#2a1f1a',
  ear: { kind: 'out', len: 6, w: 3, fill: '#C9955A' }, tail: { kind: 'down', len: 22, tuft: '#2a1f1a' }, tailFill: '#E8C27A',
  pattern(pl, c) {
    const r = rng(81); let d = '';
    for (let i = 0; i < 34; i += 1) {
      const x = c.x - c.bl + r() * (c.bl * 2 + 6); const y = c.by - c.bh * 1.1 + r() * (c.bh * 2.2);
      const pts = []; const n = 6; const rad = 3.2 + r() * 2.2;
      for (let k = 0; k < n; k += 1) { const a = (k / n) * Math.PI * 2 + r() * 0.5; const rr = rad * (0.7 + r() * 0.5); pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]); }
      d += `<path d="${spline(pts, true, 0.4)}" fill="#9A5A2A" opacity=".9"/>`;
    }
    pl.clipped(c.body, d);
    // patches along the neck
    let nd = '';
    for (let i = 0; i < 9; i += 1) { const u = i / 8; const x = c.sx + (c.hx - c.sx) * u + 2; const y = c.sy + (c.hy - c.sy) * u + 3; nd += `<ellipse cx="${r2(x)}" cy="${r2(y)}" rx="2.600" ry="3.400" fill="#9A5A2A" transform="rotate(-20 ${r2(x)} ${r2(y)})"/>`; }
    pl.clipped(c.body, nd);
    mane(pl, c, '#8a5a2a', 12);
  },
  extra(pl, c) {
    for (const o of [-1.5, 2.5]) pl.line(`M${r2(c.hx + o)} ${r2(c.hy - c.r * 0.9)}l${r2(o * 0.3)} -6`, 1.4, 1);
    for (const o of [-1.5, 2.5]) pl.paint(`<circle cx="${r2(c.hx + o + o * 0.3)}" cy="${r2(c.hy - c.r * 0.9 - 7)}" r="1.600" fill="#2a1f1a"/>`);
  },
};
const CHEETAH = {
  x: 46, gy: 90, bl: 23, bh: 8.2, legH: 30, legW: 4, neck: [14, -9], neckW: 6.6, r: 4.9, snout: 0.12, drop: 2.4,
  fill: '#E3B25A', dark: '#9a7430', belly: '#F4E6C0', hoof: '#6a4a20',
  ear: { kind: 'up', len: 3.5, w: 4.5, ang: 0 }, tail: { kind: 'bush', len: 28, tip: '#241F2B' }, tailFill: '#E3B25A',
  pattern(pl, c) {
    clipDots(pl, c, '#241F2B', 91, 56, 0.9, 1.9, false);
    pl.inkClipped(c.body, `<path d="M${r2(c.hx + c.r * 0.5)} ${r2(c.hy)}q-1 ${r2(c.r * 0.8)} -3 ${r2(c.r * 1.2)}" stroke="#241F2B" stroke-width="1.400" fill="none" stroke-linecap="round"/>`);
  },
};
const LEOPARD = {
  x: 46, gy: 90, bl: 24, bh: 13.5, legH: 15, legW: 8.6, neck: [11, -1], neckW: 15, r: 9.8, snout: 0.28, drop: 2,
  fill: '#D9A24A', dark: '#8a6020', belly: '#F4E6C0', hoof: '#6a4a20',
  ear: { kind: 'up', len: 3.2, w: 5.6, ang: 0 }, tail: { kind: 'bush', len: 24, tip: '#241F2B' }, tailFill: '#D9A24A',
  pattern(pl, c) {
    clipDots(pl, c, '#241F2B', 93, 34, 2.4, 3.6, true);
    clipDots(pl, c, '#241F2B', 95, 14, 0.8, 1.3, false, { x0: c.hx - c.r, x1: c.hx + c.r * 1.5 });
  },
};

export const BEASTS = {
  deer(pl) { fit(pl, 1.12); groundStrokes(pl, 90, 8, 92, 21); quad(pl, DEER); },
  dog(pl) { fit(pl, 1.15); groundStrokes(pl, 90, 8, 92, 22); quad(pl, DOG); },
  fox(pl) { fit(pl, 1.2); groundStrokes(pl, 90, 8, 92, 23); quad(pl, FOX); },
  badger(pl) { fit(pl, 1.12); groundStrokes(pl, 90, 8, 92, 24); quad(pl, BADGER); },
  otter(pl) { fit(pl, 1.1); groundStrokes(pl, 90, 8, 92, 25, '#4a8a7a'); quad(pl, OTTER); },
  foal(pl) { pl.mirror = true; fit(pl, 1.05, -4); groundStrokes(pl, 90, 8, 92, 26); quad(pl, young(HORSE, 0.72, { legH: 31, snout: 0.85, drop: 1.5, ear: { kind: 'up', len: 8, w: 4.4, ang: -0.15 }, tail: { kind: 'down', len: 18, tuft: '#2a1f1a' } })); },
  zebra(pl) { fit(pl, 0.98, -4); groundStrokes(pl, 90, 8, 92, 27); quad(pl, ZEBRA); },
  tiger(pl) { fit(pl, 1.1); groundStrokes(pl, 90, 8, 92, 28); quad(pl, TIGER); },
  giraffe(pl) { fit(pl, 0.95, -2); groundStrokes(pl, 90, 8, 92, 29); quad(pl, { ...GIRAFFE, x: 40 }); },
  cheetah(pl) { fit(pl, 1.12); groundStrokes(pl, 90, 8, 92, 30); quad(pl, CHEETAH); },
  leopard(pl) { fit(pl, 1.12); groundStrokes(pl, 90, 8, 92, 31); quad(pl, LEOPARD); },
};

// ------------------------------------------------------------------------------------------ sitters
/** A seated animal with long ears: rabbit and leveret. */
function sitter(pl, { k = 1, fill, belly, earLen = 30, earTip = null, tail = '#F4EEDD', young: yg = false, whisk = true, eyeR = 1.5 }) {
  const X = (v) => 50 + (v - 50) * k; const Y = (v) => 92 + (v - 92) * k;
  const P = (pts) => pts.map(([x, y]) => [X(x), Y(y)]);
  const body = spline(P([[30, 92], [28, 74], [36, 56], [52, 52], [66, 62], [72, 80], [68, 92], [50, 94]]), true, 0.5);
  pl.shape(spline(P([[68, 80], [78, 76], [82, 84], [74, 90]]), true, 0.5), tail, { w: 0.8 });
  pl.shape(body, fill);
  // big hind foot
  pl.shape(spline(P([[34, 92], [38, 86], [58, 86], [64, 90], [62, 94], [34, 94]]), true, 0.4), mix(fill, '#F4EEDD', 0.15), { w: 0.9 });
  pl.clipped(body, `<ellipse cx="${X(50)}" cy="${Y(78)}" rx="${12 * k}" ry="${14 * k}" fill="${belly}" opacity=".85"/>`);
  const hx = X(46); const hy = Y(46); const hr = (yg ? 13 : 11) * k;
  const head = spline([[hx - hr, hy + 2], [hx - hr * 0.8, hy - hr * 0.8], [hx + 2, hy - hr], [hx + hr * 0.95, hy - hr * 0.3], [hx + hr * 1.35, hy + hr * 0.35], [hx + hr * 0.7, hy + hr * 0.9], [hx - hr * 0.2, hy + hr * 0.95]], true, 0.5);
  const ear = (dx, tilt) => spline([[hx + dx - 3.5, hy - hr * 0.7], [hx + dx - 4 + tilt, hy - earLen * k], [hx + dx + 3.5 + tilt, hy - earLen * k + 2], [hx + dx + 4, hy - hr * 0.7]], true, 0.5);
  pl.shape(ear(-3, -3), fill); pl.shape(ear(7, 4), fill);
  if (earTip) { pl.paint(`<path d="${spline([[hx - 6.5 - 3, hy - earLen * k + 8], [hx - 7 - 3 + 0, hy - earLen * k], [hx + 0.5 - 3, hy - earLen * k + 2], [hx + 0.5 - 3, hy - earLen * k + 8]], true, 0.3)}" fill="${earTip}"/>`); pl.paint(`<path d="${spline([[hx + 3.5, hy - earLen * k + 8], [hx + 4, hy - earLen * k + 1], [hx + 12.5, hy - earLen * k + 3], [hx + 11.5, hy - earLen * k + 8]], true, 0.3)}" fill="${earTip}"/>`); }
  pl.shape(spline([[hx - 1, hy - hr * 0.9], [hx, hy - earLen * k * 0.8], [hx + 2, hy - hr * 0.9]], true, 0.3), '#E9A5A0', { hatch: false, ink: false, w: 0.3 });
  pl.shape(head, fill);
  pl.inkRaw(`<circle cx="${r2(hx + hr * 0.5)}" cy="${r2(hy - hr * 0.1)}" r="${eyeR * k + 0.5}" fill="${INK}"/>`);
  pl.crisp(`<circle cx="${r2(hx + hr * 0.5 + 0.6)}" cy="${r2(hy - hr * 0.1 - 0.7)}" r=".6" fill="#fff"/>`);
  pl.shape(spline([[hx + hr * 1.3, hy + hr * 0.3], [hx + hr * 1.5, hy + hr * 0.5], [hx + hr * 1.2, hy + hr * 0.6]], true, 0.3), '#D9788A', { w: 0.4, hatch: false });
  if (whisk) pl.line(`M${r2(hx + hr * 1.0)} ${r2(hy + hr * 0.5)}l9 -3M${r2(hx + hr * 1.0)} ${r2(hy + hr * 0.6)}l9 2M${r2(hx + hr * 0.9)} ${r2(hy + hr * 0.4)}l8 -6`, 0.4, 0.8);
  pl.line(`M${r2(hx + hr * 1.2)} ${r2(hy + hr * 0.6)}q-1 ${3} -3 ${3}`, 0.45);
  // forepaws
  pl.shape(spline(P([[48, 92], [48, 80], [54, 78], [58, 92]]), true, 0.4), mix(fill, '#F4EEDD', 0.25), { w: 0.8 });
}
BEASTS.rabbit = (pl) => { fit(pl, 1.0, -2); groundStrokes(pl, 92, 10, 90, 41); sitter(pl, { k: 1.12, fill: '#A58463', belly: '#E8DCC4', earLen: 34 }); };
BEASTS.leveret = (pl) => { pl.mirror = true; fit(pl, 1.0, -2); groundStrokes(pl, 92, 10, 90, 42); sitter(pl, { k: 0.9, fill: '#C4975C', belly: '#EDE0C0', earLen: 36, earTip: '#241F2B', young: true, eyeR: 2.1 }); };

/** A joey: the mother kangaroo upright, and the young one looking out of her pouch. */
BEASTS.joey = (pl) => {
  pl.mirror = true; fit(pl, 0.86, 8); groundStrokes(pl, 92, 10, 90, 43, '#8a9a4a');
  const F = '#B9764A'; const L = '#E8CBA0';
  pl.shape(strip([[42, 78], [26, 88], [10, 92]], [12, 7, 2.6]).d, F, { w: 0.8 });
  const body = spline([[36, 92], [32, 76], [36, 58], [46, 44], [58, 40], [66, 52], [68, 70], [62, 86], [58, 92], [46, 94]], true, 0.5);
  pl.shape(body, F);
  pl.shape(spline([[44, 94], [50, 84], [66, 86], [78, 92], [73, 96], [44, 96]], true, 0.4), F, { w: 0.8 });
  pl.shape(strip([[54, 44], [56, 30], [62, 22]], [13, 10, 9], { round: false }).d, F, { w: 0.6, hatch: false, ink: false });
  const hx = 62; const hy = 20;
  for (const [dx, ex] of [[-5, -6], [0, 2]]) pl.shape(spline([[hx + dx - 2, hy - 6], [hx + dx + ex * 0.4, hy - 24], [hx + dx + 3, hy - 6]], true, 0.3), F, { w: 0.7, hatch: false });
  pl.shape(spline([[hx - 8, hy + 6], [hx - 8, hy - 4], [hx, hy - 8], [hx + 10, hy - 2], [hx + 18, hy + 4], [hx + 12, hy + 9], [hx, hy + 10]], true, 0.5), F);
  pl.inkRaw(`<circle cx="${hx + 5}" cy="${hy - 1}" r="1.4" fill="${INK}"/><circle cx="${hx + 17}" cy="${hy + 4}" r="1.1" fill="${INK}"/>`);
  pl.crisp(`<circle cx="${hx + 5.5}" cy="${hy - 1.5}" r=".5" fill="#fff"/>`);
  pl.shape(strip([[62, 50], [70, 58], [71, 66]], [4.4, 3.4, 2.6]).d, F, { w: 0.7, hatch: false });
  pl.clipped(body, `<ellipse cx="52" cy="72" rx="10" ry="17" fill="${L}" opacity=".9"/>`);
  // the joey, looking out of the pouch
  const jx = 54; const jy = 61;
  for (const dx of [-3.4, 3.4]) pl.shape(spline([[jx + dx - 1.6, jy - 4], [jx + dx * 1.5, jy - 15], [jx + dx + 1.8, jy - 4]], true, 0.3), F, { w: 0.6, hatch: false });
  pl.shape(spline([[jx - 6, jy + 3], [jx - 6, jy - 3], [jx, jy - 6], [jx + 7, jy - 2], [jx + 10, jy + 2], [jx + 4, jy + 6]], true, 0.5), '#C98A5A', { w: 0.7, hatch: false });
  pl.inkRaw(`<circle cx="${jx + 3}" cy="${jy - 1}" r="1.1" fill="${INK}"/><circle cx="${jx + 9.5}" cy="${jy + 1.6}" r=".8" fill="${INK}"/>`);
  // the pouch in front of its body
  pl.shape(spline([[45, 62], [54, 68], [64, 62], [64, 82], [46, 82]], true, 0.4), L, { w: 0.8, hatch: true, op: 0.95 });
  pl.shape(spline([[48, 64], [50, 61], [53, 63]], true, 0.4), '#C98A5A', { w: 0.5, hatch: false });
  pl.shape(spline([[56, 64], [59, 61], [62, 63]], true, 0.4), '#C98A5A', { w: 0.5, hatch: false });
};
