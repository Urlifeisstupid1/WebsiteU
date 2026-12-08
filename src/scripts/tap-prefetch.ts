// Links load ahead when a mouse points at them (prefetch in astro.config.mjs), but a phone has no
// pointing: there, a link starts loading the moment a finger lands on it, a little before the tap
// finishes, so the next page is often there by the time it's asked for.
import { prefetch } from 'astro:prefetch';

document.addEventListener(
  'touchstart',
  (e) => {
    const link = e.target instanceof Element ? e.target.closest<HTMLAnchorElement>('a[href]') : null;
    if (!link || link.dataset.astroPrefetch === 'false' || link.target === '_blank' || link.hasAttribute('download')) return;
    const url = new URL(link.href, location.href);
    if (url.origin !== location.origin || url.pathname === location.pathname) return;
    prefetch(url.href);
  },
  { capture: true, passive: true },
);
