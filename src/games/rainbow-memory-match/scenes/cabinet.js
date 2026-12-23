// The Cabinet: six drawers (five ribbons and the Sorting Table), the garden window, the desk with the journal.
import { h, disc, placeBox, rectOf, setOn } from '../ui.js';
import { makeStage, figure, topBar } from './common.js';
import { cabinetLayout } from '../art/rooms.js';
import { gardenSvg, VISITOR_OF } from '../art/garden.js';
import { CHAPTERS, puzzlesOf, RIBBON } from '../logic/data.js';
import { kind } from '../logic/layout.js';
import { bindPress } from '../../../press.js';
import { createAtmosphere } from '../art/atmosphere.js';

export const NAMES = { ladybird: 'A ladybird.', hedgehog: 'A hedgehog.', stag: 'A stag beetle.', frog: 'A frog.', moth: 'A moth.' };

export function drawerState(save, id) {
  const ps = puzzlesOf(id);
  const done = ps.filter((p) => save.puzzles[p.id]?.done).length;
  const started = done > 0 || (save.current && save.current.puzzle.startsWith(id));
  const all = done === ps.length && !!save.returns[id];
  return all ? 'open' : (started || done) ? 'ajar' : 'shut';
}
export function firstUnfinished(save) {
  for (const c of CHAPTERS) {
    const ps = puzzlesOf(c.id);
    if (ps.some((p) => !save.puzzles[p.id]?.done) || !save.returns[c.id]) return c.id;
  }
  return null;
}
export function furthestNo(save) {
  let n = 1;
  for (const c of CHAPTERS) if (puzzlesOf(c.id).some((p) => save.puzzles[p.id]?.done) || save.returns[c.id]) n = Math.max(n, c.no);
  return n;
}

export function mount(ctx) {
  const { vp } = ctx;
  const K = kind(vp); const phone = K === 'phone'; const land = K === 'land';
  const save = ctx.save;
  const L = cabinetLayout(vp.w, vp.h, K);
  const { el, ready } = makeStage(ctx, 'cabinet');
  ctx.update((s) => { s.place = { scene: 'cabinet', drawer: null }; });
  ctx.sound.setDrawer(Math.min(5, furthestNo(save)));
  topBar(ctx, el, { back: () => ctx.go('title') });
  const atm = createAtmosphere(el, ['little', 'little', 'close', 'trees', 'change', 'last'][furthestNo(save)], vp);

  // the garden window
  const returned = Object.keys(save.returns).map((c) => VISITOR_OF[c]);
  const win = h('div', 'garden-win'); placeBox(win, L.win.x, L.win.y, L.win.w, L.win.h);
  win.innerHTML = gardenSvg(furthestNo(save), returned);
  el.appendChild(win);
  // the visitors can be touched: each does a small thing and is named
  const vis = [];
  for (const id of returned) {
    const g = win.querySelector(`.gv-${id}`);
    if (!g) continue;
    const r = g.getBoundingClientRect();
    const b = h('button', 'gv-hit', { type: 'button', 'aria-label': NAMES[id].replace('.', ''), 'data-btn': `visitor-${id}` });
    const wr = win.getBoundingClientRect();
    const s = Math.max(64, r.width + 14);
    let bx = r.left + r.width / 2 - s / 2; let by = r.top + r.height / 2 - s / 2;
    by = Math.min(by, wr.bottom - 4 - s); by = Math.max(by, wr.top + 2); bx = Math.min(Math.max(bx, wr.left + 2), wr.right - 2 - s);
    placeBox(b, bx, by, s, Math.min(s, wr.bottom - 4 - by));
    bindPress(b, () => { g.classList.remove('boing'); void g.getBoundingClientRect(); g.classList.add('boing'); ctx.sound.play('settle'); ctx.speech.say({ who: 'narrator', text: NAMES[id] }); ctx.captionText = NAMES[id]; });
    el.appendChild(b); vis.push(b);
  }
  // drawers
  const sug = firstUnfinished(save);
  const fronts = [];
  const all = [...CHAPTERS.map((c) => ({ id: c.id, no: c.no, name: c.name, ribbon: c.ribbon })), { id: 'table', no: 6, name: 'Sorting Table', ribbon: 'orange' }];
  all.forEach((c, i) => {
    const r = L.drawers[i];
    const st = c.id === 'table' ? (save.mine.length ? 'ajar' : 'shut') : drawerState(save, c.id);
    const d = h('button', `dfront ${st}`, { type: 'button', 'data-btn': `drawer-${c.id}`, 'aria-label': c.id === 'table' ? 'Sorting Table' : `Drawer ${c.no}, ${c.name}` });
    placeBox(d, r.x, r.y, r.w, r.h);
    d.style.setProperty('--ribbon', RIBBON[c.ribbon]);
    d.innerHTML = `<span class="tab-holder"><i class="enamel"></i></span><span class="dplate"><b>${c.no}</b> ${c.name.toUpperCase()}</span><span class="handle"></span>${c.id === 'table' && !phone ? '<span class="baize"></span>' : ''}`;
    bindPress(d, () => { ctx.sound.play('drawer'); if (c.id === 'table') ctx.go('table'); else ctx.go('drawer', { drawer: c.id }); });
    el.appendChild(d); fronts.push({ id: c.id, el: d, state: st });
  });
  // Wick sits on the suggested drawer, or sleeps on the desk when everything is done
  const wh = phone ? 80 : 104;
  if (sug) {
    const r = L.drawers[CHAPTERS.findIndex((c) => c.id === sug)];
    figure(el, 'wick', { pose: 'idle', height: wh, x: r.x + r.w - wh * 0.9 - 8, y: r.y - wh + 4, z: 7 });
  } else figure(el, 'wick', { pose: 'asleep', height: wh, x: vp.w * 0.62, y: L.deskY - wh + 20, z: 7 });

  // the desk
  const desk = h('div', 'desk-front'); desk.style.top = `${L.deskY - 10}px`; el.appendChild(desk);
  const crop = true;
  const ah = phone ? 100 : land ? 215 : 215;
  const ax = land ? L.cab.x + L.cab.w + 40 : phone ? 8 : vp.w * 0.06;
  figure(el, 'audrey', { pose: 'idle', height: ah, crop, x: ax, y: L.deskY + 22 - ah * 0.95, z: 4 });
  if (!phone) figure(el, 'mia', { pose: 'idle', height: ah * 0.95, crop, x: ax + ah * (land ? 0.7 : 0.8), y: L.deskY + 22 - ah * 0.9, z: 4 });
  const size = phone ? 64 : 72;
  const dy = L.deskY + (phone ? 24 : 34);
  const journal = h('button', 'journal-btn', { type: 'button', 'data-btn': 'journal', 'aria-label': 'Field journal' });
  journal.innerHTML = '<span class="book"><i></i><b></b></span><span class="plate">JOURNAL</span>';
  placeBox(journal, land ? 40 : 24, dy - 4);
  bindPress(journal, () => { ctx.sound.play('page'); ctx.go('journal'); });
  el.appendChild(journal);
  const lamp = h('div', 'lamp'); placeBox(lamp, land ? 40 + 150 : phone ? vp.w - 90 : 24 + 150, L.deskY - 54); el.appendChild(lamp);
  // toggles
  const sBtn = disc({ name: 'sound', glyph: 'bell', label: 'SOUND', size, toggle: true, onPress: () => { const n = (ctx.save.sound + 2) % 3; ctx.update((s) => { s.sound = n; }); ctx.sound.setMode(n); ctx.sound.play('tick'); paint(); } });
  const vBtn = disc({ name: 'voice', glyph: 'mouth', label: 'VOICE', size, toggle: true, onPress: () => { const on = !ctx.save.voice; ctx.update((s) => { s.voice = on; }); ctx.speech.setOn(on); ctx.sound.play('tick'); paint(); } });
  const tBtn = disc({ name: 'together', glyph: 'together', label: 'TOGETHER', size: phone ? 64 : 84, toggle: true, onPress: () => { const on = !ctx.save.together; ctx.update((s) => { s.together = on; }); ctx.sound.play('tick'); paint(); } });
  const gap = phone ? 10 : 22;
  let rx = vp.w - (phone ? 8 : 28);
  for (const b of [tBtn, vBtn, sBtn]) { const w = b === tBtn ? Math.max(phone ? 64 : 84, 102) : Math.max(size, 74); rx -= w; placeBox(b, rx, dy - 6); rx -= gap; el.appendChild(b); }
  const paint = () => { setOn(sBtn, ctx.save.sound === 2); sBtn.classList.toggle('muted', ctx.save.sound === 0); setOn(vBtn, ctx.save.voice); setOn(tBtn, ctx.save.together); };
  paint();
  if (!phone) { const gu = disc({ name: 'grownups', glyph: 'keyhole', label: 'GROWN-UPS', size, onPress: () => { ctx.sound.play('tick'); ctx.go('grownups', { from: 'cabinet' }); } }); gu.style.right = '24px'; gu.style.top = `${24 + 4}px`; el.appendChild(gu); }

  return {
    ready,
    destroy() { atm.destroy(); },
    state() {
      return { drawers: fronts.map((f) => ({ id: f.id, rect: rectOf(f.el), state: f.state })) };
    },
    next() { const f = fronts.find((x) => x.id === (sug || 'little')); const r = rectOf(f.el); return { steps: [{ x: r.x, y: r.y }], why: 'open a drawer' }; },
  };
}
