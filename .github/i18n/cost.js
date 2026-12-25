// Local-only estimate of annual roller changes and the hours they take.
(() => {
  'use strict';
  const root = document.getElementById('rt-downtime');
  if (!root) return;
  const by = key => root.querySelector('#rtc-'+key);
  const fields = [...root.querySelectorAll('input')];
  const actions = root.querySelector('[data-rt-actions]');
  const code = field => field.id.slice(4);
  const describe = field => field.parentElement.firstElementChild.textContent+' · '+field.value.trim();
  let summary = '';

  function update() {
    let ok = true;
    const values = {};
    for (const f of fields) {
      const raw = f.value.trim().replace(',','.');
      const n = Number(raw);
      const pattern = f.inputMode === 'numeric' ? /^\d+$/ : /^(?:\d+\.?\d{0,2}|\.\d{1,2})$/;
      const valid = pattern.test(raw) && n >= Number(f.dataset.min) && n <= Number(f.dataset.max);
      f.setAttribute('aria-invalid',String(!valid));
      f.setCustomValidity(valid ? '' : by('error').textContent);
      f.nextElementSibling.hidden = valid;
      values[code(f)] = n;
      if (!valid) ok = false;
    }
    by('demo').hidden = !fields.every(f => values[code(f)]===Number(f.defaultValue));
    by('error').hidden = ok;
    by('results').hidden = actions.hidden = !ok;
    if (!ok) {
      summary = '';
      return;
    }
    const lang = document.documentElement.lang || 'en';
    const count = new Intl.NumberFormat(lang, {maximumFractionDigits:2});
    const hours = new Intl.NumberFormat(lang, {style:'unit',unit:'hour',maximumFractionDigits:2});
    const annual = {};
    const details = [];
    for (const k of ['A','B']) {
      const changes = values.days * values.positions / values['life'+k];
      // Compare the two displayed totals in hundredths of an hour.
      annual[k] = Math.round(changes * values['pause'+k] * 100);
      by('changes'+k).textContent = count.format(changes);
      by('year'+k).textContent = hours.format(annual[k]/100);
      details.push(k+' · '+root.dataset.year+' · '+by('year'+k).textContent,
        by('changes'+k).previousElementSibling.textContent+' · '+by('changes'+k).textContent);
    }
    const max = Math.max(annual.A,annual.B,1);
    for (const k of ['A','B']) by('bar'+k).style.width = Number((annual[k]/max*100).toFixed(3))+'%';
    const difference = annual.A - annual.B;
    by('diff').textContent = hours.format(Math.abs(difference)/100);
    by('winner').textContent = difference===0 ? root.dataset.equal :
      root.dataset.lower+' · '+(difference<0?'A':'B');
    summary = [
      by('demo').hidden?'':by('demo').textContent, ...fields.map(describe),
      '', ...details, by('diff').previousElementSibling.textContent+' · '+by('diff').textContent,
      by('winner').textContent,'',by('model').textContent
    ].join('\n').trim();
  }
  by('reset').addEventListener('click',()=>{
    fields.forEach(f=>f.value=f.defaultValue);
    update();
  });
  root.addEventListener('input',update);
  root.addEventListener('change',update);
  window.addEventListener('pageshow',update);
  update();
  window.rtTools.attach(root,()=>summary);
})();
