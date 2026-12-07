# Afternoon, 7 December 2026

Strict mode, as before: what went live changes nothing visitors can see, one change per commit.
Anything visible is a mockup on the `mockup/ideas` branch, which doesn't deploy. To undo anything,
see `docs/rollback.md`.

## Done and live (7 commits, plus this report)

| Commit | What | Visible? |
|---|---|---|
| `ba4e26f` | **Music stays shut after opening**, and the "we're open" lines work after opening. See below. | No, not until you open the site |
| `6f0a2f6` | **Accessibility:** the TV's round Home button now sits in a page landmark, so screen readers can jump to it. | No (checked pixel for pixel) |
| `32a6cf6` | **Matrix pings tested.** See below. | No |
| `611b53d` | **`pnpm test:review`:** a new test for the review page's buttons. See below. | No |
| `d983335` | **Tidy:** removed a setting nothing reads any more after the Music change. | No |
| `f0c90f6` | **README** on GitHub: what's open now, the test commands, how `SHUT` works. | Only on GitHub |
| `f719050` | **Security:** three build tools had moderate warnings; each moved to its fixed version. The built site came out byte for byte the same. | No |

Every commit passed `pnpm check` and `pnpm build`, and the live site was checked afterwards.

### Music stays shut after opening (`ba4e26f`)

The opening dry run found three problems. All three are fixed, and none of them changes anything today:

- **Music would have gone public on opening day.** Now `SHUT` in `src/site.ts` keeps a page shut
  whether the site is open or not. A shut page:
  - shows the work in progress page
  - stays out of the sitemap and search
  - keeps the cones on its plaza block
  - leaves the radio off

  To open Music later, take `/apps/music/` out of `SHUT`.
- **The "Coming soon" block** would have led to a "page not found" after opening. `/soon/` is now in
  `SHUT` too, so it shows the work in progress page, before and after opening.
- **"We're open" lines** (`JUST_OPENED`) now get said after opening as well.

How it was tested: a throwaway copy with both switches off, so the site behaved as if open. Every
page was checked, the plaza looked right, and there were no errors. Today's site was also built
before and after the change, and every page came out the same.

### Matrix pings (`32a6cf6`)

`pnpm test:doodles` now runs a stand-in Matrix server alongside the site and checks that:

- a new doodle sends one message to the room
- it's signed in as the bot
- it says "A new doodle is waiting for you" with the review link
- more doodles within five minutes don't ping again

I also checked that your homeserver, `matrix.coburnstaniland.com`, answers and supports the kind of
request the site sends. Nothing was sent to it.

**What's left is yours:** make the bot account and the room, put the room ID in `MATRIX_ROOM` in
`wrangler.jsonc` (or send it to me), and add the `MATRIX_TOKEN` secret in Cloudflare. If the room is
encrypted, the bot's messages still arrive, but Element marks them as not encrypted. A room without
encryption avoids that.

### `pnpm test:review` (`611b53d`)

It opens the review page in a browser, with a stand-in for the review API, and runs 29 checks:

- approving, rejecting and taking down one or several
- Select all and Clear
- Undo, plus the A and Z keys
- actions reach the server only once the Undo runs out, at once when something else is done, or when
  the page is left
- one that fails to send comes back with a note

All 29 pass, on two runs in a row.

## Checked, nothing to fix

- **Accessibility, every open page,** light and dark, desktop and phone: clean apart from the Home
  button fixed above.
  - **Correction:** the dark mode check in this morning's report actually ran in light mode. The site
    only goes dark when you choose it. I've rerun it properly, and dark mode is clean too.
  - **The 3DS drawing page** has four small flags, left alone on purpose: it's built for the 3DS
    browser, which needs zoom switched off and has no dark mode. One flag is faint grey text (the
    "why" line), which would be a visible change, so I'm only reporting it.
- **Links:** none broken. The only links to missing pages are Cloudflare's own sign-out link and
  `/soon/`, which is meant to show the work in progress page.
- **Personal details:** none found in the repo or the built site: your phone number, your personal
  email, AnyDesk, home IP addresses.
- **Share preview** for the Console Collection uses the new cover, with its description.
- **Plaza Doodles page:** it asks for the review count on every visit. That's on purpose: only you
  see the button, and for everyone else Cloudflare's sign-in check turns the request away quietly.
- **GitHub and Cloudflare builds** passed for today's commits. A couple were still building when I
  wrote this. One GitHub check shows as cancelled only because a newer push replaced it.

## Waiting for you

None of this is live. Pictures are in `docs/mockups/` on the `mockup/ideas` branch, and the pages
themselves are there too.

1. **Server status page** (`mockup-status.png`): a light and a 30-day strip for the site, Matrix,
   the Minecraft servers, the home server and Plaza Doodles. Only up, slow or down: no addresses or
   ports. A real version needs the Worker to check each one every few minutes. Everything in the
   mockup is made up.
2. **Plaza posts** (`mockup-posts.png`): short updates with your Mii, a feeling face, an optional
   doodle and a tag. The posts are made up.
3. **Setup page** (`mockup-setup.png`): PC, Desk, Homelab, Consoles, Software, with placeholders for
   you to fill in.
4. **Bolder Coming soon art** (`soon-art-bolder.png`): Gallery and Minecraft with stronger
   backgrounds, like the other blocks. Also there: the Videos, Gallery and Minecraft art from this
   morning.
5. **Credits line**, ready on that branch: "The console photos on the Console Collection cover are by
   Evan-Amos, released into the public domain on Wikimedia Commons; the New 3DS photo is my own."
   Say yes and I'll put it on main.

## Needs you (couldn't do it from here)

- **Delete the `mockup/console-cover` branch on GitHub.** It's already merged, but GitHub refused
  the delete from here, as it does with tags. On GitHub, open Branches, then the bin icon.
- **Matrix room and token,** as above.
