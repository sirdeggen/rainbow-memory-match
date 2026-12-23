import test from 'node:test';
import assert from 'node:assert/strict';
import { allLines, respellFor, createMissLines, SYSTEM } from '../src/games/rainbow-memory-match/logic/story.js';
import { STORY, PUZZLES } from '../src/games/rainbow-memory-match/logic/data.js';
import { SPEAKERS } from '../src/sound.js';

const EMOJI = /[\u{1F000}-\u{1FFFF}\u{2600}-\u{27BF}]/u;

test('every story line is short, plain and spoken by a real speaker', () => {
  const lines = allLines();
  assert.ok(lines.length > 100);
  for (const l of lines) {
    assert.ok(l.text.trim().split(/\s+/).length <= 12, l.text);
    assert.ok(!/\.\.\.|\u2026/.test(l.text) && !EMOJI.test(l.text), l.text);
    assert.ok(SPEAKERS.includes(l.who), l.who);
  }
});

test('every respelling is used and every hard word has one', () => {
  const text = [...allLines().map((l) => l.text), ...PUZZLES.flatMap((p) => [p.instr, p.done, p.idea, ...(p.sets || []).map((s) => s.say), ...(p.cliques || []).map((c) => c.say)]), ...PUZZLES.flatMap((p) => p.cards.map((c) => c.label))].join(' ');
  for (const w of Object.keys(STORY.respell)) assert.ok(new RegExp(`\\b${w}\\b`, 'i').test(text), `unused respelling ${w}`);
  for (const w of ['cygnet', 'leveret', 'chrysalis', 'arachnid', 'crustacean', 'deciduous', 'rosettes', 'ginkgo', 'sycamore', 'yew', 'aphids']) assert.ok(STORY.respell[w], w);
  assert.deepEqual(respellFor('A young swan is called a cygnet.'), { cygnet: 'signet' });
  assert.equal(respellFor('Nothing hard here.'), null);
});

test('miss lines turn and never repeat twice in a row', () => {
  const next = createMissLines();
  const got = Array.from({ length: 9 }, () => next().text);
  for (let i = 1; i < got.length; i += 1) assert.notEqual(got[i], got[i - 1]);
  assert.equal(new Set(got).size, SYSTEM.miss.length);
});
