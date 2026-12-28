# How it works

An internal map of the site as it is now, for whoever works on it next. The [README](../README.md)
and `AGENTS.md` have the rules for working on it. Each part below names the files that hold it, so
check there when something here looks out of date.

## Hosting and the Worker

- **Cloudflare Workers.** `pnpm build` (Astro) writes the static site into `dist/`. Cloudflare's Git
  integration deploys every push to `main` with `npx wrangler deploy`. `wrangler.jsonc` holds the
  settings, and the Worker serves `dist/` as its assets (the `ASSETS` binding).
- **`worker/index.js` runs first for every request** but the always public files listed in
  `run_worker_first` (`wrangler.jsonc`), which skip it so they don't use up its daily requests. It sends Plaza Doodles'
  addresses to `worker/doodles.js` and serves everything else from the built files.
- **Under construction.** While `WIP` is `"true"` in `wrangler.jsonc` (and `UNDER_CONSTRUCTION` is
  `true` in `src/site.ts`), only the plaza, `/wip/` and `/player/` are open, plus the sections in
  `OPEN` (`src/site.ts`, served as `/open.json`) minus the pages in `SHUT`. Any other page answers
  with the `/wip/` page. The files the plaza needs to run (`FILES` in `worker/index.js`) still load.
  An address that was never a page gets the 404 page.
- **Kept shut.** A page in `SHUT` (`src/site.ts`) stays shut whether the site is under construction
  or open: the Worker answers it with the `/wip/` page, even if it has no page of its own yet,
  and the plaza, lobby, sitemap and search treat it as closed. Music's radio is off while
  Music is shut.
- **The private preview.** `worker/index.js` and `src/pages/wip.astro` also hold a private preview
  of the whole site, unlocked with the `PREVIEW_WORD` and `PREVIEW_KEY` secrets. It comes out when
  the site opens (`AGENTS.md`, "Opening the whole site", and `docs/launch-checklist.md`).
- **Settings and secrets.** Plain settings live in `wrangler.jsonc` `vars`, since each deploy
  replaces the dashboard's plain text ones with these. Secrets (`OWNER_EMAIL`, the
  preview ones, the gallery's `IMMICH_SHARE_GAMES` and `IMMICH_SHARE_IRL`) are set in the Cloudflare
  dashboard and never in the repo.
- **The gallery.** Its photos aren't part of the build. Each gallery page asks the Worker
  (`worker/gallery.js`, under `/api/gallery/`) for an album's photos as it loads, showing skeletons
  until they come, and the Worker reads them from Immich through the album's share link. It passes
  on only the photos in those albums, as Immich's screen sized copies (no metadata, so no location),
  and only once `/gallery/` is open (or to the private preview). The albums are listed in
  `src/data/gallery.config.mjs`.
- **Going back.** `docs/rollback.md` has the ways to put an earlier build back.

## The plaza (home page)

The home page is a live 3D Miiverse style plaza (three.js), in `src/components/plaza/`.
`Plaza.astro` is the page part and `main.ts` runs it: the opening, the camera, the blocks, the
sound, and waking up and sleeping as you come and go.

- **Blocks** (`cubes.ts`, `CUBES` in `src/data/plaza.ts`): the site's sections as cubes round the
  plaza. Clicking one zooms into it and opens its page. Coming back pulls the camera out of the block
  you went in through (`stepOut` in `main.ts`). It picks the cube whose address is the longest match
  for the page, and app pages with no cube of their own come out of the Apps block. The pull back
  runs on its own clock (`stepRun`), so a slow frame can't make it jump.
- **The crowd** (`crowd.ts`, `heads.ts`, `headgear.ts`): the Miis in `src/data/miis/` (92 of them),
  with your own Mii (`ME`) and the `HERO` ones up front. `CROWD` sets how many on desktop and phone.
- **Throwing and shaking** (`toss.ts`, `motion.ts`, `SHAKING`): pick a Mii up and throw it. It is a
  rigid body that bounces, slides and knocks into others. Shaking the plaza makes the crowd react.
- **Speech bubbles** (`bubbles.ts`, `rotation.ts`): now and then a Mii says something, and the bubble
  links where it's about. Your Mii opens with a greeting. The lines come from `src/data/plaza.ts`:
  `CHATTER`, `SECTION_TALK`, `WIP_TALK` (said half as often), `WIP_WELCOME` and `JUST_OPENED`, plus
  the site's entries. Each kind gets an equal share of turns.
- **Slow machines** (`governor.ts`): drops the resolution, or thins the crowd, when the frame rate
  stays low. `pnpm test:governor` checks it. **Shaking a phone** (`shake.ts`) throws everyone, as X does.
- **Picture bubbles** come from Plaza Doodles (below). `main.ts` fetches the approved ones from
  `/api/doodles` on load and every 5 minutes. Each shows the drawing, the Plaza Doodles name and
  icon, links to `/apps/doodles/`, and the Mii saying it wears the feeling it was sent with. The
  first picture comes within the first 10 bubbles, then one about every 60 seconds (`PICTURE_WITHIN`,
  `PICTURE_EVERY` and `PICTURE_EARLY` in `bubbles.ts`).
- **Sound** (`audio.ts`, `beat.ts`, `voices.ts`, `boombox.ts`): the plaza music (`PLAZA_MUSIC`), the
  crowd's voices and the boombox DJ (`DJ`). The volumes and the rest of the gear's
  settings (`Settings.astro`) are remembered (`src/scripts/settings.ts`).
- **The lobby** (`Lobby.astro`): plain links to the sections beside your floating Mii while the
  plaza loads, for anyone who would rather not play.
- **Night** (`setNight` in `floor.ts`): dark mode dims the floor, haze and fog over about half a
  second.

## Every other page

Every page but the plaza is shown on a TV (`src/components/ui/Frame.astro`): a white casing round a
pale screen with one column of text down the middle.

- **Buttons:** top left goes back to the plaza, top right opens the menu of sections (`NAV` in
  `src/site.ts`, `src/scripts/menu.ts`). The footer links the rest (`FOOTER_NAV`).
- **Moving between pages** (`src/scripts/motion.ts`): Astro's router swaps pages in place, so the
  plaza and the music keep running. On the TV a page change is a fade. An app fills the screen.
- **Layouts** (`src/layouts/`): `Base.astro` for every page's head and tags, `Entry.astro` for a
  post, project or timeline entry, `Page.astro` for a standalone page.
- **Light and dark:** light is the default. The switch is `ThemeToggle.astro` and
  `src/scripts/theme.ts`, and colours that change are `light-dark()` pairs on the tokens in
  `src/styles/global.css`.
- **Icons** are [Hugeicons](https://hugeicons.com), drawn at build time by `HugeIcon.astro`. Link
  buttons are `MenuButton.astro`, with the badge picked from the address by `src/lib/links.ts`
  (platform marks from `src/lib/platforms.ts`, saved site icons from `pnpm favicons`).
- **A blog post's photos** come in several sizes, for the browser to take the one that fits (`src/lib/fitting-photos.ts`).
- **Links out of the site** open in a new tab with a small arrow (`src/lib/external-links.ts`,
  `src/lib/external.ts`).
- **Quick search** (`src/components/search/`, `/search.json`): Ctrl or Cmd K on any page. It knows each page's title and
  summary, and every word in the console tools, ranked in that order. While the site is under
  construction it lists only what is open.

## Content

Every entry is a folder with an `index.md` and its pictures. The folder name is the address.

| Section | Folder | Address |
| --- | --- | --- |
| Blog | `src/content/blog/<slug>/` | `/blogs/<slug>/` |
| Projects | `src/content/projects/<slug>/` | `/projects/<slug>/` |
| Timeline | `src/content/timeline/<slug>/` | `/timeline/<slug>/` |

- The fields are defined in `src/content.config.ts`, and the build fails if a required one is
  missing. `draft: true` shows an entry in `pnpm dev` only.
- Without a `cover`, a share card is drawn at build time by `src/lib/og.ts` (`/og/<section>/<slug>.jpg`).
- Standalone pages (About, Contact, Privacy, Credits, Welcome) and every section's intro are Markdown
  in `src/content/pages/`, named after the page.
- **The CV** (`/cv/`) is drawn from `src/data/resume.ts`, with the PDF at `public/cv.pdf`.
- **Name, socials, nav and settings** live in `src/site.ts`.

## Apps

The apps are in `src/data/apps.ts`. One with `hidden: true` stays off the Apps page and the plaza,
and its page is in `SHUT` in `src/site.ts`, which keeps it shut after the site opens too. `/apps/` shows them as the Wii's channel menu
(`ChannelGrid.astro`).

- **Mii Studio** (`/mii/`, `src/components/mii/`). It loads a Mii from a QR code picture or a code,
  shows it in 3D, and makes its QR code card. The picker lists the plaza's Miis in the groups in
  `src/data/mii-groups.ts`, and a Mii missing from every group shows under "Everyone else". The Mii
  drawing is the FFL library in WebAssembly (`public/ffl/`), loaded by `kit.ts`. Its parts file leaves out the
  hair for under a hat (`FFLModelFlag.HAT`), and the bodies their animations: neither is used here. `data.ts` reads and
  writes Mii data and `qr.ts` the QR codes.
- **Plaza Doodles** (`/apps/doodles/`). See the next section.
- **Mii Photo Booth** (`/booth/`, `src/components/booth/booth.ts`) and **Buyer's Check** (`/checker/`,
  `src/data/checks.ts`): one page each, everything done in the browser. They share the `.tool` styles
  in `src/styles/global.css`. The Mii Studio's Use in Photo Booth sends its Mii over after the `#` in the
  address, which browsers never send to the site.
- **Which Model Is It?** (`/which/`, `src/pages/which.astro`): questions that narrow down a console's
  revision, from the data in `src/data/models.ts`; the answers are kept in the address. The Switch
  serial check (`src/lib/switch-serial.ts`) stays on the page. `pnpm test:models` checks both.
- **Right Card** (`/cards/`, `src/data/cards.ts`): which memory card or USB drive each console takes and how
  to format it. Every console is in the page; the script shows the one picked, kept in the
  address.
- **Lost Parts** (`/parts/`, `src/data/parts.ts`): what a loose charger, lead, controller or memory card
  is, from the number on it, or else from the maker's prefix. The whole list is in the page and the script
  narrows it. It identifies only: no volts or amps, and nothing about what is safe to plug into what.
  `pnpm test:parts` checks the numbers and the matching.
- **What's Wrong?** (`/wrong/`, `src/data/faults.ts`): what a console's light, beep or error code means,
  what to try first and whether it is worth repairing. The whole list is in the page and the script shows
  the console and sign picked (kept in the address) or the code typed. Keep to what a maker's support page
  or two repair sources say; where only one does, say that people report it. `pnpm test:faults` checks the entries and the matching.
- **Shelf Care** (`/care/`, `src/data/care.ts`) and **Clean Slate** (`/wipe/`, `src/data/wipe.ts`): what to do
  before a console is stored, and before it's sold. Both are drawn by `src/components/ConsoleAdvice.astro`, with
  the same row of consoles as Right Card (`src/scripts/pick-card.ts`), also kept in the address.
  The same rule on sources as What's Wrong?. The links at the foot of every console tool
  (`src/components/MoreTools.astro`) take the console along in the address (`src/lib/console-key.ts`; `pnpm test:consoles`),
  and leave out the tools that have nothing on it.
- **Skeletons:** until its script is ready, a console tool shows its own first screen painted grey
  (`.tool[data-loading]` in `src/styles/global.css`, `Loading.astro`). If the script never comes, the whole
  list shows after 8 seconds.
- **Photo Mode** (`/photo/`, `src/pages/photo.astro`, `src/components/plaza/photo.ts`): the plaza itself
  with a camera to fly. `Base.astro`'s `photo` leaves the router out, so it always loads afresh and never
  shares the home page's plaza. `main.ts` takes its view from it, and passes no time to the crowd while
  it is frozen. Close to the lens a Mii's face is redrawn sharper (`sharpen` in `crowd.ts`), and Smile has
  everyone look at it. `pnpm test:photo` checks it.
- **Music** (`/apps/music/`, hidden): an iTunes style radio with Cover Flow that keeps playing across
  pages (`src/components/music/`, `src/scripts/music/`, `src/data/music*.json`). It waits for a
  playlist of Coburn's own.

## Plaza Doodles

People draw a picture and send it. Nothing shows anywhere until Coburn approves it, and then it
turns up as a picture bubble on the plaza.

- **Drawing** (`src/components/doodles/Draw.astro`, `draw.ts`): 320 by 120 pixels, each black or
  white, with three pens and three erasers as on the Wii U. The sender picks a feeling (normal,
  happy, like, surprised, frustrated, puzzled). A random Mii shows it off before it's sent; the Mii isn't saved.
- **The 3DS page** (`src/pages/apps/doodles/3ds.astro`): the same drawing screen for the 3DS
  browser. It stands alone in plain ES5 with no site scripts or styles, since that browser is old.
- **The Worker** (`worker/doodles.js`), on the `doodles` D1 database (`DB` in `wrangler.jsonc`, its
  tables made on first use):
  - `POST /api/doodles` sends one. It checks the drawing and the feeling, turns away other
    sites, allows 3 an hour and 10 a day per visitor, and holds at most 50 waiting at once. Visitors
    are told apart by a scrambled code of their IP (for IPv6, its /64) that changes daily and is
    deleted after its hour or day.
  - `GET /api/doodles` lists the approved ones, and `/api/doodles/<id>.png` is an approved one's
    picture. Waiting ones can't be seen.
  - Rejected drawings are deleted after 7 days.
- **The Nando's doodle** (`worker/seed.js`) is put in as approved the first time the database is set
  up. Once taken down it doesn't come back.
- **Review** (`/apps/doodles/review/`, `src/pages/apps/doodles/review.astro`; `/review` leads there):
  the waiting drawings with Approve and Reject, and the approved ones with Take down. A and R act on
  the first waiting one. Only Coburn gets in: Cloudflare Access guards the page, and the Worker checks
  the Access sign in itself (`ACCESS_TEAM`, `ACCESS_AUD`, and the `OWNER_EMAIL` secret) before any
  review action. The Doodles page shows a Review button, with the count waiting, only to Coburn.
- **Privacy:** the Privacy page's Plaza Doodles section says what's kept and for how long. Keep it in
  step with `worker/doodles.js`.

## Miis suggested for the plaza

Visitors can suggest a Mii of their own for the plaza crowd. Nothing shows until Coburn approves it.

- **The Mii Studio:** **Suggest for the plaza** opens a dialog for a Mii you loaded, scanned or made
  (not one that looks like a plaza Mii).
- **Only the look is sent:** `lookOnly` (`src/components/mii/data.ts`) builds a new Mii from the look's
  fields alone, checking each against the limits FFL checks, so the names, birthday, console ID, Mii ID
  (with its time and console address), flags and unused bits are blank. The page does this before
  sending, and the Worker does it again on what arrives.
- **The Worker** (`worker/miis.js`): `POST /api/miis` sends one and `GET /api/miis` lists the newest 100
  approved codes, kept a minute. It shares Plaza Doodles' database (table `miis`), queue of 50, limits
  (counted apart), Origin check, clean-up (any send clears both tables) and owner's sign in. A look already waiting or approved is
  refused.
- **Review:** the doodle review page's two Miis tabs, each Mii drawn in 3D with its face close up, and "Same as <name>" when it looks
  like a plaza Mii. A Mii can't be approved until its pictures are on screen. The review API is under
  `/apps/doodles/review/api/miis/`, so the same Cloudflare Access rule covers it.
- **The plaza** (`suggestedMiis` in `main.ts`) fetches the list as it loads, waiting half a second at most,
  and adds at most 20 of them, at random, to the crowd's pool as nameless strangers (never in the middle
  group). `pnpm test:miis-sent` checks all this.

## Share previews and agents

- **Share cards** (`src/lib/og.ts`): every page has a title, description, picture and alt text.
  `pnpm og:capture` (`scripts/og-capture.mjs`) records the plaza backdrop the cards are drawn on
  while `pnpm dev` runs. It can also record a looping clip (`public/media/plaza-preview.mp4`), which
  the home page uses as `og:video` only when the file is there. It isn't at the moment.
- **The X player:** `/x/` carries a player card, so X plays the live plaza (`/player/`) in the post.
  Anyone who opens `/x/` goes on to the home page.
- **Markdown copies** (`src/lib/twins.ts`, `pages/[...twin].md.ts`): every page to read has a
  Markdown copy at its address with `.md`, named in a `<link rel="alternate">`. While the site is
  under construction the Worker keeps the copies of shut pages away.
- `robots.txt`, `/llms.txt` and `/sitemap.xml` are built from the same lists.

## Analytics

None, and the Privacy page says so. The PostHog setup from the site this one was built from has been
removed. If analytics ever come back, the Privacy page has to say so first, with a way to turn them
off.

## Announcements

One short line with a link, shown once to each visitor: on the plaza your Mii says it as the greeting,
and on any other page (or when the plaza can't run) a card rises into the corner. It's remembered in
`localStorage` (`announcement_seen`) the moment it shows.

- **Publishing one:** make a folder in `src/content/announcements/` (its name is the id; copy
  `example/`), fill in `text` (120 characters at most), `url`, `date`, and optionally `icon` and
  `until` (30 days after `date` by default), then push. Only the newest live one shows, and the site
  is static, so dates take effect at the next deploy. To show something again, use a new folder.
- **Files:** `src/lib/announcement.ts` (the shape and when one is live),
  `src/lib/announcement-entries.ts` (picks the newest at build time), `src/scripts/announcement.ts`
  (when it shows, and the plaza greeting), `src/components/announcement/Card.astro` (the card), and
  `/announcement.json`, which serves it to anything else that wants it.

## Since your last visit

`src/lib/updates.ts`, `src/scripts/updates/` and `/updates.json`: badges and New tags on what was
added since the last visit, and your Mii's greeting says what's new. It runs under construction too,
and the list names only pages that are open (`isOpen` in `src/site.ts`), so a section's pages count as
new once it opens. A first visit takes everything as seen. The Privacy page says what it keeps.

## Tests and checks

- `pnpm check && pnpm build` before every change. `AGENTS.md` has the rest of the rules.
- `pnpm test:safe` (`scripts/test-safe.mjs`): after `pnpm build`, it looks for what must never be
  published (long dashes, a mobile number, a personal email, an IP address, where a photo was taken)
  and for dead links and pictures without alt text. It takes under a second.
- `pnpm test:doodles` (`scripts/test-doodles.mjs`): after `pnpm build`, it starts the site on a fresh
  local database and checks Plaza Doodles' sending, limits, hiding and review lock.
- `pnpm test:review` (`scripts/test-review.mjs`): after `pnpm build`, it opens the doodle review page
  in a browser against a stand-in review API and checks its buttons: approving and
  rejecting one or several, Undo (and the Z key), and that actions reach the server only once the
  Undo runs out, or at once when something else is done or the page is left.
- `pnpm test:gallery` (`scripts/test-gallery.mjs`): checks the gallery's Worker on a made-up album of
  100 months: every photo comes, on the right day, within Cloudflare's 50 requests.
- `pnpm test:shut` (`scripts/test-shut.mjs`): after `pnpm build`, checks the Worker on a made-up site:
  what's open, what's shut, and that only the word opens the owner's preview. Then it checks that the
  built `/updates.json` names nothing shut.
- `pnpm test:radio` (`scripts/test-radio.mjs`): checks the Music app's radio against a made-up YouTube:
  pausing, broken videos, the end of the mix and a slow connection.
- `pnpm test:nearest` (`scripts/test-nearest.mjs`): checks what the 404 page suggests (`src/lib/nearest.ts`).
- `pnpm test:rotation` (`scripts/test-rotation.mjs`): checks that the plaza's bubbles say everything of a kind before any of it again.
- `pnpm test:crowd` (`scripts/test-crowd.mjs`): checks that a Mii leaving the plaza keeps running, legs and all, until it's gone.
- `pnpm test:governor` (`scripts/test-governor.mjs`): checks when the plaza turns its quality down and up, on made-up frame rates.
- `pnpm test:models`, `test:consoles`, `test:loop`, `test:parts` and `test:faults`: the console tools' data and
  matching, and the looping row of consoles (see Apps).
- `pnpm test:miis-sent` (`scripts/test-miis-sent.mjs`): after `pnpm build`, checks what's kept of a
  suggested Mii and `worker/miis.js`, as `test:doodles` does.
- `pnpm test:suggest` (`scripts/test-suggest.mjs`): after `pnpm build`, opens the Mii Studio's Suggest
  dialog and the plaza in a browser against a made-up `/api/miis`: good, empty, rubbish and slow.
- `pnpm test:pages` (`scripts/test-pages.mjs`): after `pnpm build`, it uses the pages in a browser as
  a visitor would: Plaza Doodles' popups, closing things with B and Escape, the 404 page, the search,
  the Mii Studio, and the plaza after the graphics card drops it.
- `pnpm test:checker` (`scripts/test-checker.mjs`): after `pnpm build`, it checks in a browser the
  Buyer's Check's message for the seller: what is copied or shared, a refused clipboard, all ticked.
- `pnpm test:settings` (`scripts/test-settings.mjs`): after `pnpm build`, it goes through the plaza's
  settings in a browser: each does what it says, and is still picked after a reload.
- `pnpm test:photo` (`scripts/test-photo.mjs`): after `pnpm build`, it checks Photo Mode's camera, freezing
  and photos in a browser.
- GitHub runs all of these on every push (`.github/workflows/check.yml`).
- `pnpm test:miis` (`scripts/test-miis.mjs`): with the site running locally, it loads every plaza Mii
  in the Mii Studio and checks its QR code reads back as the same Mii.

## Structure

```
worker/            the Cloudflare Worker: index.js (pages, under construction), doodles.js, miis.js, gallery.js, seed.js
wrangler.jsonc     Cloudflare settings: assets, the D1 database, vars
src/site.ts        name, socials, nav, OPEN and SHUT, settings
src/pages/         the routes (apps/, projects/, blogs/, timeline/, mii, cv, wip, x, player...)
src/layouts/       Base, Entry, Page
src/components/    plaza/, mii/, doodles/, music/, search/, ui/, announcement/
src/content/       blog, projects, timeline, pages, announcements
src/data/          apps, plaza (the plaza's words and settings), miis/, mii-groups, resume, music
src/lib/           content, links, og cards, search, twins, updates
src/scripts/       menu, motion, theme, settings, sfx, music, updates
src/styles/        global.css
public/            ffl/ (Mii drawing), plaza/, fonts/, cv.pdf, icons
scripts/           og-capture, favicons, music tools, the tests (test-*)
docs/              this file, planned-features, launch-checklist, rollback
```
