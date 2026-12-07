# Overnight, 7 December 2026

Strict mode: only changes nobody visiting can see went live, one per commit. Anything that changes
how the site looks is in "Waiting for you" below, with before and after pictures, and nothing of it
is live. To undo anything, see `docs/rollback.md` (the last build before tonight is `c4dc2a6`).

## Done and live (8 commits, plus this report)

| Commit | What | Visible? |
|---|---|---|
| `f01d9a6` | **Rollback note** (`docs/rollback.md`): the build to go back to and three ways to do it. | No |
| `79297e4` | **Tidy:** stale "posting comes next" comments on Plaza Doodles, an unused variable in the plaza, and `docs/planned-features.md` now marks Plaza Doodles as built. | No |
| `00988b5` | **3DS drawing fixes:** see below. | No (smoother on a real 3DS) |
| `fc187e4` | **3DS page share preview:** it had no title, description or image for when the link is shared; now it has the Doodles ones. | Only in shared links |
| `9db3fea` | **Images:** the 10 PNGs (icons, the 3DS feeling faces) recompressed losslessly, 72 KB smaller in total. Every pixel was checked identical before and after. | No |
| `e744a96` | **Plaza Doodles tests:** `pnpm test:doodles` (see below). | No |
| `6bc14fa` | **Launch checklist** (`docs/launch-checklist.md`): everything between now and opening. | No |
| `d565f33` | **Mii Studio test:** `pnpm test:miis` (see below). | No |

Every commit passed `pnpm check` and `pnpm build`, and Cloudflare deploys each one.

### 3DS drawing fixes (`00988b5`)

- **Lag:** the lag fix from before wasn't fully working. A leftover line still measured the canvas
  on every stylus move. Now it measures once a stroke, as intended, so drawing on a real 3DS should
  keep up with the stylus better.
- **Sends shown as failed:** a drawing that sent fine could have shown as "did not send" if the 3DS
  browser couldn't read the reply. Now any reply that says it worked counts.
- **Old browser check:** the page's script is plain ES5 throughout, the kind the 3DS browser runs, and
  uses only old, safe browser features. Drawing and sending were tested end to end: a drawing sent
  from the 3DS page arrived with its feeling.

### `pnpm test:doodles` (`e744a96`)

It starts the site on a fresh, empty local database (nothing real is touched) and runs 21 checks,
all passing:

- **The board:** it starts with the Nando's doodle, and its picture loads.
- **Sending:** a drawing sends. These are turned away: a blank drawing, junk, an unknown feeling, a
  broken Mii, and a send from another website.
- **Limits:** the 4th send within an hour is told to wait.
- **Waiting drawings:** they stay off the board, and their pictures can't be opened.
- **Review lock:** the review lists, pictures and buttons are shut without your sign in, including
  against a made-up sign in.
- **`/review`:** it leads to the review page.
- **Approving:** an approved drawing shows on the board, with its picture.
- **Nando's seed:** once taken down, Nando's doesn't come back, even after a restart.

It can't test your actual Cloudflare sign in, because only Cloudflare can sign one.

### `pnpm test:miis` (`d565f33`)

- **What it checks:** each of the plaza's 92 Miis in the Mii Studio. It picks the Mii, checks for
  errors, makes its QR code, then loads that QR code back in and checks it's exactly the same Mii.
- **Result:** 92 of 92 passed.
- **Running it:** it takes a while, so it needs the site running locally first (the script says how).

## Checked, nothing to fix

- **Links:** every internal link and image on all 29 built pages points somewhere real. The one
  exception is in the launch checklist: the plaza's "Coming soon" block links to `/soon/`, which
  doesn't exist. While the site is under construction that shows the work in progress page, so it's
  fine for now.
- **Share previews:** every public page has a title, description, preview image and card type, and
  all the preview images exist. Only the 3DS page was missing them (fixed above).
- **Search:** all 15 open pages are in the lobby search. The Xbox project page stays out because it's hidden.
- **Personal details:** the repo and the built site were searched for:
  - your phone number and personal email
  - AnyDesk
  - IP addresses, ports and local paths
  - passwords and serials
  - Claude credit on the write-ups
  - Ankush on project pages

  None of yours were found. The only matches were inside third-party libraries (a library author's
  own email, the Linux emulator's default network settings), plus the fair attribution to Ankush on
  the Credits page.
- **Spelling:** the text of every page and all the plaza's dialogue was spell checked. No typos
  turned up, only British spellings (favourite, organisation), contractions and tech words.

## Waiting for you

None of this is live. Say yes, no or "change it" to each.

### A. Slightly darker grey text, so it's easier to read (accessibility)

- **The problem:** an accessibility check (axe) found 43 places across all 15 open pages where grey
  text is too faint to meet the usual readability standard (4.5 to 1 contrast). The main ones are
  the site's soft grey (#747c80, at 4.25 to 1), used for:
  - the CV's job titles, dates and links
  - the lead paragraph on pages
  - picture captions

  The footer's "© 2026 Coburn Staniland" is the faintest of all (2.35 to 1).
- **The fix:**
  - The soft grey goes a hair darker, #747c80 to #6f787c. That's the same grey the footer links
    already use, so you'd barely notice.
  - The copyright line uses the footer link grey instead of the fainter one.
- **Result:** 43 problems drop to 1. The one left is an app description on the Apps page, which can
  be done the same way.
- **Pictures:**
  - `compare-footer-light.png` and `compare-footer-dark.png`: the footer before and after.
  - `compare-cv-dark.png`: the CV's PDF link.

### B. The Matrix project page runs off small phones (phone layout)

- **The problem:** on a 320 pixel wide phone (an iPhone SE size), your Matrix address in bold
  (`@urlifeisstupid:coburnstaniland.com`) is too long for one line. It pokes 20 pixels past the
  screen and lets the page slide sideways.
- **The fix:** long words in articles break onto the next line instead. That's one line of CSS, and
  it only affects words too long to fit.
- **Picture:** `compare-matrix-phone.png`. Before, the address runs off the edge and the page sits
  shifted. After, it wraps.

No other page overflows at 320, 375 or 414 pixels wide.

Both A and B are one small CSS change, saved as `proposed-colours-and-wrap.diff`. If you say yes,
I'll push them as two separate commits.

### C. Dark mode

Nothing broken or unreadable was found in dark mode beyond the footer line in A. Dark mode
screenshots of every page were checked.

### D. Speed

All of these are report only, nothing changed:

- **The plaza's first load** is small: the page is 62 KB, plus 111 KB of styles and starter scripts.
  The 3D engine (three.js, 180 KB once compressed for sending) and the plaza's own code (about 60 KB)
  load after. That's reasonable for a 3D site, so I see no easy big win there.
- **Source maps:** the build publishes debugging copies of the code (47 `.map` files, 7 MB). Visitors
  never download them, so they don't slow anything. They do let anyone read the original code, but
  the repo is public anyway. Turning them off (`sourcemap: true` in `astro.config`) only makes
  deploys smaller. It's your call: they help when debugging a problem on the live site.

### E. Review page extras

Not built. These were optional: approving or rejecting several at once, and an undo for a few
seconds after each action. Say if you want them.

## Found along the way, for later

- **`docs/how-it-works.md` is out of date.** It still describes the site this one was built from
  (GitHub Pages, the ankush.one addresses, PostHog, the live chat). It's internal only. I can rewrite
  it to match the site as it is, if you like.
- **Still needs you:** Matrix pings for new doodles. Make the bot account and room, send me the room
  ID, and add the `MATRIX_TOKEN` secret in Cloudflare.
