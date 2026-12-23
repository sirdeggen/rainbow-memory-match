// The ending: the Great Hall at night with the windows open to the garden, the Keeper's note on the desk, a new
// brass plate on the cabinet. The game does not end; the museum is hers to visit (docs/DESIGN.md 2.6).
import { h, disc, rectOf, placeBox } from '../ui.js';
import { makeStage, figure, topBar, makeCaption, lineReader } from './common.js';
import { nightWindows } from '../art/rooms.js';
import { gardenSvg, VISITOR_OF } from '../art/garden.js';
import { STORY, CHAPTERS } from '../logic/data.js';
import { kind, chrome } from '../logic/layout.js';
import { createAtmosphere } from '../art/atmosphere.js';

export function mount(ctx, args = {}) {
  const { vp } = ctx;
  const K = kind(vp); const land = K === 'land'; const phone = K === 'phone';
  const C = chrome(vp);
  const { el, ready } = makeStage(ctx, 'night');
  const atm = createAtmosphere(el, 'last', vp);
  ctx.sound.setDrawer(5);
  topBar(ctx, el, { back: () => { ctx.speech.cancel(); ctx.go('cabinet'); } });
  // the garden in the open windows: every visitor, alive
  const returned = CHAPTERS.map((c) => VISITOR_OF[c.id]);
  nightWindows(vp.w, vp.h, land).forEach((w, i) => {
    const g = h('div', 'garden-win night'); placeBox(g, w.x + 4, w.y + 4, w.w - 8, w.h - 4);
    g.innerHTML = gardenSvg(5, i === 0 ? returned.slice(0, 3) : returned.slice(2), 0);
    el.appendChild(g);
  });
  const ah = land ? 260 : phone ? 170 : 280;
  const baseY = vp.h - C.safeB - 4;
  figure(el, 'audrey', { pose: 'idle', height: ah, x: land ? vp.w * 0.2 : vp.w * 0.06, bottom: C.safeB + (phone ? 100 : 106), z: 4, crop: !land });
  figure(el, 'mia', { pose: 'idle', height: ah * 0.94, x: land ? vp.w * 0.2 + ah * 0.55 : vp.w * 0.06 + ah * 0.6, bottom: C.safeB + (phone ? 100 : 106), z: 4, crop: !land });
  const wick = figure(el, 'wick', { pose: 'glad', height: phone ? 90 : 120, x: vp.w / 2 + (land ? vp.w * 0.12 : vp.w * 0.2), y: vp.h * (land ? 0.34 : 0.3), z: 5 });
  void baseY; void wick;
  const note = h('div', 'keeper-note');
  note.innerHTML = '<p>Dear Audrey,</p><p>you looked closely and cared gently.</p><p>The Keeper</p>';
  note.style.right = `${land ? vp.w * 0.05 : vp.w * 0.05}px`; note.style.bottom = `${C.safeB + (phone ? 220 : land ? 210 : 230)}px`;
  el.appendChild(note);
  const plate = h('div', 'name-plate cab-plate', {}, "<span>Audrey's Drawer</span>");
  plate.style.left = `${vp.w / 2 - 110}px`; plate.style.top = `${vp.h * (land ? 0.46 : 0.44)}px`; plate.style.zIndex = '3';
  el.appendChild(plate);
  const cap = makeCaption(ctx, el, { left: phone ? 8 : 24, right: phone ? 8 : land ? 200 : 24, bottom: C.safeB + 6, minH: phone ? 106 : 96 });
  cap.el.style.zIndex = '12';
  let nextBtn = null; let done = !!args.replay || false;
  const choices = h('div', 'choices'); choices.style.bottom = `${C.safeB + (phone ? 120 : 112)}px`; choices.style.left = 'auto'; choices.style.right = `${phone ? 8 : 24}px`; choices.style.gap = phone ? '10px' : '22px'; choices.style.display = 'none'; el.appendChild(choices);
  const lines = STORY.ending.lines;
  const showChoices = () => {
    ctx.update((s) => { s.story.ending = true; });
    nextBtn?.remove(); nextBtn = null; choices.style.display = 'flex';
    done = true;
  };
  const reader = lineReader(cap, lines, showChoices);
  nextBtn = disc({ name: 'next', glyph: 'next', label: 'NEXT', size: phone ? 64 : 84, onPress: () => adv() });
  if (land) { nextBtn.style.right = '24px'; nextBtn.style.bottom = `${C.safeB + 6}px`; } else { nextBtn.style.right = '12px'; nextBtn.style.bottom = `${C.safeB + (phone ? 120 : 126)}px`; }
  el.appendChild(nextBtn);
  const adv = () => { if (done || ctx.busy) return; ctx.sound.play('page'); if (reader.index >= lines.length - 1) { showChoices(); return; } reader.next(); };
  cap.el.addEventListener('pointerdown', adv);
  choices.append(
    disc({ name: 'stay', glyph: 'stay', label: 'STAY', size: phone ? 64 : 84, onPress: () => { ctx.sound.play('tick'); choices.style.display = 'none'; setTimeout(() => { choices.style.display = 'flex'; }, 4000); } }),
    disc({ name: 'journal', glyph: 'journal', label: 'JOURNAL', size: phone ? 64 : 84, onPress: () => { ctx.sound.play('page'); ctx.go('journal', { spread: 4 }); } }),
    disc({ name: 'table', glyph: 'table', label: 'TABLE', size: phone ? 64 : 84, onPress: () => { ctx.sound.play('tick'); ctx.go('table'); } }),
  );
  reader.start();
  if (args.replay) { done = false; }
  ctx.sitting.finishedEnding = true;
  return {
    ready,
    destroy() { atm.destroy(); },
    state() { return { ending: { line: reader.index, done } }; },
    next() { const b = nextBtn || choices.querySelector('[data-btn=table]'); const r = rectOf(b); return { steps: [{ x: r.x, y: r.y }], why: 'on' }; },
  };
}
