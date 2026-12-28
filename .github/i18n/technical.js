(() => {
  const el = document.querySelector('.mt-compare');
  if (!el) return;
  const filter=el.querySelector('.mt-filter'), input=filter.querySelector('input'), scale=filter.querySelector('select');
  const toggle=filter.querySelector('.mt-choose'), rows=[...el.querySelectorAll(':scope > table tbody tr')];
  const output=filter.querySelector('output');
  let comparing=false;
  function update() {
    const n=rows.filter(row=>row.querySelector('input').checked).length;
    if(n<2) comparing=false;
    toggle.disabled=n<2;
    toggle.setAttribute('aria-pressed', String(comparing));
    toggle.querySelector('span').textContent=n;
    input.disabled=scale.disabled=comparing;
    const q=input.value.toLowerCase().trim().split(/\s+/);
    for(const row of rows) {
      const chosen=row.querySelector('input').checked;
      row.classList.toggle('mt-picked',chosen);
      row.hidden=comparing ? !chosen : (scale.value && row.dataset.scale!==scale.value) || !q.every(term=>row.textContent.toLowerCase().includes(term));
    }
    output.textContent=rows.filter(r=>!r.hidden).length+' / '+rows.length;
  }
  filter.hidden=false;
  for(const r of rows) r.querySelector('label').hidden=false;
  toggle.addEventListener('click',()=>{comparing=!comparing;update()});
  filter.querySelector('.mt-clear').addEventListener('click',()=>{
    input.value=scale.value='';
    rows.forEach(r=>r.querySelector('input').checked=false);
    update();input.focus();
  });
  el.addEventListener('input',update);
  update();
  function show(id) {
    if (!/^#material-\d+$/.test(id)) return;
    const item=document.getElementById(id.slice(1));
    if (!item) return;
    const pane=item.closest('.w-tab-pane');
    const tab=[...document.querySelectorAll('.faq-tab-link')].find(t=>t.dataset.wTab===pane.dataset.wTab);
    if(!pane.classList.contains('w--tab-active')) tab?.click();
    const button=item.querySelector('.faq-item-toggle');
    if(button.getAttribute('aria-expanded')!=='true') {
      button.focus({preventScroll:true});
      button.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',keyCode:13,which:13,bubbles:true}));
    }
    setTimeout(()=>{item.scrollIntoView({block:'start'});button.focus({preventScroll:true})},380);
  }
  window.Webflow=window.Webflow||[];
  window.Webflow.push(()=>{
    show(location.hash);
    window.addEventListener('hashchange',()=>show(location.hash));
    el.addEventListener('click',e=>{
      const a=e.target.closest('a[href^="#material-"]');
      if(!a || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      if(location.hash!==a.hash)history.pushState(null,'',a.hash);
      show(a.hash);
    },true);
  });
})();
