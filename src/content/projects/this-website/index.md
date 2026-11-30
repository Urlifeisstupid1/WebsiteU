---
title: "This website: a Wii U style plaza of Miis"
description: "My personal site, made to feel like the Wii U: a 3D plaza of Miis, a Mii Studio that reads and makes real Mii QR codes, and a lot of small details."
date: 2026-11-28
tags: ["web", "website", "software"]
status: active
featured: true
lobby: { label: "This website", short: "Website" }
stack: ["Astro", "TypeScript", "three.js", "WebAssembly", "Cloudflare Workers"]
cover: ./cover.webp
coverAlt: "The Wii U's plaza of Miis beside this site's plaza: game tiles and speech bubbles on the left, glass blocks, my Mii and speech bubbles on the right."
---
**My personal site, made to feel like turning on a Wii U: a plaza full of Miis that walk around, chat in speech bubbles and can be picked up and thrown.**

## The plaza

- Miis are drawn in real 3D from Nintendo's own Mii format, made from QR codes and Mii files, with my Mii in the middle and a crowd of famous faces around it.
- The crowd talks in speech bubbles: hundreds of lines, each said once before any repeats, spread out across the screen so every block gets a turn.
- The music is the Wii U Menu theme, looped, switching tracks when you look away from the tab, with a GamePad style volume slider.
- It adapts to whatever it's running on: it lowers its resolution if a device struggles, and the crowd thins out on slow devices and grows on fast phones.

## The Mii Studio

- Spin any Mii around in 3D, loaded from a photo of its QR code or scanned live with the camera.
- Make real Mii QR codes that a 3DS, Wii U or Miitomo can scan. That meant working out a quirk in how Nintendo seals the code, until my codes matched the consoles' byte for byte.
- An info card showing what a Mii's data says about it: who made it, on which console, and when.

## Behind the scenes

- Hosted on Cloudflare, with a Worker in front that keeps unfinished pages behind caution tape while the site is being built.
- Pages open one at a time, each announced by the crowd in the plaza when it does.
