// Every line is shown and spoken. speak() never rejects and is never awaited by the game's logic (docs 7.4).
import { createVoice } from '../../sound.js';
import { respellFor } from './logic/story.js';

export function createSpeech(audio) {
  const voice = createVoice({ audio, game: 'rainbow-memory-match' });
  let on = true;
  return {
    get on() { return on; },
    setOn(v) { on = !!v; if (!on) voice.cancel(); },
    /** line: { who, text } */
    say(line) {
      if (!on || !line?.text) return;
      voice.speak(line.text, { who: line.who || 'narrator', respell: respellFor(line.text) });
    },
    /** A card's name, quietly, unless something important is being read. */
    label(text) { if (on && text) voice.speak(text, { who: 'audrey', respell: respellFor(text) }); },
    cancel() { voice.cancel(); },
    destroy() { voice.destroy(); },
    prepare(lines) {
      if (!on) return;
      voice.prepare((lines || []).filter(Boolean).map((l) => ({ text: l.text, who: l.who || 'narrator', respell: respellFor(l.text) })));
    },
  };
}
