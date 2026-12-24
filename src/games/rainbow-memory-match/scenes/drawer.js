// A drawer: its first-time intro, then the drawer from above: puzzle sheets, the visitor's jar, and three equal choices.
import { h, disc, placeBox, rectOf } from '../ui.js';
import { makeStage, figure, topBar, makeCaption, lineReader } from './common.js';
import { CHAPTER, RIBBON, STORY, puzzlesOf, expandSets, setKey } from '../logic/data.js';
import { kind, chrome } from '../logic/layout.js';
import { text, nextChapter, SYSTEM } from '../logic/story.js';
import { cardFace, cardBack } from '../art/cards.js';
import { visitorSvg } from '../art/visitors.js';
import { bindPress } from '../../../press.js';
import { createAtmosphere } from '../art/atmosphere.js';

const placeName = (home) => ({ rosebush: 'the rose bush', leafpile: 'the leaf pile', logpile: 'the log pile', pondedge: "the pond's edge", honeysuckle: 'the honeysuckle' }[home] || home);

export function mount(ctx, args = {}) {
  const { vp } = ctx;
  const K = kind(vp); const phone = K === 'phone'; const short = K === 'short'; const land = K === 'land' || short; // a phone on its side lays its sheets in a row like a tablet does, in less room
  const id = args.drawer;
  const ch = CHAPTER[id];
  const C = chrome(vp);
  const { el, ready } = makeStage(ctx, id);
  ctx.update((s) => { s.place = { scene: 'drawer', drawer: id }; s.current = s.current && s.current.puzzle.startsWith(id) ? s.current : s.current; });
  ctx.sound.setDrawer(ch.no);
  const atm = createAtmosphere(el, id, vp);
  const ribbon = RIBBON[ch.ribbon];
  const puzzles = puzzlesOf(id);
  const bar = topBar(ctx, el, { back: () => { ctx.speech.cancel(); if (viewer) { closeViewer(); return; } ctx.go('cabinet'); } });
  let destroyed = false;
  const timers = new Set();
  const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); if (!destroyed) fn(); }, ms); timers.add(t); };
  const safeB = C.safeB;
  const sideW = 104; // the rails of a phone on its side
  let interior = null; let sheets = []; let jarEl = null; let viewer = null; let caption = null; let introReader = null; let nextBtn = null;
  const sbtn = phone || short ? 64 : 84;

  let sheetW = phone ? 120 : 150; let sheetH = phone ? 150 : 190;

  function plateTitle() {
    if (phone || short) return;
    const plate = h('div', 'name-plate big', {}, `<span>${ch.drawer.toUpperCase()}</span>`);
    plate.style.left = `${C.side + 72 * 2 + 18 * 2 + 12}px`; plate.style.top = `${C.safeT + 22}px`;
    el.appendChild(plate);
    // a long name on a narrow window: the lettering closes up (never under 15.5 px) so the plate ends before the Skip disc
    const span = plate.firstChild; const avail = vp.w - (C.side + 72 * 2 + 18 * 2 + 12) - 108 - 36; let fs = 18;
    while (span.scrollWidth > avail && fs > 15.5) { fs -= 0.5; span.style.fontSize = `${fs}px`; if (span.scrollWidth > avail) span.style.letterSpacing = '0.05em'; }
  }

  // ------------------------------------------------------------------ intro
  function intro() {
    const ah = short ? 200 : land ? 270 : phone ? 190 : 290;
    const stand = short ? 98 : safeB + (phone ? 106 : 96) + 22; // feet on the floor above the caption plate, not behind it
    figure(el, 'audrey', { look: 1, pose: 'idle', height: ah, x: short ? 130 : land ? vp.w * 0.1 : 10, bottom: stand, z: 3 });
    figure(el, 'mia', { look: -1, pose: 'idle', height: ah * 0.94, x: short ? 130 + 150 : land ? vp.w * 0.1 + ah * 0.55 : 10 + ah * 0.6, bottom: stand, z: 3 });
    const wkh = phone ? 90 : short ? 100 : 120; const wkx = vp.w - (phone ? 100 : short ? 230 : 180); const wky = short ? 110 : land ? vp.h * 0.3 : vp.h * 0.22;
    // a brass perch bracket under his feet: he never floats
    const bar = h('div', 'perch-bar'); bar.style.left = `${Math.round(wkx - 6)}px`; bar.style.top = `${Math.round(wky + wkh * 0.93)}px`; bar.style.width = `${Math.round(wkh * 0.8 + 12)}px`; el.appendChild(bar);
    figure(el, 'wick', { pose: ch.no === 5 ? 'hooting' : 'idle', height: wkh, x: wkx, y: wky, z: 3 });
    plateTitle();
    caption = makeCaption(ctx, el, { left: short ? 112 : phone ? 8 : 24, right: short ? 112 : phone ? 8 : land ? 200 : 24, bottom: short ? 5 : safeB + (phone ? 6 : 10), minH: short ? 86 : phone ? 106 : 96 });
    if (short) caption.el.classList.add('short');
    nextBtn = disc({ name: 'next', glyph: 'next', label: 'NEXT', size: sbtn, onPress: () => advance() });
    if (short) { nextBtn.style.right = '8px'; nextBtn.style.bottom = '8px'; } else if (land) { nextBtn.style.right = '24px'; nextBtn.style.bottom = `${safeB + 6}px`; } else { nextBtn.style.right = '12px'; nextBtn.style.bottom = `${safeB + (phone ? 120 : 126)}px`; }
    const skip = disc({ name: 'skip', glyph: 'skip', label: 'SKIP', size: phone || short ? 64 : 72, onPress: () => { ctx.sound.play('tick'); endIntro(); } });
    skip.style.right = `${phone || short ? 8 : 24}px`; skip.style.top = `${C.safeT + 4}px`;
    el.append(nextBtn, skip);
    caption.el.style.zIndex = '8';
    caption.el.addEventListener('pointerdown', () => advance());
    introReader = lineReader(caption, ch.intro, endIntro);
    introReader.start();
  }
  function advance() { if (ctx.busy || !introReader) return; ctx.sound.play('page'); introReader.next(); }
  function endIntro() {
    if (destroyed) return;
    ctx.update((s) => { if (!s.story.intros.includes(id)) s.story.intros.push(id); });
    ctx.speech.cancel();
    ctx.go('drawer', { drawer: id, skipIntro: true }, { instant: false });
  }

  // ------------------------------------------------------------------ interior
  function layoutInterior() {
    if (short) return { x: 112, y: 6, w: vp.w - 224, h: 284 };
    const top = C.safeT + C.top - 4;
    // portrait and phone: the interior ends above Audrey's head and the caption, so nothing is covered
    const bottom = phone ? 298 : land ? safeB + 84 + 40 + 20 + 84 : safeB + 4 + 230 + 8;
    const x = C.side + (land ? 20 : 0); const w = vp.w - 2 * x;
    return { x, y: top, w, h: vp.h - top - bottom - (phone ? 0 : 0) };
  }

  function interiorScene() {
    const save = ctx.save;
    plateTitle();
    const I = layoutInterior();
    interior = h('div', 'interior'); placeBox(interior, I.x, I.y, I.w, I.h); interior.style.setProperty('--ribbon', ribbon);
    interior.innerHTML = '<div class="felt"></div><div class="rim-stripe"></div>';
    el.appendChild(interior);
    const pad = short ? 12 : phone ? 30 : 26;
    // jar on the right (landscape) or below (portrait, phone)
    const jarS = phone ? 118 : short ? 104 : land ? 200 : 150;
    const jarInGrid = !land && puzzles.length % 2 === 1;
    { const avail = land ? I.h - 2 * pad - 20 : (I.h - 2 * pad - (jarInGrid ? 0 : jarS) - 30) / Math.ceil((puzzles.length + (jarInGrid ? 1 : 0)) / 2); sheetH = Math.round(Math.min(land ? 320 : phone ? 170 : 300, avail)); sheetW = Math.round(sheetH * 0.79); const nn = puzzles.length; const colsN = land ? nn : 2; const fitW = Math.floor(((land ? I.w - 2 * pad - jarS - 20 : I.w - 2 * pad) - (colsN + 1) * (short ? 6 : 12)) / colsN); if (sheetW > fitW) { sheetW = fitW; sheetH = Math.round(sheetW / 0.79); } }
    const sheetsArea = land ? { x: I.x + pad, y: I.y + pad, w: I.w - 2 * pad - jarS - 20, h: I.h - 2 * pad } : { x: I.x + pad, y: I.y + pad, w: I.w - 2 * pad, h: I.h - 2 * pad - (jarInGrid ? 0 : jarS + 10) };
    const n = puzzles.length;
    const cols = land ? n : 2; const rows = Math.ceil(n / cols);
    const gx = Math.max(short ? 6 : 10, (sheetsArea.w - cols * sheetW) / (cols + 1)); const gy = Math.max(10, (sheetsArea.h - rows * sheetH) / (rows + 1));
    const done = puzzles.filter((p) => save.puzzles[p.id]?.done);
    const next = puzzles.find((p) => !save.puzzles[p.id]?.done);
    puzzles.forEach((p, i) => {
      const c = i % cols; const r = Math.floor(i / cols);
      const solved = !!save.puzzles[p.id]?.done;
      const b = h('button', `sheet${solved ? ' solved' : ''}${next && next.id === p.id ? ' next' : ''}`, { type: 'button', 'data-btn': `sheet-${p.id}`, 'aria-label': `${p.title}${solved ? ', solved' : ''}` });
      placeBox(b, sheetsArea.x + gx + c * (sheetW + gx), sheetsArea.y + gy + r * (sheetH + gy), sheetW, sheetH);
      if (solved) {
        b.innerHTML = `<span class="velvet"></span><span class="minis"></span><span class="stitle">${p.title}</span>`;
        fillMinis(b.querySelector('.minis'), p);
      } else {
        b.innerHTML = `<span class="folder"><span class="stack"></span><i class="count">${p.cards.length}</i></span><span class="stitle">${p.title}</span>`;
        stackBacks(b.querySelector('.stack'), p);
      }
      bindPress(b, () => { ctx.sound.play('page'); if (solved) openViewer(p); else startPuzzle(p); });
      el.appendChild(b);
      sheets.push({ id: p.id, el: b, solved });
    });
    // the jar
    const returned = save.returns[id];
    const ready2 = done.length === puzzles.length;
    jarEl = h('button', `jar${ready2 && !returned ? ' lit' : ''}${returned ? ' empty' : ''}`, { type: 'button', 'data-btn': 'jar', 'aria-label': returned ? `The ${ch.visitor.id} went home` : `A living visitor, a ${ch.visitor.id}` });
    const lastCell = jarInGrid ? { x: sheetsArea.x + gx + (sheetW + gx), y: sheetsArea.y + gy + Math.floor(n / cols) * (sheetH + gy) } : null;
    const jx = land ? I.x + I.w - pad - jarS : lastCell ? lastCell.x + (sheetW - jarS) / 2 : I.x + (I.w - jarS) / 2;
    const jy = land ? I.y + (I.h - jarS) / 2 : lastCell ? lastCell.y + (sheetH - jarS) / 2 : I.y + I.h - pad - jarS;
    placeBox(jarEl, jx, jy, jarS, jarS);
    jarEl.innerHTML = returned
      ? `<span class="dish"></span><span class="leaf-sm"></span><span class="pencil">returned to ${placeName(returned.home)}</span>`
      : `<span class="dish"></span><span class="creature">${visitorSvg(ch.visitor.id, { pose: 'rest', width: Math.round(jarS * 0.62) })}</span><span class="glass"></span>`;
    bindPress(jarEl, () => {
      if (returned) { ctx.sound.play('settle'); caption.el.style.display = ''; caption.say(ch.visitor.settled[0]); return; }
      if (!ready2) { jarEl.classList.remove('wobble'); void jarEl.offsetWidth; jarEl.classList.add('wobble'); ctx.sound.play('knock'); return; }
      ctx.sound.play('drawer'); ctx.go('return', { drawer: id });
    });
    el.appendChild(jarEl);
    if (land && !short) {
      // the rest of the vignette on the felt: a brass magnifier, tweezers and a ribbon-tied tag
      const vg = h('div', 'vignette', { 'aria-hidden': 'true' });
      placeBox(vg, jx - 6, I.y + 14, jarS + 12, I.h - 28);
      vg.innerHTML = `<svg viewBox="0 0 212 340" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
        <g transform="translate(112 52) rotate(-24)"><circle r="34" fill="rgba(210,232,240,.16)" stroke="#B8903A" stroke-width="7"/><circle r="34" fill="none" stroke="#4A3210" stroke-width="1.5"/><path d="M-18 -14a22 22 0 0 1 16-12" stroke="#fff" stroke-opacity=".55" stroke-width="3" fill="none" stroke-linecap="round"/><rect x="-5" y="38" width="10" height="64" rx="4" fill="#5E2A17" stroke="#2a1409" stroke-width="1.5"/><rect x="-6.5" y="36" width="13" height="8" rx="2" fill="#C79F45"/></g>
        <g transform="translate(26 296) rotate(-8)"><path d="M0 0L150 -10M0 8L150 4" stroke="#C9CDD2" stroke-width="5" stroke-linecap="round"/><path d="M0 0L-4 8" stroke="#8e939a" stroke-width="5"/></g>
        <g transform="translate(152 262) rotate(10)"><path d="M0 0h42v58H0z" fill="#F1E6C6" stroke="#4A3320" stroke-width="1.5"/><rect x="0" y="0" width="42" height="9" fill="${ribbon}"/><path d="M8 24h26M8 34h20M8 44h24" stroke="#4A3320" stroke-width="1.4" opacity=".6"/><circle cx="21" cy="-6" r="4" fill="none" stroke="#B8903A" stroke-width="2"/></g></svg>`;
      el.appendChild(vg);
    }

    // what this visit says (worked out first: the pause decides the REST button, Wick's pose and the dimming)
    const complete = done.length === puzzles.length && !!returned;
    const lines = [];
    if (complete && !save.story.rests.includes(id)) {
      ctx.update((s) => { s.story.rests.push(id); });
      lines.push(...ch.rest);
      ctx.sitting.finished += 1;
      if (ctx.sitting.finished === 3 && !ctx.sitting.paused) { ctx.sitting.paused = true; lines.push(...STORY.pause); }
    } else if (ready2 && !returned && !ctx.sitting.said?.[id]) {
      ctx.sitting.said = { ...(ctx.sitting.said || {}), [id]: true };
      lines.push(SYSTEM.drawerDone[0], SYSTEM.drawerDone[1]);
    }
    const waiting = ready2 && !returned;

    // figures and Wick
    const ah = short ? 104 : land ? 290 : phone ? 112 : 230;
    const apose = done.length === puzzles.length ? (returned ? 'glad' : 'pointing') : done.length ? 'thinking' : 'looking';
    if (short) figure(el, 'audrey', { look: 1, pose: apose, height: ah, crop: true, x: 118, y: vp.h - 84, z: 4 });
    else figure(el, 'audrey', { look: 1, pose: apose, height: ah, crop: phone, x: land ? 8 : phone ? -20 : 6, bottom: safeB + 4, z: 4 });
    if (short) { if (ctx.save.together) figure(el, 'mia', { look: -1, pose: 'idle', height: ah * 0.95, crop: true, x: 240, y: vp.h - 80, z: 4 }); } else if (ctx.save.together) figure(el, 'mia', { look: -1, pose: 'idle', height: ah * 0.95, crop: phone, x: land ? vp.w - ah * 0.6 : phone ? vp.w - ah * 0.8 : vp.w - ah * 0.65, bottom: safeB + 4, z: 4 });
    const wh = phone ? 70 : short ? 56 : 100;
    figure(el, 'wick', { pose: ctx.sitting.paused && complete ? 'asleep' : complete ? 'glad' : waiting ? 'pointing' : 'idle', height: wh, x: land ? I.x + I.w - wh * 0.8 - 4 : vp.w - wh - 12, y: short ? I.y + 4 : I.y - wh + 14, z: 7 });
    if (complete) interior.classList.add('glow');

    // the three equal choices
    const row = h('div', 'choices'); el.appendChild(row);
    const stay = disc({ name: 'stay', glyph: 'stay', label: 'STAY', size: sbtn, onPress: () => { ctx.sound.play('tick'); openViewer(null); } });
    const nd = disc({ name: 'nextDrawer', glyph: 'nextdrawer', label: phone || short ? 'NEXT' : 'NEXT DRAWER', size: sbtn, onPress: () => { ctx.sound.play('drawer'); ctx.go('drawer', { drawer: nextChapter(id) }); } });
    const tb = disc({ name: 'table', glyph: 'table', label: 'TABLE', size: sbtn, onPress: () => { ctx.sound.play('tick'); ctx.go('table'); } });
    row.append(stay, nd, tb);
    if (ctx.sitting.paused) {
      const rest = disc({ name: 'rest', glyph: 'moon', label: 'REST', size: phone || short ? 64 : 72, onPress: () => { ctx.sound.play('lamp'); ctx.go('title'); } });
      if (short) { placeBox(rest, 8, 214); el.appendChild(rest); } else row.appendChild(rest);
    }
    row.style.bottom = `${safeB + 6}px`;
    if (short) { row.style.bottom = 'auto'; row.style.top = '6px'; row.style.left = 'auto'; row.style.right = '8px'; row.style.flexDirection = 'column'; row.style.gap = '8px'; row.style.width = `${sideW - 8}px`; row.style.alignItems = 'center'; }
    else if (phone) { row.style.left = '124px'; row.style.right = '4px'; row.style.gap = '10px'; }
    else if (!land) { row.style.left = '150px'; row.style.right = ctx.save.together ? '150px' : '12px'; row.style.gap = '22px'; }
    // caption
    caption = makeCaption(ctx, el, { left: short ? 112 : land ? 250 : phone ? 8 : 150, right: short ? 112 : land ? 250 : phone ? 8 : ctx.save.together ? 150 : 12, bottom: short ? 5 : phone ? 156 : safeB + 6 + 84 + 34 + 10, minH: short ? 86 : phone ? 78 : 70 });
    if (short) caption.el.classList.add('short');
    caption.el.classList.add('slim'); caption.el.style.zIndex = '6';
    caption.el.style.display = 'none';

    if (lines.length) say(lines);
    if (ctx.sitting.paused && complete) { interior.classList.add('dimmed'); }
  }
  function say(lines) {
    caption.el.style.display = '';
    let i = 0;
    const go1 = () => { caption.say(lines[i]); i += 1; if (i < lines.length) later(go1, Math.max(2600, lines[i - 1].text.length * 90)); };
    go1();
  }

  function startPuzzle(p) {
    ctx.speech.cancel();
    ctx.play = null;
    ctx.go('puzzle', { puzzleId: p.id, fresh: true });
  }

  /** A fan of card backs in the drawer's ribbon colour: the sheet shows what lies inside it. */
  function stackBacks(host, p) {
    const w = Math.round(sheetW * 0.52); const dpr = Math.min(devicePixelRatio || 1, 2);
    [-9, 3, 12].forEach((rot, i) => {
      const cv = h('canvas', 'sb'); cv.width = Math.round(w * dpr); cv.height = Math.round(w * 1.25 * dpr);
      cv.style.width = `${w}px`; cv.style.height = `${Math.round(w * 1.25)}px`; cv.style.setProperty('--rot', `${rot}deg`); cv.style.setProperty('--dx', `${(i - 1) * 9}px`);
      try { cv.getContext('2d').drawImage(cardBack(w, ribbon, dpr), 0, 0); } catch { /* the sheet still opens */ }
      host.appendChild(cv);
    });
  }

  async function fillMinis(host, p) {
    const found = ctx.save.puzzles[p.id]?.found || p.solution;
    const all = found.flat();
    const room = sheetH - 12 - 50;
    const maxCols = Math.max(2, Math.floor((sheetW - 24 + 6) / 30));
    let cols = 2; let w = 40;
    for (cols = 2; cols <= maxCols; cols += 1) {
      w = Math.floor((sheetW - 24 - (cols - 1) * 6) / cols);
      const rows = Math.ceil(Math.min(all.length, 12) / cols);
      if (rows * (w * 1.25) + (rows - 1) * 6 <= room) break;
    }
    cols = Math.min(cols, maxCols);
    w = Math.floor((sheetW - 24 - (cols - 1) * 6) / cols);
    const ids = all.slice(0, Math.min(12, cols * Math.max(1, Math.floor((room + 6) / (w * 1.25 + 6)))));
    host.style.setProperty('--cols', cols);
    const label = Object.fromEntries(p.cards.map((c) => [c.id, c]));
    for (const cid of ids) {
      const cv = h('canvas'); const dpr = Math.min(devicePixelRatio || 1, 2);
      cv.width = Math.round(w * dpr); cv.height = Math.round(w * 1.25 * dpr); cv.style.width = `${w}px`; cv.style.height = `${Math.round(w * 1.25)}px`;
      host.appendChild(cv);
      cardFace(label[cid], w).then((src) => { cv.getContext('2d').drawImage(src, 0, 0, cv.width, cv.height); }).catch(() => {});
    }
  }

  // ------------------------------------------------------------------ viewer (one sheet) or the whole drawer (STAY)
  function openViewer(p, bi = 0) {
    closeViewer();
    const solvedList = puzzles.filter((q) => ctx.save.puzzles[q.id]?.done);
    const browse = !p;
    const shown = p || solvedList[Math.min(bi, solvedList.length - 1)];
    const list = shown ? [shown] : [];
    viewer = h('div', 'viewer'); viewer.dataset.ui = '1';
    for (const c of el.querySelectorAll('.choices, .caption.slim')) c.style.visibility = 'hidden';
    const groups = [];
    for (const q of list) {
      const found = ctx.save.puzzles[q.id].found || q.solution;
      const sets = expandSets(q);
      for (const g of found) groups.push({ q, ids: g, say: sets.find((s) => s.key === setKey(g))?.say || '' });
    }
    const vtop = C.safeT + C.top + 2;
    viewer.style.top = `${vtop}px`;
    if (short) viewer.style.left = '104px';
    const area = short ? { x: 8, y: 4, w: vp.w - 104 - 8 - 104, h: vp.h - vtop - 104 } : { x: 24, y: 6, w: vp.w - 48, h: vp.h - vtop - 6 - safeB - 150 };
    let best = 40;
    for (let w = 210; w >= 44; w -= 2) {
      let lines = 1; let used = 0;
      for (const g of groups) { const need = g.ids.length * (w + 12) + 24; if (used + need > area.w + 12 && used > 0) { lines += 1; used = 0; } used += need; }
      if (lines * (w * 1.25 + 40) <= area.h) { best = w; break; }
    }
    const cw = best;
    const body = h('div', 'view-body'); placeBox(body, area.x, area.y, area.w, area.h);
    if (!groups.length) body.innerHTML = `<p class="view-empty">${text('journalEmpty')}</p>`;
    const cardNodes = [];
    for (const g of groups) {
      const box = h('div', 'view-group');
      for (const cid of g.ids) {
        const card = g.q.cards.find((c) => c.id === cid);
        const b = h('button', 'view-card', { type: 'button', 'aria-label': card.label });
        b.style.width = `${cw}px`; b.style.height = `${Math.round(cw * 1.25)}px`;
        const cv = h('canvas'); const dpr = Math.min(devicePixelRatio || 1, 2);
        cv.width = Math.round(cw * dpr); cv.height = Math.round(cw * 1.25 * dpr); cv.style.width = '100%'; cv.style.height = '100%';
        b.appendChild(cv);
        cardFace(card, cw).then((src) => cv.getContext('2d').drawImage(src, 0, 0, cv.width, cv.height)).catch(() => {});
        bindPress(b, () => { ctx.sound.play('glass'); ctx.speech.label(card.label); later(() => { vcap.say({ who: 'narrator', text: g.say }); }, 700); });
        box.appendChild(b); cardNodes.push(b);
      }
      body.appendChild(box);
    }
    viewer.appendChild(body);
    const vcap = makeCaption(ctx, viewer, { left: short ? 8 : 12, right: short ? 104 : 12, bottom: short ? 5 : safeB + (phone ? 96 : 100), minH: short ? 86 : 70 });
    if (short) vcap.el.classList.add('short');
    vcap.el.style.zIndex = '55'; vcap.el.style.display = 'none'; const vsay = vcap.say; vcap.say = (l, o) => { vcap.el.style.display = ''; vsay(l, o); };
    const btns = h('div', 'view-buttons');
    if (shown) btns.appendChild(disc({ name: 'play', glyph: 'play', label: 'PLAY AGAIN', size: sbtn, onPress: () => { ctx.sound.play('tick'); ctx.play = null; ctx.speech.cancel(); ctx.go('puzzle', { puzzleId: shown.id, replay: true, fresh: true }); } }));
    if (browse && solvedList.length > 1) {
      btns.prepend(disc({ name: 'vprev', glyph: 'prev', label: 'PREV', size: phone || short ? 64 : 72, onPress: () => { ctx.sound.play('page'); openViewer(null, (bi + solvedList.length - 1) % solvedList.length); } }));
      btns.appendChild(disc({ name: 'vnext', glyph: 'next', label: 'NEXT', size: phone || short ? 64 : 72, onPress: () => { ctx.sound.play('page'); openViewer(null, (bi + 1) % solvedList.length); } }));
    }
    btns.appendChild(disc({ name: 'closeView', glyph: 'x', label: 'CLOSE', size: phone || short ? 64 : 72, onPress: () => { ctx.sound.play('tick'); closeViewer(); } }));
    btns.style.bottom = `${safeB + 6}px`; if (phone) btns.style.gap = '6px';
    if (short) { btns.style.bottom = 'auto'; btns.style.top = '4px'; btns.style.left = 'auto'; btns.style.right = '8px'; btns.style.flexDirection = 'column'; btns.style.gap = '6px'; btns.style.width = '96px'; btns.style.alignItems = 'center'; }
    viewer.appendChild(btns);
    el.appendChild(viewer);
  }
  function closeViewer() { viewer?.remove(); viewer = null; ctx.speech.cancel(); for (const c of el.querySelectorAll('.choices, .caption.slim')) c.style.visibility = ''; }

  // ------------------------------------------------------------------ start
  const showIntro = !args.skipIntro && !ctx.save.story.intros.includes(id);
  if (showIntro) intro(); else interiorScene();
  ctx.speech.prepare(puzzles.flatMap((p) => [{ who: 'narrator', text: p.instr }, { who: 'narrator', text: p.done }]));

  return {
    ready,
    destroy() { destroyed = true; atm.destroy(); for (const t of timers) clearTimeout(t); },
    state() {
      const out = { drawerId: id };
      if (!showIntro) {
        out.sheets = sheets.map((s) => ({ id: s.id, rect: rectOf(s.el), solved: s.solved }));
        out.jar = jarEl ? rectOf(jarEl) : null;
      } else out.intro = true;
      return out;
    },
    next() {
      if (showIntro) { const r = rectOf(nextBtn); return { steps: [{ x: r.x, y: r.y }], why: 'next line' }; }
      const p = puzzles.find((q) => !ctx.save.puzzles[q.id]?.done);
      if (!p) return null;
      const s = sheets.find((x) => x.id === p.id); const r = rectOf(s.el);
      return { steps: [{ x: r.x, y: r.y }], why: 'open the next sheet' };
    },
  };
}
