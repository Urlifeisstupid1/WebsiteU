// Lets the quick search read every page: once the site is built, each item in /search.json is given
// the words written on its own page. Only what a visitor can see on a page gets in.
import { readFileSync, writeFileSync } from 'node:fs';
import type { AstroIntegration } from 'astro';
import type { SearchItem } from './search';

/** The words in a built page's text, each once, leaving out the links to other pages at its end. */
export function wordsOn(html: string) {
  const main = html.slice(html.indexOf('<main')).split(/<footer|<section class="related"|<aside class="mii-note signoff"|<h2 id="more-tools"/)[0];
  const text = main
    // What a picture shows is read too, for the few that say.
    .replace(/<img\b[^>]*?\balt="([^"]*)"[^>]*>/g, ' $1 ')
    .replace(/<!--.*?-->|<(script|style|svg|template)\b.*?<\/\1>|<[^>]+>/gs, ' ')
    .replace(/&#39;|['’]/g, '')
    .replace(/&#?\w+;/g, ' ');
  return [...new Set(text.toLowerCase().match(/[\p{L}\p{N}]+/gu))].join(' ');
}

export const searchWords: AstroIntegration = {
  name: 'search-words',
  hooks: {
    'astro:build:done': ({ dir }) => {
      const file = new URL('search.json', dir);
      const items: SearchItem[] = JSON.parse(readFileSync(file, 'utf8'));
      for (const item of items) if (!item.href.includes('#')) item.more = `${item.more ?? ''} ${wordsOn(readFileSync(new URL(`.${item.href}index.html`, dir), 'utf8'))}`;
      writeFileSync(file, JSON.stringify(items));
    },
  },
};
