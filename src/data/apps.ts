// The apps on /apps/, in order. Each has a tile from CUBES in plaza.ts or TILES in sections.ts, keyed
// by appPath(): its `href`, else its anchor on /apps/ (`/apps/#<id>`). An app marked `soon` gets a
// placeholder screen at its href (pages/apps/[app].astro) until it is built; drop `soon` and give it
// a page of its own when it is.
export interface App {
  id: string;
  label: string;
  description: string;
  href?: string;
  /** Not built yet: its href shows a placeholder and its channel says Soon. */
  soon?: boolean;
  /** Left out everywhere for now (the Apps page, search, the plaza): it stays in the repo, ready. Its page stays shut too (SHUT in site.ts). */
  hidden?: boolean;
}

/** The path an app's tile, block and art are keyed by. */
export const appPath = (app: App) => app.href ?? `/apps/#${app.id}`;

const ALL: App[] = [
  {
    id: 'mii',
    label: 'Mii Studio',
    description: 'Inspect any Wii U / 3DS Mii in 3D, decode QR codes, pick a plaza Mii or make a new one.',
    href: '/mii/',
  },
  // Hidden until it's made mine: the radio needs my own playlist.
  { id: 'music', label: 'Music', description: 'An iTunes-style radio with Cover Flow that keeps playing as you move around the site.', href: '/apps/music/', hidden: true },
  { id: 'doodles', label: 'Plaza Doodles', description: 'Draw in black and white pixels, as on Miiverse, on your screen or a 3DS, and save it.', href: '/apps/doodles/' },
  { id: 'booth', label: 'Mii Photo Booth', description: 'Put up to three plaza Miis in front of a backdrop and take their picture.', href: '/booth/' },
  { id: 'photo', label: 'Photo Mode', description: 'Fly a camera round the plaza, freeze time, move the Miis and take a photo.', href: '/photo/' },
  { id: 'checker', label: "Buyer's Check", description: 'What to check before you buy a used console.', href: '/checker/' },
  { id: 'which', label: 'Which Model Is It?', description: 'Tell which version of a console it is without opening it.', href: '/which/' },
  { id: 'cards', label: 'Right Card', description: 'Which memory card or USB drive a console takes, and how to format it.', href: '/cards/' },
  { id: 'parts', label: 'Lost Parts', description: 'What a loose charger, lead, controller or memory card is, from the number on it.', href: '/parts/' },
  { id: 'wrong', label: "What's Wrong?", description: "What a console's light, beep or error code means, and what to try first.", href: '/wrong/' },
  { id: 'care', label: 'Shelf Care', description: 'What to do before you put a console away, so it still works later.', href: '/care/' },
  { id: 'wipe', label: 'Clean Slate', description: 'What to do before you sell a console, so your account and saves stay yours.', href: '/wipe/' },
];

/** The apps on show: everything not `hidden`. */
export const APPS: App[] = ALL.filter((app) => !app.hidden);
