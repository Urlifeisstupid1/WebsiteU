---
title: "Plaza Doodles: a tiny Miiverse for my plaza"
description: "A drawing app in black and white pixels, as on Miiverse, for a computer, a phone or a 3DS. Drawings I approve show up in the plaza."
date: 2026-12-01
tags: ["web", "software", "3ds"]
status: active
stack: ["TypeScript", "Canvas", "Cloudflare Workers", "D1", "Cloudflare Access"]
links:
  - { label: "Draw a doodle", url: "/apps/doodles/" }
cover: ./cover.webp
coverAlt: "Coburn's Mii with a speech bubble holding a pixel drawing of a smiling Wii U GamePad and stars, beside the drawing screen it was made on."
---
**Miiverse was Nintendo's social network on the Wii U and 3DS. On the Wii U, people's drawings popped up over the Miis in the plaza. It closed in 2017, and my site has a small version of it.**

## Drawing

![The drawing screen: undo, redo, clear and dark mode buttons, three pens and three erasers, and a doodle of a smiling Wii U GamePad with stars.](./draw.webp)

- The page is 320 by 120 pixels, and every pixel is black or white, with nothing in between.
- There are three pens and three erasers: 1, 3 and 6 pixels wide.
- On a computer or phone, you see it in a speech bubble over a Mii made up at random before you send it, and pick how they feel about it.

## On a 3DS

![A drawing of a 3DS showing the site's 3DS drawing page, with a finished doodle on the touch screen. Scan the QR code, draw with the stylus, then pick a feeling and send.](./3ds.webp)

The 3DS browser is old and can't run the rest of this site. So it gets a page of its own, written the old way, with the drawing sized to fit the touch screen.

## After you press Send

![The three steps: you send it with no name, email or account; I look at it; and once approved it joins the board and the plaza.](./journey.webp)

- **It's tiny.** A drawing is sent as plain pixels, one bit each, which comes to 4,800 bytes. The site makes the picture.
- **I check every one.** Nothing shows anywhere until I approve it, on a page only I can sign in to.
- **There are limits,** so nobody can flood it: 3 an hour and 10 a day each, and 50 waiting in all.
- **Turned down drawings are deleted** after 7 days. The [Privacy page](/privacy/) has the rest.
