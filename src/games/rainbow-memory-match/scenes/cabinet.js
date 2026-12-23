// The Cabinet: six drawers (five ribbons and the Sorting Table), the garden window, the desk with the journal.
import { h, disc, placeBox, rectOf, setOn } from '../ui.js';
import { makeStage, figure, topBar } from './common.js';
import { cabinetLayout } from '../art/rooms.js';
import { gardenSvg, VISITOR_OF } from '../art/garden.js';
import { CHAPTERS, puzzlesOf, RIBBON } from '../logic/data.js';
import { kind, chrome } from '../logic/layout.js';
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
  win.innerHTML = gardenSvg(furthestNo(save), returned, L.win.w / L.win.h > 1.8);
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
    d.innerHTML = `<span class="tab-holder"><i class="enamel"></i></span><span class="dplate"><b>${c.no}</b> ${c.name.toUpperCase()}</span><span class="handle"></span>`;
    bindPress(d, () => { ctx.sound.play('drawer'); if (c.id === 'table') ctx.go('table'); else ctx.go('drawer', { drawer: c.id }); });
    el.appendChild(d); fronts.push({ id: c.id, el: d, state: st });
  });
  // Wick sits on the suggested drawer, or sleeps on the desk when everything is done
  const wh = phone ? 80 : 104;
  if (sug) {
    const r = L.drawers[CHAPTERS.findIndex((c) => c.id === sug)];
    figure(el, 'wick', { pose: 'idle', height: wh, x: r.x + r.w - wh * 0.9 - 8, y: r.y - wh + 4, z: 7 });
  } else figure(el, 'wick', { pose: 'asleep', height: wh, x: phone ? 12 : land ? vp.w * 0.62 : 18, y: phone ? L.deskY + 6 : land ? L.deskY - wh + 20 : L.deskY + 70, z: 7 });

  // the desk
  const desk = h('div', 'desk-front'); desk.style.top = `${L.deskY - 10}px`; el.appendChild(desk);
  const C = chrome(vp);
  // glass domes on the desk: one more for every visitor she has taken home, so the room grows with her
  const ICON = {
    little: '<ellipse cx="30" cy="54" rx="14" ry="4" fill="#8a5a30"/><ellipse cx="26" cy="46" rx="7" ry="9" fill="#F4EEDD" stroke="#241F2B" stroke-width="1.2"/><ellipse cx="36" cy="48" rx="6.5" ry="8" fill="#E4D8B8" stroke="#241F2B" stroke-width="1.2"/>',
    close: '<path d="M18 58q-2-16 12-18q14 0 14 14q-2 6-12 6z" fill="#E8C9A0" stroke="#241F2B" stroke-width="1.2"/><path d="M30 44q8 0 8 8t-8 4" fill="none" stroke="#8a5a30" stroke-width="1.2"/>',
    trees: '<path d="M30 60Q14 48 22 32Q36 34 38 50Z" fill="#B8742A" stroke="#241F2B" stroke-width="1.2"/><path d="M30 60Q28 46 24 36" stroke="#241F2B" stroke-width="1"/>',
    change: '<path d="M30 46Q14 30 14 46Q18 58 30 52Z M30 46Q46 30 46 46Q42 58 30 52Z" fill="#E8903A" stroke="#241F2B" stroke-width="1.2"/><path d="M30 40V58" stroke="#241F2B" stroke-width="2"/>',
    last: '<path d="M30 50Q12 38 14 52Q22 60 30 54Z M30 50Q48 38 46 52Q38 60 30 54Z" fill="#CDBB96" stroke="#241F2B" stroke-width="1.2"/><path d="M30 42V58" stroke="#241F2B" stroke-width="2.4"/>',
  };
  const domes = CHAPTERS.filter((c) => save.returns[c.id]);
  if (domes.length && !phone) {
    const dw = land ? 70 : 52; const x0 = land ? 190 : vp.w - 18 - domes.length * (dw + 6);
    const y0 = land ? L.deskY + 30 : L.deskY + 30;
    const g = h('div', 'domes', { 'aria-hidden': 'true' }); placeBox(g, x0, y0, domes.length * (dw + 6), dw * 1.2);
    g.innerHTML = domes.map((c) => `<svg viewBox="0 0 60 72" width="${dw}" height="${Math.round(dw * 1.2)}"><ellipse cx="30" cy="64" rx="26" ry="6" fill="#B8903A" stroke="#4A3210" stroke-width="1.5"/><path d="M6 62Q4 12 30 8Q56 12 54 62Z" fill="rgba(210,235,240,.16)" stroke="rgba(235,248,250,.7)" stroke-width="1.6"/><path d="M14 52Q13 24 26 16" stroke="#fff" stroke-opacity=".6" stroke-width="2.4" fill="none" stroke-linecap="round"/><circle cx="30" cy="6" r="3" fill="#E2BF63" stroke="#4A3210"/>${ICON[c.id]}</svg>`).join('');
    el.appendChild(g);
  }
  const crop = true;
  const ah = phone ? 0 : land ? 190 : 172;
  const ax = land ? Math.min(L.cab.x + L.cab.w + 40, vp.w - ah * 1.64 - 8) : vp.w * 0.2;
  if (!phone) {
    figure(el, 'audrey', { pose: 'idle', height: ah, crop, x: ax, y: land ? L.deskY + 22 - ah * 0.95 : L.deskY + 4, z: land ? 4 : 6 });
    figure(el, 'mia', { pose: 'idle', height: ah * 0.95, crop, x: ax + ah * (land ? 0.7 : 0.82), y: land ? L.deskY + 22 - ah * 0.9 : L.deskY + 12, z: land ? 4 : 6 });
  }
  const size = phone ? 64 : 72;
  const dy = land ? L.deskY + 34 : phone ? L.deskY + 22 : vp.h - C.safeB - 122;
  const journal = h('button', 'journal-btn', { type: 'button', 'data-btn': 'journal', 'aria-label': 'Field journal' });
  journal.innerHTML = '<span class="book"><i></i><b></b></span><span class="plate">JOURNAL</span>';
  if (phone) placeBox(journal, vp.w - 112, C.safeT + 2); else placeBox(journal, land ? 40 : 24, dy - 4);
  bindPress(journal, () => { ctx.sound.play('page'); ctx.go('journal'); });
  el.appendChild(journal);
  if (!phone) { const lamp = h('div', 'lamp'); placeBox(lamp, land ? 40 + 150 : vp.w - 90, L.deskY - 54); el.appendChild(lamp); }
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
