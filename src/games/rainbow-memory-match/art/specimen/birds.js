// Birds: one contour for body, neck and head; the wing, tail, legs and marks of each species on top.
import { spline, r2, INK, mix } from '../svg.js';
import { rng } from '../../logic/order.js';
import { strip } from './body.js';
import { groundStrokes, fit } from './animals.js';

const pt = (x, y) => [x, y];

/**
 * spec: x, gy, bw, bh (half body), legs {len, col, toes}, neck [dx, dy] (shoulder to head centre), neckBend,
 * hr, beak {len, h, col, hook}, fill, belly, wing {col, edge}, tail {len, ang, col, fan}, comb, extra(pl, c)
 */
export function bird(pl, s) {
  const { x, gy, bw, bh } = s;
  const legLen = s.legs?.len ?? 12;
  const by = gy - legLen - bh * 0.9;
  const sx = x + bw * 0.55; const sy = by - bh * 0.6;
  const hx = sx + s.neck[0]; const hy = sy + s.neck[1];
  const hr = s.hr; const bend = s.neckBend ?? 0;
  const midx = sx + s.neck[0] * 0.5 + bend; const midy = sy + s.neck[1] * 0.5;
  const nw = s.neckW ?? hr * 0.9;
  const pts = [
    pt(x - bw, by - bh * 0.1),
    pt(x - bw * 0.5, by - bh * 0.92),
    pt(x + bw * 0.2, by - bh * 1.0),
    pt(sx, sy - 1),
    pt(midx - nw * 0.7, midy),
    pt(hx - hr * 0.85, hy + hr * 0.1),
    pt(hx - hr * 0.5, hy - hr * 0.8),
    pt(hx + hr * 0.1, hy - hr * 1.0),
    pt(hx + hr * 0.85, hy - hr * 0.45),
    pt(hx + hr * 1.0, hy + hr * 0.15),
    pt(hx + hr * 0.7, hy + hr * 0.7),
    pt(hx - hr * 0.1, hy + hr * 0.95),
    pt(midx + nw * 0.7, midy + 2),
    pt(x + bw * 0.98, by + bh * 0.2),
    pt(x + bw * 0.5, by + bh * 0.95),
    pt(x - bw * 0.2, by + bh * 1.0),
    pt(x - bw * 0.75, by + bh * 0.7),
  ];
  const body = spline(pts, true, 0.5);
  // legs
  const lc = s.legs?.col ?? '#C9A24A';
  const legs = (lx, back) => {
    const top = [lx, by + bh * 0.85];
    const st = strip([top, [lx - 1, gy - 2]], [2.6, 2.2], { round: false });
    pl.shape(st.d, back ? mix(lc, '#3a2a10', 0.25) : lc, { w: 0.6, hatch: false });
    const toes = s.legs?.web
      ? `<path d="M${r2(lx - 1)} ${gy - 2}l-7 2l9 1.500l9 -1.500l-5 -3z" fill="${lc}" stroke="${INK}" stroke-width=".7" stroke-linejoin="round"/>`
      : `<path d="M${r2(lx - 1)} ${gy - 2}l-6 3M${r2(lx - 1)} ${gy - 2}l1 3.500M${r2(lx - 1)} ${gy - 2}l6 2.500M${r2(lx - 1)} ${gy - 2}l-4 -1.500" stroke="${INK}" stroke-width="1.100" stroke-linecap="round" fill="none"/>`;
    pl.inkRaw(toes);
  };
  if (legLen > 1) { legs(x - bw * 0.15, true); }
  // tail behind
  if (s.tail) {
    const t = s.tail; const a = t.ang ?? -0.5; const tx = x - bw * 0.85; const ty = by - bh * 0.1;
    if (t.sickle) {
      const cols = ['#1d3a2c', '#2a1f1a', '#25463a', '#3a2a22'];
      for (let i = 0; i < 4; i += 1) {
        const k = i * 2.4;
        const st = strip([[tx + 3, ty + 3], [tx - 3 - k * 0.3, ty - 8 - k], [tx - 11 - k, ty - 18 - k * 0.6], [tx - 19 - k * 1.2, ty - 14 + k * 0.5]], [5.2 - i * 0.5, 4.4 - i * 0.4, 3.2 - i * 0.3, 1.2], { round: true });
        pl.shape(st.d, cols[i], { w: 0.7 });
        pl.line(spline([[tx - 3 - k * 0.3, ty - 8 - k], [tx - 11 - k, ty - 18 - k * 0.6], [tx - 18 - k * 1.2, ty - 14 + k * 0.5]], false), 0.3, 0.7);
      }
    } else if (t.fan) {
      for (let i = 0; i < t.fan; i += 1) {
        const aa = a - 0.7 + (i / (t.fan - 1)) * 1.4;
        const ex = tx - Math.cos(aa) * t.len; const ey = ty + Math.sin(aa) * t.len;
        pl.shape(spline([[tx, ty - 2], [(tx + ex) / 2 - 2, (ty + ey) / 2 - 4], [ex, ey], [(tx + ex) / 2 + 2, (ty + ey) / 2 + 4], [tx, ty + 3]], true, 0.4), t.cols ? t.cols[i % t.cols.length] : t.col, { w: 0.7 });
      }
    } else {
      const ex = tx - Math.cos(a) * t.len; const ey = ty + Math.sin(a) * t.len;
      pl.shape(spline([[tx + 4, ty - 3], [(tx + ex) / 2, (ty + ey) / 2 - 4], [ex, ey], [(tx + ex) / 2 + 1, (ty + ey) / 2 + 5], [tx + 3, ty + 5]], true, 0.4), t.col, { w: 0.9 });
    }
  }
  pl.shape(body, s.fill);
  if (s.belly) pl.clipped(body, `<ellipse cx="${r2(x + bw * 0.4)}" cy="${r2(by + bh * 0.6)}" rx="${r2(bw * 0.8)}" ry="${r2(bh * 0.7)}" fill="${s.belly}" opacity=".9"/><path d="M${r2(sx)} ${r2(sy + 4)}q${r2(nw * 1.2)} ${r2(bh)} ${r2(bw * 0.4)} ${r2(bh * 1.4)}l-${r2(bw)} 0z" fill="${s.belly}" opacity=".9"/>`);
  if (legLen > 1) legs(x + bw * 0.12, false);
  // beak
  const b = s.beak ?? { len: 6, h: 3.4, col: '#D9A52E' };
  const bx = hx + hr * 0.95; const byy = hy + hr * 0.1;
  if (b.flat) pl.shape(spline([[bx - 2, byy - b.h], [bx + b.len, byy - b.h * 0.5], [bx + b.len + 2, byy + b.h * 0.3], [bx + b.len - 1, byy + b.h], [bx - 2, byy + b.h]], true, 0.4), b.col, { w: 0.7, hatch: false });
  else pl.shape(spline([[bx - 2, byy - b.h], [bx + b.len * 0.7, byy - b.h * 0.4], [bx + b.len + (b.hook ? 1.5 : 0), byy + (b.hook ? b.h * 0.9 : 0.4)], [bx + b.len * 0.5, byy + b.h * 0.5], [bx - 2, byy + b.h]], true, 0.3), b.col, { w: 0.7, hatch: false });
  // wing
  if (s.wing) {
    const w = s.wing;
    const wx = x - bw * 0.1; const wy = by - bh * 0.1;
    const wd = spline([[wx - bw * 0.7, wy - bh * 0.35], [wx + bw * 0.2, wy - bh * 0.7], [wx + bw * 0.75, wy - bh * 0.1], [wx + bw * 0.3, wy + bh * 0.55], [wx - bw * 0.6, wy + bh * 0.3], [wx - bw * 0.9, wy - bh * 0.1]], true, 0.5);
    pl.shape(wd, w.col, { w: 0.8, hatch: !w.fluff });
    let f = '';
    if (w.fluff) { for (let i = 0; i < 14; i += 1) f += `M${r2(wx - bw * 0.6 + (i % 5) * bw * 0.28)} ${r2(wy - bh * 0.3 + Math.floor(i / 5) * bh * 0.4)}q${r2(bw * 0.05)} ${r2(bh * 0.25)} ${r2(bw * 0.12)} ${r2(bh * 0.05)}`; } else
    for (let i = 0; i < 7; i += 1) f += `M${r2(wx - bw * 0.7 + i * bw * 0.22)} ${r2(wy - bh * 0.3 + i * 0.5)}q${r2(bw * 0.08)} ${r2(bh * 0.5)} ${r2(-bw * 0.1)} ${r2(bh * 0.75)}`;
    pl.inkClipped(wd, `<path d="${f}" stroke="${INK}" stroke-width=".6" fill="none" opacity=".75"/>`);
    if (w.patch) pl.clipped(wd, `<ellipse cx="${r2(wx + bw * 0.1)}" cy="${r2(wy + bh * 0.2)}" rx="${r2(bw * 0.35)}" ry="${r2(bh * 0.14)}" fill="${w.patch}"/>`);
  }
  // eye
  const ex = hx + hr * 0.38; const ey = hy - hr * 0.15;
  if (s.eyeRing) pl.paint(`<circle cx="${r2(ex)}" cy="${r2(ey)}" r="${r2(hr * 0.3)}" fill="${s.eyeRing}"/>`);
  pl.inkRaw(`<circle cx="${r2(ex)}" cy="${r2(ey)}" r="${r2(Math.max(1, hr * 0.17))}" fill="${INK}"/>`);
  pl.crisp(`<circle cx="${r2(ex + 0.5)}" cy="${r2(ey - 0.5)}" r="0.5" fill="#fff"/>`);
  const ctx = { x, by, bw, bh, hx, hy, hr, sx, sy, body, gy, bx, byy };
  s.extra?.(pl, ctx);
  return ctx;
}

const stripesOn = (pl, c, col, n, seed) => {
  const r = rng(seed); let d = '';
  for (let i = 0; i < n; i += 1) { const x = c.x - c.bw + (i / n) * c.bw * 2; d += `M${r2(x)} ${r2(c.by - c.bh)}q${r2((r() - 0.5) * 4)} ${r2(c.bh)} 0 ${r2(c.bh * 2)}`; }
  pl.inkClipped(c.body, `<path d="${d}" stroke="${col}" stroke-width="1" fill="none" opacity=".6"/>`);
};
const speckles = (pl, c, col, n, seed, x0, x1, y0, y1, rr = 1) => {
  const r = rng(seed); let d = '';
  for (let i = 0; i < n; i += 1) d += `<circle cx="${r2(x0 + r() * (x1 - x0))}" cy="${r2(y0 + r() * (y1 - y0))}" r="${r2(rr * (0.6 + r() * 0.8))}" fill="${col}"/>`;
  pl.inkClipped(c.body, d);
};

const HEN = {
  x: 54, gy: 90, bw: 21, bh: 16, legs: { len: 13, col: '#E0B83A' }, neck: [12, -17], hr: 7.2, neckW: 8,
  beak: { len: 6, h: 3, col: '#E0B83A', hook: true }, fill: '#A5612F', belly: '#C98B4A', wing: { col: '#8A4A22' },
  tail: { len: 24, ang: -0.9, sickle: true },
  extra(pl, c) {
    // comb and wattle
    pl.shape(spline([[c.hx - 3, c.hy - c.hr * 0.9], [c.hx - 3, c.hy - c.hr * 1.9], [c.hx, c.hy - c.hr * 1.3], [c.hx + 2, c.hy - c.hr * 2.1], [c.hx + 4, c.hy - c.hr * 1.3], [c.hx + 6, c.hy - c.hr * 1.8], [c.hx + 6, c.hy - c.hr * 0.8]], true, 0.3), '#D2323A', { w: 0.7, hatch: false });
    pl.shape(spline([[c.bx - 1, c.byy + 2], [c.bx + 1, c.byy + 8], [c.bx - 3, c.byy + 9], [c.bx - 4, c.byy + 3]], true, 0.4), '#D2323A', { w: 0.6, hatch: false });
    pl.paint(`<ellipse cx="${r2(c.hx + 1)}" cy="${r2(c.hy + c.hr * 0.4)}" rx="2.800" ry="2" fill="#F4EEDD"/>`);
    speckles(pl, c, '#5a3418', 26, 11, c.x - c.bw * 0.8, c.x + c.bw * 0.5, c.by - c.bh * 0.5, c.by + c.bh * 0.7, 0.7);
  },
};
const CHICK = { x: 46, gy: 90, bw: 14, bh: 13, legs: { len: 9, col: '#E39A3A' }, neck: [6, -9], hr: 9.5, beak: { len: 4, h: 1.8, col: '#B8642A' }, fill: '#F3D768', belly: '#FAEBA6', neckW: 12, extra(pl, c) { pl.paint(`<circle cx="${r2(c.hx + 2)}" cy="${r2(c.hy + 4)}" r="3" fill="#F4A090" opacity=".5"/>`); }, wing: { col: '#E8C24E', fluff: true } };
const DUCK = {
  x: 46, gy: 90, bw: 22, bh: 12, legs: { len: 11, col: '#E3802A', web: true }, neck: [11, -14], hr: 6.4, neckW: 7.5,
  beak: { len: 9, h: 2.600, col: '#E0C030', flat: true }, fill: '#9C9486', belly: '#C9C0AE', wing: { col: '#7E7664', patch: '#3A5CA8' },
  tail: { len: 10, ang: -0.35, col: '#2a2630' },
  extra(pl, c) {
    pl.clipped(c.body, `<path d="M${r2(c.hx - c.hr * 1.2)} ${r2(c.hy - c.hr * 1.2)}h${r2(c.hr * 3.2)}v${r2(c.hr * 2.5)}q-${r2(c.hr)} ${r2(c.hr * 0.4)} -${r2(c.hr * 3.2)} ${r2(-c.hr * 0.2)}z" fill="#2F7A5A"/><path d="M${r2(c.hx - c.hr * 1.4)} ${r2(c.hy + c.hr * 1.1)}q${r2(c.hr * 2)} ${r2(c.hr * 0.5)} ${r2(c.hr * 3)} 0l0 2.400q-${r2(c.hr * 1.4)} ${r2(c.hr * 0.6)} -${r2(c.hr * 3)} 0z" fill="#F4EEDD"/><path d="M${r2(c.x + c.bw * 0.3)} ${r2(c.by - c.bh * 0.3)}q${r2(c.bw * 0.5)} ${r2(c.bh * 0.2)} ${r2(c.bw * 0.7)} ${r2(c.bh * 0.9)}l-${r2(c.bw * 0.9)} ${r2(c.bh * 0.4)}z" fill="#8A4A2A"/>`);
  },
};
const DUCKLING = { x: 46, gy: 90, bw: 13, bh: 11, legs: { len: 8, col: '#E3802A', web: true }, neck: [6, -8], hr: 8.4, neckW: 10, beak: { len: 10, h: 3.2, col: '#E3802A', flat: true }, fill: '#EFCF55', belly: '#F8E58E', wing: { col: '#CFA52E', fluff: true },
  extra(pl, c) { pl.paint(`<ellipse cx="${r2(c.x + 1)}" cy="${r2(c.by - c.bh * 0.55)}" rx="${r2(c.bw * 0.6)}" ry="${r2(c.bh * 0.3)}" fill="#8A6A2A" opacity=".45"/>`); let d = ''; for (let i = 0; i < 5; i += 1) d += `M${10 + i * 17} ${91 + (i % 2) * 3}q6 2 12 0`; pl.ground(`<path d="${d}" stroke="#3A5CA8" stroke-width=".8" fill="none" opacity=".7"/>`); } };
const CYGNET = { x: 46, gy: 90, bw: 19, bh: 14, legs: { len: 5, col: '#4a4048', web: true }, neck: [8, -13], neckBend: -3, hr: 6.4, neckW: 8, beak: { len: 6, h: 2.6, col: '#7a5a60' }, fill: '#B9AEA2', belly: '#DDD5CB', wing: { col: '#9E9488', fluff: true }, tail: { len: 7, ang: -0.3, col: '#9E9488' },
  extra(pl, c) { pl.paint(`<ellipse cx="${r2(c.hx + 2)}" cy="${r2(c.hy + 1)}" rx="${r2(c.hr * 0.9)}" ry="${r2(c.hr * 0.5)}" fill="#6c6258" opacity=".5"/>`); const r = rng(5); let d = ''; for (let i = 0; i < 6; i += 1) d += `M${r2(10 + r() * 80)} ${r2(91 + r() * 5)}q6 2 12 0`; pl.ground(`<path d="${d}" stroke="#3A5CA8" stroke-width=".8" fill="none" opacity=".7"/>`); } };
const HERON = {
  x: 44, gy: 92, bw: 15, bh: 10, legs: { len: 34, col: '#9a8a5a' }, neck: [12, -36], neckBend: -7, hr: 4.600, neckW: 5, neckBend2: 0,
  beak: { len: 16, h: 2.300, col: '#E0C030' }, fill: '#8E94A0', belly: '#C9CED6', wing: { col: '#707684' }, tail: { len: 10, ang: -0.3, col: '#707684' },
  extra(pl, c) {
    pl.paint(`<path d="${spline([[c.hx - c.hr, c.hy - c.hr * 0.2], [c.hx - c.hr * 2.5, c.hy - c.hr * 0.6], [c.hx - c.hr * 3, c.hy - c.hr * 1.2], [c.hx - c.hr * 0.5, c.hy - c.hr * 1.1]], true, 0.4)}" fill="#241F2B"/>`);
    pl.paint(`<path d="M${r2(c.sx)} ${r2(c.sy)}q6 6 4 22" stroke="#F4EEDD" stroke-width="3" fill="none" stroke-linecap="round"/>`);
  },
};
const THRUSH = { x: 46, gy: 90, bw: 17, bh: 11, legs: { len: 13, col: '#C9A27E' }, neck: [10, -11], hr: 6.4, neckW: 8, beak: { len: 6, h: 2.200, col: '#6a5a40' }, fill: '#8A6A45', belly: '#F4E6C8', wing: { col: '#7a5a38' }, tail: { len: 14, ang: -0.35, col: '#6a4a2a' },
  extra(pl, c) { speckles(pl, c, '#4a3018', 24, 7, c.x + c.bw * 0.1, c.x + c.bw * 0.95, c.by - c.bh * 0.1, c.by + c.bh * 0.85, 0.9); } };
const BLACKBIRD = { x: 46, gy: 90, bw: 18, bh: 11.5, legs: { len: 13, col: '#4a3a2a' }, neck: [10, -11], hr: 6.6, neckW: 8.200, beak: { len: 7, h: 2.600, col: '#E8A21E' }, fill: '#2a2630', wing: { col: '#1c1920' }, tail: { len: 17, ang: -0.3, col: '#1c1920' }, eyeRing: '#E8A21E' };
const ROBIN = { x: 46, gy: 90, bw: 15, bh: 13, legs: { len: 12, col: '#6a4a3a' }, neck: [8, -9], hr: 6.800, neckW: 9.400, beak: { len: 5, h: 2, col: '#3a2a22' }, fill: '#8A6A45', belly: '#F4EEDD', wing: { col: '#74552f' }, tail: { len: 12, ang: -0.45, col: '#6a4a2a' },
  extra(pl, c) { pl.clipped(c.body, `<path d="M${r2(c.hx - c.hr * 0.2)} ${r2(c.hy - c.hr * 0.6)}q${r2(c.hr * 1.4)} ${r2(c.hr * 0.2)} ${r2(c.hr * 1.2)} ${r2(c.hr * 1.4)}q-${r2(c.hr * 0.4)} ${r2(c.hr * 1.2)} ${r2(c.bw * 0.2)} ${r2(c.bh * 1.4)}q-${r2(c.bw * 0.7)} 0 -${r2(c.bw * 0.8)} -${r2(c.bh * 0.6)}z" fill="#D9582B"/>`); } };

export const BIRDS = {
  hen(pl) { fit(pl, 1.0, -8); groundStrokes(pl, 90, 8, 92, 51); bird(pl, HEN); },
  chick(pl) { pl.mirror = true; fit(pl, 1.5, -10); groundStrokes(pl, 90, 8, 92, 52); bird(pl, CHICK); },
  duck(pl) { fit(pl, 1.15); groundStrokes(pl, 90, 8, 92, 53); bird(pl, DUCK); },
  duckling(pl) { pl.mirror = true; fit(pl, 1.4, -10); groundStrokes(pl, 90, 8, 92, 54); bird(pl, DUCKLING); },
  cygnet(pl) { pl.mirror = true; fit(pl, 1.2, -10); groundStrokes(pl, 90, 8, 92, 55, '#4a8a7a'); bird(pl, CYGNET); },
  heron(pl) { fit(pl, 0.98, -2); groundStrokes(pl, 92, 8, 92, 56, '#4a8a7a'); bird(pl, HERON); },
  thrush(pl) { fit(pl, 1.3, -8); groundStrokes(pl, 90, 8, 92, 57); bird(pl, THRUSH); },
  blackbird(pl) { fit(pl, 1.3, -8); groundStrokes(pl, 90, 8, 92, 58); bird(pl, BLACKBIRD); },
  robin(pl) { fit(pl, 1.4, -8); groundStrokes(pl, 90, 8, 92, 59); bird(pl, ROBIN); },
};

// ----------------------------------------------------------------------------- peacock and barn owl
BIRDS.peacock = (pl) => {
  fit(pl, 1.0, -2);
  groundStrokes(pl, 92, 6, 94, 60);
  // the train: a fan of eyed feathers behind
  const cx = 40; const cy = 70;
  for (let i = 0; i < 13; i += 1) {
    const a = Math.PI * (0.98 + (i / 12) * 1.05) - 0.05;
    const ex = cx + Math.cos(a) * 38; const ey = cy + Math.sin(a) * 46;
    pl.shape(spline([[cx, cy], [cx + (ex - cx) * 0.5 - 2, cy + (ey - cy) * 0.5], [ex, ey], [cx + (ex - cx) * 0.5 + 2, cy + (ey - cy) * 0.5]], true, 0.5), '#3F8A6A', { w: 0.5, hatch: false, op: 0.7 });
    pl.paint(`<ellipse cx="${r2(ex)}" cy="${r2(ey)}" rx="4.200" ry="5.400" fill="#2B6A8A"/><ellipse cx="${r2(ex)}" cy="${r2(ey)}" rx="2.800" ry="3.800" fill="#D29A2E"/><ellipse cx="${r2(ex)}" cy="${r2(ey)}" rx="1.700" ry="2.500" fill="#2F7A63"/><ellipse cx="${r2(ex)}" cy="${r2(ey + 0.3)}" rx=".9" ry="1.300" fill="#241F2B"/>`);
    pl.inkRaw(`<ellipse cx="${r2(ex)}" cy="${r2(ey)}" rx="4.200" ry="5.400" fill="none" stroke="${INK}" stroke-width=".5"/>`);
  }
  bird(pl, {
    x: 44, gy: 92, bw: 12, bh: 11, legs: { len: 16, col: '#8a7a5a' }, neck: [9, -22], neckBend: -3, hr: 4.600, neckW: 6,
    beak: { len: 5.500, h: 2, col: '#D8C8A8' }, fill: '#2B6AA8', belly: '#1F4F8A', wing: { col: '#8A6A3A' },
    tail: { len: 22, ang: -0.1, col: '#2F7A63' },
    extra(pl2, c) {
      let d = '';
      for (let i = 0; i < 5; i += 1) d += `M${r2(c.hx - 1 + (i - 2) * 1.2)} ${r2(c.hy - c.hr)}l${r2((i - 2) * 1.6)} -7`;
      pl2.inkRaw(`<path d="${d}" stroke="${INK}" stroke-width=".8" fill="none"/>`);
      for (let i = 0; i < 5; i += 1) pl2.paint(`<circle cx="${r2(c.hx - 1 + (i - 2) * 1.2 + (i - 2) * 1.6)}" cy="${r2(c.hy - c.hr - 7)}" r="1.400" fill="#2F7A63"/>`);
      pl2.paint(`<path d="M${r2(c.hx - c.hr * 0.9)} ${r2(c.hy + c.hr * 0.2)}q${r2(c.hr)} ${r2(c.hr * 0.5)} ${r2(c.hr * 2)} 0" stroke="#F4EEDD" stroke-width="1.800" fill="none"/>`);
    },
  });
};

BIRDS.owl = (pl) => {
  fit(pl, 1.12, -6);
  const W = '#F6EBD0'; const BUFF = '#D9A24A'; const RIM = '#B9873C';
  groundStrokes(pl, 92, 14, 86, 62);
  pl.shape(spline([[48, 92], [26, 84], [22, 60], [30, 42], [50, 36], [70, 42], [78, 60], [74, 84]], true, 0.5), W);
  pl.shape(spline([[28, 50], [22, 70], [28, 86], [36, 80], [36, 56]], true, 0.5), BUFF); pl.shape(spline([[72, 50], [78, 70], [72, 86], [64, 80], [64, 56]], true, 0.5), BUFF);
  const rr = rng(63); let sp = '';
  for (let i = 0; i < 40; i += 1) sp += `<circle cx="${r2(24 + rr() * 52)}" cy="${r2(50 + rr() * 34)}" r="${r2(0.6 + rr() * 0.7)}" fill="#8A6A45"/>`;
  pl.inkClipped(spline([[28, 50], [22, 70], [28, 86], [36, 80], [36, 56]], true, 0.5), sp); pl.inkClipped(spline([[72, 50], [78, 70], [72, 86], [64, 80], [64, 56]], true, 0.5), sp);
  pl.shape(spline([[28, 30], [34, 18], [50, 24], [66, 18], [72, 30], [70, 44], [50, 40], [30, 44]], true, 0.4), BUFF);
  const disc = spline([[50, 30], [60, 22], [72, 28], [78, 40], [74, 54], [60, 64], [50, 60], [40, 64], [26, 54], [22, 40], [28, 28], [40, 22]], true, 0.5);
  pl.shape(disc, W);
  pl.line(spline([[50, 30], [60, 22], [72, 28], [78, 40], [74, 54], [60, 64], [50, 60], [40, 64], [26, 54], [22, 40], [28, 28], [40, 22]], true, 0.5), 1.1, 0.5);
  pl.shape(spline([[50, 36], [45, 50], [50, 60], [55, 50]], true, 0.4), W, { w: 0.5, hatch: false });
  for (const ex of [38, 62]) { pl.inkRaw(`<circle cx="${ex}" cy="42" r="6.200" fill="#14101a"/>`); pl.crisp(`<circle cx="${ex + 2}" cy="40" r="1.600" fill="#fff"/>`); }
  pl.shape(spline([[50, 44], [46, 54], [50, 58], [54, 54]], true, 0.3), '#D9C9A0', { w: 0.9 });
  pl.inkRaw('<path d="M40 90l-2 5M44 90v5M48 90l2 5M54 90l-2 5M58 90v5M62 90l2 5" stroke="#241F2B" stroke-width="1.500" stroke-linecap="round"/>');
};
