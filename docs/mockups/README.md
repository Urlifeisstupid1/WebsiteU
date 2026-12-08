# Mockups (not live)

This branch (`mockup/ideas`) holds ideas to look at, never deployed:

- `/status/`, `/posts/` and `/setup/`: three mockup pages (`src/pages/status.astro`, `posts.astro`,
  `setup.astro`), with made-up or placeholder content. Pictures: `mockup-*.png`.
- The "Coming soon" block's art: `videos.svg`, `gallery.svg`, `minecraft.svg`, and bolder
  `gallery2.svg` and `minecraft2.svg`. Pictures: `soon-*.png`.
- A thank-you line on the Credits page for the Evan-Amos console photos.
- `/gallery/`: a photo gallery fed by Immich albums. Placeholder photos. See below.

To see the pages: `pnpm build`, then open `dist/status/index.html` and the others through any
static server (the Worker would show them as work in progress, as they're not in `OPEN`).

## Gallery (saved for later)

The design Coburn settled on (pictures: `gallery-*.png`):

- `/gallery/` (`src/pages/gallery/index.astro`): each album is a glossy square icon showing four of
  its photos, with a photo count bubble in the album's colour and its name on a pill underneath.
  Striped empty slots fill the row. The Mii info bar describes the album being pointed at.
- `/gallery/<album>/` (`src/pages/gallery/[album].astro`): one screen, not two. A glossy bar with
  the album's icon, name, count and a round Slideshow button; then the photos as glossy square
  icons, grouped under month tabs. The Mii info bar stays at the bottom and shows the caption and
  date of the photo being pointed at.
- Full screen: the photo in a white frame on a dark striped screen, a count pill at the top, and
  three buttons: back (left arrow), B Close, next (right arrow). The arrow keys and a swipe step
  through; B or Escape closes. Slideshow moves on every 3 seconds.
- The album list and photos are made up in `src/data/gallery-mock.ts`; the pictures are in
  `public/mockup-gallery/`.

### Plan for the real one

- Immich is reachable from the internet. At build time, a script reads the chosen albums through
  Immich's API, saves web-sized copies with location and camera details stripped, and fills in the
  album list in place of `gallery-mock.ts`. Visitors never reach Immich or see its address.
- Two **Workers Builds** variables in Cloudflare (build variables, not Worker secrets), added by
  Coburn: `IMMICH_URL` and `IMMICH_API_KEY`. The key is a new one with only album read and asset
  view permissions. Never pasted in chat, never in the repo.
- New photos appear when the site rebuilds; a daily rebuild can come later.

### Still to decide

1. Final yes on the design above.
2. Which Immich albums, and the name each gets on the site.
3. Coburn adds the two build variables.
