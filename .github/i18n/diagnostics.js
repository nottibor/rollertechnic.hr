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
    const letters = ['A','B','C','D','E'];
    const known = letters.map(k => by('known-'+k)), fields = [pitch,...known];
    const signs = all('#dg-signs input');
    const error = by('error'), actions = $('[data-rt-actions]');
    const slider = by('slide'), process = by('line'), pages = all('.dg-process');
    const alt = JSON.parse(words.translation), labels = JSON.parse(words.labels);
    const motion = by('motion'), reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const example = by('example'), explore = by('explore'), exploreText = explore.textContent;
    const ref = pages.map(page => [...page.querySelectorAll('.dg-pin')]);
    const entries = new Map();
    let summary = '', line = -1, chosen = false;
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
      const invalid = fields.find(f => Number.isNaN(mm.get(f)) && f.value.trim());
      if (invalid) {
        unit.value = unit.value === 'mm' ? 'in' : 'mm';
        invalid.focus();
        return;
      }
      fields.forEach(f => {
        const v = mm.get(f);
        if (Number.isFinite(v)) f.value = exact.format(v / scale());
      });
      all('[data-dg-unit]').forEach(el => el.textContent = unit.value);
    }
    function select(i) {
      explore.hash='line-'+(line+1)+'-'+(i+1);
      explore.textContent=exploreText+' · '+ref[line][i].dataset.name;
      ref[line].forEach((pin,j)=>{
        pin.setAttribute('aria-pressed',String(i===j));
        by('row-'+letters[j]).classList.toggle('dg-focus',i===j);
      });
    }
    function switchLine(next, index) {
      chosen = index!==undefined;
      if (next!==line) {
        // Never transfer one machine's diameters to the same letters on another.
        if (line>=0) entries.set(line,known.map(f=>({v:mm.get(f),raw:f.value,unit:unit.value})));
        const stored=entries.get(next);
        pages.forEach((page,i)=>page.hidden=i!==next);
        process.selectedIndex=next;
        by('process-name').textContent=process.options[next].textContent;
        known.forEach((input,i)=>{
          const pin=ref[next][i], k=letters[i], saved=stored?.[i];
          by('row-'+k).hidden=!pin;
          by('name-'+k).textContent=pin?.dataset.name || '';
          if (line>=0) {
            input.value = saved?.unit===unit.value ? saved.raw :
              Number.isFinite(saved?.v) ? exact.format(saved.v/scale()) : '';
            measure(input);
            if (Number.isFinite(saved?.v)) mm.set(input,saved.v);
          }
        });
        line=next;
      }
      select(index ?? 0);
    }
    function followLine() {
      const [,a,b]=/^#line-([1-5])-([1-5])$/.exec(location.hash)||[];
      if (ref[a-1]?.[b-1]) switchLine(a-1,b-1);
      else if (line<0) switchLine(process.selectedIndex);
    }
    function run(playing) {
      root.classList.toggle('dg-playing',playing);
      motion.textContent=playing?motion.dataset.pause:motion.dataset.play;
    }
    run(!reduced?.matches);
    motion.onclick=()=>run(!root.classList.contains('dg-playing'));
    reduced?.addEventListener?.('change',e=>run(!e.matches));
    function sample(s) {
      const ok=Number.isFinite(s);
      if (document.activeElement!==slider) slider.max=String(Math.max(1600,Math.ceil(s||0)));
      if (ok) slider.value=String(s);
      slider.setAttribute('aria-valuetext',by('readout').textContent);
      const half=Math.max(22,Math.min(211,s*210/1600)), a=230-half,b=230+half;
      by('sample-marks').setAttribute('d',ok?[a,b].map(x=>'M'+x+' 5l5 10 -3 22 -4 2 -3 -14Z').join(''):'');
      by('sample-span').setAttribute('d',ok?'M'+a+' 44v30m0-12H'+b+'M'+b+' 44v30M'+(a+10)+' 57l-10 5 10 5M'+(b-10)+' 57l10 5-10 5':'');
    }
    function setPitch(value, demo) {
      mm.set(pitch,value);
      pitch.value=exact.format(value/scale());
      pitch.setCustomValidity('');
      pitch.setAttribute('aria-invalid','false');
      example.hidden=!demo;
      if (demo) count.value='1';
      update();
    }
    all('[data-pitch]').forEach(b=>b.onclick=()=>setPitch(Number(b.dataset.pitch),true));
    known.forEach((input,i)=>input.addEventListener('focus',()=>{
      chosen=true;
      select(i);
    }));
    ref.forEach(pins=>pins.forEach((pin,i)=>pin.onclick=()=>{
      select(i);
      known[i].focus();
    }));
    function show(current,translation) {
      summary=current ? current+'\n\n'+translation : '';
      actions.hidden=by('preview').hidden=!summary;
      by('brief').textContent=current;
      by('alt').textContent=translation;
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
      const altChecks=selected.map(s=>11+2*signs.indexOf(s));
      const altAdvice=altChecks.map(k=>alt.fields[k]+' · '+alt.fields[k+1]);
      if (inspectOnly) {
        show(observed ? join([other,by('none').nextElementSibling.textContent,observed,...advice]) : '',
             observed ? join([alt.fields[10],alt.no_pitch,...altAdvice]) : '');
        return;
      }
      const s = mm.get(pitch), n = Number(count.value), pins=ref[line];
      const diameter = n * s / Math.PI;
      const ok = Number.isFinite(diameter);
      const valid = ok && !known.some(k => Number.isNaN(mm.get(k)));
      error.hidden = valid;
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
      sample(s);
      all('[data-pitch]').forEach(b=>b.textContent=dim(Number(b.dataset.pitch)));
      // Example dimensions are placeholders only. They never enter the quote.
      const demo=!example.hidden && valid && known.every(f=>mm.get(f)===null);
      const sizes=[100,150,200,280,320];
      by('demo').hidden=!demo;
      const entered=[], translated=[], hits=[], otherHits=[];
      pins.forEach((pin,i)=>{
        const input=known[i], k=letters[i];
        const v=demo?sizes[i]:mm.get(input);
        const delta=ok && Number.isFinite(v)?Math.abs(v-diameter):NaN;
        const hit=valid && delta<=1;
        const title=k+' · '+pin.dataset.name, otherTitle=k+' · '+alt.rolls[pin.dataset.order];
        by('gap-'+k).textContent=Number.isFinite(delta)?fmt(delta):'—';
        input.placeholder=demo?fmt(v):'';
        pin.classList.toggle('dg-hit',hit);
        by('row-'+k).classList.toggle('dg-hit',hit);
        pages[line].querySelector('[data-rm-ring="'+(i+1)+'"]').classList.toggle('dg-hit',hit);
        if (hit) {hits.push(title);otherHits.push(otherTitle);}
        if (!demo && Number.isFinite(v)) {
          const value=k+' '+exact.format(v / scale())+' '+unit.value+' · ';
          entered.push(value+pin.dataset.name);
          translated.push(value+alt.rolls[pin.dataset.order]);
        }
      });
      if (!chosen && hits.length) select(pins.findIndex(pin=>pin.classList.contains('dg-hit')));
      const result=(list,t)=>list.length?t[2]+' · '+list.join(' / '):t[3];
      const verdict=by('verdict');
      verdict.hidden=!valid;
      verdict.textContent=!demo && !entered.length?labels[6]:(demo?example.textContent:'')+result(hits,labels);
      const marker=example.hidden?'':example.textContent;
      const current=join([
        marker+words.heading+' · '+by('process-name').textContent,
        caption(pitch)+' · '+pitch.value.trim()+' '+unit.value, describe(count),
        $('.dg-result h2').textContent+' · '+by('diameter').textContent,
        entered.length && words.known+' · '+entered.join(' / '), entered.length && result(hits,labels),
        observed && other+' · '+observed,...advice, $('.dg-explanation p').textContent
      ]);
      const translatedBrief=join([
        (example.hidden?'':alt.sample+' · ')+alt.fields[0]+' · '+alt.lines[line],
        alt.fields[1]+' · '+by('readout').textContent,alt.fields[3]+' · '+n,
        alt.fields[6]+' · '+by('diameter').textContent,
        translated.length && alt.fields[18]+' · '+translated.join(' / '),
        translated.length && result(otherHits,alt.notes),...altAdvice,alt.fields[8]+' '+alt.notes[4]
      ]);
      show(valid?current:'',valid?translatedBrief:'');
    }
    // Keep the bilingual printout useful away from the machine. Duplicate only
    // the selected drawing with fresh SVG IDs and non-interactive letter keys.
    function printLine() {
      const area=document.querySelector('body.et-printing > .et-print');
      if (!area || !summary || by('none').checked || area.querySelector('.dg-print')) return;
      const svg=pages[line].querySelector('svg').cloneNode(true);
      svg.querySelectorAll('[id]').forEach(el=>el.id='print-'+el.id);
      svg.querySelectorAll('[href]').forEach(el=>el.setAttribute('href','#print-'+el.getAttribute('href').slice(1)));
      svg.querySelectorAll('[fill^="url(#"]').forEach(el=>el.setAttribute('fill',el.getAttribute('fill').replace('url(#','url(#print-')));
      svg.querySelectorAll('[data-rm-ring]').forEach((ring,i)=>{
        const ns=svg.namespaceURI;
        const circle=document.createElementNS(ns,'circle'), key=document.createElementNS(ns,'text');
        circle.setAttribute('cx',ring.getAttribute('cx'));
        circle.setAttribute('cy',ring.getAttribute('cy'));
        circle.setAttribute('r','19');
        circle.setAttribute('fill',ring.classList.contains('dg-hit')?'#bd302b':'#112762');
        key.setAttribute('x',ring.getAttribute('cx'));
        key.setAttribute('y',Number(ring.getAttribute('cy'))+7);
        key.setAttribute('text-anchor','middle');
        key.setAttribute('font-size','20');
        key.setAttribute('font-weight','bold');
        key.setAttribute('fill','white');
        key.textContent=letters[i];
        svg.append(circle,key);
      });
      svg.classList.add('dg-print');
      const pre=area.querySelector('pre');
      pre.before(svg);
    }
    window.addEventListener('beforeprint',printLine);
    fields.forEach(measure);
    followLine();
    window.addEventListener('hashchange',()=>{followLine();update()});
    function handle(e) {
      if (e.target===unit) {
        if (e.type==='input') return;
        switchUnit();
      }
      if (e.target===slider) {setPitch(Number(slider.value),false);return}
      if (e.target===process && process.selectedIndex!==line) switchLine(process.selectedIndex);
      if (fields.includes(e.target)) measure(e.target);
      if (e.target===pitch) example.hidden = true;
      if (e.target===by('none') && e.target.checked) by('signs').open = true;
      update();
    }
    root.addEventListener('input',handle);
    root.addEventListener('change',handle);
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
