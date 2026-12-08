// The gallery's albums (src/pages/gallery/), in order: each is an album in Coburn's Immich, by its
// name there (capital letters don't matter), and how it shows on the site. scripts/gallery.mjs reads this while the site
// builds, fetches each album's photos and saves web-sized copies; an album Immich doesn't have, or
// with no photos, is left out. Add an album here and in Immich with the same name to show it.

/** @type {{ immich: string, slug: string, title: string, blurb: string, accent: string }[]} */
export const ALBUMS = [
  {
    immich: 'Website games',
    slug: 'game-photography',
    title: 'Game photography',
    blurb: 'Photo mode, screenshots and the odd lucky moment, from whatever I am playing.',
    accent: '#7c5cff',
  },
  {
    immich: 'Website IRL',
    slug: 'irl-photography',
    title: 'IRL photography',
    blurb: 'Out and about, with my phone or a camera.',
    accent: '#ff8a3d',
  },
];
