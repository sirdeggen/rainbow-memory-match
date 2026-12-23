import test from 'node:test';
import assert from 'node:assert/strict';
import { createTile, flick, stepTile, isSettled, snapTile, landedSpeed } from '../src/games/rainbow-memory-match/flip.js';
import { nearestIndex } from '../src/games/rainbow-memory-match/hit.js';

test('a card turns over, lands, and settles', () => {
  const tile = createTile();
  flick(tile, true);
  let landed = 0;
  for (let i = 0; i < 240 && !isSettled(tile, true); i += 1) {
    const y = tile.y; const vy = tile.vy;
    stepTile(tile, true, 16);
    landed = Math.max(landed, landedSpeed(y, vy, tile));
  }
  assert.ok(isSettled(tile, true), 'settles');
  assert.ok(Math.abs(tile.angle - 180) < 1);
  assert.ok(landed > 0, 'it meets the felt');
});

test('a frame that hitches cannot fling the card', () => {
  const tile = createTile();
  flick(tile, true);
  stepTile(tile, true, 2000);
  assert.ok(tile.angle < 200 && tile.y < 40);
});

test('snap puts a card at rest face up or down', () => {
  const tile = createTile({ angle: 90, y: -10 });
  snapTile(tile, false);
  assert.ok(isSettled(tile, false));
});

test('a near miss lands on the nearest card', () => {
  const boxes = [{ id: 'a', left: 0, right: 100, top: 0, bottom: 120 }, { id: 'b', left: 114, right: 214, top: 0, bottom: 120 }];
  assert.equal(nearestIndex(boxes, 107, 60, 18), 0);
  assert.equal(nearestIndex(boxes, 109, 60, 18), 1);
  assert.equal(nearestIndex(boxes, 400, 60, 18), -1);
});
