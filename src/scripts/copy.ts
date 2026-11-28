// A button with data-copy copies that text when pressed, and its .label says so for a moment (the
// Discord name on About and Contact). One listener for the page, however many buttons import this.
document.addEventListener('click', (e) => {
  const button = e.target instanceof Element ? e.target.closest<HTMLButtonElement>('button[data-copy]') : null;
  if (!button || button.dataset.copying) return;
  const label = button.querySelector('.label');
  void navigator.clipboard
    ?.writeText(button.dataset.copy ?? '')
    .then(() => {
      if (!label) return;
      button.dataset.copying = '1';
      const was = label.textContent;
      label.textContent = 'Copied!';
      setTimeout(() => {
        label.textContent = was;
        delete button.dataset.copying;
      }, 1600);
    })
    .catch(() => undefined);
});
