// Local-only, linear annualisation. Format values at presentation, never compound
// a rounded daily amount over the working year. A currency selection changes
// the display denomination without performing a currency conversion.
(() => {
  'use strict';
  const root = document.getElementById('rt-cost');
  if (!root) return;
  const by = key => root.querySelector('#rtc-'+key);
  const fields = [...root.querySelectorAll('input')];
  const currency = by('currency');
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
    const money = new Intl.NumberFormat(document.documentElement.lang||'en', {
      style:'currency',currency:currency.value,minimumFractionDigits:2,maximumFractionDigits:2
    });
    const annual = {};
    const details = [];
    for (const k of ['A','B']) {
      const daily = (values['price'+k]+values['pause'+k]*values.loss)/values['life'+k];
      // Compare rounded annual totals in cents, so ties agree with the display.
      annual[k] = Math.round(daily*values.days*values.positions*100);
      by('day'+k).textContent = money.format(daily);
      by('year'+k).textContent = money.format(annual[k]/100);
      details.push(k+' · '+root.dataset.year+' · '+by('year'+k).textContent,
        by('day'+k).previousElementSibling.textContent+' · '+by('day'+k).textContent);
    }
    const max = Math.max(annual.A,annual.B,1);
    for (const k of ['A','B']) by('bar'+k).style.width = Number((annual[k]/max*100).toFixed(3))+'%';
    const difference = annual.A - annual.B;
    by('diff').textContent = money.format(Math.abs(difference)/100);
    by('winner').textContent = difference===0 ? root.dataset.equal :
      root.dataset.lower+' · '+(difference<0?'A':'B');
    summary = [
      by('demo').hidden?'':by('demo').textContent, describe(currency), ...fields.map(describe),
      '', ...details, by('diff').previousElementSibling.textContent+' · '+by('diff').textContent,
      by('winner').textContent,'',by('model').textContent
    ].join('\n').trim();
  }
  by('reset').addEventListener('click',()=>{
    fields.forEach(f=>f.value=f.defaultValue);
    currency.selectedIndex = 0;
    update();
  });
  root.addEventListener('input',update);
  root.addEventListener('change',update);
  window.addEventListener('pageshow',update);
  update();
  window.rtTools.attach(root,()=>summary);
})();
