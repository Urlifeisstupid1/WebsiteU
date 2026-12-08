// Small copies of the plaza's painted block art (public/plaza/icons/), for section tiles: the
// menu, the chat's rail, /apps/. Tiles show at most about 100px, so 192px covers a 2x screen at a
// fraction of the 512px original's weight. The plaza itself keeps the originals. Each also has a
// copy with work in progress tape across it (<slug>-wip.webp), for while its page is shut.
import { readdir } from 'node:fs/promises';
import path from 'node:path';
import type { APIRoute, GetStaticPaths } from 'astro';
import { ICONS } from '../../../lib/tiles';
import { squareArt } from '../../../lib/tape';

const SIZE = 192;

export const getStaticPaths: GetStaticPaths = async () => {
  const files = (await readdir(ICONS)).filter((f) => f.endsWith('.webp'));
  return files.flatMap((f) => {
    const slug = f.replace(/\.webp$/, '');
    const file = path.join(ICONS, f);
    // The cones (wip.webp) bring their own tape.
    return [{ params: { slug }, props: { file, wip: false } }, ...(slug === 'wip' ? [] : [{ params: { slug: `${slug}-wip` }, props: { file, wip: true } }])];
  });
};

export const GET: APIRoute = async ({ props }) => {
  const { file, wip } = props as { file: string; wip: boolean };
  return new Response(await squareArt(file, SIZE, 82, wip), {
    headers: { 'Content-Type': 'image/webp', 'Cache-Control': 'public, max-age=31536000, immutable' },
  });
};
