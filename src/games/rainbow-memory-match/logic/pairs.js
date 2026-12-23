// Specimens and the pairs that are true, built from the puzzle data. The Sorting Table is made from these.
import { PUZZLES, CHAPTER_IDS, expandSets } from './data.js';
import { gentleOrder, rng } from './order.js';

export const specimenKey = (card) => (card.face === 'picture' ? card.art : `${card.face}:${card.label.toLowerCase()}`);
export const pairKey = (a, b) => (a < b ? `${a}|${b}` : `${b}|${a}`);

/** key -> { key, art, face, label, chapter }, in the order each is first met. */
export const SPECIMENS = new Map();
/** pairKey -> the line that says why they belong together */
export const PAIR_FACTS = new Map();

for (const p of PUZZLES) {
  for (const c of p.cards) {
    const key = specimenKey(c);
    if (!SPECIMENS.has(key)) SPECIMENS.set(key, { key, art: c.art, face: c.face, label: c.label, chapter: p.chapter });
  }
  const keyOf = Object.fromEntries(p.cards.map((c) => [c.id, specimenKey(c)]));
  const label = Object.fromEntries(p.cards.map((c) => [c.id, c.label]));
  for (const s of expandSets(p)) {
    if (s.cards.length === 2) {
      PAIR_FACTS.set(pairKey(keyOf[s.cards[0]], keyOf[s.cards[1]]), s.say);
    } else {
      for (let i = 0; i < s.cards.length; i += 1) {
        for (let j = i + 1; j < s.cards.length; j += 1) {
          const [a, b] = [s.cards[i], s.cards[j]];
          PAIR_FACTS.set(pairKey(keyOf[a], keyOf[b]), (s.pairSay || s.say).replace('{a}', label[a]).replace('{b}', label[b]));
        }
      }
    }
  }
}

export const specimensOf = (chapter) => [...SPECIMENS.values()].filter((s) => s.chapter === chapter);
export const SPECIMEN_PAGES = Object.fromEntries(CHAPTER_IDS.map((c) => [c, specimensOf(c)]));

export const factFor = (a, b) => PAIR_FACTS.get(pairKey(a, b)) || null;
export const isTrueSpecimenPair = (a, b) => a !== b && SPECIMENS.has(a) && SPECIMENS.has(b) && PAIR_FACTS.has(pairKey(a, b));

const WIDE = { 4: [2, 2], 6: [3, 2], 8: [4, 2], 10: [5, 2], 12: [4, 3] };

/** A memory puzzle made from her pairs (docs 5.5): every true pair among the cards is allowed. */
export function makeBoard(pairs, seed = 7) {
  const cards = [];
  const keys = [];
  for (const [a, b] of pairs) for (const k of [a, b]) {
    const sp = SPECIMENS.get(k);
    keys.push(k);
    cards.push({ id: k, art: sp.art, face: sp.face, label: sp.label });
  }
  const sets = [];
  const mine = new Set(pairs.map(([a, b]) => pairKey(a, b)));
  for (let i = 0; i < keys.length; i += 1) {
    for (let j = i + 1; j < keys.length; j += 1) {
      const k = pairKey(keys[i], keys[j]);
      if (PAIR_FACTS.has(k)) sets.push({ cards: [keys[i], keys[j]], say: PAIR_FACTS.get(k), mine: mine.has(k) });
    }
  }
  const wide = WIDE[keys.length] || [Math.ceil(keys.length / 2), 2];
  const tall = [wide[1], wide[0]];
  const order = gentleOrder(keys, pairs, [wide[0], tall[0]], rng(seed));
  return {
    id: 'table', chapter: 'table', title: 'Your drawer', d: 0, mode: 'memory',
    instr: 'Look closely, then close the drawer.', done: 'Every pair in your drawer is found.',
    cards, sets, solution: pairs.map(([a, b]) => [a, b]), layout: { order, wide, tall },
  };
}
