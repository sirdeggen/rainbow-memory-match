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
