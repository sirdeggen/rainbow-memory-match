// Brass discs with label plates, plaques, and the caption plate: the controls of the cabinet.
import { bindPress } from '../../press.js';
import { glyph } from './art/glyphs.js';

export function h(tag, cls = '', attrs = {}, html = '') {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  for (const [k, v] of Object.entries(attrs)) if (v !== undefined && v !== null) e.setAttribute(k, v);
  if (html) e.innerHTML = html;
  return e;
}

/**
 * A brass disc with an engraved glyph and a label plate under it.
 * size: 72 (normal), 84 (main action), 64 (phone). `toggle` shows a selected pip.
 */
export function disc({ name, glyph: g, label, size = 72, onPress, toggle = false, repeat = false, aria }) {
  const b = h('button', `disc-btn s${size}`, { type: 'button', 'data-btn': name, 'aria-label': aria || label });
  b.style.setProperty('--d', `${size}px`);
  b.innerHTML = `<span class="disc"><span class="disc-face">${glyph(g, { size: Math.round(size * 0.52) })}</span><i class="pip"></i></span><span class="plate">${label}</span>`;
  if (toggle) b.setAttribute('aria-pressed', 'false');
  if (onPress) bindPress(b, onPress, { repeat });
  return b;
}

export function setGlyph(btn, g) {
  const f = btn.querySelector('.disc-face');
  const size = parseInt(btn.style.getPropertyValue('--d'), 10);
  f.innerHTML = glyph(g, { size: Math.round(size * 0.52) });
}

export function setLabel(btn, text) {
  btn.querySelector('.plate').textContent = text;
  btn.setAttribute('aria-label', text);
}

export function setOn(btn, on) {
  btn.classList.toggle('on', !!on);
  if (btn.hasAttribute('aria-pressed')) btn.setAttribute('aria-pressed', on ? 'true' : 'false');
}

export function setDisabled(btn, off) {
  btn.classList.toggle('off', !!off);
  btn.setAttribute('aria-disabled', off ? 'true' : 'false');
}

/** A wide oxblood plaque with an engraved picture, used for Begin, Continue and the choices. */
export function plaque({ name, glyph: g, label, sub = '', w = 260, hgt = 96, onPress, tone = 'oxblood' }) {
  const b = h('button', `plaque ${tone}`, { type: 'button', 'data-btn': name, 'aria-label': sub ? `${label}. ${sub}` : label });
  b.style.width = `${w}px`; b.style.height = `${hgt}px`;
  b.innerHTML = `<span class="pl-glyph">${glyph(g, { size: 44 })}</span><span class="pl-text"><b>${label}</b>${sub ? `<small>${sub}</small>` : ''}</span>`;
  if (onPress) bindPress(b, onPress);
  return b;
}

/** The laid-out width of a control (disc or its label plate, whichever is wider), so rows are spaced by real text. */
export function widthOf(btn, fallback = 72) {
  return btn.offsetWidth || fallback;
}

export function placeBox(el, x, y, w, hh) {
  el.style.left = `${Math.round(x)}px`;
  el.style.top = `${Math.round(y)}px`;
  if (w) el.style.width = `${Math.round(w)}px`;
  if (hh) el.style.height = `${Math.round(hh)}px`;
  return el;
}

/** A rectangle of an element in viewport px, for the test hook. */
export function rectOf(el) {
  const r = el.getBoundingClientRect();
  return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2), w: Math.round(r.width), h: Math.round(r.height) };
}
