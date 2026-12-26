import type { APIRoute } from 'astro';
import { cards, getEmotion, getType } from '../../lib/data';

const columns = [
  'id',
  'order',
  'expression',
  'translation_ru',
  'quote_en',
  'quote_ru',
  'season',
  'episode',
  'timecode',
  'speaker',
  'speaker_note',
  'scene_type',
  'emotion',
  'emotion_label',
  'emotion_detail',
  'type',
  'type_label',
  'secondary_types',
  'intensity',
  'valence',
  'metaphor_image',
  'metaphor_formula',
  'metaphor_explanation',
  'context_ru',
  'chain_situation',
  'chain_evaluation',
  'chain_emotion',
  'chain_expression',
  'meaning_ru',
  'analysis_ru',
  'pragmatics_ru',
  'usage_note',
  'tags',
  'featured',
  'verified_quote',
  'verified_speaker',
  'verified_timecode',
  'status',
  'updated_at',
];

const escapeCell = (value: unknown): string => {
  if (value === null || value === undefined) return '';
  const text = String(value);
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

export const GET: APIRoute = () => {
  const rows = cards.map((card) => {
    const values: Record<string, unknown> = {
      id: card.id,
      order: card.order,
      expression: card.expression,
      translation_ru: card.translationRu,
      quote_en: card.quoteEn,
      quote_ru: card.quoteRu,
      season: card.season,
      episode: card.episode,
      timecode: card.timecode ?? '',
      speaker: card.speaker,
      speaker_note: card.speakerNote,
      scene_type: card.sceneType,
      emotion: card.emotion,
      emotion_label: getEmotion(card.emotion).label,
      emotion_detail: card.emotionDetail,
      type: card.type,
      type_label: getType(card.type).label,
      secondary_types: card.secondaryTypes.join('|'),
      intensity: card.intensity,
      valence: card.valence,
      metaphor_image: card.metaphor?.image ?? '',
      metaphor_formula: card.metaphor?.formula ?? '',
      metaphor_explanation: card.metaphor?.explanation ?? '',
      context_ru: card.contextRu,
      chain_situation: card.chain.situation,
      chain_evaluation: card.chain.evaluation,
      chain_emotion: card.chain.emotion,
      chain_expression: card.chain.expression,
      meaning_ru: card.meaningRu,
      analysis_ru: card.analysisRu,
      pragmatics_ru: card.pragmaticsRu,
      usage_note: card.usageNote,
      tags: card.tags.join('|'),
      featured: card.featured,
      verified_quote: card.verified.quote,
      verified_speaker: card.verified.speaker,
      verified_timecode: card.verified.timecode,
      status: card.status,
      updated_at: card.updatedAt,
    };
    return columns.map((column) => escapeCell(values[column])).join(',');
  });

  // BOM помогает Excel корректно открыть кириллицу в UTF-8.
  const csv = `\uFEFF${columns.join(',')}\r\n${rows.join('\r\n')}\r\n`;

  return new Response(csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
    },
  });
};
