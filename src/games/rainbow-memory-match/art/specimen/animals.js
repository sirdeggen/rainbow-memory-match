// The animals: a few plans (four-legged, bird, seated) with the marks of each species.
import { spline, r2, INK } from '../svg.js';
import { rng } from '../../logic/order.js';
import { quad, strip } from './body.js';

export function groundStrokes(pl, y = 90, x1 = 12, x2 = 88, seed = 3, tint = '#6B8F3A') {
  pl.stipple = true;
  const r = rng(seed);
  let s = '';
  for (let i = 0; i < 26; i += 1) {
    const x = x1 + r() * (x2 - x1);
    const len = 3 + r() * 6;
    s += `M${r2(x)} ${r2(y + r() * 4)}q${r2(len * 0.4)} ${r2(-len * 0.3)} ${r2(len)} 0`;
  }
  pl.ground(`<path d="${s}" fill="none" stroke="${INK}" stroke-width=".35" opacity=".4"/>`);
  let g = '';
  for (let i = 0; i < 9; i += 1) {
    const x = x1 + 4 + r() * (x2 - x1 - 8);
    const h = 3 + r() * 4;
    g += `M${r2(x)} ${r2(y + 1)}q${r2(-1)} ${r2(-h * 0.6)} ${r2(-2.2)} ${r2(-h)}M${r2(x)} ${r2(y + 1)}q${r2(0.5)} ${r2(-h * 0.7)} ${r2(0.8)} ${r2(-h * 1.1)}M${r2(x)} ${r2(y + 1)}q${r2(1.4)} ${r2(-h * 0.5)} ${r2(2.6)} ${r2(-h * 0.8)}`;
  }
  pl.ground(`<path d="${g}" fill="none" stroke="${tint}" stroke-width=".7" stroke-linecap="round" opacity=".7"/>`);
}

/** Grown-up to young: shorter, rounder, with a bigger head. */
export const fit = (pl, k = 1.2, dy = -12, cx = 50, cy = 90) => { pl.xf = `translate(0 ${dy}) translate(${cx} ${cy}) scale(${k}) translate(${-cx} ${-cy})`; };

function young(s, k = 0.66) {
  const g = s.gy;
  return {
    ...s,
    bl: s.bl * k, bh: s.bh * k * 1.05, legH: s.legH * k * 1.12, legW: (s.legW ?? 6) * k * 1.1,
    neck: [s.neck[0] * k, s.neck[1] * k], neckW: (s.neckW ?? s.bh * 0.8) * k, r: s.r * k * 1.55, gy: g,
    x: s.x + (s.xo ?? 0),
  };
}

const wool = (pl, ctx, color, seed, n = 36) => {
  const r = rng(seed);
  let d = '';
  for (let i = 0; i < n; i += 1) {
    const x = ctx.x - ctx.bl * 0.85 + r() * ctx.bl * 1.7;
    const y = ctx.by - ctx.bh * 0.75 + r() * ctx.bh * 1.5;
    const s = 1.8 + r() * 1.8;
    d += `M${r2(x - s)} ${r2(y)}a${r2(s)} ${r2(s)} 0 1 1 ${r2(s * 1.7)} ${r2(-s * 0.9)}`;
  }
  pl.inkClipped(ctx.body, `<path d="${d}" fill="none" stroke="${INK}" stroke-width=".42" opacity=".75"/>`);
};

// ---------------------------------------------------------------- species plans
const COW = {
  x: 45, gy: 90, bl: 27, bh: 15, legH: 19, legW: 7.6, neck: [13, 4], neckW: 15, r: 9.6, snout: 0.45, drop: 1.5,
  fill: '#F2EBD6', dark: '#C9BFA6', hoof: '#3a2a22',
  ear: { kind: 'out', len: 7, w: 3.5, fill: '#2d2a30' },
  tail: { kind: 'down', len: 26, tuft: '#2d2a30' }, tailFill: '#E4DAC0',
  pattern(pl, c) {
    const patches = [
      `M${c.x - 22} ${c.by - 12}q8 -6 14 0q4 8 -4 12q-9 3 -12 -4z`,
      `M${c.x + 2} ${c.by - 3}q10 -8 17 -3q5 7 -2 13q-9 4 -14 -2z`,
      `M${c.x - 24} ${c.by + 4}q6 -2 10 2q0 7 -7 7q-5 -3 -3 -9z`,
      `M${c.hx - 6} ${c.hy - 9}q8 -5 14 2q-2 6 -8 6q-7 -1 -6 -8z`,
    ];
    pl.clipped(c.body, patches.map((d) => `<path d="${d}" fill="#2d2a30"/>`).join(''));
    pl.inkClipped(c.body, patches.map((d) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width=".5" opacity=".8"/>`).join(''));
    pl.paint(`<ellipse cx="${r2(c.hx + c.r * 1.25)}" cy="${r2(c.hy + c.r * 0.38)}" rx="${r2(c.r * 0.62)}" ry="${r2(c.r * 0.5)}" fill="#E9A5A0"/>`);
    // udder (a calf has none)
    if (!c.spec.calf) pl.shape(spline([[c.x - 12, c.by + c.bh * 0.85], [c.x - 7, c.by + c.bh * 1.5], [c.x - 3, c.by + c.bh * 1.45], [c.x - 1, c.by + c.bh * 0.9]], true, 0.5), '#E9A5A0', { w: 0.6, hatch: false });
  },
};

const SHEEP = {
  x: 47, gy: 90, bl: 24, bh: 17, legH: 17, legW: 5.6, neck: [13, 2], neckW: 11, r: 6.6, snout: 0.35, drop: 2,
  fill: '#F4EEDD', dark: '#4a3a30', legFill: '#4a3a30', hoof: '#2a1f1a', belly: '#CFC6AE',
  ear: { kind: 'out', len: 6, w: 3, fill: '#4a3a30' }, tail: { kind: 'stub', len: 6 }, tailFill: '#F4EEDD',
  pattern(pl, c) { wool(pl, c, '#fff', 11, 40); },
  extra(pl, c) {
    // dark face over the head, woolly fringe on top
    const hx = c.hx; const hy = c.hy; const r = c.r;
    pl.shape(spline([[hx - r * 0.2, hy - r * 0.9], [hx + r * 0.8, hy - r * 0.5], [hx + r * 1.35, hy + r * 0.12], [hx + r * 1.15, hy + r * 0.55], [hx + r * 0.3, hy + r * 0.9], [hx - r * 0.45, hy + r * 0.55], [hx - r * 0.5, hy - r * 0.4]], true, 0.5), '#4a3a30', { w: 0.7 });
    pl.crisp(`<circle cx="${r2(hx + r * 0.4)}" cy="${r2(hy - r * 0.15)}" r="1" fill="#F4EEDD"/><circle cx="${r2(hx + r * 0.4)}" cy="${r2(hy - r * 0.15)}" r=".55" fill="${INK}"/>`);
    pl.shape(spline([[hx - r * 0.7, hy - r * 0.85], [hx - r * 0.2, hy - r * 1.45], [hx + r * 0.45, hy - r * 1.3], [hx + r * 0.7, hy - r * 0.8], [hx, hy - r * 0.6]], true, 0.5), '#F4EEDD', { w: 0.7 });
  },
};

export const ANIMALS = {
  cow(pl) { fit(pl, 1.04); groundStrokes(pl, 90, 8, 92, 5); quad(pl, COW); },
  calf(pl) { fit(pl, 1.3); pl.mirror = true; groundStrokes(pl, 90, 8, 92, 6); quad(pl, { ...young(COW, 0.62), calf: true, legH: 24, tail: { kind: 'down', len: 15, tuft: '#2d2a30' }, ear: { kind: 'out', len: 6, w: 3.2, fill: '#2d2a30' } }); },
  sheep(pl) { fit(pl); groundStrokes(pl, 90, 8, 92, 7); quad(pl, SHEEP); },
  lamb(pl) { fit(pl, 1.4); pl.mirror = true; groundStrokes(pl, 90, 8, 92, 8); quad(pl, { ...young(SHEEP, 0.62), pattern(p, c) { wool(p, c, '#fff', 17, 24); } }); },
};

// ---------------------------------------------------------------- seated cats
function cat(pl, { k = 1, kitten = false }) {
  pl.mirror = kitten;
  const T = '#B98B55'; const D = '#6a4a2e';
  const s = k;
  const X = (v) => 50 + (v - 50) * s; const Y = (v) => 92 + (v - 92) * s;
  const P = (pts) => pts.map(([x, y]) => [X(x), Y(y)]);
  groundStrokes(pl, 92, 10, 90, kitten ? 14 : 13);
  // tail curling round the front
  const tl = strip(P([[66, 86], [78, 90], [70, 93], [50, 93], [38, 91]]), [7, 6.4, 5.6, 5, 4]).d;
  pl.shape(tl, T, { w: 0.8 });
  const body = spline(P([[40, 92], [36, 78], [38, 62], [46, 50], [58, 50], [66, 60], [70, 76], [68, 90], [56, 93]]), true, 0.5);
  pl.shape(body, T);
  const hr = (kitten ? 14 : 11.5) * s;
  const hx = X(50); const hy = Y(kitten ? 44 : 43);
  const head = spline([[hx - hr, hy + hr * 0.1], [hx - hr * 0.85, hy - hr * 0.7], [hx, hy - hr * 0.95], [hx + hr * 0.85, hy - hr * 0.7], [hx + hr, hy + hr * 0.1], [hx + hr * 0.7, hy + hr * 0.8], [hx, hy + hr * 0.95], [hx - hr * 0.7, hy + hr * 0.8]], true, 0.5);
  const ear = (sg) => spline([[hx + sg * hr * 0.2, hy - hr * 0.8], [hx + sg * hr * 0.55, hy - hr * 1.65], [hx + sg * hr * 1.0, hy - hr * 0.4]], true, 0.15);
  pl.shape(ear(-1), T, { w: 0.8 }); pl.shape(ear(1), T, { w: 0.8 });
  pl.shape(spline([[hx - hr * 0.5, hy - hr * 0.7], [hx - hr * 0.55, hy - hr * 1.25], [hx - hr * 0.8, hy - hr * 0.6]], true, 0.15), '#E9A5A0', { w: 0.3, hatch: false, ink: false });
  pl.shape(spline([[hx + hr * 0.5, hy - hr * 0.7], [hx + hr * 0.55, hy - hr * 1.25], [hx + hr * 0.8, hy - hr * 0.6]], true, 0.15), '#E9A5A0', { w: 0.3, hatch: false, ink: false });
  pl.shape(head, T);
  // chest bib and front paws
  pl.shape(spline(P([[46, 90], [45, 74], [50, 66], [56, 74], [56, 90]]), true, 0.5), '#F1E6C6', { w: 0.7, hatch: false });
  const paw = (px) => pl.shape(spline(P([[px - 4.5, 92], [px - 4, 86], [px + 4, 86], [px + 4.5, 92]]), true, 0.5), '#F1E6C6', { w: 0.7 });
  paw(45); paw(56);
  // tabby stripes
  let st = '';
  for (let i = 0; i < 6; i += 1) st += `M${X(37)} ${Y(60 + i * 5)}q${5 * s} ${-1.5 * s} ${9 * s} ${1 * s}M${X(69)} ${Y(62 + i * 5)}q${-5 * s} ${-1.5 * s} ${-9 * s} ${1 * s}`;
  pl.inkClipped(body, `<path d="${st}" fill="none" stroke="${D}" stroke-width="2.2" stroke-linecap="round" opacity=".75"/>`);
  pl.inkClipped(head, `<path d="M${hx} ${hy - hr}v${hr * 0.45}M${hx - 3.4} ${hy - hr * 0.92}l1 ${hr * 0.35}M${hx + 3.4} ${hy - hr * 0.92}l-1 ${hr * 0.35}" stroke="${D}" stroke-width="1.6" stroke-linecap="round" fill="none" opacity=".75"/>`);
  // face
  const er = kitten ? 1.9 : 1.5;
  for (const sg of [-1, 1]) {
    pl.shape(ellipsePathLocal(hx + sg * hr * 0.42, hy - hr * 0.05, er * 1.25, er * 1.5), '#9BC57A', { w: 0.5, hatch: false });
    pl.inkRaw(`<ellipse cx="${r2(hx + sg * hr * 0.42)}" cy="${r2(hy - hr * 0.05)}" rx="${r2(er * 0.45)}" ry="${r2(er * 1.2)}" fill="${INK}"/>`);
    pl.crisp(`<circle cx="${r2(hx + sg * hr * 0.42 + 0.5)}" cy="${r2(hy - hr * 0.2)}" r=".45" fill="#fff"/>`);
    pl.line(`M${r2(hx + sg * hr * 0.3)} ${r2(hy + hr * 0.3)}l${sg * hr * 1.0} ${-hr * 0.12}M${r2(hx + sg * hr * 0.3)} ${r2(hy + hr * 0.38)}l${sg * hr * 1.0} ${hr * 0.12}`, 0.35, 0.8);
  }
  pl.shape(spline([[hx - 1.3, hy + hr * 0.28], [hx + 1.3, hy + hr * 0.28], [hx, hy + hr * 0.42]], true, 0.2), '#D9788A', { w: 0.4, hatch: false });
  pl.line(`M${r2(hx)} ${r2(hy + hr * 0.42)}q${-2} ${hr * 0.3} ${-3.4} ${hr * 0.12}M${r2(hx)} ${r2(hy + hr * 0.42)}q${2} ${hr * 0.3} ${3.4} ${hr * 0.12}`, 0.45);
}
function ellipsePathLocal(cx, cy, rx, ry) {
  return spline([[cx - rx, cy], [cx, cy - ry], [cx + rx, cy], [cx, cy + ry]], true, 0.55);
}
ANIMALS.cat = (pl) => { fit(pl, 1.0, -4); cat(pl, { k: 1.18 }); };
ANIMALS.kitten = (pl) => { fit(pl, 1.0, -4); cat(pl, { k: 0.86, kitten: true }); };
