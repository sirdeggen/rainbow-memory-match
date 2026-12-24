// The cabinet's drawers, its frame and its garden window stay whole inside the window, and clear of the Grown-ups plate,
// at the ten window shapes. The geometry is a pure function of the window, so it is held here.
import test from 'node:test';
import assert from 'node:assert/strict';
import { cabinetLayout } from '../src/games/rainbow-memory-match/art/rooms.js';
import { kind } from '../src/games/rainbow-memory-match/logic/layout.js';
import { tableGeometry } from '../src/games/rainbow-memory-match/scenes/table.js';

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

test('a tall narrow window uses two columns of larger drawers, scaled to its width', () => {
  const wide = cabinetLayout(768, 1024, 'portrait');
  const tall = cabinetLayout(600, 1400, 'portrait');
  assert.ok(tall.dh > wide.dh && tall.drawers[3].y > tall.drawers[1].y, 'it uses the height: three rows of taller drawers');
  assert.ok(tall.cab.w + 28 <= 600);
});

for (const [W, H] of SHAPES) {
  test(`the Sorting Table's cards are big enough and stand in the window at ${W}x${H}`, () => {
    const vp = { w: W, h: H };
    const K = kind(vp);
    const g = tableGeometry(vp);
    const least = K === 'short' ? 56 : 60;
    assert.ok(g.cw >= least && g.scw >= least, `pair cards ${g.cw} and shelf cards ${g.scw} are under ${least}`);
    assert.ok(g.tableX >= 0 && g.tableX + g.tableW <= W, 'the felt is inside the window');
    const shelfY = g.tableY + g.tableH + g.shelfGap;
    assert.ok(g.tableH > g.ch_ + 8, 'the felt is tall enough for a card');
    assert.ok(shelfY + g.shelfH <= H, 'the shelf is inside the window');
    // a pair's two cards stand inside their spot
    assert.ok(2 * g.cw + g.midGap <= g.spotW, `two cards of ${g.cw} do not fit a spot ${g.spotW} wide`);
    assert.ok(g.ch_ <= g.spotH, `a card ${g.ch_} high does not fit a spot ${g.spotH} high`);
    if (K === 'short') {
      // the felt and shelf end above the caption (86 px and 5 px under it), and clear of the two columns of discs
      assert.ok(shelfY + g.shelfH <= H - 5 - 86, 'the shelf stands above the caption');
      assert.ok(g.tableX + g.tableW <= W - 216, 'the felt stands left of the discs');
    }
  });
}
