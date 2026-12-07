# Launch checklist

Everything between the site now (under construction, only some sections open) and opening it fully.
Written 7 December 2026; tick things off or delete them as they're done.

## Decide first (Coburn)

- [ ] **Blog:** `src/content/pages/blog.md` still says "Placeholder: what you write about.", and the
      only post (`src/content/blog/hello-world/`) is a placeholder too. Write a real first post and
      description, or keep the blog shut (it's not in `OPEN` yet).
- [ ] **Timeline:** one entry so far (`src/content/timeline/website-launch/`). Fine for a launch, or add more.
- [ ] **The "Coming soon" block** on the plaza links to `/soon/`, which doesn't exist yet. It's in
      `SHUT`, so it wears the cones and shows the work in progress page, before and after launch,
      until it's given something real (ideas and mockups in `docs/planned-features.md`). Then take
      `/soon/` out of `SHUT`, or give the block its new path.
- [ ] **Project pages still to write:** Minecraft, YouTube, the smart home.
- [ ] **Hidden app:** Music (needs your own playlist). It stays shut after launch too, radio and all,
      until it's taken out of `SHUT` in `src/site.ts` (and `hidden` in `src/data/apps.ts`). The Terminal was removed (7 December 2026).
- [ ] **Xbox 360 project page** is hidden (noindex). Decide whether it opens.

## Opening sections one at a time

For each section, follow "Opening a section" in `AGENTS.md`: add it to `OPEN` in `src/site.ts`, take
its closed lines out of `WIP_TALK` and `WIP_WELCOME`, add two or three `JUST_OPENED` lines for it, and
remove the previous ones.

Shut today: `/blogs/`, `/timeline/`, `/apps/music/`, and the "Coming soon" block.

## Opening the whole site (one change)

1. [ ] `UNDER_CONSTRUCTION = false` in `src/site.ts`.
2. [ ] `"WIP": "false"` in `wrangler.jsonc`.
3. [ ] Remove the private preview, as `AGENTS.md` says ("Opening the whole site"): the preview code
       in `worker/index.js` and `src/pages/wip.astro`.
4. [ ] Delete the `PREVIEW_WORD` and `PREVIEW_KEY` secrets in Cloudflare (Workers & Pages,
       websiteu, Settings, Variables and Secrets).
5. [ ] Clear the cone lines the crowd says about building the site (`WIP_TALK` and `WIP_WELCOME`
       stop being said by themselves once it's open), and write a few "we're open" lines for
       `JUST_OPENED`. Those keep being said after opening, so empty it again when the news is old.
6. [ ] `pnpm check && pnpm build`, `pnpm test:doodles`, `pnpm test:review`, then look round the plaza and every page.

## Found in the dry run (7 December 2026)

The whole opening was tried on a throwaway copy (never pushed): both switches off, the private
preview removed. It builds, every page loads without errors, the plaza works with every block's own
art, and `pnpm test:doodles` passes. These need sorting first:

- [x] **Music went public.** Fixed: `SHUT` now keeps a page shut after opening too. Its page
      shows the work in progress page, it's out of the sitemap, search and `llms.txt`, its plaza
      block keeps the cones, and the radio stays off (tried on an opened copy, 7 December 2026).
- [x] **"Coming soon" block** was a 404 once open. Fixed: `/soon/` is in `SHUT`, so it shows the
      work in progress page, open or not.
- [x] **"We're open" lines never showed.** Fixed: `JUST_OPENED` is said after opening too.
- [ ] **The blog's placeholder post and the timeline go public** with everything else (see Decide first).
- [x] The Xbox 360 page stays hidden until its `hiddenUntil` (25 December 2026), then opens by itself.
- [x] The review and 3DS pages were in the sitemap; fixed (`baae4c9`).

## Plaza Doodles (already live)

- [x] Access app for `/apps/doodles/review`, `ACCESS_TEAM`, `ACCESS_AUD`, `OWNER_EMAIL`.
- [ ] Matrix pings: the bot account and room, `MATRIX_ROOM` in `wrangler.jsonc`, the `MATRIX_TOKEN`
      secret in Cloudflare.

## Docs to refresh

- [x] `docs/how-it-works.md` rewritten to match the site as it is (7 December 2026).
