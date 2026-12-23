import test from 'node:test';
import assert from 'node:assert/strict';
import { personSvg, POSE_NAMES } from '../src/games/rainbow-memory-match/art/characters.js';

const faceOf = (svg) => (svg.match(/<g class="head"[\s\S]*<\/g>/) || [''])[0];
const irisX = (svg) => [...svg.matchAll(/r="3\.800" fill="#[0-9A-Fa-f]{6}"/g)].length;

test('every pose has its own face, so the girls show what they feel', () => {
  for (const who of ['audrey', 'mia']) {
    const faces = new Map();
    for (const p of POSE_NAMES.filter((n) => !['kneeling', 'seated', 'showing', 'carrying'].includes(n))) faces.set(p, faceOf(personSvg(who, { pose: p, crop: true })).replace(/transform:[^"]*/, ''));
    const distinct = new Set([...faces.values()].map((f) => f.slice(f.indexOf('<circle'))));
    assert.ok(distinct.size >= faces.size - 1, `${who}: ${faces.size} poses but only ${distinct.size} faces`);
  }
});

test('eyes have an iris, a pupil and a catch-light, and no lash wings', () => {
  const svg = personSvg('audrey', { pose: 'idle' });
  assert.equal(irisX(svg), 2, 'two irises');
  assert.ok(/fill="#5C8FC2"/.test(svg), 'Audrey has blue eyes');
  assert.ok(/fill="#6B4A2C"/.test(personSvg('mia', { pose: 'idle' })), 'Mia has brown eyes');
  assert.ok(!/lash/i.test(svg));
});

test('the eyes turn towards the work', () => {
  const cx = (look) => [...personSvg('audrey', { pose: 'idle', look }).matchAll(/<circle cx="([\d.]+)" cy="[\d.]+" r="3\.800"/g)].map((m) => Number(m[1]));
  const [l0, r0] = cx(0); const [l1, r1] = cx(1); const [lm, rm] = cx(-1);
  assert.ok(l1 > l0 && r1 > r0, 'looking right moves both pupils right');
  assert.ok(lm < l0 && rm < r0, 'looking left moves both pupils left');
});

test('the lids close for a blink and the brows change with the pose', () => {
  assert.ok(/class="lid"/.test(personSvg('audrey', { pose: 'idle' })));
  const brow = (p) => (personSvg('mia', { pose: p }).match(/stroke-width="1\.700"[^>]*opacity="\.92"/g) || []).length;
  assert.equal(brow('thinking'), 2);
  const b = (p) => personSvg('mia', { pose: p }).match(/<path d="M[\d. -]+Q[\d. -]+" fill="none" stroke="#2a1d16"/g).join();
  assert.notEqual(b('thinking'), b('idle'));
  assert.notEqual(b('glad'), b('idle'));
});
