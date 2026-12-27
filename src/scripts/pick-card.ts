// One console's card at a time: the row of consoles (data-picks) picks which of the root's cards shows.
// It's kept in the address (#wii-u), so it can be shared.
import { consoleKeys, findConsole } from '../lib/console-key';
import { loopRow } from './loop-row';

export function pickCard(root: Element) {
  const picks = root.querySelector<HTMLElement>('[data-picks]')!;
  loopRow(picks);
  // Three of each: the row's own and its two copies.
  const buttons = [...picks.querySelectorAll('button')];
  const cards = [...root.querySelectorAll<HTMLElement>('.tool-card')];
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
  show(Math.max(0, findConsole(names, location.hash.slice(1))));
}
