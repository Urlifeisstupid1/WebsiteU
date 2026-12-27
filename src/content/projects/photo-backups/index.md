---
title: "My photo backups: Google Photos, but at home"
description: "Immich backs up my photos and videos to my own server, and the gallery on this site shows two of its albums."
date: 2023-11-01
tags: ["self-hosting", "server", "docker"]
status: active
stack: ["Immich", "Docker", "Cloudflare Workers"]
links:
  - { label: "See the Gallery", url: "/gallery/" }
cover: ./cover.webp
coverAlt: "An HP mini PC beside a wall of my photos: woods, sunsets and cars from games."
---
**[Immich](https://immich.app/) backs up my photos and videos to [my home server](/projects/home-server/). It works like Google Photos, except it all lives on my own hardware.**

I did it for privacy, and because I was running out of storage and didn't want to pay for more. It was one of the first projects on the server, which I started in November 2023.

## What's on it

My phone backs itself up, and as of 27 December 2026 that comes to 1,581 photos and videos. The important ones are in Google Photos too.

It's just me on it now. Other people used it at first, but that stopped because of storage.

## When the SSD died

In June 2025 the SSD that ran the server died, and it took the Immich setup with it. I had to set it all up again from scratch.

## Good and bad

It's easy to keep track of all my photos, and they're safe without filling up my phone. What annoys me is that it also backs up the random pictures I take for stuff, which I don't need to save.

## The gallery on this site

![How the gallery works: Immich holds all my photos at home, my site passes on only the shared albums with no location, and the Gallery shows them.](./gallery.webp)

The [Gallery](/gallery/) shows two of my Immich albums: game photography and IRL photography. When I add a photo to one of those albums, it turns up on the site by itself.

The site won't ask for a photo unless it's in one of those two, and you get the screen-sized copies Immich makes instead of the originals, so nothing says where a photo was taken. Cloudflare also keeps a copy of each one for a day, which saves my server from sending it every time.
