// The gallery's photos (src/pages/gallery/), read from Coburn's Immich through each album's share
// link while the page loads, so a photo added to a shared album shows up without a rebuild.
// Visitors never talk to Immich itself: the page asks here, and this asks Immich.
//
//   GET /api/gallery/<album>.json             the album's photos: id, shape, day and month. A long
//                                             album comes in parts: `next` is the ?before= to ask for
//   GET /api/gallery/<album>/<id>/small.webp  a photo, small, for the grid (?m= is its month)
//   GET /api/gallery/<album>/<id>/big.jpg     a photo, screen sized, for full screen
//
// IMMICH_URL (wrangler.jsonc) is where Immich is, and each album's share key is a secret named in
// src/data/gallery.config.mjs. Only photos in those albums are passed on, only as the copies Immich
// makes for its own screens (which carry no metadata, so no location), never the originals.
import { ALBUMS } from '../src/data/gallery.config.mjs';

const ROOT = '/api/gallery/';
export const isGallery = (path) => path.startsWith(ROOT);

/** How long an album's list is kept before Immich is asked again, in seconds. */
const LIST_FOR = 300;
/** How long a photo is kept, here and in the visitor's browser, in seconds. */
const PHOTO_FOR = 86400;
/** Months asked for at once: Cloudflare's free plan stops a Worker at 50 requests a visit. */
const MONTHS = 40;
const SIZES = { 'small.webp': 'thumbnail', 'big.jpg': 'preview' };
const ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

const json = (data, status = 200, age = LIST_FOR) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': status === 200 ? `public, max-age=${age}` : 'no-store', 'X-Robots-Tag': 'noindex' },
  });
const missing = () => new Response('Not found', { status: 404, headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' } });

/** Asks Immich, with the album's share key. */
async function immich(env, album, path, params = {}) {
  const key = env[album.share];
  if (!env.IMMICH_URL || !key) throw new Error(`${album.share} or IMMICH_URL is not set`);
  const url = new URL(`/api${path}`, env.IMMICH_URL);
  url.searchParams.set('key', key);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  const res = await fetch(url, { headers: { Accept: path.includes('/thumbnail') ? 'image/*' : 'application/json' } });
  if (!res.ok) throw new Error(`Immich answered ${res.status} for ${path}`);
  return res;
}

/** What Immich answered, kept for a few minutes in this Worker so a page and its photos ask it once. */
const answers = new Map();
function kept(key, ask) {
  const had = answers.get(key);
  if (had && had.until > Date.now()) return had.answer;
  const answer = ask();
  answers.set(key, { until: Date.now() + LIST_FOR * 1000, answer });
  // A failed ask isn't kept, so the next visitor tries again.
  answer.catch(() => answers.delete(key));
  return answer;
}

/** The album's id and the months it has photos in, newest first. */
const albumOf = (env, album) =>
  kept(album.slug, async () => {
    const link = await (await immich(env, album, '/shared-links/me')).json();
    const albumId = link.album?.id;
    if (!albumId) throw new Error('the share link is not for an album');
    const buckets = await (await immich(env, album, '/timeline/buckets', { albumId })).json();
    return { albumId, months: buckets.map((b) => b.timeBucket).sort().reverse() };
  });

/** Immich's UTC time as the clock read where the photo was taken, "2026-07-01T00:30:00", or empty. */
const localTime = (utc, hours = 0) => (utc ? new Date(Date.parse(`${utc.slice(0, 19)}Z`) + hours * 3600000).toISOString().slice(0, 19) : '');

/** The photos of some of its months. Immich hands each month out as columns of values. */
const photosOf = async (env, album, albumId, months) =>
  (
    await Promise.all(
      months.map((month) =>
        kept(`${album.slug} ${month}`, async () => {
          const m = await (await immich(env, album, '/timeline/bucket', { albumId, timeBucket: month })).json();
          // Photos only: no videos, nothing binned, and not the hidden video half of a live photo.
          return m.id.flatMap((id, i) =>
            !m.isImage[i] || m.isTrashed[i] || m.visibility[i] === 'hidden' || m.visibility[i] === 'locked'
              ? []
              : [{ id, r: Number(m.ratio[i]) || 1, d: localTime(m.fileCreatedAt[i], m.localOffsetHours?.[i]), m: month }],
          );
        }),
      ),
    )
  ).flat();

export async function gallery(request, env, path, ctx) {
  if (request.method !== 'GET' && request.method !== 'HEAD') return new Response(null, { status: 405, headers: { Allow: 'GET, HEAD' } });
  const [slug, id, file] = path.slice(ROOT.length).split('/');
  const list = !id && slug?.endsWith('.json');
  const album = ALBUMS.find((a) => a.slug === (list ? slug.slice(0, -5) : slug));
  if (!album) return missing();
  const query = new URL(request.url).searchParams;

  if (list) {
    try {
      const { albumId, months } = await albumOf(env, album);
      const before = query.get('before');
      const left = before ? months.filter((m) => m < before) : months;
      const part = left.slice(0, MONTHS);
      return json({ photos: await photosOf(env, album, albumId, part), next: left.length > MONTHS ? part.at(-1) : undefined });
    } catch (e) {
      console.log(`gallery: ${album.slug}: ${e.message}`);
      return json({ error: 'The photos could not be fetched just now.' }, 502);
    }
  }

  const size = SIZES[file];
  if (!size || !ID.test(id ?? '')) return missing();
  // Kept at Cloudflare for a day, so each photo comes from Immich about once a day at most.
  const cache = globalThis.caches?.default;
  // Kept by address alone, so a made-up ?query can't skip the cache and reach Immich.
  const key = new URL(request.url);
  key.search = '';
  const kept = await cache?.match(key.href);
  if (kept) return kept;
  try {
    const { albumId, months } = await albumOf(env, album);
    // A page from before photos named their month gets the newest ones looked through.
    const month = query.get('m');
    const look = months.includes(month) ? [month] : months.slice(0, MONTHS);
    if (!(await photosOf(env, album, albumId, look)).some((p) => p.id === id)) return missing();
    const res = await immich(env, album, `/assets/${id}/thumbnail`, { size });
    const out = new Response(res.body, {
      headers: {
        'Content-Type': res.headers.get('Content-Type') ?? (size === 'preview' ? 'image/jpeg' : 'image/webp'),
        'Cache-Control': `public, max-age=${PHOTO_FOR}`,
        'X-Robots-Tag': 'noindex',
      },
    });
    if (cache) ctx.waitUntil(cache.put(key.href, out.clone()));
    return out;
  } catch (e) {
    console.log(`gallery: ${album.slug}/${id}: ${e.message}`);
    return new Response('Not available', { status: 502, headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' } });
  }
}
