// Light and dark. The site is light unless you pick dark with the icon in the corner, or dark or
// auto (whichever the device is in) in the plaza's settings; picking light again forgets your choice.
// Base.astro sets the theme before the page draws, so it never flashes. On the TV, switching is
// drawn as the new lights spreading in a circle from the icon (the CSS is at the end of
// global.css), or a short fade with reduced motion. The plaza dims its own lights instead
// (src/components/plaza/main.ts watches data-theme).
import { lessMovement } from './settings';
import type { TransitionBeforeSwapEvent } from 'astro:transitions/client';

type Theme = 'light' | 'dark';
export type Choice = Theme | 'auto';

const KEY = 'theme';
const html = document.documentElement;

const dark = matchMedia('(prefers-color-scheme: dark)');

function stored(): Choice {
  try {
    const t = localStorage.getItem(KEY);
    return t === 'dark' || t === 'auto' ? t : 'light';
  } catch {
    return 'light';
  }
}

/** What was picked: a theme, or whichever the device is in. */
export let choice = stored();
const wanted = (): Theme => (choice === 'auto' ? (dark.matches ? 'dark' : 'light') : choice);

/** Picks light, dark or auto; the light spreads from `from`. */
export function choose(next: Choice, from?: Element | null) {
  choice = next;
  try {
    if (next === 'light') localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, next);
  } catch {
    // Private windows may refuse storage; the switch still holds for this visit.
  }
  switchTo(wanted(), from);
  dispatchEvent(new CustomEvent('site-setting', { detail: 'theme' }));
}
dark.addEventListener('change', () => switchTo(wanted()));

const current = (): Theme => (html.dataset.theme === 'dark' ? 'dark' : 'light');

/** Puts a document in a theme: its root, the browser's bar color and the button's state. */
function paint(theme: Theme, doc: Document = document) {
  const root = doc.documentElement;
  root.dataset.theme = theme;
  const meta = doc.querySelector('meta[name="theme-color"]');
  meta?.setAttribute('content', meta.getAttribute(`data-${theme}`) ?? '');
  doc.querySelector('[data-theme-toggle]')?.setAttribute('aria-pressed', String(theme === 'dark'));
}

function switchTo(theme: Theme, from?: Element | null) {
  if (theme === current()) return;
  if (!document.startViewTransition || document.visibilityState !== 'visible' || html.hasAttribute('data-home')) return paint(theme);
  const calm = lessMovement();
  const box = from?.getBoundingClientRect();
  const x = box ? box.left + box.width / 2 : innerWidth / 2;
  const y = box ? box.top + box.height / 2 : innerHeight / 2;
  html.style.setProperty('--tx', `${x}px`);
  html.style.setProperty('--ty', `${y}px`);
  html.style.setProperty('--tr', `${Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))}px`);
  html.dataset.theming = calm ? 'fade' : 'reveal';
  const t = document.startViewTransition(() => paint(theme));
  t.finished.finally(() => delete html.dataset.theming);
}

document.addEventListener('click', (e) => {
  const button = e.target instanceof Element ? e.target.closest('[data-theme-toggle]') : null;
  if (!button) return;
  choose(current() === 'dark' ? 'light' : 'dark', button);
});

// The router replaces <html>'s attributes with the next page's: the theme goes with you.
document.addEventListener('astro:before-swap', (event) => {
  paint(current(), (event as TransitionBeforeSwapEvent).newDocument);
});

paint(wanted());

// A prerendered page is put in the theme of the moment it is shown (Base.astro does its root).
document.addEventListener('prerenderingchange', () => {
  choice = stored();
  paint(wanted());
}, { once: true });
