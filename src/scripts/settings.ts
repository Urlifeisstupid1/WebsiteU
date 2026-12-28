// The settings behind the plaza's gear (components/plaza/Settings.astro), kept in this browser so
// they're the same on the next visit. Light or dark is kept apart (theme.ts), as the page needs it
// before it draws. Anything changed here is announced with a `site-setting` event.
const KEY = 'site_settings';
/** Where the volume was kept while it was the only setting. */
const OLD_VOLUME = 'plaza_volume';

export interface Settings {
  /** The slider at the top right (VolumeSlider.astro), then each kind of sound's share of what it allows (`most`): 0 to 1. */
  volume: number;
  music: number;
  voices: number;
  pops: number;
  clicks: number;
  /** Music stops while another tab is in front. */
  leave: boolean;
  bubbles: 'off' | 'few' | 'all';
  calm: boolean;
  saver: boolean;
  /** The screen stays on while the plaza is up. */
  awake: boolean;
  /** The blocks' names stay up. */
  names: boolean;
  /** The feature block turns to another page now and then. */
  swap: boolean;
  /** The floor mirrors the Miis. */
  mirror: boolean;
  /** Straight into the plaza, without the start screen and the fall. */
  skip: boolean;
  /** A shaken phone throws everyone. */
  shake: boolean;
  fps: boolean;
}
const DEFAULTS: Settings = { volume: 1, music: 1, voices: 1, pops: 1, clicks: 1, leave: false, bubbles: 'all', calm: false, saver: false, awake: false, names: false, swap: true, mirror: true, skip: false, shake: true, fps: false };

/** What's stored, less anything that isn't a value its setting can have. */
function stored(): Partial<Settings> {
  try {
    const old = localStorage.getItem(OLD_VOLUME);
    const kept: Record<string, unknown> = { ...(old !== null && { volume: Number(old) }), ...JSON.parse(localStorage.getItem(KEY) ?? '{}') };
    return Object.fromEntries(
      Object.entries(DEFAULTS).flatMap(([key, usual]) => {
        const v = kept[key];
        const ok = typeof usual === 'number' ? typeof v === 'number' && v >= 0 && v <= 1 : key === 'bubbles' ? ['off', 'few', 'all'].includes(v as string) : typeof v === 'boolean';
        return ok ? [[key, v]] : [];
      }),
    );
  } catch {
    return {};
  }
}

const now: Settings = { ...DEFAULTS, ...stored() };
export const settings: Readonly<Settings> = now;

export function change<K extends keyof Settings>(key: K, value: Settings[K]) {
  // Another tab may have changed the others since.
  Object.assign(now, stored(), { [key]: value });
  try {
    localStorage.setItem(KEY, JSON.stringify(now));
  } catch {
    // Private windows and blocked storage: it's only remembered for this visit.
  }
  markCalm();
  dispatchEvent(new CustomEvent('site-setting', { detail: key }));
}

export type Sound = 'music' | 'voices' | 'pops' | 'clicks';
/**
 * The loudest each kind of sound gets with the slider at the top right where it is, 0 to 1: that slider
 * silences the music and the bubble pops, takes the voices down to half their power, and leaves the clicks.
 */
export const most = (sound: Sound) => (sound === 'clicks' ? 1 : sound === 'voices' ? Math.sqrt((1 + settings.volume ** 2) / 2) : settings.volume);
/** How loud a kind of sound is, as its slider shows it. */
export const level = (sound: Sound) => settings[sound] * most(sound);
/** Its slider moved to `to`: past the most it can be, it stays there. */
export const setLevel = (sound: Sound, to: number) => change(sound, most(sound) ? Math.min(1, to / most(sound)) : settings[sound]);

/** How loud the music is, the plaza's and the radio's: 0 to 1. */
export const musicLevel = () => level('music');

/** Whether to keep things still: asked for here, or by the device. */
export const lessMovement = () => settings.calm || matchMedia('(prefers-reduced-motion: reduce)').matches;

/** For the CSS (global.css). The router brings a fresh <html> with every page. */
const markCalm = (doc: Document = document) => doc.documentElement.toggleAttribute('data-calm', settings.calm);
// Not while the site is built: booth.astro reads the poses from a file that imports this one.
if (typeof document !== 'undefined') {
  markCalm();
  document.addEventListener('astro:before-swap', (e) => markCalm(e.newDocument));
}
