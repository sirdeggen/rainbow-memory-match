import test from 'node:test';
import assert from 'node:assert/strict';
import { PUZZLES, PUZZLE } from '../src/games/rainbow-memory-match/logic/data.js';
import { analyse, allWays, completable, hintTarget } from '../src/games/rainbow-memory-match/logic/solver.js';
import { createState } from '../src/games/rainbow-memory-match/logic/model.js';

test('ways, traps and dead ends equal the data for all sixteen', () => {
  assert.equal(PUZZLES.length, 16);
  for (const p of PUZZLES) {
    const a = analyse(p);
    assert.equal(a.ways, p.ways, `${p.id} ways`);
    assert.equal(a.traps, p.traps, `${p.id} traps`);
    assert.equal(a.deadEnds, p.deadEnds, `${p.id} dead ends`);
  }
});

test('the stored solution is one of the ways', () => {
  for (const p of PUZZLES) {
    const key = p.solution.map((g) => g.slice().sort().join('+')).sort().join('|');
    assert.ok(allWays(p).some((w) => w.join('|') === key), p.id);
  }
});

test('the trap pair leaves a card alone', () => {
  const p = PUZZLE['last-3'];
  const left = new Set(p.cards.map((c) => c.id));
  ['dragonfly', 'tadpole'].forEach((c) => left.delete(c));
  assert.equal(completable(p, left), false);
});

test('a fresh board hints at the lowest card of a group in the way', () => {
  for (const p of PUZZLES) {
    const s = createState(p);
    s.phase = 'play';
    const h = hintTarget(p, s);
    assert.ok(h && h.cards.length >= 2, p.id);
    assert.ok(h.cards.includes(h.first));
  }
});
