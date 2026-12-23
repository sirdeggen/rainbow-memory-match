// The numbers of docs/DESIGN.md 3.1. cardWidth() here and in scripts/verify-puzzles.mjs are the same function.
export const MIN_CARD = { '1024x768': 100, '1366x1024': 100, '768x1024': 110, '744x1133': 110, '390x844': 64, '844x390': 64 };

/** The bottom edge of the control bar across the top of a room: Home and Back, their label plates and a margin. */
export const barBottom = (w, h = 1000) => (w < 500 ? 152 : w > h && h <= 520 ? 6 : 138);

/** The rectangles the controls occupy at the top of a scene. Nothing hangs on the wall behind them. */
export function controlBands(vp, room) {
  const b = barBottom(vp.w, vp.h);
  if (kind(vp) === 'short') {
    if (room === 'title') return [{ x: 0, y: 0, w: 104, h: 104 }, { x: vp.w - 144, y: 0, w: 144, h: 104 }];
    if (room === 'cabinet') return [{ x: 0, y: 0, w: 104, h: 210 }, { x: vp.w - 104, y: 0, w: 104, h: vp.h }];
    return [{ x: 0, y: 0, w: 104, h: vp.h }, { x: vp.w - 104, y: 0, w: 104, h: vp.h }];
  }
  if (room === 'title') return [{ x: 0, y: 0, w: 112, h: b }, { x: vp.w - 170, y: 0, w: 170, h: b }];
  if (room === 'cabinet') return [{ x: 0, y: 0, w: 200, h: b }, { x: vp.w - 170, y: 0, w: 170, h: b }];
  return [{ x: 0, y: 0, w: vp.w, h: b }];
}

/**
 * phone: a narrow phone upright. short: a phone on its side (a wide screen under 520 px high), where the
 * controls stand in two rails at the sides and the caption is a strip along the bottom. land and portrait: tablets.
 */
export function kind(vp) {
  if (vp.w < 500) return 'phone';
  if (vp.w > vp.h) return vp.h <= 520 ? 'short' : 'land';
  return 'portrait';
}

/** Chrome around the drawer, for a viewport { w, h }. */
export function chrome(vp) {
  const k = kind(vp);
  const phone = k === 'phone';
  const land = k === 'land';
  if (k === 'short') {
    // two rails of controls (104 px each) and a caption strip (86 px) leave 289 px for the drawer: three rows of 66 px cards and 12 px of felt
    return { kind: k, safeT: 4, safeB: 5, top: 0, side: 8, pad: 6, gap: 8, left: 104, right: 104, bottom: 92, slack: 12, rim: 6 };
  }
  return {
    rim: 18,
    kind: k,
    safeT: phone ? 47 : 24,
    safeB: phone ? 34 : 20,
    top: phone ? 96 : 124,
    side: phone ? 8 : 24,
    pad: phone ? 8 : 14,
    gap: phone ? 8 : 14,
    left: land ? Math.round(vp.w * 0.15) : 0,
    right: land ? Math.round(vp.w * 0.122) : 0,
    bottom: phone ? 205 : land ? 96 : 256,
    slack: phone ? 12 : 16,
  };
}

export function gridFor(puzzleLike, vp) {
  const g = puzzleLike.layout;
  return kind(vp) === 'phone' ? g.tall : g.wide;
}

/** The drawer's grid for a count of cards (Sorting Table boards). */
export function boardGrid(count, vp) {
  const wide = { 4: [2, 2], 6: [3, 2], 8: [4, 2], 10: [5, 2], 12: [4, 3] }[count] || [Math.ceil(count / 2), 2];
  return kind(vp) === 'phone' ? [wide[1], wide[0]] : wide;
}

export function cardWidth(grid, vp) {
  const c = chrome(vp);
  const [cols, rows] = grid;
  const bw = vp.w - 2 * c.side - c.left - c.right - 2 * c.pad;
  const bh = vp.h - c.safeT - c.top - c.bottom - c.safeB - c.slack - 2 * c.pad;
  return Math.min((bw - (cols - 1) * c.gap) / cols, (0.8 * (bh - (rows - 1) * c.gap)) / rows, 200);
}

/** Where the drawer and each card sit. Cards are 4:5. Returns rects relative to the viewport. */
export function boardRects(grid, vp, order) {
  const c = chrome(vp);
  const [cols, rows] = grid;
  const w = Math.floor(cardWidth(grid, vp));
  const h = Math.round(w * 1.25);
  const bw = cols * w + (cols - 1) * c.gap;
  const bh = rows * h + (rows - 1) * c.gap;
  const areaX = c.side + c.left;
  const areaW = vp.w - 2 * c.side - c.left - c.right;
  const areaY = c.safeT + c.top;
  const areaH = vp.h - c.safeT - c.top - c.bottom - c.safeB;
  const x0 = Math.round(areaX + (areaW - bw) / 2);
  const y0 = Math.round(areaY + (areaH - bh) / 2);
  const slots = order.map((id, i) => ({
    id,
    x: x0 + (i % cols) * (w + c.gap),
    y: y0 + Math.floor(i / cols) * (h + c.gap),
    w,
    h,
  }));
  return { w, h, gap: c.gap, pad: c.pad, x: x0, y: y0, bw, bh, slots, area: { x: areaX, y: areaY, w: areaW, h: areaH } };
}
