// Fetches the gallery's photos from Coburn's Immich while the site builds (run by `pnpm build`).
// For each album in src/data/gallery.config.mjs it reads the album by name through Immich's API,
// takes each photo's preview, and saves two web-sized WebP copies in public/gallery/<album>/: one
// for the grid, one for full screen. Saving through sharp drops all the file's details (where it
// was taken, the camera), so only the picture itself goes out. The list of what was saved goes to
// src/data/gallery.json, which the gallery pages read. Both are made fresh on every build and are
// not kept in the repo.
//
// Needs two build variables in Cloudflare (Workers Builds, not Worker secrets): IMMICH_URL, the
// address of the Immich server, and IMMICH_API_KEY, a key that can only read albums and view
// photos. Without them the gallery is simply empty and the build carries on. Visitors never reach
// Immich: everything it gives is copied into the site.
import { mkdir, rm, writeFile } from 'node:fs/promises';
import sharp from 'sharp';
import { ALBUMS } from '../src/data/gallery.config.mjs';

const OUT = 'public/gallery';
const DATA = 'src/data/gallery.json';
const BIG = 1600;
const SMALL = 480;
const AT_ONCE = 4;
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const base = (process.env.IMMICH_URL ?? '').trim().replace(/\/+$/, '');
const key = (process.env.IMMICH_API_KEY ?? '').trim();

await rm(OUT, { recursive: true, force: true });
const save = (albums) => writeFile(DATA, `${JSON.stringify({ albums }, null, 2)}\n`);

if (!base || !key) {
  console.log('gallery: IMMICH_URL and IMMICH_API_KEY are not set, so the gallery is empty this build.');
  await save([]);
  process.exit(0);
}

const api = async (path, as = 'json') => {
  const res = await fetch(`${base}/api${path}`, { headers: { 'x-api-key': key, Accept: as === 'json' ? 'application/json' : '*/*' } });
  if (!res.ok) throw new Error(`Immich answered ${res.status} for ${path.split('?')[0].replace(/[0-9a-f-]{36}/g, '<id>')}`);
  return as === 'json' ? res.json() : Buffer.from(await res.arrayBuffer());
};

/** "30 Nov 2026", from the photo's own local date and time, without moving it between time zones. */
const dateOf = (asset) => {
  const iso = asset.localDateTime ?? asset.exifInfo?.dateTimeOriginal ?? asset.fileCreatedAt ?? '';
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  return m ? { sort: `${m[1]}-${m[2]}-${m[3]}${iso.slice(10, 19)}`, label: `${Number(m[3])} ${MONTHS[Number(m[2]) - 1]} ${m[1]}` } : { sort: '', label: '' };
};

/** Runs `fn` over `items`, a few at a time. */
async function each(items, fn) {
  const queue = [...items.entries()];
  await Promise.all(
    Array.from({ length: Math.min(AT_ONCE, queue.length) }, async () => {
      for (let next = queue.shift(); next; next = queue.shift()) await fn(next[1], next[0]);
    }),
  );
}

let albums = [];
try {
  const all = await api('/albums');
  for (const album of ALBUMS) {
    const want = album.immich.trim().toLowerCase();
    const found = all.find((a) => String(a.albumName ?? '').trim().toLowerCase() === want);
    if (!found) {
      console.log(`gallery: no album called "${album.immich}" in Immich, so "${album.title}" is left out.`);
      continue;
    }
    const full = await api(`/albums/${found.id}`);
    const assets = (full.assets ?? [])
      .filter((a) => a.type === 'IMAGE' && !a.isTrashed && !a.isArchived)
      .map((a) => ({ a, when: dateOf(a) }))
      .sort((x, y) => y.when.sort.localeCompare(x.when.sort));
    await mkdir(`${OUT}/${album.slug}`, { recursive: true });
    const photos = [];
    await each(assets, async ({ a, when }, i) => {
      const preview = await api(`/assets/${a.id}/thumbnail?size=preview`, 'bytes');
      const name = `${String(i + 1).padStart(3, '0')}-${a.id.slice(0, 8)}`;
      // rotate() turns it the right way up from its own orientation; nothing else of the file is kept.
      const big = await sharp(preview).rotate().resize({ width: BIG, height: BIG, fit: 'inside', withoutEnlargement: true }).webp({ quality: 80 }).toBuffer({ resolveWithObject: true });
      const small = await sharp(preview).rotate().resize({ width: SMALL, height: SMALL, fit: 'cover' }).webp({ quality: 72 }).toBuffer();
      await writeFile(`${OUT}/${album.slug}/${name}.webp`, big.data);
      await writeFile(`${OUT}/${album.slug}/${name}-small.webp`, small);
      const caption = (a.exifInfo?.description ?? '').trim();
      photos[i] = {
        src: `/gallery/${album.slug}/${name}.webp`,
        thumb: `/gallery/${album.slug}/${name}-small.webp`,
        w: big.info.width,
        h: big.info.height,
        caption,
        alt: caption || `A photo from ${album.title}${when.label ? `, ${when.label}` : ''}`,
        taken: when.label,
      };
    });
    if (photos.length) albums.push({ ...album, photos: photos.filter(Boolean) });
    console.log(`gallery: "${album.title}", ${photos.length} photo${photos.length === 1 ? '' : 's'}.`);
  }
} catch (err) {
  // An Immich that's down or turns the key away leaves the gallery empty rather than failing the build.
  console.warn(`gallery: couldn't read Immich (${err instanceof Error ? err.message : err}), so the gallery is empty this build.`);
  albums = [];
  await rm(OUT, { recursive: true, force: true });
}
await save(albums);
