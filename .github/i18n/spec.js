// Only dimensions and fixed menu choices cross to the quote form. No contact details.
(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const key = 'rt-roller-spec-v1';
  const lang = document.documentElement.lang || 'en';
  const quote = byId('q-message');
  if (quote && location.hash === '#roller-spec') {
    try {
      const saved = JSON.parse(sessionStorage.getItem(key));
      sessionStorage.removeItem(key);
      if (!saved || saved.lang !== lang || Date.now() > saved.until ||
          typeof saved.text !== 'string' || saved.text.length > 1200) return;
      const value = saved.text + '\n\n' + quote.value;
      if (quote.value.includes(saved.text) || (quote.maxLength > 0 && value.length > quote.maxLength)) return;
      quote.value = value;
      quote.dispatchEvent(new Event('input', {bubbles: true}));
      history.replaceState(history.state, '', location.pathname + location.search);
    } catch { /* No storage or the visitor opened the quote form independently. */ }
    return;
  }
  const form = byId('rs-builder');
  if (!form) return;
  const t = form.dataset;
  const get = id => byId('rs-' + id);
  const dimensions = ['A','B','C','D'];
  const keys = [...dimensions,'material','hardness','profile','quantity'];
  const pins = [...form.querySelectorAll('[data-pin]')];
  const units = [...form.querySelectorAll('[data-switch]')];
  const decimal = new Intl.NumberFormat(lang).format(1.1).includes(',') ? ',' : '.';
  let unit = 'mm';
  const factor = () => unit === 'mm' ? 1 : 25.4;
  // Conversion starts from the last manually entered value, even after repeated switches.
  const metric = {};
  let thickness;
  function fmt(n) {
    if (n > 0 && n < 0.000001) return n.toFixed(12).replace(/0+$/, '').replace('.', decimal);
    return String(+n.toFixed(6)).replace('.', decimal);
  }
  function number(id) {
    const raw = get(id).value.trim().replace(',', '.');
    return !raw ? null : /^(?:\d+\.?\d*|\.\d+)$/.test(raw) ? Number(raw) : NaN;
  }
  function validate() {
    const errors = {};
    for (const k of dimensions) {
      if (metric[k] != null && (!(metric[k] >= 1e-9) || metric[k] > 1e9)) errors[k] = t.positive;
    }
    const {A,B,C,D} = metric;
    if (!errors.A && !errors.B && A != null && B != null && A <= B) errors.B = t.diameter;
    if (!errors.C && !errors.D && C != null && D != null && D + 1e-9 < C) errors.D = t.length;
    const shore = number('hardness'), count = number('quantity');
    if (shore != null && !(shore >= 0 && shore <= 100)) errors.hardness = t.shore;
    if (count != null && (!Number.isSafeInteger(count) || count <= 0)) errors.quantity = t.count;
    for (const id of [...dimensions,'hardness','quantity']) {
      const error = errors[id] || '';
      const field = get(id);
      field.setCustomValidity(error);
      field.setAttribute('aria-invalid', String(!!error));
      if (get(id+'-error').textContent !== error) get(id+'-error').textContent = error;
    }
    thickness = !errors.A && !errors.B && A != null && B != null
      ? fmt((A-B) / (2*factor())) + ' ' + unit : '';
    const out = get('thickness');
    if (out.value !== (thickness || '—')) out.value = thickness || '—';
    return Object.keys(errors)[0];
  }
  function active(k) {
    form.dataset.active = k;
    for (const pin of pins) pin.classList.toggle('rs-active',pin.dataset.pin === k);
  }
  function update() {
    get('error').textContent = '';
    get('copy').hidden = true;
    form.classList.toggle('rs-grooved',get('profile').value === 'grooves');
    validate();
    get('values').textContent = summary(true);
  }
  for (const pin of pins) pin.addEventListener('click', () => {
    const field = get(pin.dataset.pin);
    field.focus();
    field.select();
  });
  function measure(k) {
    const n = number(k);
    metric[k] = n == null ? null : n * factor();
  }
  for (const k of dimensions) {
    get(k).addEventListener('focus', () => active(k));
    get(k).addEventListener('input', () => measure(k));
    measure(k);
  }
  form.addEventListener('input',update);
  form.addEventListener('change',update);
  function switchTo(next) {
    unit = next;
    for (const el of units) el.setAttribute('aria-pressed',String(el.dataset.switch === unit));
    for (const el of form.querySelectorAll('[data-unit]')) el.textContent = unit;
    for (const k of dimensions) if (Number.isFinite(metric[k])) get(k).value = fmt(metric[k] / factor());
    update();
  }
  for (const button of units) button.addEventListener('click', () => {
    if (button.dataset.switch === unit) return;
    const invalid = dimensions.find(id => Number.isNaN(metric[id]));
    if (invalid) {get(invalid).focus(); return;}
    switchTo(button.dataset.switch);
  });
  function summary(print) {
    const lines = print ? [] : [t.title];
    for (const id of keys) {
      const el = get(id);
      const dim = dimensions.includes(id);
      const label = (dim ? id+' · ' : '') + el.dataset.label;
      const suffix = dim ? ' '+unit : id === 'hardness' ? ' Shore A' : '';
      const value = el.value.trim() ? (el.tagName === 'SELECT' ? el.selectedOptions[0].textContent : el.value.trim()+suffix) : '';
      if (value || print) lines.push(label+'    '+(value || '________________'));
      if (id === 'D' && thickness) lines.push(t.thickness+'    '+thickness);
    }
    return lines.join('\n');
  }
  form.addEventListener('reset', () => {
    for (const k of dimensions) metric[k] = null;
    active('');
    queueMicrotask(() => switchTo('mm'));
  });
  get('print').addEventListener('click', () => {
    const invalid = validate();
    if (invalid) {get(invalid).focus(); return;}
    get('values').textContent = summary(true);
    window.print();
  });
  form.addEventListener('submit', e => {
    e.preventDefault();
    const invalid = validate();
    if (invalid) {get(invalid).focus(); return;}
    if (!keys.some(k => k !== 'quantity' && get(k).value.trim())) {
      get('error').textContent = t.empty;
      get('A').focus();
      return;
    }
    const text = summary(false);
    try {
      sessionStorage.setItem(key, JSON.stringify({lang, text, until:Date.now()+300000}));
    } catch {
      get('copy').hidden = false;
      get('text').value = text;
      get('text').focus();
      get('text').select();
      return;
    }
    location.assign(t.goto+'#roller-spec');
  });
  update();
  form.hidden = false;
})();
