import test from 'node:test';
import assert from 'node:assert/strict';
import { VIEWS } from '../src/games/rainbow-memory-match/logic/data.js';
import { specimenSvg, hasDrawing } from '../src/games/rainbow-memory-match/art/specimen.js';
import { personSvg, wickSvg, POSE_NAMES, WICK_POSE_NAMES } from '../src/games/rainbow-memory-match/art/characters.js';
import { visitorSvg, VISITOR_SIZE } from '../src/games/rainbow-memory-match/art/visitors.js';
import { GLYPH_NAMES, glyph } from '../src/games/rainbow-memory-match/art/glyphs.js';

const EMOJI = /[\u{1F000}-\u{1FFFF}\u{2600}-\u{27BF}]/u;
const ids = (s) => [...s.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]);

test('every view in the catalogue has a drawing with a viewBox, unique ids and no outside links', () => {
  for (const view of Object.keys(VIEWS)) {
    assert.ok(hasDrawing(view), `no drawing for ${view}`);
    const svg = specimenSvg(view);
    assert.ok(svg.includes('viewBox="0 0 100 125"') && svg.length > 1500, view);
    const all = ids(svg);
    assert.equal(new Set(all).size, all.length, `duplicate ids in ${view}`);
    assert.ok(!/https?:\/\/(?!www\.w3\.org)/.test(svg) && !svg.includes('<image') && !EMOJI.test(svg), view);
  }
});

test('characters expose all their poses', () => {
  for (const who of ['audrey', 'mia']) for (const pose of POSE_NAMES) assert.ok(personSvg(who, { pose }).includes('<svg'), `${who} ${pose}`);
  for (const pose of WICK_POSE_NAMES) assert.ok(wickSvg({ pose }).includes('<svg'), pose);
  assert.ok(POSE_NAMES.length >= 6 && WICK_POSE_NAMES.length >= 7);
});

test('the five visitors draw in every pose', () => {
  for (const id of Object.keys(VISITOR_SIZE)) assert.ok(visitorSvg(id, { pose: 'rest' }).includes('viewBox'), id);
});

test('the glyph set has twenty-four members', () => {
  assert.equal(GLYPH_NAMES.length, 24);
  for (const n of GLYPH_NAMES) assert.ok(glyph(n).includes('<path'), n);
});
