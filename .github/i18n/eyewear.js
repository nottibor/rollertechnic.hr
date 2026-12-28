(() => {
  const page = document.querySelector('.eyewear');
  if (!page) return;
  const video = page.querySelector('video');
  const control = page.querySelector('.eye-film button');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const update = () => {
    control.setAttribute('aria-label', video.paused ? control.dataset.play : control.dataset.pause);
    control.querySelector('path').setAttribute('d', video.paused ? 'M7 4v16l13-8Z' : 'M5 4h5v16H5ZM14 4h5v16h-5Z');
  };
  let playing = !reduced.matches && !navigator.connection?.saveData;
  let visible = true;
  const sync = () => {
    if (!playing || !visible || document.hidden) video.pause();
    else video.play().catch(update);
  };
  video.controls = false;
  control.hidden = false;
  video.addEventListener('play',update);
  video.addEventListener('pause',update);
  video.addEventListener('error',()=>{ control.hidden=true; });
  control.addEventListener('click',()=>{ playing = video.paused; sync(); });
  reduced.addEventListener?.('change',()=>{if(reduced.matches){ playing=false; sync(); }});
  document.addEventListener('visibilitychange',sync);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync();}).observe(video);
  } else sync();

  const grid = page.querySelector('.eye-grid');
  const cards = [...grid.querySelectorAll('details')];
  const modal = page.querySelector('dialog');
  const search = page.querySelector('input[type=search]');
  const empty = page.querySelector('.eye-empty');
  const tabs = [...page.querySelectorAll('[data-eye-filter]')];
  const normalise = value => value.toLowerCase().replace(/[\s./+_-]/g,'');
  let filter = 'all', active;
  function apply() {
    const query = normalise(search.value);
    let shown = 0;
    for (const card of cards) {
      const matches = normalise(card.querySelector('summary').textContent).includes(query) ||
        card.dataset.articles.split(' ').some(code=>normalise(code).includes(query));
      card.hidden = !(matches && (filter==='all'||filter===card.dataset.group));
      if (!card.hidden) shown++;
    }
    page.querySelector('#eye-heading span').textContent=shown;
    empty.hidden=shown!==0;
    for (const tab of tabs) tab.setAttribute('aria-pressed',String(filter===tab.dataset.eyeFilter));
  }
  tabs.forEach(tab=>tab.addEventListener('click',()=>{filter=tab.dataset.eyeFilter;apply();}));
  search.addEventListener('input',apply);
  empty.querySelector('button').addEventListener('click',()=>{search.value='';filter='all';apply();search.focus();});
  page.querySelector('.eye-tools').hidden=false;
  apply();

  // Without JavaScript the same variants and quote links open as native details.
  if (!modal.showModal) return;
  for (const card of cards) {
    const summary = card.querySelector('summary');
    summary.setAttribute('aria-haspopup','dialog');
    summary.addEventListener('click', event=>{
      event.preventDefault();
      if (modal.open) return;
      active=card;
      // A fresh copy keeps every opening independent of the last selection.
      const detail=card.querySelector('.eye-detail').cloneNode(true);
      detail.querySelector('h3').id='eye-detail-name';
      modal.append(detail);
      const choices=[...detail.querySelectorAll('.eye-choice')];
      const preview=detail.querySelector('.eye-preview img');
      // One active quote action, always linked to the selected variant.
      const actions=document.createElement('div');
      actions.className='eye-selected';
      detail.querySelector('.eye-note').before(actions);
      choices.forEach(choice=>actions.append(choice.querySelector('.eye-quote')));
      const choose=choice=>{
        preview.src=choice.querySelector('img').src;
        for(const [index,item] of choices.entries()) {
          actions.children[index].hidden=item!==choice;
          item.classList.toggle('is-selected',item===choice);
          item.querySelector('button')?.setAttribute('aria-pressed',String(item===choice));
        }
      };
      for (const choice of choices) {
        if(choices.length>1) {
          const btn=document.createElement('button');
          btn.type='button';
          btn.append(choice.querySelector('.eye-thumb'),choice.querySelector('.eye-description'));
          choice.prepend(btn);
          btn.addEventListener('click',()=>choose(choice));
        }
      }
      const query=normalise(search.value);
      const match=choices.find(c=>query && normalise(c.dataset.code).includes(query)) || choices[0];
      choose(match);
      modal.showModal();
      modal.scrollTop=0;
    });
  }
  modal.querySelector('.eye-close').addEventListener('click',()=>modal.close());
  modal.addEventListener('click',e=>{
    if(e.target!==modal)return;
    const r=modal.getBoundingClientRect();
    if(e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom)modal.close();
  });
  modal.addEventListener('close',()=>{
    modal.querySelector('.eye-detail').remove();
    active.querySelector('summary').focus({preventScroll:true});
  });
})();
