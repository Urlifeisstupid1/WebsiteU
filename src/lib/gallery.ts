// The gallery's albums, in order (src/data/gallery.config.mjs). Their photos aren't part of the
// build: each page asks the Worker for them as it loads (worker/gallery.js), showing skeletons until
// they arrive.
import { ALBUMS as CONFIG } from '../data/gallery.config.mjs';

export interface Album {
  slug: string;
  title: string;
  blurb: string;
  accent: string;
}

/** A photo as the Worker lists it: its Immich id, its shape (width over height) and when it was taken. */
export interface Photo {
  id: string;
  r: number;
  /** Local time it was taken, "2026-11-30T17:42:15", or empty. */
  d: string;
  /** The month Immich keeps it under, which the Worker finds it by. */
  m: string;
}

export const ALBUMS: Album[] = CONFIG.map(({ slug, title, blurb, accent }) => ({ slug, title, blurb, accent }));

export const smallUrl = (slug: string, { id, m }: Photo) => `/api/gallery/${slug}/${id}/small.webp?m=${encodeURIComponent(m)}`;
export const bigUrl = (slug: string, { id, m }: Photo) => `/api/gallery/${slug}/${id}/big.jpg?m=${encodeURIComponent(m)}`;

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
/** "30 Nov 2026", or empty. */
export const dayOf = (d: string) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(d);
  return m ? `${Number(m[3])} ${MONTHS[Number(m[2]) - 1].slice(0, 3)} ${m[1]}` : '';
};
/** "November 2026", or "No date". */
export const monthOf = (d: string) => {
  const m = /^(\d{4})-(\d{2})/.exec(d);
  return m ? `${MONTHS[Number(m[2]) - 1]} ${m[1]}` : 'No date';
};

/** Every photo of an album, newest first: a long one comes from the Worker in parts. */
async function fetchAll(slug: string): Promise<Photo[]> {
  const photos: Photo[] = [];
  let next: string | undefined;
  do {
    const res = await fetch(`/api/gallery/${slug}.json${next ? `?before=${encodeURIComponent(next)}` : ''}`);
    if (!res.ok) throw new Error(String(res.status));
    const part: { photos: Photo[]; next?: string } = await res.json();
    photos.push(...part.photos);
    next = part.next;
  } while (next);
  return photos.sort((a, b) => (a.d < b.d ? 1 : a.d > b.d ? -1 : 0));
}

/** An album's photos, asked for once a visit, so an album opens at once from the menu. */
const asked = new Map<string, Promise<Photo[]>>();
export function photosOf(slug: string): Promise<Photo[]> {
  let p = asked.get(slug);
  if (!p) {
    p = fetchAll(slug);
    asked.set(slug, p);
    // Not kept if it failed, so coming back tries again.
    p.catch(() => asked.delete(slug));
  }
  return p;
}

/** A photo that fades in over its skeleton (`holder`) once it has arrived. */
export function picture(src: string, alt: string, holder: HTMLElement) {
  const img = new Image();
  img.alt = alt;
  img.decoding = 'async';
  img.onload = img.onerror = () => holder.classList.remove('skel');
  img.src = src;
  holder.append(img);
  return img;
}

/**
 * Resolves once any page change animation has finished. The photos go in only then: the animation
 * works from a picture of the page, and a phone can't take one of a page as tall as a full album
 * (thousands of pixels), so it squashes it. Until it ends the page is only the short skeleton.
 */
export function afterPageChange(): Promise<unknown> {
  const running = document.getAnimations().filter((a) => {
    const target = (a.effect as KeyframeEffect | null)?.pseudoElement;
    return typeof target === 'string' && target.startsWith('::view-transition');
  });
  return Promise.all(running.map((a) => a.finished.catch(() => null)));
}
