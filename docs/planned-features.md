# Planned features

The plans for features that have since been built. Both are on the site, and are kept here for the
decisions behind them. Where the site ended up different from the plan, it says so.

## Submit a Mii for the plaza

**Built (December 2026), as option B: the site's own Worker.** Kept here for the decisions behind it.
How it works is in [how-it-works.md](how-it-works.md#miis-suggested-for-the-plaza).

- Anonymous, like doodles: no name, note or email fields, and no tick box.
- The Mii's name, its creator's name, birthday and console marks are blanked before it's sent; only
  the look is kept. Approved ones are nameless strangers in the plaza.
- No CAPTCHA: nothing shows without approval, so the doodles' queue limits are enough.
- Approved and rejected on the doodle review page; they reach the plaza with no deploy.
- Not built: telling Coburn about new ones (the Review button's count is how they'll know).

## Plaza Doodles

**Built (December 2026).** Kept here for the decisions behind it. Drawing is `src/components/doodles/`, the 3DS page `src/pages/apps/doodles/3ds.astro`, sending and review `worker/doodles.js`, the review page `/apps/doodles/review/` (or `/review`).

How it works now is in [how-it-works.md](how-it-works.md#plaza-doodles). What follows is the plan as it was
written, with **Built differently** or **Not built** where the site isn't like it.

An app (Plaza Doodles) where visitors leave a drawing, as on Miiverse, signed by one of the plaza's Miis. Nothing
shows until Coburn approves it; approved drawings fill a board and turn up as picture bubbles in
the plaza. **Built differently:** they aren't signed.

### Decided

1. Drawings only, no text, on a drawing screen like the Wii U's Miiverse one
2. Posted as one of the plaza's own Miis (the Mii Studio picker), never a visitor's own.
   **Built differently:** a random Mii shows the drawing off before it's sent, and isn't saved with it
3. No Yeahs
4. Coburn is told of each new post on his Matrix server. **Not built:** the Review button on the Doodles
   page shows how many are waiting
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
   - two square grey buttons over the top left, as on the GamePad: undo, and clear all.
     **Built differently:** redo and a look at it in dark mode are there too
   - a curved back arrow in the bottom left corner, which leaves (asking first if there's a
     drawing). **Not built:** the page has the site's own back button, and leaving doesn't ask
   - under the canvas: who's posting (a plaza Mii, picked as in the Mii Studio, their face and
     name shown) and a feeling (Normal, Happy, Like, Surprised, Frustrated or Puzzled), which
     sets the Mii's expression on the post. **Built differently:** there's no picking a Mii. Submit opens
     a look at the finished post, with a random Mii (Another Mii swaps it) and arrows for the feeling
   - a big **OK** button in the bottom right corner, as on the GamePad, to send it. **Built differently:** Submit under the panel, then Send
   - "Sent! It'll show once Coburn has had a look."
   Works with a mouse, a finger or a stylus. **Also built:** saving the drawing as a picture, and a page
   of its own for drawing on a 3DS.
2. **The board:** approved posts, newest first: the drawing, the Mii's face in its feeling, its
   name and the date. **Built differently:** the drawing, its feeling and the date, with Report under
   it. No Mii and no name.

In the plaza, approved drawings join the picture bubbles (PICTURES in src/data/plaza.ts), said by
the Mii who posted them, linking to the post on the board.
**Built differently:** whichever Mii is free says it, wearing the feeling it was sent with, and it links to
the Doodles page.

**How a drawing is kept and shown:** when it's posted, its white turns transparent and its black
stays black, so it's just the ink, as with the Nando's drawing (`ink` in PICTURES): it sits on the
bubble's own glass with the blur showing through, and turns white in dark mode like the Nando's
one. The board shows them the same way.

### How it works

1. **The Worker** (worker/index.js) gets two routes. **Built differently:** they're in worker/doodles.js, at
   `/api/doodles`, and no Mii is sent, only the drawing and the feeling:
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
   **Built differently:** the drawing is kept as its raw pixels, the Worker makes the PNG when it's asked
   for, and no Mii is kept.
3. **Matrix:** a bot account on Coburn's Synapse server, its access token kept as a Worker
   secret. The Worker posts into a private room at most once every few minutes ("3 new doodles
   waiting") with a link to the review page, so a flood can't bury the room. Possible as long as the server is reachable from the internet, which it
   is for federation. **Not built.**
4. **Approving:** a private page, `/board/review/`, behind Cloudflare Access (free, sign in with
   an email, so nobody else can reach it), showing pending posts with Approve and Reject.
   Approved posts reach the board within a minute; the plaza reads the approved list live, so
   they reach the plaza's bubbles too without a deploy. **Built differently:** the page is
   `/apps/doodles/review/`, and an approved one can be taken down there. An open plaza looks for new
   ones every 5 minutes.
5. **Clean-up and privacy:** rejected posts are deleted after 7 days. Visitors are only told apart
   by a scrambled (hashed) form of their address, kept a day, for the posting limit. The Privacy
   page says all this.

### Set-up Coburn does in Cloudflare and Matrix

- Create the D1 database (a click in the dashboard) and send its ID, which goes in wrangler.jsonc
  (bindings made only in the dashboard are wiped by the next deploy)
- Add an Access application for `/board/review/` allowing their email only (**built** at
  `/apps/doodles/review/`)
- Make a Matrix bot user and a private room, invite the bot, save its token as a Worker secret
  (**not built**)

### Effort

- Drawing screen, board and plaza bubbles: medium.
- Worker routes, D1, Matrix and the review page: medium.
- Roughly two or three sessions in all.
