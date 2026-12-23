// The silk thread between two pinned cards: a quadratic curve whose sag is a damped spring.
// Taut = the ribbon colour; slack = dull umber (docs/DESIGN.md 3.5, 6.3).
export const SAG_TAUT = 4;
export const SAG_SLACK = 34;

export function threadPath(a, b, sag) {
  const mx = (a.x + b.x) / 2; const my = (a.y + b.y) / 2 + sag;
  return `M${a.x.toFixed(1)} ${a.y.toFixed(1)}Q${mx.toFixed(1)} ${my.toFixed(1)} ${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
}

export function createThread({ a, b, sag = SAG_SLACK, taut = false, color = '#B8323F', beads = null }) {
  return { a, b, sag, v: 0, target: taut ? SAG_TAUT : SAG_SLACK, taut, color, sway: 0, beads, life: 1 };
}

/** One step of the spring (k 320, c 18); slack threads also sway. Returns true while it still moves. */
export function stepThread(t, dtMs, timeMs) {
  const dt = Math.min(dtMs, 33) / 1000;
  const k = 320; const c = 18;
  t.v += ((t.target - t.sag) * k - t.v * c) * dt;
  t.sag += t.v * dt;
  if (t.sway > 0) t.sway = Math.max(0, t.sway - dt / 1.2);
  const wobble = t.sway > 0 ? Math.sin(timeMs / 1000 * 3 * Math.PI * 2) * 10 * t.sway : 0;
  t.draw = t.sag + wobble;
  return Math.abs(t.target - t.sag) > 0.05 || Math.abs(t.v) > 0.5 || t.sway > 0;
}

/** SVG for one thread: shadow, silk, highlight, beads and brass pins. */
export function threadSvg(t) {
  const sag = t.draw ?? t.sag;
  const d = threadPath(t.a, t.b, sag);
  const col = t.taut ? t.color : '#8A7A66';
  const sh = threadPath({ x: t.a.x + 2, y: t.a.y + 5 }, { x: t.b.x + 2, y: t.b.y + 5 }, sag);
  let s = `<path d="${sh}" fill="none" stroke="rgba(0,0,0,.45)" stroke-width="3.4" stroke-linecap="round" style="filter:blur(2px)"/>`;
  s += `<path d="${d}" fill="none" stroke="rgba(18,8,4,.6)" stroke-width="6.4" stroke-linecap="round"/>`;
  s += `<path d="${d}" fill="none" stroke="${col}" stroke-width="3" stroke-linecap="round"/>`;
  if (t.taut) s += `<path d="${threadPath({ x: t.a.x, y: t.a.y - 0.8 }, { x: t.b.x, y: t.b.y - 0.8 }, sag)}" fill="none" stroke="#FFF2B0" stroke-width=".7" stroke-linecap="round" opacity=".8"/>`;
  if (t.beads) {
    t.beads.forEach((filled, i) => {
      const u = (i + 1) / (t.beads.length + 1);
      const x = (1 - u) * (1 - u) * t.a.x + 2 * u * (1 - u) * ((t.a.x + t.b.x) / 2) + u * u * t.b.x;
      const y = (1 - u) * (1 - u) * t.a.y + 2 * u * (1 - u) * ((t.a.y + t.b.y) / 2 + sag) + u * u * t.b.y;
      s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4.2" fill="${filled ? t.color : 'none'}" stroke="${filled ? '#4A3210' : t.color}" stroke-width="1.6"/>`;
    });
  }
  for (const p of [t.a, t.b]) {
    s += `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="5" fill="#E2BF63" stroke="#4A3210" stroke-width="1.4"/><circle cx="${(p.x - 1.4).toFixed(1)}" cy="${(p.y - 1.5).toFixed(1)}" r="1.6" fill="#FFF1B4"/>`;
  }
  return s;
}
