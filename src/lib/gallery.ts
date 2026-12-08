// The gallery's albums and photos, as scripts/gallery.mjs saved them from Immich while the site
// built (src/data/gallery.json). With no such file (`pnpm dev` without running the script first),
// the gallery is empty.
import { ALBUMS as CONFIG } from '../data/gallery.config.mjs';

export interface Photo {
  /** Full screen copy, and the small square one for the grid. */
  src: string;
  thumb: string;
  w: number;
  h: number;
  /** The photo's description in Immich, if it has one. */
  caption: string;
  alt: string;
  /** "30 Nov 2026", or empty if Immich has no date. */
  taken: string;
}

export interface Album {
  slug: string;
  title: string;
  blurb: string;
  accent: string;
  photos: Photo[];
}

const saved = Object.values(import.meta.glob<{ albums: Album[] }>('../data/gallery.json', { eager: true, import: 'default' }))[0];

/** The albums with photos, in the order of gallery.config.mjs. */
export const ALBUMS: Album[] = CONFIG.flatMap((c) => saved?.albums.find((a) => a.slug === c.slug) ?? []).filter((a) => a.photos.length > 0);
