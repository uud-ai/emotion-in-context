import type { APIRoute } from 'astro';
import { cards, stats, taxonomy } from '../../lib/data';
import { project } from '../../lib/content';

export const GET: APIRoute = () => {
  const payload = {
    project: project.name,
    title: project.nameRu,
    version: '0.1.0-demo',
    license: 'CC BY 4.0 (собственные тексты, разметка и структура; цитаты принадлежат правообладателям)',
    program: project.program,
    year: project.year,
    corpus: {
      show: 'Desperate Housewives',
      season: 1,
      episodes: [2, 3, 4],
      publishedCards: stats.total,
      targetCards: [project.targetMin, project.targetMax],
      transcriptSource: project.transcriptSource,
      timecodesVerified: false,
      note: 'Демо-выборка. Таймкоды не сверены с видео и равны null. Интенсивность и валентность — предварительная экспертная оценка.',
    },
    taxonomy,
    cards,
  };

  return new Response(`${JSON.stringify(payload, null, 2)}\n`, {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
    },
  });
};
