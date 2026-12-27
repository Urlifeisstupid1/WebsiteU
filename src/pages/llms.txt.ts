// /llms.txt (https://llmstxt.org): a generated index of the site for language models. While the site
// is under construction, it lists only what is open (OPEN in site.ts).
import { APPS } from '../data/apps';
import { AUTHOR, SITE, SOCIALS, isOpen } from '../site';
import { SECTION_PATH, absUrl, getEntries, getPage, urlOf, type Entry, type Section } from '../lib/content';

const line = (title: string, url: string, description: string) => `- [${title}](${url}): ${description}`;

export async function GET() {
  const pages = await Promise.all(
    [
      ['welcome', '/welcome/'],
      ['about', '/about/'],
      ['cv', '/cv/'],
      ['contact', '/contact/'],
      ['apps', '/apps/'],
    ]
      .filter(([, path]) => isOpen(path))
      .map(async ([id, path]) => {
        const p = await getPage(id);
        return line(p.data.title, absUrl(path), p.data.description);
      }),
  );

  const sections = await Promise.all(
    (Object.keys(SECTION_PATH) as Section[]).map(async (s) => {
      const page = await getPage(s);
      const entries: Entry[] = (await getEntries(s)).filter((e) => isOpen(urlOf(e)));
      if (!entries.length) return '';
      return `## ${page.data.title}\n\n${entries.map((e) => line(e.data.title, absUrl(urlOf(e)), e.data.description)).join('\n')}`;
    }),
  );

  const apps = APPS.filter((a) => a.href && !a.soon && isOpen(a.href)).map((a) => line(a.label, absUrl(a.href!), a.description));

  const text = [
    `# ${AUTHOR.name}`,
    `> ${SITE.description}`,
    `${AUTHOR.name} (also known as ${AUTHOR.alternateName.join(', ')}) ${AUTHOR.worksFor.name ? `is a ${AUTHOR.jobTitle} at [${AUTHOR.worksFor.name}](${AUTHOR.worksFor.url})` : `is from ${AUTHOR.location}`}.`,
    `## Pages\n\n${pages.join('\n')}`,
    ...sections.filter(Boolean),
    ...(apps.length ? [`## Apps\n\n${apps.join('\n')}`] : []),
    `## Elsewhere\n\n${SOCIALS.map((s) => `- [${s.platform}](${s.url})`).join('\n')}\n- Email: ${AUTHOR.email}`,
  ].join('\n\n');

  return new Response(text + '\n', { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
