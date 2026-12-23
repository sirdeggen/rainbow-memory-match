import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const root = fileURLToPath(new URL('..', import.meta.url));
const read = (p) => readFileSync(join(root, p), 'utf8');

test('every static path the service worker requires exists in public', () => {
  const sw = read('public/sw.js');
  const block = sw.slice(sw.indexOf('const REQUIRED'), sw.indexOf('const OPTIONAL'));
  const paths = [...block.matchAll(/'(\/[^']*)'/g)].map((m) => m[1]).filter((p) => p !== '/' && p !== '/index.html');
  assert.ok(paths.length >= 3);
  for (const p of paths) assert.ok(existsSync(join(root, 'public', p)), p);
});

test('the three fonts and both licence files are shipped', () => {
  for (const f of ['goudy-bookletter-1911-latin-400-normal.woff2', 'andika-latin-400-normal.woff2', 'andika-latin-700-normal.woff2', 'OFL-andika.txt', 'OFL-goudy-bookletter-1911.txt']) assert.ok(existsSync(join(root, 'public/fonts', f)), f);
});

test('no trace of the old wooden look remains', () => {
  const walk = (d) => readdirSync(join(root, d)).flatMap((n) => { const p = `${d}/${n}`; return statSync(join(root, p)).isDirectory() ? walk(p) : [p]; });
  const files = [...walk('src').filter((f) => /\.(js|css|json)$/.test(f) && !f.includes('/voice/')), 'index.html', 'public/sw.js', 'public/manifest.webmanifest'];
  for (const f of files) assert.ok(!/fredoka|matter-js|#F5EFE4|walnut/i.test(read(f)), `${f} still mentions the old look`);
});

test('after a build every required path is in dist', { skip: !existsSync(join(root, 'dist/sw.js')) }, () => {
  const sw = read('dist/sw.js');
  const block = sw.slice(sw.indexOf('const REQUIRED'), sw.indexOf('const OPTIONAL'));
  for (const m of block.matchAll(/'(\/[^']*)'/g)) { const p = m[1]; if (p === '/') continue; assert.ok(existsSync(join(root, 'dist', p)), p); }
});
