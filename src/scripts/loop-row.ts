// The row of consoles on a phone: swiped sideways, it goes round and round. Wider screens show them all, wrapped,
// and hide the copies (global.css). Call it once the row holds its buttons.

import { lessMovement } from './settings.ts';

/** How far to move so the middle of the row is over the real buttons and not a copy, given how far the middle is past the first one. */
export const homeward = (middle: number, span: number) => (span > 0 ? -Math.floor(middle / span) * span : 0);

export function loopRow(row: HTMLElement) {
  const real = [...row.children] as HTMLElement[];
  const copies = () =>
    real.map((button) => {
      const copy = button.cloneNode(true) as HTMLElement;
      // For fingers only: screen readers and the Tab key get each console once.
      copy.setAttribute('aria-hidden', 'true');
      copy.tabIndex = -1;
      return copy;
    });
  const before = copies();
  const after = copies();
  row.prepend(...before);
  row.append(...after);

  // One stop for the Tab key, however many consoles: the arrows go along them.
  row.setAttribute('role', 'toolbar');
  const stop = (on: HTMLElement) => real.forEach((b) => (b.tabIndex = b === on ? 0 : -1));
  stop(real[0]);
  row.addEventListener('focusin', (e) => real.includes(e.target as HTMLElement) && stop(e.target as HTMLElement));
  row.addEventListener('keydown', (e) => {
    const at = real.indexOf(e.target as HTMLElement);
    const to = { ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: real.length - 1 }[e.key];
    if (at < 0 || to === undefined || e.ctrlKey || e.metaKey || e.altKey) return;
    e.preventDefault();
    real.at(to % real.length)!.focus();
  });

  const middle = (el: HTMLElement) => el.getBoundingClientRect().left + el.offsetWidth / 2;
  const left = (el: HTMLElement) => el.getBoundingClientRect().left;
  const span = () => left(real[0]) - left(before[0]);
  let shown: HTMLElement | undefined;

  function centre(behavior: ScrollBehavior) {
    shown = real.find((b) => b.getAttribute('aria-pressed') === 'true');
    if (shown) stop(shown);
    // Not scrollBy: called again on the way, Firefox adds that to where the first was going.
    row.scrollTo({ left: row.scrollLeft + middle(shown ?? real[0]) - middle(row), behavior });
  }

  // A copy looks the same as the real one a whole turn away, so the jump can't be seen. It waits for the swipe to end.
  let timer = 0;
  row.addEventListener('scroll', () => {
    clearTimeout(timer);
    timer = window.setTimeout(() => (row.scrollLeft += homeward(middle(row) - left(real[0]), span())), 150);
  }, { passive: true });

  row.addEventListener('click', (e) => {
    const copy = (e.target as HTMLElement).closest<HTMLElement>('[aria-hidden]');
    if (!copy) return;
    const button = real[(before.includes(copy) ? before : after).indexOf(copy)];
    row.scrollLeft += left(button) - left(copy);
    button.focus({ preventScroll: true });
  });

  // Picked by a tap, a typed code or the address: bring it to the middle.
  new MutationObserver(() => {
    if (real.find((b) => b.getAttribute('aria-pressed') === 'true') !== shown)
      centre(lessMovement() ? 'auto' : 'smooth');
  }).observe(row, { subtree: true, attributeFilter: ['aria-pressed'] });
  // Also runs once at the start, when the row is first shown.
  new ResizeObserver(() => centre('instant')).observe(row);
  // The buttons change width when the site's font arrives, and the row itself doesn't.
  void document.fonts.ready.then(() => centre('instant'));
}
