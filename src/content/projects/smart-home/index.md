---
title: "My smart home: Home Assistant"
description: "Home Assistant runs my smart home from a virtual machine on my home server, with a dashboard, automations and a few quirks."
date: 2025-06-01
tags: ["self-hosting", "server"]
status: active
stack: ["Home Assistant", "VirtualBox", "Frigate"]
links:
  - { label: "Home Assistant", url: "https://www.home-assistant.io/" }
cover: ./cover.webp
coverAlt: "A drawing of a control panel with switches for lights, TV, Xbox and cameras, beside a house cut open to show a lamp, a TV, an Xbox and the server."
---
**[Home Assistant](https://www.home-assistant.io/) gives me one dashboard for controlling my smart devices, and it runs automations, which are jobs that happen by themselves.**

## Why I switched

I was using Google Home before, and I wanted more freedom and flexibility, and way more privacy. I moved over around the middle of 2025.

## Where it lives

It runs on [my home server](/projects/home-server/), an HP mini PC with Windows on it. Home Assistant has its own virtual machine, which is basically a pretend computer running inside the real one. VirtualBox is the program that makes it, and inside is Home Assistant OS, an operating system built for this job. I went with a virtual machine for the best functionality and stability.

![A drawing of what Home Assistant sits on, from the bottom up: the HP mini PC, Windows, VirtualBox, then Home Assistant OS.](./layers.webp)

Home Assistant also works with Frigate, which records my security cameras and detects objects. Other people have their own accounts, and shared screens have one too. Those can only use the dashboard and what's been shared with them.

## The quirks

My IKEA lights go through a little puck that the server itself powers over USB. That means the IKEA integration (an integration is the bit that lets Home Assistant talk to a particular brand or device) may fail to load the first time.

If the TV box is unplugged, the Android TV integration throws errors. That one's fine.

If my Xbox Series X hasn't been turned on in 3 months, the Xbox controls might not load properly.

## Backups and updates

Backups happen automatically, with one copy on Home Assistant itself and one online. They hold my settings, history and apps rather than the whole virtual machine. In November 2025 I tested one by making a new virtual machine, starting a fresh Home Assistant and handing it the backup file, then checking the devices and trying something small like the lights.

I update by hand. Once I've checked the backup worked, I press update and then try the lights.

## What's next

I want to move Home Assistant and its apps out of the virtual machine and into Docker, which runs programs in self-contained boxes without needing a whole pretend computer for them. The server itself is going from Windows to Linux too.
