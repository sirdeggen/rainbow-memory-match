// The save: version 3, read with no trust, with v1 migration (docs/DESIGN.md section 8).
// The storage key is a literal on purpose: the gate finds it by reading this folder.
import { PUZZLE, CHAPTER, RIBBONS } from './data.js';
import { setFor, compact, fits } from './model.js';
import { PAIR_FACTS, SPECIMENS, pairKey, makeBoard } from './pairs.js';

const STORAGE_KEY = 'sparkle-games:rainbow-memory-match';

export const SCENES = ['cabinet', 'drawer', 'puzzle', 'table', 'journal'];
export const STAMPS = ['moth', 'shell', 'leaf', 'feather', 'key', 'acorn', 'bee', 'snail'];
export const MAX_MINE = 12;
const OLD_IDS = ['meadow', 'sweets', 'night', 'castle'].flatMap((w) => [1, 2, 3, 4, 5, 6].map((n) => `${w}-${n}`));
const GOOD = (v) => v === true;
const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);
const strs = (v) => (Array.isArray(v) ? v.filter((x) => typeof x === 'string') : []);

export function defaultSave() {
  return {
    v: 3,
    together: false,
    sound: 1,
    voice: true,
    place: { scene: 'cabinet', drawer: null },
    story: { opening: false, intros: [], rests: [], ending: false },
    puzzles: {},
    returns: {},
    current: null,
    mine: [],
    table: { slots: Array.from({ length: 6 }, () => [null, null]) },
    legacy: { done: [] },
    welcomeBack: false,
  };
}

/** The puzzle a `current` entry plays: a designed puzzle, or a board made at the Sorting Table. */
export function puzzleOfCurrent(cur) {
  if (!cur) return null;
  if (cur.puzzle === 'table') return makeBoard(cur.board, cur.seed || 7);
  return PUZZLE[cur.puzzle] || null;
}

const cardIds = (p) => p.cards.map((c) => c.id);
const sameSet = (a, b) => a.length === b.length && a.every((x) => b.includes(x));

function validGroups(p, groups) {
  if (!Array.isArray(groups)) return null;
  const seen = new Set();
  const out = [];
  for (const g of groups) {
    if (!isObj(g) || !Array.isArray(g.cards) || g.cards.length < 2) return null;
    const ids = g.cards;
    if (ids.some((id) => typeof id !== 'string' || !cardIds(p).includes(id) || seen.has(id))) return null;
    ids.forEach((id) => seen.add(id));
    const full = setFor(p, ids);
    const part = !full && fits(p, ids);
    if (!full && !part) return null;
    if (g.done === true && !full) return null;
    if (full && full.order && g.done === true && ids.join() !== full.order.join()) return null;
    out.push({ cards: ids.slice(), done: g.done === true && !!full });
  }
  return out;
}

function validCompact(p, c) {
  if (!isObj(c)) return null;
  const ids = cardIds(p);
  const up = Array.isArray(c.up) ? c.up : null;
  if (!up || up.length > ids.length || up.some((id) => !ids.includes(id))) return null;
  const groups = validGroups(p, c.groups);
  if (!groups) return null;
  const seen = Array.isArray(c.seen) ? c.seen.filter((id) => ids.includes(id)) : [];
  const grouped = new Set(groups.flatMap((g) => g.cards));
  const loose = up.filter((id) => !grouped.has(id));
  if (loose.length > 2) return null;
  const phase = c.phase === 'survey' || c.phase === 'play' ? c.phase : null;
  if (!phase || (phase === 'survey' && p.mode !== 'memory')) return null;
  const turn = c.turn === 'mia' ? 'mia' : 'audrey';
  let bench = null;
  if (c.bench) {
    const full = isObj(c.bench) && Array.isArray(c.bench.cards) ? setFor(p, c.bench.cards) : null;
    if (!full || !full.order || !Array.isArray(c.bench.slots) || c.bench.slots.length !== 3) return null;
    if (c.bench.slots.some((s) => s !== null && !full.cards.includes(s))) return null;
    // keep the order she sees them in: rebuilding it from the set would solve the order puzzle for free
    if (c.bench.cards.length !== full.cards.length || new Set(c.bench.cards).size !== full.cards.length || !c.bench.cards.every((x) => full.cards.includes(x))) return null;
    bench = { cards: c.bench.cards.slice(), slots: c.bench.slots.slice() };
  }
  const doneIds = new Set(groups.filter((g) => g.done).flatMap((g) => g.cards));
  return { up: up.filter((id) => !doneIds.has(id)), groups, seen, turn, phase, bench };
}

function validBoard(board) {
  if (!Array.isArray(board) || board.length < 2 || board.length > 6) return null;
  const used = new Set();
  const out = [];
  for (const pair of board) {
    if (!Array.isArray(pair) || pair.length !== 2) return null;
    const [a, b] = pair;
    if (typeof a !== 'string' || typeof b !== 'string' || a === b || used.has(a) || used.has(b)) return null;
    if (!SPECIMENS.has(a) || !SPECIMENS.has(b) || !PAIR_FACTS.has(pairKey(a, b))) return null;
    used.add(a); used.add(b); out.push([a, b]);
  }
  return out;
}

function validCurrent(c) {
  if (!isObj(c) || typeof c.puzzle !== 'string') return null;
  let board = null;
  if (c.puzzle === 'table') {
    board = validBoard(c.board);
    if (!board) return null;
  } else if (!PUZZLE[c.puzzle]) return null;
  const p = puzzleOfCurrent({ puzzle: c.puzzle, board, seed: c.seed });
  const ids = cardIds(p);
  const seed = Number.isInteger(c.seed) && c.seed >= 0 ? c.seed : 0;
  if (!Array.isArray(c.order) || !sameSet(c.order, ids) || new Set(c.order).size !== ids.length) return null;
  const now = validCompact(p, { up: c.up, groups: c.groups, seen: c.seen, turn: c.turn, phase: c.phase, bench: c.bench });
  if (!now) return null;
  let history = [];
  if (Array.isArray(c.history)) {
    const good = c.history.map((h) => validCompact(p, h));
    history = good.every(Boolean) ? good.slice(-40) : [];
  }
  const hint = Number.isInteger(c.hint) && c.hint >= 0 && c.hint <= 3 ? c.hint : 0;
  return { puzzle: c.puzzle, board, seed, order: c.order.slice(), again: GOOD(c.again), ...now, hint, history };
}

function validFound(p, found) {
  if (!Array.isArray(found)) return null;
  const used = [];
  for (const g of found) {
    if (!Array.isArray(g)) return null;
    const set = setFor(p, g);
    if (!set) return null;
    if (set.order && g.join() !== set.order.join()) return null;
    used.push(...g);
  }
  if (used.length !== p.cards.length || new Set(used).size !== used.length) return null;
  return found.map((g) => g.slice());
}

function migrateV1(raw, out) {
  if (!Array.isArray(raw.done)) return false;
  out.legacy = { done: raw.done.filter((id) => OLD_IDS.includes(id)) };
  if (raw.mode === 'turns') out.together = true;
  if (raw.last === 'free') out.place = { scene: 'table', drawer: null };
  out.welcomeBack = out.legacy.done.length > 0;
  return true;
}

/** Read a stored string. Never throws. */
export function loadSave(rawText) {
  const out = defaultSave();
  let raw;
  try { raw = JSON.parse(rawText); } catch { return withFlags(out); }
  if (!isObj(raw)) return withFlags(out);
  try {
    if (migrateV1(raw, out) && raw.v !== 3) return withFlags(out);
    if (isObj(raw.legacy)) out.legacy = { done: strs(raw.legacy.done).filter((id) => OLD_IDS.includes(id)) };
    out.together = GOOD(raw.together);
    out.sound = Number.isInteger(raw.sound) && raw.sound >= 0 && raw.sound <= 2 ? raw.sound : 1;
    out.voice = raw.voice === false ? false : true;
    if (isObj(raw.place) && SCENES.includes(raw.place.scene)) {
      const d = CHAPTER[raw.place.drawer] ? raw.place.drawer : null;
      if ((raw.place.scene === 'drawer' || raw.place.scene === 'puzzle') && !d) out.place = { scene: 'cabinet', drawer: null };
      else out.place = { scene: raw.place.scene, drawer: d };
    }
    if (isObj(raw.story)) {
      out.story = {
        opening: GOOD(raw.story.opening),
        intros: strs(raw.story.intros).filter((id) => CHAPTER[id]),
        rests: strs(raw.story.rests).filter((id) => CHAPTER[id]),
        ending: GOOD(raw.story.ending),
      };
    }
    if (isObj(raw.puzzles)) {
      for (const [id, v] of Object.entries(raw.puzzles)) {
        const p = PUZZLE[id];
        if (!p || !isObj(v)) continue;
        const found = validFound(p, v.found);
        out.puzzles[id] = { done: GOOD(v.done), found: found || p.solution.map((g) => g.slice()) };
      }
    }
    if (isObj(raw.returns)) {
      for (const [id, v] of Object.entries(raw.returns)) {
        const ch = CHAPTER[id];
        if (!ch || !isObj(v)) continue;
        const right = ch.visitor.homes.find((h) => h.right);
        if (v.home === right.id) out.returns[id] = { home: right.id };
      }
    }
    out.current = validCurrent(raw.current);
    if (Array.isArray(raw.mine)) {
      const ids = new Set();
      for (const m of raw.mine) {
        if (out.mine.length >= MAX_MINE) break;
        if (!isObj(m) || typeof m.id !== 'string' || ids.has(m.id) || !STAMPS.includes(m.stamp) || !RIBBONS.includes(m.ribbon)) continue;
        const pairs = validBoard(m.pairs);
        if (!pairs) continue;
        ids.add(m.id);
        out.mine.push({ id: m.id, stamp: m.stamp, ribbon: m.ribbon, pairs });
      }
    }
    if (isObj(raw.table) && Array.isArray(raw.table.slots)) {
      const slots = Array.from({ length: 6 }, (_, i) => {
        const s = raw.table.slots[i];
        const ok = (k) => (typeof k === 'string' && SPECIMENS.has(k) ? k : null);
        return Array.isArray(s) && s.length === 2 ? [ok(s[0]), ok(s[1])] : [null, null];
      });
      const seen = new Set();
      out.table.slots = slots.map((pair) => pair.map((k) => (k && !seen.has(k) ? (seen.add(k), k) : null)));
    }
  } catch {
    return withFlags(defaultSave());
  }
  return withFlags(out);
}

function withFlags(s) {
  s.hasSave = hasSave(s);
  return s;
}

export function hasSave(s) {
  return !!(s.story.opening || Object.keys(s.puzzles).length || Object.keys(s.returns).length || s.current);
}

/** What is written: the save without derived flags. */
export function serialize(s) {
  const { hasSave: _h, welcomeBack: _w, ...rest } = s;
  return JSON.stringify({ ...rest, v: 3 });
}

/** The compact form of a model state, for `current`. */
export function currentFrom(state, { puzzleId, order, seed, board = null }) {
  const c = compact(state);
  return {
    puzzle: puzzleId, seed, order: order.slice(), board, again: state.again, ...c, hint: state.hint, history: state.history.slice(-40),
  };
}

/** New game: everything is emptied but her own drawers, her settings and the legacy note. */
export function freshKeeping(s) {
  const n = defaultSave();
  n.mine = s.mine.slice();
  n.sound = s.sound;
  n.voice = s.voice;
  n.together = s.together;
  n.legacy = s.legacy;
  return withFlags(n);
}

/**
 * The store: an in-memory copy that plays on when storage throws. Writes are immediate (the copy is
 * small) and are counted when they fail.
 */
export function createStore(storage = globalThis.localStorage) {
  let raw = null;
  try { raw = storage ? storage.getItem(STORAGE_KEY) : null; } catch { raw = null; }
  let save = loadSave(raw);
  let failures = 0;
  let hasStorage = !!storage;
  return {
    get: () => save,
    /** Change the save in place with `fn(save)`, then write it. */
    update(fn) {
      fn(save);
      save.hasSave = hasSave(save);
      this.flush();
      return save;
    },
    replace(next) {
      save = next;
      save.hasSave = hasSave(save);
      this.flush();
    },
    flush() {
      if (!hasStorage) return;
      try { storage.setItem(STORAGE_KEY, serialize(save)); } catch { failures += 1; }
    },
    failures: () => failures,
    reload() { try { save = loadSave(storage.getItem(STORAGE_KEY)); } catch { /* keep memory copy */ } return save; },
  };
}

