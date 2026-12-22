import { satteri } from '@astrojs/markdown-satteri';
import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://mhdsajad.me',
  integrations: [sitemap()],
  // One small page: inlining the CSS saves a round trip before first paint.
  build: { inlineStylesheets: 'always' },
  // Keep quotes and dashes exactly as they are typed in the content files.
  markdown: { processor: satteri({ features: { smartPunctuation: false } }) },
  // Vite's CSS minifier moves animation-timeline into the animation shorthand, which
  // browsers reject, so every scroll animation would silently stop working.
  vite: { build: { cssMinify: false } },
});
