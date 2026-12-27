// A Sätteri plugin (astro.config.mjs): a blog post's photos come in several sizes, and the browser
// takes the one that fits. Only the blog's: elsewhere the CSS leaves a photo's width to the picture
// itself (.prose img), and `sizes` would change it. Astro caches rendered Markdown: see external-links.ts.
import type { Plugin } from './external-links';

export const fittingPhotos: Plugin = {
  name: 'fitting-photos',
  element: {
    filter: ['img'],
    visit(node, ctx) {
      if (!ctx.fileURL?.pathname.includes('/content/blog/')) return;
      ctx.setProperty(node, 'layout', 'constrained');
      // On a computer a photo floats beside the text, never wider than this (.post in Entry.astro).
      ctx.setProperty(node, 'sizes', '(min-width: 880px) 320px, 100vw');
    },
  },
};
