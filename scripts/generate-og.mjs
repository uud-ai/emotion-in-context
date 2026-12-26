#!/usr/bin/env node
/**
 * Генерирует public/og.png (1200×630) для карточек ссылок.
 * Запуск: node scripts/generate-og.mjs
 */
import { mkdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'public', 'og.png');

const svg = `
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#f4eee3"/>
  <circle cx="1110" cy="20" r="290" fill="#b0522f" opacity="0.10"/>
  <circle cx="610" cy="640" r="260" fill="#3c7a74" opacity="0.10"/>
  <rect x="0" y="0" width="1200" height="12" fill="#a84725"/>

  <!-- Левая часть: название -->
  <text x="72" y="108" font-family="'Segoe UI', Arial, sans-serif" font-size="19" font-weight="700" letter-spacing="2.8" fill="#7a6a5d">СЛОВАРЬ ЭМОТИВНОЙ ЛЕКСИКИ · DESPERATE HOUSEWIVES</text>
  <text x="68" y="234" font-family="Georgia, 'Times New Roman', serif" font-size="94" font-weight="700" letter-spacing="-2.5" fill="#2b2118">Эмоция</text>
  <text x="68" y="336" font-family="Georgia, 'Times New Roman', serif" font-size="94" font-weight="700" font-style="italic" letter-spacing="-2.5" fill="#a64725">в контексте</text>
  <text x="72" y="412" font-family="'Segoe UI', Arial, sans-serif" font-size="25" fill="#55483d">Как английский язык называет, прячет</text>
  <text x="72" y="448" font-family="'Segoe UI', Arial, sans-serif" font-size="25" fill="#55483d">и доверяет эмоцию контексту.</text>

  <g font-family="'Segoe UI', Arial, sans-serif" font-size="19" font-weight="600">
    <rect x="72" y="494" width="156" height="42" rx="21" fill="#2b2118"/>
    <text x="150" y="522" text-anchor="middle" fill="#f8f1e6">12 карточек</text>
    <rect x="240" y="494" width="150" height="42" rx="21" fill="none" stroke="#cbb9a2" stroke-width="1.5"/>
    <text x="315" y="522" text-anchor="middle" fill="#3d3128">4 способа</text>
    <rect x="402" y="494" width="150" height="42" rx="21" fill="none" stroke="#cbb9a2" stroke-width="1.5"/>
    <text x="477" y="522" text-anchor="middle" fill="#3d3128">6 эмоций</text>
  </g>
  <text x="72" y="592" font-family="'Segoe UI', Arial, sans-serif" font-size="18" fill="#7a6a5d">Сириус.Лето · 2026–2027 · демо-выборка</text>

  <!-- Правая часть: карточка-образец -->
  <g transform="translate(770 108) rotate(2.2) scale(0.88)">
    <rect x="12" y="16" width="410" height="458" rx="26" fill="#241b14" opacity="0.13"/>
    <rect x="-10" y="10" width="410" height="458" rx="26" fill="#ece1d1" stroke="#d7c5ae" stroke-width="1.5"/>
    <rect x="0" y="0" width="410" height="458" rx="26" fill="#fffaf2" stroke="#dccdb9" stroke-width="1.5"/>
    <rect x="42" y="-2" width="92" height="7" rx="3.5" fill="#c06a49"/>

    <text x="42" y="60" font-family="'Segoe UI', Arial, sans-serif" font-size="15" font-weight="700" letter-spacing="1.8" fill="#7a6a5d">S01E02 · ГОЛОС ЗА КАДРОМ</text>
    <text x="42" y="103" font-family="'Segoe UI', Arial, sans-serif" font-size="17" font-weight="700" fill="#33736d">ОБРАЗНОЕ ВЫРАЖЕНИЕ</text>

    <text x="34" y="192" font-family="Georgia, 'Times New Roman', serif" font-size="96" fill="#c06a49" opacity="0.85">“</text>
    <text x="72" y="170" font-family="Georgia, 'Times New Roman', serif" font-size="34" font-style="italic" fill="#2b2118">I can’t believe</text>
    <text x="72" y="212" font-family="Georgia, 'Times New Roman', serif" font-size="34" font-style="italic" fill="#2b2118">she wormed</text>
    <text x="72" y="254" font-family="Georgia, 'Times New Roman', serif" font-size="34" font-style="italic" fill="#2b2118">her way in.</text>

    <line x1="42" y1="286" x2="368" y2="286" stroke="#e2d4c3" stroke-width="1.5" stroke-dasharray="4 5"/>
    <text x="42" y="322" font-family="'Segoe UI', Arial, sans-serif" font-size="19" fill="#55483d">«Не могу поверить, что она</text>
    <text x="42" y="350" font-family="'Segoe UI', Arial, sans-serif" font-size="19" fill="#55483d">умудрилась втереться и</text>
    <text x="42" y="378" font-family="'Segoe UI', Arial, sans-serif" font-size="19" fill="#55483d">пролезть сюда».</text>

    <line x1="42" y1="402" x2="368" y2="402" stroke="#e2d4c3" stroke-width="1.5"/>
    <rect x="42" y="418" width="88" height="34" rx="17" fill="#f6e4d8"/>
    <circle cx="60" cy="435" r="5" fill="#c06a49"/>
    <text x="73" y="441" font-family="'Segoe UI', Arial, sans-serif" font-size="16" font-weight="700" fill="#8a3e1c">Гнев</text>
    <text x="148" y="441" font-family="'Segoe UI', Arial, sans-serif" font-size="15" font-weight="600" fill="#7a6a5d">интенсивность 3 / 5</text>
  </g>

  <!-- Подпись-плашка -->
  <g transform="translate(758 560) rotate(-2)">
    <rect x="0" y="0" width="330" height="42" rx="21" fill="#2b2118"/>
    <text x="165" y="27" text-anchor="middle" font-family="'Segoe UI', Arial, sans-serif" font-size="16" font-weight="600" fill="#f8f1e6">ситуация → оценка → эмоция → слово</text>
  </g>
</svg>
`;

await mkdir(dirname(out), { recursive: true });
await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toFile(out);
console.log('✔ public/og.png создан (1200×630)');
