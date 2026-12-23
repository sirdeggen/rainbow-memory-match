import test from 'node:test';
import assert from 'node:assert/strict';
import { PHRASES, MAX_GAIN, MAX_PHRASES, SCALES, chordFor, phraseIsQuiet, createCabinetSound } from '../src/games/rainbow-memory-match/sound.js';

test('every phrase is quiet', () => {
  for (const name of Object.keys(PHRASES)) assert.ok(phraseIsQuiet(name), name);
  assert.ok(MAX_GAIN <= 0.045 && MAX_PHRASES === 4);
});

test('the five scales have ten rising notes', () => {
  assert.equal(SCALES.length, 5);
  for (const s of SCALES) { assert.equal(s.length, 10); for (let i = 1; i < 10; i += 1) assert.ok(s[i] > s[i - 1]); }
});

test('a pair or triple always sounds the same chord', () => {
  assert.deepEqual(chordFor('cow+calf', 1, 2), chordFor('cow+calf', 1, 2));
  assert.equal(chordFor('a+b', 1, 2).length, 2);
  assert.equal(chordFor('a+b+c', 3, 3).length, 3);
  const all = new Set(['cow+calf', 'cat+kitten', 'hen+chick', 'sheep+lamb', 'duck+duckling', 'fox+track-fox'].map((k) => chordFor(k, 1, 2).join()));
  assert.ok(all.size > 2, 'different pairs differ');
});

test('a phrase retriggered within 90 ms is dropped, and polyphony is capped', () => {
  let plays = 0;
  const audio = { play() { plays += 1; } };
  const s = createCabinetSound(audio);
  s.play('lift'); s.play('lift');
  assert.equal(plays, 1);
  for (const n of ['land', 'whisk', 'glass', 'pin', 'tick']) s.play(n);
  assert.ok(plays <= 1 + MAX_PHRASES);
  s.setMode(0);
  s.play('chime');
  assert.ok(plays <= 1 + MAX_PHRASES, 'nothing plays when sound is off');
});
