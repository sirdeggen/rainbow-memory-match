// Plays the game with real pointer input, for the acceptance gate (docs/DESIGN.md 9.3).
// export async function play({ page, shot, reload, assert, tap, drag, viewport, browser })
//   -> { solved, continued, reset }
export async function play({ page, shot, reload, assert, tap, drag }) {
  const state = () => page.evaluate(() => window.__sparkleTest.state());
  const until = async (pred, what, ms = 8000) => {
    const t0 = Date.now();
    for (;;) {
      const s = await state();
      if (pred(s)) return s;
      if (Date.now() - t0 > ms) throw new Error(`timed out waiting for ${what}; scene ${s.scene}, ready ${s.ready}, busy ${s.busy}`);
      await page.waitForTimeout(100);
    }
  };
  const idle = (scene) => until((s) => s.scene === scene && s.ready && !s.busy, `scene ${scene}`);
  const press = async (name, scene) => {
    const s = await until((x) => x.ready && !x.busy && x.buttons[name], `button ${name}`);
    await tap(s.buttons[name].x, s.buttons[name].y);
    if (scene) await idle(scene);
  };
  const settle = () => until((s) => s.ready && !s.busy, 'settled');
  // no child's face is covered by the caption plate or a card
  const faces = async (where) => {
    const bad = await page.evaluate(() => {
      const out = [];
      const cover = [...document.querySelectorAll('.caption,.card,.sheet,.disc-btn')].filter((e) => { const s = getComputedStyle(e); const q = e.getBoundingClientRect(); return q.width > 0 && s.visibility !== 'hidden' && s.display !== 'none' && +s.opacity > 0.2; });
      for (const f of document.querySelectorAll('.figure.audrey,.figure.mia')) {
        const q = f.querySelector('svg')?.getBoundingClientRect(); if (!q || !q.width) continue;
        const head = { l: q.left + q.width * 0.32, r: q.right - q.width * 0.32, t: q.top + q.height * 0.08, b: q.top + q.height * (f.classList.contains('crop') ? 0.55 : 0.28) };
        for (const c of cover) { const r = c.getBoundingClientRect(); if (r.left < head.r && r.right > head.l && r.top < head.b && r.bottom > head.t) out.push(`${f.classList.contains('mia') ? 'Mia' : 'Audrey'} is covered by ${c.className.toString().slice(0, 24)}`); }
      }
      return out;
    });
    assert(bad.length === 0, `faces on ${where}: ${bad.join('; ')}`);
  };
  // every brass label: 15 px or more of type, whole inside its plate and the screen, and 6 px clear of every other label
  const plates = async (where) => {
    const bad = await page.evaluate(() => {
      const W = innerWidth; const H = innerHeight; const out = [];
      const rs = [...document.querySelectorAll('.plate,.dplate,.name-plate,.stitle,.home-label,.ktag,.pencil')]
        .filter((e) => { const s = getComputedStyle(e); const q = e.getBoundingClientRect(); return q.width > 0 && s.visibility !== 'hidden' && +s.opacity > 0.2 && !e.closest('[hidden]'); })
        .map((e) => ({ e, q: e.getBoundingClientRect(), t: (e.textContent || '').trim().slice(0, 14) }));
      for (const r of rs) {
        if (r.q.left < 2 || r.q.right > W - 2 || r.q.top < 0 || r.q.bottom > H) out.push(`${r.t} leaves the screen`);
        if (r.e.scrollWidth > r.e.clientWidth + 1) out.push(`${r.t} is cut by its plate`);
        if (parseFloat(getComputedStyle(r.e).fontSize) < 15.5) out.push(`${r.t} is under 15 px`);
      }
      for (let i = 0; i < rs.length; i += 1) for (let j = i + 1; j < rs.length; j += 1) {
        const a = rs[i].q; const b = rs[j].q;
        const gx = Math.max(a.left, b.left) - Math.min(a.right, b.right); const gy = Math.max(a.top, b.top) - Math.min(a.bottom, b.bottom);
        if (gx < 6 && gy < 6 && !rs[i].e.contains(rs[j].e) && !rs[j].e.contains(rs[i].e)) out.push(`${rs[i].t} touches ${rs[j].t}`);
      }
      return out;
    });
    assert(bad.length === 0, `label plates on ${where}: ${bad.join('; ')}`);
  };
  const stepAll = async (n, first = false) => {
    for (let i = 0; i < n.steps.length; i += 1) {
      const p = n.steps[i];
      if (first && n.steps.length === 2 && i === 0) { await drag(p.x, p.y, n.steps[1].x, n.steps[1].y); i += 1; } else await tap(p.x, p.y);
      await settle();
    }
  };
  const solveAll = async (first = false) => {
    let guard = 0; let proved = first;
    for (;;) {
      const s = await settle();
      if (s.puzzle.phase === 'solved') return s;
      const n = await page.evaluate(() => window.__sparkleTest.next());
      assert(n, 'next() returned nothing before the puzzle was solved');
      await stepAll(n, proved);
      proved = false;
      assert((guard += 1) < 80, 'puzzle did not finish');
    }
  };

  // 1. title, fresh storage
  let s = await idle('title');
  await shot('title');
  await plates('the title');
  assert(s.buttons.begin, 'Begin is missing');
  assert(!s.buttons.continue, 'Continue should not exist without a save');
  // 2. opening
  await press('begin', 'opening');
  await shot('opening');
  // the first picture must really be painted (a room that fails to draw leaves the stage bare)
  const painted = await page.evaluate(() => { const c = document.querySelector('canvas.room'); if (!c || !c.width) return 0; const x = c.getContext('2d'); let n = 0; for (let i = 1; i < 12; i += 1) for (let j = 1; j < 12; j += 1) if (x.getImageData(Math.floor(c.width * i / 12), Math.floor(c.height * j / 12), 1, 1).data[3] > 0) n += 1; return n; });
  assert(painted > 100, `the opening room is not painted (${painted} of 121 samples)`);
  await press('skip', 'cabinet');
  await shot('cabinet');
  await plates('the cabinet');
  // every drawer's centre must hit that drawer (no invisible hit-box may sit on top)
  s = await state();
  for (const [name, r] of Object.entries(s.buttons).filter(([n]) => n.startsWith('drawer-'))) {
    const hit = await page.evaluate(([x, y]) => document.elementFromPoint(x, y)?.closest('[data-btn]')?.dataset.btn || '', [r.x, r.y]);
    assert(hit === name, `${name} is covered by ${hit || 'nothing'} at its centre`);
  }
  // 3. first drawer, first sheet
  await press('drawer-little', 'drawer');
  s = await state();
  if (s.intro) { await shot('intro'); await press('skip'); await page.waitForTimeout(200); }
  s = await until((x) => x.scene === 'drawer' && x.ready && !x.busy && x.sheets, 'drawer interior');
  await shot('drawer');
  await plates('the drawer');
  await faces('the drawer');
  await press('sheet-little-1', 'puzzle');
  // 4. puzzle one (open): the first pair by drag, the rest by tap
  s = await solveAll(true);
  await shot('solved-1');
  assert(s.puzzle.phase === 'solved', 'puzzle 1 is not solved');
  let solved = 1;
  // 5. puzzle two (memory)
  await press('back', 'drawer');
  await until((x) => x.sheets && x.ready && !x.busy, 'sheets');
  await press('sheet-little-2', 'puzzle');
  s = await settle();
  assert(s.puzzle.phase === 'survey', 'a memory puzzle starts with the survey');
  await shot('survey');
  await press('look');
  s = await until((x) => x.puzzle && x.puzzle.phase === 'play' && !x.busy, 'play phase');
  const by = Object.fromEntries(s.puzzle.cards.map((c) => [c.id, c]));
  const pairs = s.puzzle.solution;
  const wrong = [pairs[0][0], pairs[1][0]];
  for (const id of wrong) { await tap(by[id].rect.x, by[id].rect.y); await settle(); }
  await shot('miss');
  await plates('a puzzle');
  await faces('a puzzle');
  s = await state();
  assert(s.puzzle.loose.length === 2, 'a wrong pair stays face up');
  // tap the felt: both go back down
  const felt = { x: Math.max(3, Math.min(...s.puzzle.cards.map((c) => c.rect.x - c.rect.w / 2)) - 46), y: s.puzzle.cards[0].rect.y };
  await tap(felt.x, felt.y);
  s = await until((x) => x.puzzle.loose.length === 0 && !x.busy, 'cards back down');
  assert(s.puzzle.cards.filter((c) => c.state === 'down').length === s.puzzle.cards.length, 'both cards are face down again');
  // hold to look closer on a face-up card
  s = await state();
  const c0 = s.puzzle.cards.find((c) => c.id === pairs[0][0]).rect;
  await tap(c0.x, c0.y); await settle();
  await page.mouse.move(c0.x, c0.y); await page.mouse.down(); await page.waitForTimeout(450);
  await shot('lens');
  await page.mouse.up();
  // put it back and solve all but the last pair
  await tap(felt.x, felt.y); await settle();
  for (;;) {
    s = await settle();
    const done = s.puzzle.cards.filter((c) => c.state === 'mounted').length;
    if (done >= s.puzzle.cards.length - 2) break;
    const n = await page.evaluate(() => window.__sparkleTest.next());
    await stepAll(n);
  }
  s = await settle();
  const mountedBefore = s.puzzle.cards.filter((c) => c.state === 'mounted').length;
  assert(mountedBefore === s.puzzle.cards.length - 2, 'exactly one pair is left');
  // reload in the middle of the puzzle
  await reload();
  s = await idle('title');
  assert(s.buttons.continue, 'Continue is missing after a reload');
  await shot('title-continue');
  await press('continue', 'puzzle');
  s = await settle();
  assert(s.puzzle.phase === 'play', 'the puzzle is back in play');
  assert(s.puzzle.cards.filter((c) => c.state === 'mounted').length === mountedBefore, 'the mounted pairs came back');
  const continued = true;
  s = await solveAll();
  await shot('solved-2');
  solved = 2;
  // 6. the field journal shows every plate it lists, then back to the title; New game keeps and replaces
  await press('back', 'drawer');
  await press('back', 'cabinet');
  await press('journal', 'journal');
  const clipped = await page.evaluate(() => { const bad = []; for (const b of document.querySelectorAll('[data-btn^=spec-]')) { const pg = b.closest('.jpage').getBoundingClientRect(); const q = b.getBoundingClientRect(); if (q.bottom > pg.bottom + 1 || q.right > pg.right + 1) bad.push(b.dataset.btn); } return bad; });
  assert(clipped.length === 0, `journal plates are cut off: ${clipped.join(', ')}`);
  await shot('journal');
  await plates('the journal');
  await press('back', 'cabinet');
  await press('back', 'title');
  await press('newGame', 'confirm');
  s = await state();
  assert(s.buttons.keepPlaying && s.buttons.beginAgain, 'both choices are on the screen');
  await shot('confirm');
  await press('keepPlaying', 'title');
  s = await state();
  assert(s.save.puzzlesDone.length === 2, 'Keep playing keeps the drawers');
  await press('newGame', 'confirm');
  await press('beginAgain', 'title');
  s = await state();
  assert(s.save.hasSave === false && s.buttons.begin, 'Begin again empties the cabinet');
  return { solved, continued, reset: true };
}
