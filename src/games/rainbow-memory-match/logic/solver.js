// Exact cover over the allowed sets: ways, one completion, stuck checks, and the hint's choice.
import { expandSets } from './data.js';

function indexSets(p) {
  const sets = expandSets(p);
  const byCard = new Map(p.cards.map((c) => [c.id, []]));
  sets.forEach((s, k) => s.cards.forEach((c) => byCard.get(c).push(k)));
  return { sets, byCard };
}

/**
 * Search covers of `left` (a Set of card ids) by allowed sets. `together` is a list of card lists that
 * must end up in one set (partial groups). Calls `visit(chosenSets)`; stops when it returns true.
 */
function search(p, left, together, visit) {
  const { sets, byCard } = indexSets(p);
  const must = together.filter((g) => g.length > 1);
  const priority = must.flat();
  const rec = (rest, chosen) => {
    if (!rest.size) return visit(chosen);
    const first = priority.find((c) => rest.has(c)) ?? [...rest][0];
    const group = must.find((g) => g.includes(first));
    for (const k of byCard.get(first)) {
      const s = sets[k];
      if (!s.cards.every((c) => rest.has(c))) continue;
      if (group && !group.every((c) => s.cards.includes(c))) continue;
      const next = new Set(rest);
      s.cards.forEach((c) => next.delete(c));
      if (rec(next, [...chosen, s])) return true;
    }
    return false;
  };
  return rec(new Set(left), []);
}

/** One way to cover `left`, as a list of sets, or null. */
export function completion(p, left, together = []) {
  let found = null;
  search(p, left, together, (c) => { found = c; return true; });
  return found;
}

export const completable = (p, left, together = []) => completion(p, left, together) !== null;

/** Every way to cover all of a puzzle's cards, as sorted lists of set keys. */
export function allWays(p) {
  const ways = [];
  search(p, new Set(p.cards.map((c) => c.id)), [], (c) => { ways.push(c.map((s) => s.key).sort()); return false; });
  return ways;
}

export const countWays = (p) => allWays(p).length;

/** Sets that belong to no way (traps), and partial boards that cannot be finished (dead ends). */
export function analyse(p) {
  const { sets } = indexSets(p);
  const ways = allWays(p);
  const inWay = new Set(ways.flat());
  const traps = sets.filter((s) => !inWay.has(s.key)).length;
  const seen = new Set();
  const canFinish = new Map();
  let deadEnds = 0;
  const finish = (left) => {
    const key = [...left].sort().join('|');
    if (!canFinish.has(key)) canFinish.set(key, completable(p, left));
    return canFinish.get(key);
  };
  (function walk(left) {
    const key = [...left].sort().join('|');
    if (seen.has(key)) return;
    seen.add(key);
    if (left.size && !finish(left)) { deadEnds += 1; return; }
    for (const s of sets) {
      if (!s.cards.every((c) => left.has(c))) continue;
      const next = new Set(left);
      s.cards.forEach((c) => next.delete(c));
      walk(next);
    }
  })(new Set(p.cards.map((c) => c.id)));
  return { ways: ways.length, traps, deadEnds };
}

/**
 * Which finished group to take apart so the rest can be finished again: the most recently mounted group
 * whose removal makes the board completable, else the last one.
 */
export function unpinTarget(p, groups) {
  const done = groups.map((g, i) => ({ g, i })).filter((x) => x.g.done);
  const all = p.cards.map((c) => c.id);
  const partial = groups.filter((g) => !g.done).map((g) => g.cards);
  for (let n = done.length - 1; n >= 0; n -= 1) {
    const left = new Set(all);
    done.forEach((x, k) => { if (k !== n) x.g.cards.forEach((c) => left.delete(c)); });
    if (completable(p, left, partial)) return done[n].i;
  }
  return done.length ? done[done.length - 1].i : -1;
}

/**
 * The hint's choice (docs 3.8). `state` has cards, groups, loose, seen, stuck.
 * Returns { kind: 'unpin', group, cards, first } | { kind: 'group', cards, first, key } | null.
 */
export function hintTarget(p, state) {
  const index = (id) => p.layout.order.indexOf(id);
  if (state.stuck) {
    const g = unpinTarget(p, state.groups);
    return g >= 0 ? { kind: 'unpin', group: g, cards: state.groups[g].cards, first: state.groups[g].cards[0] } : null;
  }
  const mounted = new Set(state.groups.filter((g) => g.done).flatMap((g) => g.cards));
  const left = new Set(p.cards.filter((c) => !mounted.has(c.id)).map((c) => c.id));
  const partial = state.groups.filter((g) => !g.done).map((g) => g.cards);
  const looseIds = state.loose || [];
  let sets = null;
  // a loose card's partner is the best clue: aim the completion at it when it can be done
  for (const l of looseIds) {
    for (const s of expandSets(p)) {
      if (!s.cards.includes(l) || !s.cards.every((c) => left.has(c))) continue;
      const rest = new Set(left);
      s.cards.forEach((c) => rest.delete(c));
      const tail = rest.size ? completion(p, rest, []) : [];
      if (tail && !partial.some((g) => g.some((c) => s.cards.includes(c)) && !g.every((c) => s.cards.includes(c)))) { sets = [s, ...tail]; break; }
    }
    if (sets) break;
  }
  if (!sets) sets = completion(p, left, partial);
  if (!sets) return null;
  const lowest = (s) => s.cards.slice().sort((a, b) => index(a) - index(b))[0];
  const mk = (s, first) => ({ kind: 'group', cards: s.cards.slice(), first: first ?? lowest(s), key: s.key });
  const withLoose = sets.find((s) => looseIds.some((l) => s.cards.includes(l)));
  const seen = new Set(state.seen || []);
  if (p.mode === 'memory') {
    if (withLoose && withLoose.cards.every((c) => seen.has(c))) return mk(withLoose, looseIds.find((l) => withLoose.cards.includes(l)));
    const known = sets.filter((s) => s.cards.every((c) => seen.has(c)) && !s.cards.some((c) => state.cards[c] === 'mounted'));
    if (known.length) return mk(known.sort((a, b) => Math.min(...a.cards.map(index)) - Math.min(...b.cards.map(index)))[0]);
  }
  if (withLoose) return mk(withLoose, looseIds.find((l) => withLoose.cards.includes(l)));
  const part = partial.length ? sets.find((s) => partial.some((g) => g.every((c) => s.cards.includes(c)))) : null;
  if (part) return mk(part, part.cards.find((c) => !partial.flat().includes(c)));
  const down = [...left].filter((c) => state.cards[c] === 'down').sort((a, b) => index(a) - index(b));
  const firstCard = down[0] ?? [...left][0];
  const s = sets.find((x) => x.cards.includes(firstCard));
  return s ? mk(s, firstCard) : null;
}
