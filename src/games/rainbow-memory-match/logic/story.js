// Lines, respelling for the voice, rotating miss lines, and indexes into the story.
import { STORY, CHAPTER, CHAPTER_IDS } from './data.js';

export const SYSTEM = STORY.system;
export const text = (key) => SYSTEM[key]?.[0]?.text || '';

/** The words of `map` that occur in `line`, as the voice's respell argument (or null). */
export function respellFor(line, map = STORY.respell) {
  const out = {};
  for (const [word, say] of Object.entries(map)) {
    if (new RegExp(`\\b${word}\\b`, 'i').test(line)) out[word] = say;
  }
  return Object.keys(out).length ? out : null;
}

/** Miss lines turn in order and never repeat twice in a row. */
export function createMissLines(lines = SYSTEM.miss) {
  let last = -1;
  return () => {
    last = (last + 1) % lines.length;
    return lines[last];
  };
}

export function allLines(node = STORY, out = []) {
  if (Array.isArray(node)) node.forEach((n) => allLines(n, out));
  else if (node && typeof node === 'object') {
    if (typeof node.text === 'string' && typeof node.who === 'string') out.push(node);
    for (const v of Object.values(node)) allLines(v, out);
  }
  return out;
}

export const nextChapter = (id) => CHAPTER_IDS[(CHAPTER_IDS.indexOf(id) + 1) % CHAPTER_IDS.length];
export const chapterNo = (id) => CHAPTER[id]?.no ?? 0;
