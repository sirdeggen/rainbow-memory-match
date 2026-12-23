// Small creatures, stages of change, eggs, plaster-cast tracks and close-up windows.
import { spline, r2, INK, ellipsePath } from '../svg.js';
import { rng } from '../../logic/order.js';
import { strip } from './body.js';
import { fit } from './animals.js';
import { stickleback as stickleback2, frog as frog2, froglet as froglet2, dragonfly as dragonfly2, worm as worm2 } from './pond.js';

const ring = (pl, cx, cy, rx, ry, fill, w = 0.8, hatch = true) => pl.shape(ellipsePath(cx, cy, rx, ry), fill, { w, hatch });
const water = (pl, seed = 9, y0 = 70, y1 = 98, col = '#7CC0DE') => {
  const r = rng(seed); let d = '';
  pl.ground(`<rect x="9" y="${y0}" width="82" height="${y1 - y0}" fill="${col}" opacity=".35"/>`);
  for (let i = 0; i < 9; i += 1) d += `M${r2(12 + r() * 60)} ${r2(y0 + 4 + r() * (y1 - y0 - 8))}q5 -2 10 0t10 0`;
  pl.ground(`<path d="${d}" stroke="#2B6A8A" stroke-width=".6" fill="none" opacity=".7"/>`);
};
const leafShape = (cx, cy, len, w, ang) => {
  const c = Math.cos(ang); const s = Math.sin(ang);
  const P = (u, v) => [cx + u * c - v * s, cy + u * s + v * c];
  return spline([P(-len / 2, 0), P(-len * 0.2, -w / 2), P(len * 0.2, -w * 0.55), P(len / 2, 0), P(len * 0.2, w * 0.55), P(-len * 0.2, w / 2)], true, 0.5);
};
const twig = (pl, d, w = 2.4) => { pl.inkRaw(`<path d="${d}" stroke="#4A3320" stroke-width="${w + 1.2}" fill="none" stroke-linecap="round"/>`); pl.inkRaw(`<path d="${d}" stroke="#8A6A45" stroke-width="${w}" fill="none" stroke-linecap="round"/>`); };

// ------------------------------------------------------------------------------------------- insects and friends
function bee(pl) {
  fit(pl, 1.1, -2);
  const WING = '#CFE3EE';
  for (const sg of [-1, 1]) {
    pl.shape(spline([[50 + sg * 6, 40], [50 + sg * 30, 20], [50 + sg * 40, 38], [50 + sg * 20, 52]], true, 0.5), WING, { w: 0.7, op: 0.55, hatch: false });
    pl.line(`M${50 + sg * 8} 42L${50 + sg * 34} 28M${50 + sg * 10} 46L${50 + sg * 30} 40`, 0.35, 0.7);
    pl.shape(spline([[50 + sg * 6, 46], [50 + sg * 22, 58], [50 + sg * 26, 74], [50 + sg * 10, 62]], true, 0.5), WING, { w: 0.7, op: 0.5, hatch: false });
  }
  // six legs, three on each side
  for (const sg of [-1, 1]) for (const [y, dx, dy] of [[44, 20, -8], [52, 26, 2], [60, 22, 14]]) pl.line(`M${50 + sg * 6} ${y}l${sg * dx * 0.5} ${dy * 0.4 - 2}l${sg * dx * 0.5} ${dy * 0.7 + 4}`, 1.5, 1);
  pl.shape(spline([[50, 62], [60, 74], [60, 92], [50, 100], [40, 92], [40, 74]], true, 0.5), '#E0A82E');
  pl.inkClipped(spline([[50, 62], [60, 74], [60, 92], [50, 100], [40, 92], [40, 74]], true, 0.5), '<path d="M36 72h28M36 80h28M36 88h28M36 95h28" stroke="#3a2418" stroke-width="3.600" opacity=".9"/>');
  pl.shape(spline([[50, 38], [60, 44], [62, 58], [50, 66], [38, 58], [40, 44]], true, 0.5), '#C98A3A');
  pl.shape(spline([[50, 22], [58, 28], [56, 38], [44, 38], [42, 28]], true, 0.5), '#3a2418');
  for (const sg of [-1, 1]) { pl.line(`M${50 + sg * 4} 24q${sg * 8} -10 ${sg * 12} -8`, 1, 1); pl.inkRaw(`<circle cx="${50 + sg * 5.500}" cy="30" r="2.200" fill="#F1E6C6"/>`); }
}

function spider(pl) {
  fit(pl, 1.1, 0);
  pl.ground('<path d="M50 8V34" stroke="#241F2B" stroke-width=".8"/><path d="M14 20q36 20 72 0M20 30q30 14 60 0M10 12q40 30 80 0" stroke="#241F2B" stroke-width=".35" fill="none" opacity=".4"/>');
  const legs = (sg) => [[-30, -14, 14], [-22, 6, 18], [-6, 22, 12], [0, 34, 12]].map(([a, b, c], i) => {
    const y0 = 52 + i * 4 - 3; const x0 = 50 + sg * 8;
    return `M${x0} ${y0}q${sg * 14} ${a - 8} ${sg * 26} ${a * 0.3 + (i - 1.5) * 8}q${sg * 8} ${b * 0.4} ${sg * 12} ${c + (i - 1.5) * 6}`;
  });
  for (const sg of [-1, 1]) for (const d of legs(sg)) { pl.inkRaw(`<path d="${d}" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`); pl.inkRaw(`<path d="${d}" fill="none" stroke="#B9783A" stroke-width="1.500" stroke-linecap="round"/>`); }
  pl.shape(spline([[50, 38], [58, 46], [56, 56], [44, 56], [42, 46]], true, 0.5), '#8A5A30');
  const ab = spline([[50, 52], [66, 62], [68, 80], [50, 96], [32, 80], [34, 62]], true, 0.5);
  pl.shape(ab, '#B9783A');
  pl.clipped(ab, '<path d="M50 56V94M38 70H62" stroke="#F1E6C6" stroke-width="3" opacity=".9"/><circle cx="50" cy="66" r="2.600" fill="#F1E6C6"/><circle cx="44" cy="78" r="2" fill="#F1E6C6"/><circle cx="56" cy="78" r="2" fill="#F1E6C6"/><circle cx="50" cy="86" r="2.200" fill="#F1E6C6"/>');
  pl.inkRaw('<circle cx="46" cy="42" r="1.100" fill="#241F2B"/><circle cx="54" cy="42" r="1.100" fill="#241F2B"/>');
}

function crab(pl) {
  fit(pl, 0.9, 4);
  for (const sg of [-1, 1]) {
    for (let i = 0; i < 4; i += 1) {
      const y = 54 + i * 7; const d = `M${50 + sg * 20} ${y}l${sg * 14} ${-4 + i * 2}l${sg * 10} ${8 + i * 3}`;
      pl.inkRaw(`<path d="${d}" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#C26A48" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/>`);
    }
    // the great claw
    const arm = strip([[50 + sg * 22, 46], [50 + sg * 31, 38], [50 + sg * 32, 30]], [7, 6, 5]);
    pl.shape(arm.d, '#C26A48', { w: 0.9 });
    pl.shape(spline([[50 + sg * 26, 30], [50 + sg * 34, 18], [50 + sg * 41, 22], [50 + sg * 40, 32], [50 + sg * 33, 36]], true, 0.5), '#C9704E', { w: 0.9 });
    pl.shape(spline([[50 + sg * 33, 19], [50 + sg * 36, 12], [50 + sg * 41, 16], [50 + sg * 40, 22]], true, 0.4), '#241F2B', { w: 0.7, hatch: false });
  }
  const pts = [];
  for (let i = 0; i < 28; i += 1) { const a = (i / 28) * Math.PI * 2; const r = 1 + (i % 2 ? 0.05 : -0.02); pts.push([50 + Math.cos(a) * 28 * r, 64 + Math.sin(a) * 22 * r]); }
  const shell = spline(pts, true, 0.35);
  pl.shape(shell, '#B8603E');
  pl.clipped(shell, '<ellipse cx="50" cy="62" rx="20" ry="14" fill="#CC7A55" opacity=".6"/>');
  pl.line('M30 58q20 -12 40 0M28 68q22 12 44 0', 0.5, 0.6);
  pl.inkRaw('<circle cx="42" cy="46" r="2.200" fill="#241F2B"/><circle cx="58" cy="46" r="2.200" fill="#241F2B"/><path d="M42 48v4M58 48v4" stroke="#241F2B" stroke-width="1.200"/>');
}

function dragonfly(pl) {
  fit(pl, 1.1, -2);
  twig(pl, 'M62 6V100', 4);
  pl.inkRaw('<path d="M62 24q14 -4 20 4M62 54q-14 -6 -22 2" stroke="#6B8F3A" stroke-width="3" fill="none"/>');
  const body = spline([[40, 40], [50, 36], [58, 44], [58, 62], [50, 80], [40, 90], [34, 80], [34, 54]], true, 0.5);
  for (const [y, dx, dy] of [[46, 16, -6], [54, 20, 2], [62, 16, 10]]) pl.inkRaw(`<path d="M56 ${y}q${dx * 0.3} ${dy - 6} ${dx * 0.1} ${dy}l4 ${3}" stroke="${INK}" stroke-width="3.600" stroke-linecap="round" fill="none"/><path d="M56 ${y}q${dx * 0.3} ${dy - 6} ${dx * 0.1} ${dy}l4 ${3}" stroke="#7a5a32" stroke-width="1.800" stroke-linecap="round" fill="none"/>`);
  pl.shape(body, '#6e5a38');
  pl.inkClipped(body, '<path d="M32 66H60M32 72H60M34 78H58M36 84H56M32 60H60" stroke="#3a2a18" stroke-width=".9" opacity=".8"/>');
  pl.shape(spline([[44, 28], [52, 26], [58, 34], [56, 42], [44, 42], [40, 34]], true, 0.5), '#7a6440');
  pl.paint('<ellipse cx="53" cy="32" rx="4.200" ry="3.200" fill="#A5C04A"/>');
  pl.inkRaw('<circle cx="53.500" cy="32" r="1.500" fill="#241F2B"/><path d="M42 40q-4 8 2 14" stroke="#241F2B" stroke-width="1.200" fill="none"/>');
  pl.shape(spline([[38, 52], [28, 50], [26, 62], [36, 64]], true, 0.5), '#8a7448', { w: 0.8 });
}

function stickleback(pl) {
  fit(pl, 1.12, 0);
  water(pl, 11, 24, 96, '#7CC0DE');
  const body = spline([[16, 56], [28, 42], [52, 36], [72, 44], [84, 56], [72, 66], [50, 72], [28, 68]], true, 0.5);
  pl.shape(spline([[8, 40], [20, 54], [8, 74], [18, 58]], true, 0.4), '#9AA7B2', { w: 0.8 });
  pl.shape(body, '#A9B7C2');
  pl.clipped(body, '<path d="M14 62q36 14 72 0v10H14z" fill="#D9482B"/><ellipse cx="50" cy="48" rx="34" ry="6" fill="#6f7f66" opacity=".6"/>');
  for (const x of [36, 46, 56]) pl.shape(spline([[x, 38], [x + 4, 24], [x + 6, 38]], true, 0.2), '#9AA7B2', { w: 0.8, hatch: false });
  pl.line('M68 44q4 8 0 18M30 56l10 -3M44 52l10 1M58 52l8 -1', 0.6, 0.7);
  pl.inkRaw('<circle cx="74" cy="52" r="3.200" fill="#fff" stroke="#241F2B" stroke-width=".8"/><circle cx="74.600" cy="52" r="1.700" fill="#241F2B"/>');
  pl.line('M84 58q-3 2 -6 1', 0.7);
}

function worm(pl) {
  fit(pl, 1.1, 0);
  pl.ground('<rect x="9" y="60" width="82" height="40" fill="#8A6A45" opacity=".35"/>');
  const r = rng(77); let d = '';
  for (let i = 0; i < 40; i += 1) d += `M${r2(12 + r() * 76)} ${r2(64 + r() * 32)}l2 1`;
  pl.ground(`<path d="${d}" stroke="#4A3320" stroke-width="1.600" stroke-linecap="round"/>`);
  const path = [[12, 76], [26, 58], [42, 66], [56, 50], [72, 58], [86, 44]];
  const st = strip(path, [9, 10, 10, 10, 9, 8], { round: true });
  pl.shape(st.d, '#C98A7A');
  // segment rings
  let seg = '';
  for (let i = 0; i < 26; i += 1) { const u = i / 25; const k = u * (path.length - 1); const a = Math.floor(Math.min(k, path.length - 2)); const t = k - a; const x = path[a][0] + (path[a + 1][0] - path[a][0]) * t; const y = path[a][1] + (path[a + 1][1] - path[a][1]) * t; const nx = -(path[a + 1][1] - path[a][1]); const ny = path[a + 1][0] - path[a][0]; const m = Math.hypot(nx, ny); seg += `M${r2(x - (nx / m) * 4.500)} ${r2(y - (ny / m) * 4.500)}L${r2(x + (nx / m) * 4.500)} ${r2(y + (ny / m) * 4.500)}`; }
  pl.inkClipped(st.d, `<path d="${seg}" stroke="#7a3a2e" stroke-width=".9" opacity=".8"/>`);
  pl.clipped(st.d, '<ellipse cx="66" cy="55" rx="9" ry="6" fill="#E8B6A0" transform="rotate(-20 66 55)"/>');
  pl.inkRaw('<circle cx="88" cy="42" r="1" fill="#241F2B"/>');
}

function butterfly(pl) {
  fit(pl, 0.82, 4, 50, 50);
  const O = '#E07A1E';
  for (const sg of [-1, 1]) {
    const up = spline([[50, 46], [50 + sg * 8, 20], [50 + sg * 36, 10], [50 + sg * 46, 30], [50 + sg * 30, 52]], true, 0.5);
    const lo = spline([[50, 50], [50 + sg * 32, 54], [50 + sg * 36, 74], [50 + sg * 18, 84], [50 + sg * 6, 66]], true, 0.5);
    pl.shape(up, O, { w: 1.2 }); pl.shape(lo, O, { w: 1.2 });
    for (const d of [up, lo]) pl.inkClipped(d, `<path d="M50 48L${50 + sg * 40} 18M50 48L${50 + sg * 44} 32M50 48L${50 + sg * 32} 50M50 54L${50 + sg * 34} 66M50 54L${50 + sg * 22} 80M50 50L${50 + sg * 14} 16" stroke="${INK}" stroke-width="1.300" fill="none"/>`);
    pl.inkClipped(up, `<path d="${spline([[50 + sg * 6, 28], [50 + sg * 34, 12], [50 + sg * 46, 30], [50 + sg * 32, 50]], false, 0.5)}" stroke="#241F2B" stroke-width="4" fill="none" opacity=".85"/>`);
    let dots = ''; for (let i = 0; i < 7; i += 1) dots += `<circle cx="${r2(50 + sg * (14 + i * 4.600))}" cy="${r2(16 + Math.sin(i * 0.5) * 3 + i * 1.800)}" r="1.100" fill="#F4EEDD"/>`;
    pl.paint(dots.replace(/fill="#F4EEDD"/g, 'fill="#F4EEDD"'));
    pl.inkClipped(lo, `<path d="${spline([[50 + sg * 8, 76], [50 + sg * 22, 82], [50 + sg * 36, 72]], false, 0.5)}" stroke="#241F2B" stroke-width="3.600" fill="none"/>`);
  }
  pl.shape(spline([[50, 34], [53, 44], [53, 72], [50, 80], [47, 72], [47, 44]], true, 0.5), '#2a2630', { w: 0.8 });
  pl.line('M48 34q-8 -14 -14 -14M52 34q8 -14 14 -14', 0.9, 1);
}

function monarchCat(pl) {
  fit(pl, 1.1, 0);
  pl.shape(leafShape(50, 76, 80, 34, -0.1), '#6B8F3A', { w: 1 });
  pl.line('M12 78Q50 70 88 74', 0.8, 0.8);
  const path = [[22, 58], [36, 52], [50, 54], [64, 52], [78, 56]];
  const st = strip(path, [12, 14, 14, 14, 13], { round: true });
  pl.shape(st.d, '#F1E6C6');
  let b = '';
  for (let i = 0; i < 11; i += 1) { const x = 22 + i * 5.600; const c = i % 3; b += `<rect x="${r2(x)}" y="40" width="${c === 1 ? 2.600 : 2.200}" height="30" fill="${c === 0 ? '#241F2B' : c === 1 ? '#E8C02A' : '#F1E6C6'}" opacity="${c === 2 ? 0 : 0.95}"/>`; }
  pl.clipped(st.d, b);
  pl.inkRaw('<path d="M20 52q-6 -14 -12 -14M26 48q-4 -14 -8 -16M74 50q6 -14 12 -14M80 54q8 -10 14 -8" stroke="#241F2B" stroke-width="1.300" fill="none" stroke-linecap="round"/>');
  pl.inkRaw('<circle cx="82" cy="56" r="1.300" fill="#241F2B"/>');
  pl.line('M24 66l-2 6M34 66l-2 6M64 66l2 6M74 66l2 6', 1.2, 1);
}
function chrysalis(pl) {
  fit(pl, 1.1, 0);
  twig(pl, 'M8 18Q40 12 92 22', 3.400);
  pl.inkRaw('<path d="M44 16.5V26" stroke="#241F2B" stroke-width="1.600"/>');
  const ch = spline([[50, 26], [60, 34], [64, 52], [58, 72], [50, 92], [42, 72], [36, 52], [40, 34]], true, 0.5);
  pl.shape(ch, '#9ED0A0');
  pl.clipped(ch, '<path d="M30 40Q50 34 70 40V47Q50 41 30 47z" fill="#D9B13A"/><path d="M30 44Q50 38 70 44" stroke="#241F2B" stroke-width="1" fill="none" stroke-dasharray="1.200 3"/>');
  pl.inkRaw('<path d="M44 52q6 10 4 26M56 52q-6 10 -4 26" stroke="#241F2B" stroke-width=".6" fill="none" opacity=".6"/>');
  pl.paint('<circle cx="50" cy="40" r="1.100" fill="#D9B13A"/><circle cx="44" cy="40.500" r=".9" fill="#D9B13A"/><circle cx="56" cy="40.500" r=".9" fill="#D9B13A"/>');
}
function silkworm(pl) {
  fit(pl, 1.1, 0);
  pl.shape(leafShape(50, 74, 84, 40, 0.05), '#7DA244', { w: 1 });
  pl.line('M8 76Q50 72 92 74M30 60l-6 -8M50 62l0 -10M70 62l6 -8', 0.7, 0.7);
  const path = [[16, 56], [30, 50], [46, 52], [62, 50], [76, 54]];
  const st = strip(path, [11, 13, 14, 14, 13], { round: true });
  pl.shape(st.d, '#F1E6C6');
  let s = ''; for (let i = 0; i < 10; i += 1) s += `M${r2(22 + i * 6)} 40q-1 12 0 24`;
  pl.inkClipped(st.d, `<path d="${s}" stroke="#8A6A45" stroke-width=".8" fill="none" opacity=".8"/>`);
  pl.shape(spline([[76, 46], [88, 46], [90, 56], [78, 60]], true, 0.5), '#E8DCC0');
  pl.inkRaw('<circle cx="84" cy="50" r="1.200" fill="#241F2B"/><path d="M14 46q-4 -6 -2 -10" stroke="#241F2B" stroke-width="2" stroke-linecap="round" fill="none"/>');
  pl.line('M24 64l-1 6M36 64l-1 6M60 64l1 6M72 64l1 6', 1.200, 1);
}
function cocoon(pl) {
  fit(pl, 1.1, 0);
  twig(pl, 'M6 66Q50 50 94 70', 3.600);
  const c = spline([[50, 22], [66, 38], [68, 62], [50, 82], [32, 62], [34, 38]], true, 0.5);
  pl.shape(c, '#F4EEDD');
  let f = ''; const r = rng(5);
  for (let i = 0; i < 30; i += 1) { const y = 24 + r() * 56; f += `M${r2(32 + r() * 10)} ${r2(y)}q${r2(10 + r() * 14)} ${r2((r() - 0.5) * 10)} ${r2(22 + r() * 10)} ${r2((r() - 0.5) * 6)}`; }
  pl.inkClipped(c, `<path d="${f}" stroke="#8A8372" stroke-width=".5" fill="none" opacity=".8"/>`);
  pl.line('M22 66q10 -6 18 -10M78 68q-10 -6 -18 -12M26 60q10 -2 14 -8', 0.5, 0.8);
}
function silkmoth(pl) {
  fit(pl, 0.84, 2);
  const C = '#CDB88A';
  for (const sg of [-1, 1]) {
    const up = spline([[50, 46], [50 + sg * 8, 22], [50 + sg * 38, 18], [50 + sg * 46, 40], [50 + sg * 28, 56]], true, 0.5);
    const lo = spline([[50, 52], [50 + sg * 30, 60], [50 + sg * 32, 76], [50 + sg * 14, 82], [50 + sg * 6, 66]], true, 0.5);
    pl.shape(up, C, { w: 1.1 }); pl.shape(lo, C, { w: 1.1 });
    pl.inkClipped(up, `<path d="M${50 + sg * 6} 44Q${50 + sg * 26} 28 ${50 + sg * 44} 34M${50 + sg * 6} 48Q${50 + sg * 28} 40 ${50 + sg * 40} 50M${50 + sg * 8} 40Q${50 + sg * 20} 24 ${50 + sg * 30} 20" stroke="#B9A98A" stroke-width="1.200" fill="none"/><path d="M${50 + sg * 10} 36q${sg * 16} -8 ${sg * 30} 0" stroke="#8A7A5A" stroke-width=".7" fill="none"/>`);
    pl.line(`M${50 + sg * 3} 32q${sg * 8} -14 ${sg * 14} -12`, 0.9, 1);
    for (let i = 0; i < 6; i += 1) pl.line(`M${50 + sg * (6 + i * 1.700)} ${30 - i * 2.200}l${sg * 3} -2`, 0.5, 0.9);
  }
  pl.shape(spline([[50, 34], [55, 46], [54, 74], [50, 84], [46, 74], [45, 46]], true, 0.5), '#C9B88C', { w: 0.9 });
}
function tadpole(pl) {
  fit(pl, 1.1, 0);
  water(pl, 13, 12, 96, '#7CC0DE');
  const body = ellipsePath(34, 54, 16, 14, 0.2);
  pl.shape(spline([[48, 52], [66, 46], [88, 52], [66, 64], [48, 58]], true, 0.5), '#4a4a52', { w: 0.9 });
  pl.shape(body, '#2a2630', { w: 1 });
  pl.paint('<ellipse cx="29" cy="48" rx="6" ry="3" fill="#7a7a86" opacity=".5"/>');
  pl.crisp('<circle cx="26" cy="49" r="2" fill="#E8E0C0"/><circle cx="26.300" cy="49" r="1" fill="#14101a"/>');
}
function froglet(pl) {
  fit(pl, 1.1, 0);
  water(pl, 17, 60, 98, '#7CC0DE');
  pl.shape(spline([[14, 60], [30, 66], [48, 70], [46, 80], [24, 82], [12, 72]], true, 0.5), '#4F8A3A', { w: 0.9 });
  const body = spline([[32, 66], [36, 50], [54, 44], [70, 52], [72, 66], [52, 74]], true, 0.5);
  pl.shape(strip([[30, 66], [18, 76], [8, 88]], [8, 6, 4]).d, '#6B9A45', { w: 0.8 });
  pl.shape(strip([[58, 70], [72, 80], [86, 86]], [8, 6, 4]).d, '#6B9A45', { w: 0.8 });
  pl.shape(strip([[28, 60], [12, 66], [4, 64]], [3, 2.400, 2], { round: true }).d, '#6B9A45', { w: 0.7 });
  pl.shape(body, '#6B9A45');
  pl.shape(spline([[68, 44], [80, 40], [88, 48], [82, 58], [68, 56]], true, 0.5), '#6B9A45');
  pl.inkRaw('<circle cx="76" cy="44" r="3.200" fill="#E2BF63" stroke="#241F2B" stroke-width=".8"/><ellipse cx="76.500" cy="44" rx=".9" ry="2.300" fill="#241F2B"/>');
  pl.shape(strip([[56, 56], [64, 68], [66, 78]], [5, 4, 3]).d, '#6B9A45', { w: 0.8 });
  pl.inkRaw('<path d="M80 52q4 1 7 -1" stroke="#241F2B" stroke-width=".9" fill="none"/>');
  pl.shape(strip([[34, 70], [22, 82], [14, 92]], [6, 5, 3]).d, '#6B9A45', { w: 0.8 });
}
function frog(pl) {
  fit(pl, 1.1, -2);
  water(pl, 19, 76, 98, '#7CC0DE');
  pl.shape(ellipsePath(50, 86, 38, 8, 0), '#4F8A3A', { w: 1 });
  pl.line('M50 86L88 82', 0.6, 0.8);
  pl.shape(spline([[16, 82], [8, 62], [30, 56], [48, 74], [50, 86], [16, 88]], true, 0.4), '#5E8A3E', { w: 0.9 });
  const body = spline([[22, 82], [24, 54], [44, 36], [66, 38], [78, 54], [74, 78], [50, 86]], true, 0.5);
  pl.shape(body, '#6B9A45');
  pl.clipped(body, '<path d="M30 40Q50 30 72 44" stroke="#3a5a28" stroke-width="4" fill="none" opacity=".7"/><circle cx="40" cy="56" r="3.200" fill="#3a5a28" opacity=".6"/><circle cx="52" cy="48" r="2.400" fill="#3a5a28" opacity=".6"/><ellipse cx="62" cy="72" rx="12" ry="8" fill="#E4D08C" opacity=".8"/>');
  pl.shape(strip([[62, 62], [72, 78], [80, 86]], [8, 6, 5]).d, '#6B9A45', { w: 0.9 });
  for (const [x, y] of [[56, 34], [70, 38]]) pl.shape(ellipsePath(x, y, 7, 7), '#6B9A45', { w: 0.9, hatch: false });
  pl.inkRaw('<circle cx="57" cy="34" r="4" fill="#E2BF63" stroke="#241F2B" stroke-width=".7"/><ellipse cx="57.500" cy="34" rx="1.200" ry="3.200" fill="#241F2B"/><circle cx="71" cy="38" r="3.600" fill="#E2BF63" stroke="#241F2B" stroke-width=".7"/><ellipse cx="71.500" cy="38" rx="1.100" ry="2.800" fill="#241F2B"/>');
  pl.paint('<path d="M60 46q10 6 22 2" stroke="#2a1f1a" stroke-width="3.400" stroke-linecap="round" fill="none"/>');
  pl.line('M70 52q6 1 10 -2', 0.9, 1);
}

// ------------------------------------------------------------------------------------------- eggs
function eggPlate(pl, { base, speck, n, seed, at = [[50, 66]], sizeK = 1, region = 'all', shade = 1 }) {
  // the nest cup
  const r = rng(seed); let strokes = '';
  for (let i = 0; i < 46; i += 1) { const a = r() * Math.PI; const x = 50 + Math.cos(a) * 38 * (r() < 0.5 ? 1 : -1) * (0.6 + r() * 0.4); const y = 78 + Math.sin(a) * 12 + r() * 6; strokes += `M${r2(x)} ${r2(y)}l${r2((r() - 0.5) * 26)} ${r2((r() - 0.5) * 5)}`; }
  pl.shape(spline([[10, 66], [20, 88], [50, 94], [80, 88], [90, 66], [70, 76], [30, 76]], true, 0.5), '#B8905A', { w: 0.9 });
  pl.line(strokes, 0.5, 0.65);
  for (const [ex, ey] of at) {
    const w = 29 * sizeK; const h = 40 * sizeK;
    const egg = spline([[ex, ey - h / 2], [ex + w / 2, ey - h * 0.2], [ex + w * 0.46, ey + h * 0.25], [ex, ey + h / 2], [ex - w * 0.46, ey + h * 0.25], [ex - w / 2, ey - h * 0.2]], true, 0.55);
    pl.shape(egg, base, { w: 1.1 });
    const rr = rng(seed + Math.round(ex)); let d = '';
    for (let i = 0; i < n; i += 1) {
      const x = ex + (rr() - 0.5) * w * 0.9; const y = region === 'broad' ? ey - h * 0.35 + rr() * h * 0.5 : ey + (rr() - 0.5) * h * 0.9;
      d += `<ellipse cx="${r2(x)}" cy="${r2(y)}" rx="${r2(speck.r * (0.7 + rr() * 0.7))}" ry="${r2(speck.r * (0.6 + rr() * 0.6))}" fill="${speck.col}"/>`;
    }
    if (n) pl.inkClipped(egg, d);
    pl.clipped(egg, `<ellipse cx="${r2(ex + w * 0.18)}" cy="${r2(ey + h * 0.18)}" rx="${r2(w * 0.4)}" ry="${r2(h * 0.4)}" fill="#000" opacity="${0.12 * shade}"/>`);
    pl.crisp(`<ellipse cx="${r2(ex - w * 0.2)}" cy="${r2(ey - h * 0.22)}" rx="${r2(w * 0.1)}" ry="${r2(h * 0.14)}" fill="#fff" opacity=".6" transform="rotate(-18 ${r2(ex - w * 0.2)} ${r2(ey - h * 0.22)})"/>`);
  }
  // the front rim of the nest
  pl.shape(spline([[8, 70], [30, 84], [50, 86], [70, 84], [92, 70], [92, 76], [70, 94], [50, 98], [30, 94], [8, 76]], true, 0.4), '#9a7442', { w: 0.7, op: 0.9 });
}

// ------------------------------------------------------------------------------------------- tracks
function mud(pl, seed) {
  const r = rng(seed); const pts = [];
  for (let i = 0; i < 16; i += 1) { const a = (i / 16) * Math.PI * 2; const rr = 1 + (r() - 0.5) * 0.12; pts.push([50 + Math.cos(a) * 40 * rr, 53 + Math.sin(a) * 44 * rr]); }
  const d = spline(pts, true, 0.5);
  pl.shape(d, '#B09468', { w: 1.1, op: 0.9 });
  let sp = ''; for (let i = 0; i < 60; i += 1) sp += `<circle cx="${r2(14 + r() * 72)}" cy="${r2(12 + r() * 82)}" r="${r2(0.4 + r() * 0.7)}" fill="#6a4a28"/>`;
  pl.inkClipped(d, sp);
  pl.clipped(d, '<ellipse cx="40" cy="40" rx="32" ry="30" fill="#E2CBA0" opacity=".45"/>');
}
/** One print: toes (ellipses), a pad, optional claws; pressed into the mud (darker, with a lit lower rim). */
function print(pl, x, y, rot, { toes, pad, claws = 0, web = false, scale = 1, toeR = [3.400, 4.400] }) {
  const g = (inner) => `<g transform="translate(${r2(x)} ${r2(y)}) rotate(${rot}) scale(${scale})">${inner}</g>`;
  let dark = ''; let rim = ''; let ink = '';
  for (const [tx, ty, a, tr] of toes) {
    const ry = tr || toeR[1];
    dark += `<ellipse cx="${tx}" cy="${ty}" rx="${toeR[0]}" ry="${ry}" transform="rotate(${a || 0} ${tx} ${ty})" fill="#5a3c1e"/>`;
    rim += `<ellipse cx="${tx + 0.5}" cy="${ty + 0.9}" rx="${toeR[0]}" ry="${ry}" transform="rotate(${a || 0} ${tx} ${ty})" fill="none" stroke="#F1DDB4" stroke-width=".8" opacity=".8"/>`;
    ink += `<ellipse cx="${tx}" cy="${ty}" rx="${toeR[0]}" ry="${ry}" transform="rotate(${a || 0} ${tx} ${ty})" fill="none" stroke="${INK}" stroke-width=".6" opacity=".8"/>`;
  }
  dark += `<path d="${pad}" fill="#5a3c1e"/>`; rim += `<path d="${pad}" fill="none" stroke="#F1DDB4" stroke-width=".8" opacity=".8" transform="translate(.5 .9)"/>`; ink += `<path d="${pad}" fill="none" stroke="${INK}" stroke-width=".6" opacity=".8"/>`;
  for (let i = 0; i < claws; i += 1) { const [tx, ty] = toes[i % toes.length]; ink += `<path d="M${tx} ${ty - toeR[1] - 0.5}l0 -3" stroke="#3a2418" stroke-width="1.100" stroke-linecap="round"/>`; }
  if (web) ink += `<path d="M${toes[0][0]} ${toes[0][1] - 4}Q0 ${toes[0][1] - 16} ${toes[toes.length - 1][0]} ${toes[toes.length - 1][1] - 4}" fill="none" stroke="#5a3c1e" stroke-width="1.100" stroke-dasharray="2 1.200"/>`;
  pl.paint(g(dark)); pl.top.push(g(rim)); pl.inkRaw(g(ink));
}
const PADS = {
  round: 'M-7 6Q0 0 7 6Q9 14 0 16Q-9 14 -7 6z',
  tri: 'M-6 8Q0 2 6 8L3 15Q0 17 -3 15z',
  m: 'M-8 7Q-5 3 -2.600 6Q0 2 2.600 6Q5 3 8 7Q9 14 0 16Q-9 14 -8 7z',
  wide: 'M-10 6Q0 0 10 6Q11 16 0 18Q-11 16 -10 6z',
};
const TRACKS = {
  duck: (pl) => { for (const [x, y, rot] of [[34, 38, -8], [64, 70, 10]]) print(pl, x, y, rot, { toes: [[-9, -8, -25], [0, -12, 0], [9, -8, 25]], pad: 'M-4 4Q0 0 4 4Q5 9 0 10Q-5 9 -4 4z', web: true, toeR: [3, 6.600], claws: 0 }); },
  deer: (pl) => { for (const [x, y] of [[36, 34], [62, 72]]) { print(pl, x, y, 6, { toes: [[-5, 0, 6], [5, 0, -6]], pad: 'M0 0', scale: 1.15, toeR: [3.600, 9] }); } print(pl, 34, 50, 6, { toes: [[-8, 8, 0], [8, 8, 0]], pad: 'M0 0', toeR: [1.900, 2.200], scale: 1 }); },
  cat: (pl) => { for (const [x, y, rot] of [[36, 36, -6], [62, 70, 8]]) print(pl, x, y, rot, { toes: [[-10, -4, -20], [-3.500, -10, -5], [3.500, -10, 5], [10, -4, 20]], pad: PADS.m, toeR: [3.200, 3.800], scale: 1.2 }); },
  dog: (pl) => { print(pl, 40, 40, -6, { toes: [[-10, -4, -18], [-3.500, -11, -4], [3.500, -11, 4], [10, -4, 18]], pad: PADS.tri, toeR: [3.200, 4.200], claws: 4, scale: 1.3 }); print(pl, 66, 74, 10, { toes: [[-8, -3, -18], [-3, -9, -4], [3, -9, 4], [8, -3, 18]], pad: PADS.tri, toeR: [2.600, 3.400], claws: 4, scale: 1 }); },
  fox: (pl) => { for (const [x, y, rot] of [[34, 28, 0], [58, 54, 4], [38, 82, -4]]) print(pl, x, y, rot, { toes: [[-7, -3, -14], [-2.600, -10, -3], [2.600, -10, 3], [7, -3, 14]], pad: 'M-4.500 6Q0 1 4.500 6L2.500 14Q0 15 -2.500 14zM-4.500 9.500H4.500', toeR: [3.300, 5], claws: 0, scale: 1.05 }); },
  badger: (pl) => { for (const [x, y, rot] of [[34, 38, -6], [64, 72, 8]]) print(pl, x, y, rot, { toes: [[-12, -1, -35], [-6, -7, -18], [0, -9, 0], [6, -7, 18], [12, -1, 35]], pad: PADS.wide, toeR: [2.900, 3.600], claws: 5, scale: 1.1 }); },
  rabbit: (pl) => { for (const x of [30, 62]) print(pl, x, 40, 0, { toes: [[0, 0, 0]], pad: 'M0 0', toeR: [3.800, 12], scale: 1 }); for (const x of [38, 54]) print(pl, x, 76, 0, { toes: [[0, 0, 0]], pad: 'M0 0', toeR: [4.600, 5], scale: 1 }); },
  heron: (pl) => { for (const [x, y, rot] of [[34, 42, -6], [66, 76, 8]]) print(pl, x, y, rot, { toes: [[-13, -12, -42], [0, -22, 0], [13, -12, 42], [0, 14, 0, 5]], pad: 'M-3 2Q0 -2 3 2L2 8Q0 10 -2 8z', toeR: [2.800, 10], scale: 1 }); },
  otter: (pl) => { for (const [x, y, rot] of [[34, 40, -6], [64, 66, 8]]) print(pl, x, y, rot, { toes: [[-10, -3, -26], [-5, -9, -10], [0, -11, 0], [5, -9, 10], [10, -3, 26]], pad: PADS.round, toeR: [2.800, 3.600], web: true, scale: 1.12 }); pl.inkRaw('<path d="M50 50q10 20 -6 34" stroke="#5a3c1e" stroke-width="2.400" fill="none" stroke-dasharray="3 3" opacity=".7"/>'); },
};

// ------------------------------------------------------------------------------------------- close-up windows
function window_(pl, paint, seed) {
  const cx = 50; const cy = 53; const R = 38;
  const disc = ellipsePath(cx, cy, R, R);
  pl.ground(`<circle cx="${cx}" cy="${cy}" r="${R + 5}" fill="#B8903A" stroke="#4A3210" stroke-width="1.200"/><circle cx="${cx}" cy="${cy}" r="${R + 2.500}" fill="none" stroke="#FFF1B4" stroke-width=".8" opacity=".7"/>`);
  pl.shape(disc, '#F4EEDD', { hatch: false, w: 1.300 });
  paint(pl, disc, rng(seed));
  pl.inkRaw(`<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${INK}" stroke-width="1.200"/>`);
  pl.crisp(`<path d="M${cx - 28} ${cy - 18}a34 34 0 0 1 22 -16" stroke="#fff" stroke-width="2.600" fill="none" stroke-linecap="round" opacity=".55"/>`);
}
const PARTS = {
  zebra: (pl, disc, r) => { let d = ''; for (let i = 0; i < 8; i += 1) { const x = 6 + i * 12; const w = 6.500 + r() * 2.500; d += `<path d="M${x} 6C${x + 10} 30 ${x - 6} 60 ${x + 6} 100L${x + 6 + w} 100C${x - 6 + w} 60 ${x + 10 + w} 30 ${x + w} 6z" fill="#1c1820"/>`; } pl.clipped(disc, d); },
  tiger: (pl, disc, r) => { pl.clipped(disc, '<rect width="100" height="125" fill="#D9822B"/><path d="M30 80Q60 70 90 90L90 110L20 110z" fill="#F4ECD8" opacity=".9"/>'); let d = ''; for (let i = 0; i < 9; i += 1) { const x = 6 + i * 11; d += `<path d="M${x} 10Q${x + 8 + r() * 6} 40 ${x + 2} ${60 + r() * 30}Q${x + 5} 40 ${x + 1} 10z" fill="#1c1620"/><path d="M${x + 4} 100Q${x + 12} 70 ${x + 6} ${50 - r() * 10}Q${x + 7} 70 ${x + 4} 100z" fill="#1c1620"/>`; } pl.clipped(disc, d); },
  giraffe: (pl, disc, r) => { pl.clipped(disc, '<rect width="100" height="125" fill="#F1E2B4"/>'); let d = ''; for (let gy = 0; gy < 6; gy += 1) for (let gx = 0; gx < 6; gx += 1) { const cx = 14 + gx * 14 + (gy % 2) * 7 + (r() - 0.5) * 5; const cy = 12 + gy * 15 + (r() - 0.5) * 5; const pts = []; for (let k = 0; k < 6; k += 1) { const a = (k / 6) * Math.PI * 2 + r() * 0.4; const rr = 5.500 + r() * 2; pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); } d += `<path d="${spline(pts, true, 0.35)}" fill="#9A5A2A"/>`; } pl.clipped(disc, d); },
  peacock: (pl, disc, r) => { pl.clipped(disc, '<rect width="100" height="125" fill="#2F7A63"/>'); let d = ''; for (let i = 0; i < 70; i += 1) { const a = (i / 70) * Math.PI * 2; d += `<path d="M50 53Q${50 + Math.cos(a) * 26} ${53 + Math.sin(a) * 26} ${50 + Math.cos(a + 0.2) * 44} ${53 + Math.sin(a + 0.2) * 44}" stroke="${i % 3 ? '#3F9A7A' : '#2B6AA8'}" stroke-width=".9" fill="none"/>`; } pl.clipped(disc, d); pl.clipped(disc, '<ellipse cx="50" cy="53" rx="16" ry="21" fill="#2B6AA8"/><ellipse cx="50" cy="53" rx="12" ry="16" fill="#D29A2E"/><ellipse cx="50" cy="53" rx="8" ry="11" fill="#2F7A63"/><ellipse cx="50" cy="55" rx="4.500" ry="6.500" fill="#241F2B"/>'); pl.inkRaw(`<ellipse cx="50" cy="53" rx="16" ry="21" fill="none" stroke="${INK}" stroke-width=".7"/>`); },
  cheetah: (pl, disc, r) => { pl.clipped(disc, '<rect width="100" height="125" fill="#E3B25A"/>'); const pts = []; let tries = 0; while (pts.length < 24 && tries < 400) { tries += 1; const x = 14 + r() * 72; const y = 14 + r() * 80; if (pts.every(([a, b]) => Math.hypot(a - x, b - y) > 11)) pts.push([x, y]); } pl.clipped(disc, pts.map(([x, y]) => `<circle cx="${r2(x)}" cy="${r2(y)}" r="${r2(2.800 + r() * 1.400)}" fill="#241F2B"/>`).join('')); },
  leopard: (pl, disc, r) => { pl.clipped(disc, '<rect width="100" height="125" fill="#D9A24A"/>'); const pts = []; let tries = 0; while (pts.length < 11 && tries < 600) { tries += 1; const x = 16 + r() * 68; const y = 16 + r() * 76; if (pts.every(([a, b]) => Math.hypot(a - x, b - y) > 21)) pts.push([x, y]); } let d = ''; for (const [x, y] of pts) { d += `<ellipse cx="${r2(x)}" cy="${r2(y)}" rx="9.500" ry="8.500" fill="#B87A2C" opacity=".9"/>`; for (let k = 0; k < 6; k += 1) { const a = (k / 6) * Math.PI * 2 + r() * 0.3; d += `<ellipse cx="${r2(x + Math.cos(a) * 9)}" cy="${r2(y + Math.sin(a) * 8)}" rx="3.600" ry="2.800" fill="#241F2B" transform="rotate(${r2((a * 180) / Math.PI)} ${r2(x + Math.cos(a) * 9)} ${r2(y + Math.sin(a) * 8)})"/>`; } } pl.clipped(disc, d); },
};

export const SMALL = {
  bee, spider, crab, dragonfly: dragonfly2, stickleback: stickleback2, worm: worm2, monarch: butterfly, 'monarch-cat': monarchCat, chrysalis, silkworm, cocoon, silkmoth, tadpole, froglet: froglet2, frog: frog2,
  'egg-thrush': (pl) => { fit(pl, 1.0, -4); eggPlate(pl, { base: '#7CC0DE', speck: { col: '#1D1A22', r: 1 }, n: 55, seed: 3, at: [[36, 62], [62, 66]], sizeK: 0.95 }); },
  'egg-blackbird': (pl) => { fit(pl, 1.0, -4); eggPlate(pl, { base: '#8FC4B0', speck: { col: '#9A6A4A', r: 0.7 }, n: 120, seed: 4, at: [[34, 64], [58, 60], [70, 70]], sizeK: 0.82 }); },
  'egg-robin': (pl) => { fit(pl, 1.0, -4); eggPlate(pl, { base: '#F3ECD8', speck: { col: '#B5603C', r: 0.8 }, n: 70, seed: 5, at: [[38, 64], [62, 66]], sizeK: 0.85, region: 'broad' }); },
  'egg-owl': (pl) => { fit(pl, 1.0, -4); eggPlate(pl, { base: '#F7F1E1', speck: { col: '#000', r: 0 }, n: 0, seed: 6, at: [[50, 62]], sizeK: 1.1, shade: 2 }); pl.paint('<path d="M16 84q8 -10 16 0M70 82q8 -10 16 0M28 90q10 -8 18 0M54 90q10 -8 18 0" stroke="#F1E6C6" stroke-width="3" fill="none" stroke-linecap="round"/>'); },
};
for (const [k, f] of Object.entries(TRACKS)) SMALL[`track-${k}`] = (pl) => { mud(pl, k.length * 7); f(pl); };
for (const [k, f] of Object.entries(PARTS)) SMALL[`part-${k}`] = (pl) => window_(pl, f, k.length * 13);
