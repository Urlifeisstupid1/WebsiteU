---
title: "My home server: 15+ self-hosted services on one mini PC"
description: "A mini PC running 15+ self-hosted services, from my own Matrix chat server to photo backups, media, smart home and game servers."
date: 2025-02-01
tags: ["self-hosting", "server", "docker", "minecraft"]
status: active
featured: true
lobby: { label: "My home server", short: "Server" }
cover: ./cover.webp
coverAlt: "A small HP mini PC, wired to the services it runs: Matrix chat, photo backups, films and TV, smart home, security cameras, Minecraft, a wiki, uptime monitoring, a dashboard and file sharing."
stack: ["Docker", "Komodo", "Caddy", "Cloudflare", "VirtualBox", "Windows"]
---
**A small HP mini PC that runs most of my digital life: chat, photos, films, my smart home and game servers, all on my own hardware.**

## The hardware

- HP Pro Mini 400 G9 with a 12th-gen Intel Core i5-12500T
- 40 GB of RAM
- About 6 TB of storage: three SSDs for the system and services, three hard drives for media and data
- Tiny10, a stripped-down Windows 10 LTSC

## What it runs

- **Matrix:** my own chat server (Synapse) with Element Call for voice and video calls
- **Immich:** photo and video backups, like Google Photos but at home
- **Jellyfin:** my own film and TV streaming
- **Home Assistant:** smart home control, in its own virtual machine
- **Frigate:** recording and object detection for security cameras
- **Outline:** a wiki where I document everything on the server
- **Uptime Kuma:** watches every service and tells me when something goes down
- **Homarr:** a dashboard with everything in one place
- **Zipline:** quick file and screenshot sharing
- **Crafty:** runs my modded Minecraft servers, alongside a Satisfactory server

## How it's set up

- Everything sits behind Cloudflare and a Caddy reverse proxy, which gives each service its own address with HTTPS.
- Each service runs one of three ways: Docker (the default for anything new, managed with Komodo), natively on Windows when Docker won't do, or in a VirtualBox virtual machine when it needs a whole operating system.
- A few house rules keep it tidy: nothing new goes on the system drive, Docker stacks all live in one place with absolute paths, and every compose file has a comment on every block.
- Configs and data are backed up to the cloud every month or quarter, depending on what they are.

## What's next

- Moving the whole server from Windows to Linux.
- Migrating Home Assistant and its apps from the virtual machine to Docker.
