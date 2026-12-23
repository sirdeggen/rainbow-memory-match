// The five living visitors, drawn like the people: engraved line, light wash, a little hatching (no filters).
import { spline, r2, INK } from './svg.js';
import { strip } from './specimen/body.js';

const HZ = '<pattern id="vh" width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(-38)"><line x1="0" y1="0" x2="0" y2="3" stroke="#2a2430" stroke-width=".55"/></pattern>';
const sh = (d, fill, w = 1.2, hatch = true) => `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>${hatch ? `<path d="${d}" fill="url(#vh)" opacity=".28"/>` : ''}`;
const dot = (x, y, r, c = INK) => `<circle cx="${r2(x)}" cy="${r2(y)}" r="${r2(r)}" fill="${c}"/>`;

const LADYBIRD = (pose) => {
  const body = spline([[14, 50], [20, 28], [44, 18], [70, 24], [84, 44], [80, 62], [50, 70], [22, 66]], true, 0.5);
  const wings = pose === 'fly' ? `<g class="wingcases">${sh(spline([[30, 34], [14, 8], [40, 4], [52, 26]], true, 0.5), '#D9582B')}${sh(spline([[58, 28], [78, 6], [96, 16], [74, 40]], true, 0.5), '#D9582B')}</g>` : '';
  let legs = '';
  for (const [x, y, a] of [[28, 62, -1], [46, 68, 0], [66, 64, 1]]) legs += `<path d="M${x} ${y}q${a * 6} 8 ${a * 12} 10M${x + 6} ${y - 2}q${a * 6} 8 ${a * 12} 10" stroke="${INK}" stroke-width="2.200" fill="none" stroke-linecap="round" class="leg"/>`;
  const spots = [[34, 32, 5], [54, 28, 5.4], [70, 38, 5], [30, 50, 5], [50, 46, 6], [68, 56, 4.4], [47, 62, 3.6]].map(([x, y, r]) => dot(x, y, r)).join('');
  const head = sh(spline([[78, 40], [84, 32], [96, 36], [98, 48], [90, 58], [80, 56]], true, 0.5), '#241F2B', 1.2, false);
  return `<g class="v-ladybird ${pose}">${legs}${sh(body, '#C73A3F')}<path d="M18 46Q50 40 80 46" stroke="${INK}" stroke-width="1.100" fill="none"/>${spots}${head}<ellipse cx="88" cy="38" rx="2.800" ry="4" fill="#F1E6C6"/><ellipse cx="89" cy="52" rx="2.800" ry="4" fill="#F1E6C6"/>${dot(92, 42, 1.200)}<path d="M94 32q6 -8 10 -6M96 36q8 -4 10 0" stroke="${INK}" stroke-width="1.200" fill="none"/>${wings}</g>`;
};

const HEDGEHOG = (pose) => {
  const curled = pose === 'curl';
  const spines = (cx, cy, rx, ry, n, len, col) => {
    let d = '';
    for (let i = 0; i < n; i += 1) {
      const a = Math.PI + (i / (n - 1)) * Math.PI * (curled ? 2 : 1.15) - (curled ? Math.PI : 0.08);
      const x1 = cx + Math.cos(a) * rx; const y1 = cy + Math.sin(a) * ry;
      d += `M${r2(x1)} ${r2(y1)}L${r2(cx + Math.cos(a + 0.06) * (rx + len))} ${r2(cy + Math.sin(a + 0.06) * (ry + len))}`;
    }
    return `<path d="${d}" stroke="${col}" stroke-width="2.200" stroke-linecap="round" fill="none"/>`;
  };
  if (curled) {
    const body = spline([[16, 50], [24, 26], [50, 14], [76, 26], [84, 50], [70, 68], [30, 68]], true, 0.5);
    return `<g class="v-hedgehog curl">${spines(50, 46, 34, 30, 34, 10, INK)}${sh(body, '#8a6a45')}${spines(50, 44, 28, 24, 24, 6, '#5a4028')}<path d="M24 60q26 12 52 0" stroke="${INK}" stroke-width="1.200" fill="none"/>${dot(70, 60, 2.600, '#F1E6C6')}</g>`;
  }
  const body = spline([[12, 56], [14, 34], [34, 18], [60, 20], [74, 36], [80, 52], [64, 66], [30, 68]], true, 0.5);
  const face = spline([[66, 40], [84, 44], [98, 56], [94, 66], [76, 68], [64, 62]], true, 0.5);
  return `<g class="v-hedgehog ${pose}">${spines(44, 50, 32, 30, 30, 9, INK)}${sh(body, '#8a6a45')}${spines(44, 48, 26, 24, 22, 5, '#5a4028')}
 <path d="M72 66l-2 10M60 68l-1 9M26 66l-3 9M40 68l-2 9" stroke="${INK}" stroke-width="3.400" stroke-linecap="round"/><path d="M72 66l-2 10M60 68l-1 9M26 66l-3 9M40 68l-2 9" stroke="#D9C9A0" stroke-width="1.800" stroke-linecap="round"/>
 ${sh(face, '#E4CFA6')}${dot(94, 57, 2.800)}${dot(80, 52, 2.200)}${dot(81, 51, 0.7, '#fff')}<path d="M84 62q6 2 10 -2" stroke="${INK}" stroke-width="1" fill="none"/>
 ${sh(spline([[66, 40], [72, 34], [78, 42]], true, 0.4), '#C9A878', 1, false)}</g>`;
};

const STAG = (pose) => {
  const abd = spline([[6, 46], [10, 32], [34, 26], [58, 34], [60, 52], [36, 62], [12, 58]], true, 0.5);
  const thorax = spline([[52, 36], [60, 30], [74, 32], [78, 46], [70, 56], [56, 54]], true, 0.5);
  const head = spline([[74, 36], [88, 34], [94, 44], [88, 54], [74, 52]], true, 0.5);
  let legs = '';
  for (const [x, y, dx] of [[28, 58, -6], [44, 60, 0], [62, 56, 8]]) legs += `<path d="M${x} ${y}l${dx} 12l${dx * 0.4 + 5} 8" stroke="${INK}" stroke-width="3.200" stroke-linecap="round" stroke-linejoin="round" fill="none" class="leg"/>`;
  const jaws = (sg) => `<path d="M90 ${sg > 0 ? 38 : 50}q14 ${sg * -2} 16 ${sg * -14}q-14 ${sg * 4} -22 ${sg * 6}" fill="#4a2b1c" stroke="${INK}" stroke-width="1.300" stroke-linejoin="round"/><path d="M104 ${sg > 0 ? 33 : 38}l-3 ${sg * 4}" stroke="${INK}" stroke-width="1"/>`;
  return `<g class="v-stag ${pose}">${legs}${sh(abd, '#7a3a1f')}<path d="M12 46Q34 34 58 42" stroke="${INK}" stroke-width="1" fill="none"/>${sh(thorax, '#2f2018')}${sh(head, '#241a14')}${jaws(1)}${jaws(-1)}${dot(86, 40, 1.800, '#fff')}${dot(86.5, 40, 1, INK)}<path d="M80 34q6 -10 12 -8M82 32q4 -10 12 -10" stroke="${INK}" stroke-width="1.400" fill="none"/></g>`;
};

const FROG = (pose) => {
  const body = spline([[16, 66], [18, 42], [40, 28], [66, 30], [78, 44], [76, 66], [50, 72]], true, 0.5);
  const hind = spline([[14, 66], [8, 50], [24, 48], [40, 62], [44, 72], [16, 74]], true, 0.4);
  const front = strip([[70, 54], [78, 66], [84, 74]], [8, 6, 5]).d;
  const throat = pose === 'rest' ? '<ellipse class="throat" cx="76" cy="58" rx="9" ry="6" fill="#E4D08C" opacity=".9"/>' : '';
  return `<g class="v-frog ${pose}">${sh(hind, '#5E8A3E')}${sh(body, '#6B9A45')}${throat}<path d="M20 54q20 14 56 0" stroke="${INK}" stroke-width="1" fill="none" opacity=".6"/>${sh(front, '#6B9A45', 1.100)}<path d="M80 74l8 3M84 74l6 0M82 76l7 5" stroke="${INK}" stroke-width="1.600" stroke-linecap="round"/>
 ${[[62, 32], [74, 36]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i ? 7 : 8}" fill="#6B9A45" stroke="${INK}" stroke-width="1.200"/><circle cx="${x + 1}" cy="${y}" r="4.600" fill="#E2BF63" stroke="${INK}" stroke-width=".8"/><ellipse cx="${x + 1}" cy="${y}" rx="1.400" ry="3.600" fill="${INK}"/>`).join('')}
 <path d="M60 44q10 6 22 4" stroke="#3a2a22" stroke-width="3.200" stroke-linecap="round" fill="none"/>${dot(76, 44, 1)}<path d="M40 40q10 -8 20 -6M36 52q6 -4 12 -2" stroke="#3a5a28" stroke-width="3" stroke-linecap="round" opacity=".6" fill="none"/></g>`;
};

const MOTH = (pose) => {
  const fore = spline([[50, 46], [70, 30], [100, 36], [96, 62], [66, 66]], true, 0.5);
  const fore2 = spline([[50, 46], [30, 30], [4, 38], [10, 62], [38, 66]], true, 0.5);
  const hind = (sg) => `<path d="M${50 + sg * 12} 56L${50 + sg * 46} 70L${50 + sg * 24} 64z" fill="#E08A2A" stroke="${INK}" stroke-width="1"/>`;
  return `<g class="v-moth ${pose}">${hind(1)}${hind(-1)}<g class="wing wl">${sh(fore2, '#9a6a40')}<path d="M12 40q16 6 30 4M10 52q18 6 30 2" stroke="#5a3a1e" stroke-width="1.400" fill="none"/></g><g class="wing wr">${sh(fore, '#9a6a40')}<path d="M88 40q-16 6 -30 4M90 52q-18 6 -30 2" stroke="#5a3a1e" stroke-width="1.400" fill="none"/></g>
 ${sh(spline([[44, 30], [56, 30], [58, 58], [50, 68], [42, 58]], true, 0.5), '#7a4e2c', 1.100)}${dot(50, 28, 5.600, '#5a3a1e')}<circle cx="50" cy="28" r="5.600" fill="none" stroke="${INK}" stroke-width="1"/>${dot(48, 27, 1.400, '#fff')}<path d="M46 24q-10 -14 -20 -12M54 24q10 -14 20 -12" stroke="${INK}" stroke-width="1.300" fill="none"/></g>`;
};

const FN = { ladybird: LADYBIRD, hedgehog: HEDGEHOG, stag: STAG, frog: FROG, moth: MOTH };
export const visitorG = (id, pose = 'rest') => FN[id](pose);
export const VISITOR_DEFS = HZ;
export const VISITOR_SIZE = { ladybird: 90, hedgehog: 200, stag: 150, frog: 130, moth: 140 };
export const VISITOR_POSES = { ladybird: ['walk', 'tuck', 'fly', 'rest'], hedgehog: ['sniff', 'walk', 'curl', 'rest'], stag: ['walk', 'wave', 'clamp', 'rest'], frog: ['rest', 'hop', 'plop', 'sit'], moth: ['rest', 'flutter', 'drift', 'fold'] };

/** A visitor as an svg string, facing right. `width` is css px. */
export function visitorSvg(id, { pose = 'rest', width = VISITOR_SIZE[id] } = {}) {
  return `<svg class="visitor ${id}" xmlns="http://www.w3.org/2000/svg" viewBox="-4 -6 116 96" width="${width}" height="${Math.round((width * 96) / 116)}" aria-hidden="true"><defs>${HZ.replace('id="vh"', 'id="vh"')}</defs>${FN[id](pose)}</svg>`;
}
