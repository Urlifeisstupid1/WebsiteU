// How the TV moves between pages. Astro's router swaps pages in place inside a view transition (the
// CSS is at the end of global.css):
// - On the TV a page change is a fade: the casing, its buttons and the menu are one element
//   throughout and stay put, and only the column fades out and the new one in. The old column stays
//   where it was scrolled to (--vt-dy).
//   On a phone or tablet the picture is of the screen, not the column (html[data-flat]).
// - An app is the screen going full size (html[data-nav] app-in and app-out): the casing slides off
//   past the screen's edges as the app grows in, and back as you leave. The page's column is named
//   col-page meanwhile, so it fades on its own. A link marked data-grow (a channel on /apps/) grows
//   into the app, and the app shrinks back into it on the way out (html[data-door]).
// - Those moves only ever animate transforms (`boxMove`), which the compositor plays at full speed
//   while the app is busy starting up underneath; sizes and insets would wait on the page.
// - The menu stays open across page changes on a big screen, its marker moving to the new
//   section; on a phone, where it covers the page, it folds away first. Escape closes it. B goes
//   back.
// - On a phone the two buttons step aside while you read down a page, and come back when you
//   scroll up. The page's own back button does the same on every screen (moveBack).
// - To and from the plaza the router changes the page too, so the site stays one document and the
//   music never stops: the plaza zooms into a block and fades into its haze before the page fades
//   in, and coming back the page fades out as the plaza pulls back out of the block
//   (html[data-plaza-move], plaza/main.ts). The plaza itself stays alive, asleep, while you are
//   away (Plaza.astro).
import { lessMovement } from './settings';
import type { TransitionBeforePreparationEvent, TransitionBeforeSwapEvent } from 'astro:transitions/client';
import { sectionOf } from '../lib/nav';
import { closeMenu, isMenuOpen, resetMenu, showMenuStill } from './menu';
import { play } from './sfx';

type Nav = 'page' | 'app-in' | 'app-out';

let nav: Nav = 'page';
/** The channel the move goes through, if it opens into an app or closes back into one. */
let door: HTMLElement | null = null;
/** Whether the menu was open when the page began to change, to open it again on the new one. */
let menuWasOpen = false;
let from = location.pathname;
/** The page the router last came from (the page itself, before the first page change). */
export const previousPath = () => from;
/** 'enter' leaving the plaza, 'return' coming back to it, for one page change. */
let plazaMove: 'enter' | 'return' | null = null;
/** A fade of the screen rather than the column: from page to page on a phone or tablet (global.css). */
let flat = false;
/** Counts page changes, so one that ends late leaves the next one's data-flat alone. */
let turn = 0;
let oldTop = 0;

/** Elements given a transition name for one move, cleared once it is over. */
const named = new Set<HTMLElement>();
function name(el: HTMLElement, value: string) {
  el.style.viewTransitionName = value;
  named.add(el);
}
function clearNames() {
  for (const el of named) el.style.viewTransitionName = '';
  named.clear();
}

const narrow = matchMedia('(max-width: 879px)');
/** Phones and tablets: what can't always take a picture of a long page. */
const handheld = matchMedia('(max-width: 879px), (pointer: coarse)');
const isApp = (doc: Document) => !!doc.querySelector('.col-app');

type Rect = Pick<DOMRect, 'left' | 'top' | 'width' | 'height'>;
const rectOf = (el: Element): Rect => {
  const { left, top, width, height } = el.getBoundingClientRect();
  return { left, top, width, height };
};

/**
 * The transform that takes a box at `to` (where a picture ends up) back to `from` (where it starts),
 * with its origin at the top left, and the one that leaves it at `to`. A move between them is a
 * transform only, so it never waits on layout.
 */
function boxMove(from: Rect, to: Rect) {
  const sx = to.width ? from.width / to.width : 1;
  const sy = to.height ? from.height / to.height : 1;
  return { from: `translate(${from.left}px, ${from.top}px) scale(${sx}, ${sy})`, to: `translate(${to.left}px, ${to.top}px)` };
}

/** The casing's screen: its box less the border that is the casing (Frame.astro). */
const screenOf = (glass: Element): Rect => {
  const r = glass.getBoundingClientRect();
  const s = getComputedStyle(glass);
  const t = parseFloat(s.borderTopWidth);
  const l = parseFloat(s.borderLeftWidth);
  return { left: r.left + l, top: r.top + t, width: r.width - l - parseFloat(s.borderRightWidth), height: r.height - t - parseFloat(s.borderBottomWidth) };
};

/**
 * The casing's move: its box (`box`, where it ends up) placed so the screen it ends with (`to`) sits
 * where the screen it began with (`from`) was, and then left where it is. The casing round the
 * screen goes with it, so it slides off past the edges (or back on) as the screen grows or shrinks.
 */
function casingMove(from: Rect, to: Rect, box: Rect) {
  const sx = to.width ? from.width / to.width : 1;
  const sy = to.height ? from.height / to.height : 1;
  const left = from.left - (to.left - box.left) * sx;
  const top = from.top - (to.top - box.top) * sy;
  return { from: `translate(${left}px, ${top}px) scale(${sx}, ${sy})`, to: `translate(${box.left}px, ${box.top}px)` };
}

/** Where the casing's screen and the channel were before the page changed, while an app comes or goes. */
let casing: Rect | null = null;
let doorFrom: Rect | null = null;

document.addEventListener('astro:before-preparation', (event) => {
  const e = event as TransitionBeforePreparationEvent;
  nav = 'page';
  flat = false;
  turn++;
  from = e.from.pathname;
  clearNames();
  door = null;
  casing = null;
  // To or from the plaza: one fade of the whole screen, nothing named on either side (global.css).
  const home = (p: string) => p === '/';
  plazaMove = home(e.from.pathname) !== home(e.to.pathname) ? (home(e.to.pathname) ? 'return' : 'enter') : null;
  if (plazaMove) document.documentElement.dataset.plazaMove = plazaMove;
  const source = e.sourceElement instanceof Element ? e.sourceElement.closest('a') : null;
  // On a phone the menu covers the page: it folds away first, while the next page loads, so the
  // page change starts on a clear screen. It costs no time when the page takes longer to load.
  menuWasOpen = isMenuOpen();
  let folded: Promise<void> = Promise.resolve();
  if (menuWasOpen && narrow.matches) {
    menuWasOpen = false;
    folded = closeMenu();
  }
  // Whether an app comes or goes is only known once the next page is in hand, and the old page's
  // names have to be set before the move starts, so it is settled here, as the page loads.
  const load = e.loader;
  e.loader = async () => {
    await Promise.all([load(), folded]);
    const toApp = isApp(e.newDocument);
    // Another page was asked for while this one loaded.
    if (e.signal.aborted) return;
    const toPage = toApp === isApp(document);
    flat = !plazaMove && toPage && handheld.matches;
    document.documentElement.toggleAttribute('data-flat', flat);
    if (plazaMove || toPage) return;
    nav = toApp ? 'app-in' : 'app-out';
    const glass = document.querySelector('.tv-glass');
    if (glass) casing = screenOf(glass);
    if (!toApp) return;
    const main = document.getElementById('main');
    if (main) name(main, 'col-page');
    if (source?.hasAttribute('data-grow') && new URL(source.href).pathname === e.to.pathname && !lessMovement()) {
      door = source;
      doorFrom = rectOf(source);
      name(source, 'col');
    }
  };
});

document.addEventListener('astro:before-swap', (event) => {
  const e = event as TransitionBeforeSwapEvent;
  oldTop = document.getElementById('main')?.getBoundingClientRect().top ?? 0;
  // Moving the menu to the new page closes it; it opens again after the swap if it was open.
  menuWasOpen ||= isMenuOpen() && !narrow.matches;

  // The plaza is one element kept for the whole visit once it runs (Plaza.astro); every other page
  // holds an empty place for it. A place never filled gives way to the real plaza.
  const plaza = document.querySelector('[data-plaza]');
  if (plaza && !plaza.hasAttribute('data-plaza-boot')) plaza.removeAttribute('data-astro-transition-persist');

  // Out of an app, the page comes up behind it on its own, and the app shrinks back into the channel
  // it was opened from if the page has it.
  if (nav === 'app-out') {
    const main = e.newDocument.getElementById('main');
    if (main) name(main, 'col-page');
    const channel = e.newDocument.querySelector<HTMLElement>(`[data-grow][href="${CSS.escape(from)}"]`);
    if (channel && !lessMovement()) {
      door = channel;
      const app = document.getElementById('main');
      if (app) doorFrom = rectOf(app);
      name(channel, 'col');
    }
  }

  const tool = e.navigationType === 'traverse' && e.newDocument.querySelector<HTMLElement>('.tool[data-loading]');
  if (tool) tool.dataset.loading = 'back';

  const mine = turn;
  e.viewTransition.finished.finally(() => {
    clearNames();
    delete document.documentElement.dataset.plazaMove;
    if (turn === mine) delete document.documentElement.dataset.flat;
  });
});

document.addEventListener('astro:after-swap', () => {
  const html = document.documentElement;
  html.dataset.nav = nav;
  if (plazaMove) html.dataset.plazaMove = plazaMove;
  plazaMove = null;
  html.toggleAttribute('data-flat', flat);
  html.toggleAttribute('data-door', !!door);
  const main = document.getElementById('main');
  const app = nav !== 'page';
  if (main) html.style.setProperty('--vt-dy', app ? '0px' : `${oldTop - main.getBoundingClientRect().top}px`);
  // The casing and the channel move between where they were and where they are now (global.css).
  const glass = document.querySelector('.tv-glass');
  if (app && glass && casing) {
    const m = casingMove(casing, screenOf(glass), rectOf(glass));
    html.style.setProperty('--glass-from', m.from);
    html.style.setProperty('--glass-to', m.to);
  }
  const into = nav === 'app-in' ? main : door;
  if (door && doorFrom && into) {
    const m = boxMove(doorFrom, rectOf(into));
    html.style.setProperty('--door-from', m.from);
    html.style.setProperty('--door-to', m.to);
    // Shrinking into a channel, the app takes on the channel's rounded corners as it goes.
    html.style.setProperty('--door-radius', nav === 'app-out' ? getComputedStyle(door).borderTopLeftRadius : '0px');
  }
  casing = doorFrom = null;
  delete html.dataset.reading;
  lastY = scrollY;

  // The menu, open before the page changed, is open on the new one too: at once, not dropping in.
  // An app that lists the sections itself (data-app-nav) hides the menu's button on a big screen,
  // so the menu folds away there instead of staying with nothing to close it.
  const ownNav = !narrow.matches && document.querySelector('[data-app-nav]');
  if (menuWasOpen && !ownNav) showMenuStill();
  else {
    resetMenu();
    if (ownNav && isMenuOpen()) void closeMenu();
  }
  menuWasOpen = false;

  const here = sectionOf(location.pathname);
  document
    .getElementById('tv-menu')
    ?.querySelectorAll('a')
    .forEach((a) => {
      if (sectionOf(new URL(a.href).pathname) === here) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
});

// On a phone a link in the menu closes it as you go, even to the page you are on.
document.addEventListener('click', (e) => {
  const link = e.target instanceof Element ? e.target.closest('#tv-menu a') : null;
  if (link && narrow.matches && new URL((link as HTMLAnchorElement).href).pathname === location.pathname) void closeMenu();
});

// Escape closes the menu.
addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  if (!isMenuOpen()) return;
  play('back');
  void closeMenu();
  document.querySelector<HTMLElement>('.tv-open')?.focus();
});

// B goes back, as on the console: the page's own back button if it has one, else history.
addEventListener('keydown', (e) => {
  if (e.key !== 'b' && e.key !== 'B') return;
  // Held down, it still goes back once.
  if (e.repeat || e.metaKey || e.ctrlKey || e.altKey || document.documentElement.hasAttribute('data-home')) return;
  if (e.target instanceof HTMLElement && e.target.closest('input, textarea, select, [contenteditable]')) return;
  // A sheet open over the page (a modal dialog) is what B closes first.
  const sheet = document.querySelector<HTMLDialogElement>('dialog[open]');
  if (sheet) {
    play('back');
    // As Escape would: a sheet that's busy can say no.
    if (sheet.dispatchEvent(new Event('cancel', { cancelable: true }))) sheet.close();
    return;
  }
  const back = document.querySelector<HTMLAnchorElement>('a[data-back]');
  if (back) back.click();
  else {
    play('back');
    history.back();
  }
});

/**
 * The page's back button scrolls away with the page, drops into the corner as soon as you scroll up,
 * and slides back into its place when that is in view again. data-dock is 'here' in the corner,
 * 'away' just above it, and gone while the button is in its place.
 */
function moveBack(y: number, up: boolean) {
  const slot = document.querySelector<HTMLElement>('.back-slot');
  const btn = slot?.querySelector<HTMLElement>('.back-btn');
  if (!slot || !btn) return;
  const place = slot.getBoundingClientRect();
  if (!('dock' in btn.dataset)) {
    if (!up || place.bottom > 0) return;
    btn.dataset.dock = 'away';
    // Read, so it starts from above the corner rather than appearing in it.
    void btn.offsetTop;
    btn.dataset.dock = 'here';
  } else if (y < 5 || place.top >= Math.min(btn.offsetTop, 30)) {
    const was = btn.getBoundingClientRect();
    delete btn.dataset.dock;
    if (!lessMovement()) btn.animate({ translate: [`${was.left - place.left}px ${was.top - place.top}px`, '0 0'] }, { duration: 350, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
  } else btn.dataset.dock = up ? 'here' : 'away';
}

// On a phone the buttons step aside while you read down the page and come back as soon as you
// scroll up, or reach the top.
let lastY = scrollY;
let queued = false;
addEventListener(
  'scroll',
  () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      const y = scrollY;
      const html = document.documentElement;
      html.toggleAttribute('data-scrolled', y >= 60);
      if (!narrow.matches || y < 60) delete html.dataset.reading;
      else if (y > lastY + 6) html.dataset.reading = '';
      else if (y < lastY - 6) delete html.dataset.reading;
      if (Math.abs(y - lastY) > 6 || y < 5) moveBack(y, y < lastY);
      if (Math.abs(y - lastY) > 6 || y < 60) lastY = y;
    });
  },
  { passive: true },
);
