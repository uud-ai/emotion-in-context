#!/usr/bin/env node
/**
 * Проверка данных проекта «Emotion in Context».
 * Запускается перед сборкой: npm run validate.
 */
import { readFile, readdir } from 'node:fs/promises';
import { join, basename } from 'node:path';

const root = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const dataDir = join(root, 'src', 'data');
const cardsDir = join(dataDir, 'cards');
const errors = [];
const warnings = [];

const readJson = async (path) => JSON.parse(await readFile(path, 'utf8'));
const isText = (v) => typeof v === 'string' && v.trim().length > 0;

const taxonomy = await readJson(join(dataDir, 'taxonomy.json'));
const quiz = await readJson(join(dataDir, 'quiz.json'));
const typeKeys = new Set(taxonomy.types.map((t) => t.key));
const emotionKeys = new Set(taxonomy.emotions.map((e) => e.key));
const sceneKeys = new Set(Object.keys(taxonomy.sceneTypes));

const files = (await readdir(cardsDir)).filter((f) => f.endsWith('.json'));
const cards = [];
const ids = new Set();
const orders = new Set();

for (const file of files) {
  const card = await readJson(join(cardsDir, file));
  const where = file;
  const fail = (msg) => errors.push(`${where}: ${msg}`);

  if (basename(file, '.json') !== card.id) fail('имя файла не совпадает с id');
  if (!isText(card.id)) fail('пустой id');
  if (ids.has(card.id)) fail(`повторяющийся id «${card.id}»`);
  ids.add(card.id);
  if (!Number.isInteger(card.order) || card.order < 1) fail('order должен быть положительным целым');
  if (orders.has(card.order)) fail(`повторяющийся order ${card.order}`);
  orders.add(card.order);

  for (const field of [
    'expression',
    'translationRu',
    'quoteEn',
    'quoteRu',
    'speaker',
    'speakerNote',
    'emotionDetail',
    'contextRu',
    'meaningRu',
    'analysisRu',
    'pragmaticsRu',
    'usageNote',
    'updatedAt',
  ]) {
    if (!isText(card[field])) fail(`пустое поле ${field}`);
  }

  if (typeof card.quoteEn !== 'string' || !/[A-Za-z]/.test(card.quoteEn)) fail('quoteEn должен содержать английский текст');
  const words = String(card.quoteEn || '').trim().split(/\s+/).filter(Boolean).length;
  if (words > 30) fail(`цитата длиннее 30 слов (${words})`);
  if (words > 25) warnings.push(`${where}: цитата ${words} слов — проверьте, можно ли сократить`);

  if (!Number.isInteger(card.episode) || card.episode < 2 || card.episode > 4) fail('episode должен быть 2, 3 или 4');
  if (card.season !== 1) fail('season должен быть 1');
  if (!typeKeys.has(card.type)) fail(`неизвестный type «${card.type}»`);
  if (!emotionKeys.has(card.emotion)) fail(`неизвестная emotion «${card.emotion}»`);
  if (!sceneKeys.has(card.sceneType)) fail(`неизвестный sceneType «${card.sceneType}»`);
  if (!Array.isArray(card.secondaryTypes) || card.secondaryTypes.some((t) => !typeKeys.has(t))) fail('некорректные secondaryTypes');
  if (!Number.isInteger(card.intensity) || card.intensity < 1 || card.intensity > 5) fail('intensity должна быть целым числом 1–5');
  if (typeof card.valence !== 'number' || card.valence < -1 || card.valence > 1) fail('valence должен быть числом от -1 до 1');
  if (card.type === 'figurative' && !card.metaphor) fail('для образного выражения нужен блок metaphor');
  if (card.metaphor && !(isText(card.metaphor.image) && isText(card.metaphor.formula) && isText(card.metaphor.explanation))) {
    fail('в metaphor должны быть image, formula, explanation');
  }
  for (const part of ['situation', 'evaluation', 'emotion', 'expression']) {
    if (!isText(card.chain?.[part])) fail(`пустое chain.${part}`);
  }
  if (!Array.isArray(card.tags) || !card.tags.length) fail('tags должны быть непустым массивом');
  if (!['demo', 'coded', 'verified'].includes(card.status)) fail('status: demo | coded | verified');
  if (typeof card.verified?.quote !== 'boolean' || typeof card.verified?.speaker !== 'boolean' || typeof card.verified?.timecode !== 'boolean') {
    fail('verified должен содержать quote, speaker, timecode (boolean)');
  }
  if (card.verified.timecode !== Boolean(card.timecode)) {
    warnings.push(`${where}: verified.timecode и timecode не согласованы`);
  }
  cards.push(card);
}

// Проверка теста
const questionIds = new Set();
if (!Array.isArray(quiz.questions) || quiz.questions.length < 5) errors.push('quiz: нужно не менее 5 вопросов');
for (const q of quiz.questions || []) {
  const where = `quiz/${q.id || '?'}`;
  if (questionIds.has(q.id)) errors.push(`${where}: повторяющийся id`);
  questionIds.add(q.id);
  if (!isText(q.prompt) || !isText(q.kind) || !isText(q.explanation)) errors.push(`${where}: пустые поля`);
  if (!ids.has(q.cardId)) errors.push(`${where}: cardId «${q.cardId}» не найден`);
  if (!Array.isArray(q.options) || q.options.length < 3) errors.push(`${where}: нужно минимум 3 варианта`);
  const correct = (q.options || []).filter((o) => o.correct).length;
  if (correct !== 1) errors.push(`${where}: правильным должен быть ровно один вариант`);
  if ((q.options || []).some((o) => !isText(o.text))) errors.push(`${where}: пустой текст варианта`);
}

if (errors.length) {
  console.error(`\n✖ Проверка данных не пройдена (${errors.length}):`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}

console.log(`✔ Данные в порядке: ${cards.length} карточек, ${quiz.questions.length} вопросов.`);
const byType = Object.fromEntries(taxonomy.types.map((t) => [t.key, cards.filter((c) => c.type === t.key).length]));
console.log(`  Типы: ${Object.entries(byType).map(([k, v]) => `${k}=${v}`).join(', ')}`);
console.log(`  Эпизоды: ${[2, 3, 4].map((e) => `S01E0${e}=${cards.filter((c) => c.episode === e).length}`).join(', ')}`);
if (warnings.length) {
  console.log(`  Предупреждения (${warnings.length}):`);
  for (const w of warnings) console.log(`  - ${w}`);
}
