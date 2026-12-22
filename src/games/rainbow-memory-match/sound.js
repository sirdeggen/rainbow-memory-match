// Wooden mallets for the memory table. Every note goes through the shared
// mixer. A phrase is a few quiet sine partials plus a short wood tick.
// Extra taps are dropped so a flurry cannot stack into a harsh pile.

import { withMix } from '../../sound.js';

/** Loudest partial we will ask for. The mixer still has its own cap. */
export const MAX_GAIN = 0.045;

/** How many phrases may sound at once. */
export const MAX_PHRASES = 4;

const PHRASE_GAP_MS = 90;

export const PHRASES = Object.freeze({
  lift: Object.freeze([
    Object.freeze({ freq: 520, dur: 0.045, gain: 0.028, delay: 0, wood: true }),
  ]),
  land: Object.freeze([
    Object.freeze({ freq: 168, dur: 0.09, gain: 0.04, delay: 0, wood: true }),
    Object.freeze({ freq: 246, dur: 0.07, gain: 0.018, delay: 0.012 }),
  ]),
  deal: Object.freeze([
    Object.freeze({ freq: 196, dur: 0.1, gain: 0.03, delay: 0, wood: true }),
    Object.freeze({ freq: 294, dur: 0.08, gain: 0.02, delay: 0.05, wood: true }),
  ]),
  sweep: Object.freeze([
    Object.freeze({ freq: 392, dur: 0.12, gain: 0.026, delay: 0 }),
    Object.freeze({ freq: 330, dur: 0.14, gain: 0.022, delay: 0.08 }),
  ]),
  miss: Object.freeze([
    Object.freeze({ freq: 370, dur: 0.12, gain: 0.026, delay: 0 }),
    Object.freeze({ freq: 311, dur: 0.16, gain: 0.022, delay: 0.1 }),
  ]),
  hint: Object.freeze([
    Object.freeze({ freq: 659, dur: 0.12, gain: 0.028, delay: 0 }),
    Object.freeze({ freq: 784, dur: 0.14, gain: 0.022, delay: 0.08 }),
  ]),
  hintSoft: Object.freeze([
    Object.freeze({ freq: 784, dur: 0.1, gain: 0.02, delay: 0 }),
  ]),
  turn: Object.freeze([
    Object.freeze({ freq: 440, dur: 0.1, gain: 0.028, delay: 0 }),
    Object.freeze({ freq: 554, dur: 0.12, gain: 0.02, delay: 0.07 }),
  ]),
  turnLow: Object.freeze([
    Object.freeze({ freq: 349, dur: 0.1, gain: 0.028, delay: 0 }),
    Object.freeze({ freq: 440, dur: 0.12, gain: 0.02, delay: 0.07 }),
  ]),
  tap: Object.freeze([
    Object.freeze({ freq: 494, dur: 0.07, gain: 0.026, delay: 0, wood: true }),
  ]),
  together: Object.freeze([
    Object.freeze({ freq: 392, dur: 0.16, gain: 0.032, delay: 0 }),
    Object.freeze({ freq: 494, dur: 0.16, gain: 0.028, delay: 0.14 }),
    Object.freeze({ freq: 587, dur: 0.2, gain: 0.026, delay: 0.28 }),
    Object.freeze({ freq: 784, dur: 0.28, gain: 0.022, delay: 0.44 }),
  ]),
  crown: Object.freeze([
    Object.freeze({ freq: 523, dur: 0.18, gain: 0.03, delay: 0 }),
    Object.freeze({ freq: 659, dur: 0.22, gain: 0.022, delay: 0.1 }),
  ]),
});

function clampFreq(freq) {
  if (!Number.isFinite(freq)) return 440;
  return Math.max(140, Math.min(1600, freq));
}

/** The note a friend sings as the tile shows its face, plus a quiet answer on a pair. */
export function friendPhrase(freq, { golden = false, baby = false } = {}) {
  const root = clampFreq(freq);
  const notes = [
    { freq: root, dur: baby ? 0.09 : 0.16, gain: 0.036, delay: 0, wood: true },
  ];
  if (baby) notes.push({ freq: root, dur: 0.09, gain: 0.028, delay: 0.1, wood: true });
  return notes;
}

export function matchPhrase(freq, { golden = false } = {}) {
  const root = clampFreq(freq);
  const notes = [
    { freq: clampFreq(root * 1.5), dur: 0.2, gain: 0.026, delay: 0.02 },
    { freq: root, dur: 0.22, gain: 0.02, delay: 0 },
  ];
  if (golden) notes.push({ freq: clampFreq(root * 2), dur: 0.2, gain: 0.016, delay: 0.08 });
  return notes;
}

export function phraseIsQuiet(notes) {
  return Array.isArray(notes)
    && notes.length > 0
    && notes.length <= 6
    && notes.every((note) => note.gain <= MAX_GAIN && note.dur <= 0.4 && note.freq <= 1600);
}

let noiseCache = new WeakMap();

function noiseBuffer(ctx) {
  let buffer = noiseCache.get(ctx);
  if (buffer) return buffer;
  const length = Math.max(1, Math.floor(ctx.sampleRate * 0.08));
  buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) data[i] = Math.random() * 2 - 1;
  try {
    noiseCache.set(ctx, buffer);
  } catch {
    noiseCache = new WeakMap();
  }
  return buffer;
}

function env(ctx, dest, time, peak, attack, dur) {
  const gain = ctx.createGain();
  const safe = Math.max(0.0002, peak);
  gain.gain.setValueAtTime(0.0001, time);
  gain.gain.exponentialRampToValueAtTime(safe, time + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, time + Math.max(attack + 0.03, dur));
  gain.connect(dest);
  return gain;
}

function playNote(ctx, dest, time, note) {
  const t = time + (note.delay || 0);
  const dur = note.dur;
  const freq = clampFreq(note.freq);
  const nodes = [];
  const gain = env(ctx, dest, t, note.gain, 0.008, dur);
  const osc = ctx.createOscillator();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq, t);
  osc.connect(gain);
  osc.start(t);
  osc.stop(t + dur + 0.03);
  nodes.push(osc, gain);
  const partial = ctx.createOscillator();
  const pg = env(ctx, dest, t, note.gain * 0.16, 0.004, dur * 0.45);
  partial.type = 'sine';
  partial.frequency.setValueAtTime(clampFreq(freq * 2.02), t);
  partial.connect(pg);
  partial.start(t);
  partial.stop(t + dur * 0.5 + 0.02);
  nodes.push(partial, pg);
  if (note.wood && ctx.createBufferSource) {
    const source = ctx.createBufferSource();
    source.buffer = noiseBuffer(ctx);
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(Math.min(900, freq * 1.4), t);
    filter.Q.setValueAtTime(0.7, t);
    const ng = env(ctx, dest, t, note.gain * 0.55, 0.003, Math.min(0.05, dur));
    source.connect(filter);
    filter.connect(ng);
    source.start(t);
    source.stop(t + 0.06);
    nodes.push(source, filter, ng);
  }
  return nodes;
}

export function createTableSound(audio, { now = () => globalThis.performance?.now?.() ?? Date.now() } = {}) {
  let active = 0;
  let lastLand = -Infinity;
  const timers = new Set();

  function later(fn, ms) {
    const id = setTimeout(() => {
      timers.delete(id);
      fn();
    }, ms);
    timers.add(id);
  }

  function play(notes) {
    if (!phraseIsQuiet(notes) || active >= MAX_PHRASES) return false;
    active += 1;
    const end = Math.max(...notes.map((note) => (note.delay || 0) + note.dur));
    later(() => {
      active = Math.max(0, active - 1);
    }, end * 1000 + 60);
    withMix(audio, (ctx, dest, time) => {
      for (const note of notes) playNote(ctx, dest, time, note);
    });
    return true;
  }

  return {
    play,
    lift() { play(PHRASES.lift); },
    land() {
      const t = now();
      if (t - lastLand < PHRASE_GAP_MS) return false;
      lastLand = t;
      return play(PHRASES.land);
    },
    deal() { play(PHRASES.deal); },
    sweep() { play(PHRASES.sweep); },
    miss() { play(PHRASES.miss); },
    hint(soft) { play(soft ? PHRASES.hintSoft : PHRASES.hint); },
    turn(high) { play(high ? PHRASES.turn : PHRASES.turnLow); },
    tap() { play(PHRASES.tap); },
    friend(freq, opts) { play(friendPhrase(freq, opts)); },
    match(freq, opts) { play(matchPhrase(freq, opts)); },
    together() { play(PHRASES.together); },
    crown() { play(PHRASES.crown); },
    destroy() {
      for (const id of timers) clearTimeout(id);
      timers.clear();
      active = 0;
    },
  };
}
