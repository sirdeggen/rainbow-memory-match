// The opening: four illustrated beats, each reads its lines one by one. Skippable; never forced twice.
import { h, disc, placeBox } from '../ui.js';
import { makeStage, figure, makeCaption, lineReader } from './common.js';
import { STORY } from '../logic/data.js';
import { kind } from '../logic/layout.js';

const ROOM = { street: 'street', hall: 'hallmess', letter: 'letter', wick: 'rafters' };

export function mount(ctx, args = {}) {
  const { vp } = ctx;
  const K = kind(vp); const land = K === 'land'; const phone = K === 'phone';
  const beats = STORY.opening;
  let bi = args.beat || 0;
  let layer = null; let reader = null; let destroyed = false;
  const host = h('div', 'opening'); ctx.stage.appendChild(host);
  const safeB = phone ? 34 : 20;
  let caption = null; let nextBtn = null;
  const sizeBtn = phone ? 64 : 72;

  const finish = () => {
    ctx.update((s) => { s.story.opening = true; s.place = { scene: 'cabinet', drawer: null }; });
    ctx.go('cabinet');
  };
  const skip = disc({ name: 'skip', glyph: 'skip', label: 'SKIP', size: sizeBtn, onPress: () => { ctx.sound.play('tick'); finish(); } });
  skip.style.right = `${phone ? 8 : 24}px`; skip.style.top = `${(phone ? 47 : 24) + 4}px`;
  const homeBtn = disc({ name: 'home', glyph: 'home', label: 'HOME', size: sizeBtn, onPress: () => { ctx.sound.play('tick'); ctx.speech.cancel(); ctx.onHome(); } });
  placeBox(homeBtn, phone ? 8 : 24, (phone ? 47 : 24) + 4);

  let readyP = Promise.resolve();
  function showBeat() {
    layer?.remove();
    const b = beats[bi];
    const st = makeStage({ ...ctx, stage: host }, ROOM[b.id] || 'little');
    layer = st.el; readyP = st.ready;
    const el = layer;
    const girl = (w, pose, hh, x, bottom, flip = false) => figure(el, w, { pose, height: hh, x, bottom, flip, z: 3 });
    const base = safeB + (phone ? 120 : 112);
    if (b.id === 'street') {
      girl('audrey', 'idle', land ? 260 : phone ? 200 : 270, land ? vp.w * 0.34 : vp.w * 0.14, base + 4);
      girl('mia', 'idle', land ? 240 : phone ? 186 : 250, land ? vp.w * 0.34 + 190 : vp.w * 0.14 + 190, base + 4);
    } else if (b.id === 'hall') {
      girl('audrey', 'thinking', land ? 280 : phone ? 210 : 290, land ? vp.w * 0.08 : vp.w * 0.06, base);
      girl('mia', 'pointing', land ? 280 : phone ? 210 : 290, land ? vp.w * 0.08 + 190 : vp.w * 0.06 + 200, base);
    } else if (b.id === 'letter') {
      girl('audrey', 'pointing', 520, -310, -60);
      const letter = h('div', 'letter');
      letter.innerHTML = b.lines.map((l, i) => `<p data-i="${i}">${l.text}</p>`).join('');
      el.appendChild(letter);
    } else {
      girl('audrey', 'looking', land ? 270 : phone ? 200 : 280, land ? vp.w * 0.07 : vp.w * 0.05, base);
      girl('mia', 'thinking', land ? 250 : phone ? 190 : 260, land ? vp.w * 0.07 + 180 : vp.w * 0.05 + 190, base);
      const w = figure(el, 'wick', { pose: 'idle', height: land ? 170 : 150, x: land ? vp.w * 0.7 : vp.w * 0.4, y: (land ? vp.h * 0.3 : vp.h * 0.22) - (land ? 170 : 150) + 20, z: 3 });
      setTimeout(() => !destroyed && w.setPose('thinking'), 1500);
    }
    // controls and caption are re-made per beat so they sit above the picture
    caption = makeCaption(ctx, el, { left: phone ? 8 : 24, right: phone ? 8 : (land ? 200 : 24), bottom: safeB + (phone ? 6 : 10), minH: phone ? 106 : 96 });
    caption.el.style.zIndex = '8';
    nextBtn = disc({ name: 'next', glyph: 'next', label: 'NEXT', size: phone ? 64 : 84, onPress: () => advance() });
    if (land) { nextBtn.style.right = '24px'; nextBtn.style.bottom = `${safeB + 6}px`; } else { nextBtn.style.right = '12px'; nextBtn.style.bottom = `${safeB + (phone ? 120 : 126)}px`; }
    el.appendChild(nextBtn);
    el.append(skip, homeBtn);
    caption.el.addEventListener('pointerdown', () => { if (!destroyed) advance(); });
    reader = lineReader(caption, b.lines, () => {});
    reader.start();
    if (b.id === 'letter') lightLine();
  }
  function lightLine() {
    const ps = layer.querySelectorAll('.letter p');
    ps.forEach((p, i) => p.classList.toggle('lit', i <= reader.index));
  }
  function advance() {
    if (destroyed || ctx.busy) return;
    ctx.sound.play('page');
    if (reader.index < beats[bi].lines.length - 1) { reader.next(); if (beats[bi].id === 'letter') lightLine(); return; }
    if (bi >= beats.length - 1) { finish(); return; }
    bi += 1; ctx.sceneArgs = { beat: bi };
    showBeat();
  }
  showBeat();
  return {
    ready: readyP,
    destroy() { destroyed = true; },
    state() { return { opening: { beat: bi } }; },
    next() { const b = nextBtn?.getBoundingClientRect(); return b ? { steps: [{ x: b.left + b.width / 2, y: b.top + 40 }], why: 'next line' } : null; },
  };
}
