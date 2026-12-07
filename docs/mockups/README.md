# Mockups (not live)

This branch (`mockup/ideas`) holds ideas to look at, never deployed:

- `/status/`, `/posts/` and `/setup/`: three mockup pages (`src/pages/status.astro`, `posts.astro`,
  `setup.astro`), with made-up or placeholder content. Pictures: `mockup-*.png`.
- The "Coming soon" block's art: `videos.svg`, `gallery.svg`, `minecraft.svg`, and bolder
  `gallery2.svg` and `minecraft2.svg`. Pictures: `soon-*.png`.
- A thank-you line on the Credits page for the Evan-Amos console photos.

To see the pages: `pnpm build`, then open `dist/status/index.html` and the others through any
static server (the Worker would show them as work in progress, as they're not in `OPEN`).
