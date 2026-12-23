// The grown-ups note: a letter on green leather, lit by a lamp. The only place in the game that scrolls.
import { h, disc, placeBox } from '../ui.js';
import { makeStage } from './common.js';
import { VOICE_CREDIT } from '../../../sound.js';
import { kind } from '../logic/layout.js';

export function mount(ctx, args = {}) {
  const { vp } = ctx;
  const phone = kind(vp) === 'phone'; const short = kind(vp) === 'short';
  const { el, ready } = makeStage(ctx, 'title', { dim: 0.72 });
  const note = h('article', 'note', { 'aria-label': 'A note for grown-ups' });
  note.dataset.ui = '1';
  note.innerHTML = `
    <h2>A note for grown-ups</h2>
    <h3>What this teaches</h3>
    <p>Sorting by relation: young and adult, animal and trace, part and whole, seed and tree, stage and stage. True names (cygnet, chrysalis, deciduous), counting evidence, and remembering where things are. LOOK AGAIN is the memory exercise she chooses; it is not a cheat and it costs nothing.</p>
    <h3>A question to talk about</h3>
    <p>"Which two cards belong together, and how do you know?"</p>
    <h3>Away from the screen</h3>
    <p>Go outside and find one footprint, leaf, feather or shell. Who or what does it belong to?</p>
    <h3>Credits</h3>
    <p>The engravings, paintings and sounds are made in code for this game. Fonts: Goudy Bookletter 1911 (Barry Schwartz) and Andika (SIL), both under the SIL Open Font License. ${VOICE_CREDIT} The facts are standard natural-history knowledge for a northern-European garden.</p>`;
  const top = phone ? 47 + 84 : 24 + 84; const bottom = phone ? 34 + 12 : 40;
  note.style.top = `${top}px`; note.style.bottom = `${bottom}px`;
  const wide = !phone && vp.w > vp.h; const nw = wide ? Math.min(920, vp.w - 48) : 640;
  if (wide) { note.classList.add('two'); note.style.top = `${24 + 114}px`; note.style.bottom = 'auto'; note.style.maxHeight = `${vp.h - 138 - 40}px`; }
  if (short) { note.classList.add('two'); note.style.top = '6px'; note.style.bottom = 'auto'; note.style.maxHeight = `${vp.h - 12}px`; }
  note.style.left = `${short ? 112 : phone ? 12 : Math.max(24, (vp.w - nw) / 2)}px`; note.style.right = `${short ? 112 : phone ? 12 : Math.max(24, (vp.w - nw) / 2)}px`;
  note.insertAdjacentHTML('beforeend', '<i class="fade"></i>');
  el.appendChild(note);
  const close = disc({ name: 'close', glyph: 'x', label: 'CLOSE', size: phone || short ? 64 : 72, onPress: () => { ctx.sound.play('tick'); ctx.go(args.from === 'cabinet' ? 'cabinet' : 'title'); } });
  close.style.right = `${phone || short ? 8 : 24}px`; close.style.top = `${(phone ? 47 : short ? 6 : 24) + 4}px`;
  const homeBtn = disc({ name: 'home', glyph: 'home', label: 'HOME', size: phone || short ? 64 : 72, onPress: () => { ctx.sound.play('tick'); ctx.speech.cancel(); ctx.onHome(); } });
  placeBox(homeBtn, phone || short ? 8 : 24, (phone ? 47 : short ? 6 : 24) + 4);
  el.append(homeBtn, close);
  return { ready, destroy() {}, state() { return {}; } };
}
