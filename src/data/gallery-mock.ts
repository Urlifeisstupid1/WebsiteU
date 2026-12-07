// MOCKUP: what the gallery would get from Immich. In the real one, a build step reads the albums
// named here through Immich's API (a read-only key, a Cloudflare secret), saves web-sized copies
// with the location and camera details stripped, and fills in this list. The photos here are
// placeholders drawn for the mockup (and two real ones from the Console Collection).
export interface Photo { src: string; w: number; h: number; caption: string; taken: string }
export interface Album { slug: string; title: string; blurb: string; accent: string; photos: Photo[] }

const p = (src: string, w: number, h: number, caption: string, taken: string): Photo => ({ src: `/mockup-gallery/${src}.webp`, w, h, caption, taken });

export const ALBUMS: Album[] = [
  {
    slug: 'game-photography',
    title: 'Game photography',
    blurb: 'Photo mode, screenshots and the odd lucky moment, from whatever I am playing.',
    accent: '#7c5cff',
    photos: [
      p('game-1', 1600, 900, 'Minecraft: the survival world at noon', '30 Nov 2026'),
      p('game-2', 1600, 900, 'Placeholder game: a synthwave sunset', '28 Nov 2026'),
      p('game-3', 1000, 1400, 'Minecraft: night on the ridge', '21 Nov 2026'),
      p('game-4', 1600, 900, 'Placeholder game: a city at dusk', '14 Nov 2026'),
      p('game-5', 1200, 1200, 'Minecraft: the first base', '2 Nov 2026'),
      p('game-6', 1000, 1400, 'Placeholder game: the grid', '25 Oct 2026'),
      p('game-7', 1600, 1000, 'Minecraft: the modded server after dark', '19 Oct 2026'),
      p('game-8', 1600, 900, 'Placeholder game: the lake', '3 Oct 2026'),
    ],
  },
  {
    slug: 'irl-photography',
    title: 'IRL photography',
    blurb: 'Out and about, with my phone or a camera.',
    accent: '#ff8a3d',
    photos: [
      p('irl-1', 1500, 1000, 'Placeholder: hills at sunset', '29 Nov 2026'),
      p('irl-2', 1000, 1500, 'Placeholder: mountains', '16 Nov 2026'),
      p('irl-3', 1600, 900, 'Placeholder: the sea, late', '8 Nov 2026'),
      p('irl-4', 1200, 1200, 'Placeholder: a field in summer', '20 Aug 2026'),
      p('irl-5', 1500, 1000, 'Placeholder: city lights', '12 Aug 2026'),
      p('irl-6', 1000, 1400, 'Placeholder: moonrise', '30 Jul 2026'),
      p('irl-8', 1600, 1000, 'Placeholder: misty hills', '4 Jul 2026'),
    ],
  },
  {
    slug: 'consoles-and-setup',
    title: 'Consoles and setup',
    blurb: 'The collection, the desk and things on the bench.',
    accent: '#2fb2e6',
    photos: [
      p('consoles', 1600, 900, 'The collection, all together', '7 Dec 2026'),
      p('own-3ds', 1400, 1264, 'The black New 3DS', '7 Dec 2026'),
      p('irl-7', 1500, 1000, 'Placeholder: the desk', '1 Dec 2026'),
    ],
  },
];
