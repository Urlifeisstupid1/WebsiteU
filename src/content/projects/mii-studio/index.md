---
title: "Mii Studio: real Miis in a web browser"
description: "Reads Mii QR codes from a 3DS, Wii U or Miitomo, shows the Mii in 3D, and makes QR codes the consoles can scan back."
date: 2026-11-29
tags: ["web", "software", "wii-u", "3ds"]
status: active
stack: ["TypeScript", "three.js", "WebAssembly", "FFL.js", "jsQR"]
links:
  - { label: "Open the Mii Studio", url: "/mii/" }
cover: ./cover.webp
coverAlt: "A Mii QR code card for Coburn's Mii, in front of the same Mii standing in 3D with its arms out."
---
**Every Mii on this site is in Nintendo's own Mii format. The Mii Studio is where you can load one, spin it round, and take it home to a console.**

## What it does

Give it a Mii QR code, as a picture or through your camera, and it shows the Mii in 3D with a card of what its data says. Your browser does all the reading, so the picture never leaves your device. Then it can make a QR code for Mii Maker to scan on a 3DS or Wii U.

## What's in the code

![A Mii QR code card, and what a code holds: how the Mii looks, its name and maker, where and when it was made, and a seal.](./data.webp)

A Mii is only 96 bytes, and that covers every choice made in Mii Maker, its name, who made it and which console it came from.

## The tricky part

Nintendo encrypts the code and ends it with a seal: 16 bytes worked out from everything before them. The catch is that the seal also covers 8 empty bytes that aren't in the code itself. Once those were counted, my codes matched the consoles' byte for byte.

## From one Mii to a crowd

The [plaza](/) uses the same Miis, more than a hundred at a time on a computer, which is a lot to draw, so it photographs each head from 12 angles as it loads. Miis far away use whichever flat photo fits best, and the real 3D head comes back when you get close.

If a device still struggles, the plaza lowers its resolution and sends a few Miis home.

## Credits

The heads are drawn by Nintendo's face library through [FFL.js](https://github.com/ariankordi/FFL.js), and [jsQR](https://github.com/cozmo/jsQR) finds the QR codes. The [Credits page](/credits/) lists everything else. Mii belongs to Nintendo.
