// Twenty-four engraved glyphs on a 40 unit grid: original line drawings, drawn in cream-gold on oxblood enamel.
const G = {
  home: 'M8 34V19L20 7l12 12v15zM16 34v-10h8v10',
  back: 'M13 14L7 20l6 6M7 20h16a8 8 0 0 1 0 16h-6',
  undo: 'M14 10L7 17l7 7M7 17h17a8 8 0 0 1 0 15h-7',
  hint: 'M17 6a10 10 0 1 0 0.01 0zM24.5 24.5L34 34M13 13a5 5 0 0 1 4-2.5',
  look: 'M6 17h28v14H6zM6 17l4-8h20l4 8M15 24h10',
  close: 'M6 11h28v21H6zM15 20h10M6 11l4 4M34 11l-4 4',
  unpin: 'M20 5v13M14.500 18h11M20 18v7M12 31l8 4 8-4M20 25v10',
  speaker: 'M7 16h6l8-6v20l-8-6H7zM26 14a8 8 0 0 1 0 12M30 10a14 14 0 0 1 0 20',
  bell: 'M10 29h20l-3-4V17a7 7 0 0 0-14 0v8zM17 33a3.500 3.500 0 0 0 6 0M20 8V6',
  mouth: 'M6 20q14-10 28 0q-14 12-28 0zM8 20h24',
  together: 'M13 8a5 5 0 1 0 0.01 0zM4 32v-4a9 9 0 0 1 18 0v4zM28 11a4 4 0 1 0 0.01 0zM24 22a8 8 0 0 1 12 6v4h-9',
  journal: 'M7 8h12a3 3 0 0 1 3 3v22a3 3 0 0 0-3-3H7zM33 8H21a3 3 0 0 0-3 3v22a3 3 0 0 1 3-3h12zM11 14h7M26 14h5',
  play: 'M9 6h22v28H9zM16 13l10 7-10 7z',
  save: 'M12 7a6 6 0 1 0 0.01 0zM16 13l17 17M27 24l4-4M31 28l3-3',
  clear: 'M7 28l16-16 8 8-16 16zM23 12l4-4 8 8-4 4M11 24l6 6',
  prev: 'M24 8L12 20l12 12M12 20h20',
  next: 'M16 8l12 12-12 12M28 20H8',
  stay: 'M4 20q16-14 32 0q-16 14-32 0zM20 14a6 6 0 1 0 0.01 0z',
  nextdrawer: 'M5 12h18v18H5zM9 21h10M26 21h9M31 16l5 5-5 5',
  table: 'M5 24h30l-3 8H8zM9 22l-1-11 9 2zM21 12l10-2-1 12',
  moon: 'M26 8a12 12 0 1 0 6 20A10 10 0 0 1 26 8z',
  keyhole: 'M20 8a7 7 0 0 0-3 13l-2 11h10l-2-11a7 7 0 0 0-3-13z',
  skip: 'M8 9l12 11L8 31zM21 9l12 11-12 11',
  x: 'M9 9l22 22M31 9L9 31',
};

export const GLYPH_NAMES = Object.keys(G);

/** The glyph as an inline svg string. */
export function glyph(name, { size = 40, stroke = 2.6, color = '#F3DC8E' } = {}) {
  const d = G[name];
  if (!d) throw new Error(`no glyph ${name}`);
  return `<svg viewBox="0 0 40 40" width="${size}" height="${size}" fill="none" stroke="${color}" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
}
