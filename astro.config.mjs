import { buildImages } from './scripts/images.mjs';
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://farzaneh-falakrou.github.io',
  output: 'static',
  integrations: [{ name: 'portfolio-images', hooks: { 'astro:build:done': buildImages } }],
  compressHTML: false,
});
