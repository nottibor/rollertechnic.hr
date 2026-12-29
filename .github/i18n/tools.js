// Shared by the engineering tools. Only transfer a summary on an explicit click.
(() => {
  'use strict';
  const app = document.querySelector('.et-app');
  if (!app) return;
  const t = JSON.parse(app.dataset.tool);
  function attach(root, summary) {
    const actions = root.querySelector('[data-rt-actions]');
    if (!actions) return;
    const make = (tag, value) => {
      const e = document.createElement(tag);
      e.textContent = value;
      return e;
    };
    function button(text, cls, fn) {
      const btn = make('button', text);
      btn.type = 'button';
      btn.className = 'et-btn ' + cls;
      btn.onclick = () => {
        const result = summary();
        if (result?.trim()) fn(result.trim());
      };
      actions.append(btn);
    }
    if (!actions.hasAttribute('data-print-only')) {
      button(actions.dataset.quote || t.quote, 'et-primary', result => {
        const text = t.title + '\n' + result;
        try {
          if (text.length > 8000) throw new RangeError();
          sessionStorage.setItem('rt-roller-spec-v1',JSON.stringify({
            lang: document.documentElement.lang, text, until: Date.now() + 300000
          }));
          document.dispatchEvent(new Event('rt:spec-attached'));
          location.assign(t.contact + '#roller-spec');
        } catch {
          actions.querySelector('.et-manual')?.remove();
          const box = make('div','');
          box.className = 'et-manual';
          const label = make('label',t.manual);
          const field = make('textarea','');
          field.value = text;
          field.readOnly = true;
          field.rows = 6;
          label.append(field);
          const link = make('a',t.back + ' ↗');
          link.href = t.contact;
          box.append(label,link);
          actions.append(box);
          field.focus();
          field.select();
        }
      });
    }
    if (!actions.hasAttribute('data-quote-only')) {
      button(t.print,'', result => {
        const area = make('section','');
        area.className = 'et-print';
        area.append(make('strong','ROLLER TECHNIC'),make('h2',t.title),
                    make('pre',result),make('small','rollertechnic.hr' + location.pathname));
        document.body.append(area);
        document.body.classList.add('et-printing');
        try { window.print(); } finally {
          document.body.classList.remove('et-printing');
          area.remove();
        }
      });
    }
  }
  window.rtTools = {attach};
})();
