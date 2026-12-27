---
title: "My photo backups: Google Photos, but at home"
description: "Immich backs up my photos and videos to my own server, and the gallery on this site shows two of its albums."
date: 2025-02-01
tags: ["self-hosting", "server", "docker"]
status: active
stack: ["Immich", "Docker", "Cloudflare Workers"]
links:
  - { label: "See the Gallery", url: "/gallery/" }
cover: ./cover.webp
coverAlt: "A drawing of photos on top of a small PC, linked to a phone showing a photo library."
draft: true
---
**[Immich](https://immich.app/) backs up my photos and videos to [my home server](/projects/home-server/). It works like Google Photos, except it all lives on my own hardware.**

## Why I did it

Privacy, and I was running out of storage and didn't want to pay for more. It was one of the first things I put on the server.

## How it works now

- My phone backs itself up to Immich. As of 27 December 2026 there are 1,581 photos and videos on it.
- The important ones are in Google Photos too, so they're not only in one place.
- It's just me on it now. Other people used it at first, but we stopped because of storage.

## When the SSD died

In June 2025 the SSD that ran the server died, and I lost the whole Immich setup with it. I had to set it up again from scratch.

## What I think of it

It makes it easy to keep track of all my photos and keep them safe without filling up my phone. The annoying bit is that it also backs up the random pictures I take for something once and never need again.

## The gallery on this site

![How the gallery works: Immich holds all my photos at home, my site passes on only the shared albums with no location, and the Gallery shows them.](./gallery.webp)

The [Gallery](/gallery/) shows two of my Immich albums: game photography and IRL photography. When I add a photo to one of those albums, it turns up on the site by itself.

- **Only those two albums.** The site asks for a photo only if it's in one of them.
- **No location.** You get the screen-sized copies Immich makes, never the originals, so nothing says where a photo was taken.
- **Easy on my server.** Cloudflare keeps a copy of each photo for a day, so my server isn't asked every time.
