import { WORLDS } from './levels.js';

export const SIZES = [6, 12, 16];

export const FRIEND_POOL = [
  'unicorn',
  'kitten',
  'rainbow',
  'cupcake',
  'star',
  'heart',
  'butterfly',
  'flower',
  'moon',
  'bunny',
  'bee',
  'ladybug',
  'strawberry',
  'icecream',
  'donut',
  'cloud',
  'owl',
  'crown',
  'gem',
];

/** Friends whose silhouettes are easy to mix up. They never share a shadow board. */
export const LOOKALIKES = [
  ['heart', 'strawberry'],
  ['bee', 'ladybug'],
  ['kitten', 'owl'],
  ['unicorn', 'flower'],
  ['unicorn', 'cloud'],
  ['flower', 'butterfly'],
];

/** Friends whose silhouette does not read as them. They never get a shadow card. */
export const NO_SHADOW = ['unicorn'];

/** Pair counts that make a tidy grid of big cards on every iPad. */
export const PAIR_COUNTS = [2, 3, 4, 5, 6, 8, 9, 10];

/**
 * Padding reserved around the card grid, in CSS pixels.
 * Keep these in sync with the board insets in game.css.
 * `top` clears the home, levels and hint buttons. `twoSide` clears a player tray.
 * `mat` is the padding inside the take-turns board mat.
 */
export const CHROME = {
  top: 120,
  bottom: 12,
  side: 12,
  twoSide: 96,
  mat: 8,
  gap: 12,
  maxCard: 228,
};

export function shuffle(list, random = Math.random) {
  const next = list.slice();
  for (let i = next.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    const swap = next[i];
    next[i] = next[j];
    next[j] = swap;
  }
  return next;
}

/** Every grid for `count` cards with at least two rows and columns, no longer than 4:1. */
export function gridsFor(count) {
  const grids = [];
  for (let cols = 2; cols <= count / 2; cols += 1) {
    if (count % cols) continue;
    const rows = count / cols;
    if (rows < 2 || Math.max(cols / rows, rows / cols) > 4) continue;
    grids.push([cols, rows]);
  }
  return grids;
}

/** The squarest landscape grid, used for menu pictures and as a default. */
export function canonicalGrid(count) {
  let best = null;
  for (const [cols, rows] of gridsFor(count)) {
    if (cols < rows) continue;
    if (!best || cols - rows < best[0] - best[1]) best = [cols, rows];
  }
  return best || [count, 1];
}

/**
 * The grid with the biggest cards. When cards are already as big as they get
 * either way, the wide grid wins, so a small board keeps its shape when the
 * iPad turns and pairs that were apart stay apart.
 */
export function chooseGrid(count, width, height, gap = CHROME.gap) {
  const [wide] = canonicalGrid(count);
  let best = null;
  for (const [cols, rows] of gridsFor(count)) {
    const size = Math.min(
      (width - gap * (cols - 1)) / cols,
      (height - gap * (rows - 1)) / rows,
    );
    const fit = Math.min(size, CHROME.maxCard);
    if (!best || fit > best.fit || (fit === best.fit && cols === wide)) best = { cols, rows, size, fit };
  }
  return { cols: best.cols, rows: best.rows, size: best.size };
}

export function layoutBoard(count, viewW, viewH, twoPlayer, safe = { top: 0, right: 0, bottom: 0, left: 0 }) {
  const side = twoPlayer ? CHROME.twoSide : CHROME.side;
  const mat = twoPlayer ? CHROME.mat * 2 : 0;
  const width = viewW - safe.left - safe.right - side * 2 - mat;
  const height = viewH - safe.top - safe.bottom - CHROME.top - CHROME.bottom - mat;
  const grid = chooseGrid(count, width, height, CHROME.gap);
  const size = Math.max(0, Math.min(CHROME.maxCard, Math.floor(grid.size)));
  return { cols: grid.cols, rows: grid.rows, size };
}

/** How many pairs sit right next to each other (side by side or stacked) in a grid. */
export function touchingPairs(keys, cols) {
  const seen = new Map();
  let touching = 0;
  keys.forEach((key, index) => {
    if (!seen.has(key)) {
      seen.set(key, index);
      return;
    }
    const other = seen.get(key);
    const sameRow = Math.floor(index / cols) === Math.floor(other / cols);
    const sideBySide = sameRow && Math.abs((index % cols) - (other % cols)) === 1;
    const stacked = index % cols === other % cols && Math.abs(index - other) === cols;
    if (sideBySide || stacked) touching += 1;
  });
  return touching;
}

/** How many pairs may start side by side: none on boards of up to twelve cards. */
export function allowedTouching(count) {
  const pairs = count / 2;
  return pairs <= 6 ? 0 : Math.floor(pairs / 4);
}

/**
 * Shuffles the cards, re-dealing when too many pairs would sit side by side.
 * `cols` is the grid it is dealt into, or a list: that grid first, then the
 * grid the board turns into when the iPad rotates. The first one counts most.
 */
export function gentleOrder(cards, cols, random = Math.random) {
  const allowed = allowedTouching(cards.length);
  const list = (Array.isArray(cols) ? cols : [cols]).filter((n) => n > 0);
  const across = list.length ? [...new Set(list)] : [canonicalGrid(cards.length)[0]];
  let best = null;
  let bestScore = Infinity;
  for (let tries = 0; tries < 400; tries += 1) {
    const order = shuffle(cards, random);
    const keys = order.map((card) => card.key);
    const counts = across.map((n) => touchingPairs(keys, n));
    if (counts.every((n) => n <= allowed)) return order;
    const score = counts.reduce((sum, n, index) => sum + n * (index === 0 ? 3 : 1), 0);
    if (score < bestScore) {
      best = order;
      bestScore = score;
    }
  }
  return best;
}

/** How many columns this board gets once the iPad turns the other way. */
export function turnedColumns(count, viewW, viewH, twoPlayer) {
  return layoutBoard(count, viewH, viewW, twoPlayer).cols;
}

function pairCards(friend, face, special) {
  return [
    { key: friend, friend, face: 'plain', special, uid: `${friend}-a` },
    { key: friend, friend, face, special, uid: `${friend}-b` },
  ];
}

export function buildDeck(size, random = Math.random, cols = 0) {
  const pairs = size / 2;
  const rest = shuffle(
    FRIEND_POOL.filter((id) => id !== 'unicorn'),
    random,
  );
  const chosen = ['unicorn', ...rest.slice(0, pairs - 1)];
  const cards = chosen.flatMap((friend) => pairCards(friend, 'plain', null));
  return gentleOrder(cards, cols, random);
}

export function worldFriends(world) {
  return world.friends === 'all' ? FRIEND_POOL.slice() : world.friends.slice();
}

function clashes(id, chosen) {
  return LOOKALIKES.some(([a, b]) => (id === a && chosen.includes(b)) || (id === b && chosen.includes(a)));
}

export function facesFor(level) {
  if (level.rule === 'mix') return level.mix.slice();
  return [level.rule];
}

/**
 * Deals a level: the world's host friend, then friends from the world
 * (topped up from everyone), one face rule per pair, golden pairs and
 * the fairy peek pair. Cards match by `key`; `face` is only how they look.
 */
export function buildLevelDeck(level, random = Math.random, cols = 0) {
  const world = WORLDS.find((item) => item.id === level.world);
  const wanted = level.pairs - (level.fairy ? 1 : 0);
  const home = worldFriends(world);
  const shadows = facesFor(level).includes('shadow');
  const candidates = [
    ...shuffle(home.filter((id) => id !== world.host), random),
    ...shuffle(FRIEND_POOL.filter((id) => !home.includes(id)), random),
  ];
  const kinds = facesFor(level);
  const onlyShadows = kinds.every((kind) => kind === 'shadow');
  const chosen = [world.host];
  for (const id of candidates) {
    if (chosen.length >= wanted) break;
    if (onlyShadows && NO_SHADOW.includes(id)) continue;
    if (shadows && clashes(id, chosen)) continue;
    chosen.push(id);
  }
  for (const id of candidates) {
    if (chosen.length >= wanted) break;
    if (onlyShadows && NO_SHADOW.includes(id)) continue;
    if (!chosen.includes(id)) chosen.push(id);
  }
  const order = shuffle(chosen, random);
  const ruleAt = (index) => kinds[index % kinds.length];
  order.forEach((friend, index) => {
    if (!NO_SHADOW.includes(friend) || ruleAt(index) !== 'shadow') return;
    const swap = order.findIndex((other, at) => ruleAt(at) !== 'shadow' && !NO_SHADOW.includes(other));
    if (swap < 0) return;
    order[index] = order[swap];
    order[swap] = friend;
  });
  const golden = new Set(shuffle(chosen, random).slice(0, level.golden || 0));
  const cards = order.flatMap((friend, index) => {
    const rule = ruleAt(index);
    const face = rule === 'same' ? 'plain' : rule;
    return pairCards(friend, face, golden.has(friend) ? 'golden' : null);
  });
  if (level.fairy) cards.push(...pairCards('fairy', 'plain', 'fairy'));
  return gentleOrder(cards, cols, random);
}

/**
 * What the sparkle hint should light up.
 * With one card up: its partner if we have seen it, else the cards not seen yet.
 * With none up: a pair we have seen both halves of, else the cards not seen yet.
 * When no card has been tried yet, "not seen yet" would light every card, so it
 * points at what the opening or fairy peek showed instead (`glimpsed`).
 */
export function hintFor(cards, seen, glimpsed = new Set()) {
  const live = cards.filter((card) => !card.matched);
  const up = live.filter((card) => card.up);
  const down = live.filter((card) => !card.up);
  const freshCards = down.filter((card) => !seen.has(card.uid));
  const fresh = { kind: 'fresh', uids: freshCards.map((card) => card.uid) };
  const narrows = freshCards.length < down.length;
  const known = (card) => seen.has(card.uid) || (!narrows && glimpsed.has(card.uid));
  const partnerOf = (card) => live.find((other) => other.key === card.key && other !== card);
  if (up.length >= 2) return { kind: 'none', uids: [] };
  if (up.length === 1) {
    const partner = partnerOf(up[0]);
    if (partner && known(partner)) return { kind: 'partner', uids: [partner.uid] };
    return fresh;
  }
  for (const card of live) {
    if (!known(card)) continue;
    const partner = partnerOf(card);
    if (partner && known(partner)) return { kind: 'pair', uids: [card.uid, partner.uid] };
  }
  return fresh;
}

/** Who starts a take-turns round. It swaps every round so nobody always goes first. */
export function firstTurn(round) {
  return round % 2 === 0 ? 'pink' : 'purple';
}

export function turnAfter(turn, matched) {
  if (matched) return turn;
  return turn === 'pink' ? 'purple' : 'pink';
}

export function award(found, matched) {
  return matched ? found + 1 : found;
}

/** Pentatonic notes from E4 to E6, so any two friends sound sweet together. */
export const VOICES = [329.63, 392, 440, 523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51];

const VOICE_ORDER = [...FRIEND_POOL, 'fairy'];

/** Each friend's own note. A little one sings a fifth higher. */
export function noteFor(friend, face = 'plain', voice = 0) {
  const index = Math.max(0, VOICE_ORDER.indexOf(friend));
  const base = voice || VOICES[(index * 3) % VOICES.length];
  return face === 'baby' ? base * 1.5 : base;
}

/**
 * Gives every friend in a deal a different note: its own one when free,
 * else the next free note up. Returns a Map of friend to note.
 */
export function voicesFor(friends) {
  const taken = new Set();
  const voices = new Map();
  const list = [...new Set(friends)].sort((a, b) => VOICE_ORDER.indexOf(a) - VOICE_ORDER.indexOf(b));
  for (const friend of list) {
    const home = VOICES.indexOf(noteFor(friend));
    let pick = home;
    for (let step = 0; step < VOICES.length; step += 1) {
      const index = (home + step) % VOICES.length;
      if (!taken.has(index)) {
        pick = index;
        break;
      }
    }
    taken.add(pick);
    voices.set(friend, VOICES[pick]);
  }
  return voices;
}
