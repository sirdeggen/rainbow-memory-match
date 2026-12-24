// The Return: carry a living visitor on a leaf to a home outside. A wrong home is never a failure: the visitor
// politely does not settle, one true sentence says why, and the leaf comes back (docs/DESIGN.md 3.10).
import { h, disc, placeBox, rectOf } from '../ui.js';
import { makeStage, figure, topBar, makeCaption, lineReader } from './common.js';
import { CHAPTER, CHAPTERS, PUZZLES } from '../logic/data.js';
import { kind, chrome } from '../logic/layout.js';
import { text } from '../logic/story.js';
import { homeSvg } from '../art/homes.js';
import { visitorSvg, VISITOR_SIZE } from '../art/visitors.js';
import { createAtmosphere } from '../art/atmosphere.js';
import { bindPress } from '../../../press.js';

const ORDER = { little: [1, 0, 2], close: [0, 2, 1], trees: [1, 0, 2], change: [0, 2, 1], last: [2, 1, 0] };
const SET = { ladybird: 'settle', hedgehog: 'settle', stag: 'knock', frog: 'splash', moth: 'settle' };

export function mount(ctx, args = {}) {
  const { vp } = ctx;
  const K = kind(vp); const land = K === 'land'; const phone = K === 'phone'; const short = K === 'short';
  const C = chrome(vp);
  const id = args.drawer; const ch = CHAPTER[id]; const vis = ch.visitor;
  const { el, ready } = makeStage(ctx, id);
  const atm = createAtmosphere(el, id, vp);
  ctx.sound.setDrawer(ch.no);
  topBar(ctx, el, { back: () => { ctx.speech.cancel(); ctx.go('drawer', { drawer: id }); } });
  let destroyed = false; const timers = new Set();
  const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); if (!destroyed) fn(); }, ms); timers.add(t); };
  let finished = false; let busy = false; let selected = false; let interacted = false;

  // the three homes, in the chapter's order
  const homes = ORDER[id].map((i) => vis.homes[i]);
  // a phone on its side: three homes between the rails (141 px each at 667 wide), and short enough to stand clear of the leaf
  const hw = phone ? 114 : short ? Math.min(196, Math.floor((vp.w - 224 - 20) / 3)) : land ? 300 : Math.min(230, Math.floor((vp.w - 2 * C.side - 20) / 3)); const hh = phone ? 180 : short ? 148 : land ? 330 : Math.round(300 * hw / 230);
  const top = short ? 6 : C.safeT + (vp.w < 720 && !phone ? 114 : 100);
  const gap = short ? 10 : Math.max(10, (vp.w - 2 * C.side - 3 * hw) / 2);
  const startX = short ? 112 + (vp.w - 224 - (3 * hw + 2 * gap)) / 2 : Math.max(C.side, (vp.w - (3 * hw + 2 * gap)) / 2);
  const hEls = homes.map((hm, i) => {
    const d = h('div', 'home', { 'data-btn': `home-${hm.id}`, role: 'button', 'aria-label': hm.name, tabindex: '0' });
    placeBox(d, startX + i * (hw + gap), top, hw, hh);
    d.innerHTML = `${homeSvg(hm.id)}<span class="home-label">${hm.name}</span><i class="home-glow"></i>`;
    el.appendChild(d);
    return { hm, el: d };
  });

  // Audrey kneels at the left with the leaf; the leaf and visitor sit in front of her
  // the same figure size as in the puzzle and the drawer: full length in portrait, a bust beside the caption on the phone
  const ah = short ? 108 : land ? 280 : phone ? 104 : 250;
  const aud = short ? figure(el, 'audrey', { look: 1, pose: 'kneeling', height: ah, x: -6, y: vp.h - 96, z: 4, crop: true }) : figure(el, 'audrey', { look: 1, pose: 'kneeling', height: ah, x: phone ? -8 : land ? 14 : 8, bottom: phone ? C.safeB + 6 + 106 - 26 : C.safeB + 6, z: 4, crop: phone });
  if (land) figure(el, 'mia', { look: 1, pose: 'idle', height: ah * 0.9, x: 150, bottom: C.safeB + 6, z: 3 });
  const wk = short ? figure(el, 'wick', { pose: 'idle', height: 74, x: vp.w - 88, bottom: 6, z: 4 }) : figure(el, 'wick', { pose: 'idle', height: phone ? 80 : 120, x: vp.w - (phone ? 90 : 150), bottom: C.safeB + 10, z: 4 });
  const cap = makeCaption(ctx, el, { left: short ? 112 : phone ? 8 : land ? 330 : vp.w < 720 ? 120 : 170, right: short ? 112 : phone ? 8 : land ? 170 : vp.w < 720 ? 96 : 150, bottom: short ? 5 : C.safeB + 6, minH: short ? 86 : phone ? 106 : 96 });
  if (short) cap.el.classList.add('short');
  cap.el.style.zIndex = '8';

  const size = VISITOR_SIZE[vis.id];
  const leafW = Math.max(150, Math.round(size * (phone ? 0.9 : 1.15)));
  const leaf = h('div', 'leaf', { 'data-btn': 'leaf', role: 'button', 'aria-label': `Leaf with the ${vis.id}`, tabindex: '0' });
  leaf.style.width = `${leafW}px`; leaf.style.height = `${Math.round(leafW * 0.62)}px`;
  leaf.innerHTML = `<svg viewBox="0 0 160 100" class="leaf-art"><path d="M6 60Q40 6 150 30Q130 94 40 92Q18 90 6 60z" fill="#6B8F3A" stroke="#241F2B" stroke-width="3"/><path d="M8 62Q60 52 148 32" stroke="#2F5A2A" stroke-width="2" fill="none"/><path d="M60 56l-6 -22M90 48l-4 -26M118 40l-2 -22" stroke="#2F5A2A" stroke-width="1.600" fill="none"/></svg><span class="rider">${visitorSvg(vis.id, { pose: 'rest', width: Math.round(Math.min(size, leafW * 0.8) * (vis.id === 'hedgehog' ? 0.92 : 1)) })}</span>`;
  const home0 = short ? { x: 112 + (vp.w - 224) / 2 - leafW / 2, y: 296 - leafW * 0.62 } : { x: land ? 330 : vp.w * 0.5 - leafW / 2 - (phone ? 0 : 60), y: vp.h - C.safeB - (phone ? 100 : 96) - leafW * 0.62 - (phone ? 60 : vp.w < 720 ? 70 : 30) };
  const L = { x: home0.x, y: home0.y, vx: 0, vy: 0, tx: home0.x, ty: home0.y, dragging: false };
  leaf.style.transform = `translate(${L.x}px, ${L.y}px)`;
  leaf.style.zIndex = '7';
  el.appendChild(leaf);
  let raf = 0; let lastT = 0; let lastP = null; let speed = 0;
  const frame = (t) => {
    raf = 0; if (destroyed) return;
    const dt = lastT ? Math.min(0.033, (t - lastT) / 1000) : 0.016; lastT = t;
    const k = 90; const c = 14;
    L.vx += ((L.tx - L.x) * k - L.vx * c) * dt; L.vy += ((L.ty - L.y) * k - L.vy * c) * dt;
    L.x += L.vx * dt; L.y += L.vy * dt;
    leaf.style.transform = `translate(${L.x.toFixed(1)}px, ${L.y.toFixed(1)}px) rotate(${Math.max(-6, Math.min(6, L.vx * 0.01)).toFixed(1)}deg)`;
    const moving = L.dragging || Math.abs(L.tx - L.x) > 0.3 || Math.abs(L.ty - L.y) > 0.3 || Math.abs(L.vx) > 2 || Math.abs(L.vy) > 2;
    if (moving) raf = requestAnimationFrame(frame); else lastT = 0;
  };
  const kick = () => { if (!raf && !destroyed) raf = requestAnimationFrame(frame); };

  const centerOf = (d) => { const r = d.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, r }; };
  const homeAt = (x, y) => hEls.find((e) => { const r = e.el.getBoundingClientRect(); return x > r.left - 24 && x < r.right + 24 && y > r.top - 24 && y < r.bottom + 24; });

  function choose(e) {
    if (busy || finished) return;
    busy = true; selected = false; leaf.classList.remove('lifted');
    const target = centerOf(e.el).r;
    L.dragging = false;
    L.tx = target.left + target.width / 2 - leafW / 2; L.ty = target.top + target.height * 0.55;
    kick();
    later(() => {
      if (e.hm.right) settle(e); else decline(e);
    }, 650);
  }
  function decline(e) {
    const rider = leaf.querySelector('.rider svg');
    rider.classList.remove('shiver'); void rider.getBoundingClientRect(); rider.classList.add('shiver');
    ctx.sound.play('slack');
    cap.say(e.hm.react[0]);
    later(() => { L.tx = home0.x; L.ty = home0.y; kick(); busy = false; }, 1700);
  }
  function settle(e) {
    finished = true;
    ctx.sound.play(SET[vis.id] || 'settle');
    const rider = leaf.querySelector('.rider');
    rider.classList.add('step-off');
    e.el.classList.add('chosen');
    cap.say(e.hm.react[0]);
    wk.setPose('glad'); aud.setPose('glad');
    ctx.update((s) => { s.returns[id] = { home: e.hm.id }; s.place = { scene: 'drawer', drawer: id }; });
    later(() => cap.say(vis.settled[0]), 3200);
    later(() => { leaf.classList.add('fade'); }, 3600);
    later(() => { showNext(); }, 6200);
  }
  function showNext() {
    const all = CHAPTERS.every((c) => ctx.save.returns[c.id]) && PUZZLES.every((p) => ctx.save.puzzles[p.id]?.done);
    const n = disc({ name: 'next', glyph: 'next', label: 'NEXT', size: phone || short ? 64 : 84, onPress: () => { ctx.sound.play('tick'); if (all && !ctx.save.story.ending) ctx.go('ending'); else ctx.go('drawer', { drawer: id }); } });
    if (short) { n.style.right = '8px'; n.style.top = '6px'; } else { n.style.right = '16px'; n.style.bottom = `${C.safeB + (phone ? 120 : 110)}px`; }
    el.appendChild(n);
    nextBtn = n;
  }
  let nextBtn = null;

  // pointer: drag the leaf, or tap it and then a home
  const down = (e) => {
    if (busy || finished) return;
    interacted = true;
    e.preventDefault(); e.stopPropagation();
    try { leaf.setPointerCapture(e.pointerId); } catch { /* ignore */ }
    L.dragging = true; L.moved = false; L.sx = e.clientX; L.sy = e.clientY; L.ox = L.x; L.oy = L.y; lastP = { x: e.clientX, y: e.clientY, t: performance.now() }; speed = 0;
    ctx.speech.cancel();
  };
  const move = (e) => {
    if (!L.dragging) return;
    const dx = e.clientX - L.sx; const dy = e.clientY - L.sy;
    if (Math.hypot(dx, dy) > 8) L.moved = true;
    if (L.moved) { L.tx = L.ox + dx; L.ty = L.oy + dy; kick(); }
    const now = performance.now(); const dt = Math.max(1, now - lastP.t);
    speed = Math.hypot(e.clientX - lastP.x, e.clientY - lastP.y) / dt * 1000; lastP = { x: e.clientX, y: e.clientY, t: now };
    const rider = leaf.querySelector('.rider svg');
    rider.classList.toggle('clamp', speed > 700);
  };
  const up = (e) => {
    if (!L.dragging) return;
    L.dragging = false;
    leaf.querySelector('.rider svg').classList.remove('clamp');
    if (!L.moved) { selected = !selected; leaf.classList.toggle('lifted', selected); if (selected) cap.say(SYS_PROMPT()); return; }
    const home = homeAt(e.clientX, e.clientY);
    if (home) choose(home); else { L.tx = L.x; L.ty = L.y; kick(); }
  };
  leaf.addEventListener('pointerdown', down); leaf.addEventListener('pointermove', move); leaf.addEventListener('pointerup', up); leaf.addEventListener('pointercancel', up);
  for (const e of hEls) bindPress(e.el, () => {
  if (selected && !busy && !finished) choose(e);
  else if (!busy && !finished) { interacted = true; leaf.classList.remove('pulse'); void leaf.offsetWidth; leaf.classList.add('pulse'); cap.say(SYS_PROMPT()); }
});
  const SYS_PROMPT = () => ({ who: 'narrator', text: text('returnPrompt') });

  // the story of this moment: the visitor arrives, then the prompt
  const reader = lineReader(cap, vis.setup, () => { cap.say(SYS_PROMPT(), { speak: true }); });
  const already = ctx.save.returns[id];
  if (already) {
    // a turn of the iPad (or any resize) rebuilds the scene: a visitor who has gone home stays home
    finished = true; interacted = true;
    leaf.style.display = 'none';
    (hEls.find((e) => e.hm.id === already.home) || hEls.find((e) => e.hm.right)).el.classList.add('chosen');
    wk.setPose('glad'); aud.setPose('glad');
    cap.say(vis.settled[0], { speak: false });
    showNext();
  } else reader.start();
  const adv = () => { if (!finished && !busy && !interacted && reader.index < vis.setup.length) reader.next(); };
  cap.el.addEventListener('pointerdown', adv);
  const step = (i) => { if (!finished && !busy && !interacted && reader.index === i) reader.next(); };
  later(() => step(0), 3600);
  later(() => step(1), 7200);
  later(() => step(2), 10800);

  return {
    ready,
    busy: () => busy && !finished,
    destroy() { destroyed = true; cancelAnimationFrame(raf); for (const t of timers) clearTimeout(t); atm.destroy(); },
    state() {
      return { homes: hEls.map((e) => ({ id: e.hm.id, rect: rectOf(e.el), right: !!e.hm.right })), leaf: rectOf(leaf), returned: finished };
    },
    next() {
      if (finished) { return nextBtn ? { steps: [{ x: rectOf(nextBtn).x, y: rectOf(nextBtn).y }], why: 'on to the drawer' } : null; }
      const right = hEls.find((e) => e.hm.right); const l = rectOf(leaf); const r = rectOf(right.el);
      return { steps: [{ x: l.x, y: l.y }, { x: r.x, y: r.y }], why: 'tap the leaf, then the home' };
    },
  };
}
