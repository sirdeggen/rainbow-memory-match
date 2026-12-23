import test from 'node:test';
import assert from 'node:assert/strict';
import { PUZZLES, PUZZLE } from '../src/games/rainbow-memory-match/logic/data.js';
import { allWays } from '../src/games/rainbow-memory-match/logic/solver.js';
import * as M from '../src/games/rainbow-memory-match/logic/model.js';

const play = (p) => { let s = M.createState(p); if (s.phase === 'survey') s = M.close(s, p).state; return s; };
const liftAll = (s, p, ids) => ids.reduce((acc, id) => M.lift(acc, p, id).state, s);

function solveGroups(p, groups) {
  let s = play(p);
  for (const g of groups) {
    for (const id of g) {
      s = M.lift(s, p, id).state;
      if (s.bench) {
        const order = M.setFor(p, s.bench.cards).order;
        order.forEach((c, i) => { s = M.benchPlace(s, p, c, i).state; });
      }
    }
  }
  return s;
}

test('every puzzle can be solved by following its stored solution', () => {
  for (const p of PUZZLES) {
    const s = solveGroups(p, p.solution);
    assert.equal(s.phase, 'solved', p.id);
    assert.equal(s.found.length, p.solution.length);
  }
});

test('every way the solver finds is a win', () => {
  for (const p of PUZZLES) {
    for (const w of allWays(p)) {
      const groups = w.map((k) => { const set = M.setFor(p, k.split('+')); return set.order || set.cards; });
      assert.equal(solveGroups(p, groups).phase, 'solved', `${p.id} ${w}`);
    }
  }
});

test('a miss keeps two cards up; a third lift puts them back', () => {
  const p = PUZZLE['little-2'];
  let s = play(p);
  const r = M.lift(s, p, 'cow');
  s = M.lift(r.state, p, 'sheep');
  assert.ok(s.events.some((e) => e.type === 'miss'));
  assert.deepEqual(s.state.loose, ['cow', 'sheep']);
  const t = M.lift(s.state, p, 'cat');
  assert.equal(t.state.cards.cow, 'down');
  assert.equal(t.state.cards.sheep, 'down');
  assert.deepEqual(t.state.loose, ['cat']);
});

test('a pair mounts, and unpin and undo mend it', () => {
  const p = PUZZLE['little-2'];
  let s = liftAll(play(p), p, ['cow', 'calf']);
  assert.equal(s.cards.cow, 'mounted');
  const u = M.unpin(s, p, 0);
  assert.equal(u.state.cards.cow, 'down');
  assert.equal(u.state.groups.length, 0);
  const back = M.undo(u.state, p);
  assert.equal(back.state.cards.cow, 'mounted');
  const back2 = M.undo(back.state, p);
  assert.equal(back2.state.cards.cow, 'up');
  assert.equal(back2.state.cards.calf, 'down');
});

test('triples make a partial group first', () => {
  const p = PUZZLE['trees-3'];
  let r = M.lift(play(p), p, 'leaf-oak');
  r = M.lift(r.state, p, 'acorn');
  assert.ok(r.events.some((e) => e.type === 'partial'));
  assert.equal(r.state.groups[0].done, false);
  r = M.lift(r.state, p, 'tree-oak');
  assert.ok(r.events.some((e) => e.type === 'mount'));
  assert.equal(r.state.cards['tree-oak'], 'mounted');
});

test('stuck is found on last-3 after dragonfly and tadpole', () => {
  const p = PUZZLE['last-3'];
  const s = liftAll(play(p), p, ['dragonfly', 'tadpole']);
  assert.equal(s.stuck, true);
});

test('stuck is found on change-3 after a wrong second edge', () => {
  const p = PUZZLE['change-3'];
  const s = liftAll(play(p), p, ['hawthorn', 'haw', 'worm', 'soil']);
  assert.equal(s.stuck, true);
});

test('the stage bench needs the right order', () => {
  const p = PUZZLE['change-2'];
  let s = liftAll(play(p), p, ['frog', 'tadpole', 'froglet']);
  assert.ok(s.bench);
  s = M.benchPlace(s, p, 'frog', 0).state;
  s = M.benchPlace(s, p, 'tadpole', 1).state;
  s = M.benchPlace(s, p, 'froglet', 2).state;
  assert.ok(s.bench, 'wrong order stays open');
  assert.deepEqual(M.benchArrows(s.bench, ['tadpole', 'froglet', 'frog']), [false, true]);
  s = M.benchPlace(s, p, 'tadpole', 0).state;
  assert.deepEqual(M.benchArrows(s.bench, ['tadpole', 'froglet', 'frog']).length, 2);
  s = M.benchPlace(s, p, 'froglet', 1).state;
  s = M.benchPlace(s, p, 'frog', 2).state;
  assert.equal(s.bench, null);
  assert.equal(s.cards.frog, 'mounted');
});

test('look again and close are the memory exercise', () => {
  const p = PUZZLE['little-2'];
  let s = M.createState(p);
  assert.equal(s.phase, 'survey');
  assert.equal(M.lift(s, p, 'cow').state, s, 'no lifting while looking');
  s = M.close(s, p).state;
  s = liftAll(s, p, ['cow', 'sheep']);
  s = M.look(s, p).state;
  assert.equal(s.phase, 'survey');
  assert.equal(s.cards.cow, 'down');
});

test('take turns: a miss passes the turn, a match keeps it', () => {
  const p = PUZZLE['little-2'];
  let s = M.createState(p, { together: true });
  s = M.close(s, p).state;
  s = liftAll(s, p, ['cow', 'calf']);
  assert.equal(s.turn, 'audrey');
  s = liftAll(s, p, ['sheep', 'cat']);
  s = M.putBack(s).state;
  assert.equal(s.turn, 'mia');
});

test('a mid-puzzle state survives compact and expand', () => {
  const p = PUZZLE['trees-3'];
  let s = liftAll(play(p), p, ['leaf-oak', 'acorn', 'leaf-pine']);
  const saved = JSON.parse(JSON.stringify({ c: M.compact(s), h: s.history }));
  const t = M.expand(p, saved.c, { history: saved.h });
  assert.deepEqual(t.cards, s.cards);
  assert.deepEqual(t.groups, s.groups);
  assert.deepEqual(t.loose, s.loose);
  assert.deepEqual(t.seen, s.seen);
});
