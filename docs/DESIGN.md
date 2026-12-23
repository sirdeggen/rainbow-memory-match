# Rainbow Memory Match: design document

Game id `rainbow-memory-match`. Title on screen: **Rainbow Memory Match**. Hub tile name: **Memory Cabinet**.
Binding sources: `sparkle-studio/docs/BIBLE.md` and the `rainbow-memory-match` brief in `BRIEFS.md`. This file turns them into a build plan.
One strong engineer can build the game from this file alone. Where it says "choose", the choice has been made.

## 0. The game in one paragraph

The Old Oak Museum has moved house and the movers shook up its natural-history cabinet. Audrey (with her friend Mia, and Wick the barn owl) puts the cabinet back in order.
Each drawer holds engraved specimen cards, hand-tinted with watercolour. The work is to find what belongs together: a baby and its parent, an animal and its footprint, a leaf and its tree, an egg and its bird, three stages of a change, and finally rings of cards in which every card fits two neighbours and she must find a way round.
Two tools do all the work: **lift a card** (it turns over and stays up) and **lay one card on another** (a silk thread tightens if they belong, and hangs slack if they do not).
The virtue is attention and care for living things. Attention is what she does in the puzzles (look closely, hold a card to see it larger, remember where things sleep). Care is what she does after each drawer: a living visitor has wandered in, and she carries it gently to the home where it can live.
What she builds is the cabinet itself, drawer by drawer, with a field journal and a window onto the garden where every visitor she returned stays visible.

Five drawers, one ribbon colour each (the rainbow of the title): red, yellow, green, blue, violet. The sixth drawer, orange, is the Sorting Table (free play).

| No | Drawer | Ribbon | Place | Time and weather | New idea |
|---|---|---|---|---|---|
| 1 | Little Ones | red `#B8323F` | Entrance Hall | morning, dust in a low gold beam | belonging, remembering, words as cards |
| 2 | Close Looks | yellow `#D9A92E` | Long Gallery | afternoon, rain on tall windows | clues, looking closer, whole and part |
| 3 | Leaf and Tree | green `#4F8A4A` | Glasshouse Annex | late afternoon, autumn gold, falling leaves | many right answers, families of three |
| 4 | Eggs and Changes | blue `#3A68A8` | The Nursery | evening, lamplight, spring blossom | order of stages, rings with two ways round |
| 5 | The Last Drawer | violet `#7A4F9A` | Great Hall | dusk to night, moon in the skylight | no label, count and classify, a pair that traps |

## 1. Audit of the current build

I built it (`npm run build`), played it at 1024x768 and 768x1024 in Chrome, played a take-turns free board, and read all of `src/games/rainbow-memory-match/`.

### What I saw, against the rules

| Seen | Rule it breaks |
|---|---|
| The whole game is one beige and walnut "wooden toy" look: `#F5EFE4` paper, birch and oak tiles, cream rounded buttons with a brown underside, peg-doll people (`src/kit/wood.js`). | Brief and bible: this look is what we are leaving. |
| A 2-card level shows four 220 px cards floating in the middle of a plain cream screen; half the screen is empty. Take-turns shows two thin cream trays with tiny figures. | Visual bar: no large empty areas, no floating cards on a plain background. |
| The menu opens straight on a mode picker and rows of tiny level tiles. No title scene, no Continue, no New game, no story, no grown-ups note. | Structure 1, 2, 6. |
| 24 levels in 4 "worlds" (`levels.js`), all the same action. Difficulty rises only by more cards and by shorter timers: `preview` falls 2600 to 2000 ms and `look` falls 1600 to 1100 ms. | Calm rules (time pressure); one new idea per puzzle; difficulty must come from ideas. |
| Decks are random (`buildLevelDeck`). Nothing is designed, nothing is verifiably solvable, matches are only "same picture", "big and little", "shadow". | Structure 2: at least 12 designed puzzles with stored solutions; match by idea. |
| A miss flips the two cards back after a timer. The only "control of error" is that the cards go away. | Montessori: the material must show what is wrong. |
| Levels you have not reached are drawn asleep (`is-sleep`, `openLevels`). | Locked-thing teasing. |
| Star dots under each world, `STAR`, "golden pairs", a "fairy peek" pair that shows the board for free, a `CROWN_ICON` finale, "Next" as the lead button after a win. | Stars and ratings, reward gimmicks, autoplay momentum. |
| Take turns uses pink and purple trays and a bead that drops from each match into a tray (Matter.js physics). | Score-like collecting; heavy dependency for one gimmick. |
| Lines: "Take a look.", "One more look.", "All together.", "This one next." Spoken by mommy, audrey, daddy. Nothing else is read aloud. | Voice rule: every instruction spoken and shown. |
| The only font is Fredoka 700 for everything, including the title in a text box over the art. | Type rules; lettering belongs in the picture. |
| Hint button is one sparkle that lights cards. No ladder, no helper character. | Help on request: look here, partial step, show me. |
| Free play is a picker for 6, 12 or 16 random cards. Nothing is made or saved. | Structure 4. |
| The save is `{v:1, done, mode, last}` of level ids; `v` is written but never checked. Reload mid-level starts a new random deal. | Autosave rule: restore the puzzle and its pieces. |

What works and I keep the idea of: the spring-and-bounce card turn (`flip.js`) feels physical; `hit.js` forgives near misses; the take-turns rule (a miss passes the turn, a match keeps it, nobody wins); the "never grade it" speech lines; the gentle dealing that keeps pairs apart (`gentleOrder`); the sanitising loader.

### Verdict by file

| File | Fate | Why |
|---|---|---|
| `flip.js` | **Keep**, retune: `SPRING` 120, `DAMP` 12 for a slower, heavier card; keep tests | Real weight and a soft landing. |
| `hit.js` | **Keep** | Slop-tolerant hit test. |
| `src/kit/motion.js`, `src/kit/touch.js`, `src/press.js` | **Keep** | Shared helpers, tested. |
| `logic.js` | **Shrink** to `shuffle`, `gridsFor`, `chooseGrid`, `touchingPairs`, `gentleOrder` (used only by Sorting Table boards). Delete `FRIEND_POOL`, `LOOKALIKES`, `NO_SHADOW`, deck builders, `VOICES`, `noteFor`, `voicesFor`, `firstTurn`, `award`. | Everything else belongs to random decks and the toy cast. |
| `levels.js` | **Delete** (its tests too) | Replaced by `data/puzzles.json`. |
| `art.js`, `src/kit/wood.js` | **Delete** | Beige wooden friends and peg people. |
| `src/kit/physics.js`, `matter-js` | **Delete**, remove from `package.json` and the lockfile, delete `test/kit-physics.test.js`, `test/kit-wood.test.js` | The bead drop is a reward gimmick. |
| `game.js` (1211 lines), `game.css` (1080 lines) | **Rewrite** as the scene router and per-scene modules in section 9 | Whole view layer changes. |
| `sound.js` | **Rewrite** (keep `withMix`, `MAX_GAIN`, `MAX_PHRASES`, quiet-phrase test idea) | New voices, section 7. |
| `speech.js` | **Rewrite** around the line table in the story block | New narrator, who-ids. |
| `meta.js`, `public/favicon.svg`, icons, `manifest`, `index.html`, `README.md`, `src/style.css` | **Rewrite** | New look. |
| `public/fonts/fredoka-700.woff2`, `OFL.txt` | **Delete**, remove its `REQUIRED` entry in `public/sw.js` and the `@font-face` | Replaced by two other fonts. |
| `test/memory*.test.js` | **Rewrite** for the new logic; keep the card-turn physics tests from `memory-feel.test.js` | Tests follow the code. |

### What the redesign changes in one line each

1. A story with a museum, a cabinet, an owl, and a Keeper's letter, in five chapters (drawers).
2. Sixteen designed puzzles with stored solutions and a solver check; relations of *ideas*, not identical pictures.
3. No timers anywhere. The drawer stays open as long as she wants and closes when she says so.
4. The error is shown by the material: a silk thread between two cards tightens when they belong and hangs slack when they do not.
5. Every drawer is open from the start. Nothing is locked, asleep or starred. Wick sits on the drawer he suggests.
6. Each chapter ends at a quiet drawer scene showing what she made, with three equal choices; no autoplay.
7. A field journal, a window onto the garden for returned visitors, and a Sorting Table where she makes and saves her own drawers.
8. A visual world drawn like an engraved natural-history plate, tinted with watercolour, on mahogany, oxblood and brass.
