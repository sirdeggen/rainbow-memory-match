import assert from 'node:assert/strict';
import test from 'node:test';
import { friendMarkup } from '../src/games/rainbow-memory-match/art.js';
import { LEVELS } from '../src/games/rainbow-memory-match/levels.js';
import {
  FRIEND_POOL,
  PAIR_COUNTS,
  SIZES,
  award,
  buildDeck,
  gridsFor,
  layoutBoard,
  turnAfter,
} from '../src/games/rainbow-memory-match/logic.js';

function rng(seed) {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return (state - 1) / 2147483646;
  };
}

test('a deck is pairs of friends, always including the unicorn', () => {
  for (const size of [6, 12, 16]) {
    const deck = buildDeck(size, rng(size * 17));
    assert.equal(deck.length, size);
    const counts = new Map();
    for (const card of deck) {
      assert.ok(FRIEND_POOL.includes(card.friend));
      counts.set(card.friend, (counts.get(card.friend) || 0) + 1);
    }
    assert.equal(counts.get('unicorn'), 2);
    for (const count of counts.values()) assert.equal(count, 2);
    assert.equal(counts.size, size / 2);
  }
});

test('the same seed deals the same cards', () => {
  const a = buildDeck(12, rng(4)).map((card) => card.friend).join(',');
  const b = buildDeck(12, rng(4)).map((card) => card.friend).join(',');
  assert.equal(a, b);
});

test('a miss changes nothing except whose turn it is', () => {
  assert.equal(award(3, false), 3);
  assert.equal(award(3, true), 4);
  assert.equal(turnAfter('pink', true), 'pink');
  assert.equal(turnAfter('pink', false), 'purple');
  assert.equal(turnAfter('purple', false), 'pink');
  assert.equal(turnAfter('purple', true), 'purple');
});

const IPAD_VIEWS = [
  [1024, 768, { top: 0, right: 0, bottom: 0, left: 0 }],
  [768, 1024, { top: 0, right: 0, bottom: 0, left: 0 }],
  [1024, 768, { top: 24, right: 0, bottom: 21, left: 0 }],
  [768, 1024, { top: 47, right: 0, bottom: 34, left: 0 }],
  [744, 1133, { top: 24, right: 0, bottom: 20, left: 0 }],
  [1133, 744, { top: 24, right: 0, bottom: 20, left: 0 }],
  [1366, 1024, { top: 24, right: 0, bottom: 20, left: 0 }],
  [1024, 1366, { top: 24, right: 0, bottom: 20, left: 0 }],
];

test('cards stay large enough to tap on an iPad', () => {
  const sizes = new Set([...SIZES, ...LEVELS.map((level) => level.pairs * 2)]);
  for (const size of sizes) {
    for (const twoPlayer of [false, true]) {
      for (const [width, height, safe] of IPAD_VIEWS) {
        const layout = layoutBoard(size, width, height, twoPlayer, safe);
        assert.ok(
          layout.size >= 120,
          `${size} cards at ${width}x${height} two=${twoPlayer} got ${layout.size}`,
        );
        assert.equal(layout.cols * layout.rows, size);
      }
    }
  }
});

test('with the usual iPad safe areas every board keeps cards at 125 px or more', () => {
  const sizes = new Set([...SIZES, ...LEVELS.map((level) => level.pairs * 2)]);
  const views = IPAD_VIEWS.filter(([, , safe]) => safe.top <= 24);
  for (const size of sizes) {
    for (const twoPlayer of [false, true]) {
      for (const [width, height, safe] of views) {
        const layout = layoutBoard(size, width, height, twoPlayer, safe);
        assert.ok(layout.size >= 125, `${size} cards at ${width}x${height} two=${twoPlayer} got ${layout.size}`);
      }
    }
  }
});

test('every board size has a grid, never a single long strip', () => {
  for (const pairs of PAIR_COUNTS) {
    const grids = gridsFor(pairs * 2);
    assert.ok(grids.length > 0, `${pairs} pairs`);
    for (const [cols, rows] of grids) {
      assert.equal(cols * rows, pairs * 2);
      assert.ok(cols >= 2 && rows >= 2);
    }
  }
  for (const level of LEVELS) assert.ok(PAIR_COUNTS.includes(level.pairs), level.id);
});

test('a small board keeps its shape when the iPad turns', () => {
  for (const [width, height] of [[1024, 768], [1133, 744], [1366, 1024], [1180, 820]]) {
    for (const count of [4, 6]) {
      const wide = layoutBoard(count, width, height, false);
      const tall = layoutBoard(count, height, width, false);
      assert.deepEqual([tall.cols, tall.rows], [wide.cols, wide.rows], `${count} cards at ${width}x${height}`);
      assert.equal(tall.size, wide.size);
    }
  }
});

test('portrait prefers a taller grid and landscape a wider one', () => {
  const portrait = layoutBoard(12, 768, 1024, false);
  const landscape = layoutBoard(12, 1024, 768, false);
  assert.ok(portrait.rows > portrait.cols);
  assert.ok(landscape.cols > landscape.rows);
});

test('every friend on the cards has artwork', () => {
  for (const id of FRIEND_POOL) {
    const svg = friendMarkup(id);
    assert.match(svg, /<svg/);
    assert.match(svg, /<\/svg>/);
    assert.doesNotMatch(svg, /bluey|gabby|disney|hello kitty/i);
  }
});
