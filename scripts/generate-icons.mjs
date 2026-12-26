#!/usr/bin/env node
/**
 * Собирает PNG-иконки из public/favicon.svg: фолбэк для фавикона,
 * apple-touch-icon и иконки для manifest.webmanifest (обычные и maskable).
 * Запуск: node scripts/generate-icons.mjs (или npm run icons)
 */
import { readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const publicDir = join(root, 'public');
const svg = await readFile(join(publicDir, 'favicon.svg'), 'utf8');

const render = async (source, size) =>
  sharp(Buffer.from(source), { density: 600 })
    .resize(size, size)
    .png({ compressionLevel: 9 })
    .toBuffer();

// iOS и Android сами вырезают форму иконки, поэтому фон занимает весь квадрат.
if (!svg.includes('rx="15"')) throw new Error('В favicon.svg не найден фон rx="15"');
const fullBleed = svg.replace('rx="15"', 'rx="0"');

// Maskable-иконка: фон на весь квадрат, рисунок — в безопасной зоне 80%.
const maskable = fullBleed.replace(
  /(<rect width="64" height="64" rx="0" fill="#b0522f"\/>)([\s\S]*)(<\/svg>)/,
  '$1<g transform="translate(32 32) scale(0.9) translate(-32 -32)">$2</g>$3',
);
if (maskable === fullBleed) throw new Error('Не удалось собрать maskable-иконку из favicon.svg');

const outputs = [
  ['favicon-32.png', svg, 32],
  ['apple-touch-icon.png', fullBleed, 180],
  ['icon-192.png', svg, 192],
  ['icon-512.png', svg, 512],
  ['icon-maskable-512.png', maskable, 512],
];

for (const [name, source, size] of outputs) {
  await writeFile(join(publicDir, name), await render(source, size));
}

console.log(`✔ Иконки обновлены: ${outputs.map(([name]) => `public/${name}`).join(', ')}`);
