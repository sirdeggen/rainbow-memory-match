// Which card a small finger meant. The gap between tiles is narrower than
// the slop in the touch kit, so a near miss still lands on the nearest tile.

import { SLOP, hits } from '../../kit/touch.js';

/**
 * `boxes` are `{ left, right, top, bottom }`. Returns the index of the
 * nearest box that contains the point, including `slop`, or -1.
 */
export function nearestIndex(boxes, x, y, slop = SLOP) {
  let best = -1;
  let bestD = Infinity;
  if (!boxes) return -1;
  for (let i = 0; i < boxes.length; i += 1) {
    const box = boxes[i];
    if (!box || !(box.right > box.left) || !(box.bottom > box.top)) continue;
    if (!hits(box, x, y, slop)) continue;
    const cx = (box.left + box.right) / 2;
    const cy = (box.top + box.bottom) / 2;
    const d = (x - cx) ** 2 + (y - cy) ** 2;
    if (d < bestD) {
      best = i;
      bestD = d;
    }
  }
  return best;
}
