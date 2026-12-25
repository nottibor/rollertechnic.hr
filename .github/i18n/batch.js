// Spreadsheet data is parsed in this tab and reviewed before any network request.
(() => {
  'use strict';
  const get = id => document.getElementById(id);
  const panel = get('et-batch');
  if (!panel) return;
  const t = JSON.parse(panel.dataset.labels);
  const rows = get('et-lines');
  const file = get('et-sheet');
  const issue = get('et-issue');
  const add = get('et-add');
  const fields = ['ref','qty','service','note'];
  let attachments = [], reading = false;
  const header = fields.map(k => t[k]);
  get('et-template').href = 'data:text/csv;charset=utf-8,' +
    encodeURIComponent('\ufeff'+header.join(',')+'\r\n');
  const all = () => [...rows.children];
  function error(text) {
    issue.textContent = text;
    issue.focus();
    return null;
  }
  function tally() {
    issue.textContent = '';
    const total = all().reduce((n, e) => n + (e.inputs.qty.validity.valid ? +e.inputs.qty.value : 0),0);
    get('et-tally').textContent = all().length + ' / 20 · ' + t.total + ' ' + total;
    add.disabled = rows.children.length >= 20;
    all().forEach((row,i) => {
      row.setAttribute('aria-label', t.heading + ' ' + (i+1));
      row.querySelector('button').disabled = rows.children.length === 1;
    });
  }
  function refreshSelect(row) {
    const list = row.inputs.file;
    const chosen = list.value;
    list.replaceChildren(new Option(t.none,''));
    attachments.forEach(name => list.add(new Option(name,name)));
    list.value = attachments.includes(chosen) ? chosen : '';
    list.disabled = !attachments.length;
  }
  function line(values = ['', '1', '', '']) {
    const row = document.createElement('div');
    row.className = 'et-line';
    row.setAttribute('role','group');
    const inputs = row.inputs = {};
    [...fields,'file'].forEach((k,i) => {
      const label = document.createElement('label');
      label.textContent = t[k] + (i < 3 ? ' *' : '');
      const el = inputs[k] = document.createElement(k === 'file' ? 'select' : 'input');
      el.dataset.part = k;
      if (i < 3) el.required = true;
      if (i < 4) {
        if (k === 'qty') Object.assign(el, {type:'number',min:'1',max:'9999',step:'1'});
        else el.maxLength = k === 'note' ? 240 : 80;
        if (k === 'service') el.setAttribute('list','et-services');
        el.value = values[i] || '';
      }
      el.addEventListener('input',tally);
      label.append(el);
      row.append(label);
    });
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'et-btn';
    remove.setAttribute('aria-label',t.remove);
    remove.textContent = '×';
    remove.onclick = () => {
      if (rows.children.length <= 1) return;
      const next = row.nextElementSibling || row.previousElementSibling;
      row.remove();
      tally();
      next.inputs.ref.focus();
    };
    row.append(remove);
    refreshSelect(row);
    rows.append(row);
    tally();
    return inputs;
  }
  add.onclick = () => { if (all().length < 20) line().ref.focus(); };
  get('et-load').onclick = () => file.click();
  file.onchange = async () => {
    const input = file.files[0];
    if (!input || reading) return;
    reading = panel.disabled = true;
    try {
      const [head,...data] = await window.rtReadSheet(input);
      const ok = [header,['Roller ID','Quantity','Service','Dimensions / notes']].some(expected =>
        head.length === 4 && expected.every((v,i) => v.toLowerCase() === head[i].trim().toLowerCase()));
      const pins = rows.firstElementChild.inputs;
      const blank = rows.children.length === 1 && pins.qty.value === '1' &&
        !pins.ref.value && !pins.service.value && !pins.note.value && !pins.file.value;
      if (!ok || !data.length || data.length + rows.children.length - Number(blank) > 20) throw Error();
      const entries = data.map(cells => {
        const values = fields.map((k,i) => (cells[i] || '').replace(/\s+/g,' ').trim());
        const [ref,qty,service,note] = values;
        if (cells.length > 4 || !ref || !service || !/^[1-9]\d{0,3}$/.test(qty) ||
            ref.length > 80 || service.length > 80 || note.length > 240) throw Error();
        return values;
      });
      if (blank) rows.replaceChildren();
      entries.forEach(line);
    } catch { error(t.failed); }
    finally { file.value = ''; reading = panel.disabled = false; }
  };
  window.rtBatch = {
    files(names) {
      attachments = names;
      all().forEach(refreshSelect);
      tally();
    },
    message(extra) {
      if (reading) return null;
      if (new Set(attachments).size !== attachments.length) return error(t.duplicate);
      const lines = [JSON.parse(panel.closest('.et-app').dataset.tool).title];
      for (const row of all()) {
        const parts = [];
        for (const k of [...fields,'file']) {
          const el = row.inputs[k];
          if ((el.required && !el.value.trim()) || !el.checkValidity()) {
            error(t.missing);
            el.focus();
            return null;
          }
          if (el.value.trim()) parts.push(t[k] + ' ' + el.value.trim());
        }
        lines.push(lines.length + '. ' + parts.join(' · '));
      }
      lines.push(get('et-tally').textContent);
      if (extra) lines.push('', extra);
      const text = lines.join('\n');
      return text.length > 10000 ? error(t.length) : text;
    },
    busy(state) { panel.disabled = state || reading; },
    reset() {
      rows.replaceChildren();
      line();
      panel.hidden = get('rt-enquiry').hidden;
    }
  };
  const form = get('rt-enquiry');
  form.querySelector('#q-message').required = false;
  form.querySelector('[for=q-message] .rt-star')?.remove();
  get('q-another').addEventListener('click',() => { panel.hidden = false; });
  line();
  panel.hidden = false;
})();
