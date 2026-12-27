// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import { satteri } from '@astrojs/markdown-satteri';
import { externalLinks } from './src/lib/external-links.ts';
import { fittingPhotos } from './src/lib/fitting-photos.ts';
import { searchWords } from './src/lib/search-words.ts';

export default defineConfig({
  site: 'https://www.coburnstaniland.com',
  // Links out of the site open in a new tab (src/lib/external.ts).
  markdown: { processor: satteri({ hastPlugins: [externalLinks, fittingPhotos] }) },
  integrations: [searchWords],
  // Pages load ahead on hover, so moving between them starts the moment you click.
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
  // Old addresses that should send visitors somewhere else: '/old/': '/new/'.
  redirects: {
    '/resume/': '/cv/',
  },
  vite: {
    plugins: [tailwindcss()],
    // The repo is public, so shipping maps costs nothing and lets errors and devtools point at source.
    build: { sourcemap: true },
  },
});
