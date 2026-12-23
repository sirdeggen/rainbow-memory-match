// Furniture textures, drawn once per session on canvases (docs/DESIGN.md 6.3) and handed to CSS as images.
import { rng } from '../logic/order.js';

const made = new Map();
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

export function wood(c, seed, w, h) {
  const x = c.getContext('2d'); const r = rng(seed);
  const g = x.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, '#7b3a1f'); g.addColorStop(0.5, '#5e2a17'); g.addColorStop(1, '#4a2012');
  x.fillStyle = g; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 1800; i += 1) {
    const y0 = r() * h; const amp = 2 + r() * 14; const f = 0.003 + r() * 0.012; const ph = r() * 6.28; const a = 0.04 + r() * 0.14;
    x.strokeStyle = r() < 0.5 ? `rgba(20,6,2,${a})` : `rgba(150,80,40,${a * 0.7})`;
    x.lineWidth = 0.3 + r() * 2.2; x.beginPath();
    for (let X = 0; X <= w; X += 14) {
      const Y = y0 + Math.sin(X * f + ph) * amp + Math.sin(X * f * 2.7 + ph * 2) * amp * 0.35;
      if (X) x.lineTo(X, Y); else x.moveTo(X, Y);
    }
    x.stroke();
  }
  for (let k = 0; k < 3; k += 1) {
    const cx = r() * w; const cy = r() * h;
    for (let n = 1; n < 9; n += 1) { x.strokeStyle = 'rgba(25,8,3,0.07)'; x.lineWidth = 1; x.beginPath(); x.ellipse(cx, cy, n * 28, n * 9, 0, 0, 6.28); x.stroke(); }
  }
  const v = x.createRadialGradient(w * 0.45, h * 0.4, h * 0.2, w * 0.5, h * 0.5, w * 0.7);
  v.addColorStop(0, 'rgba(255,190,120,0.10)'); v.addColorStop(1, 'rgba(0,0,0,0.45)');
  x.fillStyle = v; x.fillRect(0, 0, w, h);
}

export function felt(c, seed, w, h, base = '#24402E') {
  const x = c.getContext('2d'); const r = rng(seed);
  x.fillStyle = base; x.fillRect(0, 0, w, h);
  const id = x.getImageData(0, 0, w, h);
  for (let i = 0; i < id.data.length; i += 4) { const n = (r() - 0.5) * 26; id.data[i] += n * 0.6; id.data[i + 1] += n; id.data[i + 2] += n * 0.6; }
  x.putImageData(id, 0, 0);
  for (let i = 0; i < 1400; i += 1) {
    x.strokeStyle = `rgba(${r() < 0.5 ? '255,255,230' : '0,0,0'},.05)`; x.beginPath();
    const px = r() * w; const py = r() * h; x.moveTo(px, py); x.lineTo(px + (r() - 0.5) * 7, py + (r() - 0.5) * 7); x.stroke();
  }
}

export function velvet(c, seed, w, h, base = '#6E1520') {
  const x = c.getContext('2d'); const r = rng(seed);
  x.fillStyle = base; x.fillRect(0, 0, w, h);
  const id = x.getImageData(0, 0, w, h);
  for (let i = 0; i < id.data.length; i += 4) { const n = (r() - 0.5) * 20; id.data[i] += n; id.data[i + 1] += n * 0.3; id.data[i + 2] += n * 0.3; }
  x.putImageData(id, 0, 0);
  const g = x.createLinearGradient(0, 0, w, h);
  g.addColorStop(0.25, 'rgba(255,170,150,0)'); g.addColorStop(0.45, 'rgba(255,170,150,0.16)'); g.addColorStop(0.65, 'rgba(255,170,150,0)');
  x.fillStyle = g; x.fillRect(0, 0, w, h);
}

export function brass(c, w, h) {
  const x = c.getContext('2d');
  const g = x.createRadialGradient(w * 0.35, h * 0.28, 0, w * 0.5, h * 0.5, w * 0.7);
  g.addColorStop(0, '#FFF1B4'); g.addColorStop(0.18, '#E2BF63'); g.addColorStop(0.45, '#B8903A'); g.addColorStop(0.8, '#7D5C1F'); g.addColorStop(1, '#5B3F12');
  x.fillStyle = g; x.fillRect(0, 0, w, h);
}

const FACTORY = {
  mahogany: () => { const c = mk(512, 512); wood(c, 11, 512, 512); return c; },
  felt: () => { const c = mk(256, 256); felt(c, 5, 256, 256); return c; },
  velvet: () => { const c = mk(128, 128); velvet(c, 8, 128, 128); return c; },
};

export function texture(name) {
  if (!made.has(name)) made.set(name, FACTORY[name]());
  return made.get(name);
}

/** Put every texture on the root as a CSS custom property. */
export function installTextures(root = document.documentElement) {
  for (const name of Object.keys(FACTORY)) {
    root.style.setProperty(`--tex-${name}`, `url(${texture(name).toDataURL(name === 'velvet' ? 'image/png' : 'image/jpeg', 0.86)})`);
  }
}

/** A canvas filled with a texture at a size, for scene backdrops. */
export function paintTexture(ctx2d, name, x, y, w, h) {
  const pat = ctx2d.createPattern(texture(name), 'repeat');
  ctx2d.fillStyle = pat; ctx2d.fillRect(x, y, w, h);
}
