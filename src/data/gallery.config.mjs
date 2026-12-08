// The gallery's albums (src/pages/gallery/), in order: each is a shared album in Coburn's Immich and
// how it shows on the site. The Worker (worker/gallery.js) reads each album through its share link,
// whose key is a secret on the Worker named in `share` (set in Cloudflare, never in this repo), and
// hands the photos to the page as it loads. To add an album: share it in Immich (Show metadata and
// Allow download both off), add it here, and set its key as the secret named here.

/** @type {{ slug: string, share: string, title: string, blurb: string, accent: string }[]} */
export const ALBUMS = [
  {
    slug: 'game-photography',
    share: 'IMMICH_SHARE_GAMES',
    title: 'Game photography',
    blurb: 'Photo mode, screenshots and the odd lucky moment, from whatever I am playing.',
    accent: '#7c5cff',
  },
  {
    slug: 'irl-photography',
    share: 'IMMICH_SHARE_IRL',
    title: 'IRL photography',
    blurb: 'Out and about, with my phone or a camera.',
    accent: '#ff8a3d',
  },
];
