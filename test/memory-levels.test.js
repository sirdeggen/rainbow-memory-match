import assert from 'node:assert/strict';
import test from 'node:test';
import {
  BACK_THEMES,
  cardBackMarkup,
  friendMarkup,
  friendName,
  hasArt,
  rimFor,
  sizeIcon,
} from '../src/games/rainbow-memory-match/art.js';
import {
  LEVELS,
  WORLDS,
  levelById,
  nextLevelId,
  nextWorldId,
  openLevels,
  sanitizeProgress,
  startWorld,
  worldDone,
  worldLevels,
} from '../src/games/rainbow-memory-match/levels.js';
import {
  FRIEND_POOL,
  LOOKALIKES,
  NO_SHADOW,
  SIZES,
  VOICES,
  allowedTouching,
  buildDeck,
  buildLevelDeck,
  canonicalGrid,
  facesFor,
  firstTurn,
  gentleOrder,
  hintFor,
  layoutBoard,
  noteFor,
  touchingPairs,
  turnedColumns,
  voicesFor,
  worldFriends,
} from '../src/games/rainbow-memory-match/logic.js';

function rng(seed) {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return (state - 1) / 2147483646;
  };
}

function countBy(list, pick) {
  const counts = new Map();
  for (const item of list) counts.set(pick(item), (counts.get(pick(item)) || 0) + 1);
  return counts;
}

test('the rainbow path has four worlds of six levels with unique ids', () => {
  assert.deepEqual(WORLDS.map((world) => world.id), ['meadow', 'sweets', 'night', 'castle']);
  assert.equal(LEVELS.length, 24);
  assert.equal(new Set(LEVELS.map((level) => level.id)).size, 24);
  for (const world of WORLDS) {
    const list = worldLevels(world.id);
    assert.equal(list.length, 6, world.id);
    list.forEach((level, index) => assert.equal(level.id, `${world.id}-${index + 1}`));
  }
});

test('levels grow gently and give more looking time early on', () => {
  for (const level of LEVELS) {
    assert.ok(level.look >= 1100 && level.look <= 1600, `${level.id} look ${level.look}`);
    assert.ok(level.preview >= 1500, `${level.id} preview ${level.preview}`);
    assert.ok(level.pairs <= 10, level.id);
    assert.ok(level.golden >= 0 && level.golden <= 2, level.id);
  }
  assert.equal(LEVELS[0].pairs, 2);
  assert.equal(LEVELS[0].look, 1600);
  assert.equal(LEVELS[LEVELS.length - 1].look, 1100);
  for (const world of WORLDS) {
    const list = worldLevels(world.id);
    for (let i = 1; i < list.length; i += 1) {
      assert.ok(list[i].pairs >= list[i - 1].pairs, `${list[i].id} is not smaller`);
      assert.ok(list[i].look <= list[i - 1].look, `${list[i].id} does not look shorter`);
    }
  }
});

test('new pair rules wait for later worlds', () => {
  for (const level of worldLevels('meadow')) assert.deepEqual(facesFor(level), ['same']);
  assert.deepEqual(facesFor(levelById('sweets-1')), ['baby']);
  assert.deepEqual(facesFor(levelById('night-1')), ['shadow']);
  for (const level of worldLevels('sweets')) assert.ok(!facesFor(level).includes('shadow'), level.id);
  const castle = worldLevels('castle').flatMap(facesFor);
  assert.ok(castle.includes('baby') && castle.includes('shadow'));
});

test('every level deals pairs that match by key', () => {
  for (const level of LEVELS) {
    for (let seed = 1; seed <= 12; seed += 1) {
      const deck = buildLevelDeck(level, rng(seed * 31 + level.pairs));
      assert.equal(deck.length, level.pairs * 2, level.id);
      const keys = countBy(deck, (card) => card.key);
      assert.equal(keys.size, level.pairs, level.id);
      for (const count of keys.values()) assert.equal(count, 2, level.id);
      assert.equal(new Set(deck.map((card) => card.uid)).size, deck.length, level.id);
      for (const card of deck) {
        assert.ok(hasArt(card.friend), `${level.id} ${card.friend}`);
        assert.equal(card.key, card.friend);
      }
    }
  }
});

test('the world host is in every deal and the rest come from the world first', () => {
  for (const level of LEVELS) {
    const world = WORLDS.find((item) => item.id === level.world);
    const home = worldFriends(world);
    const deck = buildLevelDeck(level, rng(level.pairs * 7));
    const friends = new Set(deck.map((card) => card.friend).filter((id) => id !== 'fairy'));
    assert.ok(friends.has(world.host), level.id);
    if (friends.size <= home.length - 3) {
      for (const id of friends) assert.ok(home.includes(id), `${level.id} ${id}`);
    }
  }
});

test('each pair shows its rule: one plain card and one plain, little or shadow card', () => {
  for (const level of LEVELS) {
    const deck = buildLevelDeck(level, rng(level.look));
    const allowed = facesFor(level).map((rule) => (rule === 'same' ? 'plain' : rule));
    const shown = new Set();
    for (const [key] of countBy(deck, (card) => card.key)) {
      const pair = deck.filter((card) => card.key === key);
      const faces = pair.map((card) => card.face).sort();
      assert.ok(faces.includes('plain'), `${level.id} ${key}`);
      const other = faces[0] === 'plain' ? faces[1] : faces[0];
      if (key === 'fairy') {
        assert.equal(other, 'plain');
        continue;
      }
      assert.ok(allowed.includes(other), `${level.id} ${key} ${other}`);
      shown.add(other);
    }
    const friendPairs = level.pairs - (level.fairy ? 1 : 0);
    if (friendPairs >= allowed.length) assert.equal(shown.size, allowed.length, level.id);
  }
});

test('golden and fairy pairs come in the right numbers', () => {
  for (const level of LEVELS) {
    for (let seed = 3; seed < 9; seed += 1) {
      const deck = buildLevelDeck(level, rng(seed));
      const golden = deck.filter((card) => card.special === 'golden');
      const fairy = deck.filter((card) => card.special === 'fairy');
      assert.equal(golden.length, level.golden * 2, level.id);
      assert.equal(fairy.length, level.fairy ? 2 : 0, level.id);
      for (const card of fairy) assert.equal(card.friend, 'fairy');
      for (const card of golden) assert.notEqual(card.friend, 'fairy');
    }
  }
});

test('shadow boards never hold two friends with lookalike silhouettes', () => {
  for (const level of LEVELS.filter((item) => facesFor(item).includes('shadow'))) {
    for (let seed = 1; seed < 40; seed += 1) {
      const friends = new Set(buildLevelDeck(level, rng(seed)).map((card) => card.friend));
      for (const [a, b] of LOOKALIKES) {
        assert.ok(!(friends.has(a) && friends.has(b)), `${level.id} seed ${seed}: ${a} and ${b}`);
      }
    }
  }
});

test('the unicorn never shows as a shadow, since its silhouette reads as a cloud', () => {
  assert.ok(NO_SHADOW.includes('unicorn'));
  assert.ok(LOOKALIKES.some(([a, b]) => a === 'unicorn' && b === 'cloud'));
  for (const level of LEVELS.filter((item) => facesFor(item).includes('shadow'))) {
    const onlyShadows = facesFor(level).every((kind) => kind === 'shadow');
    for (let seed = 1; seed < 80; seed += 1) {
      const deck = buildLevelDeck(level, rng(seed * 13 + level.pairs));
      for (const card of deck.filter((item) => NO_SHADOW.includes(item.friend))) {
        assert.notEqual(card.face, 'shadow', `${level.id} seed ${seed}`);
        assert.ok(!onlyShadows, `${level.id} seed ${seed} deals a ${card.friend}`);
      }
    }
  }
});

test('the same seed deals the same level', () => {
  const level = levelById('castle-6');
  const a = buildLevelDeck(level, rng(9), 5).map((card) => `${card.uid}:${card.face}:${card.special}`);
  const b = buildLevelDeck(level, rng(9), 5).map((card) => `${card.uid}:${card.face}:${card.special}`);
  assert.deepEqual(a, b);
});

test('small deals never put the pairs side by side', () => {
  assert.equal(touchingPairs(['a', 'a', 'b', 'b', 'c', 'c'], 3), 2);
  assert.equal(touchingPairs(['a', 'b', 'c', 'b', 'c', 'a'], 3), 0);
  assert.equal(touchingPairs(['a', 'b', 'b', 'a'], 2), 0);
  assert.equal(touchingPairs(['a', 'b', 'a', 'b'], 2), 2);
  for (const count of [4, 6, 8, 10, 12]) {
    for (const cols of [canonicalGrid(count)[0], canonicalGrid(count)[1]]) {
      for (let seed = 1; seed < 120; seed += 1) {
        const deck = buildDeck(count, rng(seed), cols);
        const touching = touchingPairs(deck.map((card) => card.key), cols);
        assert.ok(touching <= Math.max(1, Math.floor(count / 8)), `${count} cards, ${cols} across, seed ${seed}: ${touching}`);
      }
    }
  }
  const six = [];
  for (let seed = 1; seed < 200; seed += 1) {
    const deck = gentleOrder(buildDeck(6, rng(seed), 3), 3, rng(seed + 1));
    six.push(touchingPairs(deck.map((card) => card.key), 3));
  }
  assert.ok(six.filter((n) => n === 0).length >= 190);
});

const TURN_VIEWS = [[1024, 768], [1133, 744], [1366, 1024], [1180, 820]];

test('turning the iPad does not line the pairs up either', () => {
  const counts = new Set([...SIZES, ...LEVELS.map((level) => level.pairs * 2)]);
  for (const count of counts) {
    for (const twoPlayer of [false, true]) {
      for (const [width, height] of TURN_VIEWS) {
        for (const [w, h] of [[width, height], [height, width]]) {
          const cols = [layoutBoard(count, w, h, twoPlayer).cols, turnedColumns(count, w, h, twoPlayer)];
          assert.equal(cols[1], layoutBoard(count, h, w, twoPlayer).cols);
          const allowed = allowedTouching(count);
          // Six cards can't stay apart both ways: with none touching now, one
          // pair touches after turning from 3 across to 2, and two from 2 to 3.
          const turnedAllowed = count === 6 && cols[0] !== cols[1] ? (cols[0] > cols[1] ? 1 : 2) : allowed;
          for (let seed = 1; seed < 30; seed += 1) {
            const level = LEVELS.find((item) => item.pairs * 2 === count);
            const deck = level ? buildLevelDeck(level, rng(seed), cols) : buildDeck(count, rng(seed), cols);
            const keys = deck.map((card) => card.key);
            const label = `${count} cards ${w}x${h} two=${twoPlayer} seed ${seed}`;
            assert.ok(touchingPairs(keys, cols[0]) <= allowed, `${label} now`);
            assert.ok(touchingPairs(keys, cols[1]) <= turnedAllowed, `${label} turned`);
          }
        }
      }
    }
  }
  assert.equal(allowedTouching(12), 0);
  assert.equal(allowedTouching(20), 2);
});

test('free play decks draw from all nineteen friends', () => {
  assert.equal(FRIEND_POOL.length, 19);
  const seen = new Set();
  for (let seed = 1; seed < 60; seed += 1) {
    for (const card of buildDeck(16, rng(seed * 7919 + 13))) seen.add(card.friend);
  }
  assert.equal(seen.size, 19);
});

test('the sparkle hint points at what we already saw', () => {
  const cards = [
    { uid: 'a1', key: 'a', up: false, matched: false },
    { uid: 'b1', key: 'b', up: false, matched: false },
    { uid: 'a2', key: 'a', up: false, matched: false },
    { uid: 'b2', key: 'b', up: false, matched: false },
    { uid: 'c1', key: 'c', up: true, matched: true },
    { uid: 'c2', key: 'c', up: true, matched: true },
  ];
  assert.deepEqual(hintFor(cards, new Set()), { kind: 'fresh', uids: ['a1', 'b1', 'a2', 'b2'] });
  assert.deepEqual(hintFor(cards, new Set(['a1', 'b1', 'a2'])), { kind: 'pair', uids: ['a1', 'a2'] });
  assert.deepEqual(hintFor(cards, new Set(['a1', 'b1'])), { kind: 'fresh', uids: ['a2', 'b2'] });
  const oneUp = cards.map((card) => (card.uid === 'b2' ? { ...card, up: true } : card));
  assert.deepEqual(hintFor(oneUp, new Set(['b1', 'b2'])), { kind: 'partner', uids: ['b1'] });
  assert.deepEqual(hintFor(oneUp, new Set(['b2'])), { kind: 'fresh', uids: ['a1', 'b1', 'a2'] });
  const twoUp = oneUp.map((card) => (card.uid === 'a1' ? { ...card, up: true } : card));
  assert.deepEqual(hintFor(twoUp, new Set()), { kind: 'none', uids: [] });
});

test('before any card is tried the hint points at what the peek showed', () => {
  const cards = [
    { uid: 'a1', key: 'a', up: false, matched: false },
    { uid: 'b1', key: 'b', up: false, matched: false },
    { uid: 'a2', key: 'a', up: false, matched: false },
    { uid: 'b2', key: 'b', up: false, matched: false },
  ];
  const peeked = new Set(cards.map((card) => card.uid));
  assert.deepEqual(hintFor(cards, new Set(), peeked), { kind: 'pair', uids: ['a1', 'a2'] });
  const oneUp = cards.map((card) => (card.uid === 'b2' ? { ...card, up: true } : card));
  assert.deepEqual(hintFor(oneUp, new Set(['b2']), peeked), { kind: 'partner', uids: ['b1'] });
  assert.deepEqual(hintFor(cards, new Set(['a1', 'b1']), peeked), { kind: 'fresh', uids: ['a2', 'b2'] });
  assert.deepEqual(hintFor(cards, new Set(), new Set(['a1'])), { kind: 'fresh', uids: ['a1', 'b1', 'a2', 'b2'] });
});

test('take turns swaps who starts each round', () => {
  assert.equal(firstTurn(0), 'pink');
  assert.equal(firstTurn(1), 'purple');
  assert.equal(firstTurn(2), 'pink');
});

test('levels wake up one after another and never go back to sleep', () => {
  const fresh = openLevels([]);
  assert.deepEqual([...fresh].sort(), ['castle-1', 'meadow-1', 'night-1', 'sweets-1']);
  const later = openLevels(['meadow-1', 'meadow-2', 'night-4']);
  for (const id of ['meadow-1', 'meadow-2', 'meadow-3', 'night-4', 'night-5']) assert.ok(later.has(id), id);
  assert.ok(!later.has('meadow-4'));
  for (const id of fresh) assert.ok(later.has(id));
  assert.equal(nextLevelId('meadow-1'), 'meadow-2');
  assert.equal(nextLevelId('meadow-6'), 'sweets-1');
  assert.equal(nextLevelId('castle-6'), null);
  assert.equal(nextLevelId('nope'), null);
  assert.ok(openLevels(['meadow-6']).has('sweets-1'));
});

test('a world is done when all six stars are in', () => {
  const meadow = worldLevels('meadow').map((level) => level.id);
  assert.equal(worldDone('meadow', meadow.slice(0, 5)), false);
  assert.equal(worldDone('meadow', meadow), true);
  assert.equal(worldDone('night', meadow), false);
});

test('saved progress is cleaned up whatever was stored', () => {
  const empty = { done: [], mode: 'solo', last: null };
  for (const raw of [null, undefined, 3, 'x', [], [1, 2], { done: 'meadow-1' }, { done: null, mode: 7 }]) {
    assert.deepEqual(sanitizeProgress(raw), empty);
  }
  assert.deepEqual(
    sanitizeProgress({ v: 1, done: ['night-2', 'meadow-1', 'meadow-1', 'moon-9', 4, null], mode: 'turns', last: 'night-2' }),
    { done: ['meadow-1', 'night-2'], mode: 'turns', last: 'night-2' },
  );
  assert.equal(sanitizeProgress({ last: 'free' }).last, 'free');
  assert.equal(sanitizeProgress({ last: '__proto__' }).last, null);
  assert.equal(sanitizeProgress({ mode: 'party' }).mode, 'solo');
});

test('the menu opens on the world you were playing', () => {
  assert.equal(startWorld(sanitizeProgress(null)), 'meadow');
  assert.equal(startWorld(sanitizeProgress({ last: 'night-3' })), 'night');
  assert.equal(startWorld(sanitizeProgress({ last: 'free' })), 'free');
  const meadow = worldLevels('meadow').map((level) => level.id);
  assert.equal(startWorld(sanitizeProgress({ done: meadow })), 'sweets');
});

test('once a world has all its stars the menu opens on the next one to finish', () => {
  const ids = (world) => worldLevels(world).map((level) => level.id);
  assert.equal(startWorld(sanitizeProgress({ done: ids('meadow'), last: 'meadow-6' })), 'sweets');
  assert.equal(startWorld(sanitizeProgress({ done: [...ids('meadow'), ...ids('sweets')], last: 'meadow-2' })), 'night');
  assert.equal(startWorld(sanitizeProgress({ done: ids('castle'), last: 'castle-6' })), 'meadow');
  const all = LEVELS.map((level) => level.id);
  assert.equal(startWorld(sanitizeProgress({ done: all, last: 'night-6' })), 'night');
  assert.equal(nextWorldId('night', ids('castle')), 'meadow');
  assert.equal(nextWorldId('meadow', all), null);
});

test('friends in one deal never sing the same note', () => {
  for (const level of LEVELS) {
    for (let seed = 1; seed < 20; seed += 1) {
      const friends = [...new Set(buildLevelDeck(level, rng(seed * 5 + 1)).map((card) => card.friend))];
      const voices = voicesFor(friends);
      assert.equal(voices.size, friends.length, level.id);
      assert.equal(new Set(voices.values()).size, friends.length, `${level.id} seed ${seed}`);
      for (const note of voices.values()) assert.ok(VOICES.includes(note));
    }
  }
  const meadow = voicesFor(worldFriends(WORLDS[0]));
  assert.equal(new Set(meadow.values()).size, meadow.size);
  assert.equal(voicesFor(['kitten']).get('kitten'), noteFor('kitten'));
  assert.equal(noteFor('kitten', 'baby', 440), 660);
});

test('every friend has its own art, rim, name and voice', () => {
  const ids = [...FRIEND_POOL, 'fairy'];
  const star = friendMarkup('star');
  const art = new Set();
  for (const id of ids) {
    const svg = friendMarkup(id);
    assert.ok(hasArt(id), id);
    assert.match(svg, /^<svg[^>]*viewBox="0 0 100 100"/);
    assert.match(svg, /<\/svg>$/);
    if (id !== 'star') assert.notEqual(svg, star, id);
    assert.doesNotMatch(svg, /bluey|gabby|disney|hello kitty|pokemon|barbie/i);
    art.add(svg);
    assert.match(rimFor(id), /^#[0-9a-f]{6}$/);
    assert.notEqual(friendName(id), 'Friend');
    const note = noteFor(id);
    assert.ok(note >= 300 && note <= 2000, `${id} ${note}`);
    assert.ok(noteFor(id, 'baby') > note && noteFor(id, 'baby') <= 2000);
    assert.equal(noteFor(id, 'shadow'), note);
  }
  assert.equal(art.size, ids.length);
  for (const world of WORLDS) {
    for (const id of worldFriends(world)) assert.ok(FRIEND_POOL.includes(id), `${world.id} ${id}`);
    assert.ok(worldFriends(world).includes(world.host));
  }
  assert.equal(friendName('bunny', 'baby'), 'Little bunny');
  assert.equal(friendName('owl', 'shadow'), 'Owl shadow');
});

test('each world has its own card back and board pictures fit any level', () => {
  for (const world of WORLDS) assert.ok(BACK_THEMES.includes(world.back), world.id);
  const backs = new Set(BACK_THEMES.map((theme) => cardBackMarkup(theme)));
  assert.equal(backs.size, BACK_THEMES.length);
  assert.ok(BACK_THEMES.length >= 5);
  for (const count of new Set(LEVELS.map((level) => level.pairs * 2))) {
    const svg = sizeIcon(count);
    assert.equal((svg.match(/data-mini="1"/g) || []).length, count);
  }
});
