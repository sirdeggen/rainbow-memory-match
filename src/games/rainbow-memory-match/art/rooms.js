// The rooms of the museum, drawn as SVG scenes and rasterised once per size (docs/DESIGN.md 6.5).
// People, Wick and animated light are separate live layers on top of these.
import { texture } from './textures.js';
import { rng } from '../logic/order.js';
import { r2, spline } from './svg.js';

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
 <path d="M-16 -6L-12 -70M0 -6L2 -80M14 -6L18 -66" stroke="#2a1410" stroke-width="5" stroke-linecap="round"/><path d="M-14 -52q-4 -14 2 -22M16 -50q4 -14 -2 -22" stroke="#8F2230" stroke-width="6" stroke-linecap="round"/>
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
  const fx = land ? W * 0.56 : W * 0.5; const fw = land ? 150 : 170; const fy = land ? 20 : H * 0.06;
  s += arched(fx - fw / 2, fy, fw, dadoTop - fy - 10, { id: 'fan' });
  s += `<rect x="${r2(fx - fw / 2 - 14)}" y="${r2(dadoTop - 14)}" width="${r2(fw + 28)}" height="14" fill="#5E2A17" stroke="#1d0c07" stroke-width="2"/>`;
  s += beam(fx + 10, dadoTop - 10, fx - W * 0.34, H * 0.98, fw * 0.45, fw * 0.8, '#FFE7A8', 0.34, 'b1');
  // pictures on the wall: framed silhouettes of a moth and a shell, as in a museum
  const frame = (x, y, w, h, inner) => `<g><rect x="${r2(x)}" y="${r2(y)}" width="${r2(w)}" height="${r2(h)}" fill="#E2BF63" stroke="#4A3210" stroke-width="3"/><rect x="${r2(x + 6)}" y="${r2(y + 6)}" width="${r2(w - 12)}" height="${r2(h - 12)}" fill="#F1E6C6"/>${inner}</g>`;
  const fy2 = land ? 36 : H * 0.07;
  s += frame(W * 0.08, fy2 + 20, 84, 104, `<path d="M${r2(W * 0.08 + 42)} ${fy2 + 58}q-24 -22 -28 4q4 22 28 12q24 10 28 -12q-4 -26 -28 -4z" fill="#D9A24A" stroke="#241F2B" stroke-width="1.600"/><path d="M${r2(W * 0.08 + 42)} ${fy2 + 58}v40" stroke="#241F2B" stroke-width="2"/>`);
  if (land) s += frame(W * 0.74, fy2 + 24, 96, 76, `<path d="M${r2(W * 0.74 + 48)} ${fy2 + 100}q-34 -4 -28 -34q26 -22 54 4q-6 22 -26 30z" fill="#E9A5A0" stroke="#241F2B" stroke-width="1.600"/><path d="M${r2(W * 0.74 + 30)} ${fy2 + 80}q18 -10 34 0M${r2(W * 0.74 + 36)} ${fy2 + 90}q12 -6 24 0" fill="none" stroke="#241F2B" stroke-width="1"/>`);
  // the clock at the right, umbrella stand at the left
  const cw = land ? 98 : 90; const ch = land ? H * 0.5 : H * 0.34;
  s += clock(land ? W * 0.865 : W * 0.78, wb + 22 - ch, cw, ch);
  s += umbrellaStand(land ? W * 0.075 : W * 0.1, wb + (H - wb) * 0.36, land ? 1 : 0.9);
  // a runner of red carpet down the middle
  const cx0 = W * 0.5; const top = wb + 4;
  s += `<path d="M${r2(cx0 - W * 0.07)} ${r2(top)}L${r2(cx0 + W * 0.07)} ${r2(top)}L${r2(cx0 + W * 0.3)} ${H}L${r2(cx0 - W * 0.3)} ${H}z" fill="#6E1520" opacity=".82"/><path d="M${r2(cx0 - W * 0.062)} ${r2(top)}L${r2(cx0 - W * 0.26)} ${H}M${r2(cx0 + W * 0.062)} ${r2(top)}L${r2(cx0 + W * 0.26)} ${H}" stroke="#E2BF63" stroke-width="3" opacity=".6"/>`;
  return s;
}

const RIB = ['#B8323F', '#D9A92E', '#4F8A4A', '#3A68A8', '#7A4F9A', '#D9782B'];

/** Where the title's cabinet and name plate are (shared by the picture and the lettering). */
export function titleLayout(W, H, land) {
  const cab = land ? { x: W * 0.05, y: H * 0.32, w: W * 0.57, h: H * 0.4 } : { x: W * 0.07, y: H * 0.3, w: W * 0.86, h: H * 0.32 };
  const plate = land ? { x: cab.x + cab.w * 0.08, y: H * 0.17, w: cab.w * 0.84, h: H * 0.13 } : { x: W * 0.1, y: H * 0.115, w: W * 0.8, h: H * 0.16 };
  const cols = 3; const rows = 2;
  const gap = 10; const dw = (cab.w - 28 - gap * (cols - 1)) / cols; const dh = (cab.h - 28 - gap * (rows - 1)) / rows;
  const drawers = [];
  for (let i = 0; i < 6; i += 1) drawers.push({ x: cab.x + 14 + (i % cols) * (dw + gap), y: cab.y + 14 + Math.floor(i / cols) * (dh + gap), w: dw, h: dh });
  return { cab, plate, drawers };
}

function title(W, H, land) {
  const wb = land ? H * 0.72 : H * 0.66;
  const L = titleLayout(W, H, land);
  let s = wall(W, H, 0, wb, { id: 'tt' });
  s += dado(W, wb - Math.max(70, H * 0.09), wb) + floor(W, H, wb, { cx: land ? 0.4 : 0.5 });
  // the window and the beam
  const wx = land ? W * 0.7 : W * 0.02; const ww = land ? W * 0.2 : W * 0.12; const wy = land ? H * 0.06 : H * 0.22; const wh = land ? H * 0.5 : H * 0.34;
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
  const dy = land ? H * 0.8 : H * 0.84;
  s += `<defs><linearGradient id="dk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2E5A40"/><stop offset="1" stop-color="#162A1E"/></linearGradient></defs>`;
  s += `<rect x="0" y="${r2(dy)}" width="${W}" height="${r2(H - dy)}" fill="url(#dk)"/><rect x="0" y="${r2(dy - 10)}" width="${W}" height="12" fill="#7B3A1F" stroke="#1d0c07" stroke-width="2"/><rect x="0" y="${r2(dy - 10)}" width="${W}" height="4" fill="#B8903A"/>`;
  // an open drawer with cards and the key on the desk
  const ox = land ? W * 0.76 : W * 0.5; const oy = dy + 14;
  s += `<g transform="translate(${r2(ox)} ${r2(oy)})"><path d="M0 8L${r2(W * 0.2)} 8L${r2(W * 0.19)} 40L10 40z" fill="#4A2012" stroke="#1d0c07" stroke-width="2.500"/><path d="M8 12h${r2(W * 0.2 - 16)}" stroke="#24402E" stroke-width="10"/>`;
  [-14, -5, 5, 14].forEach((a, i) => { s += `<g transform="translate(${r2(W * 0.07 + i * 26)} 14) rotate(${a})"><rect x="-17" y="-28" width="34" height="42" rx="2" fill="#F1E6C6" stroke="#4A3320" stroke-width="1.500"/><rect x="-13" y="-24" width="26" height="30" fill="none" stroke="#241F2B" stroke-width=".7" opacity=".6"/></g>`; });
  s += `</g>`;
  s += `<g transform="translate(${r2(W * (land ? 0.73 : 0.45))} ${r2(dy + 52)}) rotate(-20)"><path d="M-40 6q20 -20 44 -2" stroke="#8F2230" stroke-width="4" fill="none"/><circle r="9" fill="#E2BF63" stroke="#4A3210" stroke-width="2"/><circle r="3" fill="#4A3210"/><path d="M8 0h30M30 0v10M38 0v8" stroke="#4A3210" stroke-width="6" stroke-linecap="round"/><path d="M8 0h30M30 0v10M38 0v8" stroke="#E2BF63" stroke-width="3" stroke-linecap="round"/></g>`;
  return s;
}

/** Where things sit in the cabinet room (shared by the picture and the live layers). */
export function cabinetLayout(W, H, K) {
  const phone = K === 'phone'; const land = K === 'land';
  const top = (phone ? 47 : 24) + 100;
  const dw = phone ? 168 : land ? 200 : 220; const dh = phone ? 100 : land ? 124 : 128; const gap = 14;
  const cols = phone ? 2 : 3; const rows = phone ? 3 : 2;
  const cabW = cols * dw + (cols - 1) * gap + 28; const cabH = rows * dh + (rows - 1) * gap + 28;
  const cab = land ? { x: 34, y: top + 62, w: cabW, h: cabH } : { x: (W - cabW) / 2, y: phone ? top + 150 : top + 290, w: cabW, h: cabH };
  const win = land ? { x: cab.x + cab.w + 40, y: top + 40, w: W - (cab.x + cab.w + 40) - 34, h: cab.h + 26 }
    : phone ? { x: 14, y: top - 6, w: W - 28, h: 140 } : { x: (W - 640) / 2, y: top - 4, w: 640, h: 270 };
  const drawers = [];
  for (let i = 0; i < 6; i += 1) drawers.push({ x: cab.x + 14 + (i % cols) * (dw + gap), y: cab.y + 14 + Math.floor(i / cols) * (dh + gap), w: dw, h: dh });
  const deskY = Math.max(cab.y + cab.h + 34, H * (land ? 0.7 : 0.74));
  return { cab, win, drawers, deskY, dw, dh };
}

function cabinetRoom(W, H, land) {
  const K = W < 500 ? 'phone' : land ? 'land' : 'portrait';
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
  // the window frame (the garden itself is a live layer)
  s += `<rect x="${r2(win.x - 14)}" y="${r2(win.y - 14)}" width="${r2(win.w + 28)}" height="${r2(win.h + 28)}" rx="6" fill="#4A2012" stroke="#1d0c07" stroke-width="3"/><image href="${WOOD()}" x="${r2(win.x - 14)}" y="${r2(win.y - 14)}" width="${r2(win.w + 28)}" height="${r2(win.h + 28)}" preserveAspectRatio="none" opacity=".8"/>`;
  s += `<rect x="${r2(win.x - 4)}" y="${r2(win.y - 4)}" width="${r2(win.w + 8)}" height="${r2(win.h + 8)}" fill="#0b0705"/>`;
  s += `<rect x="${r2(win.x - 22)}" y="${r2(win.y + win.h + 12)}" width="${r2(win.w + 44)}" height="14" rx="3" fill="#7B3A1F" stroke="#1d0c07" stroke-width="2.500"/><rect x="${r2(win.x - 22)}" y="${r2(win.y + win.h + 12)}" width="${r2(win.w + 44)}" height="4" fill="rgba(255,200,140,.4)"/>`;
  // desk
  s += `<defs><linearGradient id="dk2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2E5A40"/><stop offset="1" stop-color="#162A1E"/></linearGradient></defs>`;
  s += `<rect x="0" y="${r2(L.deskY)}" width="${W}" height="${r2(H - L.deskY)}" fill="url(#dk2)"/><rect x="0" y="${r2(L.deskY - 10)}" width="${W}" height="12" fill="#7B3A1F" stroke="#1d0c07" stroke-width="2"/><rect x="0" y="${r2(L.deskY - 10)}" width="${W}" height="4" fill="#B8903A"/>`;
  return s;
}

const placeholder = (id) => (W, H, land) => hall(W, H, land);

export const ROOMS = { little: hall, title, cabinet: cabinetRoom, close: placeholder('close'), trees: placeholder('trees'), change: placeholder('change'), last: placeholder('last'), street: placeholder('street'), hallmess: placeholder('hallmess'), letter: placeholder('letter'), rafters: placeholder('rafters'), night: placeholder('night') };

/** Lettering drawn on the raster after the fonts load (an SVG image cannot use the page's fonts). */
export const POST = {
  title(x, W, H, land) {
    const { plate } = titleLayout(W, H, land);
    const lines = land ? ['RAINBOW MEMORY MATCH'] : ['RAINBOW MEMORY', 'MATCH'];
    const maxW = plate.w * 0.8;
    let size = plate.h * (land ? 0.5 : 0.34);
    x.textAlign = 'center'; x.textBaseline = 'middle';
    const font = (n) => `${n}px "Goudy Bookletter 1911", Georgia, serif`;
    x.font = font(size);
    const widest = () => Math.max(...lines.map((l) => x.measureText(l.split('').join('\u200A')).width));
    x.font = font(100); size = Math.min(plate.h * (land ? 0.62 : 0.4), (100 * maxW) / widest()); x.font = font(size);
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
export function roomSvg(id, W, H) {
  const land = W > H;
  const body = (ROOMS[id] || hall)(W, H, land);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${body}</svg>`;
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
void rng; void spline;
