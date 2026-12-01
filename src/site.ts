// Site-wide identity, navigation, social links and booking settings.

/**
 * While true, the site is under construction: the plaza and its lobby stay up, but every block and
 * lobby link shows the work-in-progress icon and leads to /wip/, and the plaza says nothing about the
 * site's pages. The Worker (worker/index.js) also serves the /wip/ page in place of every other page,
 * by its own switch, `WIP` in wrangler.jsonc. Set both to false to open the site. Nothing else is
 * removed while it's on: every page and its art stay in the repo, ready.
 */
export const UNDER_CONSTRUCTION: boolean = true;
/** Where everything leads while UNDER_CONSTRUCTION, and the art that stands in for every block. */
export const WIP = { href: '/wip/', art: '/plaza/icons/wip.webp', lobby: '/art/lobby/wip.webp' };

/**
 * The sections already open while the site is under construction: their pages are live (and
 * everything under them), and their plaza block, lobby link and menu tile get their own art back.
 * Add a section's path here when it's ready. The Worker reads this list too, from /open.json.
 */
export const OPEN: string[] = ['/about/', '/contact/', '/cv/', '/privacy/', '/credits/', '/welcome/', '/apps/', '/mii/', '/projects/'];

/** Pages under an open section that stay shut while the site is under construction: the hidden apps (`hidden` in data/apps.ts). The Worker reads this too. */
export const SHUT: string[] = ['/apps/music/', '/apps/terminal/', '/apps/miiverse/'];

/** Whether a page is open: always, once the site is; while it's under construction, if its section is in OPEN and it isn't in SHUT. */
const under = (href: string, path: string) => href === path || href.startsWith(path);
export const isOpen = (href: string) => !UNDER_CONSTRUCTION || (OPEN.some((path) => under(href, path)) && !SHUT.some((path) => under(href, path)));

/**
 * What the start screen's speech bubble says over your floating Mii (plaza/Lobby.astro): what the
 * site is and what to do. Gone once the plaza starts.
 */
export const INTRO = {
  title: "Hi, I'm Coburn!",
  text: "This is my personal site: a Wii U style plaza full of Miis. I share what I'm up to here, from self-hosting and console modding to modded Minecraft servers. Tap anywhere to jump in, or pick a page from the menu.",
  /** Where the bubble leads, to read more about the site, and what a screen reader hears it as. */
  href: '/welcome/',
  more: 'Find out more about the site',
  /** Shown after it while the site is under construction. */
  wip: "It's still under construction, so some pages aren't open yet.",
};

export const SITE = {
  url: 'https://www.coburnstaniland.com',
  title: 'Coburn Staniland',
  description: "I'm Coburn from Leeds. I work at Nando's, and outside of work I'm self-hosting things, modding and collecting consoles, and making and hosting modded Minecraft servers.",
  locale: 'en_US',
  lang: 'en',
};

export const AUTHOR = {
  name: 'Coburn Staniland',
  alternateName: ['Coburn', 'Urlifeisstupid1'],
  // No job line yet: with no company, it reads as is (About, CV).
  jobTitle: 'Under construction',
  worksFor: { name: '', url: '' },
  alumniOf: { name: 'Your School' },
  email: 'contact@coburnstaniland.com',
  location: 'Leeds',
  knowsAbout: ['Self-hosting', 'Console modding', 'Minecraft servers', 'Linux', 'Wii U homebrew'],
};

/** Your profiles. Rendered on About and Contact, and used as schema.org sameAs. */
export const SOCIALS = [
  { platform: 'YouTube', handle: '@Urlifeisstupid', url: 'https://www.youtube.com/@Urlifeisstupid' },
  { platform: 'Instagram', handle: '@coburn30107', url: 'https://www.instagram.com/coburn30107/' },
  { platform: 'Matrix', handle: '@urlifeisstupid:coburnstaniland.com', url: 'https://matrix.to/#/@urlifeisstupid:coburnstaniland.com' },
  { platform: 'LinkedIn', handle: 'coburn-staniland', url: 'https://uk.linkedin.com/in/coburn-staniland-15520a357' },
  { platform: 'GitHub', handle: '@Urlifeisstupid1', url: 'https://github.com/Urlifeisstupid1' },
];

/**
 * Profiles with no page to link to, only a name to look up: shown beside SOCIALS (About, Contact)
 * as a button that copies the name. `host` picks the platform's mark (lib/platforms.ts).
 */
export const HANDLES = [{ platform: 'Discord', handle: 'urlifeisstupid_alt', host: 'discord.com' }];

/** Where people can chip in for the work. Rendered on About under Socials, where the footer's Support goes, and in the lobby (`short` under its mark on a phone). */
export const SUPPORT: { platform: string; short: string; url: string }[] = [];

export const NAV = [
  { label: 'Blog', href: '/blogs/' },
  { label: 'Projects', href: '/projects/' },
  { label: 'Timeline', href: '/timeline/' },
  { label: 'About', href: '/about/' },
  { label: 'Apps', href: '/apps/' },
];

/**
 * The home page's menu beside your floating Mii, for visitors who would rather not play
 * (plaza/Lobby.astro): every block in the plaza with a page behind it. `wide` links show on big screens only; they stay in the page for crawlers.
 */
export const LOBBY_NAV: { label: string; href: string; wide?: boolean }[] = [
  ...NAV,
  { label: 'CV', href: '/cv/' },
  { label: 'Contact', href: '/contact/' },
  { label: 'Music', href: '/apps/music/' },
];

/**
 * The lobby's other column, on the right on a big screen: things you've built, with an icon and, on a
 * phone where it's a caption under the icon, a short name. The featured projects come first on their
 * own (`featured` and `lobby` in a project's frontmatter); anything else built, such as another site,
 * goes here.
 */
export const LOBBY_BUILT: { label: string; short: string; href: string; icon: string }[] = [];

/** The footer at the end of every page. Home is the plaza, settled (see the TV's plaza button). */
export const FOOTER_NAV = [
  { label: 'Home', href: '/#0' },
  { label: 'About', href: '/about/' },
  { label: 'Blog', href: '/blogs/' },
  { label: 'Projects', href: '/projects/' },
  { label: 'Timeline', href: '/timeline/' },
  { label: 'Apps', href: '/apps/' },
  { label: 'Privacy', href: '/privacy/' },
  { label: 'Credits', href: '/credits/' },
  { label: 'RSS', href: '/blogs/index.xml' },
];

/**
 * PostHog analytics (src/scripts/analytics.ts): the EU project's key, the first-party proxy that
 * carries everything to it, and the app its links open. Empty `key` turns analytics off.
 */
export const POSTHOG = { key: '', host: 'https://eu.i.posthog.com', ui: 'https://eu.posthog.com' };

/**
 * Other repos served under this domain whose names have capitals. GitHub Pages matches addresses
 * exactly, so the 404 page sends one in the wrong case on to the right spelling: one of these, or
 * else lowercase, as every page here and every other repo is.
 */
export const CASED_SITES: string[] = [];

export const BOOKING_URL = '';

