import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://pierrbt.github.io/meshcore-cardputer-website/',
  base: process.env.BASE_PATH || '/',
  build: { inlineStylesheets: 'never' },
  // Keep component scripts external so the site's CSP can allow only same-origin scripts.
  vite: { build: { assetsInlineLimit: 0 } },
});
