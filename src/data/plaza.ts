// The home page plaza: which links become glass cubes, how they look, and who stands in the middle.
import type { CubeStyle, MiiLook } from '../components/plaza/types';

/**
 * The plaza's blocks, in slot order: back row (4), the two sides, then the front row (whose middle
 * two are the most prominent). The first FEATURED slots show random blog posts and projects, a new
 * pick on each visit; the rest are one block per link here, keyed by href. Labels come from NAV
 * and FOOTER_NAV in src/site.ts, or `label` for links that are not in either. Art for each lives
 * in public/plaza/icons/, named after the href (e.g. `/apps/music/` is `apps-music.webp`). An app's block
 * links to the app itself, or to its placeholder until it is built.
 */
export const FEATURED = 1;

export const CUBES: Record<string, CubeStyle> = {
  // The big block beside Music: the photo gallery, taped off until it's built (SHUT in src/site.ts).
  '/gallery/': { label: 'Gallery', icon: 'blocks', colors: ['#5fd6a9', '#1f9a6e'] },
  '/contact/': { label: 'Contact', icon: 'envelope', colors: ['#62c4ff', '#2380dc'] },
  '/apps/music/': { label: 'Music', icon: 'music', colors: ['#ff8fc4', '#dd3f85'] },
  '/timeline/': { icon: 'flag', colors: ['#5fd16f', '#1f9457'] },
  '/blogs/': { icon: 'pencil', colors: ['#ff9d52', '#ee4a4f'] },
  '/about/': { icon: 'smile', colors: ['#ffd23f', '#f29a12'] },
  '/cv/': { label: 'CV', icon: 'doc', colors: ['#9fb0c8', '#526984'] },
  '/projects/': { icon: 'code', colors: ['#45d3c6', '#1c6fd0'] },
  '/apps/': { icon: 'apps', colors: ['#b184ff', '#6a3fd6'] },
};

/** Blocks that trade places on a wide screen, by href. A phone keeps the order of CUBES. */
export const WIDE_SWAPS: [string, string][] = [
  ['/gallery/', '/apps/music/'],
  ['/blogs/', '/cv/'],
];

/**
 * Miis are Wii U / 3DS Mii data. Drop Mii QR code images (from a 3DS, a Wii U, Miitomo or any site
 * that shares them) into src/data/miis/: each one joins the crowd. ME and HERO take either one of
 * those file names or a Mii code copied from /mii/.
 */

/** You, front and center. */
export const ME = 'Coburn.png';

/** Up to nine friends who stand around you and applaud. With fewer than seven, the crowd fills in. */
export const HERO: string[] = ['Ava.png', 'Jensen Huang.ffsd', 'Michael Jackson.png', 'Heisenberg.png'];

/**
 * The DJ: stands under the Music block with a boombox on their shoulder, bobbing while music
 * plays, says each new track, and opens the player when pressed. A file name or a Mii code, as
 * above; empty for a random Mii.
 */
export const DJ = 'Hatsune Miku.png';

/**
 * What a QR code can't carry, by file name in src/data/miis/: Switch colors, a second eye color, a
 * headset, a ponytail, a hairstyle without its bun (MiiLook in plaza/types.ts).
 */
export const LOOKS: Record<string, MiiLook> = {
  'Hatsune Miku.png': { parts: { hair: { color: 61 }, eyebrow: { color: 61 } }, headset: '#39c5bb' },
  'Gumi.png': { parts: { hair: { color: 69 }, eyebrow: { color: 69 } } },
};

/**
 * Who dances either side of the DJ while music plays, left then right as you look at them. Each
 * is made here: a Mii to start from (a file name or a code) with the parts that change.
 */
export const BACKUP: (MiiLook & { name: string; from: string })[] = [
  {
    name: 'Akita Neru',
    from: 'Hatsune Miku.png',
    parts: {
      hair: { type: 103, color: 85 },
      eyebrow: { color: 85 },
      eye: { color: 90 },
      personal: { favoriteColor: 10 },
    },
    ponytail: '#fff27e',
    noBun: true,
    prop: 'phone',
  },
  {
    name: 'Kasane Teto',
    from: 'Hatsune Miku.png',
    parts: {
      hair: { type: 29, color: 31 },
      eyebrow: { color: 31 },
      eye: { color: 20 },
      personal: { favoriteColor: 11 },
    },
    headset: '#ff4a5c',
    noBun: true,
    prop: 'baguette',
  },
];

/**
 * Now and then the DJ and their dancers dance the Ievan Polkka from Hatsune Miku's Project DIVA
 * video together (plaza/motion.ts). To these tracks, by YouTube video id, they dance it all the
 * way through.
 */
export const POLKA = ['widZEAJc0QM'];

/**
 * To these tracks, by YouTube video id, the DJ and their dancers dance Kasane Teto's Tetoris spin
 * all the way through (plaza/motion.ts), each with a mic. Listed with each are the stretches of its
 * video (seconds from, to) where Teto stops turning: the title card, the empty screen of the break
 * and the last pose. There the stage stops too, square on with the mic up.
 */
export const TETORIS: Record<string, [number, number][]> = {
  Soy4jGPHr3g: [
    [0, 1.4],
    [73.8, 74.7],
    [140.1, 999],
  ],
};

/**
 * The DJ's boombox: 'model' is Supersiv11's low poly boom box (public/plaza/boombox.glb, CC BY),
 * 'drawn' is built in code in the plaza's own style (plaza/boombox.ts).
 */
export const BOOMBOX: 'model' | 'drawn' = 'model';

/**
 * The plaza's music once its opening is over (plaza/audio.ts): the Wii U recording plays its opening,
 * then, where it would start to loop, blends into `focused` while the site's tab is the one in front,
 * or `away` while another tab or window is, crossfading as the visitor comes and goes. Each is an
 * audio file in public/media/ and the seconds it loops between (the whole file if left out), or null
 * for the recording's own loop. `away` null plays `focused` throughout.
 *
 * The Wii U Menu's two versions, cut to one loop each with a blended join and half a second of the
 * loop itself either side of the markers, so an MP3 decoder's padding is never heard: In Use 63.00 s,
 * Not In Use 80.83 s, at their own lengths (they run at different speeds, so they crossfade rather
 * than swap in step). Raised 3.6 dB to sit level with the plaza's recording.
 */
export interface PlazaTrack {
  src: string;
  loop?: [number, number];
}
export const PLAZA_MUSIC: { focused: PlazaTrack | null; away: PlazaTrack | null } = {
  focused: { src: '/media/wiiu-menu-in-use.mp3', loop: [0.5, 63.5] },
  away: { src: '/media/wiiu-menu-not-in-use.mp3', loop: [0.5, 81.332333] },
};

/**
 * Crowd size, not counting the group in the middle (or the DJ's stage). It starts at `desktop` or
 * `mobile`; if a device then runs slow for long (plaza/main.ts), Miis leave a few at a time, down to `min`.
 */
export const CROWD = { desktop: 110, mobile: 70, min: 60 };

/**
 * What your Mii says first on every visit, one picked at random, before anyone else in the plaza
 * speaks. Keep each to about 70 characters: a bubble shows three lines. The Konami code one is
 * true: typing it on the plaza starts a party (plaza/main.ts).
 */
/**
 * While the site is under construction (UNDER_CONSTRUCTION in src/site.ts): what your Mii may open
 * with besides WELCOME (WELCOME alone until About opens), and what the crowd says meanwhile, only
 * ever under blocks still shut. About 70 characters each, as WELCOME. When a section opens, take out
 * any line here that names it (AGENTS.md, Opening a section).
 */
export const WIP_WELCOME: string[] = [
  "Hi! I'm still building this site. Make yourself at home in the plaza.",
  'Pardon the cones! Most of the site is still under construction.',
  "You're early! Most of the site is behind caution tape for now.",
  "Welcome! Not everything's finished, but the Miis are ready to be thrown.",
  'Hard hat zone! More pages are coming soon.',
  "Oh, a visitor! Excuse the mess, I'm still putting the place together.",
];

/**
 * Pictures the crowd shows instead of saying something: a bubble with just the picture in it, under
 * any block, as CHATTER. Put the files in public/plaza/pictures/. Each shows cropped to 16:10 (as
 * 1600 by 1000, say), so a wide shot suits it best; `alt` describes it for anyone who can't see it.
 * `href` is where a tap goes: one of the site's pages, said under that page's block if it has one,
 * or by default the block it's said under (the work in progress page while that's shut).
 * `ink` is a Miiverse-style drawing instead: 320 by 120, black on transparent, shown whole and pixel
 * sharp, and turned white at night. Drawings are better sent through Plaza Doodles now: approved
 * there, they join these by themselves (main.ts), as the Nando's one has (worker/seed.js).
 */
export const PICTURES: { src: string; alt: string; href?: string; ink?: boolean }[] = [];

/**
 * What the crowd chats about the rest of the time, whatever's open: plaza life, being a Mii, games
 * and Coburn. Said under any block, a turn among the bubbles about the site's pages. About 70
 * characters each, as WELCOME.
 */
export const CHATTER: string[] = [
  "Rumour has it holding X does something. I'd rather not find out.",
  "Whatever you do, please don't shake your phone. Trust me.",
  "Last time someone held X, I landed on the Music block. Took ages to get down.",
  'Shaking your phone is not a polite way to say hello.',
  "I've got my feet planted, just in case someone presses X.",
  "Nice weather in the plaza today. It's always nice weather in the plaza.",
  "Has anyone seen my hat? I've been looking for ages.",
  "I keep walking in circles. I think that's just how the plaza works.",
  "Whoever keeps picking me up: please stop. Or don't. I'm not sure.",
  "I've been standing here so long my legs forgot how to walk.",
  'Is it just me, or does the floor look extra shiny today?',
  'I came here for five minutes. That was three hours ago.',
  "Someone waved at me earlier. I waved back. We're friends now.",
  "I'm mostly head, and I'm fine with that.",
  'My eyebrows move by themselves sometimes. Is that normal?',
  "I tried to high-five someone. Turns out Miis don't have fingers.",
  'Do you think we look better in 3D or on a 3DS?',
  'I was made in a Mii Maker. My mum was a slider.',
  'If you throw me, aim for the soft bit of the floor.',
  'I miss Miiverse. We had so much to say.',
  'Anyone else hum the Mii Channel music without noticing?',
  "StreetPass me sometime. I'll be right here. Always.",
  'I once beat a whole game without a strategy guide. True story.',
  'Coburn built this whole place. I just live here.',
  "Rumour is Coburn's restoring another console right now.",
  'I hear the Minecraft servers are busier than this plaza.',
  'Coburn keeps saying "just one more tweak". Weeks ago.',
  "The music changes when you look away. I've tested it. Many times.",
  'I tried counting everyone in the plaza. I lost count at seven.',
  "Which block do you think is the best one? I'm torn.",
  'Every time I blink, someone new has arrived.',
  "I'm not lost. I'm exploring. Slowly. In one spot.",
  "Someone said there's a Konami code here. I'm too scared to try.",
  'My favourite part of the day is when everyone claps at once.',
  "I don't know who the person in the middle is, but I like them.",
  'Sometimes I forget I have legs, then I fall over.',
  "I asked the floor how it stays so clean. It didn't answer.",
  "Do you ever think about how we're all made of circles?",
  "I've been practising my wave. Does it look natural?",
  'I sneezed earlier and the whole crowd looked at me.',
  "I'm told I have a personality. Nobody's said which one.",
  "If I stand still long enough, people think I'm a statue.",
  'Remember when you had to blow on cartridges? Good times.',
  "I'd trade all my coins for a working GamePad battery.",
  'Loading... still loading... ah, there we go.',
  'Have you tried turning it off and on again?',
  "I'm a Wii U Mii living in a browser. Life is strange.",
  'Somewhere, someone is still playing Wii Sports Resort.',
  "Coburn's server is up. I can tell. I can feel it.",
  "I saw Coburn with a screwdriver earlier. Something's getting modded.",
  'Coburn made a YouTube video once. Then another. Then another.',
  // Games: Nintendo, Minecraft, gaming life and retro.
  "I've been waiting for a Mii Maker sequel since 2012.",
  'Somewhere out there, a Wii Fit board is judging someone.',
  'I still think about the Wii Shop Channel music. Daily.',
  'The GamePad is just a really big remote if you think about it.',
  'If I collect enough coins, do I get an extra life?',
  'Every Mii secretly wants to be in Mario Kart.',
  "I saw a green pipe earlier. I didn't go in. Too risky.",
  'Tomodachi Life taught me how to be a good neighbour.',
  "Coburn's Minecraft server has more mods than this plaza has Miis.",
  "Don't dig straight down. Everyone knows that.",
  "I tried punching a tree. It didn't drop any wood.",
  'If you hear a hiss behind you, just keep walking.',
  "I'd trade my best shirt for a diamond pickaxe.",
  'Saved my game. Then saved it again, just in case.',
  "Five more minutes, then I'll stop. That was a lie.",
  "I play on easy mode and I'm proud of it.",
  'My controller has a drift. So do I, apparently.',
  'Achievement unlocked: stood in the plaza for a whole minute.',
  "Respawned. Didn't learn anything. Respawned again.",
  "I'm only one side quest away from finishing. Again.",
  'Pressing start to continue. Any second now.',
  "Coburn's got a console on the workbench again. Wonder which one.",
  'Nothing beats the sound of a game booting up.',
  "I've never been more scared than when a save file went missing.",
  'Original controllers only. The good ones still click right.',
  // The Xbox 360's Avatars.
  'Those Xbox Avatars have legs AND fingers. Show-offs.',
  'An Xbox Avatar tried to join the plaza. Their head was too small.',
  'Xbox Avatars had to pay for their clothes. We get ours free.',
  'I met an Xbox Avatar once. All they did was dance in a menu.',
  'Xbox Avatars have elbows. We have dignity.',
  'We were here first. The Xbox Avatars just copied our homework.',
  // GTA 6 (out 19 November 2026 on PS5 and Xbox Series, PC to come): refresh these as it ages.
  "GTA 6 finally came out and half the crowd hasn't been seen since.",
  'I waited through two delays for GTA 6. Worth it? Ask me in a year.',
  "Still waiting for GTA 6 on PC. The plaza's on PC and it runs fine.",
  'Eighty quid for GTA 6? I could buy a whole new Mii wardrobe.',
  "Coburn says Vice City is nice this time of year. Plaza's nicer.",
  "Lucia and Jason have a whole state to explore. I've got this floor.",
  "Someone's been playing GTA 6 since the 19th. They haven't blinked.",
  "Someone's doing a speedrun of GTA 6. They're still on the opening.",
  "I tried to steal a car in the plaza. There aren't any cars.",
  "Vice City has palm trees. The plaza has Miis. I know which I'd pick.",
  "Five stars in GTA 6 and you still won't find this plaza on the map.",
  'A Wii U tried running GTA 6. It crashed rendering the first palm tree.',
  "The Wii U and 3DS can't run GTA 6. Too many palm trees, apparently.",
];

/**
 * What the crowd says about sections that just opened, by path: said under that section's block and
 * linking to it. Only the newest opening's lines stay: when another section opens, its lines go here
 * and the earlier ones come out (AGENTS.md, Opening a section).
 */
/**
 * What the crowd says about an open section, under its block and linking to it, for as long as it's
 * open: lines of its own, beside its posts and pages. Keyed by the section's path.
 */
export const SECTION_TALK: Record<string, string[]> = {
  '/cv/': [
    "Coburn's CV comes as a PDF too. Very professional for someone surrounded by Miis.",
    "Front of house at Nando's! I hope my order's on its way.",
    'A Distinction and a Merit in Computing? I can barely count to ten.',
    "The CV says Coburn fixes consoles. Can they fix my legs? They don't bend.",
    "Coburn runs a server at home. I live in a browser, so we're even.",
    "Hiring? The CV block's right there. References available on request!",
    "Modded Minecraft servers on a CV. Now that's a real skill.",
    'Cooking and baking are on the CV. Bring snacks to the plaza next time.',
    "Spear, college, Nando's... Coburn's been busy. I've been standing here.",
    "Great reviews from customers on the CV! I'd give five stars too.",
    "I read the whole CV. Twice. There's not much to do in a plaza.",
  ],
};

/**
 * Said by anyone in the crowd while X is held and the plaza shakes, before everyone is thrown:
 * `mild` early in the charge, `strong` past a third of it and `wild` near the end.
 */
export const SHAKING = {
  mild: [
    'Huh? Did the floor just move?',
    'Is it me, or is everything wobbling?',
    'Whoa, is that an earthquake?!',
    'Is someone shaking the GamePad?',
    'Did somebody drop the console?',
    'I felt that. Did you feel that?',
    'Probably just the fan spinning up.',
    'Everybody stay calm!',
    'Feels like a Wii Remote rumble.',
    'Did someone just bump the table?',
    'Hang on, why is my hat sliding?',
    'Was that thunder? Indoors?',
    "Okay, who's jumping up and down?",
    'I think the plaza needs a new wrist strap.',
    'Everyone just keep walking. Act natural.',
    'Is this a new Wii Fit exercise?',
    'Is the disc drive meant to sound like that?',
  ],
  strong: [
    'The whole plaza is shaking!',
    'Hold on to something!',
    "I don't like where this is going...",
    'My legs are wobbling!',
    "It's getting stronger!",
    'Who keeps holding X?!',
    'Not again!',
    'Somebody let go of the X button!',
    "I can't keep my balance!",
    'This is worse than a system update!',
    'My eyebrows are shaking off my face!',
    'Everyone hold hands!',
    'Why is it always the plaza?',
    'I just got my hair how I like it!',
    'Not the blocks! Anything but the blocks!',
    'Who put the plaza in a tumble dryer?',
    "I wish I'd stayed in the Mii Maker.",
    'Someone call Coburn!',
  ],
  wild: [
    'Brace yourselves!',
    "Uh oh. I think we're about to go flying.",
    "We're all going to be launched!",
    'Please, not the blocks too!',
    'AAAAAAAH!',
    "Tell my Miiverse friends I'll miss them!",
    'Hold on to your hats!',
    'Here we gooo!',
    "I'm not ready!",
    'This is it, everyone!',
    'Goodbye, cruel plaza!',
    'See you all on the other side of the screen!',
    'I regret nothing! Except standing here.',
    'Mamma mia!',
    'Tell my Mii Maker I loved them!',
    "I can see my house from... wait, I don't have a house.",
    'Somebody press Home!',
    'WHY IS IT STILL GOING?!',
  ],
};

export const JUST_OPENED: Record<string, string[]> = {
  '/projects/': [
    "The cones are off the Projects block! Go see what Coburn's built.",
    "I read about Coburn's home server. It runs more than I do.",
    'Fifteen services on one tiny PC? I can barely run one plaza.',
  ],
};

export const WIP_TALK: string[] = [
  'Is anything behind these blocks yet?',
  'I tapped one of the blocks. Just cones.',
  'Who keeps putting caution tape on everything?',
  'Do you think the pages will be done this week?',
  "Pretty sure it's traffic cones all the way down.",
  'Under construction. Again.',
  'I came for the blog and found a cone.',
  'At least the plaza works!',
  "Don't touch the tape. It's load-bearing.",
  "Coburn says it'll be worth the wait.",
  "I'm just here for the floor. It's a nice floor.",
  'Check back soon, they said.',
  'Hard hats on, everyone.',
  "I've been waiting here since the page loaded.",
  'Where did the music go? Coming soon, apparently.',
  "I asked the cone when it'll be done. No answer.",
];

export const WELCOME: (string | { text: string; href: string })[] = [
  // Plain hellos.
  'Hi, welcome to my plaza! Tap a block to look around.',
  'Hey, thanks for stopping by. Make yourself at home.',
  'Oh, a visitor! Pick a block, any block.',
  'Welcome in. Everyone here is a real Mii, a few of them famous.',
  "Hi, I'm Coburn! Welcome to my little corner of the internet.",
  // About Coburn.
  'Welcome to the finest Mii plaza in Leeds. Possibly the only one.',
  "Welcome in! Table for one? Sorry, Nando's habit.",
  "Hot, extra hot or lemon and herb? Oh, you're here for the website. Welcome!",
  'Welcome! I fix old consoles for fun. This plaza is the Wii U that never breaks.',
  'Hey! My Wii U GamePad still works. I made sure of it.',
  'Welcome! I self-host half my life, but this plaza lives in the cloud.',
  "Hey! If you're here for modded Minecraft, you're in the right plaza.",
  "Ask me about Minecraft mods. Actually, don't. We'll be here all day.",
  'Creeper? Aw man. Oh, hi! Welcome!',
  "Hey! I make YouTube videos now and then, when I'm not building plazas.",
  // The Wii U.
  'Welcome! No need to sync a Wii Remote. Just tap.',
  "Hi! Pretend you're holding a GamePad. Feels right, doesn't it?",
  "Welcome to the plaza! Miiverse may be gone, but we're still here.",
  'Hey! The Wii U Menu took this long to load too. Welcome!',
  "Welcome! Please don't drop the GamePad. It's the only one.",
  'Welcome back to 2012. Mind the charging cable.',
  "Fun fact: the Wii U only took one GamePad at a time. I'm still upset.",
  "Hi! You're my favourite visitor. Don't tell the Wii Remote.",
  "Welcome! I'd post about this on Miiverse, if it still existed.",
  'Hey! Turn the volume up. The Wii U Menu music is the best part.',
  // Puns and nonsense.
  'Welcome! Mii casa es su casa.',
  'You look nice today. Yes, you, behind the screen.',
  "I'd shake your hand, but Miis don't really have fingers.",
  'Fun fact: I am mostly head.',
  'This plaza runs on three.js, WebAssembly and vibes.',
  'No ads here. Just Miis. So many Miis.',
  'Please keep your Miis inside the plaza at all times.',
  'Go ahead, pick someone up. They love it. They told me.',
  'I have been standing here since the page loaded. Please send snacks.',
  'Throw someone across the plaza. They respawn. Probably.',
  'I fell out of the sky for you. The least you can do is click something.',
  // Easter eggs and references.
  'Up, up, down, down, left, right, left, right, B, A. Go on, try it.',
  'Kept you waiting, huh?',
  'A wild visitor appeared!',
  'Hey! Listen!',
  'StreetPass! You met a new Mii: me.',
  'Achievement unlocked: found the website.',
  'You feel like you are going to have a good time.',
  'The Mii Channel music is playing in your head now. You are welcome.',
];
