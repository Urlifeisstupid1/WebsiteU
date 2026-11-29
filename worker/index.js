// Serves the site's built files (dist/, the ASSETS binding). While the site is under construction
// (`WIP` in wrangler.jsonc, with UNDER_CONSTRUCTION in src/site.ts), only the plaza is open: every
// other page answers with the /wip/ page, and the site's other files (Markdown copies, feeds,
// PDFs) are not found, but the search data lists only what is open. Sections listed in OPEN (src/site.ts, served as /open.json) are
// already live. An address that was never a page still gets the 404 page. What the plaza and the
// WIP page need to run still loads.

/** Pages that stay open: the plaza, the WIP page, and the share link's live plaza that X plays in a post (/x/ itself goes on to the plaza). */
const PAGES = new Set(['/', '/wip/', '/player/']);

/** What the plaza and the WIP page are built from: scripts, styles, fonts, Miis, art, sound. */
const FILES = [
  /^\/_astro\//,
  /^\/mii\//,
  /^\/plaza\//,
  /^\/ffl\//,
  /^\/fonts\//,
  /^\/media\//,
  /^\/music\/covers\//,
  /^\/ui\//,
  /^\/art\/(lobby|icon|tile|channel)\//,
  /^\/og\/pages\/[\w-]+\.jpg$/,
  /^\/\.well-known\//,
  /^\/(favicon\.ico|favicon-32\.png|apple-touch-icon\.png|robots\.txt|sitemap\.xml|open\.json|search\.json|llms\.txt|site\.webmanifest|icon-(192|512)\.png)$/,
];

/** The sections already open (OPEN in src/site.ts) and the pages under them kept shut (SHUT), read once from /open.json. */
let opened = null;
function openList(env, url) {
  opened ??= env.ASSETS.fetch(new Request(new URL('/open.json', url)))
    .then((res) => (res.ok ? res.json() : { open: [] }))
    .then((data) => ({ open: data.open ?? [], shut: data.shut ?? [] }))
    .catch(() => ({ open: [], shut: [] }));
  return opened;
}

/** A page under an open section, or that page's own file (/about.md is /about/'s, /cv.pdf /cv/'s). */
const isOpen = (path, { open, shut }) => {
  const own = path.match(/^(\/[\w-]+)\.(md|pdf)$/);
  const page = own ? `${own[1]}/` : path.endsWith('.md') ? `${path.slice(0, -3)}/` : path;
  const under = (p) => page === p || page.startsWith(p);
  return open.some(under) && !shut.some(under);
};

/** A page rather than a file: no extension, or .html. */
const isPage = (path) => path.endsWith('/') || path.endsWith('.html') || !/\.[a-z0-9]+$/i.test(path.split('/').pop() ?? '');

export default {
  async fetch(request, env) {
    if (env.WIP !== 'true') return env.ASSETS.fetch(request);
    const url = new URL(request.url);
    const path = decodeURIComponent(url.pathname);
    if (PAGES.has(path) || FILES.some((re) => re.test(path)) || isOpen(path, await openList(env, url))) return env.ASSETS.fetch(request);
    if (!isPage(path)) return new Response('Not found', { status: 404, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
    // An address that isn't a page at all gets the 404 page, and one that needs its slash is sent
    // on to it (both as the files answer them); only a real page gets the work in progress page.
    const page = await env.ASSETS.fetch(request);
    if (page.status === 404 || (page.status >= 300 && page.status < 400)) return page;
    // An old address that only sends visitors on (astro.config.mjs redirects) goes on as usual:
    // where it leads is open or shut by itself.
    if (/http-equiv="refresh"/i.test((await page.clone().text()).slice(0, 2000))) return page;
    // Every other page: the work in progress page, at the address that was asked for.
    const wip = await env.ASSETS.fetch(new Request(new URL('/wip/', url), request));
    const res = new Response(wip.body, wip);
    res.headers.set('X-Robots-Tag', 'noindex');
    res.headers.set('Cache-Control', 'no-store');
    return res;
  },
};
