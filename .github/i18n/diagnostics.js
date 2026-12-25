// All calculations run locally. Only a deliberate quote action uses the summary.
(() => {
  'use strict';
  const root = document.querySelector('.rt-dg');
  if (!root) return;
  const $ = sel => root.querySelector(sel);
  const all = sel => [...root.querySelectorAll(sel)];
  const by = id => $('#dg-' + id);
  const caption = field => field.closest('.dg-field').firstElementChild.firstChild.textContent.trim();
  const describe = sel => caption(sel) + ' · ' + sel.selectedOptions[0].textContent;
  const words = root.dataset;
  const join = lines => lines.filter(Boolean).join('\n');

  // The web moves one circumference per revolution if the surface speed is the
  // line speed. Preserve proportions when fitting large or tiny rolls to the view.
  function diagram(pitch, n) {
    const step = Math.max(32, Math.min(pitch * 0.44, 288, 2 * Math.PI * 60 / n));
    const r = n * step / (2 * Math.PI);
    by('cylinder').setAttribute('transform', 'translate(84 ' + (142 - r) + ') scale(' + r/44 + ')');
    const dot = (x, y, size) => {
      const node = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      node.setAttribute('cx', x);
      node.setAttribute('cy', y);
      node.setAttribute('r', size);
      return node;
    };
    const tyre = [], web = [];
    for (let k = 0; k < n; k++) {
      const t = 2 * Math.PI * k / n;
      tyre.push(dot(42 * Math.sin(t), 42 * Math.cos(t), 4.8));
    }
    // First marker is directly below the contact point.
    for (let k = 0; 84 + k * step < 426; k++) web.push(dot(84 + k*step,147,4.7));
    by('marks').replaceChildren(...tyre);
    by('repeat').replaceChildren(...web);
    const end = 84 + step;
    by('dimension').setAttribute('d', 'M84 157v23 M' + end + ' 157v23 M84 171H' + end +
      ' M91 167l-7 4 7 4M' + (end - 7) + ' 167l7 4-7 4');
  }

  function defect() {
    const lang = document.documentElement.lang || 'en';
    const format = digits => new Intl.NumberFormat(lang, {maximumFractionDigits:digits,useGrouping:false});
    const inch = format(4), metric = format(2), exact = format(8);
    const unit = by('units'), pitch = by('pitch'), count = by('count');
    const letters = ['A','B','C'];
    const known = letters.map(k => by('known-'+k)), fields = [pitch,...known];
    const signs = all('#dg-signs input');
    const error = by('error'), actions = $('[data-rt-actions]');
    let summary = '';
    // Remember the metric value, not a rounded display string.
    const mm = new Map();
    const scale = () => unit.value === 'mm' ? 1 : 25.4;
    function measure(field) {
      const raw = field.value.trim().replace(',', '.');
      const v = /^(?:\d+\.?\d*|\.\d+)$/.test(raw) ? Number(raw)*scale() : NaN;
      const valid = v >= 0.001 && v <= 1000000;
      const optional = field !== pitch && raw === '';
      mm.set(field,optional ? null : valid ? v : NaN);
      field.setCustomValidity(valid || optional ? '' : error.textContent);
      field.setAttribute('aria-invalid',String(!valid && !optional));
    }
    function switchUnit() {
      if (fields.some(f => Number.isNaN(mm.get(f)) && f.value.trim())) {
        unit.value = unit.value === 'mm' ? 'in' : 'mm';
        fields.find(f => Number.isNaN(mm.get(f)) && f.value.trim()).focus();
        return;
      }
      fields.forEach(f => {
        const v = mm.get(f);
        if (Number.isFinite(v)) f.value = exact.format(v / scale());
      });
      all('[data-dg-unit]').forEach(el => el.textContent = unit.value);
    }
    function update() {
      const inspectOnly = by('none').checked;
      const selected = signs.filter(s => s.checked);
      const observed = selected.map(s => s.value).join(' / ');
      by('estimate').hidden = by('measure').hidden = inspectOnly;
      by('checks').hidden = !inspectOnly && !selected.length;
      all('.dg-advice').forEach((el,i) => el.hidden = !!selected.length && !signs[i].checked);
      const other = by('signs').querySelector('summary').textContent;
      const advice = all('.dg-advice').filter((_, i)=>signs[i].checked)
        .map(el=>el.querySelector('p').textContent);
      if (inspectOnly) {
        summary = observed ? join([other,by('none').nextElementSibling.textContent,observed,...advice]) : '';
        actions.hidden = !summary;
        return;
      }
      const s = mm.get(pitch);
      const n = Number(count.value);
      const diameter = n * s / Math.PI;
      const ok = Number.isFinite(diameter);
      const valid = ok && !known.some(k => Number.isNaN(mm.get(k)));
      error.hidden = valid;
      actions.hidden = !valid;
      const fmt = value => {
        const v = value / scale();
        const [approx, threshold] = unit.value==='mm' ? [metric,.01] : [inch,.0001];
        return v > 0 && v < threshold ? '< ' + approx.format(threshold) : approx.format(v);
      };
      const dim = v => fmt(v)+' '+unit.value;
      by('diameter').textContent = ok ? 'Ø ' + dim(diameter) : '—';
      by('readout').textContent = ok ? exact.format(s/scale())+' '+unit.value : '—';
      by('formula').textContent = ok ? 'Ø ≈ '+by('readout').textContent+' × '+n+' ÷ π' : '';
      $('.dg-drawing').style.visibility = ok ? 'visible' : 'hidden';
      if (ok) diagram(s,n);
      const entered = [];
      known.forEach((input,i) => {
        const v = mm.get(input);
        const k = letters[i];
        by('gap-'+k).textContent = ok && Number.isFinite(v) ? fmt(Math.abs(v-diameter)) : '—';
        if (Number.isFinite(v)) entered.push(k+' '+exact.format(v / scale())+' '+unit.value);
      });
      const demo = by('example').hidden ? '' : by('example').textContent;
      summary = !valid ? '' : join([
        demo+words.heading,
        caption(pitch)+' · '+pitch.value.trim()+' '+unit.value, describe(count),
        $('.dg-result h2').textContent+' · '+by('diameter').textContent,
        entered.length && words.known+' · '+entered.join(' / '), observed && other+' · '+observed,
        ...advice, $('.dg-explanation p').textContent
      ]);
    }
    fields.forEach(measure);
    root.addEventListener('input', e => {
      if (fields.includes(e.target)) measure(e.target);
      if (e.target===pitch) by('example').hidden = true;
      if (e.target!==unit) update();
    });
    root.addEventListener('change', e => {
      if (fields.includes(e.target)) measure(e.target);
      if (e.target===unit) switchUnit();
      if (e.target===by('none') && e.target.checked) by('signs').open = true;
      update();
    });
    update();
    window.addEventListener('pageshow', () => {
      fields.forEach(measure);
      all('[data-dg-unit]').forEach(el => el.textContent=unit.value);
      update();
    });
    return () => summary;
  }

  // A starting family only when the criteria point in the same direction.
  // Unknowns and competing requirements are deliberately not scored or ranked.
  function material() {
    let summary = '';
    function update() {
      const value = id => by(id).value;
      const media = [value('medium'),value('clean')];
      const priority = value('priority'), temp=value('thermal'), load=value('load');
      const fluidCheck = media.includes('mixed') || media.includes('unknown') ||
        (media.includes('water') && media.includes('oil'));
      const mechanicalCheck = load !== 'steady' || temp === 'unknown';
      const choices = new Set();
      if (media.includes('oil')) choices.add('NBR');
      if (media.includes('water') || priority === 'weather') choices.add('EPDM');
      if (priority === 'wear') choices.add('PU');
      if (priority === 'release' || temp === 'hot') choices.add('VMQ');
      const first = choices.size===1 && !fluidCheck && !mechanicalCheck ? [...choices][0] : '';
      let next = fluidCheck ? words.fluids : mechanicalCheck ? words.heat :
        choices.size>1 ? words.check : media.some(m=>m!=='dry') ? words.fluids : words.heat;
      if (fluidCheck && mechanicalCheck) next += ' '+words.heat;
      const heading = first ? words.first+' · '+first : words.review;
      $('.dg-answer h2').textContent = heading;
      $('.dg-answer p').textContent = next;
      all('[data-family]').forEach(el => el.classList.toggle('dg-first', el.dataset.family===first));
      const details = all('.dg-notes input').filter(f=>f.value.trim())
        .map(f => caption(f)+' · '+f.value.trim());
      summary = join([words.heading,...all('select').map(describe), ...details,heading,next,$('.dg-list + p').textContent]);
    }
    root.addEventListener('change',update);
    root.addEventListener('input',update);
    window.addEventListener('pageshow',update);
    update();
    return () => summary;
  }

  const summary = root.id==='dg-defect' ? defect() : material();
  window.rtTools.attach(root, summary);
})();
