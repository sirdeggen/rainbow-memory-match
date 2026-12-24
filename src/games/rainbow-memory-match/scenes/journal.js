// The Field Journal: a cloth-bound book, one spread for each drawer and one for Audrey's own drawers.
import { h, disc, placeBox, rectOf } from '../ui.js';
import { makeStage, topBar, makeCaption } from './common.js';
import { CHAPTERS, SPECIES, VIEWS, RIBBON, puzzlesOf, expandSets, setKey } from '../logic/data.js';
import { kind } from '../logic/layout.js';
import { text } from '../logic/story.js';
import { cardFace } from '../art/cards.js';
import { visitorSvg } from '../art/visitors.js';
import { bindPress } from '../../../press.js';

const HOME_NAME = { rosebush: 'the rose bush', leafpile: 'the leaf pile', logpile: 'the log pile', pondedge: "the pond's edge", honeysuckle: 'the honeysuckle' };

/** The species she has mounted in a drawer: { sp, art, name, latin, say }. */
export function specimensFor(save, chapterId) {
  const out = []; const seen = new Set();
  for (const p of puzzlesOf(chapterId)) {
    if (!save.puzzles[p.id]?.done) continue;
    const found = save.puzzles[p.id].found || p.solution;
    const sets = expandSets(p);
    for (const g of found) {
      const say = sets.find((s) => s.key === setKey(g))?.say || '';
      for (const cid of g) {
        const card = p.cards.find((c) => c.id === cid);
        if (card.face !== 'picture') continue;
        const v = VIEWS[card.art]; if (!v?.sp || seen.has(v.sp)) continue;
        seen.add(v.sp);
        out.push({ sp: v.sp, card, name: SPECIES[v.sp].name, latin: SPECIES[v.sp].latin, say });
      }
    }
  }
  return out.slice(0, 12);
}

export function mount(ctx, args = {}) {
  const { vp } = ctx;
  const K = kind(vp); const land = K === 'land'; const phone = K === 'phone'; const short = K === 'short';
  const save = ctx.save;
  const { el, ready } = makeStage(ctx, 'cabinet', { dim: 0.5 });
  ctx.update((s) => { s.place = { scene: 'journal', drawer: null }; });
  topBar(ctx, el, { back: () => { ctx.speech.cancel(); ctx.go('cabinet'); } });
  const spreads = [...CHAPTERS.map((c) => ({ id: c.id, ch: c })), { id: 'mine', ch: null }];
  let idx = Math.max(0, Math.min(6, args.spread ?? 0));
  let half = 0; // portrait and phone: 0 specimens page, 1 visitor page
  let sub = 0; // which run of specimens is showing when a drawer holds more than fit on a page
  let destroyed = false;
  const book = h('div', 'book'); el.appendChild(book);
  const bw = short ? vp.w - 224 : land ? Math.min(900, vp.w - 48) : Math.min(680, vp.w - (phone ? 16 : 80));
  const bh = short ? Math.min(304, vp.h - 78) : land ? Math.min(620, vp.h - 250) : vp.h - (phone ? 47 + 84 + 168 + 34 : 24 + 100 + 120 + 20);
  const bx = short ? 112 : (vp.w - bw) / 2; const by = short ? 4 : (phone ? 47 : 24) + 104;
  placeBox(book, bx, by, bw, bh);
  // how many specimen plates fit on one page at a size worth looking at
  const pageW = (land ? (bw - 24) / 2 : bw - 24) - 40; const pageH = bh - 24 - 36 - 46; const LABEL = 74;
  let CW = 76; let CAP = 1;
  const fitFor = (c) => { const cols = Math.max(1, Math.floor((pageW + 10) / (c + 26))); const rows = Math.max(1, Math.floor((pageH + 8) / (c * 1.25 + LABEL + 8))); return { cols, rows, w: Math.min(c, Math.floor((pageW - (cols - 1) * 10) / cols) - 16) }; };
  for (const need of [12, 6]) {
    let hit = null;
    for (let c = 120; c >= (need === 12 ? 84 : 76) && !hit; c -= 4) { const f = fitFor(c); if (f.cols * f.rows >= need) hit = f; }
    if (hit) { CW = hit.w; CAP = hit.cols * hit.rows; break; }
  }
  if (CAP < 2) { const f = fitFor(76); CW = f.w; CAP = f.cols * f.rows; }
  const MINE_CAP = Math.max(1, Math.floor((pageW + 10) / 122)) * Math.max(1, Math.floor((pageH + 8) / 98));
  const runs = (sp) => Math.max(1, Math.ceil((sp.ch ? specimensFor(save, sp.id).length : save.mine.length) / (sp.ch ? CAP : MINE_CAP)));
  const cap = makeCaption(ctx, el, { left: short ? 112 : phone ? 8 : 24, right: short ? 112 : phone ? 8 : 24, bottom: short ? 5 : (phone ? 34 : 20) + 4, minH: short ? 86 : 70 });
  if (short) cap.el.classList.add('short');
  cap.el.style.zIndex = '30'; cap.el.classList.add('slim'); cap.el.style.display = 'none';
  const tabs = h('div', 'jtabs'); el.appendChild(tabs);
  const arrows = [];

  function page(content, side) { const p = h('div', `jpage ${side}`); p.innerHTML = content; return p; }

  function specimensPage(sp) {
    const p = h('div', 'jpage');
    const title = sp.ch ? sp.ch.drawer : "Audrey's drawers";
    const nr = runs(sp);
    p.innerHTML = `<h3 class="jh">${title}${nr > 1 ? `<small>${sub + 1} of ${nr}</small>` : ''}</h3><div class="jgrid"></div>`;
    const grid = p.querySelector('.jgrid');
    if (sp.ch) {
      const items = specimensFor(ctx.save, sp.id).slice(sub * CAP, sub * CAP + CAP);
      if (!items.length) grid.innerHTML = `<p class="jempty">${text('journalEmpty')}</p>`;
      const cw = CW;
      for (const it of items) {
        const b = h('button', 'jspec', { type: 'button', 'data-btn': `spec-${it.sp}`, 'aria-label': it.name }); b.style.setProperty('--cw', `${cw}px`);
        const cv = h('canvas'); const dpr = Math.min(devicePixelRatio || 1, 2);
        cv.width = Math.round(cw * dpr); cv.height = Math.round(cw * 1.25 * dpr); cv.style.width = `${cw}px`; cv.style.height = `${Math.round(cw * 1.25)}px`;
        b.appendChild(cv);
        b.insertAdjacentHTML('beforeend', `<b>${it.name}</b><i>${it.latin}</i>`);
        cardFace(it.card, cw).then((s) => cv.getContext('2d').drawImage(s, 0, 0, cv.width, cv.height)).catch(() => {});
        bindPress(b, () => { ctx.sound.play('glass'); ctx.speech.cancel(); ctx.speech.label(it.name); cap.el.style.display = ''; setTimeout(() => !destroyed && cap.say({ who: 'narrator', text: it.say }), 800); });
        grid.appendChild(b);
      }
    } else {
      const mine = ctx.save.mine.slice(sub * MINE_CAP, sub * MINE_CAP + MINE_CAP);
      if (!mine.length) grid.innerHTML = `<p class="jempty">${text('journalEmpty')}</p>`;
      for (const m of mine) {
        const b = h('button', 'jmine', { type: 'button', 'data-btn': `mine-${m.id}`, 'aria-label': `Audrey's drawer, ${m.stamp}` });
        b.style.setProperty('--ribbon', RIBBON[m.ribbon]);
        b.innerHTML = `<span class="mf"><i></i></span><b>${m.stamp}</b>`;
        bindPress(b, () => { ctx.sound.play('drawer'); ctx.go('table', { load: m.id }); });
        grid.appendChild(b);
      }
    }
    return p;
  }
  function visitorPage(sp) {
    const p = h('div', 'jpage right');
    if (sp.id === 'last' && ctx.save.story.ending) { /* the Keeper's note is read from this spread */ }
    if (!sp.ch) { p.innerHTML = `<h3 class="jh">The Keeper's note</h3><p class="jline">${ctx.save.story.ending ? 'The Keeper left a note on the desk.' : text('journalEmpty')}</p>`; if (ctx.save.story.ending) { const b = disc({ name: 'note', glyph: 'journal', label: 'READ', size: 84, onPress: () => { ctx.sound.play('page'); ctx.go('ending', { replay: true }); } }); b.style.position = 'relative'; p.appendChild(b); } return p; }
    const ret = ctx.save.returns[sp.id]; const v = sp.ch.visitor;
    p.innerHTML = `<h3 class="jh">${ret ? `A ${v.id === 'stag' ? 'stag beetle' : v.id}` : 'A visitor'}</h3>`;
    if (ret) {
      const art = h('div', 'jvisitor', {}, visitorSvg(v.id, { pose: 'rest', width: phone ? 150 : 200 }));
      p.append(art, h('p', 'jline', {}, `Returned to ${HOME_NAME[ret.home] || ret.home}.`), h('p', 'jline sm', {}, v.settled[0].text));
      if (sp.id === 'last' && ctx.save.story.ending) { const b = disc({ name: 'note', glyph: 'journal', label: phone ? 'NOTE' : 'KEEPER', size: 84, onPress: () => { ctx.sound.play('page'); ctx.go('ending', { replay: true }); } }); b.style.position = 'relative'; b.style.marginTop = '10px'; p.appendChild(b); }
    } else {
      p.append(h('div', 'jframe'), h('p', 'jline', {}, text('journalEmpty')));
    }
    return p;
  }

  function draw() {
    book.replaceChildren();
    const sp = spreads[idx];
    book.style.setProperty('--ribbon', sp.ch ? RIBBON[sp.ch.ribbon] : '#D9782B');
    book.classList.toggle('two', land);
    const a = specimensPage(sp); const b = visitorPage(sp);
    if (land) { book.append(a, b, h('i', 'gutter')); } else book.append(half ? b : a);
    book.appendChild(h('b', 'bookmark'));
    tabs.querySelectorAll('.jtab').forEach((t, i) => t.classList.toggle('on', i === idx));
    arrows.forEach((x) => x.classList.toggle('off', false));
  }

  // drawer tabs along the top (landscape) or the bottom (portrait and phone)
  // a tablet narrower than 720 px has the arrows at the very edges and slimmer tabs between them, so none touches another
  const narrowP = !land && !phone && !short && vp.w < 720;
  const ts = phone || short ? 64 : narrowP ? 60 : 72;
  spreads.forEach((s, i) => {
    const t = h('button', 'jtab', { type: 'button', 'data-btn': `tab-${s.id}`, 'aria-label': s.ch ? s.ch.name : "Audrey's drawers" });
    t.style.setProperty('--ribbon', s.ch ? RIBBON[s.ch.ribbon] : '#D9782B'); t.style.width = `${ts}px`; t.style.height = `${ts}px`;
    t.innerHTML = `<i></i><b>${s.ch ? s.ch.no : '6'}</b>`;
    bindPress(t, () => { idx = i; half = 0; sub = 0; ctx.sound.play('page'); cap.el.style.display = 'none'; turn(); });
    tabs.appendChild(t);
  });
  const perRow = phone ? 3 : spreads.length;
  const tw = perRow * ts + (perRow - 1) * 8;
  tabs.style.width = `${tw}px`; tabs.style.flexWrap = 'wrap';
  tabs.style.left = `${Math.max(8, (vp.w - tw) / 2)}px`;
  tabs.style.top = `${by + bh + (short ? 6 : 10)}px`;

  const prev = disc({ name: 'prev', glyph: 'prev', label: 'PREV', size: phone || short ? 64 : 72, onPress: () => { ctx.sound.play('page'); step(-1); } });
  const next = disc({ name: 'next', glyph: 'next', label: 'NEXT', size: phone || short ? 64 : 72, onPress: () => { ctx.sound.play('page'); step(1); } });
  const ay = phone ? by + bh + 10 + ts / 2 : by + bh + 10 + ts + 14;
  const ayy = Math.min(ay, vp.h - (phone ? 100 : 120));
  if (short) { placeBox(prev, 8, 214); next.style.right = '8px'; next.style.top = '4px'; } else {
    placeBox(prev, phone || narrowP ? 8 : 40, ayy);
    next.style.right = `${phone || narrowP ? 8 : 40}px`; next.style.top = `${ayy}px`;
  }
  el.append(prev, next); arrows.push(prev, next);
  function step(d) {
    // the pages in order: each run of specimens, and (portrait and phone) the visitor page after them
    const seq = [];
    spreads.forEach((sp, i) => { for (let k = 0; k < runs(sp); k += 1) seq.push({ i, k, hf: 0 }); if (!land) seq.push({ i, k: 0, hf: 1 }); });
    const cur = Math.max(0, seq.findIndex((q) => q.i === idx && q.hf === half && (half ? true : q.k === sub)));
    const n = seq[(cur + d + seq.length) % seq.length];
    idx = n.i; sub = n.k; half = n.hf;
    cap.el.style.display = 'none'; turn();
  }
  function turn() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { draw(); return; }
    book.classList.add('turning');
    setTimeout(() => { if (destroyed) return; draw(); book.classList.remove('turning'); }, 250);
  }
  draw();
  return {
    ready,
    destroy() { destroyed = true; },
    state() { return { journal: { spread: idx, half } }; },
    next() { const r = rectOf(next); return { steps: [{ x: r.x, y: r.y }], why: 'turn the page' }; },
  };
}
