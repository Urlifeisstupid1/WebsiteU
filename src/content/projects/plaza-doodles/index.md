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

You get 320 by 120 pixels, each one black or white, with pens and erasers that are 1, 3 or 6 pixels wide. On a computer or phone, you see your drawing in a speech bubble over a random Mii before you send it, and pick how they feel about it.

## On a 3DS

![A drawing of a 3DS showing the site's 3DS drawing page, with a finished doodle on the touch screen. Scan the QR code, draw with the stylus, then pick a feeling and send.](./3ds.webp)

The 3DS browser is too old to run the rest of this site, so it gets a page of its own, written the old way, with the drawing sized to fit the touch screen.

## After you press Send

![The three steps: you send it with no name, email or account; I look at it; and once approved it joins the board and the plaza.](./journey.webp)

I check every drawing on a page only I can sign in to, and nothing shows anywhere until I approve it. If I turn one down, it's deleted after 7 days. So nobody can flood it, you can send 3 an hour and 10 a day, and it stops taking new ones when 50 are waiting. The [Privacy page](/privacy/) has the rest.

Your browser sends plain pixels instead of a picture file: one bit each, so 4,800 bytes for the whole drawing. The site turns those back into a picture.
