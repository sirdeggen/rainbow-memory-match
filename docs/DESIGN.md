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
| Mending | A wrong home is never a failure. The visitor politely does not settle ("Too wet! A ladybird cannot swim."), the narrator says why in one true sentence, and the leaf returns to her. Trying again is the kind act. The same holds in the puzzles: taking a pair apart (tap a mounted card, or Undo) is how a pair that did not work is put right. |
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
- All facts are checked (section 4 lists species and Latin names; every claim in a `say` line is true for the named species).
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
      "react": [{"who":"narrator","text":"Too wet! A ladybird cannot swim. Try another place."}]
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
     {"who":"audrey","text":"Its big jaws are only for show."},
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
  "hint2": [{"who":"narrator","text":"Its partner is somewhere in this row."}],
  "hint3": [{"who":"narrator","text":"Let me show you."}],
  "returnPrompt": [{"who":"narrator","text":"Carry it to a home. Gently."}],
  "undone": [{"who":"narrator","text":"Undone."}],
  "welcomeBack": [{"who":"narrator","text":"Welcome back, Audrey."}],
  "newGame": [{"who":"narrator","text":"Begin again? Your drawers will be emptied."}],
  "tableIntro": [{"who":"narrator","text":"Put two specimens on the table."}],
  "tableUnknown": [{"who":"narrator","text":"I do not know that pair. Try another."}],
  "tableSaved": [{"who":"narrator","text":"Your drawer is saved."}],
  "tablePlay": [{"who":"narrator","text":"Let's play your drawer."}],
  "journalEmpty": [{"who":"narrator","text":"This page is waiting for its drawer."}],
  "turnAudrey": [{"who":"audrey","text":"My turn."}],
  "turnMia": [{"who":"mia","text":"My turn."}],
  "together": [{"who":"narrator","text":"Together, you found them all."}],
  "drawerDone": [{"who":"narrator","text":"This drawer is finished. Stay, or choose where next."}]
 },
 "respell": {
  "cygnet": "SIG-net",
  "leveret": "LEV-er-it",
  "chrysalis": "KRIS-uh-lis",
  "arachnid": "uh-RAK-nid",
  "crustacean": "kruss-TAY-shun",
  "ginkgo": "GINK-oh",
  "yew": "you",
  "sycamore": "SICK-uh-more",
  "stickleback": "STICK-ul-back",
  "deciduous": "dih-SID-yoo-us",
  "rosettes": "roh-ZETS",
  "froglet": "FROG-let",
  "hawthorn": "HAW-thorn",
  "haws": "hawz",
  "haw": "haw",
  "aphids": "AY-fidz",
  "honeysuckle": "HUN-ee-suk-ul",
  "larch": "larch",
  "leopard": "LEP-erd",
  "badger": "BAJ-er",
  "heron": "HERR-un",
  "otter": "OTT-er",
  "ladybird": "LAY-dee-burd",
  "hedgehog": "HEJ-hog",
  "moth": "moth"
 }
}
```

### 2.6 The ending

After the last visitor is home the Great Hall dissolves to night. Windows are open to the garden; the five visitors are small living shapes in it (the ladybird still on the roses, the hedgehog's snout in the leaves, the beetle on the logs, ripples on the pond, the moth in the honeysuckle). Wick is glad on his perch with feathers fluffed. Audrey and Mia sit on the desk steps. The `ending` lines play one by one (tap to advance). The Keeper's note is lettered on a card on the desk; a new brass plate on the cabinet reads "Audrey's Drawer" (the Sorting Table). The scene then rests: three buttons (Stay, Journal, Sorting Table) and Home. The game does not end; the museum is hers to visit.

### 2.7 What the grown-up is told (the note behind the corner button)

- **What this teaches**: sorting by relation (young and adult, animal and trace, part and whole, seed and tree, stage and stage), true names (cygnet, chrysalis, deciduous), counting evidence, and remembering where things are.
- **A question to talk about**: "Which two cards belong together, and how do you know?"
- **Away from the screen**: "Go outside and find one footprint, leaf, feather or shell. Who or what does it belong to?"
- **Credits**: engravings, paintings and sounds are made in code for this game; fonts Goudy Bookletter 1911 (Barry Schwartz) and Andika (SIL), both under the SIL Open Font License; the voice line `VOICE_CREDIT` from `src/sound.js`; the facts were checked against standard references.
