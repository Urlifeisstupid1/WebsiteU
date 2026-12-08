// Build-time data for the home page plaza: cubes from the site nav, speech bubbles from every entry.
import type { PlazaCube, PlazaData, PlazaMii, PlazaPost } from '../components/plaza/types';
import { getImage } from 'astro:assets';
import { BACKUP, BOOMBOX, CROWD, CUBES, DJ, FEATURED, HERO, CHATTER, JUST_OPENED, PICTURES, SECTION_TALK, LOOKS, ME, POLKA, TETORIS, WELCOME, WIDE_SWAPS, WIP_TALK, WIP_WELCOME } from '../data/plaza';
import { existsSync } from 'node:fs';
import { APPS } from '../data/apps';
import { AUTHOR, FOOTER_NAV, NAV, UNDER_CONSTRUCTION, WIP, isOpen } from '../site';
import { SECTION_PATH, getEntries, isoDate, urlOf, type Section } from './content';
import { folderMiis, resolveMii } from './miis';
import { timelineKindMeta } from './timeline';

export async function getPlazaData(): Promise<PlazaData> {
  const links = [...NAV, ...FOOTER_NAV];
  const sections: PlazaCube[] = Object.entries(CUBES).flatMap(([href, style]) => {
    const label = style.label ?? links.find((l) => l.href === href)?.label;
    if (!label) return [];
    // Painted title art lives in public/plaza/icons/, named after the href.
    const slug = href.replace(/^\/|\/$/g, '').replace(/[/#]+/g, '-');
    const art = existsSync(`public/plaza/icons/${slug}.webp`) ? `/plaza/icons/${slug}.webp` : undefined;
    return [{ ...style, label, href, art }];
  });

  // What the feature slots turn through: the site's real things, as the bubbles are. Entries with
  // cover art, square-cropped; apps with block
  // art that aren't blocks already. Pages that only explain the site are left out.
  const square = async (src: ImageMetadata | string) => (await getImage({ src, width: 512, height: 512, fit: 'cover', format: 'webp', quality: 80 })).src;
  const featured: PlazaCube[] = [];
  for (const section of Object.keys(SECTION_PATH) as Section[]) {
    const style = CUBES[SECTION_PATH[section]] ?? CUBES['/blogs/'];
    for (const e of await getEntries(section)) {
      if (!e.data.cover) continue;
      featured.push({ ...style, label: e.data.title, href: urlOf(e), art: await square(e.data.cover), feature: true, kind: section });
    }
  }
  for (const app of APPS) {
    if (!app.href || sections.some((c) => c.href === app.href)) continue;
    // Block art is named after the href (`/apps/paint/` is `apps-paint.webp`).
    const file = `${app.href.replace(/^\/|\/$/g, '').replace(/[/#]+/g, '-')}.webp`;
    if (existsSync(`public/plaza/icons/${file}`)) featured.push({ ...CUBES['/apps/'], label: app.label, href: app.href, art: `/plaza/icons/${file}`, feature: true, kind: 'apps' });
  }
  // Blocks still shut (under construction, or kept in SHUT) keep their own art with work in progress
  // tape across it (plaza/icons.ts), or wear the cones if they have no art yet. The feature slots turn
  // through only what's already open (a "Coming soon" block if nothing is).
  for (const c of sections) {
    if (isOpen(c.href)) continue;
    c.wip = true;
    c.art ??= WIP.art;
  }
  const open = featured.filter((c) => isOpen(c.href));
  featured.splice(0, featured.length, ...(open.length ? open : [{ ...CUBES['/apps/'], label: 'Coming soon', href: WIP.href, art: WIP.art, feature: true, kind: 'apps' }]));
  // Without JavaScript the slots show the first few; the plaza swaps in a random pick on each visit.
  const cubes: PlazaCube[] = [...featured.slice(0, FEATURED), ...sections];
  const cubeOf = (href: string) => cubes.findIndex((c) => !c.feature && c.href === href);
  // Which slot each block takes on a wide screen: its own, unless WIDE_SWAPS trades it.
  const wide = cubes.map((_, i) => i);
  for (const [a, b] of WIDE_SWAPS) {
    const i = cubeOf(a);
    const j = cubeOf(b);
    if (i >= 0 && j >= 0) [wide[i], wide[j]] = [wide[j], wide[i]];
  }

  // Bubbles: every entry on the site (posts, projects, the timeline), each said by someone near its
  // section's block, in a new order on every visit (bubbles.ts).
  // Under construction they only talk about the sections already open (OPEN in site.ts).
  const entries = (await Promise.all((Object.keys(SECTION_PATH) as Section[]).map((s) => getEntries(s)))).flat().filter((e) => isOpen(urlOf(e)));
  // A bubble's icon is about 45px, so a 144px square of the entry's cover stays sharp at 3x.
  const posts: PlazaPost[] = (
    await Promise.all(
      entries.map(async (e): Promise<PlazaPost[]> => {
        const cube = cubeOf(SECTION_PATH[e.collection]);
        if (cube < 0) return [];
        const { cover } = e.data;
        const thumb = cover && (await getImage({ src: cover, width: 144, height: 144, fit: 'cover', format: 'webp', quality: 80 })).src;
        // A timeline event is dated by a little calendar page, as on the timeline board.
        const date = e.collection === 'timeline' ? { iso: isoDate(e.data.date), color: timelineKindMeta(e.data.kind[0]).color } : undefined;
        return [{ cube, tag: cubes[cube].label, text: e.data.title, href: urlOf(e), kind: e.collection, ...(thumb && { thumb }), ...(date && { date }) }];
      }),
    )
  ).flat();

  // Your own Mii opens with a welcome, one of WELCOME picked on each visit, from the About block.
  const aboutCube = cubeOf('/about/');
  const me = AUTHOR.name.split(' ')[0];
  // Under construction: the under construction greetings, with the usual ones too once About is open.
  const greetings = [
    ...(isOpen('/about/') ? WELCOME.map((w) => (typeof w === 'string' ? { text: w, href: '/about/' } : w)) : []),
    ...(UNDER_CONSTRUCTION ? WIP_WELCOME.map((text) => ({ text, href: isOpen('/about/') ? '/about/' : WIP.href })) : []),
  ];
  const welcome: PlazaPost[] = aboutCube < 0 ? [] : greetings.map(({ text, href }) => ({ cube: aboutCube, tag: me, text, href, me: true }));
  // Chatter under any block, linking to it (or the work in progress page while it's shut).
  {
    const blocks = cubes.flatMap((c, i) => (c.feature ? [] : [i]));
    CHATTER.forEach((text, n) => {
      const cube = blocks[(n * 7) % blocks.length];
      const href = cubes[cube].href;
      posts.push({ cube, tag: cubes[cube].label, text, href: isOpen(href) ? href : WIP.href, kind: 'chatter', roam: true });
    });
    // And pictures, shown on their own, likewise under any block.
    PICTURES.forEach(({ src, alt, href: to, ink = false }, n) => {
      const own = to ? cubeOf(to) : -1;
      const cube = own >= 0 ? own : blocks[(n * 5 + 3) % blocks.length];
      const href = to ?? cubes[cube].href;
      posts.push({ cube, tag: cubes[cube].label, text: alt, href: isOpen(href) ? href : WIP.href, kind: 'picture', drawing: { src, ink, photo: !ink } });
    });
  }
  // Each open section's own lines, under its block.
  for (const [href, lines] of Object.entries(SECTION_TALK)) {
    const cube = cubeOf(href);
    if (cube < 0 || !isOpen(href)) continue;
    for (const text of lines) posts.push({ cube, tag: cubes[cube].label, text, href, kind: `talk:${href}` });
  }
  if (UNDER_CONSTRUCTION) {
    // The crowd talks about the cones, but only under blocks still shut.
    const shut = cubes.flatMap((c, i) => (c.feature || isOpen(c.href) ? [] : [i]));
    if (shut.length) {
      WIP_TALK.forEach((text, n) => {
        const cube = shut[n % shut.length];
        posts.push({ cube, tag: cubes[cube].label, text, href: WIP.href, kind: 'wip' });
      });
    }
  }
  // About the sections that just opened, under their own blocks: while under construction and once
  // the site opens too (empty JUST_OPENED out when the news is old).
  for (const [href, lines] of Object.entries(JUST_OPENED)) {
    const cube = cubeOf(href);
    if (cube < 0 || !isOpen(href)) continue;
    for (const text of lines) posts.push({ cube, tag: cubes[cube].label, text, href, kind: 'opened' });
  }

  // A Mii from a QR image is named after its file: "Steve Jobs.png" is Steve Jobs.
  const files = await folderMiis();
  const named = (code: string, file: string | undefined, fallback: string): PlazaMii => ({
    code,
    name: file ? file.replace(/\.[^.]+$/, '') : fallback,
    ...(file ? LOOKS[file] : undefined),
  });
  const fileOf = (code: string) => [...files].find(([, c]) => c === code)?.[0];
  const heroCodes = await Promise.all([ME, ...HERO].map((ref, i) => resolveMii(ref, i ? `HERO[${i - 1}]` : 'ME')));
  const hero = heroCodes.map((code, i) => named(code, fileOf(code), i ? '' : AUTHOR.name.split(' ')[0]));
  const djCode = DJ ? await resolveMii(DJ, 'DJ') : null;
  const dj = djCode ? named(djCode, fileOf(djCode), '') : null;
  const pool = [...files].filter(([, code]) => !heroCodes.includes(code) && code !== djCode).map(([file, code]) => named(code, file, ''));

  const backup = await Promise.all(BACKUP.map(async ({ from, ...made }) => ({ ...made, code: await resolveMii(from, made.name) })));

  return { cubes, wide, posts, welcome, hero, pool, dj, backup, polka: POLKA, tetoris: TETORIS, boombox: BOOMBOX, crowd: CROWD, featured };
}
