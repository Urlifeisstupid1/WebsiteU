## Development

When starting the dev server, use background mode:

```
astro dev --background
```

Manage the background server with `astro dev stop`, `astro dev status`, and `astro dev logs`.

## Documentation

Full documentation: https://docs.astro.build

Consult these guides before working on related tasks:

- [Adding pages, dynamic routes, or middleware](https://docs.astro.build/en/guides/routing/)
- [Working with Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Using React, Vue, Svelte, or other framework components](https://docs.astro.build/en/guides/framework-components/)
- [Adding or managing content](https://docs.astro.build/en/guides/content-collections/)
- [Adding styles or using Tailwind](https://docs.astro.build/en/guides/styling/)
- [Supporting multiple languages](https://docs.astro.build/en/guides/internationalization/)

## This project

Read `README.md` first, then `docs/how-it-works.md` for how things work in detail (written for the original site, so check it against the code). Conventions to keep:

- Content lives in `src/content/<collection>/<slug>/index.md` with images beside it. Routes come from `SECTION_PATH` in `src/lib/content.ts`; change a route there and in `src/pages` together.
- Query entries with `getEntries()` from `src/lib/content.ts`, never `getCollection()` directly, so drafts and sort order stay consistent.
- Every page renders through `Base.astro`, usually via `Page.astro` or `Entry.astro`. Pass schema.org nodes from `src/lib/schema.ts` instead of writing JSON-LD inline.
- Site identity and placeholder values live in `src/site.ts`. Do not hardcode names, emails or URLs in templates.
- The site has no analytics. Adding any means saying so on the Privacy page first, with a way to turn them off.
- Hard rule: Never use em dashes (U+2014) or en dashes (U+2013) anywhere in this repo (content, UI copy, metadata, comments, docs, or commit messages). Use standard ASCII hyphens (`-`), commas, colons, parentheses, or separate sentences instead.
- Run `pnpm check && pnpm build && pnpm test:safe` before calling a change done.

## Opening a section

While the site is under construction (`UNDER_CONSTRUCTION` in `src/site.ts`), sections open one at a time by adding their path to `OPEN` in `src/site.ts`. Every time a section opens, also update the plaza's dialogue in `src/data/plaza.ts`:

1. Restore its usual dialogue: it opens by itself once its path is in `OPEN` (its entries become bubbles, and About brings back `WELCOME`). Check the section's own lines still read right now it's open.
2. Take out any line in `WIP_TALK` and `WIP_WELCOME` that names the section or says it's closed (for example "I came for the blog and found a cone" once the blog opens).
3. Add two or three lines about the section being open now to `JUST_OPENED`, keyed by its path. They're said under its block and link to it.
4. Remove the previous opening's lines from `JUST_OPENED`, so only the newest section's are there.
5. Add a Timeline entry for the opening: `src/content/timeline/opened-<section>/index.md`, kind `opened`, dated when it opens, linking to the section (see the other `opened-` entries).

Then run `pnpm check && pnpm build`, and check the plaza's bubbles in a browser.

## Opening the whole site

When the site is done and `UNDER_CONSTRUCTION` (src/site.ts) and `WIP` (wrangler.jsonc) are set to false, remove the owner's private preview completely. It only exists for the construction period, and the owner has asked for it to go:

1. In `worker/index.js`, delete `PREVIEW_COOKIE`, `UNLOCK`, `tokenFor`, `previewing` and `unlock`, and the two places `fetch` uses them (the `/_unlock` route and the `previewing` block).
2. In `src/pages/wip.astro`, delete the `<script>` that listens for the word, the hidden `data-wip-keys` input and the `data-wip-mii` attribute.
3. Tell the owner to delete the `PREVIEW_WORD` and `PREVIEW_KEY` secrets from the Worker in Cloudflare (Workers & Pages, the worker, Settings, Variables and Secrets).
