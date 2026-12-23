// Verifies the designed puzzles and the story lines.
//   node scripts/verify-puzzles.mjs                 checks the data blocks in docs/DESIGN.md
//   node scripts/verify-puzzles.mjs path/to/x.json  checks a { puzzles, story, species, views } file
// The same checks run again as a unit test once the game's data files exist (see docs/DESIGN.md, section 9).
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export const SPEAKERS = ['narrator', 'audrey', 'mommy', 'daddy', 'mia', 'olivia', 'bella', 'hugh', 'luke', 'tristan'];
export const VIEWPORTS = [
  { id: '1024x768', w: 1024, h: 768, min: 100 },
  { id: '1366x1024', w: 1366, h: 1024, min: 100 },
  { id: '768x1024', w: 768, h: 1024, min: 110 },
  { id: '744x1133', w: 744, h: 1133, min: 110 },
  { id: '390x844', w: 390, h: 844, min: 64 },
  { id: '844x390', w: 844, h: 390, min: 64 },
];

export function expandSets(p) {
  const sets = (p.sets || []).map((s) => ({ ...s }));
  const label = Object.fromEntries(p.cards.map((c) => [c.id, c.label]));
  for (const q of p.cliques || []) {
    for (let i = 0; i < q.cards.length; i += 1) {
      for (let j = i + 1; j < q.cards.length; j += 1) {
        const a = q.cards[i]; const b = q.cards[j];
        sets.push({ cards: [a, b], say: q.say.replace('{a}', label[a]).replace('{b}', label[b]) });
      }
    }
  }
  return sets;
}

/** Every exact cover of the cards by allowed sets, as sorted index lists. */
export function solutions(p) {
  const sets = expandSets(p);
  const ids = p.cards.map((c) => c.id);
  const byCard = new Map(ids.map((id) => [id, []]));
  sets.forEach((s, k) => s.cards.forEach((c) => byCard.get(c).push(k)));
  const found = [];
  (function rec(left, chosen) {
    if (!left.size) { found.push(chosen.slice().sort((a, b) => a - b)); return; }
    const first = [...left][0];
    for (const k of byCard.get(first)) {
      const s = sets[k];
      if (!s.cards.every((c) => left.has(c))) continue;
      const next = new Set(left);
      s.cards.forEach((c) => next.delete(c));
      rec(next, [...chosen, k]);
    }
  })(new Set(ids), []);
  return { sets, found };
}

/** Sets in no solution (traps), and partial states from which nothing can be completed (dead ends). */
export function analyse(p) {
  const { sets, found } = solutions(p);
  const inSolution = new Set(found.flat());
  const traps = sets.filter((_, k) => !inSolution.has(k)).length;
  const solved = new Set(found.map((s) => s.join(',')));
  const ids = p.cards.map((c) => c.id);
  const memo = new Map();
  const seen = new Set();
  let deadEnds = 0;
  const canFinish = (left) => {
    if (!left.size) return true;
    const key = [...left].sort().join('|');
    if (memo.has(key)) return memo.get(key);
    const first = [...left][0];
    let ok = false;
    for (const s of sets) {
      if (!s.cards.includes(first) || !s.cards.every((c) => left.has(c))) continue;
      const next = new Set(left);
      s.cards.forEach((c) => next.delete(c));
      if (canFinish(next)) { ok = true; break; }
    }
    memo.set(key, ok);
    return ok;
  };
  (function walk(left) {
    const key = [...left].sort().join('|');
    if (seen.has(key)) return;
    seen.add(key);
    if (left.size && !canFinish(left)) { deadEnds += 1; return; }
    for (const s of sets) {
      if (!s.cards.every((c) => left.has(c))) continue;
      const next = new Set(left);
      s.cards.forEach((c) => next.delete(c));
      walk(next);
    }
  })(new Set(ids));
  return { ways: found.length, traps, deadEnds, setCount: sets.length, solved };
}

/**
 * Card width in CSS px at a viewport, with the chrome of docs/DESIGN.md 3.1.
 * Phones use the tall grid, tablets the wide grid. Safe areas: tablets 24 top and 20 bottom, phone 47 and 34.
 * Landscape tablet: top bar 124, caption 96, figure columns left 20.5 and right 14.6 percent of the width.
 * Portrait tablet: top bar 124, bottom band 256 (Audrey stands full length beside the caption).
 * Phone: top bar 96, bottom band 205 (caption plate up to 130 with Audrey's bust beside it).
 * Card: 4 wide to 5 high, at most 200 wide.
 */
export function cardWidth(p, vp) {
  const phone = vp.w < 500;
  const land = !phone && vp.w > vp.h;
  const [cols, rows] = phone ? p.layout.tall : p.layout.wide;
  const short = land && vp.h <= 520; // a phone on its side: rails at both sides, a caption strip below
  const safeT = short ? 4 : phone ? 47 : 24;
  const safeB = short ? 5 : phone ? 34 : 20;
  const top = short ? 0 : phone ? 96 : 124;
  const side = phone || short ? 8 : 24;
  const pad = short ? 6 : phone ? 8 : 14;
  const gap = phone || short ? 8 : 14;
  const left = short ? 104 : land ? Math.round(vp.w * 0.15) : 0;
  const right = short ? 104 : land ? Math.round(vp.w * 0.122) : 0;
  const bottom = short ? 92 : phone ? 205 : land ? 96 : 256;
  const bw = vp.w - 2 * side - left - right - 2 * pad;
  const bh = vp.h - safeT - top - bottom - safeB - (short ? 12 : phone ? 12 : 16) - 2 * pad;
  return Math.min((bw - (cols - 1) * gap) / cols, (0.8 * (bh - (rows - 1) * gap)) / rows, 200);
}

const words = (t) => t.trim().split(/\s+/).length;
const EMOJI = /[\u{1F000}-\u{1FFFF}\u{2600}-\u{27BF}]/u;

export function collectLines(node, out = []) {
  if (Array.isArray(node)) node.forEach((n) => collectLines(n, out));
  else if (node && typeof node === 'object') {
    if (typeof node.text === 'string' && typeof node.who === 'string') out.push(node);
    for (const v of Object.values(node)) collectLines(v, out);
  }
  return out;
}

export function verify({ puzzles, story, species, views }) {
  const errors = [];
  const report = [];
  const err = (m) => errors.push(m);
  const chapters = new Set(puzzles.map((p) => p.chapter));
  if (puzzles.length < 12) err(`only ${puzzles.length} puzzles`);
  if (chapters.size < 4) err(`only ${chapters.size} chapters`);
  const ids = new Set();
  let lastChapter = null; let lastD = 0;
  for (const p of puzzles) {
    const tag = p.id;
    if (ids.has(p.id)) err(`${tag}: duplicate id`);
    ids.add(p.id);
    if (!Number.isInteger(p.d) || p.d < 1 || p.d > 10) err(`${tag}: difficulty`);
    if (p.chapter === lastChapter && p.d < lastD) err(`${tag}: difficulty falls inside its chapter`);
    lastChapter = p.chapter; lastD = p.d;
    if (!p.idea || !p.instr || !p.done) err(`${tag}: idea, instr and done are required`);
    if (!['open', 'memory'].includes(p.mode)) err(`${tag}: mode`);
    const cardIds = p.cards.map((c) => c.id);
    if (new Set(cardIds).size !== cardIds.length) err(`${tag}: duplicate card ids`);
    for (const c of p.cards) {
      if (c.face === 'picture' && !views[c.art]) err(`${tag}: card ${c.id} has unknown view ${c.art}`);
      if (c.label.split(/\s+/).length > 3) err(`${tag}: label too long ${c.label}`);
    }
    const { sets, found } = solutions(p);
    const a = analyse(p);
    if (found.length < 1) err(`${tag}: no solution`);
    if (p.ways !== a.ways) err(`${tag}: ways declared ${p.ways}, found ${a.ways}`);
    if (p.traps !== a.traps) err(`${tag}: traps declared ${p.traps}, found ${a.traps}`);
    if (p.deadEnds !== a.deadEnds) err(`${tag}: deadEnds declared ${p.deadEnds}, found ${a.deadEnds}`);
    const covered = new Set(sets.flatMap((s) => s.cards));
    for (const id of cardIds) if (!covered.has(id)) err(`${tag}: card ${id} is in no set`);
    // stored solution: a valid exact cover by allowed sets, ordered sets in stage order
    const key = (arr) => arr.slice().sort().join('+');
    const allowed = new Map(sets.map((s) => [key(s.cards), s]));
    const used = [];
    for (const group of p.solution) {
      const s = allowed.get(key(group));
      if (!s) err(`${tag}: stored group ${group} is not an allowed set`);
      else if (s.order && group.join() !== s.order.join()) err(`${tag}: stored group ${group} is out of stage order`);
      used.push(...group);
    }
    if (used.length !== cardIds.length || new Set(used).size !== cardIds.length) err(`${tag}: stored solution does not cover each card once`);
    if (p.ways === 1 && p.cliques) err(`${tag}: cliques cannot be single-answer`);
    // layout
    const { order, wide, tall } = p.layout;
    if (order.length !== cardIds.length || key(order) !== key(cardIds)) err(`${tag}: layout order is not a permutation`);
    if (wide[0] * wide[1] !== cardIds.length || tall[0] * tall[1] !== cardIds.length) err(`${tag}: grid size`);
    if (wide[0] < wide[1] || tall[0] > tall[1]) err(`${tag}: wide needs cols >= rows, tall needs cols <= rows`);
    if (p.deadEnds > 0 && !p.ring) err(`${tag}: a puzzle with dead ends must be flagged ring (it uses the not-a-link line)`);
    const pairsOf = p.solution.flatMap((g) => g.flatMap((x, i) => g.slice(i + 1).map((y) => [x, y])));
    const touch = (cols) => pairsOf.filter(([x, y]) => {
      const i = order.indexOf(x); const j = order.indexOf(y);
      return (Math.floor(i / cols) === Math.floor(j / cols) && Math.abs(i - j) === 1) || (i % cols === j % cols && Math.abs(i - j) === cols);
    }).length;
    const mustSeparate = p.d >= 2 && !p.cliques && !p.noAdjacency && p.mode === 'memory';
    if (mustSeparate && touch(wide[0])) err(`${tag}: a stored pair touches in the wide grid`);
    if (mustSeparate && cardIds.length >= 8 && touch(tall[0])) err(`${tag}: a stored pair touches in the tall grid`);
    for (const vp of VIEWPORTS) {
      const w = cardWidth(p, vp);
      if (w < vp.min) err(`${tag}: card ${Math.round(w)}px at ${vp.id}, need ${vp.min}`);
    }
    report.push(`${p.id.padEnd(9)} d${String(p.d).padEnd(2)} ${p.mode.padEnd(6)} cards ${String(cardIds.length).padEnd(2)} sets ${String(a.setCount).padEnd(2)} ways ${String(a.ways).padEnd(2)} traps ${a.traps} deadEnds ${String(a.deadEnds).padEnd(4)} card px 1024x768 ${Math.round(cardWidth(p, VIEWPORTS[0]))} / 768x1024 ${Math.round(cardWidth(p, VIEWPORTS[2]))} / 390x844 ${Math.round(cardWidth(p, VIEWPORTS[4]))}`);
  }
  // lines
  const lines = [...collectLines(story)];
  for (const p of puzzles) {
    lines.push({ who: 'narrator', text: p.instr }, { who: 'narrator', text: p.done });
    for (const s of expandSets(p)) {
      lines.push({ who: 'narrator', text: s.say });
      if (s.pairSay) {
        const lab = Object.fromEntries(p.cards.map((c) => [c.id, c.label]));
        for (let i = 0; i < s.cards.length; i += 1) for (let j = i + 1; j < s.cards.length; j += 1) lines.push({ who: 'narrator', text: s.pairSay.replace('{a}', lab[s.cards[i]]).replace('{b}', lab[s.cards[j]]) });
      }
    }
  }
  for (const l of lines) {
    if (!SPEAKERS.includes(l.who)) err(`line speaker ${l.who}: ${l.text}`);
    if (words(l.text) > 12) err(`line over 12 words (${words(l.text)}): ${l.text}`);
    if (/\.\.\.|\u2026/.test(l.text)) err(`line has an ellipsis: ${l.text}`);
    if (EMOJI.test(l.text)) err(`line has an emoji: ${l.text}`);
  }
  for (const [id, v] of Object.entries(views)) if (v.sp && !species[v.sp]) err(`view ${id}: unknown species ${v.sp}`);
  return { errors, report, lineCount: lines.length };
}

export function readDoc(path) {
  const md = readFileSync(path, 'utf8');
  const get = (name) => {
    const m = md.match(new RegExp(`<!-- data:${name} -->\\s*\`\`\`json\\n([\\s\\S]*?)\\n\`\`\``));
    if (!m) throw new Error(`docs block data:${name} not found`);
    return JSON.parse(m[1]);
  };
  return { ...get('puzzles'), story: get('story'), ...get('catalogue') };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const arg = process.argv[2];
  const data = arg ? JSON.parse(readFileSync(arg, 'utf8')) : readDoc(new URL('../docs/DESIGN.md', import.meta.url));
  const { errors, report, lineCount } = verify(data);
  report.forEach((r) => console.log(r));
  console.log(`${data.puzzles.length} puzzles, ${new Set(data.puzzles.map((p) => p.chapter)).size} chapters, ${lineCount} lines checked`);
  if (errors.length) { errors.forEach((e) => console.log('FAIL', e)); process.exit(1); }
  console.log('OK');
}
