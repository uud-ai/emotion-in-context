#!/usr/bin/env node
/**
 * Собирает PNG-версии фавикона из public/favicon.svg.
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

await writeFile(join(publicDir, 'favicon-32.png'), await render(svg, 32));

// iOS сам скругляет уголки иконки, поэтому для apple-touch-icon фон — на весь квадрат.
const fullBleed = svg.replace('rx="15"', 'rx="0"');
await writeFile(join(publicDir, 'apple-touch-icon.png'), await render(fullBleed, 180));

console.log('✔ public/favicon-32.png и public/apple-touch-icon.png обновлены');
