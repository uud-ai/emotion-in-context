import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// SITE_URL и BASE_PATH задаются в GitHub Actions (actions/configure-pages).
// Локально сайт работает от корня: http://localhost:4321/
const rawSite = process.env.SITE_URL || 'https://example.github.io';
const rawBase = process.env.BASE_PATH || '/';
const base = rawBase === '/' ? '/' : `/${rawBase.replace(/^\/+|\/+$/g, '')}`;

export default defineConfig({
  site: rawSite,
  base,
  trailingSlash: 'always',
  build: { format: 'directory' },
  integrations: [sitemap()],
  devToolbar: { enabled: false },
});
