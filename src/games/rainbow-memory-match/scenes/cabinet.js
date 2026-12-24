// The Cabinet: six drawers (five ribbons and the Sorting Table), the garden window, the desk with the journal.
import { h, disc, placeBox, rectOf, setOn, widthOf } from '../ui.js';
import { makeStage, figure, topBar } from './common.js';
import { cabinetLayout } from '../art/rooms.js';
import { gardenSvg, VISITOR_OF } from '../art/garden.js';
import { CHAPTERS, puzzlesOf, RIBBON } from '../logic/data.js';
import { kind, chrome } from '../logic/layout.js';
import { bindPress } from '../../../press.js';
import { createAtmosphere } from '../art/atmosphere.js';
import { visitorSvg } from '../art/visitors.js';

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
  const K = kind(vp); const phone = K === 'phone'; const land = K === 'land'; const short = K === 'short';
  const save = ctx.save;
  const L = cabinetLayout(vp.w, vp.h, K);
  const C = chrome(vp);
  const { el, ready } = makeStage(ctx, 'cabinet');
  ctx.update((s) => { s.place = { scene: 'cabinet', drawer: null }; });
  ctx.sound.setDrawer(Math.min(5, furthestNo(save)));
  topBar(ctx, el, { back: () => ctx.go('title') });
  const atm = createAtmosphere(el, ['little', 'little', 'close', 'trees', 'change', 'last'][furthestNo(save)], vp);

  // the garden window
  const returned = Object.keys(save.returns).map((c) => VISITOR_OF[c]);
  const win = h('div', 'garden-win'); placeBox(win, L.win.x, L.win.y, L.win.w, L.win.h);
  win.innerHTML = gardenSvg(furthestNo(save), returned, L.win.w / L.win.h > 1.8);
  // a phone on its side that is too narrow for the garden window has none (and so shows no visitors)
  if (!L.win.hidden) el.appendChild(win);
  // the visitors can be touched: each does a small thing and is named
  const vis = [];
  for (const id of L.win.hidden ? [] : returned) {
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
  const wh = phone ? 80 : short ? 66 : 104;
  if (sug) {
    const r = L.drawers[CHAPTERS.findIndex((c) => c.id === sug)];
    // never under the Back button: on the first drawer he sits further along its top
    figure(el, 'wick', { pose: 'idle', height: wh, x: Math.max(r.x + r.w - wh * 0.9 - 8, r.y < 200 ? 196 : 0), y: r.y - wh + 4, z: 7 });
  } else figure(el, 'wick', { pose: 'asleep', height: wh, x: phone ? 12 : short ? 640 : land ? vp.w * 0.62 : 190, y: phone ? L.deskY + 6 : short ? vp.h - wh - 4 : land ? L.deskY - wh + 20 : vp.h - C.safeB - 122 - 12, z: 7 });

  // the desk
  const desk = h('div', 'desk-front'); desk.style.top = `${L.deskY - 10}px`; el.appendChild(desk);
  // keepsake plates on the desk: one oval brass frame for every visitor she has taken home, with the animal engraved in it
  const domes = CHAPTERS.filter((c) => save.returns[c.id]);
  if ((land || !phone) && !short) {
    // the Keeper's blotter, quill and key fill the desk behind them
    const blot = h('div', 'blotter', { 'aria-hidden': 'true' });
    if (land) placeBox(blot, 196, L.deskY + 14, 520, vp.h - L.deskY - 14 - 24); else placeBox(blot, 12, L.deskY + 8, vp.w - 24, 0);
    if (land) {
      blot.innerHTML = `<svg viewBox="0 0 520 190" width="100%" height="100%" preserveAspectRatio="none"><rect x="2" y="2" width="516" height="186" rx="8" fill="#4A1620" stroke="#B8903A" stroke-width="3"/><rect x="10" y="10" width="500" height="170" rx="5" fill="none" stroke="#B8903A" stroke-width="1" opacity=".55"/>${[[2, 2, 1, 1], [518, 2, -1, 1], [2, 188, 1, -1], [518, 188, -1, -1]].map(([x, y, a, b]) => `<path d="M${x} ${y + b * 30}V${y}H${x + a * 30}" fill="none" stroke="#E2BF63" stroke-width="6"/>`).join('')}<g transform="translate(150 30) rotate(-4)"><path d="M0 0H210V120H0z" fill="#F1E6C6" stroke="#4A3320" stroke-width="1.6"/>${[0, 1, 2, 3, 4, 5].map((i) => `<path d="M16 ${24 + i * 15}H${150 + (i % 3) * 20}" stroke="#7a5a3a" stroke-width="1.1" opacity=".6"/>`).join('')}<circle cx="176" cy="96" r="11" fill="#8F2230" stroke="#4A1018" stroke-width="1.6"/><path d="M170 96h12M176 90v12" stroke="#E7B0B0" stroke-width="1.2"/></g><g transform="translate(404 128) rotate(-14)"><path d="M0 0L96 -16L100 -10L8 8z" fill="#F1E6C6" stroke="#4A3320" stroke-width="1.6"/><path d="M96 -16Q112 -34 120 -52Q104 -38 96 -22z" fill="#F4EEDD" stroke="#4A3320" stroke-width="1.4"/></g><g transform="translate(470 40)"><rect x="-14" y="0" width="28" height="30" rx="5" fill="#1a1620" stroke="#B8903A" stroke-width="2.4"/><rect x="-9" y="-4" width="18" height="6" fill="#2a2430" stroke="#B8903A" stroke-width="1.6"/></g><g transform="translate(60 172) rotate(-8)"><circle r="9" fill="#E2BF63" stroke="#4A3210" stroke-width="2"/><circle r="3" fill="#4A3210"/><path d="M9 0H62M50 0v10M60 0v8" stroke="#4A3210" stroke-width="7" stroke-linecap="round"/><path d="M9 0H62M50 0v10M60 0v8" stroke="#E2BF63" stroke-width="3.4" stroke-linecap="round"/></g></svg>`;
    }
    el.appendChild(blot);
  }
  if (domes.length && !phone && !short) {
    const kw = land ? 92 : 80; const gapK = land ? 10 : 12;
    const x0 = land ? 214 : vp.w - 18 - domes.length * (kw + gapK);
    const y0 = land ? L.deskY + 22 : L.deskY + 30;
    const g = h('div', 'keeps', { 'aria-hidden': 'true' }); placeBox(g, x0, y0, domes.length * (kw + gapK), kw * 1.25 + 40);
    g.style.setProperty('--kw', `${kw}px`);
    g.innerHTML = domes.map((c) => `<div class="keep"><span class="kframe"><span class="kart">${visitorSvg(c.visitor.id, { pose: 'rest', width: Math.round(kw * 0.62) })}</span></span><span class="ktag">${c.visitor.id}</span></div>`).join('');
    el.appendChild(g);
  }
  const crop = true;
  const ah = phone ? 0 : land ? 275 : 156;
  const ax = land ? vp.w - 2 * 150 - 40 : 8;
  if (short) {
    // a phone on its side: head and shoulders along the bottom edge, between the journal and the toggle
    figure(el, 'audrey', { pose: 'idle', height: 120, crop: true, x: 250, y: vp.h - 104, z: 6 });
    figure(el, 'mia', { look: -1, pose: 'idle', height: 112, crop: true, x: 370, y: vp.h - 98, z: 6 });
  } else if (!phone) {
    if (land) {
      // full length, standing in front of the desk on the floor of the room
      figure(el, 'audrey', { pose: 'idle', height: ah, x: ax, bottom: C.safeB + 2, z: 6 });
      figure(el, 'mia', { look: -1, pose: 'idle', height: ah * 0.95, x: ax + 150, bottom: C.safeB + 2, z: 6 });
    } else {
      figure(el, 'audrey', { pose: 'idle', height: ah, crop, x: ax, y: L.deskY + 4, z: 6 });
      figure(el, 'mia', { look: -1, pose: 'idle', height: ah * 0.95, crop, x: ax + ah * 0.82, y: L.deskY + 12, z: 6 });
    }
  }
  const size = phone || short ? 64 : 72;
  const dy = land ? L.deskY + 34 : phone ? L.deskY + 22 : vp.h - C.safeB - 122;
  const journal = h('button', 'journal-btn', { type: 'button', 'data-btn': 'journal', 'aria-label': 'Field journal' });
  journal.innerHTML = '<span class="book"><i></i><b></b></span><span class="plate">JOURNAL</span>';
  if (phone) placeBox(journal, vp.w - 112, C.safeT + 2); else if (short) placeBox(journal, 132, vp.h - 118); else placeBox(journal, land ? 40 : 24, dy - 4);
  bindPress(journal, () => { ctx.sound.play('page'); ctx.go('journal'); });
  el.appendChild(journal);
  if (!phone && !short) { const lamp = h('div', 'lamp'); placeBox(lamp, land ? 156 : vp.w - 90, L.deskY - 54); el.appendChild(lamp); }
  // toggles
  const sBtn = disc({ name: 'sound', glyph: 'bell', label: 'SOUND', size, toggle: true, onPress: () => { const n = (ctx.save.sound + 2) % 3; ctx.update((s) => { s.sound = n; }); ctx.sound.setMode(n); ctx.sound.play('tick'); paint(); } });
  const vBtn = disc({ name: 'voice', glyph: 'mouth', label: 'VOICE', size, toggle: true, onPress: () => { const on = !ctx.save.voice; ctx.update((s) => { s.voice = on; }); ctx.speech.setOn(on); ctx.sound.play('tick'); paint(); } });
  const tBtn = disc({ name: 'together', glyph: 'together', label: 'TOGETHER', size: phone || short ? 64 : 84, toggle: true, onPress: () => { const on = !ctx.save.together; ctx.update((s) => { s.together = on; }); ctx.sound.play('tick'); paint(); } });
  let gu = null;
  if (!phone) { gu = disc({ name: 'grownups', glyph: 'keyhole', label: 'GROWN-UPS', size, onPress: () => { ctx.sound.play('tick'); ctx.go('grownups', { from: 'cabinet' }); } }); gu.style.right = short ? '8px' : '24px'; gu.style.top = `${(short ? 6 : 24) + 4}px`; el.appendChild(gu); }
  const gap = phone ? 10 : 22;
  let rx = vp.w - (phone ? 8 : 28);
  if (land) rx = vp.w - 24 - widthOf(gu) - gap;
  if (short) {
    // right rail: Grown-ups, Sound, Voice from the top; Together sits on the desk beside the journal row
    let ry = 6 + 4 + gu.offsetHeight + 8;
    for (const b of [sBtn, vBtn]) { el.appendChild(b); placeBox(b, vp.w - 8 - C.right / 2 - widthOf(b) / 2 + 4, ry); ry += b.offsetHeight + 8; }
    // Together stands at the foot of the left rail, clear of the children
    el.appendChild(tBtn); placeBox(tBtn, Math.max(2, (112 - widthOf(tBtn)) / 2), vp.h - tBtn.offsetHeight - 6);
  } else for (const b of [tBtn, vBtn, sBtn]) { el.appendChild(b); rx -= widthOf(b); placeBox(b, rx, land ? C.safeT + 4 : dy - 6); rx -= gap; }
  const paint = () => { setOn(sBtn, ctx.save.sound === 2); sBtn.classList.toggle('muted', ctx.save.sound === 0); setOn(vBtn, ctx.save.voice); setOn(tBtn, ctx.save.together); };
  paint();

  return {
    ready,
    destroy() { atm.destroy(); },
    state() {
      return { drawers: fronts.map((f) => ({ id: f.id, rect: rectOf(f.el), state: f.state })) };
    },
    next() { const f = fronts.find((x) => x.id === (sug || 'little')); const r = rectOf(f.el); return { steps: [{ x: r.x, y: r.y }], why: 'open a drawer' }; },
  };
}
