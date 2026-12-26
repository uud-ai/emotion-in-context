import type { Card, EmotionKey, EmotionMeta, Quiz, Taxonomy, TypeKey, TypeMeta } from './types';
import taxonomyData from '../data/taxonomy.json';
import quizData from '../data/quiz.json';

const modules = import.meta.glob<Card>('../data/cards/*.json', {
  eager: true,
  import: 'default',
});

export const cards: Card[] = Object.values(modules).sort((a, b) => a.order - b.order);
export const taxonomy = taxonomyData as Taxonomy;
export const quiz = quizData as Quiz;

const typeMap = new Map<string, TypeMeta>(taxonomy.types.map((t) => [t.key, t]));
const emotionMap = new Map<string, EmotionMeta>(taxonomy.emotions.map((e) => [e.key, e]));

export function getType(key: TypeKey): TypeMeta {
  return typeMap.get(key) ?? taxonomy.types[0];
}

export function getEmotion(key: EmotionKey): EmotionMeta {
  return emotionMap.get(key) ?? taxonomy.emotions[0];
}

export function getCard(id: string): Card | undefined {
  return cards.find((card) => card.id === id);
}

export function getCardOrThrow(id: string): Card {
  const card = getCard(id);
  if (!card) throw new Error(`Карточка не найдена: ${id}`);
  return card;
}

export const stats = {
  total: cards.length,
  episodes: new Set(cards.map((c) => c.episode)).size,
  types: taxonomy.types.length,
  emotions: taxonomy.emotions.length,
  targetMin: 80,
  targetMax: 120,
  byType: Object.fromEntries(
    taxonomy.types.map((t) => [t.key, cards.filter((c) => c.type === t.key).length]),
  ) as Record<TypeKey, number>,
  byEmotion: Object.fromEntries(
    taxonomy.emotions.map((e) => [e.key, cards.filter((c) => c.emotion === e.key).length]),
  ) as Record<EmotionKey, number>,
  byEpisode: [2, 3, 4].map((ep) => ({
    episode: ep,
    count: cards.filter((c) => c.episode === ep).length,
  })),
};

export const featuredCards = cards.filter((c) => c.featured);

export function relatedCards(card: Card, limit = 3): Card[] {
  const others = cards.filter((c) => c.id !== card.id);
  const scored = others.map((c) => {
    let score = 0;
    if (c.emotion === card.emotion) score += 3;
    if (c.type === card.type) score += 2;
    if (c.episode === card.episode) score += 1;
    const shared = c.tags.filter((tag) => card.tags.includes(tag)).length;
    score += shared;
    return { c, score };
  });
  scored.sort((a, b) => b.score - a.score || a.c.order - b.c.order);
  return scored.slice(0, limit).map((s) => s.c);
}

/** Взвешенная «сила» примера для подборок и сортировки. */
export function searchText(card: Card): string {
  const emotion = getEmotion(card.emotion);
  const type = getType(card.type);
  return [
    card.expression,
    card.translationRu,
    card.quoteEn,
    card.quoteRu,
    card.emotionDetail,
    emotion.label,
    type.label,
    card.speaker,
    card.contextRu,
    card.meaningRu,
    card.tags.join(' '),
  ]
    .join(' ')
    .toLowerCase()
    .replace(/ё/g, 'е');
}

export function normalizeQuery(value: string): string {
  return value.toLowerCase().replace(/ё/g, 'е').replace(/\s+/g, ' ').trim();
}
