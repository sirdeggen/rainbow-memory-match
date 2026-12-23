import test from 'node:test';
import assert from 'node:assert/strict';
import { PUZZLE } from '../src/games/rainbow-memory-match/logic/data.js';
import { loadSave, serialize, createStore, currentFrom, freshKeeping, defaultSave } from '../src/games/rainbow-memory-match/logic/save.js';
import * as M from '../src/games/rainbow-memory-match/logic/model.js';
import { makeBoard, PAIR_FACTS, SPECIMENS } from '../src/games/rainbow-memory-match/logic/pairs.js';

test('the two junk strings the gate writes load cleanly', () => {
  for (const raw of ['{"v":99,"x":[1,', '{"v":2,"chapter":"zz","done":7,"progress":null}']) {
    const s = loadSave(raw);
    assert.equal(s.hasSave, false);
    assert.deepEqual(s.puzzles, {});
    assert.equal(s.current, null);
  }
  assert.equal(loadSave(null).hasSave, false);
  assert.equal(loadSave('[1,2]').hasSave, false);
});

test('v1 migration: turns becomes together, done is kept in legacy, no Continue', () => {
  const s = loadSave(JSON.stringify({ v: 1, done: ['meadow-1', 'meadow-2', 'bogus'], mode: 'turns', last: 'free' }));
  assert.equal(s.together, true);
  assert.deepEqual(s.legacy.done, ['meadow-1', 'meadow-2']);
  assert.deepEqual(s.place, { scene: 'table', drawer: null });
  assert.equal(s.hasSave, false);
  assert.equal(s.welcomeBack, true);
  assert.equal(serialize(s).includes('"v":3'), true);
});

test('a save from the future is read field by field', () => {
  const s = loadSave(JSON.stringify({ v: 99, sound: 7, voice: 'no', together: 'yes', story: { opening: true, intros: ['little', 'nope'] }, puzzles: { 'little-1': { done: true, found: 'x' }, ghost: {} } }));
  assert.equal(s.sound, 1);
  assert.equal(s.voice, true);
  assert.equal(s.together, false);
  assert.deepEqual(s.story.intros, ['little']);
  assert.deepEqual(Object.keys(s.puzzles), ['little-1']);
  assert.deepEqual(s.puzzles['little-1'].found, PUZZLE['little-1'].solution);
  assert.equal(s.hasSave, true);
});

test('found is kept when it is a real cover, in stage order', () => {
  const p = PUZZLE['little-1'];
  const found = [['duck', 'duckling'], ['chick', 'hen']];
  const s = loadSave(JSON.stringify({ v: 3, puzzles: { 'little-1': { done: true, found } } }));
  assert.deepEqual(s.puzzles['little-1'].found, found);
  const bad = loadSave(JSON.stringify({ v: 3, puzzles: { 'little-1': { done: true, found: [['hen', 'duck'], ['chick', 'duckling']] } } }));
  assert.deepEqual(bad.puzzles['little-1'].found, p.solution);
});

test('returns accept only the right home', () => {
  const s = loadSave(JSON.stringify({ v: 3, returns: { little: { home: 'rosebush' }, close: { home: 'road' }, zz: { home: 'x' } } }));
  assert.deepEqual(Object.keys(s.returns), ['little']);
});

test('storage that throws on get, set and remove still plays', () => {
  const bad = { getItem() { throw new Error('x'); }, setItem() { throw new Error('x'); }, removeItem() { throw new Error('x'); } };
  const store = createStore(bad);
  store.update((s) => { s.story.opening = true; });
  assert.equal(store.get().hasSave, true);
  assert.ok(store.failures() > 0);
  const none = createStore(null);
  none.update((s) => { s.sound = 2; });
  assert.equal(none.get().sound, 2);
});

test('a mid-puzzle state round-trips through the save', () => {
  const p = PUZZLE['trees-3'];
  let s = M.createState(p);
  s = M.close(s, p).state;
  for (const id of ['leaf-oak', 'acorn', 'leaf-pine']) s = M.lift(s, p, id).state;
  const save = defaultSave();
  save.current = currentFrom(s, { puzzleId: p.id, order: p.layout.order, seed: 0 });
  save.story.opening = true;
  const mem = { v: null, getItem() { return this.v; }, setItem(k, v) { this.v = v; } };
  const store = createStore(mem);
  store.replace(save);
  const back = loadSave(mem.v);
  assert.ok(back.current, 'current survives');
  const t = M.expand(p, back.current, { history: back.current.history });
  assert.deepEqual(t.cards, s.cards);
  assert.deepEqual(t.groups, s.groups);
  assert.deepEqual(t.loose, s.loose);
  assert.deepEqual(t.seen, s.seen);
  assert.deepEqual(back.current.order, p.layout.order);
});

test('an invalid current is dropped, not the whole save', () => {
  const raw = { v: 3, story: { opening: true }, current: { puzzle: 'little-2', order: ['cow'], phase: 'play', up: [], groups: [], seen: [] } };
  const s = loadSave(JSON.stringify(raw));
  assert.equal(s.current, null);
  assert.equal(s.story.opening, true);
});

test('my drawers and the table are checked against the true pairs', () => {
  const pair = ['fox', 'track-fox'];
  assert.ok(PAIR_FACTS.size > 40 && SPECIMENS.size > 60);
  const s = loadSave(JSON.stringify({ v: 3, mine: [{ id: 'm1', stamp: 'moth', ribbon: 'red', pairs: [pair, ['leaf-oak', 'tree-oak']] }, { id: 'm2', stamp: 'x', ribbon: 'red', pairs: [pair] }, { id: 'm3', stamp: 'bee', ribbon: 'blue', pairs: [['fox', 'hen'], pair] }], table: { slots: [pair, ['nope', null]] } }));
  assert.deepEqual(s.mine.map((m) => m.id), ['m1']);
  assert.deepEqual(s.table.slots[0], pair);
  assert.deepEqual(s.table.slots[1], [null, null]);
  assert.equal(s.table.slots.length, 6);
});

test('a table board makes a playable puzzle', () => {
  const b = makeBoard([['fox', 'track-fox'], ['leaf-oak', 'tree-oak'], ['egg-robin', 'robin']]);
  assert.equal(b.cards.length, 6);
  assert.equal(b.layout.order.length, 6);
  let s = M.close(M.createState(b), b).state;
  for (const [x, y] of b.solution) { s = M.lift(s, b, x).state; s = M.lift(s, b, y).state; }
  assert.equal(s.phase, 'solved');
});

test('new game keeps her drawers and settings', () => {
  const s = defaultSave();
  s.mine = [{ id: 'm1', stamp: 'moth', ribbon: 'red', pairs: [['fox', 'track-fox'], ['leaf-oak', 'tree-oak']] }];
  s.story.opening = true; s.voice = false;
  const n = freshKeeping(s);
  assert.equal(n.hasSave, false);
  assert.equal(n.mine.length, 1);
  assert.equal(n.voice, false);
});

test('a stage bench keeps the order the cards were lifted in after a reload', () => {
  const p = PUZZLE['change-2'];
  let s = M.createState(p);
  s = M.close(s, p).state;
  for (const id of ['froglet', 'frog', 'tadpole']) s = M.lift(s, p, id).state;
  assert.ok(s.bench, 'the bench opens');
  const save = defaultSave();
  save.current = currentFrom(s, { puzzleId: p.id, order: p.layout.order, seed: 0 });
  const mem = { v: null, getItem() { return this.v; }, setItem(k, v) { this.v = v; } };
  createStore(mem).replace(save);
  const back = loadSave(mem.v);
  const t = M.expand(p, back.current, { history: back.current.history });
  assert.deepEqual(t.bench.cards, s.bench.cards);
  assert.notDeepEqual(t.bench.cards, M.setFor(p, s.bench.cards).order, 'not the solved order');
});
