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

## Plaza Doodles

**Built (December 2026).** Kept here for the decisions behind it. Drawing is `src/components/doodles/`, the 3DS page `src/pages/apps/doodles/3ds.astro`, sending and review `worker/doodles.js`, the review page `/apps/doodles/review/` (or `/review`).

An app (Plaza Doodles) where visitors leave a drawing, as on Miiverse, signed by one of the plaza's Miis. Nothing
shows until Coburn approves it; approved drawings fill a board and turn up as picture bubbles in
the plaza.

### Decided

1. Drawings only, no text, on a drawing screen like the Wii U's Miiverse one
2. Posted as one of the plaza's own Miis (the Mii Studio picker), never a visitor's own
3. No Yeahs
4. Coburn is told of each new post on his Matrix server
5. Only posts Coburn approves show anywhere, the board and the plaza alike
6. Black and white only

### What visitors see

`/apps/doodles/`, with two parts:

1. **Make a post**, laid out as the Wii U's drawing screen:
   - a dark panel with a fine dot pattern, rounded, holding the canvas: 320 by 120 pixels, 1-bit
     (every pixel black or white, nothing in between, no smoothing), drawn at its real size and
     scaled up crisply, as on the GamePad
   - the canvas with the faint grid Miiverse showed behind a drawing (a guide only, never part of
     the saved picture)
   - a toolbar in a light rounded pill over the top right, the one in use lit up in Miiverse
     teal:
     - three black pen nibs: thin (1 pixel, for fine detail and pixel art), medium (3 pixels,
       for everyday linework) and thick (6 pixels)
     - three white erasers beside them, the same three widths, for clean-up and drawing in
       negative space
   - no stamps and no spoilers switch
   - two square grey buttons over the top left, as on the GamePad: undo, and clear all
   - a curved back arrow in the bottom left corner, which leaves (asking first if there's a
     drawing)
   - under the canvas: who's posting (a plaza Mii, picked as in the Mii Studio, their face and
     name shown) and a feeling (Normal, Happy, Like, Surprised, Frustrated or Puzzled), which
     sets the Mii's expression on the post
   - a big **OK** button in the bottom right corner, as on the GamePad, to send it
   - "Sent! It'll show once Coburn has had a look."
   Works with a mouse, a finger or a stylus.
2. **The board:** approved posts, newest first: the drawing, the Mii's face in its feeling, its
   name and the date.

In the plaza, approved drawings join the picture bubbles (PICTURES in src/data/plaza.ts), said by
the Mii who posted them, linking to the post on the board.

**How a drawing is kept and shown:** when it's posted, its white turns transparent and its black
stays black, so it's just the ink, as with the Nando's drawing (`ink` in PICTURES): it sits on the
bubble's own glass with the blur showing through, and turns white in dark mode like the Nando's
one. The board shows them the same way.

### How it works

1. **The Worker** (worker/index.js) gets two routes:
   - `POST /api/board`: takes the drawing as its raw pixels (320 by 120, one bit each, 4,800
     bytes; the Worker makes the PNG, so a 3DS needn't), the random Mii's code and the feeling.
     No CAPTCHA: nothing shows without Coburn's say-so, so these keep the queue tidy instead:
     - a limit of 3 posts an hour and 10 a day per visitor
     - only an exact 320 by 120 drawing, a real Mii and one of the six feelings, sent from the
       site's own pages
     - at most 50 waiting at once: more are turned away until Coburn has been through them
     Saves it as pending.
   - `GET /api/board`: the approved posts, cached for a minute.
2. **Storage:** Cloudflare D1 (free tier), one table: id, when, status (pending, approved or
   rejected), the drawing (a PNG of just the black, white made transparent, about 1 to 2 KB), the Mii's name and the feeling.
3. **Matrix:** a bot account on Coburn's Synapse server, its access token kept as a Worker
   secret. The Worker posts into a private room at most once every few minutes ("3 new doodles
   waiting") with a link to the review page, so a flood can't bury the room. Possible as long as the server is reachable from the internet, which it
   is for federation.
4. **Approving:** a private page, `/board/review/`, behind Cloudflare Access (free, sign in with
   an email, so nobody else can reach it), showing pending posts with Approve and Reject.
   Approved posts reach the board within a minute; the plaza reads the approved list live, so
   they reach the plaza's bubbles too without a deploy.
5. **Clean-up and privacy:** rejected posts are deleted after 7 days. Visitors are only told apart
   by a scrambled (hashed) form of their address, kept a day, for the posting limit. The Privacy
   page says all this.

### Set-up Coburn does in Cloudflare and Matrix

- Create the D1 database (a click in the dashboard) and send its ID, which goes in wrangler.jsonc
  (bindings made only in the dashboard are wiped by the next deploy)
- Add an Access application for `/board/review/` allowing his email only
- Make a Matrix bot user and a private room, invite the bot, save its token as a Worker secret

### Effort

- Drawing screen, board and plaza bubbles: medium.
- Worker routes, D1, Matrix and the review page: medium.
- Roughly two or three sessions in all.
