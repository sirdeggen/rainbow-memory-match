// Seeded shuffles and the gentle dealing that keeps a pair from lying side by side.
export function rng(seed) {
  let s = seed | 0;
  return () => {
    s = (s + 0x6D2B79F5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle(list, random = Math.random) {
  const next = list.slice();
  for (let i = next.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [next[i], next[j]] = [next[j], next[i]];
  }
  return next;
}

/** How many of `pairs` (id pairs) touch side by side or above and below in a grid read from `order`. */
export function touchingPairs(order, pairs, cols) {
  let n = 0;
  for (const [x, y] of pairs) {
    const i = order.indexOf(x);
    const j = order.indexOf(y);
    if (i < 0 || j < 0) continue;
    const sameRow = Math.floor(i / cols) === Math.floor(j / cols);
    if ((sameRow && Math.abs(i - j) === 1) || (i % cols === j % cols && Math.abs(i - j) === cols)) n += 1;
  }
  return n;
}

/** The pairs inside each group of a stored way. */
export function pairsOf(groups) {
  return groups.flatMap((g) => g.flatMap((x, i) => g.slice(i + 1).map((y) => [x, y])));
}

/**
 * A deal in which no pair of `groups` touches in any of the grids (column counts in `colsList`).
 * Falls back to the least touching deal after many tries.
 */
export function gentleOrder(ids, groups, colsList, random = Math.random) {
  const pairs = pairsOf(groups);
  let best = null;
  let bestScore = Infinity;
  for (let tries = 0; tries < 600; tries += 1) {
    const order = shuffle(ids, random);
    const score = colsList.reduce((sum, c) => sum + touchingPairs(order, pairs, c), 0);
    if (score === 0) return order;
    if (score < bestScore) { best = order; bestScore = score; }
  }
  return best;
}

/** The first deal is the designed one; a replay with a seed is a gentle reshuffle of it. */
export function dealFor(puzzle, seed = 0) {
  if (!seed) return puzzle.layout.order.slice();
  const ids = puzzle.cards.map((c) => c.id);
  if (puzzle.mode !== 'memory' || puzzle.cliques || puzzle.noAdjacency) return shuffle(ids, rng(seed));
  const cols = [puzzle.layout.wide[0]];
  if (ids.length >= 8) cols.push(puzzle.layout.tall[0]);
  return gentleOrder(ids, puzzle.solution, cols, rng(seed));
}
