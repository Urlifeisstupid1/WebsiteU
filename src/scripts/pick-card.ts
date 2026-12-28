// One console's card at a time: the row of consoles (data-picks) picks which of the root's cards shows, bar the one for `.any`.
// It's kept in the address (#wii-u), so it can be shared.
import { consoleKeys, findConsole } from '../lib/console-key';
import { loopRow } from './loop-row';

export function pickCard(root: HTMLElement) {
  const picks = root.querySelector<HTMLElement>('[data-picks]')!;
  loopRow(picks);
  // Three of each: the row's own and its two copies.
  const buttons = [...picks.querySelectorAll('button')];
  const cards = [...root.querySelectorAll<HTMLElement>('.tool-card:not(.any)')];
  const names = cards.map((c) => c.querySelector('h2')!.textContent!);
  function show(on: number) {
    buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(i % cards.length === on)));
    cards.forEach((c, i) => (c.hidden = i !== on));
  }
  buttons.forEach((b, i) =>
    b.addEventListener('click', () => {
      show(i % cards.length);
      history.replaceState(history.state, '', `#${consoleKeys(names[i % cards.length])[0]}`);
    }),
  );
  picks.hidden = false;
  const sent = () => findConsole(names, location.hash.slice(1));
  show(Math.max(0, sent()));
  delete root.dataset.loading;
  const follow = () => {
    if (!root.isConnected) return removeEventListener('hashchange', follow);
    // Other anchors (the skip link) leave the card alone.
    if (sent() >= 0) show(sent());
  };
  addEventListener('hashchange', follow);
}
