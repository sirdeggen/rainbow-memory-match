import test from 'node:test';
import assert from 'node:assert/strict';
import sharp from 'sharp';
import { Plate, pathBox, plateSvg } from '../src/games/rainbow-memory-match/art/plate.js';
import { specimenSvg, viewNames, viewSeed } from '../src/games/rainbow-memory-match/art/specimen.js';

test('pathBox reads absolute and relative commands and samples curves', () => {
  assert.deepEqual(pathBox('M10 10L30 10V40H10z').map(Math.round), [10, 10, 30, 40]);
  assert.deepEqual(pathBox('M10 10l20 0l0 30l-20 0z').map(Math.round), [10, 10, 30, 40]);
  const b = pathBox('M0 0C0 40 40 40 40 0');
  assert.ok(b[3] > 25 && b[3] < 31, 'a cubic bulges to 30');
});

test('every engraving that is measured sits inside the inner frame of its card', () => {
  const seen = [];
  const orig = Plate.prototype.svg;
  Plate.prototype.svg = function svg(...a) { const f = this.fitParams(); if (f) seen.push(f.box); return orig.apply(this, a); };
  try { for (const v of viewNames()) specimenSvg(v); } finally { Plate.prototype.svg = orig; }
  assert.ok(seen.length > 80, 'the plates were measured');
  for (const b of seen) assert.ok(b[0] >= 9.9 && b[2] <= 90.1 && b[1] >= 9.9 && b[3] <= 97.1, `box ${b.map((n) => n.toFixed(1))} crosses the frame`);
});

// The measuring above could miss a stray stroke, so look at the picture itself: render each plate and the blank card,
// and require that (almost) nothing differs near the card's own edge: a stray tail or branch would show as hundreds of pixels,
// the few that remain are the wash filter's bleed.
test('no ink or paint of a rendered plate reaches the card edge', async () => {
  const S = 3; const W = 100 * S; const H = 125 * S;
  const render = (svg) => sharp(Buffer.from(svg), { density: 72 * S }).resize(W, H, { fit: 'fill' }).removeAlpha().raw().toBuffer();
  const bad = [];
  // the plates that were the widest, longest or most spread out (tails, necks, legs, branches, toes)
  const risky = ['fox', 'dog', 'otter', 'cheetah', 'leopard', 'deer', 'rabbit', 'giraffe', 'hen', 'heron', 'spider', 'bee', 'chrysalis', 'cocoon', 'worm', 'frog', 'froglet', 'dragonfly', 'stickleback', 'leaf-pine', 'leaf-ginkgo', 'peacock'];
  for (const v of risky) {
    const blank = await render(plateSvg(null, { seed: viewSeed(v) }));
    const img = await render(specimenSvg(v));
    let n = 0;
    for (let y = 0; y < H; y += 1) {
      for (let x = 0; x < W; x += 1) {
        const ux = x / S; const uy = y / S;
        if (ux > 3 && ux < 97 && uy > 3 && uy < 103) continue; // inside the card, away from its edge: the picture's own place
        const i = (y * W + x) * 3;
        if (Math.abs(img[i] - blank[i]) + Math.abs(img[i + 1] - blank[i + 1]) + Math.abs(img[i + 2] - blank[i + 2]) > 90) n += 1;
      }
    }
    if (n > 40) bad.push(`${v}:${n}`);
  }
  assert.deepEqual(bad, [], `subject marks beyond the card border: ${bad.join(' ')}`);
});

test('a young farm animal is drawn smaller and rounder than its parent, with its own marks', () => {
  const width = (view) => {
    let box = null;
    const orig = Plate.prototype.svg;
    Plate.prototype.svg = function svg(...a) { const f = this.fitParams(); if (f) box = f.box; return orig.apply(this, a); };
    try { specimenSvg(view); } finally { Plate.prototype.svg = orig; }
    return { w: box[2] - box[0], h: box[3] - box[1] };
  };
  const [cow, calf, sheep, lamb] = ['cow', 'calf', 'sheep', 'lamb'].map(width);
  assert.ok(calf.w < cow.w * 0.92, `calf ${calf.w} against cow ${cow.w}`);
  assert.ok(calf.h / calf.w > cow.h / cow.w && lamb.h / lamb.w > sheep.h / sheep.w, 'the young stand taller on longer legs');
  for (const [a, b] of [['cow', 'calf'], ['sheep', 'lamb']]) assert.notEqual(specimenSvg(a), specimenSvg(b));
  assert.ok(/#E8C894/i.test(specimenSvg('calf')) && /#F1E3C6/i.test(specimenSvg('lamb')), 'the calf is tan and the lamb has a pale face');
});
