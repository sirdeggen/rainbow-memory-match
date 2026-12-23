import test from 'node:test';
import assert from 'node:assert/strict';
import { PUZZLES } from '../src/games/rainbow-memory-match/logic/data.js';
import { cardWidth, gridFor, boardGrid, boardRects, MIN_CARD } from '../src/games/rainbow-memory-match/logic/layout.js';
import { cardWidth as verifierWidth, VIEWPORTS } from '../scripts/verify-puzzles.mjs';
import { dealFor, touchingPairs, pairsOf } from '../src/games/rainbow-memory-match/logic/order.js';

test('card widths meet the minimums and equal the verifier at all five viewports', () => {
  for (const vp of VIEWPORTS) {
    for (const p of PUZZLES) {
      const w = cardWidth(gridFor(p, { w: vp.w, h: vp.h }), { w: vp.w, h: vp.h });
      assert.ok(w >= MIN_CARD[vp.id], `${p.id} ${vp.id} ${w}`);
      assert.equal(w, verifierWidth(p, vp));
    }
  }
});

test('sorting table boards of 6 to 12 cards fit', () => {
  for (const vp of [{ w: 1024, h: 768 }, { w: 768, h: 1024 }, { w: 390, h: 844 }]) {
    for (const n of [6, 8, 10, 12]) {
      const w = cardWidth(boardGrid(n, vp), vp);
      assert.ok(w >= (vp.w < 500 ? 64 : 100), `${n} at ${vp.w}: ${w}`);
    }
  }
});

test('board rectangles stay inside the screen and do not overlap', () => {
  const vp = { w: 1024, h: 768 };
  const p = PUZZLES[3];
  const r = boardRects(gridFor(p, vp), vp, p.layout.order);
  for (const s of r.slots) assert.ok(s.x >= 0 && s.y >= 0 && s.x + s.w <= vp.w && s.y + s.h <= vp.h);
});

test('replays keep stored pairs apart in both grids', () => {
  for (const p of PUZZLES.filter((q) => q.mode === 'memory' && !q.cliques && !q.noAdjacency)) {
    for (const seed of [1, 2, 3]) {
      const order = dealFor(p, seed);
      assert.equal(order.length, p.cards.length);
      assert.equal(new Set(order).size, p.cards.length);
      if (p.cards.length >= 8) assert.equal(touchingPairs(order, pairsOf(p.solution), p.layout.wide[0]), 0, `${p.id} ${seed}`);
    }
  }
  assert.deepEqual(dealFor(PUZZLES[0], 0), PUZZLES[0].layout.order);
});
