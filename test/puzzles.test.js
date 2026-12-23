import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { verify, readDoc } from '../scripts/verify-puzzles.mjs';

const load = (n) => JSON.parse(readFileSync(new URL(`../src/games/rainbow-memory-match/data/${n}.json`, import.meta.url), 'utf8'));
const data = () => ({ ...load('puzzles'), story: load('story'), ...load('catalogue') });

test('the designed puzzles, story and catalogue pass the verifier', () => {
  const { errors } = verify(data());
  assert.deepEqual(errors, []);
});

test('the data files equal the blocks in docs/DESIGN.md', () => {
  const doc = readDoc(new URL('../docs/DESIGN.md', import.meta.url));
  assert.deepEqual(data(), doc);
});
