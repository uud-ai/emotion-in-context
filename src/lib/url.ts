export const BASE = import.meta.env.BASE_URL;

/** Добавляет базовый путь GitHub Pages к внутренней ссылке. */
export function withBase(path = '/'): string {
  const base = BASE.endsWith('/') ? BASE.slice(0, -1) : BASE;
  const clean = path.startsWith('/') ? path : `/${path}`;
  const result = `${base}${clean}`;
  return result === '' ? '/' : result;
}

/** Убирает базовый путь из pathname, чтобы сравнивать маршруты. */
export function stripBase(pathname: string): string {
  const base = BASE.endsWith('/') ? BASE.slice(0, -1) : BASE;
  let path = pathname;
  if (base && path.startsWith(base)) path = path.slice(base.length);
  if (!path.startsWith('/')) path = `/${path}`;
  return path;
}

/** Канонический URL страницы для текущего окружения. */
export function canonicalUrl(pathname: string, site: URL | undefined): string {
  const origin = site ?? new URL('https://example.github.io');
  let path = pathname;
  const base = BASE.endsWith('/') ? BASE.slice(0, -1) : BASE;
  if (base && !path.startsWith(base)) path = `${base}${path}`;
  return new URL(path, origin).href;
}

export function episodeCode(season: number, episode: number): string {
  return `S${String(season).padStart(2, '0')}E${String(episode).padStart(2, '0')}`;
}

export function pad2(n: number): string {
  return String(n).padStart(2, '0');
}
