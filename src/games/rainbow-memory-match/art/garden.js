// The garden seen through the cabinet window: where each visitor went, alive. The sky follows her furthest drawer.
import { visitorG, VISITOR_DEFS } from './visitors.js';
import { r2 } from './svg.js';

const SKY = {
  0: ['#BFD6E8', '#F5E3C0'], 1: ['#BFD6E8', '#F5E3C0'], 2: ['#8E9DA3', '#C4CCC8'], 3: ['#F4B060', '#FFE2A0'], 4: ['#2F3E70', '#E8A070'], 5: ['#14122A', '#4a3a6a'],
};
export const HOMES = {
  ladybird: { home: 'rosebush', x: 70, y: 168, w: 26 },
  hedgehog: { home: 'leafpile', x: 140, y: 214, w: 70 },
  stag: { home: 'logpile', x: 44, y: 258, w: 50 },
  frog: { home: 'pondedge', x: 204, y: 254, w: 46 },
  moth: { home: 'honeysuckle', x: 226, y: 178, w: 40 },
};
export const VISITOR_OF = { little: 'ladybird', close: 'hedgehog', trees: 'stag', change: 'frog', last: 'moth' };

// In the wide composition (a low, long window) the same garden is laid out along a row: [dx, dy] for each home
const WIDE = { ladybird: [0, 0], hedgehog: [60, 0], stag: [250, -44], frog: [230, -52], moth: [330, 0] };
const WIDE_VIEW = '0 106 620 194';

/** Live svg of the garden, viewBox 300 by 340 (or 620 by 194 when `wide`). `returned` is a list of visitor ids. */
export function gardenSvg(furthest, returned = [], wide = false) {
  const [a, b] = SKY[furthest] || SKY[0];
  const night = furthest >= 5;
  let s = `<defs>${VISITOR_DEFS}<linearGradient id="gk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient><linearGradient id="gg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${night ? '#1d2a26' : '#6B8F3A'}"/><stop offset="1" stop-color="${night ? '#0f1a17' : '#3f5f26'}"/></linearGradient></defs>`;
  const T = (k) => (wide ? `<g transform="translate(${WIDE[k][0]} ${WIDE[k][1]})">` : '<g>');
  if (wide) s += '<g transform="scale(2.0667 1)">';
  s += `<rect width="300" height="340" fill="url(#gk)"/>`;
  if (wide) s += '</g>';
  s += night ? `<circle cx="${wide ? 420 : 226}" cy="${wide ? 130 : 52}" r="20" fill="#E8EEFF"/><circle cx="${wide ? 428 : 234}" cy="${wide ? 124 : 46}" r="18" fill="#14122A"/>` : furthest === 2 ? '' : `<circle cx="${wide ? (furthest === 4 ? 150 : 450) : furthest === 4 ? 70 : 220}" cy="${wide ? 132 : furthest === 4 ? 120 : 56}" r="22" fill="${furthest === 4 ? '#F4A052' : '#FFF1B4'}" opacity=".9"/>`;
  if (wide) s += '<g transform="scale(2.0667 1)">';
  s += `<path d="M0 150Q60 110 130 140T300 124V340H0z" fill="${night ? '#1a2238' : '#8FAA7A'}" opacity=".7"/>`;
  s += `<path d="M0 176Q80 140 170 168T300 158V340H0z" fill="${night ? '#162030' : '#6f9456'}"/>`;
  // the hedge
  s += `<g fill="${night ? '#10231c' : '#355A2A'}" stroke="#14281a" stroke-width="1.500">${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => `<circle cx="${i * 34 + 10}" cy="${186 + (i % 2) * 6}" r="${26 + (i % 3) * 4}"/>`).join('')}</g>`;
  s += `<rect x="0" y="206" width="300" height="134" fill="url(#gg)"/>`;
  if (wide) s += '</g>';
  // rose bush
  s += `${T('ladybird')}<ellipse cx="70" cy="190" rx="34" ry="26" fill="${night ? '#183323' : '#4F7A34'}" stroke="#14281a" stroke-width="1.500"/>${[[52, 182], [66, 172], [82, 186], [72, 198], [58, 198]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="#E57B92" stroke="#7a2236" stroke-width="1.200"/><circle cx="${x}" cy="${y}" r="2.600" fill="#B8324F"/>`).join('')}</g>`;
  // leaf pile under the hedge
  s += `${T('hedgehog')}<path d="M96 232Q112 192 150 192Q190 194 202 232Z" fill="#B8742E" stroke="#5a3414" stroke-width="1.500"/>${[0, 1, 2, 3, 4, 5, 6].map((i) => `<path d="M${110 + i * 12} ${222 - (i % 3) * 8}q6 -8 12 0q-6 6 -12 0" fill="${['#D29A2E', '#A8561E', '#8A3A18'][i % 3]}" stroke="#5a3414" stroke-width=".8"/>`).join('')}</g>`;
  // log pile
  s += `${T('stag')}<g stroke="#2a1410" stroke-width="1.800">${[[18, 288, 56], [24, 272, 50], [34, 256, 40]].map(([x, y, w], i) => `<rect x="${x}" y="${y}" width="${w}" height="16" rx="8" fill="${['#6a3a1e', '#7B4A26', '#5e3118'][i]}"/><circle cx="${x + w - 7}" cy="${y + 8}" r="6" fill="#C9955A"/><circle cx="${x + w - 7}" cy="${y + 8}" r="2.600" fill="none" stroke="#7a4a22" stroke-width="1"/>`).join('')}<path d="M26 258q6 -8 12 -2" stroke="#E4CFA6" stroke-width="3" fill="none" stroke-linecap="round"/></g></g>`;
  // pond
  s += `${T('frog')}<ellipse cx="226" cy="294" rx="64" ry="28" fill="#4a7a60" stroke="#244a38" stroke-width="2"/><ellipse cx="226" cy="294" rx="56" ry="22" fill="${night ? '#223a60' : '#6FB4D4'}"/><ellipse cx="206" cy="298" rx="14" ry="6" fill="#4F8A3A" stroke="#244a1a" stroke-width="1"/><path d="M196 300l10-2" stroke="#2a4a20" stroke-width="1.400"/><path d="M236 286q10 -3 20 0M214 302q12 -3 24 0" stroke="#fff" stroke-width="1" fill="none" opacity=".55"/>${[[262, 276], [268, 284]].map(([x, y]) => `<path d="M${x} ${y}v-14M${x - 3} ${y}l-3 -10M${x + 3} ${y}l3 -10" stroke="#355A2A" stroke-width="2"/>`).join('')}</g>`;
  // honeysuckle on a trellis
  s += `${T('moth')}<path d="M236 214V140M270 214V150M230 170H280M230 196H280" stroke="#4A2012" stroke-width="4" fill="none"/><path d="M240 210q-10 -20 6 -34t0 -30q16 10 6 30t14 34" stroke="#355A2A" stroke-width="3" fill="none"/>${[[248, 190], [262, 172], [250, 160], [268, 198], [258, 148]].map(([x, y]) => `<path d="M${x} ${y}q8 -10 14 -2q-6 8 -14 2z" fill="#F4E8B0" stroke="#8a7a3a" stroke-width="1"/>`).join('')}</g>`;
  // visitors, alive
  for (const id of returned) {
    const p = HOMES[id];
    const pose = id === 'hedgehog' ? 'sniff' : id === 'frog' ? 'sit' : 'rest';
    const sc = p.w / 100;
    const [dx, dy] = wide ? WIDE[id === 'ladybird' ? 'ladybird' : id === 'hedgehog' ? 'hedgehog' : id === 'stag' ? 'stag' : id === 'frog' ? 'frog' : 'moth'] : [0, 0];
    s += `<g class="gv gv-${id}" transform="translate(${r2(p.x - p.w / 2 + dx)} ${r2(p.y - p.w * 0.4 + dy)}) scale(${r2(sc * (id === 'ladybird' ? 1.1 : 1.2))})">${visitorG(id, pose)}</g>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${wide ? WIDE_VIEW : '0 20 300 306'}" preserveAspectRatio="xMidYMid slice" class="garden">${s}</svg>`;
}
