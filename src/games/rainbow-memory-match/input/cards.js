// Pointer handling for the cards: tap, drag (the card lifts and a ghost follows), hold to look closer,
// and a generous slop so a near miss lands on the nearest card (docs/DESIGN.md 3.3).
import { nearestIndex } from '../hit.js';
import { SLOP } from '../../../kit/touch.js';

export const HOLD_MS = 350;
export const DRAG_PX = 10;
export const HOLD_PX = 8;

/**
 * host: the element that gets the pointer events.
 * hooks: boxes() -> [{id, left, right, top, bottom}], onTap(id), onFelt(), onDragStart(id), onDragMove(x, y, id),
 *        onDrop(fromId, toId|null), onHold(id, x, y), onHoldEnd(id).
 */
export function bindCards(host, hooks) {
  let cur = null;
  const find = (x, y) => {
    const boxes = hooks.boxes();
    const i = nearestIndex(boxes, x, y, SLOP);
    return i < 0 ? null : boxes[i].id;
  };
  const clear = () => { if (cur?.timer) clearTimeout(cur.timer); cur = null; };

  const down = (e) => {
    if (e.button > 0 || cur) return;
    if (e.target.closest?.('[data-ui]')) return;
    e.preventDefault();
    try { host.setPointerCapture(e.pointerId); } catch { /* not capturable */ }
    const id = find(e.clientX, e.clientY);
    cur = { pid: e.pointerId, id, x0: e.clientX, y0: e.clientY, drag: false, holding: false, timer: null };
    if (id && hooks.canHold?.(id)) {
      cur.timer = setTimeout(() => {
        if (!cur) return;
        cur.holding = true;
        hooks.onHold(cur.id, cur.x0, cur.y0);
      }, HOLD_MS);
    }
  };
  const move = (e) => {
    if (!cur || e.pointerId !== cur.pid) return;
    const dx = e.clientX - cur.x0; const dy = e.clientY - cur.y0;
    const d = Math.hypot(dx, dy);
    if (cur.holding) return;
    if (!cur.drag && d > HOLD_PX && cur.timer) { clearTimeout(cur.timer); cur.timer = null; }
    if (!cur.drag && cur.id && d > DRAG_PX) {
      cur.drag = true;
      hooks.onDragStart(cur.id);
    }
    if (cur.drag) hooks.onDragMove(e.clientX, e.clientY, cur.id);
  };
  const up = (e) => {
    if (!cur || e.pointerId !== cur.pid) return;
    const c = cur;
    clear();
    if (c.holding) { hooks.onHoldEnd(c.id); return; }
    if (c.drag) {
      const to = find(e.clientX, e.clientY);
      hooks.onDrop(c.id, to && to !== c.id ? to : null);
      return;
    }
    if (c.id) hooks.onTap(c.id);
    else hooks.onFelt();
  };
  const cancel = (e) => {
    if (!cur || e.pointerId !== cur.pid) return;
    const c = cur;
    clear();
    if (c.holding) hooks.onHoldEnd(c.id);
    else if (c.drag) hooks.onDrop(c.id, null);
  };
  host.addEventListener('pointerdown', down);
  host.addEventListener('pointermove', move);
  host.addEventListener('pointerup', up);
  host.addEventListener('pointercancel', cancel);
  return () => {
    clear();
    host.removeEventListener('pointerdown', down);
    host.removeEventListener('pointermove', move);
    host.removeEventListener('pointerup', up);
    host.removeEventListener('pointercancel', cancel);
  };
}
