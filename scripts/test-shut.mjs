// Checks what the Worker (worker/index.js) lets people see while the site is under construction and
// after, on a made-up site, and that the real list of what's new (dist/updates.json) names nothing shut.
// Run `pnpm build` first, then `pnpm test:shut`.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const PAGES = ['/', '/wip/', '/apps/', '/apps/mii/', '/apps/music/', '/blogs/', '/blogs/a-post/', '/sounds/', '/gallery/', '/old/'];
const FILES = ['/open.json', '/announcement.json', '/updates.json', '/_astro/x.js', '/apps.md', '/blogs/a-post.md', '/art/blog/a-post.svg', '/sounds.md', '/cv.pdf', '/apps/music.md', '/art/timeline/x.svg', '/sounds/ps2.mp3'];
const LISTS = { open: ['/apps/', '/blogs/'], shut: ['/apps/music/'] };

/** The built files, as Cloudflare answers them: the body is the path, so a test sees what it was given. */
const site = (lists = LISTS) => ({
  async fetch(request) {
    const { pathname } = new URL(request.url);
    if (request.method === 'POST') return void (await request.text()), new Response(null, { status: 405 });
    if (pathname === '/open.json') return lists ? Response.json(lists) : new Response('', { status: 500 });
    if (pathname === '/old/') return new Response('<meta http-equiv="refresh" content="0;url=/apps/">');
    if (PAGES.includes(pathname) || FILES.includes(pathname)) return new Response(pathname);
    if (PAGES.includes(`${pathname}/`)) return new Response(null, { status: 307, headers: { Location: `${pathname}/` } });
    return new Response('404 page', { status: 404 });
  },
});

let fresh = 0;
/** What a Worker that has just started answers: the path it served, or the status. */
async function get(path, { WIP = 'true', lists, headers = {}, env = {}, method = 'GET', body } = {}) {
  const { default: worker } = await import(`../worker/index.js?${fresh++}`);
  const res = await worker.fetch(new Request(`https://site.test${path}`, { method, headers, body }), { WIP, ASSETS: site(lists), ...env }, { waitUntil() {} });
  return Object.assign(res, { is: res.status === 200 ? await res.clone().text() : res.status });
}
async function all(cases, options) {
  for (const [path, is] of Object.entries(cases)) assert.equal((await get(path, options)).is, is, `${path} with ${JSON.stringify(options ?? {})}`);
}

// Under construction.
await all({
  '/': '/',
  '/_astro/x.js': '/_astro/x.js',
  '/announcement.json': '/announcement.json',
  '/updates.json': '/updates.json',
  '/apps/': '/apps/',
  '/apps/mii/': '/apps/mii/',
  '/apps.md': '/apps.md',
  '/blogs/a-post/': '/blogs/a-post/',
  '/blogs/a-post.md': '/blogs/a-post.md',
  '/art/blog/a-post.svg': '/art/blog/a-post.svg',
  // Not in OPEN: the work in progress page, and none of its files.
  '/sounds/': '/wip/',
  '/sounds.md': 404,
  '/sounds/ps2.mp3': 404,
  '/cv.pdf': 404,
  '/art/timeline/x.svg': 404,
  '/api/gallery/game-photography.json': 404,
  // In SHUT, under a section that's open.
  '/apps/music/': '/wip/',
  '/apps/music.md': 404,
  // Never a page, one missing its slash, and an old address that sends visitors on.
  '/nothing/': 404,
  '/sounds': 307,
  '/%E0%A4%A': 404,
});
assert.match(await (await get('/old/')).text(), /refresh/);
// Bots post to addresses that don't exist: turned away, not a crash.
await all({ '/nothing/': 405, '/about': 405 }, { method: 'POST', body: 'x' });
assert.equal((await get('/sounds/')).headers.get('X-Robots-Tag'), 'noindex');

// The list can't be read: everything but the plaza stays shut.
await all({ '/': '/', '/apps/': '/wip/', '/apps.md': 404, '/api/gallery/game-photography.json': 404 }, { lists: null });

// Open: everything but SHUT.
await all({ '/sounds/': '/sounds/', '/cv.pdf': '/cv.pdf', '/apps/music/': '/wip/' }, { WIP: 'false' });

// The owner's preview: only with the word, only until the next full page load.
const env = { PREVIEW_WORD: 'word', PREVIEW_KEY: 'key' };
const unlock = (typed, secrets = env) => get('/_unlock', { method: 'POST', body: typed, env: secrets });
assert.equal((await unlock('wrong')).status, 204);
assert.equal((await unlock('', {})).status, 204, 'no word set, no way in');
const cookie = (await unlock('xxword')).headers.getSetCookie()[0].split(';')[0];
const inside = { Cookie: cookie, 'Sec-Fetch-Mode': 'cors' };
await all({ '/sounds/': '/sounds/' }, { env, headers: inside });
await all({ '/sounds/': '/wip/' }, { env, headers: { ...inside, Cookie: 'wip_preview=guess' } });
await all({ '/sounds/': '/wip/' }, { env, headers: { ...inside, 'Sec-Fetch-Mode': 'navigate' } });

// Since your last visit, as built: the Worker lets everyone see the list, so all it names must be open.
const built = async (file) => JSON.parse(await readFile(new URL(`../dist/${file}`, import.meta.url), 'utf8'));
const { underConstruction, open, shut } = await built('open.json');
const { sections } = await built('updates.json');
const under = (path) => (p) => path.startsWith(p);
const listed = Object.values(sections).flat();
assert.ok(listed.length, 'updates.json lists something');
for (const path of listed) {
  assert.ok(!shut.some(under(path)) && (!underConstruction || open.some(under(path))), `updates.json names ${path}, which is shut`);
}

console.log('ok   shut pages stay shut');
