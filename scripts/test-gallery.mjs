// Checks the gallery's Worker (worker/gallery.js) on an album far longer than one request may ask
// for, against a made-up Immich: `pnpm test:gallery`. Nothing real is asked for anything.
import assert from 'node:assert/strict';

const LIMIT = 50;
const env = { IMMICH_URL: 'https://immich.test', IMMICH_SHARE_GAMES: 'key' };
const months = Array.from({ length: 100 }, (_, i) => `${2026 - Math.floor(i / 12)}-${String(12 - (i % 12)).padStart(2, '0')}-01`);
const idOf = (i, kind) => `${String(i).padStart(8, '0')}-0000-4000-8000-00000000000${kind}`;

let asks = 0;
globalThis.fetch = async (url) => {
  asks++;
  const { pathname, searchParams } = new URL(url);
  assert.equal(searchParams.get('key'), 'key');
  if (pathname === '/api/shared-links/me') return Response.json({ album: { id: 'a' } });
  if (pathname === '/api/timeline/buckets') return Response.json(months.map((timeBucket) => ({ timeBucket })));
  if (pathname === '/api/timeline/bucket') {
    // Each month: a photo, a binned photo and a video, taken half an hour into the month in British
    // summer time, so still the month before in UTC.
    const month = searchParams.get('timeBucket');
    const i = months.indexOf(month);
    return Response.json({
      id: [0, 1, 2].map((kind) => idOf(i, kind)),
      isImage: [true, true, false],
      isTrashed: [false, true, false],
      visibility: ['timeline', 'timeline', 'timeline'],
      ratio: [1.5, 1, 1],
      fileCreatedAt: [0, 1, 2].map(() => new Date(Date.parse(month) - 1800000).toISOString()),
      localOffsetHours: [1, 1, 1],
    });
  }
  return new Response('photo', { headers: { 'Content-Type': 'image/webp' } });
};

/** Asks a Worker that has just started, so with nothing kept, and counts what it asks Immich. */
let fresh = 0;
async function ask(path) {
  const { gallery } = await import(`../worker/gallery.js?${fresh++}`);
  asks = 0;
  const url = new URL(`/api/gallery/game-photography${path}`, 'https://site.test');
  const res = await gallery(new Request(url), env, url.pathname, { waitUntil() {} });
  assert.ok(asks <= LIMIT, `${path} asked Immich ${asks} times`);
  return res;
}

const photos = [];
let next;
let parts = 0;
do {
  const res = await ask(`.json${next ? `?before=${next}` : ''}`);
  assert.equal(res.status, 200);
  const part = await res.json();
  photos.push(...part.photos);
  next = part.next;
  parts++;
} while (next && parts < 10);
assert.equal(parts, 3);
assert.deepEqual(photos.map((p) => p.id), months.map((_, i) => idOf(i, 0)), 'every photo once, newest first, no video or binned one');
assert.deepEqual(photos.map((p) => p.d), months.map((m) => `${m}T00:30:00`), 'dated by the clock where it was taken');

const oldest = photos.at(-1);
assert.equal((await ask(`/${oldest.id}/small.webp?m=${oldest.m}`)).status, 200, 'the oldest photo');
assert.equal(asks, 4, 'a photo only looks in its own month');
assert.equal((await ask(`/${photos[0].id}/big.jpg`)).status, 404, 'a photo with no month named');
assert.equal(asks, 2, 'which does not look through the album');
assert.equal((await ask(`/${idOf(99, 1)}/small.webp?m=${oldest.m}`)).status, 404, 'a binned photo');
assert.equal((await ask(`/${oldest.id}/small.webp?m=${months[0]}`)).status, 404, 'the wrong month');
console.log(`ok   ${photos.length} months in ${parts} parts, never over ${LIMIT} requests`);
