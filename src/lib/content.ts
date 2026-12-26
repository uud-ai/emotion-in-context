/**
 * Сведения о проекте, команде, сроках, источниках и лицензиях.
 * На сайте публикуются имена участниц, роли и куратор; школы, классы,
 * регионы и контакты несовершеннолетних не публикуются.
 */

export const project = {
  name: 'Emotion in Context',
  nameRu: 'Эмоция в контексте',
  tagline: 'Как английский язык называет, прячет и доверяет эмоцию контексту',
  program: 'Всероссийская образовательная программа «Сириус.Лето»',
  year: '2026–2027',
  customer: 'ИГУ — Иркутский государственный университет',
  mentor: 'Щербина Екатерина Сергеевна',
  mentorRole: 'наставник проекта, студентка НИУ МГСУ',
  corpus: 'Desperate Housewives, сезон 1, эпизоды 02–04',
  corpusShort: 'S01E02–S01E04',
  demoCount: 12,
  targetMin: 80,
  targetMax: 120,
  transcriptSource: 'Springfield! Springfield!',
  version: 'демо-выборка · декабрь 2026',
  disclaimer:
    'Сайт не аффилирован с ABC Studios, Touchstone Television и правообладателями сериала. Короткие цитаты используются в учебных и исследовательских целях.',
};

export interface Role {
  code: string;
  title: string;
  zone: string;
  tasks: string;
  lead?: boolean;
}

export const roles: Role[] = [
  {
    code: 'C1',
    title: 'Капитан команды',
    zone: 'Координация',
    tasks: 'План работы, сроки, связь с наставником и заказчиком, сборка отчётности.',
  },
  {
    code: 'C2',
    title: 'Теоретик',
    zone: 'Теория',
    tasks: 'Обзор подходов к эмотивной лексике, типология способов выражения, глоссарий.',
  },
  {
    code: 'C3',
    title: 'Корпус-менеджер',
    zone: 'Корпус',
    tasks: 'Отбор сцен S01E02–S01E04, сверка транскриптов, ведение реестра и метаданных.',
  },
  {
    code: 'C4',
    title: 'Кодировщик-1',
    zone: 'Разметка',
    tasks: 'Первичная разметка: эмоция, способ выражения, интенсивность, валентность.',
  },
  {
    code: 'C5',
    title: 'Кодировщик-2 / ревьюер',
    zone: 'Контроль качества',
    tasks: 'Независимая повторная разметка, сверка расхождений, проверка цитат и атрибуции.',
  },
  {
    code: 'C6',
    title: 'Экспериментатор / этика',
    zone: 'Самопроверка и этика',
    tasks: 'Вопросы самопроверки, анонимность опросов, проверка чувствительных сцен и согласий.',
  },
  {
    code: 'C7',
    title: 'Дизайнер продукта / кодировщик',
    zone: 'Продукт',
    tasks: 'Архитектура сайта, визуализация карты эмоций, вёрстка, доступность, выпуск данных.',
    lead: true,
  },
];

export interface TeamMember {
  name: string;
  initials: string;
}

/** Участницы команды — по списку из личного кабинета «Сириус.Лето». */
export const teamMembers: TeamMember[] = [
  { name: 'Пафнутьева Евгения', initials: 'ЕП' },
  { name: 'Самсонова Дарья', initials: 'ДС' },
  { name: 'Меметова Софья', initials: 'СМ' },
  { name: 'Тузова Анна', initials: 'АТ' },
  { name: 'Васильева Ульяна', initials: 'УВ' },
  { name: 'Корниенко Анна', initials: 'АК' },
];

/** Куратор проекта — наставник от ИГУ. */
export const curator = {
  name: project.mentor,
  initials: 'ЕЩ',
  detail: 'студентка бакалавриата НИУ МГСУ',
  tasks:
    'Помогает с исследовательским вопросом и гипотезой, утверждает список сцен и чувствительные цитаты, проверяет методику, интерпретацию результатов и итоговые материалы.',
};

export const teamNote =
  'На сайте опубликованы имена участниц и роли в команде. Школы, классы, регионы проживания и контакты несовершеннолетних не публикуются.';

export interface TimelineItem {
  when: string;
  title: string;
  detail: string;
}

export const timeline: TimelineItem[] = [
  {
    when: '15 января — 30 апреля 2027',
    title: 'Региональные выступления',
    detail: 'Защита проектов на региональном этапе программы.',
  },
  {
    when: '14 — 28 февраля 2027',
    title: 'Промежуточный отчёт',
    detail: 'Фиксация промежуточных результатов и корректировка плана с наставником.',
  },
  {
    when: 'к 14 апреля 2027',
    title: 'Завершение работы',
    detail: 'Итоговая версия словаря, карты эмоций, самопроверки и отчёта.',
  },
  {
    when: '15 апреля — 31 мая 2027',
    title: 'Итоговые мероприятия',
    detail: 'Презентация результатов и экспертная обратная связь.',
  },
  {
    when: '1 мая — 15 июня 2027',
    title: 'Загрузка итогового отчёта',
    detail: 'Публикация материалов в системе «Сириус.Онлайн».',
  },
];

export interface SourceRef {
  label: string;
  detail: string;
  href?: string;
}

export const corpusSources: SourceRef[] = [
  {
    label: 'S01E02 — «Ah, But Underneath»',
    detail: 'Транскрипт диалогов и голоса за кадром для отбора цитат.',
    href: 'https://www.springfieldspringfield.co.uk/view_episode_scripts.php?tv-show=desperate-housewives&episode=s01e02',
  },
  {
    label: 'S01E03 — «Pretty Little Picture»',
    detail: 'Транскрипт диалогов и голоса за кадром для отбора цитат.',
    href: 'https://www.springfieldspringfield.co.uk/view_episode_scripts.php?tv-show=desperate-housewives&episode=s01e03',
  },
  {
    label: 'S01E04 — «Who’s That Woman?»',
    detail: 'Транскрипт диалогов и голоса за кадром для отбора цитат.',
    href: 'https://www.springfieldspringfield.co.uk/view_episode_scripts.php?tv-show=desperate-housewives&episode=s01e04',
  },
];

export const methodRefs: SourceRef[] = [
  {
    label: 'Lakoff, G., & Johnson, M. (1980). Metaphors We Live By',
    detail: 'Теория концептуальной метафоры: как образные схемы организуют речь об эмоциях.',
  },
  {
    label: 'Kövecses, Z. (2000). Metaphor and Emotion',
    detail: 'Метафорические модели эмоций: гнев как жар, печаль как водная стихия, страх как угроза.',
  },
  {
    label: 'Wierzbicka, A. (1999). Emotions Across Languages and Cultures',
    detail: 'Сопоставительный анализ эмоциональной лексики и проблема перевода.',
  },
  {
    label: 'Martin, J. R., & White, P. R. R. (2005). The Language of Evaluation',
    detail: 'Оценочный потенциал высказывания: отношение, вовлечённость, градуирование.',
  },
  {
    label: 'Mohammad, S. M. (2018). Obtaining Reliable Human Ratings of Valence, Arousal, and Dominance',
    detail: 'Опыт массовой оценки слов по валентности и возбуждению; ориентир для шкал, а не готовый словарь эмоций сериала.',
  },
  {
    label: 'NRC Emotion Lexicon (Mohammad & Turney, 2013) / NRC VAD Lexicon (2018)',
    detail: 'Внешние лексиконы для сопоставления. Перед использованием в итоговой версии проверяются условия лицензий; на сайт данные NRC не загружены.',
  },
];

export const ethicsRules = [
  'Школы, классы, регионы и контакты несовершеннолетних участников не публикуются; имена публикуются только с согласия родителей.',
  'Не публиковать видео, аудио, кадры, постеры и логотипы сериала: только короткие текстовые цитаты.',
  'Не включать сцены 18+ и чувствительные эпизоды без утверждения наставником.',
  'Цитаты сокращать до ≈25 слов, сохраняя смысл; пропуски обозначать […].',
  'Опросы и самопроверка — анонимные, без cookies, аналитики и трекеров.',
  'Таймкоды не выдумывать: до сверки с видео они остаются пустыми и помечаются как «уточняется».',
];

export interface SchemaField {
  name: string;
  type: string;
  required: boolean;
  description: string;
}

export const schemaFields: SchemaField[] = [
  { name: 'id', type: 'string', required: true, description: 'Уникальный идентификатор, совпадает с именем файла.' },
  { name: 'order', type: 'integer', required: true, description: 'Порядковый номер карточки в словаре.' },
  { name: 'expression', type: 'string', required: true, description: 'Английское выражение или конструкция.' },
  { name: 'translationRu', type: 'string', required: true, description: 'Краткий русский перевод-эквивалент.' },
  { name: 'quoteEn', type: 'string', required: true, description: 'Цитата на английском, до 25–30 слов, с […] при сокращении.' },
  { name: 'quoteRu', type: 'string', required: true, description: 'Перевод цитаты на русский язык.' },
  { name: 'season, episode', type: 'integer', required: true, description: 'Номер сезона (1) и эпизода (2–4).' },
  { name: 'timecode', type: 'string | null', required: true, description: 'Таймкод вида 00:12:34; null, пока не сверен с видео.' },
  { name: 'speaker, speakerNote', type: 'string', required: true, description: 'Говорящий и уточнение сцены.' },
  { name: 'sceneType', type: 'dialogue | voiceover', required: true, description: 'Тип сцены: диалог или голос за кадром.' },
  { name: 'emotion', type: 'enum', required: true, description: 'anger · fear · sadness · embarrassment · guilt · love.' },
  { name: 'emotionDetail', type: 'string', required: true, description: 'Оттенки эмоции в данной сцене.' },
  { name: 'type', type: 'enum', required: true, description: 'direct · evaluation · figurative · contextual.' },
  { name: 'secondaryTypes', type: 'enum[]', required: true, description: 'Дополнительные способы выражения (могут быть пусты).' },
  { name: 'intensity', type: 'integer 1–5', required: true, description: 'Предварительная экспертная оценка силы эмоции.' },
  { name: 'valence', type: 'number −1…1', required: true, description: 'Предварительная оценка окраски: отрицательная / положительная.' },
  { name: 'metaphor', type: 'object | null', required: true, description: 'Для образных выражений: image, formula, explanation.' },
  { name: 'contextRu, chain', type: 'string / object', required: true, description: 'Контекст сцены и цепочка «ситуация → оценка → эмоция → выражение».' },
  { name: 'meaningRu, analysisRu, pragmaticsRu, usageNote', type: 'string', required: true, description: 'Значение, анализ, прагматика и заметка об употреблении.' },
  { name: 'tags', type: 'string[]', required: true, description: 'Теги для поиска и подбора похожих примеров.' },
  { name: 'featured', type: 'boolean', required: true, description: 'Показывать ли на главной странице.' },
  { name: 'verified', type: 'object', required: true, description: 'Статусы проверки: quote, speaker, timecode (boolean).' },
  { name: 'status', type: 'demo | coded | verified', required: true, description: 'Этап готовности записи.' },
  { name: 'updatedAt', type: 'string (ISO)', required: true, description: 'Дата последнего изменения.' },
];

export const licenses = [
  {
    title: 'Тексты карточек и данные',
    badge: 'CC BY 4.0',
    text: 'Авторские описания, переводы, разметка и структура данных доступны по лицензии Creative Commons Attribution 4.0. При использовании указывайте проект «Emotion in Context» и ссылку на сайт.',
  },
  {
    title: 'Код сайта',
    badge: 'MIT',
    text: 'Исходный код статического сайта распространяется по лицензии MIT: его можно изучать, копировать и адаптировать с сохранением уведомления об авторстве.',
  },
  {
    title: 'Цитаты из сериала',
    badge: 'правообладатели',
    text: 'Desperate Housewives © ABC Studios / Touchstone Television. Короткие реплики приводятся в объёме, необходимом для учебного лингвистического анализа, с указанием сезона, эпизода и говорящего. Видео, аудио, кадры, постеры и логотипы не используются.',
  },
  {
    title: 'Внешние источники и лексиконы',
    badge: 'проверка условий',
    text: 'NRC Emotion Lexicon и NRC VAD Lexicon упоминаются как методические ориентиры; их данные не включены в файлы сайта. Перед включением любых внешних данных команда проверяет условия лицензий.',
  },
];
