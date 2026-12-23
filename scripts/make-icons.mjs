// Renders scripts/icon.svg into the app icons. Needs sharp (a dev dependency): npm run icons
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const root = path.resolve(import.meta.dirname, '..');
const svg = fs.readFileSync(path.join(root, 'scripts/icon.svg'));
const out = (p) => path.join(root, p);
fs.mkdirSync(out('public/icons'), { recursive: true });

async function icon(size, file) {
  await sharp(svg, { density: Math.max(72, (size / 1024) * 72 * 2) }).resize(size, size).png().toFile(out(file));
}

// The maskable icon: the artwork at 80 percent on a full-bleed oxblood field.
async function maskable(size, file) {
  const inner = Math.round(size * 0.8);
  const art = await sharp(svg, { density: 144 }).resize(inner, inner).png().toBuffer();
  await sharp({ create: { width: size, height: size, channels: 4, background: '#6E1520' } })
    .composite([{ input: art, left: Math.round((size - inner) / 2), top: Math.round((size - inner) / 2) }]).png().toFile(out(file));
}

await icon(192, 'public/icons/icon-192.png');
await icon(512, 'public/icons/icon-512.png');
await maskable(512, 'public/icons/icon-maskable-512.png');
await icon(180, 'public/apple-touch-icon.png');
console.log('icons written');
