import assert from 'node:assert/strict';
import test from 'node:test';
import { FRIEND_POOL } from '../src/games/rainbow-memory-match/logic.js';
import { friendMarkup, rimFor } from '../src/games/rainbow-memory-match/art.js';
import {
  createTile,
  flick,
  isSettled,
  landedSpeed,
  snapTile,
  stepTile,
} from '../src/games/rainbow-memory-match/flip.js';
import { nearestIndex } from '../src/games/rainbow-memory-match/hit.js';
import { SLOP } from '../src/kit/touch.js';
import {
  MAX_GAIN,
  PHRASES,
  friendPhrase,
  matchPhrase,
  phraseIsQuiet,
} from '../src/games/rainbow-memory-match/sound.js';
import { LINES } from '../src/games/rainbow-memory-match/speech.js';
import { createWorld } from '../src/kit/physics.js';
import Matter from 'matter-js';

const SHELF = ['f5efe4', 'e6d5b8', 'c9a77c', '5e4632', '9db08f', 'c98a6a', '93aab7', 'd4a857', 'f2d0b1', 'ffffff', 'fff'];

test('a tile turns with weight, overshoots a little, and sits down', () => {
  const tile = createTile({ angle: 0, y: 0 });
  flick(tile, true);
  let maxAngle = 0;
  let minY = 0;
  let hits = 0;
  let settledAt = -1;
  for (let i = 0; i < 180; i += 1) {
    const beforeY = tile.y;
    const beforeVy = tile.vy;
    stepTile(tile, true, 1000 / 60);
    if (tile.angle > maxAngle) maxAngle = tile.angle;
    if (tile.y < minY) minY = tile.y;
    if (landedSpeed(beforeY, beforeVy, tile) > 0) hits += 1;
    if (settledAt < 0 && isSettled(tile, true)) settledAt = i;
  }
  assert.ok(maxAngle > 180 && maxAngle < 230, `overshoot ${maxAngle}`);
  assert.ok(minY < -12, `lift ${minY}`);
  assert.equal(hits, 1);
  assert.ok(settledAt > 20 && settledAt < 120, `settled frame ${settledAt}`);
  assert.ok(Math.abs(tile.angle - 180) < 1);
  assert.equal(tile.y, 0);
});

test('a dealt tile falls onto the table and a long frame does not fling it', () => {
  const tile = createTile({ angle: 180, y: -160, tilt: 6 });
  let settled = false;
  for (let i = 0; i < 200 && !settled; i += 1) {
    stepTile(tile, true, 1000 / 60);
    settled = isSettled(tile, true);
  }
  assert.equal(settled, true);
  assert.equal(tile.y, 0);
  const hitch = createTile({ angle: 0, y: 0 });
  flick(hitch, true);
  stepTile(hitch, true, 4000);
  assert.ok(Math.abs(hitch.angle) < 80, hitch.angle);
  assert.ok(hitch.y > -80, hitch.y);
  snapTile(hitch, false);
  assert.equal(hitch.angle, 0);
  assert.equal(hitch.y, 0);
});

test('a near miss still chooses the nearest card', () => {
  const boxes = [
    { left: 100, right: 220, top: 100, bottom: 220 },
    { left: 232, right: 352, top: 100, bottom: 220 },
  ];
  assert.equal(nearestIndex(boxes, 226, 160), 0);
  assert.equal(nearestIndex(boxes, 226, 160, 0), -1);
  assert.equal(nearestIndex(boxes, 400, 160, SLOP), -1);
  assert.equal(nearestIndex(boxes, 300, 400), -1);
});

test('phrases stay quiet, short, and few', () => {
  const all = [
    ...Object.values(PHRASES),
    friendPhrase(523, { baby: true }),
    friendPhrase(880),
    matchPhrase(440, { golden: true }),
    matchPhrase(3000),
  ];
  for (const notes of all) {
    assert.equal(phraseIsQuiet(notes), true);
    for (const note of notes) assert.ok(note.gain <= MAX_GAIN);
  }
  assert.ok(matchPhrase(440, { golden: true }).length <= 4);
});

test('spoken lines are short labels, not praise', () => {
  for (const line of Object.values(LINES)) {
    assert.ok(line.length < 40, line);
    assert.doesNotMatch(line, /wrong|fail|yay|good job|score/i);
  }
});

test('friend pictures use the shelf palette and a grain', () => {
  for (const id of [...FRIEND_POOL, 'fairy']) {
    const svg = friendMarkup(id);
    assert.match(svg, /url\(#g\)/);
    assert.match(svg, /class="plinth"/);
    const hexes = [...svg.matchAll(/#([0-9a-fA-F]{3,8})/g)].map((match) => match[1].toLowerCase());
    for (const hex of hexes) {
      const key = hex.length > 6 ? hex.slice(0, 6) : hex;
      assert.ok(SHELF.includes(key), `${id} uses ${hex}`);
    }
    assert.match(rimFor(id), /^#[0-9a-f]{6}$/);
  }
});

test('a bead falls and comes to rest in a matter world', () => {
  const world = createWorld({ width: 400, height: 320, gravity: 1 });
  const ball = world.addBall(200, 30, 16, { label: 'bead' });
  Matter.Body.setVelocity(ball, { x: 0.05, y: 0 });
  for (let i = 0; i < 240; i += 1) world.step(16);
  const place = world.place(ball);
  assert.ok(place.y > 240, `bead y ${place.y}`);
  const speed = Math.hypot(ball.velocity.x, ball.velocity.y);
  assert.ok(speed < 0.4, `speed ${speed}`);
  world.destroy();
});
