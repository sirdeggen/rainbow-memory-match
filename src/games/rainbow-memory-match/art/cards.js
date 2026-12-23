// Card faces: engraved pictures, words and numbers, plus the oxblood back and the mounted brass.
import { renderSpecimen } from './specimen.js';
import { plateSvg } from './plate.js';
import { texture } from './textures.js';
import { INK } from './svg.js';

const cache = new Map();
const key = (c, w, dpr) => `${c.face}:${c.art || c.label}@${Math.round(w)}x${dpr}`;
const dprNow = () => Math.min(globalThis.devicePixelRatio || 1, 2);

function loadImage(url) {
  return new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('paper failed')); i.src = url; });
}

async function paperFor(w, dpr) {
  const url = URL.createObjectURL(new Blob([plateSvg(null)], { type: 'image/svg+xml' }));
  try {
    const img = await loadImage(url);
    const c = document.createElement('canvas');
    c.width = Math.round(w * dpr); c.height = Math.round(w * 1.25 * dpr);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    return c;
  } finally { URL.revokeObjectURL(url); }
}

const LONGEST = ['crustacean', 'arachnid', 'leveret', 'mammal', 'insect'];
const NUM = { Two: 2, Four: 4, Six: 6, Eight: 8, Ten: 10 };

async function textFace(card, w, dpr) {
  const c = await paperFor(w, dpr);
  const x = c.getContext('2d');
  const s = c.width / 100;
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = INK;
  if (card.face === 'word') {
    try { await Promise.all([document.fonts.load('700 40px Andika'), document.fonts.load('40px "Goudy Bookletter 1911"')]); } catch { /* use the fallback face */ }
    // one size for every word on every card, set by the longest word in the game, so no card looks pasted on
    const font = (n) => `${n}px "Goudy Bookletter 1911", Georgia, serif`;
    x.font = font(100);
    const longest = Math.max(...LONGEST.map((w) => x.measureText(w).width));
    const size = Math.min(28 * s, (74 * s * 100) / longest);
    x.font = font(size);
    x.fillText(card.label, 50 * s, 56 * s);
    x.strokeStyle = INK; x.globalAlpha = 0.6; x.lineWidth = 0.5 * s;
    for (const y of [36, 74]) { x.beginPath(); x.moveTo(20 * s, y * s); x.lineTo(80 * s, y * s); x.stroke(); }
    x.globalAlpha = 0.7; x.beginPath(); x.arc(50 * s, 27 * s, 1.6 * s, 0, 6.3); x.fill();
    x.beginPath(); x.arc(44 * s, 27 * s, 1 * s, 0, 6.3); x.arc(56 * s, 27 * s, 1 * s, 0, 6.3); x.fill();
  } else {
    const n = NUM[card.label] || 0;
    // Andika has a plain '1' and a lining '0': Goudy's old-style one reads as a capital I
    try { await document.fonts.load('700 40px Andika'); } catch { /* use the fallback face */ }
    x.font = `700 ${84 * s * 0.8}px Andika, "Trebuchet MS", sans-serif`;
    x.fillText(String(n), 50 * s, 46 * s);
    const rows = n > 5 ? 2 : 1; const per = Math.ceil(n / rows);
    const tints = ['#B8323F', '#3A5CA8', '#6B8F3A', '#D29A2E', '#7A4F9A'];
    for (let i = 0; i < n; i += 1) {
      const row = Math.floor(i / per); const col = i % per;
      const cnt = row === rows - 1 ? n - per * row : per;
      const px = 50 + (col - (cnt - 1) / 2) * 12; const py = 80 + row * 10 - (rows - 1) * 4;
      x.fillStyle = tints[i % 5]; x.globalAlpha = 0.85; x.beginPath(); x.arc(px * s, py * s, 3.4 * s, 0, 6.3); x.fill();
      x.globalAlpha = 0.9; x.strokeStyle = INK; x.lineWidth = 0.5 * s; x.stroke();
    }
  }
  x.globalAlpha = 1;
  return c;
}

/** Resolves a canvas with the card's face. */
export function cardFace(card, w, dpr = dprNow()) {
  const k = key(card, w, dpr);
  if (cache.has(k)) return cache.get(k);
  const job = card.face === 'picture' ? renderSpecimen(card.art, w, dpr) : textFace(card, w, dpr);
  cache.set(k, job);
  job.catch(() => cache.delete(k));
  if (cache.size > 80) cache.delete(cache.keys().next().value);
  return job;
}

export function clearFaces() { cache.clear(); }

/** The oxblood leather back (all backs in a puzzle are the same), with the drawer's ribbon stripe. */
export function cardBack(w, ribbon = '#B8323F', dpr = dprNow()) {
  const W = Math.round(w * dpr); const H = Math.round(w * 1.25 * dpr);
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d'); const s = W / 100;
  const rr = (X, Y, w2, h2, r) => { x.beginPath(); x.roundRect(X * s, Y * s, w2 * s, h2 * s, r * s); };
  x.save(); rr(1, 1, 98, 123, 4); x.clip();
  x.fillStyle = x.createPattern(texture('velvet'), 'repeat'); x.fillRect(0, 0, W, H);
  const sh = x.createLinearGradient(0, 0, W, H); sh.addColorStop(0, 'rgba(255,200,170,.14)'); sh.addColorStop(0.5, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,0,.35)');
  x.fillStyle = sh; x.fillRect(0, 0, W, H);
  x.restore();
  x.strokeStyle = '#2a0508'; x.lineWidth = s * 0.8; rr(1, 1, 98, 123, 4); x.stroke();
  for (const [inset, lw, col] of [[6, 1.1, '#E2BF63'], [8.6, 0.5, '#B8903A']]) { x.strokeStyle = col; x.lineWidth = lw * s; rr(inset, inset, 100 - inset * 2, 125 - inset * 2, 2); x.stroke(); }
  // compass rose
  x.save(); x.translate(50 * s, 66 * s); x.strokeStyle = '#E2BF63'; x.fillStyle = 'rgba(226,191,99,.85)'; x.lineWidth = 0.8 * s;
  x.beginPath(); x.arc(0, 0, 15 * s, 0, 6.3); x.stroke(); x.beginPath(); x.arc(0, 0, 11 * s, 0, 6.3); x.stroke();
  for (let i = 0; i < 8; i += 1) { x.save(); x.rotate((i * Math.PI) / 4); const L = i % 2 ? 11 : 19; x.beginPath(); x.moveTo(0, -L * s); x.lineTo(2.6 * s, -3 * s); x.lineTo(0, 0); x.lineTo(-2.6 * s, -3 * s); x.closePath(); if (i % 2 === 0) x.fill(); else x.stroke(); x.restore(); }
  x.restore();
  // brass corners
  x.fillStyle = '#C79F45';
  for (const [cx, cy, sx, sy] of [[3, 3, 1, 1], [97, 3, -1, 1], [3, 122, 1, -1], [97, 122, -1, -1]]) {
    x.beginPath(); x.moveTo(cx * s, cy * s); x.lineTo((cx + sx * 13) * s, cy * s); x.lineTo((cx + sx * 13) * s, (cy + sy * 2.4) * s); x.lineTo((cx + sx * 2.4) * s, (cy + sy * 2.4) * s); x.lineTo((cx + sx * 2.4) * s, (cy + sy * 13) * s); x.lineTo(cx * s, (cy + sy * 13) * s); x.closePath(); x.fill();
    x.strokeStyle = '#4A3210'; x.lineWidth = 0.5 * s; x.stroke();
  }
  x.fillStyle = ribbon; x.fillRect(36 * s, 12 * s, 28 * s, 6 * s); x.strokeStyle = '#E2BF63'; x.lineWidth = 0.7 * s; x.strokeRect(36 * s, 12 * s, 28 * s, 6 * s);
  return c;
}
