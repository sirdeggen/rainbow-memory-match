// A specimen plate: cream paper, a watercolour wash slightly out of register with the ink, hatching in the
// shade, and a line that is never quite smooth. Each plate is one self-contained SVG string (it is turned into
// an image, so it cannot use the page's fonts or defs). docs/DESIGN.md 6.3.
import { INK } from './svg.js';

const DEFS = (p) => `<defs>
 <filter id="${p}wash" x="-15%" y="-15%" width="130%" height="130%" color-interpolation-filters="sRGB">
  <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="3" seed="4" result="n"/>
  <feDisplacementMap in="SourceGraphic" in2="n" scale="5" xChannelSelector="R" yChannelSelector="G" result="bleed"/>
  <feGaussianBlur in="bleed" stdDeviation="0.5" result="soft"/>
  <feMorphology in="soft" operator="erode" radius="1.4" result="core"/>
  <feGaussianBlur in="core" stdDeviation="2" result="coreBlur"/>
  <feComposite in="soft" in2="coreBlur" operator="arithmetic" k1="0" k2="1.1" k3="-0.5" k4="0" result="pool"/>
  <feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves="2" seed="9" result="g"/>
  <feColorMatrix in="g" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -1.6 1.55" result="gm"/>
  <feComposite in="pool" in2="gm" operator="in"/>
 </filter>
 <filter id="${p}ink" x="-5%" y="-5%" width="110%" height="110%">
  <feTurbulence type="fractalNoise" baseFrequency="0.09" numOctaves="2" seed="2" result="t"/>
  <feDisplacementMap in="SourceGraphic" in2="t" scale="0.55" xChannelSelector="R" yChannelSelector="G"/>
 </filter>
 <filter id="${p}paper" x="0" y="0" width="100%" height="100%">
  <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" seed="3" result="g"/>
  <feColorMatrix in="g" type="matrix" values="0 0 0 0 0.35 0 0 0 0 0.25 0 0 0 0 0.12 0 0 0 0.55 -0.12"/>
  <feComposite in2="SourceGraphic" operator="in"/>
 </filter>
 <filter id="${p}deckle"><feTurbulence type="fractalNoise" baseFrequency="0.4" numOctaves="2" seed="6" result="t"/><feDisplacementMap in="SourceGraphic" in2="t" scale="2.2"/></filter>
 <pattern id="${p}hA" width="1.55" height="1.55" patternUnits="userSpaceOnUse" patternTransform="rotate(-38)"><line x1="0" y1="0" x2="0" y2="1.55" stroke="#2a2430" stroke-width="0.26"/></pattern>
 <pattern id="${p}hB" width="1.55" height="1.55" patternUnits="userSpaceOnUse" patternTransform="rotate(-54)"><line x1="0" y1="0" x2="0" y2="1.55" stroke="#2a2430" stroke-width="0.26"/></pattern>
 <pattern id="${p}hC" width="1.55" height="1.55" patternUnits="userSpaceOnUse" patternTransform="rotate(-22)"><line x1="0" y1="0" x2="0" y2="1.55" stroke="#2a2430" stroke-width="0.26"/></pattern>
 <pattern id="${p}hX" width="1.7" height="1.7" patternUnits="userSpaceOnUse" patternTransform="rotate(46)"><line x1="0" y1="0" x2="0" y2="1.7" stroke="#2a2430" stroke-width="0.28"/></pattern>
 <linearGradient id="${p}hg" x1="0.1" y1="0.02" x2="0.92" y2="1"><stop offset="0.12" stop-color="#000"/><stop offset="0.45" stop-color="#b0b0b0"/><stop offset="0.75" stop-color="#fff"/></linearGradient>
 <linearGradient id="${p}hg2" x1="0.1" y1="0.02" x2="0.92" y2="1"><stop offset="0.6" stop-color="#000"/><stop offset="1" stop-color="#fff"/></linearGradient>
</defs>`;

/** Collects the layers of one subject. */
export class Plate {
  constructor() {
    this.washes = [];
    this.clips = [];
    this.inks = [];
    this.over = [];
    this.under = [];
    this.top = [];
    this.defs = [];
    this.mirror = false;
    this.xf = '';
    this.n = 0;
    this.hatches = [];
    this.shades = [];
    this.box = [1e9, 1e9, -1e9, -1e9];
    this.stipple = false;
  }

  /** Paint (patches, stripes, spots) kept inside the outline `d`. */
  clipped(d, svg) {
    this.n += 1;
    this.defs.push(`<clipPath id="pk${this.n}"><path d="${d}"/></clipPath>`);
    this.washes.push(`<g clip-path="url(#pk${this.n})">${svg}</g>`);
    return this;
  }

  /** Ink kept inside the outline `d` (stripes, fur marks). */
  inkClipped(d, svg) {
    this.n += 1;
    this.defs.push(`<clipPath id="pk${this.n}"><path d="${d}"/></clipPath>`);
    this.inks.push(`<g clip-path="url(#pk${this.n})">${svg}</g>`);
    return this;
  }

  /** A shape: washed with `fill`, hatched in its shade, drawn in ink. */
  shape(d, fill, { hatch = true, ink = true, w = 0.9, op = 0.82 } = {}) {
    if (fill) this.washes.push(`<path d="${d}" fill="${fill}" opacity="${op}"/>`);
    this.grow(d);
    if (hatch) {
      this.n += 1; const k = this.n; const tone = 'ABC'[k % 3];
      this.defs.push(`<mask id="hm${k}" maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="125"><path d="${d}" fill="url(#phg)"/></mask><mask id="hx${k}" maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="125"><path d="${d}" fill="url(#phg2)"/></mask>`);
      this.hatches.push(`<path d="${d}" fill="url(#ph${tone})" mask="url(#hm${k})" opacity=".9"/><path d="${d}" fill="url(#phX)" mask="url(#hx${k})" opacity=".85"/>`);
      this.clips.push(`<path d="${d}"/>`);
      if (ink) this.shades.push(`<path d="${d}" fill="none" stroke="${INK}" stroke-width="${(w * 0.92).toFixed(2)}" stroke-linejoin="round"/>`);
    }
    if (ink) this.inks.push(`<path d="${d}" fill="none" stroke="${INK}" stroke-width="${(w * 0.5).toFixed(2)}" stroke-linejoin="round" stroke-linecap="round"/>`);
    return this;
  }

  /** Keeps the extent of the subject, for the ground shadow. */
  grow(d) {
    const nums = d.match(/-?\d+(?:\.\d+)?/g) || [];
    for (let i = 0; i + 1 < nums.length; i += 2) {
      const x = +nums[i]; const y = +nums[i + 1];
      if (x < this.box[0]) this.box[0] = x; if (y < this.box[1]) this.box[1] = y; if (x > this.box[2]) this.box[2] = x; if (y > this.box[3]) this.box[3] = y;
    }
  }

  /** A colour detail inside the wash (patches, spots), clipped to nothing: it bleeds like paint. */
  paint(svg) { this.washes.push(svg); return this; }

  /** Plain ink lines (fur, veins, whiskers). */
  line(d, w = 0.5, op = 0.9) {
    this.inks.push(`<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${op}"/>`);
    return this;
  }

  /** Raw ink SVG (dots, filled marks). */
  inkRaw(svg) { this.inks.push(svg); return this; }

  /** Drawn on the paper before the wash (ground strokes, shadows). */
  ground(svg) { this.under.push(svg); return this; }

  /** Unfiltered, crisp details on top (catchlights, brass). */
  crisp(svg) { this.top.push(svg); return this; }

  /** Where the subject ends up on the card (after the mirror and the fit), as [x0, y0, x1, y1]; null when nothing was measured. */
  finalBox() {
    if (!(this.box[2] > this.box[0])) return null;
    let [x0, y0, x1, y1] = this.box;
    if (this.mirror) { const a = 100 - x1; const b = 100 - x0; x0 = a; x1 = b; }
    const m = /translate\(0 (-?[\d.]+)\) translate\((-?[\d.]+) (-?[\d.]+)\) scale\((-?[\d.]+)\)/.exec(this.xf || '');
    if (m) {
      const [dy, cx, cy, k] = [+m[1], +m[2], +m[3], +m[4]];
      x0 = cx + k * (x0 - cx); x1 = cx + k * (x1 - cx); y0 = dy + cy + k * (y0 - cy); y1 = dy + cy + k * (y1 - cy);
    }
    return [x0, y0, x1, y1];
  }

  /** The final scale and shift that keep the subject inside the inner frame (tails, ears and long necks included). */
  fitParams() {
    const b = this.finalBox();
    if (!b) return null;
    const [L, T, R, B] = [10, 10, 90, 97];
    const k = Math.min(1, (R - L) / (b[2] - b[0]), (B - T) / (b[3] - b[1]));
    const cx = (b[0] + b[2]) / 2; const cy = (b[1] + b[3]) / 2;
    const x0 = cx + (b[0] - cx) * k; const x1 = cx + (b[2] - cx) * k; const y0 = cy + (b[1] - cy) * k; const y1 = cy + (b[3] - cy) * k;
    let dx = 0; let dy = 0;
    if (x0 < L) dx = L - x0; else if (x1 > R) dx = R - x1;
    if (y0 < T) dy = T - y0; else if (y1 > B) dy = B - y1;
    return { k, tx: dx + cx - cx * k, ty: dy + cy - cy * k, box: [x0 + dx, y0 + dy, x1 + dx, y1 + dy] };
  }

  /** The transform text for the fit ('' when the subject already sits inside the frame). */
  frame() {
    const f = this.fitParams();
    if (!f || (f.k === 1 && Math.abs(f.tx) < 1e-9 && Math.abs(f.ty) < 1e-9)) return '';
    return `translate(${f.tx.toFixed(2)} ${f.ty.toFixed(2)}) scale(${f.k.toFixed(4)}) `;
  }

  svg(prefix = 'p') {
    const c = `${prefix}c`;
    const flip = ` transform="${this.frame()}${this.xf} ${this.mirror ? 'matrix(-1 0 0 1 100 0)' : ''}"`;
    // a stippled ground shadow under standing subjects
    let stip = '';
    if (this.stipple && this.box[2] > this.box[0]) {
      const cx = (this.box[0] + this.box[2]) / 2; const w = Math.min(46, (this.box[2] - this.box[0]) * 0.46); const y = this.box[3];
      let seed = Math.round(cx * 7 + y * 13);
      const r = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      for (let i = 0; i < 90; i += 1) { const t = r() * 6.283; const rr = Math.sqrt(r()); stip += `<circle cx="${(cx + Math.cos(t) * rr * w).toFixed(1)}" cy="${(y - 0.5 + Math.sin(t) * rr * 2.2).toFixed(1)}" r="${(0.16 + r() * 0.14).toFixed(2)}"/>`; }
      stip = `<g fill="${INK}" opacity=".55">${stip}</g>`;
    }
    return `<defs>${this.defs.join('')}<clipPath id="${c}">${this.clips.join('')}</clipPath></defs>
 <g${flip}>${this.under.join('')}${stip}<g transform="translate(1.3 .9)" filter="url(#${prefix}wash)">${this.washes.join('')}</g></g>
 <g${flip}>${this.hatches.join('')}</g>
 <g${flip}><g filter="url(#${prefix}ink)"><g clip-path="url(#${c})" opacity=".9"><g transform="translate(-0.45 -0.5)">${this.shades.join('')}</g></g>${this.inks.join('')}</g>${this.top.join('')}</g>`;
  }
}

/** The paper, border and foxing around a subject. `body` is the subject's SVG; null makes a blank card. */
export function plateSvg(body, { seed = 1, size = 100 } = {}) {
  const p = 'p';
  const fox = (k) => {
    const a = Math.sin(seed * 12.9898 + k * 78.233) * 43758.5453;
    return a - Math.floor(a);
  };
  const spots = [0, 1, 2].map((k) => `<circle cx="${10 + fox(k) * 80}" cy="${14 + fox(k + 9) * 98}" r="${3 + fox(k + 3) * 6}" fill="#b9873c" opacity="${0.05 + fox(k + 5) * 0.05}"/>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size * 1.25}" viewBox="0 0 100 125">${DEFS(p)}
 <g filter="url(#${p}deckle)"><rect x="1" y="1" width="98" height="123" rx="3.5" fill="#F1E6C6"/></g>
 <rect x="1" y="1" width="98" height="123" rx="3.5" fill="#F1E6C6" filter="url(#${p}paper)"/>
 <rect x="1.4" y="1.4" width="97.2" height="122.2" rx="3.3" fill="none" stroke="#bda878" stroke-width=".6"/>
 ${spots}
 <rect x="6" y="6" width="88" height="94" fill="none" stroke="${INK}" stroke-width=".4" opacity=".55"/>
 <rect x="7.6" y="7.6" width="84.8" height="90.8" fill="none" stroke="${INK}" stroke-width=".15" opacity=".4"/>
 <path d="M28 113H45M55 113H72" fill="none" stroke="${INK}" stroke-width=".45" opacity=".55" stroke-linecap="round"/><path d="M50 110.4L52.6 113L50 115.6L47.4 113Z" fill="${INK}" opacity=".55"/><circle cx="43" cy="113" r=".7" fill="${INK}" opacity=".5"/><circle cx="57" cy="113" r=".7" fill="${INK}" opacity=".5"/>
 ${body ? body.svg(p) : ''}
</svg>`;
}
