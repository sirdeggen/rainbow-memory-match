// A specimen card as a picture: SVG text -> Image -> canvas, cached (docs/DESIGN.md 6.3 performance rule).
import { VIEWS } from '../logic/data.js';
import { Plate, plateSvg } from './plate.js';
import { ANIMALS } from './specimen/animals.js';
import { FARM } from './specimen/farm.js';
import { BEASTS } from './specimen/beasts.js';
import { BIRDS } from './specimen/birds.js';
import { SMALL } from './specimen/small.js';
import { PLANTS } from './specimen/plants.js';

const DRAWERS = { ...ANIMALS, ...FARM, ...BEASTS, ...BIRDS, ...SMALL, ...PLANTS };

export function viewSeed(name) {
  let h = 7;
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) | 0;
  return Math.abs(h) % 1000;
}

/** The plate's SVG text for a view name (a key of the catalogue), or a blank card for null. */
export function specimenSvg(view) {
  if (!view) return plateSvg(null);
  const draw = DRAWERS[view];
  if (!draw) throw new Error(`no drawing for view ${view}`);
  const pl = new Plate();
  draw(pl, view);
  return plateSvg(pl, { seed: viewSeed(view) });
}

export const hasDrawing = (view) => !!DRAWERS[view];
export const viewNames = () => Object.keys(VIEWS);
export function registerDrawings(map) { Object.assign(DRAWERS, map); }

const cache = new Map();
const LRU = 48;

function loadImage(url) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('plate failed to load'));
    img.src = url;
  });
}

/** Resolves a canvas (cssWidth x cssWidth * 1.25 css px) with the engraving drawn on it. */
export function renderSpecimen(view, cssWidth, dpr = Math.min(globalThis.devicePixelRatio || 1, 2)) {
  const key = `${view}@${Math.round(cssWidth)}x${dpr}`;
  if (cache.has(key)) {
    const hit = cache.get(key);
    cache.delete(key); cache.set(key, hit);
    return hit;
  }
  const job = (async () => {
    const svg = specimenSvg(view);
    const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
    try {
      const img = await loadImage(url);
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(cssWidth * dpr);
      canvas.height = Math.round(cssWidth * 1.25 * dpr);
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
      return canvas;
    } finally {
      URL.revokeObjectURL(url);
    }
  })();
  cache.set(key, job);
  job.catch(() => cache.delete(key));
  while (cache.size > LRU) cache.delete(cache.keys().next().value);
  return job;
}

export function clearSpecimens() { cache.clear(); }
