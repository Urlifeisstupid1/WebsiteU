---
title: "My own Matrix chat server"
description: "Self-hosted Matrix chat on my own domain for family and friends, with voice and video calls, that still talks to everyone else on Matrix."
date: 2026-07-01
tags: ["self-hosting", "server", "docker", "matrix"]
status: active
featured: true
lobby: { label: "Matrix server", short: "Matrix" }
cover: ./cover.webp
coverAlt: "The HP mini PC Matrix runs on, linked to a phone showing a chat with friends and a video call with Coburn's Mii."
stack: ["Matrix", "Synapse", "PostgreSQL", "Element Call", "LiveKit", "Docker", "Komodo", "Caddy"]
---
**My own chat server for family and friends: our messages live on my hardware, and my username is on my own domain, @urlifeisstupid:coburnstaniland.com.**

## Why I built it

From May to July 2026, Discord's AI moderation [wrongly banned over 8,000 people](https://techcrunch.com/2026/07/07/discord-admits-ai-moderation-bug-wrongfully-banned-users-over-harmless-images/) for harmless pictures of grids, like chessboards and spreadsheets. Discord said everyone got their account back, but [people were still saying they were suspended](https://vibegraveyard.ai/story/discord-ai-moderation-wrongful-bans/) after that, and in October someone started [a petition](https://www.change.org/p/demand-human-support-accountability-and-compensation-from-discord) asking for a real person to look at appeals. I didn't want my messages and memories to vanish in a moment because one company's moderation got it wrong. So I moved to a platform I run myself.

## What it is

- **Matrix** is an open chat network that works a bit like email: anyone can run a server, and every server can talk to every other one. So from my own server I can still chat with people on matrix.org or anywhere else.
- It runs on [my home server](/projects/home-server/), alongside everything else there.

![A diagram: Coburn, family and friends connect to my server, which talks to matrix.org and any other Matrix server.](./network.webp)

## How it's set up

- **Synapse**, the main Matrix server software, runs in Docker with a **PostgreSQL** database behind it, deployed and managed with Komodo.
- **Caddy** sits in front as the reverse proxy and handles HTTPS. For Matrix, Cloudflare only does the DNS, so traffic goes straight to my server rather than through Cloudflare's proxy.
- **Element Call** handles voice and video calls, running on **LiveKit**.
- It updates itself automatically, for security fixes and new features, and its data is backed up to the cloud.

## The tricky part

My website and my Matrix server share the same domain, which is what lets my Matrix ID be just @urlifeisstupid:coburnstaniland.com. Getting the website to load on the bare domain without breaking Matrix took some work.

The trick is two small files that Matrix looks for on the bare domain, under `/.well-known/matrix/`. One tells other Matrix servers where my server really lives, for federation. The other tells chat apps where to log in, and where to send voice and video calls. My home server answers those two requests, and everything else on the bare domain is sent on to the website.

![A diagram: visits to coburnstaniland.com reach the home server, which answers requests for the two Matrix files and sends everything else on to the website.](./domain.webp)

## Why bother

- I own my messages and my account, and nobody can shut it down on a whim.
- It's been a great way to learn how federation, reverse proxies and DNS really work.
