// Small copies of the home page lobby's icons (Lobby.astro): the plaza's painted block art
// (public/plaza/icons/) and the icons of things you've built (public/lobby/). The lobby shows them
// at most 26px, so 80px covers a 3x screen at a fraction of the originals' weight. Each also has a
// copy with work in progress tape across it (<slug>-wip.webp), for while its page is shut.
import { readdir } from 'node:fs/promises';
import path from 'node:path';
import type { APIRoute, GetStaticPaths } from 'astro';
import { ICONS } from '../../../lib/tiles';
import { squareArt } from '../../../lib/tape';

const SIZE = 80;
const BUILT = 'public/lobby';

export const getStaticPaths: GetStaticPaths = async () => {
  const from = async (dir: string) =>
    // A folder with nothing in it is not in git, so it may not exist.
    (await readdir(dir).catch(() => [] as string[]))
      .filter((f) => /\.(webp|png)$/.test(f))
      .flatMap((f) => {
        const slug = f.replace(/\.\w+$/, '');
        const file = path.join(dir, f);
        // The cones (wip.webp) bring their own tape.
        return [{ params: { slug }, props: { file, wip: false } }, ...(slug === 'wip' ? [] : [{ params: { slug: `${slug}-wip` }, props: { file, wip: true } }])];
      });
  return [...(await from(ICONS)), ...(await from(BUILT))];
};

export const GET: APIRoute = async ({ props }) => {
  const { file, wip } = props as { file: string; wip: boolean };
  return new Response(await squareArt(file, SIZE, 85, wip), {
    headers: { 'Content-Type': 'image/webp', 'Cache-Control': 'public, max-age=31536000, immutable' },
  });
};
