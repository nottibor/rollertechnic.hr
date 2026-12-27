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
  const mobile = document.createElement('div');
  mobile.className = 'rt-mobile-prefs';
  const get = key => { try { return localStorage.getItem(key); } catch { return null; } };
  function save(key, value) {
    try {
      if (value) localStorage.setItem(key, value);
      else localStorage.removeItem(key);
    } catch { /* Storage is optional. Links and theme choices still work. */ }
  }
  const close = except => menus.forEach(menu => { if (menu !== except) menu.open = false; });
  menus.forEach(menu => {
    menu.addEventListener('toggle', () => { if (menu.open) close(menu); });
    menu.querySelector('summary').addEventListener('click', () => close(menu));
  });
  document.addEventListener('click', event => { if (!prefs.contains(event.target)) close(); });
  document.addEventListener('focusin', event => { if (!prefs.contains(event.target)) close(); });
  prefs.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    const open = prefs.querySelector('details[open] summary');
    if (open) {
      event.stopPropagation();
      open.focus();
      close();
    }
  });

  // Reuse the actual panels and handlers. Webflow moves the nav into its overlay
  // when opening it, so keep the panels inside the menu list on small screens.
  function layout() {
    const collapsed = narrow.matches && hamburger.hasAttribute('aria-controls');
    if (mobile.isConnected === collapsed) return;
    const focus = document.activeElement;
    close();
    if (collapsed) {
      mobile.append(...panels);
      list.append(mobile);
      prefs.hidden = true;
      if (prefs.contains(focus) || mobile.contains(focus)) hamburger.focus();
    } else {
      const index = panels.findIndex(panel => panel.contains(focus));
      prefs.hidden = false;
      panels.forEach((panel, i) => menus[i].append(panel));
      mobile.remove();
      if (index >= 0) menus[index].querySelector('summary').focus();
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
        themeSummary.title = themeLabel + ' · ' + b.getAttribute('aria-label');
        themeSummary.setAttribute('aria-label', themeSummary.title);
      }
    }
  }
  scheme.addEventListener('change', () => apply(root.dataset.theme));
  modes.forEach(b => b.addEventListener('click', () => {
    save('rt-theme', b.dataset.mode === 'system' ? null : b.dataset.mode);
    apply(b.dataset.mode);
    if (!mobile.isConnected) themeSummary.focus();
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

// Collapse the portal shortcut on scroll. Hide it over a field, a partner logo
// or an action, even if the visitor has not yet focused the underlying control.
(() => {
  const login=document.querySelector('.rr-login-float');
  if (!login) return;
  const mobile=matchMedia('(max-width: 991px)');
  let observer;
  function compact() {
    const small=mobile.matches && scrollY>48;
    if (login.hasAttribute('data-compact')!==small) login.toggleAttribute('data-compact',small);
  }
  function position() {
    compact();
    observer?.disconnect();
    login.removeAttribute('data-obstructs');
    if (!('IntersectionObserver' in window)) return;
    const nearby=new Set();
    const top=Math.max(0,innerHeight-98),left=Math.max(0,innerWidth-232);
    observer=new IntersectionObserver(entries=>{
      for (const entry of entries) {
        if (entry.isIntersecting) nearby.add(entry.target);
        else nearby.delete(entry.target);
      }
      login.toggleAttribute('data-obstructs',nearby.size>0);
    },{rootMargin:'-'+top+'px 0px 0px -'+left+'px'});
    document.querySelectorAll('form, .header-detail-wrap, .rt-hero-rollers, .rt-drop, a:not(.rr-login-float), button, input, select, textarea, summary, [role=button]').forEach(el=>observer.observe(el));
  }
  window.addEventListener('scroll',compact,{passive:true});
  window.addEventListener('resize',position);
  position();
})();
