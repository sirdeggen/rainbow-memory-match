// Painted wooden toys for the memory table. Each friend keeps a silhouette a
// child can tell apart with the cards face down in shadow, and a face she can
// love with them face up. Colors are the shelf palette. No candy fills.

import { portrait } from '../../kit/wood.js';
import { canonicalGrid } from './logic.js';

const PAPER = '#F5EFE4';
const BIRCH = '#E6D5B8';
const OAK = '#C9A77C';
const WALNUT = '#5E4632';
const SAGE = '#9DB08F';
const CLAY = '#C98A6A';
const SKY = '#93AAB7';
const OCHRE = '#D4A857';
const SKIN = '#F2D0B1';

const DEFS = `<defs>
  <pattern id="g" width="7" height="5" patternUnits="userSpaceOnUse">
    <path d="M0 1.3 Q3.5 0.2 7 1.3" fill="none" stroke="${WALNUT}" stroke-opacity="0.2" stroke-width="0.55"/>
    <path d="M0 3.5 Q3.5 2.5 7 3.5" fill="none" stroke="${OAK}" stroke-opacity="0.45" stroke-width="0.5"/>
  </pattern>
</defs>`;

function toy(body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" aria-hidden="true">${DEFS}${body}</svg>`;
}

function plinth(cx, y, rx) {
  return `<ellipse class="plinth" cx="${cx}" cy="${y}" rx="${rx}" ry="4.4" fill="${WALNUT}" opacity="0.16"/>`;
}

/** A turned wooden disc: a walnut rim, the stain, grain, and a highlight. */
function disc(cx, cy, r, fill) {
  return `<circle cx="${cx}" cy="${cy + 2}" r="${r}" fill="${WALNUT}" opacity="0.16"/>
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="${WALNUT}"/>
    <circle cx="${cx}" cy="${cy - 0.8}" r="${Math.max(1, r - 2.4)}" fill="${fill}"/>
    <circle cx="${cx}" cy="${cy - 0.8}" r="${Math.max(1, r - 2.4)}" fill="url(#g)"/>
    <ellipse class="gloss" cx="${cx - r * 0.28}" cy="${cy - r * 0.36}" rx="${r * 0.32}" ry="${r * 0.18}" fill="#ffffff" opacity="0.5"/>
    <ellipse cx="${cx}" cy="${cy + r * 0.42}" rx="${r * 0.46}" ry="${r * 0.14}" fill="${WALNUT}" opacity="0.1"/>`;
}

function blob(cx, cy, rx, ry, fill) {
  return `<ellipse cx="${cx}" cy="${cy + 2}" rx="${rx}" ry="${ry}" fill="${WALNUT}" opacity="0.16"/>
    <ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${WALNUT}"/>
    <ellipse cx="${cx}" cy="${cy - 0.8}" rx="${Math.max(1, rx - 2.2)}" ry="${Math.max(1, ry - 2)}" fill="${fill}"/>
    <ellipse cx="${cx}" cy="${cy - 0.8}" rx="${Math.max(1, rx - 2.2)}" ry="${Math.max(1, ry - 2)}" fill="url(#g)"/>
    <ellipse class="gloss" cx="${cx - rx * 0.28}" cy="${cy - ry * 0.36}" rx="${rx * 0.3}" ry="${ry * 0.18}" fill="#ffffff" opacity="0.48"/>`;
}

function face(cx, cy, s = 1) {
  const d = 8.2 * s;
  return `<ellipse cx="${cx - d}" cy="${cy}" rx="${2.5 * s}" ry="${3 * s}" fill="${WALNUT}"/>
    <ellipse cx="${cx + d}" cy="${cy}" rx="${2.5 * s}" ry="${3 * s}" fill="${WALNUT}"/>
    <circle cx="${cx - d + 0.9 * s}" cy="${cy - 1 * s}" r="${0.9 * s}" fill="#ffffff"/>
    <circle cx="${cx + d + 0.9 * s}" cy="${cy - 1 * s}" r="${0.9 * s}" fill="#ffffff"/>
    <path d="M${cx - 6 * s} ${cy + 7 * s} Q${cx} ${cy + 12 * s} ${cx + 6 * s} ${cy + 7 * s}" fill="none" stroke="${WALNUT}" stroke-width="${1.7 * s}" stroke-linecap="round"/>
    <ellipse cx="${cx - 13 * s}" cy="${cy + 5 * s}" rx="${3.4 * s}" ry="${2 * s}" fill="${CLAY}" opacity="0.45"/>
    <ellipse cx="${cx + 13 * s}" cy="${cy + 5 * s}" rx="${3.4 * s}" ry="${2 * s}" fill="${CLAY}" opacity="0.45"/>`;
}

const FRIENDS = {
  unicorn: () => `
    ${plinth(50, 92, 26)}
    ${disc(50, 58, 28, BIRCH)}
    <ellipse cx="24" cy="62" rx="10" ry="14" fill="${SAGE}" transform="rotate(-18 24 62)"/>
    <ellipse cx="24" cy="62" rx="10" ry="14" fill="url(#g)" transform="rotate(-18 24 62)"/>
    <ellipse cx="76" cy="60" rx="9" ry="13" fill="${SAGE}" transform="rotate(16 76 60)"/>
    <ellipse cx="76" cy="60" rx="9" ry="13" fill="url(#g)" transform="rotate(16 76 60)"/>
    <polygon points="50,8 44,36 56,36" fill="${OCHRE}"/>
    <polygon points="50,12 46,34 54,34" fill="${PAPER}" opacity="0.55"/>
    <ellipse cx="34" cy="40" rx="6" ry="10" fill="${BIRCH}" transform="rotate(-16 34 40)"/>
    <ellipse cx="66" cy="38" rx="6" ry="10" fill="${BIRCH}" transform="rotate(14 66 38)"/>
    ${face(50, 58, 0.95)}
    <ellipse cx="50" cy="70" rx="3" ry="2" fill="${CLAY}"/>
  `,
  kitten: () => `
    ${plinth(50, 93, 24)}
    <polygon points="30,40 18,12 44,30" fill="${BIRCH}"/>
    <polygon points="70,40 82,12 56,30" fill="${BIRCH}"/>
    <polygon points="30,38 24,18 40,32" fill="${CLAY}"/>
    <polygon points="70,38 76,18 60,32" fill="${CLAY}"/>
    ${disc(50, 58, 30, PAPER)}
    <ellipse cx="50" cy="70" rx="12" ry="8" fill="${BIRCH}"/>
    ${face(50, 56, 1)}
    <ellipse cx="50" cy="66" rx="3.2" ry="2.2" fill="${CLAY}"/>
    <path d="M46 68.4 V72" stroke="${WALNUT}" stroke-width="1.4" stroke-linecap="round"/>
  `,
  star: () => `
    ${plinth(50, 94, 22)}
    <polygon points="50,6 61,36 94,38 68,58 78,90 50,72 22,90 32,58 6,38 39,36" fill="${WALNUT}" opacity="0.12" transform="translate(0 1.5)"/>
    <polygon points="50,6 61,36 94,38 68,58 78,90 50,72 22,90 32,58 6,38 39,36" fill="${OCHRE}"/>
    <polygon points="50,6 61,36 94,38 68,58 78,90 50,72 22,90 32,58 6,38 39,36" fill="url(#g)"/>
    <ellipse class="gloss" cx="42" cy="40" rx="8" ry="5" fill="#ffffff" opacity="0.4"/>
    ${face(50, 50, 0.85)}
  `,
  heart: () => `
    ${plinth(50, 94, 24)}
    <path d="M50 88 C16 64 6 46 16 30 C24 16 40 18 50 34 C60 18 76 16 84 30 C94 46 84 64 50 88Z" fill="${WALNUT}" opacity="0.12" transform="translate(0 1.4)"/>
    <path d="M50 88 C16 64 6 46 16 30 C24 16 40 18 50 34 C60 18 76 16 84 30 C94 46 84 64 50 88Z" fill="${CLAY}"/>
    <path d="M50 88 C16 64 6 46 16 30 C24 16 40 18 50 34 C60 18 76 16 84 30 C94 46 84 64 50 88Z" fill="url(#g)"/>
    <ellipse class="gloss" cx="34" cy="38" rx="8" ry="5" fill="#ffffff" opacity="0.4"/>
    ${face(50, 50, 0.9)}
  `,
  cupcake: () => `
    ${plinth(50, 94, 26)}
    <path d="M28 58 H72 L66 90 H34 Z" fill="${WALNUT}" opacity="0.12" transform="translate(0 1.2)"/>
    <path d="M28 58 H72 L66 90 H34 Z" fill="${BIRCH}"/>
    <path d="M28 58 H72 L66 90 H34 Z" fill="url(#g)"/>
    <path d="M34 64 H42 L40 88 H36 Z" fill="${CLAY}"/>
    <path d="M46 64 H54 L52 88 H48 Z" fill="${CLAY}"/>
    <path d="M58 64 H66 L64 88 H60 Z" fill="${CLAY}"/>
    ${disc(50, 46, 24, CLAY)}
    <circle cx="36" cy="40" r="10" fill="${PAPER}"/>
    <circle cx="62" cy="38" r="9" fill="${SAGE}"/>
    <circle cx="50" cy="26" r="7" fill="${OCHRE}"/>
    ${face(50, 48, 0.72)}
  `,
  rainbow: () => `
    ${plinth(50, 92, 30)}
    <path d="M14 70 A36 32 0 0 1 86 70" fill="none" stroke="${CLAY}" stroke-width="9" stroke-linecap="round"/>
    <path d="M22 70 A28 24 0 0 1 78 70" fill="none" stroke="${OCHRE}" stroke-width="8" stroke-linecap="round"/>
    <path d="M30 70 A20 16 0 0 1 70 70" fill="none" stroke="${SAGE}" stroke-width="7" stroke-linecap="round"/>
    <path d="M36 70 A14 11 0 0 1 64 70" fill="none" stroke="${SKY}" stroke-width="6" stroke-linecap="round"/>
    ${disc(18, 74, 11, PAPER)}
    ${disc(82, 74, 11, PAPER)}
    ${face(50, 76, 0.7)}
  `,
  butterfly: () => `
    ${plinth(50, 92, 28)}
    <ellipse cx="28" cy="40" rx="20" ry="16" fill="${SAGE}" transform="rotate(-18 28 40)"/>
    <ellipse cx="28" cy="40" rx="20" ry="16" fill="url(#g)" transform="rotate(-18 28 40)"/>
    <ellipse cx="72" cy="40" rx="20" ry="16" fill="${CLAY}" transform="rotate(18 72 40)"/>
    <ellipse cx="72" cy="40" rx="20" ry="16" fill="url(#g)" transform="rotate(18 72 40)"/>
    <ellipse cx="30" cy="66" rx="14" ry="12" fill="${OCHRE}" transform="rotate(16 30 66)"/>
    <ellipse cx="70" cy="66" rx="14" ry="12" fill="${SKY}" transform="rotate(-16 70 66)"/>
    <ellipse class="gloss" cx="20" cy="34" rx="6" ry="3.5" fill="#ffffff" opacity="0.4"/>
    <ellipse cx="50" cy="52" rx="7" ry="24" fill="${OAK}"/>
    <ellipse cx="50" cy="52" rx="7" ry="24" fill="url(#g)"/>
    <circle cx="50" cy="30" r="8" fill="${SKIN}"/>
    ${face(50, 31, 0.42)}
  `,
  flower: () => `
    ${plinth(50, 93, 22)}
    <circle cx="50" cy="22" r="14" fill="${CLAY}"/>
    <circle cx="76" cy="40" r="14" fill="${SAGE}"/>
    <circle cx="68" cy="70" r="14" fill="${OCHRE}"/>
    <circle cx="32" cy="70" r="14" fill="${SKY}"/>
    <circle cx="24" cy="40" r="14" fill="${BIRCH}"/>
    <circle cx="50" cy="22" r="14" fill="url(#g)"/>
    <circle cx="76" cy="40" r="14" fill="url(#g)"/>
    <circle cx="68" cy="70" r="14" fill="url(#g)"/>
    <circle cx="32" cy="70" r="14" fill="url(#g)"/>
    <circle cx="24" cy="40" r="14" fill="url(#g)"/>
    ${disc(50, 48, 16, OCHRE)}
    ${face(50, 48, 0.62)}
  `,
  moon: () => `
    ${plinth(46, 93, 26)}
    <path d="M68 14 A38 38 0 1 0 68 88 A28 28 0 0 1 68 14Z" fill="${WALNUT}" opacity="0.12" transform="translate(0 1.2)"/>
    <path d="M68 14 A38 38 0 1 0 68 88 A28 28 0 0 1 68 14Z" fill="${OCHRE}"/>
    <path d="M68 14 A38 38 0 1 0 68 88 A28 28 0 0 1 68 14Z" fill="url(#g)"/>
    <ellipse class="gloss" cx="34" cy="36" rx="8" ry="5" fill="#ffffff" opacity="0.42"/>
    ${face(40, 50, 0.85)}
  `,
  bunny: () => `
    ${plinth(50, 94, 24)}
    <ellipse cx="34" cy="28" rx="9" ry="22" fill="${BIRCH}" transform="rotate(-10 34 28)"/>
    <ellipse cx="66" cy="28" rx="9" ry="22" fill="${BIRCH}" transform="rotate(10 66 28)"/>
    <ellipse cx="34" cy="30" rx="4.2" ry="14" fill="${CLAY}" transform="rotate(-10 34 30)"/>
    <ellipse cx="66" cy="30" rx="4.2" ry="14" fill="${CLAY}" transform="rotate(10 66 30)"/>
    ${disc(50, 62, 28, PAPER)}
    ${face(50, 60, 0.95)}
    <ellipse cx="50" cy="72" rx="3.4" ry="2.4" fill="${CLAY}"/>
    <circle cx="72" cy="48" r="5" fill="${OCHRE}"/>
  `,
  bee: () => `
    ${plinth(50, 92, 28)}
    <ellipse cx="22" cy="40" rx="16" ry="8" fill="${SKY}" transform="rotate(-24 22 40)"/>
    <ellipse cx="78" cy="40" rx="16" ry="8" fill="${SKY}" transform="rotate(24 78 40)"/>
    <ellipse cx="22" cy="40" rx="16" ry="8" fill="url(#g)" transform="rotate(-24 22 40)"/>
    <ellipse cx="78" cy="40" rx="16" ry="8" fill="url(#g)" transform="rotate(24 78 40)"/>
    ${blob(50, 58, 26, 22, OCHRE)}
    <path d="M30 50 H70" stroke="${WALNUT}" stroke-width="5" stroke-linecap="round"/>
    <path d="M34 64 H66" stroke="${WALNUT}" stroke-width="4.5" stroke-linecap="round"/>
    <circle cx="50" cy="34" r="10" fill="${OAK}"/>
    ${face(50, 52, 0.72)}
  `,
  ladybug: () => `
    ${plinth(50, 94, 26)}
    <path d="M40 28 Q34 12 26 10" fill="none" stroke="${WALNUT}" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M60 28 Q66 12 74 10" fill="none" stroke="${WALNUT}" stroke-width="2.4" stroke-linecap="round"/>
    <circle cx="26" cy="10" r="3.2" fill="${WALNUT}"/>
    <circle cx="74" cy="10" r="3.2" fill="${WALNUT}"/>
    <ellipse cx="50" cy="32" rx="16" ry="12" fill="${WALNUT}"/>
    ${disc(50, 60, 30, CLAY)}
    <path d="M50 36 V88" stroke="${WALNUT}" stroke-width="2" stroke-linecap="round" opacity="0.45"/>
    <circle cx="36" cy="50" r="4.2" fill="${WALNUT}"/>
    <circle cx="66" cy="52" r="3.6" fill="${WALNUT}"/>
    <circle cx="42" cy="70" r="3.4" fill="${WALNUT}"/>
    <circle cx="64" cy="72" r="4" fill="${WALNUT}"/>
    ${face(50, 58, 0.7)}
  `,
  strawberry: () => `
    ${plinth(50, 94, 22)}
    <path d="M50 90 C26 80 14 60 18 42 C24 28 38 26 50 34 C62 26 76 28 82 42 C86 60 74 80 50 90Z" fill="${WALNUT}" opacity="0.12" transform="translate(0 1.2)"/>
    <path d="M50 90 C26 80 14 60 18 42 C24 28 38 26 50 34 C62 26 76 28 82 42 C86 60 74 80 50 90Z" fill="${CLAY}"/>
    <path d="M50 90 C26 80 14 60 18 42 C24 28 38 26 50 34 C62 26 76 28 82 42 C86 60 74 80 50 90Z" fill="url(#g)"/>
    <polygon points="30,40 24,24 40,30 46,16 50,28 56,16 62,30 78,24 70,40 50,46" fill="${SAGE}"/>
    <ellipse cx="34" cy="52" rx="1.6" ry="2.4" fill="${OCHRE}"/>
    <ellipse cx="66" cy="50" rx="1.6" ry="2.4" fill="${OCHRE}"/>
    <ellipse cx="40" cy="68" rx="1.6" ry="2.4" fill="${OCHRE}"/>
    <ellipse cx="60" cy="70" rx="1.6" ry="2.4" fill="${OCHRE}"/>
    <ellipse cx="50" cy="78" rx="1.6" ry="2.4" fill="${OCHRE}"/>
    <ellipse class="gloss" cx="36" cy="48" rx="6" ry="3.5" fill="#ffffff" opacity="0.35"/>
    ${face(50, 56, 0.75)}
  `,
  icecream: () => `
    ${plinth(50, 94, 20)}
    <polygon points="34,58 66,58 50,92" fill="${OAK}"/>
    <polygon points="34,58 66,58 50,92" fill="url(#g)"/>
    <path d="M40 64 L52 80 M48 62 L58 74 M60 64 L46 82" fill="none" stroke="${WALNUT}" stroke-width="1.4" stroke-linecap="round" opacity="0.35"/>
    <circle cx="50" cy="48" r="18" fill="${CLAY}"/>
    <circle cx="50" cy="48" r="18" fill="url(#g)"/>
    <circle cx="50" cy="30" r="14" fill="${SAGE}"/>
    <circle cx="50" cy="30" r="14" fill="url(#g)"/>
    <ellipse class="gloss" cx="44" cy="24" rx="4" ry="2.4" fill="#ffffff" opacity="0.45"/>
    ${face(50, 48, 0.62)}
  `,
  donut: () => `
    ${plinth(50, 90, 28)}
    <path fill-rule="evenodd" d="M14 54 a36 30 0 1 0 72 0 a36 30 0 1 0 -72 0 Z M40 56 a10 8 0 1 0 20 0 a10 8 0 1 0 -20 0 Z" fill="${OAK}"/>
    <path fill-rule="evenodd" d="M18 50 C18 32 34 24 50 24 C66 24 82 32 82 50 C82 58 76 60 74 66 C68 74 62 66 56 70 C50 76 46 68 40 70 C32 72 26 64 22 60 C18 56 18 54 18 50 Z M40 56 a10 8 0 1 0 20 0 a10 8 0 1 0 -20 0 Z" fill="${CLAY}"/>
    <path fill-rule="evenodd" d="M18 50 C18 32 34 24 50 24 C66 24 82 32 82 50 C82 58 76 60 74 66 C68 74 62 66 56 70 C50 76 46 68 40 70 C32 72 26 64 22 60 C18 56 18 54 18 50 Z M40 56 a10 8 0 1 0 20 0 a10 8 0 1 0 -20 0 Z" fill="url(#g)"/>
    <rect x="28" y="40" width="8" height="3.2" rx="1.6" fill="${OCHRE}" transform="rotate(28 32 41.6)"/>
    <rect x="64" y="42" width="8" height="3.2" rx="1.6" fill="${SKY}" transform="rotate(-24 68 43.6)"/>
    <rect x="46" y="30" width="8" height="3.2" rx="1.6" fill="${SAGE}" transform="rotate(8 50 31.6)"/>
    <ellipse class="gloss" cx="36" cy="40" rx="6" ry="3" fill="#ffffff" opacity="0.35"/>
    ${face(50, 46, 0.55)}
  `,
  cloud: () => `
    ${plinth(50, 90, 30)}
    <circle cx="30" cy="58" r="16" fill="${SKY}"/>
    <circle cx="48" cy="44" r="20" fill="${SKY}"/>
    <circle cx="70" cy="48" r="17" fill="${SKY}"/>
    <circle cx="80" cy="62" r="12" fill="${SKY}"/>
    <rect x="26" y="54" width="54" height="20" rx="10" fill="${SKY}"/>
    <circle cx="30" cy="58" r="16" fill="url(#g)"/>
    <circle cx="48" cy="44" r="20" fill="url(#g)"/>
    <circle cx="70" cy="48" r="17" fill="url(#g)"/>
    <ellipse class="gloss" cx="42" cy="36" rx="8" ry="4" fill="#ffffff" opacity="0.5"/>
    ${face(54, 58, 0.8)}
  `,
  owl: () => `
    ${plinth(50, 94, 24)}
    <polygon points="28,34 30,12 44,28" fill="${OAK}"/>
    <polygon points="72,34 70,12 56,28" fill="${OAK}"/>
    <ellipse cx="50" cy="58" rx="30" ry="32" fill="${OAK}"/>
    <ellipse cx="50" cy="58" rx="30" ry="32" fill="url(#g)"/>
    <ellipse cx="50" cy="70" rx="16" ry="14" fill="${BIRCH}"/>
    <circle cx="36" cy="50" r="11" fill="${PAPER}"/>
    <circle cx="64" cy="50" r="11" fill="${PAPER}"/>
    <ellipse cx="36" cy="51" rx="3.4" ry="4" fill="${WALNUT}"/>
    <ellipse cx="64" cy="51" rx="3.4" ry="4" fill="${WALNUT}"/>
    <circle cx="37.2" cy="49.4" r="1.1" fill="#ffffff"/>
    <circle cx="65.2" cy="49.4" r="1.1" fill="#ffffff"/>
    <polygon points="46,58 54,58 50,64" fill="${OCHRE}"/>
    <path d="M44 72 Q50 78 56 72" fill="none" stroke="${WALNUT}" stroke-width="1.7" stroke-linecap="round"/>
    <ellipse class="gloss" cx="40" cy="40" rx="6" ry="3" fill="#ffffff" opacity="0.28"/>
  `,
  crown: () => `
    ${plinth(50, 92, 28)}
    <polygon points="16,74 10,30 30,50 50,16 70,50 90,30 84,74" fill="${OCHRE}"/>
    <polygon points="16,74 10,30 30,50 50,16 70,50 90,30 84,74" fill="url(#g)"/>
    <rect x="16" y="66" width="68" height="12" rx="5" fill="${OAK}"/>
    <circle cx="12" cy="28" r="6" fill="${CLAY}"/>
    <circle cx="50" cy="16" r="6.5" fill="${SKY}"/>
    <circle cx="88" cy="28" r="6" fill="${SAGE}"/>
    <ellipse class="gloss" cx="40" cy="40" rx="8" ry="4" fill="#ffffff" opacity="0.35"/>
    ${face(50, 56, 0.7)}
  `,
  gem: () => `
    ${plinth(50, 94, 22)}
    <polygon points="28,24 72,24 90,44 50,92 10,44" fill="${SKY}"/>
    <polygon points="28,24 50,44 10,44" fill="${PAPER}" opacity="0.85"/>
    <polygon points="72,24 50,44 90,44" fill="${WALNUT}" opacity="0.18"/>
    <polygon points="28,24 72,24 50,44" fill="#ffffff" opacity="0.35"/>
    <polygon points="10,44 50,44 50,92" fill="${BIRCH}" opacity="0.55"/>
    <polygon points="90,44 50,44 50,92" fill="${SKY}"/>
    <polygon points="28,24 72,24 90,44 50,92 10,44" fill="url(#g)" opacity="0.85"/>
    ${face(50, 52, 0.7)}
  `,
  fairy: () => `
    ${plinth(50, 94, 22)}
    <ellipse cx="26" cy="46" rx="16" ry="22" fill="${BIRCH}" transform="rotate(-26 26 46)"/>
    <ellipse cx="74" cy="46" rx="16" ry="22" fill="${BIRCH}" transform="rotate(26 74 46)"/>
    <ellipse cx="28" cy="68" rx="9" ry="13" fill="${SAGE}" transform="rotate(24 28 68)"/>
    <ellipse cx="72" cy="68" rx="9" ry="13" fill="${SAGE}" transform="rotate(-24 72 68)"/>
    <path d="M36 52 H64 L74 90 H26 Z" fill="${SAGE}"/>
    <path d="M36 52 H64 L74 90 H26 Z" fill="url(#g)"/>
    <circle cx="50" cy="40" r="16" fill="${SKIN}"/>
    <ellipse class="gloss" cx="44" cy="34" rx="5" ry="3" fill="#ffffff" opacity="0.45"/>
    <path d="M34 40 C32 26 68 26 66 40 C62 32 56 30 50 32 C44 30 38 32 34 40Z" fill="${OCHRE}"/>
    ${face(50, 42, 0.62)}
    <path d="M70 78 L86 58" fill="none" stroke="${OAK}" stroke-width="3" stroke-linecap="round"/>
    <polygon points="88,46 90,52 96,53 91,57 92,63 88,59 84,63 85,57 80,53 86,52" fill="${OCHRE}"/>
  `,
};

const RIMS = {
  unicorn: SAGE,
  kitten: CLAY,
  star: OCHRE,
  heart: CLAY,
  cupcake: CLAY,
  rainbow: SKY,
  butterfly: SAGE,
  flower: OCHRE,
  moon: OCHRE,
  bunny: BIRCH,
  bee: OCHRE,
  ladybug: CLAY,
  strawberry: CLAY,
  icecream: SAGE,
  donut: OAK,
  cloud: SKY,
  owl: OAK,
  crown: OCHRE,
  gem: SKY,
  fairy: SAGE,
};

const NAMES = {
  unicorn: 'Unicorn',
  kitten: 'Kitten',
  star: 'Star',
  heart: 'Heart',
  cupcake: 'Cupcake',
  rainbow: 'Rainbow',
  butterfly: 'Butterfly',
  flower: 'Flower',
  moon: 'Moon',
  bunny: 'Bunny',
  bee: 'Bee',
  ladybug: 'Ladybug',
  strawberry: 'Strawberry',
  icecream: 'Ice cream',
  donut: 'Donut',
  cloud: 'Cloud',
  owl: 'Owl',
  crown: 'Crown',
  gem: 'Gem',
  fairy: 'Fairy',
};

export function hasArt(id) {
  return Boolean(FRIENDS[id]);
}

export function friendMarkup(id) {
  const draw = FRIENDS[id];
  if (!draw) return toy(disc(50, 52, 28, OAK));
  return toy(draw());
}

export function rimFor(id) {
  return (RIMS[id] || CLAY).toLowerCase();
}

export function friendName(id, face = 'plain') {
  const name = NAMES[id] || 'Friend';
  if (face === 'baby') return `Little ${name.toLowerCase()}`;
  if (face === 'shadow') return `${name} shadow`;
  return name;
}

function inlay(inner) {
  return `<svg class="mem-back-svg" viewBox="0 0 100 100" aria-hidden="true">${inner}</svg>`;
}

const BACKS = {
  classic: () => inlay(`
    <path d="M22 58 Q50 28 78 58" fill="none" stroke="${SAGE}" stroke-width="6" stroke-linecap="round"/>
    <path d="M30 58 Q50 38 70 58" fill="none" stroke="${OCHRE}" stroke-width="5" stroke-linecap="round"/>
    <path d="M38 58 Q50 46 62 58" fill="none" stroke="${SKY}" stroke-width="4" stroke-linecap="round"/>
    <circle cx="50" cy="72" r="6" fill="${CLAY}"/>
    <circle cx="50" cy="72" r="2.2" fill="${PAPER}"/>
  `),
  meadow: () => inlay(`
    <circle cx="50" cy="42" r="12" fill="${PAPER}"/>
    <circle cx="50" cy="62" r="12" fill="${PAPER}"/>
    <circle cx="38" cy="52" r="12" fill="${PAPER}"/>
    <circle cx="62" cy="52" r="12" fill="${PAPER}"/>
    <circle cx="44" cy="46" r="8" fill="${SAGE}"/>
    <circle cx="56" cy="46" r="8" fill="${SAGE}"/>
    <circle cx="44" cy="58" r="8" fill="${CLAY}"/>
    <circle cx="56" cy="58" r="8" fill="${CLAY}"/>
    <circle cx="50" cy="52" r="7" fill="${OCHRE}"/>
    <path d="M18 86 Q28 74 36 86 Q44 76 50 86 Q58 74 66 86 Q74 76 84 86" fill="none" stroke="${SAGE}" stroke-width="4" stroke-linecap="round"/>
  `),
  sweets: () => inlay(`
    <circle cx="50" cy="46" r="18" fill="${CLAY}"/>
    <circle cx="50" cy="46" r="7" fill="${BIRCH}"/>
    <rect x="47" y="62" width="6" height="22" rx="3" fill="${OAK}"/>
    <rect x="22" y="28" width="10" height="3.4" rx="1.6" fill="${OCHRE}" transform="rotate(24 27 29.7)"/>
    <rect x="68" y="30" width="10" height="3.4" rx="1.6" fill="${SAGE}" transform="rotate(-20 73 31.7)"/>
    <rect x="18" y="58" width="9" height="3.2" rx="1.6" fill="${SKY}" transform="rotate(-40 22.5 59.6)"/>
  `),
  night: () => inlay(`
    <path d="M64 28 A22 22 0 1 0 64 76 A32 32 0 0 1 64 28Z" fill="${OCHRE}"/>
    <circle cx="28" cy="30" r="2.2" fill="${WALNUT}" opacity="0.55"/>
    <circle cx="78" cy="26" r="1.8" fill="${WALNUT}" opacity="0.4"/>
    <circle cx="22" cy="58" r="1.6" fill="${WALNUT}" opacity="0.35"/>
    <circle cx="80" cy="62" r="2" fill="${WALNUT}" opacity="0.45"/>
  `),
  castle: () => inlay(`
    <path d="M30 72 V46 L36 38 L42 46 V54 H46 V40 L50 30 L54 40 V54 H58 V46 L64 38 L70 46 V72 Z" fill="${PAPER}"/>
    <path d="M46 72 V62 Q50 56 54 62 V72 Z" fill="${CLAY}"/>
    <rect x="34" y="52" width="5" height="7" rx="1.5" fill="${SKY}"/>
    <rect x="61" y="52" width="5" height="7" rx="1.5" fill="${SKY}"/>
    <polygon points="50,30 50,18 58,22 50,24" fill="${OCHRE}"/>
    <path d="M22 76 H78" stroke="${WALNUT}" stroke-width="3" stroke-linecap="round" opacity="0.35"/>
  `),
};

export const BACK_THEMES = Object.keys(BACKS);

export function cardBackMarkup(theme = 'classic') {
  const draw = BACKS[theme] || BACKS.classic;
  return draw();
}

/** One player sits with Audrey. */
export function soloModeMarkup() {
  return `<span class="mem-mode-cast">${portrait('audrey', { id: 'mem-mode-audrey' })}</span>`;
}

/** Two players: Audrey and Mia, taking turns. */
export function turnsModeMarkup() {
  return `<span class="mem-mode-cast">${portrait('audrey', { id: 'mem-mode-audrey-b' })}${portrait('mia', { id: 'mem-mode-mia' })}</span>`;
}

/** Daddy, Mommy, and Luke keep the table company. Audrey and Mia are the modes. */
export function castRowMarkup() {
  return `${portrait('daddy', { id: 'mem-cast-daddy' })}${portrait('mommy', { id: 'mem-cast-mommy' })}${portrait('luke', { id: 'mem-cast-luke' })}`;
}

const MINI_STAINS = [SAGE, CLAY, OCHRE, SKY, BIRCH, OAK];

/** A picture of a board: one little wooden tile per card. */
export function sizeIcon(count) {
  const [cols, rows] = canonicalGrid(count);
  const pad = 10;
  const gap = Math.max(cols, rows) >= 4 ? 6 : 8;
  const width = 160;
  const height = 160;
  const cw = (width - pad * 2 - gap * (cols - 1)) / cols;
  const ch = Math.min(cw * 1.12, (height - pad * 2 - gap * (rows - 1)) / rows);
  const top = (height - (ch * rows + gap * (rows - 1))) / 2;
  const radius = Math.min(8, cw * 0.22);
  let shapes = '';
  let n = 0;
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      const x = pad + c * (cw + gap);
      const y = top + r * (ch + gap);
      const stain = MINI_STAINS[n % MINI_STAINS.length];
      shapes += `<rect x="${(x + 1.5).toFixed(1)}" y="${(y + 2.4).toFixed(1)}" width="${cw.toFixed(1)}" height="${ch.toFixed(1)}" rx="${radius.toFixed(1)}" fill="${WALNUT}" opacity="0.16"/>`;
      shapes += `<rect data-mini="1" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${cw.toFixed(1)}" height="${ch.toFixed(1)}" rx="${radius.toFixed(1)}" fill="${BIRCH}" stroke="${WALNUT}" stroke-width="2.2"/>`;
      shapes += `<circle cx="${(x + cw / 2).toFixed(1)}" cy="${(y + ch / 2).toFixed(1)}" r="${(Math.min(cw, ch) * 0.16).toFixed(1)}" fill="${stain}"/>`;
      n += 1;
    }
  }
  return `<svg viewBox="0 0 160 160" aria-hidden="true">${shapes}</svg>`;
}

/** A small corner sign: big and little, shadow, or both. */
export function ruleBadge(faces) {
  const baby = faces.includes('baby');
  const shadow = faces.includes('shadow');
  if (!baby && !shadow) return '';
  const bits = [];
  if (baby) {
    bits.push(`<circle cx="20" cy="28" r="12" fill="${CLAY}" stroke="${PAPER}" stroke-width="3"/>`);
    bits.push(`<circle cx="40" cy="34" r="7" fill="${CLAY}" stroke="${PAPER}" stroke-width="3"/>`);
  }
  if (shadow) {
    const x = baby ? 68 : 30;
    bits.push(`<circle cx="${x - 8}" cy="28" r="11" fill="${OCHRE}" stroke="${PAPER}" stroke-width="3"/>`);
    bits.push(`<circle cx="${x + 8}" cy="28" r="11" fill="${WALNUT}" stroke="${PAPER}" stroke-width="3"/>`);
  }
  const width = baby && shadow ? 92 : 58;
  return `<svg class="mem-rule" viewBox="0 0 ${width} 52" aria-hidden="true">${bits.join('')}</svg>`;
}

/** Free play: three fanned wooden tiles. */
export function freeTileMarkup() {
  const card = (angle, x, fill) => `
    <g transform="rotate(${angle} ${x + 26} 78)">
      <rect x="${x + 2}" y="34" width="52" height="68" rx="12" fill="${WALNUT}" opacity="0.15"/>
      <rect x="${x}" y="30" width="52" height="68" rx="12" fill="${fill}" stroke="${WALNUT}" stroke-width="3"/>
      <circle cx="${x + 26}" cy="64" r="8" fill="${OCHRE}"/>
    </g>`;
  return `<svg viewBox="0 0 160 120" aria-hidden="true">
    ${card(-16, 22, SKY)}
    ${card(16, 84, CLAY)}
    ${card(0, 52, BIRCH)}
  </svg>`;
}

export const GOLD_CORNER = `
<svg class="mem-gold-star" viewBox="0 0 64 64" aria-hidden="true">
  <path fill="${OCHRE}" stroke="${PAPER}" stroke-width="4" stroke-linejoin="round" d="M32 6 L38.5 22 L56 23.5 L43 35 L47 52 L32 43 L17 52 L21 35 L8 23.5 L25.5 22 Z"/>
</svg>`;

export const STAR = `
<svg viewBox="0 0 64 64" aria-hidden="true">
  <path fill="currentColor" stroke="${PAPER}" stroke-width="4" stroke-linejoin="round" d="M32 6 L38.5 22 L56 23.5 L43 35 L47 52 L32 43 L17 52 L21 35 L8 23.5 L25.5 22 Z"/>
</svg>`;

export const CROWN_ICON = `
<svg viewBox="0 0 100 80" aria-hidden="true">
  <polygon points="16,68 8,22 30,42 50,10 70,42 92,22 84,68" fill="${OCHRE}" stroke="${WALNUT}" stroke-width="3" stroke-linejoin="round"/>
  <rect x="14" y="58" width="72" height="12" rx="5" fill="${OAK}" stroke="${WALNUT}" stroke-width="2"/>
  <circle cx="10" cy="20" r="5" fill="${CLAY}"/>
  <circle cx="50" cy="10" r="5" fill="${SKY}"/>
  <circle cx="90" cy="20" r="5" fill="${SAGE}"/>
</svg>`;

export const SPARKLE = `
<svg viewBox="0 0 64 64" aria-hidden="true">
  <path fill="${OCHRE}" stroke="${WALNUT}" stroke-width="2" stroke-linejoin="round" d="M32 8 L37 26 L56 32 L37 38 L32 56 L27 38 L8 32 L27 26 Z"/>
</svg>`;

export const NEXT = `
<svg viewBox="0 0 64 64" aria-hidden="true">
  <path d="M18 14 L50 32 L18 50 Z" fill="currentColor" stroke="${PAPER}" stroke-width="4" stroke-linejoin="round"/>
</svg>`;

export const AGAIN = `
<svg viewBox="0 0 64 64" aria-hidden="true">
  <path d="M48 36 A17 17 0 1 1 42 20" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round"/>
  <path d="M34 12 L48 18 L38 28 Z" fill="currentColor"/>
</svg>`;

export const LEVELS_ICON = `
<svg viewBox="0 0 64 64" aria-hidden="true">
  <rect x="8" y="8" width="20" height="20" rx="5" fill="currentColor"/>
  <rect x="36" y="8" width="20" height="20" rx="5" fill="currentColor"/>
  <rect x="8" y="36" width="20" height="20" rx="5" fill="currentColor"/>
  <path fill="${OCHRE}" stroke="${WALNUT}" stroke-width="2" stroke-linejoin="round" d="M46 34 L49 41 L57 42 L51 47 L53 55 L46 51 L39 55 L41 47 L35 42 L43 41 Z"/>
</svg>`;

export const HOME = `
<svg viewBox="0 0 64 64" aria-hidden="true">
  <path d="M10 30 L32 12 L54 30" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M16 28 V50 H48 V28" fill="none" stroke="currentColor" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/>
  <path d="M28 50 V38 H36 V50" fill="none" stroke="currentColor" stroke-width="6" stroke-linejoin="round"/>
</svg>`;

export const BADGE_HEART = `
<svg viewBox="0 0 64 64" aria-hidden="true">
  <path d="M32 54 C32 54 8 38 8 24 C8 16 14 12 20 15 C24 17 28 22 32 28 C36 22 40 17 44 15 C50 12 56 16 56 24 C56 38 32 54 32 54Z" fill="currentColor"/>
</svg>`;

export const TURN_HEART = `
<svg viewBox="0 0 64 64" aria-hidden="true">
  <circle cx="32" cy="32" r="22" fill="${OCHRE}" stroke="${WALNUT}" stroke-width="3"/>
  <ellipse cx="24" cy="28" rx="3" ry="3.6" fill="${WALNUT}"/>
  <ellipse cx="40" cy="28" rx="3" ry="3.6" fill="${WALNUT}"/>
  <path d="M26 38 Q32 44 38 38" fill="none" stroke="${WALNUT}" stroke-width="2.4" stroke-linecap="round"/>
</svg>`;
