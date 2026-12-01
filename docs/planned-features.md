# Planned features

Ideas that are planned but not built yet. Nothing here is on the site.

## Submit a Mii for the plaza

Let visitors suggest their own Mii for the plaza crowd. Nothing is published automatically: Coburn
reviews each one and only approved Miis are added.

### What visitors see

The Mii Studio (`/mii/`) already reads Mii QR codes (by upload or the live camera), so the feature
lives there:

1. Load or scan a QR code. The Mii shows in 3D, as it does now.
2. Press a new **Suggest for the plaza** button, which opens a short form:
   - **Mii name**, filled in from the Mii, editable
   - **Your name**, optional, for credit
   - **A note**, optional
   - **A tick box** agreeing it may be shown on the site
3. Press Send and see "Thanks! Coburn will take a look."

Only the Mii code is sent (the 96 bytes of Mii data), not the QR photo.

### Ways to build it

| Option | How it works | Effort | Downsides |
|---|---|---|---|
| A. Email | The button opens the visitor's email app with the Mii code filled in, to contact@ | Tiny | Clunky; needs an email app; codes are copied out by hand |
| **B. Own endpoint (recommended)** | The site's Cloudflare Worker takes the submission, checks it and stores it in Cloudflare | Medium | Needs spam protection and a privacy page update |
| C. Form service | A third party (Formspree or similar) collects submissions | Small | Visitors' data goes to another company; free plans have limits |

### Option B in detail

1. **An endpoint on the Worker**, for example `POST /api/mii`, that:
   - checks the Mii code is real (Mii data carries a checksum, so junk is turned away)
   - checks the lengths of the name and note and strips anything odd
   - uses **Cloudflare Turnstile** (Cloudflare's free, mostly invisible CAPTCHA) and a limit of a few
     submissions per hour per visitor
2. **Storage in Cloudflare** (KV or D1, free tier). Nothing goes live automatically.
3. **A notification** for each new submission: a message on Coburn's Matrix server, or an email.
4. **Approval**, either:
   - **Simple:** Coburn says which to add, and a small script (`pnpm mii:add`) turns each code into a
     file in `src/data/miis/` and commits it. The next deploy puts them in the plaza.
   - **Fancier:** a private review page showing pending Miis in 3D with Approve and Reject buttons.
     Needs a login, so more work.
5. **Clean-up:** rejected or old submissions are deleted after about 30 days, and the Privacy page
   says what is kept and for how long.

### Still to decide

1. Option A, B or C (B with the simple approval suggested)
2. How to be told about new ones: Matrix, email, or just a list to check
3. Credit: a "Submitted by" line for approved Miis, or anonymous
4. Limits and rules: one Mii per person? No offensive names?
5. When to build it: now, or after more sections open

### Done already

- **Live camera scanning** in the Mii Studio (Scan with camera), built first on its own. It reads the
  3DS-style Mii QR codes (3DS and Wii U Mii Maker, Miitomo, Tomodachi Life on 3DS).

## The "Coming soon" block

The big plaza block beside Music (`/soon/` in `src/data/plaza.ts`), where Games used to be. It wears
the cones until it's decided what goes there. Ideas so far: Videos (YouTube), a Gallery of photos and
drawings, or the Minecraft servers.

## Miiverse Board

An app where visitors leave a drawing, as on Miiverse, signed by a Mii. Nothing shows until
Coburn approves it; approved drawings fill a board and turn up as picture bubbles in the plaza.

### What visitors see

`/apps/miiverse/`, with two parts:

1. **Make a post**
   - A drawing pad as Miiverse had: black on white, 320 by 120, three pen sizes, an eraser,
     undo and clear. Works with a mouse, a finger or a stylus.
   - **Who's posting:** a Mii, chosen from the plaza's (the Mii Studio picker) or the visitor's
     own, loaded by QR code. Their face shows beside the post.
   - **A feeling,** as Miiverse had: Normal, Happy, Like, Surprised, Frustrated or Puzzled. The
     Mii's face shows that expression on the post.
   - An optional nickname (up to 16 characters), then **Post**: "Sent! It'll show once Coburn has
     had a look."
2. **The board:** approved posts, newest first: the drawing, the Mii's face in its feeling, the
   nickname and the date. A **Yeah!** button on each, once per visitor.

In the plaza, approved drawings join the picture bubbles (PICTURES in src/data/plaza.ts), said by
the Mii who posted them, with their nickname as the tag, linking to the post on the board.

### How it works

1. **The Worker** (worker/index.js) gets three routes:
   - `POST /api/board`: checks Cloudflare Turnstile (the free, mostly invisible CAPTCHA), allows
     a few posts an hour per visitor, checks the drawing really is a 320 by 120 black and white
     picture, the Mii code is a real Mii, and the nickname is short and plain. Saves it as pending.
   - `GET /api/board`: the approved posts, cached for a minute.
   - `POST /api/board/<id>/yeah`: one Yeah per visitor per post.
2. **Storage:** Cloudflare D1 (free tier), one table: id, when, status (pending, approved or
   rejected), the drawing (a 1-bit PNG, about 1 to 2 KB), the Mii code, the feeling, the
   nickname and the Yeah count.
3. **Telling Coburn:** each new post sends a message to his Matrix server (or an email).
4. **Approving:** a private page, `/board/review/`, behind Cloudflare Access (free, sign in with
   your email, so nobody else can reach it), showing pending posts with Approve and Reject.
   Approved posts reach the board within a minute; the plaza's picture bubbles follow on the next
   deploy, or straight away if the plaza reads the board live.
5. **Clean-up and privacy:** rejected posts are deleted after 7 days. Visitors are only told apart
   by a scrambled (hashed) form of their address, kept a day, for the posting and Yeah limits. The
   Privacy page says all this.

### Effort

- Drawing pad, board and plaza bubbles: medium.
- Worker routes, D1, Turnstile and the review page behind Access: medium.
- Roughly two or three sessions in all.

### Still to decide

1. Drawings only, or short text posts too (text needs more checking before approving)
2. Which Miis: the plaza's only, the visitor's own by QR code, or both
3. Yeahs on or off
4. Told by Matrix or by email
5. In the plaza: every approved drawing, or only ones Coburn picks
6. Colour: black and white only, as on Miiverse, or a few colours
