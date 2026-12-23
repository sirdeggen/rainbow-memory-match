// The whole puzzle model as a pure reducer (docs/DESIGN.md 3.4). No DOM, no timers.
// Every function takes a state and returns { state, events }; the input state is never changed.
import { expandSets, setKey } from './data.js';
import { completable, completion, unpinTarget } from './solver.js';

const clone = (x) => JSON.parse(JSON.stringify(x));
export const HISTORY_MAX = 40;

/** True when some allowed set holds every card of `ids`. */
export function fits(p, ids) {
  return expandSets(p).some((s) => ids.every((c) => s.cards.includes(c)));
}

export function setFor(p, ids) {
  const key = setKey(ids);
  return expandSets(p).find((s) => s.key === key) || null;
}

/** Is `ids` an allowed set, or part of one? */
export const isPartOfSet = (p, ids) => ids.length > 0 && fits(p, ids);

export function createState(p, { together = false, turn = 'audrey' } = {}) {
  return {
    puzzleId: p.id,
    phase: p.mode === 'memory' ? 'survey' : 'play',
    again: false,
    cards: Object.fromEntries(p.cards.map((c) => [c.id, 'down'])),
    groups: [],
    loose: [],
    seen: [],
    turn,
    together,
    bench: null,
    stuck: false,
    hint: 0,
    history: [],
    found: null,
  };
}

/** The small form that is kept in the save and in the undo history. */
export function compact(s) {
  return {
    up: Object.keys(s.cards).filter((id) => s.cards[id] === 'up'),
    groups: s.groups.map((g) => ({ cards: g.cards.slice(), done: !!g.done })),
    seen: s.seen.slice(),
    turn: s.turn,
    phase: s.phase,
    bench: s.bench ? { cards: s.bench.cards.slice(), slots: s.bench.slots.slice() } : null,
  };
}

/** Rebuild a full state from the compact form. */
export function expand(p, c, { together = false, hint = 0, history = [], again = false } = {}) {
  const s = createState(p, { together, turn: c.turn });
  s.phase = c.phase;
  s.again = again;
  s.seen = c.seen.slice();
  s.groups = c.groups.map((g) => {
    const set = setFor(p, g.cards);
    return { cards: g.cards.slice(), key: set ? set.key : setKey(g.cards), done: !!g.done };
  });
  for (const id of c.up) s.cards[id] = 'up';
  for (const g of s.groups) for (const id of g.cards) s.cards[id] = g.done ? 'mounted' : 'up';
  const grouped = new Set(s.groups.flatMap((g) => g.cards));
  s.loose = c.up.filter((id) => !grouped.has(id));
  s.bench = c.bench ? { cards: c.bench.cards.slice(), slots: c.bench.slots.slice(), key: setKey(c.bench.cards) } : null;
  s.hint = hint;
  s.history = history.slice(-HISTORY_MAX);
  refresh(p, s);
  return s;
}

function pushHistory(s) {
  s.history.push(compact(s));
  if (s.history.length > HISTORY_MAX) s.history.shift();
}

/** Recompute solved and stuck from the groups. */
function refresh(p, s) {
  const mountedIds = s.groups.filter((g) => g.done).flatMap((g) => g.cards);
  if (mountedIds.length === p.cards.length && !s.bench) {
    s.phase = 'solved';
    s.stuck = false;
    s.found = s.groups.filter((g) => g.done).map((g) => g.cards.slice());
    return;
  }
  if (s.phase === 'solved') s.phase = 'play';
  const left = new Set(p.cards.map((c) => c.id).filter((id) => !mountedIds.includes(id)));
  const partial = s.groups.filter((g) => !g.done).map((g) => g.cards);
  s.stuck = !s.bench && !completable(p, left, partial);
}

function putLooseBack(s) {
  for (const id of s.loose) s.cards[id] = 'down';
  s.loose = [];
}

export function lift(prev, p, id) {
  if (prev.phase !== 'play' || prev.bench || prev.cards[id] !== 'down') return { state: prev, events: [] };
  const s = clone(prev);
  const events = [];
  pushHistory(s);
  if (s.loose.length === 2) {
    if (s.together) { s.turn = s.turn === 'audrey' ? 'mia' : 'audrey'; events.push({ type: 'turn', who: s.turn }); }
    putLooseBack(s);
    events.push({ type: 'putback' });
  }
  s.cards[id] = 'up';
  if (!s.seen.includes(id)) s.seen.push(id);
  events.push({ type: 'lift', id });
  s.hint = 0;
  let group = null;
  // 2. a partial group that this card fits
  for (const g of s.groups) {
    if (g.done) continue;
    if (fits(p, [...g.cards, id])) { g.cards.push(id); group = g; break; }
  }
  // 3. one loose card that this card fits with
  if (!group && s.loose.length === 1 && fits(p, [s.loose[0], id])) {
    group = { cards: [s.loose[0], id], key: '', done: false };
    s.groups.push(group);
    s.loose = [];
  }
  if (group) {
    const set = setFor(p, group.cards);
    group.key = set ? set.key : setKey(group.cards);
    if (set) {
      mount(p, s, group, set, events);
    } else {
      events.push({ type: 'partial', cards: group.cards.slice(), size: bigger(p, group.cards) });
    }
  } else {
    s.loose.push(id);
    if (s.loose.length === 2) events.push({ type: 'miss', cards: s.loose.slice() });
  }
  refresh(p, s);
  if (s.phase === 'solved') events.push({ type: 'solved' });
  else if (s.stuck) events.push({ type: 'stuck' });
  return { state: s, events };
}

/** The size of the smallest set that holds all of `ids`. */
function bigger(p, ids) {
  return Math.min(...expandSets(p).filter((s) => ids.every((c) => s.cards.includes(c))).map((s) => s.cards.length));
}

function mount(p, s, group, set, events) {
  if (set.order) {
    s.bench = { cards: group.cards.slice(), key: set.key, slots: [null, null, null] };
    for (const id of group.cards) s.cards[id] = 'up';
    events.push({ type: 'bench', cards: group.cards.slice(), key: set.key });
    return;
  }
  group.done = true;
  for (const id of group.cards) s.cards[id] = 'mounted';
  events.push({ type: 'mount', cards: group.cards.slice(), key: set.key, say: set.say });
}

export function putBack(prev) {
  if (prev.phase !== 'play' || prev.bench || !prev.loose.length) return { state: prev, events: [] };
  const s = clone(prev);
  pushHistory(s);
  const events = [];
  if (s.loose.length === 2 && s.together) { s.turn = s.turn === 'audrey' ? 'mia' : 'audrey'; events.push({ type: 'turn', who: s.turn }); }
  putLooseBack(s);
  s.hint = 0;
  events.push({ type: 'putback' });
  return { state: s, events };
}

export function unpin(prev, p, index) {
  const g = prev.groups[index];
  if (!g || prev.bench || (prev.phase !== 'play')) return { state: prev, events: [] };
  const s = clone(prev);
  pushHistory(s);
  for (const id of g.cards) s.cards[id] = 'down';
  s.groups.splice(index, 1);
  s.hint = 0;
  refresh(p, s);
  return { state: s, events: [{ type: 'unpin', cards: g.cards.slice() }] };
}

export function undo(prev, p) {
  if (!prev.history.length || prev.phase === 'solved') return { state: prev, events: [] };
  const history = prev.history.slice();
  const c = history.pop();
  const s = expand(p, c, { together: prev.together, history, again: prev.again });
  return { state: s, events: [{ type: 'undo' }] };
}

/** CLOSE: the drawer shuts and every loose card turns down. */
export function close(prev, p) {
  if (prev.phase !== 'survey') return { state: prev, events: [] };
  const s = clone(prev);
  pushHistory(s);
  putLooseBack(s);
  s.phase = 'play';
  refresh(p, s);
  return { state: s, events: [{ type: 'close' }] };
}

/** LOOK AGAIN: loose cards go down, and every card that is down turns up to be studied. */
export function look(prev, p) {
  if (prev.phase !== 'play' || prev.bench || p.mode !== 'memory') return { state: prev, events: [] };
  const s = clone(prev);
  pushHistory(s);
  putLooseBack(s);
  s.phase = 'survey';
  s.again = true;
  for (const id of Object.keys(s.cards)) if (s.cards[id] === 'down' && !s.seen.includes(id)) s.seen.push(id);
  return { state: s, events: [{ type: 'look' }] };
}

/** Which arrows of the bench glow: arrow i joins slot i and slot i + 1 when they are in sequence. */
export function benchArrows(bench, order) {
  return [0, 1].map((i) => {
    const a = bench.slots[i];
    const b = bench.slots[i + 1];
    return !!a && !!b && order.indexOf(b) === order.indexOf(a) + 1;
  });
}

export function benchPlace(prev, p, id, slot) {
  const b = prev.bench;
  if (!b || !b.cards.includes(id) || slot < 0 || slot > 2) return { state: prev, events: [] };
  const s = clone(prev);
  const events = [];
  pushHistory(s);
  const from = s.bench.slots.indexOf(id);
  const other = s.bench.slots[slot];
  if (from === slot) { s.history.pop(); return { state: prev, events: [] }; }
  if (from >= 0) s.bench.slots[from] = other || null;
  s.bench.slots[slot] = id;
  s.hint = 0;
  const set = setFor(p, b.cards);
  const order = set.order;
  events.push({ type: 'bench-move', id, slot });
  if (s.bench.slots.every(Boolean) && s.bench.slots.every((c, i) => c === order[i])) {
    const g = s.groups.find((x) => !x.done && x.cards.length === 3);
    g.cards = order.slice();
    g.done = true;
    for (const c of order) s.cards[c] = 'mounted';
    s.bench = null;
    events.push({ type: 'bench-done', cards: order.slice() });
    events.push({ type: 'mount', cards: order.slice(), key: set.key, say: set.say });
    refresh(p, s);
    if (s.phase === 'solved') events.push({ type: 'solved' });
    else if (s.stuck) events.push({ type: 'stuck' });
  }
  return { state: s, events };
}

/** The card and nest that the "show me" hint places next on the bench. */
export function benchHint(state, p) {
  const b = state.bench;
  if (!b) return null;
  const order = setFor(p, b.cards).order;
  for (let i = 0; i < 3; i += 1) if (b.slots[i] !== order[i]) return { id: order[i], slot: i };
  return null;
}

/** One way to finish the board from here: the groups still to make. */
export function remainingGroups(p, s) {
  const mounted = new Set(s.groups.filter((g) => g.done).flatMap((g) => g.cards));
  const left = new Set(p.cards.map((c) => c.id).filter((id) => !mounted.has(id)));
  const partial = s.groups.filter((g) => !g.done).map((g) => g.cards);
  const sets = completion(p, left, partial);
  return sets ? sets.map((x) => (x.order ? x.order.slice() : x.cards.slice())) : [];
}

export { unpinTarget };
