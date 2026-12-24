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

## 2. Story bible

### 2.1 Who and where

- **Where.** An English market town. The plants and animals are those of a northern-European garden and its zoo cases: the robin is the European robin, the ladybird is a ladybird, the badger, fox, otter and hedgehog are the local ones. Region words match: "ladybird", "hedgehog".
- **The Old Oak Museum.** A small natural-history museum named for the great oak that leans over its roof. It has just moved into a new building. The movers shook the cabinet and every drawer got mixed.
- **Audrey** (golden blonde ponytail, about five) is the Keeper's helper. She is the player. She speaks a few lines in her own voice (`who: "audrey"`).
- **Mia** (long black hair) is her friend. She appears in chapter scenes and is the second player in take-turns mode (`who: "mia"`).
- **Wick** is a barn owl (*Tyto alba*) who lives in the rafters. He never speaks: he blinks, tilts his head, fluffs, points with a wing, hoots. The narrator says what he means. He is the helper character: the hint, the wiggle, the one who sits on the drawer he suggests next.
- **The Keeper** is never seen. They write letters and leave them on the desk. They are the only grown-up and the reason the work matters: they trust her. (No personal detail of any real person is used; the Keeper has no name, age or face.)
- Mommy and Daddy do not appear in the story. They appear only in the grown-ups note.
- **The narrator** (`who: "narrator"`) reads everything that is not Audrey or Mia. Add `'rainbow-memory-match': { voice: 'F3', speed: 0.78, pitch: 1 }` to `NARRATORS` in `src/voice/speakers.js` (the one allowed edit there). Audrey and Mia use the existing `CAST_VOICES`.
- Visitors (one per drawer): a seven-spot ladybird, a hedgehog, a stag beetle, a common frog, a large yellow underwing moth. They are living animals who wander in and must be taken home outside.

### 2.2 The virtue, shown by what she does

Attention and care for living things. Never told in a lecture; always a choice, an effort, a kindness.

| Virtue | Where she does it |
|---|---|
| Attention | Looking closely at a card before closing the drawer. Holding a card to see it larger (counting the toes on a fox track, the spots on a leopard). Remembering where a card sleeps. Reading the word on a card. Noticing which of two look-alikes is which (frog and toad skin, song thrush and blackbird eggs). |
| Care | Each drawer ends with a living visitor. She slides a leaf under it, carries it with a slow hand, and chooses a home. The leaf follows her finger on a spring, so it cannot be flung; the visitor shifts its feet and holds on. |
| Mending | A wrong home is never a failure. The visitor politely does not settle ("Too wet! A ladybird could not climb out."), the narrator says why in one true sentence, and the leaf returns to her. Trying again is the kind act. The same holds in the puzzles: taking a pair apart (tap a mounted card, or Undo) is how a pair that did not work is put right. |
| Gentle consequences in the world | Every returned visitor stays visible in the garden outside the cabinet window, small and alive (a ladybird on the roses, a hedgehog in the leaf pile). A drawer she has finished is left ajar with its mounted specimens showing and warm light spilling from it. |

### 2.3 Flow of a visit

1. **Title** (full illustration, name lettered into a brass cornice plate). Buttons: Begin (no save) or Continue and New game (with a save), and Sorting Table, and a small Grown-ups corner button.
2. **Opening story**, four illustrated beats (sub-section 2.5). Skippable with a Skip button; never forced twice (`story.seen` is saved).
3. **The Cabinet**: a wall of six drawers (five ribbons plus the orange Sorting Table), the Field Journal on the desk, the garden window with returned visitors. Every drawer is open to her. Wick perches on the drawer with the lowest-numbered unfinished puzzle.
4. **A drawer**: first time, the chapter intro (2 or 3 lines over the chapter's own scene, tap to skip). Then the **drawer scene**: the drawer interior shows its puzzles as specimen sheets (3 or 4), the visitor's jar, and, once she has made things, the pairs she mounted. She chooses any puzzle.
5. **A puzzle** (section 3). When it is solved the mounted pairs stay on the board for a quiet moment, Wick fluffs, the done line is read, and she is returned to the drawer scene. Nothing starts by itself.
6. **The Return**: after the last puzzle of a drawer the visitor's jar lights. She can do it now or any other time. When she carries it home, the chapter's settled line plays and the visitor appears in the garden window.
7. **Rest**: the drawer scene itself is the quiet resting scene. Its three buttons carry equal weight: **Stay** (the specimens can be tapped to hear their name and fact), **Next drawer**, **Sorting Table**. The chapter's rest lines play once, when the last item of the drawer is first completed.
8. **Soft pause**: when she finishes her third drawer in one sitting (counted in memory, not saved), Wick yawns (the `pause` line) once per page load; the same three buttons are there plus a Rest button (a moon) that returns to the title with the lamp turned low.
9. **Ending** (sub-section 2.6) plays once, when all five drawers and all five visitors are done. It is also reachable later from the journal ("Read the Keeper's note").

### 2.4 Rules the script obeys

- Every line is 12 words or fewer. The verifier (`scripts/verify-puzzles.mjs`) checks this for every line in the data blocks, and that every speaker id is a `SPEAKERS` id.
- Praise names the effect, never the child: "Those two fit together", "The ladybird opens its wings". No "good job", no "smart".
- A miss is never graded: "Those two do not fit together." / "Not a pair, but now you know them."
- Facts: every claim in a `say`, `react`, `done` or `settled` line is a standard natural-history fact for the named species (section 4.3 lists species and Latin names). In the build session every `say`, `react`, `done` and `settled` line was read once, line by line, against standard knowledge (toe counts and webbing of the tracks, evergreen and deciduous trees including the larch, egg colours, the stages of change, who eats whom in the pond and hedge rings, where each visitor lives) and none needed a change. That is one reader, not a reference check: a second person should still confirm them before release. Where a fact is only usually true the line says what is usual ("many moths spin a cocoon") and must not be strengthened.
- Lines are shown on screen in the caption plate at 26 px (24 px minimum) and spoken through `createVoice`. Hard words use `respell` from the block below.

### 2.5 Script, in final wording

Everything spoken outside the puzzle data is in this block. Puzzle instructions (`instr`), pair facts (`say`) and completion lines (`done`) are in the puzzle block in section 4.
`scene` describes what the illustration shows (section 6 draws it). `homes[].right` marks the true home; the other two homes are gentle wrong answers whose `react` line explains why.

<!-- data:story -->
```json
{
 "opening": [
  {
   "id": "street",
   "scene": "The new museum door at dawn, crates on the steps, the old oak leaning over the roof.",
   "lines": [
    {"who":"narrator","text":"The Old Oak Museum has a brand new home."},
    {"who":"narrator","text":"The move was bumpy. The cabinet drawers got mixed up."}
   ]
  },
  {
   "id": "hall",
   "scene": "The hall at morning. Drawers hang open, cards lie scattered. Audrey and Mia stand among them.",
   "lines": [
    {"who":"narrator","text":"Inside, every specimen is in the wrong drawer."},
    {"who":"audrey","text":"So many cards! Where do we start?"},
    {"who":"mia","text":"The Keeper left a letter on the desk."}
   ]
  },
  {
   "id": "letter",
   "scene": "Close on the Keeper's letter, brass key and quill on the green desk top.",
   "lines": [
    {"who":"narrator","text":"Dear Audrey,"},
    {"who":"narrator","text":"I am fetching the last crates."},
    {"who":"narrator","text":"Please put the cabinet back in order."},
    {"who":"narrator","text":"Pair each specimen with its partner."},
    {"who":"narrator","text":"If something alive wanders in, take it home outside."},
    {"who":"narrator","text":"Thank you. The Keeper."}
   ]
  },
  {
   "id": "wick",
   "scene": "High in the rafters, Wick the barn owl opens one eye. Light falls on the cabinet below.",
   "lines": [
    {"who":"narrator","text":"Up in the rafters, Wick the barn owl opens one eye."},
    {"who":"narrator","text":"He will help, in his own quiet way."},
    {"who":"audrey","text":"Good morning, Wick. Let's begin."}
   ]
  }
 ],
 "chapters": [
  {
   "id": "little",
   "no": 1,
   "name": "Little Ones",
   "drawer": "Drawer of Little Ones",
   "ribbon": "red",
   "place": "Entrance Hall",
   "time": "morning",
   "weather": "clear, dust in the light",
   "intro": [
    {"who":"narrator","text":"The first drawer holds the Little Ones."},
    {"who":"audrey","text":"Every baby belongs with its grown-up."}
   ],
   "visitor": {
    "id": "ladybird",
    "setup": [
     {"who":"narrator","text":"A ladybird has crawled onto the drawer."},
     {"who":"audrey","text":"It is alive! We must take it outside."},
     {"who":"mia","text":"Which place will suit a ladybird?"}
    ],
    "homes": [
     {
      "id": "rosebush",
      "name": "Rose bush",
      "right": true,
      "react": [{"who":"narrator","text":"Aphids live on roses, and ladybirds eat aphids."}]
     },
     {
      "id": "pond",
      "name": "Pond",
      "right": false,
      "react": [{"who":"narrator","text":"Too wet! A ladybird could not climb out. Try another place."}]
     },
     {
      "id": "stonepath",
      "name": "Stone path",
      "right": false,
      "react": [{"who":"narrator","text":"Bare stone has nothing to eat. Try another place."}]
     }
    ],
    "settled": [{"who":"narrator","text":"The ladybird opens its wings and flies to the roses."}]
   },
   "rest": [{"who":"narrator","text":"The first drawer is in order."},{"who":"audrey","text":"Look what we put right!"}]
  },
  {
   "id": "close",
   "no": 2,
   "name": "Close Looks",
   "drawer": "Drawer of Close Looks",
   "ribbon": "yellow",
   "place": "Long Gallery",
   "time": "afternoon",
   "weather": "rain on tall windows",
   "intro": [
    {"who":"narrator","text":"Rain taps on the long gallery windows."},
    {"who":"mia","text":"Whose footprints are these?"},
    {"who":"narrator","text":"Small clues can tell big stories."}
   ],
   "visitor": {
    "id": "hedgehog",
    "setup": [
     {"who":"narrator","text":"Something prickly is curled up by the door."},
     {"who":"audrey","text":"A hedgehog! It looks cold and lost."},
     {"who":"audrey","text":"Gently, gently. Into the basket."}
    ],
    "homes": [
     {
      "id": "leafpile",
      "name": "Leaf pile under a hedge",
      "right": true,
      "react": [{"who":"narrator","text":"Hedgehogs sleep hidden under leaves. It curls up, warm and safe."}]
     },
     {
      "id": "road",
      "name": "Road",
      "right": false,
      "react": [{"who":"narrator","text":"Cars pass here. A hedgehog needs somewhere hidden."}]
     },
     {
      "id": "paving",
      "name": "Sunny paving",
      "right": false,
      "react": [{"who":"narrator","text":"No cover here. Hedgehogs sleep hidden in the daytime."}]
     }
    ],
    "settled": [{"who":"narrator","text":"The hedgehog snuffles into the leaves."}]
   },
   "rest": [
    {"who":"narrator","text":"Close looks have put the second drawer right."},
    {"who":"mia","text":"Everyone leaves a clue."}
   ]
  },
  {
   "id": "trees",
   "no": 3,
   "name": "Leaf and Tree",
   "drawer": "Drawer of Leaf and Tree",
   "ribbon": "green",
   "place": "Glasshouse Annex",
   "time": "late afternoon",
   "weather": "autumn gold, leaves falling outside",
   "intro": [
    {"who":"narrator","text":"Golden light fills the glasshouse annex."},
    {"who":"audrey","text":"Every leaf came from a tree."},
    {"who":"narrator","text":"In autumn, many trees let go of their leaves."}
   ],
   "visitor": {
    "id": "stag",
    "setup": [
     {"who":"narrator","text":"A stag beetle has wandered into the glasshouse."},
     {"who":"audrey","text":"Those big jaws are for wrestling rivals."},
     {"who":"mia","text":"Where does a stag beetle live?"}
    ],
    "homes": [
     {
      "id": "logpile",
      "name": "Log pile",
      "right": true,
      "react": [{"who":"narrator","text":"Stag beetles grow up inside rotting wood. A log pile is home."}]
     },
     {
      "id": "barepath",
      "name": "Bare path",
      "right": false,
      "react": [{"who":"narrator","text":"Nothing to eat on a bare path. Try another place."}]
     },
     {
      "id": "pond",
      "name": "Pond",
      "right": false,
      "react": [{"who":"narrator","text":"A pond is too wet for a beetle. Try another place."}]
     }
    ],
    "settled": [{"who":"narrator","text":"The beetle clambers into the log pile."}]
   },
   "rest": [
    {"who":"narrator","text":"Leaves, seeds and trees are all in place."},
    {"who":"audrey","text":"The glasshouse smells like autumn."}
   ]
  },
  {
   "id": "change",
   "no": 4,
   "name": "Eggs and Changes",
   "drawer": "Drawer of Eggs and Changes",
   "ribbon": "blue",
   "place": "The Nursery",
   "time": "evening",
   "weather": "spring, lamplight, blossom at the window",
   "intro": [
    {"who":"narrator","text":"The nursery is warm. Spring is at the window."},
    {"who":"audrey","text":"Eggs, and things that change shape!"},
    {"who":"narrator","text":"Some animals look very different when they grow."}
   ],
   "visitor": {
    "id": "frog",
    "setup": [
     {"who":"narrator","text":"A frog has hopped in from the garden."},
     {"who":"audrey","text":"Its skin must stay damp."},
     {"who":"mia","text":"Where is wet enough, but safe?"}
    ],
    "homes": [
     {
      "id": "pondedge",
      "name": "Pond's edge",
      "right": true,
      "react": [{"who":"narrator","text":"Frogs need damp places. The pond's edge is just right."}]
     },
     {
      "id": "sandpath",
      "name": "Sandy path",
      "right": false,
      "react": [{"who":"narrator","text":"Sand is too dry. A frog's skin must stay damp."}]
     },
     {
      "id": "treetop",
      "name": "Tree top",
      "right": false,
      "react": [{"who":"narrator","text":"Too high up! Frogs stay low, near water."}]
     }
    ],
    "settled": [{"who":"narrator","text":"The frog plops into the water. Ripples spread out."}]
   },
   "rest": [
    {"who":"narrator","text":"Every egg and every change has its place."},
    {"who":"mia","text":"I like the silk moth best."}
   ]
  },
  {
   "id": "last",
   "no": 5,
   "name": "The Last Drawer",
   "drawer": "The Last Drawer",
   "ribbon": "violet",
   "place": "Great Hall",
   "time": "dusk",
   "weather": "moon in the skylight, lamps lit",
   "intro": [
    {"who":"narrator","text":"Dusk falls. One drawer is still shut."},
    {"who":"mia","text":"It has no label at all."},
    {"who":"narrator","text":"Wick hoots softly. Now he is wide awake."}
   ],
   "visitor": {
    "id": "moth",
    "setup": [
     {"who":"narrator","text":"A moth flutters down from the skylight."},
     {"who":"audrey","text":"Moths wake up at dusk."},
     {"who":"mia","text":"Where will it find a good supper?"}
    ],
    "homes": [
     {
      "id": "honeysuckle",
      "name": "Honeysuckle",
      "right": true,
      "react": [{"who":"narrator","text":"Honeysuckle smells sweetest at night. Moths come to drink."}]
     },
     {
      "id": "lamp",
      "name": "Bright lamp",
      "right": false,
      "react": [{"who":"narrator","text":"Bright lamps confuse moths. Try a darker place."}]
     },
     {
      "id": "sunstone",
      "name": "Sunny stone",
      "right": false,
      "react": [{"who":"narrator","text":"Moths rest by day. A sunny stone has no supper."}]
     }
    ],
    "settled": [{"who":"narrator","text":"The moth drifts into the honeysuckle."}]
   },
   "rest": [
    {"who":"narrator","text":"The last drawer is open, and the cabinet is whole."},
    {"who":"audrey","text":"Wick, we did it."}
   ]
  }
 ],
 "ending": {
  "scene": "The Great Hall at night, windows open to the garden. The five visitors are small shapes outdoors. Wick glad on his perch.",
  "lines": [
   {"who":"narrator","text":"Late that night, the Keeper's key turns in the door."},
   {"who":"narrator","text":"Every specimen is in its place. Every visitor is home."},
   {"who":"narrator","text":"On the desk lies a new note."},
   {"who":"narrator","text":"Dear Audrey, you looked closely and cared gently."},
   {"who":"narrator","text":"The museum is yours to visit any time."},
   {"who":"narrator","text":"Make drawers of your own at the sorting table."},
   {"who":"narrator","text":"Thank you. The Keeper."},
   {"who":"audrey","text":"Goodnight, Wick."}
  ]
 },
 "pause": [{"who":"narrator","text":"Wick yawns. The museum will keep until next time."}],
 "system": {
  "notLink": [{"who":"narrator","text":"That is not a link in this ring. Try another."}],
  "miss": [
   {"who":"narrator","text":"Those two do not fit together."},
   {"who":"narrator","text":"Not a pair, but now you know them."},
   {"who":"narrator","text":"Put them back and look again."},
   {"who":"narrator","text":"They do not belong. Try another."}
  ],
  "closed": [{"who":"narrator","text":"The drawer is closed. Remember where each card is."}],
  "again": [{"who":"narrator","text":"Take another look."}],
  "stages": [{"who":"narrator","text":"Now put the stages in order."}],
  "stuck": [
   {"who":"narrator","text":"These pairs fit, but one card is left alone."},
   {"who":"narrator","text":"Take a pair apart and try again."}
  ],
  "hint1": [{"who":"narrator","text":"Look here."}],
  "hint1m": [{"who":"narrator","text":"Look here. Say its name, then find its partner."}],
  "hint2": [{"who":"narrator","text":"Its partner is somewhere in this row."}],
  "hint3": [{"who":"narrator","text":"Let me show you."}],
  "returnPrompt": [{"who":"narrator","text":"Carry it to a home. Gently."}],
  "undone": [{"who":"narrator","text":"Undone."}],
  "welcomeBack": [{"who":"narrator","text":"Welcome back, Audrey."}],
  "newGame": [{"who":"narrator","text":"Begin again? The cabinet drawers will be emptied. Your own drawers stay."}],
  "tableIntro": [{"who":"narrator","text":"Put two specimens on the table."}],
  "tableUnknown": [{"who":"narrator","text":"I do not know that pair. Try another."}],
  "tableSaved": [{"who":"narrator","text":"Your drawer is saved."}],
  "tablePlay": [{"who":"narrator","text":"Let's play your drawer."}],
  "journalEmpty": [{"who":"narrator","text":"This page is waiting for its drawer."}],
  "turnAudrey": [{"who":"audrey","text":"My turn."}],
  "turnMia": [{"who":"mia","text":"My turn."}],
  "together": [{"who":"narrator","text":"Together, you found them all."}],
  "drawerDone": [{"who":"narrator","text":"This drawer is finished. Stay, or choose where next."},{"who":"narrator","text":"A visitor still needs a home. Tap the glowing jar."}]
 },
 "respell": {
  "cygnet": "signet",
  "leveret": "leverit",
  "chrysalis": "krissalis",
  "arachnid": "uh rack nid",
  "crustacean": "kruss tay shun",
  "ginkgo": "ginko",
  "yew": "you",
  "sycamore": "sickamore",
  "deciduous": "dessid joo us",
  "rosettes": "roazets",
  "aphids": "ayfids"
 }
}
```

### 2.6 The ending

After the last visitor is home the Great Hall dissolves to night. The picture is what she made: the whole cabinet with its six drawers lit and ajar, a few cards showing above each, under a brass plate "Audrey's Drawers"; beside it the garden window with all five visitors alive (the ladybird on the roses, the hedgehog in the leaves, the beetle on the logs, the frog at the pond, the moth in the honeysuckle). Audrey and Mia stand full length in front, Wick sits on the cabinet, and the Keeper's note lies on the floor in the lamplight. The `ending` lines play one by one (tap to advance). The scene then rests: three buttons (Stay, Journal, Sorting Table) and Home. `story.ending` is saved the moment the scene opens, so the Keeper's note can always be read again from the journal. The game does not end; the museum is hers to visit.

### 2.7 What the grown-up is told (the note behind the corner button)

- **What this teaches**: sorting by relation (young and adult, animal and trace, part and whole, seed and tree, stage and stage), true names (cygnet, chrysalis, deciduous), counting evidence, and remembering where things are.
- **A question to talk about**: "Which two cards belong together, and how do you know?"
- **Away from the screen**: "Go outside and find one footprint, leaf, feather or shell. Who or what does it belong to?"
- **Credits**: engravings, paintings and sounds are made in code for this game; fonts Goudy Bookletter 1911 (Barry Schwartz) and Andika (SIL), both under the SIL Open Font License; the voice line `VOICE_CREDIT` from `src/sound.js`; the facts are standard natural-history knowledge for a northern-European garden.

## 3. Core interaction

One verb, two tools. She **lifts** a card (it turns over and stays up) and she **lays** one card on another (a silk thread tightens or hangs slack). Everything else (hold to look closer, take a pair apart, undo) is a way of looking or of mending.

### 3.1 The puzzle screen, anatomy

```
tablet landscape 1024x768                  tablet portrait 768x1024            phone 390x844
+------------------------------------+     +---------------------------+     +-----------------+
|(H)(B) [drawer plate]  (U) (L) (HINT)| 124 |(H)(B) [plate]  (U)(L)(HINT)| 124 |H B  U AGAIN HINT| 96
|   room strip: wall, window, weather |     |   room strip, grows if    |     +-----------------+
| Audrey   +--------------+   Wick    |     |   the drawer is short     |     |  drawer, tall   |
| full     | drawer: felt |   on a    |     |  +---------------------+  |     |  grid, 2 or 3   |
| figure   |  cards grid  |   perch   |     |  | drawer: felt, cards |  |     |  columns        |
| 300 px   |              | (Mia in   |     |  +---------------------+  |     |                 |
|          +--------------+ Together) |     |                           |     |                 |
|          [ caption plate  ]         | 96  | Audrey  [caption]   Wick  | 200 +-----------------+
+------------------------------------+     +---------------------------+     | [caption plate] | 158
                                                                              | Audrey/Wick peek|
                                                                              +-----------------+
```

**Chrome constants** (the verifier's `cardWidth` uses exactly these; `logic/layout.js` must export the same numbers):

| | tablet landscape | tablet portrait | phone (width under 500) |
|---|---|---|---|
| safe areas top / bottom | 24 / 20 | 24 / 20 | 47 / 34 |
| top bar | 124 | 124 | 96 |
| side margin | 24 | 24 | 8 |
| figure columns | left 15 percent of the width, right 12.2 percent | none | none |
| bottom | caption plate 96 | band 256 (Audrey stands full length at the left, 250 px, the caption beside her) | band 205 (the full-width caption plate, up to 130 high, with Audrey's head and shoulders over its top-left corner) |
| drawer padding and gap | 14 and 14 | 14 and 14 | 8 and 8 |
| grid used | `wide` (columns at least rows) | `wide` | `tall` (columns at most rows) |

- **Top bar**: Home (72 px brass disc, always top-left, same place in every scene; it leaves the game through `onHome`), then **Back** (72, returns one scene: puzzle to drawer, drawer to cabinet), then, on tablets, the drawer name plate (engraved brass, Goudy 16 px, uppercase, as wide as its text), then on the right: **Undo** (72), **Look again / Close the drawer** (84, the primary action in memory puzzles), **Hint** (84). Every control is a brass-ringed enamel disc with an engraved glyph and a **label plate** under it: Andika Bold 18 px uppercase (16 px on a phone), letter-spacing 0.06em, padding 3 by 8: HOME, BACK, UNDO, LOOK AGAIN (CLOSE in survey), HINT. The bar is 124 px so an 84 px disc, a 6 px gap and a 28 px plate fit with margin. **Phone**: all five discs are 64 (the one place the 84 px main-action size gives way), the name plate is dropped (the drawer name is the first caption line) and LOOK AGAIN is shortened to AGAIN.
- Label plates are laid out from their measured text, never from a table of widths: `widthOf(button)` in `ui.js` reads the laid-out width (disc or plate, whichever is wider) after the faces have loaded (`game.js` waits for Andika and Goudy before a scene is mounted), and every row of controls is spaced from that. `scripts/play.mjs` asserts on the title, cabinet, drawer, a puzzle and the journal that no plate is under 15 px, cut by its own box, off the screen, or within 6 px of another plate. At 18 px a tablet plate is about 20 percent wider than the 15 px ones were (HOME 74, GROWN-UPS 135, TOGETHER 117, LOOK AGAIN 140); the phone keeps 16 px with 5 px padding so that the five discs of the top bar still fit.
- **Drawer**: an open mahogany drawer seen from slightly above. Felt lining `#24402E` with grain. Slots are shallow recesses in the felt in a grid; the drawer is exactly as big as its grid (it hugs the board; the room shows around it). Brass slot numbers (1, 2, 3...) at the lower left of each slot (Goudy 14 px, brass; decorative, not a button; hidden under 480 px width). The grids are fixed in each puzzle's `layout`.
- **A phone on its side (844x390, `kind()` = `short`)**: a wide screen under 521 px high is not a small tablet. The controls stand in two rails 104 px wide (Home and Back at the left; Undo, Again and Hint, or Stay, Next and Table, or the table's two columns, at the right), the caption is a strip 86 px high along the bottom between the rails (24 px type, `.caption.short`), and the drawer fits the 289 px between them: three rows of 66 px cards with 6 px of felt (`chrome()` in `logic/layout.js`, mirrored in `scripts/verify-puzzles.mjs`; `MIN_CARD['844x390']` is 64). Audrey stands as head and shoulders left of the drawer and Wick on its right, above the strip, so the caption never covers a face (`scripts/play.mjs` checks that no child's head is under the caption, a card, a sheet or a disc). The title keeps the cabinet on the left and makes the children 64 percent of the height on the right; the cabinet shows six 130 by 98 drawers with the garden window beside it and Audrey and Mia along the bottom edge; the Sorting Table puts the pair spots, a shelf of 52 px specimens and two columns of controls side by side; the journal is one page with its tabs below. Wall fixtures keep out of the rails (`controlBands()` in the rooms test).
- **Clear control bar**: no window, picture or clock hangs in the band behind the top controls (138 px from the top on a tablet, 152 on a phone; on the title and the cabinet only the corner clusters). Each room reports its fixtures through `fix()` in `art/rooms.js`, `controlBands()` in `logic/layout.js` says where the controls are, and `test/rooms.test.js` fails if any fixture of any room at 1024x768, 768x1024, 390x844, 1366x1024 or 744x1133 reaches into them. The Great Hall's skylight and moon, the Gallery and Nursery windows, the Hall's fanlight, pictures and clock, the study's pinned plates, the attic window and the cabinet's garden window all start below the band.
**Faces (revised)**: each eye is a round white with a coloured iris (Audrey blue-grey `#5C8FC2`, Mia brown `#6B4A2C`), a pupil, a catch-light and a lid line; the lid also closes for the blink. There are no lash wings and no make-up. The eyes turn towards the work: `figure(..., { look: 1 })` is the way she faces (Audrey looks right at the board, Mia left). Brows are drawn per pose as `[lift, tilt, arch]` for each side, and the mouth has a shape for each feeling: smile, grin (glad, delighted), open (talking), small o (looking through the glass), smirk (thinking). Poses: idle, glad, thinking, carrying, looking, showing, pointing, kneeling, seated, **curious** and **delighted** (Mia answers a match with delighted and a miss with curious; on the title she is curious). `test/faces.test.js` pins this.
- **Farmyard plates (Little Names, puzzle little-2)**: cow, calf, sheep and lamb are drawn by `art/specimen/farm.js` from a plan of their own (one body contour, neck, long head with muzzle, eye with lid and catch-light, four legs with the far pair darker, hooves). A parent and its young differ in more than size: the cow is black and white with horns and an udder, the calf is tan with a white blaze, floppy ears and long legs; the sheep has a dark face and a scalloped fleece, the lamb a pale face, upright ears and curlier wool. `test/specimen-fit.test.js` pins that the young are drawn smaller and taller.
- **Children on the title, the opening and the ending**: the heroine is never a small figure in a big picture. On the title Audrey is 46 percent of the height on a tablet in landscape, 36 percent in portrait, 232 px on a phone and 64 percent on a phone on its side, and Mia answers her with the curious pose. In the four opening scenes the children are a quarter bigger on a tablet (`sf` in `scenes/opening.js`). In the ending they sit on their cushions 320 to 340 px tall (190 on a phone) in a pool of lamplight, and the brass plate "Audrey's Drawers" stands on the cabinet's cornice, never on a face. On a portrait tablet and a phone the title's desk is the Keeper's blotter with the ledger, the inkwell and the quill, under the plaques.
- **Figures**: tablet landscape: Audrey stands full length at the left (300 to 330 px tall, about 40 percent of the screen height), Wick on a perch at the right (130 px) and Mia beside him in Together mode. Tablet portrait: Audrey stands full length (250 px, the same size in every scene) at the left of the bottom band with the caption beside her, Wick at the right. Phone: Audrey is a 104 px head and shoulders over the top-left corner of the full-width caption plate, Wick on its top edge; neither covers a card or the text.
- **Caption plate**: an oxblood panel with a brass edge, cream text Andika Bold **26 px** (24 px on the phone), padding 12 by 16. The longest line in the game ("Ginkgo and Sycamore are deciduous. They drop their leaves in autumn.", 68 characters) measured with the real fonts: 2 lines in 560 px at 26 px (89 px high, inside the 96 px plate), 4 lines in 358 px at 24 px (106 px). Never an ellipsis: the plate grows to the stated heights. Tap the plate or the 64 px speaker disc at its left to hear the line again.
- In take-turns mode Audrey and Mia are the two figures, with a brass lamp in front of whoever's turn it is; Wick moves to the drawer's top corner.

Card: 4 wide to 5 high, `cardW = min( (boardW - (cols - 1) * gap) / cols, 0.8 * (boardH - (rows - 1) * gap) / rows, 200 )` with `boardW = W - 2*side - left - right - 2*pad` and `boardH = H - safeTop - top - bottom - safeBottom - 16 - 2*pad` (12 instead of 16 on the phone). Verifier output (section 4.5) lists the card widths. The smallest of the sixteen puzzles are close-2 and last-2 (ten and fifteen cards): 115 px at 1024x768 (the figure columns were narrowed in round 1 so a 4 by 2 board shows 157 px cards), 127 at 768x1024, 72 at 390x844 (`node scripts/verify-puzzles.mjs` prints every width). Minimums enforced: 100, 100, 110, 110 and 64 px.

### 3.2 States of a card

`down` (face down in its slot), `up` (face up, loose), `mounted` (face up, pinned in a group), `lens` (temporarily enlarged by hold).
In **open** puzzles `down` is drawn face up and flat in its slot; "lifting" only raises and brightens it. The logic is the same.

Memory puzzles have two phases:

1. **Survey**: all cards face up. She may tap a card to hear its name (no lifting), hold one to look closer, and take as long as she wants. No timer. The primary button reads CLOSE and has a drawer-shut glyph. Pressing it turns all cards down with a 40 ms stagger, a soft slide sound and the line "The drawer is closed. Remember where each card is."
2. **Play**: cards are down. The primary button now reads LOOK AGAIN (an open-drawer glyph). Pressing it puts any loose cards down and turns every `down` card face up again (mounted ones stay); the button becomes CLOSE. This may be used as often as she likes. It is the memory exercise she chooses, not a penalty and not a cheat; the grown-ups note says so.

### 3.3 Input

- Pointer events only, `touch-action: none`. Card hit boxes use `nearestIndex(boxes, x, y, SLOP)` from `hit.js` with `SLOP` 18, so a near miss lands on the nearest card.
- **Tap** a `down` card: it lifts. **Tap** two cards one after the other: that is "lay one on the other". Same result as a drag.
- **Drag**: press a card and move more than 10 px. A `down` card first lifts (turns up); a ghost of the card follows the finger on a spring (stiffness 220, damping 22). Release over another card (nearest slot with slop) = lift that card as well. Release anywhere else = the card stays up where it lay. A drag can never lose a card.
- **Hold to look closer**: press and hold a face-up card for 350 ms without moving more than 8 px. A lens appears: the card scales to 2.0x (up to 300 px wide, clamped fully inside the screen) with a brass rim and a shadow, above all other cards. Release shrinks it back. A hold does not lift or lay anything. Works in survey, on `up` and `mounted` cards, and on open cards.
- Two fingers: the first finger acts, a second finger that lands within 350 ms is ignored (`press.js` already does this for buttons; cards use the same lock).
- Tapping the felt (not a card) puts loose cards back down. Tapping a `mounted` card shows a brass **UNPIN** button (72 px with label plate) near it; tapping UNPIN takes the whole group apart. Tapping elsewhere hides UNPIN.
- Keyboard and switch access: cards are buttons with `aria-label` "Card 3, face down" (the name is added only once the card is face up, so the label never gives the answer away; "Card 3, fox track, face up") and arrow-key navigation; Enter lifts; Escape puts back. Hold-to-look is also on the L key.

### 3.4 Rules (this is the whole puzzle model; implement as a pure reducer in `logic/model.js`)

State: `{ phase, cards: {id: 'down'|'up'|'mounted'}, groups: [{cards:[ids], setKey, done}], loose: [ids], seen: [ids], turn, history: [snapshot] }`.
`allowed` = every set from the puzzle: its `sets` plus every pair inside each `clique`. `fits(ids)` is true when some allowed set contains all of `ids`.

**lift(X)** (X is `down`):
1. If `loose` already holds two cards, put those two back (`down`) first.
2. If a partial group G exists and `fits(G + X)`: add X to G. If `G + X` equals an allowed set exactly, the group is **complete** (go to *mount*).
3. Else if `loose` holds exactly one card Y and `fits([Y, X])`: form a group `{Y, X}`. If that equals an allowed set it is complete (go to *mount*); else it is a **partial** group (a pair inside a bigger set).
4. Else X joins `loose`. If `loose` now holds two cards, this is a **miss** (feedback 3.5). Both stay up until she puts them back.

**mount(G)**: cards become `mounted`; the thread tightens; the set's `say` line is shown and spoken. If the set has an `order`, open the **stage bench** (3.6) before the line is read. After mounting, check `completable(remaining)`; if the rest cannot be covered by allowed sets this is a **stuck** state (3.7). If no cards remain the puzzle is **solved**.

**put back**: loose cards go `down`. `seen` keeps every card that has ever been face up (used by hints).
**unpin(G)**: group cards go `down` (memory) or plain (open) and the group is removed.
**undo**: pop `history` (a snapshot is pushed before every lift, put back, mount, unpin). Undo is unlimited and works across reloads (history is saved, capped at 40 snapshots).
**Many answers**: any exact cover of the cards by allowed sets is a win. The stored `solution` is only the hint's default; the hint recomputes from the current state (3.8). The solver is a 20-line exact-cover search (`logic/solver.js`); at most 15 cards and 17 sets, instant.

A solved board records *the way she found* (`puzzles[id].found`, the list of groups she mounted) so the drawer scene shows her own arrangement and the journal lists the true facts of her pairs.

### 3.5 Feedback for every event

| Event | Sight | Sound (section 7) | Speech |
|---|---|---|---|
| lift | card rises 14 px out of its slot with up to 3 degrees of tilt, turns on `flip.js`, lands 6 px above its slot with a larger soft shadow | `lift` whisk, then `land` pat | the card's `label`, quietly (voice on) |
| hold to look | lens grows over 160 ms | `glass` tiny ring | none |
| match (complete set) | thread tightens with a damped spring (overshoot 8 percent), a brass pin snaps in each card's top corner, a diagonal glint crosses the cards, the cards take a brass frame and a ribbon-colour tab, Wick fluffs | `tighten` pluck plus `pin` tinks plus the pair's chord | the set's `say` line, in the caption |
| partial group (a pair inside a set of 3) | thread tightens; small beads on the thread show filled (present) and hollow (still to find) | `tighten` plus the first two notes of the set's chord | none |
| miss | the thread between the two cards hangs slack (sag 34 px) and sways for about 1.2 s; both cards stay up; Wick tilts his head | `slack` (a soft muted pluck sliding down a semitone; never a buzzer) | the next line of `system.miss` (rotating, so lines do not repeat twice in a row); in ring puzzles (`ring: true`) the line `system.notLink`, which says only that the pair is not a link in this ring and never calls it untrue |
| put back | both cards turn down together | `whisk` | none |
| unpin | pins pop, thread falls slack then fades, cards turn down | `unpin` | none |
| undo | the last move plays backwards at 1.5x | `whisk` | none |
| stuck | the last mounted group's thread trembles once, Wick tilts, UNPIN glows on that group | `slack` | `system.stuck`, both lines |
| solved | all threads shimmer, Wick hops and fluffs, a ribbon-coloured light spreads over the felt | `chime` rising arpeggio of the drawer's scale | the puzzle's `done` line |

### 3.6 Stage bench (ordered sets, puzzle `change-2`)

When an ordered set (a set with an `order`) is complete, its three cards slide to a **bench**: a brass-edged tray with three numbered nests (1, 2, 3) sliding down over the top of the drawer. The cards sit in the cards' lift order (shuffled). The line "Now put the stages in order." is spoken.
She drags a card to a nest or taps a card then a nest (tap-tap); occupied nests swap. Between the nests are three small arrows: they are **dull brass** while the order is wrong and **glow gold** (and straighten) when the stage before and after are in right sequence. When all three are right a soft click, the arrows glow together, the bench slides back up and the cards go to their slots mounted in order with arrowheads on the thread. Then the set's `say` line plays. There is no wrong-order sound and no count of attempts. The Hint can place one card ("Show me").

### 3.7 Control of error

1. **The thread is the material's own answer.** Taut means they belong, slack means they do not. The silk is the chapter's ribbon colour when taut and dull umber when slack.
2. **Partial groups show their gaps** with hollow beads. In the three ring puzzles a pair she tries that is not one of the ring's links hangs slack with the line "That is not a link in this ring. Try another.": the ring is a puzzle about the listed links, so the game never says a true fact about nature does not fit.
3. **Stuck is shown, not announced as failure.** In the puzzles where a plausible pair can leave one card with no partner (`last-3` and `last-4`, and the two-way rings), after each mount the solver checks whether the remaining cards can still be covered. If not, the board is *stuck*: the narrator says "These pairs fit, but one card is left alone." then "Take a pair apart and try again." The group whose removal restores solvability glows UNPIN. Both are kind, true, and tell her what to do.
4. **Nothing is lost.** A pair that is wrong or stuck is always mendable by UNPIN or Undo; mending is a good act, and the lines never say wrong, fail or sorry.

### 3.8 Hint ladder (no penalty, no count)

The Hint button is a brass lens with three pips (0 to 3 filled). Each press moves one rung. Any real action of hers, or finishing rung 3, resets the pips.

1. **Look here** (pip 1): Wick points a wing and a brass lens glides over one card with a soft ring (reduced motion: the ring appears without gliding). Line: "Look here." The card is chosen by the order below.
2. **A little more** (pip 2): the lens stays; a thin brass band lights the row of that card's partner (for a set of three: the rows of the other two). Line: "Its partner is somewhere in this row."
3. **Show me** (pip 3): the lens carries to the partner, the cards turn up if needed, the thread tightens, the group mounts and its `say` line is spoken. Line: "Let me show you."

Target choice, in order: (a) when the board is stuck, the group to unpin (rung 3 unpins it); (b) in memory play, a group of cards she has already seen (all members in `seen`), preferring any loose card's partner; (c) any loose card's partner; (d) the lowest-numbered face-down card in the *current* solver completion (found by running the exact-cover search on the cards that remain, so a way of her own choosing is never fought); (e) in open puzzles, a card of the next group in that completion.
**Idle wiggle**: if she has not touched anything for 25 s (and the narrator is silent and the page is visible), Wick tilts and blinks and the Hint button glints once. After that, silence until she acts again. It never repeats on its own.

### 3.9 Take turns (Audrey and Mia)

A toggle (two small portraits, 84 px) in the drawer scene and Sorting Table sets Together. The same puzzles are played with these differences: the lamp stands in front of the player whose turn it is; on a **miss** the turn passes when the loose pair is put back (Audrey's line "My turn." or Mia's, from `system.turnAudrey` and `turnMia`); a **match** keeps the turn. Nobody scores. When solved, "Together, you found them all." Hint works for whoever's turn it is. The setting persists (`together` in the save).

### 3.10 The Return (living visitors)

Scene (section 6.5, The Return): the visitor sits on a leaf on the drawer front in the foreground. Three small **homes** are drawn across the scene as lit vignettes (each at least 190 px wide, with a label plate in Andika Bold 18 px). A prompt line "Carry it to a home. Gently." is spoken once.

- **Drag the leaf** or **tap the leaf, then tap a home**. The leaf follows the finger on a spring (stiffness 90, damping 14), so it lags 100 to 150 ms and cannot be flung; if she moves faster than 700 px/s the visitor shifts its feet and holds on (a small wobble, no penalty).
- Drop within a home's box plus 24 px of slop to choose it. A tap on a home with the leaf lifted chooses it.
- **Right home**: the visitor steps off the leaf into the vignette (1.2 s), settles, and the `react` line plays, then the chapter's `settled` line. The visitor appears in the garden window of the Cabinet scene for good.
- **Other home**: the visitor does not settle (it shivers, tucks, or turns back), the `react` line says why in one true sentence, and the leaf springs back to the start. No sound but a soft `slack`. She tries again; it is never counted against her.
- The right home's position varies (the order of homes is fixed per chapter in the story block as listed; `homes[0]` is right, but draw them in the order `[1, 0, 2]` for chapters 1 and 3, `[0, 2, 1]` for 2 and 4, `[2, 1, 0]` for chapter 5, so the right place is not always first).

### 3.11 Reduced motion and quiet

`prefers-reduced-motion: reduce`: cards turn by a 120 ms cross-fade (no spring, no tilt), threads change state by cross-fade, hold-to-look scales by fade, Wick and Audrey idle loops stop (a held pose per state), dust motes and rain loops stop, scene changes cross-fade. All loops (dust, rain, owl blink, idle wiggle timer, audio ambience) pause on `visibilitychange` hidden and resume when visible. The ambient bed is off until she turns the sound toggle on.

## 4. The puzzles

Sixteen designed puzzles in five drawers, from "a four-year-old can" (four cards, all in view) to "an adult pauses" (twelve cards in two linked rings with a pair that traps). Every puzzle has one new idea; none gets harder by shorter timers. Difficulty comes from the *relation* she must see, from look-alikes that a clue separates, from groups of three with an order, and from boards with several right answers.

### 4.1 Model

A puzzle is a set of cards and the **allowed sets** (pairs, triples, or the pairs inside a clique) that may be mounted together. A solution is an exact cover of the cards by allowed sets.

- `sets`: pairs or triples. Triples with an `order` are stages: they must be laid in that order on the bench.
- `cliques`: every two cards of the clique are an allowed pair; the `say` template uses `{a}` and `{b}` for the two labels.
- `solution`: the stored way (a list of groups) used as the hint's default and by tests.
- `ways`: how many exact covers exist, found by the verifier (not typed by hand). `traps`: allowed sets that belong to no solution (pairs that look right and leave a card alone). `deadEnds`: partial boards from which nothing can be completed (reachable by choosing allowed sets). The verifier recomputes all three and fails if the data disagrees.
- `layout`: one `order` (reading order of card ids) plus two grids: `wide` `[cols, rows]` with columns at least rows (tablets, both orientations) and `tall` with columns at most rows (phones). The same order is read into both grids, so rotating the iPad keeps every card where it was, and the phone reads the same order in a taller grid. In memory puzzles of eight or more cards no stored pair touches side by side or above and below in either grid; in smaller ones (six cards) no pair touches in the wide grid. Open puzzles, rings and cliques are exempt.
- `ring`: true for the three ring puzzles (they have dead ends by design, and use the not-a-link line). The verifier requires `ring` on any puzzle with dead ends.
- `mode`: `open` (all faces always visible: a reasoning puzzle) or `memory` (survey, then the drawer closes).
- `face`: `picture` (engraved view named by `art`), `word` (type on a card), `number` (a numeral with that many small dots).
- `label`: what the card is called, at most three words; it is spoken when lifted and used as the accessible name.

Replays use a seeded reshuffle of `order` that satisfies the same no-touch rule (`gentleOrder` from `logic.js`, seeded); the designed layout is used the first time.

### 4.2 The sixteen

| id | Drawer | Title | d | Mode | Cards | Answers | The one new idea | What makes it interesting |
|---|---|---|---|---|---|---|---|---|
| little-1 | 1 | Hen and Chick | 1 | open | 4 | 1 | A pair belongs together; the thread tightens. | Teaches lift and lay with nothing to remember. |
| little-2 | 1 | Hide and Seek | 2 | memory | 6 | 1 | The drawer closes; remember where cards sleep. | First use of survey, close, look again. |
| little-3 | 1 | Little Names | 3 | memory | 8 | 1 | A word is a card too. | Reading is the puzzle; cygnet, leveret, joey, foal are real names she will own. |
| close-1 | 2 | Footprints | 3 | memory | 8 | 1 | An animal leaves a clue. | Cat and dog prints are near twins until she notices claws. |
| close-2 | 2 | Fox or Badger? | 5 | memory | 10 | 1 | Hold a card to look closer; count the toes. | Fox (four toes) against badger (five) against otter (five, webbed). |
| close-3 | 2 | Stripes and Spots | 6 | memory | 12 | 1 | A small part tells the whole. | Zebra and tiger stripes, cheetah and leopard spots, giraffe patches, a peacock's eye-spot: look-alikes in pairs. |
| trees-1 | 3 | Leaf and Tree | 4 | memory | 8 | 1 | Each leaf belongs to one tree. | Needles are leaves too. |
| trees-2 | 3 | Keepers and Droppers | 5 | memory | 8 | 9 | **Many right answers.** Pair trees by what they do in winter. | Larch looks like a cone tree but is bare: she must trust the bare branches, not the shape. Two big words, evergreen and deciduous. |
| trees-3 | 3 | Three of a Kind | 7 | memory | 9 | 1 | Families of three: leaf, seed and tree. | Partial groups: two cards can fit and wait for the third. |
| change-1 | 4 | Whose Egg? | 6 | memory | 8 | 1 | Eggs say who laid them. | Blue song thrush egg against blue-green blackbird egg. |
| change-2 | 4 | Three Stages | 7 | memory | 9 | 1 | Order: put the stages in sequence. | Chrysalis against cocoon; a silkworm looks nothing like a butterfly's caterpillar. |
| change-3 | 4 | Round the Hedge | 7 | open | 6 | 2 | **A ring.** Each card fits two neighbours; pick one and the rest follows. | Two true ways round: haw and tree, or haw and bird. |
| last-1 | 5 | No Label | 8 | memory | 12 | 1 | No rule is given; work it out pair by pair. | Three relations (track, leaf, egg) each with a look-alike twin. |
| last-2 | 5 | Many Legs | 8 | open | 15 | 1 | Count, then classify: animal, legs, family. | Crab with ten, spider with eight; arachnid and crustacean are won by elimination and then owned. |
| last-3 | 5 | Round the Pond | 9 | open | 6 | 2 | **A pair that traps.** One true pair leaves a card alone. | Dragonfly nymph eats tadpoles, true, but pairing them strands the pondweed. |
| last-4 | 5 | The Great Ring | 10 | open | 12 | 5 | Two rings and two bridges. | Five ways; the bridge pairs only work together; 234 partial boards are dead ends. |

Notes the engineer needs:

- **trees-2** has no dead ends and no traps: any two evergreens or any two deciduous trees pair. The nine ways come from 3 pairings of each group of four. The rule is shown by the cards: evergreens have leaves in their winter picture, the deciduous four are bare (larch has cones and tufted twigs but no needles; ginkgo and sycamore and birch are bare).
- **change-3 ways** (2): `hawthorn+haw, blackbird+worm, soil+leaf` or `haw+blackbird, worm+soil, leaf+hawthorn`. No traps; three partial boards are dead ends: after one edge, choosing the wrong next edge strands two cards. The stuck line and UNPIN handle it.
- **last-3 ways** (2): `pondweed+tadpole, frog+heron, stickleback+dragonfly nymph` or `tadpole+frog, heron+stickleback, nymph+pondweed`. The trap is `nymph+tadpole`.
- **last-4 ways** (5): the four combinations of the two rings' two ways, and a fifth that uses the trap and both bridges: `haw+blackbird, leaf+hawthorn, heron+stickleback, nymph+tadpole, frog+worm, pondweed+soil`.
- True things that are not links: in the rings she may try `hawthorn + blackbird` (blackbirds nest in hawthorn), `worm + leaf` (worms drag leaves underground) or `stickleback + tadpole`. They are true but not links of that ring, so the game answers "That is not a link in this ring." and nothing worse.
- Hints on the ring puzzles follow whatever she has mounted: the solver picks a completion that contains her current groups; when none exists the hint points at the group to unpin.
- The look-and-hold lens matters in close-2 and close-3. Make the toes of the tracks at least 6 px wide at the smallest card width so the hold gives a real second look.

### 4.3 Species and what to engrave

Every `art` view in the puzzles belongs to one of these species. The Latin names are the true binomials; tap a specimen in the journal to hear the common name (the Latin is shown, not spoken).
Visitors (ladybird, hedgehog, stag beetle, moth; the frog is also a card) are drawn as characters (section 6.6).

| id | name | Latin name | engrave these marks |
|---|---|---|---|
| `hen` | Hen | *Gallus gallus domesticus* | Plump brown hen side on, red comb and wattle, fanned tail, scaly yellow legs. |
| `duck` | Mallard duck | *Anas platyrhynchos* | Drake mallard: green head, white neck ring, chestnut breast, yellow bill, orange webbed feet. |
| `cow` | Cow | *Bos taurus* | Black-and-white cow, broad pink muzzle, udder, tail tuft, no horns. |
| `sheep` | Sheep | *Ovis aries* | Woolly ewe with curls, dark face, small tail. |
| `cat` | Cat | *Felis catus* | Seated tabby, striped, whiskers, tail curled round the paws. |
| `swan` | Mute swan | *Cygnus olor* | Cygnet: fluffy grey-brown, dark bill, on a pond edge. |
| `hare` | Brown hare | *Lepus europaeus* | Leveret crouched: long black-tipped ears, big eyes, long hind feet. |
| `kangaroo` | Red kangaroo | *Osphranter rufus* | Joey standing: big ears, long hind feet, thick tail. |
| `horse` | Horse | *Equus ferus caballus* | Foal: very long legs, short upright mane, white blaze. |
| `deer` | Roe deer | *Capreolus capreolus* | Roe deer: reddish coat, white rump patch, short antlers, split hooves. |
| `dog` | Dog | *Canis lupus familiaris* | Friendly collie seated; claws visible on the paws. |
| `fox` | Red fox | *Vulpes vulpes* | Red coat, white bib, black socks, bushy white-tipped tail. |
| `badger` | Badger | *Meles meles* | Grey back, white face with two black stripes, stocky, long front claws. |
| `rabbit` | Rabbit | *Oryctolagus cuniculus* | Sitting, tall ears, short tail, big hind feet. |
| `heron` | Grey heron | *Ardea cinerea* | Tall grey bird, S-curved neck, yellow dagger bill, black head plume. |
| `otter` | Otter | *Lutra lutra* | Long sleek brown body, thick tail, whiskers, webbed feet. |
| `zebra` | Plains zebra | *Equus quagga* | Black-and-white stripes, upright mane, tufted tail. |
| `tiger` | Tiger | *Panthera tigris* | Orange coat, black stripes, white belly, standing. |
| `giraffe` | Giraffe | *Giraffa camelopardalis* | Very tall, net of brown patches on cream, short horns, long neck. |
| `peacock` | Peacock | *Pavo cristatus* | Blue neck and breast, long train of eyed feathers, crest. |
| `cheetah` | Cheetah | *Acinonyx jubatus* | Slim, small solid black spots, black tear lines, long tail. |
| `leopard` | Leopard | *Panthera pardus* | Stocky, ring-shaped rosettes on gold. |
| `oak` | English oak | *Quercus robur* | Broad round crown, thick trunk; lobed leaf; acorn in cup. |
| `pine` | Scots pine | *Pinus sylvestris* | Reddish upper bark, flat-topped crown; needles in pairs; woody cone. |
| `ginkgo` | Ginkgo | *Ginkgo biloba* | Fan-shaped leaf with a central notch; golden in autumn. |
| `holly` | Holly | *Ilex aquifolium* | Glossy spiny leaves, red berries; dark conical tree. |
| `yew` | Yew | *Taxus baccata* | Dark flat needles, dense dome, red berry-like arils. |
| `spruce` | Norway spruce | *Picea abies* | Narrow cone tree, drooping tiers, long cones. |
| `larch` | European larch | *Larix decidua* | Slender pale cone tree, soft needle tufts; in winter bare with small cones. |
| `birch` | Silver birch | *Betula pendula* | White bark with black marks, drooping thin twigs. |
| `sycamore` | Sycamore | *Acer pseudoplatanus* | Five-lobed leaf; winged keys in pairs; broad dome. |
| `thrush` | Song thrush | *Turdus philomelos* | Brown back, cream chest with dark spots; egg bright blue with black spots. |
| `blackbird` | Blackbird | *Turdus merula* | Male: glossy black, orange-yellow bill and eye ring; egg blue-green, brown freckles. |
| `robin` | European robin | *Erithacus rubecula* | European robin: orange-red breast, brown back, round; egg white with red-brown speckles. |
| `owl` | Barn owl | *Tyto alba* | Heart-shaped white face, golden-buff back, white below; egg plain white, nearly round. |
| `monarch` | Monarch butterfly | *Danaus plexippus* | Orange wings with black veins, white-dotted black border; caterpillar banded yellow, white, black with long tentacles; chrysalis jade green with gold dots. |
| `silkmoth` | Silk moth | *Bombyx mori* | Cream moth, feathery antennae; silkworm cream with a small tail horn; oval white silk cocoon. |
| `frog` | Common frog | *Rana temporaria* | Smooth moist green-brown skin, dark eye patch, long hind legs; tadpole round black body and tail; froglet with legs and a tail stump. |
| `hawthorn` | Hawthorn | *Crataegus monogyna* | Lobed leaves, thorns, red haws, hedge shrub. |
| `worm` | Earthworm | *Lumbricus terrestris* | Pink-brown, ringed segments, pale saddle band. |
| `bee` | Honey bee | *Apis mellifera* | Gold and brown bands, fuzzy thorax, wings, six legs clearly drawn. |
| `spider` | Garden spider | *Araneus diadematus* | Round abdomen with a pale cross, eight legs clearly drawn, on a thread. |
| `crab` | Brown crab | *Cancer pagurus* | Oval shell with pie-crust edge, two big black-tipped claws and eight walking legs: ten limbs in all, the claws being the front pair. |
| `pondweed` | Floating pondweed | *Potamogeton natans* | Floating oval leaves on long stems, a small flower spike. |
| `stickleback` | Three-spined stickleback | *Gasterosteus aculeatus* | Small silver fish, three dorsal spines, red belly. |
| `dragonfly` | Emperor dragonfly | *Anax imperator* | The nymph: brown, stocky, six legs, folded jaw, no wings, climbing a stem. |
| `ladybird` | Seven-spot ladybird | *Coccinella septempunctata* | Red dome, seven black spots, black head with white patches. |
| `hedgehog` | Hedgehog | *Erinaceus europaeus* | Brown spines, pale snout, small dark eyes. |
| `stag` | Stag beetle | *Lucanus cervus* | Black-brown beetle, big antler-like jaws, chestnut wing cases. |
| `moth` | Large yellow underwing | *Noctua pronuba* | Brown forewings, orange hindwings with a black bar, resting. |

The `kind` of each view tells the artist which recipe in section 6.4 to use. Views and their kinds:

<!-- data:catalogue -->
```json
{
 "species": {
  "hen": {"name":"Hen","latin":"Gallus gallus domesticus"},
  "duck": {"name":"Mallard duck","latin":"Anas platyrhynchos"},
  "cow": {"name":"Cow","latin":"Bos taurus"},
  "sheep": {"name":"Sheep","latin":"Ovis aries"},
  "cat": {"name":"Cat","latin":"Felis catus"},
  "swan": {"name":"Mute swan","latin":"Cygnus olor"},
  "hare": {"name":"Brown hare","latin":"Lepus europaeus"},
  "kangaroo": {"name":"Red kangaroo","latin":"Osphranter rufus"},
  "horse": {"name":"Horse","latin":"Equus ferus caballus"},
  "deer": {"name":"Roe deer","latin":"Capreolus capreolus"},
  "dog": {"name":"Dog","latin":"Canis lupus familiaris"},
  "fox": {"name":"Red fox","latin":"Vulpes vulpes"},
  "badger": {"name":"Badger","latin":"Meles meles"},
  "rabbit": {"name":"Rabbit","latin":"Oryctolagus cuniculus"},
  "heron": {"name":"Grey heron","latin":"Ardea cinerea"},
  "otter": {"name":"Otter","latin":"Lutra lutra"},
  "zebra": {"name":"Plains zebra","latin":"Equus quagga"},
  "tiger": {"name":"Tiger","latin":"Panthera tigris"},
  "giraffe": {"name":"Giraffe","latin":"Giraffa camelopardalis"},
  "peacock": {"name":"Peacock","latin":"Pavo cristatus"},
  "cheetah": {"name":"Cheetah","latin":"Acinonyx jubatus"},
  "leopard": {"name":"Leopard","latin":"Panthera pardus"},
  "oak": {"name":"English oak","latin":"Quercus robur"},
  "pine": {"name":"Scots pine","latin":"Pinus sylvestris"},
  "ginkgo": {"name":"Ginkgo","latin":"Ginkgo biloba"},
  "holly": {"name":"Holly","latin":"Ilex aquifolium"},
  "yew": {"name":"Yew","latin":"Taxus baccata"},
  "spruce": {"name":"Norway spruce","latin":"Picea abies"},
  "larch": {"name":"European larch","latin":"Larix decidua"},
  "birch": {"name":"Silver birch","latin":"Betula pendula"},
  "sycamore": {"name":"Sycamore","latin":"Acer pseudoplatanus"},
  "thrush": {"name":"Song thrush","latin":"Turdus philomelos"},
  "blackbird": {"name":"Blackbird","latin":"Turdus merula"},
  "robin": {"name":"European robin","latin":"Erithacus rubecula"},
  "owl": {"name":"Barn owl","latin":"Tyto alba"},
  "monarch": {"name":"Monarch butterfly","latin":"Danaus plexippus"},
  "silkmoth": {"name":"Silk moth","latin":"Bombyx mori"},
  "frog": {"name":"Common frog","latin":"Rana temporaria"},
  "hawthorn": {"name":"Hawthorn","latin":"Crataegus monogyna"},
  "worm": {"name":"Earthworm","latin":"Lumbricus terrestris"},
  "bee": {"name":"Honey bee","latin":"Apis mellifera"},
  "spider": {"name":"Garden spider","latin":"Araneus diadematus"},
  "crab": {"name":"Brown crab","latin":"Cancer pagurus"},
  "pondweed": {"name":"Floating pondweed","latin":"Potamogeton natans"},
  "stickleback": {"name":"Three-spined stickleback","latin":"Gasterosteus aculeatus"},
  "dragonfly": {"name":"Emperor dragonfly","latin":"Anax imperator"},
  "ladybird": {"name":"Seven-spot ladybird","latin":"Coccinella septempunctata"},
  "hedgehog": {"name":"Hedgehog","latin":"Erinaceus europaeus"},
  "stag": {"name":"Stag beetle","latin":"Lucanus cervus"},
  "moth": {"name":"Large yellow underwing","latin":"Noctua pronuba"}
 },
 "views": {
  "hen": {"sp":"hen","kind":"animal"},
  "chick": {"sp":"hen","kind":"animal"},
  "duck": {"sp":"duck","kind":"animal"},
  "duckling": {"sp":"duck","kind":"animal"},
  "cow": {"sp":"cow","kind":"animal"},
  "calf": {"sp":"cow","kind":"animal"},
  "sheep": {"sp":"sheep","kind":"animal"},
  "lamb": {"sp":"sheep","kind":"animal"},
  "cat": {"sp":"cat","kind":"animal"},
  "kitten": {"sp":"cat","kind":"animal"},
  "cygnet": {"sp":"swan","kind":"animal"},
  "leveret": {"sp":"hare","kind":"animal"},
  "joey": {"sp":"kangaroo","kind":"animal"},
  "foal": {"sp":"horse","kind":"animal"},
  "track-duck": {"sp":"duck","kind":"track"},
  "deer": {"sp":"deer","kind":"animal"},
  "track-deer": {"sp":"deer","kind":"track"},
  "track-cat": {"sp":"cat","kind":"track"},
  "dog": {"sp":"dog","kind":"animal"},
  "track-dog": {"sp":"dog","kind":"track"},
  "fox": {"sp":"fox","kind":"animal"},
  "track-fox": {"sp":"fox","kind":"track"},
  "badger": {"sp":"badger","kind":"animal"},
  "track-badger": {"sp":"badger","kind":"track"},
  "rabbit": {"sp":"rabbit","kind":"animal"},
  "track-rabbit": {"sp":"rabbit","kind":"track"},
  "heron": {"sp":"heron","kind":"animal"},
  "track-heron": {"sp":"heron","kind":"track"},
  "otter": {"sp":"otter","kind":"animal"},
  "track-otter": {"sp":"otter","kind":"track"},
  "part-zebra": {"sp":"zebra","kind":"part"},
  "zebra": {"sp":"zebra","kind":"animal"},
  "part-tiger": {"sp":"tiger","kind":"part"},
  "tiger": {"sp":"tiger","kind":"animal"},
  "part-giraffe": {"sp":"giraffe","kind":"part"},
  "giraffe": {"sp":"giraffe","kind":"animal"},
  "part-peacock": {"sp":"peacock","kind":"part"},
  "peacock": {"sp":"peacock","kind":"animal"},
  "part-cheetah": {"sp":"cheetah","kind":"part"},
  "cheetah": {"sp":"cheetah","kind":"animal"},
  "part-leopard": {"sp":"leopard","kind":"part"},
  "leopard": {"sp":"leopard","kind":"animal"},
  "leaf-oak": {"sp":"oak","kind":"leaf"},
  "tree-oak": {"sp":"oak","kind":"tree"},
  "leaf-pine": {"sp":"pine","kind":"leaf"},
  "tree-pine": {"sp":"pine","kind":"tree"},
  "leaf-ginkgo": {"sp":"ginkgo","kind":"leaf"},
  "tree-ginkgo": {"sp":"ginkgo","kind":"tree"},
  "leaf-holly": {"sp":"holly","kind":"leaf"},
  "tree-holly": {"sp":"holly","kind":"tree"},
  "winter-pine": {"sp":"pine","kind":"winter"},
  "winter-holly": {"sp":"holly","kind":"winter"},
  "winter-yew": {"sp":"yew","kind":"winter"},
  "winter-spruce": {"sp":"spruce","kind":"winter"},
  "winter-ginkgo": {"sp":"ginkgo","kind":"winter"},
  "winter-larch": {"sp":"larch","kind":"winter"},
  "winter-birch": {"sp":"birch","kind":"winter"},
  "winter-sycamore": {"sp":"sycamore","kind":"winter"},
  "acorn": {"sp":"oak","kind":"seed"},
  "leaf-sycamore": {"sp":"sycamore","kind":"leaf"},
  "key-sycamore": {"sp":"sycamore","kind":"seed"},
  "tree-sycamore": {"sp":"sycamore","kind":"tree"},
  "cone-pine": {"sp":"pine","kind":"seed"},
  "egg-thrush": {"sp":"thrush","kind":"egg"},
  "thrush": {"sp":"thrush","kind":"animal"},
  "egg-blackbird": {"sp":"blackbird","kind":"egg"},
  "blackbird": {"sp":"blackbird","kind":"animal"},
  "egg-robin": {"sp":"robin","kind":"egg"},
  "robin": {"sp":"robin","kind":"animal"},
  "egg-owl": {"sp":"owl","kind":"egg"},
  "owl": {"sp":"owl","kind":"animal"},
  "monarch-cat": {"sp":"monarch","kind":"stage"},
  "chrysalis": {"sp":"monarch","kind":"stage"},
  "monarch": {"sp":"monarch","kind":"animal"},
  "silkworm": {"sp":"silkmoth","kind":"stage"},
  "cocoon": {"sp":"silkmoth","kind":"stage"},
  "silkmoth": {"sp":"silkmoth","kind":"animal"},
  "tadpole": {"sp":"frog","kind":"stage"},
  "froglet": {"sp":"frog","kind":"stage"},
  "frog": {"sp":"frog","kind":"animal"},
  "hawthorn": {"sp":"hawthorn","kind":"tree"},
  "haw": {"sp":"hawthorn","kind":"seed"},
  "worm": {"sp":"worm","kind":"animal"},
  "soil": {"sp":null,"kind":"object"},
  "leaf-hawthorn": {"sp":"hawthorn","kind":"leaf"},
  "bee": {"sp":"bee","kind":"animal"},
  "spider": {"sp":"spider","kind":"animal"},
  "crab": {"sp":"crab","kind":"animal"},
  "pondweed": {"sp":"pondweed","kind":"plant"},
  "stickleback": {"sp":"stickleback","kind":"animal"},
  "dragonfly": {"sp":"dragonfly","kind":"animal"}
 }
}
```

### 4.4 The puzzle data

This block is the source of truth. Copy it verbatim to `src/games/rainbow-memory-match/data/puzzles.json` (plus the `story` and `catalogue` blocks to their own files). `node scripts/verify-puzzles.mjs` reads this very block.

<!-- data:puzzles -->
```json
{
 "puzzles": [
  {
   "id": "little-1",
   "chapter": "little",
   "title": "Hen and Chick",
   "d": 1,
   "mode": "open",
   "idea": "Cards that belong together can be clipped together.",
   "instr": "Tap two cards that belong together.",
   "cards": [
    {"id":"hen","art":"hen","face":"picture","label":"Hen"},
    {"id":"chick","art":"chick","face":"picture","label":"Chick"},
    {"id":"duck","art":"duck","face":"picture","label":"Duck"},
    {"id":"duckling","art":"duckling","face":"picture","label":"Duckling"}
   ],
   "sets": [
    {"cards":["hen","chick"],"say":"A hen's baby is a chick."},
    {"cards":["duck","duckling"],"say":"A duck's baby is a duckling."}
   ],
   "solution": [["hen","chick"],["duck","duckling"]],
   "ways": 1,
   "traps": 0,
   "deadEnds": 0,
   "layout": {"order":["duck","chick","hen","duckling"],"wide":[2,2],"tall":[2,2]},
   "done": "Two families, side by side again."
  },
  {
   "id": "little-2",
   "chapter": "little",
   "title": "Hide and Seek",
   "d": 2,
   "mode": "memory",
   "idea": "The drawer closes, so you remember where each card sleeps.",
   "instr": "Look closely, then close the drawer.",
   "cards": [
    {"id":"cow","art":"cow","face":"picture","label":"Cow"},
    {"id":"calf","art":"calf","face":"picture","label":"Calf"},
    {"id":"sheep","art":"sheep","face":"picture","label":"Sheep"},
    {"id":"lamb","art":"lamb","face":"picture","label":"Lamb"},
    {"id":"cat","art":"cat","face":"picture","label":"Cat"},
    {"id":"kitten","art":"kitten","face":"picture","label":"Kitten"}
   ],
   "sets": [
    {"cards":["cow","calf"],"say":"A cow's baby is a calf."},
    {"cards":["sheep","lamb"],"say":"A sheep's baby is a lamb."},
    {"cards":["cat","kitten"],"say":"A cat's baby is a kitten."}
   ],
   "solution": [["cow","calf"],["sheep","lamb"],["cat","kitten"]],
   "ways": 1,
   "traps": 0,
   "deadEnds": 0,
   "layout": {"order":["lamb","kitten","calf","cat","cow","sheep"],"wide":[3,2],"tall":[2,3]},
   "done": "Three grown-ups found their little ones."
  },
  {
   "id": "little-3",
   "chapter": "little",
   "title": "Little Names",
   "d": 3,
   "mode": "memory",
   "idea": "A word can be a card too. Read it, then find the baby it names.",
   "instr": "Read the word. Find the baby it names.",
   "cards": [
    {"id":"cygnet-p","art":"cygnet","face":"picture","label":"Cygnet"},
    {"id":"cygnet-w","art":null,"face":"word","label":"cygnet"},
    {"id":"leveret-p","art":"leveret","face":"picture","label":"Leveret"},
    {"id":"leveret-w","art":null,"face":"word","label":"leveret"},
    {"id":"joey-p","art":"joey","face":"picture","label":"Joey"},
    {"id":"joey-w","art":null,"face":"word","label":"joey"},
    {"id":"foal-p","art":"foal","face":"picture","label":"Foal"},
    {"id":"foal-w","art":null,"face":"word","label":"foal"}
   ],
   "sets": [
    {"cards":["cygnet-p","cygnet-w"],"say":"A young swan is called a cygnet."},
    {"cards":["leveret-p","leveret-w"],"say":"A young hare is called a leveret."},
    {"cards":["joey-p","joey-w"],"say":"A young kangaroo is called a joey."},
    {"cards":["foal-p","foal-w"],"say":"A young horse is called a foal."}
   ],
   "solution": [["cygnet-p","cygnet-w"],["leveret-p","leveret-w"],["joey-p","joey-w"],["foal-p","foal-w"]],
   "ways": 1,
   "traps": 0,
   "deadEnds": 0,
   "layout": {
    "order": ["cygnet-p","foal-p","joey-p","leveret-w","foal-w","cygnet-w","leveret-p","joey-w"],
    "wide": [4,2],
    "tall": [2,4]
   },
   "done": "Four new names, and each one fits."
  },
  {
   "id": "close-1",
   "chapter": "close",
   "title": "Footprints",
   "d": 3,
   "mode": "memory",
   "idea": "An animal leaves a clue behind: its footprint.",
   "instr": "Find the animal that made each footprint.",
   "cards": [
    {"id":"duck","art":"duck","face":"picture","label":"Duck"},
    {"id":"track-duck","art":"track-duck","face":"picture","label":"Duck track"},
    {"id":"deer","art":"deer","face":"picture","label":"Deer"},
    {"id":"track-deer","art":"track-deer","face":"picture","label":"Deer track"},
    {"id":"cat","art":"cat","face":"picture","label":"Cat"},
    {"id":"track-cat","art":"track-cat","face":"picture","label":"Cat track"},
    {"id":"dog","art":"dog","face":"picture","label":"Dog"},
    {"id":"track-dog","art":"track-dog","face":"picture","label":"Dog track"}
   ],
   "sets": [
    {"cards":["duck","track-duck"],"say":"A duck's webbed feet leave a wide, flat print."},
    {"cards":["deer","track-deer"],"say":"A deer walks on two toes, so its print is split."},
    {"cards":["cat","track-cat"],"say":"A cat keeps its claws in, so there are no claw marks."},
    {"cards":["dog","track-dog"],"say":"A dog's claws show in its print."}
   ],
   "solution": [["duck","track-duck"],["deer","track-deer"],["cat","track-cat"],["dog","track-dog"]],
   "ways": 1,
   "traps": 0,
   "deadEnds": 0,
   "layout": {"order":["cat","dog","duck","track-deer","track-dog","track-cat","deer","track-duck"],"wide":[4,2],"tall":[2,4]},
   "done": "Four animals, four footprints."
  },
  {
   "id": "close-2",
   "chapter": "close",
   "title": "Fox or Badger?",
   "d": 5,
   "mode": "memory",
   "idea": "Count the toes. Hold a card to look closer.",
   "instr": "Hold a card to look closer. Count the toes.",
   "cards": [
    {"id":"fox","art":"fox","face":"picture","label":"Fox"},
    {"id":"track-fox","art":"track-fox","face":"picture","label":"Fox track"},
    {"id":"badger","art":"badger","face":"picture","label":"Badger"},
    {"id":"track-badger","art":"track-badger","face":"picture","label":"Badger track"},
    {"id":"rabbit","art":"rabbit","face":"picture","label":"Rabbit"},
    {"id":"track-rabbit","art":"track-rabbit","face":"picture","label":"Rabbit track"},
    {"id":"heron","art":"heron","face":"picture","label":"Heron"},
    {"id":"track-heron","art":"track-heron","face":"picture","label":"Heron track"},
    {"id":"otter","art":"otter","face":"picture","label":"Otter"},
    {"id":"track-otter","art":"track-otter","face":"picture","label":"Otter track"}
   ],
   "sets": [
    {"cards":["fox","track-fox"],"say":"A fox's print is neat, with four toes."},
    {"cards":["badger","track-badger"],"say":"A badger's print has five toes and long claws."},
    {"cards":["rabbit","track-rabbit"],"say":"A rabbit's big back feet land ahead of its front feet."},
    {"cards":["heron","track-heron"],"say":"A heron's long toes spread wide in the mud."},
    {"cards":["otter","track-otter"],"say":"An otter has five webbed toes."}
   ],
   "solution": [
    ["fox","track-fox"],
    ["badger","track-badger"],
    ["rabbit","track-rabbit"],
    ["heron","track-heron"],
    ["otter","track-otter"]
   ],
   "ways": 1,
   "traps": 0,
   "deadEnds": 0,
   "layout": {
    "order": ["track-badger","rabbit","fox","badger","track-otter","track-fox","heron","otter","track-rabbit","track-heron"],
    "wide": [5,2],
    "tall": [2,5]
   },
   "done": "Small clues told big stories."
  },
  {
   "id": "close-3",
   "chapter": "close",
   "title": "Stripes and Spots",
   "d": 6,
   "mode": "memory",
   "idea": "A tiny part of an animal can tell you the whole animal.",
   "instr": "Each close-up belongs to one whole animal.",
   "cards": [
    {"id":"part-zebra","art":"part-zebra","face":"picture","label":"Zebra stripes"},
    {"id":"zebra","art":"zebra","face":"picture","label":"Zebra"},
    {"id":"part-tiger","art":"part-tiger","face":"picture","label":"Tiger stripes"},
    {"id":"tiger","art":"tiger","face":"picture","label":"Tiger"},
    {"id":"part-giraffe","art":"part-giraffe","face":"picture","label":"Giraffe patches"},
    {"id":"giraffe","art":"giraffe","face":"picture","label":"Giraffe"},
    {"id":"part-peacock","art":"part-peacock","face":"picture","label":"Peacock feather"},
    {"id":"peacock","art":"peacock","face":"picture","label":"Peacock"},
    {"id":"part-cheetah","art":"part-cheetah","face":"picture","label":"Cheetah spots"},
    {"id":"cheetah","art":"cheetah","face":"picture","label":"Cheetah"},
    {"id":"part-leopard","art":"part-leopard","face":"picture","label":"Leopard rosettes"},
    {"id":"leopard","art":"leopard","face":"picture","label":"Leopard"}
   ],
   "sets": [
    {"cards":["part-zebra","zebra"],"say":"No two zebras have the same stripes."},
    {"cards":["part-tiger","tiger"],"say":"A tiger's skin is striped under its fur, too."},
    {"cards":["part-giraffe","giraffe"],"say":"Every giraffe has its own pattern of patches."},
    {"cards":["part-peacock","peacock"],"say":"A peacock's eye-spots shine on the feathers of its train."},
    {"cards":["part-cheetah","cheetah"],"say":"A cheetah has small, solid black spots."},
    {"cards":["part-leopard","leopard"],"say":"A leopard's spots form rings called rosettes."}
   ],
   "solution": [
    ["part-zebra","zebra"],
    ["part-tiger","tiger"],
    ["part-giraffe","giraffe"],
    ["part-peacock","peacock"],
    ["part-cheetah","cheetah"],
    ["part-leopard","leopard"]
   ],
   "ways": 1,
   "traps": 0,
   "deadEnds": 0,
   "layout": {
    "order": [
     "part-giraffe",
     "leopard",
     "tiger",
     "part-zebra",
     "part-cheetah",
     "peacock",
     "part-leopard",
     "part-peacock",
     "zebra",
     "giraffe",
     "part-tiger",
     "cheetah"
    ],
    "wide": [4,3],
    "tall": [3,4]
   },
   "done": "Stripes, spots and feathers, all matched."
  },
  {
   "id": "trees-1",
   "chapter": "trees",
   "title": "Leaf and Tree",
   "d": 4,
   "mode": "memory",
   "idea": "Leaves are different shapes. Each one belongs to its own tree.",
   "instr": "Find the tree each leaf grew on.",
   "cards": [
    {"id":"leaf-oak","art":"leaf-oak","face":"picture","label":"Oak leaf"},
    {"id":"tree-oak","art":"tree-oak","face":"picture","label":"Oak tree"},
    {"id":"leaf-pine","art":"leaf-pine","face":"picture","label":"Pine needles"},
    {"id":"tree-pine","art":"tree-pine","face":"picture","label":"Pine tree"},
    {"id":"leaf-ginkgo","art":"leaf-ginkgo","face":"picture","label":"Ginkgo leaf"},
    {"id":"tree-ginkgo","art":"tree-ginkgo","face":"picture","label":"Ginkgo tree"},
    {"id":"leaf-holly","art":"leaf-holly","face":"picture","label":"Holly leaf"},
    {"id":"tree-holly","art":"tree-holly","face":"picture","label":"Holly tree"}
   ],
   "sets": [
    {"cards":["leaf-oak","tree-oak"],"say":"An oak leaf has soft, rounded lobes."},
    {"cards":["leaf-pine","tree-pine"],"say":"A Scots pine's leaves are needles that grow in pairs."},
    {"cards":["leaf-ginkgo","tree-ginkgo"],"say":"A ginkgo leaf is shaped like a little fan."},
    {"cards":["leaf-holly","tree-holly"],"say":"Holly leaves are shiny and spiky."}
   ],
   "solution": [["leaf-oak","tree-oak"],["leaf-pine","tree-pine"],["leaf-ginkgo","tree-ginkgo"],["leaf-holly","tree-holly"]],
   "ways": 1,
   "traps": 0,
   "deadEnds": 0,
   "layout": {
    "order": ["tree-ginkgo","tree-pine","leaf-holly","leaf-oak","leaf-pine","leaf-ginkgo","tree-oak","tree-holly"],
    "wide": [4,2],
    "tall": [2,4]
   },
   "done": "Every leaf is back on its own tree."
  },
  {
   "id": "trees-2",
   "chapter": "trees",
   "title": "Keepers and Droppers",
   "d": 5,
   "mode": "memory",
   "idea": "Trees pair by what they do in winter. There are many right answers.",
   "instr": "Pair two trees that act the same in winter.",
   "cards": [
    {"id":"winter-pine","art":"winter-pine","face":"picture","label":"Pine"},
    {"id":"winter-holly","art":"winter-holly","face":"picture","label":"Holly"},
    {"id":"winter-yew","art":"winter-yew","face":"picture","label":"Yew"},
    {"id":"winter-spruce","art":"winter-spruce","face":"picture","label":"Spruce"},
    {"id":"winter-ginkgo","art":"winter-ginkgo","face":"picture","label":"Ginkgo"},
    {"id":"winter-larch","art":"winter-larch","face":"picture","label":"Larch"},
    {"id":"winter-birch","art":"winter-birch","face":"picture","label":"Birch"},
    {"id":"winter-sycamore","art":"winter-sycamore","face":"picture","label":"Sycamore"}
   ],
   "cliques": [
    {
     "cards": ["winter-pine","winter-holly","winter-yew","winter-spruce"],
     "say": "{a} and {b} are evergreen. They keep leaves all winter."
    },
    {
     "cards": ["winter-ginkgo","winter-larch","winter-birch","winter-sycamore"],
     "say": "{a} and {b} are deciduous. They drop their leaves in autumn."
    }
   ],
   "solution": [
    ["winter-pine","winter-holly"],
    ["winter-yew","winter-spruce"],
    ["winter-ginkgo","winter-larch"],
    ["winter-birch","winter-sycamore"]
   ],
   "ways": 9,
   "traps": 0,
   "deadEnds": 0,
   "noAdjacency": true,
   "layout": {
    "order": [
     "winter-birch",
     "winter-spruce",
     "winter-larch",
     "winter-yew",
     "winter-ginkgo",
     "winter-sycamore",
     "winter-pine",
     "winter-holly"
    ],
    "wide": [4,2],
    "tall": [2,4]
   },
   "done": "Even the larch, a cone tree, drops its needles."
  },
  {
   "id": "trees-3",
   "chapter": "trees",
   "title": "Three of a Kind",
   "d": 7,
   "mode": "memory",
   "idea": "Some families have three members: a leaf, a seed and a tree.",
   "instr": "Find a leaf, a seed and the tree they belong to.",
   "cards": [
    {"id":"leaf-oak","art":"leaf-oak","face":"picture","label":"Oak leaf"},
    {"id":"acorn","art":"acorn","face":"picture","label":"Acorn"},
    {"id":"tree-oak","art":"tree-oak","face":"picture","label":"Oak tree"},
    {"id":"leaf-sycamore","art":"leaf-sycamore","face":"picture","label":"Sycamore leaf"},
    {"id":"key-sycamore","art":"key-sycamore","face":"picture","label":"Sycamore seed"},
    {"id":"tree-sycamore","art":"tree-sycamore","face":"picture","label":"Sycamore tree"},
    {"id":"leaf-pine","art":"leaf-pine","face":"picture","label":"Pine needles"},
    {"id":"cone-pine","art":"cone-pine","face":"picture","label":"Pine cone"},
    {"id":"tree-pine","art":"tree-pine","face":"picture","label":"Pine tree"}
   ],
   "sets": [
    {
     "cards": ["leaf-oak","acorn","tree-oak"],
     "pairSay": "{a} and {b} belong to the same tree.",
     "say": "The oak leaf, the acorn and the tree are all one oak."
    },
    {
     "cards": ["leaf-sycamore","key-sycamore","tree-sycamore"],
     "pairSay": "{a} and {b} belong to the same tree.",
     "say": "A sycamore seed has a wing, and spins down like a helicopter."
    },
    {
     "cards": ["leaf-pine","cone-pine","tree-pine"],
     "pairSay": "{a} and {b} belong to the same tree.",
     "say": "A pine cone holds the seeds between its scales."
    }
   ],
   "solution": [
    ["leaf-oak","acorn","tree-oak"],
    ["leaf-sycamore","key-sycamore","tree-sycamore"],
    ["leaf-pine","cone-pine","tree-pine"]
   ],
   "ways": 1,
   "traps": 0,
   "deadEnds": 0,
   "layout": {
    "order": ["acorn","tree-pine","leaf-oak","cone-pine","key-sycamore","leaf-pine","leaf-sycamore","tree-oak","tree-sycamore"],
    "wide": [3,3],
    "tall": [3,3]
   },
   "done": "Three families, each with a leaf, a seed and a tree."
  },
  {
   "id": "change-1",
   "chapter": "change",
   "title": "Whose Egg?",
   "d": 6,
   "mode": "memory",
   "idea": "The colour and speckles of an egg say which bird laid it.",
   "instr": "Find the bird that laid each egg.",
   "cards": [
    {"id":"egg-thrush","art":"egg-thrush","face":"picture","label":"Song thrush egg"},
    {"id":"thrush","art":"thrush","face":"picture","label":"Song thrush"},
    {"id":"egg-blackbird","art":"egg-blackbird","face":"picture","label":"Blackbird egg"},
    {"id":"blackbird","art":"blackbird","face":"picture","label":"Blackbird"},
    {"id":"egg-robin","art":"egg-robin","face":"picture","label":"Robin egg"},
    {"id":"robin","art":"robin","face":"picture","label":"Robin"},
    {"id":"egg-owl","art":"egg-owl","face":"picture","label":"Barn owl egg"},
    {"id":"owl","art":"owl","face":"picture","label":"Barn owl"}
   ],
   "sets": [
    {"cards":["egg-thrush","thrush"],"say":"A song thrush lays bright blue eggs with black spots."},
    {"cards":["egg-blackbird","blackbird"],"say":"Blackbird eggs are blue-green with soft brown freckles."},
    {"cards":["egg-robin","robin"],"say":"A European robin's eggs are white with red-brown speckles."},
    {"cards":["egg-owl","owl"],"say":"Barn owl eggs are plain white."}
   ],
   "solution": [["egg-thrush","thrush"],["egg-blackbird","blackbird"],["egg-robin","robin"],["egg-owl","owl"]],
   "ways": 1,
   "traps": 0,
   "deadEnds": 0,
   "layout": {
    "order": ["robin","owl","blackbird","egg-robin","egg-thrush","egg-blackbird","egg-owl","thrush"],
    "wide": [4,2],
    "tall": [2,4]
   },
   "done": "Four nests, four different eggs."
  },
  {
   "id": "change-2",
   "chapter": "change",
   "title": "Three Stages",
   "d": 7,
   "mode": "memory",
   "idea": "Some animals change shape. Put the stages in order.",
   "instr": "Find the three stages. Then put them in order.",
   "cards": [
    {"id":"monarch-cat","art":"monarch-cat","face":"picture","label":"Monarch caterpillar"},
    {"id":"chrysalis","art":"chrysalis","face":"picture","label":"Chrysalis"},
    {"id":"monarch","art":"monarch","face":"picture","label":"Monarch butterfly"},
    {"id":"silkworm","art":"silkworm","face":"picture","label":"Silk moth caterpillar"},
    {"id":"cocoon","art":"cocoon","face":"picture","label":"Cocoon"},
    {"id":"silkmoth","art":"silkmoth","face":"picture","label":"Silk moth"},
    {"id":"tadpole","art":"tadpole","face":"picture","label":"Tadpole"},
    {"id":"froglet","art":"froglet","face":"picture","label":"Froglet"},
    {"id":"frog","art":"frog","face":"picture","label":"Frog"}
   ],
   "sets": [
    {
     "cards": ["monarch-cat","chrysalis","monarch"],
     "order": ["monarch-cat","chrysalis","monarch"],
     "pairSay": "{a} and {b} are stages of one animal.",
     "say": "A caterpillar becomes a chrysalis, then a butterfly with wings."
    },
    {
     "cards": ["silkworm","cocoon","silkmoth"],
     "order": ["silkworm","cocoon","silkmoth"],
     "pairSay": "{a} and {b} are stages of one animal.",
     "say": "A silk moth caterpillar spins a cocoon, then becomes a moth."
    },
    {
     "cards": ["tadpole","froglet","frog"],
     "order": ["tadpole","froglet","frog"],
     "pairSay": "{a} and {b} are stages of one animal.",
     "say": "A tadpole grows legs, loses its tail and becomes a frog."
    }
   ],
   "solution": [["monarch-cat","chrysalis","monarch"],["silkworm","cocoon","silkmoth"],["tadpole","froglet","frog"]],
   "ways": 1,
   "traps": 0,
   "deadEnds": 0,
   "layout": {
    "order": ["frog","monarch","tadpole","monarch-cat","cocoon","chrysalis","silkmoth","froglet","silkworm"],
    "wide": [3,3],
    "tall": [3,3]
   },
   "done": "Butterflies make a chrysalis. Many moths spin a cocoon."
  },
  {
   "id": "change-3",
   "chapter": "change",
   "title": "Round the Hedge",
   "d": 7,
   "mode": "open",
   "idea": "Each card fits two neighbours. Pick one, and the rest follows.",
   "instr": "Each card fits two others. Pair them all.",
   "cards": [
    {"id":"hawthorn","art":"hawthorn","face":"picture","label":"Hawthorn"},
    {"id":"haw","art":"haw","face":"picture","label":"Haw"},
    {"id":"blackbird","art":"blackbird","face":"picture","label":"Blackbird"},
    {"id":"worm","art":"worm","face":"picture","label":"Worm"},
    {"id":"soil","art":"soil","face":"picture","label":"Soil"},
    {"id":"leaf-hawthorn","art":"leaf-hawthorn","face":"picture","label":"Hawthorn leaf"}
   ],
   "sets": [
    {"cards":["hawthorn","haw"],"say":"Hawthorn berries are called haws."},
    {"cards":["haw","blackbird"],"say":"Blackbirds eat haws in autumn."},
    {"cards":["blackbird","worm"],"say":"Blackbirds pull worms from the ground."},
    {"cards":["worm","soil"],"say":"Worms mix and enrich the soil."},
    {"cards":["soil","leaf-hawthorn"],"say":"Fallen leaves slowly turn into soil."},
    {"cards":["leaf-hawthorn","hawthorn"],"say":"A hawthorn drops its leaves each autumn."}
   ],
   "solution": [["hawthorn","haw"],["blackbird","worm"],["soil","leaf-hawthorn"]],
   "ways": 2,
   "traps": 0,
   "deadEnds": 3,
   "noAdjacency": true,
   "layout": {"order":["worm","hawthorn","haw","blackbird","soil","leaf-hawthorn"],"wide":[3,2],"tall":[2,3]},
   "ring": true,
   "done": "There is a second way round, too."
  },
  {
   "id": "last-1",
   "chapter": "last",
   "title": "No Label",
   "d": 8,
   "mode": "memory",
   "idea": "Work out the rule yourself. Each pair has its own.",
   "instr": "The label is lost. Work out what goes with what.",
   "cards": [
    {"id":"fox","art":"fox","face":"picture","label":"Fox"},
    {"id":"track-fox","art":"track-fox","face":"picture","label":"Fox track"},
    {"id":"badger","art":"badger","face":"picture","label":"Badger"},
    {"id":"track-badger","art":"track-badger","face":"picture","label":"Badger track"},
    {"id":"leaf-oak","art":"leaf-oak","face":"picture","label":"Oak leaf"},
    {"id":"tree-oak","art":"tree-oak","face":"picture","label":"Oak tree"},
    {"id":"leaf-holly","art":"leaf-holly","face":"picture","label":"Holly leaf"},
    {"id":"tree-holly","art":"tree-holly","face":"picture","label":"Holly tree"},
    {"id":"egg-robin","art":"egg-robin","face":"picture","label":"Robin egg"},
    {"id":"robin","art":"robin","face":"picture","label":"Robin"},
    {"id":"egg-owl","art":"egg-owl","face":"picture","label":"Barn owl egg"},
    {"id":"owl","art":"owl","face":"picture","label":"Barn owl"}
   ],
   "sets": [
    {"cards":["fox","track-fox"],"say":"A fox's print is neat, with four toes."},
    {"cards":["badger","track-badger"],"say":"A badger's print has five toes and long claws."},
    {"cards":["leaf-oak","tree-oak"],"say":"An oak leaf has soft, rounded lobes."},
    {"cards":["leaf-holly","tree-holly"],"say":"Holly leaves are shiny and spiky."},
    {"cards":["egg-robin","robin"],"say":"A European robin's eggs are white with red-brown speckles."},
    {"cards":["egg-owl","owl"],"say":"Barn owl eggs are plain white."}
   ],
   "solution": [
    ["fox","track-fox"],
    ["badger","track-badger"],
    ["leaf-oak","tree-oak"],
    ["leaf-holly","tree-holly"],
    ["egg-robin","robin"],
    ["egg-owl","owl"]
   ],
   "ways": 1,
   "traps": 0,
   "deadEnds": 0,
   "layout": {
    "order": [
     "leaf-oak",
     "leaf-holly",
     "owl",
     "fox",
     "robin",
     "tree-oak",
     "track-badger",
     "egg-owl",
     "badger",
     "tree-holly",
     "track-fox",
     "egg-robin"
    ],
    "wide": [4,3],
    "tall": [3,4]
   },
   "done": "You found three rules, with no label."
  },
  {
   "id": "last-2",
   "chapter": "last",
   "title": "Many Legs",
   "d": 8,
   "mode": "open",
   "idea": "Count the legs. Each animal also has a big family name.",
   "instr": "Match each animal with its legs and its family.",
   "cards": [
    {"id":"bee","art":"bee","face":"picture","label":"Bee"},
    {"id":"n6","art":null,"face":"number","label":"Six"},
    {"id":"w-insect","art":null,"face":"word","label":"insect"},
    {"id":"spider","art":"spider","face":"picture","label":"Spider"},
    {"id":"n8","art":null,"face":"number","label":"Eight"},
    {"id":"w-arachnid","art":null,"face":"word","label":"arachnid"},
    {"id":"robin","art":"robin","face":"picture","label":"Robin"},
    {"id":"n2","art":null,"face":"number","label":"Two"},
    {"id":"w-bird","art":null,"face":"word","label":"bird"},
    {"id":"cat","art":"cat","face":"picture","label":"Cat"},
    {"id":"n4","art":null,"face":"number","label":"Four"},
    {"id":"w-mammal","art":null,"face":"word","label":"mammal"},
    {"id":"crab","art":"crab","face":"picture","label":"Crab"},
    {"id":"n10","art":null,"face":"number","label":"Ten"},
    {"id":"w-crustacean","art":null,"face":"word","label":"crustacean"}
   ],
   "sets": [
    {
     "cards": ["bee","n6","w-insect"],
     "pairSay": "{a} and {b} fit together by legs and family.",
     "say": "A bee is an insect. It has six legs."
    },
    {
     "cards": ["spider","n8","w-arachnid"],
     "pairSay": "{a} and {b} fit together by legs and family.",
     "say": "A spider is an arachnid. It has eight legs."
    },
    {
     "cards": ["robin","n2","w-bird"],
     "pairSay": "{a} and {b} fit together by legs and family.",
     "say": "A robin is a bird. It has two legs."
    },
    {
     "cards": ["cat","n4","w-mammal"],
     "pairSay": "{a} and {b} fit together by legs and family.",
     "say": "A cat is a mammal. It has four legs."
    },
    {
     "cards": ["crab","n10","w-crustacean"],
     "pairSay": "{a} and {b} fit together by legs and family.",
     "say": "A crab is a crustacean. It has ten limbs, two are claws."
    }
   ],
   "solution": [
    ["bee","n6","w-insect"],
    ["spider","n8","w-arachnid"],
    ["robin","n2","w-bird"],
    ["cat","n4","w-mammal"],
    ["crab","n10","w-crustacean"]
   ],
   "ways": 1,
   "traps": 0,
   "deadEnds": 0,
   "layout": {
    "order": [
     "robin",
     "crab",
     "spider",
     "n10",
     "n2",
     "w-mammal",
     "w-insect",
     "cat",
     "bee",
     "n8",
     "n6",
     "w-arachnid",
     "w-bird",
     "w-crustacean",
     "n4"
    ],
    "wide": [5,3],
    "tall": [3,5]
   },
   "done": "Legs, and the families that share them."
  },
  {
   "id": "last-3",
   "chapter": "last",
   "title": "Round the Pond",
   "d": 9,
   "mode": "open",
   "idea": "One pair looks right but leaves a card alone. Take it apart and try again.",
   "instr": "Each card fits two others. Pair every card.",
   "cards": [
    {"id":"pondweed","art":"pondweed","face":"picture","label":"Pondweed"},
    {"id":"tadpole","art":"tadpole","face":"picture","label":"Tadpole"},
    {"id":"frog","art":"frog","face":"picture","label":"Frog"},
    {"id":"heron","art":"heron","face":"picture","label":"Heron"},
    {"id":"stickleback","art":"stickleback","face":"picture","label":"Stickleback"},
    {"id":"dragonfly","art":"dragonfly","face":"picture","label":"Dragonfly nymph"}
   ],
   "sets": [
    {"cards":["pondweed","tadpole"],"say":"Tadpoles nibble pondweed."},
    {"cards":["tadpole","frog"],"say":"A tadpole grows into a frog."},
    {"cards":["frog","heron"],"say":"A heron stands still and waits for a frog."},
    {"cards":["heron","stickleback"],"say":"A heron also spears small fish, like sticklebacks."},
    {"cards":["stickleback","dragonfly"],"say":"A dragonfly nymph can catch a young stickleback."},
    {"cards":["dragonfly","pondweed"],"say":"A dragonfly nymph climbs a stem to become a dragonfly."},
    {"cards":["dragonfly","tadpole"],"say":"A dragonfly nymph also eats tadpoles."}
   ],
   "solution": [["pondweed","tadpole"],["frog","heron"],["stickleback","dragonfly"]],
   "ways": 2,
   "traps": 1,
   "deadEnds": 6,
   "noAdjacency": true,
   "layout": {"order":["stickleback","tadpole","frog","dragonfly","pondweed","heron"],"wide":[3,2],"tall":[2,3]},
   "ring": true,
   "done": "The pond holds together, one link at a time."
  },
  {
   "id": "last-4",
   "chapter": "last",
   "title": "The Great Ring",
   "d": 10,
   "mode": "open",
   "idea": "Two rings, two bridges. Some pairs only work together.",
   "instr": "Two rings and two bridges. Pair every card.",
   "cards": [
    {"id":"hawthorn","art":"hawthorn","face":"picture","label":"Hawthorn"},
    {"id":"haw","art":"haw","face":"picture","label":"Haw"},
    {"id":"blackbird","art":"blackbird","face":"picture","label":"Blackbird"},
    {"id":"worm","art":"worm","face":"picture","label":"Worm"},
    {"id":"soil","art":"soil","face":"picture","label":"Soil"},
    {"id":"leaf-hawthorn","art":"leaf-hawthorn","face":"picture","label":"Hawthorn leaf"},
    {"id":"pondweed","art":"pondweed","face":"picture","label":"Pondweed"},
    {"id":"tadpole","art":"tadpole","face":"picture","label":"Tadpole"},
    {"id":"frog","art":"frog","face":"picture","label":"Frog"},
    {"id":"heron","art":"heron","face":"picture","label":"Heron"},
    {"id":"stickleback","art":"stickleback","face":"picture","label":"Stickleback"},
    {"id":"dragonfly","art":"dragonfly","face":"picture","label":"Dragonfly nymph"}
   ],
   "sets": [
    {"cards":["hawthorn","haw"],"say":"Hawthorn berries are called haws."},
    {"cards":["haw","blackbird"],"say":"Blackbirds eat haws in autumn."},
    {"cards":["blackbird","worm"],"say":"Blackbirds pull worms from the ground."},
    {"cards":["worm","soil"],"say":"Worms mix and enrich the soil."},
    {"cards":["soil","leaf-hawthorn"],"say":"Fallen leaves slowly turn into soil."},
    {"cards":["leaf-hawthorn","hawthorn"],"say":"A hawthorn drops its leaves each autumn."},
    {"cards":["pondweed","tadpole"],"say":"Tadpoles nibble pondweed."},
    {"cards":["tadpole","frog"],"say":"A tadpole grows into a frog."},
    {"cards":["frog","heron"],"say":"A heron stands still and waits for a frog."},
    {"cards":["heron","stickleback"],"say":"A heron also spears small fish, like sticklebacks."},
    {"cards":["stickleback","dragonfly"],"say":"A dragonfly nymph can catch a young stickleback."},
    {"cards":["dragonfly","pondweed"],"say":"A dragonfly nymph climbs a stem to become a dragonfly."},
    {"cards":["dragonfly","tadpole"],"say":"A dragonfly nymph also eats tadpoles."},
    {"cards":["frog","worm"],"say":"Frogs gobble worms in damp grass."},
    {"cards":["pondweed","soil"],"say":"Pondweed roots in the soil at the bottom."}
   ],
   "solution": [
    ["hawthorn","haw"],
    ["blackbird","worm"],
    ["soil","leaf-hawthorn"],
    ["pondweed","tadpole"],
    ["frog","heron"],
    ["stickleback","dragonfly"]
   ],
   "ways": 5,
   "traps": 0,
   "deadEnds": 234,
   "noAdjacency": true,
   "layout": {
    "order": [
     "haw",
     "tadpole",
     "hawthorn",
     "dragonfly",
     "frog",
     "heron",
     "soil",
     "pondweed",
     "blackbird",
     "stickleback",
     "worm",
     "leaf-hawthorn"
    ],
    "wide": [4,3],
    "tall": [3,4]
   },
   "ring": true,
   "done": "Hedge and pond, joined in one ring."
  }
 ]
}
```

### 4.5 Verification

`scripts/verify-puzzles.mjs` (committed with this document) reads the three data blocks above and checks:

- at least 12 puzzles in at least 4 chapters; difficulty 1 to 10 and never falling inside a chapter;
- every card has a known view, a label of at most three words, and is in at least one allowed set;
- the stored `solution` is an exact cover by allowed sets, ordered sets in stage order;
- `ways`, `traps` and `deadEnds` match an exhaustive search (exact cover for the ways, a walk over every partial board for the dead ends);
- layout: `order` is a permutation, the `wide` and `tall` grids multiply to the card count and have the right shape, no stored pair touches in the stated grids;
- card width at 1024x768, 1366x1024, 768x1024, 744x1133 and 390x844 meets the minimum (100, 100, 110, 110, 64 px) using the chrome constants in section 3.1;
- every line of the story block and every `instr`, `done` and expanded `say` is at most 12 words, has no ellipsis or emoji, and is spoken by a valid `SPEAKERS` id.

Output of `node scripts/verify-puzzles.mjs` on this document (card px is the card width at 1024x768 / 768x1024 / 390x844):

```
little-1  d1  open   cards 4  sets 2  ways 1  traps 0 deadEnds 0    card px 1024x768 178 / 768x1024 190 / 390x844 175
little-2  d2  memory cards 6  sets 3  ways 1  traps 0 deadEnds 0    card px 1024x768 178 / 768x1024 190 / 390x844 124
little-3  d3  memory cards 8  sets 4  ways 1  traps 0 deadEnds 0    card px 1024x768 137 / 768x1024 163 / 390x844 91
close-1   d3  memory cards 8  sets 4  ways 1  traps 0 deadEnds 0    card px 1024x768 137 / 768x1024 163 / 390x844 91
close-2   d5  memory cards 10 sets 5  ways 1  traps 0 deadEnds 0    card px 1024x768 106 / 768x1024 127 / 390x844 72
close-3   d6  memory cards 12 sets 6  ways 1  traps 0 deadEnds 0    card px 1024x768 115 / 768x1024 156 / 390x844 91
trees-1   d4  memory cards 8  sets 4  ways 1  traps 0 deadEnds 0    card px 1024x768 137 / 768x1024 163 / 390x844 91
trees-2   d5  memory cards 8  sets 12 ways 9  traps 0 deadEnds 0    card px 1024x768 137 / 768x1024 163 / 390x844 91
trees-3   d7  memory cards 9  sets 3  ways 1  traps 0 deadEnds 0    card px 1024x768 115 / 768x1024 156 / 390x844 114
change-1  d6  memory cards 8  sets 4  ways 1  traps 0 deadEnds 0    card px 1024x768 137 / 768x1024 163 / 390x844 91
change-2  d7  memory cards 9  sets 3  ways 1  traps 0 deadEnds 0    card px 1024x768 115 / 768x1024 156 / 390x844 114
change-3  d7  open   cards 6  sets 6  ways 2  traps 0 deadEnds 3    card px 1024x768 178 / 768x1024 190 / 390x844 124
last-1    d8  memory cards 12 sets 6  ways 1  traps 0 deadEnds 0    card px 1024x768 115 / 768x1024 156 / 390x844 91
last-2    d8  open   cards 15 sets 5  ways 1  traps 0 deadEnds 0    card px 1024x768 106 / 768x1024 127 / 390x844 72
last-3    d9  open   cards 6  sets 7  ways 2  traps 1 deadEnds 6    card px 1024x768 178 / 768x1024 190 / 390x844 124
last-4    d10 open   cards 12 sets 15 ways 5  traps 0 deadEnds 234  card px 1024x768 115 / 768x1024 156 / 390x844 91
16 puzzles, 5 chapters, 262 lines checked
OK
```

The same module becomes `test/puzzles.test.js` once `data/*.json` exist (section 9): load the three JSON files, call `verify`, assert no errors.

## 5. What she builds, how it is kept and visited, free play

### 5.1 What she builds

The **cabinet** and everything in it. Nothing is a score. Everything is a thing she did, shown as the thing.

| Thing | Made by | Looks like | Kept as |
|---|---|---|---|
| A mounted sheet | solving a puzzle | a small velvet board with her pairs and groups laid out as she found them, threads in the ribbon colour, brass corners | `puzzles[id].found`: the groups she mounted (a list of card-id lists), exactly as she built them, for multi-answer puzzles too |
| An open drawer | finishing all its puzzles | the drawer front slides out 28 px and warm light spills from it (14 px when started but not finished, shut when untouched) | derived from `puzzles` |
| A visitor at home | the Return | a tiny living animal in the garden window of the Cabinet, with idle motion (section 6.6) | `returns[chapterId] = { home }` |
| A journal spread | any puzzle or Return done | the species she met, engraved and tinted with name and Latin name, and the visitor's portrait with where it went | derived from `puzzles` and `returns` |
| Audrey's Drawer | making and saving a board at the Sorting Table | a small drawer front with an engraved stamp and a ribbon colour | `mine[]` |

### 5.2 The Cabinet (the place she visits)

Her home base between puzzles. Composition in section 6.5. What it does:

- Six drawer fronts: five ribbons and orange (the Sorting Table). All of them respond to a tap. A drawer she has not touched is shut; one she started is ajar; one she finished is open with light. Wick sits on top of the drawer with the lowest-numbered unfinished puzzle (a suggestion, never a lock). If all five are finished he is asleep on the desk.
- The **garden window** shows each returned visitor alive. Tapping a visitor makes it do a small thing and the narrator says its name ("A hedgehog."). No other function.
- The **desk** has the **Field Journal** (a book, 100 px) and the **brass lamp**. The sound toggle (a bell) and voice toggle (a mouth) sit on the desk's right edge, each 72 px with label plates SOUND and VOICE.
- Top bar: Home (72) and Back-to-title (72). Together toggle (Audrey and Mia portraits) lives on the desk as well, 84 px, label TOGETHER.

### 5.3 The drawer scene (also the resting scene)

Opens when a drawer is tapped. First time only: the chapter intro (its `intro` lines over the chapter's own scene, tap anywhere to move on, skip button at the corner, 72 px). Then:

- The drawer interior from above in the chapter's light. The puzzles lie in it as **sheets**: three or four (drawer 5 has four). Untouched: a closed card folder with a brass clasp and the title on a plate, with a card back peeking out. Solved: the velvet sheet with her mounted pairs in miniature (cards about 64 px wide, tinted). One sheet is slightly raised and lit when it is the next suggested puzzle (no lock; every sheet is tappable).
- The **jar** (the visitor): a glass specimen dish with the creature in it, on the drawer's right. It lights softly when the drawer's puzzles are all done. Tap it to start the Return. Once returned, the dish is empty with a small leaf in it and a pencil label "returned to <home>".
- Tapping a solved sheet lifts it into a **viewer** (cards at 1.6x, each tappable: name, then its fact line) with PLAY AGAIN (84, a reshuffled replay) and CLOSE (72). Play again keeps the old arrangement on the sheet while she plays; when she solves it again, `found` becomes the new arrangement (the latest way).
- Bottom buttons, equal in size and weight (84 px discs with label plates): **STAY** (an eye; fills the screen with the viewer-style exhibit of the whole drawer), **NEXT DRAWER** (an arrow in a drawer), **TABLE** (the Sorting Table). Back and Home as usual.
- When the last item of the drawer is first completed the `rest` lines play (narrator then Audrey) and, in the third chapter finished in one sitting, the `pause` line follows once.

### 5.4 The Field Journal

A bound book with a brown cloth cover, brass corners and a ribbon bookmark. It is a scene, not a menu.

- Landscape: a double-page spread. Portrait and phone: one page with a ribbon tab at the top edge; arrows below. A page only ever holds the plates that fit it at a readable size (about six on a landscape page and the phone, up to twelve in portrait); a drawer with more has a second run of plates, marked "1 of 2", and PREV and NEXT turn through the runs. Nothing on a page is cut off (`scripts/play.mjs` checks this).
- Six spreads: one per drawer, then **Audrey's Drawer**. Each drawer spread: left page, **Specimens**: the species she has mounted in that drawer, each a small engraved, tinted drawing (at least 96 px wide, up to 12), common name in Andika Bold 18 px and Latin name in Andika 16 px beneath. Tapping one speaks its common name and the fact line of the pair or group she mounted it in. Right page: the **visitor**: its portrait (the character art, 200 px), "Returned to the <home>" in a pencil hand (Goudy), and the chapter's `settled` line. If the visitor is not yet returned: the page holds the pencil frame and the system line `journalEmpty`.
- A drawer with no puzzles done yet shows blank ruled pages with the drawer's name and ribbon, and the same line. Nothing is greyed or counted.
- The spread for the last drawer has a **Read the Keeper's note** button (84) once the ending has played.
- Page turn: the leaf rotates on Y over 500 ms; as on `flip.js` cards, one face is shown at a time (swap the content at 90 degrees) because old iPads drop `backface-visibility` children. Reduced motion: cross-fade.

### 5.5 Free play: the Sorting Table (orange drawer)

Available from the first minute (a title button and the sixth drawer). It is the maker mode: she builds her own memory drawer out of true pairs and saves it.

**Specimens available.** Every specimen that appears in any puzzle: `key = art` for pictures, `face:label` for words and numbers. About 100 cards in all, grouped by the drawer where each first appears. There is no unlocking; seeing a specimen on the shelf teases nothing because all are present.
**Pairs she can make** (the `pairFacts` table, built at start from the puzzle data): every 2-set, every clique pair, every ring edge, and every two cards inside a triple (using its `pairSay`). When two specimens are laid together and the pair is in the table the thread tightens and the fact line is spoken; otherwise the thread hangs slack and the line `tableUnknown` is spoken. No other judgement.

**Screen** (composition in section 6.5, Sorting Table):

- Centre: the **table**, a green baize top with six pair spots in a 3x2 grid (landscape) or 2x3 (portrait, phone). Each pair spot is two card recesses with a thread groove between, on a numbered plate (cards are 85 to 93 px wide in landscape now that Audrey has a 176 px column of her own, 78 in portrait, 56 to 64 on the phone).
- Bottom: the **specimen shelf**: six cards at a time in a mahogany rack, drawer tabs (five ribbons, 72 px each with the drawer number) and page arrows (72) to move through the specimens of a drawer; at most five pages. Cards on the shelf are face up.
- **Placing**: drag a specimen to a recess, or tap a specimen then tap a recess. Tap a placed card to return it to the shelf. Drag one placed card onto another recess to move it. Two filled recesses are a pair and are judged at once.
- **PLAY** (84): enabled once at least two true pairs are on the table (up to six). It makes a memory puzzle: the cards of her pairs, dealt with `gentleOrder`, `mode: memory`, allowed sets all `pairFacts` pairs among those cards, survey then play as in a drawer, and plays with the same rules, hints and Together. When it is solved she is returned to the table.
- **SAVE** (84): saves the board as one of **Audrey's drawers**: she chooses one of eight engraved stamps (moth, shell, leaf, feather, key, acorn, bee, snail) and one of six ribbon colours, then taps SAVE. No typing. Up to 12 are kept; a 13th replaces nothing and the button says "FULL" with a small picture of a full cabinet, never an error.
- **My drawers**: a row of small drawer fronts (72 px) above the table. Tap one to load it on the table (and PLAY works at once). Remove by pressing and holding 700 ms (a ring fills; a picture and voice confirm once).
- **UNDO** (72, undoes the last placing, pairing or removal; unlimited), **CLEAR** (72), **TOGETHER** (84), Home, Back.
- The table autosaves her current arrangement (`table.slots`) so she can leave and return.

### 5.6 Visiting

- Home (hub) leaves the game; opening the game later returns to the title and Continue takes her to the Cabinet (or to the puzzle she was in).
- From the Cabinet she can open any drawer at any time, any sheet, the journal, the table, her drawers, the Keeper's note.
- Nothing she has built can be lost by playing: Play again adds; only New game (confirmed once, with a picture of full drawers and one of empty drawers, and the line `newGame`) replaces progress. New game keeps `mine` (her own drawers) and the voice and sound settings; she may delete her drawers one by one.

## 6. Art spec

The world is a naturalist's cabinet of wonders: mahogany and oxblood furniture, brass fittings, green baize, and cream specimen cards carrying fine ink engravings hand-tinted with watercolour. Cream paper appears **only** on specimen cards, captions and journal pages; walls, floors and furniture are never beige. Nothing is an image file: everything is SVG, canvas 2D and CSS drawn in code, generated once and cached.

### 6.1 Palette

| Token | Hex | Used for |
|---|---|---|
| `--mahogany-1` / `-2` / `-3` / `-4` | `#7B3A1F` / `#5E2A17` / `#4A2012` / `#2A1410` | furniture lit, mid, shadow, deepest shadow and page background |
| `--oxblood-1` / `-2` / `-3` | `#8F2230` / `#6E1520` / `#4A0F14` | button enamel, card backs, wallpaper, velvet |
| `--brass-hi` / `-1` / `-2` / `-3` / `-edge` | `#FFF1B4` / `#E2BF63` / `#B8903A` / `#7D5C1F` / `#4A3210` | specular, lit, base, shade, cast edge |
| `--felt-1` / `-2` / `-3` | `#24402E` / `#2E5A40` / `#162A1E` | drawer lining, lit patch, shadow |
| `--card` / `-edge` / `-hi` / `-fox` | `#F1E6C6` / `#BDA878` / `#FBF4DE` / `#B9873C` | specimen paper, edge, highlight, foxing spots (alpha 0.07) |
| `--ink` / `--sepia` | `#241F2B` / `#4A3320` | engraving line; hatching on warm subjects |
| watercolour set | carmine `#B8323F`, vermilion `#D9582B`, ochre `#D29A2E`, sap green `#6B8F3A`, viridian `#2F7A63`, ultramarine `#3A5CA8`, violet `#7A4F9A`, rose madder `#D87A8C`, sepia wash `#8A6A45`, sky `#7CC0DE`, grey wash `#8E94A0`, deep green `#2F6A4A` | tints |
| ribbons | red `#B8323F`, yellow `#D9A92E`, green `#4F8A4A`, blue `#3A68A8`, violet `#7A4F9A`, orange `#D9782B` | drawer 1 to 5 and the Table |
| slack thread | `#8A7A66` | thread that does not fit |
| skin | `#F2D0B1` (from `src/cast.js`) | all people |
| Audrey hair / Mia hair | `#E2BD5F` / `#211B19` (from `CAST`) | |

Chapter light and wall (the room strip and the light on the felt):

| Drawer | Wall | Light | Atmosphere layer |
|---|---|---|---|
| 1 Entrance Hall, morning | oxblood damask with a gold fleur repeat | low beam `#FFE7A8` from the upper right, 35 degrees | 24 dust motes drifting in the beam |
| 2 Long Gallery, rain | bottle-green paint `#1F3B33`, brass picture rail | cool grey-green `#9DB4B0` through tall windows | rain streaks on glass (canvas, 40 drops), a slow drip on the sill |
| 3 Glasshouse Annex, autumn | iron frame and glass, dark teal ironwork `#1E3C3C` | amber `#FFC864`, low, from the left | 14 falling leaves outside the glass in oak and gold tints |
| 4 Nursery, evening | indigo paper `#232B52` with tiny brass sprigs | brass lamp `#FFB45E` pooling on the drawer, window blue `#3A4C7A` | drifting blossom petals at the window, lamp flicker (opacity 0.96 to 1.0) |
| 5 Great Hall, dusk to night | plum-black `#241426`, oxblood curtains | dusk violet `#7A6AA8` fading to moonlight `#D6E0F5` from the skylight plus lamp `#FFC878` | moonbeam, 3 slow fireflies |

### 6.2 Fonts

Two families, three files, all Latin subset, from `@fontsource` (version 5.3.1, checked on npm):

| Role | Package | File | Copy to `public/fonts/` as |
|---|---|---|---|
| display and labels | `@fontsource/goudy-bookletter-1911` | `files/goudy-bookletter-1911-latin-400-normal.woff2` (26.5 kB) | `goudy-bookletter-1911-latin-400-normal.woff2` |
| reading text | `@fontsource/andika` | `files/andika-latin-400-normal.woff2` (19.2 kB) | `andika-latin-400-normal.woff2` |
| reading text, bold | `@fontsource/andika` | `files/andika-latin-700-normal.woff2` (19.5 kB) | `andika-latin-700-normal.woff2` |

```
cd "$(mktemp -d)" && npm pack @fontsource/andika @fontsource/goudy-bookletter-1911 && for f in *.tgz; do mkdir "x-$f" && tar xzf "$f" -C "x-$f"; done
# copy the three woff2 files above, and each package's LICENSE to public/fonts/OFL-andika.txt and OFL-goudy-bookletter-1911.txt
```

- Delete `public/fonts/fredoka-700.woff2` and `public/fonts/OFL.txt`; delete the Fredoka `@font-face` in `src/style.css`; in `public/sw.js` replace the `'/fonts/fredoka-700.woff2'` line in `REQUIRED` with the three new paths (`/fonts/goudy-bookletter-1911-latin-400-normal.woff2`, `/fonts/andika-latin-400-normal.woff2`, `/fonts/andika-latin-700-normal.woff2`). A test checks each `REQUIRED` entry that is a static file exists in `public/` (section 9).
- `@font-face` with `font-display: swap`; `font-synthesis: none` (Goudy has one weight: never fake bold). Add `<link rel="preload" as="font" type="font/woff2" crossorigin>` for Goudy and Andika 400 in `index.html`.
- Sizes: story, captions and instructions Andika Bold **26 px** (24 minimum, never smaller); journal and note body Andika 400 22 px; names under specimens Andika Bold 18 px; every control label Andika Bold uppercase **18 px** (16 px on a phone), `letter-spacing: 0.06em` (the brief keeps the display face for titles and large labels; Goudy is used for the name plates, plaques, scene titles and the cornice); scene titles Goudy 44 to 84 px; the game name on the title plate is cut into the brass (Goudy, 1 line landscape and 2 lines portrait, size chosen so the longest line fills 78 percent of the plate).

### 6.3 Rendering technique, with tested code

I prototyped these recipes in Chrome and WebKit and looked at the result (leaf, track and eggs engraved and tinted on cream cards, mahogany and felt textures, brass discs, label plates, a taut and a slack thread). The code below is the tested reference; keep its structure, tune the numbers by eye.

**Layers of a specimen card** (viewBox `0 0 100 125`, painted back to front):
1. cast shadow (CSS `drop-shadow(0 6px 5px rgba(0,0,0,.55))`);
2. paper: rounded rectangle with a **deckle edge** (`feDisplacementMap` scale 2.2), paper grain (`feTurbulence` 0.85, multiplied), 2 to 4 foxing spots, a hairline plate border;
3. **wash**: the subject's silhouette filled with a watercolour tint, drawn offset by (1.3, 0.9) from the ink, so it is slightly **misregistered**, bleeding past the line (displacement), pooled darker at its edge (erode and blur, subtract), speckled by grain (`wash` filter);
4. **hatching**: a pattern of fine lines at -38 degrees visible only in the shade side (mask gradient light at top left), and a second pattern at +38 degrees only in the deepest shade (cross-hatch);
5. **ink**: keyline stroke 0.9 and interior lines, run through a very small displacement (`ink` filter, scale 1.1) so no line is perfectly smooth.

```html
<svg id="defs" width="0" height="0" style="position:absolute"><defs>
 <filter id="wash" x="-15%" y="-15%" width="130%" height="130%" color-interpolation-filters="sRGB">
  <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="3" seed="4" result="n"/>
  <feDisplacementMap in="SourceGraphic" in2="n" scale="5" xChannelSelector="R" yChannelSelector="G" result="bleed"/>
  <feGaussianBlur in="bleed" stdDeviation="0.5" result="soft"/>
  <feMorphology in="soft" operator="erode" radius="1.4" result="core"/>
  <feGaussianBlur in="core" stdDeviation="2" result="coreBlur"/>
  <feComposite in="soft" in2="coreBlur" operator="arithmetic" k1="0" k2="1.1" k3="-0.5" k4="0" result="pool"/>
  <feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves="2" seed="9" result="g"/>
  <feColorMatrix in="g" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -1.6 1.55" result="gm"/>
  <feComposite in="pool" in2="gm" operator="in"/>
 </filter>
 <filter id="ink" x="-5%" y="-5%" width="110%" height="110%">
  <feTurbulence type="fractalNoise" baseFrequency="0.09" numOctaves="2" seed="2" result="t"/>
  <feDisplacementMap in="SourceGraphic" in2="t" scale="1.1" xChannelSelector="R" yChannelSelector="G"/>
 </filter>
 <filter id="paper" x="0" y="0" width="100%" height="100%">
  <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" seed="3" result="g"/>
  <feColorMatrix in="g" type="matrix" values="0 0 0 0 0.35 0 0 0 0 0.25 0 0 0 0 0.12 0 0 0 0.55 -0.12"/>
  <feComposite in2="SourceGraphic" operator="in"/>
 </filter>
 <filter id="deckle"><feTurbulence type="fractalNoise" baseFrequency="0.4" numOctaves="2" seed="6" result="t"/><feDisplacementMap in="SourceGraphic" in2="t" scale="2.2"/></filter>
 <pattern id="hatchA" width="2.6" height="2.6" patternUnits="userSpaceOnUse" patternTransform="rotate(-38)"><line x1="0" y1="0" x2="0" y2="2.6" stroke="#2a2430" stroke-width="0.4"/></pattern>
 <pattern id="hatchB" width="2.6" height="2.6" patternUnits="userSpaceOnUse" patternTransform="rotate(38)"><line x1="0" y1="0" x2="0" y2="2.6" stroke="#2a2430" stroke-width="0.4"/></pattern>
 <linearGradient id="shadeG" x1="0.15" y1="0.1" x2="0.9" y2="0.95"><stop offset="0.35" stop-color="#000"/><stop offset="0.75" stop-color="#777"/><stop offset="1" stop-color="#fff"/></linearGradient>
 <linearGradient id="shadeG2" x1="0.15" y1="0.1" x2="0.9" y2="0.95"><stop offset="0.65" stop-color="#000"/><stop offset="1" stop-color="#fff"/></linearGradient>
 <mask id="m1" maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="125"><rect width="100" height="125" fill="url(#shadeG)"/></mask>
 <mask id="m2" maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="125"><rect width="100" height="125" fill="url(#shadeG2)"/></mask>
</defs></svg>
```

```js
function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
// ---- wood
function wood(c,seed,w,h){const x=c.getContext('2d');const r=rng(seed);
 const g=x.createLinearGradient(0,0,w,h);g.addColorStop(0,'#7b3a1f');g.addColorStop(.5,'#5e2a17');g.addColorStop(1,'#4a2012');x.fillStyle=g;x.fillRect(0,0,w,h);
 for(let i=0;i<2400;i++){const y0=r()*h, amp=2+r()*14, f=0.003+r()*0.012, ph=r()*6.28, a=0.04+r()*0.14; x.strokeStyle=(r()<.5)?`rgba(20,6,2,${a})`:`rgba(150,80,40,${a*0.7})`; x.lineWidth=0.3+r()*2.2; x.beginPath();
  for(let X=0;X<=w;X+=14){const Y=y0+Math.sin(X*f+ph)*amp+Math.sin(X*f*2.7+ph*2)*amp*0.35; X?x.lineTo(X,Y):x.moveTo(X,Y);} x.stroke();}
 // cathedral figure
 for(let k=0;k<3;k++){const cx=r()*w, cy=r()*h; for(let n=1;n<9;n++){x.strokeStyle=`rgba(25,8,3,${0.07})`;x.lineWidth=1;x.beginPath();x.ellipse(cx,cy,n*28,n*9,0,0,6.28);x.stroke();}}
 const v=x.createRadialGradient(w*.45,h*.4,h*.2,w*.5,h*.5,w*.7);v.addColorStop(0,'rgba(255,190,120,0.10)');v.addColorStop(1,'rgba(0,0,0,0.45)');x.fillStyle=v;x.fillRect(0,0,w,h);
}
function felt(c,seed,w,h){const x=c.getContext('2d');const r=rng(seed);x.fillStyle='#24402E';x.fillRect(0,0,w,h);
 const id=x.getImageData(0,0,w,h);for(let i=0;i<id.data.length;i+=4){const n=(r()-.5)*26;id.data[i]+=n*.6;id.data[i+1]+=n;id.data[i+2]+=n*.6}x.putImageData(id,0,0);
 for(let i=0;i<1800;i++){x.strokeStyle=`rgba(${r()<.5?'255,255,230':'0,0,0'},.05)`;x.beginPath();const px=r()*w,py=r()*h;x.moveTo(px,py);x.lineTo(px+(r()-.5)*7,py+(r()-.5)*7);x.stroke();}
 const l=x.createRadialGradient(w*.35,h*.25,10,w*.5,h*.5,w*.7);l.addColorStop(0,'rgba(255,225,150,.22)');l.addColorStop(1,'rgba(0,0,0,.45)');x.fillStyle=l;x.fillRect(0,0,w,h);
 // slots
 for(let i=0;i<3;i++){const sx=30+i*190,sy=40;x.fillStyle='rgba(0,0,0,.35)';x.fillRect(sx,sy,160,200);x.strokeStyle='rgba(255,255,255,.06)';x.strokeRect(sx+.5,sy+.5,160,200)}
}
```

```js
function card(svgBody,left,top,w=160){const h=w*1.25;const d=document.createElement('div');d.className='abs';d.style.cssText=`left:${left}px;top:${top}px;width:${w}px;height:${h}px;filter:drop-shadow(0 6px 5px rgba(0,0,0,.55))`;
 d.innerHTML=`<svg viewBox="0 0 100 125" width="${w}" height="${h}">
 <g filter="url(#deckle)"><rect x="1" y="1" width="98" height="123" rx="3.5" fill="#F1E6C6"/></g>
 <rect x="1" y="1" width="98" height="123" rx="3.5" fill="#F1E6C6" filter="url(#paper)"/>
 <rect x="1" y="1" width="98" height="123" rx="3.5" fill="none" stroke="#bda878" stroke-width=".6"/>
 <rect x="6" y="6" width="88" height="94" fill="none" stroke="${INK}" stroke-width=".35" opacity=".6"/>
 <circle cx="20" cy="30" r="9" fill="#b9873c" opacity=".07"/><circle cx="76" cy="84" r="6" fill="#b9873c" opacity=".08"/>
 ${svgBody}
 </svg>`;document.getElementById('cards').appendChild(d);return d}
function engrave(shape,fill,opts={}){ const over=opts.over||''; // shape: path d ; returns layers
 const id='s'+Math.random().toString(36).slice(2,7);
 return `<defs><clipPath id="c${id}"><path d="${shape}"/></clipPath></defs>
  <g transform="translate(1.3 .9)"><path d="${shape}" fill="${fill}" opacity=".78" filter="url(#wash)"/></g>
  <g clip-path="url(#c${id})"><rect width="100" height="125" fill="url(#hatchA)" mask="url(#m1)" opacity=".85"/><rect width="100" height="125" fill="url(#hatchB)" mask="url(#m2)" opacity=".8"/></g>
  ${over?`<g clip-path="url(#c${id})">${over}</g>`:''}
  <g filter="url(#ink)"><path d="${shape}" fill="none" stroke="${INK}" stroke-width=".9" stroke-linejoin="round"/>${opts.lines||''}</g>`}
```

**Performance rule (binding):** SVG filters are expensive on an iPad. Never leave filtered SVG in the live DOM for a visible card. `renderSpecimen(view, cssWidth)` builds the SVG, loads it as an `Image` from a Blob URL, `await img.decode()`, draws it into a `<canvas>` of `cssWidth x cssWidth*1.25` times `min(devicePixelRatio, 2)`, and the card shows that canvas. Cache by `view@width` in an LRU of 48 canvases; release everything when a scene is left. The path (SVG text to `Blob`, `Image`, `decode()`, `drawImage` to canvas) was tested in Chrome and WebKit with these filters and renders the same engraving. An SVG loaded as an image **cannot use the page's fonts**, so the word faces and number faces are never drawn in the SVG: the card paper and frame come from the canvas, and the word or numeral is drawn on the canvas with `fillText` after `document.fonts.load` (Andika Bold for words, Goudy for numerals). A paper-coloured placeholder card is shown until decoding ends (under 80 ms per card on an iPad, rendered in the survey's first frames; the scene may stagger them 30 ms apart so the drawer "fills"). The three big texture canvases (mahogany, felt, brass) are made once at 512 px and reused as CSS backgrounds through `canvas.toDataURL` stored in custom properties.

**Furniture textures** (canvas 2D, seeded, once per session):

- **Mahogany**: diagonal gradient `#7B3A1F` to `#4A2012`; 2400 long wavy strokes (sine plus a second harmonic) in dark pore brown and warm highlight, widths 0.3 to 2.5 px; three elliptical "cathedral" figures; a radial warm sheen and dark vignette. Planks are separated by a 2 px dark seam plus a 1 px highlight.
- **Felt**: base `#24402E`; per-pixel noise (+/-13 levels, green-weighted); 1800 tiny fibre strokes; a warm pool of light at the upper left; vignette.
- **Brass**: radial gradient `#FFF1B4` 0, `#E2BF63` 18 percent, `#B8903A` 45 percent, `#7D5C1F` 80 percent, `#5B3F12` 100 percent; cast edge `#4A3210`.
- **Oxblood velvet**: `#6E1520` with noise and a diagonal sheen band for card backs and mounts.
- **Glass**: a thin brass rim, an inner gradient (white 0.18 to 0), one white highlight arc at the upper left, and a faint reflection of the room (`mix-blend-mode: screen`).
- **Light**: each room has a beam (a skewed polygon, `linear-gradient` to transparent, `mix-blend-mode: screen`, 0.18 opacity), a colour grade (the light colour at 0.08 with `multiply`), dust or weather loops on a single 2D canvas at 30 fps, paused when hidden.

**Buttons, plates, thread** (tested CSS; see also 6.7):

```css
.disc{position:absolute;width:84px;height:84px;border-radius:50%;
 background:radial-gradient(circle at 35% 28%, #fff1b4 0, #e2bf63 18%, #b8903a 45%, #7d5c1f 80%, #5b3f12 100%);
 box-shadow:0 5px 0 #4a3210, 0 9px 10px rgba(0,0,0,.55), inset 0 1px 1px rgba(255,255,220,.8);}
.disc::before{content:'';position:absolute;inset:9px;border-radius:50%;background:radial-gradient(circle at 40% 30%, #8f2230, #6e1520 55%, #4a0f14);box-shadow:inset 0 3px 6px rgba(0,0,0,.6), 0 1px 1px rgba(255,235,170,.7)}
.disc svg{position:absolute;inset:22px;width:40px;height:40px}
.plate{position:absolute;padding:3px 8px;font:700 18px/1.1 Andika,Georgia,serif;letter-spacing:.06em;color:#3a2a0c;text-transform:uppercase;
 background:linear-gradient(#e8cb7c,#c29a45 55%,#a37d2e);border-radius:3px;box-shadow:0 2px 0 #4a3210,0 4px 6px rgba(0,0,0,.5), inset 0 1px 0 rgba(255,255,220,.7);text-shadow:0 1px 0 rgba(255,240,190,.6)}
```

Thread (SVG): a quadratic path between the two card pins. Taut: control point sag 4 px, stroke the ribbon colour 2.2 px, a 0.7 px highlight 0.8 px above in `#FFF2B0`, a blurred dark path offset (2, 5) as its shadow. Slack: sag 34 px, stroke `#8A7A66`. Pins are brass domes (r 5, stroke `#4A3210`).

### 6.4 Recipes by kind (what each view is)

All views share the card layers above; the **subject** is drawn in the plate area (6 to 94 wide, 6 to 100 high). Heavy shapes are hand-authored paths; patterned ones are generated by seeded functions in `art/specimen/*.js` so no two cards share a seed.

| kind | Recipe |
|---|---|
| `animal` (about 40 views) | Hand-authored: a silhouette path, 4 to 8 interior contour paths (limbs, folds, wing, face), 1 to 3 pattern paths (patches, stripes), eye and beak or nose details. Tint set from the species marks (4.3). Plate shows the animal on a small ground line of grass or earth drawn in loose sepia strokes. Young animals use the same drawing language at 70 percent scale with larger head and eyes, so adult and young are clearly related and clearly different. |
| `track` (9) | A plaster cast: a sepia mud patch with raised impressions. Parameters per view: duck: 3 forward toes, tiny hind toe, web arcs between toes, 2 prints; deer: 2 crescent hooves plus 2 dew-claw dots, 2 prints one behind the other; cat: 4 toes, M-shaped 3-lobed pad, no claws, 2 prints; dog: 4 toes, triangular pad, 4 claw dots, 1 print and a trailing small one; fox: 4 narrow oval toes, small triangular pad with a bar, tiny claws, a trot line of 3 prints; badger: 5 toes in a shallow arc, close together, 6 long claw dashes, wide pad, 2 prints; rabbit: a hop group (2 long oval hind prints side by side ahead, 2 small round front prints behind); heron: 3 long thin forward toes and 1 back toe, 2 prints; otter: 5 round toes with webbing arcs, round pad, wavy tail-drag line. Toes at least 6 px wide at 100 px card width so holding to look closer shows the count. |
| `part` (6) | A circular lens window (r 40 at (50, 50)) with a brass rim showing a close-up pattern. zebra: 7 slanted black bands with wavy edges on white; tiger: 9 tapered black stripes on orange `#D9822B` with a white patch; giraffe: 14 irregular cells (Voronoi of seeded points, each shrunk 2 px) in brown `#9A5A2A` on cream lines; peacock: 60 fine curved barbs in teal and green with one eye of concentric ochre, ultramarine, viridian and ink ellipses at the centre; cheetah: 22 solid black dots r 2 to 3.2 (Poisson, min distance 9) on `#E3B25A`; leopard: 16 rosettes (a broken ring of 5 to 6 dark blobs with a darker-than-ground centre) on `#D9A24A`. |
| `egg` (4) | One or two eggs (ellipse path, 56 wide by 80 high) in a small nest cup of 40 short sepia strokes. Base and speckle: song thrush `#7CC0DE` with 55 black `#1D1A22` spots; blackbird `#8FC4B0` with 120 small brown `#9A6A4A` freckles; robin `#F3ECD8` with 70 red-brown `#B5603C` speckles gathered at the broad end; barn owl `#F7F1E1`, no speckles, strong shading, in a hollow of feathers. |
| `leaf` (7) | Generated outline plus vein paths: oak, 4 rounded lobes a side, `#6B8F3A`; pine, 3 pairs of long needles from papery sheaths on a twig, `#2F6A4A`; ginkgo, a fan with a central notch and 40 radiating veins, `#D9B13A`; holly, glossy oval with 5 spines a side, a white gloss stroke, 2 red berries; sycamore, 5 lobes with a red stalk, `#6B8F3A`; hawthorn, 3 lobes, `#6B8F3A`. |
| `seed` (5) | acorn: ochre nut `#B58A3C` and a cross-hatched cup `#7A5A2A`; sycamore key: two winged seeds in a V; pine cone: rows of overlapping scales, `#8A5A3A`; haw: five red berries `#B8323F` with calyx dots on a thorny twig. |
| `tree` (6) | A summer tree in a landscape plate: trunk (tapered path, bark hatching), crown built from 40 to 70 seeded overlapping lobes (oak: 80 wide by 62 high, `#6B8F3A`; pine: reddish upper trunk, flat-topped crown in three pads, `#2F6A4A`; ginkgo: columnar crown of 14 fans, `#D9B13A`; holly: dense dark cone `#2F7A4A` with 12 red berries; sycamore: dome 84 by 60, `#7DA244`; hawthorn: lobed shrub with white blossom and red haws). Hatching on the lower right of every crown. |
| `winter` (8) | Winter plate: pale sky wash `#C9D6E4`, snowy ground. Evergreens (pine, holly, yew, spruce) keep full foliage (with snow on pads and tiers; spruce with hanging cones; yew with red arils). The four deciduous trees are bare: a recursive branch generator `branch(x, y, angle, len, depth)` with `depth 6`, spread and droop per species: ginkgo upright and irregular (spread 28 degrees), sycamore broad (spread 36), birch white trunk with 14 black dashes and thin drooping twigs (spread 40, droop 0.4), larch a slender cone with drooping twigs, tufted spurs, and 6 small cones, no needles. A child must be able to see leaf against bare at 100 px. |
| `stage` (9) | Plates with the animal on its own place: monarch caterpillar banded yellow, white and black on a milkweed leaf; jade green chrysalis `#9ED0A0` with a gold dotted band hanging from a twig; monarch with wings open (orange, black veins, white-dotted border); silkworm cream and segmented with a tail horn on a mulberry leaf; white oval cocoon wrapped in visible silk fibres on a twig; silk moth cream with feathery antennae; tadpole (round black body and tail in blue water with ripple lines), froglet (four legs and a tail stump), frog (sitting on a lily pad). |
| `plant`, `object` | Pondweed: floating oval leaves on long stems, a small flower spike. Soil: a handful, crumbly, with a worm-hole and a root thread. |
| `word` face | The word in Andika Bold, centred, auto-fit between 28 and 44 px, between two engraved rules with a small fleuron above; paper only. |
| `number` face | A large Goudy numeral (84 px at card 100 wide, scaled) centred, with that many tinted dots (r 3) below in rows of 5, so counting is possible. |
| card back | Oxblood leather (`feTurbulence` grain), brass corner protectors on the four corners, a double inset brass line, a small engraved compass rose in the centre, and a 6 px stripe at the top centre in the drawer's ribbon colour. All backs in a puzzle are identical. |
| mounted | Brass photo-corners (10 by 10) on the four corners, a ribbon-colour tab (16 by 8) standing 4 px above the card, a round numbered seal (in the pair's own silk colour, the same number on both partners; at the top corner on ring boards so it never covers the pins), and brass pin domes where the silk is tied. A finished pair's silk runs behind the cards, so it shows only in the gutters; neighbours in a row or a column are pinned at the middle of their facing edges, and a finished diagonal pair draws no silk at all (its seals say it). A loose, slack pair stays on top, and between cards one above the other it bulges sideways. |

(In the reference `engrave()` the clip ids use `Math.random`; in the game use a counter so markup is deterministic and testable.)

### 6.5 Scenes: composition in landscape and portrait

Every scene is a full-bleed illustration with foreground, middle ground, background, a light source and atmosphere. Controls sit on brass plates over quiet parts of the picture. Nothing covers a face, Wick's face, or the main light. Sizes below are for 1024x768 (landscape) and 768x1024 (portrait); the 1366x1024 and 744x1133 sizes scale the same layout (the board and figures grow, the controls keep their size); 390x844 uses the portrait layout with the stated phone changes.
Percentages are of the screen. "Audrey" is always about a quarter of the screen height or more (at least 192 px at 768 tall) wherever the board allows it.

**Title**

```
landscape                                                portrait
+----------------------------------------------+         +------------------------+
|(H)                       window  //// beam     (G)|         |(H)    cornice plate    (G)|
|   +--[ RAINBOW  MEMORY  MATCH ]--+  /////       |         |  [ RAINBOW MEMORY ]    |
|   | o-o-o-o-o-o  ribbon tabs     |  ////  Wick  |         |  [     MATCH      ]    |
|   | drawer drawer drawer         |  ///   (130) |         |  | drawers 3 x 2   |    |
|   | drawer drawer drawer         | Audrey 300   |         |  |                 |    |
| Mia 270                           |   (key,lens)|         |  Mia   Audrey 330  Wick |
|  desk: open drawer, cards, key                  |         |   desk, open drawer    |
|  [ CONTINUE  260x96 ] [NEW GAME] [SORTING TABLE]|         |  [   CONTINUE   ]      |
+----------------------------------------------+         |  [NEW GAME][TABLE]     |
                                                          +------------------------+
```

- Back wall: oxblood damask. The mahogany cabinet (3 by 2 drawers, each with a ribbon tab) fills x 6 to 62 percent. On its cornice a **brass name plate** with the game name cut into it (Goudy, letters filled with dark enamel, a thin engraved border, two small rosettes), with six small enamel ribbon tabs (the rainbow) under it. A tall window on the right throws the morning beam across the cabinet onto the floor and the desk (dust in the beam).
- Foreground: the desk edge with an open drawer, specimen cards fanned, and the brass key on a ribbon.
- Figures: Audrey in front of the window (300 px tall, holding the brass magnifier up to her eye so the lens enlarges one eye, glad pose); Mia at the cabinet's left (270 px); Wick on the cornice's right end (130 px) looking out of the scene.
- Controls: bottom 22 percent on the desk. With a save: **CONTINUE** (260 by 96 plaque, oxblood with brass rim, an engraved open drawer and, below the label, the place she was in, 18 px: "Drawer 2, Close Looks"), **NEW GAME** (200 by 84), **SORTING TABLE** (200 by 84). With no save: **BEGIN** (260 by 96) and SORTING TABLE. Home (72) top left; **GROWN-UPS** (72 disc with a brass key-hole glyph, label plate) top right.
- Portrait: cabinet and plate in the upper 55 percent (the plate on two lines), window as a narrow tall window at the left edge, Audrey (330 px) centre lower, Mia and Wick at her sides, buttons stacked: CONTINUE full width (min 300 by 96), the other two in a row below (each 160 by 84, min).
- Phone: plate on two lines, Audrey 240 px, buttons 300 by 84 stacked, Grown-ups and Home as 64 px discs.

**Opening beats** (4 scenes, each plays its lines in the caption plate; each is a distinct picture):

| beat | Landscape | Portrait |
|---|---|---|
| street (dawn) | the new museum's arched door in the right 60 percent, steps with three crates (one spilling cards), the old oak's branches over the roof, a rose-and-gold sky with a low sun at the left; Audrey (260 px) and Mia (240) at the foot of the steps; Wick's silhouette at an attic window | door in the upper 60 percent, oak across the top, crates and the girls at the bottom; same sun and sky |
| hall (morning) | wide hall, drawers hanging open, cards scattered on a red runner, a beam from a high window; the girls at the left among the cards (both about 280 px); the desk with the letter at the right; Wick unseen | the beam on top, the girls bottom centre, the desk at the lower right |
| letter | tight close-up: the letter on green leather, brass key, quill, an inkwell, a lamp's pool of light; the letter is drawn with the lines of the actual text appearing as handwriting (Goudy, sepia), each narrated line lighting the written line; Audrey's hand and cuff enter from the left | same close-up, the letter upright |
| Wick wakes | the rafters at the top, a dusty beam; Wick opening one eye on a beam at the upper right (170 px); Audrey below at the left looking up (270 px), Mia beside her | Wick at the top centre, the girls at the bottom |

**The Cabinet**

```
landscape                                              portrait
+------------------------------------------------+     +--------------------------+
|(H)(B)                              Wick        |     |(H)(B)   garden window    |
| +---------------------------+    +----------+  |     |  +--------------------+  |
| | [1 red ] [2 yel ] [3 grn] |    | window:  |  |     |  | hedge pond logs    |  |
| | [4 blue] [5 viol] [6 org] |    | garden,  |  |     |  | visitors alive     |  |
| |  drawers, brass pulls,    |    | visitors |  |     |  +--------------------+  |
| |  ribbon tabs, name plates |    +----------+  |     |  [1 red ][2 yel ]        |
| +---------------------------+     sill, lamp   |     |  [3 grn ][4 blue]        |
|  desk: [journal] [lamp]  Audrey 260  Mia 240   |     |  [5 viol][6 org ]        |
|                       (sound)(voice)(together) |     |  desk: journal, lamp,    |
+------------------------------------------------+     |  Audrey 280, Mia 250     |
                                                       |  (sound)(voice)(together)|
                                                       +--------------------------+
```

- Drawer fronts are 200 by 124 px in landscape (portrait 220 by 120, phone 168 by 100): raised moulding, a brass drop handle, an enamelled ribbon tab (name and number cut into a brass plate under it, Andika Bold 18 px (17 px on a phone), two lines allowed). Ajar and open states described in 5.1.
- Window: the garden at the chapter's cumulative time of day (it follows her furthest chapter: morning to night). It shows the rose bush, hedge, leaf pile, log pile, pond and honeysuckle as the places visitors went; returned visitors are alive there.
- Desk: green leather top with brass edge, the Field Journal (a cloth book, 100 px), the brass lamp, the toggles (72 px each, labels SOUND, VOICE, TOGETHER).
- Atmosphere: the light of the furthest chapter reached (beam, rain, or lamp), dust motes always.

**Chapter intro scenes** (the five rooms; also the backdrops of the drawer scene and the room strips in the puzzle scene). Each is a different place: composition for landscape; portrait recomposes vertically keeping the same elements.

| Drawer | Landscape | Portrait |
|---|---|---|
| 1 Entrance Hall | polished floor in perspective, oxblood damask, a grandfather clock at the left, a fanlight over the door at the right with the morning beam, umbrella stand, the girls (270 px) at the centre, Wick on the clock top | the door and fanlight at the top, clock beside, the girls at the bottom |
| 2 Long Gallery | very long gallery in one-point perspective, bottle-green walls, tall windows on the right with rain, plaster casts of animals on pedestals along the left, wet footprints leading in, the girls at the left foreground (280 px), Wick on a pedestal | the perspective runs up the screen, windows at the right edge, the girls bottom left |
| 3 Glasshouse Annex | iron-and-glass lean-to, amber light, fallen leaves on tiles, potted plants, a bench, pressed leaves on a table, the girls at the left (270 px), Wick on an iron rib | glass roof on top, the girls at the bottom, leaves falling across the frame |
| 4 Nursery | a snug room: a rocking horse, shelves of birds' nests and eggs under glass domes, a brass lamp on a table pooling gold, a window with blossom and blue evening, the girls at the right (270 px), Wick on a shelf | the window on top, the lamp table and the girls below |
| 5 Great Hall | a tall hall with a skylight and the moon, long curtains, lamps lit, the cabinet's last drawer at the centre shut and glowing at its edges, the girls at the left (270 px), Wick wide awake on the cabinet top | the skylight and moon on top, the drawer centre, the girls at the bottom |

**Drawer scene** (the resting scene)

```
landscape                                         portrait
+---------------------------------------------+   +---------------------------+
|(H)(B)       [ DRAWER OF LITTLE ONES ]       |   |(H)(B)  [ DRAWER NAME ]    |
|  room strip: window, weather            Wick |   |  room strip               |
| +-----------------------------+ +---------+ |   | +----------------------+  |
| |  sheet  sheet  sheet        | |  jar    | |   | |  sheet   sheet       |  |
| |  sheet                      | | visitor | |   | |  sheet   sheet       |  |
| +-----------------------------+ +---------+ |   | |        jar           |  |
| Audrey 220  (STAY)(NEXT DRAWER)(TABLE) Mia  |   | +----------------------+  |
+---------------------------------------------+   | Audrey (STAY)(NEXT)(TABLE)|
                                                  +---------------------------+
```

- The drawer interior from above with felt in the chapter's light. Sheets 150 by 190 px (phone 120 by 150), the jar a glass dish 180 px. When she has just finished the drawer, warm light rises from the felt and Wick fluffs.
- The three buttons are the same 84 px size and the same enamel, labelled STAY (eye), NEXT DRAWER (arrow), TABLE (a baize square). On the phone the labels are STAY, NEXT, TABLE.

**Puzzle scene.** Anatomy and card sizes are in 3.1. The room strip (top 124 px, more on a tall tablet when the drawer is short) and everything round the drawer (the figure columns in landscape, the bottom band in portrait and on the phone) are the **chapter's room** (above), not plain panels: the strip is wall and window with the chapter's weather; the rest is floor, furniture and light behind the drawer, with the figures standing in it. The drawer hugs its grid, so the room is always visible on both sides of it. The drawer is lit by the chapter's light: a pool across the felt from the side where the light is, a faint coloured reflection in the brass, and the ribbon colour on the rim.

**Stage bench** (change-2). A brass-edged tray sliding over the top 38 percent of the drawer: three numbered nests (each 1.15 times a card), arrows between, the three cards sitting below them to be dragged up. Portrait: the tray runs across the top, nests of 110 px; phone 84 px.

**The Return** (five scenes, one per drawer: the chapter's room and its three homes)

```
landscape                                                portrait
+------------------------------------------------+       +--------------------------+
|(H)(B)         PROMPT PLATE                      |       |(H)(B)  PROMPT PLATE      |
| +----------+   +----------+   +----------+      |       | +------+ +------+ +------+|
| |  home 1  |   |  home 2  |   |  home 3  |      |       | |home 1| |home 2| |home 3||
| |  vignette|   |  vignette|   |  vignette|      |       | | 230  | |      | |      ||
| |  label   |   |  label   |   |  label   |      |       | +------+ +------+ +------+|
| +----------+   +----------+   +----------+      |       |  Wick                    |
|  Audrey kneeling 280   [leaf + visitor]   Wick  |       |  Audrey 300 [leaf+visitor]|
+------------------------------------------------+       +--------------------------+
```

- Each home is a lit **vignette** (a framed window onto the habitat), 300 by 330 in landscape, 230 by 300 portrait, 114 by 180 on the phone (labels two lines, 15 px). Contents: rose bush with aphids and a pink bloom; pond with a lily pad and ripples; stone path with a crack; leaf pile under a hedge; road with a kerb and a car's wheel track; sunny paving slab; log pile with fungus; bare path; the pond again; pond's edge with reeds; sandy path; a tree top; honeysuckle in the dusk with a pale flower; a bright lamp on a wall with its halo; a sunny stone. The right home is always the warmest and most inviting in colour, not by a sign, so a careful look chooses well.
- Audrey kneels at the lower left with the leaf in her cupped hands (carrying pose), 280 px tall landscape. The visitor sits on the leaf (see 6.6). The chapter's light and weather fall on the whole scene (rain in chapter 2, dusk in chapter 5).

**Field Journal**

- Landscape: the open book 900 by 620 centred on the desk top (green leather, lamp at the right edge), two cream pages (the only cream in the game besides cards) with a ruled hand and a fold shadow down the gutter; left page specimens in a 4 by 3 grid of small cards-without-borders (each 120 px), right page the visitor and its line; ribbon bookmark hanging from the top. Arrows PREV/NEXT (84) at the lower corners, a drawer tab row (six small ribbon tabs, 72 px) along the top edge.
- Portrait: one page 680 by 900; the drawer tabs on the right edge.
- Phone: one page full width, 3 by 4 specimens at 96 px, tabs as a row of six 64 px discs at the bottom.

**Sorting Table**

```
landscape                                              portrait
+--------------------------------------------------+   +---------------------------+
|(H)(B) [ THE SORTING TABLE ]   my drawers: [][][] |   |(H)(B) [TABLE]  my drawers  |
| +--------------------------------+  (CLEAR)      |   | +----------------------+  |
| | pair  pair  pair               |  (TOGETHER)   |   | | pair   pair   pair   |  |
| | pair  pair  pair   (baize)     |  (SAVE)       |   | | pair   pair   pair   |  |
| +--------------------------------+  (PLAY)       |   | +----------------------+  |
| tabs 1..5  < [ s1 ][ s2 ][ s3 ][ s4 ][ s5 ][ s6 ] >|   | (CLEAR)(SAVE)(PLAY)(TOG) |
| Audrey 200                          Wick           |   | tabs < [s1][s2][s3] >     |
+--------------------------------------------------+   +---------------------------+
```

The table is a green baize top in a mahogany frame with six pair spots (two recesses with a thread groove between), each on its own printed plate with an oxblood numeral, a brass rule along the top edge and a lamp glow. It stands in the Keeper's study (room `study`: ink-blue damask, pinned plates, a shelf of domes, a pendant lamp whose light falls on Audrey), who stands full length in a 176 px column at its left in landscape. The shelf is a mahogany rack at the bottom with a tilt of 4 degrees, six cards at a time, ribbon tabs at the left. The save panel (stamps and ribbons) slides up over the shelf when SAVE is pressed: eight stamps (72 px each) and six ribbon discs (64 px).

**Solved-sheet viewer, Grown-ups note, New game, Ending, Pause**

- **Viewer**: the sheet lifts to 1.6x over a dimmed (not blurred) room; her mounted pairs; buttons PLAY AGAIN (84) and CLOSE (72).
- **Grown-ups note**: opened from the key-hole disc. A letter on green leather lit by a lamp, Andika 22 px, four short headed paragraphs (what it teaches; a question to talk about; one thing to do away from the screen; credits and the voice line), a CLOSE disc. Scrolls inside the note if the phone is too short (the only scroll area in the game; the page itself never scrolls).
- **New game confirm**: Audrey holds up two small pictures: a cabinet with full open drawers (left) and one with empty shut drawers (right); two large plaques: **KEEP PLAYING** (brass, the left picture) and **BEGIN AGAIN** (oxblood, the right picture). The narrator says `newGame` once. Neither button is red; both are the same size. Begin again keeps her own drawers (5.6).
- **Ending**: described in 2.6; the Great Hall at night with the five visitors outdoors; the note on the desk; the new plate "Audrey's Drawer".
- **Pause**: the same Rest scene with the lamp dimmed to 55 percent and Wick's eyes half closed; a moon disc button (REST, 72) goes to the title with the lamp low.

### 6.6 Characters

Drawn in SVG as rigs (named groups with joints) in the same engraved-and-tinted language as the cards, but larger, with a softer wash and the same ink line (0.9 units at 100). They are not peg dolls: they have faces, hands, necks and clothes with folds. All people wear ordinary fully covering clothes. Faces are natural children's faces: round eyes without eyelashes, no lipstick, rounder cheeks, a short neck. Skin is `SKIN` from `src/cast.js`.

**Face recipe** (units of the head diameter D): head a slightly wide circle; eyes at (+/-0.19D, +0.04D), ink dots of radius 0.05D with a 0.016D white catchlight and no eye colour; brows 0.12D wide arcs 0.1D above the eyes; nose a 0.04D arc; mouth an ink arc 0.18D wide, 0.06D below the nose, no lip colour; cheeks rose madder discs r 0.07D at (+/-0.28D, +0.17D) at 0.35 opacity; a small ear half hidden by hair; neck 0.12D long.

**Audrey** (the same girl everywhere, about five, round face): golden blonde `#E2BD5F` ponytail, high, tied with an oxblood ribbon bow, with three hatched strands and a swept fringe; cream long-sleeved blouse `#EFE3C8` with a round collar; teal dungarees `#2F5D50` with two brass buttons and full-length legs; brown lace-up boots `#4A2A1A`; the brass key on an oxblood ribbon at her neck. Height proportions: head 1 / 4.2 of the figure (a child's), short arms, small hands with four visible fingers and a thumb.
**Mia**: long straight black `#211B19` hair with a mustard hairband, mustard cardigan `#C58A2B` over a cream shirt, navy trousers `#2B3552`, dark boots; slightly taller than Audrey.
**Joints** (both): head (pivot at the neck), torso (lean +/-4 degrees), upper arm and forearm each side, hair groups (ponytail with a 2-segment sway), eyelids (a skin-coloured arc that slides to blink), mouth (3 shapes: smile, open smile, small o).

| State | Head | Arms | Eyes and mouth | Motion |
|---|---|---|---|---|
| idle | upright | relaxed, 8 degrees | open; blink every 3 to 6 s (120 ms) / small smile | breathing +/-1 px at 0.25 Hz; ponytail sways 2 degrees over 1.2 s |
| glad | back 4 degrees | both raised, 140 and 150 degrees | ^ ^ arcs or wide / open smile | one 10 px hop, ponytail swings 12 degrees |
| thinking | tilted 8 degrees, eyes up and left | one at 20, other hand to chin | looking up / small o | none |
| carrying | looking down at what she holds | forward 60 degrees, hands cupped (leaf, tray or jar) | down / gentle smile | a 1 px step bob |
| looking (Audrey) | forward | one hand holds the brass magnifier to the right eye; the lens shows a 1.8 times larger eye | small o | the lens glints |
| pointing | 5 degrees toward the thing | one arm forward 80 degrees, finger out | open / smile | none |

Audrey uses all six states; Mia uses idle, glad, thinking, carrying and pointing. In the puzzle scene they appear waist-up behind the drawer lip (the rig is cropped at the belt; the legs are drawn for the other scenes).

**Wick** (barn owl): heart-shaped facial disc `#F6EBD0` with a `#B9873C` rim, round black eyes (radius 0.1 of the disc) with a catchlight, a small pale beak `#D9C9A0`, golden-buff back `#D9A24A` with grey-brown speckles `#8A6A45`, white front, pale talons. He is 130 px high when perched. Round 2 redrew him: the disc is two lobes with a dip at the crown and a point under the beak, drawn with a rim and an inner rim; the eyes sit in buff patches; the beak is hooked; the wings are long, barred and closed (they lift outward when he is glad); the head tilts about his neck by an attribute rotation and turns a little on a slow idle loop.

| State | Pose |
|---|---|
| idle | still, fluff breathing 0.5 px; blink every 3 to 6 s; a head turn of 20 degrees every 7 to 12 s |
| glad | fluffed 6 percent, wings half open 20 degrees, a hop of 8 px |
| thinking | head tilted 35 degrees, one eye narrowed |
| pointing | head turned to the target, near wing stretched out toward it |
| watching | head turned 70 degrees to the side (take-turns), eyes follow the active player |
| asleep | eyes closed, head sunk; used on the desk after all is done and in the Pause |
| hooting | beak open, chest puffed 8 percent (only in chapter 5's intro and the ending; sound `hoot`) |

**Visitors** (characters in the Return, the jar, the journal and the garden window), each with a 4-state rig:

| Visitor | Size | States |
|---|---|---|
| seven-spot ladybird | 90 px on the leaf | walk (tripod legs 2.4 Hz), tuck (legs in, 0.3 s), fly (wing cases open, hind wings blurred), settle (small wiggle) |
| hedgehog | 200 px | sniff (nose twitch), walk (waddle 1.6 Hz), curl (a ball in 0.6 s), snuffle into leaves |
| stag beetle | 150 px | walk, wave antennae and jaws, clamp on the leaf (when she moves fast), climb |
| common frog | 130 px | sit (throat pulses at 1 Hz, blink), hop (0.5 s arc), plop into water with ripples |
| large yellow underwing moth | 140 px | rest (wings flat), flutter (8 Hz small amplitude), drift to the flower, fold |

In the garden window each does one small thing every 6 to 10 s (ladybird crawls 20 px along a stem, hedgehog's snout twitches, beetle climbs a log, the frog's throat pulses with a ripple, the moth flutters a slow loop round the honeysuckle).

### 6.7 Buttons, plates, frames

- **Brass disc button** (72 px; main actions 84; phone 64 and 72): the tested CSS above: brass body, an oxblood enamel face inset 9 px, a glyph engraved in `#F3DC8E` (stroke 2.6 in a 40-unit box, round caps). **Pressed**: translateY 3 px, the lower shadow shrinks from 5 to 2 px, the highlight dims, 90 ms; sound `tick`. **Focus**: a cream dashed ring 3 px outside the rim. **Disabled**: enamel `#4A2A2E`, glyph at 40 percent (still readable, never hidden). **Selected toggle**: enamel lit `#B8323F` with a small brass pip at 2 o'clock.
- **Label plate** (under every disc): brass, Andika Bold uppercase 15 px, letter-spacing 0.06em, 3 px of padding above and below and 8 px at the sides, a 2 px cast edge. Widths are measured in 3.1. Plates are checked against their discs and neighbours (9.5); a plate is shortened by the phone word list (AGAIN, NEXT), never by shrinking the type.
- **Plaque** (title buttons and the New game choice): oxblood panel `#6E1520` with a 5 px brass rim, an engraved picture at the left (open drawer, closed drawer, baize table), the label in Goudy 22 px to its right, `#F1E6C6` on oxblood.
- **Caption plate**: oxblood panel with a 4 px brass edge, inner shadow, cream text; **name plate**: brass with dark engraved text; **ribbon tab**: a brass holder with an enamel ribbon of the drawer colour.
- **The drawer** is the only large frame: a mahogany rim 18 px wide with a 4 px lighter bevel, then the felt inset. Scenes themselves have no decorative frame; they run to the screen edge.
- **Glyph set** (24, each an original line drawing): home (a door in an arch), back (a curled arrow), undo (a hooked arrow), hint (a lens), look again (an open drawer), close (a shut drawer), unpin (a pin with an arrow), speaker, bell (sound), mouth (voice), together (two heads), journal (a book), play (a card with a triangle), save (a key), clear (a cloth wiping), previous and next (arrows), stay (an eye), next drawer (a drawer with an arrow), table (a baize square with two cards), moon (rest), key-hole (grown-ups), skip (a forward arrow), close dialog (a cross).

### 6.8 Motion list

| Name | What | Time and curve | Reduced motion |
|---|---|---|---|
| card turn | `flip.js` spring turn with lift, tilt and a soft bounce; `SPRING` 120, `DAMP` 12 | about 420 ms to settle | 120 ms cross-fade |
| card lift out of slot | y -14 px, tilt up to 3 degrees, shadow grows | with the turn | none |
| thread tighten | quadratic curve sag 34 to 4 px with a damped spring (k 320, c 18), 8 percent overshoot, colour dull to ribbon | 420 ms | cross-fade of state |
| thread slack | sag 34 px, sways at 3 Hz with decaying amplitude | 1.2 s | static |
| pin snap | brass domes scale 1.3 to 1 | 120 ms | none |
| glint | a diagonal highlight band across the two cards | 500 ms ease-out | none |
| put back | both cards turn down, 60 ms apart | 260 ms | fade |
| close or open drawer (survey) | all cards turn, staggered 40 ms by reading order | 40 ms per card plus 420 | fade together |
| stage bench | tray slides down from the top | 450 ms `cubic-bezier(.2,.8,.2,1)` | fade |
| hold lens | the card scales to 2.0 with a brass rim | 160 ms | fade |
| hint lens | glides to its target on a spring (k 90, c 14), ring pulses 3 times then holds | 700 ms | ring appears |
| Wick idle | blink, head turn, rare hoot | see 6.6 | held pose |
| Audrey and Mia idle | breathing, blink, ponytail | see 6.6 | held pose |
| drawer slide | a drawer front moves 28 px toward her | 500 ms ease-in-out | fade |
| page turn | leaf rotates on Y, content swapped at 90 degrees | 500 ms | fade |
| visitor behaviours | per 6.6 | per state | held pose |
| button press | 3 px down | 90 ms | same |
| ambience loops | dust, rain, leaves, petals, fireflies on one canvas at 30 fps | continuous | off |

**Transitions between scenes**: the default is a "drawer close": the old scene dims into mahogany-4 over 180 ms and the new one rises from it over 180 ms. Title to Cabinet: the camera pushes in (scale 1.0 to 1.06 over 700 ms) while fading. Opening beats: a 600 ms cross-dissolve with a very slow drift (4 percent scale over 12 s). A drawer opening: the drawer front slides toward her for 500 ms, then the drawer scene fades in. The ending dissolves from the hall's dusk to night over 3 s. None of these auto-advances the story: each waits for a tap on the caption plate or the NEXT disc after its lines.

### 6.9 Icons, favicon and tile

- **App icon source** `scripts/icon.svg` (1024 viewBox): an oxblood rounded square (`#6E1520`, a fine diagonal damask in `#8F2230` at 0.35) with a thick brass magnifier ring (stroke 70, brass gradient) at the centre-left, its handle running to the lower right; inside the lens a cream paper disc with an engraved seven-spot ladybird (carmine `#B8323F` with ink spots, hatched); across the bottom a band of six small enamel ribbons in the six ribbon colours.
- `scripts/make-icons.mjs` is rewritten to render `scripts/icon.svg` with `sharp` (add `sharp` as a **devDependency**; it is only used by `npm run icons`) into `public/icons/icon-192.png`, `icon-512.png`, `icon-maskable-512.png` (the artwork scaled to 80 percent on a full-bleed oxblood field) and `public/apple-touch-icon.png` (180). Delete the hand-written PNG encoder and every wooden colour (`PAPER`, `BIRCH`, `OAK`, `WALNUT`, `SAGE`, `OCHRE`) it contains.
- `public/favicon.svg`: a simplified 64 viewBox version: oxblood rounded square, brass ring, ladybird (no damask, no ribbon band).
- `public/manifest.webmanifest`: `name` "Rainbow Memory Match", `short_name` "Memory", `description` "A cabinet of wonders to put in order: pair engraved specimens and take living visitors home.", `background_color` `#2A1410`, `theme_color` `#4A2012`.
- `index.html`: `<meta name="theme-color" content="#4A2012">`, the same description, `html, body { background: #2A1410 }`, title unchanged ("Rainbow Memory Match").
- **Hub tile** (`meta.js`, 160 by 150 viewBox, `hue: '#6E1520'`, `name: 'Memory Cabinet'`): a mahogany drawer front (110 by 62 at x 25, y 78) with a brass drop pull and a rainbow ribbon label (six 5 px stripes in a brass holder); a cream card (56 by 70, tilted -6 degrees) rising from the drawer with a red ladybird engraved on it; a brass magnifier ring (r 24 at (114, 52), handle to (142, 84)) over the card's corner showing the ladybird enlarged; a soft beam from the upper right. No beige.

## 7. Sound spec

The character of the sound is **glass, brass and paper**: a celesta-like bell, a plucked silk string, the whisk of card on felt. The old game used wooden mallets; none of those phrases stay. Everything goes through `withMix(audio, (ctx, dest, time) => ...)` from `src/sound.js`. Quiet by design: no single partial above `MAX_GAIN = 0.045`, at most `MAX_PHRASES = 4` sounding at once, the same phrase not retriggered within 90 ms, nothing from the page while it is hidden. A test (like `phraseIsQuiet` today) renders every phrase's gain list and asserts the caps.

Two independent toggles (on the desk in portrait and on the phone, in the strip above the cabinet in landscape): **SOUND** (effects and ambience) and **VOICE** (speech). SOUND is a three-state toggle (tap cycles): **effects** (default), **effects and ambient bed** (the bell glyph gains small waves), **off** (the bell is crossed by a brass bar). VOICE defaults on. The ambient bed therefore starts off. Everything is also fully playable silent: no information is carried by sound alone (thread state, hints and lines are all visible).

### 7.1 Notes and scales

One pentatonic scale per drawer, so any two notes are consonant. Ten notes each (degree 0 to 9), equal temperament, A = 440 Hz.

| Drawer | Scale | Degrees 0 to 9 (Hz) |
|---|---|---|
| 1 | C major pentatonic | 261.63, 293.66, 329.63, 392.00, 440.00, 523.25, 587.33, 659.25, 783.99, 880.00 |
| 2 | D minor pentatonic | 293.66, 349.23, 392.00, 440.00, 523.25, 587.33, 698.46, 783.99, 880.00, 1046.50 |
| 3 | F major pentatonic | 349.23, 392.00, 440.00, 523.25, 587.33, 698.46, 783.99, 880.00, 1046.50, 1174.66 |
| 4 | G major pentatonic | 392.00, 440.00, 493.88, 587.33, 659.25, 783.99, 880.00, 987.77, 1174.66, 1318.51 |
| 5 | E minor pentatonic | 329.63, 392.00, 440.00, 493.88, 587.33, 659.25, 783.99, 880.00, 987.77, 1174.66 |

A joined **pair** sounds degrees `[d, d + 2]` together (a third apart in the scale); a completed **triple** sounds `[d, d + 2, d + 4]`; `d` is `hash(setKey) mod 6`, so the same pair always has the same chord and different pairs differ. The Sorting Table uses the scale of the first specimen's drawer. Chords are struck as a very short strum (30 ms between notes) for a human feel.

### 7.2 Phrases

Bell voice (`bell(freq, gain, decay)`): sines at 1x (1.0), 2.0x (0.35), 3.01x (0.12), exponential decay (0.9 to 1.4 s), plus a 6 ms noise tick high-passed at 3 kHz.
String voice (`pluck(freq, gain, damp)`): Karplus-Strong: an 8 ms noise burst into a `DelayNode` of `1/freq` with feedback 0.985 through a lowpass at 3 kHz; `damp` lowers the feedback (0.94 for slack).

| Name | When | Recipe | Gain |
|---|---|---|---|
| `lift` | a card lifts | band-passed noise (2.2 kHz, Q 1), 90 ms rising | 0.03 |
| `land` | a card lands | sine 180 to 120 Hz in 60 ms plus a 10 ms lowpassed noise pat | 0.035 |
| `whisk` | put back, undo | the `lift` noise reversed, 120 ms | 0.025 |
| `glass` | hold to look closer | sine 1568 Hz, 80 ms ring | 0.012 |
| `tighten` | pair or group joins | string voice at the chord root, then the chord's `bell` strum | 0.04 / 0.03 |
| `pin` | each pin snaps | sines 2100 and 3400 Hz, 60 ms exponential decay | 0.02 |
| `slack` | a miss, a stuck board, a wrong home | string voice at 247 Hz, damped 0.94, delay time raised 6 percent over 0.25 s so the pitch slides down about a semitone; lowpass 1.2 kHz. Soft; never a buzzer | 0.03 |
| `unpin` | UNPIN | `pin` reversed plus `whisk` | 0.02 |
| `tick` | any button press | sine 900 Hz 25 ms plus a noise click | 0.02 |
| `drawer` | a drawer opens or closes, survey close | noise lowpass sweep 300 to 900 Hz over 350 ms and a 120 Hz knock at the end | 0.03 |
| `page` | journal page turn | band-passed noise (1.2 kHz) with a 250 ms envelope | 0.02 |
| `hint` | hint rung | two bells at scale degrees 4 then 6, 100 ms apart | 0.02 |
| `bench` | arrows glow, order complete | a bell at degree 5 (arrows), a brass click plus the set's triad (complete) | 0.02 / 0.03 |
| `chime` | puzzle solved | arpeggio of degrees 0, 2, 4, 5, 7 at 110 ms spacing, the last held for 0.9 s | 0.03 |
| `hoot` | Wick hoots | two sine glides 390 to 330 Hz over 450 ms (vibrato 5 Hz, plus and minus 8 cents), the second 300 ms later, lowpass 800 Hz | 0.025 |
| `settle` | a visitor settles | ladybird: bells at C6, E6, G6 fast; hedgehog: soft D3 plus A3 and a snuffle (noise bursts); beetle: two low wood-like knocks (sine 140 Hz, 40 ms); frog: a plop (sine 400 to 150 Hz, 80 ms) and a ripple (1.8 kHz sine with 6 Hz tremolo, 400 ms); moth: 8 Hz amplitude-modulated noise flutter and two high bells | 0.03 |
| `lamp` | the Pause or the title's lamp dims | a very soft falling bell pair | 0.015 |

### 7.3 Ambience (off until she turns it on)

One drawer at a time, summed gain never above 0.012; ducked to 40 percent over 150 ms while a line is spoken and restored over 400 ms after.

| Drawer | Bed |
|---|---|
| 1 | room tone: a clock tick every 1.0 s (sine 1.2 kHz, 5 ms, 0.004); a bird chirp (sine glide 3.5 to 4.2 kHz, 70 ms, 0.006) every 4 to 9 s at random |
| 2 | rain: pink noise lowpass 3 kHz (0.006) plus droplets (band-passed noise bursts, 40 ms, 0.01) every 0.5 to 2 s |
| 3 | wind: band-passed noise at 600 Hz with a 0.12 Hz LFO on the frequency (plus and minus 200 Hz, 0.005), an occasional leaf rustle |
| 4 | lamp hum: sine 100 Hz (0.002), a distant bird, the clock |
| 5 | night: crickets (sine 4.4 kHz amplitude-modulated at 25 Hz, 0.003), a very quiet `hoot` (0.012) every 30 to 60 s |

### 7.4 Speech

`createVoice({ audio, game: 'rainbow-memory-match' })` from `src/sound.js`; `speak(text, { who, respell })` never rejects, is never awaited by game logic.

- `who`: `narrator`, `audrey`, `mia` only. Add the `NARRATORS` entry (2.1). Every caption line is spoken; the caption shows the same words; tapping the caption plate or the speaker disc repeats the line.
- `respell`: the voice takes `{ word: 'spoken form' }`, whole words, case-insensitive (`src/voice/text.js`). Pass only the entries whose word occurs in the line, from the story block's `respell` map. The forms are plain lowercase syllables with no capitals or hyphens (the model reads them as words, not letter by letter) and must be listened to in the voice lab (`src/voice/lab.html`) and adjusted by ear before commit. Words the voice already says well are not respelled.
- On a card lift: `voice.cancel()` unless an instruction, a `say` line or a story line is being read; then `speak(card.label)`. Labels are short ("Fox track").
- `voice.prepare([...])` at the entry to a drawer scene: the drawer's puzzle `instr`, `done` and every `say` line, and the labels of its cards, lowest priority. `voice.cancel()` on every scene change and on Home.
- Voice off: lines are still shown; nothing is spoken; labels are not spoken.
- Credit: `VOICE_CREDIT` is shown in the grown-ups note.

## 8. Save schema and migration

Storage key (unchanged, and a **string literal in a `.js` file under `src/games/rainbow-memory-match/`**, because the gate greps those files for `'sparkle-...'` literals and writes junk to each key it finds; no other string literal starting with `sparkle-` may appear in that folder):

```js
const STORAGE_KEY = 'sparkle-games:rainbow-memory-match';
```

### 8.1 Version 3

```json
{
 "v": 3,
 "together": false, "sound": 1, "voice": true,
 "place": { "scene": "drawer", "drawer": "close" },
 "story": { "opening": true, "intros": ["little"], "rests": ["little"], "ending": false },
 "puzzles": { "little-1": { "done": true, "found": [["hen","chick"],["duck","duckling"]] } },
 "returns": { "little": { "home": "rosebush" } },
 "current": {
   "puzzle": "little-2", "seed": 0, "order": ["cow","sheep","kitten","calf","cat","lamb"],
   "phase": "play", "again": false,
   "up": ["calf"], "groups": [ { "cards": ["cat","kitten"], "done": true } ],
   "seen": ["cow","calf","cat","kitten"], "turn": "audrey",
   "bench": null, "hint": 0, "history": []
 },
 "mine": [ { "id": "m1", "stamp": "moth", "ribbon": "red", "pairs": [["fox","track-fox"],["leaf-oak","tree-oak"]] } ],
 "table": { "slots": [["fox","track-fox"],[null,null],[null,null],[null,null],[null,null],[null,null]] },
 "legacy": { "done": ["meadow-1","meadow-2"], "mode": "solo" }
}
```

- `sound`: 0 off, 1 effects, 2 effects and ambience. `voice`: boolean. `together`: boolean.
- `place`: where Continue goes. `scene` is one of `cabinet`, `drawer`, `puzzle`, `table`, `journal`; `drawer` a drawer id (needed for `drawer` and `puzzle`). Continue is labelled with the place name ("Drawer 2, Close Looks"). If `current` exists, Continue opens that puzzle.
- `puzzles[id].found`: the groups she mounted when she solved it (card ids, ordered sets in stage order); the latest way if she replayed. Nothing is counted: no plays, no tries.
- `current` is autosaved after every lift, put back, mount, unpin, undo, close or look again, bench move and hint; `history` holds at most 40 snapshots of `{up, groups, seen, turn, phase}`. `bench` is `{ "group": [ids], "slots": [id|null, id|null, id|null] }` while the bench is open.
- `mine` holds at most 12; `table.slots` is six pairs of specimen keys (`art`, or `face:label`) or null.
- `legacy` only ever holds what v1 saved (below). Nothing reads it except the welcome line.

### 8.2 Loading, with no trust

`loadSave()` is a pure function of the stored string and the puzzle data; it never throws.

1. Reading storage, `JSON.parse`, and anything else may throw: catch, return the default save. The game also keeps an in-memory copy, so with storage blocked it still plays all session.
2. The parsed value must be a plain object; otherwise default.
3. **Do not trust `v`.** Every field is validated by type and against the data:
   - booleans must be `=== true` to be true; `sound` an integer 0 to 2 else 1; `voice` default true; `together` default false.
   - `place.scene` must be in the allowed list and `place.drawer` a known drawer id; otherwise `cabinet`.
   - `story.*`: arrays filtered to known drawer ids; `opening`, `ending` booleans.
   - `puzzles`: keys filtered to known puzzle ids; `found` kept only if it is a list of lists of ids of that puzzle's cards, each list an allowed set (order-insensitive), disjoint, and covering every card; otherwise `done` is kept true but `found` falls back to the stored `solution`. `plays` a non-negative integer.
   - `returns`: known drawer id, `home` the id of that drawer's right home (the only value that can be saved).
   - `current`: the puzzle must exist; `order` must be a permutation of its card ids; `up`, `seen`, every group card must be ids of that puzzle; groups must be allowed sets (complete) or subsets of one (partial); `up.length` at most 2; `phase` in `survey` or `play` and `survey` only for memory puzzles; `turn` in `audrey` or `mia`. If anything is invalid, **drop `current`** (the puzzle simply restarts when chosen); if only `history` is invalid, drop it.
   - `mine`: at most 12; unique ids; stamp and ribbon from the lists; pairs must be pairs in `pairFacts`.
   - `table.slots`: six slots, each two keys that exist as specimens or null.
4. **Migration from version 1** (the current game: `{ v?: 1, done: [levelIds], mode: 'solo'|'turns', last: levelId|'free'|null }`). It is detected by shape, not by `v`: an array `done` made of the 24 old level ids (`meadow-1` to `meadow-6`, `sweets-1..6`, `night-1..6`, `castle-1..6`). Results:
   - `done` (known old ids only, kept in order) becomes `legacy.done`; it does not unlock or finish anything in the new game (nothing is locked, and the puzzles are different).
   - `mode: 'turns'` becomes `together: true`; `solo` becomes `false`.
   - `last: 'free'` becomes `place: { scene: 'table' }`; any level id becomes the default place.
   - Everything else is the default. The first autosave writes version 3 in place under the same key, keeping `legacy`.
   - `hasSave` is **false** for a legacy-only save: the title shows BEGIN, not CONTINUE, and Wick's first line is `welcomeBack` ("Welcome back, Audrey.") if `legacy.done` is not empty.
5. A save from a newer version (`v` greater than 3) is read the same way: only fields that validate are used; the next save writes `v: 3`.
6. `hasSave` is true when any of these hold: `story.opening`, any `puzzles` entry, any `returns` entry, `current` (`mine` alone does not count: New game keeps it, and a title that shows Continue after Begin again would be wrong).

The two junk values the gate writes must load cleanly (and are in the tests):

| Stored string | Result |
|---|---|
| `{"v":99,"x":[1,` (invalid JSON) | `JSON.parse` throws; default save; title shows BEGIN; no console error |
| `{"v":2,"chapter":"zz","done":7,"progress":null}` | parses; `done` is not an array so there is no legacy; `chapter` and `progress` are unknown and ignored; default save; BEGIN |

Writing: `saveNow()` is called after every action listed in 8.1; writes are coalesced (trailing 200 ms) and flushed on `pagehide` and `visibilitychange: hidden`. A write that throws is swallowed and counted; the game continues from memory.

### 8.3 Reload in the middle of a puzzle

A reload restores: the same puzzle, the same deck order (`order`), the phase, which cards are up, the groups mounted (partial and complete), the `seen` set (so hints stay meaningful), whose turn it is, an open bench with its slots, and the hint rung. It does not restore a hold lens, an animation in flight or a pending line. After reload the scene shows the title (the gate's `reload()` proves it); Continue returns to the puzzle with the board exactly as it was. Test: serialise a mid-puzzle model, `JSON.stringify`, `loadSave`, restore, and deep-equal the state (including `groups`, `up`, `order`).

## 9. Module plan and test plan

### 9.1 Files

Delete (and their tests): `src/games/rainbow-memory-match/art.js`, `levels.js`, `game.css`, the old `game.js`, `sound.js`, `speech.js`, `logic.js` (its kept functions move), `src/kit/wood.js`, `src/kit/physics.js`, `test/kit-wood.test.js`, `test/kit-physics.test.js`, `test/memory.test.js`, `test/memory-levels.test.js`, `public/fonts/fredoka-700.woff2`, `public/fonts/OFL.txt`; remove `matter-js` from `package.json` and the lockfile. Keep: `flip.js`, `hit.js`, `src/kit/motion.js`, `src/kit/touch.js`, `src/press.js`, `src/main.js`, `src/guards.js`, `src/pwa.js`, `src/sound.js`, `src/audio.js`, `src/gesture.js` and `src/voice/**` (except the one `NARRATORS` entry).

```
src/main.js                     mounts the game (unchanged apart from nothing)
src/style.css                   fonts, reset, root custom properties (palette), no Fredoka
src/games/rainbow-memory-match/
  meta.js                       hub tile (6.9)
  game.js                       mount(root, { audio, onHome }): scene router, lifecycle, autosave, installs window.__sparkleTest
  flip.js  hit.js               kept (flip.js retuned)
  data/puzzles.json story.json catalogue.json    copied from the blocks in section 2.5 and 4
  logic/model.js                the reducer of 3.4 (pure; no DOM)
  logic/solver.js               exactCover(), countWays(), completable(), nextTarget() (hint choice)
  logic/layout.js               grid choice, chrome numbers of 3.1, cardWidth() (the same function as the verifier)
  logic/order.js                shuffle, touchingPairs, gentleOrder (seeded), moved from logic.js
  logic/pairs.js                specimen keys, pairFacts, makeBoard() for the Sorting Table
  logic/story.js                line lookup, rotating miss lines, respell subset, drawer and puzzle indexes
  logic/save.js                 STORAGE_KEY, loadSave(), sanitize, migrate v1, saveNow(), memory fallback
  input/cards.js                pointer handling: tap, drag, hold lens, slop, two-finger lock
  scenes/title.js opening.js cabinet.js drawer.js puzzle.js bench.js return.js journal.js table.js
         grownups.js confirm.js ending.js       one module each: mount(ctx) -> { destroy(), ... }
  art/defs.js                   shared SVG defs (filters, patterns, masks) of 6.3
  art/textures.js               mahogany, felt, brass, velvet canvases, cached
  art/specimen.js               renderSpecimen(view, width) with the LRU of 6.3; dispatches by kind
  art/specimen/animals.js tracks.js parts.js eggs.js leaves.js trees.js winter.js stages.js
  art/specimen/pond.js          stickleback, frog, froglet, dragonfly nymph, earthworm (round 2)
  art/plate.js                  Plate: layers, pathBox(), fitParams() that keeps every subject inside its frame
  art/cards.js                  card back, mounted frame, word and number faces
  art/characters.js             Audrey, Mia, Wick, five visitors: rigs, poses, idle loops
  art/rooms.js                  the five rooms, the title, the study (Sorting Table), the beats, the ending, the cabinet layout
  art/street.js                 the opening street picture: brick, stone, lamps, oak, van, cobbles (round 2)
  art/garden.js                 the garden window: a tall composition and a long low one
  art/buttons.js glyphs.js      brass disc, plate, plaque; the 24 glyphs
  art/thread.js lens.js atmosphere.js     thread curve, hold lens, dust and weather canvas loops
  sound.js                      createCabinetSound(audio): the phrases of 7.2, ambience
  speech.js                     createSpeech(audio): speak(line), label(card), prepare(drawer), cancel()
  game.css                      scene layout and controls (split per scene if large)
public/fonts/*.woff2 OFL-*.txt  section 6.2
scripts/verify-puzzles.mjs      exists (this commit); imported by test/puzzles.test.js
scripts/icon.svg make-icons.mjs section 6.9
scripts/play.mjs                section 9.3
```

Budget: the source JS stays well under 900 kB (the specimen drawings are generator code and data, not images). First paint: the title scene draws its textures from canvases before the first frame (under 120 ms on an iPad), specimens render lazily.
Update also: `README.md` (what the game is, how to play, how to run `npm test`, `npm run build`, `npm run icons`, `node scripts/verify-puzzles.mjs`, the credits), `public/sw.js` (fonts), `index.html`, `manifest`, icons, `meta.js`, `vite.config.js` (nothing).

### 9.2 `window.__sparkleTest`

Installed by `game.js` at mount, in every build. It reads state on demand and never changes the game; it adds no listeners and no timers.

```js
window.__sparkleTest = {
  version: 1,
  state() -> {
    scene: 'title'|'opening'|'cabinet'|'drawer'|'puzzle'|'bench'|'return'|'journal'|'table'|'confirm'|'grownups'|'ending',
    ready: boolean,            // the scene is mounted and takes input
    busy: boolean,             // an animation that blocks input is running
    caption: string,           // the current caption line
    save: { hasSave, puzzlesDone: [ids], returns: [drawerIds], together, voice, sound },
    buttons: { name: { x, y, w, h } },   // every visible control, viewport px: begin, continue, newGame, table, grownups,
                                          // home, back, skip, next, undo, hint, look, unpin, stay, nextDrawer, keepPlaying, beginAgain, play, save, clear ...
    drawers: [ { id, rect, state: 'shut'|'ajar'|'open' } ],      // cabinet
    sheets:  [ { id, rect, solved } ], jar: rect|null,            // drawer scene
    puzzle: null | {
      id, mode, phase: 'survey'|'play'|'solved', ways,
      cards: [ { id, label, state: 'down'|'up'|'mounted', group: number|null, rect } ],
      loose: [ids], stuck: boolean, hint: 0|1|2|3,
      solution: [[ids]],       // a way consistent with the current board (the solver's completion)
      remaining: [[ids]]       // the groups still to make in that completion
    },
    homes: [ { id, rect, right } ], leaf: rect|null    // return scene
  },
  next() -> null | { steps: [ { x, y } ], why: string }  // the input (one tap, or two taps = lift then lay) that advances the current puzzle or scene
}
```

There is no test-only speed-up: the game runs at the speed she sees. `busy` is true only while an input-blocking animation (scene change, card turn, bench slide, visitor walk) runs; those never exceed 700 ms, so the gate's script waits on `busy` and stays inside its limits.

### 9.3 `scripts/play.mjs` (the gate's contract)

`export async function play({ page, shot, reload, assert, tap, drag, viewport, browser })` returns `{ solved: number, continued: true, reset: true }` (the gate requires `solved >= 2`). It uses real pointer input only (`tap` and `drag` from the gate, and `page.mouse` for the hold), polls `__sparkleTest.state()` instead of sleeping, and runs one fresh context per cell (no shared storage).

1. Wait for `ready` and scene `title`; `shot('title')`; assert `buttons.begin` exists and `buttons.continue` does not (fresh storage).
2. Tap Begin. In `opening`, tap `skip` (or `next` until the cabinet). Wait for `cabinet`.
3. Tap the drawer `little`. In the intro tap `skip`. In the drawer scene tap the sheet `little-1`.
4. **Puzzle 1 (open)**: loop `n = next()`; tap `n.steps` (alternate: use `drag` between the two steps on the first pair to prove drag, taps afterwards) and wait until `busy` is false; until `phase === 'solved'`; `shot('solved-1')`. `solved = 1`.
5. Back to the drawer scene (`back`); tap the sheet `little-2`. In `survey`: `shot('survey')`; tap `look` (CLOSE); wait for `play`. Make one wrong lift pair on purpose (two cards that do not fit: pick from `cards` using `solution`), `shot('miss')`, tap the felt to put back; assert both cards are `down`. Hold-to-look on a face-up card with `page.mouse.down`, wait 450 ms, `shot('lens')`, release.
6. Solve all but the last pair using `next()`. **Reload** here: `await reload()`; wait for scene `title`; assert `buttons.continue`; tap it; wait for `puzzle`; assert `phase === 'play'` and that the number of `mounted` cards equals what it was before the reload (**continued** proven). Finish the last pair; `phase === 'solved'`; `solved = 2`.
7. Navigate `back` to the title. Tap `newGame`; in `confirm` assert the two plaques; tap `keepPlaying`; assert `save.puzzlesDone.length === 2`. Tap `newGame` again; tap `beginAgain`; wait for `title`; assert `save.hasSave === false` and `buttons.begin` exists (**reset** proven).
8. Return `{ solved: 2, continued: true, reset: true }`.

Time budget: under 90 s per cell with four cells running in parallel (a 6-minute cap for the whole gate); poll `state()` every 100 ms instead of sleeping, so the script is as fast as the game allows. Screens captured by `shot` land in `sparkle-studio/shots/rainbow-memory-match/`.

### 9.4 Tests (`npm test`, Node's runner)

| Test file | Proves |
|---|---|
| `puzzles.test.js` | loads `data/*.json`, runs `verify()` from `scripts/verify-puzzles.mjs`: zero errors; the data equals the blocks in `docs/DESIGN.md` byte for byte after parse (so doc and code cannot drift) |
| `model.test.js` | lift rules: miss keeps two up; a third lift puts them back; partial groups for triples; complete groups mount; unpin; undo across mount; stuck detection on `last-3` after `dragonfly + tadpole` and on `change-3`; bench order; replay ways; every puzzle can be solved by following `solution` through the reducer, and by every way the solver finds |
| `solver.test.js` | ways, traps and dead ends equal the data for all 16; `nextTarget` never proposes a group that breaks solvability; stuck boards propose the right unpin |
| `layout.test.js` | `cardWidth` at the five viewports meets the minimums for every puzzle; the Table board sizes at 6, 8, 10, 12 cards |
| `save.test.js` | the two gate junk strings; v1 migration (turns becomes together, done kept in `legacy`, welcome flag); a v99 object; storage that throws on get, set and remove; sanitising rules of 8.2 case by case; round trip of a mid-puzzle state (8.3) |
| `story.test.js` | every line at most 12 words, valid speaker, no ellipsis, no emoji; every word of the `respell` map occurs in some line; every hard word listed in the test (`cygnet`, `leveret`, `chrysalis`, `arachnid`, `crustacean`, `deciduous`, `rosettes`, `ginkgo`, `sycamore`, `yew`, `aphids`) has a respelling |
| `art.test.js` | every view in the catalogue returns non-empty SVG markup with a viewBox and unique ids; markup contains no `http` URLs, no `<image>`, no emoji; characters expose all poses; glyph set has 24 members |
| `sound.test.js` | every phrase's gain is at most `MAX_GAIN`; polyphony and retrigger rules; scales have 10 ascending notes; chords are deterministic per set key |
| `flip.test.js`, `hit.test.js` | the card-turn physics and the slop hit test (moved out of `memory-feel.test.js`) |
| `assets.test.js` | every static path in `public/sw.js` `REQUIRED` exists in `public/`; the three fonts and two licence files exist; no `Fredoka` text remains in `src`, `public` or `index.html` |
| existing `kit-motion`, `kit-touch`, `press`, `audio-session`, `voice-*` tests | unchanged |

`npm run build` must pass and print the precached asset list (fonts included). The `REQUIRED` list is rechecked against `dist/` after the build (`assets.test.js` has an optional post-build check when `dist/` exists).

### 9.5 Browser QA (not part of `npm test`)

- `npm run build && node sparkle-studio/qa/gate.mjs rainbow-memory-match` (add `--quick` while iterating).
- **Label and fit check** (a throwaway Playwright script, run at 1024x768, 768x1024, 1366x1024, 744x1133 and 390x844 in every scene): for each `.plate`, `.disc`, caption and text holder, assert `scrollWidth <= clientWidth + 1`, assert no two label plates overlap or sit within 10 px, assert each plate is inside the screen, assert every button is at least 64 px (84 for main actions) and the page does not scroll. Run with the longest line of the game in the caption plate (take it from the data) and with the longest `say` line at 390 px wide.
- Audrey's height in each scene at least 25 percent of the screen height where the layout allows it (scene tables in 6.5 give the numbers), and she is the same girl in every pose.
- **At least four look-and-improve rounds**, each a full screenshot sweep that is looked at, not skimmed: (1) cards, textures, brass and felt (a contact sheet of every specimen at 120 px and at 190 px); (2) the five rooms and the title, both orientations; (3) characters in every state and all controls; (4) every scene at all five viewports with text fit. Fix, commit, repeat.
- Reduced motion (`page.emulateMedia({ reducedMotion: 'reduce' })`), hidden page (loops paused: assert no frames drawn), offline with the service worker, storage blocked, voice files blocked.

### 9.6 Build order (commit rhythm)

About 70 commits, each a finished step (Bible: commit regularly, never batch):

1. data and logic: copy the three data blocks (1), reducer and tests (3 to 4), solver (2), layout (1), order (1), save with migration and tests (3).
2. fonts and base style (2); delete the wood kit, physics, matter-js, old art, levels, old tests (3).
3. art kit: defs and textures (2), card back, mounted frame, word and number faces (3), specimen renderer and cache (1), then one commit per kind family: animals in four groups, tracks, parts, eggs, leaves, trees, winter, stages (10), brass buttons and glyphs (3), thread and lens (2).
4. characters: rig and Audrey (2), Mia (1), Wick (2), each visitor (5).
5. rooms: title (1), beats (2), cabinet (1), five rooms (5), drawer scene (1), return scenes (2), journal (1), table (2), grown-ups and confirm (1), ending (1).
6. puzzle scene: board and input (3), survey and look again (1), threads and feedback (2), hint ladder (2), bench (1), together (1), Return flow (2).
7. sound (3), speech (1), ambience (1).
8. `__sparkleTest` (1), `play.mjs` (1), gate pass and fixes, QA rounds with one commit per finding (5 to 10).
9. icons, manifest, meta tile, README (3).

## 10. Build notes: what changed while building

### Round 1 review (two critics) and what was done

- The opening street never painted (`spline` was not imported in `art/rooms.js`, and the error was swallowed). Fixed; `makeStage` now logs a failed room, `test/rooms.test.js` draws every room at three sizes, and `play.mjs` asserts the opening canvas is painted.
- The ending is saved when it opens; the hint rung 2 band sits above the cards; the garden visitors' hit-boxes stay inside their window (`play.mjs` checks that every drawer's centre hits its drawer).
- Engravings: `art/plate.js` now hatches and cross-hatches each shape on its shadow side, draws a thin line with a heavier shadow edge, stipples a ground shadow, and ends the plate with a rule and a diamond. Hen (sickle tail), chick, duckling, cygnet, foal and joey (in its mother's pouch) were redrawn. Name labels were **not** printed on the cards: several puzzles match a picture to its word or its species name, and a printed name would give the answer away. The name is spoken and shown when a card is tapped in the journal and the viewer.
- The Return homes are engraved plates with a shared finish (`finish()` in `art/homes.js`); pond, rose bush, stone path, lamp, sunny stone and honeysuckle were redrawn.
- Drawer sheets show a fan of card backs in the drawer's ribbon colour with the card count; the jar side has a magnifier, tweezers and a tag; in portrait with an odd number of sheets the jar takes the empty cell.
- Ring puzzles show brass pins on a lifted card (one for each card it fits; one lights when it is paired), their instructions say "fits two others", and each mounted pair has its own silk colour with a dark edge.
- Cabinet: desk domes, portrait figures in front of the desk, phone handles clear of the labels. Ending, New game picture, journal, grown-ups note (two columns in landscape) and Sorting Table were recomposed. Take-turns captions name the child; the New game line says her own drawers stay.
- Memory boards say how to remember on hint rung 1 (`hint1m`).
- Known gaps, stated plainly: the other seventy-odd engravings only got the shared engine upgrade (the zebra and the monarch were also refitted inside their frames), so the four-legged animals still share one build; the phone cabinet has no children; the Sorting Table board in portrait is still airy.

### Round 2 review (two critics) and what was done

- **Soft pause**: the REST moon, Wick asleep and the dimming now appear the first time the third drawer is finished (the bookkeeping runs before the buttons are built). A finished drawer whose visitor is still in the jar says so (`drawerDone[1]`) and Wick points at the jar.
- **Reload**: a stage bench keeps the order the cards were lifted in and says its own line; a turned screen on the Return scene keeps a returned visitor home (the settled picture and NEXT show, nothing is carried twice).
- **Pairs**: finished silk runs behind the cards; each pair has a numbered seal in its own colour on both partners (`.seal`); the cross at the middle of a 2x2 board is gone; slack between stacked cards bulges sideways; UNPIN sits on the card's top corner; hint rung 2 on a stuck board shows UNPIN; a miss keeps its own line on a stuck board.
- **First puzzle**: "Tap two cards that belong together."; after 8 s of quiet, and only until the first pair is made, Wick shows the lens (25 s elsewhere, and only a glint of the Hint button).
- **Portrait and phone**: Audrey is full length (portrait) in the puzzle, drawer, return and table scenes (a bust in the table), and on the phone a head and shoulders over the caption's corner (puzzle, return) or beside the three buttons (drawer); the drawer interior and the board end above her and the caption; the jar takes the empty grid cell; the jar tag is a 16 px brass plate. Layout bands are in 3.1 (`chrome().bottom` 256 and 205, `scripts/verify-puzzles.mjs` follows).
- **Plates**: every name plate is as wide as its text and clear of the windows, the moon and the painting; intro girls stand above the caption; Wick has a brass perch bar.
- **Pictures**: the opening street is redrawn as a hand-tinted engraving (`art/street.js`: brick, stone, lit windows, lamps, the oak, a removal van with the cabinet halfway out, cobbles, grain, a wash out of register); the Sorting Table has its own room; the cabinet has taller drawers, full-length girls and keepsake frames engraved with each returned visitor on the Keeper's blotter; the garden window has a long low composition for portrait and phone; the sixth drawer has a ribbon, handle and keyhole; the gallery casts stand on shaded plinths; the ending's note, plate and Wick are clear of the buttons and the moon; the title shows her progress (started drawers pulled out, finished ones ajar and lit) and Audrey holds the lens beside her cheek (pose `showing`); the umbrella stand no longer shows red horns.
- **Engravings**: `Plate.fitParams()` scales and shifts every plate inside the inner frame (a test checks all 91 views); stickleback, frog, froglet, dragonfly nymph and earthworm are redrawn (`art/specimen/pond.js`); cheetah and leopard no longer share a build and the calf has no udder.
- **Smaller**: number cards use Andika (the old-style one in Goudy read as a capital I); the journal's floated counter no longer narrows the plate grid on the phone; caption lines no longer fade in from nothing and an empty line is ignored; the curtain lifts after two painted frames; facts: "A Scots pine's leaves...", "ten limbs, two are claws", and a pond line that says a ladybird could not climb out.
- **Not changed, and why**: the cow, sheep, hen and foal were fitted and given the finer line but not redrawn; the pond homes' ladybird line was reworded, not the art; the kneeling pose is the standing figure lowered; the plate lining of the drawer is felt with brass studs, not velvet; the stickleback keeps its three dorsal spines, which are correct for the species; the landscape 2x2 board for four cards is already at the largest card the height allows (178 px; a 4x1 row would give 157 px), so only the drawer's finish changed (brass studs and a card rail). The four-legged plan is still shared by the other animals; they were measured and fitted but not redrawn one by one.
- Phone gaps: Audrey is only a head and shoulders over the caption (puzzle, return) or not drawn at all (the Sorting Table and the cabinet, where the controls leave no room). The phone caption is full width again, because the longest line needs four lines at 24 px.
- Known gaps now: the engravings of the plants, the birds and the remaining mammals have the shared engine only; the voice respellings have not been judged by ear; the kneeling pose is still the standing figure lowered (no bent knees); the phone cabinet still has no children.

The data blocks in sections 2.5, 4.3 and 4.4 are unchanged (a test compares them with `src/games/rainbow-memory-match/data/*.json`). The order of section 9.6 was followed loosely: data and logic first, then the art kit and the scenes, but the game was built as a thin slice first (title, opening, cabinet, drawer, puzzle, confirm, `play.mjs`) and the acceptance gate was run on it before the rest of the scenes were added.

Flaws in the spec that were found and fixed:

- **Name plate in portrait.** The drawer name plate (3.1) cannot hold "Drawer of Eggs and Changes" between Back and Undo at 768 px. It is shown in landscape only; in portrait and on the phone the drawer name is spoken in the chapter intro and shown in the drawer scene.
- **Pin points of the thread.** Pinning at the top corners makes threads between diagonal cards cross each other. The thread now runs between the nearest corners of the two cards (top corners when they share a row).
- **STAY.** Showing every solved sheet of drawer 5 at once needs 45 cards on one screen, which is too small for a finger on a phone. STAY now opens the exhibit one sheet at a time with PREV and NEXT (the viewer of 5.3).
- **Table controls.** Five discs and a row of drawers do not fit beside the table in landscape; UNDO, CLEAR, TOGETHER, SAVE and PLAY sit in the top bar there. On the phone UNDO joins the top bar and the other four sit in a row above the shelf. The row of Audrey's drawers scrolls sideways on the phone (the second scroll area in the game; it is a row of small fronts).
- **Cabinet figures.** Audrey and Mia stand at the desk to the right of the cabinet (landscape), or in front of the desk in portrait, so that they never cover a drawer label. On the phone the cabinet and its three rows of drawers leave no room for them, so they are not drawn there (the Journal button moves to the top right and Wick sleeps on the desk). A glass dome stands on the desk for every visitor she has taken home.
- **Specimen word cards.** "crustacean" does not fit a card at 20 px; word faces shrink down to 13 units of the plate.
- **Hold to look closer** also works on face-up cards of open puzzles, as written, and the lens is clamped inside the screen.
- **The gate's `tap` is a mouse press**, so every control acts on `pointerdown` through `src/press.js` (also true on an iPad).

Known limits, stated plainly: the engravings are code-drawn with plans per body type (four-legged, seated, bird, insect), so animals of one plan share a build; the voice respellings in `data/story.json` are plain syllables that were chosen by reading, not yet by ear in `src/voice/lab.html`; the sound is synthesized and was judged by its numbers (gain caps, retrigger and polyphony tests), not by a listening session.

## Window shapes (round 5)

At 1024x768, 768x1024, 1180x820, 1440x900, 1920x1080, 2560x1080, 600x1400, 390x844, 844x390 and 667x375 the controls are meant to be whole in the window, at least 60 px (56 on a phone on its side), apart from each other and clear of the label plates. `test/window-shapes.test.js` holds the cabinet's geometry (`cabinetLayout`) to it at all ten shapes. What changed:

- **The cabinet is scaled to the window's width** on a tall window (`sc = min(W / 768, H / 1024)` below 1, so 600x1400 gets drawers 172 px wide, not 220), and its garden window is no wider than the window.
- **A phone on its side narrower than 760 px** (667x375) has drawers of `floor((W - 160 - RAIL - 14 - 28 - 20) / 3)` px, so the cabinet's cornice stays 6 px clear of the Grown-ups plate at the top of the right rail; the garden window (and the visitors in it) are left out when there is less than 90 px for it. Together stands left of the right rail, not at a fixed x.
- **The title's plaques** on a phone on its side are 268, 188 and 252 px wide and wrap onto a second row where they do not fit beside each other.
- **Confirm and the journal** end 3 px or more above the bottom of a 375 px window; the journal's arrows stand at the edges of a tablet narrower than 720 px, with 60 px tabs between them; a long drawer name on the intro closes up so its plate ends before Skip.
- **The Sorting Table's page tabs** are 60 px square on a tablet.

Round 6: the Sorting Table on a phone on its side shows two pairs at a time on three pages (the sixth disc, PAIRS 1-2, turns them), with 58 px cards, 56 px page tabs and the arrows beside the shelf cards; upright, its cards are 60 px and the tabs 60 px square (the arrows' words are left off there and on a phone on its side; the discs keep their names for a screen reader). `tableGeometry(vp)` in `scenes/table.js` is pure and `test/window-shapes.test.js` holds it at the ten shapes. Together stands at the foot of the left rail on a phone on its side, clear of the children. A tall narrow window (600x1400) has the cabinet in two columns of three bigger drawers. The Return's homes fit between the rails (141 px each at 667 wide) and stand clear of the leaf; on a narrow tablet they are scaled to the width. The last drawer's sheets are 56 px across at 667x375. `window.__sparkleGo(scene, args)` exists in the development server only, so a walk can open the Return and the Ending.

Still not changed: on a phone on its side only the first two or three saved drawers of the Sorting Table show beside the discs (the row has room for two or three of the twelve); a plate's lettering on the last drawer's sheets is 15.5 px in a 56 px sheet and wraps to three lines.
