// All records come from a tenant-scoped API. Keep working data only in this tab.
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const view = $('view'), modal = $('modal');
  const text = value => String(value ?? '').replace(/[<>&"']/g, c => ({
    '<':'&lt;', '>':'&gt;', '&':'&amp;', '"':'&quot;', "'":'&#39;'
  }[c]));
  const part = id => encodeURIComponent(id);
  const get = key => { try { return localStorage.getItem('rt-portal-'+key); } catch { return null; } };
  const set = (key,val) => { try { localStorage.setItem('rt-portal-'+key,val); } catch {} };
  const languages = [['en','English'],['hr','Hrvatski'],['it','Italiano'],['de','Deutsch'],
    ['zh','简体中文'],['fr','Français'],['es','Español'],['pl','Polski'],['sr','Српски (ћирилица)']];
  const flags = {en:'🇬🇧',hr:'🇭🇷',de:'🇩🇪',it:'🇮🇹',zh:'🇨🇳',fr:'🇫🇷',es:'🇪🇸',pl:'🇵🇱',sr:'🇷🇸'};
  const tag = code => code==='sr'?'sr-Cyrl':code==='zh'?'zh-Hans':code;
  const supported = code => languages.some(([id])=>id===code);
  const browserLanguage = () => [navigator.language,...(navigator.languages||[])]
    .map(code=>code?.toLowerCase().split(/[-_]/)[0]).find(supported) || 'en';
  const savedLanguage = get('lang');
  let languageMode = supported(savedLanguage) ? savedLanguage : 'auto';
  let lang = languageMode==='auto' ? browserLanguage() : languageMode;
  const locale = () => ({en:'en-GB',hr:'hr-HR',de:'de-DE',it:'it-IT',zh:'zh-CN',fr:'fr-FR',es:'es-ES',pl:'pl-PL',sr:'sr-Cyrl-RS'})[lang];
  const siteRoot = () => 'https://rollertechnic.hr/' + (lang==='en'?'':lang+'/');
  const savedTheme = get('theme');
  let theme = ['light','dark'].includes(savedTheme) ? savedTheme : 'auto';
  let data, pending = false, toastTimer, sequence = 0;
  let filter = 'all', query = '', company = '', status = '';
  let directoryQuery='', directoryFilter='all', expanded='';
  const t = (en,hr) => lang==='hr' ? hr : lang==='en' ? en : portalMessages[lang][en] ?? en;
  const path = () => location.pathname.match(/^\/r\/([a-zA-Z0-9_-]+)\/?$/)?.[1];
  const record = () => data.rollers.find(r => r.id===path());
  const reporting = () => data?.admin && !path() && location.hash==='#turnaround';
  const newLink = () => !path() && (location.hash==='#new-passport' || new URLSearchParams(location.search).get('new')==='passport');
  const access = () => !path() && data.admin &&
    (location.hash==='#access' || (!location.hash && (data.companies.length || data.deletedCompanies?.length) && !data.rollers.length));
  const client = id => data.companies.find(c=>c.id===id)?.name || '—';
  const workDateFormat=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Zagreb',year:'numeric',month:'2-digit',day:'2-digit'});
  const workDay=()=>workDateFormat.format(new Date());
  const today = () => {
    const d = new Date();
    return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
  };
  const due = r => Boolean(r.due && r.status!=='retired' && r.due<=workDay());
  const date = s => {
    if (!s) return '—';
    const d = new Date(String(s).slice(0,10)+'T12:00:00');
    return isNaN(+d) ? '—' : d.toLocaleDateString(locale(),{day:'numeric',month:'short',year:'numeric'});
  };
  const stages = () => ({
    active:t('In use','U radu'), inspection:t('Inspection','Pregled'), repair:t('Under repair','Na popravku'),
    ready:t('Ready','Spreman'), retired:t('Retired','Izvan uporabe')
  });
  const productNames=()=>({
    roller:t('Roller','Valjak'),sleeve:t('Sleeve','Navlaka'),seal:t('Seal','Brtva'),
    component:t('Component','Komponenta'),other:t('Other','Ostalo')
  });
  const productName=type=>productNames()[type]||'';
  // Old passports predate explicit product types. Preserve their original drawing
  // and fields until a user explicitly classifies the product.
  const standardPart=type=>['seal','component','other'].includes(type);
  const fieldNames = type => ({
    ref:t('Product reference','Oznaka proizvoda'),machine:t('Machine and position','Stroj i položaj'),
    cover:standardPart(type)?t('Material','Materijal'):t('Covering / compound','Obloga / smjesa'),
    hardness:standardPart(type)?t('Hardness','Tvrdoća'):t('Shore hardness and scale','Tvrdoća i ljestvica Shore'),
    size:standardPart(type)?t('Dimensions (mm)','Dimenzije (mm)'):t('Original dimensions (mm)','Izvorne dimenzije (mm)'),diameter:t('Current diameter (mm)','Trenutačni promjer (mm)'),
    construction:t('Product type','Vrsta proizvoda'),innerDiameter:t('Core or bore Ø (mm)','Ø jezgre ili provrta (mm)'),
    status:t('Status','Status'),due:t('Next service','Sljedeći servis'),companyId:t('Company','Tvrtka'),
    internal:t('Internal technical notes','Interne tehničke bilješke'),
    quantity:t('Quantity','Količina'),language:t('Invitation language','Jezik pozivnice'),
    newEmail:t('New work email','Nova poslovna e-adresa'),
    name:t('Company name','Naziv tvrtke'),email:t('Work email','Poslovna e-adresa'),date:t('Service date','Datum servisa'),
    note:t('Work performed or observation','Obavljeni radovi ili zapažanja'),file:t('Local passport (.rtp)','Lokalna putovnica (.rtp)'),
    kind:t('Work type','Vrsta posla'),sent:t('Date sent','Datum slanja'), received:t('Date received by customer','Datum primitka kod kupca'),
    supplier:t('Supplier · admin only','Dobavljač · samo za administratora'),
    pw:t('Passport passphrase','Lozinka putovnice'),pdf:t('PDF document','PDF dokument')
  });
  const paths = {
    seal:'M2 12a10 10 0 1 0 20 0 10 10 0 1 0-20 0M6.6 12a5.4 5.4 0 1 0 10.8 0 5.4 5.4 0 1 0-10.8 0',
    component:'M7 3.5h10l5 8.5-5 8.5H7L2 12ZM8 12a4 4 0 1 0 8 0 4 4 0 1 0-8 0',
    other:'m12 2 9 5v10l-9 5-9-5V7l9-5ZM3 7l9 5 9-5m-9 5v10m-4.5-17.5 9 5v4',
    fleet:'M12 3 2 8l10 5 10-5-10-5Zm-10 9 10 5 10-5M2 16l10 5 10-5',
    collapse:'M14.5 6l-6 6 6 6',
    companies:'M3 21h18M5 21V3h10v18M15 9h4v12M9 7h2m-2 4h2m-2 4h2',
    person:'M15.5 8a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0M5 20v-2a7 5 0 0 1 14 0v2',
    menu:'M4 6h16M4 12h16M4 18h16', filter:'M3 7h4m4 0h10M3 17h10m4 0h4M7 5v4h4V5zM13 15v4h4v-4z',
    language:'M3 12h18M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M16 12a4 9 0 1 1-8 0 4 9 0 0 1 8 0',
    light:'M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
    dark:'M20.8 14A9 9 0 0 1 10 3.2 9 9 0 1 0 20.8 14Z',
    auto:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 3v18A9 9 0 0 0 12 3',

    trash:'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7',
    mail:'M3 5h18v14H3zM3 5l9 8 9-8',
    plus:'M12 5v14M5 12h14', close:'M6 6l12 12M6 18L18 6', arrow:'M4 12h16m-6-6 6 6-6 6',
    exit:'M10 4H4v16h6m5-13 5 5-5 5m-6-5h11', back:'M20 12H4m6-6-6 6 6 6',
    files:'M6 2h8l5 5v15H6zM14 2v6h5M9 13h7m-7 4h5', search:'M16 16l5 5M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0',
    upload:'M12 16V3l-5 5m5-5 5 5M4 15v5h16v-5', download:'M12 3v13l-5-5m5 5 5-5M4 16v5h16v-5',
    check:'M4 12l5 5L20 6', calendar:'M4 5h16v16H4zM8 3v4m8-4v4M4 10h16', refresh:'M20 10a8 8 0 1 0-2 8m2-14v6h-6',
    qr:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14v3h3m4-3v7h-4', edit:'M15 5l4 4m-16 12 5-1L21 7l-4-4L4 16z'
  };
  const icon = k => '<svg aria-hidden="true" class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round"><path d="'+paths[k]+'"/></svg>';
  const btn = (action,label,k='',cls='',disabled=false) => '<button type="button"'+(action==='refresh'?' title="'+text(label)+'" aria-label="'+text(label)+'"':'')+(disabled?' disabled':'')+' class="'+cls+'" data-action="'+action+'">'+(k?icon(k):'')+text(label)+'</button>';
  const opts = (entries,val) => entries.map(([id,name])=>'<option value="'+text(id)+'"'+(val===id?' selected':'')+'>'+text(name)+'</option>').join('');
  const orgs = () => data.companies.map(c=>[c.id,c.name]);
  const noCompany = () => t('Add a company first','Najprije dodajte tvrtku');
  const shortApproval = r => r.approvedBy ? t('Approved','Odobreno') : t('Awaiting review','Čeka provjeru');
  const services = () => t('Service notes','Servisne bilješke');
  const revisionLabel = () => ({sr:'Вер. ',zh:'版本 ',fr:'Rév. ',pl:'Wer. '})[lang]||'Rev. ';
  const reportName = () => t('Turnaround','Rokovi');
  const jobKind = k=>k==='production'?t('Manufacture','Izrada'):t('Service','Servis');
  const openJob = r=>(r.jobs||[]).find(j=>!j.received);
  const approved = r => '<span class="flag '+(r.approvedBy?'ok':'wait')+'">'+shortApproval(r)+'</span>';
  const state = r => openJob(r)?'<span class="flag wait">'+jobKind(openJob(r).kind)+' · '+t('Open','Otvoreno')+'</span>':'<span class="flag '+(r.status==='active'||r.status==='ready'?'ok':r.status==='repair'?'wait':'')+'">'+text(r.fleet?.spare&&r.status==='active'?fleet.spareLabel():stages()[r.status])+'</span>';
  const next = r => '<span class="'+(due(r)?'late':'')+'">'+date(r.due)+(due(r)?' · '+t('Due','Dospjelo'):'')+'</span>';
  const options = () => {
    document.documentElement.lang = tag(lang);
    document.documentElement.dataset.theme = theme==='auto'
      ? (window.matchMedia?.('(prefers-color-scheme: dark)').matches?'dark':'light') : theme;
  };
  // Use the public site's preference controls, with this portal's own languages.
  const preference=(id,label,choices,value)=>{
    const rows=choices.map(([code,name])=>{
      const locale=id==='language'&&code!=='auto';
      const mark=locale?'<span class="pref-flag" aria-hidden="true">'+flags[code]+'</span>':icon(id==='theme'?code:'language');
      return '<button type="button" value="'+code+'" aria-pressed="'+(value===code)+'"'+(locale?' lang="'+tag(code)+'"':'')+'>'+
        mark+'<span>'+text(name)+'</span></button>';
    }).join('');
    return '<button type="button" class="pref" id="'+id+'" aria-expanded="false" aria-controls="'+id+'-options">'+
      '<span class="pref-icon"></span><span class="rail-name">'+text(label)+'</span><span class="pref-value"></span></button>'+
      '<div id="'+id+'-options" class="pref-pop" role="group" aria-label="'+text(label)+'" hidden>'+
      '<strong>'+text(label)+'</strong>'+rows+'</div>';
  };
  const activePref=()=>$('mast').querySelector('.pref[aria-expanded=true]');
  function closePref(restore=false){
    const trigger=activePref();
    if(!trigger)return;
    trigger.setAttribute('aria-expanded','false');
    trigger.nextElementSibling.hidden=true;
    if(restore)trigger.focus({preventScroll:true});
  }
  function positionPref(){
    const trigger=activePref();
    if(!trigger)return;
    const panel=trigger.nextElementSibling, rect=trigger.getBoundingClientRect();
    const height=panel.offsetHeight;
    // Place the panel next to the rail, or above/below its row on mobile.
    let top=rect.bottom-height;
    if(window.innerWidth<992){
      top=rect.bottom+height+18<=window.innerHeight?rect.bottom+6:rect.top-height-6;
    }
    panel.style.setProperty('--pref-top',top+'px');
    panel.style.setProperty('--pref-height',height+'px');
  }
  function initPrefs(){
    for(const trigger of $('site-menu').querySelectorAll('.pref')){
      const panel=trigger.nextElementSibling, buttons=[...panel.querySelectorAll('button')];
      const isLanguage=trigger.id==='language';
      const paint=()=>{
        const current=isLanguage?lang:theme;
        const name=buttons.find(b=>b.value===current).lastElementChild.textContent;
        trigger.querySelector('.pref-icon').innerHTML=icon(isLanguage?'language':theme);
        const value=trigger.querySelector('.pref-value');
        value.textContent=isLanguage?flags[lang]:name;
        if(isLanguage)value.setAttribute('aria-hidden','true');
        trigger.setAttribute('aria-label',trigger.querySelector('.rail-name').textContent+' · '+name);
        trigger.value=current;
      };
      paint();
      function open(){
        closePref();
        $('rail-tip').hidden=true;
        trigger.setAttribute('aria-expanded','true');
        panel.hidden=false;
        positionPref();
        panel.querySelector('[aria-pressed=true]').focus();
      }
      trigger.onclick=()=>panel.hidden?open():closePref();
      trigger.onkeydown=e=>{
        if(['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();open();}
      };
      panel.onkeydown=e=>{
        const i=buttons.indexOf(e.target);
        const next={ArrowDown:i+1,ArrowUp:i-1,Home:0,End:buttons.length-1}[e.key];
        if(typeof next!=='number')return;
        e.preventDefault();
        buttons[(next+buttons.length)%buttons.length].focus();
      };
      for(const choice of buttons)choice.onclick=()=>{
        if(isLanguage){
          const mobile=menuOpen(), menuY=$('site-menu').scrollTop, barY=$('mast').querySelector('.bar').scrollTop;
          closePref();
          languageMode=choice.value;
          lang=languageMode==='auto'?browserLanguage():languageMode;
          set('lang',languageMode);
          $('alerts').textContent='';
          data?render():load();
          if(mobile)setMenu(true);
          $('mast').querySelector('.bar').scrollTop=barY;
          $('site-menu').scrollTop=menuY;
          $('language').focus({preventScroll:true});
        }else{
          theme=choice.value;
          set('theme',theme);
          options();
          for(const b of buttons)b.setAttribute('aria-pressed',String(b===choice));
          paint();
          closePref(true);
        }
      };
    }
    $('site-menu').onscroll=positionPref;
  }
  function setMenu(open) {
    if(!open)closePref();
    const toggle=$('menu-toggle');
    if(!toggle)return;
    toggle.setAttribute('aria-expanded',String(open));
    toggle.setAttribute('aria-label',open?t('Close menu','Zatvori izbornik'):t('Menu','Izbornik'));
    toggle.innerHTML=icon(open?'close':'menu');
  }
  const menuOpen=()=>$('menu-toggle')?.getAttribute('aria-expanded')==='true';
  document.addEventListener('keydown',e=>{
    if(e.key!=='Escape')return;
    if(activePref()){closePref(true);return;}
    if(menuOpen()){setMenu(false);$('menu-toggle').focus();}
  });
  for(const event of ['click','focusin'])document.addEventListener(event,e=>{
    const trigger=activePref();
    if(trigger&&!trigger.contains(e.target)&&!trigger.nextElementSibling.contains(e.target))closePref();
    if(menuOpen()&&(!e.composedPath().includes($('mast'))||(event==='click'&&e.target.closest('#mast a'))))setMenu(false);
  });
  window.matchMedia?.('(max-width: 991px)').addEventListener?.('change',()=>setMenu(false));
  // Only presentation preferences persist. The width survives folding, re-renders and smaller displays.
  const railMin=220, railFolded=80;
  const railLimit=()=>Math.max(railMin,Math.min(384,Math.floor(window.innerWidth*.28),window.innerWidth-736));
  const savedWidth=Number(get('rail-width'));
  let railWidth=Number.isInteger(savedWidth)&&savedWidth>=railMin&&savedWidth<=384?savedWidth:0;
  let compact=get('rail-compact')==='1';
  const visibleWidth=()=>Math.min(railLimit(),railWidth||Math.round(Math.max(240,Math.min(276,window.innerWidth*.18))));
  const saveRail=()=>{set('rail-width',railWidth);set('rail-compact',compact?'1':'0');};
  function drawRail(){
    const toggle=$('rail-toggle'), grip=$('rail-resize');
    if(!toggle)return;
    const folded=compact&&window.innerWidth>=992;
    document.body.classList.toggle('rail-compact',folded);
    document.body.style.setProperty('--rail-width',visibleWidth()+'px');
    $('rail-tip').hidden=true;
    const profile=$('mast').querySelector('.profile');
    if(profile)profile.tabIndex=folded?0:-1;
    const label=folded?t('Expand sidebar','Proširi bočnu traku'):t('Collapse sidebar','Sažmi bočnu traku');
    toggle.title=label;
    toggle.setAttribute('aria-label',label);
    toggle.setAttribute('aria-expanded',String(!folded));
    grip.setAttribute('aria-valuenow',folded?railFolded:visibleWidth());
    grip.setAttribute('aria-valuemax',railLimit());
    grip.setAttribute('aria-valuetext',folded?t('Icons only','Samo ikone'):visibleWidth()+' px');
  }
  window.addEventListener('resize',()=>{drawRail();positionPref();});
  window.addEventListener('scroll',positionPref,{passive:true});
  function initRail(){
    const toggle=$('rail-toggle'), grip=$('rail-resize'), tip=$('rail-tip');
    const commit=()=>{drawRail();saveRail();};
    let drag;
    toggle.onclick=()=>{compact=!compact;commit();};
    grip.ondblclick=()=>{railWidth=0;compact=false;commit();};
    grip.addEventListener('pointerdown',e=>{
      if(e.button!==0||drag)return;
      e.preventDefault();
      grip.focus({preventScroll:true});
      grip.setPointerCapture(e.pointerId);
      drag={pointer:e.pointerId,x:e.clientX,width:railWidth,compact,start:compact?railFolded:visibleWidth()};
      grip.dataset.dragging='';
      tip.hidden=true;
    });
    grip.addEventListener('pointermove',e=>{
      if(!drag||drag.pointer!==e.pointerId)return;
      const delta=e.clientX-drag.x;
      if(!drag.moved&&Math.abs(delta)<3)return;
      drag.moved=true;
      const size=drag.start+delta;
      compact=size<(railMin+railFolded)/2;
      railWidth=compact?drag.width:Math.min(railLimit(),Math.max(railMin,Math.round(size)));
      drawRail();
    });
    function finish(cancel){
      if(!drag)return;
      const {pointer,compact:previous,width}=drag;
      drag=null;
      delete grip.dataset.dragging;
      if(grip.hasPointerCapture(pointer))grip.releasePointerCapture(pointer);
      if(cancel){compact=previous;railWidth=width;drawRail();}
      else commit();
    }
    for(const type of ['pointerup','pointercancel','lostpointercapture']){
      grip.addEventListener(type,e=>{if(e.pointerId===drag?.pointer)finish(type!=='pointerup');});
    }
    grip.onkeydown=e=>{
      if(drag||e.metaKey||e.ctrlKey||e.altKey)return;
      const step=e.shiftKey?32:8;
      switch(e.key){
        case 'Enter': compact=!compact;break;
        case 'Home': compact=true;break;
        case 'End': compact=false;railWidth=railLimit();break;
        case 'ArrowLeft':
          if(!compact&&visibleWidth()===railMin)compact=true;
          else if(!compact)railWidth=Math.max(railMin,visibleWidth()-step);
          break;
        case 'ArrowRight':
          if(!compact)railWidth=Math.min(railLimit(),visibleWidth()+step);
          compact=false;
          break;
        default:return;
      }
      e.preventDefault();
      commit();
    };
    // The popover lives outside the scrolling column so even short screens can show it.
    let hideTimer;
    const hide=()=>{tip.hidden=true;};
    const leave=()=>{clearTimeout(hideTimer);hideTimer=setTimeout(hide,140);};
    tip.addEventListener('pointerenter',()=>clearTimeout(hideTimer));
    tip.addEventListener('pointerleave',hide);
    $('mast').querySelector('.bar').onscroll=()=>{hide();positionPref();};
    $('mast').onkeydown=e=>{if(e.key==='Escape'){hide();finish(true);}};
    for(const item of $('site-menu').querySelectorAll('a,.pref,.profile,.mail-pref')){
      function show(){
        if(!document.body.classList.contains('rail-compact')||drag||activePref())return;
        clearTimeout(hideTimer);
        const name=item.querySelector('.rail-name');
        const detail=name.querySelector('small')?.textContent;
        tip.textContent=item.getAttribute('aria-label')||name.firstChild.textContent+(detail?' · '+detail:'');
        tip.hidden=false;
        const rect=item.getBoundingClientRect();
        tip.style.top=Math.max(6,Math.min(rect.top+rect.height/2-tip.offsetHeight/2,window.innerHeight-tip.offsetHeight-6))+'px';
      }
      item.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')show();});
      item.addEventListener('pointerleave',leave);
      item.addEventListener('focusin',show);
      item.addEventListener('focusout',hide);
    }
    drawRail();
  }
  function chrome() {
    options();
    const admin = data?.admin;
    const site=siteRoot();
    const role=admin?t('Administrator','Administrator'):t('Customer','Korisnik');
    const language=t('Language','Jezik'), appearance=t('Theme','Tema'), signOut=t('Sign out','Odjava');
    const resize=t('Resize sidebar','Promijeni širinu bočne trake');
    const help=t('Drag or use the arrow keys to resize. Double-click to reset.','Povuci ili koristi strelice za promjenu širine. Dvaput klikni za vraćanje zadane širine.');
    const label=value=>'<span class="rail-name">'+text(value)+'</span>';
    // The first R from the full Roller Technic wordmark.
    const monogram='<svg class="rail-mark" aria-hidden="true" viewBox="29 21 108 108"><path fill="white" d="M46.666,105.032l0,-60.583l49.968,0c14.671,0 22.007,6.041 22.007,18.123l0,5.178c0,10.356 -5.264,16.311 -15.793,17.864l18.123,19.418l-27.443,0l-16.57,-18.9l-8.544,0l0,18.9l-21.748,0Zm21.748,-45.308l0,11.651l23.042,0c4.142,0 6.214,-1.899 6.214,-5.696l0,-0.259c0,-3.797 -2.071,-5.696 -6.214,-5.696l-23.042,0Z"/></svg>';
    $('mast').innerHTML = '<button id="rail-toggle" type="button" aria-controls="site-menu">'+icon('collapse')+'</button>'+
      '<div class="bar"><a class="brand" href="/" aria-label="Roller Technic"><img class="logo" width="220" height="33" src="/logo.svg" alt="Roller Technic">'+monogram+'</a>'+
      '<button type="button" id="menu-toggle" aria-controls="site-menu" aria-expanded="false"></button>'+
      '<div id="site-menu">'+(admin?'<nav aria-label="'+t('Main navigation','Glavni izbornik')+'">'+
      '<a href="/#passports" '+(!access()&&!reporting()&&!fleet.active()&&!board.active()&&!safety.active()?'aria-current="page"':'')+'>'+icon('files')+label(t('Passports','Putovnice'))+'</a>'+
      board.nav()+safety.nav()+fleet.nav()+'<a href="/#turnaround" '+(reporting()?'aria-current="page"':'')+'>'+icon('calendar')+label(reportName())+'</a>'+
      '<a href="/#access" '+(access()?'aria-current="page"':'')+'>'+icon('companies')+label(t('Companies & access','Tvrtke i pristup'))+'</a></nav>':
      data?'<div class="client-links"><a href="/#passports" '+(!fleet.active()&&!safety.active()?'aria-current="page"':'')+'>'+icon('files')+label(t('Passports','Putovnice'))+'</a>'+safety.nav()+fleet.nav()+'</div>':'')+
      '<div class="settings">'+
      (data?'<div class="profile">'+icon('person')+'<span class="rail-name">'+text(data.email)+'<small>'+role+'</small></span></div>':'')+
      (data?.notifications?'<button class="mail-pref" type="button" data-action="alerts">'+icon('mail')+label(notifyLabel())+'</button>':'')+
      preference('language',language,[['auto',t('Browser language','Jezik preglednika')],...languages],languageMode)+
      preference('theme',appearance,[['auto',t('Automatic','Automatski')],['light',t('Light','Svijetla')],['dark',t('Dark','Tamna')]],theme)+
      '<a href="/logout" class="logout" aria-label="'+signOut+'">'+icon('exit')+label(signOut)+'</a></div></div></div>'+
      '<div id="rail-resize" role="separator" tabindex="0" aria-orientation="vertical" aria-controls="mast" aria-valuemin="'+railFolded+'" aria-label="'+resize+'" aria-description="'+help+'" title="'+help+'"></div>'+
      '<div id="rail-tip" aria-hidden="true" hidden></div>';
    initRail();
    setMenu(false);
    $('menu-toggle').onclick=()=>setMenu(!menuOpen());
    $('foot').innerHTML='<a href="'+site+'" rel="noreferrer"><img class="logo" width="220" height="33" src="/logo.svg" alt="Roller Technic"></a>'+
      '<span>'+(data?text(data.email)+' · '+role:'My Roller Technic')+
      '</span><a href="'+site+'privacy-and-terms/privacy-policy.html" rel="noreferrer">'+t('Privacy policy','Pravila privatnosti')+'</a>';
    initPrefs();
  }
  function toast(msg) {
    clearTimeout(toastTimer);
    $('alerts').textContent=msg;
    toastTimer=setTimeout(()=>$('alerts').textContent='',4200);
  }
  function notice(title,msg,retry=true) {
    document.title='My Roller Technic';
    view.innerHTML='<section class="panel center"><h1>'+text(title)+'</h1><p>'+text(msg)+'</p>'+
      (retry?btn('refresh',t('Try again','Pokušaj ponovno'),'refresh'):'<a class="btn" href="/">'+t('All passports','Sve putovnice')+'</a>')+'</section>';
  }
  async function request(url,payload) {
    const init = {credentials:'same-origin',cache:'no-store',redirect:'error',headers:{Accept:'application/json'}};
    if(payload) {
      init.method='POST';
      init.headers['X-RT-Request']='portal';
      if(payload instanceof FormData) init.body=payload;
      else {init.headers['Content-Type']='application/json';init.body=JSON.stringify(payload);}
    }
    let res;
    try { res=await fetch('/api/'+url,init); }
    catch { throw Error(t('Connection interrupted. Refresh before retrying.','Veza je prekinuta. Osvježite stranicu prije ponovnog pokušaja.')); }
    if ([401,403].includes(res.status)) {
      const err=Error(t('Sign in with an authorised work email. Ask Roller Technic for access if needed.',
        'Prijavite se odobrenom poslovnom adresom. Po potrebi zatražite pristup od Roller Technica.'));
      err.auth=true;throw err;
    }
    const answer=await res.json().catch(()=>null);
    if(res.status===409&&url.endsWith('/fleet'))throw Error(fleet.conflict());
    if(res.status===422)throw Error(t('Keep this record technical. Send other details by email.',
      'Unesite samo tehničke podatke. Ostale detalje pošaljite e-poštom.'));
    if(res.status===400 && url.startsWith('members'))throw Error(t('Check the work email and use a customer address.',
      'Provjerite poslovnu e-adresu i unesite adresu kupca.'));
    if(res.status===409 && url.endsWith('/requests'))throw Error(t('Check for an open matching request or a changed revision before trying again.',
      'Prije ponovnog pokušaja provjerite postoji li isti otvoreni upit ili novija revizija.'));
    if(res.status===409 && url==='rollers')throw Error(t('A product with this reference already exists. Check the passport list first.','Proizvod s tom oznakom već postoji. Provjerite popis putovnica.'));
    if(/(^|\/)jobs(\/|$)/.test(url)){
      if(res.status===400)throw Error(t('Check the dates and fields. Receipt cannot precede dispatch or be in the future.',
        'Provjerite polja i datume. Primitak ne može prethoditi slanju ni biti u budućnosti.'));
      if(res.status===409)throw Error(t('This job has changed or overlaps another job. Refresh and check the dates.',
        'Nalog se promijenio ili se datumi preklapaju s drugim nalogom. Osvježite i provjerite datume.'));
    }
    if(res.status===409 && url.startsWith('members'))throw Error(t(
      'Check whether this email is already registered. Refresh the company before retrying.',
      'Provjerite je li adresa već registrirana. Osvježite podatke o tvrtki prije ponovnog pokušaja.'));
    if(res.status===429)throw Error(t('Please wait a minute before trying again.',
      'Pričekajte trenutak pa pokušajte ponovno.'));
    if(res.status===503)throw Error(t('Service temporarily unavailable. Refresh to check the status before retrying.',
      'Usluga je privremeno nedostupna. Osvježite stranicu i provjerite stanje prije ponovnog pokušaja.'));
    if(res.status===409)throw Error(t('This entry already exists or has changed. Refresh and check the latest version.',
      'Ovaj zapis već postoji ili je izmijenjen. Osvježite stranicu i provjerite zadnju verziju.'));
    if(res.status===413)throw Error(t('The file is too large. Check the size limit.','Datoteka je prevelika. Provjerite ograničenje veličine.'));
    if(res.status===400)throw Error(t('Check the values you entered.','Provjerite unesene podatke.'));
    if(!res.ok || !answer || (payload && answer.ok!==true))throw Error(t('Unable to complete this request.','Zahtjev nije moguće izvršiti.'));
    return answer;
  }
  function failed(e) {
    data=null;reportingFilters={};closeDialog();chrome();
    $('label').replaceChildren();$('alerts').textContent='';
    notice(e.auth?t('Access required','Potreban je pristup'):t('Portal unavailable','Portal nije dostupan'), e.message);
  }
  async function load() {
    const ticket=++sequence;
    try {
      const result=await request('state');
      if(ticket!==sequence)return;
      data=result;render();
    }catch(e){if(ticket===sequence)failed(e);}
  }
  // Match the final-word brush mark on Engineering Tools. Escape both parts of a reference.
  function titleMark(title) {
    const split=title.lastIndexOf(' ')+1;
    return text(title.slice(0,split))+'<em class="rt-mark">'+text(title.slice(split))+
      '<svg aria-hidden="true" viewBox="0 0 440 14" preserveAspectRatio="none"><path d="M1 8Q52 3 112 4L100 3Q177 1 236 4C305 5 371 1 431 6L422 7L440 9L421 9L428 11C276 5 140 10 14 11L21 10L0 11Z"/></svg></em>';
  }
  function heading(title,actions,eyebrow) {
    document.title=title+' · My Roller Technic';
    return '<div class="heading"><div class="kicker">'+text(eyebrow||'My Roller Technic')+'</div><h1>'+titleMark(title)+'</h1>'+
      '<div class="actions">'+actions+'</div></div>';
  }
  // Keep legacy free text intact. Never interpret a tolerance, drawing reference,
  // service note, or sequence of unspecified dimensions as an exact measurement.
  const sleeveShape = r => r.construction ? r.construction==='sleeve' :
    /\b(?:sle+v(?:es?)?|tuljac|tuljci|navlak[aeu]|manica|maniche|manicott[oi])\b|(?:^|[^\p{L}])навлак[аеу](?!\p{L})/iu.test(r.ref);
  const formName = sleeve => productName(sleeve?'sleeve':'roller');
  const innerName = sleeve => sleeve?t('Bore Ø','Promjer provrta'):t('Core Ø','Promjer jezgre');
  const measure = s => {
    const raw=String(s||'').trim();
    if(!/^\d{1,6}(?:[.,]\d{1,4})?$/.test(raw))return null;
    return Number(raw.replace(',','.'))||null;
  };
  const decimal = n => n.toLocaleString(locale(),{useGrouping:false,maximumFractionDigits:4});
  const mm = n => n ? decimal(n)+' mm' : '—';
  function dimensions(r) {
    const current=measure(String(r.diameter||'').replace(/^\s*[Øø⌀]\s*/,'').replace(/(?:mm|мм)\s*$/i,''));
    const size=String(r.size||'').trim().match(/^[Øø⌀]\s*([\d.,]+)\s*(?:mm|мм)?\s*(?:[xх×]\s*([\d.,]+)\s*(?:mm|мм)?)?$/i);
    const original=measure(size?.[1]), length=original&&measure(size?.[2]);
    const inside=r.construction?measure(r.innerDiameter):null;
    const outer=current||original;
    const inner=inside&&inside<outer?inside:null;
    return {current,original,length,outer,inner};
  }
  // The axial view uses a compressed length to keep the ends legible on a phone.
  // The end view preserves the recorded ratio of inner and outer diameters.
  function twinDiagram(r,end) {
    const {current,outer,length,inner}=dimensions(r),sleeve=sleeveShape(r);
    const radius=end?77:outer&&length?Math.max(41,Math.min(75,162*outer/length)):58;
    const ry=radius, rx=end?ry:ry*.39;
    const ratio=inner ? inner/outer : sleeve ? .63 : .76;
    const left=sleeve?77:112, right=sleeve?434:392, cx=end?260:right;
    const ring=(x,k,fill,stroke='none')=>'<ellipse cx="'+x+'" rx="'+(rx*k)+'" ry="'+(ry*k)+'" fill="'+fill+'" stroke="'+stroke+'"/>';
    const endFace=ring(cx,1,'#143986','#86a9ff')+ring(cx,.947,'#203f90')+
      (sleeve ? ring(cx,ratio,'url(#rt-bore)','#a8b6d0') :
        ring(cx,ratio,'url(#metal)','#e2e9f8')+ring(cx,ratio*.89,'none','#566d964f')+ring(cx,ratio*.84,'none','#fafcff82'));
    const value=(x,y,s)=>'<text x="'+x+'" y="'+y+'">'+text(s)+'</text>';
    const outerText=outer?'Ø '+mm(outer):'Ø —';
    const longText=end?innerName(sleeve)+' · '+mm(inner):'L '+mm(length);
    const hub=ratio*.29;
    const shaft=!sleeve&&!end?'<g><rect x="35" y="'+(-ry*hub)+'" width="95" height="'+(2*ry*hub)+'" fill="url(#metal)"/>'+ring(35,hub,'#9eb2ca')+'</g>':'';
    const journal=sleeve?'':end?ring(cx,hub,'url(#metal)','#687c9c')+ring(cx,hub*.52,'#495779'):
      '<rect x="'+right+'" y="'+(-ry*hub)+'" width="87" height="'+(2*ry*hub)+'" fill="url(#metal)"/>'+
      ring(right+87,hub,'#9bafc6','#c6d2df')+ring(right+87,hub*.44,'#4a5876');
    const body=end?'':shaft+'<path d="M'+left+' '+(-ry)+'H'+right+'v'+2*ry+'H'+left+'a'+rx+' '+ry+' 0 0 1 0 '+(-2*ry)+'" fill="url(#coat)"/>'+
      '<path d="M'+left+' '+(-ry*.78)+'H'+right+'" stroke="#bde1ff" opacity=".4"/>';
    const top=end?'M'+(cx-ry*ratio)+' -92h'+(ry*2*ratio)+'m0 -6v12M'+(cx-ry*ratio)+' -98v12':
      'M'+left+' -92H'+right+'m0 -6v12M'+left+' -98v12';
    const marker=end?cx+radius+33:25;
    const diameter='M'+marker+' '+(-ry)+'v'+(2*ry)+'m-6 0h12M'+(marker-6)+' '+(-ry)+'h12';
    return '<svg class="rt-twin" role="img" aria-label="'+text([formName(sleeve),outerText,longText].join(', '))+'" viewBox="0 0 520 257">'+
      '<defs><linearGradient id="rt-bore" x2=".2" y2="1"><stop stop-color="#070f2c"/><stop offset=".68" stop-color="#142656"/><stop offset="1" stop-color="#455d99"/></linearGradient></defs>'+
      '<g transform="translate(0 135)">'+body+endFace+journal+
      '<path d="'+top+' '+diameter+'" stroke="var(--red)" stroke-width="2" fill="none"/>'+
      value(260,-107,longText)+value(260,111,(current?t('Current','Trenutačno'):outer?t('Original','Izvorno'):t('Unknown','Nepoznato'))+' · '+outerText)+
      '</g></svg>';
  }
  function twin(r) {
    const {current,original,inner,length,outer}=dimensions(r),sleeve=sleeveShape(r);
    const change=current&&original?Math.round((current-original)*10000)/10000:null;
    const mode=(id,label)=>'<button type="button" data-twin="'+id+'" aria-pressed="'+(id==='side')+'">'+label+'</button>';
    return '<div class="twin"><div class="spread"><strong>'+t('Digital twin','Digitalni blizanac')+'</strong>'+
      '<div class="twin-switch" role="group" aria-label="'+t('View','Prikaz')+'">'+
      mode('side',t('Side','Bočno'))+mode('end',t('Section','Presjek'))+'</div></div>'+
      '<div id="geometry">'+twinDiagram(r,false)+'</div>'+
      '<div class="spread"><strong>'+formName(sleeve)+(r.construction?'':' · '+t('Illustrative','Ilustrativno'))+'</strong>'+
      (change!==null?'<span class="revision">'+t('Change in Ø','Promjena Ø')+' '+(change>0?'+':'')+decimal(change)+' mm</span>':'')+'</div>'+
      '<small>'+t('Schematic only.','Shematski prikaz.')+
      (!outer||!length||!inner?' '+t('A dash indicates a missing or unrecognised dimension.',
        'Crtica označava nepoznatu ili neprepoznatu mjeru.'):'')+
      (!inner?' '+t('Internal geometry is illustrative.','Unutarnja geometrija prikazana je okvirno.'):'')+'</small></div>';
  }
  // Generate the same permanent QR for the screen and the printed label.
  // Never serialize a project name, reference, dimension, token or revision.
  function code(r) {
    if(typeof window.qrcode!=='function')return '';
    const matrix=window.qrcode(0,'M');
    matrix.addData(location.origin+'/r/'+part(r.id),'Byte');
    matrix.make();
    return matrix.createSvgTag(4,16);
  }
  const shortId=r=>'RT-'+r.id.slice(0,8).toUpperCase();
  function identification(r,qr) {
    return '<section class="panel box identification"><div><h2>'+t('QR label','QR oznaka')+'</h2>'+
      '<p>'+t('Scan to open the latest revision. Only authorised users can view this passport.',
      'Skenirajte za najnoviju reviziju. Putovnica je dostupna samo ovlaštenim korisnicima.')+'</p>'+
      '<strong>'+text(shortId(r))+'</strong></div><span class="code" role="img" aria-label="'+t('Passport QR code','QR kod putovnice')+'">'+
      qr+'</span></section>';
  }
  function productSymbol(type) {
    return '<span class="product-symbol" data-product="'+type+'">'+icon(type)+'</span>';
  }
  function productPreview(r) {
    if(!standardPart(r.construction))return twin(r);
    return '<div class="part-type">'+productSymbol(r.construction)+'<div><div class="kicker">'+
      fieldNames().construction+'</div><h2>'+text(productName(r.construction))+'</h2></div></div>';
  }
  function thumbnail(r) {
    if(standardPart(r.construction))return productSymbol(r.construction);
    return '<svg class="roller" aria-hidden="true" viewBox="0 0 350 150">'+
      '<use href="#rt-'+(sleeveShape(r)?'sleeve':'roller')+'"/></svg>';
  }
  const openCount = r => (r.requests||[]).filter(q=>!q.closed).length;
  const repeatLabel = () => t('Request repeat quote','Ponovi upit za ponudu');
  const scheduleLabel=()=>t('Returns & service','Povrati i servis');
  const activityLabel=()=>t('Recent activity','Nedavne aktivnosti');
  const upcoming=(r,horizon)=>r.status!=='retired'&&r.due&&!openJob(r)&&Date.parse(r.due)<=horizon;
  function highlights(rollers,horizon) {
    const schedule=[],activity=[],current=workDay(),names=phaseNames();
    for(const r of rollers){
      const job=openJob(r);
      if(job?.progress?.expected)schedule.push({r,date:job.progress.expected,label:etaLabel()});
      if(upcoming(r,horizon))schedule.push({r,date:r.due,label:fieldNames().due});
      const log=(when,label)=>{if(when)activity.push({r,date:when.slice(0,10),label});};
      for(const j of r.jobs||[])datesFor(j).forEach((when,i)=>log(when,jobKind(j.kind)+' · '+names[i]));
      for(const e of r.events||[])log(e.date,services());
      for(const f of r.files||[])log(f.date,t('Certificates & drawings','Certifikati i crteži'));
      for(const req of r.requests||[])log(req.date,t('Quote requests','Upiti za ponudu'));
      log(r.approvedAt,t('Approved','Odobreno'));
    }
    const links=(entries,isPlan)=>entries.slice(0,3).map(entry=>{
      const {r,label}=entry;
      const late=isPlan&&entry.date<current;
      return '<a href="/r/'+part(r.id)+'"><span><strong>'+text(r.ref)+'</strong><small>'+
        (data.admin?text(client(r.companyId))+' · ':'')+text(label)+'</small></span><time datetime="'+text(entry.date)+'"'+(late?' class="late"':'')+'>'+
        (late?t('Overdue','Kasni')+' · ':'')+date(entry.date)+'</time>'+icon('arrow')+'</a>';
    }).join('');
    const list=(label,entries,isPlan)=>entries.length?'<section><h2>'+label+'</h2>'+links(entries,isPlan)+'</section>':'';
    const panel=$('highlights');
    panel.hidden=!schedule.length&&!activity.length;
    panel.querySelector('div').innerHTML=
      list(scheduleLabel(),schedule.sort((a,b)=>a.date.localeCompare(b.date)),true)+
      list(activityLabel(),activity.sort((a,b)=>b.date.localeCompare(a.date)),false);
  }
  function dashboard() {
    const admin=data.admin;
    const intro=heading(t('Product passports','Putovnice proizvoda'),
      btn('refresh',t('Refresh','Osvježi'),'refresh')+
      (data.companies.length?btn('import',t('Import .rtp','Uvezi .rtp'),'upload')+
      btn('new',t('Add product','Dodaj proizvod'),'plus','primary'):admin?btn('company',t('Add company','Dodaj tvrtku'),'plus','primary'):''),
      admin?'My Roller Technic':data.companies.map(c=>c.name).join(' · '));
    const names=[
      ['all',t('All products','Svi proizvodi'),'files'],['production',jobKind('production'),'companies'],
      ['service',jobKind('service'),'edit'],['review',t('Awaiting review','Čeka provjeru'),'check'],
      ['due',t('Service within 30 days or overdue','Servis u 30 dana ili kasni'),'calendar'],
      ['quotes',t('Open quote requests','Otvoreni upiti'),'mail']
    ];
    const filters=t('Filters','Filtri');
    view.innerHTML=intro+'<div class="overview">'+names.map(([id,name,k])=>'<button type="button" data-filter="'+id+'" aria-controls="rows">'+
      icon(k)+'<strong></strong><span>'+name+'</span></button>').join('')+'</div>'+
      '<details id="highlights" class="panel" '+(window.innerWidth>767?'open':'')+'><summary>'+scheduleLabel()+' · '+activityLabel()+
      '</summary><div></div></details><section class="library passports"><div class="filters">'+
      '<label class="find">'+icon('search')+'<input id="search" type="search" value="'+text(query)+'" aria-label="'+t('Search products','Traži proizvode')+
      '" placeholder="'+t('Find a product or machine','Pronađi proizvod ili stroj')+'"></label>'+
      '<button type="button" id="show-filters" aria-label="'+filters+'" aria-controls="filter-fields" aria-expanded="'+Boolean(company||status)+'">'+icon('filter')+'<span></span></button>'+
      '<div id="filter-fields">'+
      (admin?'<select id="company" aria-label="'+fieldNames().companyId+'">'+opts([['',t('All companies','Sve tvrtke')],...orgs()],company)+'</select>':'')+
      '<select id="status" aria-label="'+fieldNames().status+'">'+opts([['',t('All statuses','Svi statusi')],['work',t('Work in progress','Otvoreni nalozi')],...Object.entries(stages())],status)+'</select></div></div>'+
      '<div id="rows"></div></section>';
    $('show-filters').onclick=e=>{
      const el=e.currentTarget;
      el.setAttribute('aria-expanded',String(el.getAttribute('aria-expanded')!=='true'));
    };
    $('search').oninput=e=>{query=e.target.value;rows();};
    $('status').onchange=e=>{status=e.target.value;rows();};
    if(admin)$('company').onchange=e=>{company=e.target.value;rows();};
    for(const tab of view.querySelectorAll('[data-filter]'))tab.onclick=()=>{filter=tab.dataset.filter;rows();};
    rows();
  }
  const rollerSearch=s=>fold(s.replace(/\s*[×xх]\s*(?=\d)/gi,'x')).replace(/[ø⌀]\s*(?=\d)/g,'');
  function rows() {
    const active=[status,company].filter(Boolean).length;
    $('show-filters').querySelector('span').textContent=active||'';
    $('show-filters').setAttribute('aria-label',t('Filters','Filtri')+(active?' · '+active:''));
    const needle=rollerSearch(query.trim());
    const items=data.rollers.filter(r=>(!company||r.companyId===company)&&(!status||(openJob(r)?'work':r.status)===status)&&
      (!needle||rollerSearch([shortId(r),r.ref,r.machine,r.cover,r.size,r.diameter,r.innerDiameter,r.hardness,productName(r.construction),r.fleet?.plant,r.fleet?.line,r.fleet?.machine,r.fleet?.station,client(r.companyId)].join(' ')).includes(needle)));
    const horizon=Date.parse(workDay())+30*86400000;
    const sets={production:items.filter(r=>openJob(r)?.kind==='production'),service:items.filter(r=>openJob(r)?.kind==='service'),
      all:items,quotes:items.filter(openCount),due:items.filter(r=>upcoming(r,horizon)).sort((a,b)=>a.due.localeCompare(b.due)),review:items.filter(r=>!r.approvedBy&&r.status!=='retired')};
    highlights(sets[filter],horizon);
    for(const tab of view.querySelectorAll('[data-filter]')) {
      tab.setAttribute('aria-pressed',String(filter===tab.dataset.filter));
      tab.querySelector('strong').textContent=tab.dataset.filter==='quotes' ?
        sets.quotes.reduce((sum,r)=>sum+openCount(r),0) : sets[tab.dataset.filter].length;
    }
    if(!sets[filter].length) {
      const empty=!data.rollers.length;
      $('rows').innerHTML='<div class="empty center">'+(empty?productSymbol('other'):'')+'<h2>'+
        (empty?t('No product passports yet','Još nema putovnica proizvoda'):t('No matching products','Nema odgovarajućih proizvoda'))+'</h2>'+
        (empty && data.admin?'<p>'+t('Select a company to add the first product.','Odaberite tvrtku kojoj želite dodati prvi proizvod.')+'</p><a class="btn" href="/#access">'+
          t('Companies & access','Tvrtke i pristup')+icon('arrow')+'</a>':empty?'':btn('clear',t('Clear filters','Očisti filtre')))+'</div>';
      return;
    }
    $('rows').innerHTML='<div class="row legend"><span>'+t('Product / machine','Proizvod / stroj')+'</span><span>'+t('Material / covering','Materijal / obloga')+'</span><span>'+fieldNames().status+'</span>'+
      '<span>'+fieldNames().due+'</span><span>'+t('Specification','Specifikacija')+'</span></div>'+
      sets[filter].map(r=>'<a class="row" href="/r/'+part(r.id)+'"><span class="identity"><span class="thumb">'+thumbnail(r)+'</span><span><strong>'+text(r.ref)+'</strong>'+
      (openJob(r)?'<small class="job-progress">'+phaseNames()[latestStage(openJob(r))]+' · '+daysLabel(days(openJob(r)))+'</small>':'')+
      (openCount(r)?'<small class="late">'+t('Open requests','Otvoreni upiti')+' · '+openCount(r)+'</small>':'')+
      (data.admin?'<small class="owner">'+text(client(r.companyId))+'</small>':'')+
      (r.machine||r.construction?'<small>'+text([productName(r.construction),r.machine].filter(Boolean).join(' · '))+'</small>':'')+'</span></span>'+
      '<span class="cover'+(!r.cover&&!r.hardness&&!r.diameter?' blank':'')+'">'+text(r.cover||'—')+'<small>'+text([r.hardness,r.diameter?'Ø\u00a0'+r.diameter+'\u00a0mm':''].filter(Boolean).join(' · '))+'</small></span>'+
      '<span class="stage">'+state(r)+'</span><span class="due'+(r.due?'':' blank')+'"><small class="mobile">'+fieldNames().due+'</small>'+next(r)+'</span><span class="approval">'+approved(r)+'</span>'+icon('arrow')+'</a>').join('');
  }
  // Search in either Serbian script without rewriting customer data.
  const latin = {а:'a',б:'b',в:'v',г:'g',д:'d',ђ:'đ',е:'e',ж:'ž',з:'z',и:'i',ј:'j',к:'k',л:'l',љ:'lj',м:'m',н:'n',њ:'nj',о:'o',п:'p',р:'r',с:'s',т:'t',ћ:'ć',у:'u',ф:'f',х:'h',ц:'c',ч:'č',џ:'dž',ш:'š'};
  const fold = s=>s.toLowerCase().replace(/\p{Script=Cyrillic}/gu,c=>latin[c]||c)
    .normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d');
  const directoryIntro = ()=>t('Adding a company saves its name only. Invite users individually from the company’s row.',
    'Prilikom dodavanja tvrtke spremate samo naziv. Korisnike možete pozvati pojedinačno u retku tvrtke.');
  const inviteText = ()=>t('Send invitation','Pošalji pozivnicu');
  const testText = ()=>t('Test invitation','Probna pozivnica');
  const changeText = ()=>t('Change email','Promijeni e-adresu');
  const resendText = ()=>t('Resend invitation','Ponovno pošalji pozivnicu');
  const deleteText = ()=>t('Delete company','Izbriši tvrtku');
  const restoreText = ()=>t('Restore company','Vrati tvrtku');
  function memberRow(m) {
    const delivery={
      sent:t('Invitation sent','Pozivnica poslana'),
      failed:t('Invitation failed','Slanje nije uspjelo'),
      pending:t('Sending invitation','Slanje u tijeku')
    }[m.delivery];
    const status=m.active?t('Access granted','Pristup odobren'):t('Access disabled','Pristup onemogućen');
    const note=m.active&&delivery?' · '+delivery+(m.invitedAt?' · '+date(m.invitedAt):''):'';
    return '<div class="spread firm-user"><span>'+text(m.email)+'<small>'+text(status+note)+'</small></span><div class="actions">'+
      (m.active?btn('resend-'+m.i,resendText(),'mail','',!data.invitations):'')+
      btn('change-'+m.i,changeText(),'edit','',m.active&&!data.invitations)+
      btn('member-'+m.i,m.active?t('Disable access','Onemogući pristup'):t('Restore access','Vrati pristup'),'','',!m.active&&!data.invitations)+
      '</div></div>';
  }
  function users() {
    const deleted=data.deletedCompanies||[], inTrash=directoryFilter==='trash';
    const trashLabel=t('Trash','Koš')+' ('+deleted.length+')';
    const headingHtml=heading(t('Companies & access','Tvrtke i pristup'),
      btn('refresh',t('Refresh','Osvježi'),'refresh')+
      '<button type="button" class="trash" data-action="trash" aria-pressed="'+inTrash+'">'+icon('trash')+trashLabel+'</button>'+
      (inTrash?btn('reset-directory',t('All companies','Sve tvrtke'),'back'):btn('company',t('Add company','Dodaj tvrtku'),'plus','primary')));
    if(inTrash){
      view.innerHTML=headingHtml+'<section class="panel library directory">'+
        (deleted.length?deleted.map((c,i)=>'<div class="spread bin-row"><span><strong>'+text(c.name)+'</strong><small>'+
          t('Deleted','Izbrisano')+' · '+date(c.deletedAt)+'</small></span>'+btn('restore-'+i,restoreText(),'back')+'</div>').join(''):
          '<div class="empty center">'+t('Trash is empty.','Koš je prazan.')+'</div>')+
        '</section><p class="directory-caption">'+t('Restoring a company keeps access disabled.',
          'Nakon vraćanja tvrtke pristup ostaje onemogućen.')+'</p>';
      return;
    }
    const list=data.members || [];
    const directory=data.companies.map((c,i)=>({...c,i,people:[],count:0,active:0}));
    const byId=new Map(directory.map(c=>[c.id,c]));
    list.forEach((m,i)=>{
      const c=byId.get(m.companyId);
      if(c){c.people.push({...m,i});if(m.active)c.active++;}
    });
    for(const r of data.rollers){const c=byId.get(r.companyId);if(c)c.count++;}
    directory.sort((a,b)=>a.name.localeCompare(b.name,lang,{sensitivity:'base',numeric:true}));
    const n=directory.length, enabled=directory.filter(c=>c.active>0).length;
    const tabs=[['all',t('All companies','Sve tvrtke'),n],['off',t('No access','Bez pristupa'),n-enabled],
      ['on',t('Access granted','Odobren pristup'),enabled]];
    const prompt=t('Search by company or email','Traži po tvrtki ili e-adresi');
    view.innerHTML=headingHtml+
      '<div class="panel stats directory-stats">'+tabs.map(([key,label,count])=>
        '<button type="button" data-directory="'+key+'"><span>'+label+'</span><strong>'+count+'</strong></button>').join('')+'</div>'+
      '<section class="panel library directory"><div class="directory-tools"><label class="find">'+icon('search')+
      '<input id="directory-search" type="search" autocomplete="off" value="'+text(directoryQuery)+'" aria-label="'+prompt+'" placeholder="'+prompt+'"></label>'+
      '<span role="status" id="directory-count"></span></div><div id="directory-rows"></div></section>'+
      '<div class="directory-caption"><span>'+(data.invitations?directoryIntro():
        t('Invitation service unavailable. You can still disable access.','Slanje pozivnica nije dostupno. I dalje možete onemogućiti pristup.'))+
      '</span>'+(data.invitations?btn('test-invitation',testText(),'mail','test-invitation'):'')+'</div>';
    function refresh(){
      const needle=fold(directoryQuery.trim());
      const rows=directory.filter(c=>(directoryFilter==='all'||(directoryFilter==='on')===(c.active>0))&&
        (!needle||fold(c.name).includes(needle)||c.people.some(m=>fold(m.email).includes(needle))));
      for(const tab of view.querySelectorAll('[data-directory]'))tab.setAttribute('aria-pressed',String(tab.dataset.directory===directoryFilter));
      $('directory-count').textContent=t('Showing ','Prikazano ')+rows.length+t(' of ',' od ')+n;
      $('directory-rows').innerHTML=rows.length?
        '<div class="firm-grid legend" aria-hidden="true"><span>'+fieldNames().companyId+'</span><span>'+
        t('Passports','Putovnice')+'</span><span>'+t('Active users','Aktivni korisnici')+'</span><span>'+
        t('Portal access','Pristup portalu')+'</span></div>'+rows.map(c=>{
          const state=c.active?t('Granted','Odobren'):c.people.length?t('Disabled','Onemogućen'):t('No access','Bez pristupa');
          const users=c.people.map(memberRow).join('');
          return '<details class="firm" data-index="'+c.i+'"'+(expanded===c.id?' open':'')+'><summary class="firm-grid">'+
            '<strong>'+text(c.name)+'</strong><span><span class="mobile">'+t('Passports','Putovnice')+'</span>'+c.count+
            '</span><span><span class="mobile">'+t('Active users','Aktivni korisnici')+'</span>'+c.active+
            '</span><span><span class="flag '+(c.active?'ok':c.people.length?'wait':'')+'">'+state+'</span></span>'+icon('arrow')+'</summary>'+
            '<div class="firm-body">'+(users||'<p class="hint">'+t('No users have been added to this company.','Ovoj tvrtki još nisu dodani korisnici.')+'</p>')+
            '<div class="actions">'+(c.count?btn('passports-'+c.i,t('View passports','Prikaži putovnice'),'files'):
              btn('roller-'+c.i,t('Add product','Dodaj proizvod'),'plus'))+(c.count?btn('report-'+c.i,reportName(),'calendar'):'')+btn('grant-'+c.i,inviteText(),'mail','primary',!data.invitations)+
              btn('delete-'+c.i,deleteText(),'trash','danger')+'</div></div></details>';
        }).join(''):
        '<div class="empty center"><h2>'+(n?t('No matching companies','Nema odgovarajućih tvrtki'):noCompany())+'</h2>'+
        (n?btn('reset-directory',t('Clear filters','Očisti filtre')):'')+'</div>';
    }
    $('directory-search').oninput=e=>{directoryQuery=e.target.value;refresh();};
    for(const tab of view.querySelectorAll('[data-directory]'))tab.onclick=()=>{directoryFilter=tab.dataset.directory;refresh();};
    $('directory-rows').addEventListener('toggle',e=>{
      const row=e.target;
      if(!row.classList.contains('firm')||!row.isConnected)return;
      const c=data.companies[Number(row.dataset.index)];
      if(row.open){
        expanded=c.id;
        for(const other of view.querySelectorAll('.firm[open]'))if(row!==other)other.open=false;
      } else if(expanded===c.id) expanded='';
    },true);
    refresh();
  }
  // Each dispatch belongs to a single passport. Civil dates are compared at UTC
  // midnight, so a local clock change cannot shorten or extend a service cycle.
  const workKinds = () => ['service','production'].map(k=>[k,jobKind(k)]);
  const days = j => (Date.parse(j.received||workDay())-Date.parse(j.sent))/86400000;
  const daysLabel = n => {
    const singular = n===1 || (n===0 && lang==='fr') || ((lang==='hr'||lang==='sr') && n%10===1 && n%100!==11);
    return n+(lang==='zh'?'':' ')+(singular?t('day','dan'):t('days','dana'));
  };
  const closedState = j => j.received?t('Received','Zaprimljeno'):t('Open','Otvoreno');
  const newWork = () => t('Open job','Otvori nalog');
  const receivedLabel = () => t('Confirm receipt','Potvrdi primitak');
  const supplierLabel = () => t('Supplier','Dobavljač');
  const missingVendor = () => t('Unassigned','Nije dodijeljen');
  const jobBadge = j => '<span class="flag '+(j.received?'ok':'wait')+'">'+closedState(j)+' · '+daysLabel(days(j))+'</span>';
  const vendorKey=v=>(v||'').normalize('NFKC').trim().replace(/\s+/g,' ').toLowerCase();
  const allJobs=()=>data.rollers.flatMap(r=>(r.jobs||[]).map(j=>({r,j})));
  const vendors=()=>[...new Map(allJobs().filter(({j})=>j.supplier).map(({j})=>[vendorKey(j.supplier),j.supplier]))]
    .sort((a,b)=>a[0].localeCompare(b[0],lang));
  function vendorField(initial=''){
    if(!data.admin)return '';
    return field('supplier',initial,'list="known-vendors" maxlength="100" autocomplete="off"')+
      '<datalist id="known-vendors">'+vendors().map(([,v])=>'<option value="'+text(v)+'"></option>').join('')+'</datalist>';
  }
  const notifyLabel=()=>t('Email alerts','Obavijesti e-poštom');
  function alertSettings(){
    const prefs=data.notifications;
    const categories={
      stage:t('Workshop milestones','Faze obrade'),
      shipping:t('Shipping updates','Obavijesti o otpremi'),
      docs:t('Certificates & drawings','Certifikati i crteži'),
      service:t('Service due within 7 days','Servis u idućih 7 dana')
    };
    setMenu(false);
    ask(notifyLabel(),msg(data.email)+
      (data.notificationsEnabled===false?msg(t('Email delivery is currently unavailable. You can still save your preferences.',
        'Slanje e-pošte trenutačno nije dostupno. I dalje možete spremiti svoj izbor.')):'')+
      '<label>'+t('Email language','Jezik e-pošte')+'<select name="language">'+opts(languages,supported(prefs.language)?prefs.language:lang)+'</select></label>'+
      Object.entries(categories).map(([id,title])=>'<label class="confirm"><input type="checkbox" name="'+id+'"'+(prefs[id]?' checked':'')+'>'+title+'</label>').join('')+
      msg(t('These choices do not affect enquiries or sign-in codes.','Ovaj izbor ne utječe na upite ni kodove za prijavu.')),
      saveText(),async fd=>{
        const prefs={language:fd.get('language')};
        for(const id of Object.keys(categories))prefs[id]=fd.has(id);
        await request('notifications',prefs);
        return {};
      });
  }
  const etaLabel=()=>t('Expected return','Očekivani povrat');
  const updateStage=()=>t('Update progress','Ažuriraj tijek');
  const milestones=()=>({
    arrival:t('At workshop','U radionici'),processing:t('Processing','Obrada'),
    quality:t('Quality check','Kontrola kvalitete'),shipped:t('Shipped','Otpremljeno')
  });
  const etaField=(j={})=>'<label>'+etaLabel()+'<input type="date" name="expected" value="'+text(j.progress?.expected)+'" min="'+text(j.sent)+'"></label>';
  const datesFor=j=>[j.sent,...Object.keys(milestones()).map(k=>j.progress?.[k]),j.received];
  const latestStage=j=>datesFor(j).findLastIndex(Boolean);
  const phaseNames=()=>[t('Sent','Poslano'),...Object.values(milestones()),t('Received','Zaprimljeno')];
  function tracking(j){
    const dates=datesFor(j),current=latestStage(j),eta=j.progress?.expected;
    return '<div class="tracker"><ol>'+phaseNames().map((name,i)=>{
      const live=i===current;
      return '<li'+(live?' aria-current="step"':'')+' class="'+(dates[i]?'done':'')+'"><span>'+
        (dates[i]?icon('check'):String(i+1))+'</span><div><strong>'+name+'</strong><small>'+date(dates[i])+'</small></div></li>';
    }).join('')+'</ol>'+
      (eta?'<div class="arrival'+(!j.received&&eta<workDay()?' late':'')+'">'+icon('calendar')+'<span>'+etaLabel()+'</span><strong>'+date(eta)+'</strong>'+
        (!j.received&&eta<workDay()?'<b>'+t('Overdue','Kasni')+'</b>':'')+'</div>':'')+'</div>';
  }
  function progressDialog(r,j){
    const now=workDay(),prev=j.progress||{};
    const choices=Object.entries(milestones()).slice(latestStage(j));
    const onlyEta=t('Expected return only','Samo očekivani povrat');
    const min=datesFor(j)[latestStage(j)]||j.sent;
    ask(updateStage(),msg(r.ref+' · '+phaseNames()[latestStage(j)]+' · '+date(min))+
      '<label>'+t('Next milestone','Sljedeća faza')+'<select name="stage">'+opts([['',onlyEta],...choices],'')+'</select></label>'+
      '<label hidden id="phase-day">'+t('Actual date','Stvarni datum')+'<input name="date" type="date" disabled required min="'+text(min)+'" max="'+now+'" value="'+now+'"></label>'+
      etaField(j)+(prev.promised?msg(promiseLabel()+' · '+date(prev.promised)):'')+
      msg(t('Record completed milestones only. Saved dates cannot be changed.','Unesite samo ostvarene faze. Spremljene datume faza nije moguće mijenjati.')),
      saveText(),async fd=>{
        const payload={version:prev.version||0};
        if(fd.get('stage'))Object.assign(payload,{stage:fd.get('stage'),date:fd.get('date')});
        if(fd.get('expected')!==(prev.expected||''))payload.expected=fd.get('expected');
        if(!payload.stage&&!('expected' in payload))throw Error(t('Select a milestone or change the return date.','Odaberite fazu ili promijenite datum povrata.'));
        await request('jobs/'+part(j.id)+'/progress',payload);
        return {};
      });
    modal.querySelector('[name=stage]').onchange=e=>{
      $('phase-day').hidden=modal.querySelector('[name=date]').disabled=!e.target.value;
    };
  }
  function workHistory(r){
    const jobs=r.jobs||[],active=openJob(r);
    return '<section class="panel box work-history"><div class="spread"><h2>'+t('Service & manufacture','Servis i izrada')+'</h2>'+
      (active?'':btn('job-new',newWork(),'plus','primary'))+'</div>'+
      (jobs.length?jobs.map((j,i)=>{
        const closed=!!j.received;
        const who=v=>v==='Customer'?t('Customer','Kupac'):text(v);
        return '<article class="entry"><div class="spread"><strong>'+jobKind(j.kind)+'</strong>'+jobBadge(j)+'</div>'+
          '<dl class="job-dates"><div><dt>'+t('Sent','Poslano')+'</dt><dd>'+date(j.sent)+'</dd><small>'+who(j.by)+'</small></div>'+
          '<div><dt>'+t('Received by customer','Primljeno kod kupca')+'</dt><dd>'+date(j.received)+'</dd>'+
          (closed?'<small>'+who(j.closedBy)+'</small>':'')+'</div></dl>'+
          (!closed?tracking(j):j.progress&&Object.values(j.progress).some(s=>typeof s==='string'&&s)?
            '<details class="history-steps"><summary>'+t('Workshop milestones','Faze obrade')+'</summary>'+tracking(j)+'</details>':'')+
          (j.note?'<p>'+text(j.note)+'</p>':'')+
          (data.admin?'<div class="vendor-row spread"><div><small>'+fieldNames().supplier+'</small><strong>'+text(j.supplier||missingVendor())+'</strong></div>'+
            btn('job-supplier-'+i,j.supplier?t('Change','Promijeni'):t('Assign supplier','Dodijeli dobavljača'),'edit')+'</div>':'')+
          (closed?'':'<div class="actions job-steps">'+
            (data.admin?btn('job-progress-'+i,updateStage(),'edit','primary'):'')+
            btn('job-receive-'+i,receivedLabel(),'check',data.admin?'':'primary')+'</div>')+'</article>';
      }).join(''):msg(t('Open a job at dispatch. Confirm receipt when the customer receives the product.','Otvorite nalog pri slanju proizvoda. Potvrdite primitak kada proizvod stigne kupcu.')))+'</section>';
  }
  function startJob(r){
    const now=workDay();
    const last=(r.jobs||[]).map(j=>j.received).filter(Boolean).sort().pop();
    ask(newWork(),msg(client(r.companyId)+' · '+r.ref)+
      '<div class="pair">'+choose('kind',workKinds(),'service')+
      field('sent',now,'required max="'+now+'"'+(last?' min="'+text(last)+'"':''),'date')+'</div>'+
      vendorField()+(data.admin?etaField():'')+'<label>'+t('Note for both parties (optional)','Bilješka vidljiva objema stranama (neobavezno)')+
      '<textarea name="note" maxlength="4000" rows="3"></textarea></label>'+
      msg(t('This job stays open until you or the other party confirm the date the customer received the product.','Nalog ostaje otvoren dok kupac ili Roller Technic ne potvrdi datum primitka proizvoda.')),
      newWork(),async fd=>{
        const payload=Object.fromEntries(fd);
        if(!payload.expected)delete payload.expected;
        await request('rollers/'+part(r.id)+'/jobs',payload);
        return {message:t('Job opened.','Nalog je otvoren.')};
      });
  }
  function receiveJob(r,j){
    const now=workDay();
    ask(receivedLabel(),msg(client(r.companyId)+' · '+r.ref+' · '+jobKind(j.kind))+
      msg(fieldNames().sent+' · '+date(j.sent))+
      field('received',now,'required min="'+text(datesFor(j)[latestStage(j)]||j.sent)+'" max="'+now+'"','date')+
      '<strong id="elapsed"></strong>'+
      msg(t('Use the actual receipt date. Confirming closes this job for both parties.',
        'Upišite stvarni datum kada je kupac primio proizvod. Potvrda zatvara nalog za obje strane.')),
      t('Close job','Zatvori nalog'),async fd=>{
        await request('jobs/'+part(j.id)+'/close',{received:fd.get('received')});
        return {message:t('Receipt confirmed. Job closed.','Primitak je potvrđen. Nalog je zatvoren.')};
      });
    const input=modal.querySelector('[name=received]');
    input.oninput=()=>{$('elapsed').textContent=input.validity.valid?
      t('Total time','Ukupno trajanje')+' · '+daysLabel(days({...j,received:input.value})):'';};
    input.oninput();
  }
  function assignSupplier(r,j){
    ask(supplierLabel(),msg(r.ref+' · '+jobKind(j.kind)+' · '+date(j.sent))+vendorField(j.supplier)+
      msg(t('Only the administrator sees this field. Select a previous name to group jobs in reports.',
        'Samo administrator vidi ovo polje. Odaberite postojeći naziv za grupiranje naloga u izvještaju.')),
      saveText(),async fd=>{
        await request('jobs/'+part(j.id)+'/supplier',{previous:j.supplier||'',supplier:fd.get('supplier').trim()});
        return {};
      });
  }
  let reportingFilters={};
  const averageLabel=()=>t('Average days','Prosjek (dani)');
  const openLabel=()=>lang==='it'?'Aperte':t('Open','Otvoreno');
  const finishedLabel=()=>lang==='it'?'Chiuse':t('Closed','Zatvoreno');
  // A missing workshop stamp is unknown, never a zero-day interval.
  const measures=()=>({
    outward:t('To workshop','Do radionice'),workshop:t('At workshop','U radionici'),
    back:t('To customer','Do kupca'),transit:t('Total transport','Ukupni prijevoz'),
    onTime:t('On time','Na vrijeme')
  });
  const promiseLabel=()=>t('Original return date','Prvi najavljeni povrat');
  function intervals(j){
    const p=j.progress||{};
    const period=(sent,received)=>j.received&&sent&&received&&sent<=received?days({sent,received}):null;
    const outward=period(j.sent,p.arrival),back=period(p.shipped,j.received);
    return {outward,workshop:period(p.arrival,p.shipped),back,
      transit:outward!==null&&back!==null?outward+back:null,
      onTime:j.received&&p.promised?(j.received<=p.promised?100:0):null};
  }
  function supplierMetricsFor(rows){
    const metrics=Object.fromEntries(Object.keys(measures()).map(k=>[k,{sum:0,n:0,mean:null}]));
    for(const {j} of rows){
      for(const [key,value] of Object.entries(intervals(j))){
        if(!Number.isFinite(value))continue;
        const metric=metrics[key];
        metric.sum+=value;
        metric.n++;
        metric.mean=metric.sum/metric.n;
      }
    }
    return metrics;
  }
  function supplierBreakdown(groups,names){
    const labels=measures();
    return '<section class="panel box performance"><h2>'+t('Workshop & transport','Radionica i prijevoz')+'</h2>'+
      msg(t('Average days per stage. The count shows usable records out of closed jobs. On-time delivery uses the first expected return date.',
        'Prosjek dana po fazi. Broj ispod prosjeka pokazuje koliko zatvorenih naloga ima potrebne datume. Točnost isporuke računa se prema prvom najavljenom povratu.'))+
      groups.map(g=>'<div class="performance-row"><strong>'+text(names.get(g.id)||missingVendor())+'</strong><dl>'+
        Object.entries(g.metrics).map(([id,m])=>'<div data-duration="'+id+'"><dt>'+labels[id]+'</dt><dd>'+
          meanText(m.mean)+(id==='onTime'&&m.n?'%':'')+'<small>'+m.n+' / '+g.closed+'</small></dd></div>').join('')+
        '</dl></div>').join('')+'</section>';
  }
  function jobStats(rows) {
    const completed=rows.filter(({j})=>!!j.received);
    const mean=completed.length?completed.reduce((sum,{j})=>sum+days(j),0)/completed.length:null;
    return {closed:completed.length,open:rows.length-completed.length,mean};
  }
  const meanText=n=>n===null?'—':n.toLocaleString(locale(),{maximumFractionDigits:1,useGrouping:false});
  function groupsFor(rows,key,detailed=false) {
    const index=new Map();
    for(const row of rows){
      const id=key(row);
      if(!index.has(id))index.set(id,[]);
      index.get(id).push(row);
    }
    return [...index].map(([id,items])=>({id,...jobStats(items),metrics:detailed?supplierMetricsFor(items):null}))
      .sort((a,b)=>(a.mean??Infinity)-(b.mean??Infinity)||b.closed-a.closed||b.open-a.open);
  }
  const jobFilter=(id,label,options)=>'<label>'+label+'<select id="rep-'+id+'">'+opts(options,reportingFilters[id]||'')+'</select></label>';
  function report(){
    if(!data.admin)return;
    const jobs=allJobs().sort((a,b)=>Number(!!a.j.received)-Number(!!b.j.received)||
      (a.j.received?b.j.received.localeCompare(a.j.received):a.j.sent.localeCompare(b.j.sent)));
    const names=vendors();
    const years=[...new Set(jobs.map(({j})=>j.sent.slice(0,4)))].sort().reverse().map(y=>[y,y]);
    const all=t('All','Sve');
    const filters=jobFilter('company',fieldNames().companyId,[['',t('All companies','Sve tvrtke')],...orgs()])+
      jobFilter('supplier',supplierLabel(),[['',t('All suppliers','Svi dobavljači')],['-',missingVendor()],...names.map(([key,v])=>['v'+key,v])])+
      jobFilter('kind',fieldNames().kind,[['',all],...workKinds()])+
      jobFilter('year',t('Year sent','Godina slanja'),[['',all],...years]);
    view.innerHTML=heading(t('Turnaround times','Rokovi isporuke'),
      btn('refresh',t('Refresh','Osvježi'),'refresh')+'<button id="download-jobs" class="primary">'+icon('download')+t('Export CSV','Izvezi CSV')+'</button>',
      t('Administrator only','Samo za administratora'))+
      '<div class="panel report-controls">'+filters+'</div><div id="report-results"></div>';
    const pickers=view.querySelectorAll('.report-controls select');
    function update(){
      if(!data?.admin)return;
      for(const picker of pickers)reportingFilters[picker.id.slice(4)]=picker.value;
      const {company,supplier,kind,year}=reportingFilters;
      const rows=jobs.filter(({r,j})=>(!company||r.companyId===company)&&(!kind||kind===j.kind)&&
        (!supplier||supplier===(j.supplier?'v'+vendorKey(j.supplier):'-'))&&(!year||j.sent.startsWith(year+'-')));
      const group=jobStats(rows);
      const byVendor=groupsFor(rows,({j})=>vendorKey(j.supplier),true);
      const byCompany=groupsFor(rows,({r})=>r.companyId);
      const byRoller=groupsFor(rows,({r})=>r.id);
      const companies=new Map(orgs()),suppliers=new Map(names);
      const describe=(list,labels,filterId,label)=>'<section class="panel box"><h2>'+label+'</h2>'+
        '<div class="compare head"><span>'+label+'</span><span>'+openLabel()+'</span><span>'+finishedLabel()+'</span><span>'+averageLabel()+'</span></div>'+
        list.map(g=>'<button class="compare" data-pick="'+filterId+'" data-value="'+text(filterId==='supplier'?(g.id?'v'+g.id:'-'):g.id)+'">'+
          '<strong>'+text(labels.get(g.id)||missingVendor())+'</strong><span>'+g.open+'</span><span>'+g.closed+'</span><strong>'+meanText(g.mean)+'</strong></button>').join('')+'</section>';
      const metric=(label,value)=>'<div><dt>'+label+'</dt><dd>'+value+'</dd></div>';
      const summary='<dl class="report-stats panel">'+metric(openLabel(),group.open)+metric(finishedLabel(),group.closed)+
        metric(averageLabel(),meanText(group.mean))+metric(t('Products','Proizvodi'),byRoller.length)+'</dl>';
      const note=msg(t('Calendar days from dispatch to customer receipt, including transport. Only closed jobs count towards averages. Open jobs show elapsed days.',
        'Kalendarski dani od slanja do primitka kod kupca, uključujući prijevoz. U prosjek ulaze samo zatvoreni nalozi. Za otvorene se prikazuju dosad protekli dani.'));
      const body=rows.length?supplierBreakdown(byVendor,suppliers)+'<div class="report-tables">'+
        describe(byVendor,suppliers,'supplier',supplierLabel())+describe(byCompany,companies,'company',t('Customer','Kupac'))+'</div>'+
        '<section class="panel box job-list"><h2>'+t('Jobs','Nalozi')+'</h2>'+
        rows.map(({r,j})=>'<a class="report-line" href="/r/'+part(r.id)+'"><div><strong>'+text(r.ref)+'</strong><small>'+text(companies.get(r.companyId))+'</small></div>'+
          '<div>'+jobKind(j.kind)+'<small>'+text(j.supplier||missingVendor())+'</small></div>'+
          '<div><small>'+date(j.sent)+' → '+date(j.received)+'</small></div>'+jobBadge(j)+icon('arrow')+'</a>').join('')+'</section>':
        '<section class="panel center"><h2>'+t('No matching jobs','Nema odgovarajućih naloga')+'</h2>'+
        msg(t('Open a service or manufacturing job inside a passport. Notes alone do not have a turnaround time.',
          'U putovnici otvorite nalog za servis ili izradu. Iz samih servisnih bilješki ne računa se trajanje.'))+'</section>';
      $('report-results').innerHTML=summary+note+body;
      $('download-jobs').disabled=!rows.length;
      $('download-jobs').onclick=()=>exportWork(rows,byCompany,byVendor,byRoller);
    }
    for(const picker of pickers)picker.onchange=update;
    $('report-results').onclick=e=>{
      const btn=e.target.closest('[data-pick]');
      if(!btn)return;
      const picker=$('rep-'+btn.dataset.pick);
      picker.value=picker.value===btn.dataset.value?'':btn.dataset.value;
      update();picker.focus();
    };
    update();
  }
  function exportWork(rows,byCompany,byVendor,byRoller){
    if(!data?.admin||!rows.length)return;
    // Keep one row per job, so importing or filtering cannot count a summary as another job.
    const map=list=>new Map(list.map(g=>[g.id,g.mean===null?'':meanText(g.mean)]));
    const companyMean=map(byCompany),vendorMean=map(byVendor),rollerMean=map(byRoller);
    const names=new Map(orgs());
    // Keep service and manufacturing means separate even when exporting both types.
    const byType=(kind,key)=>map(groupsFor(rows.filter(({j})=>j.kind===kind),key));
    const manufacture=byType('production',({r})=>r.companyId);
    const service=byType('service',({r})=>r.companyId);
    const supplierMetrics=new Map(byVendor.map(g=>[g.id,g]));
    const measuresList=Object.entries(measures()).map(([key,label])=>label+' ('+(key==='onTime'?'%':t('days','dana'))+')');
    function metricValues(j){
      const group=supplierMetrics.get(vendorKey(j.supplier));
      const {arrival,processing,quality,shipped,promised,expected}=j.progress||{};
      return [arrival,processing,quality,shipped,promised,expected,...Object.values(intervals(j)),
        group.closed,...Object.values(group.metrics).flatMap(m=>[m.n?meanText(m.mean):'',m.n])];
    }
    const columns=[t('Customer','Kupac'),fieldNames().ref,t('Product ID','ID proizvoda'),fieldNames().machine,
      fieldNames().kind,supplierLabel(),t('Job status','Status naloga'),fieldNames().sent,fieldNames().received,
      t('Turnaround (days)','Trajanje zatvorenog naloga (dani)'),t('Days open','Otvoreno (dani)'),
      t('Customer average (days)','Prosjek kupca (dani)'),t('Supplier average (days)','Prosjek dobavljača (dani)'),
      t('Product average (days)','Prosjek proizvoda (dani)'),t('Report date','Datum izvještaja'),
      ...Object.values(milestones()),promiseLabel(),etaLabel(),...measuresList,supplierLabel()+' · '+finishedLabel(),
      ...measuresList.flatMap(name=>[supplierLabel()+' · '+t('Average','Prosjek')+' · '+name,supplierLabel()+' · n · '+name]),
      fieldNames().construction,t('Customer manufacture average (days)','Prosjek izrade za kupca (dani)'),
      t('Customer service average (days)','Prosjek servisa za kupca (dani)')];
    const stamp=workDay();
    const values=rows.map(({r,j})=>[names.get(r.companyId),r.ref,shortId(r),r.machine,jobKind(j.kind),j.supplier||'',
      closedState(j),j.sent,j.received||'',j.received?days(j):'',j.received?'':days(j),companyMean.get(r.companyId),
      j.supplier?vendorMean.get(vendorKey(j.supplier)):'',rollerMean.get(r.id),stamp,...metricValues(j),productName(r.construction),manufacture.get(r.companyId),service.get(r.companyId)]);
    const cell=value=>{
      let s=String(value??'').replace(/[\n\r\t]/g,' ');
      if(/^[\s\p{Cf}]*[=+@\-＝＋＠－]/u.test(s))s="'"+s;
      return '"'+s.replaceAll('"','""')+'"';
    };
    const csv=[columns,...values].map(row=>row.map(cell).join(lang==='en'||lang==='zh'?',':';')).join('\r\n');
    const link=document.createElement('a');
    const name=names.get(reportingFilters.company)||t('all','svi');
    link.href=URL.createObjectURL(new Blob(['\uFEFF',csv,'\r\n'],{type:'text/csv;charset=utf-8'}));
    link.download='RT-'+t('turnaround','rokovi')+'-'+name.replace(/[^\p{L}\d]+/gu,'-').slice(0,50)+'-'+stamp+'.csv';
    document.body.append(link);
    link.click();link.remove();
    setTimeout(()=>URL.revokeObjectURL(link.href),30000);
  }

  function details(r) {
    // Keep a print-only copy for the entire authorised view. Safari may return
    // from print() before capturing the page, and its Share menu bypasses our button.
    document.body.classList.add('qr-view');
    const qr=r?code(r):'';
    $('label').innerHTML=qr;
    if(!r)return notice(t('Passport unavailable','Putovnica nije dostupna'),t('Check the label or contact Roller Technic.','Provjerite oznaku ili kontaktirajte Roller Technic.'),false);
    const admin=data.admin;
    const term = (label,value) => '<div><dt>'+text(label)+'</dt><dd>'+text(value||'—')+'</dd></div>';
    const info=fieldNames(r.construction);
    const files=r.files||[],events=r.events||[],requests=r.requests||[];
    const eligible=r.approvedBy;
    const docTitle=t('Certificates & drawings','Certifikati i crteži');
    const reviewer=who=>who==='Customer'?t('Customer','Korisnik'):text(who);
    view.innerHTML='<div class="spread passport-nav"><a href="/" class="back">'+icon('back')+t('All passports','Sve putovnice')+'</a>'+
      btn('refresh',t('Refresh','Osvježi'),'refresh')+'</div>'+
      heading(r.ref,btn('print',t('Print QR label','Ispiši QR oznaku'),'qr')+
      (admin?btn('edit',t('Edit product','Uredi proizvod'),'edit'):'')+
      btn('quote',eligible?t('New specification','Nova specifikacija'):t('Request a quote','Zatraži ponudu'),'arrow',eligible?'':'primary')+
      (eligible?btn('repeat',repeatLabel(),'plus','primary'):''),client(r.companyId))+
      '<div class="columns"><div class="stack">'+
      (data.jobsReady!==false&&openJob(r)?workHistory(r):'')+
      '<section class="panel">'+productPreview(r)+
      '<div class="box"><div class="spread"><div><div class="kicker">'+info.machine+'</div><h2>'+text(r.machine||'—')+'</h2></div>'+state(r)+'</div>'+
      '<dl class="ruled">'+(standardPart(r.construction)?['cover','hardness','size']:['cover','hardness','size','diameter']).map(k=>term(info[k],r[k])).join('')+
      (r.innerDiameter&&!standardPart(r.construction)?term(innerName(sleeveShape(r))+' (mm)',r.innerDiameter):'')+'</dl>'+
      '<div class="spread ruled"><strong>'+info.due+'</strong>'+next(r)+'</div></div></section>'+
      (data.jobsReady===false||openJob(r)?'':workHistory(r))+
      (requests.length?'<section class="panel box"><h2>'+t('Quote requests','Upiti za ponudu')+'</h2>'+
        requests.map((q,i)=>'<article class="entry"><small>'+(q.kind==='spec'?t('New specification','Nova specifikacija'):repeatLabel())+'</small><div class="spread"><strong>'+date(q.date)+' · '+revisionLabel()+text(q.revision)+
          ' · '+info.quantity+' '+text(q.quantity)+'</strong><span class="flag '+(q.closed?'':'wait')+'">'+
          (q.closed?t('Closed','Zatvoreno'):t('Open','Otvoreno'))+'</span></div>'+
          (q.by?'<small>'+reviewer(q.by)+'</small>':'')+(q.note?'<p>'+text(q.note)+'</p>':'')+
          (admin&&!q.closed?btn('finish-'+i,t('Close request','Zatvori upit'),'check'):'')+'</article>').join('')+'</section>':'')+
      '<section class="panel box"><div class="spread"><h2>'+services()+'</h2>'+btn('service',t('Add entry','Dodaj zapis'),'plus')+'</div>'+
      (events.length?events.slice().sort((a,b)=>String(b.date).localeCompare(String(a.date))).map(ev=>'<article class="entry"><strong>'+date(ev.date)+'</strong>'+
      (ev.by?' · '+reviewer(ev.by):'')+'<p>'+text(ev.text)+'</p></article>').join(''):'<p>'+t('No service entries yet.','Još nema servisnih zapisa.')+'</p>')+'</section></div>'+
      '<div class="stack"><section class="panel box"><div class="spread"><h2>'+t('Technical review','Tehnička provjera')+'</h2><strong class="revision">'+revisionLabel()+text(r.revision)+'</strong></div>'+
      '<p>'+approved(r)+'</p>'+(r.approvedBy?'<p>'+reviewer(r.approvedBy)+' · '+date(r.approvedAt)+'</p>':
      '<p>'+t('The current revision needs engineering confirmation.','Trenutačna revizija čeka potvrdu stručnjaka.')+'</p>'+
      (admin?btn('approve',t('Review revision','Pregledaj reviziju'),'check'):'') )+'</section>'+
      fleet.address(r)+identification(r,qr)+
      '<section class="panel box"><h2>'+docTitle+'</h2>'+
      (files.length?files.map(f=>'<a class="doc" download href="/api/files/'+part(f.id)+'">'+icon('files')+'<span>'+text(f.name)+
        '<small>'+date(f.date)+' · '+Math.ceil(f.size/1024)+' KB</small></span>'+icon('download')+'</a>').join(''):'<p>'+t('No documents yet.','Još nema dokumenata.')+'</p>')+
      (admin?btn('upload',t('Upload PDF','Prenesi PDF'),'upload'):'')+'</section>'+
      (admin?'<section class="panel box"><div class="kicker">'+t('Roller Technic only','Samo za Roller Technic')+'</div><dl class="private">'+
        term(info.internal,r.internal)+'</dl></section>':'')+'</div></div>';
    // Browsers also use this title for PDF metadata and suggested filenames.
    document.title=t('Product passport','Putovnica proizvoda')+' · My Roller Technic';
    const modes=view.querySelectorAll('[data-twin]');
    for(const mode of modes)mode.onclick=()=>{
      for(const button of modes)button.setAttribute('aria-pressed',String(button===mode));
      $('geometry').innerHTML=twinDiagram(r,mode.dataset.twin==='end');
    };
  }
  function render() {
    chrome();
    if(path())details(record());
    else if(board.active())board.show();
    else if(safety.active())safety.show();
    else if(fleet.active())fleet.show();
    else if(reporting())report();
    else if(newLink()){
      history.replaceState(null,'','/#passports');
      dashboard();
      if(data.companies.length)edit();
    }else if(access())users();
    else dashboard();
  }
  function closeDialog() {
    if(modal.open)modal.close();
    modal.replaceChildren();
  }
  // Changing the recipient invalidates consent given for the previous address.
  modal.addEventListener('input',e=>{
    if(e.target.type==='email'){
      const consent=modal.querySelector('input[name="inviteConsent"]');
      if(consent)consent.checked=false;
    }
  });
  modal.addEventListener('change',e=>{
    if(e.target.name==='pdf')modal.querySelector('[name=reviewed]').checked=false;
  });
  modal.oncancel=e=>{if(pending)e.preventDefault();else closeDialog();};
  function ask(title,body,submit,handler,wide=false,danger=false) {
    modal.classList.toggle('wide',wide);
    modal.innerHTML='<form method="dialog" autocomplete="off"><div class="spread"><h2 id="dialog-title">'+text(title)+'</h2>'+
      '<button class="icon-only" type="button" data-action="close" aria-label="'+t('Close','Zatvori')+'">'+icon('close')+'</button></div>'+
      '<fieldset>'+body+'</fieldset><p role="alert" id="issue"></p>'+
      '<div class="actions">'+btn('close',t('Cancel','Odustani'))+'<button type="submit" class="primary'+(danger?' danger':'')+'">'+text(submit)+'</button></div></form>';
    if (!modal.open)modal.showModal();
    modal.scrollTop=0;
    const form=modal.querySelector('form');
    form.onsubmit=async e=>{
      e.preventDefault();
      if(pending)return;
      const payload=new FormData(form);
      const lock=state=>{
        pending=state;
        form.setAttribute('aria-busy',String(state));
        form.querySelectorAll('button,fieldset').forEach(el=>el.disabled=state);
      };
      lock(true);
      $('issue').textContent='';
      try {
        const result=await handler(payload);
        if(!result)return;
        closeDialog();
        if(result.path)history.replaceState(null,'',result.path);
        if(!result.skip)await load();
        if(data)toast(result.message || t('Saved.','Spremljeno.'));
      } catch(err) {
        if(err.auth)failed(err);
        else if($('issue'))$('issue').textContent=err.message;
      } finally {lock(false);}
    };
  }
  const saveText=()=>t('Save','Spremi');
  const msg=s=>'<p class="hint">'+text(s)+'</p>';
  const field = (name,val='',attr='',type='text')=>'<label>'+fieldNames()[name]+
    '<input name="'+name+'" type="'+type+'" '+attr+(type==='file'?'':' value="'+text(val)+'"')+'></label>';
  const area = (name,val='')=>'<label>'+fieldNames()[name]+'<textarea maxlength="4000" rows="4" name="'+name+'"'+(name==='note'?' required':'')+'>'+text(val)+'</textarea></label>';
  const choose = (name,options,val) => '<label>'+fieldNames()[name]+'<select required name="'+name+'">'+opts(options,val)+'</select></label>';
  const selectCompany = () => choose('companyId',[['',t('Select company','Odaberite tvrtku')],...orgs()],company);
  const lines = r => ['ref','machine','construction','cover','hardness','size','diameter','innerDiameter'].filter(k=>r[k])
    .map(k=>fieldNames(r.construction)[k]+' · '+(k==='construction'?productName(r.construction):r[k])).join('\n');
  const reviewNote = () => msg(t('Saving creates a new revision that needs engineering review.',
    'Spremanjem nastaje nova revizija koju mora provjeriti stručnjak.'));
  function edit(existing=null,imported=null,selected=null) {
    if(!data.admin){
      if(existing||data.companies.length!==1)return;
      selected=data.companies[0];
    }
    const m=existing||imported||{};
    const title=existing?t('Edit product','Uredi proizvod'):imported?t('Review local passport','Provjerite lokalnu putovnicu'):t('Add product','Dodaj proizvod');
    const legacy=!!(imported||existing&&!m.construction);
    const typeOptions=Object.entries(productNames());
    if(legacy)typeOptions.unshift(['',t('Unspecified','Nije određeno')]);
    const carry=imported?[m.cert,m.log].filter(Boolean).join('\n'):'';
    ask(title,(imported?msg(t('Check each field. Only the form values below will be shared with the selected company.',
      'Provjerite sva polja. S odabranom tvrtkom podijelit će se samo podaci iz obrasca.')):'')+
      (existing?msg(client(existing.companyId)+' · '+revisionLabel()+existing.revision):selected?msg(selected.name):selectCompany())+
      '<div class="pair product-fields"><label>'+fieldNames().construction+'<select name="construction"'+(legacy?'':' required')+'>'+
      (legacy?'':'<option value="" disabled'+(m.construction?'':' selected')+'>'+t('Select product type','Odaberite vrstu proizvoda')+'</option>')+
      opts(typeOptions,m.construction)+'</select></label>'+
      field('ref',m.ref,'required maxlength="90"')+
      ['machine','size','cover','hardness','diameter'].map(k=>field(k,m[k],'maxlength="160"')).join('')+
      field('innerDiameter',m.innerDiameter,'inputmode="decimal" maxlength="11"')+
      choose('status',Object.entries(stages()),m.status || 'active')+field('due',m.due,'','date')+'</div>'+
      '<div id="round-help">'+
      msg(t('Optional twin details. Use Ø120 × 1100 for original diameter × face length. For rollers enter core diameter, for sleeves enter bore diameter. Leave unknown dimensions blank.',
        'Neobavezni podaci za prikaz. Unesite izvorni promjer × radnu duljinu u obliku Ø120 × 1100. Za valjak unesite promjer jezgre, a za navlaku promjer provrta. Nepoznate mjere ostavite prazne.'))+'</div>'+
      (existing&&(m.diameter||m.innerDiameter)?'<label class="confirm" id="part-change" hidden><input type="checkbox" disabled required>'+
        t('The new revision will omit the roller diameter fields. Previous revisions stay unchanged.','Nova revizija izostavit će polja promjera valjka. Prethodne revizije ostaju nepromijenjene.')+'</label>':'')+
      (carry?'<details><summary>'+t('Local notes excluded from upload','Lokalne bilješke izuzete iz prijenosa')+'</summary>'+
      msg(t('After saving, add any certificate reference or service entries separately.','Nakon spremanja zasebno dodajte oznaku certifikata ili zapise o servisu.'))+
      '<p class="copy">'+text(carry)+'</p></details>':'')+
      (data.admin?'<details><summary>'+t('Private · Roller Technic only','Privatno · samo za Roller Technic')+'</summary>'+
      area('internal',existing?.internal)+'</details>':'')+
      (existing?msg(t('Changing only the status or next service date keeps the current approval. Technical changes require review.',
        'Promjena samog statusa ili datuma servisa čuva odobrenje. Tehničke promjene zahtijevaju provjeru.')):reviewNote()),
      existing?saveText():t('Create passport','Izradi putovnicu'),async fd=>{
        const obj=Object.fromEntries(fd);
        if(obj.innerDiameter?.trim()){
          const d=dimensions(obj);
          if(!obj.construction || !measure(obj.innerDiameter) || (d.outer&&!d.inner) ||
              (d.original&&measure(obj.innerDiameter)>=d.original))
            throw Error(t('Choose a roller or sleeve and enter a positive core or bore diameter smaller than the outside diameter.','Odaberite valjak ili navlaku i unesite pozitivan promjer jezgre ili provrta manji od vanjskog promjera.'));
        }
        if(selected)obj.companyId=selected.id;
        if(existing)Object.assign(obj,{companyId:existing.companyId,revision:existing.revision,opsVersion:existing.opsVersion||0});
        const result=await request(existing?'rollers/'+part(existing.id):'rollers',obj);
        return {path:!existing&&result.id?'/r/'+part(result.id):null};
      },true);
    const type=modal.querySelector('[name=construction]');
    const refreshType=()=>{
      const cylindrical=type.value? !standardPart(type.value):legacy;
      const labels=fieldNames(cylindrical?type.value:'other');
      for(const k of ['size','cover','hardness']){
        modal.querySelector('[name='+k+']').closest('label').firstChild.textContent=labels[k];
      }
      for(const k of ['diameter','innerDiameter']){
        const input=modal.querySelector('[name='+k+']');
        input.disabled=input.closest('label').hidden=!cylindrical;
      }
      $('round-help').hidden=!cylindrical;
      const change=$('part-change');
      if(change){
        const confirm=change.querySelector('input');
        confirm.checked=false;
        confirm.disabled=change.hidden=cylindrical;
      }
    };
    type.onchange=refreshType;
    refreshType();
  }
  function print(r) {
    const label=$('label');
    if(!label.firstElementChild)label.innerHTML=code(r);
    // Fail closed if the QR generator or the stylesheet hiding the record is missing.
    if(!label.querySelector('svg') || label.getClientRects().length)
      return toast(t('Refresh to load the QR label.','Osvježite stranicu za učitavanje QR oznake.'));
    window.print();
  }
  function quote(r,repeat=false) {
    if(repeat&&!r.approvedBy)return;
    const heading=repeat?repeatLabel():r.approvedBy?t('New specification','Nova specifikacija'):t('Request a quote','Zatraži ponudu');
    ask(heading,msg(client(r.companyId)+' · '+r.ref+' · '+revisionLabel()+r.revision)+
      '<details class="quote-spec" open><summary>'+t('Specification','Specifikacija')+'</summary>'+
      '<p class="copy">'+text(lines(r))+'</p></details>'+
      field('quantity',1,'min="1" max="9999" step="1" required','number')+
      '<label>'+(repeat?t('Note (optional)','Napomena (neobavezno)'):t('Technical requirements or changes','Tehnički zahtjevi ili izmjene'))+
      '<textarea name="note" maxlength="4000" rows="3"'+(!repeat&&r.approvedBy?' required':'')+'></textarea></label>'+
      msg(t('This enquiry does not place an order or change the passport.','Ovaj upit ne stvara narudžbu i ne mijenja putovnicu.'))+
      msg(data.notificationsEnabled===false?t('Email is unavailable. You can still record an enquiry here.','E-pošta nije dostupna. Upit i dalje možete spremiti u portalu.'):
        data.admin?t('Only the administrator will be notified.','Obavijest dobiva samo administrator.'):
        t('Roller Technic will receive the request. Confirmation goes to','Roller Technic primit će upit. Potvrdu šaljemo na')+' '+data.email),
      t('Send enquiry','Pošalji upit'),async fd=>{
        const note=fd.get('note').trim();
        if(!repeat&&r.approvedBy&&!note)throw Error(t('Describe the requested changes.','Opišite tražene izmjene.'));
        const result=await request('rollers/'+part(r.id)+'/requests',{
          revision:r.revision,quantity:Number(fd.get('quantity')),note,kind:repeat?'repeat':'spec',language:lang
        });
        return {message:result.delivery==='queued'?
          t('Request saved. Email queued.','Upit je spremljen. E-poruka čeka slanje.'):
          t('Request saved. Email unavailable. Do not resubmit.','Upit je spremljen. E-pošta nije dostupna. Nemojte ponavljati upit.')};
      });
  }
  const inviteLanguage=preferred=>choose('language',languages,supported(preferred)?preferred:lang);
  const loginInfo=()=>msg(t(
    'The recipient will sign in with this address and a one-time code sent by email. No password is needed.',
    'Za prijavu je dovoljna ova adresa i jednokratni kod koji stiže e-poštom. Lozinka nije potrebna.'))+
    (data.manualAccess?msg(t('Also approve this address in Cloudflare Access before inviting.',
      'Prije slanja pozivnice odobrite ovu adresu i u sustavu Cloudflare Access.')):'');
  function deliveryNotice(result,test=false) {
    if(result.delivery==='sent')return {message:test?t('Test invitation sent.','Probna pozivnica je poslana.'):
      t('Invitation sent.','Pozivnica je poslana.')};
    if(result.delivery==='failed')return {message:test?t('Test invitation failed. Try again.','Slanje probne pozivnice nije uspjelo. Pokušajte ponovno.'):
      t('Access saved. Sending failed. Resend the invitation.','Pristup je spremljen. Slanje nije uspjelo. Ponovno pošaljite pozivnicu.')};
    return {message:t('Sending invitation. Refresh to check its status.','Slanje pozivnice je u tijeku. Osvježite stranicu za provjeru.')};
  }
  function testInvitation() {
    if(!data.invitations)return;
    ask(testText(),'<strong>'+text(data.email)+'</strong>'+
      msg(t('Only your administrator address will receive this preview. Customer access stays unchanged.',
        'Probnu pozivnicu primit ćete samo na svoju administratorsku adresu. Pristup kupaca ostaje nepromijenjen.'))+
      inviteLanguage(),t('Send test','Pošalji probu'),async fd=>
        deliveryNotice(await request('invitations/test',{language:fd.get('language')}),true));
  }
  function manageMember(action,c,m) {
    const target='<strong>'+text(c.name)+'</strong>'+(m?msg(m.email):'');
    const base={companyId:c.id,email:m?.email};
    if(action==='member'&&m.active){
      const label=t('Disable access','Onemogući pristup');
      ask(label,target+msg(t('This person will lose access immediately. No email will be sent.',
        'Korisnik će odmah izgubiti pristup. Ne šalje se e-poruka.')),label,async()=>{
          await request('members',{...base,active:false});return {};
        });
      return;
    }
    const change=action==='change',resend=action==='resend',mail=!change||m?.active;
    if(mail&&!data.invitations)return;
    const title=change?changeText():resend?resendText():m?t('Restore access','Vrati pristup'):inviteText();
    const fieldHtml=(change||!m)?field(change?'newEmail':'email','','maxlength="254" required autocomplete="off"','email'):'';
    const changeInfo=change?msg(m.active?t('The old address will lose access immediately. We will invite the new address.',
      'Stara adresa odmah gubi pristup. Pozivnicu šaljemo na novu adresu.'):
      t('Access stays disabled. No invitation will be sent.','Pristup ostaje onemogućen. Pozivnica se neće poslati.')):'';
    const confirmation='<label class="confirm"><input type="checkbox" required name="inviteConsent">'+t(
      'I authorise this recipient to view this company’s passports and documents.',
      'Odobravam ovoj osobi pregled putovnica i dokumenata ove tvrtke.')+'</label>';
    ask(title,target+fieldHtml+changeInfo+(mail?inviteLanguage(m?.language)+loginInfo()+confirmation:''),
      mail?(change?t('Change and invite','Promijeni i pozovi'):inviteText()):saveText(),async fd=>{
        const language=fd.get('language')||m?.language||lang;
        let result;
        if(change){
          const newEmail=fd.get('newEmail').trim();
          if(newEmail.toLowerCase()===m.email.toLowerCase())throw Error(t('Enter a different email address.','Unesite drugu e-adresu.'));
          result=await request('members/change',{...base,newEmail,active:m.active,language});
        }else if(resend)result=await request('members/resend',{...base,language});
        else result=await request('members',{companyId:c.id,email:m?m.email:fd.get('email').trim(),active:true,language,invite:true});
        directoryFilter='all';directoryQuery='';expanded=c.id;
        return mail?deliveryNotice(result):{};
      });
  }
  function manageCompany(c,restore) {
    const title=restore?restoreText():deleteText();
    const note=restore?t('The company and its passports will be visible again. Access stays disabled until you invite each user.',
      'Tvrtka i putovnice ponovno će biti vidljive. Pristup korisnika ostaje onemogućen dok im ne pošaljete nove pozivnice.'):
      t('This immediately disables access for everyone at this company and hides its passports. You can restore it from Trash. Restoring does not reactivate access.',
        'Svi korisnici ove tvrtke odmah gube pristup, a putovnice se skrivaju. Tvrtku možete vratiti iz koša. Pristup se ne vraća automatski.');
    ask(title,'<strong>'+text(c.name)+'</strong>'+msg(note)+(restore?'':msg(t('Type the exact company name to confirm.',
      'Za potvrdu upišite točan naziv tvrtke.'))+field('name','','required maxlength="120" autocomplete="off"')),title,async fd=>{
      if(!restore&&fd.get('name').trim()!==c.name)throw Error(t('The company name does not match.','Naziv tvrtke se ne podudara.'));
      await request('companies/'+part(c.id)+(restore?'/restore':'/delete'),{name:c.name});
      if(company===c.id)company='';
      directoryFilter='all';directoryQuery='';expanded=restore?c.id:'';
      return {message:restore?t('Company restored. Access remains disabled.','Tvrtka je vraćena. Pristup ostaje onemogućen.'):
        t('Company moved to Trash. Access disabled.','Tvrtka je premještena u koš. Pristup je onemogućen.')};
    },false,!restore);
  }
  function manage(action,r) {
    if(!data.admin)return;
    const p=r?'rollers/'+part(r.id):'';
    const addCompany=t('Add company','Dodaj tvrtku');
    if(action.startsWith('finish-')&&r){
      const q=r.requests[Number(action.slice(7))];
      if(!q||q.closed)return;
      const title=t('Close request','Zatvori upit');
      ask(title,msg(r.ref+' · '+revisionLabel()+q.revision+' · '+fieldNames().quantity+' '+q.quantity)+
        msg(t('Marks this request as closed for both parties. No email will be sent.',
          'Označava upit kao zatvoren za obje strane. E-poruka se neće poslati.')),title,async()=>{
          await request('requests/'+part(q.id)+'/close',{});return {};
        });
    }
    if(action==='company')ask(addCompany,field('name','','required maxlength="120"')+msg(directoryIntro()),addCompany,async fd=>{
      const result=await request('companies',{name:fd.get('name')});
      if(result.id){company=expanded=result.id;directoryFilter='all';directoryQuery='';}
      return {};
    });
    if(access()){
      if(action==='reset-directory'||action==='trash'){
        directoryQuery='';directoryFilter=action==='trash'&&directoryFilter!=='trash'?'trash':'all';
        users();$('directory-search')?.focus();return;
      }
      if(action==='test-invitation')return testInvitation();
      const match=action.match(/^(grant|passports|roller|report|delete|restore|member|change|resend)-(\d+)$/);
      if(match){
        const [,op,index]=match;
        if(op==='restore'){
          const c=data.deletedCompanies?.[index];
          if(c)manageCompany(c,true);
          return;
        }
        const person=['member','change','resend'].includes(op);
        const m=person?data.members[index]:null;
        const c=person?data.companies.find(x=>x.id===m?.companyId):data.companies[index];
        if(!c)return;
        expanded=c.id;
        if(op==='report'){
          reportingFilters={company:c.id,kind:'',supplier:'',year:''};
          location.hash='turnaround';
        }else if(op==='passports'){
          company=c.id;filter='all';query=status='';
          location.hash='passports';
        }else if(op==='roller')edit(null,null,c);
        else if(op==='delete')manageCompany(c,false);
        else manageMember(op,c,m);
        return;
      }
    }
    if(action==='edit'&&r)edit(r);
    if(action==='approve'&&r)ask(t('Engineering approval','Tehničko odobrenje'),
      msg(client(r.companyId)+' · '+revisionLabel()+r.revision)+'<p class="copy">'+text(lines(r))+'</p>'+
      msg(t('Attached documents','Priloženi dokumenti')+' · '+(r.files||[]).map(f=>f.name).join(', '))+
      '<label class="confirm"><input type="checkbox" required>'+t('I am authorised to approve this revision and have reviewed the specification and its documents.',
        'Ovlašten sam za odobrenje ove revizije i provjerio sam specifikaciju i pripadajuće dokumente.')+'</label>'+
      msg(data.email),t('Approve revision','Odobri reviziju'),async()=>{await request(p+'/approve',{revision:r.revision});return {};});
    if(action==='upload'&&r)ask(t('Upload PDF','Prenesi PDF'),
      msg(t('Visible to','Vidljivo za')+' '+client(r.companyId)+' · '+data.filesMax/1048576+' MiB max.')+
      field('pdf','','required accept="application/pdf,.pdf"','file')+
      '<label class="confirm"><input type="checkbox" name="reviewed" required>'+t(
        'I checked this file. It contains only a certificate or technical drawing for this customer.',
        'Provjerio sam datoteku. Sadrži samo certifikat ili tehnički crtež za ovog kupca.')+'</label>'+
      reviewNote(),t('Upload PDF','Prenesi PDF'),async fd=>{
        const pdf=fd.get('pdf');
        if(!pdf.size||pdf.size>data.filesMax||pdf.name.length>180||!/\.pdf$/i.test(pdf.name))
          throw Error(t('Check the file type, size and name.','Provjerite vrstu, veličinu i naziv datoteke.'));
        const form=new FormData();form.append('file',pdf);
        await request(p+'/files',form);
        return {};
      });
  }
  document.addEventListener('click',e=>{
    const action=e.target.closest('button[data-action]')?.dataset.action;
    if(!action||pending)return;
    const r=data && record();
    if(action==='refresh') { if(!data)location.reload();else load();return; }
    if(action==='close'){closeDialog();return;}
    if(!data)return;
    if(action==='new'&&data.companies.length)return edit();
    if(action==='import'&&data.companies.length)return ask(t('Open a local passport','Otvori lokalnu putovnicu'),
      msg(t('Unlock in your browser. The file and passphrase stay on this device.','Otključajte u pregledniku. Datoteka i lozinka ostaju na uređaju.'))+
      field('file','','accept=".rtp" required','file')+field('pw','','required autocomplete="off" maxlength="256"','password'),
      t('Unlock and review','Otključaj i provjeri'),async fd=>{
        modal.querySelector('[name=pw]').value='';
        let entry;
        try {entry=await window.openRTP(fd.get('file'),fd.get('pw'));}
        catch {throw Error(t('Check the file and passphrase.','Provjerite datoteku i lozinku.'));}
        finally {fd.delete('pw');fd.delete('file');}
        edit(null,entry);
      });
    if(action==='alerts'&&data.notifications)return alertSettings();
    if(action==='job-new'&&r&&!openJob(r))return startJob(r);
    if(action.startsWith('job-')&&r){
      const [,mode,i]=action.split('-'),j=r.jobs?.[Number(i)];
      if(mode==='progress'&&j&&!j.received&&data.admin)return progressDialog(r,j);
      if(mode==='receive'&&j&&!j.received)return receiveJob(r,j);
      if(mode==='supplier'&&j&&data.admin)return assignSupplier(r,j);
      return;
    }
    if(action==='clear'){filter='all';query=company=status='';dashboard();return;}
    if(action==='locate'&&r)return fleet.edit(r);
    if(action==='quote'&&r){quote(r);return;}
    if(action==='print'&&r){print(r);return;}
    if(action==='repeat'&&r?.approvedBy)return quote(r,true);
    if(action==='service'&&r){
      ask(t('Add service entry','Dodaj servisni zapis'),msg(r.ref+' · '+client(r.companyId))+
        field('date',today(),'required','date')+area('note')+
        msg(t('Shared with the company and Roller Technic. Entries cannot be edited.','Vidljivo tvrtki i Roller Technicu. Zapisi se ne mogu mijenjati.')),
        saveText(),async fd=>{
          await request('rollers/'+part(r.id)+'/events',{date:fd.get('date'),text:fd.get('note')});return {};
        });
      return;
    }
    manage(action,r);
  });
  window.addEventListener('hashchange',()=>{if(data&&!pending){closeDialog();render();}});
  window.addEventListener('pagehide',()=>{
    document.title='My Roller Technic';$('label').replaceChildren();
    sequence++;data=null;reportingFilters={};directoryQuery=expanded='';closeDialog();view.replaceChildren();$('foot').replaceChildren();$('mast').replaceChildren();$('alerts').textContent='';
  });
  window.addEventListener('pageshow',e=>{if(e.persisted)location.reload();});
  window.matchMedia?.('(prefers-color-scheme: dark)').addEventListener?.('change',options);
  const enquiryUI={view,text,icon,heading,ask,request,toast,failed,t,btn,locale,context:()=>({data,lang})};
  const safety=makeSafety(enquiryUI),board=makeBoard(enquiryUI);
  const fleet=makeFleet({text,icon,heading,ask,request,openJob,workDay,sleeveShape,productName,saveText,btn,context:()=>({data,lang,company:t('Company','Tvrtka')})});
  options();
  load();
})();
