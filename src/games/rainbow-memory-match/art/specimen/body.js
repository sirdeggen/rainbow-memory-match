// A four-legged engraving plan: one smooth contour for body, neck and head, with limbs, ears and tail
// as strips. Each species is a handful of numbers plus a pattern callback.
import { spline, r2, INK, mix } from '../svg.js';

/** A strip along points with widths: { d: closed shape, sides: [open, open] }. */
export function strip(pts, ws, { round = true } = {}) {
  const n = pts.length;
  const L = []; const R = [];
  pts.forEach((p, i) => {
    const a = pts[Math.max(0, i - 1)]; const b = pts[Math.min(n - 1, i + 1)];
    let dx = b[0] - a[0]; let dy = b[1] - a[1];
    const m = Math.hypot(dx, dy) || 1;
    dx /= m; dy /= m;
    const w = (Array.isArray(ws) ? ws[i] : ws) / 2;
    L.push([p[0] - dy * w, p[1] + dx * w]);
    R.push([p[0] + dy * w, p[1] - dx * w]);
  });
  const e = pts[n - 1]; const e0 = pts[n - 2];
  const m = Math.hypot(e[0] - e0[0], e[1] - e0[1]) || 1;
  const w = (Array.isArray(ws) ? ws[n - 1] : ws) / 2;
  const cap = round ? [[e[0] + (e[0] - e0[0]) / m * w * 0.9, e[1] + (e[1] - e0[1]) / m * w * 0.9]] : [];
  const closed = spline([...L, ...cap, ...R.reverse()], true, 0.4);
  return { d: closed, sides: [spline(L, false, 0.4), spline(R.reverse().reverse(), false, 0.4)], L, R };
}

const pt = (x, y) => [x, y];

/**
 * spec: x (centre), gy (ground), bl, bh half body, legH, legW, neck [dx, dy] shoulder to head centre,
 * neckW, r (head), snout, drop (head tilt), fill, belly, dark (far limbs), ear {len, w, ang, kind},
 * tail {kind, len}, hind (hock bend), face (eye etc.), pattern(plate, ctx), extra(plate, ctx)
 */
export function quad(pl, s) {
  const { x, gy, bl, bh, legH } = s;
  const by = gy - legH - bh * 0.88;
  const sx = x + bl * 0.62; const sy = by - bh * 0.3;
  const hx = sx + s.neck[0]; const hy = sy + s.neck[1];
  const r = s.r; const sn = s.snout ?? 0.3; const dr = s.drop ?? 0;
  const nw = s.neckW ?? bh * 0.8;
  const pts = [
    pt(x - bl, by - bh * 0.18),
    pt(x - bl * 0.55, by - bh * 0.92),
    pt(x + bl * 0.1, by - bh * 0.98),
    pt(sx, by - bh * 1.02),
    pt(sx + s.neck[0] * 0.45 - nw * 0.05, sy + s.neck[1] * 0.5 - nw * 0.6),
    pt(hx - r * 0.6, hy - r * 0.95),
    pt(hx + r * 0.2, hy - r * 1.0),
    pt(hx + r * 0.85, hy - r * 0.45 + dr),
    pt(hx + r * (1.0 + sn), hy + r * 0.05 + dr),
    pt(hx + r * (0.9 + sn * 0.9), hy + r * 0.5 + dr),
    pt(hx + r * 0.35, hy + r * 0.88),
    pt(hx - r * 0.4, hy + r * 0.8),
    pt(sx + s.neck[0] * 0.3 + nw * 0.15, sy + s.neck[1] * 0.4 + nw * 0.55),
    pt(x + bl * 0.98, by + bh * 0.3),
    pt(x + bl * 0.55, by + bh * 0.98),
    pt(x, by + bh * 1.0),
    pt(x - bl * 0.55, by + bh * 0.92),
    pt(x - bl * 0.98, by + bh * 0.42),
  ];
  const body = spline(pts, true, 0.5);
  const dark = s.dark ?? mix(s.fill, '#3a2a20', 0.35);
  const lw = s.legW ?? 6;
  const hoof = s.hoof ?? '#3a2a22';
  const limbs = (xs, hind, far) => {
    const hip = [xs, by + bh * 0.7];
    const bend = hind ? (s.hind ?? 0) : 0;
    const mid = [xs - bend + (hind ? 0 : lw * 0.3), by + bh * 0.7 + (gy - by - bh * 0.7) * 0.55];
    const foot = [xs - (hind ? bend * 0.2 : 0), gy - 1.5];
    const st = strip([hip, mid, foot], [lw * 1.5, lw * 0.95, lw * 0.8], { round: false });
    const col = far ? dark : (s.legFill ?? s.fill);
    pl.shape(st.d, col, { ink: false });
    pl.line(st.sides[0], 0.8); pl.line(st.sides[1], 0.8);
    pl.shape(spline([[foot[0] - lw * 0.45, foot[1] - 2.4], [foot[0] + lw * 0.55, foot[1] - 2.4], [foot[0] + lw * 0.75, foot[1] + 1.3], [foot[0] - lw * 0.65, foot[1] + 1.3]], true, 0.6), hoof, { w: 0.6, hatch: false });
  };
  // far limbs, behind the body
  limbs(x + bl * 0.42, false, true);
  limbs(x - bl * 0.72, true, true);
  // tail behind
  if (s.tail) tail(pl, s, x - bl, by - bh * 0.1);
  pl.shape(body, s.fill, { hatch: s.hatch !== false });
  // belly shade stripe
  if (s.belly) pl.clipped(body, `<ellipse cx="${x}" cy="${by + bh * 0.95}" rx="${bl * 0.9}" ry="${bh * 0.35}" fill="${s.belly}" opacity="0.7"/>`);
  limbs(x + bl * 0.7, false, false);
  limbs(x - bl * 0.48, true, false);
  // ear
  if (s.ear) ear(pl, s, hx, hy, r);
  // eye, nostril, mouth
  const ex = hx + r * 0.38; const ey = hy - r * 0.22 + dr * 0.3;
  pl.inkRaw(`<circle cx="${r2(ex)}" cy="${r2(ey)}" r="${r2(Math.max(0.9, r * 0.1))}" fill="${INK}"/>`);
  pl.crisp(`<circle cx="${r2(ex + 0.4)}" cy="${r2(ey - 0.4)}" r="0.4" fill="#fff"/>`);
  pl.inkRaw(`<circle cx="${r2(hx + r * (1.0 + sn) - 0.9)}" cy="${r2(hy + r * 0.12 + dr)}" r="${r2(Math.max(0.55, r * 0.07))}" fill="${INK}"/>`);
  pl.line(spline([[hx + r * (0.82 + sn * 0.8), hy + r * 0.42 + dr], [hx + r * 0.5, hy + r * 0.5], [hx + r * 0.2, hy + r * 0.42]], false), 0.45);
  const ctx = { x, by, bl, bh, hx, hy, r, sx, sy, body, gy, ex, ey, spec: s };
  if (s.pattern) s.pattern(pl, ctx);
  if (s.extra) s.extra(pl, ctx);
  return ctx;
}

function tail(pl, s, tx, ty) {
  const t = s.tail;
  const dark = s.tailFill ?? s.fill;
  if (t.kind === 'down') {
    const st = strip([[tx + 1, ty], [tx - 3, ty + t.len * 0.5], [tx - 3.4, ty + t.len]], [3.6, 2.6, 2], { round: false });
    pl.shape(st.d, dark, { w: 0.7 });
    if (t.tuft) pl.shape(spline([[tx - 3.4, ty + t.len - 3], [tx - 6, ty + t.len + 5], [tx - 3.2, ty + t.len + 7.5], [tx - 0.6, ty + t.len + 4]], true, 0.5), t.tuft, { w: 0.7 });
  } else if (t.kind === 'bush') {
    pl.shape(spline([[tx + 2, ty - 1], [tx - 6, ty - 3], [tx - t.len, ty + 2], [tx - t.len - 2, ty + 7], [tx - 8, ty + 8], [tx, ty + 3]], true, 0.5), dark, { w: 0.8 });
    if (t.tip) pl.shape(spline([[tx - t.len + 3, ty + 1], [tx - t.len - 2, ty + 3], [tx - t.len - 2, ty + 7], [tx - t.len + 2, ty + 7]], true, 0.5), t.tip, { w: 0.7, hatch: false });
  } else if (t.kind === 'up') {
    const st = strip([[tx + 1, ty + 1], [tx - 4, ty - t.len * 0.5], [tx - 4, ty - t.len]], [3.4, 2.6, 2], { round: true });
    pl.shape(st.d, dark, { w: 0.7 });
  } else if (t.kind === 'stub') {
    pl.shape(spline([[tx + 2, ty - 2], [tx - t.len, ty - 1], [tx - t.len + 1, ty + 3], [tx + 1, ty + 3]], true, 0.5), dark, { w: 0.7 });
  }
}

function ear(pl, s, hx, hy, r) {
  const e = s.ear;
  const a = e.ang ?? -0.3;
  const bx = hx - r * 0.3; const by = hy - r * 0.8;
  const tx = bx + Math.sin(a) * e.len * 1.2; const ty = by - Math.cos(a) * e.len;
  if (e.kind === 'flop') {
    pl.shape(spline([[bx - 1, by + 1], [bx - e.w, by + e.len * 0.4], [bx - e.w * 0.4, by + e.len], [bx + e.w * 0.6, by + e.len * 0.5], [bx + 1.6, by]], true, 0.5), e.fill ?? s.fill, { w: 0.8 });
  } else if (e.kind === 'out') {
    pl.shape(spline([[bx - 1, by + 1], [bx - e.len, by - 1], [bx - e.len * 0.8, by + e.w], [bx, by + e.w * 1.2]], true, 0.5), e.fill ?? s.fill, { w: 0.8 });
  } else {
    pl.shape(spline([[bx - e.w / 2, by + 1.5], [bx - e.w * 0.3, by - e.len * 0.5], [tx, ty], [bx + e.w * 0.55, by - e.len * 0.4], [bx + e.w / 2 + 1, by + 1.5]], true, 0.4), e.fill ?? s.fill, { w: 0.8 });
    if (e.inner) pl.shape(spline([[bx - e.w * 0.1, by], [bx, by - e.len * 0.6], [bx + e.w * 0.3, by]], true, 0.4), e.inner, { w: 0.4, hatch: false, ink: false });
  }
}
