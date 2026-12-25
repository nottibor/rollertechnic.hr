(() => {
  'use strict';
  const root = document.getElementById('rt-machine');
  if (!root || root.classList.contains('rm-live')) return;
  const pages = [...root.querySelectorAll('.rm-page')];
  const lines = [...root.querySelectorAll('[data-rm-line]')];
  const motion = root.querySelector('.rm-motion');
  const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  let active = 0;

  function run(playing) {
    root.classList.toggle('rm-running', playing);
    motion.textContent = playing ? motion.dataset.rmPause : motion.dataset.rmPlay;
  }
  function setLine(index) {
    active = index;
    pages.forEach((page, i) => { page.hidden = i !== index; });
    lines.forEach((line, i) => line.setAttribute('aria-pressed', String(i === index)));
  }
  function select(page, number) {
    page.querySelectorAll('[data-rm-pin]').forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.rmPin === number));
    });
    page.querySelectorAll('[data-rm-ring]').forEach(ring => {
      ring.classList.toggle('rm-current', ring.dataset.rmRing === number);
    });
    page.querySelectorAll('[data-rm-role]').forEach(entry => {
      entry.hidden = entry.dataset.rmRole !== number;
    });
  }
  motion.addEventListener('click', () => run(!root.classList.contains('rm-running')));
  const followPreference = event => run(!event.matches);
  if (reduce?.addEventListener) reduce.addEventListener('change', followPreference);
  else reduce?.addListener?.(followPreference);
  run(!reduce?.matches);
  lines.forEach((line, index) => line.addEventListener('click', () => setLine(index)));
  pages.forEach(page => {
    page.querySelectorAll('[data-rm-pin]').forEach(button => {
      button.addEventListener('click', () => select(page, button.dataset.rmPin));
    });
    select(page, page.dataset.rmStart);
  });
  setLine(0);
  root.classList.add('rm-live');
  window.rtTools?.attach(root, () => {
    const page = pages[active];
    const article = page.querySelector('[data-rm-role]:not([hidden])');
    return [page.querySelector('h2').textContent, article.querySelector('h3').textContent,
            article.querySelector('p').textContent, article.querySelector('h4').textContent,
            article.querySelector('p:last-child').textContent].join('\n');
  });
})();
