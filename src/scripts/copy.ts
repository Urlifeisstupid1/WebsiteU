// A button or link with data-copy copies that text when pressed. For a second its .label says so
// (data-copied, else "Copied!") and a check mark pops in where its icon was, then it goes back:
// the Discord name on About and Contact, and the email address as Write a letter opens the mail
// app. A link still goes where it goes. One listener for the page.
const TICK =
  '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>';
const FOR = 1000;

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
      const tick = document.createElement('span');
      tick.className = 'copy-tick';
      tick.innerHTML = TICK;
      button.append(tick);
      button.classList.add('is-copied');
      setTimeout(() => {
        label.textContent = was;
        button.classList.remove('is-copied');
        tick.remove();
        delete button.dataset.copying;
      }, FOR);
    })
    .catch(() => undefined);
});
