// The animals: a few plans (four-legged, bird, seated) with the marks of each species.
import { spline, r2, INK } from '../svg.js';
import { rng } from '../../logic/order.js';
import { strip } from './body.js';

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

export const fit = (pl, k = 1.2, dy = -12, cx = 50, cy = 90) => { pl.xf = `translate(0 ${dy}) translate(${cx} ${cy}) scale(${k}) translate(${-cx} ${-cy})`; };


export const ANIMALS = {};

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
