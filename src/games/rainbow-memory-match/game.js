import Matter from 'matter-js';
import { portrait } from '../../kit/wood.js';
import { loop } from '../../kit/motion.js';
import { createWorld } from '../../kit/physics.js';
import { pointFrom } from '../../kit/touch.js';
import { bindPress } from '../../press.js';
import './game.css';
import {
  AGAIN,
  BACK_THEMES,
  CROWN_ICON,
  GOLD_CORNER,
  HOME,
  LEVELS_ICON,
  NEXT,
  SPARKLE,
  STAR,
  TURN_HEART,
  cardBackMarkup,
  castRowMarkup,
  freeTileMarkup,
  friendMarkup,
  friendName,
  rimFor,
  ruleBadge,
  sizeIcon,
  soloModeMarkup,
  turnsModeMarkup,
} from './art.js';
import { createTile, flick, isSettled, landedSpeed, nudgeTile, snapTile, stepTile } from './flip.js';
import { nearestIndex } from './hit.js';
import {
  WORLDS,
  levelById,
  nextLevelId,
  nextWorldId,
  openLevels,
  sanitizeProgress,
  startWorld,
  worldById,
  worldDone,
  worldLevels,
} from './levels.js';
import {
  CHROME,
  SIZES,
  award,
  buildDeck,
  buildLevelDeck,
  chooseGrid,
  facesFor,
  firstTurn,
  hintFor,
  noteFor,
  turnAfter,
  turnedColumns,
  voicesFor,
} from './logic.js';
import { createTableSound } from './sound.js';
import { createSpeech } from './speech.js';

const STORAGE_KEY = 'sparkle-games:rainbow-memory-match';
const PEEK_GUARD_MS = 800;
const TAP_CLICK_MS = 700;
const HINT_MS = 2200;
const FAIRY_PEEK_MS = 1700;
const FREE = { preview: 1600, look: 1300 };
const BEAD = 20;
const BACKS = Object.fromEntries(BACK_THEMES.map((theme) => [theme, cardBackMarkup(theme)]));

function loadProgress() {
  try {
    return sanitizeProgress(JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null'));
  } catch {
    return sanitizeProgress(null);
  }
}

function levelSetup(level) {
  const world = worldById(level.world);
  return { level, size: level.pairs * 2, back: world.back, look: level.look, preview: level.preview };
}

function freeSetup(size) {
  return { level: null, size, back: 'classic', look: FREE.look, preview: FREE.preview };
}

export function mount(root, { audio, onHome }) {
  const sounds = createTableSound(audio);
  const speech = createSpeech(audio);

  root.innerHTML = `
    <section class="screen" data-game="rainbow-memory-match">
      <div class="mem-play" hidden>
        <div class="mem-tray mem-tray-pink" hidden>
          <div class="mem-badge">${portrait('audrey', { id: 'mem-tray-audrey' })}</div>
          <div class="mem-tokens"></div>
        </div>
        <div class="mem-tray mem-tray-purple" hidden>
          <div class="mem-badge">${portrait('mia', { id: 'mem-tray-mia' })}</div>
          <div class="mem-tokens"></div>
        </div>
        <div class="mem-board-wrap">
          <div class="mem-board"></div>
        </div>
      </div>
      <div class="mem-turn" hidden aria-hidden="true">${TURN_HEART}</div>
      <div class="mem-parade" hidden><div class="mem-parade-track"></div></div>
      <div class="splash mem-menu">
        <div class="splash-card mem-menu-card">
          <p class="game-kicker">Memory</p>
          <div class="mem-cast" aria-hidden="true">${castRowMarkup()}</div>
          <div class="mem-modes">
            <button class="mem-mode" type="button" data-mode="solo" aria-pressed="false" aria-label="One board, with Audrey">
              ${soloModeMarkup()}
            </button>
            <button class="mem-mode" type="button" data-mode="turns" aria-pressed="false" aria-label="Take turns, Audrey and Mia">
              ${turnsModeMarkup()}
            </button>
          </div>
          <div class="mem-worlds"></div>
          <div class="mem-strip"></div>
        </div>
      </div>
      <div class="celebrate" hidden>
        <div class="yay-block">
          <div class="mem-host"></div>
          <p class="yay">Together</p>
        </div>
        <div class="mem-cele-bottom">
          <div class="mem-cele-stars" hidden></div>
          <div class="mem-acts">
            <button class="mem-act mem-act-levels" type="button" aria-label="Levels">${LEVELS_ICON}</button>
            <button class="mem-act mem-act-again" type="button" aria-label="Again">${AGAIN}</button>
            <button class="mem-act mem-act-next" type="button" aria-label="Next">${NEXT}</button>
          </div>
        </div>
      </div>
      <button class="home-btn" type="button" aria-label="Home">${HOME}</button>
      <button class="mem-top-btn mem-menu-btn" type="button" aria-label="Levels" hidden>${LEVELS_ICON}</button>
      <button class="mem-top-btn mem-hint" type="button" aria-label="Hint" hidden>${SPARKLE}</button>
      <div class="ground" aria-hidden="true"></div>
      <div class="mem-live" aria-live="polite"></div>
    </section>
  `;

  const screen = root.querySelector('.screen');
  const playEl = screen.querySelector('.mem-play');
  const boardWrap = screen.querySelector('.mem-board-wrap');
  const board = screen.querySelector('.mem-board');
  const pinkTray = screen.querySelector('.mem-tray-pink');
  const purpleTray = screen.querySelector('.mem-tray-purple');
  const pinkTokens = pinkTray.querySelector('.mem-tokens');
  const purpleTokens = purpleTray.querySelector('.mem-tokens');
  const turnEl = screen.querySelector('.mem-turn');
  const paradeEl = screen.querySelector('.mem-parade');
  const paradeTrack = screen.querySelector('.mem-parade-track');
  const splash = screen.querySelector('.mem-menu');
  const worldsEl = screen.querySelector('.mem-worlds');
  const stripEl = screen.querySelector('.mem-strip');
  const celebrateEl = screen.querySelector('.celebrate');
  const hostEl = screen.querySelector('.mem-host');
  const celeStars = screen.querySelector('.mem-cele-stars');
  const levelsBtn = screen.querySelector('.mem-act-levels');
  const againBtn = screen.querySelector('.mem-act-again');
  const nextBtn = screen.querySelector('.mem-act-next');
  const homeBtn = screen.querySelector('.home-btn');
  const menuBtn = screen.querySelector('.mem-menu-btn');
  const hintBtn = screen.querySelector('.mem-hint');
  const live = screen.querySelector('.mem-live');
  const modeButtons = [...screen.querySelectorAll('.mem-mode')];

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const progress = loadProgress();
  const fingers = new Map();
  const timers = new Set();
  const seen = new Set();
  const glimpsed = new Set();
  const catches = [];

  let alive = true;
  let stopLoop = null;
  let dropWorld = null;
  let dropUnsub = null;
  let phase = 'menu';
  let mode = progress.mode;
  let picked = startWorld(progress);
  let round = null;
  let rounds = 0;
  let cards = [];
  let twoPlayer = false;
  let turn = 'pink';
  let busy = false;
  let open = [];
  let found = [];
  let foundCount = 0;
  let totalPairs = 0;
  let previewTimer = 0;
  let previewReadyAt = 0;
  let liftedAt = -Infinity;
  let voices = new Map();
  let hintTimer = 0;
  let crowned = false;

  function later(fn, ms) {
    const id = setTimeout(() => {
      timers.delete(id);
      if (!alive) return;
      fn();
    }, ms);
    timers.add(id);
    return id;
  }

  function cancel(id) {
    if (!id) return;
    clearTimeout(id);
    timers.delete(id);
  }

  function clearTimers() {
    for (const id of timers) clearTimeout(id);
    timers.clear();
    previewTimer = 0;
    hintTimer = 0;
  }

  function haltLoop() {
    if (!stopLoop) return;
    const halt = stopLoop;
    stopLoop = null;
    halt();
  }

  function clearDrops() {
    for (const drop of catches) {
      drop.bead.remove();
      drop.token.classList.add('is-in');
      dropWorld?.remove(drop.body);
      for (const wall of drop.cup) dropWorld?.remove(wall);
    }
    catches.length = 0;
    dropUnsub?.();
    dropUnsub = null;
    dropWorld?.destroy();
    dropWorld = null;
  }

  function ensureWorld() {
    if (dropWorld) return dropWorld;
    dropWorld = createWorld({
      width: Math.max(320, screen.clientWidth),
      height: Math.max(320, screen.clientHeight),
      gravity: 1.05,
    });
    dropUnsub = dropWorld.onContact((pair) => {
      const body = pair.bodyA?.label === 'bead' ? pair.bodyA : pair.bodyB?.label === 'bead' ? pair.bodyB : null;
      if (!body) return;
      const speed = Math.hypot(body.velocity?.x || 0, body.velocity?.y || 0);
      if (speed > 0.12) sounds.land();
    });
    return dropWorld;
  }

  function readStored() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      return raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
    } catch {
      return {};
    }
  }

  function save() {
    const stored = readStored();
    progress.done = sanitizeProgress({ done: [...sanitizeProgress(stored).done, ...progress.done] }).done;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        ...stored,
        v: Number.isInteger(stored.v) && stored.v > 1 ? stored.v : 1,
        done: progress.done,
        mode,
        last: progress.last,
      }));
    } catch {
      // Private mode can block storage. The visit still keeps its stars.
    }
  }

  function tapClick() {
    return performance.now() - liftedAt < TAP_CLICK_MS;
  }

  function onLift() {
    liftedAt = performance.now();
  }

  window.addEventListener('pointerup', onLift, true);

  function press(el, fn) {
    bindPress(el, (event) => {
      if (event.type === 'click' && tapClick()) return;
      audio.unlockFromGesture();
      fn(event);
    });
  }

  function nudge(el) {
    el.classList.remove('is-wiggle');
    void el.offsetWidth;
    el.classList.add('is-wiggle');
    later(() => el.classList.remove('is-wiggle'), 420);
  }

  function resize() {
    applyLayout();
  }

  const observer = new ResizeObserver(() => resize());
  observer.observe(screen);

  function boardSpace() {
    const mat = twoPlayer ? CHROME.mat * 2 : 0;
    return { width: boardWrap.clientWidth - mat, height: boardWrap.clientHeight - mat };
  }

  function applyLayout() {
    if (playEl.hidden || !totalPairs) return;
    const { width, height } = boardSpace();
    if (width < 40 || height < 40) return;
    const grid = chooseGrid(totalPairs * 2, width, height, CHROME.gap);
    const card = Math.max(1, Math.min(CHROME.maxCard, Math.floor(grid.size)));
    board.style.gridTemplateColumns = `repeat(${grid.cols}, ${card}px)`;
    board.style.gridTemplateRows = `repeat(${grid.rows}, ${card}px)`;
    board.style.gap = `${CHROME.gap}px`;
  }

  function paintTile(card) {
    if (!card.tile || !card.tiltEl) return;
    const t = card.tile;
    // One face at a time. Older iPads drop children that rely on backface-visibility.
    const showFront = t.angle >= 90;
    const faceAngle = showFront ? t.angle - 180 : t.angle;
    card.el.classList.toggle('is-front', showFront);
    card.tiltEl.style.transform = `translate3d(0, ${t.y.toFixed(2)}px, 0) rotate(${t.tilt.toFixed(2)}deg)`;
    card.inner.style.transform = `rotateY(${faceAngle.toFixed(2)}deg)`;
    if (card.edgeEls) {
      const edge = Math.abs(Math.sin((t.angle * Math.PI) / 180));
      const opacity = edge < 0.45 ? 0 : Math.min(1, (edge - 0.45) / 0.4);
      for (const el of card.edgeEls) el.style.opacity = String(opacity);
    }
    const lift = Math.max(0, -t.y);
    const scale = (0.86 + Math.min(0.2, lift / 180)).toFixed(3);
    card.shadow.style.opacity = String(Math.max(0.15, 0.34 - lift / 280));
    card.shadow.style.transform = `translate3d(0, ${(lift * 0.18).toFixed(2)}px, 0) scale(${scale}, 1)`;
  }

  function restCard(card) {
    setLabel(card);
    if (card.waitLand) {
      card.waitLand = false;
      if (phase === 'preview' && cards.every((item) => !item.waitLand)) {
        cancel(previewTimer);
        previewReadyAt = performance.now() + PEEK_GUARD_MS;
        previewTimer = later(() => endPreview(), round.preview);
      }
    }
    const done = card.pending;
    card.pending = null;
    done?.();
  }

  function ensureLoop() {
    if (stopLoop || reduced) return;
    stopLoop = loop((dt) => {
      for (const card of cards) {
        if (!card.tile || card.resting) continue;
        const beforeY = card.tile.y;
        const beforeVy = card.tile.vy;
        const beforeAngle = card.tile.angle;
        stepTile(card.tile, card.up, dt);
        paintTile(card);
        if (card.up && !card.noted && beforeAngle < 90 && card.tile.angle >= 90) {
          card.noted = true;
          sounds.friend(noteFor(card.friend, card.face, voices.get(card.friend)), {
            baby: card.face === 'baby',
          });
        }
        if (!card.quiet && landedSpeed(beforeY, beforeVy, card.tile) > 140) sounds.land();
        if (isSettled(card.tile, card.up)) {
          card.resting = true;
          snapTile(card.tile, card.up);
          paintTile(card);
          restCard(card);
        }
      }
      if (catches.length && dropWorld) {
        dropWorld.step(dt);
        syncCatches();
      }
      const moving = cards.some((card) => card.tile && !card.resting) || catches.length > 0;
      if (!moving) haltLoop();
    });
  }

  function syncCatches() {
    const now = performance.now();
    for (let i = catches.length - 1; i >= 0; i -= 1) {
      const drop = catches[i];
      const place = dropWorld.place(drop.body);
      drop.bead.style.transform = `translate3d(${(place.x - BEAD).toFixed(1)}px, ${(place.y - BEAD).toFixed(1)}px, 0) rotate(${place.angle.toFixed(3)}rad)`;
      const speed = Math.hypot(drop.body.velocity?.x || 0, drop.body.velocity?.y || 0);
      const near = Math.hypot(place.x - drop.to.x, place.y - drop.to.y) < BEAD * 1.8;
      if ((near && (drop.body.isSleeping || speed < 0.08)) || now - drop.born > 1700) {
        drop.bead.remove();
        drop.token.classList.add('is-in');
        dropWorld.remove(drop.body);
        for (const wall of drop.cup) dropWorld.remove(wall);
        catches.splice(i, 1);
      }
    }
  }

  function setTurn(next, announce) {
    turn = next;
    pinkTray.classList.toggle('is-turn', twoPlayer && turn === 'pink');
    purpleTray.classList.toggle('is-turn', twoPlayer && turn === 'purple');
    playEl.dataset.turn = turn;
    turnEl.dataset.turn = turn;
    if (!twoPlayer) {
      live.textContent = '';
      return;
    }
    live.textContent = turn === 'pink' ? "Audrey's turn" : "Mia's turn";
    if (!announce) return;
    sounds.turn(turn === 'pink');
    turnEl.classList.remove('is-hop');
    void turnEl.offsetWidth;
    turnEl.classList.add('is-hop');
  }

  function setLabel(card) {
    const showing = card.up || card.matched;
    card.el.setAttribute('aria-label', showing ? friendName(card.friend, card.shown) : 'Card');
  }

  function makeCard(spec, index, back) {
    const el = document.createElement('button');
    el.type = 'button';
    el.className = 'mem-card is-up is-front';
    el.dataset.key = spec.key;
    el.dataset.friend = spec.friend;
    if (spec.special) el.dataset.special = spec.special;
    el.innerHTML = `
      <span class="mem-shadow" aria-hidden="true"></span>
      <span class="mem-tilt">
        <span class="mem-inner">
          <span class="mem-edge mem-edge-left" aria-hidden="true"></span>
          <span class="mem-edge mem-edge-right" aria-hidden="true"></span>
          <span class="mem-face mem-back">${BACKS[back] || BACKS.classic}</span>
          <span class="mem-face mem-front" data-face="${spec.face}" style="--rim:${rimFor(spec.friend)}">${friendMarkup(spec.friend)}${spec.special === 'golden' ? GOLD_CORNER : ''}</span>
        </span>
      </span>
    `;
    const tile = createTile({
      angle: 180,
      y: reduced ? 0 : -36 - index * 11,
      tilt: reduced ? 0 : ((index % 3) - 1) * 3.5,
    });
    const card = {
      ...spec,
      shown: spec.face,
      el,
      tiltEl: el.querySelector('.mem-tilt'),
      inner: el.querySelector('.mem-inner'),
      shadow: el.querySelector('.mem-shadow'),
      edgeEls: el.querySelectorAll('.mem-edge'),
      tile,
      up: true,
      matched: false,
      resting: reduced,
      quiet: true,
      noted: true,
      waitLand: !reduced,
      pending: null,
    };
    el.card = card;
    setLabel(card);
    paintTile(card);
    return card;
  }

  function pickMode(next, remember) {
    mode = next;
    for (const button of modeButtons) {
      const on = button.dataset.mode === next;
      button.classList.toggle('is-picked', on);
      button.setAttribute('aria-pressed', on ? 'true' : 'false');
    }
    if (remember) save();
  }

  function deal(setup) {
    clearTimers();
    clearDrops();
    haltLoop();
    round = setup;
    twoPlayer = mode === 'turns';
    phase = 'preview';
    busy = true;
    open = [];
    found = [];
    foundCount = 0;
    seen.clear();
    glimpsed.clear();
    splash.hidden = true;
    celebrateEl.hidden = true;
    paradeEl.hidden = true;
    paradeTrack.replaceChildren();
    playEl.hidden = false;
    playEl.classList.toggle('is-two', twoPlayer);
    pinkTray.hidden = !twoPlayer;
    purpleTray.hidden = !twoPlayer;
    pinkTokens.replaceChildren();
    purpleTokens.replaceChildren();
    board.replaceChildren();
    board.dataset.back = setup.back;
    board.classList.remove('is-started');
    const count = setup.size;
    totalPairs = count / 2;
    const { width, height } = boardSpace();
    const grid = chooseGrid(count, Math.max(1, width), Math.max(1, height), CHROME.gap);
    const view = screen.getBoundingClientRect();
    const cols = [grid.cols, turnedColumns(count, view.width, view.height, twoPlayer)];
    const deck = setup.level
      ? buildLevelDeck(setup.level, Math.random, cols)
      : buildDeck(count, Math.random, cols);
    voices = voicesFor(deck.map((spec) => spec.friend));
    speech.prepare([...voices.keys()].map((id) => friendName(id)));
    cards = deck.map((spec, index) => makeCard(spec, index, setup.back));
    for (const card of cards) board.appendChild(card.el);
    menuBtn.hidden = false;
    hintBtn.hidden = false;
    hintBtn.classList.add('is-resting');
    turnEl.hidden = !twoPlayer;
    if (twoPlayer) {
      setTurn(firstTurn(rounds), false);
      rounds += 1;
    } else {
      setTurn('pink', false);
    }
    applyLayout();
    previewReadyAt = performance.now() + (reduced ? PEEK_GUARD_MS : 900);
    if (reduced) {
      for (const card of cards) {
        snapTile(card.tile, true);
        paintTile(card);
        card.resting = true;
        card.waitLand = false;
      }
      previewTimer = later(() => endPreview(), setup.preview);
    } else {
      sounds.deal();
      ensureLoop();
      previewTimer = later(() => endPreview(), setup.preview + 1000);
    }
  }

  function play(setup) {
    progress.last = setup.level ? setup.level.id : 'free';
    save();
    speech.look();
    deal(setup);
  }

  function turnCard(card, up, done, { sound = false } = {}) {
    card.up = up;
    card.el.classList.toggle('is-up', up);
    card.pending = typeof done === 'function' ? done : null;
    if (reduced || !card.tile) {
      if (card.tile) snapTile(card.tile, up);
      paintTile(card);
      card.resting = true;
      const finish = card.pending;
      card.pending = null;
      setLabel(card);
      finish?.();
      return;
    }
    card.noted = false;
    card.quiet = !sound;
    flick(card.tile, up);
    card.resting = false;
    if (sound) sounds.lift();
    ensureLoop();
  }

  function flipAll(list, up, stagger, done) {
    if (!list.length) {
      done();
      return;
    }
    let pending = list.length;
    const step = () => {
      pending -= 1;
      if (pending === 0) done();
    };
    list.forEach((card, index) => {
      const go = () => turnCard(card, up, step);
      if (stagger && !reduced && index > 0) later(go, index * stagger);
      else go();
    });
  }

  function endPreview(keep = null) {
    if (phase !== 'preview') return;
    cancel(previewTimer);
    previewTimer = 0;
    phase = 'hide';
    for (const card of cards) {
      card.waitLand = false;
      glimpsed.add(card.uid);
    }
    sounds.sweep();
    if (keep) {
      open.push(keep);
      seen.add(keep.uid);
      board.classList.add('is-started');
      sounds.friend(noteFor(keep.friend, keep.face, voices.get(keep.friend)), { baby: keep.face === 'baby' });
    }
    flipAll(cards.filter((card) => card.up && !card.matched && card !== keep), false, 26, () => {
      phase = 'play';
      busy = false;
      hintBtn.classList.remove('is-resting');
    });
  }

  function choose(card) {
    if (!card || phase === 'menu' || phase === 'celebrate') return;
    if (phase === 'preview') {
      if (performance.now() < previewReadyAt) wiggle(card);
      else endPreview(card);
      return;
    }
    if (card.matched) return;
    if (phase !== 'play' || busy || card.up || open.includes(card)) {
      wiggle(card);
      return;
    }
    open.push(card);
    seen.add(card.uid);
    const second = open.length === 2;
    if (second) busy = true;
    board.classList.add('is-started');
    clearHint();
    turnCard(card, true, () => {
      if (second) judge();
    }, { sound: true });
  }

  function wiggle(card) {
    if (card?.tile && !reduced) {
      nudgeTile(card.tile);
      card.resting = false;
      card.quiet = true;
      ensureLoop();
    }
    sounds.tap();
  }

  function judge() {
    const [a, b] = open;
    if (a.key === b.key) {
      matchPair(a, b);
      return;
    }
    later(() => {
      sounds.miss();
      flipAll([a, b], false, 0, () => {
        open = [];
        busy = false;
        if (twoPlayer) setTurn(turnAfter(turn, false), true);
      });
    }, round.look);
  }

  function matchPair(a, b) {
    const golden = a.special === 'golden';
    for (const card of [a, b]) {
      card.matched = true;
      card.el.classList.add('is-matched');
      setLabel(card);
      if (golden && card.tile && !reduced) {
        card.tile.spin += card === a ? 70 : -70;
        card.resting = false;
        card.quiet = true;
      }
    }
    if (golden && !reduced) ensureLoop();
    sounds.match(noteFor(a.friend, 'plain', voices.get(a.friend)), { golden });
    speech.name(friendName(a.friend));
    later(() => reveal(a, b), reduced ? 0 : 240);
    found.push({ friend: a.friend, special: a.special, voice: noteFor(a.friend, 'plain', voices.get(a.friend)) });
    foundCount = award(foundCount, true);
    live.textContent = friendName(a.friend);
    if (foundCount >= totalPairs) wrapUp();
    if (twoPlayer) {
      const tokens = turn === 'pink' ? pinkTokens : purpleTokens;
      later(() => launchBead(a, b, tokens), reduced ? 40 : 260);
      later(() => afterMatch(a), reduced ? 160 : 640);
      return;
    }
    if (a.special === 'fairy') later(() => afterMatch(a), reduced ? 160 : 420);
    else afterMatch(a);
  }

  function reveal(a, b) {
    for (const card of [a, b]) {
      if (card.shown === 'plain') continue;
      card.shown = 'plain';
      card.el.querySelector('.mem-front').dataset.face = 'plain';
      card.el.classList.add('is-reveal');
      setLabel(card);
    }
  }

  function wrapUp() {
    phase = 'done';
    busy = true;
    clearHint();
    menuBtn.hidden = true;
    hintBtn.hidden = true;
    complete();
  }

  function afterMatch(card) {
    open = [];
    if (phase === 'done') {
      later(finish, reduced ? 280 : 520);
      return;
    }
    if (card.special === 'fairy') {
      fairyPeek();
      return;
    }
    busy = false;
  }

  function fairyPeek() {
    const hidden = cards.filter((item) => !item.matched && !item.up);
    if (!hidden.length) {
      busy = false;
      return;
    }
    phase = 'peek';
    busy = true;
    for (const card of hidden) glimpsed.add(card.uid);
    sounds.sweep();
    speech.more();
    flipAll(hidden, true, 36, () => {
      later(() => {
        sounds.sweep();
        flipAll(hidden, false, 0, () => {
          phase = 'play';
          busy = false;
        });
      }, FAIRY_PEEK_MS);
    });
  }

  function hint() {
    if (phase !== 'play' || busy) {
      nudge(hintBtn);
      sounds.tap();
      return;
    }
    const result = hintFor(cards, seen, glimpsed);
    clearHint();
    if (!result.uids.length) {
      nudge(hintBtn);
      sounds.tap();
      return;
    }
    const soft = result.kind === 'fresh';
    const lit = new Set(result.uids);
    for (const card of cards) {
      if (lit.has(card.uid)) card.el.classList.add(soft ? 'is-hint-soft' : 'is-hint');
    }
    sounds.hint(soft);
    hintTimer = later(clearHint, HINT_MS);
  }

  function clearHint() {
    cancel(hintTimer);
    hintTimer = 0;
    for (const card of cards) card.el.classList.remove('is-hint', 'is-hint-soft');
  }

  function launchBead(a, b, tokens) {
    const token = document.createElement('span');
    token.className = 'mem-token';
    token.innerHTML = friendMarkup(a.friend);
    tokens.appendChild(token);
    a.el.classList.add('is-gone');
    b.el.classList.add('is-gone');
    if (reduced) {
      token.classList.add('is-in');
      return;
    }
    const host = screen.getBoundingClientRect();
    const ar = a.el.getBoundingClientRect();
    const br = b.el.getBoundingClientRect();
    const from = {
      x: (ar.left + ar.right + br.left + br.right) / 4 - host.left,
      y: (ar.top + ar.bottom + br.top + br.bottom) / 4 - host.top,
    };
    const slot = token.getBoundingClientRect();
    const to = {
      x: slot.left + slot.width / 2 - host.left,
      y: slot.top + slot.height / 2 - host.top,
    };
    const world = ensureWorld();
    const bead = document.createElement('div');
    bead.className = 'mem-bead';
    bead.style.width = `${BEAD * 2}px`;
    bead.style.height = `${BEAD * 2}px`;
    bead.innerHTML = friendMarkup(a.friend);
    screen.appendChild(bead);
    const body = world.addBall(from.x, from.y, BEAD, {
      label: 'bead',
      restitution: 0.46,
      friction: 0.42,
      frictionAir: 0.01,
      density: 0.004,
    });
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    Matter.Body.setVelocity(body, { x: dx / 540, y: dy / 540 - 0.4 });
    Matter.Body.setAngularVelocity(body, dx >= 0 ? 0.045 : -0.045);
    const cup = [
      world.addWall(to.x, to.y + BEAD + 16, BEAD * 3.6, 18),
      world.addWall(to.x - BEAD * 1.7, to.y + 6, 16, BEAD * 3),
      world.addWall(to.x + BEAD * 1.7, to.y + 6, 16, BEAD * 3),
    ];
    catches.push({ body, bead, token, cup, to, born: performance.now() });
    ensureLoop();
  }

  function nextSetup() {
    if (!round) return null;
    if (round.level) {
      const id = nextLevelId(round.level.id);
      return id ? levelSetup(levelById(id)) : null;
    }
    const index = SIZES.indexOf(round.size);
    return index >= 0 && index < SIZES.length - 1 ? freeSetup(SIZES[index + 1]) : null;
  }

  function complete() {
    crowned = false;
    if (!round.level) return;
    const level = round.level;
    const before = worldDone(level.world, progress.done);
    if (!progress.done.includes(level.id)) {
      progress.done = sanitizeProgress({ done: [...progress.done, level.id] }).done;
    }
    save();
    crowned = !before && worldDone(level.world, progress.done);
  }

  function finish() {
    phase = 'celebrate';
    busy = true;
    clearHint();
    clearDrops();
    haltLoop();
    playEl.hidden = true;
    hintBtn.hidden = true;
    menuBtn.hidden = true;
    turnEl.hidden = true;
    celebrateEl.hidden = false;
    paradeEl.hidden = false;
    live.textContent = '';
    hostEl.innerHTML = twoPlayer
      ? `${portrait('audrey', { id: `mem-yay-a-${rounds}` })}${portrait('mia', { id: `mem-yay-m-${rounds}` })}`
      : portrait('audrey', { id: `mem-yay-a-${rounds}` });
    sounds.together();
    speech.together();
    celeStars.replaceChildren();
    celeStars.hidden = !round.level;
    if (round.level) {
      const level = round.level;
      for (const item of worldLevels(level.world)) {
        const star = document.createElement('span');
        star.className = 'mem-star';
        if (progress.done.includes(item.id)) star.classList.add('is-done');
        if (item.id === level.id) star.classList.add('is-new');
        star.innerHTML = STAR;
        celeStars.appendChild(star);
      }
      if (crowned) {
        const crown = document.createElement('span');
        crown.className = 'mem-cele-crown';
        crown.innerHTML = CROWN_ICON;
        celeStars.appendChild(crown);
        later(() => sounds.crown(), reduced ? 200 : 640);
      }
    }
    nextBtn.hidden = !nextSetup();
    showParade();
  }

  function showParade() {
    paradeTrack.replaceChildren();
    const unit = [
      ...found.filter((item) => item.special === 'golden'),
      ...found.filter((item) => item.special !== 'golden'),
    ];
    paradeEl.classList.toggle('is-still', reduced);
    const group = (list, copy) => {
      const set = document.createElement('div');
      set.className = 'mem-parade-set';
      if (copy) set.setAttribute('aria-hidden', 'true');
      list.forEach((item, index) => {
        const pal = document.createElement('span');
        pal.className = 'mem-pal';
        pal.dataset.friend = item.friend;
        pal.dataset.voice = String(item.voice);
        if (item.special === 'golden') pal.classList.add('is-golden');
        pal.style.animationDelay = `${(index % 5) * 0.18}s`;
        pal.innerHTML = `${friendMarkup(item.friend)}${item.special === 'golden' ? `<span class="mem-pal-crown">${CROWN_ICON}</span>` : ''}`;
        set.appendChild(pal);
      });
      return set;
    };
    if (reduced) {
      paradeTrack.appendChild(group(unit, false));
      return;
    }
    const padded = unit.slice();
    while (padded.length < 8) padded.push(...unit);
    paradeTrack.appendChild(group(padded, false));
    paradeTrack.appendChild(group(padded, true));
  }

  function renderMenu() {
    pickMode(mode, false);
    worldsEl.replaceChildren();
    for (const world of WORLDS) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'mem-world';
      button.dataset.world = world.id;
      button.dataset.back = world.back;
      button.setAttribute('aria-label', world.name);
      const pips = worldLevels(world.id)
        .map((level) => `<i class="${progress.done.includes(level.id) ? 'is-done' : ''}"></i>`)
        .join('');
      const crown = worldDone(world.id, progress.done) ? `<span class="mem-tile-crown">${CROWN_ICON}</span>` : '';
      button.innerHTML = `
        <span class="mem-back mem-tile-back">${BACKS[world.back]}</span>
        <span class="mem-tile-friend">${friendMarkup(world.host)}</span>
        <span class="mem-pips">${pips}</span>
        ${crown}
      `;
      press(button, () => pickWorld(world.id));
      worldsEl.appendChild(button);
    }
    const free = document.createElement('button');
    free.type = 'button';
    free.className = 'mem-world mem-world-free';
    free.dataset.world = 'free';
    free.setAttribute('aria-label', 'Free play');
    free.innerHTML = freeTileMarkup();
    press(free, () => pickWorld('free'));
    worldsEl.appendChild(free);
    renderStrip();
  }

  function pickWorld(id) {
    if (phase !== 'menu') return;
    if (picked !== id) {
      picked = id;
      sounds.tap();
    }
    renderStrip();
  }

  function renderStrip() {
    const pickedDone = picked !== 'free' && worldDone(picked, progress.done);
    const calling = pickedDone ? nextWorldId(picked, progress.done) : null;
    for (const tile of worldsEl.children) {
      const on = tile.dataset.world === picked;
      tile.classList.toggle('is-picked', on);
      tile.classList.toggle('is-next', tile.dataset.world === calling);
      tile.setAttribute('aria-pressed', on ? 'true' : 'false');
    }
    stripEl.replaceChildren();
    stripEl.dataset.world = picked;
    if (picked === 'free') {
      const names = { 6: 'Small game', 12: 'Medium game', 16: 'Big game' };
      SIZES.forEach((size, index) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'mem-level mem-size';
        button.dataset.size = String(size);
        button.style.setProperty('--i', String(index));
        button.setAttribute('aria-label', names[size]);
        button.innerHTML = sizeIcon(size);
        press(button, () => {
          if (phase !== 'menu') return;
          play(freeSetup(size));
        });
        stripEl.appendChild(button);
      });
      return;
    }
    const world = worldById(picked);
    const openIds = openLevels(progress.done);
    const levels = worldLevels(world.id);
    const nextUp = levels.find((level) => openIds.has(level.id) && !progress.done.includes(level.id));
    levels.forEach((level, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'mem-level';
      button.dataset.level = level.id;
      button.style.setProperty('--i', String(index));
      button.setAttribute('aria-label', `Level ${index + 1}`);
      const done = progress.done.includes(level.id);
      const awake = openIds.has(level.id);
      button.classList.toggle('is-done', done);
      button.classList.toggle('is-sleep', !awake);
      button.classList.toggle('is-next', level === nextUp);
      if (!awake) button.setAttribute('aria-disabled', 'true');
      button.innerHTML = `
        ${sizeIcon(level.pairs * 2, world.colors)}
        ${ruleBadge(facesFor(level))}
        ${done ? `<span class="mem-level-star">${STAR}</span>` : ''}
      `;
      press(button, () => {
        if (phase !== 'menu') return;
        if (!openIds.has(level.id)) {
          sleepy(button);
          return;
        }
        play(levelSetup(level));
      });
      stripEl.appendChild(button);
    });
  }

  function sleepy(button) {
    nudge(button);
    sounds.tap();
    speech.next();
    const awake = stripEl.querySelector('.mem-level.is-next');
    if (!awake) return;
    awake.classList.remove('is-call');
    void awake.offsetWidth;
    awake.classList.add('is-call');
    later(() => awake.classList.remove('is-call'), 1400);
  }

  function showMenu() {
    clearTimers();
    clearDrops();
    haltLoop();
    clearHint();
    phase = 'menu';
    busy = false;
    open = [];
    playEl.hidden = true;
    celebrateEl.hidden = true;
    paradeEl.hidden = true;
    paradeTrack.replaceChildren();
    hintBtn.hidden = true;
    menuBtn.hidden = true;
    turnEl.hidden = true;
    splash.hidden = false;
    live.textContent = '';
    if (round) picked = startWorld(progress);
    renderMenu();
  }

  for (const button of modeButtons) {
    press(button, () => {
      if (phase !== 'menu') return;
      if (mode !== button.dataset.mode) sounds.tap();
      pickMode(button.dataset.mode, true);
    });
  }
  press(levelsBtn, () => {
    if (phase !== 'celebrate') return;
    showMenu();
  });
  press(againBtn, () => {
    if (phase !== 'celebrate' || !round) return;
    play(round);
  });
  press(nextBtn, () => {
    if (phase !== 'celebrate') return;
    const setup = nextSetup();
    if (setup) play(setup);
    else showMenu();
  });
  press(menuBtn, () => {
    if (phase === 'menu' || phase === 'done' || phase === 'celebrate') return;
    showMenu();
  });
  press(hintBtn, hint);
  press(homeBtn, () => onHome());

  function cardFromEvent(event) {
    const direct = event.target.closest?.('.mem-card');
    if (direct && board.contains(direct) && direct.card) return direct.card;
    const point = pointFrom(event);
    const index = nearestIndex(cards.map((card) => {
      const rect = card.el.getBoundingClientRect();
      return { left: rect.left, right: rect.right, top: rect.top, bottom: rect.bottom };
    }), point.x, point.y);
    return index >= 0 ? cards[index] : null;
  }

  function onPointerDown(event) {
    if (fingers.has(event.pointerId)) return;
    const card = cardFromEvent(event);
    if (!card) return;
    if (event.cancelable) event.preventDefault();
    fingers.set(event.pointerId, card.el);
    try {
      board.setPointerCapture(event.pointerId);
    } catch {
      // Some iPad builds reject capture. The tap still counts.
    }
    audio.unlockFromGesture();
    choose(card);
  }

  function onPointerEnd(event) {
    fingers.delete(event.pointerId);
  }

  board.addEventListener('pointerdown', onPointerDown, { passive: false });
  board.addEventListener('pointerup', onPointerEnd);
  board.addEventListener('pointercancel', onPointerEnd);
  board.addEventListener('lostpointercapture', onPointerEnd);
  board.addEventListener('click', (event) => {
    event.preventDefault();
    if (tapClick()) return;
    const cardEl = event.target.closest('.mem-card');
    if (!cardEl?.card) return;
    audio.unlockFromGesture();
    choose(cardEl.card);
  });

  paradeEl.addEventListener('pointerdown', (event) => {
    const pal = event.target.closest('.mem-pal');
    if (!pal || phase !== 'celebrate') return;
    if (event.cancelable) event.preventDefault();
    audio.unlockFromGesture();
    sounds.friend(Number(pal.dataset.voice) || noteFor(pal.dataset.friend));
    pal.classList.remove('is-hop');
    void pal.offsetWidth;
    pal.classList.add('is-hop');
  }, { passive: false });

  renderMenu();
  resize();

  if (import.meta.env.DEV) {
    const params = new URLSearchParams(location.search);
    const size = Number(params.get('memory'));
    const level = levelById(params.get('memlevel'));
    if (params.get('turns') === '1') pickMode('turns', false);
    if (level) play(levelSetup(level));
    else if (SIZES.includes(size)) play(freeSetup(size));
    window.__memory = {
      state: () => ({
        phase,
        busy,
        turn,
        twoPlayer,
        round: round ? (round.level ? round.level.id : round.size) : null,
        cards: cards.map((card) => ({
          uid: card.uid,
          key: card.key,
          face: card.face,
          special: card.special,
          up: card.up,
          matched: card.matched,
        })),
      }),
      progress: () => ({ ...progress, mode }),
    };
  }

  return {
    destroy() {
      alive = false;
      haltLoop();
      clearDrops();
      sounds.destroy();
      speech.destroy();
      observer.disconnect();
      window.removeEventListener('pointerup', onLift, true);
      clearTimers();
      if (import.meta.env.DEV) delete window.__memory;
      screen.remove();
    },
  };
}
