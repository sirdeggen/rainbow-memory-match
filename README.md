# Rainbow Memory Match

A cabinet of wonders to put in order. The Old Oak Museum has moved house and the movers shook up its natural-history cabinet. Audrey, her friend Mia and Wick the barn owl pair engraved specimen cards, hand-tinted with watercolour, drawer by drawer: a baby and its parent, an animal and its footprint, a leaf and its tree, an egg and its bird, three stages of a change, and rings of cards in which every card fits two neighbours. After each drawer a living visitor has wandered in, and it must be carried to a home where it can live.

Hub tile name: **Memory Cabinet**. Standalone iPad web game (PWA) split out from the [Sparkle Games launcher](https://sparkle-games.vercel.app).

## How to play

- **Lift** a card (tap it, or drag it) and **lay** one card on another: a silk thread tightens if they belong together and hangs slack if they do not.
- In memory puzzles the drawer is open first; press CLOSE when you have looked, and LOOK AGAIN whenever you like. There are no timers.
- Hold a card to look at it closer. Tap a pinned pair and press UNPIN to take it apart; UNDO is unlimited.
- HINT gives three steps: look here, a little more, show me. Nothing is counted.
- Five drawers (red, yellow, green, blue, violet), sixteen designed puzzles, a Field Journal, a garden window for the visitors she returned, and the orange **Sorting Table** where she makes and saves memory drawers of her own. A kind two-player turn mode (TOGETHER) is on the desk.

## Develop

```bash
npm install
npm run dev
```

## Test, build, check

```bash
npm test                          # logic, solver, save, story, art, sound, assets
npm run build                     # vite build + service-worker stamp
node scripts/verify-puzzles.mjs   # the sixteen puzzles against docs/DESIGN.md
npm run icons                     # renders scripts/icon.svg into public/icons (needs sharp)
node ../sparkle-studio/qa/gate.mjs rainbow-memory-match   # acceptance gate (uses scripts/play.mjs)
```

`docs/DESIGN.md` is the design document; the puzzle, story and catalogue data in `src/games/rainbow-memory-match/data/` equal the blocks in it (a test checks this).

## For grown-ups

What it teaches: sorting by relation (young and adult, animal and trace, part and whole, seed and tree, stage and stage), true names (cygnet, chrysalis, deciduous), counting evidence, and remembering where things are. A question to talk about: "Which two cards belong together, and how do you know?" Away from the screen: find one footprint, leaf, feather or shell outdoors and work out who or what it belongs to.

## Credits

All pictures, textures and sounds are made in code for this game. Fonts: Goudy Bookletter 1911 (Barry Schwartz) and Andika (SIL International), both under the SIL Open Font License (see `public/fonts/OFL-*.txt`). The voices are made by a computer (Supertonic 3). The facts are standard natural-history knowledge for a northern-European garden.
