// Short lines for the table. They name what happened. They never grade it,
// and they are never awaited: speak() settles on its own if the iPad is quiet.

import { createVoice } from '../../sound.js';

export const LINES = Object.freeze({
  look: 'Take a look.',
  more: 'One more look.',
  together: 'All together.',
  next: 'This one next.',
});

export function createSpeech(audio) {
  const voice = createVoice({ audio, game: 'rainbow-memory-match' });
  return {
    look() {
      voice.speak(LINES.look, { who: 'mommy' });
    },
    more() {
      voice.speak(LINES.more, { who: 'audrey' });
    },
    together() {
      voice.speak(LINES.together, { who: 'mommy' });
    },
    next() {
      voice.speak(LINES.next, { who: 'daddy' });
    },
    /** The toy's name, spoken as a label. */
    name(text) {
      if (text) voice.speak(text, { who: 'audrey' });
    },
    prepare(names) {
      const items = [
        { text: LINES.look, who: 'mommy' },
        { text: LINES.more, who: 'audrey' },
        { text: LINES.together, who: 'mommy' },
        { text: LINES.next, who: 'daddy' },
      ];
      for (const text of names || []) {
        if (text) items.push({ text, who: 'audrey' });
      }
      voice.prepare(items);
    },
    destroy() {
      voice.destroy();
    },
  };
}
