import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const css = readFileSync(new URL('../src/games/rainbow-memory-match/game.css', import.meta.url), 'utf8');
const rule = (selector) => {
  const at = css.indexOf(`${selector} {`);
  assert.ok(at >= 0, `${selector} is in the stylesheet`);
  return css.slice(at, css.indexOf('}', at));
};
const sizeOf = (selector) => {
  const m = rule(selector).match(/font:\s*\d+\s+(\d+)px/) || rule(selector).match(/font-size:\s*(\d+)px/);
  assert.ok(m, `${selector} states its type size`);
  return Number(m[1]);
};

test('every brass label plate is 18 px on a tablet and 16 px or more on a phone', () => {
  for (const sel of ['.plate', '.dfront .dplate', '.sheet .stitle', '.jar .pencil', '.home .home-label', '.ktag', '.name-plate span']) {
    assert.ok(sizeOf(sel) >= 18, `${sel} is ${sizeOf(sel)} px`);
  }
  assert.ok(sizeOf('.stage.k-phone .plate') >= 16);
  assert.ok(sizeOf('.stage.k-phone .dfront .dplate') >= 16);
});
