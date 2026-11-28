// A button or link with data-copy copies that text when pressed, and its .label says so for a moment
// (data-copied, else "Copied!"): the Discord name on About and Contact, and the email address as
// Write a letter opens the mail app. A link still goes where it goes. One listener for the page.
document.addEventListener('click', (e) => {
  const button = e.target instanceof Element ? e.target.closest<HTMLElement>('[data-copy]') : null;
  if (!button || button.dataset.copying) return;
  const label = button.querySelector('.label');
  void navigator.clipboard
    ?.writeText(button.dataset.copy ?? '')
    .then(() => {
      if (!label) return;
      button.dataset.copying = '1';
      const was = label.textContent;
      label.textContent = button.dataset.copied || 'Copied!';
      setTimeout(() => {
        label.textContent = was;
        delete button.dataset.copying;
      }, 1600);
    })
    .catch(() => undefined);
});
