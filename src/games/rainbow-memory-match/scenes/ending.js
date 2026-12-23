// The ending: the Great Hall at night with the windows open to the garden, the Keeper's note on the desk, a new
// brass plate on the cabinet. The game does not end; the museum is hers to visit (docs/DESIGN.md 2.6).
import { h, disc, rectOf, placeBox } from '../ui.js';
import { makeStage, figure, topBar, makeCaption, lineReader } from './common.js';
import { gardenSvg, VISITOR_OF } from '../art/garden.js';
import { STORY, CHAPTERS, RIBBON } from '../logic/data.js';
import { kind, chrome } from '../logic/layout.js';
import { createAtmosphere } from '../art/atmosphere.js';

export function mount(ctx, args = {}) {
  const { vp } = ctx;
  const K = kind(vp); const land = K === 'land'; const phone = K === 'phone'; const short = K === 'short';
  const C = chrome(vp);
  const { el, ready } = makeStage(ctx, 'night');
  const atm = createAtmosphere(el, 'last', vp);
  ctx.sound.setDrawer(5);
  topBar(ctx, el, { back: () => { ctx.speech.cancel(); ctx.go('cabinet'); } });
  // the finished cabinet, with all five drawers lit and cards peeking out of them, and the garden window beside it
  const returned = CHAPTERS.map((c) => VISITOR_OF[c.id]);
  const top = C.safeT + (phone ? 100 : 112);
  const cabR = short ? { x: 112, y: 10, w: 400, h: 150 } : land ? { x: 48, y: top + 28, w: Math.round(vp.w * 0.6), h: 270 } : phone ? { x: 8, y: top + 20, w: vp.w - 16, h: 190 } : { x: 36, y: top + 30, w: vp.w - 72, h: 270 };
  const winR = short ? { x: 536, y: 14, w: 190, h: 140 } : land ? { x: cabR.x + cabR.w + 36, y: top + 20, w: vp.w - (cabR.x + cabR.w + 36) - 40, h: 290 } : phone ? { x: 14, y: cabR.y + cabR.h + 22, w: vp.w - 28, h: Math.round((vp.w - 28) / 3.2) } : { x: 40, y: cabR.y + cabR.h + 34, w: vp.w - 80, h: Math.round((vp.w - 80) / 3.2) };
  const carcase = h('div', 'end-cab'); placeBox(carcase, cabR.x, cabR.y, cabR.w, cabR.h); el.appendChild(carcase);
  const cols = 3; const rows = 2; const gp = 12; const pd = 14;
  const dw = Math.floor((cabR.w - 2 * pd - (cols - 1) * gp) / cols); const dh = Math.floor((cabR.h - 2 * pd - (rows - 1) * gp) / rows);
  [...CHAPTERS.map((c) => RIBBON[c.ribbon]), RIBBON.orange].forEach((col, i) => {
    const d = h('div', 'dfront ajar lit end', { 'aria-hidden': 'true' });
    placeBox(d, cabR.x + pd + (i % cols) * (dw + gp), cabR.y + pd + Math.floor(i / cols) * (dh + gp), dw, dh);
    d.style.setProperty('--ribbon', col);
    d.innerHTML = '<span class="peek"><i></i><i></i><i></i></span><span class="tab-holder"><i class="enamel"></i></span><span class="handle"></span>';
    el.appendChild(d);
  });
  const gwin = h('div', 'garden-win night end-win'); placeBox(gwin, winR.x, winR.y, winR.w, winR.h);
  gwin.innerHTML = gardenSvg(5, returned, !land);
  const frame = h('div', 'end-win-frame'); placeBox(frame, winR.x - 10, winR.y - 10, winR.w + 20, winR.h + 20);
  el.append(frame, gwin);
  const ah = short ? 150 : land ? 320 : phone ? 190 : 340;
  const gy = short ? 100 : C.safeB + (phone ? 6 : 6) + (phone ? 106 : 96) + 14;
  const gx = short ? 120 : land ? 70 : phone ? 6 : 40;
  // a pool of lamplight on the floor where they sit, so the room's last picture is warm and they are in it
  const glow = h('div', 'end-glow'); placeBox(glow, Math.max(0, gx - ah * 0.5), vp.h - gy - ah * 0.62, ah * 2.4, ah * 0.9); el.appendChild(glow);
  figure(el, 'audrey', { look: 1, pose: 'seated', height: ah, x: gx, bottom: gy, z: 4 });
  figure(el, 'mia', { look: 1, pose: 'seated', height: ah * 0.94, x: gx + ah * (phone ? 0.52 : 0.62), bottom: gy, z: 4 });
  figure(el, 'wick', { pose: 'glad', height: short ? 66 : phone ? 76 : 110, x: short ? cabR.x + cabR.w - 90 : land ? cabR.x + 200 : cabR.x + cabR.w - (phone ? 80 : 130), y: short ? cabR.y - 4 : cabR.y - (phone ? 66 : 96), z: 5 });
  const note = h('div', 'keeper-note');
  note.innerHTML = '<p>Dear Audrey,</p><p>you looked closely and cared gently.</p><p>The Keeper</p>';
  if (phone) { note.style.right = '14px'; note.style.bottom = `${C.safeB + 120 + 64 + 40}px`; note.style.width = '146px'; note.style.fontSize = '16px'; note.style.padding = '10px 12px'; } else { note.style.right = `${land ? vp.w * 0.05 : 120}px`; if (!land) note.style.width = '188px'; note.style.bottom = `${land ? gy + 28 : 226}px`; if (!land) note.style.fontSize = '18px'; }
  if (short) { note.style.right = '116px'; note.style.bottom = '100px'; note.style.width = '150px'; note.style.fontSize = '15px'; note.style.padding = '8px 10px'; note.style.left = 'auto'; note.style.top = 'auto'; }
  el.appendChild(note);
  // the plate sits on the cornice, clear of the children's faces
  const plate = h('div', 'name-plate cab-plate', {}, "<span>Audrey's Drawers</span>");
  plate.style.left = `${land ? cabR.x + cabR.w - 250 : cabR.x + cabR.w / 2 - 100}px`; plate.style.top = `${cabR.y - 22}px`; plate.style.zIndex = '7'; if (phone || short) plate.style.display = 'none';
  el.appendChild(plate);
  const cap = makeCaption(ctx, el, { left: short ? 112 : phone ? 8 : 24, right: short ? 112 : phone ? 8 : land ? 340 : 24, bottom: short ? 5 : C.safeB + 6, minH: short ? 86 : phone ? 106 : 96 });
  if (short) cap.el.classList.add('short');
  cap.el.style.zIndex = '12';
  let nextBtn = null; let done = !!args.replay || false;
  const choices = h('div', 'choices'); choices.style.bottom = `${land ? C.safeB + 6 : C.safeB + (phone ? 120 : 112)}px`; choices.style.left = 'auto'; if (short) { choices.style.bottom = 'auto'; choices.style.top = '6px'; choices.style.right = '8px'; choices.style.flexDirection = 'column'; } choices.style.right = `${phone ? 8 : 24}px`; choices.style.gap = phone ? '10px' : '22px'; choices.style.display = 'none'; el.appendChild(choices);
  const lines = STORY.ending.lines;
  const showChoices = () => {
    ctx.update((s) => { s.story.ending = true; });
    nextBtn?.remove(); nextBtn = null; choices.style.display = 'flex';
    done = true;
  };
  const reader = lineReader(cap, lines, showChoices);
  nextBtn = disc({ name: 'next', glyph: 'next', label: 'NEXT', size: phone ? 64 : 84, onPress: () => adv() });
  if (short) { nextBtn.style.right = '8px'; nextBtn.style.bottom = '8px'; } else if (land) { nextBtn.style.right = '24px'; nextBtn.style.bottom = `${C.safeB + 6}px`; } else { nextBtn.style.right = '12px'; nextBtn.style.bottom = `${C.safeB + (phone ? 150 : 126)}px`; }
  el.appendChild(nextBtn);
  const adv = () => { if (done || ctx.busy) return; ctx.sound.play('page'); if (reader.index >= lines.length - 1) { showChoices(); return; } reader.next(); };
  cap.el.addEventListener('pointerdown', adv);
  choices.append(
    disc({ name: 'stay', glyph: 'stay', label: 'STAY', size: phone || short ? 64 : 84, onPress: () => { ctx.sound.play('tick'); choices.style.display = 'none'; setTimeout(() => { choices.style.display = 'flex'; }, 4000); } }),
    disc({ name: 'journal', glyph: 'journal', label: 'JOURNAL', size: phone || short ? 64 : 84, onPress: () => { ctx.sound.play('page'); ctx.go('journal', { spread: 4 }); } }),
    disc({ name: 'table', glyph: 'table', label: 'TABLE', size: phone || short ? 64 : 84, onPress: () => { ctx.sound.play('tick'); ctx.go('table'); } }),
  );
  reader.start();
  if (args.replay) { done = false; }
  ctx.update((s) => { s.story.ending = true; });
  ctx.sitting.finishedEnding = true;
  return {
    ready,
    destroy() { atm.destroy(); },
    state() { return { ending: { line: reader.index, done } }; },
    next() { const b = nextBtn || choices.querySelector('[data-btn=table]'); const r = rectOf(b); return { steps: [{ x: r.x, y: r.y }], why: 'on' }; },
  };
}
