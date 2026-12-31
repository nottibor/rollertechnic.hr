// The page stays readable without JavaScript. No scroll capture or pinned views.
(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const title = document.querySelector('.rt-hero-headline');
  const gallery = document.querySelector('.gallery8_component');
  if ((!title && !gallery) || reduced.matches || !('IntersectionObserver' in window)) return;
  const mark = title?.querySelector('.rt-accent');
  if (mark && !window.scrollY) {
    mark.style.setProperty('--ink-delay', title.dataset.headlineState === 'playing' ? '.76s' : '.15s');
    mark.classList.add('rt-printing');
    setTimeout(() => mark.classList.remove('rt-printing'), 1900);
  }
  const explorer = document.getElementById('roller-layers');
  const drawing = explorer?.querySelector('.rt-roller');
  let automatic = !!drawing;
  const finish = () => {
    automatic = false;
    explorer?.classList.remove('rt-assembling');
  };
  // Give all subsequent control to the user once the drawing is assembled or touched.
  for (const event of ['pointerdown','focusin','click']) {
    explorer?.addEventListener(event,finish,{once:true,capture:true});
  }
  const clamp = x => Math.min(1, Math.max(0,x));
  const smooth = x => x*x*(3-2*x);
  const bloom = document.querySelector('.header-section-s .header-bloom');
  const product = document.querySelector('.rt-hero-rollers');
  function render() {
    const h = window.innerHeight;
    if (automatic) {
      const box = drawing.getBoundingClientRect();
      const p = clamp((h-box.top) / (h*.46+box.height*.42));
      if (p>=1 || explorer.classList.contains('is-exploded')) finish();
      else {
        const gap = 1-smooth(p);
        const move = (key,n) => explorer.style.setProperty('--'+key, (n*gap).toFixed(2)+'px');
        move('core',249);move('bond',80);move('cover',-74);
        explorer.style.setProperty('--pieces',smooth(clamp((1-p)*16)));
        explorer.style.setProperty('--shadow',1+gap*.21);
        explorer.classList.add('rt-assembling');
      }
    }
    if (product && scrollY<=2*h) {
      product.style.setProperty('--rt-turn', (smooth(clamp(scrollY / h)) * -4).toFixed(2)+'deg');
    }
    if (bloom && scrollY<=2*h) bloom.style.setProperty('--rt-depth', Math.min(scrollY*.16,95)+'px');
    if (gallery) {
      const box = gallery.getBoundingClientRect();
      if (box.bottom>-100 && box.top<h+100)
        gallery.style.setProperty('--rt-lens',1+.07*smooth(clamp((box.top-.32*h)/(.68*h))));
    }
  }
  const visible = new Set();
  let waiting = false;
  function schedule() {
    if (!visible.size || waiting || reduced.matches) return;
    waiting = true;
    requestAnimationFrame(() => {waiting=false;if(!reduced.matches)render()});
  }
  const observer = new IntersectionObserver(entries => {
    for (const e of entries) {
      if (e.isIntersecting) visible.add(e.target);
      else visible.delete(e.target);
    }
    schedule();
  },{rootMargin:'160px 0px'});
  [title,product,drawing,gallery].forEach(el=>el && observer.observe(el));
  addEventListener('scroll',schedule,{passive:true});
  addEventListener('resize',schedule);
  render();
  const cards = new IntersectionObserver(entries=>{
    for (const e of entries) if(e.isIntersecting) {
      cards.unobserve(e.target);
      if(e.target.animate && !reduced.matches && e.boundingClientRect.top>40) {
        e.target.animate([{opacity:.44,translate:'0 22px'},{opacity:1,translate:'0 0'}],
          {duration:620,easing:'cubic-bezier(.16,.76,.24,1)',delay:+e.target.dataset.rtBeat,fill:'backwards'});
      }
    }
  });
  for (const selector of ['.products-section-homepage .content-link-card','.gallery8_lightbox-link','.rr-feature','.rt-explorer-heading','.rt-industry-card']) {
    document.querySelectorAll(selector).forEach((el,i)=>{el.dataset.rtBeat=(i%4)*62;cards.observe(el)});
  }
  reduced.addEventListener('change',()=>{
    if(reduced.matches){finish();cards.disconnect();mark?.classList.remove('rt-printing')}
  });
})();
