// Light and weather on one canvas at 30 fps: dust in a beam, rain, falling leaves, petals, fireflies.
// Stops when the page is hidden; under reduced motion it paints one still frame and stops.
import { rng } from '../logic/order.js';

const KINDS = {
  little: { n: 24, make: (r, W, H) => ({ x: W * (0.3 + r() * 0.5), y: r() * H * 0.9, v: 4 + r() * 6, s: 1 + r() * 1.6, a: 0.2 + r() * 0.4, d: r() * 6 }), draw: dust },
  close: { n: 40, make: (r, W, H) => ({ x: r() * W, y: r() * H, v: 380 + r() * 240, s: 8 + r() * 14, a: 0.25 + r() * 0.3 }), draw: rain },
  trees: { n: 14, make: (r, W, H) => ({ x: r() * W, y: r() * H, v: 30 + r() * 30, s: 5 + r() * 5, a: 0.8, d: r() * 6, c: r() }), draw: leaves },
  change: { n: 16, make: (r, W, H) => ({ x: W * (0.5 + r() * 0.5), y: r() * H * 0.6, v: 14 + r() * 14, s: 3 + r() * 3, a: 0.9, d: r() * 6 }), draw: petals },
  last: { n: 3, make: (r, W, H) => ({ x: W * (0.2 + r() * 0.6), y: H * (0.4 + r() * 0.4), v: 10, s: 3, a: 1, d: r() * 6 }), draw: fireflies },
};
function dust(x, p, t) { x.fillStyle = `rgba(255,236,180,${p.a * (0.6 + 0.4 * Math.sin(t / 900 + p.d))})`; x.beginPath(); x.arc(p.x + Math.sin(t / 2400 + p.d) * 14, p.y, p.s, 0, 6.3); x.fill(); }
function rain(x, p) { x.strokeStyle = `rgba(220,235,240,${p.a})`; x.lineWidth = 1.2; x.beginPath(); x.moveTo(p.x, p.y); x.lineTo(p.x - 2, p.y + p.s); x.stroke(); }
function leaves(x, p, t) { x.save(); x.translate(p.x + Math.sin(t / 1300 + p.d) * 24, p.y); x.rotate(Math.sin(t / 900 + p.d)); x.fillStyle = ['#D29A2E', '#A8561E', '#8A3A18'][Math.floor(p.c * 3)]; x.globalAlpha = p.a; x.beginPath(); x.ellipse(0, 0, p.s * 1.6, p.s * 0.8, 0, 0, 6.3); x.fill(); x.strokeStyle = 'rgba(40,20,5,.5)'; x.stroke(); x.restore(); }
function petals(x, p, t) { x.save(); x.translate(p.x + Math.sin(t / 1600 + p.d) * 18, p.y); x.rotate(t / 1500 + p.d); x.fillStyle = 'rgba(247,215,224,.9)'; x.beginPath(); x.ellipse(0, 0, p.s, p.s * 0.55, 0, 0, 6.3); x.fill(); x.restore(); }
function fireflies(x, p, t) { const a = 0.35 + 0.65 * Math.max(0, Math.sin(t / 700 + p.d * 2)); const g = x.createRadialGradient(p.x + Math.sin(t / 3000 + p.d) * 30, p.y + Math.cos(t / 2600 + p.d) * 16, 0, p.x + Math.sin(t / 3000 + p.d) * 30, p.y + Math.cos(t / 2600 + p.d) * 16, 12); g.addColorStop(0, `rgba(255,246,170,${a})`); g.addColorStop(1, 'rgba(255,246,170,0)'); x.fillStyle = g; x.fillRect(p.x - 60, p.y - 40, 160, 100); }

export function createAtmosphere(parent, kind, vp) {
  const spec = KINDS[kind];
  if (!spec) return { destroy() {} };
  const c = document.createElement('canvas');
  c.className = 'atmos'; c.width = vp.w; c.height = vp.h;
  parent.appendChild(c);
  const x = c.getContext('2d');
  const r = rng(kind.length * 17 + 3);
  const ps = Array.from({ length: spec.n }, () => spec.make(r, vp.w, vp.h));
  let raf = 0; let last = 0; let dead = false;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const frame = (t) => {
    raf = 0;
    if (dead || document.hidden) return;
    if (t - last >= 33) {
      const dt = Math.min(0.1, (t - (last || t)) / 1000);
      last = t;
      x.clearRect(0, 0, c.width, c.height);
      for (const p of ps) {
        if (!reduce) { p.y += p.v * dt; if (p.y > vp.h + 20) { p.y = -20; p.x = r() * vp.w; } }
        spec.draw(x, p, t);
      }
    }
    if (!reduce) raf = requestAnimationFrame(frame);
  };
  const vis = () => { if (!document.hidden && !raf && !dead) raf = requestAnimationFrame(frame); };
  document.addEventListener('visibilitychange', vis);
  raf = requestAnimationFrame(frame);
  return { destroy() { dead = true; cancelAnimationFrame(raf); document.removeEventListener('visibilitychange', vis); c.remove(); }, canvas: c, frames: () => last };
}
