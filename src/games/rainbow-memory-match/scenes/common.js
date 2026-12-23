// What every scene shares: the stage with its room, figures, the top bar, and the caption plate.
import { h, disc, placeBox } from '../ui.js';
import { rasterRoom } from '../art/rooms.js';
import { personSvg, wickSvg } from '../art/characters.js';
import { kind } from '../logic/layout.js';

export function makeStage(ctx, roomId, { dim = 0 } = {}) {
  const el = h('div', `stage k-${kind(ctx.vp)}`);
  const bg = h('canvas', 'room');
  el.appendChild(bg);
  if (dim) el.appendChild(h('div', 'dim', {}, '')).style.opacity = String(dim);
  ctx.stage.appendChild(el);
  const ready = rasterRoom(roomId, ctx.vp.w, ctx.vp.h).then((c) => {
    bg.width = c.width; bg.height = c.height;
    bg.getContext('2d').drawImage(c, 0, 0);
    el.classList.add('lit');
  }).catch((e) => { console.error('room failed', roomId, e); el.classList.add('lit'); });
  return { el, ready };
}

/** A person or Wick as a positioned layer. Returns a handle with setPose(). */
export function figure(parent, who, { pose = 'idle', height = 280, x = 0, y = 0, bottom = null, crop = false, flip = false, z = 3, cls = '', look = 0 } = {}) {
  const el = h('div', `figure ${who} ${cls}`);
  const shadow = who !== 'wick' && !crop ? '<i class="gshadow"></i>' : '';
  const render = (p) => { el.innerHTML = shadow + (who === 'wick' ? wickSvg({ pose: p, height }) : personSvg(who, { pose: p, crop, height, look })); };
  render(pose);
  el.style.left = `${Math.round(x)}px`;
  if (bottom !== null) el.style.bottom = `${Math.round(bottom)}px`; else el.style.top = `${Math.round(y)}px`;
  el.style.zIndex = String(z);
  if (flip) el.classList.add('flip');
  if (crop) el.classList.add('crop');
  parent.appendChild(el);
  let cur = pose;
  return {
    el,
    get pose() { return cur; },
    setPose(p) { if (p !== cur) { cur = p; render(p); } },
    center() { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; },
  };
}

/** Top bar controls: Home first, then Back, in the same place in every scene. Returns the elements. */
export function topBar(ctx, parent, { back = null, backLabel = 'BACK' } = {}) {
  const phone = ctx.vp.w < 500;
  const short = kind(ctx.vp) === 'short';
  const size = phone || short ? 64 : 72;
  const x0 = phone || short ? 8 : 24;
  const y0 = (phone ? 47 : short ? 6 : 24) + 4;
  const home = disc({ name: 'home', glyph: 'home', label: 'HOME', size, onPress: () => { ctx.sound.play('tick'); ctx.speech.cancel(); ctx.onHome(); } });
  placeBox(home, x0, y0);
  parent.appendChild(home);
  const out = { home };
  if (back) {
    const b = disc({ name: 'back', glyph: 'back', label: backLabel, size, onPress: () => { ctx.sound.play('tick'); back(); } });
    parent.appendChild(b);
    // on a phone on its side Back stands under Home, in the left rail
    if (short) placeBox(b, x0, y0 + home.offsetHeight + 8); else placeBox(b, x0 + size + (phone ? 10 : 18), y0);
    out.back = b;
  }
  return out;
}

/** The caption plate: oxblood with a brass edge, a speaker disc and the line. Tap it to hear the line again. */
export function makeCaption(ctx, parent, { left, right, bottom, minH = 96, phone = ctx.vp.w < 500 } = {}) {
  const el = h('div', `caption${phone ? ' phone' : ''}`, { role: 'status', 'aria-live': 'polite', 'data-btn': 'caption' });
  const spk = h('button', 'speak', { type: 'button', 'aria-label': 'Hear it again', 'data-btn': 'speak' }, '<svg viewBox="0 0 40 40" width="30" height="30" fill="none" stroke="#F3DC8E" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M7 16h6l8-6v20l-8-6H7zM26 14a8 8 0 0 1 0 12M30 10a14 14 0 0 1 0 20"/></svg>');
  const txt = h('p', 'cap-text');
  el.append(spk, txt);
  el.style.left = `${left}px`; el.style.right = `${right}px`; el.style.bottom = `${bottom}px`; el.style.minHeight = `${minH}px`;
  parent.appendChild(el);
  let line = null;
  const repeat = () => { if (line) { ctx.speech.cancel(); ctx.speech.say(line); } };
  el.addEventListener('pointerdown', (e) => { if (e.target.closest('[data-ui]')) return; e.preventDefault(); e.stopPropagation(); repeat(); });
  return {
    el,
    say(l, { speak = true } = {}) {
      if (!l || !String(l.text || '').trim()) return; // never show a plate with nothing to read
      line = l; txt.textContent = l.text; ctx.captionText = l.text;
      el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop');
      if (speak) { ctx.speech.cancel(); ctx.speech.say(l); }
    },
    clear() { line = null; txt.textContent = ''; ctx.captionText = ''; },
    get line() { return line; },
  };
}

/** A queue of lines read one at a time, advanced by tapping the plate or calling next(). */
export function lineReader(caption, lines, done) {
  let i = 0;
  const show = () => caption.say(lines[i]);
  return {
    start() { if (!lines.length) done(); else show(); },
    next() { i += 1; if (i >= lines.length) { done(); return false; } show(); return true; },
    get index() { return i; },
    get last() { return i >= lines.length - 1; },
  };
}
