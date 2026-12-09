// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';

// GitHub Pages project site: https://srirattanasak.github.io/DOE_Training/
// `base` is used by lib/urls.ts so every internal link keeps working under the sub-path.
export default defineConfig({
  site: 'https://srirattanasak.github.io',
  base: '/DOE_Training',
  output: 'static',
  integrations: [react(), mdx()],
  vite: { plugins: [tailwindcss()] },
  build: { inlineStylesheets: 'auto' },
});
