// Glass, brass and paper (docs/DESIGN.md section 7). Everything goes through the shared mixer with withMix.
// Phrases are data first (so a test can check every gain), then played with a bell, a plucked silk string,
// or filtered noise. Quiet by design: no partial above MAX_GAIN, at most MAX_PHRASES at once.
import { withMix } from '../../sound.js';

export const MAX_GAIN = 0.045;
export const MAX_PHRASES = 4;
const RETRIGGER_MS = 90;

export const SCALES = [
  [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25, 783.99, 880.0],
  [293.66, 349.23, 392.0, 440.0, 523.25, 587.33, 698.46, 783.99, 880.0, 1046.5],
  [349.23, 392.0, 440.0, 523.25, 587.33, 698.46, 783.99, 880.0, 1046.5, 1174.66],
  [392.0, 440.0, 493.88, 587.33, 659.25, 783.99, 880.0, 987.77, 1174.66, 1318.51],
  [329.63, 392.0, 440.0, 493.88, 587.33, 659.25, 783.99, 880.0, 987.77, 1174.66],
];

const hash = (s) => { let h = 5381; for (const ch of String(s)) h = (h * 33 + ch.charCodeAt(0)) >>> 0; return h; };

/** The chord for a set: degrees [d, d+2] (a pair) or [d, d+2, d+4] (a triple), d = hash(key) mod 6. */
export function chordFor(setKey, drawerNo = 1, size = 2) {
  const scale = SCALES[Math.max(0, Math.min(4, drawerNo - 1))];
  const d = hash(setKey) % 6;
  const degrees = size >= 3 ? [d, d + 2, d + 4] : [d, d + 2];
  return degrees.map((k) => scale[Math.min(9, k)]);
}

// voices: bell(deg or f, g) | pluck(f, g, damp) | noise(f, q, g, d, rev) | sine(f, f1, g, d)
export const PHRASES = Object.freeze({
  lift: [{ t: 'noise', f: 2200, q: 1, g: 0.03, d: 0.09 }],
  land: [{ t: 'sine', f: 180, f1: 120, g: 0.035, d: 0.06 }, { t: 'noise', f: 900, q: 0.7, g: 0.02, d: 0.012 }],
  whisk: [{ t: 'noise', f: 2200, q: 1, g: 0.025, d: 0.12, rev: true }],
  glass: [{ t: 'sine', f: 1568, g: 0.012, d: 0.08 }],
  pin: [{ t: 'sine', f: 2100, g: 0.02, d: 0.06 }, { t: 'sine', f: 3400, g: 0.012, d: 0.06 }],
  slack: [{ t: 'pluck', f: 247, g: 0.03, damp: 0.94, slide: true }],
  unpin: [{ t: 'sine', f: 3400, g: 0.012, d: 0.06 }, { t: 'sine', f: 2100, g: 0.02, d: 0.06, at: 0.06 }, { t: 'noise', f: 2200, q: 1, g: 0.02, d: 0.12, rev: true, at: 0.04 }],
  tick: [{ t: 'sine', f: 900, g: 0.02, d: 0.025 }, { t: 'noise', f: 3000, q: 1, g: 0.012, d: 0.008 }],
  drawer: [{ t: 'noise', f: 600, q: 0.6, g: 0.03, d: 0.35 }, { t: 'sine', f: 120, g: 0.03, d: 0.1, at: 0.33 }],
  page: [{ t: 'noise', f: 1200, q: 0.8, g: 0.02, d: 0.25 }],
  hint: [{ t: 'bell', deg: 4, g: 0.02 }, { t: 'bell', deg: 6, g: 0.02, at: 0.1 }],
  benchStep: [{ t: 'bell', deg: 5, g: 0.02 }],
  benchDone: [{ t: 'sine', f: 1400, g: 0.02, d: 0.04 }],
  chime: [0, 2, 4, 5, 7].map((deg, i) => ({ t: 'bell', deg, g: 0.03, at: i * 0.11, decay: i === 4 ? 0.9 : 0.5 })),
  hoot: [{ t: 'sine', f: 390, f1: 330, g: 0.025, d: 0.45, vib: true }, { t: 'sine', f: 390, f1: 330, g: 0.025, d: 0.45, vib: true, at: 0.75 }],
  lamp: [{ t: 'bell', deg: 6, g: 0.015 }, { t: 'bell', deg: 3, g: 0.015, at: 0.2 }],
  settle: [{ t: 'bell', deg: 5, g: 0.03 }, { t: 'bell', deg: 7, g: 0.03, at: 0.07 }, { t: 'bell', deg: 9, g: 0.03, at: 0.14 }],
  splash: [{ t: 'sine', f: 400, f1: 150, g: 0.03, d: 0.08 }, { t: 'sine', f: 1800, g: 0.01, d: 0.4, at: 0.1 }],
  knock: [{ t: 'sine', f: 140, g: 0.03, d: 0.04 }, { t: 'sine', f: 140, g: 0.03, d: 0.04, at: 0.12 }],
});

export const gainsOf = (name) => (PHRASES[name] || []).map((v) => v.g);
export const phraseIsQuiet = (name) => gainsOf(name).every((g) => g <= MAX_GAIN) && PHRASES[name].length <= 8;

let noiseBuf = new WeakMap();
function noise(ctx) {
  let b = noiseBuf.get(ctx);
  if (!b) {
    b = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.5), ctx.sampleRate);
    const d = b.getChannelData(0);
    for (let i = 0; i < d.length; i += 1) d[i] = Math.random() * 2 - 1;
    noiseBuf.set(ctx, b);
  }
  return b;
}

function gainEnv(ctx, dest, t, peak, attack, dur) {
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(attack + 0.02, dur));
  g.connect(dest);
  return g;
}

function bell(ctx, dest, t, f, g, decay = 1.1) {
  for (const [mul, amp] of [[1, 1], [2, 0.35], [3.01, 0.12]]) {
    const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(f * mul, t);
    o.connect(gainEnv(ctx, dest, t, Math.min(MAX_GAIN, g * amp), 0.004, decay / (mul > 1 ? mul * 0.7 : 1)));
    o.start(t); o.stop(t + decay + 0.05);
  }
}

// A lowpass inside a feedback loop must have no resonance. The default Q (1 dB) lifts some notes by 1.25,
// so the loop gain passes 1 and the sound grows into a scream. At this Q the filter never lifts anything.
export const LOOP_Q = -3.02;
export function pluck(ctx, dest, t, f, g, damp, slide) {
  const src = ctx.createBufferSource(); src.buffer = noise(ctx);
  const delay = ctx.createDelay(0.1); delay.delayTime.setValueAtTime(1 / f, t);
  if (slide) delay.delayTime.linearRampToValueAtTime((1 / f) * 1.06, t + 0.25);
  const fb = ctx.createGain(); fb.gain.setValueAtTime(Math.min(0.96, damp), t); fb.gain.setValueAtTime(0, t + 1.2);
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = slide ? 1200 : 3000; lp.Q.value = LOOP_Q;
  const out = gainEnv(ctx, dest, t, Math.min(MAX_GAIN, g), 0.004, 0.9);
  const burst = ctx.createGain(); burst.gain.setValueAtTime(1, t); burst.gain.setValueAtTime(0, t + 0.008);
  src.connect(burst); burst.connect(delay); delay.connect(lp); lp.connect(fb); fb.connect(delay); lp.connect(out);
  src.start(t); src.stop(t + 0.012);
}

function voice(ctx, dest, t0, v, scale) {
  const t = t0 + (v.at || 0);
  if (v.t === 'bell') bell(ctx, dest, t, v.f || scale[v.deg], v.g, v.decay || 1.1);
  else if (v.t === 'pluck') pluck(ctx, dest, t, v.f, v.g, v.damp, v.slide);
  else if (v.t === 'noise') {
    const s = ctx.createBufferSource(); s.buffer = noise(ctx);
    const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = v.f; bp.Q.value = v.q || 1;
    let g;
    if (v.rev) {
      g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(Math.min(MAX_GAIN, v.g), t + v.d * 0.9); g.gain.exponentialRampToValueAtTime(0.0001, t + v.d); g.connect(dest);
    } else g = gainEnv(ctx, dest, t, Math.min(MAX_GAIN, v.g), 0.01, v.d);
    s.connect(bp); bp.connect(g); s.start(t); s.stop(t + Math.min(0.5, v.d + 0.02));
  } else {
    const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(v.f, t);
    if (v.f1) o.frequency.exponentialRampToValueAtTime(v.f1, t + v.d);
    if (v.vib) { const l = ctx.createOscillator(); const lg = ctx.createGain(); l.frequency.value = 5; lg.gain.value = v.f * 0.0046; l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t + v.d + 0.05); }
    o.connect(gainEnv(ctx, dest, t, Math.min(MAX_GAIN, v.g), 0.006, v.d)); o.start(t); o.stop(t + v.d + 0.05);
  }
}

export function createCabinetSound(audio) {
  let mode = 1; // 0 off, 1 effects, 2 effects and ambience
  let active = 0;
  const last = new Map();
  let drawerNo = 1;
  let ambient = null;
  let ducked = 1;

  const live = () => mode > 0 && !(typeof document !== 'undefined' && document.hidden);

  function play(name, { drawer = drawerNo, delay = 0 } = {}) {
    if (!live()) return;
    const now = performance.now();
    if (now - (last.get(name) || -1e9) < RETRIGGER_MS) return;
    last.set(name, now);
    if (active >= MAX_PHRASES) return;
    const scale = SCALES[Math.max(0, Math.min(4, drawer - 1))];
    const voices = PHRASES[name];
    if (!voices) return;
    active += 1;
    setTimeout(() => { active = Math.max(0, active - 1); }, 700);
    withMix(audio, (ctx, dest, time) => { for (const v of voices) voice(ctx, dest, time + delay, v, scale); });
  }

  /** A pair or group joining: the string at the chord root, then a short strum of bells. */
  function join(setKey, drawer = drawerNo, size = 2, partial = false) {
    if (!live()) return;
    const notes = chordFor(setKey, drawer, size);
    withMix(audio, (ctx, dest, time) => {
      pluck(ctx, dest, time, notes[0] / 2, 0.04, 0.985, false);
      (partial ? notes.slice(0, 2) : notes).forEach((f, i) => bell(ctx, dest, time + 0.05 + i * 0.03, f, 0.03, 1.1));
    });
  }

  function stopAmbient() { if (ambient) { clearTimeout(ambient.timer); ambient = null; } }

  function startAmbient() {
    stopAmbient();
    if (mode !== 2) return;
    const no = drawerNo;
    const token = {};
    ambient = token;
    const step = () => {
      if (ambient !== token) return;
      if (!document.hidden) {
        withMix(audio, (ctx, dest, time) => {
          const blip = (f, g, d) => { const o = ctx.createOscillator(); o.frequency.value = f; o.connect(gainEnv(ctx, dest, time, g * ducked, 0.003, d)); o.start(time); o.stop(time + d + 0.05); };
          const hiss = (f, g, a, d) => { const s = ctx.createBufferSource(); s.buffer = noise(ctx); const fl = ctx.createBiquadFilter(); fl.type = 'bandpass'; fl.frequency.value = f; s.connect(fl); fl.connect(gainEnv(ctx, dest, time, g * ducked, a, d)); s.start(time); s.stop(time + 0.5); };
          if (no === 1) { blip(1200, 0.004, 0.03); if (Math.random() < 0.18) blip(3800 + Math.random() * 400, 0.006, 0.08); }
          else if (no === 2) hiss(2400, 0.008, 0.004, 0.04);
          else if (no === 3) hiss(600 + Math.random() * 400, 0.005, 0.3, 1.2);
          else if (no === 4) blip(100, 0.002, 1);
          else blip(4400, 0.003, 0.9);
        });
      }
      token.timer = setTimeout(step, no === 2 ? 700 + Math.random() * 1200 : 1000 + Math.random() * 600);
    };
    step();
  }

  return {
    play,
    join,
    setDrawer(no) { drawerNo = no; if (mode === 2) startAmbient(); },
    get mode() { return mode; },
    setMode(m) { mode = m; if (m === 2) startAmbient(); else stopAmbient(); },
    duck() { ducked = 0.4; },
    unduck() { ducked = 1; },
    pause: stopAmbient,
    resume() { if (mode === 2) startAmbient(); },
  };
}
