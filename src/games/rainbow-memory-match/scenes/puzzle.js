// The puzzle scene: the drawer, the cards, the threads, the hint ladder, the stage bench, and take-turns.
import { h, disc, setGlyph, setLabel, setDisabled, placeBox, rectOf, widthOf } from '../ui.js';
import { makeStage, figure, topBar, makeCaption } from './common.js';
import { PUZZLE, CHAPTER, RIBBON, setKey as keyOf, expandSets } from '../logic/data.js';
import { gridFor, boardRects, chrome, kind } from '../logic/layout.js';
import { dealFor } from '../logic/order.js';
import { text, SYSTEM, createMissLines } from '../logic/story.js';
import * as M from '../logic/model.js';
import { hintTarget } from '../logic/solver.js';
import { currentFrom, puzzleOfCurrent } from '../logic/save.js';
import { makeBoard } from '../logic/pairs.js';
import { createTile, flick, stepTile, isSettled, snapTile } from '../flip.js';
import { cardFace, cardBack } from '../art/cards.js';
import { createThread, stepThread, threadLine, threadPins, SAG_SLACK } from '../art/thread.js';

import { bindCards } from '../input/cards.js';
import { bindPress } from '../../../press.js';
import { createAtmosphere } from '../art/atmosphere.js';
// each mounted pair has its own silk, so two threads that meet never read as one mistake
const THREAD_COLORS = [(r) => r, () => '#F1E6C6', () => '#D9782B', () => '#2F7A8A', () => '#B05A9A'];

const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** Start (or find) the play for this scene. The model state lives on ctx so a resize loses nothing. */
function setup(ctx, args) {
  if (ctx.play && !args.fresh && (args.keep || ctx.play.key === args.key)) return ctx.play;
  const save = ctx.save;
  let puzzle; let state; let order; let seed = 0; let board = null; let chapter;
  if (args.resume && save.current) {
    const cur = save.current;
    puzzle = puzzleOfCurrent(cur); board = cur.board; seed = cur.seed; order = cur.order.slice();
    state = M.expand(puzzle, cur, { together: save.together, hint: cur.hint, history: cur.history, again: cur.again });
    chapter = cur.puzzle === 'table' ? 'table' : puzzle.chapter;
  } else if (args.board) {
    board = args.board; seed = args.seed || 7;
    puzzle = makeBoard(board, seed); order = puzzle.layout.order.slice(); chapter = 'table';
    state = M.createState(puzzle, { together: save.together });
  } else {
    puzzle = PUZZLE[args.puzzleId];
    chapter = puzzle.chapter;
    seed = args.replay ? ((save.puzzles[puzzle.id]?.seed || 0) + 1 + Math.floor(Math.random() * 50)) : 0;
    order = dealFor(puzzle, seed);
    state = M.createState(puzzle, { together: save.together });
  }
  ctx.play = { key: `${puzzle.id}:${seed}`, puzzle, state, order, seed, board, chapter, tiles: new Map(), unpinFor: null };
  return ctx.play;
}

export function mount(ctx, args = {}) {
  const play = setup(ctx, args);
  const { puzzle } = play;
  ctx.sceneArgs = { keep: true, puzzleId: puzzle.id, key: play.key };
  const vp = ctx.vp;
  const K = kind(vp);
  const phone = K === 'phone'; const land = K === 'land'; const short = K === 'short';
  const C = chrome(vp);
  const RIM = C.rim; // the felt margin round the board
  const chapter = play.chapter;
  const ch = CHAPTER[chapter];
  const ribbon = RIBBON[ch ? ch.ribbon : 'orange'];
  const drawerNo = ch ? ch.no : 1;
  const roomId = ch ? chapter : 'little';
  const { el, ready: roomReady } = makeStage(ctx, roomId);
  const missLines = createMissLines();
  ctx.sound.setDrawer(drawerNo);
  const atm = ch ? createAtmosphere(el, chapter, vp) : { destroy() {} };

  const grid = gridFor(puzzle, vp);
  const R = boardRects(grid, vp, play.order);
  const slot = Object.fromEntries(R.slots.map((s) => [s.id, s]));
  const cardById = Object.fromEntries(puzzle.cards.map((c) => [c.id, c]));

  // ---------------------------------------------------------------------------- figures
  let audrey; let wick; let mia = null;
  const figBottom = C.safeB + 4;
  const together0 = ctx.save.together;
  if (short) {
    // a phone on its side: Audrey (head and shoulders) stands left of the drawer and Wick on the right, both above the caption strip, never over a card or the line
    const frameL = R.x - R.pad - RIM; const frameR = R.x + R.bw + R.pad + RIM;
    const capTop = vp.h - C.bottom + C.safeB;
    const ah = Math.max(96, Math.min(170, Math.round((frameL - 92) / 0.988)));
    audrey = figure(el, 'audrey', { look: 1, pose: 'idle', height: ah, crop: true, x: Math.round(frameL - ah * 0.988 + 6), y: capTop - ah * 0.92, z: 4 });
    const wh = Math.min(96, Math.round(vp.w - frameR - 4));
    if (together0) {
      mia = figure(el, 'mia', { look: -1, pose: 'idle', height: Math.max(96, Math.min(150, Math.round(vp.w - frameR - 4))), crop: true, x: frameR - 6, y: capTop - Math.max(96, Math.min(150, Math.round(vp.w - frameR - 4))) * 0.92, z: 4 });
      wick = figure(el, 'wick', { pose: 'watching', height: 70, x: vp.w - 8 - 62, y: capTop - 74, z: 5 });
    } else wick = figure(el, 'wick', { pose: 'idle', height: wh, x: Math.round(frameR + 4), y: capTop - wh - 2, z: 4 });
  } else if (land) {
    const ah = Math.min(330, Math.round(vp.h * 0.4));
    audrey = figure(el, 'audrey', { look: 1, pose: 'idle', height: ah, x: Math.max(0, (C.side + C.left - ah * 0.99) / 2), bottom: figBottom, z: 4 });
    const wh = 130;
    if (together0) {
      const mh = Math.min(300, ah - 20); const mx = vp.w - C.right + (C.right - 190) / 2;
      mia = figure(el, 'mia', { look: -1, pose: 'idle', height: mh, x: mx, bottom: figBottom, z: 4 });
      wick = figure(el, 'wick', { pose: 'watching', height: 86, x: mx + mh * 0.34, y: vp.h - figBottom - mh + mh * 0.27, z: 5 });
    } else {
      const perch = h('div', 'perch'); perch.style.left = `${vp.w - C.right + (C.right - 90) / 2}px`; perch.style.top = `${vp.h - C.safeB - wh - 90}px`; perch.style.height = `${wh + 90}px`; el.appendChild(perch);
      wick = figure(el, 'wick', { pose: 'idle', height: wh, x: vp.w - C.right + (C.right - wh * 0.8) / 2, y: vp.h - C.safeB - wh - 84, z: 4 });
    }
  } else if (!phone) {
    // portrait: Audrey stands full length on the floor beside the caption, the same size in every scene
    audrey = figure(el, 'audrey', { look: 1, pose: 'idle', height: 250, x: 8, bottom: figBottom, z: 4 });
    if (together0) {
      mia = figure(el, 'mia', { look: -1, pose: 'idle', height: 236, x: vp.w - 150, bottom: figBottom, z: 4 });
      wick = figure(el, 'wick', { pose: 'watching', height: 80, x: vp.w - 150 + 78, y: vp.h - figBottom - 236 + 60, z: 5 });
    } else wick = figure(el, 'wick', { pose: 'idle', height: 120, x: vp.w - 130, bottom: figBottom + 40, z: 4 });
  } else {
    // phone: her head and shoulders peek over the top-left corner of the full-width caption plate
    audrey = figure(el, 'audrey', { look: 1, pose: 'idle', height: 104, crop: true, x: -8, bottom: figBottom + 106 - 26, z: 4 });
    if (together0) mia = figure(el, 'mia', { look: -1, pose: 'idle', height: 96, crop: true, x: vp.w - 110, bottom: figBottom + 106 - 26, z: 4 });
    wick = figure(el, 'wick', { pose: 'idle', height: 84, x: together0 ? vp.w / 2 - 34 : vp.w - 86, bottom: figBottom + 106 - 8, z: 4 });
  }

  // ---------------------------------------------------------------------------- drawer and slots
  const drawerEl = h('div', 'drawer');
  placeBox(drawerEl, R.x - R.pad - RIM, R.y - R.pad - RIM, R.bw + 2 * (R.pad + RIM), R.bh + 2 * (R.pad + RIM));
  drawerEl.style.setProperty('--ribbon', ribbon);
  drawerEl.innerHTML = '<div class="felt"></div><div class="rim-stripe"></div>';
  const feltEl = drawerEl.firstChild;
  feltEl.style.inset = `${RIM}px`;
  el.appendChild(drawerEl);
  const slotsEl = h('div', 'slots');
  el.appendChild(slotsEl);
  R.slots.forEach((s, i) => {
    const d = h('div', 'slot');
    placeBox(d, s.x - 4, s.y - 4, s.w + 8, s.h + 8);
    if (!phone && !short) d.innerHTML = `<i>${i + 1}</i>`;
    slotsEl.appendChild(d);
  });
  // lamp light on the felt
  const pool = h('div', 'felt-light'); placeBox(pool, R.x - R.pad - RIM, R.y - R.pad - RIM, R.bw + 2 * (R.pad + RIM), R.bh + 2 * (R.pad + RIM));
  pool.dataset.room = chapter; el.appendChild(pool);

  // ---------------------------------------------------------------------------- cards
  const cardsEl = h('div', `cards${puzzle.ring ? ' ringed' : ''}`); cardsEl.style.setProperty('--ribbon', ribbon); cardsEl.style.setProperty('--sf', `${Math.max(11, Math.round(R.w * 0.105))}px`); el.appendChild(cardsEl);
  // taut silk runs behind the cards (it shows only in the gutters, never across a picture); pins and loose silk sit on top
  const threadsUnder = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  threadsUnder.setAttribute('class', 'threads under'); threadsUnder.setAttribute('width', vp.w); threadsUnder.setAttribute('height', vp.h);
  el.insertBefore(threadsUnder, cardsEl);
  const threadsEl = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  threadsEl.setAttribute('class', 'threads'); threadsEl.setAttribute('width', vp.w); threadsEl.setAttribute('height', vp.h);
  el.appendChild(threadsEl);
  const backCanvas = cardBack(R.w, ribbon);
  const els = new Map();
  const faceJobs = [];
  for (const s of R.slots) {
    const c = cardById[s.id];
    const d = h('div', 'card', { 'data-id': c.id, role: 'button', tabindex: '0' });
    placeBox(d, s.x, s.y, s.w, s.h);
    const inner = h('div', 'card-in');
    const face = h('canvas', 'face'); const back = h('canvas', 'back');
    face.width = backCanvas.width; face.height = backCanvas.height; back.width = backCanvas.width; back.height = backCanvas.height;
    back.getContext('2d').drawImage(backCanvas, 0, 0);
    inner.append(back, face, h('i', 'corner c1'), h('i', 'corner c2'), h('i', 'corner c3'), h('i', 'corner c4'), h('b', 'tab'), h('s', 'seal'), h('u', 'glint'));
    if (puzzle.ring) {
      // one brass pin for every card this one fits: a ring card shows its two ways, a bridge card three
      const deg = expandSets(puzzle).filter((x) => x.cards.length === 2 && x.cards.includes(c.id)).length;
      const pins = h('span', 'pins', { 'aria-hidden': 'true' }); pins.style.setProperty('--n', String(deg));
      for (let i = 0; i < deg; i += 1) pins.appendChild(h('i'));
      inner.appendChild(pins);
    }
    d.appendChild(inner);
    cardsEl.appendChild(d);
    els.set(c.id, { d, inner, face, back });
    faceJobs.push(cardFace(c, R.w).then((cv) => { face.getContext('2d').drawImage(cv, 0, 0, face.width, face.height); }).catch(() => {}));
    if (!play.tiles.has(c.id)) play.tiles.set(c.id, createTile({ angle: 0 }));
  }

  // ---------------------------------------------------------------------------- controls
  const size = phone || short ? 64 : 72;
  const big = phone || short ? 64 : 84;
  const bar = topBar(ctx, el, { back: () => leave() });
  const y0 = C.safeT + 4;
  let right = vp.w - C.side;
  // a phone on its side stacks the right-hand controls in a rail; every other size lays them in a row
  const rail = [];
  const place = (b, w = widthOf(b)) => {
    if (short) { rail.push(b); return; }
    right -= w; placeBox(b, right, y0); right -= phone ? 9 : 14;
  };
  const hintBtn = disc({ name: 'hint', glyph: 'hint', label: 'HINT', size: big, onPress: () => hint() });
  const pips = h('span', 'pips', {}, '<i></i><i></i><i></i>'); hintBtn.querySelector('.disc').appendChild(pips);
  el.appendChild(hintBtn); place(hintBtn);
  let lookBtn = null;
  if (puzzle.mode === 'memory') {
    lookBtn = disc({ name: 'look', glyph: 'close', label: 'CLOSE', size: big, onPress: () => primary() });
    el.appendChild(lookBtn); setLabel(lookBtn, phone || short ? 'AGAIN' : 'LOOK AGAIN'); const lookW = widthOf(lookBtn); setLabel(lookBtn, 'CLOSE'); place(lookBtn, lookW);
  }
  const undoBtn = disc({ name: 'undo', glyph: 'undo', label: 'UNDO', size, repeat: true, onPress: () => undo() });
  el.appendChild(undoBtn); place(undoBtn);
  if (short) {
    // the right rail reads top to bottom as the bar reads right to left: Undo, Again, Hint
    let railY = C.safeT;
    for (const b of rail.reverse()) { placeBox(b, vp.w - C.side - C.right / 2 - widthOf(b) / 2 + 4, railY); railY += b.offsetHeight + 8; }
  }
  if (land) {
    const plate = h('div', 'name-plate', {}, `<span>${ch ? ch.drawer : 'The Sorting Table'}</span>`);
    plate.style.left = `${C.side + 72 * 2 + 18 * 2 + 12}px`; plate.style.top = `${y0 + 18}px`;
    el.appendChild(plate);
  }

  // caption plate and figures band
  let capLeft = C.side; let capRight = C.side; let capBottom = C.safeB + 6; let capMin = 96;
  if (short) { capLeft = C.side + C.left; capRight = C.side + C.right; capBottom = C.safeB; capMin = 86; }
  else if (land) { capLeft = C.side + C.left; capRight = C.side + C.right; }
  else if (!phone) { capLeft = 172; capRight = 140; capBottom = C.safeB + 10; capMin = 110; }
  else { capLeft = 8; capRight = 8; capBottom = C.safeB + 6; capMin = 106; }
  const caption = makeCaption(ctx, el, { left: capLeft, right: capRight, bottom: capBottom, minH: capMin });
  if (short) caption.el.classList.add('short');
  caption.el.style.zIndex = '6';

  // ---------------------------------------------------------------------------- the loop
  let raf = 0; let lastT = 0;
  const threads = new Map(); // key -> thread
  const ghost = { el: null, x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0, on: false };
  const lensEl = h('div', 'lens'); lensEl.hidden = true; el.appendChild(lensEl);
  const hintEl = h('div', 'hintlens'); hintEl.hidden = true; el.appendChild(hintEl);
  const bands = h('div', 'bands'); el.appendChild(bands);
  const unpinHost = h('div', 'unpin-host'); el.appendChild(unpinHost);
  let benchEl = null; let busyUntil = 0; let destroyed = false; let idleTimer = 0; let idleDone = false;
  const timers = new Set();
  const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); if (!destroyed) fn(); }, ms); timers.add(t); return t; };

  const S = () => play.state;
  const isUp = (id) => {
    if (puzzle.mode === 'open') return true;
    const st = S();
    if (st.phase === 'survey') return true;
    return st.cards[id] !== 'down';
  };

  function frame(t) {
    raf = 0;
    if (destroyed) return;
    const dt = lastT ? Math.min(t - lastT, 33) : 16;
    lastT = t;
    let moving = false;
    for (const [id, e] of els) {
      const tile = play.tiles.get(id);
      const up = isUp(id);
      if (puzzle.mode === 'open' || reduced()) { snapTile(tile, up); } else {
        stepTile(tile, up, dt);
        if (!isSettled(tile, up)) moving = true;
      }
      const a = tile.angle;
      const faceUp = a >= 90;
      const sx = Math.max(0.02, Math.abs(Math.cos((a * Math.PI) / 180)));
      e.face.style.visibility = faceUp ? 'visible' : 'hidden';
      e.back.style.visibility = faceUp ? 'hidden' : 'visible';
      const lifted = (S().cards[id] === 'up' && S().phase !== 'survey') ? -6 : 0;
      e.inner.style.transform = `translateY(${(tile.y + lifted).toFixed(1)}px) rotate(${tile.tilt.toFixed(2)}deg) scaleX(${sx.toFixed(3)})`;
      e.inner.style.filter = sx < 0.98 ? `brightness(${(0.78 + 0.22 * sx).toFixed(2)})` : '';
    }
    let tm = false;
    for (const th of threads.values()) {
      if (th.fading) { th.life -= dt / 400; if (th.life <= 0) { threads.delete(th.key); continue; } }
      if (stepThread(th, dt, t) || th.fading) tm = true;
      // a thread that has just tightened stays in sight for a moment after its spring settles, then goes behind the cards
      if (th.taut && !th.beads && !th.fading) {
        if (Math.abs(th.target - th.sag) < 0.8 && Math.abs(th.v) < 2) { th.restAt = th.restAt || t; if (t - th.restAt < 1100) tm = true; else th.retired = true; } else { th.restAt = 0; th.retired = false; }
      } else { th.restAt = 0; th.retired = false; }
    }
    drawThreads();
    if (ghost.on) {
      const k = 220; const c = 22; const d = dt / 1000;
      ghost.vx += ((ghost.tx - ghost.x) * k - ghost.vx * c) * d; ghost.vy += ((ghost.ty - ghost.y) * k - ghost.vy * c) * d;
      ghost.x += ghost.vx * d; ghost.y += ghost.vy * d;
      ghost.el.style.transform = `translate(${ghost.x.toFixed(1)}px, ${ghost.y.toFixed(1)}px) rotate(${Math.max(-8, Math.min(8, ghost.vx * 0.012)).toFixed(1)}deg)`;
      moving = true;
    }
    if (moving || tm) raf = requestAnimationFrame(frame);
  }
  const kick = () => { if (!raf && !destroyed && !document.hidden) { lastT = 0; raf = requestAnimationFrame(frame); } };

  function pinPoints(idA, idB) {
    const a = slot[idA]; const b = slot[idB];
    const inset = Math.max(9, a.w * 0.12);
    const dx = (b.x + b.w / 2) - (a.x + a.w / 2); const dy = (b.y + b.h / 2) - (a.y + a.h / 2);
    const horiz = Math.abs(dx) > 4; const vert = Math.abs(dy) > 4;
    const near = Math.abs(dx) < a.w * 1.5 && Math.abs(dy) < a.h * 1.25;
    const pin = (c, toRight, toBelow) => ({ x: toRight ? c.x + c.w - inset : c.x + inset, y: toBelow ? c.y + c.h - 9 : c.y + 9 });
    // neighbours in a row or a column: pin the facing edges at their middles, so the silk lies in the gutter between exactly those two
    if (horiz && !vert && near) return { pts: [{ x: dx > 0 ? a.x + a.w - 7 : a.x + 7, y: a.y + a.h / 2 }, { x: dx > 0 ? b.x + 7 : b.x + b.w - 7, y: b.y + b.h / 2 }] };
    if (!horiz && vert && near) return { pts: [{ x: a.x + a.w / 2, y: dy > 0 ? a.y + a.h - 7 : a.y + 7 }, { x: b.x + b.w / 2, y: dy > 0 ? b.y + 7 : b.y + b.h - 7 }], side: 'x', dir: 1 };
    if (horiz && !vert) return { pts: [pin(a, dx > 0, false), pin(b, dx < 0, false)] };
    if (!horiz) return { pts: [pin(a, true, dy > 0), pin(b, true, dy < 0)], side: 'x', dir: 1 };
    return { pts: [pin(a, dx > 0, dy > 0), pin(b, dx < 0, dy < 0)], diag: near };
  }

  function drawThreads() {
    let top = ''; let under = '';
    for (const th of threads.values()) {
      const pp = pinPoints(th.ids[0], th.ids[1]);
      [th.a, th.b] = pp.pts; th.side = pp.side || 'y'; th.dir = pp.dir || 1;
      // a finished pair on a diagonal would only draw a tiny cross where four cards meet: its seals say it all
      if (th.taut && !th.beads && pp.diag && th.retired) continue;
      const op = th.fading ? Math.max(0, th.life).toFixed(2) : 1;
      // a finished pair of two lies behind the cards; the silk of a loose pair or a growing group stays in sight
      if (th.taut && !th.beads && th.retired) { under += `<g opacity="${op}">${threadLine(th)}</g>`; top += `<g opacity="${op}">${threadPins(th)}</g>`; } else top += `<g opacity="${op}">${threadLine(th)}${threadPins(th)}</g>`;
    }
    threadsEl.innerHTML = top; threadsUnder.innerHTML = under;
  }

  /** Make the threads match the model: taut for groups, beads for partial groups, slack for a loose pair. */
  function syncThreads() {
    const st = S();
    const want = new Map();
    st.groups.forEach((g, gi) => {
      const full = g.done || (st.bench && g.cards.length >= 3);
      const sets = expandSets(puzzle);
      const size = Math.min(...sets.filter((x) => g.cards.every((c) => x.cards.includes(c))).map((x) => x.cards.length));
      for (let i = 0; i + 1 < g.cards.length; i += 1) {
        const ids = [g.cards[i], g.cards[i + 1]];
        const beads = !full && size > g.cards.length ? Array.from({ length: size }, (_, j) => j < g.cards.length) : null;
        want.set(`${ids[0]}|${ids[1]}`, { ids, taut: true, ci: gi, beads: beads && i === g.cards.length - 2 ? beads : null });
      }
    });
    if (st.loose.length === 2) want.set(`${st.loose[0]}|${st.loose[1]}`, { ids: st.loose.slice(), taut: false });
    for (const [key, th] of threads) if (!want.has(key) && !th.fading) { th.fading = true; th.target = SAG_SLACK; th.taut = false; th.life = 1; }
    for (const [key, w] of want) {
      let th = threads.get(key);
      if (!th || th.fading) {
        th = createThread({ a: { x: 0, y: 0 }, b: { x: 0, y: 0 }, taut: w.taut, color: ribbon });
        th.sag = SAG_SLACK; th.target = w.taut ? 4 : SAG_SLACK; th.key = key; th.ids = w.ids;
        if (!w.taut) th.sway = 1;
        threads.set(key, th);
      }
      th.taut = w.taut; th.target = w.taut ? 4 : SAG_SLACK; th.beads = w.beads; th.color = w.ci === undefined ? ribbon : THREAD_COLORS[w.ci % THREAD_COLORS.length](ribbon);
    }
    kick();
  }

  function render() {
    const st = S();
    for (const [id, e] of els) {
      const state = st.cards[id];
      const tile = play.tiles.get(id);
      const up = isUp(id);
      const wasUp = e.up;
      if (wasUp !== undefined && wasUp !== up && puzzle.mode !== 'open') flick(tile, up);
      if (wasUp === undefined) snapTile(tile, up);
      e.up = up;
      const grp = st.groups.findIndex((g) => g.cards.includes(id));
      e.d.classList.toggle('mounted', state === 'mounted');
      e.d.classList.toggle('lifted', state === 'up' && st.phase !== 'survey');
      e.d.classList.toggle('inbench', !!st.bench && st.bench.cards.includes(id));
      e.d.dataset.state = state; e.d.dataset.group = grp;
      if (state === 'mounted' && grp >= 0) {
        // the same colour and number on both partners: a finished pair can be found at a glance
        const gc = THREAD_COLORS[grp % THREAD_COLORS.length](ribbon);
        const seal = e.d.querySelector('.seal'); seal.textContent = String(grp + 1);
        e.d.style.setProperty('--gc', gc); e.d.style.setProperty('--gt', gc === '#F1E6C6' ? '#3a2a1c' : '#fff');
      }
      if (puzzle.ring) { const used = st.groups.some((g) => g.cards.includes(id) && g.cards.length > 1); e.d.querySelectorAll('.pins i').forEach((p, pi) => p.classList.toggle('lit', used && pi === 0)); }
      const label = (up && (st.phase === 'survey' || state !== 'down' || puzzle.mode === 'open')) ? `${cardById[id].label}, face up` : 'face down';
      e.d.setAttribute('aria-label', `Card ${R.slots.findIndex((s) => s.id === id) + 1}, ${label}`);
    }
    el.dataset.phase = st.phase;
    el.classList.toggle('stuck', st.stuck);
    el.classList.toggle('solved', st.phase === 'solved');
    // primary button
    if (lookBtn) {
      const survey = st.phase === 'survey';
      setLabel(lookBtn, survey ? 'CLOSE' : phone || short ? 'AGAIN' : 'LOOK AGAIN');
      setGlyph(lookBtn, survey ? 'close' : 'look');
      setDisabled(lookBtn, st.phase === 'solved' || !!st.bench);
    }
    setDisabled(undoBtn, !st.history.length || st.phase === 'solved');
    pips.querySelectorAll('i').forEach((p, i) => p.classList.toggle('on', i < st.hint));
    bar.back.classList.toggle('glow', st.phase === 'solved');
    // the button belongs to a pair that is still mounted; once the pair is gone so is the button
    if (unpinBtn && play.unpinFor != null && !S().groups[play.unpinFor]?.done) hideUnpin();
    syncThreads();
    kick();
  }

  function persist() {
    const st = S();
    ctx.update((s) => {
      s.place = { scene: 'puzzle', drawer: ch ? chapter : null };
      s.current = st.phase === 'solved' ? null : currentFrom(st, { puzzleId: puzzle.id, order: play.order, seed: play.seed, board: play.board });
    });
  }

  // ---------------------------------------------------------------------------- events
  function apply(events, { quiet = false } = {}) {
    const missed = events.some((e) => e.type === 'miss');
    for (const ev of events) {
      if (ev.type === 'lift') {
        ctx.sound.play('lift'); later(() => ctx.sound.play('land'), 220);
        if (!quiet) { ctx.speech.label(cardById[ev.id].label); audrey.setPose('looking'); later(() => { if (audrey.pose === 'looking') audrey.setPose('idle'); }, 2400); }
      } else if (ev.type === 'putback') {
        ctx.sound.play('whisk');
      } else if (ev.type === 'partial') {
        ctx.sound.join(keyOf(ev.cards), drawerNo, 3, true);
      } else if (ev.type === 'mount') {
        const set = expandSets(puzzle).find((x) => x.key === ev.key);
        ctx.sound.join(ev.key, drawerNo, ev.cards.length);
        later(() => ctx.sound.play('pin'), 120);
        caption.say({ who: 'narrator', text: ev.say || set.say });
        wick.setPose('glad'); later(() => wick.setPose('idle'), 1400);
        for (const id of ev.cards) { const e = els.get(id); e.d.classList.remove('shine'); void e.d.offsetWidth; e.d.classList.add('shine'); }
        audrey.setPose('glad'); mia?.setPose('delighted'); later(() => { audrey.setPose('idle'); mia?.setPose('idle'); }, 1500);
      } else if (ev.type === 'miss') {
        ctx.sound.play('slack');
        caption.say(puzzle.ring ? { who: 'narrator', text: text('notLink') } : missLines());
        wick.setPose('thinking'); audrey.setPose('thinking'); mia?.setPose('curious'); later(() => { wick.setPose('idle'); audrey.setPose('idle'); mia?.setPose('idle'); }, 1800);
      } else if (ev.type === 'stuck') {
        // a pair that is not a link keeps its own line; the 'left alone' line belongs to the pair that has just been mounted
        if (!missed) {
          ctx.sound.play('slack');
          caption.say(SYSTEM.stuck[0]);
          later(() => { if (S().stuck) caption.say(SYSTEM.stuck[1]); }, 3200);
        }
        wick.setPose('thinking');
        el.classList.add('trembles'); later(() => el.classList.remove('trembles'), 700);
        showUnpinGlow(true);
      } else if (ev.type === 'bench') {
        caption.say(SYSTEM.stages[0]);
        later(openBench, 500);
      } else if (ev.type === 'bench-done') {
        ctx.sound.play('benchDone');
      } else if (ev.type === 'unpin') {
        ctx.sound.play('unpin');
        showUnpinGlow(false);
      } else if (ev.type === 'undo') {
        ctx.sound.play('whisk');
      } else if (ev.type === 'close') {
        ctx.sound.play('drawer'); caption.say(SYSTEM.closed[0]);
      } else if (ev.type === 'look') {
        ctx.sound.play('drawer'); caption.say(SYSTEM.again[0]);
      } else if (ev.type === 'turn') {
        later(() => { const tl = ev.who === 'mia' ? SYSTEM.turnMia[0] : SYSTEM.turnAudrey[0]; caption.say({ ...tl, text: `${ev.who === 'mia' ? 'Mia' : 'Audrey'}'s turn.` }, { speak: false }); ctx.speech.cancel(); ctx.speech.say(tl); }, 600);
        renderTurn();
      } else if (ev.type === 'solved') {
        solved();
      }
    }
  }

  function showUnpinGlow(on) { el.classList.toggle('unpin-glow', on); }

  function run(result, opts) {
    if (result.state === S() && !result.events.length) return false;
    play.state = result.state;
    idleReset();
    hideUnpin();
    clearHint();
    apply(result.events, opts);
    render();
    persist();
    return true;
  }

  function solved() {
    const st = S();
    ctx.sound.play('chime');
    wick.setPose('glad'); audrey.setPose('glad'); mia?.setPose('glad');
    later(() => caption.say({ who: 'narrator', text: together() ? text('together') : puzzle.done }), 900);
    ctx.update((s) => {
      s.puzzles[puzzle.id] = { done: true, found: st.found.map((g) => g.slice()) };
      s.current = null;
      s.place = { scene: 'puzzle', drawer: ch ? chapter : null };
    });
    for (const th of threads.values()) th.sway = 0.4;
    el.classList.add('shimmer');
  }

  const together = () => ctx.save.together;

  // ---------------------------------------------------------------------------- actions
  function lift(id) {
    if (busyNow()) return;
    const st = S();
    if (st.phase === 'survey') { ctx.speech.label(cardById[id].label); ctx.sound.play('glass'); return; }
    run(M.lift(st, puzzle, id));
  }
  function felt() {
    const st = S();
    if (st.loose.length) run(M.putBack(st));
    hideUnpin();
  }
  function primary() {
    const st = S();
    if (busyNow()) return;
    ctx.sound.play('tick');
    if (st.phase === 'survey') run(M.close(st, puzzle));
    else if (st.phase === 'play') run(M.look(st, puzzle));
  }
  function undo() { ctx.sound.play('tick'); run(M.undo(S(), puzzle)); }
  const busyNow = () => performance.now() < busyUntil;
  function leave() {
    ctx.speech.cancel();
    if (S().phase === 'solved' || play.chapter === 'table') { const c = play.chapter; ctx.play = null; if (c === 'table') ctx.go('table'); else ctx.go('drawer', { drawer: c }); return; }
    ctx.play = null;
    persist();
    ctx.go('drawer', { drawer: chapter });
  }

  // ---------------------------------------------------------------------------- unpin
  let unpinBtn = null;
  function showUnpin(id) {
    hideUnpin();
    const st = S();
    const gi = st.groups.findIndex((g) => g.cards.includes(id) && g.done);
    if (gi < 0) return;
    const s = slot[id];
    unpinBtn = disc({ name: 'unpin', glyph: 'unpin', label: 'UNPIN', size: phone ? 64 : 72, onPress: () => { run(M.unpin(S(), puzzle, gi)); } });
    unpinBtn.dataset.ui = '1';
    unpinBtn.classList.add('floating');
    // on the card's top corner, mostly outside it, so the picture stays in view while she decides
    const bx = Math.min(vp.w - 90, Math.max(8, s.x + s.w - 40));
    const by = Math.min(vp.h - 130, Math.max(C.safeT + C.top - 6, s.y - 58));
    placeBox(unpinBtn, bx, by);
    unpinHost.appendChild(unpinBtn);
    play.unpinFor = gi;
  }
  function hideUnpin() { unpinBtn?.remove(); unpinBtn = null; play.unpinFor = null; }

  // ---------------------------------------------------------------------------- hold to look closer
  function showLens(id, x, y) {
    const e = els.get(id);
    const w = Math.min(300, R.w * 2);
    const hh = w * 1.25;
    lensEl.style.width = `${w}px`; lensEl.style.height = `${hh}px`;
    const cx = Math.max(8, Math.min(vp.w - w - 8, x - w / 2));
    const cy = Math.max(8, Math.min(vp.h - hh - 8, y - hh * 0.6));
    lensEl.style.left = `${cx}px`; lensEl.style.top = `${cy}px`;
    lensEl.innerHTML = '';
    const cv = h('canvas'); cv.width = e.face.width; cv.height = e.face.height; cv.getContext('2d').drawImage(e.face, 0, 0);
    cv.style.width = '100%'; cv.style.height = '100%';
    lensEl.appendChild(cv);
    lensEl.hidden = false; lensEl.classList.add('on');
    ctx.sound.play('glass');
  }
  const hideLens = () => { lensEl.hidden = true; lensEl.classList.remove('on'); };

  // ---------------------------------------------------------------------------- pointer input
  const boxes = () => R.slots.map((s) => ({ id: s.id, left: s.x, right: s.x + s.w, top: s.y, bottom: s.y + s.h }));
  const unbind = bindCards(el, {
    boxes,
    canHold: (id) => isUp(id),
    onTap(id) {
      const st = S();
      if (st.bench) return;
      if (st.cards[id] === 'mounted') { showUnpin(id); return; }
      hideUnpin();
      lift(id);
    },
    onFelt: felt,
    onDragStart(id) {
      hideUnpin();
      const st = S();
      if (st.phase === 'play' && st.cards[id] === 'down' && !st.bench && !busyNow()) run(M.lift(st, puzzle, id));
      const e = els.get(id);
      ghost.el?.remove();
      const g = h('div', 'ghost'); g.style.width = `${R.w}px`; g.style.height = `${R.h}px`;
      const cv = h('canvas'); cv.width = e.face.width; cv.height = e.face.height; cv.style.width = '100%'; cv.style.height = '100%';
      cv.getContext('2d').drawImage(isUp(id) ? e.face : e.back, 0, 0);
      g.appendChild(cv); el.appendChild(g);
      const s = slot[id];
      ghost.el = g; ghost.on = true; ghost.x = s.x; ghost.y = s.y; ghost.vx = 0; ghost.vy = 0; ghost.tx = s.x; ghost.ty = s.y;
      g.style.left = '0px'; g.style.top = '0px';
      e.d.classList.add('dragging');
      kick();
    },
    onDragMove(x, y) { ghost.tx = x - R.w / 2; ghost.ty = y - R.h * 0.6; kick(); },
    onDrop(from, to) {
      ghost.on = false; ghost.el?.remove(); ghost.el = null;
      els.get(from)?.d.classList.remove('dragging');
      if (to && S().cards[to] === 'down') lift(to);
      render();
    },
    onHold(id, x, y) { showLens(id, x, y); },
    onHoldEnd() { hideLens(); },
  });

  // keyboard: arrows move, Enter lifts, Escape puts back, L looks
  let focusIdx = 0;
  const onKey = (e) => {
    if (destroyed) return;
    const n = R.slots.length; const cols = grid[0];
    if (['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp'].includes(e.key)) {
      focusIdx = (focusIdx + ({ ArrowRight: 1, ArrowLeft: -1, ArrowDown: cols, ArrowUp: -cols })[e.key] + n) % n;
      els.get(R.slots[focusIdx].id).d.focus(); e.preventDefault();
    } else if (e.key === 'Enter' && document.activeElement?.classList.contains('card')) { lift(document.activeElement.dataset.id); e.preventDefault(); }
    else if (e.key === 'Escape') felt();
    else if (e.key === 'l' || e.key === 'L') { const id = document.activeElement?.dataset?.id; if (id && isUp(id)) { const r = slot[id]; showLens(id, r.x + r.w / 2, r.y + r.h / 2); later(hideLens, 1500); } }
  };
  addEventListener('keydown', onKey);

  // ---------------------------------------------------------------------------- hints
  function clearHint() { hintEl.hidden = true; bands.innerHTML = ''; if (S().hint) S().hint = 0; pips.querySelectorAll('i').forEach((p) => p.classList.remove('on')); wick.setPose('idle'); }

  function placeHintLens(id) {
    const s = slot[id];
    hintEl.hidden = false;
    hintEl.style.width = `${R.w + 26}px`; hintEl.style.height = `${R.h + 26}px`;
    hintEl.style.transform = `translate(${s.x - 13}px, ${s.y - 13}px)`;
  }

  async function hint() {
    const st = S();
    if (st.phase === 'solved' || busyNow()) return;
    ctx.sound.play('hint');
    if (st.bench) { benchHintStep(); return; }
    const target = hintTarget(puzzle, st);
    if (!target) return;
    const rung = Math.min(3, (st.hint || 0) + 1);
    st.hint = rung;
    pips.querySelectorAll('i').forEach((p, i) => p.classList.toggle('on', i < rung));
    persistQuiet();
    if (rung === 1) {
      placeHintLens(target.first);
      bands.innerHTML = '';
      wick.setPose('pointing'); audrey.setPose('pointing'); later(() => { if (S().hint === 1) { wick.setPose('idle'); audrey.setPose('idle'); } }, 2500);
      caption.say(puzzle.mode === 'memory' ? SYSTEM.hint1m[0] : SYSTEM.hint1[0]); // a memory board also gets a way to remember
    } else if (rung === 2) {
      placeHintLens(target.first);
      const rows = new Set(target.cards.filter((c) => c !== target.first).map((c) => Math.round(slot[c].y)));
      bands.innerHTML = '';
      for (const y of rows) { const b = h('div', 'band'); b.style.top = `${y - 8}px`; b.style.height = `${R.h + 16}px`; b.style.left = `${R.x - 8}px`; b.style.width = `${R.bw + 16}px`; bands.appendChild(b); }
      caption.say(target.kind === 'unpin' ? SYSTEM.stuck[1] : SYSTEM.hint2[0]);
      if (target.kind === 'unpin') showUnpin(target.first); // the button itself, not just a glow
    } else {
      st.hint = 0;
      pips.querySelectorAll('i').forEach((p) => p.classList.remove('on'));
      bands.innerHTML = '';
      caption.say(SYSTEM.hint3[0]);
      busyUntil = performance.now() + 4000;
      if (target.kind === 'unpin') { await sleep(900); play.state = M.unpin(S(), puzzle, target.group).state; apply([{ type: 'unpin' }]); hideUnpin(); hintEl.hidden = true; render(); persist(); busyUntil = 0; return; }
      placeHintLens(target.first);
      await sleep(700);
      if (destroyed) return;
      let cur = S();
      if (cur.loose.some((l) => !target.cards.includes(l))) { const r = M.putBack(cur); play.state = r.state; apply(r.events); render(); cur = S(); await sleep(450); }
      const order = target.cards.slice().sort((a, b) => (cur.cards[a] === 'up' ? -1 : 0) - (cur.cards[b] === 'up' ? -1 : 0));
      for (const id of order) {
        if (destroyed) return;
        if (S().cards[id] !== 'down') continue;
        placeHintLens(id);
        await sleep(520);
        const r = M.lift(S(), puzzle, id);
        play.state = r.state; hintEl.hidden = true;
        apply(r.events, { quiet: true }); render();
        await sleep(520);
      }
      hintEl.hidden = true;
      busyUntil = 0;
      persist();
    }
  }

  function persistQuiet() { persist(); }

  async function benchHintStep() {
    const b = M.benchHint(S(), puzzle);
    if (!b) return;
    ctx.speech.cancel(); caption.say(SYSTEM.hint3[0]);
    benchPlaceCard(b.id, b.slot);
  }

  // ---------------------------------------------------------------------------- the stage bench
  let benchSel = null;
  function openBench() {
    if (benchEl || !S().bench) return;
    const st = S();
    const set = M.setFor(puzzle, st.bench.cards);
    const nw = Math.round(R.w * 1.15 * (vp.w < 500 ? 0.75 : 1) * (K === 'land' ? 1 : 0.95));
    const nh = Math.round(nw * 1.25);
    const tray = h('div', 'bench');
    const bx = R.x - R.pad - RIM; const bwid = R.bw + 2 * (R.pad + RIM);
    const bhh = Math.min(R.bh + 2 * (R.pad + RIM), nh * 2 + 70);
    placeBox(tray, bx, R.y - R.pad - RIM, bwid, bhh);
    tray.dataset.ui = '1';
    tray.innerHTML = '<div class="bench-edge"></div>';
    const gapN = Math.max(12, (bwid - nw * 3) / 4);
    const nests = [];
    for (let i = 0; i < 3; i += 1) {
      const n = h('div', 'nest', { 'data-btn': `nest${i + 1}`, role: 'button', 'aria-label': `Place ${i + 1}` });
      placeBox(n, gapN + i * (nw + gapN), 16, nw, nh); n.innerHTML = `<i>${i + 1}</i>`;
      tray.appendChild(n); nests.push(n);
      if (i < 2) { const a = h('div', 'arrow'); placeBox(a, gapN + (i + 1) * (nw + gapN) - gapN / 2 - 14, 16 + nh / 2 - 14, 28, 28); a.innerHTML = '<svg viewBox="0 0 28 28"><path d="M5 14h16M15 7l7 7-7 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>'; tray.appendChild(a); }
    }
    const tcards = new Map();
    st.bench.cards.forEach((id, i) => {
      const c = h('div', 'bcard', { 'data-btn': `bcard-${id}`, role: 'button', 'aria-label': cardById[id].label });
      c.style.width = `${nw}px`; c.style.height = `${nh}px`;
      const cv = h('canvas'); cv.width = els.get(id).face.width; cv.height = els.get(id).face.height; cv.style.width = '100%'; cv.style.height = '100%';
      cv.getContext('2d').drawImage(els.get(id).face, 0, 0);
      c.appendChild(cv); tray.appendChild(c); tcards.set(id, c);
      c.dataset.home = String(i);
    });
    el.appendChild(tray);
    benchEl = { tray, nests, tcards, nw, nh, gapN, arrows: [...tray.querySelectorAll('.arrow')], order: set.order };
    for (const id of st.bench.cards) els.get(id).d.classList.add('inbench');
    layoutBench();
    tray.classList.add('down');
    // input: tap a card then a nest, or drag a card to a nest
    for (const [id, c] of tcards) {
      let drag = null;
      c.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); c.setPointerCapture(e.pointerId); drag = { x: e.clientX, y: e.clientY, moved: false }; });
      c.addEventListener('pointermove', (e) => { if (!drag) return; const dx = e.clientX - drag.x; const dy = e.clientY - drag.y; if (Math.hypot(dx, dy) > 8) { drag.moved = true; c.classList.add('drag'); c.style.transform = `translate(${dx}px, ${dy}px)`; } });
      c.addEventListener('pointerup', (e) => {
        if (!drag) return;
        const d = drag; drag = null; c.classList.remove('drag'); c.style.transform = '';
        if (d.moved) { const n = nestAt(e.clientX, e.clientY); if (n >= 0) benchPlaceCard(id, n); else layoutBench(); }
        else { benchSel = benchSel === id ? null : id; markSel(); }
      });
    }
    nests.forEach((n, i) => bindPress(n, () => { if (benchSel) { benchPlaceCard(benchSel, i); benchSel = null; markSel(); } }));
  }
  const nestAt = (x, y) => benchEl.nests.findIndex((n) => { const r = n.getBoundingClientRect(); return x > r.left - 20 && x < r.right + 20 && y > r.top - 20 && y < r.bottom + 20; });
  function markSel() { for (const [id, c] of benchEl.tcards) c.classList.toggle('sel', id === benchSel); }
  function layoutBench() {
    if (!benchEl) return;
    const st = S(); const b = st.bench;
    const { nw, nh, gapN } = benchEl;
    const tray = benchEl.tray;
    const free = b ? b.cards.filter((id) => !b.slots.includes(id)) : [];
    for (const [id, c] of benchEl.tcards) {
      const si = b ? b.slots.indexOf(id) : benchEl.order.indexOf(id);
      if (si >= 0) { c.style.left = `${gapN + si * (nw + gapN)}px`; c.style.top = '16px'; } else {
        const k = free.indexOf(id);
        c.style.left = `${gapN + k * (nw + gapN)}px`; c.style.top = `${16 + nh + 24}px`;
      }
    }
    if (b) { const ar = M.benchArrows(b, benchEl.order); benchEl.arrows.forEach((a, i) => a.classList.toggle('glow', ar[i])); }
  }
  function benchPlaceCard(id, n) {
    const r = M.benchPlace(S(), puzzle, id, n);
    if (r.state === S()) { layoutBench(); return; }
    play.state = r.state; idleReset();
    ctx.sound.play('tick');
    layoutBench();
    const arrows = M.benchArrows(r.state.bench || { slots: benchEl.order }, benchEl.order);
    if (arrows.some(Boolean) && r.state.bench) ctx.sound.play('benchStep');
    if (r.events.some((e) => e.type === 'bench-done')) {
      benchEl.arrows.forEach((a) => a.classList.add('glow'));
      later(() => { benchEl.tray.classList.remove('down'); later(() => { benchEl?.tray.remove(); benchEl = null; for (const x of els.values()) x.d.classList.remove('inbench'); render(); }, 450); }, 600);
      apply(r.events); persist();
    } else { apply(r.events.filter((e) => e.type !== 'mount')); persist(); render(); }
  }

  // ---------------------------------------------------------------------------- turns and idle
  function renderTurn() {
    if (!together()) return;
    el.dataset.turn = S().turn;
    audrey.el.classList.toggle('turn', S().turn === 'audrey');
    mia?.el.classList.toggle('turn', S().turn === 'mia');
  }
  function idleReset() {
    clearTimeout(idleTimer); idleDone = false;
    // the very first puzzle has no demonstration, so Wick shows the lens early, once
    const firstEver = puzzle.id === 'little-1' && !ctx.save.puzzles['little-1']?.done;
    idleTimer = setTimeout(() => {
      if (destroyed || document.hidden || idleDone || S().phase === 'solved') return;
      idleDone = true;
      if (firstEver && !S().hint && !S().groups.length && !busyNow()) hint();
      wick.setPose('thinking'); hintBtn.classList.add('glint'); later(() => { hintBtn.classList.remove('glint'); wick.setPose('idle'); }, 2600);
    }, 25000);
  }

  // ---------------------------------------------------------------------------- start
  render();
  renderTurn();
  if (S().bench) later(openBench, 200);
  const first = !args.resume && !args.keep;
  const intro = S().phase === 'solved' ? { who: 'narrator', text: puzzle.done } : S().bench ? SYSTEM.stages[0] : { who: 'narrator', text: puzzle.instr };
  caption.say(intro, { speak: first });
  if (S().phase === 'solved') { el.classList.add('shimmer'); }
  idleReset();
  ctx.speech.prepare([{ who: 'narrator', text: puzzle.instr }, { who: 'narrator', text: puzzle.done }, ...expandSets(puzzle).filter((s) => s.cards.length === 2 || true).slice(0, 8).map((s) => ({ who: 'narrator', text: s.say }))]);
  const ready = Promise.all([roomReady, ...faceJobs]);
  const onVisible = () => { if (!document.hidden) kick(); };
  document.addEventListener('visibilitychange', onVisible);

  // ---------------------------------------------------------------------------- test hook
  const cx = (id) => rectOf(els.get(id).d);
  return {
    ready,
    busy: () => busyNow() || (puzzle.mode !== 'open' && [...els.keys()].some((id) => !isSettled(play.tiles.get(id), isUp(id)))),
    destroy() {
      destroyed = true;
      atm.destroy();
      cancelAnimationFrame(raf);
      clearTimeout(idleTimer);
      for (const t of timers) clearTimeout(t);
      unbind();
      removeEventListener('keydown', onKey);
      document.removeEventListener('visibilitychange', onVisible);
      ghost.el?.remove();
    },
    pause() { cancelAnimationFrame(raf); raf = 0; },
    resume() { kick(); },
    shown() { render(); },
    state() {
      const st = S();
      const rest = M.remainingGroups(puzzle, st);
      return {
        puzzle: {
          id: puzzle.id, mode: puzzle.mode, phase: st.phase, ways: puzzle.ways ?? null,
          cards: puzzle.cards.map((c) => ({ id: c.id, label: c.label, state: st.cards[c.id], group: st.groups.findIndex((g) => g.cards.includes(c.id)), rect: cx(c.id) })),
          loose: st.loose.slice(), stuck: st.stuck, hint: st.hint || 0,
          solution: rest.length ? [...st.groups.filter((g) => g.done).map((g) => g.cards.slice()), ...rest] : st.groups.filter((g) => g.done).map((g) => g.cards.slice()),
          remaining: rest,
          bench: st.bench ? { slots: st.bench.slots.slice(), cards: st.bench.cards.slice() } : null,
        },
      };
    },
    next() {
      const st = S();
      if (st.phase === 'solved') return null;
      if (st.bench && benchEl) {
        const b = M.benchHint(st, puzzle);
        if (!b) return null;
        const cardEl = benchEl.tcards.get(b.id); const nest = benchEl.nests[b.slot];
        return { steps: [rectOf(cardEl), rectOf(nest)].map((r) => ({ x: r.x, y: r.y })), why: 'place a stage' };
      }
      if (st.phase === 'survey') { const r = lookBtn ? rectOf(lookBtn) : null; return r ? { steps: [{ x: r.x, y: r.y }], why: 'close the drawer' } : null; }
      if (st.stuck) {
        const t = hintTarget(puzzle, st);
        if (unpinBtn) { const r = rectOf(unpinBtn); return { steps: [{ x: r.x, y: r.y }], why: 'unpin' }; }
        const r = cx(t.first);
        return { steps: [{ x: r.x, y: r.y }], why: 'select the pair to take apart' };
      }
      const t = hintTarget(puzzle, { ...st, hint: 0 });
      if (!t) return null;
      const needed = t.cards.filter((c) => st.cards[c] === 'down');
      if (st.loose.some((l) => !t.cards.includes(l)) || (st.loose.length === 2)) {
        const d = R.x - R.pad - 10;
        return { steps: [{ x: Math.max(4, d), y: R.y + R.bh / 2 }], why: 'put the loose cards back' };
      }
      return { steps: needed.map((c) => { const r = cx(c); return { x: r.x, y: r.y }; }), why: 'lift and lay' };
    },
  };
}
