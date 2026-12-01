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
  // Hidden until they're made mine: the radio needs my own playlist, the terminal my own notes.
  { id: 'music', label: 'Music', description: 'An iTunes-style radio with Cover Flow that keeps playing as you move around the site.', href: '/apps/music/', hidden: true },
  // Hidden while it's built: the drawing screen first, then posting and the board (docs/planned-features.md).
  { id: 'doodles', label: 'Plaza Doodles', description: 'Leave a drawing for the plaza, as on Miiverse, signed by one of the plaza\'s Miis.', href: '/apps/doodles/', hidden: true },
  { id: 'terminal', label: 'Terminal', description: 'A command line over the whole site, with a real Linux to boot and things hidden in it.', href: '/apps/terminal/', hidden: true },
];

/** The apps on show: everything not `hidden`. */
export const APPS: App[] = ALL.filter((app) => !app.hidden);
