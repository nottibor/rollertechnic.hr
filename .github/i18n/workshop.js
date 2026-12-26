(() => {
  const {rtPack:lang,net}=document.currentScript.dataset;
  const main=document.querySelector('.rt-res');
  if (!main) return;
  const notice=document.createElement('p');
  notice.className='rt-network';notice.textContent=net;notice.role='status';
  main.prepend(notice);
  function network(){notice.hidden=navigator.onLine}
  network();
  // Keep measurements in place when an offline user tries to start an online enquiry.
  function requireConnection(event){
    if(navigator.onLine)return;
    event.preventDefault();
    event.stopImmediatePropagation();
    notice.hidden=false;
    notice.tabIndex=-1;
    notice.focus({preventScroll:true});
    notice.scrollIntoView({block:'center'});
  }
  document.addEventListener('click',event=>{
    if(event.target.closest('[data-rt-actions] button.et-primary,a[href*="contact-and-quote.html"],a[href^="https://portal.rollertechnic.hr"]'))requireConnection(event);
  },true);
  main.querySelector('#rs-builder')?.addEventListener('submit',requireConnection,true);
  addEventListener('online',network);addEventListener('offline',network);
  if (!('serviceWorker' in navigator) || !window.isSecureContext) return;
  const block=main.querySelector('.rt-download');
  const install=block?.querySelector('[data-install]');
  let prompt;
  if (block) {
    install.hidden=matchMedia('(display-mode: standalone)').matches || !!navigator.standalone;
    addEventListener('beforeinstallprompt', e=>{e.preventDefault();prompt=e;install.hidden=false});
    addEventListener('appinstalled',()=>{install.hidden=true});
  }
  // An explicit download is required before ANY pages are stored.
  navigator.serviceWorker.register('/rt-offline.js',{updateViaCache:'none'}).then(async()=>{
    if (!block) return;
    const reg=await navigator.serviceWorker.ready;
    const t=JSON.parse(block.dataset.copy);
    const save=block.querySelector('[data-download]'),remove=block.querySelector('[data-remove]');
    const state=block.querySelector('[role=status]');
    block.hidden=false;
    install.onclick=async()=>{
      if (!prompt) {state.textContent=t[8];return}
      const current=prompt;prompt=null;
      await current.prompt();
    };
    function send(op){
      const channel=new MessageChannel();
      save.disabled=remove.disabled=true;
      if(op==='save') state.textContent=t[4];
      const timer=setTimeout(()=>finish({error:true}),180000);
      function finish(msg){
        clearTimeout(timer);channel.port1.close();
        save.disabled=remove.disabled=false;
        if(msg.error){state.textContent=t[7];return}
        save.textContent=msg.saved?t[10]:t[2];remove.hidden=!msg.saved;
        state.textContent=msg.stale?t[5]+' · '+t[10]:msg.saved?t[5]:'';
      }
      channel.port1.onmessage=({data})=>{
        if(data.progress)state.textContent=t[4]+' '+data.progress;
        else finish(data);
      };
      reg.active.postMessage({op,lang},[channel.port2]);
    }
    save.onclick=()=>send('save');remove.onclick=()=>send('remove');
    send('status');
  }).catch(()=>{if(block)block.hidden=true});
})();
