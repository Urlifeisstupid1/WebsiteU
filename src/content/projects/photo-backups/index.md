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

## The gallery on this site

![How the gallery works: Immich holds all my photos at home, my site passes on only the shared albums with no location, and the Gallery shows them.](./gallery.webp)

The [Gallery](/gallery/) shows two of my Immich albums: game photography and IRL photography. When I add a photo to one of those albums, it turns up on the site by itself.

- **Only those two albums.** The site asks for a photo only if it's in one of them.
- **No location.** You get the screen-sized copies Immich makes, never the originals, so nothing says where a photo was taken.
- **Easy on my server.** Cloudflare keeps each photo for a day, so my server is asked for it about once a day at most.
