// The Sorting Table: the maker mode. She lays two specimens together; a thread tightens if the pair is true and
// hangs slack if the table does not know it. Pairs become a memory drawer of her own, which she can save.
import { h, disc, placeBox, rectOf, setOn, setDisabled, widthOf } from '../ui.js';
import { makeStage, figure, topBar, makeCaption } from './common.js';
import { CHAPTERS, RIBBON, RIBBONS } from '../logic/data.js';
import { kind, chrome } from '../logic/layout.js';
import { text } from '../logic/story.js';
import { SPECIMENS, SPECIMEN_PAGES, isTrueSpecimenPair, factFor } from '../logic/pairs.js';
import { STAMPS, MAX_MINE } from '../logic/save.js';
import { cardFace } from '../art/cards.js';
import { createThread, threadSvg, stepThread, SAG_SLACK } from '../art/thread.js';
import { bindPress } from '../../../press.js';

const sp = (key) => SPECIMENS.get(key);
const clone = (s) => s.map((p) => p.slice());


/** The Sorting Table's geometry for a window (a pure function, so the test can hold it at every shape). */
export function tableGeometry(vp) {
  const K = kind(vp); const land = K === 'land'; const phone = K === 'phone'; const short = K === 'short';
  const C = chrome(vp);
  const cols = short ? 2 : land ? 3 : 2; const rows = short ? 1 : land ? 2 : 3;
  const sideR = 0;
  const lead = land ? 176 : 0; // landscape: a column of the study for Audrey, full length
  const tableX = short ? 112 : C.side + lead; const tableY = short ? 4 : C.safeT + (phone ? 100 : land ? 124 : 118);
  const shelfH = short ? 149 : phone ? 155 : land ? 168 : 190;
  const capH = short ? 86 : phone ? 92 : vp.w < 720 ? 124 : 96;
  const ctrlH = land || short ? 0 : phone ? 90 : 104;
  const tableW = short ? vp.w - 112 - 216 : vp.w - 2 * C.side - sideR - lead;
  const shelfGap = short ? 4 : phone ? 4 : 12;
  const tableH = short ? 101 : vp.h - tableY - C.safeB - capH - shelfH - ctrlH - shelfGap * 3 - 6 + (land || phone ? 0 : 12);
  const PAD = short ? 6 : 14; // felt margin round the pair spots
  const gapS = short ? 8 : phone ? 8 : 16;
  const spotW = (tableW - 2 * PAD - (cols - 1) * gapS) / cols; const spotH = (tableH - 2 * PAD - (rows - 1) * gapS) / rows;
  const midGap = short ? 6 : phone ? 12 : 22;
  let cw = Math.floor(Math.min((spotW - (short ? 12 : 20) - midGap) / 2, (spotH - (short ? 8 : 12)) / 1.25, phone ? 80 : 120));
  cw = Math.max(phone ? 60 : short ? 58 : 64, cw);
  if (short) cw = 58;
  const ch_ = Math.round(cw * 1.25);

  const scw = short ? 58 : Math.min(phone ? 60 : land ? 96 : 92, Math.floor((shelfH - (phone ? 76 : 84)) / 1.25));
  return { cols, rows, lead, tableX, tableY, shelfH, capH, ctrlH, tableW, shelfGap, tableH, PAD, gapS, spotW, spotH, midGap, cw, ch_, scw };
}

export function mount(ctx, args = {}) {
  const { vp } = ctx;
  const K = kind(vp); const land = K === 'land'; const phone = K === 'phone'; const short = K === 'short';
  const C = chrome(vp);
  const { el, ready } = makeStage(ctx, 'study');
  ctx.update((s) => { s.place = { scene: 'table', drawer: null }; });
  ctx.sound.setDrawer(1);
  topBar(ctx, el, { back: () => { ctx.speech.cancel(); ctx.go('cabinet'); } });
  let destroyed = false; const timers = new Set();
  const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); if (!destroyed) fn(); }, ms); timers.add(t); };

  let slots = clone(ctx.save.table.slots);
  const history = [];
  let selected = null;
  let tabIdx = 0; let pageIdx = 0;
  const truth = () => slots.map(([a, b]) => !!(a && b && isTrueSpecimenPair(a, b)));
  const persist = () => ctx.update((s) => { s.table.slots = clone(slots); });
  const push = () => { history.push(clone(slots)); if (history.length > 60) history.shift(); };

  if (args.load) {
    const m = ctx.save.mine.find((x) => x.id === args.load);
    if (m) { push(); slots = Array.from({ length: 6 }, (_, i) => (m.pairs[i] ? m.pairs[i].slice() : [null, null])); persist(); }
  }

  // ----------------------------------------------------------------- geometry
  // a phone on its side shows two pairs at a time, in three calm pages (one button turns them)
  let pg = 0; const onPage = (i) => !short || Math.floor(i / 2) === pg;
  const { cols, rows, lead, tableX, tableY, shelfH, capH, ctrlH, tableW, shelfGap, tableH, PAD, gapS, spotW, spotH, midGap, cw, ch_, scw } = tableGeometry(vp);
  const sideR = 0;

  const table = h('div', 'baize'); placeBox(table, tableX, tableY, tableW, tableH); el.appendChild(table);
  // each pair has its own printed plate with its number, so the felt is never an empty field
  const pads = [];
  for (let i = 0; i < 6; i += 1) {
    const pad = h('div', 'pairpad', { 'aria-hidden': 'true' });
    placeBox(pad, tableX + PAD + (i % cols) * (spotW + gapS), tableY + PAD + Math.floor(i / cols) * (spotH + gapS), spotW, spotH);
    pad.innerHTML = `<b>${i + 1}</b>`;
    if (short) { pad.style.left = `${Math.round(tableX + PAD + (i % 2) * (spotW + gapS))}px`; pad.style.top = `${Math.round(tableY + PAD)}px`; pad.dataset.pair = i; }
    el.appendChild(pad); pads.push(pad);
  }
  const recessRect = (i, j) => {
    const c = short ? i % 2 : i % cols; const r = short ? 0 : Math.floor(i / cols);
    const sx = tableX + PAD + c * (spotW + gapS); const sy = tableY + PAD + r * (spotH + gapS);
    const total = 2 * cw + midGap;
    return { x: sx + (spotW - total) / 2 + j * (cw + midGap), y: sy + (spotH - ch_) / 2, w: cw, h: ch_ };
  };
  const recesses = [];
  for (let i = 0; i < 6; i += 1) for (let j = 0; j < 2; j += 1) {
    const r = recessRect(i, j);
    const d = h('div', 'recess', { 'data-btn': `slot-${i}-${j}`, role: 'button', 'aria-label': `Pair ${i + 1}, place ${j + 1}`, tabindex: '0' });
    placeBox(d, r.x, r.y, r.w, r.h);
    el.appendChild(d); recesses.push({ i, j, el: d, r });
  }
  const threadsSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  threadsSvg.setAttribute('class', 'threads'); threadsSvg.setAttribute('width', vp.w); threadsSvg.setAttribute('height', vp.h);
  el.appendChild(threadsSvg);
  const cardsLayer = h('div', 'tcards'); el.appendChild(cardsLayer);
  const threads = new Map();

  // ----------------------------------------------------------------- controls
  const size = phone || short ? 64 : 72; const bigS = phone || short ? 64 : 84;
  const undoB = disc({ name: 'undo', glyph: 'undo', label: 'UNDO', size, repeat: true, onPress: () => undo() });
  const clearB = disc({ name: 'clear', glyph: 'clear', label: 'CLEAR', size, onPress: () => clearAll() });
  const togB = disc({ name: 'together', glyph: 'together', label: 'TOGETHER', size: bigS, toggle: true, onPress: () => { const on = !ctx.save.together; ctx.update((s) => { s.together = on; }); setOn(togB, on); ctx.sound.play('tick'); } });
  const saveB = disc({ name: 'save', glyph: 'save', label: 'SAVE', size: bigS, onPress: () => openSave() });
  const playB = disc({ name: 'play', glyph: 'play', label: 'PLAY', size: bigS, onPress: () => playBoard() });
  const ctrl = [undoB, clearB, togB, saveB, playB];
  for (const b of ctrl) el.appendChild(b);
  let pageB = null;
  const wOf = (b) => widthOf(b);
  if (short) {
    // two columns of controls to the right of the table: Undo and Clear, Together and Save, Play
    const cx = [vp.w - 8 - 52 - 104, vp.w - 8 - 52]; const ry = [4, 105, 206];
    [undoB, clearB, togB, saveB, playB].forEach((b, i) => placeBox(b, cx[i % 2] - wOf(b) / 2, ry[Math.floor(i / 2)]));
    // the sixth place turns the pages of pairs
    pageB = disc({ name: 'pairs', glyph: 'next', label: 'PAIRS 1-2', size: 64, onPress: () => { pg = (pg + 1) % 3; ctx.sound.play('page'); showPage(); render(); } });
    el.appendChild(pageB); placeBox(pageB, cx[1] - wOf(pageB) / 2, ry[2]);
  } else if (land) {
    const total = ctrl.reduce((a, b) => a + wOf(b), 0) + 4 * 14;
    let x = vp.w - C.side - total;
    for (const b of ctrl) { placeBox(b, x, C.safeT + 4); x += wOf(b) + 14; }
  } else {
    const y = vp.h - C.safeB - capH - shelfGap - ctrlH - 6;
    let row = ctrl;
    if (phone) {
      placeBox(undoB, 8 + 2 * 74, C.safeT + 4);
      row = [clearB, togB, saveB, playB];
    }
    const total = row.reduce((a, b) => a + wOf(b), 0);
    const gap = Math.max(4, (vp.w - 2 * C.side - total) / (row.length - 1));
    let x = C.side;
    for (const b of row) { placeBox(b, x, y); x += wOf(b) + gap; }
  }
  setOn(togB, ctx.save.together);
  function showPage() {
    if (!short) return;
    pads.forEach((p, i) => { p.style.display = onPage(i) ? '' : 'none'; });
    recesses.forEach((r) => { r.el.style.display = onPage(r.i) ? '' : 'none'; });
    pageB.querySelector('.plate').textContent = `PAIRS ${pg * 2 + 1}-${pg * 2 + 2}`;
    pageB.setAttribute('aria-label', `Pairs ${pg * 2 + 1} and ${pg * 2 + 2}. Turn to the next pairs.`);
  }

  // my drawers: small fronts up in the top row
  const minePanel = h('div', 'mine-row'); el.appendChild(minePanel);
  const mx = phone ? 8 + 3 * 74 + 4 : land ? 230 : 340;
  if (short) placeBox(minePanel, vp.w - 216, Math.min(306, vp.h - 72), 208, 64); else placeBox(minePanel, mx, C.safeT + 8, land ? 280 : vp.w - C.side - mx, 84);
  if (land || short) minePanel.style.justifyContent = 'flex-start';
  function drawMine() {
    minePanel.replaceChildren();
    ctx.save.mine.forEach((m) => {
      const b = h('button', 'mine', { type: 'button', 'data-btn': `mine-${m.id}`, 'aria-label': `Audrey's drawer, ${m.stamp}. Press and hold to remove.` });
      b.style.setProperty('--ribbon', RIBBON[m.ribbon]);
      b.innerHTML = `<span class="mf"><i></i><u>${stampSvg(m.stamp)}</u></span><em class="ring"></em>`;
      let t = 0; let fired = false;
      b.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); fired = false; b.classList.add('holding'); t = setTimeout(() => { fired = true; b.classList.remove('holding'); removeMine(m.id); }, 700); });
      const end = () => { clearTimeout(t); b.classList.remove('holding'); };
      b.addEventListener('pointerup', () => { end(); if (!fired) loadMine(m); });
      b.addEventListener('pointerleave', end); b.addEventListener('pointercancel', end);
      minePanel.appendChild(b);
    });
  }
  function loadMine(m) { ctx.sound.play('drawer'); push(); slots = Array.from({ length: 6 }, (_, i) => (m.pairs[i] ? m.pairs[i].slice() : [null, null])); persist(); render(); cap.say({ who: 'narrator', text: text('tablePlay') }, { speak: false }); }
  let putBack = null;
  function removeMine(id) {
    const at = ctx.save.mine.findIndex((x) => x.id === id); const gone = ctx.save.mine[at];
    if (!gone) return;
    ctx.update((s) => { s.mine = s.mine.filter((x) => x.id !== id); }); ctx.sound.play('unpin'); drawMine(); render();
    // a drawer is never lost by a slip: PUT BACK stays for a while
    clearTimeout(putBack?.t); putBack?.el.remove();
    const b = disc({ name: 'putback', glyph: 'undo', label: 'PUT BACK', size: phone ? 64 : 72, onPress: () => { clearTimeout(putBack.t); b.remove(); putBack = null; if (pageB) pageB.style.visibility = ''; ctx.update((s) => { s.mine.splice(Math.min(at, s.mine.length), 0, gone); }); ctx.sound.play('land'); drawMine(); } });
    if (short) { placeBox(b, vp.w - 8 - 52 - 52 - widthOf(b) / 2, 206); if (pageB) pageB.style.visibility = 'hidden'; } else placeBox(b, phone ? 8 : land ? 230 : 340, C.safeT + 8 + 90); b.style.zIndex = '15'; el.appendChild(b);
    putBack = { el: b, t: setTimeout(() => { b.remove(); putBack = null; if (pageB) pageB.style.visibility = ''; }, 8000) };
  }

  // ----------------------------------------------------------------- the shelf
  const shelfY = tableY + tableH + shelfGap;
  const shelf = h('div', 'shelf'); placeBox(shelf, tableX, shelfY, tableW, shelfH); el.appendChild(shelf);
  const per = short ? Math.max(3, Math.min(6, Math.floor((tableW - 140 + 8) / (scw + 8)))) : Math.max(3, Math.min(6, Math.floor(((tableW - 180) + 10) / (scw + 10)))); const sch = Math.round(scw * 1.25);
  const tabsEl = h('div', 'shelf-tabs'); shelf.appendChild(tabsEl);
  CHAPTERS.forEach((c, i) => {
    const t = h('button', 'stab', { type: 'button', 'data-btn': `stab-${c.id}`, 'aria-label': `${c.name} specimens` });
    t.style.setProperty('--ribbon', RIBBON[c.ribbon]); t.innerHTML = `<i></i><b>${c.no}</b>`;
    bindPress(t, () => { tabIdx = i; pageIdx = 0; ctx.sound.play('page'); drawShelf(); });
    tabsEl.appendChild(t);
  });
  const rack = h('div', 'rack'); shelf.appendChild(rack);
  const pv = disc({ name: 'prev', glyph: 'prev', label: 'PREV', size: phone ? 64 : 72, repeat: true, onPress: () => { pageIdx = Math.max(0, pageIdx - 1); ctx.sound.play('page'); drawShelf(); } });
  const nx = disc({ name: 'next', glyph: 'next', label: 'NEXT', size: phone ? 64 : 72, repeat: true, onPress: () => { const n = Math.ceil(SPECIMEN_PAGES[CHAPTERS[tabIdx].id].length / per); pageIdx = Math.min(n - 1, pageIdx + 1); ctx.sound.play('page'); drawShelf(); } });
  pv.classList.add('shelf-arrow', 'l'); nx.classList.add('shelf-arrow', 'r');
  shelf.append(pv, nx);

  const specEls = new Map();
  function drawShelf() {
    rack.replaceChildren(); specEls.clear();
    const list = SPECIMEN_PAGES[CHAPTERS[tabIdx].id];
    const items = list.slice(pageIdx * per, pageIdx * per + per);
    tabsEl.querySelectorAll('.stab').forEach((t, i) => t.classList.toggle('on', i === tabIdx));
    const used = placedKeys();
    items.forEach((it) => {
      const b = h('div', `spec${used.has(it.key) ? ' used' : ''}`, { 'data-btn': `spec-${it.key}`, role: 'button', tabindex: '0', 'aria-label': it.label });
      b.style.width = `${scw}px`; b.style.height = `${sch}px`; b.dataset.key = it.key;
      const cv = h('canvas'); const dpr = Math.min(devicePixelRatio || 1, 2); cv.width = Math.round(scw * dpr); cv.height = Math.round(sch * dpr); cv.style.width = '100%'; cv.style.height = '100%';
      b.appendChild(cv);
      cardFace(it, scw).then((s) => cv.getContext('2d').drawImage(s, 0, 0, cv.width, cv.height)).catch(() => {});
      rack.appendChild(b); specEls.set(it.key, b);
      pointerFor(b, () => ({ key: it.key, from: null }));
    });
    markSel();
  }
  const placedKeys = () => new Set(slots.flat().filter(Boolean));

  // ----------------------------------------------------------------- placing: drag or tap-tap
  const ghost = h('div', 'ghost'); ghost.hidden = true; ghost.style.width = `${cw}px`; ghost.style.height = `${ch_}px`; ghost.style.left = '0px'; ghost.style.top = '0px'; el.appendChild(ghost);
  function recessAt(x, y) {
    let best = null; let bd = 1e9;
    for (const r of recesses) { if (!onPage(r.i)) continue; const b = r.r; if (x > b.x - 20 && x < b.x + b.w + 20 && y > b.y - 20 && y < b.y + b.h + 20) { const d = (x - b.x - b.w / 2) ** 2 + (y - b.y - b.h / 2) ** 2; if (d < bd) { bd = d; best = r; } } }
    return best;
  }
  function pointerFor(node, info) {
    let st = null;
    node.addEventListener('pointerdown', (e) => {
      e.preventDefault(); e.stopPropagation();
      try { node.setPointerCapture(e.pointerId); } catch { /* ignore */ }
      st = { x: e.clientX, y: e.clientY, moved: false, info: info() };
    });
    node.addEventListener('pointermove', (e) => {
      if (!st) return;
      if (!st.moved && Math.hypot(e.clientX - st.x, e.clientY - st.y) > 10) {
        st.moved = true; ghost.hidden = false; ghost.replaceChildren();
        const cv = h('canvas'); const dpr = Math.min(devicePixelRatio || 1, 2); cv.width = Math.round(cw * dpr); cv.height = Math.round(ch_ * dpr); cv.style.width = '100%'; cv.style.height = '100%';
        cardFace(sp(st.info.key), cw).then((s) => cv.getContext('2d').drawImage(s, 0, 0, cv.width, cv.height)).catch(() => {});
        ghost.appendChild(cv); node.classList.add('dragging');
      }
      if (st.moved) ghost.style.transform = `translate(${e.clientX - cw / 2}px, ${e.clientY - ch_ * 0.6}px)`;
    });
    const end = (e) => {
      if (!st) return;
      const s = st; st = null; ghost.hidden = true; node.classList.remove('dragging');
      if (s.moved) { const r = recessAt(e.clientX, e.clientY); if (r) place(s.info.key, r.i, r.j, s.info.from); else if (s.info.from) removeAt(s.info.from[0], s.info.from[1]); } else tapSpec(s.info);
    };
    node.addEventListener('pointerup', end); node.addEventListener('pointercancel', end);
  }
  function tapSpec(info) {
    ctx.sound.play('tick'); ctx.speech.cancel(); ctx.speech.label(sp(info.key).label);
    if (info.from) { if (selected) { place(selected, info.from[0], info.from[1], null); return; } removeAt(info.from[0], info.from[1]); return; }
    selected = selected === info.key ? null : info.key; markSel();
  }
  function markSel() { for (const [k, n] of specEls) n.classList.toggle('sel', k === selected); recesses.forEach((r) => r.el.classList.toggle('want', !!selected && onPage(r.i) && !slots[r.i][r.j])); }
  for (const r of recesses) bindPress(r.el, () => { if (selected) place(selected, r.i, r.j, null); });

  function place(key, i, j, from) {
    if (!sp(key)) return;
    push();
    const was = slots[i][j];
    if (from) slots[from[0]][from[1]] = null;
    for (const p of slots) for (let k = 0; k < 2; k += 1) if (p[k] === key) p[k] = null;
    slots[i][j] = key;
    if (was && from && was !== key) slots[from[0]][from[1]] = was;
    selected = null;
    ctx.sound.play('land');
    persist(); render(true, i);
  }
  function removeAt(i, j) { push(); slots[i][j] = null; ctx.sound.play('whisk'); persist(); render(); }
  function undo() { if (!history.length) return; ctx.sound.play('whisk'); slots = history.pop(); persist(); render(); cap.say({ who: 'narrator', text: text('undone') }, { speak: false }); }
  function clearAll() { if (!slots.flat().some(Boolean)) return; push(); slots = Array.from({ length: 6 }, () => [null, null]); ctx.sound.play('whisk'); persist(); render(); }

  // ----------------------------------------------------------------- drawing what is placed
  const cap = makeCaption(ctx, el, { left: short ? tableX : land ? tableX : phone ? C.side : C.side + 112, right: short ? vp.w - tableX - tableW : C.side + (phone ? 0 : 150), bottom: short ? 5 : C.safeB + 6, minH: capH });
  if (short) cap.el.classList.add('short');
  cap.el.style.zIndex = '12'; cap.el.classList.add('slim');
  if (land) figure(el, 'audrey', { look: 1, pose: 'idle', height: 300, x: -2, bottom: C.safeB + 4, z: 6 });
  // (the phone has no room for her beside the controls and the caption)
  else if (!phone) figure(el, 'audrey', { look: 1, pose: 'idle', height: 112, crop: true, x: C.side - 8, bottom: C.safeB + 2, z: 6 });
  if (!phone && !short) figure(el, 'wick', { pose: 'idle', height: 100, x: vp.w - C.side - 100, bottom: C.safeB + 6, z: 1 });
  function render(judge = false, pairIdx = -1) {
    cardsLayer.replaceChildren();
    const tr = truth();
    slots.forEach((pr, i) => pr.forEach((key, j) => {
      if (!key || !onPage(i)) return;
      const r = recessRect(i, j);
      const n = h('div', `tcard${tr[i] ? ' good' : ''}`, { 'data-btn': `placed-${i}-${j}`, role: 'button', 'aria-label': `${sp(key).label}, pair ${i + 1}` });
      placeBox(n, r.x, r.y, r.w, r.h);
      const cv = h('canvas'); const dpr = Math.min(devicePixelRatio || 1, 2); cv.width = Math.round(r.w * dpr); cv.height = Math.round(r.h * dpr); cv.style.width = '100%'; cv.style.height = '100%';
      n.appendChild(cv); cardFace(sp(key), cw).then((s) => cv.getContext('2d').drawImage(s, 0, 0, cv.width, cv.height)).catch(() => {});
      cardsLayer.appendChild(n);
      pointerFor(n, () => ({ key, from: [i, j] }));
    }));
    const want = new Map();
    slots.forEach((pr, i) => { if (pr[0] && pr[1] && onPage(i)) want.set(i, tr[i]); });
    for (const i of [...threads.keys()]) if (!want.has(i)) threads.delete(i);
    for (const [i, ok] of want) {
      const a = recessRect(i, 0); const b = recessRect(i, 1);
      const pa = { x: a.x + a.w - 10, y: a.y + 9 }; const pb = { x: b.x + 10, y: b.y + 9 };
      let th = threads.get(i);
      if (!th || th.ok !== ok) { th = createThread({ a: pa, b: pb, taut: ok, color: '#B8323F' }); th.sag = SAG_SLACK; th.target = ok ? 4 : SAG_SLACK; th.ok = ok; if (!ok) th.sway = 1; threads.set(i, th); }
      th.a = pa; th.b = pb;
    }
    if (judge && pairIdx >= 0 && slots[pairIdx][0] && slots[pairIdx][1]) {
      const [a, b] = slots[pairIdx];
      if (tr[pairIdx]) { ctx.sound.join(`${a}|${b}`, 1, 2); later(() => ctx.sound.play('pin'), 120); cap.say({ who: 'narrator', text: factFor(a, b) }); } else { ctx.sound.play('slack'); cap.say({ who: 'narrator', text: text('tableUnknown') }); }
    }
    const n = tr.filter(Boolean).length;
    setDisabled(playB, n < 2); setDisabled(saveB, n < 2); setDisabled(undoB, !history.length);
    const full = ctx.save.mine.length >= MAX_MINE;
    saveB.querySelector('.plate').textContent = full ? 'FULL' : 'SAVE';
    markSel(); drawShelf(); loop();
  }
  let raf = 0; let lastT = 0;
  function loop() { if (!raf && !destroyed && !document.hidden) { lastT = 0; raf = requestAnimationFrame(frame); } }
  function frame(t) {
    raf = 0; if (destroyed) return;
    const dt = lastT ? t - lastT : 16; lastT = t; let mv = false; let s = '';
    for (const th of threads.values()) { if (stepThread(th, dt, t)) mv = true; s += threadSvg(th); }
    threadsSvg.innerHTML = s;
    if (mv && !document.hidden) raf = requestAnimationFrame(frame);
  }

  // ----------------------------------------------------------------- play and save
  function truePairs() { return slots.filter(([a, b]) => a && b && isTrueSpecimenPair(a, b)).map(([a, b]) => [a, b]); }
  function playBoard() {
    const pairs = truePairs();
    if (pairs.length < 2) { cap.say({ who: 'narrator', text: text('tableIntro') }); ctx.sound.play('slack'); return; }
    ctx.sound.play('drawer'); ctx.speech.cancel(); ctx.play = null;
    ctx.go('puzzle', { board: pairs, fresh: true, seed: 3 + pairs.length * 7 });
  }
  let panel = null; let pickStamp = STAMPS[0]; let pickRibbon = RIBBONS[0];
  function openSave() {
    if (ctx.save.mine.length >= MAX_MINE) { cap.say({ who: 'narrator', text: 'The cabinet is full.' }, { speak: false }); return; }
    if (truePairs().length < 2) { cap.say({ who: 'narrator', text: text('tableIntro') }); return; }
    ctx.sound.play('tick');
    panel?.remove();
    panel = h('div', 'savepanel'); panel.dataset.ui = '1';
    panel.innerHTML = '<div class="sp-row stamps"></div><div class="sp-row ribbons"></div><div class="sp-row act"></div>';
    const stamps = panel.querySelector('.stamps'); const rib = panel.querySelector('.ribbons'); const act = panel.querySelector('.act');
    const paint = () => { stamps.querySelectorAll('.stamp').forEach((b) => b.classList.toggle('on', b.dataset.s === pickStamp)); rib.querySelectorAll('.rib').forEach((b) => b.classList.toggle('on', b.dataset.r === pickRibbon)); };
    STAMPS.forEach((s) => { const b = h('button', 'stamp', { type: 'button', 'data-btn': `stamp-${s}`, 'aria-label': s }); b.dataset.s = s; b.innerHTML = stampSvg(s); bindPress(b, () => { pickStamp = s; ctx.sound.play('tick'); paint(); }); stamps.appendChild(b); });
    RIBBONS.forEach((r) => { const b = h('button', 'rib', { type: 'button', 'data-btn': `ribbon-${r}`, 'aria-label': `${r} ribbon` }); b.dataset.r = r; b.style.setProperty('--c', RIBBON[r]); bindPress(b, () => { pickRibbon = r; ctx.sound.play('tick'); paint(); }); rib.appendChild(b); });
    act.append(
      disc({ name: 'saveGo', glyph: 'save', label: 'SAVE', size: 84, onPress: () => doSave() }),
      disc({ name: 'saveCancel', glyph: 'x', label: 'CLOSE', size: 72, onPress: () => { panel?.remove(); panel = null; } }),
    );
    placeBox(panel, C.side, vp.h - C.safeB - capH - 12 - 250, vp.w - 2 * C.side, 250);
    el.appendChild(panel); paint();
  }
  function doSave() {
    const pairs = truePairs();
    ctx.update((s) => {
      let n = s.mine.length + 1; while (s.mine.some((m) => m.id === `m${n}`)) n += 1;
      s.mine.push({ id: `m${n}`, stamp: pickStamp, ribbon: pickRibbon, pairs });
    });
    ctx.sound.play('chime'); panel?.remove(); panel = null; drawMine(); render();
    cap.say({ who: 'narrator', text: text('tableSaved') });
  }

  drawMine(); showPage(); render();
  cap.say({ who: 'narrator', text: text('tableIntro') }, { speak: !ctx.save.table.slots.flat().some(Boolean) });
  return {
    ready,
    destroy() { destroyed = true; cancelAnimationFrame(raf); for (const t of timers) clearTimeout(t); },
    pause() { cancelAnimationFrame(raf); raf = 0; },
    resume() { loop(); },
    state() {
      return {
        table: {
          slots: clone(slots), truePairs: truePairs().length, selected,
          recesses: recesses.map((r) => ({ i: r.i, j: r.j, rect: rectOf(r.el) })),
          shelf: [...specEls].map(([k, n]) => ({ key: k, rect: rectOf(n) })),
        },
      };
    },
    next() {
      const need = [['fox', 'track-fox'], ['leaf-oak', 'tree-oak']];
      for (const [i, pr] of need.entries()) for (let j = 0; j < 2; j += 1) if (slots[i][j] !== pr[j]) {
        const key = pr[j]; const n = specEls.get(key);
        if (!n) { const ti = CHAPTERS.findIndex((c) => SPECIMEN_PAGES[c.id].some((s) => s.key === key)); const r = rectOf(tabsEl.querySelectorAll('.stab')[ti]); return { steps: [{ x: r.x, y: r.y }], why: 'show the shelf' }; }
        const r = rectOf(n); const slot = recesses.find((x) => x.i === i && x.j === j); const sr = rectOf(slot.el);
        return { steps: [{ x: r.x, y: r.y }, { x: sr.x, y: sr.y }], why: 'place a specimen' };
      }
      return null;
    },
  };
}

function stampSvg(name) {
  const P = {
    moth: 'M20 22q-14 -14 -14 2t14 8q6 8 0 12M20 22q14 -14 14 2t-14 8M20 14v26',
    shell: 'M20 34Q4 30 6 16Q20 2 34 16Q36 30 20 34zM20 34V10M12 32L8 14M28 32l4 -18',
    leaf: 'M8 32Q6 10 32 8Q34 30 12 32zM8 32L28 12',
    feather: 'M10 34Q8 14 30 6Q32 26 14 32M10 34L30 6M16 24l8 -2M14 28l10 -3',
    key: 'M14 8a6 6 0 1 0 0.01 0zM18 14l14 18M26 24l4 -4M30 28l4 -3',
    acorn: 'M10 16Q20 8 30 16L28 22Q20 36 20 36Q12 22 10 16zM20 8V4M12 14h16',
    bee: 'M20 12a6 6 0 1 0 0.01 0zM12 22h16M13 27h14M15 32h10M20 18v18M10 16q8 -8 10 0M30 16q-8 -8 -10 0',
    snail: 'M6 32h26M32 32q4 -4 0 -10M16 32a10 10 0 1 1 8 -12M16 28a5 5 0 1 1 5 -5',
  };
  return `<svg viewBox="0 0 40 40" width="36" height="36" fill="none" stroke="#F3DC8E" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"><path d="${P[name]}"/></svg>`;
}
