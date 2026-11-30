---
title: "My own Matrix chat server"
description: "Self-hosted Matrix chat on my own domain for family and friends, with voice and video calls, that still talks to everyone else on Matrix."
date: 2026-07-01
tags: ["self-hosting", "server", "docker", "matrix"]
status: active
featured: true
cover: ./cover.webp
coverAlt: "A dark card reading My own Matrix chat server, with the Matrix logo and Matrix, Synapse and Element Call along the bottom."
stack: ["Matrix", "Synapse", "Element Call", "Docker", "Caddy", "Cloudflare"]
---
**My own chat server for family and friends: our messages live on my hardware, and my username is on my own domain, @urlifeisstupid:coburnstaniland.com.**

## Why I built it

Discord went through waves of bans driven by AI moderation that was left unchecked, and accounts disappeared overnight with no way back. I didn't want my messages and memories to vanish in a moment because one company won't fix its own moderation. So I moved to a platform I run myself.

## What it is

- **Matrix** is an open chat network that works a bit like email: anyone can run a server, and every server can talk to every other one. So from my own server I can still chat with people on matrix.org or anywhere else.
- It runs **Synapse**, the main Matrix server software, in Docker on [my home server](/projects/home-server/).
- **Element Call** handles voice and video calls.

## The tricky part

My website and my Matrix server share the same domain, which is what lets my Matrix ID be just @urlifeisstupid:coburnstaniland.com. Getting the website to load on the bare domain without breaking Matrix took some work: the bare address still answers Matrix's discovery requests from my home server, and everything else goes on to the website.

## Why bother

- I own my messages and my account, and nobody can shut it down on a whim.
- It's been a great way to learn how federation, reverse proxies and DNS really work.
