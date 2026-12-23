import test from 'node:test';
import assert from 'node:assert/strict';
import { Plate } from '../src/games/rainbow-memory-match/art/plate.js';
import { specimenSvg, viewNames } from '../src/games/rainbow-memory-match/art/specimen.js';

test('every engraving sits inside the inner frame of its card, tails and ears included', () => {
  const seen = [];
  const orig = Plate.prototype.svg;
  Plate.prototype.svg = function svg(...a) { const f = this.fitParams(); if (f) seen.push([this.name, f.box]); return orig.apply(this, a); };
  try {
    for (const v of viewNames()) { Plate.current = v; specimenSvg(v); }
  } finally { Plate.prototype.svg = orig; }
  assert.ok(seen.length > 80, 'the plates were measured');
  for (const [, b] of seen) {
    assert.ok(b[0] >= 9.9 && b[2] <= 90.1 && b[1] >= 9.9 && b[3] <= 97.1, `box ${b.map((n) => n.toFixed(1))} crosses the frame`);
  }
});
