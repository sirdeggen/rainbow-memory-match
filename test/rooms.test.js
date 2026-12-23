import test from 'node:test';
import assert from 'node:assert/strict';

// A canvas stand-in good enough for textures: every drawing call is a no-op.
const noop = new Proxy(function () {}, { get: (t, k) => (k === 'createPattern' || k === 'createLinearGradient' || k === 'createRadialGradient' ? () => ({ addColorStop() {} }) : k === 'getImageData' ? (x, y, w, h) => ({ data: new Uint8ClampedArray(w * h * 4), width: w, height: h }) : k === 'createImageData' ? (w, h) => ({ data: new Uint8ClampedArray(w * h * 4), width: w, height: h }) : noop), set: () => true, apply: () => noop });
globalThis.document = { createElement: () => ({ width: 0, height: 0, getContext: () => noop, toDataURL: () => 'data:image/jpeg;base64,AA==' }) };

test('every room draws at landscape, portrait and phone sizes without throwing', async () => {
  const { ROOMS, roomSvg } = await import('../src/games/rainbow-memory-match/art/rooms.js');
  for (const id of Object.keys(ROOMS)) {
    for (const [w, h] of [[1024, 768], [768, 1024], [390, 844]]) {
      const svg = roomSvg(id, w, h);
      assert.ok(svg.startsWith('<svg') && svg.length > 1500, `${id} ${w}x${h}`);
    }
  }
});

test('no wall picture, window or clock hangs behind the control bar, at any size, rails included', async () => {
  const { ROOMS, roomFixtures } = await import('../src/games/rainbow-memory-match/art/rooms.js');
  const { controlBands } = await import('../src/games/rainbow-memory-match/logic/layout.js');
  // the scenes that use a room, so each room is checked against the controls that scene really has
  const sceneOf = { title: 'title', cabinet: 'cabinet' };
  let seen = 0; const bad = [];
  for (const id of Object.keys(ROOMS)) {
    for (const [w, h] of [[1024, 768], [768, 1024], [390, 844], [1366, 1024], [744, 1133], [844, 390]]) {
      const bands = controlBands({ w, h }, sceneOf[id] || id);
      for (const f of roomFixtures(id, w, h)) {
        seen += 1;
        for (const b of bands) {
          const hit = f.x < b.x + b.w && f.x + f.w > b.x && f.y < b.y + b.h && f.y + f.h > b.y;
          if (hit) bad.push(`${id} ${w}x${h}: the ${f.n} (${Math.round(f.x)},${Math.round(f.y)} ${Math.round(f.w)}x${Math.round(f.h)}) is behind the controls (${b.x},${b.y} ${b.w}x${b.h})`);
        }
      }
    }
  }
  assert.ok(seen > 30, 'the fixtures were collected');
  assert.deepEqual(bad, []);
});
