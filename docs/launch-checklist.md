# Launch checklist

Everything between the site now (under construction, only some sections open) and opening it fully.
Written 7 December 2026; tick things off or delete them as they're done.

## Decide first (Coburn)

- [ ] **Blog:** `src/content/pages/blog.md` still says "Placeholder: what you write about.", and the
      only post (`src/content/blog/hello-world/`) is a placeholder too. Write a real first post and
      description, or keep the blog shut (it's not in `OPEN` yet).
- [ ] **Timeline:** one entry so far (`src/content/timeline/website-launch/`). Fine for a launch, or add more.
- [ ] **The "Coming soon" block** on the plaza links to `/soon/`, which doesn't exist. While the site is
      under construction that shows the work in progress page, so nothing looks broken. At launch it
      would show the 404 page. Give it something real (Videos, a Gallery, the Minecraft servers were
      the ideas, see `docs/planned-features.md`), or point it somewhere.
- [ ] **Project pages still to write:** Minecraft, YouTube, the smart home.
- [ ] **Hidden apps:** Music (needs your own playlist) and Terminal (needs your own notes). They stay
      hidden after launch unless they're ready (`hidden` in `src/data/apps.ts`, `SHUT` in `src/site.ts`).
- [ ] **Xbox 360 project page** is hidden (noindex). Decide whether it opens.

## Opening sections one at a time

For each section, follow "Opening a section" in `AGENTS.md`: add it to `OPEN` in `src/site.ts`, take
its closed lines out of `WIP_TALK` and `WIP_WELCOME`, add two or three `JUST_OPENED` lines for it, and
remove the previous ones.

Shut today: `/blogs/`, `/timeline/`, `/apps/music/`, `/apps/terminal/`, and the "Coming soon" block.

## Opening the whole site (one change)

1. [ ] `UNDER_CONSTRUCTION = false` in `src/site.ts`.
2. [ ] `"WIP": "false"` in `wrangler.jsonc`.
3. [ ] Remove the private preview, as `AGENTS.md` says ("Opening the whole site"): the preview code
       in `worker/index.js` and `src/pages/wip.astro`.
4. [ ] Delete the `PREVIEW_WORD` and `PREVIEW_KEY` secrets in Cloudflare (Workers & Pages,
       websiteu, Settings, Variables and Secrets).
5. [ ] Clear `WIP_TALK`, `WIP_WELCOME` and the cone lines the crowd says about building the site,
       and write a few "we're open" lines for `JUST_OPENED`.
6. [ ] `pnpm check && pnpm build`, `pnpm test:doodles`, then look round the plaza and every page.

## Found in the dry run (7 December 2026)

The whole opening was tried on a throwaway copy (never pushed): both switches off, the private
preview removed. It builds, every page loads without errors, the plaza works with every block's own
art, and `pnpm test:doodles` passes. These need sorting first:

- [ ] **Music and Terminal go public.** `SHUT` only works while under construction, so once open,
      their pages load for anyone, they're in the sitemap, the plaza shows the **Music block**, and
      the music player's "Open Music" link leads there. Either get them ready, or make `SHUT` (or
      `hidden` in `src/data/apps.ts`) keep them shut after opening too.
- [ ] **"Coming soon" block:** still on the plaza, and `/soon/` is a 404 once open (see above).
- [ ] **"We're open" lines never show.** `JUST_OPENED` (and `WIP_TALK`, `WIP_WELCOME`) are only read
      while under construction (`src/lib/plaza.ts`), so step 5 above needs a small code change too,
      or "we're open" lines go in `CHATTER` instead.
- [ ] **The blog's placeholder post and the timeline go public** with everything else (see Decide first).
- [x] The Xbox 360 page stays hidden until its `hiddenUntil` (25 December 2026), then opens by itself.
- [x] The review and 3DS pages were in the sitemap; fixed (`baae4c9`).

## Plaza Doodles (already live)

- [x] Access app for `/apps/doodles/review`, `ACCESS_TEAM`, `ACCESS_AUD`, `OWNER_EMAIL`.
- [ ] Matrix pings: the bot account and room, `MATRIX_ROOM` in `wrangler.jsonc`, the `MATRIX_TOKEN`
      secret in Cloudflare.

## Docs to refresh

- [x] `docs/how-it-works.md` rewritten to match the site as it is (7 December 2026).
