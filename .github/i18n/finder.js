// The browser downloads a public catalogue only when the finder is opened.
// Queries stay in memory. Never put a visitor's input in a URL or analytics.
(() => {
  'use strict';
  const config = document.currentScript?.dataset;
  const controls = document.querySelector('.navbar .nav-button-wrapper-4');
  if (!controls || !config?.index || !window.HTMLDialogElement?.prototype.showModal ||
      document.querySelector('.rt-find-open')) return;
  const ui = config.ui.split('|');
  const create = (tag, css, label) => {
    const el = document.createElement(tag);
    el.className = css;
    if (label) el.textContent = label;
    return el;
  };
  const icon = kind => {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('width', '20');
    svg.setAttribute('height', '20');
    const path = document.createElementNS(ns, 'path');
    path.setAttribute('d', {
      search:'M20.7 20.7 16 16m2-5.6a7.6 7.6 0 1 1-15.2 0 7.6 7.6 0 1 1 15.2 0',
      close:'M5 5 19 19M19 5 5 19', arrow:'M5 19 19 5M6 5h13v13'
    }[kind]);
    svg.append(path);
    return svg;
  };
  const button = (css, label) => {
    const el = create('button', css, label);
    el.type = 'button';
    return el;
  };
  const link = (css, href, label) => {
    const el = create('a', css, label);
    el.href = href;
    return el;
  };
  const opener = button('rt-find-open');
  opener.setAttribute('aria-label', ui[0]);
  opener.setAttribute('aria-haspopup', 'dialog');
  opener.setAttribute('aria-keyshortcuts', 'Control+K Meta+K');
  opener.title = ui[0] + (/Mac|iPad|iPhone/.test(navigator.platform) ? ' (⌘K)' : ' (Ctrl+K)');
  opener.append(icon('search'));
  controls.prepend(opener);

  const dialog = create('dialog', 'rt-finder ph-no-capture');
  dialog.setAttribute('aria-label', ui[0]);
  const head = create('div', 'rt-find-head');
  const input = create('input', 'rt-find-query ph-no-capture');
  input.type = 'search';
  input.setAttribute('aria-label', ui[0]);
  input.autocomplete = 'off';
  input.spellcheck = false;
  input.maxLength = 100;
  input.autofocus = true;
  input.enterKeyHint = 'search';
  const close = button('rt-find-close');
  close.setAttribute('aria-label', ui[2]);
  close.append(icon('close'));
  head.append(icon('search'), input, close);
  const status = create('div', 'rt-find-status');
  status.setAttribute('role','status');
  const results = create('div', 'rt-find-results');
  const foot = create('div', 'rt-find-foot');
  const general = link('rt-find-general', config.contact, ui[9]);
  general.append(icon('arrow'));
  foot.append(create('span','rt-find-keys','↑  ↓    ↵    Esc'), general);
  dialog.append(head, status, results, foot);
  document.body.append(dialog);

  // Both Serbian scripts, accents and common punctuation in model and steel codes.
  const latin = {а:'a',б:'b',в:'v',г:'g',д:'d',ђ:'dj',е:'e',ж:'z',з:'z',и:'i',ј:'j',к:'k',
    л:'l',љ:'lj',м:'m',н:'n',њ:'nj',о:'o',п:'p',р:'r',с:'s',т:'t',ћ:'c',у:'u',ф:'f',
    х:'h',ц:'c',ч:'c',џ:'dz',ш:'s'};
  const normalize = s => s.toLowerCase().normalize('NFKD')
    .replace(/[а-яђјљњћџ]/gu, c => latin[c] || c)
    .replace(/\p{M}/gu,'').replace(/đ/g,'dj').replace(/ß/g,'ss').replace(/ł/g,'l')
    .replace(/(\d)[.,](?=\d)/g,'$1')
    .replace(/[^\p{L}\p{N}]+/gu,' ').trim();
  function record([path, kind, title, detail, keywords, quote]) {
    const name = normalize(title), info = normalize(detail);
    const all = [name, info, normalize(keywords), normalize(ui[kind])].join(' ');
    return {path, kind, title, detail, quote, name, info, all, compact:all.replaceAll(' ','')};
  }
  let rows, pending, offline, limit;
  function ranked(query) {
    const parts = query.split(' ');
    const matches = [];
    for (const row of rows) {
      if (!parts.every(term => row.all.includes(term) ||
          (term.length > 2 && row.compact.includes(term)))) continue;
      let score = row.name === query ? 200 : row.name.startsWith(query) ? 100 :
        row.name.includes(query) ? 70 : row.info.includes(query) ? 40 : row.all.includes(query) ? 32 : 0;
      for (const word of parts) {
        if (row.name.includes(word)) score += 12;
        else if (row.info.includes(word)) score += 4;
      }
      matches.push({row, score});
    }
    return matches.sort((a,b) => b.score-a.score);
  }
  function show(query, keep = false) {
    if (!keep) {
      results.scrollTop = 0;
      limit = 10;
    }
    results.replaceChildren();
    if (offline) {
      status.textContent = ui[7];
      const retry = button('rt-find-chip', ui[8]);
      retry.onclick = () => {input.focus(); load();};
      results.append(retry);
      return;
    }
    if (!query) {
      status.textContent = ui[3];
      for (const term of ['EPDM','1.2379','70 Shore','uvex RX']) {
        const chip = button('rt-find-chip', term);
        chip.onclick = () => {input.value = term; show(normalize(term)); input.focus();};
        results.append(chip);
      }
      return;
    }
    if (!rows) {
      status.textContent = ui[6];
      return;
    }
    const matches = ranked(query);
    status.textContent = matches.length ? ui[4] + ' · ' + matches.length : ui[5];
    const list = document.createDocumentFragment();
    for (const {row} of matches.slice(0,limit)) {
      const each = create('div','rt-find-row');
      const page = link('rt-find-page', row.path);
      page.append(create('small','rt-find-type',row.kind ? ui[row.kind] : 'Roller Technic'),
        create('strong','rt-find-title',row.title), create('span','rt-find-detail',row.detail));
      each.append(page);
      if (row.quote) {
        const request = link('rt-find-quote', row.quote, ui[9]);
        request.append(icon('arrow'));
        request.setAttribute('aria-label', [ui[9],row.title,row.kind === 15 ? row.detail : ''].filter(Boolean).join(' · '));
        each.append(request);
      }
      list.append(each);
    }
    if (matches.length > limit) {
      const more = button('rt-find-more',ui[10]);
      more.onclick = () => {
        const index = limit;
        limit += 10;
        show(query, true);
        results.querySelectorAll('.rt-find-page')[index]?.focus();
      };
      list.append(more);
    }
    results.append(list);
  }
  const refresh = () => show(normalize(input.value));
  async function load() {
    offline = false;
    refresh();
    if (rows || pending) return;
    pending = true;
    try {
      const response = await fetch(config.index, {credentials:'omit',referrerPolicy:'no-referrer'});
      if (!response.ok) throw Error();
      const data = await response.json();
      rows = data.map(record);
    } catch {
      offline = true;
    } finally {
      pending = false;
      if (dialog.open) refresh();
    }
  }
  function open() {
    if (dialog.open) return;
    input.placeholder = window.innerWidth < 490 ? ui[0] : ui[1];
    const menu = document.querySelector('.navbar .w-nav-button.w--open');
    if (menu) menu.click();
    dialog.showModal();
    input.focus({preventScroll:true});
    load();
  }
  opener.onclick = open;
  close.onclick = () => dialog.close();
  dialog.addEventListener('close', () => {
    input.value = '';
    results.replaceChildren();
  });
  dialog.addEventListener('click', event => {
    if (event.target.closest('a')) dialog.close();
    else if (event.target === dialog) {
      const r = dialog.getBoundingClientRect();
      if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom)
        dialog.close();
    }
  });
  input.addEventListener('input', refresh);
  document.addEventListener('keydown', event => {
    if (event.defaultPrevented || event.isComposing) return;
    if ((event.ctrlKey || event.metaKey) && !event.shiftKey && !event.altKey && event.key.toLowerCase() === 'k') {
      if (!dialog.open && document.querySelector('dialog[open]')) return;
      event.preventDefault();
      if (dialog.open) input.select();
      else open();
      return;
    }
    if (!dialog.open) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      dialog.close();
    } else if (event.key === 'Enter' && event.target === input) {
      event.preventDefault();
      results.querySelector('.rt-find-page')?.click();
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      const items = [input,...results.querySelectorAll('.rt-find-page,button')];
      const current = items.indexOf(document.activeElement);
      if (current < 0 || items.length < 2) return;
      event.preventDefault();
      items[(current + items.length + (event.key === 'ArrowDown' ? 1 : -1)) % items.length].focus();
    }
  });
})();
