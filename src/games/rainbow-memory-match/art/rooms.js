// The rooms of the museum, drawn as SVG scenes and rasterised once per size (docs/DESIGN.md 6.5).
// People, Wick and animated light are separate live layers on top of these.
import { texture } from './textures.js';
import { r2, spline } from './svg.js';
import { rng } from '../logic/order.js';
import { streetBody, streetPost } from './street.js';
import { barBottom } from '../logic/layout.js';

// The wall fixtures of the room being drawn (windows, pictures, the clock). A test reads them to prove that none hangs
// behind the control bar.
let FX = null;
const fix = (n, x, y, w, h) => { if (FX) FX.push({ n, x, y, w, h }); };
/** A phone on its side: the controls stand in rails 104 px wide at both edges, so nothing is hung there. */
const isShort = (W, H) => W > H && H <= 520;
const RAIL = 112;

const woodUrl = () => texture('mahogany').toDataURL('image/jpeg', 0.8);
let woodCache = null;
const WOOD = () => (woodCache ||= woodUrl());

const rect = (x, y, w, h, fill, extra = '') => `<rect x="${r2(x)}" y="${r2(y)}" width="${r2(w)}" height="${r2(h)}" fill="${fill}" ${extra}/>`;

/** A wall of damask: a base colour, a repeated gold motif, a soft light pool and a vignette. */
function wall(W, H, y0, y1, { base = '#6E1520', base2 = '#4A0F14', motif = '#B8903A', op = 0.28, id = 'dm' } = {}) {
  return `<defs>
 <linearGradient id="${id}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${base2}"/><stop offset=".5" stop-color="${base}"/><stop offset="1" stop-color="${base2}"/></linearGradient>
 <pattern id="${id}p" width="54" height="70" patternUnits="userSpaceOnUse">
  <g fill="none" stroke="${motif}" stroke-width="1.400" opacity="${op}" stroke-linecap="round">
   <path d="M27 6Q20 18 27 26Q34 18 27 6zM27 26v10M17 24q-8 4 -4 12q6 -2 10 -8M37 24q8 4 4 12q-6 -2 -10 -8M20 36Q27 46 34 36"/>
   <path d="M0 41Q7 48 0 58M54 41Q47 48 54 58" />
  </g>
  <g fill="${motif}" opacity="${op * 0.7}"><circle cx="27" cy="26" r="2"/><circle cx="0" cy="6" r="1.800"/><circle cx="54" cy="6" r="1.800"/></g>
  <g transform="translate(27 35)" fill="none" stroke="${motif}" stroke-width="1" opacity="${op * 0.6}"><path d="M-27 35Q-14 28 0 35Q14 42 27 35"/></g>
 </pattern></defs>
 ${rect(0, y0, W, y1 - y0, `url(#${id}g)`)}${rect(0, y0, W, y1 - y0, `url(#${id}p)`)}`;
}

/** Panelled wainscot and a gold rail. */
function dado(W, y0, y1, { rail = '#B8903A' } = {}) {
  let s = `<image href="${WOOD()}" x="0" y="${r2(y0)}" width="${W}" height="${r2(y1 - y0)}" preserveAspectRatio="none"/>`;
  s += rect(0, y0, W, y1 - y0, 'rgba(20,6,2,.28)');
  const pw = Math.max(110, W / 9);
  for (let x = 14; x < W; x += pw) {
    s += `<rect x="${r2(x)}" y="${r2(y0 + 12)}" width="${r2(pw - 28)}" height="${r2(y1 - y0 - 22)}" fill="none" stroke="rgba(0,0,0,.5)" stroke-width="3"/><rect x="${r2(x + 3)}" y="${r2(y0 + 15)}" width="${r2(pw - 34)}" height="${r2(y1 - y0 - 28)}" fill="none" stroke="rgba(255,190,120,.16)" stroke-width="1.400"/>`;
  }
  s += rect(0, y0 - 7, W, 9, rail) + rect(0, y0 - 7, W, 3, '#FFF1B4', 'opacity=".5"') + rect(0, y0 + 2, W, 4, 'rgba(0,0,0,.45)');
  return s;
}

/** A plank floor in perspective, with a sheen. */
function floor(W, H, y0, { tint = 'rgba(40,12,4,.35)', sheen = 'rgba(255,225,160,.10)', cx = 0.5 } = {}) {
  let s = `<defs><clipPath id="fl"><rect x="0" y="${r2(y0)}" width="${W}" height="${r2(H - y0)}"/></clipPath><linearGradient id="fg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".55"/><stop offset=".4" stop-color="#000" stop-opacity=".12"/><stop offset="1" stop-color="#000" stop-opacity=".5"/></linearGradient></defs>`;
  s += `<g clip-path="url(#fl)"><image href="${WOOD()}" x="0" y="${r2(y0)}" width="${W}" height="${r2(H - y0)}" preserveAspectRatio="none"/>${rect(0, y0, W, H - y0, tint)}`;
  const vx = W * cx; const vy = y0 - (H - y0) * 0.9;
  for (let i = -14; i <= 14; i += 1) {
    const bx = vx + i * (W / 9);
    s += `<path d="M${r2(vx + (bx - vx) * 0.12)} ${r2(y0)}L${r2(bx)} ${H}" stroke="rgba(0,0,0,.42)" stroke-width="2"/>`;
  }
  for (let k = 1; k < 7; k += 1) { const y = y0 + (H - y0) * (k / 7) ** 1.7; s += `<path d="M0 ${r2(y)}H${W}" stroke="rgba(0,0,0,.18)" stroke-width="1.400"/>`; }
  s += rect(0, y0, W, H - y0, 'url(#fg)');
  s += `<ellipse cx="${r2(W * 0.6)}" cy="${r2(y0 + (H - y0) * 0.55)}" rx="${r2(W * 0.4)}" ry="${r2((H - y0) * 0.22)}" fill="${sheen}"/></g>`;
  s += rect(0, y0 - 2, W, 14, '#2A1410') + rect(0, y0 - 2, W, 3, 'rgba(255,200,140,.25)');
  return s;
}

function arched(x, y, w, h, { glow = '#FFE7A8', frame = '#2A1410', sky = ['#FFE9B0', '#F4B88A'], bars = true, id = 'aw' } = {}) {
  const r = w / 2;
  const path = `M${r2(x)} ${r2(y + h)}V${r2(y + r)}a${r2(r)} ${r2(r)} 0 0 1 ${r2(w)} 0V${r2(y + h)}z`;
  let s = `<defs><linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient><clipPath id="${id}c"><path d="${path}"/></clipPath></defs>`;
  s += `<path d="${path}" fill="none" stroke="${glow}" stroke-width="26" opacity=".18"/><path d="${path}" fill="url(#${id}s)"/>`;
  if (bars) {
    s += `<g clip-path="url(#${id}c)" stroke="${frame}" stroke-width="4" opacity=".92"><path d="M${r2(x + w / 2)} ${r2(y)}V${r2(y + h)}M${r2(x)} ${r2(y + h * 0.5)}H${r2(x + w)}"/><path d="M${r2(x + w / 2)} ${r2(y + r)}L${r2(x + w * 0.12)} ${r2(y + r * 0.45)}M${r2(x + w / 2)} ${r2(y + r)}L${r2(x + w * 0.88)} ${r2(y + r * 0.45)}"/></g>`;
  }
  s += `<path d="${path}" fill="none" stroke="${frame}" stroke-width="7"/><path d="${path}" fill="none" stroke="#B8903A" stroke-width="2" transform="translate(0 0)" opacity=".7"/>`;
  return s;
}

function beam(x1, y1, x2, y2, w1, w2, color = '#FFE7A8', op = 0.3, id = 'bm') {
  return `<defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${r2(x1)}" y1="${r2(y1)}" x2="${r2(x2)}" y2="${r2(y2)}"><stop offset="0" stop-color="${color}" stop-opacity="${op}"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></linearGradient></defs><path d="M${r2(x1 - w1)} ${r2(y1)}L${r2(x1 + w1)} ${r2(y1)}L${r2(x2 + w2)} ${r2(y2)}L${r2(x2 - w2)} ${r2(y2)}z" fill="url(#${id})"/>`;
}

function clock(x, y, w, h) {
  const cx = x + w / 2;
  return `<g>
 <ellipse cx="${r2(cx)}" cy="${r2(y + h + 2)}" rx="${r2(w * 0.68)}" ry="7" fill="rgba(0,0,0,.4)"/>
 <path d="M${r2(x)} ${r2(y + h)}V${r2(y + h * 0.32)}Q${r2(x)} ${r2(y + h * 0.2)} ${r2(x + w * 0.16)} ${r2(y + h * 0.1)}Q${r2(cx)} ${r2(y - h * 0.02)} ${r2(x + w * 0.84)} ${r2(y + h * 0.1)}Q${r2(x + w)} ${r2(y + h * 0.2)} ${r2(x + w)} ${r2(y + h * 0.32)}V${r2(y + h)}z" fill="#5E2A17" stroke="#1d0c07" stroke-width="3"/>
 <circle cx="${r2(cx)}" cy="${r2(y + h * 0.2)}" r="${r2(w * 0.33)}" fill="#F1E6C6" stroke="#B8903A" stroke-width="5"/>
 <circle cx="${r2(cx)}" cy="${r2(y + h * 0.2)}" r="${r2(w * 0.33)}" fill="none" stroke="#241F2B" stroke-width="1.200" transform="scale(1)" opacity=".5"/>
 <path d="M${r2(cx)} ${r2(y + h * 0.2)}V${r2(y + h * 0.2 - w * 0.24)}M${r2(cx)} ${r2(y + h * 0.2)}L${r2(cx + w * 0.17)} ${r2(y + h * 0.2 + w * 0.06)}" stroke="#241F2B" stroke-width="2.600" stroke-linecap="round"/>
 <rect x="${r2(x + w * 0.2)}" y="${r2(y + h * 0.42)}" width="${r2(w * 0.6)}" height="${r2(h * 0.4)}" rx="6" fill="#2a1410" stroke="#B8903A" stroke-width="3"/>
 <rect x="${r2(x + w * 0.26)}" y="${r2(y + h * 0.46)}" width="${r2(w * 0.48)}" height="${r2(h * 0.32)}" rx="4" fill="#3a1d12"/>
 <path d="M${r2(cx)} ${r2(y + h * 0.5)}V${r2(y + h * 0.62)}" stroke="#B8903A" stroke-width="2"/><circle cx="${r2(cx)}" cy="${r2(y + h * 0.69)}" r="${r2(w * 0.1)}" fill="#E2BF63" stroke="#4A3210" stroke-width="1.600"/>
</g>`;
}

function umbrellaStand(x, y, s = 1) {
  return `<g transform="translate(${r2(x)} ${r2(y)}) scale(${s})"><ellipse cx="0" cy="2" rx="30" ry="6" fill="rgba(0,0,0,.4)"/>
 <path d="M-16 -6L-12 -64M0 -6L2 -72M14 -6L18 -60" stroke="#241410" stroke-width="5" stroke-linecap="round"/><path d="M-12 -64q0 -9 -8 -8M2 -72q0 -9 8 -8M18 -60q0 -8 7 -7" stroke="#6B4423" stroke-width="5" stroke-linecap="round" fill="none"/><path d="M-12 -50L-12 -24M2 -58L2 -30" stroke="#33483a" stroke-width="9" stroke-linecap="round" opacity=".9"/>
 <path d="M-24 0L-20 -48H20L24 0z" fill="#3A68A8" stroke="#1d0c07" stroke-width="2.600"/><path d="M-22 -34H22M-23 -16H23" stroke="#E2BF63" stroke-width="2.500"/></g>`;
}

const TAB = (W, H, land) => ({ land, wallBottom: land ? H * 0.56 : H * 0.5 });

// ------------------------------------------------------------------------------------------ room 1
function hall(W, H, land) {
  const { wallBottom: wb } = TAB(W, H, land);
  const dadoTop = wb - Math.max(86, H * 0.12);
  let s = wall(W, H, 0, wb, { id: 'r1' });
  s += `<rect x="0" y="0" width="${W}" height="${r2(H * 0.12)}" fill="url(#r1top)"/><defs><linearGradient id="r1top" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a0608" stop-opacity=".7"/><stop offset="1" stop-color="#1a0608" stop-opacity="0"/></linearGradient></defs>`;
  s += dado(W, dadoTop, wb);
  s += floor(W, H, wb);
  // the fanlight and the morning beam
  const bar = barBottom(W, H) + 10;
  const fx = land ? W * 0.56 : W * 0.5; const fw = land ? 150 : 170; const fy = Math.max(land ? 20 : H * 0.06, bar);
  s += arched(fx - fw / 2, fy, fw, dadoTop - fy - 10, { id: 'fan' });
  fix('fanlight', fx - fw / 2 - 4, fy - 4, fw + 8, dadoTop - fy);
  s += `<rect x="${r2(fx - fw / 2 - 14)}" y="${r2(dadoTop - 14)}" width="${r2(fw + 28)}" height="14" fill="#5E2A17" stroke="#1d0c07" stroke-width="2"/>`;
  s += beam(fx + 10, dadoTop - 10, fx - W * 0.34, H * 0.98, fw * 0.45, fw * 0.8, '#FFE7A8', 0.34, 'b1');
  // pictures on the wall: framed silhouettes of a moth and a shell, as in a museum
  const frame = (x, y, w, h, inner) => `<g><rect x="${r2(x)}" y="${r2(y)}" width="${r2(w)}" height="${r2(h)}" fill="#E2BF63" stroke="#4A3210" stroke-width="3"/><rect x="${r2(x + 6)}" y="${r2(y + 6)}" width="${r2(w - 12)}" height="${r2(h - 12)}" fill="#F1E6C6"/>${inner}</g>`;
  const fy2 = Math.max(land ? 36 : H * 0.07, bar - 20 + 2);
  const mx = W < 500 ? 8 : isShort(W, H) ? RAIL + 8 : W * 0.08;
  fix('moth picture', mx, fy2 + 20, 84, 104);
  s += frame(mx, fy2 + 20, 84, 104, `<path d="M${r2(mx + 42)} ${fy2 + 58}q-24 -22 -28 4q4 22 28 12q24 10 28 -12q-4 -26 -28 -4z" fill="#D9A24A" stroke="#241F2B" stroke-width="1.600"/><path d="M${r2(mx + 42)} ${fy2 + 58}v40" stroke="#241F2B" stroke-width="2"/>`);
  if (land && !isShort(W, H)) fix('shell picture', W * 0.74, fy2 + 24, 96, 76);
  if (land && !isShort(W, H)) s += frame(W * 0.74, fy2 + 24, 96, 76, `<path d="M${r2(W * 0.74 + 48)} ${fy2 + 100}q-34 -4 -28 -34q26 -22 54 4q-6 22 -26 30z" fill="#E9A5A0" stroke="#241F2B" stroke-width="1.600"/><path d="M${r2(W * 0.74 + 30)} ${fy2 + 80}q18 -10 34 0M${r2(W * 0.74 + 36)} ${fy2 + 90}q12 -6 24 0" fill="none" stroke="#241F2B" stroke-width="1"/>`);
  // the clock at the right, umbrella stand at the left
  const cw = land ? 98 : 90; const ch = Math.min(land ? H * 0.5 : H * 0.34, wb + 22 - bar);
  const clx = isShort(W, H) ? W - RAIL - cw - 6 : land ? W * 0.865 : W * 0.78;
  fix('clock', clx, wb + 22 - ch, cw, ch);
  s += clock(clx, wb + 22 - ch, cw, ch);
  s += umbrellaStand(land ? W * 0.075 : W * 0.1, wb + (H - wb) * 0.36, land ? 1 : 0.9);
  // a runner of red carpet down the middle
  const cx0 = W * 0.5; const top = wb + 4;
  s += `<path d="M${r2(cx0 - W * 0.07)} ${r2(top)}L${r2(cx0 + W * 0.07)} ${r2(top)}L${r2(cx0 + W * 0.3)} ${H}L${r2(cx0 - W * 0.3)} ${H}z" fill="#6E1520" opacity=".82"/><path d="M${r2(cx0 - W * 0.062)} ${r2(top)}L${r2(cx0 - W * 0.26)} ${H}M${r2(cx0 + W * 0.062)} ${r2(top)}L${r2(cx0 + W * 0.26)} ${H}" stroke="#E2BF63" stroke-width="3" opacity=".6"/>`;
  return s;
}

const RIB = ['#B8323F', '#D9A92E', '#4F8A4A', '#3A68A8', '#7A4F9A', '#D9782B'];

/** Where the title's cabinet and name plate are (shared by the picture and the lettering). */
export function titleLayout(W, H, land) {
  if (isShort(W, H)) {
    // a phone on its side: the cabinet and its plate on the left, the children large on the right, the buttons on the desk
    const cab = { x: 112, y: 114, w: 450, h: 184 };
    const plate = { x: 124, y: 26, w: 368, h: 76 };
    const gap = 8; const dw = (cab.w - 28 - gap * 2) / 3; const dh = (cab.h - 28 - gap) / 2;
    return { cab, plate, drawers: Array.from({ length: 6 }, (_, i) => ({ x: cab.x + 14 + (i % 3) * (dw + gap), y: cab.y + 14 + Math.floor(i / 3) * (dh + gap), w: dw, h: dh })) };
  }
  if (W < 500) {
    const cab = { x: W * 0.05, y: H * 0.27, w: W * 0.9, h: H * 0.27 };
    const plate = { x: W * 0.06, y: barBottom(W, H) + 2, w: W * 0.88, h: H * 0.27 - barBottom(W, H) - 2 };
    const gap = 8; const dw = (cab.w - 28 - gap * 2) / 3; const dh = (cab.h - 28 - gap) / 2;
    return { cab, plate, drawers: Array.from({ length: 6 }, (_, i) => ({ x: cab.x + 14 + (i % 3) * (dw + gap), y: cab.y + 14 + Math.floor(i / 3) * (dh + gap), w: dw, h: dh })) };
  }
  const cab = land ? { x: W * 0.05, y: H * 0.32, w: W * 0.57, h: H * 0.4 } : { x: W * 0.07, y: H * 0.3, w: W * 0.86, h: H * 0.32 };
  const plate = land ? { x: cab.x + cab.w * 0.08, y: Math.max(H * 0.17, barBottom(W, H) + 2), w: cab.w * 0.84, h: H * 0.13 } : { x: W * 0.1, y: Math.max(H * 0.115, barBottom(W, H) + 2), w: W * 0.8, h: H * 0.16 };
  const cols = 3; const rows = 2;
  const gap = 10; const dw = (cab.w - 28 - gap * (cols - 1)) / cols; const dh = (cab.h - 28 - gap * (rows - 1)) / rows;
  const drawers = [];
  for (let i = 0; i < 6; i += 1) drawers.push({ x: cab.x + 14 + (i % cols) * (dw + gap), y: cab.y + 14 + Math.floor(i / cols) * (dh + gap), w: dw, h: dh });
  return { cab, plate, drawers };
}

function title(W, H, land) {
  const wb = land ? H * 0.72 : W < 500 ? H * 0.6 : H * 0.66;
  const L = titleLayout(W, H, land);
  let s = wall(W, H, 0, wb, { id: 'tt' });
  s += dado(W, wb - Math.max(70, H * 0.09), wb) + floor(W, H, wb, { cx: land ? 0.4 : 0.5 });
  // the window and the beam
  const wx = isShort(W, H) ? W * 0.63 : land ? W * 0.7 : W * 0.02; const ww = isShort(W, H) ? W * 0.12 : land ? W * 0.2 : W * 0.12; const wy = land ? Math.max(H * 0.06, barBottom(W, H) + 8) : H * 0.22; const wh = land ? H * 0.56 - wy : H * 0.34;
  fix('window', wx, wy, ww, wh);
  s += arched(wx, wy, ww, wh, { id: 'tw' });
  s += beam(wx + ww / 2, wy + wh * 0.6, land ? W * 0.12 : W * 0.7, H * 0.96, ww * 0.35, ww * 1.1, '#FFE7A8', 0.3, 'tb');
  // the cabinet: carcase, cornice, drawers with ribbon tabs, brass pulls
  const { cab, plate, drawers } = L;
  s += `<rect x="${r2(cab.x - 6)}" y="${r2(plate.y + plate.h - 6)}" width="${r2(cab.w + 12)}" height="${r2(cab.y - plate.y - plate.h + 18)}" fill="#4A2012" stroke="#1d0c07" stroke-width="3"/>`;
  s += `<image href="${WOOD()}" x="${r2(cab.x - 6)}" y="${r2(plate.y + plate.h - 6)}" width="${r2(cab.w + 12)}" height="${r2(cab.y - plate.y - plate.h + 18)}" preserveAspectRatio="none" opacity=".8"/>`;
  s += `<rect x="${r2(cab.x - 12)}" y="${r2(plate.y - 8)}" width="${r2(cab.w + 24)}" height="14" fill="#7B3A1F" stroke="#1d0c07" stroke-width="3"/><rect x="${r2(cab.x - 12)}" y="${r2(plate.y - 8)}" width="${r2(cab.w + 24)}" height="4" fill="rgba(255,200,140,.35)"/>`;
  s += `<ellipse cx="${r2(cab.x + cab.w / 2)}" cy="${r2(cab.y + cab.h + 14)}" rx="${r2(cab.w * 0.55)}" ry="12" fill="rgba(0,0,0,.45)"/>`;
  s += `<rect x="${r2(cab.x)}" y="${r2(cab.y)}" width="${r2(cab.w)}" height="${r2(cab.h)}" fill="#3a1a0d" stroke="#1d0c07" stroke-width="3"/><image href="${WOOD()}" x="${r2(cab.x)}" y="${r2(cab.y)}" width="${r2(cab.w)}" height="${r2(cab.h)}" preserveAspectRatio="none" opacity=".9"/>`;
  s += `<rect x="${r2(cab.x - 8)}" y="${r2(cab.y + cab.h - 2)}" width="${r2(cab.w + 16)}" height="16" fill="#2A1410" stroke="#1d0c07" stroke-width="2"/>`;
  drawers.forEach((d, i) => {
    s += `<rect x="${r2(d.x)}" y="${r2(d.y)}" width="${r2(d.w)}" height="${r2(d.h)}" fill="#6a3118" stroke="#1d0c07" stroke-width="3" rx="2"/><image href="${WOOD()}" x="${r2(d.x)}" y="${r2(d.y)}" width="${r2(d.w)}" height="${r2(d.h)}" preserveAspectRatio="none" opacity=".75"/>`;
    s += `<rect x="${r2(d.x + 8)}" y="${r2(d.y + 8)}" width="${r2(d.w - 16)}" height="${r2(d.h - 16)}" fill="none" stroke="rgba(0,0,0,.55)" stroke-width="3" rx="2"/><rect x="${r2(d.x + 11)}" y="${r2(d.y + 11)}" width="${r2(d.w - 22)}" height="${r2(d.h - 22)}" fill="none" stroke="rgba(255,190,120,.2)" stroke-width="1.500" rx="2"/>`;
    const pw = Math.min(70, d.w * 0.38);
    s += `<path d="M${r2(d.x + d.w / 2 - pw / 2)} ${r2(d.y + d.h * 0.62)}q${r2(pw / 2)} ${r2(d.h * 0.2)} ${r2(pw)} 0" fill="none" stroke="#4A3210" stroke-width="7" stroke-linecap="round"/><path d="M${r2(d.x + d.w / 2 - pw / 2)} ${r2(d.y + d.h * 0.62)}q${r2(pw / 2)} ${r2(d.h * 0.2)} ${r2(pw)} 0" fill="none" stroke="#E2BF63" stroke-width="4.500" stroke-linecap="round"/>`;
    s += `<rect x="${r2(d.x + d.w / 2 - 22)}" y="${r2(d.y + d.h * 0.2)}" width="44" height="${r2(d.h * 0.2)}" rx="2" fill="#E2BF63" stroke="#4A3210" stroke-width="2"/><rect x="${r2(d.x + d.w / 2 - 17)}" y="${r2(d.y + d.h * 0.2 + 4)}" width="34" height="${r2(d.h * 0.2 - 8)}" fill="${RIB[i]}"/>`;
  });
  // the name plate
  s += `<rect x="${r2(plate.x)}" y="${r2(plate.y)}" width="${r2(plate.w)}" height="${r2(plate.h)}" rx="6" fill="#B8903A" stroke="#4A3210" stroke-width="4"/>`;
  s += `<defs><linearGradient id="pg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFF1B4" stop-opacity=".7"/><stop offset=".4" stop-color="#E2BF63" stop-opacity=".25"/><stop offset="1" stop-color="#7D5C1F" stop-opacity=".5"/></linearGradient></defs><rect x="${r2(plate.x)}" y="${r2(plate.y)}" width="${r2(plate.w)}" height="${r2(plate.h)}" rx="6" fill="url(#pg)"/>`;
  s += `<rect x="${r2(plate.x + 8)}" y="${r2(plate.y + 8)}" width="${r2(plate.w - 16)}" height="${r2(plate.h - 16)}" rx="3" fill="none" stroke="#4A3210" stroke-width="1.600"/>`;
  for (const px of [plate.x + 17, plate.x + plate.w - 17]) s += `<circle cx="${r2(px)}" cy="${r2(plate.y + plate.h / 2)}" r="6" fill="#E2BF63" stroke="#4A3210" stroke-width="1.600"/><circle cx="${r2(px)}" cy="${r2(plate.y + plate.h / 2)}" r="2" fill="#4A3210"/>`;
  // enamel ribbon tabs under the plate
  RIB.forEach((c, i) => { s += `<rect x="${r2(plate.x + plate.w * 0.2 + i * plate.w * 0.1)}" y="${r2(plate.y + plate.h + 2)}" width="${r2(plate.w * 0.07)}" height="9" fill="${c}" stroke="#4A3210" stroke-width="1.500"/>`; });
  // desk edge
  const dy = isShort(W, H) ? H * 0.82 : land ? H * 0.8 : W < 500 ? H * 0.66 : H * 0.78;
  s += `<defs><linearGradient id="dk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2E5A40"/><stop offset="1" stop-color="#162A1E"/></linearGradient></defs>`;
  s += `<rect x="0" y="${r2(dy)}" width="${W}" height="${r2(H - dy)}" fill="url(#dk)"/><rect x="0" y="${r2(dy - 10)}" width="${W}" height="12" fill="#7B3A1F" stroke="#1d0c07" stroke-width="2"/><rect x="0" y="${r2(dy - 10)}" width="${W}" height="4" fill="#B8903A"/>`;
  // the Keeper's blotter with an open ledger, and a pool of lamplight across the desk (landscape; the portrait desk is under the buttons)
  if (land && !isShort(W, H)) {
    const bx = W * 0.665; const bw = W * 0.325; const by = dy + 12; const bh = H - dy - 26;
    s += `<defs><radialGradient id="tbl" cx=".55" cy=".2" r=".8"><stop offset="0" stop-color="#FFE29A" stop-opacity=".4"/><stop offset="1" stop-color="#FFE29A" stop-opacity="0"/></radialGradient></defs>`;
    s += `<rect x="${r2(bx)}" y="${r2(by)}" width="${r2(bw)}" height="${r2(bh)}" rx="7" fill="#4A1620" stroke="#B8903A" stroke-width="3"/><rect x="${r2(bx + 8)}" y="${r2(by + 8)}" width="${r2(bw - 16)}" height="${r2(bh - 16)}" rx="4" fill="none" stroke="#B8903A" stroke-width="1" opacity=".55"/>`;
    for (const [cx0, cy0, a, b] of [[bx, by, 1, 1], [bx + bw, by, -1, 1], [bx, by + bh, 1, -1], [bx + bw, by + bh, -1, -1]]) s += `<path d="M${r2(cx0)} ${r2(cy0 + b * 26)}V${r2(cy0)}H${r2(cx0 + a * 26)}" fill="none" stroke="#E2BF63" stroke-width="5"/>`;
    // an open ledger with ruled lines and a ribbon
    const lx = bx + 14; const ly = by + 20;
    s += `<g transform="translate(${r2(lx)} ${r2(ly)}) rotate(-3)"><path d="M0 6L56 0L112 6V70L56 64L0 70z" fill="#EADBB4" stroke="#4A3320" stroke-width="2"/><path d="M56 0V64" stroke="#4A3320" stroke-width="1.6"/>${[0, 1, 2, 3, 4].map((i) => `<path d="M8 ${16 + i * 10}L50 ${12 + i * 10}M62 ${12 + i * 10}L104 ${16 + i * 10}" stroke="#7a5a3a" stroke-width="1" opacity=".7"/>`).join('')}<path d="M52 64q-2 12 -6 20" stroke="#8F2230" stroke-width="3" fill="none"/></g>`;
    s += `<ellipse cx="${r2(bx + bw * 0.6)}" cy="${r2(by + bh * 0.3)}" rx="${r2(bw * 0.7)}" ry="${r2(bh * 0.9)}" fill="url(#tbl)"/>`;
  }
  // portrait and phone: the whole desk is the Keeper's blotter, with the ledger at one end and the inkwell and quill at the other,
  // so the plaques stand on something and no part of the desk is bare
  if (!land) {
    const k = W < 500 ? 0.62 : 1;
    const bx = 14; const bw = W - 28; const by = dy + 14; const bh = H - dy - 26;
    s += `<rect x="${r2(bx)}" y="${r2(by)}" width="${r2(bw)}" height="${r2(bh)}" rx="8" fill="#4A1620" stroke="#B8903A" stroke-width="3"/><rect x="${r2(bx + 8)}" y="${r2(by + 8)}" width="${r2(bw - 16)}" height="${r2(bh - 16)}" rx="4" fill="none" stroke="#B8903A" stroke-width="1" opacity=".55"/>`;
    for (const [cx0, cy0, a1, b1] of [[bx, by, 1, 1], [bx + bw, by, -1, 1], [bx, by + bh, 1, -1], [bx + bw, by + bh, -1, -1]]) s += `<path d="M${r2(cx0)} ${r2(cy0 + b1 * 26)}V${r2(cy0)}H${r2(cx0 + a1 * 26)}" fill="none" stroke="#E2BF63" stroke-width="5"/>`;
    s += `<g transform="translate(${r2(bx + 22)} ${r2(by + 24)}) rotate(-3) scale(${k})"><path d="M0 6L56 0L112 6V70L56 64L0 70z" fill="#EADBB4" stroke="#4A3320" stroke-width="2"/><path d="M56 0V64" stroke="#4A3320" stroke-width="1.6"/>${[0, 1, 2, 3, 4].map((i) => `<path d="M8 ${16 + i * 10}L50 ${12 + i * 10}M62 ${12 + i * 10}L104 ${16 + i * 10}" stroke="#7a5a3a" stroke-width="1" opacity=".7"/>`).join('')}<path d="M52 64q-2 12 -6 20" stroke="#8F2230" stroke-width="3" fill="none"/></g>`;
    s += `<g transform="translate(${r2(bx + bw - 70 * k)} ${r2(by + 30)}) scale(${k})"><ellipse cx="0" cy="34" rx="30" ry="6" fill="rgba(0,0,0,.4)"/><path d="M-22 30L-17 -4H17L22 30z" fill="#14101a" stroke="#B8903A" stroke-width="2.6"/><rect x="-12" y="-12" width="24" height="9" fill="#B8903A"/><path d="M6 -12Q26 -44 38 -62Q22 -48 12 -26z" fill="#F4EEDD" stroke="#4A3320" stroke-width="1.4"/></g>`;
    s += `<defs><radialGradient id="tbl2" cx=".5" cy=".1" r=".9"><stop offset="0" stop-color="#FFE29A" stop-opacity=".32"/><stop offset="1" stop-color="#FFE29A" stop-opacity="0"/></radialGradient></defs><rect x="0" y="${r2(dy)}" width="${W}" height="${r2(H - dy)}" fill="url(#tbl2)"/>`;
  }
  // an open drawer with cards and the key on the desk
  const ox = land ? W * 0.76 : W * 0.5; const oy = dy + 14;
  s += `<g transform="translate(${r2(ox)} ${r2(oy)})"><path d="M0 8L${r2(W * 0.2)} 8L${r2(W * 0.19)} 40L10 40z" fill="#4A2012" stroke="#1d0c07" stroke-width="2.500"/><path d="M8 12h${r2(W * 0.2 - 16)}" stroke="#24402E" stroke-width="10"/>`;
  [-14, -5, 5, 14].forEach((a, i) => { s += `<g transform="translate(${r2(W * 0.07 + i * 26)} 14) rotate(${a})"><rect x="-17" y="-28" width="34" height="42" rx="2" fill="#F1E6C6" stroke="#4A3320" stroke-width="1.500"/><rect x="-13" y="-24" width="26" height="30" fill="none" stroke="#241F2B" stroke-width=".7" opacity=".6"/></g>`; });
  s += `</g>`;
  s += `<g transform="translate(${r2(W * (land ? 0.73 : 0.45))} ${r2(dy + 52)}) rotate(-20)"><path d="M-40 6q20 -20 44 -2" stroke="#8F2230" stroke-width="4" fill="none"/><circle r="9" fill="#E2BF63" stroke="#4A3210" stroke-width="2"/><circle r="3" fill="#4A3210"/><path d="M8 0h30M30 0v10M38 0v8" stroke="#4A3210" stroke-width="6" stroke-linecap="round"/><path d="M8 0h30M30 0v10M38 0v8" stroke="#E2BF63" stroke-width="3" stroke-linecap="round"/></g>`;
  return s;
}

/** The Keeper's study, where the Sorting Table stands: ink-blue damask, pinned plates, a shelf of domes, a pendant lamp. */
function study(W, H, land) {
  const wb = land ? H * 0.56 : H * 0.5;
  let s = wall(W, H, 0, wb, { id: 'sy', base: '#2A3250', base2: '#161B30', motif: '#B8903A', op: 0.22 });
  s += dado(W, wb - Math.max(70, H * 0.09), wb) + floor(W, H, wb, { cx: 0.15 });
  // a worn oxblood rug under the place where Audrey stands
  s += `<ellipse cx="${r2(land ? 96 : W * 0.12)}" cy="${r2(H * 0.93)}" rx="${r2(land ? 150 : W * 0.3)}" ry="${r2(H * 0.05)}" fill="#6E1520" stroke="#B8903A" stroke-width="3" opacity=".9"/><ellipse cx="${r2(land ? 96 : W * 0.12)}" cy="${r2(H * 0.93)}" rx="${r2(land ? 124 : W * 0.25)}" ry="${r2(H * 0.037)}" fill="none" stroke="#B8903A" stroke-width="1.5" opacity=".7"/>`;
  // pinned engraved plates: a leaf, a moth, a shell and a feather, each held by a brass pin
  const bar0 = barBottom(W, H);
  const plates = [
    { x: 22, y: land ? 168 : bar0 + 6, r: -5, g: '<path d="M0 -20Q16 -6 0 18Q-16 -6 0 -20zM0 -16V20" fill="#A8C078" stroke="#2a3a1a" stroke-width="1.4"/>' },
    { x: 96, y: land ? 160 : bar0 + 2, r: 4, g: '<path d="M0 -4Q-20 -22 -22 -4Q-18 14 0 8Q18 14 22 -4Q20 -22 0 -4zM0 -10V14" fill="#D9B07A" stroke="#4a3320" stroke-width="1.4"/><path d="M-3 -10l-5 -8M3 -10l5 -8" stroke="#4a3320" stroke-width="1.2"/>' },
    { x: 58, y: land ? 262 : bar0 + 100, r: -3, g: '<path d="M-16 8Q-18 -14 4 -16Q20 -14 18 4Q14 18 -4 16Q-10 10 -2 4Q6 2 6 -4" fill="#F0C8A8" stroke="#6a3a22" stroke-width="1.4"/>' },
  ];
  if (isShort(W, H)) plates.length = 0; // a phone on its side has no wall to spare: the rails and the table cover it
  for (const p of plates) fix('pinned plate', p.x, p.y, 64, 82);
  for (const p of plates) s += `<g transform="translate(${r2(p.x)} ${r2(p.y)}) rotate(${p.r})"><rect x="0" y="0" width="64" height="82" fill="#F1E6C6" stroke="#4A3320" stroke-width="2"/><rect x="5" y="5" width="54" height="72" fill="none" stroke="#4A3320" stroke-width=".8" opacity=".6"/><g transform="translate(32 40)">${p.g}</g><path d="M14 70h36" stroke="#4A3320" stroke-width=".8" opacity=".6"/><circle cx="32" cy="5" r="4.2" fill="#E2BF63" stroke="#4A3210" stroke-width="1.2"/></g>`;
  // a shelf of glass domes on brass brackets
  const sy = land ? 372 : bar0 + 214; const sx = land ? 14 : 14;
  if (!isShort(W, H)) s += `<rect x="${sx}" y="${sy}" width="156" height="10" fill="#7B3A1F" stroke="#1d0c07" stroke-width="2.4"/><rect x="${sx}" y="${sy}" width="156" height="3" fill="rgba(255,200,140,.35)"/>`;
  if (!isShort(W, H)) for (const bx of [sx + 20, sx + 124]) s += `<path d="M${bx} ${sy + 10}v16l-12 -4v-12" fill="#B8903A" stroke="#4A3210" stroke-width="1.6"/>`;
  if (!isShort(W, H)) [[0.2, '<ellipse cx="0" cy="-8" rx="9" ry="6" fill="#F4EEDD" stroke="#241F2B" stroke-width="1.2"/>'], [0.62, '<path d="M-10 -2Q-12 -18 2 -16Q12 -12 8 -2z" fill="#E8C9A0" stroke="#241F2B" stroke-width="1.2"/>']].forEach(([fx, g]) => {
    const cx = sx + 156 * fx + 20;
    s += `<g transform="translate(${r2(cx)} ${sy})"><path d="M-22 0Q-24 -50 0 -54Q24 -50 22 0z" fill="rgba(210,235,240,.16)" stroke="rgba(235,248,250,.7)" stroke-width="1.6"/><circle cx="0" cy="-56" r="3" fill="#E2BF63" stroke="#4A3210" stroke-width="1"/>${g}<ellipse cx="0" cy="0" rx="24" ry="4" fill="#B8903A" stroke="#4A3210" stroke-width="1.4"/></g>`;
  });
  // the pendant lamp: a green glass shade on a cord, and the pool of warm light it throws down the wall to the rug
  const lx = land ? 98 : W * 0.5; const ly = land ? 150 : 100;
  if (land && !isShort(W, H)) {
    s += `<defs><linearGradient id="syl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE29A" stop-opacity=".55"/><stop offset="1" stop-color="#FFE29A" stop-opacity="0"/></linearGradient></defs>`;
    s += `<path d="M${r2(lx - 26)} ${r2(ly + 16)}L${r2(lx - 150)} ${r2(H)}H${r2(lx + 150)}L${r2(lx + 26)} ${r2(ly + 16)}z" fill="url(#syl)"/>`;
    s += `<path d="M${r2(lx)} 0V${r2(ly - 20)}" stroke="#241F2B" stroke-width="3"/><path d="M${r2(lx - 30)} ${r2(ly + 18)}Q${r2(lx - 26)} ${r2(ly - 20)} ${r2(lx)} ${r2(ly - 22)}Q${r2(lx + 26)} ${r2(ly - 20)} ${r2(lx + 30)} ${r2(ly + 18)}z" fill="#3E8F6A" stroke="#1d3a2a" stroke-width="2.4"/><path d="M${r2(lx - 18)} ${r2(ly - 12)}Q${r2(lx - 16)} ${r2(ly + 4)} ${r2(lx - 20)} ${r2(ly + 14)}" stroke="rgba(255,255,255,.5)" stroke-width="2.4" fill="none"/><rect x="${r2(lx - 32)}" y="${r2(ly + 16)}" width="64" height="5" fill="#B8903A" stroke="#4A3210" stroke-width="1.4"/><ellipse cx="${r2(lx)}" cy="${r2(ly + 22)}" rx="14" ry="5" fill="#FFF1B4"/>`;
  }
  return s;
}

/** Where things sit in the cabinet room (shared by the picture and the live layers). */
export function cabinetLayout(W, H, K) {
  const phone = K === 'phone'; const land = K === 'land' || K === 'short';
  const top = (phone ? 47 : 24) + 100;
  const tallN = K === 'portrait' && H / W > 1.9;
  // a tall window narrower than a tablet scales the cabinet to its width (the drawers are never wider than the window)
  const sc = phone ? 1 : land ? Math.max(1, Math.min(W / 1024, H / 768)) : Math.min(W / 768, H / 1024) < 1 ? Math.min(W / 768, H / 1024) : Math.max(1, Math.min(W / 768, H / 1024));
  // a phone on its side keeps its drawers clear of the Grown-ups plate, which hangs at the top of the right rail
  const shortDw = Math.max(96, Math.min(130, Math.floor((W - 160 - RAIL - 14 - 28 - 20) / 3)));
  const tallDw = Math.min(300, Math.floor((W - 40 - 28 - 14) / 2));
  const dw = K === 'short' ? shortDw : tallN ? tallDw : Math.round((phone ? 168 : land ? 200 : 220) * sc); const dh = K === 'short' ? 98 : tallN ? Math.round(tallDw * 0.66) : Math.round((phone ? 100 : land ? 146 : 128) * sc); const gap = K === 'short' ? 10 : 14;
  // a tall narrow window (600x1400) uses the phone's two columns of three drawers, bigger, so the height is used
  const cols = phone || tallN ? 2 : 3; const rows = phone || tallN ? 3 : 2;
  const cabW = cols * dw + (cols - 1) * gap + 28; const cabH = rows * dh + (rows - 1) * gap + 28;
  const cab = K === 'short' ? { x: RAIL, y: 34, w: cabW, h: cabH } : land ? { x: 34, y: top + 44, w: cabW, h: cabH } : { x: (W - cabW) / 2, y: phone ? top + 150 : barBottom(W, H) + 24 + 168 + 30, w: cabW, h: cabH };
  const winShort = { x: cab.x + cab.w + 34, y: 38, w: W - RAIL - 14 - (cab.x + cab.w + 34), h: cab.h - 24 };
  const win = K === 'short' ? { ...winShort, hidden: winShort.w < 90 } : land ? { x: cab.x + cab.w + 40, y: Math.max(top + 26, barBottom(W, H) + 16), w: W - (cab.x + cab.w + 40) - 34, h: Math.min(cab.h - 20, 310) }
    : phone ? { x: 14, y: top + 24, w: W - 28, h: 112 } : { x: (W - Math.min(640, W - 40)) / 2, y: barBottom(W, H) + 24, w: Math.min(640, W - 40), h: 168 };
  if (!win.hidden) fix('garden window', win.x - 14, win.y - 14, win.w + 28, win.h + 28);
  const drawers = [];
  for (let i = 0; i < 6; i += 1) drawers.push({ x: cab.x + 14 + (i % cols) * (dw + gap), y: cab.y + 14 + Math.floor(i / cols) * (dh + gap), w: dw, h: dh });
  const deskY = K === 'short' ? cab.y + cab.h + 30 : land ? Math.max(cab.y + cab.h + 34, H * 0.7) : cab.y + cab.h + (phone ? 34 : 30);
  return { cab, win, drawers, deskY, dw, dh };
}

function cabinetRoom(W, H, land) {
  const K = W < 500 ? 'phone' : isShort(W, H) ? 'short' : land ? 'land' : 'portrait';
  const L = cabinetLayout(W, H, K);
  const wb = L.deskY - 8;
  let s = wall(W, H, 0, wb, { id: 'cb', base: '#1F3B33', base2: '#14281f', motif: '#B8903A', op: 0.16 });
  s += dado(W, wb - Math.max(60, H * 0.08), wb) + floor(W, H, wb, { cx: 0.5 });
  const { cab, win } = L;
  // the carcase
  s += `<ellipse cx="${r2(cab.x + cab.w / 2)}" cy="${r2(cab.y + cab.h + 8)}" rx="${r2(cab.w * 0.56)}" ry="12" fill="rgba(0,0,0,.45)"/>`;
  s += `<rect x="${r2(cab.x - 8)}" y="${r2(cab.y - 20)}" width="${r2(cab.w + 16)}" height="${r2(cab.h + 30)}" fill="#3a1a0d" stroke="#1d0c07" stroke-width="3"/><image href="${WOOD()}" x="${r2(cab.x - 8)}" y="${r2(cab.y - 20)}" width="${r2(cab.w + 16)}" height="${r2(cab.h + 30)}" preserveAspectRatio="none"/>`;
  s += `<rect x="${r2(cab.x - 14)}" y="${r2(cab.y - 34)}" width="${r2(cab.w + 28)}" height="16" fill="#7B3A1F" stroke="#1d0c07" stroke-width="3"/><rect x="${r2(cab.x - 14)}" y="${r2(cab.y - 34)}" width="${r2(cab.w + 28)}" height="4" fill="rgba(255,200,140,.35)"/>`;
  s += `<rect x="${r2(cab.x)}" y="${r2(cab.y)}" width="${r2(cab.w)}" height="${r2(cab.h)}" fill="#1a0b06"/>`;
  // the window frame (the garden itself is a live layer); a phone on its side that is too narrow for it has none
  if (!win.hidden) {
    s += `<rect x="${r2(win.x - 14)}" y="${r2(win.y - 14)}" width="${r2(win.w + 28)}" height="${r2(win.h + 28)}" rx="6" fill="#4A2012" stroke="#1d0c07" stroke-width="3"/><image href="${WOOD()}" x="${r2(win.x - 14)}" y="${r2(win.y - 14)}" width="${r2(win.w + 28)}" height="${r2(win.h + 28)}" preserveAspectRatio="none" opacity=".8"/>`;
    s += `<rect x="${r2(win.x - 4)}" y="${r2(win.y - 4)}" width="${r2(win.w + 8)}" height="${r2(win.h + 8)}" fill="#0b0705"/>`;
    s += `<rect x="${r2(win.x - 22)}" y="${r2(win.y + win.h + 12)}" width="${r2(win.w + 44)}" height="14" rx="3" fill="#7B3A1F" stroke="#1d0c07" stroke-width="2.500"/><rect x="${r2(win.x - 22)}" y="${r2(win.y + win.h + 12)}" width="${r2(win.w + 44)}" height="4" fill="rgba(255,200,140,.4)"/>`;
  }
  // desk
  s += `<defs><linearGradient id="dk2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2E5A40"/><stop offset="1" stop-color="#162A1E"/></linearGradient></defs>`;
  s += `<rect x="0" y="${r2(L.deskY)}" width="${W}" height="${r2(H - L.deskY)}" fill="url(#dk2)"/><rect x="0" y="${r2(L.deskY - 10)}" width="${W}" height="12" fill="#7B3A1F" stroke="#1d0c07" stroke-width="2"/><rect x="0" y="${r2(L.deskY - 10)}" width="${W}" height="4" fill="#B8903A"/>`;
  return s;
}


const rg = (id, x1, y1, x2, y2, stops) => `<defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${r2(x1)}" y1="${r2(y1)}" x2="${r2(x2)}" y2="${r2(y2)}">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</linearGradient></defs>`;

function pedestal(x, y, w, h, cast) {
  const id = `pd${Math.round(x)}`;
  const cx = x + w / 2;
  return `<g><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#FBF6E6"/><stop offset=".55" stop-color="#E4DCC8"/><stop offset="1" stop-color="#B8AD92"/></linearGradient><linearGradient id="${id}c" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFFDF2"/><stop offset=".6" stop-color="#E8E0CA"/><stop offset="1" stop-color="#B9AE92"/></linearGradient></defs>
 <ellipse cx="${r2(cx)}" cy="${r2(y + h + 5)}" rx="${r2(w * 0.8)}" ry="6" fill="rgba(0,0,0,.45)"/><ellipse cx="${r2(cx)}" cy="${r2(y + h + 14)}" rx="${r2(w * 0.5)}" ry="4" fill="rgba(255,255,255,.07)"/>
 <rect x="${r2(x - 4)}" y="${r2(y + h - 10)}" width="${r2(w + 8)}" height="12" fill="#CFC6AE" stroke="#241F2B" stroke-width="2"/>
 <rect x="${r2(x)}" y="${r2(y)}" width="${r2(w)}" height="${r2(h - 8)}" fill="url(#${id})" stroke="#241F2B" stroke-width="2"/>
 <path d="M${r2(x + w * 0.16)} ${r2(y + 8)}V${r2(y + h - 16)}M${r2(x + w * 0.84)} ${r2(y + 8)}V${r2(y + h - 16)}" stroke="#241F2B" stroke-width="1" opacity=".35"/>
 <rect x="${r2(x + w * 0.5)}" y="${r2(y)}" width="${r2(w * 0.5)}" height="${r2(h - 8)}" fill="url(#stH)" opacity=".0"/>
 <rect x="${r2(x - 6)}" y="${r2(y - 7)}" width="${r2(w + 12)}" height="9" fill="#F4EEDC" stroke="#241F2B" stroke-width="2"/>
 <rect x="${r2(cx - w * 0.28)}" y="${r2(y + h * 0.42)}" width="${r2(w * 0.56)}" height="12" rx="1.5" fill="#D9B552" stroke="#4A3210" stroke-width="1.6"/><path d="M${r2(cx - w * 0.2)} ${r2(y + h * 0.42 + 6)}h${r2(w * 0.4)}" stroke="#4A3210" stroke-width="1" opacity=".7"/>
 <g transform="translate(${r2(cx)} ${r2(y - 7)})" fill="url(#${id}c)" stroke="#241F2B" stroke-width="1.8" stroke-linejoin="round">${cast}<g fill="none" stroke="#241F2B" stroke-width=".7" opacity=".45"><path d="M-14 -4l10 -8M-8 -2l12 -10M-2 0l12 -10"/></g></g></g>`;
}
const CASTS = [
  '<path d="M-22 0q-2 -16 8 -22q6 -10 14 -2q10 -2 16 6l8 -6l-2 12q-4 8 -12 10z"/><path d="M-14 -20l-2 -10l6 6"/>',
  '<ellipse cx="0" cy="-14" rx="16" ry="12"/><path d="M12 -20l12 -4l-8 10zM-6 -26q4 -10 12 -4"/><circle cx="8" cy="-18" r="1.600" fill="#241F2B"/>',
  '<path d="M-24 0q0 -18 10 -22t18 -2q8 -8 14 0l8 -4l-4 14q-4 14 -20 14z"/>',
];

// ------------------------------------------------------------------------------------ room 2: the Long Gallery
function gallery(W, H, land) {
  const wb = land ? H * 0.52 : H * 0.46;
  let s = wall(W, H, 0, wb, { id: 'g2', base: '#1F3B33', base2: '#14281f', motif: '#2f5a4a', op: 0.18 });
  s += rect(0, wb * 0.16, W, 7, '#B8903A') + rect(0, wb * 0.16 + 7, W, 3, 'rgba(0,0,0,.4)');
  s += dado(W, wb - Math.max(80, H * 0.11), wb);
  s += floor(W, H, wb, { tint: 'rgba(10,22,18,.35)', sheen: 'rgba(157,180,176,.20)', cx: land ? 0.62 : 0.55 });
  // tall windows on the right, grey-green light and rain
  const nW = land && !isShort(W, H) ? 3 : 2; const ww = land ? W * 0.1 : W * 0.2;
  const gBottom = H * 0.04 + wb - H * 0.12 - Math.max(80, H * 0.11) * 0.2; const gy0 = Math.max(H * 0.04, barBottom(W, H) + 10);
  for (let i = 0; i < nW; i += 1) {
    const x = (land ? W * 0.58 : W * 0.52) + i * (ww + (land ? W * 0.045 : W * 0.06));
    fix('window', x, gy0, ww, gBottom - gy0);
    s += arched(x, gy0, ww, gBottom - gy0, { id: `gw${i}`, glow: '#9DB4B0', sky: ['#B7C8C6', '#8FA7A6'], frame: '#14281f' });
    s += `<g clip-path="inset(0)" stroke="rgba(255,255,255,.35)" stroke-width="1.200">${Array.from({ length: 10 }, (_, k) => `<path d="M${r2(x + 6 + k * (ww / 10))} ${r2(gy0 + H * 0.02 + (k * 37) % 40)}l-3 ${r2(30 + (k * 13) % 30)}"/>`).join('')}</g>`;
  }
  s += beam(land ? W * 0.66 : W * 0.6, wb - 40, land ? W * 0.3 : W * 0.2, H, W * 0.12, W * 0.2, '#9DB4B0', 0.22, 'b2');
  // plaster casts along the left wall
  const n = land ? 3 : 2;
  for (let i = 0; i < n; i += 1) {
    const sc = 1 - i * 0.18; const px = isShort(W, H) ? W * (0.69 + i * 0.1) : W * (0.05 + i * (land ? 0.15 : 0.22)); const ph = (land ? 74 : 64) * sc;
    s += pedestal(px, wb - ph + 12 + i * 8, 56 * sc, ph, CASTS[i % 3].replace(/stroke-width="2"/g, ''));
  }
  // wet footprints leading in
  for (let i = 0; i < 7; i += 1) { const u = i / 6; const x = W * (0.78 - u * 0.4); const y = wb + (H - wb) * (0.18 + u * 0.7); const sz = 4 + u * 10; s += `<g transform="translate(${r2(x + (i % 2 ? sz : -sz))} ${r2(y)})"><ellipse rx="${r2(sz * 0.8)}" ry="${r2(sz * 1.4)}" fill="rgba(180,205,200,.28)" stroke="rgba(220,240,235,.35)" stroke-width="1.200"/></g>`; }
  return s;
}

// ------------------------------------------------------------------------------------ room 3: the Glasshouse Annex
function glasshouse(W, H, land) {
  const wb = land ? H * 0.6 : H * 0.54;
  let s = rg('gh', 0, 0, 0, wb, [[0, '#E8A24A'], [0.6, '#F7CE86'], [1, '#FFE7B0']]) + rect(0, 0, W, wb, 'url(#gh)');
  // trees outside, in dark gold
  for (let i = 0; i < 9; i += 1) { const x = (i / 8) * W; s += `<circle cx="${r2(x)}" cy="${r2(wb * (0.62 + (i % 3) * 0.05))}" r="${r2(W * 0.06)}" fill="#B8742E" opacity=".55"/><rect x="${r2(x - 3)}" y="${r2(wb * 0.7)}" width="6" height="${r2(wb * 0.4)}" fill="#6a4020" opacity=".55"/>`; }
  // the iron frame and glass panes
  const cols = land ? 8 : 5; const rows = 4;
  s += `<g stroke="#1E3C3C" stroke-width="6" fill="none">`;
  for (let i = 0; i <= cols; i += 1) s += `<path d="M${r2((W / cols) * i)} 0V${r2(wb)}"/>`;
  for (let j = 0; j <= rows; j += 1) s += `<path d="M0 ${r2((wb / rows) * j)}H${W}"/>`;
  s += `</g><g stroke="#2E5A5A" stroke-width="1.600" fill="none" opacity=".8">`;
  for (let i = 0; i <= cols; i += 1) s += `<path d="M${r2((W / cols) * i + 5)} 0V${r2(wb)}"/>`;
  s += `</g><rect x="0" y="0" width="${W}" height="${r2(wb)}" fill="url(#gh)" opacity="0"/>`;
  s += `<path d="M0 0L${W / 2} ${r2(wb * 0.14)}L${W} 0" stroke="#1E3C3C" stroke-width="7" fill="none"/>`;
  // falling leaves behind the glass
  for (let i = 0; i < 14; i += 1) s += `<path d="M${r2((i * 97) % W)} ${r2(((i * 53) % (wb * 0.8)) + 10)}q6 -9 12 0q-6 7 -12 0" fill="${['#D29A2E', '#A8561E', '#8A3A18'][i % 3]}" stroke="#5a3414" stroke-width=".8" transform="rotate(${(i * 41) % 90})" opacity=".85"/>`;
  s += rect(0, wb - 34, W, 34, '#2a3f3a') + rect(0, wb - 34, W, 4, '#B8903A');
  // palms in the corners, hanging baskets with trailing ivy, cast-iron columns
  const palm = (x, y, sc, flip) => { const f = flip ? -1 : 1; let g = `<g transform="translate(${r2(x)} ${r2(y)}) scale(${r2(sc * f)} ${r2(sc)})"><path d="M0 0Q4 -80 -2 -150" stroke="#4a3220" stroke-width="9" fill="none" stroke-linecap="round"/>`; for (let k = 0; k < 9; k += 1) { const a = -150 + k * 36; const ex = Math.cos(a * Math.PI / 180) * 130; const ey = -150 + Math.sin(a * Math.PI / 180) * 70 + (k % 2) * 8; g += `<path d="M-2 -150Q${r2(ex * 0.5)} ${r2(-150 - 50 + Math.abs(k - 4) * 4)} ${r2(ex)} ${r2(ey + 40)}" stroke="#14281a" stroke-width="2" fill="none"/><path d="M-2 -150Q${r2(ex * 0.5)} ${r2(-150 - 56 + Math.abs(k - 4) * 4)} ${r2(ex)} ${r2(ey + 40)}Q${r2(ex * 0.5)} ${r2(-150 - 36)} -2 -150z" fill="${['#3F6A2A', '#4F7A34', '#2F5A2A'][k % 3]}" stroke="#14281a" stroke-width="1.600" opacity=".95"/>`; } return g + '</g>'; };
  s += palm(W * 0.04, wb + 8, land ? 1.35 : 1.0, false) + palm(W * 0.97, wb + 8, land ? 1.25 : 0.9, true);
  for (const bxp of land ? [0.3, 0.46, 0.8] : [0.3, 0.7]) { const hx = W * bxp; s += `<path d="M${r2(hx)} 0V${r2(wb * 0.3)}M${r2(hx - 18)} ${r2(wb * 0.3 + 14)}L${r2(hx)} ${r2(wb * 0.3)}L${r2(hx + 18)} ${r2(wb * 0.3 + 14)}" stroke="#1E3C3C" stroke-width="2.600" fill="none"/><path d="M${r2(hx - 22)} ${r2(wb * 0.3 + 14)}h44l-6 24h-32z" fill="#B8642E" stroke="#3a1a0a" stroke-width="2.200"/><path d="M${r2(hx - 18)} ${r2(wb * 0.3 + 16)}q-16 22 -10 52M${r2(hx - 4)} ${r2(wb * 0.3 + 18)}q-6 30 0 60M${r2(hx + 14)} ${r2(wb * 0.3 + 18)}q14 24 8 46" stroke="#3F6A2A" stroke-width="3.400" fill="none" stroke-linecap="round"/>`; }
  // tiled floor
  s += `<defs><pattern id="gt" width="64" height="64" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="32" height="32" fill="#B8642E"/><rect x="32" y="32" width="32" height="32" fill="#B8642E"/><rect x="32" width="32" height="32" fill="#E4C48A"/><rect y="32" width="32" height="32" fill="#E4C48A"/><path d="M0 0H64V64H0z" fill="none" stroke="#5a2e12" stroke-width="2"/></pattern></defs>`;
  s += `<rect x="0" y="${r2(wb)}" width="${W}" height="${r2(H - wb)}" fill="url(#gt)"/>${rect(0, wb, W, H - wb, 'rgba(60,30,10,.22)')}${rg('gf', 0, wb, 0, H, [[0, '#000', 0.5], [0.5, '#000', 0.05], [1, '#000', 0.5]])}${rect(0, wb, W, H - wb, 'url(#gf)')}`;
  // amber light from the left
  s += beam(W * 0.1, wb * 0.3, W * 0.7, H, W * 0.1, W * 0.25, '#FFC864', 0.38, 'b3');
  // potted plants, a bench, a table of pressed leaves
  const pot = (x, y, sc) => `<g transform="translate(${r2(x)} ${r2(y)}) scale(${sc})"><ellipse cx="0" cy="4" rx="28" ry="6" fill="rgba(0,0,0,.4)"/><path d="M-20 0L-16 -34H16L20 0z" fill="#B8642E" stroke="#3a1a0a" stroke-width="2.500"/>${[-20, 0, 20].map((o, i) => `<path d="M${o / 2} -34q${o} -50 ${o * 2} -${42 + i * 10}q-${14} 24 -${o / 2 + 4} 42z" fill="${['#4F7A34', '#6B9A45', '#3F6A2A'][i]}" stroke="#14281a" stroke-width="2"/>`).join('')}</g>`;
  s += pot(W * 0.05, wb + (H - wb) * 0.5, land ? 1.1 : 0.9) + pot(W * (land ? 0.52 : 0.9), wb + (H - wb) * 0.3, 0.8);
  const bx = land ? W * 0.58 : W * 0.5; const by = wb + (H - wb) * 0.52;
  s += `<g><ellipse cx="${r2(bx + 60)}" cy="${r2(by + 40)}" rx="86" ry="8" fill="rgba(0,0,0,.4)"/><rect x="${r2(bx)}" y="${r2(by)}" width="120" height="12" rx="3" fill="#6a3a1c" stroke="#1d0c07" stroke-width="2.500"/><path d="M${r2(bx + 8)} ${r2(by + 12)}v30M${r2(bx + 112)} ${r2(by + 12)}v30" stroke="#1d0c07" stroke-width="6"/><rect x="${r2(bx + 4)}" y="${r2(by - 24)}" width="112" height="8" rx="3" fill="#6a3a1c" stroke="#1d0c07" stroke-width="2"/></g>`;
  return s;
}

// ------------------------------------------------------------------------------------ room 4: the Nursery
function nursery(W, H, land) {
  const wb = land ? H * 0.6 : H * 0.55;
  let s = wall(W, H, 0, wb, { id: 'n4', base: '#232B52', base2: '#161c3a', motif: '#B8903A', op: 0.3 });
  s += dado(W, wb - Math.max(70, H * 0.1), wb) + floor(W, H, wb, { sheen: 'rgba(255,180,94,.18)', cx: 0.5 });
  // window with blossom and blue evening
  const wx = isShort(W, H) ? W * 0.62 - 20 : land ? W * 0.62 : W * 0.54; const ww = land ? W * 0.22 : W * 0.34; const wy = Math.max(H * 0.07, barBottom(W, H) + 14); const wh = wb - Math.max(70, H * 0.1) - wy - 14;
  fix('window', wx - 12, wy - 12, ww + 24, wh + 24);
  s += `<rect x="${r2(wx - 12)}" y="${r2(wy - 12)}" width="${r2(ww + 24)}" height="${r2(wh + 24)}" fill="#4A2012" stroke="#1d0c07" stroke-width="3"/><rect x="${r2(wx)}" y="${r2(wy)}" width="${r2(ww)}" height="${r2(wh)}" fill="#3A4C7A"/>${rg('ns', 0, wy, 0, wy + wh, [[0, '#2A3A6A'], [1, '#6A7AAA']])}${rect(wx, wy, ww, wh, 'url(#ns)')}`;
  s += `<g stroke="#4A2012" stroke-width="5"><path d="M${r2(wx + ww / 2)} ${r2(wy)}V${r2(wy + wh)}M${r2(wx)} ${r2(wy + wh * 0.5)}H${r2(wx + ww)}"/></g>`;
  for (let i = 0; i < 22; i += 1) { const bxp = wx + ((i * 53) % ww); const byp = wy + ((i * 31) % (wh * 0.6)); s += `<circle cx="${r2(bxp)}" cy="${r2(byp)}" r="${5 + (i % 3)}" fill="#F7D7E0" stroke="#C98AA0" stroke-width="1"/>`; }
  s += `<path d="M${r2(wx - 10)} ${r2(wy + 30)}Q${r2(wx + ww * 0.4)} ${r2(wy + 10)} ${r2(wx + ww + 10)} ${r2(wy + 50)}" stroke="#4A2012" stroke-width="7" fill="none"/>`;
  // shelf with nests under glass domes
  const sy = Math.max(land ? H * 0.22 : H * 0.17, barBottom(W, H) + 16); const sx = W * 0.05; const sw = land ? W * 0.45 : W * 0.4;
  s += `<rect x="${r2(sx)}" y="${r2(sy + 56)}" width="${r2(sw)}" height="10" fill="#6a3a1c" stroke="#1d0c07" stroke-width="2.500"/>`;
  for (let i = 0; i < 3; i += 1) { const dx = sx + 20 + i * (sw / 3); s += `<g><path d="M${r2(dx)} ${r2(sy + 56)}v-38a22 22 0 0 1 44 0v38z" fill="rgba(200,225,255,.18)" stroke="rgba(220,240,255,.7)" stroke-width="2.500"/><ellipse cx="${r2(dx + 22)}" cy="${r2(sy + 50)}" rx="19" ry="6" fill="#B8905A" stroke="#4a3010" stroke-width="1.500"/><ellipse cx="${r2(dx + 16)}" cy="${r2(sy + 44)}" rx="5" ry="6.500" fill="${['#7CC0DE', '#8FC4B0', '#F3ECD8'][i]}" stroke="#241F2B" stroke-width="1"/><ellipse cx="${r2(dx + 28)}" cy="${r2(sy + 45)}" rx="5" ry="6.500" fill="${['#7CC0DE', '#8FC4B0', '#F3ECD8'][i]}" stroke="#241F2B" stroke-width="1"/></g>`; }
  // rocking horse
  const hx = land ? W * 0.12 : W * 0.12; const hy = wb + (H - wb) * 0.46;
  s += `<g transform="translate(${r2(hx)} ${r2(hy)}) scale(${land ? 1.15 : 1})"><ellipse cx="40" cy="62" rx="62" ry="8" fill="rgba(0,0,0,.4)"/><path d="M-16 56Q40 76 96 56" stroke="#7a4a22" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M0 48L-2 30M30 50l2 -20M62 50l-2 -20M90 48l4 -18" stroke="#B8642E" stroke-width="6" stroke-linecap="round"/><path d="M-6 30Q10 4 44 6Q70 8 86 30Q60 38 20 34z" fill="#F1E6C6" stroke="#241F2B" stroke-width="2.500"/><path d="M76 24Q92 -6 108 4Q112 12 100 20L92 36z" fill="#F1E6C6" stroke="#241F2B" stroke-width="2.500"/><path d="M78 8l-4 -14l10 10z" fill="#F1E6C6" stroke="#241F2B" stroke-width="2"/><path d="M62 4Q58 -10 72 -4" stroke="#8F2230" stroke-width="5" fill="none"/><circle cx="98" cy="8" r="2.500" fill="#241F2B"/><path d="M-6 26Q-22 24 -20 44" stroke="#8F2230" stroke-width="5" fill="none"/></g>`;
  // the lamp table pooling gold
  const lx = land ? W * 0.34 : W * 0.3; const ly = wb + (H - wb) * 0.4;
  s += rg('lp', lx, ly - 20, lx, ly + 200, [[0, '#FFB45E', 0.55], [1, '#FFB45E', 0]]) + `<ellipse cx="${r2(lx + 30)}" cy="${r2(ly + 110)}" rx="${r2(W * 0.2)}" ry="${r2((H - wb) * 0.28)}" fill="url(#lp)"/>`;
  s += `<g transform="translate(${r2(lx)} ${r2(ly)})"><ellipse cx="30" cy="84" rx="50" ry="7" fill="rgba(0,0,0,.4)"/><rect x="-4" y="38" width="68" height="8" rx="3" fill="#6a3a1c" stroke="#1d0c07" stroke-width="2.500"/><path d="M4 46L0 84M56 46L60 84" stroke="#1d0c07" stroke-width="6" stroke-linecap="round"/><path d="M30 38v-14" stroke="#B8903A" stroke-width="4"/><path d="M12 24Q30 -6 48 24z" fill="#FFD890" stroke="#B8903A" stroke-width="2.500"/><circle cx="30" cy="14" r="26" fill="#FFB45E" opacity=".22"/></g>`;
  return s;
}

// ------------------------------------------------------------------------------------ room 5: the Great Hall at dusk
function greatHall(W, H, land) {
  const wb = land ? H * 0.58 : H * 0.54;
  let s = wall(W, H, 0, wb, { id: 'g5', base: '#2a1630', base2: '#160b1c', motif: '#7A6AA8', op: 0.16 });
  s += dado(W, wb - Math.max(80, H * 0.11), wb) + floor(W, H, wb, { sheen: 'rgba(214,224,245,.16)', cx: 0.5 });
  // skylight and the moon
  const sx = W * 0.5; const sw = land ? W * 0.3 : W * 0.5; const sk0 = barBottom(W, H) + 6;
  fix('skylight', sx - sw / 2, sk0, sw, H * 0.22);
  s += `<g transform="translate(0 ${r2(sk0)})">`;
  s += `<path d="M${r2(sx - sw / 2)} 0H${r2(sx + sw / 2)}L${r2(sx + sw * 0.38)} ${r2(H * 0.22)}H${r2(sx - sw * 0.38)}z" fill="#1d1a3e" stroke="#B8903A" stroke-width="4"/>${rg('sk', 0, 0, 0, H * 0.22, [[0, '#14122A'], [1, '#6A5A9A']])}<path d="M${r2(sx - sw / 2 + 6)} 0H${r2(sx + sw / 2 - 6)}L${r2(sx + sw * 0.36)} ${r2(H * 0.22 - 6)}H${r2(sx - sw * 0.36)}z" fill="url(#sk)"/>`;
  s += `<circle cx="${r2(sx + sw * 0.1)}" cy="${r2(H * 0.09)}" r="${r2(Math.min(34, sw * 0.12))}" fill="#E8EEFF"/><circle cx="${r2(sx + sw * 0.14)}" cy="${r2(H * 0.085)}" r="${r2(Math.min(30, sw * 0.105))}" fill="#2a2458"/>`;
  s += `<g stroke="#B8903A" stroke-width="3"><path d="M${r2(sx)} 0V${r2(H * 0.22)}M${r2(sx - sw * 0.25)} 0L${r2(sx - sw * 0.19)} ${r2(H * 0.22)}M${r2(sx + sw * 0.25)} 0L${r2(sx + sw * 0.19)} ${r2(H * 0.22)}"/></g>`;
  s += '</g>';
  s += beam(sx, H * 0.22 + sk0, land ? W * 0.35 : W * 0.4, H * 0.95, sw * 0.38, sw * 0.7, '#D6E0F5', 0.26, 'b5');
  // curtains
  for (const sg of [-1, 1]) { const cx = sg < 0 ? 0 : W; s += `<path d="M${cx} 0H${r2(cx - sg * W * 0.16)}Q${r2(cx - sg * W * 0.1)} ${r2(wb * 0.5)} ${r2(cx - sg * W * 0.17)} ${r2(wb + 24)}H${cx}z" fill="#6E1520" stroke="#2a0508" stroke-width="3"/>${Array.from({ length: 5 }, (_, i) => `<path d="M${r2(cx - sg * (W * 0.03 + i * W * 0.03))} 0Q${r2(cx - sg * (W * 0.02 + i * W * 0.025))} ${r2(wb * 0.5)} ${r2(cx - sg * (W * 0.035 + i * W * 0.028))} ${r2(wb + 20)}" stroke="rgba(0,0,0,.35)" stroke-width="3" fill="none"/>`).join('')}`; }
  // lamps lit
  for (const lx of [W * 0.24, W * 0.76]) s += `<g><circle cx="${r2(lx)}" cy="${r2(wb * 0.55)}" r="46" fill="#FFC878" opacity=".25"/><path d="M${r2(lx - 12)} ${r2(wb * 0.55 + 14)}Q${r2(lx)} ${r2(wb * 0.55 - 20)} ${r2(lx + 12)} ${r2(wb * 0.55 + 14)}z" fill="#FFD890" stroke="#B8903A" stroke-width="2.500"/><path d="M${r2(lx)} ${r2(wb * 0.55 + 14)}v18" stroke="#B8903A" stroke-width="4"/></g>`;
  // the cabinet, its last drawer shut and glowing at the edges
  const cw = land ? W * 0.26 : W * 0.56; const ch = land ? H * 0.34 : H * 0.28; const cx0 = W / 2 - cw / 2; const cy0 = wb - ch + 28;
  s += `<ellipse cx="${r2(W / 2)}" cy="${r2(cy0 + ch + 6)}" rx="${r2(cw * 0.6)}" ry="10" fill="rgba(0,0,0,.45)"/><rect x="${r2(cx0)}" y="${r2(cy0)}" width="${r2(cw)}" height="${r2(ch)}" fill="#4A2012" stroke="#1d0c07" stroke-width="3"/><image href="${WOOD()}" x="${r2(cx0)}" y="${r2(cy0)}" width="${r2(cw)}" height="${r2(ch)}" preserveAspectRatio="none"/>`;
  for (let i = 0; i < 2; i += 1) s += `<rect x="${r2(cx0 + 10)}" y="${r2(cy0 + 10 + i * (ch / 2 - 4))}" width="${r2(cw - 20)}" height="${r2(ch / 2 - 18)}" fill="#6a3118" stroke="#1d0c07" stroke-width="2.500"/>`;
  {
    const dx0 = cx0 + 10; const dy0 = cy0 + 10 + (ch / 2 - 4); const dw0 = cw - 20; const dh0 = ch / 2 - 18;
    // the sixth drawer, shut: a violet ribbon tab, a brass handle and the keyhole that the Keeper's key fits
    s += `<rect x="${r2(dx0 + dw0 / 2 - 26)}" y="${r2(dy0 + 7)}" width="52" height="15" fill="#7A4F9A" stroke="#E2BF63" stroke-width="2.4"/><rect x="${r2(dx0 + dw0 / 2 - 20)}" y="${r2(dy0 + 10)}" width="40" height="9" fill="none" stroke="#C9B0E0" stroke-width="1" opacity=".8"/>`;
    s += `<path d="M${r2(dx0 + dw0 / 2 - 24)} ${r2(dy0 + dh0 * 0.74)}q24 14 48 0" fill="none" stroke="#4A3210" stroke-width="8" stroke-linecap="round"/><path d="M${r2(dx0 + dw0 / 2 - 24)} ${r2(dy0 + dh0 * 0.74)}q24 14 48 0" fill="none" stroke="#E2BF63" stroke-width="4.4" stroke-linecap="round"/>`;
    s += `<circle cx="${r2(dx0 + dw0 / 2)}" cy="${r2(dy0 + dh0 * 0.46)}" r="9" fill="#E2BF63" stroke="#4A3210" stroke-width="2"/><circle cx="${r2(dx0 + dw0 / 2)}" cy="${r2(dy0 + dh0 * 0.43)}" r="2.6" fill="#241F2B"/><path d="M${r2(dx0 + dw0 / 2)} ${r2(dy0 + dh0 * 0.43)}l-2.4 8h4.8z" fill="#241F2B"/>`;
    for (const px of [dx0 + 10, dx0 + dw0 - 10]) s += `<circle cx="${r2(px)}" cy="${r2(dy0 + 10)}" r="2.4" fill="#E2BF63" stroke="#4A3210" stroke-width="1"/>`;
  }
  s += `<rect x="${r2(cx0 + 10)}" y="${r2(cy0 + 10 + (ch / 2 - 4))}" width="${r2(cw - 20)}" height="${r2(ch / 2 - 18)}" fill="none" stroke="#FFD890" stroke-width="3" opacity=".9"/><rect x="${r2(cx0 + 4)}" y="${r2(cy0 + 4 + (ch / 2 - 4))}" width="${r2(cw - 8)}" height="${r2(ch / 2 - 6)}" fill="none" stroke="#FFD890" stroke-width="10" opacity=".2"/>`;
  return s;
}

// ------------------------------------------------------------------------------------ the opening and the ending
const street = streetBody;

function hallMess(W, H, land) {
  let s = hall(W, H, land);
  const wb = land ? H * 0.56 : H * 0.5;
  // scattered cards on the runner and the floor, drawers hanging open at the wall
  for (let i = 0; i < 18; i += 1) { const x = W * (0.06 + ((i * 0.37) % 0.6)); const y = wb + (H - wb) * (0.2 + ((i * 0.23) % 0.7)); s += `<g transform="translate(${r2(x)} ${r2(y)}) rotate(${(i * 53) % 90 - 45})"><rect x="-14" y="-18" width="28" height="36" rx="2" fill="#F1E6C6" stroke="#4A3320" stroke-width="1.500"/><rect x="-10" y="-14" width="20" height="22" fill="none" stroke="#241F2B" stroke-width=".6" opacity=".6"/><path d="M-6 0q6 -8 12 0" stroke="#8A5A30" stroke-width="1.500" fill="none"/></g>`; }
  const dx = land ? W * 0.5 : W * 0.3;
  for (let i = 0; i < 3; i += 1) s += `<g transform="translate(${r2(dx + i * 74)} ${r2(wb - 40 + i * 6)})"><rect x="0" y="0" width="66" height="44" fill="#6a3118" stroke="#1d0c07" stroke-width="3"/><rect x="6" y="6" width="54" height="26" fill="#24402E"/><rect x="${[10, 28, 40][i]}" y="2" width="20" height="26" fill="#F1E6C6" stroke="#4A3320" transform="rotate(${[-14, 8, -6][i]} 30 14)"/></g>`;
  // the desk with the letter on the right
  const kx = land ? W * 0.8 : W * 0.66; const ky = wb + (H - wb) * 0.34;
  s += `<g transform="translate(${r2(kx)} ${r2(ky)})"><ellipse cx="60" cy="78" rx="90" ry="9" fill="rgba(0,0,0,.4)"/><rect x="0" y="0" width="130" height="14" rx="3" fill="#24402E" stroke="#B8903A" stroke-width="4"/><path d="M8 14v62M122 14v62" stroke="#1d0c07" stroke-width="8"/><rect x="40" y="-8" width="40" height="8" fill="#F1E6C6" stroke="#4A3320" stroke-width="1.500" transform="rotate(-4 60 -4)"/></g>`;
  return s;
}

function letterRoom(W, H) {
  let s = `<defs><pattern id="lg" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="#24402E"/><circle cx="2" cy="3" r=".7" fill="#1a3223"/><circle cx="6" cy="6" r=".6" fill="#2d5239"/></pattern></defs>${rect(0, 0, W, H, 'url(#lg)')}`;
  s += rg('lt', W * 0.5, H * 0.4, W * 0.5, H, [[0, '#FFD890', 0.5], [1, '#000', 0.55]]) + `<ellipse cx="${r2(W * 0.5)}" cy="${r2(H * 0.46)}" rx="${r2(W * 0.55)}" ry="${r2(H * 0.5)}" fill="#FFD890" opacity=".16"/>`;
  s += rect(0, 0, W, H, 'rgba(0,0,0,.35)') + `<ellipse cx="${r2(W * 0.5)}" cy="${r2(H * 0.46)}" rx="${r2(W * 0.5)}" ry="${r2(H * 0.46)}" fill="#FFD890" opacity=".14"/>`;
  s += `<rect x="0" y="0" width="${W}" height="10" fill="#7B3A1F"/><rect x="0" y="${H - 10}" width="${W}" height="10" fill="#7B3A1F"/>`;
  // the brass key on its ribbon, the quill and the inkwell
  const kx = W * 0.14; const ky = H * 0.78;
  s += `<g transform="translate(${r2(kx)} ${r2(ky)}) rotate(-16)"><path d="M-70 8q36 -30 76 -2" stroke="#8F2230" stroke-width="7" fill="none"/><circle r="20" fill="#E2BF63" stroke="#4A3210" stroke-width="3"/><circle r="7" fill="#4A3210"/><path d="M20 0h74M82 0v20M94 0v16" stroke="#4A3210" stroke-width="13" stroke-linecap="round"/><path d="M20 0h74M82 0v20M94 0v16" stroke="#E2BF63" stroke-width="7" stroke-linecap="round"/></g>`;
  const ix = W * 0.86; const iy = H * 0.74;
  s += `<g transform="translate(${r2(ix)} ${r2(iy)})"><ellipse cx="0" cy="34" rx="44" ry="8" fill="rgba(0,0,0,.4)"/><path d="M-30 30L-24 -8H24L30 30z" fill="#14101a" stroke="#B8903A" stroke-width="3"/><rect x="-16" y="-16" width="32" height="10" fill="#B8903A"/><path d="M8 -16Q40 -80 92 -96Q64 -60 22 -14z" fill="#F1E6C6" stroke="#241F2B" stroke-width="2.500"/><path d="M12 -18Q50 -70 90 -94" stroke="#241F2B" stroke-width="1.500" fill="none"/></g>`;
  return s;
}

function rafters(W, H, land) {
  let s = rg('rf', 0, 0, 0, H, [[0, '#0c0605'], [0.6, '#1d120c'], [1, '#2a1a12']]) + rect(0, 0, W, H, 'url(#rf)');
  const fl = H * 0.86;
  // the A-frame of the roof: two rafters from the ridge, collar beams, a king post
  const tim = (x1, y1, x2, y2, w) => `<path d="M${r2(x1)} ${r2(y1)}L${r2(x2)} ${r2(y2)}" stroke="#1a0c06" stroke-width="${w + 6}" stroke-linecap="butt"/><path d="M${r2(x1)} ${r2(y1)}L${r2(x2)} ${r2(y2)}" stroke="#5a3418" stroke-width="${w}" stroke-linecap="butt"/><path d="M${r2(x1)} ${r2(y1)}L${r2(x2)} ${r2(y2)}" stroke="rgba(255,190,120,.16)" stroke-width="3" transform="translate(-${r2(w * 0.28)} 0)"/>`;
  for (const k of [-1, 1]) { s += tim(W / 2, -10, W / 2 + k * W * 0.62, fl, W * 0.035); s += tim(W / 2 + k * W * 0.08, -10, W / 2 + k * W * 0.7, fl, W * 0.018); }
  s += tim(W * 0.2, H * 0.34, W * 0.8, H * 0.34, 20) + tim(W * 0.06, H * 0.6, W * 0.94, H * 0.6, 22);
  s += tim(W / 2, 0, W / 2, H * 0.6, 18);
  // slats between the rafters
  for (let i = 0; i < 9; i += 1) s += `<path d="M${r2(W * (0.04 + i * 0.115))} ${r2(H * (0.02 + (i % 3) * 0.02))}l${r2(i % 2 ? 14 : -14)} ${r2(H * 0.8)}" stroke="rgba(0,0,0,.35)" stroke-width="3"/>`;
  // the round attic window and its beam
  const wx = land ? W * 0.2 : W * 0.24; const wr = Math.min(W, H) * 0.1; const wy = Math.max(H * 0.26, barBottom(W, H) + wr + 18);
  fix('attic window', wx - wr - 12, wy - wr - 12, 2 * wr + 24, 2 * wr + 24);
  s += `<circle cx="${r2(wx)}" cy="${r2(wy)}" r="${r2(wr + 12)}" fill="#3a2214" stroke="#1d0c07" stroke-width="4"/><circle cx="${r2(wx)}" cy="${r2(wy)}" r="${r2(wr)}" fill="#FFE7A8"/><path d="M${r2(wx - wr)} ${r2(wy)}H${r2(wx + wr)}M${r2(wx)} ${r2(wy - wr)}V${r2(wy + wr)}" stroke="#3a2214" stroke-width="6"/><circle cx="${r2(wx)}" cy="${r2(wy)}" r="${r2(wr * 2.4)}" fill="#FFE7A8" opacity=".14"/>`;
  s += beam(wx, wy, land ? W * 0.62 : W * 0.55, H * 0.98, wr * 0.8, wr * 2.2, '#FFE7A8', 0.36, 'br');
  // the beam where Wick sits, and the floor with old trunks
  const bx = land ? W * 0.56 : W * 0.24; const by = land ? H * 0.3 : H * 0.22;
  s += `<rect x="${r2(bx)}" y="${r2(by)}" width="${r2(W * 0.36)}" height="22" rx="5" fill="#5E2A17" stroke="#1d0c07" stroke-width="4"/><rect x="${r2(bx)}" y="${r2(by)}" width="${r2(W * 0.36)}" height="6" fill="rgba(255,190,120,.3)"/>`;
  s += `<rect x="0" y="${r2(fl)}" width="${W}" height="${r2(H - fl)}" fill="#2a1a12"/><path d="M0 ${r2(fl)}H${W}" stroke="#7a4a28" stroke-width="3"/>`;
  for (let i = 0; i < 12; i += 1) s += `<path d="M${r2(i * W / 11)} ${r2(fl)}L${r2(W / 2 + (i - 5.5) * W * 0.5)} ${H}" stroke="rgba(0,0,0,.4)" stroke-width="3"/>`;
  s += `<g transform="translate(${r2(W * 0.06)} ${r2(fl - 40)})"><rect width="120" height="64" rx="6" fill="#3a2214" stroke="#1d0c07" stroke-width="4"/><path d="M0 22H120M16 0V64M104 0V64" stroke="#B8903A" stroke-width="5" opacity=".7"/><rect x="40" y="26" width="40" height="16" fill="#B8903A" opacity=".7"/></g>`;
  s += `<g transform="translate(${r2(W * (land ? 0.8 : 0.78))} ${r2(fl - 70)})"><rect width="70" height="70" rx="4" fill="#4a2c1a" stroke="#1d0c07" stroke-width="4"/><path d="M0 35H70M35 0V70" stroke="#2a1608" stroke-width="3"/></g>`;
  // a cobweb in the corner
  s += `<g stroke="rgba(240,235,220,.45)" stroke-width="1.200" fill="none"><path d="M0 0L${r2(W * 0.14)} ${r2(H * 0.2)}M0 0L${r2(W * 0.2)} ${r2(H * 0.1)}M0 0L${r2(W * 0.06)} ${r2(H * 0.26)}"/><path d="M${r2(W * 0.05)} ${r2(H * 0.075)}Q${r2(W * 0.08)} ${r2(H * 0.06)} ${r2(W * 0.1)} ${r2(H * 0.04)}M${r2(W * 0.1)} ${r2(H * 0.15)}Q${r2(W * 0.14)} ${r2(H * 0.1)} ${r2(W * 0.16)} ${r2(H * 0.07)}"/></g>`;
  return s;
}

/** The two open windows of the night hall, as rects. */
export function nightWindows(W, H, land) {
  const wb = land ? H * 0.58 : H * 0.54;
  return (isShort(W, H) ? [RAIL + 4, W - RAIL - 4 - W * 0.11] : land ? [W * 0.06, W * 0.82] : [W * 0.03, W * 0.8]).map((x) => ({ x, y: H * 0.3, w: W * (land ? 0.11 : 0.17), h: wb - H * 0.3 - 20 }));
}

function night(W, H, land) {
  let s = greatHall(W, H, land);
  const wb = land ? H * 0.58 : H * 0.54;
  for (const wx of isShort(W, H) ? [RAIL + 4, W - RAIL - 4 - W * 0.11] : land ? [W * 0.06, W * 0.82] : [W * 0.03, W * 0.8]) {
    const ww = W * (land ? 0.11 : 0.17);
    s += arched(wx, H * 0.3, ww, wb - H * 0.3 - 20, { id: `nw${Math.round(wx)}`, glow: '#9a8ad0', sky: ['#14122A', '#3a3a6a'], frame: '#1d0c07' });
    s += `<path d="M${r2(wx + 6)} ${r2(wb - 30)}q${r2(ww * 0.25)} -20 ${r2(ww * 0.5)} -6t${r2(ww * 0.45)} 6v30h-${r2(ww - 12)}z" fill="#10231c" opacity=".9"/>`;
  }
  return s;
}

export const ROOMS = { little: hall, title, cabinet: cabinetRoom, close: gallery, trees: glasshouse, change: nursery, last: greatHall, street, study, hallmess: hallMess, letter: letterRoom, rafters, night };

/** Lettering drawn on the raster after the fonts load (an SVG image cannot use the page's fonts). */
export const POST = {
  street: streetPost,
  title(x, W, H, land) {
    const { plate } = titleLayout(W, H, land);
    const one = land && !isShort(W, H); // one line on a tablet on its side, two lines everywhere else
    const lines = one ? ['RAINBOW MEMORY MATCH'] : ['RAINBOW MEMORY', 'MATCH'];
    const maxW = plate.w * 0.8;
    let size = plate.h * (one ? 0.5 : 0.34);
    x.textAlign = 'center'; x.textBaseline = 'middle';
    const font = (n) => `${n}px "Goudy Bookletter 1911", Georgia, serif`;
    x.font = font(size);
    const widest = () => Math.max(...lines.map((l) => x.measureText(l.split('').join('\u200A')).width));
    x.font = font(100); size = Math.min(plate.h * (one ? 0.62 : 0.4), (100 * maxW) / widest()); x.font = font(size);
    const cy = plate.y + plate.h / 2; const lh = size * 1.1;
    lines.forEach((l, i) => {
      const yy = cy + (i - (lines.length - 1) / 2) * lh;
      const t = l.split('').join('\u200A');
      x.fillStyle = 'rgba(255,241,180,.8)'; x.fillText(t, plate.x + plate.w / 2 + 1, yy + 1.4);
      x.fillStyle = '#2b1608'; x.fillText(t, plate.x + plate.w / 2, yy);
    });
  },
};

/** The full SVG text of a room at a size. */
export function roomSvg(id, W, H, fixtures = null) {
  const land = W > H;
  FX = fixtures;
  let body;
  try { body = (ROOMS[id] || hall)(W, H, land); } finally { FX = null; }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${body}</svg>`;
}

/** Paper grain and a fine -38 degree hatch in the shadows, so a room is drawn in the same hand as a card. */
function engrave(x, w, h) {
  const g = document.createElement('canvas'); g.width = 128; g.height = 128;
  const gx = g.getContext('2d'); const id = gx.createImageData(128, 128); const r = rng(5);
  for (let i = 0; i < id.data.length; i += 4) { const v = 200 + r() * 55; id.data[i] = v; id.data[i + 1] = v * 0.97; id.data[i + 2] = v * 0.9; id.data[i + 3] = 255; }
  gx.putImageData(id, 0, 0);
  x.save(); x.globalCompositeOperation = 'multiply'; x.globalAlpha = 0.45; x.fillStyle = x.createPattern(g, 'repeat'); x.fillRect(0, 0, w, h); x.restore();
  const hc = document.createElement('canvas'); hc.width = 7; hc.height = 7;
  const hx = hc.getContext('2d'); hx.strokeStyle = 'rgba(20,10,20,.5)'; hx.lineWidth = 0.9; hx.beginPath(); hx.moveTo(0, 7); hx.lineTo(7, 0); hx.stroke();
  x.save(); x.globalCompositeOperation = 'multiply';
  const m = x.createRadialGradient(w * 0.5, h * 0.4, h * 0.2, w * 0.5, h * 0.5, w * 0.75); m.addColorStop(0, 'rgba(0,0,0,0)'); m.addColorStop(1, 'rgba(0,0,0,.55)');
  const layer = document.createElement('canvas'); layer.width = w; layer.height = h; const lx = layer.getContext('2d');
  lx.fillStyle = lx.createPattern(hc, 'repeat'); lx.fillRect(0, 0, w, h); lx.globalCompositeOperation = 'destination-in'; lx.fillStyle = m; lx.fillRect(0, 0, w, h);
  x.globalAlpha = 0.55; x.drawImage(layer, 0, 0); x.restore();
}

const rasters = new Map();
function loadImage(url) {
  return new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('room failed')); i.src = url; });
}

/** Resolves a canvas of the room, W by H css px at a capped pixel ratio. */
export function rasterRoom(id, W, H, dpr = Math.min(globalThis.devicePixelRatio || 1, 1.5)) {
  const key = `${id}@${W}x${H}x${dpr}`;
  if (rasters.has(key)) return rasters.get(key);
  const job = (async () => {
    const url = URL.createObjectURL(new Blob([roomSvg(id, W, H)], { type: 'image/svg+xml' }));
    try {
      const img = await loadImage(url);
      const c = document.createElement('canvas');
      c.width = Math.round(W * dpr); c.height = Math.round(H * dpr);
      const x = c.getContext('2d');
      x.drawImage(img, 0, 0, c.width, c.height);
      engrave(x, c.width, c.height);
      if (POST[id]) {
        try { await document.fonts.load('40px "Goudy Bookletter 1911"'); } catch { /* fallback serif */ }
        x.save(); x.scale(c.width / W, c.height / H); POST[id](x, W, H, W > H); x.restore();
      }
      return c;
    } finally { URL.revokeObjectURL(url); }
  })();
  rasters.set(key, job);
  job.catch(() => rasters.delete(key));
  while (rasters.size > 6) rasters.delete(rasters.keys().next().value);
  return job;
}

export function clearRooms() { rasters.clear(); }

/** The wall fixtures of a room at a size, as rects (see `fix`). */
export function roomFixtures(id, W, H) {
  const out = [];
  roomSvg(id, W, H, out);
  return out;
}
