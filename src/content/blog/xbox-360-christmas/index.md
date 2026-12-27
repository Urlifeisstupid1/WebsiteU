---
title: "The story behind my brother's Xbox 360"
description: "How a dusty secondhand Xbox 360 Slim became a one of a kind Christmas present, made by me and my mum."
date: 2026-12-25
tags: ["hardware", "repair", "modding", "homebrew"]
cover: ../../projects/xbox-360-christmas/window-lit.webp
coverAlt: "The Xbox 360 Slim back in its case, lit up blue through the new window and the vents, before most of the stickers went on."
---
The Xbox 360 was my brother's childhood console. Not this exact one, or even this model. We had an old white one that we used to play on together. We thought giving him one for Christmas would be unique and he'd never expect it, so me and my mum made him this.

He's about eight years older than me and he always won. I never beat him at *Forza Motorsport 4*, not once, and I'd get super frustrated about it. We also played *Left 4 Dead*, *Aliens vs. Predator*, *Black Ops II* zombies and the other *Call of Duty* games of the time.

I even got to play *GTA V* sometimes, but only with the volume off, because my mum didn't want me hearing the swearing. Me and my brother would sneak it on. We got caught a few times.

Around 2013 or 2014 we both got our own consoles. The white one red ringed, which is when the lights around the power button go red and it stops working. We still have it, and it does boot at the moment, but the case is badly damaged and it'll probably red ring again.

## Where the idea came from

I collect consoles, and around February or March I'd bought a 360. Me and my brother played a few games from when we were little on it, and he started reminiscing. That's when I first thought of it.

I asked him what games he used to play, using my collection as a ploy so he wouldn't suspect anything. From that we got him *Midnight Club: Los Angeles*, *Black Ops II*, *Modern Warfare 3* and *Sonic Generations*.

## Picking the right 360

At first we planned to use an old white one, but most of them are unreliable. It depends on which motherboard is inside. Microsoft redesigned it a few times and each version has a name. Xenon, Zephyr and the early Falcons are the ones known for red ringing, and ours is a Zephyr.

People used to think it was the solder between the graphics chip and the board that failed, so they'd wrap the console in towels to overheat it and hope that fixed it (don't do that). The actual fault was inside the chip. The silicon sits on loads of tiny bumps of solder with a type of glue around them to support them, and the glue they picked went soft at the temperature the console normally runs at. Every time you played it and turned it off, it heated up and cooled down and the bumps moved slightly, until one cracked.

The best white one is the Jasper, because they'd fixed it by then. That makes them hard to find, and even a Jasper is a lot less reliable than a Trinity.

![The SoC from an Xbox 360 Slim: a square metal chip marked Microsoft, Xbox 360 and XCGPU, on a green circuit board.](./soc.webp)
*The SoC from another Slim, not his. Photo by [Raimond Spekking](https://commons.wikimedia.org/wiki/File:Xbox_360_S,_model_1439_-_motherboard_-_Microsoft_XCGPU_C-A02-0337.jpg), [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/), made smaller.*

Trinity is the first board they used in the Slim. The older consoles have the processor and the graphics as separate chips, and the Trinity has them both in one, which is called an SoC (system on a chip). Your phone has one too. It uses less power so it doesn't get as hot, and heat is what kills 360s.

Having them on the same chip actually made them faster at talking to each other than on the old consoles, which is a problem when all the games were made for the old speed. So Microsoft added a part to the chip that just slows it back down.

I got the Slim from CeX and used Bad Update to check which board it had. Bad Update is an exploit, so it uses a bug in the console to run your own software. If it had been a Corona, I would have returned it.

The Corona is the Slim board that came after the Trinity, and I don't like it because Microsoft hardened the security, which makes it harder to mod. The main way to mod a 360 back then was the Reset Glitch Hack (RGH). When the console turns on it checks that its own software is genuine, and with RGH you solder in a little chip that sends the processor a really quick reset signal in the middle of that check. It's too quick to restart the console, but it confuses the processor enough that it carries on as if the check passed.

The timing has to be exact, and the older boards made that easier. They had test points called POST_OUT that say which step of booting the console is on, so the chip could just count the steps. They also had a separate video chip called HANA, and modders used that to slow the processor down.

On the Corona, HANA got moved inside another chip, so that didn't work any more. On the later ones they took the tracks for POST_OUT off the board as well, so people had to make adapters that touch the processor directly. The cheaper 4 GB ones use a different type of memory chip for the console's software too, so the old tools couldn't read it.

People got around all of that. Then the Winchester came out, which is the board in the later versions of the last model, the 360 E. Even if you solder right up to the processor on one of those, POST_OUT gives one blip when it turns on and then nothing, because it's been locked in the factory. RGH needs those steps to count, so that was the end of it.

Mine was a Trinity.

I wanted to keep RGH as an option, but mainly I was thinking about Bad Update. It meant someone could end up making a softmod, which is a mod with no soldering, and I thought the Corona and the Winchester were probably where that would stop.

I bought the 250 GB hard drive separately, from a different CeX over 10 miles away.

## Taking it apart

I'd taken a few consoles apart before, including a 360, but never a Slim, so I followed a tutorial. The hardest part was getting the case to separate without breaking it.

![Me putting the fan back into an opened Xbox 360 Slim, its case parts, controller and hard drive laid out on the table.](../../projects/xbox-360-christmas/teardown.webp)

It was in decent condition, but full of dust. There was a thin layer over the whole board, and the heatsink fins were caked in it. The heatsink is the lump of metal that pulls the heat off the SoC so the fan can blow it out, and it can't do that very well when it's clogged. The outside was just mucky, nothing major.

After cleaning it I put new thermal paste on the SoC. It's a grey paste that goes between the chip and the heatsink. Neither of them is perfectly flat, and the tiny gaps trap air, which is bad at moving heat. The paste dries out with age, and this is an old console.

## The box and the controller

I found an original Kinect bundle box for it, cleaned that up too and worked out how to fit everything inside, Kinect included.

![The box I bought for it: an original Xbox 360 Slim Kinect bundle box, with Kinect Adventures! on the front.](../../projects/xbox-360-christmas/box.webp)
![Working out the layout inside the box: the Kinect at the back, with a game steelbook in front.](../../projects/xbox-360-christmas/layout.webp)

![The controller's thumbsticks: the old one on the left, its rubber worn smooth and patchy, and the new one on the right.](../../projects/xbox-360-christmas/thumbsticks.webp)

I also bought some play and charge kits, which are rechargeable battery packs that go in the controller and charge over a cable. Microsoft's own pack is just two AA sized nickel batteries sealed in a plastic case, with a chip for the charging, so if one battery goes the whole pack is done. A few months into testing, the ones I bought died entirely and stopped charging, so I had to return them. In the end I just bought modern rechargeable AAs from IKEA. They're nickel as well, but they're loose, so if one dies you only swap that one. I replaced the controller's thumbsticks too, because the rubber was worn.

## The software

I did all the software. It's softmodded, so there's no soldering and it's all done with exploits. A 360 normally only runs stuff that Microsoft has signed, and this gets around that. It boots into Aurora, which is a custom dashboard.

I wanted it to have the original 2005 boot animation, not the newer one from the Kinect days. That took ages.

At first I used [ABadAvatar](https://github.com/shutterbug2000/ABadAvatar) with a plugin called FakeAnim. FakeAnim doesn't change the boot animation, it plays a video after the console has loaded, and the video has to be in WMV 9, which is a Windows format from the early 2000s. I got a video of the 2005 boot animation from YouTube, so it needed converting.

For that I had to use Windows Media Encoder 9 Series, which is about as old as WMV 9 is. My PC only has Linux on it, so I ended up running it in Windows 11 on my laptop, with some very specific settings. The first time it played, the picture looked bad. Turning the quality up gives the 360 more to do every second and it starts to struggle, so I had to tweak it until it looked good and still played properly. I was very pleased when it did.

It could only play once the exploit had run though, so you'd see the normal boot animation first and then the 2005 one.

Midway through the project, [Peer Pressure](https://github.com/grimdoomer/Xbox360PeerPressure) came out. The exploit was brand new, which was exciting, and I was debating whether it would be easier for my brother. He's less tech-savvy than me, so it needs to just work.

Starting up with ABadAvatar is confusing. The console starts like normal, then the exploit runs at the profile screen, and that happens every time you turn it on. If you press the wrong thing you can interrupt it. Peer Pressure stays installed and runs before anything shows on the screen, so he just presses the power button.

It works by changing something at the exact moment the console is reading the hard drive. If it misses, the console restarts and it tries again by itself. You need a normal spinning hard drive for it, because most SSDs are too fast and it misses its chance.

It doesn't work on the Corona or the Winchester, because Microsoft fixed that bug in the hardware. Peer Pressure didn't even exist when I was checking for a Trinity, so being picky paid off.

In the end I didn't need the YouTube video at all. Peer Pressure can run the real boot animation, which is a XEX (the 360's version of an app) that the console plays in real time. Every 360 does that when it starts, this one just plays the old version.

Switching was easy, but it meant giving some things up. I had a custom guide, which is the menu you get from the middle button, styled like the New Xbox Experience from 2008. It needs DashLaunch and Peer Pressure doesn't support that, so it had to go. The dashboard still has that look, just not the guide.

## Cutting a window in it

![Cutting along the Xbox 360 Slim's side panel with a scoring knife, by torchlight.](../../projects/xbox-360-christmas/window-cutting.webp)

The window was mine and my mum's idea. We used to do craft projects together when I was little, but we'd never modded a console.

My mum did the cutting and gluing and everything else was a joint effort. She used a plastic scoring knife on the case and the perspex, which you run along the same line until it's through. Doing both took a good hour. The cutting went fine, and after that the edge needed sanding.

![Sanding the edge of the hole in the Xbox 360 Slim's side panel.](./sanding.webp)

We had to remove the RF shield because it would have been in the way of the window and the LEDs. It's a metal cover over the board that blocks radio noise. Everything in a console is switching on and off millions of times a second and that gives off a bit of interference, so the shield keeps it away from things like your Wi-Fi and keeps other noise out. Taking it out can be a problem with the old analogue cables, where the noise can show up in the picture. We're using HDMI, which is digital, so it won't affect the picture.

![The Xbox 360 Slim with its case off, an LED strip glowing blue around the disc drive and the fan.](../../projects/xbox-360-christmas/leds-inside.webp)
![The Xbox 360 Slim from above, the lights showing through the hole for the window.](../../projects/xbox-360-christmas/window-top.webp)

![Gluing the clear window onto the inside of the side panel with a hot glue gun, Leeds United stickers beside the vents.](../../projects/xbox-360-christmas/window-gluing.webp)

The lights ripped while we were putting them on. My mum was trying to avoid a screw hole and they snagged on the metal around the disc drive, so we had to splice the strip back together. They're RGB and have a remote. They're powered by a USB port in the back, with a hole in the case for the wire. Then we glued the window on.

## The stickers

![The finished Xbox 360 Slim: Leeds United stickers lit up inside the window, more stickers and Sonic badges on the case, and a LEGO man in a Leeds United shirt with a trophy.](../../projects/xbox-360-christmas/finished.webp)

The stickers are all things my brother likes. He supports Leeds United and Leeds Rhinos, and he liked Sonic as a kid. We bought them whenever we saw them in shops, nowhere specific, and me and my mum decided together where they'd all go.

We had the LEGO man with the trophy custom made at the LEGO shop. He's wearing a Leeds United style top with my brother's name and the number 7 on it. My brother used to play as number 7 when he was a kid, and it's one of the numbers he always gets on his real football shirts.

My mum's favourite part was doing the project with me.

## Christmas Day

![The presents wrapped up in Christmas paper with a big red bow.](../../projects/xbox-360-christmas/wrapped.webp)

The console was hidden under my mum's bed in a bin bag, and we only worked on it when we knew my brother wouldn't be home, so there were no close calls. He had no idea before he unwrapped it.

He didn't know it was custom until he opened the box.

![My brother opening the Xbox 360 box on Christmas Day, the stickered console and the LEGO man inside, wrapping paper on the floor.](./opening.webp)

He was amazed, he thought it was really cool, and he recognised the old boot animation too. He was excited to play games he hadn't played since he was a kid, and he went for *Aliens vs. Predator*, which was one of mine.

After months of work, I was thrilled it was finally in his hands.

## Would I do it again?

Maybe. I might make something like it in the future.

I'm very proud of how the whole project came together, and modding a 360 was easier than I thought it would be. I do wish I'd been able to finish customising the UI. I also wanted a new lid for the disc drive so you could see the disc spinning, but my friend had problems 3D printing it, so that got scrapped. The stickers look just as good, if not better.

If you want to make something like this, just go for it and try your best. Even if some of it is messy or janky, they'll still love it.

There's a shorter version of all this on [the project page](/projects/xbox-360-christmas/).
