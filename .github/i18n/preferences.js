// The language links are real page links. Only the preferences use local storage.
(() => {
  const root = document.documentElement;
  const prefs = document.querySelector('.rt-prefs');
  if (!prefs) return;
  const menus = [...prefs.querySelectorAll('details')];
  const panels = menus.map(menu => menu.querySelector('.rt-pop'));
  const languageLinks = [...prefs.querySelectorAll('a[hreflang]')];
  const auto = prefs.querySelector('.rt-auto');
  const modes = [...prefs.querySelectorAll('button[data-mode]')];
  const themeSummary = prefs.querySelector('.rt-theme summary');
  const themeLabel = themeSummary.title;
  const scheme = matchMedia('(prefers-color-scheme: dark)');
  const narrow = matchMedia('(max-width: 991px)');
  const nav = prefs.closest('.w-nav');
  const list = nav.querySelector('.nav-menu-list');
  const hamburger = nav.querySelector('.w-nav-button');
  // Keep one quote link and its product-specific destination at any width.
  const quote = nav.querySelector('.nav-button-group-3');
  const mobile = document.createElement('div');
  mobile.className = 'rt-mobile-prefs';
  const get = key => { try { return localStorage.getItem(key); } catch { return null; } };
  function save(key, value) {
    try {
      if (value) localStorage.setItem(key, value);
      else localStorage.removeItem(key);
    } catch { /* Storage is optional. Links and theme choices still work. */ }
  }
  // Keep the native disclosures, links, focus and selected states shared across layouts.
  const themeValue = document.createElement('span');
  const close = except => menus.forEach(menu => { if (menu !== except) menu.open = false; });
  menus.forEach(menu => {
    const summary = menu.querySelector('summary');
    const label = document.createElement('span');
    label.className = 'rt-mobile-label';
    label.textContent = summary.title;
    const value = menu === themeSummary.parentElement ? themeValue : menu.querySelector('.rt-active-language').cloneNode(true);
    value.className = 'rt-mobile-value';
    const arrow = prefs.querySelector('.rt-languages summary svg');
    if (summary === themeSummary) summary.append(arrow.cloneNode(true));
    summary.lastElementChild.before(label, value);
    summary.addEventListener('click', () => close(menu));
    menu.addEventListener('toggle', () => {
      if (!menu.open) return;
      close(menu);
      // Bring the choices into view inside Webflow's scrollable overlay only.
      if (mobile.isConnected) {
        const scroller = list.closest('.w-nav-menu');
        const box = menu.getBoundingClientRect();
        const area = scroller.getBoundingClientRect();
        const offset = Math.min(box.top - area.top - 8, box.bottom - area.bottom + 8);
        if (offset > 0) scroller.scrollTop += offset;
      }
    });
    menu.addEventListener('keydown', event => {
      if (event.key !== 'Escape' || !menu.open) return;
      event.stopPropagation();
      close();
      summary.focus();
    });
  });
  const closeOutside = event => {
    if (!menus.some(menu => menu.contains(event.target))) close();
  };
  document.addEventListener('click', closeOutside);
  document.addEventListener('focusin', closeOutside);
  // Webflow also listens on the outer header. A key already handled by a
  // product or tool disclosure must not move focus a second time.
  list.addEventListener('keydown', event => {
    if (event.defaultPrevented && event.target.closest('.w-dropdown'))
      event.stopPropagation();
  });
  // Restore the page when Tab moves beyond the open mobile navigation.
  nav.addEventListener('focusout', event => {
    const next = event.relatedTarget;
    if (next instanceof Element && !nav.contains(next) && !next.closest('dialog') &&
        hamburger.classList.contains('w--open')) hamburger.click();
  });

  // Webflow moves the entire navigation list into its overlay on small screens.
  function layout() {
    const collapsed = narrow.matches && hamburger.hasAttribute('aria-controls');
    if (mobile.isConnected === collapsed) return;
    const focused = menus.find(menu => menu.contains(document.activeElement));
    close();
    if (collapsed) {
      if (quote) list.prepend(quote);
      mobile.append(...menus);
      list.append(mobile);
      prefs.hidden = true;
      if (focused) hamburger.focus();
    } else {
      if (quote) hamburger.before(quote);
      prefs.hidden = false;
      prefs.append(...menus);
      mobile.remove();
      if (focused) focused.querySelector('summary').focus();
    }
  }
  // Avoid Webflow redirecting keyboard events meant for preference controls.
  mobile.addEventListener('keydown', event => {
    if (['Home','End','ArrowLeft','ArrowRight','ArrowDown','ArrowUp'].includes(event.key))
      event.stopPropagation();
  });
  panels.forEach((panel,i) => {
    panel.setAttribute('role','group');
    const label = panel.querySelector('strong');
    label.id = 'rt-choices-'+i;
    panel.setAttribute('aria-labelledby',label.id);
  });
  narrow.addEventListener('change', layout);
  if (!hamburger.hasAttribute('aria-controls')) {
    const observer = new MutationObserver(() => {
      if (hamburger.hasAttribute('aria-controls')) {
        observer.disconnect();
        layout();
      }
    });
    observer.observe(hamburger,{attributes:true,attributeFilter:['aria-controls']});
  }

  function preferred() {
    const codes = languageLinks.map(a => a.hreflang);
    return [...(navigator.languages || []),navigator.language].filter(Boolean)
      .map(s => s.toLowerCase().split('-')[0])
      .map(code => code === 'zh' || code === 'cmn' ? 'zh-Hans' : code === 'sr' ? 'sr-Cyrl' : code)
      .find(code => codes.includes(code)) || 'en';
  }
  function target(link, explicit = true) {
    const url = new URL(link.href);
    url.search = location.search;
    url.searchParams.delete('lang');
    url.hash = location.hash;
    if (explicit && url.pathname === '/') url.searchParams.set('lang','en');
    return url.href;
  }
  function reflectLanguage() {
    const automatic = !get('rt-lang') && preferred() === root.lang;
    auto.setAttribute('aria-pressed',String(automatic));
    for (const link of languageLinks) {
      link.href = target(link);
      link.toggleAttribute('data-selected', !automatic && link.hreflang === root.lang);
    }
  }
  for (const link of languageLinks) {
    link.addEventListener('click', () => {
      save('rt-lang', link.hreflang);
      reflectLanguage();
      close();
    });
  }
  // Leave the URL alone on a first visit. Keep deep links stable for sharing.
  const invitations = {
    'sr-Cyrl':['Настави на српском','Затвори'],
    hr:['Nastavi na hrvatskom','Zatvori'], it:['Continua in italiano','Chiudi'],
    de:['Weiter auf Deutsch','Schließen'], 'zh-Hans':['切换到简体中文','关闭'],
    fr:['Continuer en français','Fermer'], es:['Continuar en español','Cerrar'],
    pl:['Przejdź na język polski','Zamknij']
  };
  function offerLanguage() {
    const old=document.querySelector('.rt-suggestion');
    if (old) old.remove();
    if (location.pathname!=='/' || get('rt-lang') ||
        new URLSearchParams(location.search).get('lang')==='en') return;
    const choice=preferred(), words=invitations[choice];
    if (!words) return;
    try { if (sessionStorage.getItem('rt-skip-lang')===choice) return; } catch {}
    const link=languageLinks.find(a=>a.hreflang===choice);
    if (!link) return;
    const bar=document.createElement('aside');
    bar.className='rt-suggestion';
    bar.lang=choice;
    const go=document.createElement('a');
    go.textContent=words[0]+' →';
    go.href=target(link,false);
    go.addEventListener('click',()=>save('rt-lang',choice));
    const dismiss=document.createElement('button');
    dismiss.type='button';
    dismiss.textContent='×';
    dismiss.setAttribute('aria-label',words[1]);
    dismiss.addEventListener('click',()=>{
      try { sessionStorage.setItem('rt-skip-lang',choice); } catch {}
      bar.remove();
    });
    bar.append(go,dismiss);
    nav.after(bar);
  }
  auto.hidden = false;
  auto.addEventListener('click', () => {
    save('rt-lang', null);
    const link = languageLinks.find(a => a.hreflang === preferred());
    close();
    location.assign(target(link, false));
  });
  window.addEventListener('hashchange', reflectLanguage);
  window.addEventListener('languagechange', () => { reflectLanguage(); offerLanguage(); });

  function apply(mode) {
    if (mode === 'dark' || mode === 'light') root.dataset.theme = mode;
    else { delete root.dataset.theme; mode = 'system'; }
    root.toggleAttribute('data-night', mode === 'dark' || (mode === 'system' && scheme.matches));
    for (const b of modes) {
      const active = b.dataset.mode === mode;
      b.setAttribute('aria-pressed', String(active));
      if (active) {
        themeValue.textContent = b.getAttribute('aria-label');
        themeSummary.title = themeLabel + ' · ' + b.getAttribute('aria-label');
        themeSummary.setAttribute('aria-label', themeSummary.title);
      }
    }
  }
  scheme.addEventListener('change', () => apply(root.dataset.theme));
  modes.forEach(b => b.addEventListener('click', () => {
    save('rt-theme', b.dataset.mode === 'system' ? null : b.dataset.mode);
    apply(b.dataset.mode);
    themeSummary.focus();
    close();
  }));
  window.addEventListener('storage', e => {
    if (!e.key || e.key === 'rt-theme') apply(get('rt-theme'));
    if (!e.key || e.key === 'rt-lang') { reflectLanguage(); offerLanguage(); }
  });
  function refresh() {
    apply(get('rt-theme'));
    reflectLanguage();
    offerLanguage();
    layout();
    close();
  }
  window.addEventListener('pageshow',refresh);
  refresh();
})();
// Keep the full footer usable without JavaScript. Only phones need disclosures.
(() => {
  const footer = document.querySelector('.rt-site-footer');
  if (!footer) return;
  const phone = matchMedia('(max-width: 700px)');
  for (const group of footer.querySelectorAll('.rr-footer-group')) {
    const heading = group.querySelector('h2');
    const links = group.querySelector('.uui-footer04_link-list');
    const details = document.createElement('details');
    const summary = document.createElement('summary');
    const arrange = () => {
      const focused = document.activeElement;
      if (phone.matches) {
        details.open = links.contains(focused);
        summary.append(heading);
        details.append(summary, links);
        group.append(details);
      } else {
        group.replaceChildren(heading, links);
      }
      if (links.contains(focused)) focused.focus({preventScroll:true});
      else if (focused === summary) links.querySelector('a').focus({preventScroll:true});
    };
    arrange();
    phone.addEventListener('change', arrange);
  }
  // Keep the current hash, including any active tool or quote selections.
  const up = footer.querySelector('.rr-to-top');
  up.hidden = false;
  up.addEventListener('click', () => {
    document.querySelector('.navbar .w-nav-brand')?.focus({preventScroll:true});
    window.scrollTo({top:0, behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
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
