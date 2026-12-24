(() => {
  const root = document.documentElement;
  const prefs = document.querySelector('.rt-prefs');
  if (!prefs) return;
  const menus = [...prefs.querySelectorAll('details')];
  const close = except => menus.forEach(menu => { if (menu !== except) menu.open = false; });
  const save = (key, value) => {
    try { localStorage.setItem(key, value); return true; } catch { return false; }
  };
  menus.forEach(menu => {
    menu.addEventListener('toggle', () => { if (menu.open) close(menu); });
    menu.querySelector('summary').addEventListener('click', () => close(menu));
  });
  document.addEventListener('click', event => { if (!prefs.contains(event.target)) close(); });
  document.addEventListener('focusin', event => { if (!prefs.contains(event.target)) close(); });
  prefs.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    prefs.querySelector('details[open] summary')?.focus();
    close();
  });

  for (const link of prefs.querySelectorAll('a[hreflang]')) {
    // Preserve links to sections and campaign parameters across languages.
    const url = new URL(link.href);
    url.search = location.search;
    url.searchParams.delete('lang');
    url.hash = location.hash;
    if (url.pathname === '/') url.searchParams.set('lang','en');
    link.href = url.href;
    link.addEventListener('click', () => {
      save('rt-lang', link.hreflang);
      close();
    });
  }
  const auto = prefs.querySelector('.rt-auto');
  if (auto) {
    auto.style.removeProperty('display');
    auto.addEventListener('click', () => {
      try { localStorage.removeItem('rt-lang'); } catch {}
      const choices = [...(navigator.languages || []), navigator.language];
      const lang = choices.filter(Boolean).map(s=>s.toLowerCase().split('-')[0])
        .find(s=>['en','hr','it','de'].includes(s)) || 'en';
      const dest = new URL(prefs.querySelector('a[hreflang="'+lang+'"]').href);
      dest.searchParams.delete('lang');
      close();
      location.assign(dest.href);
    });
  }
  const modes = [...prefs.querySelectorAll('button[data-mode]')];
  const summary = prefs.querySelector('.rt-theme summary');
  const label = summary.title;
  const scheme = matchMedia('(prefers-color-scheme: dark)');
  scheme.addEventListener('change', () => apply(root.dataset.theme));
  function apply(mode) {
    if (mode === 'dark' || mode === 'light') root.dataset.theme = mode;
    else { delete root.dataset.theme; mode = 'system'; }
    root.toggleAttribute('data-night', mode === 'dark' || (mode === 'system' && scheme.matches));
    for (const b of modes) {
      const active = b.dataset.mode === mode;
      b.setAttribute('aria-pressed', String(active));
      if (active) {
        summary.title = label + ' · ' + b.textContent;
        summary.setAttribute('aria-label', summary.title);
      }
    }
  }
  apply(root.dataset.theme);
  modes.forEach(b => b.addEventListener('click', () => {
    apply(b.dataset.mode);
    save('rt-theme', b.dataset.mode);
    summary.focus();
    close();
  }));
  window.addEventListener('storage', e => { if (e.key === 'rt-theme') apply(e.newValue); });
  window.addEventListener('pageshow', () => {
    try { apply(localStorage.getItem('rt-theme') || root.dataset.theme); } catch {}
    close();
  });
})();

// Webflow creates the lightbox controls on demand.
(() => {
  const gallery = document.querySelector('.gallery8_component[data-labels]');
  if (!gallery) return;
  const [previous, next, close, image, of] = JSON.parse(gallery.dataset.labels);
  const update = node => {
    if (!(node instanceof Element)) return;
    const label = node.getAttribute('aria-label');
    if (label) {
      const match = label.match(/^show item (\d+) of (\d+)$/);
      const text = match ? image+' '+match[1]+' '+of+' '+match[2] :
        ({'previous image': previous, 'next image':next, 'close lightbox':close})[label];
      if (text) node.setAttribute('aria-label',text);
    }
    Array.from(node.children).forEach(update);
  };
  new MutationObserver(records => {
    for (const record of records) record.addedNodes.forEach(update);
  }).observe(document.body,{childList:true,subtree:true});
})();
