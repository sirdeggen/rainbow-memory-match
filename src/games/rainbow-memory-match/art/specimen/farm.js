// The farmyard four: cow, calf, sheep and lamb, each drawn by hand from a few numbers (a side view facing right).
// A grown animal and its young are built from the same plan with the proportions of each: the young one has a
// shorter body, longer legs, a bigger head and ears, and softer marks, so a child can tell them apart at a glance.
import { spline, r2, INK } from '../svg.js';
import { rng } from '../../logic/order.js';
import { strip } from './body.js';
import { groundStrokes, fit } from './animals.js';

/** A leg from the belly to the ground; the hind legs bend at the hock. */
function leg(x, belly, g, w, { hind = false, lean = 0 } = {}) {
  const top = belly - 3; const knee = belly + (g - belly) * 0.55;
  const pts = hind
    ? [[x - w * 0.6, top], [x + w * 0.7, top], [x + w * 0.5 + 1.4, knee], [x + w * 0.35, g - 2.2], [x + w * 0.45, g], [x - w * 0.5, g], [x - w * 0.4, g - 2.4], [x - w * 0.75 + 0.6, knee + 1]]
    : [[x - w * 0.6, top], [x + w * 0.6, top], [x + w * 0.42, knee], [x + w * 0.38, g - 2.2], [x + w * 0.46, g], [x - w * 0.46, g], [x - w * 0.38, g - 2.2], [x - w * 0.42 + lean, knee]];
  return spline(pts, true, 0.25);
}
const hoof = (x, g, w, c) => spline([[x - w * 0.5, g - 2.4], [x + w * 0.5, g - 2.4], [x + w * 0.55, g], [x - w * 0.55, g]], true, 0.15);

/**
 * One animal. o: cx, g (ground), bl, bh (half length, half height), legH, lw (leg width), r (head), neck,
 * body, dark (far legs), hoofC, ear {len, w, fill, down}, horn, snout (muzzle colour), tail {len, tuft},
 * wool (bumpy outline), face (head fill), patches(pl, ctx), extra(pl, ctx).
 */
function farm(pl, o) {
  const { cx, g, bl, bh, legH, lw, r } = o;
  const belly = g - legH; const by = belly - bh;
  const L = (u, v) => [cx + u * bl, by + v * bh];
  // far legs first, darker, so the near ones stand in front of them
  const fl = o.legFill || o.dark;
  pl.shape(leg(cx + bl * 0.34, belly, g, lw), fl, { w: 0.6, hatch: false });
  pl.shape(leg(cx - bl * 0.86, belly, g, lw, { hind: true }), fl, { w: 0.6, hatch: false });
  // tail
  const t = o.tail;
  if (t.kind === 'down') {
    const [tx, ty] = L(-0.97, -0.25);
    pl.shape(strip([[tx, ty], [tx - 3, ty + t.len * 0.4], [tx - 2.2, ty + t.len * 0.85], [tx - 1.6, ty + t.len]], [2.2, 1.8, 1.5, 1.3]).d, o.tailFill || o.body, { w: 0.6 });
    pl.shape(spline([[tx - 3.6, ty + t.len - 2], [tx - 0.4, ty + t.len - 3], [tx + 0.6, ty + t.len + 3.5], [tx - 2, ty + t.len + 6], [tx - 4.2, ty + t.len + 2]], true, 0.5), t.tuft, { w: 0.6 });
  } else {
    const [tx, ty] = L(-0.98, -0.2);
    pl.shape(spline([[tx, ty - 2], [tx - 5, ty - 0.5], [tx - 5.4, ty + 3], [tx - 1, ty + 4]], true, 0.5), o.tailFill || o.body, { w: 0.6 });
  }
  // body: one contour; a woolly animal gets a scalloped one
  let bodyPts = [[-1, -0.05], [-0.88, -0.78], [-0.32, -1], [0.4, -0.97], [0.86, -0.72], [1, -0.15], [0.96, 0.5], [0.6, 0.97], [0, 1], [-0.6, 0.96], [-0.96, 0.52]].map(([u, v]) => L(u, v));
  if (o.wool) {
    const rr = rng(o.wool); bodyPts = [];
    const n = 22;
    for (let i = 0; i < n; i += 1) {
      const a = (i / n) * Math.PI * 2;
      const bump = i % 2 ? 1.12 : 0.97; // alternate lobes round the edge, a few at random
      const k = bump + (rr() - 0.5) * 0.06;
      bodyPts.push([cx + Math.cos(a) * bl * 1.02 * k, by + Math.sin(a) * bh * 1.06 * k]);
    }
  }
  const body = spline(bodyPts, true, o.wool ? 0.62 : 0.5);
  // the neck, then the head, in front of the body
  const sx = cx + bl * 0.78; const sy = by - bh * 0.35;
  const hx = sx + o.neck[0]; const hy = sy + o.neck[1];
  const neckD = spline([[sx - bl * 0.2, by - bh * 0.95], [hx - r * 0.5, hy - r * 1.05], [hx + r * 0.6, hy - r * 0.8], [hx + r * 0.7, hy + r * 0.9], [sx + bl * 0.2, by + bh * 0.45], [sx - bl * 0.1, by + bh * 0.2]], true, 0.5);
  pl.shape(body, o.body);
  pl.shape(neckD, o.body, { w: 0.8 });
  if (o.patches) o.patches(pl, { body, neckD, cx, by, bl, bh, hx, hy, r });
  if (o.wool) {
    const rr = rng(o.wool + 5); let d = '';
    for (let i = 0; i < (o.curls || 34); i += 1) {
      const x = cx - bl * 0.9 + rr() * bl * 1.8; const y = by - bh * 0.85 + rr() * bh * 1.7; const s = 1.6 + rr() * 1.7;
      d += `M${r2(x - s)} ${r2(y)}a${r2(s)} ${r2(s)} 0 1 1 ${r2(s * 1.7)} ${r2(-s * 0.9)}`;
    }
    pl.inkClipped(body, `<path d="${d}" fill="none" stroke="${INK}" stroke-width=".42" opacity=".8"/>`);
  }
  // near legs
  pl.shape(leg(cx - bl * 0.5, belly, g, lw, { hind: true }), o.legFill || o.body, { w: 0.8, hatch: !o.legFill });
  pl.shape(leg(cx + bl * 0.7, belly, g, lw), o.legFill || o.body, { w: 0.8, hatch: !o.legFill });
  for (const x of [cx - bl * 0.5, cx + bl * 0.7]) pl.shape(hoof(x + lw * 0.05, g, lw, o.hoofC), o.hoofC, { w: 0.5, hatch: false });
  if (o.udder) pl.shape(spline([[cx - bl * 0.34, belly + 0.5], [cx - bl * 0.3, belly + 5.6], [cx - bl * 0.1, belly + 5.8], [cx - bl * 0.04, belly + 0.8]], true, 0.5), '#E9A5A0', { w: 0.6, hatch: false });
  // head: long and a little lowered, with a muzzle
  const head = spline([[hx - r * 0.7, hy - r * 0.9], [hx + r * 0.1, hy - r * 1.05], [hx + r * 0.95, hy - r * 0.6], [hx + r * 1.7, hy + r * 0.25], [hx + r * 1.85, hy + r * 0.85], [hx + r * 1.45, hy + r * 1.2], [hx + r * 0.7, hy + r * 1.15], [hx - r * 0.05, hy + r * 0.85], [hx - r * 0.7, hy + r * 0.2]], true, 0.5);
  // ears and horns sit behind the head
  const e = o.ear;
  const ear = (sg) => spline([[hx - r * 0.35, hy - r * 0.75], [hx - r * 0.35 - e.len * (e.down ? 0.55 : 0.95), hy - r * 0.75 - e.len * (e.down ? -0.2 : 0.25) + (sg ? 0 : 0)], [hx - r * 0.2 - e.len * (e.down ? 0.5 : 0.85), hy - r * 0.75 + e.w + (e.down ? e.len * 0.5 : 0)], [hx + r * 0.1, hy - r * 0.35]], true, 0.5);
  pl.shape(ear(0), e.fill, { w: 0.7 });
  if (o.horn) pl.shape(strip([[hx + r * 0.15, hy - r * 0.95], [hx + r * 0.05, hy - r * 1.6], [hx + r * 0.5, hy - r * 2.05]], [2.4, 1.8, 0.8]).d, '#E8DDB8', { w: 0.6 });
  pl.shape(head, o.face || o.body, { w: 0.9 });
  if (o.faceMark) o.faceMark(pl, { head, hx, hy, r });
  // muzzle, nostril, eye with a lid and a catch-light
  pl.paint(`<ellipse cx="${r2(hx + r * 1.55)}" cy="${r2(hy + r * 0.85)}" rx="${r2(r * 0.55)}" ry="${r2(r * 0.42)}" fill="${o.snout}"/>`);
  pl.inkRaw(`<ellipse cx="${r2(hx + r * 1.72)}" cy="${r2(hy + r * 0.78)}" rx="${r2(r * 0.09)}" ry="${r2(r * 0.14)}" fill="${INK}"/>`);
  pl.line(`M${r2(hx + r * 1.35)} ${r2(hy + r * 1.14)}q${r2(r * 0.22)} ${r2(r * 0.12)} ${r2(r * 0.44)} -${r2(r * 0.04)}`, 0.5);
  const ex = hx + r * 0.62; const ey = hy - r * 0.02;
  pl.inkRaw(`<ellipse cx="${r2(ex)}" cy="${r2(ey)}" rx="${r2(r * 0.2)}" ry="${r2(r * 0.17)}" fill="${INK}"/>`);
  pl.line(`M${r2(ex - r * 0.28)} ${r2(ey - r * 0.12)}q${r2(r * 0.28)} ${-r2(r * 0.22)} ${r2(r * 0.58)} ${r2(r * 0.04)}`, 0.55);
  pl.crisp(`<circle cx="${r2(ex + r * 0.07)}" cy="${r2(ey - r * 0.06)}" r="${r2(r * 0.07)}" fill="#fff"/>`);
  if (o.extra) o.extra(pl, { body, hx, hy, r, cx, by, bl, bh });
}

const blot = (cx, cy, rx, ry, k = 0) => spline([[cx - rx, cy + k], [cx - rx * 0.3, cy - ry], [cx + rx * 0.8, cy - ry * 0.7], [cx + rx, cy + ry * 0.2], [cx + rx * 0.2, cy + ry], [cx - rx * 0.8, cy + ry * 0.6]], true, 0.5);

const COW = {
  cx: 43, g: 90, bl: 27, bh: 14.5, legH: 19, lw: 6, r: 8.6, neck: [11, 2.5], body: '#F3ECD8', dark: '#CDC3A8', hoofC: '#3a2a22',
  ear: { len: 8, w: 3.4, fill: '#2d2a30' }, horn: true, snout: '#E9A5A0', udder: true, tail: { kind: 'down', len: 27, tuft: '#2d2a30' }, tailFill: '#E4DAC0',
  patches(pl, c) {
    const ps = [blot(c.cx - 17, c.by - 4, 8, 7), blot(c.cx + 6, c.by + 1, 9, 8, 1), blot(c.cx - 20, c.by + 9, 5, 4), blot(c.cx + 21, c.by - 8, 4.5, 4)];
    pl.clipped(c.body, ps.map((d) => `<path d="${d}" fill="#2d2a30"/>`).join(''));
    pl.inkClipped(c.body, ps.map((d) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width=".5" opacity=".8"/>`).join(''));
  },
  faceMark(pl, c) {
    pl.clipped(c.head, `<path d="${blot(c.hx + c.r * 0.45, c.hy - c.r * 0.4, c.r * 0.8, c.r * 0.75)}" fill="#2d2a30"/>`);
  },
};
const CALF = {
  cx: 45, g: 90, bl: 16, bh: 9.5, legH: 22, lw: 4.2, r: 7.8, neck: [8, 0.5], body: '#E8C894', dark: '#C79F66', hoofC: '#3a2a22',
  ear: { len: 8, w: 3.6, fill: '#B98B55', down: true }, horn: false, snout: '#EDB2A8', udder: false, tail: { kind: 'down', len: 19, tuft: '#7a5636' }, tailFill: '#DDB67E',
  patches(pl, c) {
    const ps = [blot(c.cx - 3, c.by - 2, 7, 5), blot(c.cx + 8, c.by + 3, 4.5, 4)];
    pl.clipped(c.body, ps.map((d) => `<path d="${d}" fill="#F6EEDC"/>`).join(''));
  },
  faceMark(pl, c) {
    // a white blaze down the face, as a calf has
    pl.clipped(c.head, `<path d="M${r2(c.hx + c.r * 0.1)} ${r2(c.hy - c.r * 1.2)}q${r2(c.r * 1.2)} ${r2(c.r * 0.8)} ${r2(c.r * 1.9)} ${r2(c.r * 1.8)}l-${r2(c.r * 0.5)} ${r2(c.r * 0.5)}q-${r2(c.r * 1.2)} -${r2(c.r * 0.7)} -${r2(c.r * 1.4)} -${r2(c.r * 2.3)}z" fill="#F6EEDC"/>`);
  },
};
const SHEEP = {
  cx: 44, g: 90, bl: 23, bh: 15, legH: 17, lw: 4.4, r: 7, neck: [10, 3], body: '#F5EFDF', dark: '#4a3a30', legFill: '#4a3a30', hoofC: '#2a1f1a',
  ear: { len: 6.5, w: 2.6, fill: '#4a3a30' }, snout: '#6a5648', tail: { kind: 'stub' }, tailFill: '#F5EFDF', wool: 11, curls: 44, face: '#4a3a30',
  extra(pl, c) {
    // a woolly fringe on the forehead
    pl.shape(spline([[c.hx - c.r * 0.9, c.hy - c.r * 0.7], [c.hx - c.r * 0.35, c.hy - c.r * 1.55], [c.hx + c.r * 0.5, c.hy - c.r * 1.4], [c.hx + c.r * 0.95, c.hy - c.r * 0.7], [c.hx + c.r * 0.1, c.hy - c.r * 0.5]], true, 0.55), '#F5EFDF', { w: 0.7 });
  },
};
const LAMB = {
  cx: 45, g: 90, bl: 14.5, bh: 10.5, legH: 19, lw: 3.6, r: 7.2, neck: [8, 1.5], body: '#FAF5E6', dark: '#6a5648', legFill: '#6a5648', hoofC: '#2a1f1a',
  ear: { len: 8.5, w: 2.8, fill: '#6a5648', down: false }, snout: '#E9A5A0', tail: { kind: 'stub' }, tailFill: '#FAF5E6', wool: 17, curls: 26, face: '#F1E3C6',
  extra(pl, c) {
    pl.shape(spline([[c.hx - c.r * 0.8, c.hy - c.r * 0.75], [c.hx - c.r * 0.2, c.hy - c.r * 1.45], [c.hx + c.r * 0.55, c.hy - c.r * 1.2], [c.hx + c.r * 0.7, c.hy - c.r * 0.7], [c.hx, c.hy - c.r * 0.55]], true, 0.55), '#FAF5E6', { w: 0.7 });
  },
};

export const FARM = {
  cow(pl) { fit(pl, 1.0, -8); groundStrokes(pl, 90, 8, 92, 5); farm(pl, COW); },
  calf(pl) { fit(pl, 1.22, -12); groundStrokes(pl, 90, 8, 92, 6); farm(pl, CALF); },
  sheep(pl) { fit(pl, 1.0, -8); groundStrokes(pl, 90, 8, 92, 7); farm(pl, SHEEP); },
  lamb(pl) { fit(pl, 1.35, -12); groundStrokes(pl, 90, 8, 92, 8); farm(pl, LAMB); },
};
