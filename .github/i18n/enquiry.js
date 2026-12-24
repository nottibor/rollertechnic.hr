// Keep FormSubmit's normal multipart POST, including its receipt emails.
(() => {
  const form = document.querySelector('#rt-enquiry');
  if (!form) return;
  const picker = form.querySelector('#rt-files');
  const drop = form.querySelector('.rt-drop');
  const list = form.querySelector('.rt-files');
  const status = form.querySelector('.rt-file-state');
  const error = form.querySelector('.rt-file-error');
  const labels = form.dataset;
  const number = new Intl.NumberFormat(document.documentElement.lang, {maximumFractionDigits: 2});
  const MB = 1024 * 1024;
  const size = bytes => bytes >= MB ? number.format(bytes / MB) + ' MB' :
    bytes >= 1024 ? number.format(bytes / 1024) + ' KB' : number.format(bytes) + ' B';

  // Use one named input per file. Older browsers keep the original single input.
  function field(file, i) {
    const transfer = new DataTransfer();
    transfer.items.add(file);
    const input = document.createElement('input');
    input.type = 'file';
    input.hidden = true;
    input.name = i ? 'attachment' + (i + 1) : 'attachment';
    input.files = transfer.files;
    return input;
  }
  let multi = false;
  try {
    multi = field(new File([], 'test'), 0).files.length === 1;
  } catch { /* No writable FileList. */ }
  const fields = document.createElement('div');
  fields.hidden = true;
  let files = Array.from(picker.files);
  if (multi) {
    form.append(fields);
    picker.removeAttribute('name');
    picker.multiple = true;
    picker.value = '';
    drop.addEventListener('dragover', event => {
      event.preventDefault();
      drop.classList.add('is-dragging');
    });
    drop.addEventListener('dragleave', event => {
      if (!drop.contains(event.relatedTarget)) drop.classList.remove('is-dragging');
    });
    drop.addEventListener('drop', event => {
      event.preventDefault();
      drop.classList.remove('is-dragging');
      add(event.dataTransfer.files);
    });
  }

  function render() {
    const total = files.reduce((sum, f) => sum + f.size, 0);
    const message = files.length > 20 ? labels.fileLimit : total > 10 * MB ? labels.overLimit : '';
    picker.setCustomValidity(message);
    picker.setAttribute('aria-invalid', String(Boolean(message)));
    error.textContent = message;
    status.textContent = files.length ? size(total) + ' / 10 MB' : '';
    if (multi) fields.replaceChildren(...(message ? [] : files.map(field)));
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
        picker.value = '';
        render();
        const next = list.children[Math.min(i, files.length - 1)];
        (next ? next.querySelector('button') : picker).focus();
      });
      row.append(name, bytes, remove);
      list.append(row);
    });
  }
  function add(selection) {
    const incoming = Array.from(selection);
    files = multi ? files.concat(incoming) : incoming;
    if (multi) picker.value = '';
    render();
  }
  picker.addEventListener('change', () => add(picker.files));
  form.addEventListener('submit', event => {
    if (!picker.validity.valid) {
      event.preventDefault();
      picker.reportValidity();
    }
  });
  form.addEventListener('reset', () => {
    picker.value = '';
    files = [];
    render();
  });
  window.addEventListener('pageshow', () => {
    if (!multi) files = Array.from(picker.files);
    render();
  });
  render();
})();

// Keep browser validation and keyboard focus, but express errors in the page language.
(() => {
  const form = document.querySelector('#rt-enquiry');
  if (!form) return;
  const required = form.querySelectorAll('[required]');
  function validate(input) {
    input.setCustomValidity('');
    if (!input.value.trim()) input.setCustomValidity(form.dataset.missing);
    else if (input.validity.typeMismatch) input.setCustomValidity(form.dataset.invalidEmail);
  }
  for (const input of required) {
    input.addEventListener('input', () => input.setCustomValidity(''));
    input.addEventListener('invalid', () => validate(input));
  }
  form.addEventListener('submit', event => {
    required.forEach(validate);
    if (!form.reportValidity()) event.preventDefault();
  });
  if (location.hash === '#sent') document.querySelector('#sent').focus();
})();

// Keep the customer informed during the trip to the anti-spam check.
// Restore the original label on Back and after an interrupted navigation.
(() => {
  const form = document.querySelector('#rt-enquiry');
  if (!form) return;
  const button = form.querySelector('[type="submit"]');
  const label = Array.from(button.childNodes);
  const waiting = {
    en: 'Opening spam check…',
    hr: 'Učitavanje provjere…',
    it: 'Apertura della verifica…',
    de: 'Prüfung wird geladen…'
  };
  let timer;
  function restore() {
    if (!timer) return;
    clearTimeout(timer);
    timer = null;
    button.removeAttribute('aria-disabled');
    button.replaceChildren(...label);
  }
  form.addEventListener('submit', event => {
    if (timer) event.preventDefault();
    if (event.defaultPrevented) return;
    button.setAttribute('aria-disabled','true');
    button.textContent = waiting[document.documentElement.lang] || waiting.en;
    timer = setTimeout(restore, 90000);
  });
  window.addEventListener('pageshow', restore);
})();
