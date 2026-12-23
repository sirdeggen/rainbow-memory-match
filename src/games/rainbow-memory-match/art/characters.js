// Audrey, Mia and Wick: live SVG rigs in the cabinet's engraved-and-tinted language (no filters, so they
// stay light enough to animate). Poses are chosen by name; the idle loops are CSS (see game.css).
import { spline, r2, INK, mix } from './svg.js';
import { strip } from './specimen/body.js';
import { CAST, SKIN } from '../../../cast.js';

const HATCH = `<pattern id="hz" width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(-38)"><line x1="0" y1="0" x2="0" y2="3" stroke="#2a2430" stroke-width=".55"/></pattern>
<linearGradient id="hg" x1="0.2" y1="0.1" x2="0.95" y2="0.95"><stop offset=".35" stop-color="#000"/><stop offset="1" stop-color="#fff"/></linearGradient>
<mask id="hm" maskUnits="objectBoundingBox" x="-.1" y="-.1" width="1.2" height="1.2"><rect x="-200" y="-200" width="800" height="800" fill="url(#hg)"/></mask>`;

const sh = (d, fill, { w = 1.3, hatch = true, op = 1, cls = '' } = {}) => `<path ${cls ? `class="${cls}" ` : ''}d="${d}" fill="${fill}" opacity="${op}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>${hatch ? `<path d="${d}" fill="url(#hz)" opacity=".3" stroke="none"/>` : ''}`;
const dot = (x, y, r, c = INK) => `<circle cx="${r2(x)}" cy="${r2(y)}" r="${r2(r)}" fill="${c}"/>`;

const rad = (d) => (d * Math.PI) / 180;
function arm(sx, sy, side, a1, a2, sleeve, cuff, { l1 = 30, l2 = 27 } = {}) {
  const ex = sx + side * Math.sin(rad(a1)) * l1; const ey = sy + Math.cos(rad(a1)) * l1;
  const hx = ex + side * Math.sin(rad(a1 + a2)) * l2; const hy = ey + Math.cos(rad(a1 + a2)) * l2;
  const st = strip([[sx, sy], [ex, ey], [hx, hy]], [15, 13, 11.5], { round: true });
  let out = sh(st.d, sleeve, { w: 1.2 });
  const ang = Math.atan2(hy - ey, hx - ex);
  const cx = hx - Math.cos(ang) * 1.5; const cy = hy - Math.sin(ang) * 1.5;
  out += `<ellipse cx="${r2(cx)}" cy="${r2(cy)}" rx="6.6" ry="2.6" transform="rotate(${r2((ang * 180) / Math.PI + 90)} ${r2(cx)} ${r2(cy)})" fill="${cuff}" stroke="${INK}" stroke-width="1"/>`;
  const hand = `<g><circle cx="${r2(hx + Math.cos(ang) * 5.2)}" cy="${r2(hy + Math.sin(ang) * 5.2)}" r="6.4" fill="${SKIN}" stroke="${INK}" stroke-width="1.1"/><path d="M${r2(hx + Math.cos(ang) * 6.5 - Math.sin(ang) * 3)} ${r2(hy + Math.sin(ang) * 6.5 + Math.cos(ang) * 3)}l${r2(Math.cos(ang) * 3)} ${r2(Math.sin(ang) * 3)}M${r2(hx + Math.cos(ang) * 7)} ${r2(hy + Math.sin(ang) * 7)}l${r2(Math.cos(ang) * 3)} ${r2(Math.sin(ang) * 3)}" stroke="${INK}" stroke-width=".7" fill="none" stroke-linecap="round"/></g>`;
  return { svg: out + hand, hand: [hx + Math.cos(ang) * 5.2, hy + Math.sin(ang) * 5.2] };
}

const POSES = {
  // gaze: where the eyes rest ([x, y], pupil steps); brows: [lift, tilt, arch] for the left then the right brow
  idle: { l: [9, 6], r: [9, 6], tilt: 0, eyes: 'open', mouth: 'smile', brows: [[0.5, 0, 2.6], [0.5, 0, 2.6]], gaze: [0, 0.2] },
  glad: { l: [135, 20], r: [148, 15], tilt: -4, eyes: 'arcs', mouth: 'grin', brows: [[3.4, 0, 3.6], [3.4, 0, 3.6]], cheek: 0.55 },
  thinking: { l: [24, -60], r: [14, 8], tilt: 8, eyes: 'open', mouth: 'smirk', brows: [[4.2, 1.6, 3.4], [0.6, -1.4, 2.2]], gaze: [-1, -1.3] },
  carrying: { l: [24, -62], r: [24, -62], tilt: 0, eyes: 'open', open: 0.72, mouth: 'smile', brows: [[0, -0.4, 2.2], [0, -0.4, 2.2]], gaze: [0, 1.4] },
  looking: { l: [9, 6], r: [50, 148], tilt: 0, eyes: 'open', wide: 1.1, mouth: 'smallo', brows: [[2.4, 0.6, 3.2], [2.4, 0.6, 3.2]], glass: true },
  showing: { l: [9, 6], r: [40, 85], tilt: -2, eyes: 'open', mouth: 'smile', brows: [[1.6, 0, 3], [1.6, 0, 3]], lens: true },
  pointing: { l: [9, 6], r: [82, -4], tilt: 5, eyes: 'open', wide: 1.08, mouth: 'open', brows: [[2.8, 0.4, 3.4], [2.8, 0.4, 3.4]], gaze: [1, 0] },
  kneeling: { l: [24, -62], r: [24, -62], tilt: 0, eyes: 'open', open: 0.72, mouth: 'smile', brows: [[0, -0.4, 2.2], [0, -0.4, 2.2]], gaze: [0, 1.4] },
  seated: { l: [9, 6], r: [9, 6], tilt: 0, eyes: 'open', mouth: 'smile', brows: [[0.5, 0, 2.6], [0.5, 0, 2.6]], gaze: [0, 0.2], kneel: true },
  curious: { l: [9, 6], r: [9, 6], tilt: 6, eyes: 'open', wide: 1.05, mouth: 'smile', brows: [[3.4, 1, 3.2], [0.4, -0.6, 2.4]], gaze: [0, -0.3] },
  delighted: { l: [100, 20], r: [100, 20], tilt: -3, eyes: 'open', wide: 1.12, mouth: 'grin', brows: [[3.8, 0.4, 3.8], [3.8, 0.4, 3.8]], cheek: 0.5 },
};

const clampN = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

/**
 * The face: round eyes with a coloured iris, a pupil, a lid line and a catch-light, brows that say what she thinks,
 * and a mouth with a shape for each feeling. No lash wings, no lipstick (docs/BIBLE.md). `look` is -1, 0 or 1:
 * which way she turns her eyes (towards the work).
 */
function face(cx, cy, pose, spec, look) {
  const D = 62;
  const ex = 0.19 * D; const ey = cy + 0.04 * D;
  const wide = pose.wide || 1; const open = pose.open ?? 1;
  const g = pose.gaze || [0, 0];
  const gx = clampN(g[0] + look * 1.3, -1.4, 1.4); const gy = clampN(g[1], -1.5, 1.6);
  const iris = spec.iris || '#5C8FC2'; const brow = spec.browC || '#7a5a26';
  let eyes = '';
  for (const s of [-1, 1]) {
    const x = cx + s * ex;
    if (pose.eyes === 'arcs') {
      // a happy eye: a closed upturned arc with a soft cheek line under it
      eyes += `<path d="M${r2(x - 4.8)} ${r2(ey + 1.4)}q4.800 -7.200 9.600 0" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/><path d="M${r2(x - 3.6)} ${r2(ey + 4.4)}q3.600 1.800 7.200 0" fill="none" stroke="#c98a6a" stroke-width=".8" stroke-linecap="round" opacity=".6"/>`;
      continue;
    }
    const rx = 5.1 * wide; const ry = 5.5 * wide;
    const px = x + gx; const py = ey + gy;
    const lid = (1 - open) * 2 * ry; // how far the upper lid is drawn down
    eyes += `<g class="eye"><ellipse cx="${r2(x)}" cy="${r2(ey)}" rx="${r2(rx)}" ry="${r2(ry)}" fill="#fffdf6" stroke="${INK}" stroke-width=".8"/>`
      + `<circle cx="${r2(px)}" cy="${r2(py)}" r="3.800" fill="${iris}" stroke="#1f2a3a" stroke-width=".5"/><circle cx="${r2(px)}" cy="${r2(py)}" r="1.900" fill="#14101a"/>`
      + `<circle cx="${r2(px + 1.3)}" cy="${r2(py - 1.4)}" r="1.050" fill="#fff"/><circle cx="${r2(px - 1.1)}" cy="${r2(py + 1.2)}" r=".5" fill="#fff" opacity=".8"/>`
      + (lid > 0.2 ? `<path d="M${r2(x - rx - 0.4)} ${r2(ey - ry - 0.4)}h${r2(2 * rx + 0.8)}v${r2(lid + 0.4)}q${r2(-rx)} ${r2(-1.6)} ${r2(-2 * rx - 0.8)} 0z" fill="${SKIN}"/>` : '')
      + `<path d="M${r2(x - rx - 0.3)} ${r2(ey - ry + lid + 1.4)}Q${r2(x)} ${r2(ey - ry - 1.6 + lid)} ${r2(x + rx + 0.3)} ${r2(ey - ry + lid + 1.4)}" fill="none" stroke="${INK}" stroke-width="1.500" stroke-linecap="round"/>`
      + `<path class="lid" d="M${r2(x - 5.6)} ${r2(ey - 6.2)}h11.200v12.400h-11.200z" fill="${SKIN}" opacity="0"/></g>`;
  }
  const bs = pose.brows || [[0.5, 0, 2.6], [0.5, 0, 2.6]];
  const brows = [-1, 1].map((s, k) => {
    const [lift, tilt, arch] = bs[k];
    const by = ey - 10.2 - lift;
    const inX = cx + s * 3.6; const outX = cx + s * (ex + 6);
    const inY = by - tilt; const outY = by + tilt * 0.5 + 1.2;
    return `<path d="M${r2(outX)} ${r2(outY)}Q${r2((inX + outX) / 2)} ${r2((inY + outY) / 2 - arch)} ${r2(inX)} ${r2(inY)}" fill="none" stroke="${brow}" stroke-width="1.700" stroke-linecap="round" opacity=".92"/>`;
  }).join('');
  const my = cy + 19.4;
  const dark = '#8a2a2a';
  const mouths = {
    smile: `<path d="M${cx - 5.5} ${my - 0.5}q5.500 6.200 11 0" fill="none" stroke="${INK}" stroke-width="1.500" stroke-linecap="round"/><path d="M${cx - 6.3} ${my - 1.4}q-.8 1.300 .3 2.200M${cx + 6.3} ${my - 1.4}q.8 1.300 -.3 2.200" fill="none" stroke="${INK}" stroke-width=".8" stroke-linecap="round" opacity=".7"/>`,
    grin: `<path d="M${cx - 7.500} ${my - 1.500}Q${cx} ${my + 11} ${cx + 7.500} ${my - 1.500}Q${cx} ${my + 0.500} ${cx - 7.500} ${my - 1.500}z" fill="${dark}" stroke="${INK}" stroke-width="1.200" stroke-linejoin="round"/><path d="M${cx - 6} ${my - 0.600}Q${cx} ${my + 1.600} ${cx + 6} ${my - 0.600}v1.800Q${cx} ${my + 3.200} ${cx - 6} ${my + 1.200}z" fill="#fffdf6"/><ellipse cx="${cx}" cy="${my + 5.500}" rx="3.300" ry="1.900" fill="#d8707a"/>`,
    open: `<path d="M${cx - 6} ${my - 1}q6 8.500 12 0z" fill="${dark}" stroke="${INK}" stroke-width="1.100" stroke-linejoin="round"/><path d="M${cx - 4} ${my - 0.200}h8" stroke="#fffdf6" stroke-width="1.600"/><ellipse cx="${cx}" cy="${my + 4}" rx="2.400" ry="1.200" fill="#d8707a"/>`,
    smallo: `<ellipse cx="${cx}" cy="${my + 1.500}" rx="2.600" ry="3" fill="${dark}" stroke="${INK}" stroke-width="1.100"/>`,
    smirk: `<path d="M${cx - 4.800} ${my + 1}q4.800 2.800 9.800 -2.200" fill="none" stroke="${INK}" stroke-width="1.500" stroke-linecap="round"/><path d="M${cx + 5.600} ${my - 1.400}q.9 1.200 -.2 2.200" fill="none" stroke="${INK}" stroke-width=".8" stroke-linecap="round" opacity=".7"/>`,
  };
  const nose = `<path d="M${cx - 1.800} ${r2(cy + 0.04 * D + 9.500)}q1.800 2 3.600 0" fill="none" stroke="#a5703f" stroke-width="1.100" stroke-linecap="round"/>`;
  const ch = pose.cheek ?? 0.38;
  const cheeks = [-1, 1].map((s) => `<circle cx="${r2(cx + s * 0.28 * D)}" cy="${r2(cy + 0.17 * D + 4)}" r="${r2(4.4 + ch * 2)}" fill="#D87A8C" opacity="${r2(ch)}"/>`).join('');
  return cheeks + eyes + brows + nose + (mouths[pose.mouth] || mouths.smile);
}

/** A girl. spec: { hair, hairStyle: 'pony'|'long', top, topCuff, bottoms, boots, accent } */
function girl(spec, poseName, look = 0) {
  const pose = POSES[poseName] || POSES.idle;
  const { hair, top, cuff, bottoms, boots } = spec;
  const hairDark = mix(hair, '#3a2a10', 0.45);
  const cx = 60; const cy = 52;
  const parts = [];
  const ky = pose.kneel ? 46 : 0;
  // back hair
  parts.push(`<g transform="translate(0 ${ky})">`);
  if (spec.hairStyle === 'pony') {
    parts.push(`<g class="pony">${sh(spline([[84, 22], [101, 34], [108, 66], [101, 100], [92, 112], [90, 88], [88, 56], [82, 38]], true, 0.5), hair, { w: 1.3 })}<path d="M90 40q6 24 3 62M96 44q6 22 0 54M101 50q3 20-4 46" stroke="${hairDark}" stroke-width="1.100" fill="none" stroke-linecap="round" opacity=".8"/></g>`);
  } else {
    parts.push(sh(spline([[26, 40], [24, 90], [30, 128], [48, 132], [60, 118], [72, 132], [90, 128], [96, 90], [94, 40]], true, 0.5), hair, { w: 1.3 }));
  }
  parts.push('</g>');
  // seated: a floor cushion under the hips, so she is sitting on something and not standing short
  if (poseName === 'seated') {
    parts.push(`<g><path d="M8 224Q8 252 60 254Q112 252 112 224Q112 206 60 206Q8 206 8 224z" fill="#7a1a27" stroke="${INK}" stroke-width="1.4"/><path d="M8 224Q8 240 60 242Q112 240 112 224" fill="none" stroke="#E2BF63" stroke-width="2.2" opacity=".9"/><path d="M12 220Q60 232 108 220" fill="none" stroke="#a52a3b" stroke-width="2" opacity=".8"/><circle cx="60" cy="207" r="3.4" fill="#E2BF63" stroke="${INK}" stroke-width=".9"/></g>`);
  }
  // legs and boots (they stay on the floor)
  const legL = strip([[50, 150 + ky], [49, 200 + ky * 0.6], [49, 252]], [20, 17, 15], { round: false });
  const legR = strip([[70, 150 + ky], [71, 200 + ky * 0.6], [71, 252]], [20, 17, 15], { round: false });
  parts.push(sh(legL.d, bottoms), sh(legR.d, bottoms));
  parts.push(sh(spline([[36, 248], [60, 246], [62, 262], [64, 274], [34, 274], [34, 260]], true, 0.3), boots, { w: 1.3 }));
  parts.push(sh(spline([[58, 248], [84, 246], [86, 260], [86, 274], [56, 274], [56, 262]], true, 0.3), boots, { w: 1.3 }));
  // torso (everything above the legs sits lower when she kneels)
  parts.push(`<g transform="translate(0 ${ky})">`);
  parts.push(sh(spline([[36, 92], [60, 86], [84, 92], [86, 126], [82, 154], [60, 158], [38, 154], [34, 126]], true, 0.4), top));
  if (spec.dungarees) {
    parts.push(sh(spline([[44, 120], [76, 120], [80, 156], [60, 160], [40, 156]], true, 0.2), bottoms, { w: 1.3 }));
    for (const sx of [-1, 1]) parts.push(`<path d="M${60 + sx * 14} 120L${60 + sx * 11} 94" stroke="${INK}" stroke-width="7.500" stroke-linecap="round"/><path d="M${60 + sx * 14} 120L${60 + sx * 11} 94" stroke="${bottoms}" stroke-width="5.500" stroke-linecap="round"/>`);
    parts.push(dot(48, 124, 2.4, '#E2BF63'), dot(72, 124, 2.4, '#E2BF63'), `<circle cx="48" cy="124" r="2.4" fill="none" stroke="${INK}" stroke-width=".6"/><circle cx="72" cy="124" r="2.4" fill="none" stroke="${INK}" stroke-width=".6"/>`);
    parts.push(`<path d="M50 136h20v12H50z" fill="none" stroke="${INK}" stroke-width=".8" opacity=".7"/>`);
  } else {
    parts.push(`<path d="M38 128q22 6 44 0" stroke="${INK}" stroke-width="1" fill="none" opacity=".5"/>`);
    parts.push(`<path d="M44 92L60 150L76 92" fill="none" stroke="${INK}" stroke-width="1" opacity=".5"/>`);
    if (spec.band) parts.push(`<rect x="38" y="148" width="44" height="6" fill="${spec.band}" stroke="${INK}" stroke-width="1"/>`);
  }
  // neck, head
  parts.push(sh(spline([[52, 76], [68, 76], [70, 92], [60, 96], [50, 92]], true, 0.3), SKIN, { w: 1.2, hatch: false }));
  parts.push(sh(spline([[48, 88], [60, 100], [72, 88], [72, 94], [60, 104], [48, 94]], true, 0.3), '#EFE3C8', { w: 1, hatch: false }));
  // key on a ribbon
  if (spec.key) {
    parts.push(`<path d="M53 93Q60 118 67 93" stroke="#8F2230" stroke-width="2.200" fill="none"/>`);
    parts.push(`<g transform="translate(60 112)"><circle r="3.600" fill="#E2BF63" stroke="${INK}" stroke-width=".9"/><circle r="1.300" fill="${INK}"/><path d="M0 3.500v10M0 10h4M0 13h3" stroke="${INK}" stroke-width="2.600" stroke-linecap="round"/><path d="M0 3.500v10M0 10h4M0 13h3" stroke="#E2BF63" stroke-width="1.300" stroke-linecap="round"/></g>`);
  }
  // arms
  const aL = arm(38, 98, -1, pose.l[0], pose.l[1], top, cuff);
  const aR = arm(82, 98, 1, pose.r[0], pose.r[1], top, cuff);
  parts.push(`<g class="armL">${aL.svg}</g>`);
  parts.push(`<g class="armR">${aR.svg}</g>`);
  // head group
  const head = [];
  head.push(sh(spline([[cx - 31, cy + 2], [cx - 28, cy - 22], [cx, cy - 31], [cx + 28, cy - 22], [cx + 31, cy + 2], [cx + 25, cy + 24], [cx, cy + 32], [cx - 25, cy + 24]], true, 0.5), SKIN, { w: 1.400, hatch: false }));
  head.push(`<ellipse cx="${cx - 31}" cy="${cy + 6}" rx="4" ry="6" fill="${SKIN}" stroke="${INK}" stroke-width="1"/><ellipse cx="${cx + 31}" cy="${cy + 6}" rx="4" ry="6" fill="${SKIN}" stroke="${INK}" stroke-width="1"/>`);
  head.push(face(cx, cy, pose, spec, look));
  // fringe and cap of hair
  head.push(sh(spline([[cx - 33, cy + 4], [cx - 32, cy - 22], [cx - 12, cy - 38], [cx + 14, cy - 38], [cx + 33, cy - 20], [cx + 33, cy + 2], [cx + 28, cy - 12], [cx + 12, cy - 20], [cx - 4, cy - 24], [cx - 16, cy - 16], [cx - 28, cy - 4]], true, 0.5), hair, { w: 1.300 }));
  head.push(`<path d="M${cx - 24} ${cy - 24}q12 -10 30 -8M${cx - 14} ${cy - 30}q14 -6 28 0M${cx + 4} ${cy - 22}q10 -2 18 8" stroke="${hairDark}" stroke-width="1" fill="none" stroke-linecap="round" opacity=".8"/>`);
  if (spec.hairStyle === 'pony') head.push(`<g><path d="M80 24l-9 -7l6 15zM82 28l12 -4l-9 12z" fill="#8F2230" stroke="${INK}" stroke-width="1"/><circle cx="82" cy="28" r="3.200" fill="#6E1520" stroke="${INK}" stroke-width="1"/></g>`);
  if (spec.band) head.push(`<path d="M${cx - 31} ${cy - 10}Q${cx} ${cy - 34} ${cx + 31} ${cy - 10}" stroke="${spec.band}" stroke-width="4.500" fill="none" stroke-linecap="round"/><path d="M${cx - 31} ${cy - 10}Q${cx} ${cy - 34} ${cx + 31} ${cy - 10}" stroke="${INK}" stroke-width=".7" fill="none" opacity=".6" transform="translate(0 2.300)"/>`);
  if (pose.glass) {
    const [gx, gy] = aR.hand; const lx = cx + 13; const ly = cy + 3;
    head.push(`<path d="M${lx + 8} ${ly + 11}L${r2(gx)} ${r2(gy - 2)}" stroke="#4A3210" stroke-width="5.200" stroke-linecap="round"/><path d="M${lx + 8} ${ly + 11}L${r2(gx)} ${r2(gy - 2)}" stroke="#B8903A" stroke-width="3" stroke-linecap="round"/>`);
    head.push(`<circle cx="${lx}" cy="${ly}" r="15" fill="#F2D0B1"/><ellipse cx="${lx}" cy="${ly}" rx="9" ry="9.600" fill="#fff" stroke="${INK}" stroke-width="1"/>${dot(lx, ly, 6.200)}${dot(lx + 2, ly - 2.200, 1.900, '#fff')}<circle cx="${lx}" cy="${ly}" r="15" fill="#FFF1B4" fill-opacity=".18" stroke="#B8903A" stroke-width="3.400"/><path d="M${lx - 9} ${ly - 8}a12 12 0 0 1 8 -5" stroke="#fff" stroke-width="1.600" fill="none" stroke-linecap="round" opacity=".85"/>`);
  }
  if (pose.lens) {
    // the lens held up beside her, not in front of her face, so both eyes show
    const [gx, gy] = aR.hand; const cx2 = gx + 6; const cy2 = gy - 26;
    parts.push(`<path d="M${r2(gx)} ${r2(gy - 3)}L${r2(cx2 - 2)} ${r2(cy2 + 14)}" stroke="#4A3210" stroke-width="5.2" stroke-linecap="round"/><path d="M${r2(gx)} ${r2(gy - 3)}L${r2(cx2 - 2)} ${r2(cy2 + 14)}" stroke="#B8903A" stroke-width="3" stroke-linecap="round"/><circle cx="${r2(cx2)}" cy="${r2(cy2)}" r="16" fill="#D8F0F4" fill-opacity=".35" stroke="#B8903A" stroke-width="3.6"/><circle cx="${r2(cx2)}" cy="${r2(cy2)}" r="16" fill="none" stroke="#4A3210" stroke-width=".8"/><path d="M${r2(cx2 - 9)} ${r2(cy2 - 5)}a10 10 0 0 1 8 -7" stroke="#fff" stroke-opacity=".8" stroke-width="2.4" fill="none" stroke-linecap="round"/>`);
  }
  parts.push(`<g class="head" style="transform-origin:60px 86px;transform:rotate(${pose.tilt}deg) scale(1.16)">${head.join('')}</g>`);
  parts.push('</g>');
  return parts.join('');
}

const PEOPLE = {
  audrey: { hair: CAST.audrey.hair, iris: '#5C8FC2', browC: '#8a6a2e', hairStyle: 'pony', top: '#EFE3C8', cuff: '#D9C9A0', bottoms: '#2F5D50', boots: '#4A2A1A', dungarees: true, key: true },
  mia: { hair: CAST.mia.hair, iris: '#6B4A2C', browC: '#2a1d16', hairStyle: 'long', top: '#C58A2B', cuff: '#EFE3C8', bottoms: '#2B3552', boots: '#2a2226', band: '#C58A2B', dungarees: false },
};

/**
 * A person as an svg string. `crop` shows only the waist up (the drawer hides the rest). The viewBox is
 * 120 by 280 (full) or 120 by 170 (waist up). `scale` is a css height in px.
 */
export function personSvg(who, { pose = 'idle', crop = false, height = 280, look = 0 } = {}) {
  const spec = PEOPLE[who];
  const vb = crop ? '-24 0 168 170' : '-24 0 168 280';
  const w = Math.round((height * 168) / (crop ? 170 : 280));
  return `<svg class="person ${who} pose-${pose}" xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${w}" height="${height}" aria-hidden="true"><defs>${HATCH}</defs><g class="breathe">${girl(spec, pose, look)}</g></svg>`;
}

export const POSE_NAMES = Object.keys(POSES);

// ------------------------------------------------------------------------------------------------ Wick
const WICK_POSES = {
  idle: { tilt: 0, eyes: 1, wings: 0, beak: 0, lean: 0 },
  glad: { tilt: -4, eyes: 1, wings: 20, beak: 0, lean: 0 },
  thinking: { tilt: 22, eyes: 0.7, wings: 0, beak: 0, lean: 0 },
  pointing: { tilt: -14, eyes: 1, wings: 0, beak: 0, lean: 0, point: true },
  watching: { tilt: 14, eyes: 1, wings: 0, beak: 0, lean: 0, side: true },
  asleep: { tilt: 8, eyes: 0, wings: 0, beak: 0, lean: 0 },
  hooting: { tilt: 0, eyes: 1, wings: 0, beak: 1, lean: 0 },
};
export const WICK_POSE_NAMES = Object.keys(WICK_POSES);

export function wickSvg({ pose = 'idle', height = 130 } = {}) {
  const p = WICK_POSES[pose] || WICK_POSES.idle;
  const W = '#F6EBD0'; const RIM = '#A8742E'; const BUFF = '#D9A24A'; const SPECK = '#8A6A45'; const GREY = '#B7A98C';
  const body = spline([[50, 66], [76, 76], [86, 104], [78, 132], [50, 138], [22, 132], [14, 104], [24, 76]], true, 0.5);
  // closed wings, long and barred, crossing at the tail
  const wingL = spline([[26, 78], [12, 100], [14, 126], [24, 138], [34, 126], [34, 94]], true, 0.5);
  const wingR = spline([[74, 78], [88, 100], [86, 126], [76, 138], [66, 126], [66, 94]], true, 0.5);
  let sp = '';
  for (let i = 0; i < 30; i += 1) { const a = Math.sin(i * 7.1) * 43758; const f = (k) => ((a * k) % 1 + 1) % 1; sp += `<circle cx="${r2(38 + f(1.3) * 24)}" cy="${r2(86 + f(2.1) * 44)}" r="${r2(0.7 + f(3.3) * 0.6)}"/>`; }
  // the heart-shaped facial disc: two lobes, a dip at the crown, a point under the beak
  const disc = 'M50 30C44 16 22 14 15 34C9 52 24 68 50 79C76 68 91 52 85 34C78 14 56 16 50 30Z';
  const inner = 'M50 34C45 24 29 23 24 37C20 50 31 61 50 70C69 61 80 50 76 37C71 23 55 24 50 34Z';
  const dx = p.side ? 2.2 : 0;
  const eye = (cx, cy, open) => open <= 0.05
    ? `<path d="M${cx - 6} ${cy}q6 5 12 0" stroke="${INK}" stroke-width="1.800" fill="none" stroke-linecap="round"/>`
    : `<g class="eye"><ellipse cx="${cx}" cy="${cy}" rx="9" ry="9.6" fill="#B58A52" opacity=".55"/><circle cx="${cx}" cy="${cy}" r="6.6" fill="#14101a" stroke="${INK}" stroke-width=".6"/><ellipse cx="${cx + dx}" cy="${cy}" rx="6" ry="${r2(6 * open)}" fill="#14101a"/><circle cx="${cx + dx + 2}" cy="${cy - 2.2}" r="1.8" fill="#fff"/></g>`;
  const beakOpen = p.beak ? 3 : 0;
  const pointWing = p.point ? `<path d="M78 86Q102 80 112 70" stroke="${INK}" stroke-width="12" stroke-linecap="round"/><path d="M78 86Q102 80 112 70" stroke="${BUFF}" stroke-width="10" stroke-linecap="round"/><path d="M104 72l8-4M104 76l9-1" stroke="${INK}" stroke-width="1"/>` : '';
  const bars = (sx) => [96, 106, 116, 126].map((y, i) => `<path d="M${sx - 8 + (i % 2)} ${y}q8 5 16 0" stroke="${SPECK}" stroke-width=".9" fill="none" opacity=".85"/>`).join('');
  const wl = p.wings; const wr = p.point ? 0 : p.wings;
  return `<svg class="wick wick-${pose}" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 150" width="${Math.round((height * 120) / 150)}" height="${height}" aria-hidden="true"><defs>${HATCH}</defs>
<g class="breathe" style="transform-origin:50px 138px">
<g class="feet"><path d="M38 134l-3 10M42 134v10M46 134l3 10M54 134l-3 10M58 134v10M62 134l3 10" stroke="#D9C9A0" stroke-width="3" stroke-linecap="round"/><path d="M30 143h40" stroke="#5a3a1a" stroke-width="4" stroke-linecap="round"/></g>
${sh(body, W, { w: 1.4 })}<g fill="${SPECK}" opacity=".7">${sp}</g>
<g transform="rotate(${wl * 1.3} 26 80)">${sh(wingL, BUFF, { w: 1.3 })}<path d="M20 90V128M26 88V130" stroke="${GREY}" stroke-width="2" opacity=".5"/>${bars(24)}</g>
<g transform="rotate(${-wr * 1.3} 74 80)">${sh(wingR, BUFF, { w: 1.3 })}<path d="M80 90V128M74 88V130" stroke="${GREY}" stroke-width="2" opacity=".5"/>${bars(76)}</g>
${pointWing}
<g transform="rotate(${p.tilt} 50 78)"><g class="head-sway">
${sh('M24 30C28 16 44 16 50 26C56 16 72 16 76 30C74 40 62 36 50 40C38 36 26 40 24 30Z', BUFF, { w: 1.2 })}
${sh(disc, W, { w: 1.6 })}<path d="${inner}" fill="none" stroke="${RIM}" stroke-width="1.8" opacity=".85"/>
<path d="M50 28V50" stroke="${RIM}" stroke-width="1" opacity=".5"/>
${eye(35, 46, p.eyes)}${eye(65, 46, p.eyes)}
<path d="M50 46Q43 52 46.600 62Q50 ${68 + beakOpen} 53.400 62Q57 52 50 46z" fill="#E4D6B0" stroke="${INK}" stroke-width="1.200" stroke-linejoin="round"/><path d="M47 60q3 3 6 0" stroke="${INK}" stroke-width=".9" fill="none"/>
</g></g></g></svg>`;
}
