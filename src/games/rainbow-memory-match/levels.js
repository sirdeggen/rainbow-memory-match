/**
 * Rainbow Path: four worlds of six handcrafted levels.
 * Level ids are saved in players' progress. Only ever append new ones.
 *
 * rule: 'same' (two of a kind), 'baby' (big and little), 'shadow'
 * (a friend and its silhouette) or 'mix' (each pair picks from `mix`).
 * preview: ms the whole board shows face up at the start.
 * look: ms two different cards stay up after a miss.
 * golden: how many golden pairs. fairy: add one fairy peek pair.
 */
export const WORLDS = [
  {
    id: 'meadow',
    name: 'Meadow',
    back: 'meadow',
    host: 'unicorn',
    friends: ['unicorn', 'kitten', 'bunny', 'butterfly', 'flower', 'bee', 'ladybug', 'heart'],
    colors: ['#9fe3c0', '#ffb3d9', '#ffe07a', '#c9f0ff', '#ff9ec8', '#d8f5b0'],
  },
  {
    id: 'sweets',
    name: 'Sweet Treats',
    back: 'sweets',
    host: 'cupcake',
    friends: ['cupcake', 'icecream', 'strawberry', 'donut', 'heart', 'star', 'kitten', 'bunny', 'rainbow'],
    colors: ['#ffc59e', '#b7f0d4', '#ff9ec8', '#fff1b8', '#ffb3d4', '#ffd9a8'],
  },
  {
    id: 'night',
    name: 'Night Sky',
    back: 'night',
    host: 'owl',
    friends: ['owl', 'moon', 'star', 'cloud', 'rainbow', 'butterfly', 'unicorn', 'bunny', 'heart', 'flower'],
    colors: ['#8f84e0', '#b9a6ff', '#6f67c9', '#d9ccff', '#a59cf0', '#ffe38a'],
  },
  {
    id: 'castle',
    name: 'Rainbow Castle',
    back: 'castle',
    host: 'crown',
    friends: 'all',
    colors: ['#ff9ec8', '#ffd08a', '#ffe07a', '#9eebc8', '#9ed4ff', '#c9b0ff'],
  },
];

const ALL = ['same', 'baby', 'shadow'];

export const LEVELS = [
  { id: 'meadow-1', world: 'meadow', pairs: 2, rule: 'same', preview: 2600, look: 1600, golden: 0, fairy: false },
  { id: 'meadow-2', world: 'meadow', pairs: 3, rule: 'same', preview: 2400, look: 1600, golden: 0, fairy: false },
  { id: 'meadow-3', world: 'meadow', pairs: 4, rule: 'same', preview: 2400, look: 1600, golden: 1, fairy: false },
  { id: 'meadow-4', world: 'meadow', pairs: 5, rule: 'same', preview: 2200, look: 1500, golden: 0, fairy: true },
  { id: 'meadow-5', world: 'meadow', pairs: 6, rule: 'same', preview: 2200, look: 1500, golden: 1, fairy: false },
  { id: 'meadow-6', world: 'meadow', pairs: 6, rule: 'same', preview: 2000, look: 1500, golden: 1, fairy: true },

  { id: 'sweets-1', world: 'sweets', pairs: 3, rule: 'baby', preview: 2600, look: 1500, golden: 0, fairy: false },
  { id: 'sweets-2', world: 'sweets', pairs: 4, rule: 'baby', preview: 2400, look: 1500, golden: 1, fairy: false },
  { id: 'sweets-3', world: 'sweets', pairs: 5, rule: 'mix', mix: ['same', 'baby'], preview: 2200, look: 1400, golden: 0, fairy: true },
  { id: 'sweets-4', world: 'sweets', pairs: 6, rule: 'baby', preview: 2200, look: 1400, golden: 1, fairy: false },
  { id: 'sweets-5', world: 'sweets', pairs: 8, rule: 'mix', mix: ['same', 'baby'], preview: 2200, look: 1400, golden: 0, fairy: true },
  { id: 'sweets-6', world: 'sweets', pairs: 8, rule: 'baby', preview: 2000, look: 1300, golden: 1, fairy: true },

  { id: 'night-1', world: 'night', pairs: 3, rule: 'shadow', preview: 2600, look: 1500, golden: 0, fairy: false },
  { id: 'night-2', world: 'night', pairs: 4, rule: 'shadow', preview: 2400, look: 1400, golden: 1, fairy: false },
  { id: 'night-3', world: 'night', pairs: 5, rule: 'mix', mix: ['same', 'shadow'], preview: 2200, look: 1400, golden: 0, fairy: true },
  { id: 'night-4', world: 'night', pairs: 6, rule: 'shadow', preview: 2200, look: 1300, golden: 1, fairy: false },
  { id: 'night-5', world: 'night', pairs: 8, rule: 'mix', mix: ['same', 'shadow'], preview: 2200, look: 1300, golden: 0, fairy: true },
  { id: 'night-6', world: 'night', pairs: 9, rule: 'mix', mix: ['shadow', 'baby'], preview: 2000, look: 1200, golden: 1, fairy: true },

  { id: 'castle-1', world: 'castle', pairs: 4, rule: 'mix', mix: ALL, preview: 2400, look: 1300, golden: 1, fairy: false },
  { id: 'castle-2', world: 'castle', pairs: 6, rule: 'mix', mix: ALL, preview: 2200, look: 1200, golden: 0, fairy: true },
  { id: 'castle-3', world: 'castle', pairs: 8, rule: 'mix', mix: ALL, preview: 2200, look: 1200, golden: 1, fairy: false },
  { id: 'castle-4', world: 'castle', pairs: 9, rule: 'mix', mix: ['baby', 'shadow'], preview: 2000, look: 1100, golden: 0, fairy: true },
  { id: 'castle-5', world: 'castle', pairs: 10, rule: 'mix', mix: ALL, preview: 2000, look: 1100, golden: 1, fairy: true },
  { id: 'castle-6', world: 'castle', pairs: 10, rule: 'mix', mix: ALL, preview: 2000, look: 1100, golden: 2, fairy: true },
];

const LEVEL_IDS = new Set(LEVELS.map((level) => level.id));

export function levelById(id) {
  return LEVELS.find((level) => level.id === id) || null;
}

export function worldById(id) {
  return WORLDS.find((world) => world.id === id) || null;
}

export function worldLevels(worldId) {
  return LEVELS.filter((level) => level.world === worldId);
}

/** Levels that can be played: each world's first, every finished one, and the one after it. */
export function openLevels(done) {
  const finished = new Set(done);
  const open = new Set();
  for (const world of WORLDS) {
    const list = worldLevels(world.id);
    list.forEach((level, index) => {
      if (index === 0 || finished.has(level.id) || finished.has(list[index - 1].id)) {
        open.add(level.id);
      }
    });
  }
  return open;
}

/** The level after this one along the whole path, or null after the finale. */
export function nextLevelId(id) {
  const index = LEVELS.findIndex((level) => level.id === id);
  if (index < 0 || index >= LEVELS.length - 1) return null;
  return LEVELS[index + 1].id;
}

export function worldDone(worldId, done) {
  const finished = new Set(done);
  return worldLevels(worldId).every((level) => finished.has(level.id));
}

/** The first world after `fromId` (going round) that still has a level to finish, or null. */
export function nextWorldId(fromId, done) {
  const start = Math.max(0, WORLDS.findIndex((world) => world.id === fromId));
  for (let step = 1; step <= WORLDS.length; step += 1) {
    const world = WORLDS[(start + step) % WORLDS.length];
    if (!worldDone(world.id, done)) return world.id;
  }
  return null;
}

/**
 * The world a returning player most likely wants to see first: the one they
 * were playing, or the next one to finish once that world has all its stars.
 */
export function startWorld(progress) {
  if (progress.last === 'free') return 'free';
  const last = levelById(progress.last);
  if (last) {
    if (!worldDone(last.world, progress.done)) return last.world;
    return nextWorldId(last.world, progress.done) || last.world;
  }
  const unfinished = WORLDS.find((world) => !worldDone(world.id, progress.done));
  return unfinished ? unfinished.id : WORLDS[0].id;
}

/** Turns whatever was stored into { done, mode, last } with only known values. */
export function sanitizeProgress(raw) {
  const clean = { done: [], mode: 'solo', last: null };
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return clean;
  if (Array.isArray(raw.done)) {
    const kept = new Set(raw.done.filter((id) => typeof id === 'string' && LEVEL_IDS.has(id)));
    clean.done = LEVELS.map((level) => level.id).filter((id) => kept.has(id));
  }
  if (raw.mode === 'turns') clean.mode = 'turns';
  if (typeof raw.last === 'string' && (raw.last === 'free' || LEVEL_IDS.has(raw.last))) {
    clean.last = raw.last;
  }
  return clean;
}
