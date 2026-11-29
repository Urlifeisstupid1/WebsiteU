---
title: "Generic Wupstream Program for Linux"
description: "Streams a Linux desktop and sound to a Wii U GamePad over Wi-Fi, and turns the GamePad into a virtual Xbox 360 controller."
date: 2026-11-01
tags: ["linux", "wii-u", "homebrew", "software"]
status: active
featured: true
stack: ["C", "x264", "X11", "PulseAudio", "uinput"]
links:
  - label: "GitHub"
    url: "https://github.com/Urlifeisstupid1/t"
---
**A Linux remake of Generic Wupstream Program: it connects a Wii U GamePad to a Linux PC over your local network.**

It captures the desktop (X11) and sound (PulseAudio or PipeWire) and streams them to the GamePad. Back the other way, the GamePad works as a virtual Xbox 360 controller through `/dev/uinput`, with rumble, and the touch screen moves the mouse.

## Features

- X11 desktop capture with monitor selection and the cursor
- Desktop audio from the default output
- Virtual Xbox 360 controller, rumble included
- Touch screen as a mouse
- GamePad microphone as a virtual input
