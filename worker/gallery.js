// The gallery's photos (src/pages/gallery/), read from Coburn's Immich through each album's share
// link while the page loads, so a photo added to a shared album shows up without a rebuild.
// Visitors never talk to Immich itself: the page asks here, and this asks Immich.
//
//   GET /api/gallery/<album>.json             the album's photos, newest first: id, shape and day
//   GET /api/gallery/<album>/<id>/small.webp  a photo, small, for the grid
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

/** Each album's photos, kept for a few minutes in this Worker so a page and its photos ask Immich once. */
const lists = new Map();
function photosOf(env, album) {
  const kept = lists.get(album.slug);
  if (kept && kept.until > Date.now()) return kept.photos;
  const photos = (async () => {
    const link = await (await immich(env, album, '/shared-links/me')).json();
    const albumId = link.album?.id;
    if (!albumId) throw new Error('the share link is not for an album');
    // Immich hands an album out a month at a time, each month as columns of values.
    const months = await (await immich(env, album, '/timeline/buckets', { albumId })).json();
    const out = [];
    await Promise.all(
      months.map(async ({ timeBucket }) => {
        const m = await (await immich(env, album, '/timeline/bucket', { albumId, timeBucket })).json();
        m.id.forEach((id, i) => {
          // Photos only: no videos, nothing binned, and not the hidden video half of a live photo.
          if (!m.isImage[i] || m.isTrashed[i] || m.visibility[i] === 'hidden' || m.visibility[i] === 'locked') return;
          out.push({ id, r: Number(m.ratio[i]) || 1, d: String(m.fileCreatedAt[i] ?? '').slice(0, 19) });
        });
      }),
    );
    return out.sort((a, b) => (a.d < b.d ? 1 : a.d > b.d ? -1 : 0));
  })();
  lists.set(album.slug, { until: Date.now() + LIST_FOR * 1000, photos });
  // A failed ask isn't kept, so the next visitor tries again.
  photos.catch(() => lists.delete(album.slug));
  return photos;
}

export async function gallery(request, env, path, ctx) {
  if (request.method !== 'GET' && request.method !== 'HEAD') return new Response(null, { status: 405, headers: { Allow: 'GET, HEAD' } });
  const [slug, id, file] = path.slice(ROOT.length).split('/');
  const list = !id && slug?.endsWith('.json');
  const album = ALBUMS.find((a) => a.slug === (list ? slug.slice(0, -5) : slug));
  if (!album) return missing();

  if (list) {
    try {
      return json({ photos: await photosOf(env, album) });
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
    if (!(await photosOf(env, album)).some((p) => p.id === id)) return missing();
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
