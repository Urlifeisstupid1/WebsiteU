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
