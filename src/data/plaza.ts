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
  '/games/': { label: 'Games', icon: 'gamepad', colors: ['#ff6464', '#cf2238'] },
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
  ['/games/', '/apps/music/'],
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
export const HERO: string[] = ['Ava.png', 'Jensen Huang.ffsd'];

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

/** Crowd size, not counting the group in the middle. */
export const CROWD = { desktop: 110, mobile: 70 };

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
 * What the crowd says about sections that just opened, by path: said under that section's block and
 * linking to it. Only the newest opening's lines stay: when another section opens, its lines go here
 * and the earlier ones come out (AGENTS.md, Opening a section).
 */
export const JUST_OPENED: Record<string, string[]> = {
  '/about/': [
    "The About page is open! Now we know who's behind all the cones.",
    'Coburn has an About page now. Go and say hi!',
    'Did you know Coburn mods consoles? It says so on the About page.',
    'The About page says Coburn runs modded Minecraft servers!',
    "Read the About page yet? Coburn's from Leeds, apparently.",
  ],
  '/contact/': [
    'Contact is open now. You can finally send Coburn a note.',
    'The envelope block works! Drop Coburn a line.',
    'Found Coburn on YouTube through the Contact page.',
    "Coburn's socials are all on the Contact page now.",
    'Someone finally fixed the envelope block. Come and say hello.',
  ],
};

export const WIP_TALK: string[] = [
  'Is anything behind these blocks yet?',
  'I tapped one of the blocks. Just cones.',
  'Who keeps putting caution tape on everything?',
  'I heard the CV is coming soon.',
  'Do you think the pages will be done this week?',
  "Pretty sure it's traffic cones all the way down.",
  'Under construction. Again.',
  'I came for the blog and found a cone.',
  'At least the plaza works!',
  "Someone said there's a Wii U project in here somewhere.",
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
  // Puns and nonsense.
  'Welcome! Mii casa es su casa.',
  'You look nice today. Yes, you, behind the screen.',
  "I'd shake your hand, but Miis don't really have fingers.",
  'Fun fact: I am mostly head.',
  'This plaza runs on three.js, WebAssembly and vibes.',
  'No ads here. Just Miis. So many Miis.',
  'Please keep your Miis inside the plaza at all times.',
  'Go ahead, pick someone up. They love it. They told me.',
  // Unhinged.
  'I have been standing here since the page loaded. Please send snacks.',
  "The crowd is friendly. Mostly. Don't look at the one in the back.",
  'Throw someone across the plaza. They respawn. Probably.',
  'Every Mii here knows what you did. Welcome anyway!',
  'I fell out of the sky for you. The least you can do is click something.',
  // Easter eggs and references.
  'Up, up, down, down, left, right, left, right, B, A. Go on, try it.',
  'The cake is a lie. The projects are real, though.',
  'Rise and shine, visitor. Rise and... shine.',
  'In my restless dreams, I see this plaza.',
  "It's dangerous to go alone! Take a block.",
  'Kept you waiting, huh?',
  'A wild visitor appeared!',
  'Thank you, visitor! But your project is in another block.',
  'Hey! Listen!',
  'Would you kindly tap a block?',
  'Stay a while and listen.',
  'Praise the sun! Then come check out the blog.',
  'You feel like you are going to have a good time.',
  'All your base are belong to us. Welcome!',
  "It's-a me!",
  'StreetPass! You met a new Mii: me.',
  'Achievement unlocked: found the website.',
  'This is a safe room. The typewriter is broken, sorry.',
  'The Mii Channel music is playing in your head now. You are welcome.',
];
