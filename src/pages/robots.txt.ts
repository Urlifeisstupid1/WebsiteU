import { absUrl } from '../lib/content';

// Crawlers only read robots.txt at the root, so the sitemaps of anything else served under this domain go here too.
const PROJECT_SITEMAPS: string[] = [];

export const GET = () =>
  new Response(
    `User-agent: *
Allow: /

Sitemap: ${absUrl('/sitemap.xml')}
${PROJECT_SITEMAPS.map((path) => `Sitemap: ${absUrl(path)}\n`).join('')}`,
    { headers: { 'Content-Type': 'text/plain; charset=utf-8' } },
  );
