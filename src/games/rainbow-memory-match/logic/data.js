// The designed content, indexed once. The JSON files are the source of truth (docs/DESIGN.md 4.4).
import puzzlesFile from '../data/puzzles.json' with { type: 'json' };
import story from '../data/story.json' with { type: 'json' };
import catalogue from '../data/catalogue.json' with { type: 'json' };

export const PUZZLES = puzzlesFile.puzzles;
export const PUZZLE = Object.fromEntries(PUZZLES.map((p) => [p.id, p]));
export const CHAPTERS = story.chapters;
export const CHAPTER = Object.fromEntries(CHAPTERS.map((c) => [c.id, c]));
export const CHAPTER_IDS = CHAPTERS.map((c) => c.id);
export const STORY = story;
export const SPECIES = catalogue.species;
export const VIEWS = catalogue.views;

export const RIBBON = {
  red: '#B8323F', yellow: '#D9A92E', green: '#4F8A4A', blue: '#3A68A8', violet: '#7A4F9A', orange: '#D9782B',
};
export const RIBBONS = Object.keys(RIBBON);

export const puzzlesOf = (chapterId) => PUZZLES.filter((p) => p.chapter === chapterId);

export const setKey = (ids) => ids.slice().sort().join('+');

/** The sets a puzzle allows: its own, plus every pair inside each clique. Each carries a stable key. */
export function expandSets(p) {
  if (p._sets) return p._sets;
  const label = Object.fromEntries(p.cards.map((c) => [c.id, c.label]));
  const sets = (p.sets || []).map((s) => ({ ...s }));
  for (const q of p.cliques || []) {
    for (let i = 0; i < q.cards.length; i += 1) {
      for (let j = i + 1; j < q.cards.length; j += 1) {
        const a = q.cards[i];
        const b = q.cards[j];
        sets.push({ cards: [a, b], say: q.say.replace('{a}', label[a]).replace('{b}', label[b]) });
      }
    }
  }
  for (const s of sets) s.key = setKey(s.cards);
  Object.defineProperty(p, '_sets', { value: sets, enumerable: false });
  return sets;
}
