// A row of filter pills, one pressed at a time (Projects, Timeline). `show` gets the one picked, or 'all'.
// It's kept in the address (#games), so Back and a reload don't lose it.
export function filterBar(bar: HTMLElement, show: (picked: string) => void) {
  const buttons = [...bar.querySelectorAll<HTMLButtonElement>('[data-filter]')];
  const pick = (picked: string) => {
    for (const b of buttons) b.setAttribute('aria-pressed', String(b.dataset.filter === picked));
    show(picked);
  };
  bar.addEventListener('click', (e) => {
    const picked = e.target instanceof Element && e.target.closest<HTMLButtonElement>('[data-filter]')?.dataset.filter;
    if (!picked) return;
    pick(picked);
    history.replaceState(history.state, '', picked === 'all' ? location.pathname : `#${picked}`);
  });
  const kept = location.hash.slice(1);
  if (buttons.some((b) => b.dataset.filter === kept)) pick(kept);
}
