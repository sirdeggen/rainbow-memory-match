// Leaves, seeds, trees in summer and in winter, pondweed and soil.
import { spline, r2, INK, mix, ellipsePath } from '../svg.js';
import { rng } from '../../logic/order.js';
import { strip } from './body.js';
import { groundStrokes, fit } from './animals.js';

const TRUNK = '#6a4a30';

/** A leaf as a closed outline from a width profile, mirrored about a vertical midrib. */
function leafOutline(cx, base, tip, profile, n = 24) {
  const right = []; const left = [];
  for (let i = 0; i <= n; i += 1) {
    const t = i / n; const y = base + (tip - base) * t; const w = profile(t);
    right.push([cx + w, y]); left.push([cx - w, y]);
  }
  return spline([...right, ...left.reverse().slice(1, -1)], true, 0.5);
}
const midrib = (pl, cx, base, tip, veins = 7, spread = 0.9, wmax = 22) => {
  let d = `M${cx} ${base + 4}L${cx} ${tip}`;
  for (let i = 1; i <= veins; i += 1) { const t = i / (veins + 1); const y = base + (tip - base) * t; d += `M${cx} ${r2(y)}q${r2(wmax * spread * 0.5)} ${r2(-4)} ${r2(wmax * spread * Math.sin(Math.PI * t) ** 0.7)} ${r2(-8)}M${cx} ${r2(y)}q${r2(-wmax * spread * 0.5)} ${r2(-4)} ${r2(-wmax * spread * Math.sin(Math.PI * t) ** 0.7)} ${r2(-8)}`; }
  pl.line(d, 0.6, 0.8);
};

function sheet(pl, bg = '#F4EEDD') { void pl; void bg; }

const LEAVES = {
  oak(pl) {
    fit(pl, 1.0, 0);
    const d = leafOutline(50, 92, 12, (t) => 22 * Math.sin(Math.PI * Math.min(1, t * 1.05)) ** 0.7 * (0.6 + 0.4 * Math.abs(Math.cos(t * Math.PI * 4.6))) + (t < 0.08 ? 0 : 1.5));
    pl.shape(d, '#6B8F3A'); midrib(pl, 50, 92, 14, 8, 0.8, 20);
    pl.line('M50 92V100', 1.600, 1);
  },
  pine(pl) {
    fit(pl, 0.88, 4);
    pl.shape(strip([[22, 100], [50, 64], [84, 22]], [4, 3.400, 2.400]).d, '#8a5a3a', { w: 0.9 });
    for (const [x, y, a] of [[44, 74, -0.2], [62, 52, 0.1], [76, 34, 0.35]]) {
      pl.shape(spline([[x - 2, y + 3], [x, y - 5], [x + 3, y + 3], [x, y + 6]], true, 0.4), '#E4D6B0', { w: 0.7 });
      for (const o of [-0.09, 0.09]) {
        const ang = -1.7 + a + o * 2; const ex = x + Math.cos(ang) * 46; const ey = y + Math.sin(ang) * 46;
        pl.shape(strip([[x, y], [(x + ex) / 2 + o * 20, (y + ey) / 2], [ex, ey]], [3.200, 3, 1.200], { round: true }).d, '#2F6A4A', { w: 0.7 });
      }
    }
  },
  ginkgo(pl) {
    fit(pl, 1.0, 0);
    pl.shape(strip([[50, 100], [50, 82]], [2.600, 2.200]).d, '#9a7a3a', { w: 0.8, hatch: false });
    const pts = [[50, 82]];
    for (let i = 0; i <= 18; i += 1) { const a = Math.PI * (1.16 + (i / 18) * 0.68) - Math.PI; const rr = 46 * (1 + (i % 2 ? 0.02 : 0)); pts.push([50 + Math.sin((i / 18 - 0.5) * 2.6) * rr, 82 - Math.cos((i / 18 - 0.5) * 2.6) * rr * 0.9]); void a; }
    const d = spline(pts, true, 0.25);
    pl.shape(d, '#D9B13A');
    let v = ''; for (let i = 0; i < 22; i += 1) { const a = (i / 21 - 0.5) * 2.6; v += `M50 82L${r2(50 + Math.sin(a) * 44)} ${r2(82 - Math.cos(a) * 40)}`; }
    pl.inkClipped(d, `<path d="${v}" stroke="#241F2B" stroke-width=".45" fill="none" opacity=".8"/>`);
    pl.line('M50 82L50 44', 0.0, 0);
    pl.paint('<path d="M50 82L50 40" stroke="#F4EEDD" stroke-width="2.600" opacity=".7"/>');
  },
  holly(pl) {
    fit(pl, 1.0, 0);
    const pts = [];
    for (let i = 0; i < 28; i += 1) { const t = i / 28; const a = t * Math.PI * 2; const spine = i % 4 === 0 ? 1.18 : 1; pts.push([50 + Math.sin(a) * 22 * spine * (0.55 + 0.45 * Math.sin(a * 0.5 + 0.2) ** 2 + 0.3), 54 - Math.cos(a) * 40 * spine]); }
    const d = spline(pts, true, 0.2);
    pl.shape(d, '#2F7A4A');
    midrib(pl, 50, 94, 18, 6, 0.8, 16);
    pl.paint('<path d="M40 30Q36 54 42 74" stroke="#9FD0A8" stroke-width="3" fill="none" opacity=".7" stroke-linecap="round"/>');
    pl.crisp('<path d="M42 32Q38 54 43 72" stroke="#fff" stroke-width="1.400" fill="none" opacity=".6" stroke-linecap="round"/>');
    for (const [x, y] of [[66, 88], [74, 82]]) { pl.shape(ellipsePath(x, y, 5.200, 5.200), '#C8323A', { w: 0.9 }); pl.crisp(`<circle cx="${x - 1.500}" cy="${y - 1.600}" r="1" fill="#fff" opacity=".7"/>`); }
    pl.line('M50 94q10 6 20 -6', 1.200, 1);
  },
  sycamore(pl) {
    fit(pl, 1.0, 0);
    const lobes = [[-1.9, 38], [-1.0, 44], [0, 50], [1.0, 44], [1.9, 38]];
    const pts = [[50, 76]];
    for (const [a, len] of lobes) {
      const tx = 50 + Math.sin(a) * len * 0.92; const ty = 62 - Math.cos(a) * len * 0.92;
      pts.push([50 + Math.sin(a - 0.4) * len * 0.4, 62 - Math.cos(a - 0.4) * len * 0.4], [50 + Math.sin(a - 0.16) * len * 0.8, 62 - Math.cos(a - 0.16) * len * 0.8], [tx, ty], [50 + Math.sin(a + 0.16) * len * 0.8, 62 - Math.cos(a + 0.16) * len * 0.8]);
    }
    pts.push([50, 76]);
    const d = spline(pts, true, 0.18);
    pl.shape(d, '#6B8F3A');
    let v = ''; for (const [a, len] of lobes) v += `M50 66L${r2(50 + Math.sin(a) * len * 0.85)} ${r2(62 - Math.cos(a) * len * 0.85)}`;
    pl.line(v, 0.7, 0.9);
    pl.shape(strip([[50, 70], [50, 100]], [3, 2.400]).d, '#B8423A', { w: 0.8, hatch: false });
  },
  hawthorn(pl) {
    fit(pl, 1.0, 0);
    pl.shape(strip([[50, 100], [50, 84]], [2.400, 2]).d, '#7a5a3a', { w: 0.7, hatch: false });
    const d = spline([[50, 84], [30, 78], [20, 62], [32, 56], [24, 40], [38, 40], [40, 22], [50, 12], [60, 22], [62, 40], [76, 40], [68, 56], [80, 62], [70, 78]], true, 0.25);
    pl.shape(d, '#6B8F3A');
    midrib(pl, 50, 84, 16, 5, 0.9, 24);
    pl.line('M50 60L26 56M50 60L74 56M50 40L36 38M50 40L64 38', 0.6, 0.9);
  },
};
for (const k of Object.keys(LEAVES)) { const f = LEAVES[k]; LEAVES[k] = (pl) => { f(pl); }; }

// ----------------------------------------------------------------------------------------- seeds
const SEEDS = {
  acorn(pl) {
    fit(pl, 1.0, 0);
    pl.shape(strip([[50, 34], [56, 20], [74, 14]], [3, 2.600, 2.200]).d, '#7a5a3a', { w: 0.8, hatch: false });
    pl.shape(leafOutline(74, 18, 6, (t) => 8 * Math.sin(Math.PI * t) ** 0.8, 10), '#6B8F3A', { w: 0.6, hatch: false });
    const nut = spline([[50, 46], [66, 54], [68, 72], [58, 92], [50, 98], [42, 92], [32, 72], [34, 54]], true, 0.5);
    pl.shape(nut, '#B58A3C');
    pl.paint('<ellipse cx="44" cy="70" rx="3" ry="12" fill="#E8C878" opacity=".7"/>');
    const cup = spline([[28, 50], [34, 38], [50, 34], [66, 38], [72, 50], [66, 60], [50, 62], [34, 60]], true, 0.4);
    pl.shape(cup, '#7A5A2A');
    let h = ''; for (let i = 0; i < 9; i += 1) h += `M${r2(30 + i * 5)} 40l${r2(-3)} 18M${r2(30 + i * 5)} 40l${r2(3)} 18`; for (let k = 0; k < 4; k += 1) h += `M28 ${42 + k * 5}Q50 ${46 + k * 5} 72 ${42 + k * 5}`;
    pl.inkClipped(cup, `<path d="${h}" stroke="#241F2B" stroke-width=".7" fill="none"/>`);
  },
  'key-sycamore'(pl) {
    fit(pl, 1.0, 0);
    for (const sg of [-1, 1]) {
      pl.shape(ellipsePath(50 + sg * 5, 80, 6, 7), '#9A8A3A', { w: 0.9 });
      const wing = spline([[50 + sg * 8, 76], [50 + sg * 22, 52], [50 + sg * 34, 18], [50 + sg * 42, 24], [50 + sg * 40, 52], [50 + sg * 18, 80]], true, 0.5);
      pl.shape(wing, '#C8B070', { w: 0.9 });
      pl.inkClipped(wing, `<path d="M${50 + sg * 10} 76Q${50 + sg * 30} 50 ${50 + sg * 38} 22M${50 + sg * 18} 78Q${50 + sg * 36} 56 ${50 + sg * 41} 30" stroke="#6a5a2a" stroke-width=".7" fill="none"/>`);
    }
    pl.shape(strip([[50, 84], [50, 96]], [2.200, 2]).d, '#7a5a3a', { w: 0.7, hatch: false });
  },
  'cone-pine'(pl) {
    fit(pl, 1.0, 0);
    pl.shape(strip([[50, 12], [50, 28]], [3, 3]).d, '#6a4a30', { w: 0.7, hatch: false });
    const body = spline([[50, 26], [66, 38], [70, 62], [58, 88], [50, 96], [42, 88], [30, 62], [34, 38]], true, 0.5);
    pl.shape(body, '#8A5A3A');
    let d = '';
    for (let row = 0; row < 8; row += 1) for (let i = 0; i < 5; i += 1) { const y = 32 + row * 8.500; const x = 33 + i * 8.500 + (row % 2) * 4.200; d += `<path d="M${r2(x)} ${r2(y)}q${r2(4.200)} ${r2(-3)} ${r2(8.500)} 0q${r2(-1)} ${r2(6.500)} ${r2(-4.200)} ${r2(7.500)}q${r2(-4.200)} ${r2(-1)} ${r2(-4.300)} ${r2(-7.500)}z" fill="${(row + i) % 2 ? '#A66E48' : '#7a4a2a'}" stroke="${INK}" stroke-width=".6"/>`; }
    pl.clipped(body, d);
    pl.inkClipped(body, d.replace(/fill="[^"]*"/g, 'fill="none"'));
  },
  haw(pl) {
    fit(pl, 1.0, 0);
    pl.shape(strip([[8, 94], [30, 70], [54, 56], [82, 40]], [4, 3.200, 2.800, 2.200]).d, '#6a4a30', { w: 0.9 });
    for (const [x, y] of [[40, 66], [64, 48]]) pl.line(`M${x} ${y}l-4 -10l3 4`, 1.4, 1);
    pl.shape(leafOutline(30, 70, 40, (t) => 7 * Math.sin(Math.PI * t), 8), '#6B8F3A', { w: 0.6, hatch: false });
    for (const [x, y, r] of [[32, 78, 8], [50, 60, 8.500], [66, 46, 8], [48, 84, 7.500], [70, 66, 7.500]]) {
      pl.shape(ellipsePath(x, y, r, r * 1.05), '#B8323F', { w: 1 });
      pl.crisp(`<circle cx="${x - r * 0.35}" cy="${y - r * 0.4}" r="${r * 0.18}" fill="#fff" opacity=".7"/><circle cx="${x + r * 0.2}" cy="${y + r * 0.7}" r="1.200" fill="#3a1a10"/><path d="M${x + r * 0.2 - 2} ${y + r * 0.7}l4 0M${x + r * 0.2} ${y + r * 0.7 - 2}l0 4" stroke="#3a1a10" stroke-width=".6"/>`);
    }
  },
};

// ----------------------------------------------------------------------------------------- trees
function ground(pl, seed, tint = '#6B8F3A') { groundStrokes(pl, 92, 10, 90, seed, tint); }
function crown(pl, { cx, cy, rx, ry, lobes, phase = 0, fill, seed, bumps = 0.14 }) {
  const pts = [];
  for (let i = 0; i < lobes * 4; i += 1) { const a = (i / (lobes * 4)) * Math.PI * 2; const bump = 1 - bumps + bumps * (0.5 + 0.5 * Math.cos((a + phase) * lobes)); pts.push([cx + Math.cos(a) * rx * bump, cy + Math.sin(a) * ry * bump * (a > Math.PI * 0.1 && a < Math.PI * 0.9 ? 0.82 : 1)]); }
  const d = spline(pts, true, 0.4);
  pl.shape(d, fill);
  const r = rng(seed); let dd = '';
  for (let i = 0; i < 40; i += 1) { const a = r() * Math.PI * 2; const rr = Math.sqrt(r()); const x = cx + Math.cos(a) * rx * 0.85 * rr; const y = cy + Math.sin(a) * ry * 0.85 * rr; const s = 3 + r() * 3.500; dd += `M${r2(x - s)} ${r2(y)}q${r2(s)} ${r2(-s * 1.1)} ${r2(s * 2)} 0`; }
  pl.inkClipped(d, `<path d="${dd}" stroke="${INK}" stroke-width=".5" fill="none" opacity=".6"/>`);
  return d;
}
function trunk(pl, pts, ws, fill = TRUNK) {
  const st = strip(pts, ws, { round: false });
  pl.shape(st.d, fill, { w: 0.9 });
  let b = ''; for (let i = 0; i < 6; i += 1) b += `M${r2(pts[0][0] - ws[0] * 0.3 + i * 1.500)} ${r2(pts[0][1])}q-1 ${r2((pts[pts.length - 1][1] - pts[0][1]) / 2)} 0 ${r2(pts[pts.length - 1][1] - pts[0][1])}`;
  pl.inkClipped(st.d, `<path d="${b}" stroke="${INK}" stroke-width=".5" fill="none" opacity=".6"/>`);
  return st;
}

const TREES = {
  oak(pl) { fit(pl, 1.0, 0); ground(pl, 71); trunk(pl, [[50, 94], [50, 70], [48, 56]], [12, 9, 7]); pl.shape(strip([[50, 66], [32, 56]], [5, 3]).d, TRUNK, { w: 0.8 }); pl.shape(strip([[50, 62], [68, 52]], [5, 3]).d, TRUNK, { w: 0.8 }); crown(pl, { cx: 50, cy: 38, rx: 40, ry: 31, lobes: 8, fill: '#6B8F3A', seed: 3 }); },
  pine(pl) {
    fit(pl, 1.0, 0); ground(pl, 72);
    trunk(pl, [[48, 94], [50, 70], [52, 30]], [8, 6, 4.400], '#9a5a3a');
    pl.paint('<path d="M46 40l12 -6M48 52l10 -4" stroke="#C97A4A" stroke-width="2" opacity=".6"/>');
    for (const [cx, cy, rx, ry] of [[34, 36, 22, 8], [62, 26, 26, 9], [48, 14, 20, 8]]) crown(pl, { cx, cy, rx, ry, lobes: 5, fill: '#2F6A4A', seed: Math.round(cx), bumps: 0.18 });
    pl.paint('<path d="M18 28Q34 20 50 30M40 18Q60 10 80 20" stroke="#fff" stroke-width="1.500" fill="none" opacity="0"/>');
  },
  ginkgo(pl) {
    fit(pl, 1.0, 0); ground(pl, 73);
    trunk(pl, [[50, 94], [50, 70], [50, 56]], [8, 6, 5], '#8a6a4a');
    const d = crown(pl, { cx: 50, cy: 42, rx: 24, ry: 40, lobes: 7, fill: '#D9B13A', seed: 73, bumps: 0.16 });
    let f = ''; const r = rng(74);
    for (let i = 0; i < 16; i += 1) { const x = 32 + r() * 36; const y = 14 + r() * 56; f += `<path d="M${r2(x)} ${r2(y + 4)}Q${r2(x - 7)} ${r2(y - 2)} ${r2(x - 5)} ${r2(y - 6)}Q${r2(x)} ${r2(y - 9)} ${r2(x + 5)} ${r2(y - 6)}Q${r2(x + 7)} ${r2(y - 2)} ${r2(x)} ${r2(y + 4)}z" fill="none" stroke="#8a6a1a" stroke-width=".6"/>`; }
    pl.inkClipped(d, f);
  },
  holly(pl) {
    fit(pl, 1.0, 0); ground(pl, 74);
    trunk(pl, [[50, 94], [50, 84]], [5, 5]);
    const d = crown(pl, { cx: 50, cy: 56, rx: 30, ry: 38, lobes: 9, fill: '#2F7A4A', seed: 9, bumps: 0.12 });
    const r = rng(14); let b = '';
    for (let i = 0; i < 14; i += 1) b += `<circle cx="${r2(30 + r() * 40)}" cy="${r2(30 + r() * 52)}" r="2.200" fill="#C8323A" stroke="${INK}" stroke-width=".5"/>`;
    pl.inkClipped(d, b);
  },
  sycamore(pl) { fit(pl, 1.0, 0); ground(pl, 75); trunk(pl, [[50, 94], [50, 70], [50, 56]], [11, 8, 6]); crown(pl, { cx: 50, cy: 40, rx: 42, ry: 30, lobes: 7, fill: '#7DA244', seed: 21, phase: 0.5 }); },
  hawthorn(pl) {
    fit(pl, 1.0, 0); ground(pl, 76);
    trunk(pl, [[50, 94], [48, 76], [46, 66]], [8, 6, 5]);
    const d = crown(pl, { cx: 50, cy: 54, rx: 36, ry: 28, lobes: 6, fill: '#6B8F3A', seed: 27, bumps: 0.2 });
    const r = rng(30); let b = '';
    for (let i = 0; i < 26; i += 1) { const x = 18 + r() * 64; const y = 32 + r() * 44; b += i % 3 ? `<circle cx="${r2(x)}" cy="${r2(y)}" r="2.400" fill="#F4EEDD" stroke="#a89a7a" stroke-width=".4"/>` : `<circle cx="${r2(x)}" cy="${r2(y)}" r="2.200" fill="#B8323F" stroke="${INK}" stroke-width=".4"/>`; }
    pl.inkClipped(d, b);
    pl.line('M30 90l-4 -8M70 90l4 -8', 0.8, 1);
  },
};

// ----------------------------------------------------------------------------------------- winter
function winterBg(pl) {
  pl.ground('<rect x="8" y="8" width="84" height="90" fill="#C9D6E4" opacity=".7"/><path d="M8 84Q30 76 52 82T92 80V98H8z" fill="#F4F8FC"/><path d="M8 90Q40 84 92 88" stroke="#8FA4BA" stroke-width=".6" fill="none"/>');
  pl.ground('<path d="M14 94q10 -2 20 0M60 92q12 -3 24 0" stroke="#8FA4BA" stroke-width=".7" fill="none"/>');
}
function snowCap(pl, d) { pl.clipped(d, '<rect x="0" y="0" width="100" height="125" fill="none"/>'); }
function bare(pl, x, y, ang, len, depth, { spread, droop = 0, seed, trunkW = 5 }) {
  const r = rng(seed); const lines = [];
  const rec = (px, py, a, l, d) => {
    if (d <= 0 || l < 2.200) return;
    const ex = px + Math.cos(a) * l; const ey = py + Math.sin(a) * l;
    lines.push({ px, py, ex, ey, d });
    const n = d > 3 ? 2 : r() < 0.7 ? 2 : 3;
    for (let k = 0; k < n; k += 1) {
      const side = n === 2 ? (k ? 1 : -1) : k - 1;
      rec(ex, ey, a + side * spread * (0.6 + r() * 0.6) * (Math.PI / 180) + droop * 0.1 + (r() - 0.5) * 0.18, l * (0.68 + r() * 0.12), d - 1);
    }
  };
  rec(x, y, ang, len, depth);
  const byD = {};
  for (const l of lines) (byD[l.d] ||= []).push(`M${r2(l.px)} ${r2(l.py)}L${r2(l.ex)} ${r2(l.ey)}`);
  for (const [d, segs] of Object.entries(byD)) { const w = Math.max(0.6, trunkW * (+d / depth) ** 1.6); pl.inkRaw(`<path d="${segs.join('')}" stroke="${INK}" stroke-width="${r2(w + 0.9)}" stroke-linecap="round" fill="none"/>`); pl.paint(`<path d="${segs.join('')}" stroke="#8a6a4a" stroke-width="${r2(w)}" stroke-linecap="round" fill="none"/>`); }
  return lines;
}
const snowDots = (pl, n, seed) => { const r = rng(seed); let d = ''; for (let i = 0; i < n; i += 1) d += `<circle cx="${r2(10 + r() * 80)}" cy="${r2(10 + r() * 76)}" r="${r2(0.5 + r() * 0.7)}" fill="#fff"/>`; pl.crisp(`<g opacity=".8">${d}</g>`); };

const WINTER = {
  pine(pl) {
    winterBg(pl); fit(pl, 1.0, 0);
    trunk(pl, [[50, 92], [50, 60], [52, 30]], [7, 5.500, 4], '#a85a3a');
    for (const [cx, cy, rx, ry] of [[32, 40, 22, 8], [64, 30, 26, 9], [46, 16, 18, 7]]) { const d = crown(pl, { cx, cy, rx, ry, lobes: 5, fill: '#2F6A4A', seed: Math.round(cx), bumps: 0.16 }); pl.clipped(d, `<ellipse cx="${cx}" cy="${cy - ry * 0.55}" rx="${rx * 0.9}" ry="${ry * 0.45}" fill="#fff" opacity=".9"/>`); }
    snowDots(pl, 30, 4);
  },
  holly(pl) {
    winterBg(pl); fit(pl, 1.0, 0);
    trunk(pl, [[50, 92], [50, 84]], [5, 5]);
    const d = crown(pl, { cx: 50, cy: 56, rx: 30, ry: 38, lobes: 9, fill: '#2F7A4A', seed: 9, bumps: 0.12 });
    const r = rng(14); let b = '';
    for (let i = 0; i < 14; i += 1) b += `<circle cx="${r2(30 + r() * 40)}" cy="${r2(30 + r() * 52)}" r="2.200" fill="#C8323A" stroke="${INK}" stroke-width=".5"/>`;
    pl.inkClipped(d, b);
    pl.clipped(d, '<path d="M26 44Q50 12 74 44Q60 34 50 36Q40 34 26 44z" fill="#fff" opacity=".9"/>');
    snowDots(pl, 30, 5);
  },
  yew(pl) {
    winterBg(pl); fit(pl, 1.0, 0);
    trunk(pl, [[50, 92], [50, 78]], [7, 7], '#7a4a30');
    const d = crown(pl, { cx: 50, cy: 54, rx: 34, ry: 30, lobes: 8, fill: '#244A38', seed: 33, bumps: 0.1 });
    const r = rng(34); let b = '';
    for (let i = 0; i < 16; i += 1) b += `<circle cx="${r2(22 + r() * 56)}" cy="${r2(32 + r() * 44)}" r="1.900" fill="#D2323A" stroke="${INK}" stroke-width=".4"/>`;
    pl.inkClipped(d, b);
    pl.clipped(d, '<path d="M18 46Q50 20 82 46Q62 40 50 42Q38 40 18 46z" fill="#fff" opacity=".85"/>');
    snowDots(pl, 30, 6);
  },
  spruce(pl) {
    winterBg(pl); fit(pl, 1.0, 0);
    trunk(pl, [[50, 92], [50, 78]], [6, 6], '#7a4a30');
    const tiers = [[50, 22, 11], [50, 36, 17], [50, 52, 23], [50, 68, 29], [50, 82, 34]];
    for (const [cx, cy, w] of tiers) {
      const d = spline([[cx, cy - 14], [cx + w * 0.5, cy], [cx + w, cy + 8], [cx + w * 0.5, cy + 4], [cx, cy + 10], [cx - w * 0.5, cy + 4], [cx - w, cy + 8], [cx - w * 0.5, cy]], true, 0.25);
      pl.shape(d, '#2A5A40');
      pl.clipped(d, `<path d="M${cx - w} ${cy + 8}Q${cx} ${cy - 20} ${cx + w} ${cy + 8}Q${cx} ${cy - 6} ${cx - w} ${cy + 8}z" fill="#fff" opacity=".9"/>`);
    }
    for (const [x, y] of [[34, 72], [64, 62], [40, 52], [58, 40]]) pl.shape(spline([[x, y], [x + 3, y + 3], [x + 2, y + 12], [x, y + 14], [x - 2, y + 12], [x - 3, y + 3]], true, 0.4), '#8A5A3A', { w: 0.7 });
    snowDots(pl, 30, 7);
  },
  ginkgo(pl) { winterBg(pl); fit(pl, 1.0, 0); bare(pl, 50, 90, -Math.PI / 2, 19, 6, { spread: 24, seed: 41, trunkW: 5 }); snowDots(pl, 24, 8); },
  larch(pl) {
    winterBg(pl); fit(pl, 1.0, 0);
    const lines = bare(pl, 50, 90, -Math.PI / 2, 18, 6, { spread: 20, droop: 3, seed: 43, trunkW: 4.500 });
    for (const l of lines.filter((x) => x.d <= 2).slice(0, 8)) pl.paint(`<circle cx="${r2(l.ex)}" cy="${r2(l.ey)}" r="2" fill="#B8905A"/>`);
    for (const [x, y] of [[40, 40], [60, 50], [48, 26], [64, 30], [36, 58], [58, 66]]) pl.shape(spline([[x, y], [x + 3, y + 3], [x + 2, y + 9], [x, y + 11], [x - 2, y + 9], [x - 3, y + 3]], true, 0.4), '#8A5A3A', { w: 0.6 });
    snowDots(pl, 24, 9);
  },
  birch(pl) {
    winterBg(pl); fit(pl, 1.0, 0);
    const st = strip([[50, 92], [50, 64], [51, 46]], [8, 6, 4], { round: false });
    pl.shape(st.d, '#F1EDE4', { w: 1 });
    let m = ''; for (let i = 0; i < 12; i += 1) m += `M${r2(46 + (i % 3) * 3)} ${r2(88 - i * 4.500)}l${r2(2.500 + (i % 2) * 2)} 0`;
    pl.inkRaw(`<path d="${m}" stroke="#241F2B" stroke-width="1.700" stroke-linecap="round"/>`);
    bare(pl, 51, 48, -Math.PI / 2, 17, 5, { spread: 38, droop: 4, seed: 47, trunkW: 3 });
    snowDots(pl, 24, 10);
  },
  sycamore(pl) { winterBg(pl); fit(pl, 1.0, 0); bare(pl, 50, 90, -Math.PI / 2, 17, 6, { spread: 34, seed: 49, trunkW: 5.500 }); snowDots(pl, 24, 11); },
};

// ----------------------------------------------------------------------------------------- pondweed and soil
function pondweed(pl) {
  fit(pl, 1.0, 0);
  pl.ground('<rect x="8" y="46" width="84" height="52" fill="#7CC0DE" opacity=".4"/>');
  const r = rng(12); let rip = '';
  for (let i = 0; i < 9; i += 1) rip += `M${r2(12 + r() * 60)} ${r2(52 + r() * 40)}q5 -2 10 0t10 0`;
  pl.ground(`<path d="${rip}" stroke="#2B6A8A" stroke-width=".6" fill="none" opacity=".7"/>`);
  for (const x of [26, 44, 62, 78]) pl.line(`M${x} 100Q${x + (x % 3) * 3 - 3} 70 ${x} 50`, 1.1, 0.8);
  for (const [x, y, w] of [[26, 52, 26], [48, 46, 28], [70, 52, 24]]) { pl.shape(ellipsePath(x, y, w / 2, w / 4.200, 0), '#4F8A3A', { w: 0.9 }); pl.line(`M${x - w / 2 + 2} ${y}L${x + w / 2 - 2} ${y}`, 0.5, 0.7); }
  pl.shape(strip([[56, 50], [56, 22]], [2, 1.600]).d, '#6B8F3A', { w: 0.6, hatch: false });
  for (let i = 0; i < 7; i += 1) pl.shape(spline([[52 + (i % 2) * 8, 24 + i * 3], [56, 21 + i * 3], [60 - (i % 2) * 8, 24 + i * 3], [56, 27 + i * 3]], true, 0.4), i % 2 ? '#D9C060' : '#6B8F3A', { w: 0.5, hatch: false });
}
function soil(pl) {
  fit(pl, 1.0, 0);
  const r = rng(15);
  const mound = spline([[8, 94], [14, 72], [34, 56], [54, 50], [74, 58], [90, 76], [92, 94]], true, 0.5);
  pl.shape(mound, '#6a4a2c');
  let c = ''; for (let i = 0; i < 70; i += 1) { const x = 14 + r() * 74; const y = 56 + r() * 36; c += `<ellipse cx="${r2(x)}" cy="${r2(y)}" rx="${r2(1 + r() * 2.600)}" ry="${r2(0.8 + r() * 1.600)}" fill="${['#8A6A45', '#4A3320', '#A5824A'][i % 3]}"/>`; }
  pl.clipped(mound, c);
  pl.inkClipped(mound, c.replace(/fill="[^"]*"/g, 'fill="none" stroke="#241F2B" stroke-width=".4"'));
  pl.shape(ellipsePath(34, 80, 7, 4), '#241810', { w: 0.8, hatch: false });
  pl.shape(strip([[66, 54], [60, 70], [70, 86]], [2, 1.500, 1.200]).d, '#C9A878', { w: 0.6, hatch: false });
  pl.line('M60 70q-8 2 -14 -2M66 62q8 0 12 6', 0.7, 0.8);
  pl.paint('<ellipse cx="46" cy="64" rx="14" ry="5" fill="#A5824A" opacity=".5"/>');
  pl.shape(spline([[8, 96], [30, 92], [60, 95], [92, 92], [92, 100], [8, 100]], true, 0.3), '#4A3320', { w: 0.5, hatch: false });
}

export const PLANTS = { pondweed, soil };
for (const [k, f] of Object.entries(LEAVES)) PLANTS[`leaf-${k}`] = f;
for (const [k, f] of Object.entries(TREES)) PLANTS[`tree-${k}`] = f;
for (const [k, f] of Object.entries(WINTER)) PLANTS[`winter-${k}`] = f;
Object.assign(PLANTS, SEEDS);
PLANTS.hawthorn = TREES.hawthorn;
PLANTS.acorn = SEEDS.acorn;
void sheet; void snowCap; void mix;
