// The opening picture: the Old Oak Museum's new front at dawn, drawn as a hand-tinted engraving.
// Brick coursing with a different tint on every brick, cut stone, cross-hatching on the shadow side, warm lamps,
// a removal van with the cabinet halfway out, cobbles with long shadows, and a deliberately mis-registered colour wash.
import { r2, spline } from './svg.js';
import { rng } from '../logic/order.js';

const INKC = '#2a1a14';

export function streetLayout(W, H, land) {
  const hz = H * (land ? 0.62 : 0.58);
  const mw = land ? W * 0.6 : W * 0.9;
  const mx = land ? W * 0.37 : W * 0.05;
  const mh = land ? hz * 0.7 : hz * 0.58;
  const top = hz - mh;
  const dw = mw * 0.2; const dx = mx + mw / 2 - dw / 2;
  const sign = { x: mx + mw * 0.2, y: top + mh * 0.5 - 62, w: mw * 0.6, h: 28 };
  return { hz, mx, mw, mh, top, dw, dx, sign };
}

const brickPattern = () => {
  const r = rng(21); const tints = ['#C27B52', '#B96F49', '#CC8A5E', '#B0663F', '#C98660', '#BD7650'];
  let b = '';
  for (let row = 0; row < 6; row += 1) {
    for (let col = -1; col < 6; col += 1) {
      const x = col * 22 + (row % 2 ? 11 : 0);
      b += `<rect x="${x + 0.8}" y="${row * 11 + 0.8}" width="20.4" height="9.4" rx="1" fill="${tints[Math.floor(r() * tints.length)]}"/>`;
    }
  }
  return `<pattern id="stB" width="132" height="66" patternUnits="userSpaceOnUse"><rect width="132" height="66" fill="#6a3a24"/>${b}</pattern>`;
};

const leafPuff = (cx, cy, rr, fill, r) => {
  let s = '';
  const n = 7;
  for (let i = 0; i < n; i += 1) {
    const a = (i / n) * Math.PI * 2 + r() * 0.5; const d = rr * 0.55;
    s += `<circle cx="${r2(cx + Math.cos(a) * d)}" cy="${r2(cy + Math.sin(a) * d * 0.8)}" r="${r2(rr * (0.5 + r() * 0.2))}" fill="${fill}" stroke="#1d2a14" stroke-width="1.6"/>`;
  }
  s += `<circle cx="${r2(cx)}" cy="${r2(cy)}" r="${r2(rr * 0.62)}" fill="${fill}" stroke="#1d2a14" stroke-width="1.6"/>`;
  s += `<path d="M${r2(cx - rr * 0.5)} ${r2(cy + rr * 0.3)}q${r2(rr * 0.5)} ${r2(rr * 0.5)} ${r2(rr)} 0" stroke="rgba(10,30,10,.5)" stroke-width="1.2" fill="none"/>`;
  return s;
};

export function streetBody(W, H, land) {
  const { hz, mx, mw, mh, top, dw, dx } = streetLayout(W, H, land);
  const r = rng(77);
  const rr = (n) => r2(n);
  // ---- sky: a wash of dawn, shifted a little from the line work (a print slightly out of register)
  let s = `<defs>${brickPattern()}
 <linearGradient id="stSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9FB4CC"/><stop offset=".35" stop-color="#E7B7B0"/><stop offset=".75" stop-color="#F6D9A6"/><stop offset="1" stop-color="#FFEBB8"/></linearGradient>
 <pattern id="stH" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(-35)"><line x1="0" y1="0" x2="0" y2="5" stroke="${INKC}" stroke-width="1" opacity=".55"/></pattern>
 <pattern id="stX" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(40)"><line x1="0" y1="0" x2="0" y2="4" stroke="${INKC}" stroke-width=".8" opacity=".5"/></pattern>
 <pattern id="stG" width="48" height="48" patternUnits="userSpaceOnUse">${Array.from({ length: 34 }, () => `<circle cx="${rr(r() * 48)}" cy="${rr(r() * 48)}" r="${rr(0.5 + r() * 0.8)}" fill="#3a2a20" opacity="${rr(0.1 + r() * 0.25)}"/>`).join('')}</pattern>
 <radialGradient id="stGlow"><stop offset="0" stop-color="#FFE7A8" stop-opacity=".95"/><stop offset=".45" stop-color="#FFD27A" stop-opacity=".35"/><stop offset="1" stop-color="#FFD27A" stop-opacity="0"/></radialGradient>
 <linearGradient id="stShade" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset=".6" stop-color="#1a0a14" stop-opacity=".12"/><stop offset="1" stop-color="#1a0a14" stop-opacity=".5"/></linearGradient>
 <linearGradient id="stGround" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a7a78"/><stop offset="1" stop-color="#4a3e44"/></linearGradient></defs>`;
  s += `<g transform="translate(3 2)"><rect width="${W}" height="${r2(hz + 4)}" fill="url(#stSky)"/></g>`;
  // engraved clouds: long lens shapes with hatching under them
  for (let i = 0; i < 6; i += 1) {
    const cx = W * (0.06 + 0.17 * i + (i % 2) * 0.03); const cy = hz * (0.16 + (i % 3) * 0.12); const cw = W * (0.1 + (i % 3) * 0.04);
    s += `<path d="M${rr(cx - cw)} ${rr(cy)}Q${rr(cx - cw * 0.4)} ${rr(cy - 18)} ${rr(cx + cw * 0.1)} ${rr(cy - 8)}Q${rr(cx + cw * 0.6)} ${rr(cy - 20)} ${rr(cx + cw)} ${rr(cy)}Q${rr(cx)} ${rr(cy + 10)} ${rr(cx - cw)} ${rr(cy)}z" fill="#FBE3CF" opacity=".85" stroke="#8a5a5a" stroke-width="1.2"/>`;
    for (let k = 0; k < 5; k += 1) s += `<path d="M${rr(cx - cw * 0.7 + k * cw * 0.28)} ${rr(cy + 3)}l${rr(10)} 6" stroke="#8a5a6a" stroke-width="1" opacity=".6"/>`;
  }
  const sx = land ? W * 0.17 : W * 0.22; const sy = hz - 34;
  s += `<circle cx="${rr(sx)}" cy="${rr(sy)}" r="${rr(Math.min(W, H) * 0.2)}" fill="url(#stGlow)"/><circle cx="${rr(sx)}" cy="${rr(sy)}" r="${rr(Math.min(W, H) * 0.052)}" fill="#FFF1B4" stroke="#C98A4A" stroke-width="1.5"/>`;
  for (let i = 0; i < 7; i += 1) { const a = -Math.PI + (i / 6) * Math.PI; s += `<path d="M${rr(sx + Math.cos(a) * Math.min(W, H) * 0.07)} ${rr(sy + Math.sin(a) * Math.min(W, H) * 0.07)}L${rr(sx + Math.cos(a) * Math.min(W, H) * 0.11)} ${rr(sy + Math.sin(a) * Math.min(W, H) * 0.11)}" stroke="#E0A860" stroke-width="1.4" opacity=".7"/>`; }
  // birds
  for (const [bx, by] of [[0.3, 0.2], [0.34, 0.16], [0.4, 0.23]]) s += `<path d="M${rr(W * bx)} ${rr(hz * by)}q6 -7 12 0q6 -7 12 0" stroke="${INKC}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;
  // the town behind: roofs, chimneys, a spire, with hatching on their dark side
  let x0 = -10; let k = 0;
  while (x0 < W) {
    const w = 50 + r() * 70; const h = 40 + r() * 60 + (k % 5 === 2 ? 40 : 0);
    s += `<g><path d="M${rr(x0)} ${rr(hz)}V${rr(hz - h)}L${rr(x0 + w / 2)} ${rr(hz - h - 22 - r() * 12)}L${rr(x0 + w)} ${rr(hz - h)}V${rr(hz)}z" fill="${['#8C92B0', '#9A8FB0', '#A39AB8'][k % 3]}" stroke="#4a4560" stroke-width="1.4"/><path d="M${rr(x0 + w / 2)} ${rr(hz - h - 20)}L${rr(x0 + w)} ${rr(hz - h)}V${rr(hz)}H${rr(x0 + w / 2)}z" fill="url(#stH)" opacity=".5"/><rect x="${rr(x0 + w * 0.7)}" y="${rr(hz - h - 26)}" width="9" height="20" fill="#7a6a84" stroke="#4a4560" stroke-width="1.2"/></g>`;
    x0 += w - 2; k += 1;
  }
  s += `<path d="M${rr(W * 0.12)} ${rr(hz)}V${rr(hz - 150)}L${rr(W * 0.12 + 9)} ${rr(hz - 205)}L${rr(W * 0.12 + 18)} ${rr(hz - 150)}V${rr(hz)}z" fill="#8C92B0" stroke="#4a4560" stroke-width="1.4"/>`;
  // ---- the museum
  const th = hz - top;
  // wall: brick, tinted a little off the ink
  s += `<g transform="translate(3 2)"><rect x="${rr(mx)}" y="${rr(top)}" width="${rr(mw)}" height="${rr(th)}" fill="url(#stB)"/></g>`;
  s += `<rect x="${rr(mx)}" y="${rr(top)}" width="${rr(mw)}" height="${rr(th)}" fill="none" stroke="${INKC}" stroke-width="3"/>`;
  s += `<rect x="${rr(mx)}" y="${rr(top)}" width="${rr(mw)}" height="${rr(th)}" fill="url(#stShade)"/><rect x="${rr(mx + mw * 0.74)}" y="${rr(top)}" width="${rr(mw * 0.26)}" height="${rr(th)}" fill="url(#stH)" opacity=".45"/>`;
  // stone plinth, quoins and the cornice with dentils
  s += `<rect x="${rr(mx - 6)}" y="${rr(hz - 26)}" width="${rr(mw + 12)}" height="26" fill="#C9BA96" stroke="${INKC}" stroke-width="2.5"/>`;
  for (let i = 0; i < 9; i += 1) s += `<path d="M${rr(mx - 6 + i * (mw + 12) / 9)} ${rr(hz - 26)}v26" stroke="${INKC}" stroke-width="1.2" opacity=".6"/>`;
  s += `<rect x="${rr(mx - 6)}" y="${rr(hz - 26)}" width="${rr(mw + 12)}" height="26" fill="url(#stX)" opacity=".35"/>`;
  for (const qx of [mx - 2, mx + mw - 40]) for (let i = 0; i < Math.floor((th - 30) / 36); i += 1) s += `<rect x="${rr(qx + (i % 2 ? 0 : 0))}" y="${rr(top + 14 + i * 36)}" width="${i % 2 ? 42 : 30}" height="34" fill="#D8C8A2" stroke="${INKC}" stroke-width="2" ${qx > mx + 10 && i % 2 ? `transform="translate(-12 0)"` : ''}/>`;
  s += `<rect x="${rr(mx - 14)}" y="${rr(top - 20)}" width="${rr(mw + 28)}" height="22" fill="#D2C29C" stroke="${INKC}" stroke-width="3"/>`;
  for (let i = 0; i < Math.floor((mw + 28) / 14); i += 1) s += `<rect x="${rr(mx - 12 + i * 14)}" y="${rr(top + 2)}" width="8" height="9" fill="#C0AE86" stroke="${INKC}" stroke-width="1.1"/>`;
  s += `<rect x="${rr(mx + mw * 0.74)}" y="${rr(top - 20)}" width="${rr(mw * 0.26 + 14)}" height="22" fill="url(#stH)" opacity=".5"/>`;
  // slate roof with chimneys
  s += `<path d="M${rr(mx - 14)} ${rr(top - 20)}L${rr(mx + 30)} ${rr(top - 70)}H${rr(mx + mw - 30)}L${rr(mx + mw + 14)} ${rr(top - 20)}z" fill="#59546E" stroke="${INKC}" stroke-width="3"/>`;
  for (let i = 0; i < 6; i += 1) s += `<path d="M${rr(mx + 10 + i * 12)} ${rr(top - 22)}L${rr(mx + 34 + i * 12)} ${rr(top - 68)}" stroke="#2f2c44" stroke-width="1.1" opacity=".6"/>`;
  s += `<path d="M${rr(mx + mw * 0.55)} ${rr(top - 20)}L${rr(mx + mw - 30)} ${rr(top - 70)}L${rr(mx + mw + 14)} ${rr(top - 20)}z" fill="url(#stH)" opacity=".55"/>`;
  for (const cxm of [mx + mw * 0.16, mx + mw * 0.84]) s += `<rect x="${rr(cxm)}" y="${rr(top - 106)}" width="22" height="50" fill="url(#stB)" stroke="${INKC}" stroke-width="2.4"/><rect x="${rr(cxm - 3)}" y="${rr(top - 112)}" width="28" height="9" fill="#C9BA96" stroke="${INKC}" stroke-width="2"/><path d="M${rr(cxm + 8)} ${rr(top - 118)}q-6 -14 2 -26" stroke="#9a8a96" stroke-width="3" fill="none" stroke-linecap="round" opacity=".55"/>`;
  // pediment over the door with a round window
  const pw = dw * 2.1; const pcx = mx + mw / 2;
  s += `<path d="M${rr(pcx - pw / 2)} ${rr(top - 20)}L${rr(pcx)} ${rr(top - 104)}L${rr(pcx + pw / 2)} ${rr(top - 20)}z" fill="#D8C8A2" stroke="${INKC}" stroke-width="3"/><path d="M${rr(pcx - pw / 2 + 16)} ${rr(top - 24)}L${rr(pcx)} ${rr(top - 92)}L${rr(pcx + pw / 2 - 16)} ${rr(top - 24)}z" fill="#C4B28C" stroke="${INKC}" stroke-width="1.6"/><path d="M${rr(pcx)} ${rr(top - 104)}L${rr(pcx + pw / 2)} ${rr(top - 20)}H${rr(pcx)}z" fill="url(#stH)" opacity=".5"/>`;
  s += `<circle cx="${rr(pcx)}" cy="${rr(top - 48)}" r="19" fill="#FFD890" stroke="${INKC}" stroke-width="3"/><circle cx="${rr(pcx)}" cy="${rr(top - 48)}" r="27" fill="url(#stGlow)" opacity=".5"/><path d="M${rr(pcx - 19)} ${rr(top - 48)}h38M${rr(pcx)} ${rr(top - 67)}v38" stroke="${INKC}" stroke-width="2"/>`;
  // windows: two storeys, lit warm, with a stone surround, a keystone and a deep left reveal
  const win = (wx, wy, ww, wh, lit) => {
    let o = `<g><path d="M${rr(wx - 7)} ${rr(wy + wh + 7)}V${rr(wy + ww / 2)}a${rr(ww / 2 + 7)} ${rr(ww / 2 + 7)} 0 0 1 ${rr(ww + 14)} 0V${rr(wy + wh + 7)}z" fill="#D8C8A2" stroke="${INKC}" stroke-width="2.4"/>`;
    o += `<path d="M${rr(wx)} ${rr(wy + wh)}V${rr(wy + ww / 2)}a${rr(ww / 2)} ${rr(ww / 2)} 0 0 1 ${rr(ww)} 0V${rr(wy + wh)}z" fill="${lit ? '#FFD07A' : '#6a6a92'}" stroke="${INKC}" stroke-width="2.4"/>`;
    o += `<path d="M${rr(wx)} ${rr(wy + wh)}V${rr(wy + ww / 2)}a${rr(ww / 2)} ${rr(ww / 2)} 0 0 1 ${rr(ww)} 0V${rr(wy + wh)}z" fill="url(#stGlow)" opacity=".5"/>`;
    o += `<path d="M${rr(wx + ww / 2)} ${rr(wy)}V${rr(wy + wh)}M${rr(wx)} ${rr(wy + wh * 0.52)}H${rr(wx + ww)}" stroke="${INKC}" stroke-width="2.4"/>`;
    o += `<path d="M${rr(wx)} ${rr(wy + wh)}V${rr(wy + ww / 2)}q0 -${rr(ww / 2)} ${rr(ww * 0.18)} -${rr(ww * 0.4)}v${rr(wh - ww * 0.1)}z" fill="${INKC}" opacity=".35"/>`;
    o += `<rect x="${rr(wx + ww / 2 - 6)}" y="${rr(wy - ww * 0.06)}" width="12" height="14" fill="#E4D6AE" stroke="${INKC}" stroke-width="1.6"/><rect x="${rr(wx - 10)}" y="${rr(wy + wh + 5)}" width="${rr(ww + 20)}" height="8" fill="#C9BA96" stroke="${INKC}" stroke-width="2"/></g>`;
    return o;
  };
  const fr = [0.1, 0.26, 0.62, 0.78];
  const ww = mw * 0.11;
  for (const f of fr) {
    s += win(mx + mw * f, top + mh * 0.1, ww * 0.82, mh * 0.2, f > 0.5);
    s += win(mx + mw * f, top + mh * 0.42, ww, mh * 0.34, true);
  }
  // portico: two pilasters, a sign frieze, the arched door with its fanlight
  const dy = hz - mh * 0.5;
  s += `<rect x="${rr(dx - 26)}" y="${rr(dy - 34)}" width="${rr(dw + 52)}" height="${rr(hz - dy + 34 - 26)}" fill="#D8C8A2" stroke="${INKC}" stroke-width="3"/>`;
  for (const px of [dx - 24, dx + dw + 6]) s += `<g><rect x="${rr(px)}" y="${rr(dy)}" width="18" height="${rr(hz - dy - 26)}" fill="#E4D6B2" stroke="${INKC}" stroke-width="2.4"/><path d="M${rr(px + 6)} ${rr(dy + 6)}v${rr(hz - dy - 40)}M${rr(px + 12)} ${rr(dy + 6)}v${rr(hz - dy - 40)}" stroke="${INKC}" stroke-width="1" opacity=".5"/><rect x="${rr(px - 4)}" y="${rr(dy - 8)}" width="26" height="12" fill="#C9BA96" stroke="${INKC}" stroke-width="2"/><rect x="${rr(px - 4)}" y="${rr(hz - 38)}" width="26" height="12" fill="#C9BA96" stroke="${INKC}" stroke-width="2"/></g>`;
  s += `<rect x="${rr(dx - 30)}" y="${rr(dy - 56)}" width="${rr(dw + 60)}" height="26" fill="#3a1d14" stroke="#B8903A" stroke-width="3"/>`;
  s += `<path d="M${rr(dx)} ${rr(hz - 26)}V${rr(dy + dw / 2)}a${rr(dw / 2)} ${rr(dw / 2)} 0 0 1 ${rr(dw)} 0V${rr(hz - 26)}z" fill="#FFD27A" stroke="${INKC}" stroke-width="3"/><path d="M${rr(dx)} ${rr(hz - 26)}V${rr(dy + dw / 2)}a${rr(dw / 2)} ${rr(dw / 2)} 0 0 1 ${rr(dw)} 0V${rr(hz - 26)}z" fill="url(#stGlow)"/>`;
  s += `<path d="M${rr(dx + dw / 2)} ${rr(dy)}V${rr(hz - 26)}M${rr(dx)} ${rr(dy + dw / 2)}H${rr(dx + dw)}" stroke="${INKC}" stroke-width="2.6"/><path d="M${rr(dx + dw / 2)} ${rr(dy + dw / 2)}L${rr(dx + 6)} ${rr(dy + 14)}M${rr(dx + dw / 2)} ${rr(dy + dw / 2)}L${rr(dx + dw - 6)} ${rr(dy + 14)}M${rr(dx + dw / 2)} ${rr(dy + dw / 2)}L${rr(dx + dw / 2)} ${rr(dy)}" stroke="${INKC}" stroke-width="1.4"/>`;
  s += `<g stroke="${INKC}" stroke-width="1.6" fill="#E2BF63"><circle cx="${rr(dx + dw / 2 - 8)}" cy="${rr(hz - mh * 0.2)}" r="3.4"/><circle cx="${rr(dx + dw / 2 + 8)}" cy="${rr(hz - mh * 0.2)}" r="3.4"/></g>`;
  // steps
  for (let i = 0; i < 5; i += 1) s += `<g><rect x="${rr(dx - 30 - i * 13)}" y="${rr(hz + i * 11)}" width="${rr(dw + 60 + i * 26)}" height="12" fill="${i % 2 ? '#C9BA96' : '#D2C29C'}" stroke="${INKC}" stroke-width="2.2"/><rect x="${rr(dx - 30 - i * 13)}" y="${rr(hz + i * 11 + 7)}" width="${rr(dw + 60 + i * 26)}" height="5" fill="url(#stH)" opacity=".6"/></g>`;
  // lamp posts, lit, with long shadows
  for (const lx of [dx - 78, dx + dw + 78]) {
    s += `<path d="M${rr(lx)} ${rr(hz + 54)}l150 24l-6 6l-144 -22z" fill="#2a1a14" opacity=".35"/>`;
    s += `<circle cx="${rr(lx)}" cy="${rr(hz - 58)}" r="52" fill="url(#stGlow)"/>`;
    s += `<g stroke="${INKC}" stroke-width="2"><path d="M${rr(lx - 4)} ${rr(hz + 56)}V${rr(hz - 40)}" stroke-width="7" stroke="#2a2430"/><rect x="${rr(lx - 10)}" y="${rr(hz + 46)}" width="20" height="12" fill="#3a3440"/><path d="M${rr(lx - 13)} ${rr(hz - 44)}h26l6 -12h-38z" fill="#3a3440"/><rect x="${rr(lx - 10)}" y="${rr(hz - 80)}" width="20" height="24" fill="#FFE29A"/><path d="M${rr(lx - 14)} ${rr(hz - 80)}L${rr(lx)} ${rr(hz - 94)}L${rr(lx + 14)} ${rr(hz - 80)}z" fill="#3a3440"/></g>`;
  }
  // the oak: a leaning trunk with bark lines and heavy puffs of leaves over the roof
  const tx = W * 0.97;
  s += `<path d="M${rr(tx - 26)} ${rr(hz + 70)}Q${rr(tx - 16)} ${rr(hz - 20)} ${rr(tx - 60)} ${rr(top - 10)}Q${rr(tx - 110)} ${rr(top - 30)} ${rr(W * 0.72)} ${rr(top - 78)}L${rr(W * 0.72 + 12)} ${rr(top - 54)}Q${rr(tx - 80)} ${rr(top - 20)} ${rr(tx - 4)} ${rr(top + 40)}Q${rr(tx + 16)} ${rr(hz)} ${rr(tx + 18)} ${rr(hz + 70)}z" fill="#6A4A32" stroke="${INKC}" stroke-width="3"/>`;
  for (let i = 0; i < 9; i += 1) s += `<path d="M${rr(tx - 20 + i * 4)} ${rr(hz + 60)}Q${rr(tx - 14 + i * 3)} ${rr(hz - 10 - i * 8)} ${rr(tx - 40 + i * 2)} ${rr(top + 20 + i * 4)}" stroke="${INKC}" stroke-width="1.2" fill="none" opacity=".55"/>`;
  const greens = ['#6B8F3A', '#5a7a34', '#7A9A44', '#4a6a2a', '#8AA84C'];
  const puffs = [[0.77, -78, 40], [0.84, -96, 50], [0.9, -82, 50], [0.96, -70, 44], [0.82, -48, 38], [0.88, -40, 44], [0.94, -30, 40], [0.76, -56, 32]];
  puffs.forEach(([fx, dyp, rad], i) => { s += leafPuff(W * fx, top + dyp, rad, greens[i % greens.length], r); });
  for (let i = 0; i < 4; i += 1) { const ax = W * (0.76 + i * 0.06); s += `<ellipse cx="${rr(ax)}" cy="${rr(top - 20 + (i % 2) * 16)}" rx="4.4" ry="6" fill="#B8742E" stroke="${INKC}" stroke-width="1.2"/><path d="M${rr(ax - 4)} ${rr(top - 24 + (i % 2) * 16)}h8" stroke="${INKC}" stroke-width="2"/>`; }
  // fallen leaves on the pavement
  for (let i = 0; i < 9; i += 1) s += `<path d="M${rr(W * (0.7 + r() * 0.28))} ${rr(hz + 90 + r() * (H - hz - 120))}q6 -7 12 0q-6 6 -12 0" fill="${['#D29A2E', '#A8561E', '#8A3A18'][i % 3]}" stroke="#5a3414" stroke-width=".8"/>`;
  // ---- the pavement, in perspective: rows of cobbles
  s += `<rect x="0" y="${rr(hz)}" width="${W}" height="${rr(H - hz)}" fill="url(#stGround)"/>`;
  const rows = 9;
  for (let k = 0; k < rows; k += 1) {
    const y = hz + (H - hz) * ((k / rows) ** 1.55); const y2 = hz + (H - hz) * (((k + 1) / rows) ** 1.55);
    const sw = 22 + k * 9; let x = -((k % 2) * sw * 0.5);
    while (x < W) {
      const jw = sw * (0.8 + r() * 0.3);
      s += `<path d="M${rr(x + 2)} ${rr(y2 - 1)}Q${rr(x)} ${rr((y + y2) / 2)} ${rr(x + 4)} ${rr(y + 1)}H${rr(x + jw - 4)}Q${rr(x + jw)} ${rr((y + y2) / 2)} ${rr(x + jw - 2)} ${rr(y2 - 1)}z" fill="${['#9A8A88', '#8A7A7A', '#A89896', '#7C6E70'][Math.floor(r() * 4)]}" stroke="#3a2e32" stroke-width="1.3" opacity=".92"/>`;
      if (r() < 0.45) s += `<path d="M${rr(x + jw * 0.2)} ${rr(y2 - 3)}l${rr(jw * 0.5)} -${rr((y2 - y) * 0.5)}" stroke="#3a2e32" stroke-width=".9" opacity=".6"/>`;
      x += jw;
    }
  }
  s += `<rect x="0" y="${rr(hz)}" width="${W}" height="${rr(H - hz)}" fill="url(#stH)" opacity=".18"/>`;
  // ---- the removal van with the cabinet halfway out, on a ramp
  const vs = land ? 1 : 0.72;
  const vx = land ? 14 : W * 0.54; const vb = hz + (land ? 104 : 150);
  s += `<g transform="translate(${rr(vx)} ${rr(vb)}) scale(${vs})">`;
  s += `<ellipse cx="170" cy="4" rx="210" ry="13" fill="rgba(0,0,0,.4)"/><path d="M250 2l150 14l-8 4l-142 -12z" fill="#2a1a14" opacity=".3"/>`;
  s += `<rect x="70" y="-196" width="190" height="168" fill="#E6D6B0" stroke="${INKC}" stroke-width="3.4"/><rect x="70" y="-130" width="190" height="14" fill="#7a1a27"/><rect x="70" y="-196" width="190" height="168" fill="url(#stH)" opacity=".2"/>`;
  s += `<path d="M2 -28V-90Q2 -104 18 -106H62L70 -150V-28z" fill="#7a1a27" stroke="${INKC}" stroke-width="3.4"/><path d="M14 -98H58L64 -138H22z" fill="#9FC0D0" stroke="${INKC}" stroke-width="2.4"/><rect x="4" y="-44" width="14" height="9" fill="#FFE29A" stroke="${INKC}" stroke-width="1.6"/>`;
  s += `<path d="M2 -28H260" stroke="${INKC}" stroke-width="3"/><rect x="0" y="-34" width="266" height="9" fill="#3a2a30"/>`;
  s += `<text x="165" y="-84" text-anchor="middle" font-family="Georgia, serif" font-size="19" font-weight="700" fill="#7a1a27" letter-spacing="2">OAK &amp; SON</text><text x="165" y="-62" text-anchor="middle" font-family="Georgia, serif" font-size="14" fill="#7a1a27" letter-spacing="3">REMOVALS</text>`;
  s += `<path d="M260 -196V-28" stroke="${INKC}" stroke-width="3.4"/><path d="M260 -196L318 -176V-28L260 -28z" fill="#4A3320" stroke="${INKC}" stroke-width="3" opacity=".9"/>`;
  // cabinet sliding out on a plank
  s += `<path d="M240 -28L352 12H356L246 -28z" fill="#B88A56" stroke="${INKC}" stroke-width="2.4"/>`;
  s += `<g transform="translate(246 -118) rotate(7)"><rect x="0" y="0" width="108" height="94" fill="#7B3A1F" stroke="${INKC}" stroke-width="3"/><rect x="6" y="6" width="96" height="82" fill="none" stroke="#3a1a0d" stroke-width="2"/>${[0, 1, 2].map((i) => `<rect x="12" y="${12 + i * 26}" width="84" height="22" fill="#8A4624" stroke="#3a1a0d" stroke-width="1.8"/><rect x="40" y="${20 + i * 26}" width="28" height="5" rx="2" fill="#E2BF63" stroke="${INKC}" stroke-width="1"/>`).join('')}<path d="M10 20q40 -4 88 0M10 46q40 -4 88 0" stroke="rgba(255,190,120,.25)" stroke-width="2" fill="none"/><path d="M0 40H108M0 70H108" stroke="#C99A5A" stroke-width="3.4" opacity=".9"/></g>`;
  s += `<g><circle cx="46" cy="-4" r="22" fill="#2a2430" stroke="${INKC}" stroke-width="3"/><circle cx="46" cy="-4" r="10" fill="#9a8a8e" stroke="${INKC}" stroke-width="2"/><circle cx="214" cy="-4" r="22" fill="#2a2430" stroke="${INKC}" stroke-width="3"/><circle cx="214" cy="-4" r="10" fill="#9a8a8e" stroke="${INKC}" stroke-width="2"/></g>`;
  s += '</g>';
  // grain over the whole print
  s += `<rect width="${W}" height="${H}" fill="url(#stG)" opacity=".55"/>`;
  return s;
}

/** Lettering for the frieze, drawn on the raster once the fonts are loaded. */
export function streetPost(x, W, H, land) {
  const { dx, dw, top, mh, hz } = streetLayout(W, H, land);
  const dy = hz - mh * 0.5;
  x.textAlign = 'center'; x.textBaseline = 'middle';
  const cx = dx + dw / 2; const ty = dy - 43;
  x.font = `${Math.max(10, Math.round(dw * 0.105))}px "Goudy Bookletter 1911", Georgia, serif`;
  x.fillStyle = '#E8C766';
  x.fillText('OLD OAK MUSEUM'.split('').join('\u200A'), cx, ty);
}
