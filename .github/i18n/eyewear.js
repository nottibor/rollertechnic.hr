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
  const cards = [...grid.querySelectorAll('.eye-card')];
  const modal = page.querySelector('#eye-modal');
  const compare = page.querySelector('#eye-compare');
  const search = page.querySelector('.eye-find input');
  const kind = page.querySelector('.eye-type');
  const empty = page.querySelector('.eye-empty');
  const more = page.querySelector('.eye-more');
  const tabs = [...page.querySelectorAll('[data-eye-filter]')];
  const normalise = value => value.toLowerCase().replace(/[\s./+_-]/g,'');
  const limit = 12;
  let filter = 'all';
  const catalogue = cards.map(card=>({
    card, name:normalise(card.querySelector('.eye-caption').textContent),
    codes:card.dataset.articles.split(' ').map(normalise)
  }));
  function apply(expanded=false) {
    const query = normalise(search.value);
    let shown = 0;
    for (const {card,name,codes} of catalogue) {
      const matches = (filter==='all'||filter===card.dataset.group) &&
        (!kind.value||kind.value===card.dataset.kind) &&
        (name.includes(query)||codes.some(code=>code.includes(query)));
      if(matches) shown++;
      card.hidden = !matches || (!expanded && shown>limit);
      card.parentNode.hidden = card.hidden;
    }
    page.querySelector('#eye-heading span').textContent=shown;
    empty.hidden=shown!==0;
    more.hidden=expanded||shown<=limit;
    more.querySelector('span').textContent='(+'+(shown-limit)+')';
    for (const tab of tabs) tab.setAttribute('aria-pressed',String(filter===tab.dataset.eyeFilter));
  }
  function reset() {
    kind.value=search.value='';
    filter='all';
  }
  tabs.forEach(tab=>tab.addEventListener('click',()=>{filter=tab.dataset.eyeFilter;apply();}));
  search.addEventListener('input',()=>apply());
  kind.addEventListener('change',()=>apply());
  empty.querySelector('button').addEventListener('click',()=>{reset();apply();search.focus();});
  more.addEventListener('click',()=>{
    const previous=cards.filter(c=>!c.hidden);
    apply(true);
    const first=cards.find(c=>!c.hidden&&!previous.includes(c));
    first?.querySelector('summary').focus({preventScroll:true});
    first?.scrollIntoView?.({block:'start'});
  });
  page.querySelector('.eye-tools').hidden=false;
  apply();

  // Finder results and shared links can point beyond the first twelve frames.
  function reveal() {
    const target=cards.find(card=>'#'+card.id===location.hash);
    if(!target)return;
    if(target.hidden){reset();apply(true);}
    target.scrollIntoView?.({block:'center'});
  }
  addEventListener('hashchange',reveal);
  reveal();

  // The featured photos and the catalogue share one set of model data.
  const studio=page.querySelector('.eye-studio');
  const featured=studio.dataset.frames.split(' ').map(id=>document.getElementById(id));
  const picture=studio.querySelector('.eye-display');
  const caption=studio.querySelector('.eye-steps a');
  const image=picture.querySelector('img');
  let index=0;
  const lens=document.createElement('span');
  function step(by){
    index=(index+by+featured.length)%featured.length;
    lens.classList.remove('on');
    const card=featured[index];
    const name=card.querySelector('h3').textContent;
    image.src=card.querySelector('.eye-photo img').src;
    image.alt=caption.firstElementChild.textContent=name;
    caption.hash=picture.hash=card.id;
    picture.setAttribute('aria-label',picture.dataset.view+' · '+name);
    studio.querySelector('.eye-index b').textContent=String(index+1).padStart(2,'0');
    studio.style.setProperty('--turn',index*90+'deg');
    if(!reduced.matches) image.animate?.([
      {opacity:0,transform:'translateX('+by*20+'px) scale(.96)'},
      {opacity:1,transform:'none'}
    ],{duration:350,easing:'ease-out'});
  }
  studio.querySelector('.eye-index span').hidden=false;
  studio.querySelectorAll('button').forEach((button,i)=>{
    button.hidden=false;
    button.addEventListener('click',()=>step(i===0?-1:1));
  });
  studio.addEventListener('keydown',e=>{
    if (e.key==='ArrowLeft'||e.key==='ArrowRight') {
      e.preventDefault();
      step(e.key==='ArrowLeft'?-1:1);
    }
  });
  let startX,swiped=false;
  picture.addEventListener('pointerdown',e=>{startX=e.clientX;swiped=false;});
  picture.addEventListener('pointercancel',()=>{startX=undefined;});
  picture.addEventListener('pointerup',e=>{
    if(startX!==undefined && Math.abs(e.clientX-startX)>48) {
      step(e.clientX<startX?1:-1);
      swiped=true;
    }
    startX=undefined;
  });
  picture.addEventListener('click',event=>{
    if(swiped && event.detail)event.preventDefault();
    swiped=false;
  });
  // Optical loupe follows a mouse. On touch, keep horizontal swipes and page scrolling free.
  lens.className='eye-lens';
  lens.setAttribute('aria-hidden','true');
  picture.append(lens);
  picture.addEventListener('pointermove',e=>{
    if(e.pointerType!=='mouse' || reduced.matches)return;
    const bounds=image.getBoundingClientRect();
    const area=picture.getBoundingClientRect();
    const x=e.clientX-bounds.left, y=e.clientY-bounds.top;
    const radius=lens.offsetWidth/2;
    lens.style.left=(e.clientX-area.left)+'px';
    lens.style.top=(e.clientY-area.top)+'px';
    lens.style.backgroundImage='url("'+image.src+'")';
    lens.style.backgroundSize=bounds.width*1.7+'px '+bounds.height*1.7+'px';
    lens.style.backgroundPosition=(radius-x*1.7)+'px '+(radius-y*1.7)+'px';
    lens.classList.add('on');
  });
  picture.addEventListener('pointerleave',()=>lens.classList.remove('on'));

  // Without dialog support the native details still contain every quote link.
  if (!modal.showModal) return;
  // A comparison slot remembers its article even when the other frame
  // is looked up with a different query. Nothing is saved across visits.
  const selected=new Map();
  const bestMatch=card=>{
    const query=normalise(search.value);
    return card.dataset.articles.split(' ').find(code=>query&&normalise(code).includes(query)) || '';
  };
  function detailFor(card,pair) {
    const detail=card.querySelector('.eye-detail').cloneNode(true);
    const heading=detail.querySelector('h3');
    if(pair) detail.querySelector('.eye-note').remove();
    else heading.id='eye-detail-name';
    const choices=[...detail.querySelectorAll('.eye-choice')];
    const preview=detail.querySelector('.eye-preview img');
    const scale=document.createElement('div');
    scale.className='eye-scale';
    scale.setAttribute('aria-hidden','true');
    preview.parentNode.append(scale);
    const actions=document.createElement('div');
    actions.className='eye-selected';
    choices.at(-1).after(actions);
    choices.forEach(choice=>actions.append(choice.querySelector('.eye-quote')));
    const choose=choice=>{
      preview.src=choice.querySelector('img').src;
      if(selected.has(card))selected.set(card,choice.dataset.code);
      // Same dimensions as the accessible text, redrawn when the article changes.
      scale.hidden=!choice.dataset.size;
      if(!scale.hidden){
        const [width,bridge]=choice.dataset.size.split('/');
        scale.title=modal.dataset.measure;
        scale.innerHTML='<svg viewBox="0 0 190 68" fill="none" stroke="currentColor" stroke-width="1.6">'+
          '<path d="M9 26c13-3 44-3 67 0l5 5-5 18q-3 10-16 12l-29 1Q17 62 14 51ZM181 26c-13-3-44-3-67 0l-5 5 5 18q3 10 16 12l29 1q14 0 17-11ZM80 32q15-10 30 0M4 28h6m170 0h6"/>'+
          '<path d="M12 13v6m0-3h66m0-3v6M81 38v6m0-3h28m0-3v6" stroke="#d33931"/>'+
          '<g text-anchor="middle" stroke="none" fill="currentColor" font-size="13" font-weight="620"><text x="45" y="11"></text><text x="95" y="55"></text></g></svg>';
        const values=scale.querySelectorAll('text');
        values[0].textContent=width+' mm';
        values[1].textContent=bridge;
      }
      for(const [index,item] of choices.entries()) {
        actions.children[index].hidden=item!==choice;
        item.classList.toggle('is-selected',item===choice);
        item.querySelector('button')?.setAttribute('aria-pressed',String(item===choice));
      }
    };
    if(choices.length>1) for (const choice of choices) {
      const btn=document.createElement('button');
      btn.type='button';
      btn.append(choice.querySelector('.eye-thumb'),choice.querySelector('.eye-description'));
      choice.prepend(btn);
      btn.addEventListener('click',()=>choose(choice));
    }
    const code=pair?selected.get(card):bestMatch(card)||selected.get(card);
    choose(choices.find(c=>c.dataset.code===code) || choices[0]);
    if(!pair){
      const zoom=document.createElement('button');
      zoom.type='button';
      zoom.className='eye-zoom';
      zoom.setAttribute('aria-label',modal.dataset.zoom+' · '+heading.textContent);
      zoom.setAttribute('aria-pressed','false');
      preview.replaceWith(zoom);
      zoom.append(preview);
      zoom.addEventListener('click',()=>{
        zoom.setAttribute('aria-pressed',String(zoom.getAttribute('aria-pressed')!=='true'));
      });
      const origin=e=>{
        const r=zoom.getBoundingClientRect();
        zoom.style.setProperty('--x',(e.clientX-r.left)/r.width*100+'%');
        zoom.style.setProperty('--y',(e.clientY-r.top)/r.height*100+'%');
      };
      zoom.addEventListener('pointermove',origin);
      zoom.addEventListener('pointerdown',origin);
    }
    return detail;
  }
  function show(card,trigger,event) {
    if(event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey)return;
    event.preventDefault();
    if(modal.open)return;
    modal.querySelector('.eye-detail')?.remove();
    modal.append(detailFor(card,false));
    modal.showModal();
    modal.scrollTop=0;
    modal.addEventListener('close',()=>{
      modal.querySelector('.eye-detail')?.remove();
      if(selected.has(card))refreshTray();
      trigger.focus({preventScroll:true});
    },{once:true});
  }
  for (const card of cards) {
    const summary=card.querySelector('summary');
    summary.setAttribute('aria-haspopup','dialog');
    summary.addEventListener('click',event=>show(card,summary,event));
  }
  for (const link of [picture,caption]) {
    link.setAttribute('aria-haspopup','dialog');
    link.addEventListener('click',event=>show(featured[index],link,event));
  }

  const tray=page.querySelector('.eye-tray');
  const open=tray.querySelector('.eye-compare-open');
  const picks=tray.querySelector('.eye-picks');
  const buttons=cards.map(card=>card.parentNode.querySelector('.eye-compare-add'));
  function refreshTray(){
    const full=selected.size===2;
    tray.hidden=!selected.size;
    picks.replaceChildren();
    for (const [card,code] of selected) {
      const remove=document.createElement('button');
      remove.type='button';
      remove.title=picks.dataset.remove+' · '+card.querySelector('h3').textContent;
      remove.setAttribute('aria-label',remove.title);
      const choice=[...card.querySelectorAll('.eye-choice')].find(c=>c.dataset.code===code);
      remove.append((choice||card).querySelector('img').cloneNode());
      remove.addEventListener('click',()=>{
        selected.delete(card);
        refreshTray();
        (picks.firstChild||card.querySelector('summary')).focus({preventScroll:true});
      });
      picks.append(remove);
    }
    open.hidden=!full;
    tray.querySelector('[role=status]').hidden=full;
    for(const [i,button] of buttons.entries()) {
      const checked=selected.has(cards[i]);
      button.setAttribute('aria-pressed',String(checked));
      button.disabled=full&&!checked;
    }
  }
  buttons.forEach((button,i)=>{
    button.hidden=false;
    button.addEventListener('click',()=>{
      const card=cards[i];
      if(!selected.delete(card))selected.set(card,bestMatch(card));
      refreshTray();
    });
  });
  tray.querySelector('.eye-clear').addEventListener('click',()=>{
    selected.clear();
    refreshTray();
    buttons.find(btn=>!btn.parentNode.hidden)?.focus({preventScroll:true});
  });
  const pair=compare.querySelector('.eye-pair');
  open.addEventListener('click',()=>{
    pair.replaceChildren(...[...selected.keys()].map(card=>detailFor(card,true)));
    compare.showModal();
    compare.scrollTop=0;
  });
  compare.addEventListener('close',()=>{pair.replaceChildren();refreshTray();});
  compare.querySelector('.eye-back').addEventListener('click',()=>compare.close());
  for(const dialog of [modal,compare]) {
    dialog.querySelector('.eye-close').addEventListener('click',()=>dialog.close());
    dialog.addEventListener('click',e=>{
      if(e.target!==dialog)return;
      const r=dialog.getBoundingClientRect();
      if(e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom)dialog.close();
    });
  }
})();
