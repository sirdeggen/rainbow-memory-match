// Small drawing helpers shared by all the art: smooth splines, seeded noise, colour tools.
export const INK = '#241F2B';
export const SEPIA = '#4A3320';

export { rng } from '../logic/order.js';

const f = (n) => Math.round(n * 100) / 100;

/** A smooth path through points (Catmull-Rom turned into cubic curves). */
export function spline(pts, closed = true, tension = 0.5) {
  const n = pts.length;
  if (n < 2) return '';
  const at = (i) => (closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]);
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  const last = closed ? n : n - 1;
  for (let i = 0; i < last; i += 1) {
    const p0 = at(i - 1); const p1 = at(i); const p2 = at(i + 1); const p3 = at(i + 2);
    const t = tension / 3 * 2;
    d += `C${f(p1[0] + (p2[0] - p0[0]) * t / 2)} ${f(p1[1] + (p2[1] - p0[1]) * t / 2)} ${f(p2[0] - (p3[0] - p1[0]) * t / 2)} ${f(p2[1] - (p3[1] - p1[1]) * t / 2)} ${f(p2[0])} ${f(p2[1])}`;
  }
  return closed ? `${d}Z` : d;
}

export function ellipsePath(cx, cy, rx, ry, rot = 0) {
  const pts = [];
  const c = Math.cos(rot); const s = Math.sin(rot);
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    const x = Math.cos(a) * rx; const y = Math.sin(a) * ry;
    pts.push([cx + x * c - y * s, cy + x * s + y * c]);
  }
  return spline(pts, true);
}

/** A limb: a tapered rounded stroke between two points as a closed path. */
export function limb(x1, y1, x2, y2, w1, w2 = w1) {
  const a = Math.atan2(y2 - y1, x2 - x1) + Math.PI / 2;
  const dx = Math.cos(a); const dy = Math.sin(a);
  const pts = [
    [x1 + dx * w1 / 2, y1 + dy * w1 / 2],
    [(x1 + x2) / 2 + dx * (w1 + w2) / 4 * 1.02, (y1 + y2) / 2 + dy * (w1 + w2) / 4 * 1.02],
    [x2 + dx * w2 / 2, y2 + dy * w2 / 2],
    [x2 - dx * w2 / 2 + Math.cos(a - Math.PI / 2) * w2 * 0.35, y2 - dy * w2 / 2 + Math.sin(a - Math.PI / 2) * w2 * 0.35],
    [(x1 + x2) / 2 - dx * (w1 + w2) / 4 * 1.02, (y1 + y2) / 2 - dy * (w1 + w2) / 4 * 1.02],
    [x1 - dx * w1 / 2, y1 - dy * w1 / 2],
    [x1 - Math.cos(a - Math.PI / 2) * w1 * 0.35, y1 - Math.sin(a - Math.PI / 2) * w1 * 0.35],
  ];
  return spline(pts, true, 0.45);
}

export function poly(pts, close = true) {
  return `M${pts.map(([x, y]) => `${f(x)} ${f(y)}`).join('L')}${close ? 'Z' : ''}`;
}

export const mix = (a, b, t) => {
  const pa = parseInt(a.slice(1), 16); const pb = parseInt(b.slice(1), 16);
  const ch = (s) => Math.round(((pa >> s) & 255) * (1 - t) + ((pb >> s) & 255) * t);
  return `#${((1 << 24) | (ch(16) << 16) | (ch(8) << 8) | ch(0)).toString(16).slice(1)}`;
};

export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
export { f as r2 };
