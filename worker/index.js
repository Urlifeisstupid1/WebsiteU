// Serves the site's built files (dist/, the ASSETS binding). While the site is under construction
// (`WIP` in wrangler.jsonc, with UNDER_CONSTRUCTION in src/site.ts), only the plaza is open: every
// other page answers with the /wip/ page, and the site's other files (Markdown copies, feeds,
// PDFs) are not found, but the search data lists only what is open. Sections listed in OPEN (src/site.ts, served as /open.json) are
// already live. An address that was never a page still gets the 404 page. What the plaza and the
// WIP page need to run still loads.
import { handle, isDoodles } from './doodles.js';
import { gallery, isGallery } from './gallery.js';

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

/** The sections already open (OPEN in src/site.ts) and the pages under them kept shut (SHUT), read from /open.json and kept once that works. */
let opened = null;
function openList(env, url) {
  opened ??= env.ASSETS.fetch(new Request(new URL('/open.json', url)))
    .then((res) => {
      if (!res.ok) throw new Error(`/open.json answered ${res.status}`);
      return res.json();
    })
    .then((data) => ({ open: data.open ?? [], shut: data.shut ?? [] }))
    .catch(() => {
      opened = null; // not kept, so the next request tries again
      return { open: [], shut: [] };
    });
  return opened;
}

/** A page under an open section, or that page's own file (/about.md is /about/'s, /cv.pdf /cv/'s). */
/** Where each collection's entries live, for their drawn cards (/art/<collection>/<id>.svg) and link previews (/og/...). */
const ENTRY_PATH = { blog: '/blogs/', projects: '/projects/', timeline: '/timeline/' };

const isOpen = (path, { open, shut }) => {
  const own = path.match(/^(\/[\w-]+)\.(md|pdf)$/);
  // An entry's drawn card and link preview open with the entry's own page.
  const art = path.match(/^\/(?:art|og)\/(blog|projects|timeline)\/([\w-]+)\.(svg|jpg)$/);
  const page = art ? `${ENTRY_PATH[art[1]]}${art[2]}/` : own ? `${own[1]}/` : path.endsWith('.md') ? `${path.slice(0, -3)}/` : path;
  const under = (p) => page === p || page.startsWith(p);
  return open.some(under) && !shut.some(under);
};

/**
 * A private look behind the tape, for the site's owner: typing the word on a work in progress page
 * sends what was typed here (pages/wip.astro), and if it ends with the word, this browser gets a
 * cookie that opens every page until the browser closes. The word and the key that signs the
 * cookie are secrets on the Worker (PREVIEW_WORD and PREVIEW_KEY, set in Cloudflare, never in this
 * repo); without both, there is no way in. The cookie can't be read by the page's scripts.
 */
const PREVIEW_COOKIE = 'wip_preview';
/**
 * The preview lasts until the next full page load: moving around inside the site (the client
 * router fetches pages in the background) keeps it, but a reload or an address typed in ends it.
 * The one full load it lets through is the reload that unlocking does itself, marked by this
 * short-lived cookie.
 */
const FRESH_COOKIE = 'wip_fresh';
const UNLOCK = '/_unlock';
let previewToken = null;
async function tokenFor(env) {
  if (!env.PREVIEW_WORD || !env.PREVIEW_KEY) return null;
  previewToken ??= (async () => {
    const enc = new TextEncoder();
    const key = await crypto.subtle.importKey('raw', enc.encode(env.PREVIEW_KEY), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
    const sig = new Uint8Array(await crypto.subtle.sign('HMAC', key, enc.encode(`preview:${env.PREVIEW_WORD}`)));
    return [...sig].map((b) => b.toString(16).padStart(2, '0')).join('');
  })();
  return previewToken;
}
const cookies = (request) => (request.headers.get('Cookie') ?? '').split(/;\s*/);
const cookieLine = (request, name, value, maxAge) =>
  `${name}=${value}; Path=/; HttpOnly; SameSite=Lax${maxAge === undefined ? '' : `; Max-Age=${maxAge}`}${new URL(request.url).protocol === 'https:' ? '; Secure' : ''}`;
/** A full page load (a reload, an address typed in, a link opened afresh), not a fetch by the router. */
const fullLoad = (request) => (request.headers.get('Sec-Fetch-Mode') ?? 'navigate') === 'navigate' && request.method === 'GET';

/**
 * Whether this request is let in behind the tape, and the cookies to send back with it: on a full
 * load, the preview ends (unless it's the reload unlocking asked for, which uses up that pass).
 */
async function previewing(request, env) {
  const token = await tokenFor(env);
  if (!token || !cookies(request).includes(`${PREVIEW_COOKIE}=${token}`)) return { ok: false, set: [] };
  if (!fullLoad(request)) return { ok: true, set: [] };
  if (cookies(request).includes(`${FRESH_COOKIE}=1`)) return { ok: true, set: [cookieLine(request, FRESH_COOKIE, '', 0)] };
  return { ok: false, set: [cookieLine(request, PREVIEW_COOKIE, '', 0)] };
}
async function unlock(request, env) {
  const token = await tokenFor(env);
  const typed = request.method === 'POST' ? (await request.text()).slice(-64).trim().toLowerCase() : '';
  const word = (env.PREVIEW_WORD ?? '').trim().toLowerCase();
  // Anything else gets the same empty answer, so there's nothing to tell a wrong guess by.
  if (!token || !word || !typed.endsWith(word)) return new Response(null, { status: 204, headers: { 'Cache-Control': 'no-store' } });
  return new Response(null, {
    status: 200,
    // Secure on the real site (HTTPS); left off only for a local test over plain HTTP.
    headers: [
      ['Cache-Control', 'no-store'],
      ['Set-Cookie', cookieLine(request, PREVIEW_COOKIE, token)],
      ['Set-Cookie', cookieLine(request, FRESH_COOKIE, '1', 30)],
    ],
  });
}

/** A page rather than a file: no extension, or .html. */
const isPage = (path) => path.endsWith('/') || path.endsWith('.html') || !/\.[a-z0-9]+$/i.test(path.split('/').pop() ?? '');

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    let path;
    try {
      path = decodeURIComponent(url.pathname);
    } catch {
      return new Response('Not found', { status: 404, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
    }
    // Plaza Doodles' posting and review (worker/doodles.js), open or under construction alike.
    if (isDoodles(path)) return handle(request, env, url, path, ctx);
    // The gallery's photos (worker/gallery.js), once the gallery is open, or for the owner's preview.
    if (isGallery(path)) {
      const list = await openList(env, url);
      const open = env.WIP === 'true' ? isOpen('/gallery/', list) : !isShut('/gallery/', list);
      if (!open && !(await previewing(request, env)).ok) return new Response('Not found', { status: 404, headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' } });
      return gallery(request, env, path, ctx);
    }
    if (env.WIP !== 'true') {
      // Open: everything, but for the pages still kept shut (SHUT in src/site.ts, such as an app
      // not ready yet), which keep the work in progress page.
      if (isShut(path, await openList(env, url))) return wipAt(request, env, url);
      return keepHidden(request, env, url, await env.ASSETS.fetch(request));
    }
    if (path === UNLOCK) return unlock(request, env);
    // The owner, let in behind the tape: everything as if the site were open (hidden entries too),
    // kept out of caches.
    const preview = await previewing(request, env);
    if (preview.ok) {
      const res = await env.ASSETS.fetch(request);
      const out = new Response(res.body, res);
      out.headers.set('Cache-Control', 'private, no-store');
      out.headers.set('X-Robots-Tag', 'noindex');
      for (const line of preview.set) out.headers.append('Set-Cookie', line);
      return out;
    }
    // A reload ended the preview: clear its cookie along with whatever this request gets.
    if (preview.set.length) {
      const res = await keepHidden(request, env, url, await serve(request, env, url, path));
      const out = new Response(res.body, res);
      for (const line of preview.set) out.headers.append('Set-Cookie', line);
      return out;
    }
    return keepHidden(request, env, url, await serve(request, env, url, path));
  },
};

/**
 * An entry hidden until a day still to come (`hiddenUntil`, src/content.config.ts) has its page built
 * but listed nowhere, marked <meta name="hidden-until" content="YYYY-MM-DD">. Until that day in London
 * it shows the work in progress page, to everyone but the owner's preview; from the day itself it's
 * open, even before the rebuild that lists it.
 */
async function keepHidden(request, env, url, res) {
  if (res.status !== 200 || !(res.headers.get('Content-Type') ?? '').includes('text/html')) return res;
  const day = /<meta name="hidden-until" content="(\d{4}-\d{2}-\d{2})"/.exec((await res.clone().text()).slice(0, 6000))?.[1];
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/London' }).format(new Date());
  if (!day || day <= today) return res;
  // The work in progress page, where the owner can type the word to see it (worker `unlock`),
  // answered as not found so nothing treats it as a page.
  const wip = await env.ASSETS.fetch(new Request(new URL('/wip/', url), request));
  return new Response(wip.body, { status: 404, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } });
}

/** What everyone else gets while the site is under construction. */
async function serve(request, env, url, path) {
  if (PAGES.has(path) || FILES.some((re) => re.test(path)) || isOpen(path, await openList(env, url))) return env.ASSETS.fetch(request);
  // A page kept shut gets the work in progress page even if it has no page of its own yet.
  if (isShut(path, await openList(env, url))) return wipAt(request, env, url);
  if (!isPage(path)) return new Response('Not found', { status: 404, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
  // An address that isn't a page at all gets the 404 page, and one that needs its slash is sent
  // on to it (both as the files answer them); only a real page gets the work in progress page.
  const page = await env.ASSETS.fetch(request);
  if (page.status === 404 || (page.status >= 300 && page.status < 400)) return page;
  // An old address that only sends visitors on (astro.config.mjs redirects) goes on as usual:
  // where it leads is open or shut by itself.
  if (/http-equiv="refresh"/i.test((await page.clone().text()).slice(0, 2000))) return page;
  // Every other page: the work in progress page, at the address that was asked for.
  return wipAt(request, env, url);
}

/** A page kept shut (SHUT in src/site.ts), whether the site is open or not; files under it stay as they are. */
const isShut = (path, { shut }) => isPage(path) && shut.some((p) => path === p || path.startsWith(p));

/** The work in progress page, at the address that was asked for, kept out of search and caches. */
async function wipAt(request, env, url) {
  const wip = await env.ASSETS.fetch(new Request(new URL('/wip/', url), request));
  const res = new Response(wip.body, wip);
  res.headers.set('X-Robots-Tag', 'noindex');
  res.headers.set('Cache-Control', 'no-store');
  return res;
}
