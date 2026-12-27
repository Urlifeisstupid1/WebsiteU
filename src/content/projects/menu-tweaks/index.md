---
title: "Menu Tweaks: 3DS status bar changes"
description: "A homebrew app for modded European 3DS consoles that changes the clock, date, battery and steps on the HOME Menu's status bar."
date: 2026-12-13
tags: ["homebrew", "3ds"]
status: active
stack: ["C", "ARM assembly", "Python", "citro2d", "Luma3DS"]
links:
  - { label: "Source on GitHub", url: "https://github.com/Urlifeisstupid1/3ds-menu-patches" }
  - { label: "Downloads", url: "https://github.com/Urlifeisstupid1/3ds-menu-patches/releases" }
cover: ./cover.webp
coverAlt: "A drawing of a blue 3DS beside its status bar before and after: the date loses its weekday, the clock changes from 15:45 to 3:45pm, and the battery shows 75%."
---
**A homebrew app for modded 3DS consoles that changes the status bar at the top of the HOME Menu: the one with the clock and battery.**

**It only works on European consoles on system version 11.17.** That covers the 3DS, 2DS, New 3DS and New 2DS, with Luma3DS custom firmware and the Homebrew Launcher. US, Japanese and other consoles won't work.

## What it can change

- **Battery:** show the percentage next to the clock, and make each bar of the icon stand for 25%
- **Clock:** 24-hour, 12-hour or 12-hour with am/pm, with or without a leading zero
- **Date:** drop the weekday, show only the weekday, or hide it
- **Steps and Play Coins:** show one, both in turn or neither, and set how often they swap

![Drawings of the choices: the battery icon alone or with 75%, the clock as 15:45, 03:45 or 3:45pm, the date as 13/12 (Sun), 13/12 or Sun, and a count of steps or Play Coins.](./choices.webp)

The am/pm clock needs a shorter date or none, to make room. A preview on the top screen shows how the bar will look.

## How to use it

1. Get the latest version from the downloads page. Install `menu-tweaks.cia` with FBI, or copy `menu-tweaks.3dsx` to `sd:/3ds/` and open it from the Homebrew Launcher.
2. Turn on **Enable game patching** in Luma's settings (hold SELECT while powering on).
3. Pick the changes, then tap **Save & restart**.

The latest download is 0.3.0. Its release notes call it a pre-release that has had little testing on real hardware. The source code has moved on to 0.4.0, which isn't released yet.

![A drawing of the app: the top screen previews the status bar, and the bottom screen lists the options with a Save & restart button.](./app.webp)

## How to undo it

Turn every option off and save. That removes the patch.

## How it works

It leaves the console's own system files as they are. Luma3DS applies patch files from the SD card while the HOME Menu loads, and they live in `sd:/luma/titles/0004003000009802/`. Saving overwrites or removes any `code.ips` or `exheader.bin` already in that folder, so another HOME Menu patch using those names would be lost.

The app doesn't come with the HOME Menu's layout, text or font files. It reads them from the console and applies its own changes, and it refuses a HOME Menu version it wasn't made for.

## Credits

Menu Tweaks is built on [R-YaTian's 3ds-battery-patches](https://github.com/R-YaTian/3ds-battery-patches), which includes the battery percentage next to the clock and the font with a `%` sign. The original battery patches are by [nowrep](https://github.com/nowrep), with work by [LittleFIve233](https://github.com/LittleFIve233), [Trademarked69](https://github.com/Trademarked69) and [James-Makoto](https://github.com/James-Makoto). The repository carries their [MIT licence](https://github.com/Urlifeisstupid1/3ds-menu-patches/blob/master/LICENSE.md) (copyright David Rosca).

The full credits are in the [README](https://github.com/Urlifeisstupid1/3ds-menu-patches#readme). The in-app updates in the unreleased 0.4.0 use [curl](https://curl.se/) and [Mbed TLS](https://github.com/Mbed-TLS/mbedtls).
