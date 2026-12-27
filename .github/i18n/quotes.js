// Native, in-page quote flow. Only the Worker receives the enquiry and files.
(() => {
  const form = document.querySelector('#rt-enquiry');
  if (!form) return;
  const batch = document.getElementById('et-batch') ? window.rtBatch : null;
  if (document.getElementById('et-batch') && !batch) return;
  const labels = form.dataset;
  const {endpoint, sitekey} = labels;
  if (!endpoint || !sitekey || !window.fetch || !window.AbortController ||
      !window.crypto?.randomUUID || !window.FormData) return;

  const errors = JSON.parse(labels.messages);
  const lang = document.documentElement.lang;
  const chinese = lang === 'zh-Hans';
  const receiptLocale = chinese ? 'zh' : lang === 'sr-Cyrl' ? 'sr' : ['fr','es','pl'].includes(lang) ? lang : null;
  // A published catalogue link supplies an editable suggestion, never free text.
  const product = form.querySelector('#q-product');
  if (product?.dataset.products && !product.value && location.hash.startsWith('#for-')) {
    const catalogue = JSON.parse(product.dataset.products);
    const key = location.hash.slice(5);
    if (Object.prototype.hasOwnProperty.call(catalogue,key)) product.value = catalogue[key];
  }
  const picker = form.querySelector('#rt-files');
  const formats = form.querySelector('#q-formats');
  const accepted = new Set(picker.accept.split(','));
  const drop = form.querySelector('.rt-drop');
  const list = form.querySelector('.rt-files');
  const status = form.querySelector('.rt-file-state');
  const error = form.querySelector('.rt-file-error');
  const alert = form.querySelector('#q-error');
  const receipt = document.querySelector('#sent');
  const button = form.querySelector('[type="submit"]');
  const buttonLabel = button.querySelector('span');
  const send = buttonLabel.textContent;
  const number = new Intl.NumberFormat(lang, {maximumFractionDigits: 2});
  const MB = 1024 * 1024;
  const size = bytes => bytes >= MB ? number.format(bytes / MB) + ' MB' :
    bytes >= 1024 ? number.format(bytes / 1024) + ' KB' : number.format(bytes) + ' B';

  let files = [];
  let sending = false;
  let previous = null;

  function render() {
    const total = files.reduce((sum, f) => sum + f.size, 0);
    const badFile = files.find(file => !file.size || file.name.length > 240 ||
      /[\\/\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/.test(file.name) ||
      file.name.lastIndexOf('.') < 1 ||
      !accepted.has(file.name.slice(file.name.lastIndexOf('.')).toLowerCase()));
    const message = files.length > 20 ? labels.fileLimit :
      total > 10 * MB ? labels.overLimit :
      badFile ? badFile.name + ' — ' + errors.file : '';
    picker.setCustomValidity(message);
    picker.setAttribute('aria-invalid', String(Boolean(message)));
    error.textContent = message;
    formats.hidden = !badFile;
    status.textContent = files.length ? size(total) + ' / 10 MB' : '';
    batch?.files(files.map(file => file.name));
    list.replaceChildren();
    files.forEach((file, i) => {
      const row = document.createElement('li');
      const name = document.createElement('span');
      name.textContent = file.name;
      const bytes = document.createElement('small');
      bytes.textContent = size(file.size);
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.textContent = '×';
      remove.title = labels.remove;
      remove.setAttribute('aria-label', labels.remove + ' ' + file.name);
      remove.addEventListener('click', () => {
        files.splice(i, 1);
        render();
        const next = list.children[Math.min(i, files.length - 1)];
        (next ? next.querySelector('button') : picker).focus();
      });
      row.append(name, bytes, remove);
      list.append(row);
    });
  }
  function add(selection) {
    if (sending) return;
    files.push(...selection);
    picker.value = '';
    render();
  }
  picker.addEventListener('change', () => add(picker.files));
  drop.addEventListener('dragover', event => {
    event.preventDefault();
    if (!sending) drop.classList.add('is-dragging');
  });
  drop.addEventListener('dragleave', event => {
    if (!drop.contains(event.relatedTarget)) drop.classList.remove('is-dragging');
  });
  drop.addEventListener('drop', event => {
    event.preventDefault();
    drop.classList.remove('is-dragging');
    add(event.dataTransfer.files);
  });
  form.addEventListener('reset', () => {
    files = [];
    previous = null;
    batch?.reset();
    alert.hidden = true;
    render();
  });

  // Localize native validation messages without giving up browser focus handling.
  const required = form.querySelectorAll('[required]');
  const email = /^[A-Z0-9_+'%.-]+@[A-Z0-9](?:[A-Z0-9-]{0,61}[A-Z0-9])?(?:\.[A-Z0-9](?:[A-Z0-9-]{0,61}[A-Z0-9])?)+$/i;
  function validate(input) {
    input.setCustomValidity('');
    if (!input.value.trim()) input.setCustomValidity(labels.missing);
    else if (input.type === 'email') {
      const address = input.value.trim();
      if (input.validity.typeMismatch || !email.test(address) || address.startsWith('.') ||
          address.includes('..') || address.includes('.@') || address.split('@')[0].length > 64) {
        input.setCustomValidity(labels.invalidEmail);
      }
    }
  }
  for (const input of required) {
    input.addEventListener('input', () => input.setCustomValidity(''));
    input.addEventListener('invalid', () => validate(input));
  }

  // A fresh invisible widget per attempt, loaded only after local validation.
  // Discard timed-out widgets so stale callbacks can never submit another attempt.
  async function challenge() {
    let script, widget, timer;
    try {
      return await new Promise((resolve, reject) => {
        const fail = () => { reject(new Error('challenge')); return true; };
        timer = setTimeout(fail, 35000);
        function execute() {
          try {
            widget = window.turnstile.render('#q-turnstile', {
              sitekey, language: chinese ? 'zh-cn' : lang === 'sr-Cyrl' ? 'sr' : lang, action: 'quote', execution: 'execute',
              retry: 'never', 'response-field': false,
              callback: token => token ? resolve(token) : fail(),
              'error-callback': fail, 'expired-callback': fail,
              'timeout-callback': fail, 'unsupported-callback': fail
            });
            window.turnstile.execute('#q-turnstile');
          } catch { fail(); }
        }
        if (window.turnstile) return execute();
        script = document.createElement('script');
        script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
        script.async = true;
        script.dataset.cfasync = 'false';
        script.onload = execute;
        script.onerror = fail;
        document.head.append(script);
      });
    } finally {
      clearTimeout(timer);
      if (script) {
        script.onload = script.onerror = null;
        if (!window.turnstile) script.remove();
      }
      if (widget != null) window.turnstile.remove(widget);
    }
  }

  function payload(message) {
    const body = new FormData();
    for (const key of ['first', 'last', 'email', 'phone', 'company', 'product', 'message']) {
      body.append(key, key === 'message' ? message : form.querySelector('#q-' + key).value.trim());
    }
    // Pass new locales separately so older Workers can still accept each enquiry.
    body.append('lang', receiptLocale ? 'en' : lang);
    body.append('_honey', form.querySelector('#q-honey').value);
    // Keep one retry ID in memory while the fields and File objects are unchanged.
    // Never put enquiry data in URLs, analytics, or browser storage.
    const values = Array.from(body.values()).concat(files);
    if (!previous || previous.values.length !== values.length ||
        previous.values.some((value, i) => value !== values[i])) {
      previous = {values, id: crypto.randomUUID()};
    }
    body.append('requestId', previous.id);
    for (const file of files) body.append('attachment', file);
    return body;
  }

  async function deliver(body, token) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 120000);
    try {
      const response = await fetch(receiptLocale ? endpoint + '?locale='+receiptLocale : endpoint, {
        method: 'POST', body, signal: controller.signal,
        headers: {'X-Turnstile-Token': token},
        credentials: 'omit', referrerPolicy: 'no-referrer', redirect: 'error'
      });
      const result = await response.json();
      if (response.ok && result?.ok === true) return result;
      const code = result?.error;
      if (Object.prototype.hasOwnProperty.call(errors, code)) throw new Error(code);
      throw new Error('unavailable');
    } finally {
      clearTimeout(timer);
    }
  }

  function busy(state) {
    sending = state;
    batch?.busy(state);
    for (const control of form.querySelectorAll('input, textarea, button')) control.disabled = state;
    form.setAttribute('aria-busy', String(state));
    button.setAttribute('aria-disabled', String(state));
    buttonLabel.textContent = state ? labels.sending : send;
  }

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (sending || form.hidden) return;
    alert.hidden = true;
    const extra = form.querySelector('#q-message').value.trim();
    const message = batch ? batch.message(extra) : extra;
    if (message === null) return;
    required.forEach(validate);
    if (!form.reportValidity()) return;

    busy(true);
    try {
      const body = payload(message);
      const token = await challenge();
      const result = await deliver(body, token);
      // Office acceptance is final, even when the customer's receipt is delayed.
      form.hidden = true;
      form.reset();
      receipt.querySelector('#q-confirmed').hidden = result.confirmation !== true;
      receipt.querySelector('#q-pending').hidden = result.confirmation === true;
      const reference = receipt.querySelector('#q-reference');
      reference.hidden = !result.reference;
      reference.querySelector('strong').textContent = result.reference || '';
      receipt.hidden = false;
      receipt.focus();
    } catch (exception) {
      const code = exception.message;
      alert.querySelector('strong').textContent =
        Object.prototype.hasOwnProperty.call(errors, code) ? errors[code] : errors.unavailable;
      if (code === 'file') formats.hidden = false;
      alert.hidden = false;
      alert.focus();
    } finally {
      busy(false);
    }
  });
  document.querySelector('#q-another').addEventListener('click', () => {
    receipt.hidden = true;
    form.hidden = false;
    form.querySelector('#q-first').focus();
  });
  document.querySelector('#q-fallback').hidden = true;
  form.hidden = false;
  button.disabled = false;
})();
