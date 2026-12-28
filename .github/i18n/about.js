(() => {
  const map=document.querySelector('.rt-map');
  if(!map) return;
  const sites=document.querySelectorAll('.rt-region [data-region]');
  sites.forEach(site=>site.addEventListener('click',()=>{
    map.dataset.view=site.dataset.region;
    map.querySelector('strong').textContent=site.querySelector('strong').textContent;
    sites.forEach(button=>button.setAttribute('aria-pressed',String(button===site)));
  }));
})();
