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
coverAlt: "A Mii QR code card for Coburn on the left, and the same Mii standing in 3D with his arms out on the right."
---
**Every Mii on this site is a real one, in Nintendo's own format. The Mii Studio is where you can load one, spin it round, and take it home to a console.**

## What it does

- Reads a Mii QR code from a picture, or live through your camera. It's all done in your browser, so the picture never leaves your device.
- Shows the Mii in 3D, with a card of what its data says.
- Makes a QR code that Mii Maker on a 3DS or Wii U can scan.

## What's in the code

![A Mii QR code card, and what a code holds: how the Mii looks, its name and maker, where and when it was made, and a seal.](./data.webp)

A Mii is only 96 bytes. That covers every choice made in Mii Maker, plus its name, who made it, and which console it came from.

## The tricky part

The code is encrypted, and it ends with a seal: 16 bytes worked out from everything before them. Reading a code was the easy half. To make one, the seal has to be right too.

The catch is that Nintendo's seal also covers 8 empty bytes that aren't in the code itself. Once those were counted, my codes matched the consoles' byte for byte.

## From one Mii to a crowd

The [plaza](/) uses the same Miis, up to about a hundred at a time, which is a lot to draw. So each head is photographed from 12 angles as the plaza loads. Miis far away use the flat photo that fits best, and the real 3D head comes back when you get close.

If a device still struggles, the plaza lowers its resolution, then sends a few Miis home.

## Credits

The heads are drawn by Nintendo's face library through [FFL.js](https://github.com/ariankordi/FFL.js), and [jsQR](https://github.com/cozmo/jsQR) finds the QR codes. The [Credits page](/credits/) lists everything else. Mii belongs to Nintendo.
