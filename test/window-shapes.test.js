// The cabinet's drawers, its frame and its garden window stay whole inside the window, and clear of the Grown-ups plate,
// at the ten window shapes. The geometry is a pure function of the window, so it is held here.
import test from 'node:test';
import assert from 'node:assert/strict';
import { cabinetLayout } from '../src/games/rainbow-memory-match/art/rooms.js';
import { kind } from '../src/games/rainbow-memory-match/logic/layout.js';

const SHAPES = [[1024, 768], [768, 1024], [1180, 820], [1440, 900], [1920, 1080], [2560, 1080], [600, 1400], [390, 844], [844, 390], [667, 375]];

for (const [W, H] of SHAPES) {
  test(`the cabinet fits the window at ${W}x${H}`, () => {
    const K = kind({ w: W, h: H });
    const L = cabinetLayout(W, H, K);
    // the carcase's frame is whole; its cornice stands 14 px outside it (a phone upright lets the cornice run to the edge)
    assert.ok(L.cab.x >= 0 && L.cab.x + L.cab.w <= W, `the cabinet ${Math.round(L.cab.x)}..${Math.round(L.cab.x + L.cab.w)} leaves a window ${W} wide`);
    if (K !== 'phone') assert.ok(L.cab.x - 14 >= 0 && L.cab.x + L.cab.w + 14 <= W, 'the cornice is whole');
    for (const [i, d] of L.drawers.entries()) {
      assert.ok(d.x >= 0 && d.x + d.w <= W && d.y >= 0 && d.y + d.h <= H, `drawer ${i + 1} leaves the window`);
      assert.ok(d.w >= (K === 'short' ? 96 : 64) && d.h >= 64, `drawer ${i + 1} is ${d.w}x${d.h}`);
    }
    if (!L.win.hidden) assert.ok(L.win.x - 14 >= 0 && L.win.x + L.win.w + 14 <= W && L.win.w > 60, 'the garden window is whole');
    // the desk stays inside the window
    assert.ok(L.deskY < H, 'the desk is in the window');
    // a phone on its side: the Grown-ups plate hangs at the top of the right rail, 140 px wide, and the drawers keep clear of it
    if (K === 'short') assert.ok(L.cab.x + L.cab.w + 14 <= W - 8 - 140 - 6, 'the cabinet clears the Grown-ups plate');
  });
}

test('a tall window scales the cabinet to its width, never to its height', () => {
  const wide = cabinetLayout(768, 1024, 'portrait');
  const tall = cabinetLayout(600, 1400, 'portrait');
  assert.ok(tall.dw < wide.dw, 'the drawers are narrower in a narrower window');
  assert.ok(tall.cab.w + 28 <= 600);
});
