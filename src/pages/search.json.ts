// /search.json: everything the quick search (src/components/ui/Search.astro) can open, built with
// the site and fetched the first time the search is opened. Each item is a page with its title,
// what kind of thing it is, a small picture, and the words it answers to beyond its title.
import { getImage } from 'astro:assets';
import type { ImageMetadata } from 'astro';
import { APPS } from '../data/apps';
import { CARDS } from '../data/cards';
import { CARE } from '../data/care';
import { CHECKS } from '../data/checks';
import { CONSOLES as FAULTS } from '../data/faults';
import { CONSOLES } from '../data/models';
import { PARTS } from '../data/parts';
import { WIPE } from '../data/wipe';
import { getAllEntries, getPage, urlOf, type Section } from '../lib/content';
import { ALBUMS } from '../lib/gallery';
import type { SearchItem, SearchKind } from '../lib/search';
import { artPath, tileFor } from '../lib/tiles';
import { isOpen } from '../site';

const KIND: Record<Section, SearchKind> = { blog: 'Blog', projects: 'Project', timeline: 'Timeline' };

const thumb = async (image: ImageMetadata) => (await getImage({ src: image, width: 80, height: 80, fit: 'cover', format: 'webp' })).src;
const tile = (href: string) => tileFor(href)?.src ?? '';

/** All the text in a tool's data, as its words, each once. */
const text = (v: unknown): string =>
  typeof v === 'string' ? v : v && typeof v === 'object' ? Object.entries(v).map(([key, part]) => (key === 'id' ? '' : text(part))).join(' ') : '';
const wordsIn = (data: unknown) => [...new Set(text(data).toLowerCase().replace(/['’]/g, '').match(/[\p{L}\p{N}]+/gu))].join(' ');

export async function GET() {
  const items: SearchItem[] = [];
  const seen = new Set<string>();
  // While the site is under construction, only the plaza and the sections already open (OPEN in site.ts).
  const add = (item: SearchItem) => {
    if (seen.has(item.href) || (item.href !== '/#0' && !isOpen(item.href))) return;
    seen.add(item.href);
    items.push(item);
  };

  // The console tools answer to every console, and every revision of one, by name.
  const inside: Record<string, string> = {
    checker: CHECKS.map((c) => c.name).join(' '),
    which: CONSOLES.flatMap((c) => [c.name, ...c.models.map((m) => m.name)]).join(' '),
    cards: CARDS.map((c) => `${c.name} ${c.takes}`).join(' '),
    care: `store battery ${CARE.map((c) => c.name).join(' ')}`,
    wipe: `factory reset format erase sell ${WIPE.map((c) => c.name).join(' ')}`,
    parts: PARTS.map((p) => `${p.number} ${p.name} ${p.consoles.join(' ')}`).join(' '),
    // RROD and the rest are what people call them.
    wrong: `RROD YLOD BLOD won't ${FAULTS.map((c) => `${c.name} ${c.faults.flatMap((f) => [f.sign, ...f.codes]).join(' ')}`).join(' ')}`,
  };
  const data: Record<string, unknown> = {
    checker: CHECKS,
    which: CONSOLES,
    cards: CARDS,
    care: CARE,
    wipe: WIPE,
    parts: PARTS,
    wrong: FAULTS,
  };
  for (const app of APPS) {
    if (!app.href || app.soon) continue;
    add({ title: app.label, href: app.href, kind: 'App', icon: tile(app.href), words: `${app.description} ${inside[app.id] ?? ''}`, more: wordsIn(data[app.id]) });
  }

  const pages: [string, string][] = [
    ['blog', '/blogs/'],
    ['projects', '/projects/'],
    ['timeline', '/timeline/'],
    ['gallery', '/gallery/'],
    ['apps', '/apps/'],
    ['about', '/about/'],
    ['welcome', '/welcome/'],
    ['cv', '/cv/'],
    ['contact', '/contact/'],
    ['credits', '/credits/'],
    ['privacy', '/privacy/'],
  ];
  for (const [id, href] of pages) {
    const page = await getPage(id);
    add({ title: page.data.title, href, kind: 'Page', icon: tile(href), words: page.data.description });
  }
  for (const a of ALBUMS) add({ title: a.title, href: `/gallery/${a.slug}/`, kind: 'Page', icon: tile('/gallery/'), words: a.blurb });
  add({ title: 'Home', href: '/#0', kind: 'Page', icon: '/apple-touch-icon.png?v=2', words: 'plaza start' });

  for (const entry of await getAllEntries()) {
    add({
      title: entry.data.title,
      href: urlOf(entry),
      kind: KIND[entry.collection],
      icon: entry.data.cover ? await thumb(entry.data.cover) : artPath(entry),
      words: [entry.data.description, ...entry.data.tags].join(' '),
      date: entry.data.date.valueOf(),
    });
  }

  return new Response(JSON.stringify(items), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
}
