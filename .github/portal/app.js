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
  let lang = get('lang') || (navigator.language?.startsWith('hr') ? 'hr' : 'en');
  let theme = get('theme') || 'auto';
  let data, pending = false, toastTimer, sequence = 0;
  let filter = 'all', query = '', company = '', status = '';
  let directoryQuery='', directoryFilter='all', expanded='';
  const t = (en,hr) => lang==='hr' ? hr : en;
  const path = () => location.pathname.match(/^\/r\/([a-zA-Z0-9_-]+)\/?$/)?.[1];
  const record = () => data.rollers.find(r => r.id===path());
  const access = () => !path() && data.admin &&
    (location.hash==='#access' || (!location.hash && (data.companies.length || data.deletedCompanies?.length) && !data.rollers.length));
  const client = id => data.companies.find(c=>c.id===id)?.name || '—';
  const today = () => {
    const d = new Date();
    return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
  };
  const due = r => Boolean(r.due && r.status!=='retired' && r.due<=today());
  const date = s => {
    if (!s) return '—';
    const d = new Date(String(s).slice(0,10)+'T12:00:00');
    return isNaN(+d) ? '—' : d.toLocaleDateString(t('en-GB','hr-HR'),{day:'numeric',month:'short',year:'numeric'});
  };
  const stages = () => ({
    active:t('In use','U radu'), inspection:t('Inspection','Pregled'), repair:t('Under repair','Na popravku'),
    ready:t('Ready','Spreman'), retired:t('Retired','Izvan uporabe')
  });
  const fieldNames = () => ({
    ref:t('Roller reference','Oznaka valjka'),machine:t('Machine and position','Stroj i položaj'),
    cover:t('Covering / compound','Obloga / smjesa'),hardness:t('Shore hardness and scale','Tvrdoća i ljestvica Shore'),
    size:t('Original dimensions (mm)','Izvorne dimenzije (mm)'),diameter:t('Current diameter (mm)','Trenutačni promjer (mm)'),
    construction:t('Construction','Konstrukcija'),innerDiameter:t('Core or bore Ø (mm)','Ø jezgre ili provrta (mm)'),
    status:'Status',due:t('Next service','Sljedeći servis'),companyId:t('Company','Tvrtka'),
    internal:t('Internal technical notes','Interne tehničke bilješke'),
    quantity:t('Quantity','Količina'),language:t('Invitation language','Jezik pozivnice'),
    newEmail:t('New work email','Nova poslovna e-adresa'),
    name:t('Company name','Naziv tvrtke'),email:t('Work email','Poslovna e-adresa'),date:t('Service date','Datum servisa'),
    note:t('Work performed or observation','Obavljeni radovi ili zapažanja'),file:t('Local passport (.rtp)','Lokalna putovnica (.rtp)'),
    pw:t('Passport passphrase','Lozinka putovnice'),pdf:t('PDF document','PDF dokument')
  });
  const paths = {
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
  const services = () => t('Service history','Povijest servisa');
  const approved = r => '<span class="flag '+(r.approvedBy?'ok':'wait')+'">'+shortApproval(r)+'</span>';
  const state = r => '<span class="flag '+(r.status==='active'||r.status==='ready'?'ok':r.status==='repair'?'wait':'')+'">'+text(stages()[r.status])+'</span>';
  const next = r => '<span class="'+(due(r)?'late':'')+'">'+date(r.due)+(due(r)?' · '+t('Due','Dospjelo'):'')+'</span>';
  const options = () => {
    document.documentElement.lang = lang;
    document.documentElement.dataset.theme = theme==='auto'
      ? (window.matchMedia?.('(prefers-color-scheme: dark)').matches?'dark':'light') : theme;
  };
  function setMenu(open) {
    const toggle=$('menu-toggle');
    if(!toggle)return;
    toggle.setAttribute('aria-expanded',String(open));
    toggle.setAttribute('aria-label',open?t('Close menu','Zatvori izbornik'):t('Menu','Izbornik'));
    toggle.innerHTML=icon(open?'close':'menu');
  }
  const menuOpen=()=>$('menu-toggle')?.getAttribute('aria-expanded')==='true';
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&menuOpen()){setMenu(false);$('menu-toggle').focus();}
  });
  for(const event of ['click','focusin'])document.addEventListener(event,e=>{
    if(menuOpen()&&(!e.composedPath().includes($('mast'))||(event==='click'&&e.target.closest('#mast a'))))setMenu(false);
  });
  window.matchMedia?.('(max-width: 991px)').addEventListener?.('change',()=>setMenu(false));
  function chrome() {
    options();
    const admin = data?.admin;
    const site='https://rollertechnic.hr/'+t('','hr/');
    const language=t('Language','Jezik'), appearance=t('Theme','Tema'), signOut=t('Sign out','Odjava');
    $('mast').innerHTML = '<div class="bar"><a class="brand" href="/"><img class="logo" width="220" height="33" src="/logo.svg" alt="Roller Technic"></a>'+
      '<button type="button" id="menu-toggle" aria-controls="site-menu" aria-expanded="false"></button>'+
      '<div id="site-menu">'+(admin?'<nav aria-label="'+t('Main navigation','Glavni izbornik')+'">'+
      '<a href="/#passports" '+(!access()?'aria-current="page"':'')+'>'+t('Passports','Putovnice')+'</a>'+
      '<a href="/#access" '+(access()?'aria-current="page"':'')+'>'+t('Companies & access','Tvrtke i pristup')+'</a></nav>':'')+
      '<div class="settings">'+
      '<label class="pref">'+icon('language')+'<span>'+language+'</span><select id="language" aria-label="'+language+'">'+opts([['en','EN'],['hr','HR']],lang)+'</select></label>'+
      '<label class="pref appearance"><span id="theme-icon">'+icon(theme)+'</span><span>'+appearance+'</span>'+
      '<select id="theme" aria-label="'+appearance+'">'+opts([['auto',t('Automatic','Automatski')],['light',t('Light','Svijetla')],['dark',t('Dark','Tamna')]],theme)+'</select></label>'+
      '<a href="/logout" class="logout" title="'+signOut+'" aria-label="'+signOut+'">'+icon('exit')+signOut+'</a></div></div></div>';
    setMenu(false);
    $('menu-toggle').onclick=()=>setMenu(!menuOpen());
    $('foot').innerHTML='<a href="'+site+'" rel="noreferrer"><img class="logo" width="220" height="33" src="/logo.svg" alt="Roller Technic"></a>'+
      '<span>'+(data?text(data.email)+' · '+(admin?'Administrator':t('Customer','Korisnik')):'My Roller Technic')+
      '</span><a href="'+site+'privacy-and-terms/privacy-policy.html" rel="noreferrer">'+t('Privacy policy','Pravila privatnosti')+'</a>';
    $('theme').onchange=e=>{theme=e.target.value;set('theme',theme);options();$('theme-icon').innerHTML=icon(theme);};
    $('language').onchange=e=>{
      const open=menuOpen();
      lang=e.target.value;set('lang',lang);data?render():load();
      if(open)setMenu(true);
      $('language').focus({preventScroll:true});
    };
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
    if(res.status===422)throw Error(t('Keep this record technical. Send other details by email.',
      'Unesite samo tehničke podatke. Ostale detalje pošaljite e-poštom.'));
    if(res.status===400 && url.startsWith('members'))throw Error(t('Check the work email and use a customer address.',
      'Provjerite poslovnu e-adresu i unesite adresu kupca.'));
    if(res.status===409 && url.startsWith('members'))throw Error(t(
      'Check whether this email is already registered. Refresh the company before retrying.',
      'Provjerite je li adresa već registrirana. Osvježite podatke o tvrtki prije ponovnog pokušaja.'));
    if(res.status===429)throw Error(t('Please wait a minute before trying again.',
      'Pričekajte trenutak pa pokušajte ponovno.'));
    if(res.status===503)throw Error(t('Service temporarily unavailable. Refresh to check the status before retrying.',
      'Usluga je privremeno nedostupna. Osvježite stranicu i provjerite stanje prije ponovnog pokušaja.'));
    if(res.status===409)throw Error(t('This entry already exists or has changed. Refresh and check the latest version.',
      'Ovaj zapis već postoji ili je izmijenjen. Osvježite stranicu i provjerite zadnju verziju.'));
    if(!res.ok || !answer || (payload && answer.ok!==true))throw Error(answer?.error || t('Unable to complete this request.','Zahtjev nije moguće izvršiti.'));
    return answer;
  }
  function failed(e) {
    data=null;closeDialog();chrome();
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
    /\b(?:sle+v(?:es?)?|tuljac|tuljci|navlak[aeu])\b/i.test(r.ref);
  const formName = sleeve => sleeve?t('Sleeve','Navlaka'):t('Roller','Valjak');
  const innerName = sleeve => sleeve?t('Bore Ø','Promjer provrta'):t('Core Ø','Promjer jezgre');
  const measure = s => {
    const raw=String(s||'').trim();
    if(!/^\d{1,6}(?:[.,]\d{1,4})?$/.test(raw))return null;
    return Number(raw.replace(',','.'))||null;
  };
  const decimal = n => n.toLocaleString(t('en-GB','hr-HR'),{useGrouping:false,maximumFractionDigits:4});
  const mm = n => n ? decimal(n)+' mm' : '—';
  function dimensions(r) {
    const current=measure(String(r.diameter||'').replace(/^\s*[Øø⌀]\s*/,'').replace(/mm\s*$/i,''));
    const size=String(r.size||'').trim().match(/^[Øø⌀]\s*([\d.,]+)\s*(?:mm)?\s*(?:[x×]\s*([\d.,]+)\s*(?:mm)?)?$/i);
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
  function identification(r) {
    return '<section class="panel box identification"><div><h2>'+t('QR label','QR oznaka')+'</h2>'+
      '<p>'+t('Scan to open the latest revision. Only authorised users can view this passport.',
      'Skenirajte za najnoviju reviziju. Putovnica je dostupna samo ovlaštenim korisnicima.')+'</p>'+
      '<strong>'+text(shortId(r))+'</strong></div><span class="code" role="img" aria-label="'+t('Passport QR code','QR kod putovnice')+'">'+
      code(r)+'</span></section>';
  }
  function roller(r={}) {
    return '<svg class="roller" aria-hidden="true" viewBox="0 0 350 150">'+
      '<use href="#rt-'+(sleeveShape(r)?'sleeve':'roller')+'"/></svg>';
  }
  const openCount = r => (r.requests||[]).filter(q=>!q.closed).length;
  const repeatLabel = () => t('Request repeat quote','Ponovi upit za ponudu');
  function dashboard() {
    const admin=data.admin;
    const intro=heading(t('Roller passports','Putovnice valjaka'),
      btn('refresh',t('Refresh','Osvježi'),'refresh')+
      (admin?(data.companies.length?btn('import',t('Import .rtp','Uvezi .rtp'),'upload')+
      btn('new',t('New roller','Novi valjak'),'plus','primary'):btn('company',t('Add company','Dodaj tvrtku'),'plus','primary')):''),
      admin?'My Roller Technic':data.companies.map(c=>c.name).join(' · '));
    const names=[[ 'all',t('All rollers','Svi valjci')],['due',t('Service due','Za servis')],['review',t('Awaiting review','Čeka provjeru')]];
    if(admin)names.push(['quotes',t('Open quote requests','Otvoreni upiti')]);
    const compact={all:t('All','Svi'),due:t('Service','Servis'),review:t('Review','Provjera'),quotes:t('Requests','Upiti')};
    const filters=t('Filters','Filtri');
    view.innerHTML=intro+'<div class="panel stats">'+names.map(([id,name])=>'<button type="button" data-filter="'+id+'">'+
      '<span class="long">'+name+'</span><span class="brief" aria-hidden="true">'+compact[id]+'</span><strong></strong></button>').join('')+'</div><section class="library passports"><div class="filters">'+
      '<label class="find">'+icon('search')+'<input id="search" type="search" value="'+text(query)+'" aria-label="'+t('Search rollers','Traži valjke')+
      '" placeholder="'+t('Find rollers or sleeves','Traži valjke i navlake')+'"></label>'+
      '<button type="button" id="show-filters" aria-label="'+filters+'" aria-controls="filter-fields" aria-expanded="'+Boolean(company||status)+'">'+icon('filter')+'<span></span></button>'+
      '<div id="filter-fields">'+
      (admin?'<select id="company" aria-label="'+fieldNames().companyId+'">'+opts([['',t('All companies','Sve tvrtke')],...orgs()],company)+'</select>':'')+
      '<select id="status" aria-label="Status">'+opts([['',t('All statuses','Svi statusi')],...Object.entries(stages())],status)+'</select></div></div>'+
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
  const rollerSearch=s=>fold(s).replace(/[ø⌀]\s*(?=\d)/g,'').replace(/\s*[×x]\s*(?=\d)/g,'x');
  function rows() {
    const active=[status,company].filter(Boolean).length;
    $('show-filters').querySelector('span').textContent=active||'';
    $('show-filters').setAttribute('aria-label',t('Filters','Filtri')+(active?' · '+active:''));
    const needle=rollerSearch(query.trim());
    const items=data.rollers.filter(r=>(!company||r.companyId===company)&&(!status||r.status===status)&&
      (!needle||rollerSearch([shortId(r),r.ref,r.machine,r.cover,r.size,r.diameter,r.innerDiameter,r.hardness,client(r.companyId)].join(' ')).includes(needle)));
    const sets={all:items,quotes:items.filter(openCount),due:items.filter(due),review:items.filter(r=>!r.approvedBy&&r.status!=='retired')};
    for(const tab of view.querySelectorAll('[data-filter]')) {
      tab.setAttribute('aria-pressed',String(filter===tab.dataset.filter));
      tab.querySelector('strong').textContent=tab.dataset.filter==='quotes' ?
        sets.quotes.reduce((sum,r)=>sum+openCount(r),0) : sets[tab.dataset.filter].length;
    }
    if(!sets[filter].length) {
      const empty=!data.rollers.length;
      $('rows').innerHTML='<div class="empty center">'+(empty?roller():'')+'<h2>'+
        (empty?t('No roller passports yet','Još nema putovnica valjaka'):t('No matching rollers','Nema odgovarajućih valjaka'))+'</h2>'+
        (empty && data.admin?'<p>'+t('Select a company when you create the first roller passport.',
          'Pri izradi prve putovnice valjka odaberite tvrtku.')+'</p><a class="btn" href="/#access">'+
          t('Companies & access','Tvrtke i pristup')+icon('arrow')+'</a>':empty?'':btn('clear',t('Clear filters','Očisti filtre')))+'</div>';
      return;
    }
    $('rows').innerHTML='<div class="row legend"><span>'+t('Roller / machine','Valjak / stroj')+'</span><span>'+t('Covering','Obloga')+'</span><span>Status</span>'+
      '<span>'+fieldNames().due+'</span><span>'+t('Specification','Specifikacija')+'</span></div>'+
      sets[filter].map(r=>'<a class="row" href="/r/'+part(r.id)+'"><span class="identity"><span class="thumb">'+roller(r)+'</span><span><strong>'+text(r.ref)+'</strong>'+
      (data.admin&&openCount(r)?'<small class="late">'+t('Open requests','Otvoreni upiti')+' · '+openCount(r)+'</small>':'')+
      (data.admin?'<small class="owner">'+text(client(r.companyId))+'</small>':'')+
      (r.machine?'<small>'+text(r.machine)+'</small>':'')+'</span></span>'+
      '<span class="cover'+(!r.cover&&!r.hardness&&!r.diameter?' blank':'')+'">'+text(r.cover||'—')+'<small>'+text([r.hardness,r.diameter?'Ø\u00a0'+r.diameter+'\u00a0mm':''].filter(Boolean).join(' · '))+'</small></span>'+
      '<span class="stage">'+state(r)+'</span><span class="due'+(r.due?'':' blank')+'"><small class="mobile">'+fieldNames().due+'</small>'+next(r)+'</span><span class="approval">'+approved(r)+'</span>'+icon('arrow')+'</a>').join('');
  }
  const fold = s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d');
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
    directory.sort((a,b)=>a.name.localeCompare(b.name,t('en','hr'),{sensitivity:'base',numeric:true}));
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
              btn('roller-'+c.i,t('New roller','Novi valjak'),'plus'))+btn('grant-'+c.i,inviteText(),'mail','primary',!data.invitations)+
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
  function details(r) {
    if(!r)return notice(t('Passport unavailable','Putovnica nije dostupna'),t('Check the label or contact Roller Technic.','Provjerite oznaku ili kontaktirajte Roller Technic.'),false);
    const admin=data.admin;
    const term = (label,value) => '<div><dt>'+text(label)+'</dt><dd>'+text(value||'—')+'</dd></div>';
    const info=fieldNames();
    const files=r.files||[],events=r.events||[],requests=r.requests||[];
    const eligible=r.approvedBy;
    const docTitle=t('Certificates & drawings','Certifikati i crteži');
    const reviewer=who=>who==='Customer'?t('Customer','Korisnik'):text(who);
    view.innerHTML='<div class="spread passport-nav"><a href="/" class="back">'+icon('back')+t('All passports','Sve putovnice')+'</a>'+
      btn('refresh',t('Refresh','Osvježi'),'refresh')+'</div>'+
      heading(r.ref,btn('print',t('Print QR label','Ispiši QR oznaku'),'qr')+
      (admin?btn('edit',t('Edit roller','Uredi valjak'),'edit'):'')+
      btn('quote',eligible?t('New specification','Nova specifikacija'):t('Request a quote','Zatraži ponudu'),'arrow',eligible?'':'primary')+
      (eligible?btn('repeat',repeatLabel(),'plus','primary'):''),client(r.companyId))+
      '<div class="columns"><div class="stack"><section class="panel">'+twin(r)+
      '<div class="box"><div class="spread"><div><div class="kicker">'+info.machine+'</div><h2>'+text(r.machine||'—')+'</h2></div>'+state(r)+'</div>'+
      '<dl class="ruled">'+['cover','hardness','size','diameter'].map(k=>term(info[k],r[k])).join('')+
      (r.innerDiameter?term(innerName(sleeveShape(r))+' (mm)',r.innerDiameter):'')+'</dl>'+
      '<div class="spread ruled"><strong>'+info.due+'</strong>'+next(r)+'</div></div></section>'+
      (requests.length?'<section class="panel box"><h2>'+t('Repeat quote requests','Ponovljeni upiti za ponudu')+'</h2>'+
        requests.map((q,i)=>'<article class="entry"><div class="spread"><strong>'+date(q.date)+' · Rev. '+text(q.revision)+
          ' · '+info.quantity+' '+text(q.quantity)+'</strong><span class="flag '+(q.closed?'':'wait')+'">'+
          (q.closed?t('Closed','Zatvoreno'):t('Open','Otvoreno'))+'</span></div>'+
          (q.by?'<small>'+reviewer(q.by)+'</small>':'')+(q.note?'<p>'+text(q.note)+'</p>':'')+
          (admin&&!q.closed?btn('finish-'+i,t('Close request','Zatvori upit'),'check'):'')+'</article>').join('')+'</section>':'')+
      '<section class="panel box"><div class="spread"><h2>'+services()+'</h2>'+btn('service',t('Add entry','Dodaj zapis'),'plus')+'</div>'+
      (events.length?events.slice().sort((a,b)=>String(b.date).localeCompare(String(a.date))).map(ev=>'<article class="entry"><strong>'+date(ev.date)+'</strong>'+
      (ev.by?' · '+reviewer(ev.by):'')+'<p>'+text(ev.text)+'</p></article>').join(''):'<p>'+t('No service entries yet.','Još nema servisnih zapisa.')+'</p>')+'</section></div>'+
      '<div class="stack"><section class="panel box"><div class="spread"><h2>'+t('Technical review','Tehnička provjera')+'</h2><strong class="revision">Rev. '+text(r.revision)+'</strong></div>'+
      '<p>'+approved(r)+'</p>'+(r.approvedBy?'<p>'+reviewer(r.approvedBy)+' · '+date(r.approvedAt)+'</p>':
      '<p>'+t('The current revision needs engineering confirmation.','Trenutačna revizija čeka potvrdu stručnjaka.')+'</p>'+
      (admin?btn('approve',t('Review revision','Pregledaj reviziju'),'check'):'') )+'</section>'+
      identification(r)+
      '<section class="panel box"><h2>'+docTitle+'</h2>'+
      (files.length?files.map(f=>'<a class="doc" download href="/api/files/'+part(f.id)+'">'+icon('files')+'<span>'+text(f.name)+
        '<small>'+date(f.date)+' · '+Math.ceil(f.size/1024)+' KB</small></span>'+icon('download')+'</a>').join(''):'<p>'+t('No documents yet.','Još nema dokumenata.')+'</p>')+
      (admin?btn('upload',t('Upload PDF','Prenesi PDF'),'upload'):'')+'</section>'+
      (admin?'<section class="panel box"><div class="kicker">'+t('Roller Technic only','Samo za Roller Technic')+'</div><dl class="private">'+
        term(info.internal,r.internal)+'</dl></section>':'')+'</div></div>';
    const modes=view.querySelectorAll('[data-twin]');
    for(const mode of modes)mode.onclick=()=>{
      for(const button of modes)button.setAttribute('aria-pressed',String(button===mode));
      $('geometry').innerHTML=twinDiagram(r,mode.dataset.twin==='end');
    };
  }
  function render() {
    chrome();
    if(path())details(record());
    else if(access())users();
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
    .map(k=>fieldNames()[k]+' · '+(k==='construction'?formName(sleeveShape(r)):r[k])).join('\n');
  const reviewNote = () => msg(t('Saving creates a new revision that needs engineering review.',
    'Spremanjem nastaje nova revizija koju mora provjeriti stručnjak.'));
  function edit(existing=null,imported=null,selected=null) {
    const m=existing||imported||{};
    const title=existing?t('Edit roller','Uredi valjak'):imported?t('Review local passport','Provjerite lokalnu putovnicu'):t('New roller','Novi valjak');
    const carry=imported?[m.cert,m.log].filter(Boolean).join('\n'):'';
    ask(title,(imported?msg(t('Check each field. Only the form values below will be shared with the selected company.',
      'Provjerite sva polja. S odabranom tvrtkom podijelit će se samo podaci iz obrasca.')):'')+
      (existing?msg(client(existing.companyId)+' · Rev. '+existing.revision):selected?msg(selected.name):selectCompany())+
      '<div class="pair">'+['ref','machine','cover','hardness','size','diameter'].map(k=>field(k,m[k],k==='ref'?'required maxlength="90"':'maxlength="160"')).join('')+
      choose('status',Object.entries(stages()),m.status || 'active')+field('due',m.due,'','date')+'</div>'+
      '<div class="pair"><label>'+fieldNames().construction+'<select name="construction">'+
      opts([['',t('Unspecified','Nije određeno')],['roller',formName(false)],['sleeve',formName(true)]],m.construction)+'</select></label>'+
      field('innerDiameter',m.innerDiameter,'inputmode="decimal" maxlength="11"')+'</div>'+
      msg(t('Optional twin details. Use Ø120 × 1100 for original diameter × face length. For rollers enter core diameter, for sleeves enter bore diameter. Leave unknown dimensions blank.',
        'Neobavezni podaci za prikaz. Unesite izvorni promjer × radnu duljinu u obliku Ø120 × 1100. Za valjak unesite promjer jezgre, a za navlaku promjer provrta. Nepoznate mjere ostavite prazne.'))+
      (carry?'<details><summary>'+t('Local notes excluded from upload','Lokalne bilješke izuzete iz prijenosa')+'</summary>'+
      msg(t('After saving, add any certificate reference or service entries separately.','Nakon spremanja zasebno dodajte oznaku certifikata ili zapise o servisu.'))+
      '<p class="copy">'+text(carry)+'</p></details>':'')+
      '<details><summary>'+t('Private · Roller Technic only','Privatno · samo za Roller Technic')+'</summary>'+
      area('internal',existing?.internal)+'</details>'+reviewNote(),
      existing?saveText():t('Create passport','Izradi putovnicu'),async fd=>{
        const obj=Object.fromEntries(fd);
        if(obj.innerDiameter.trim()){
          const d=dimensions(obj);
          if(!obj.construction || !measure(obj.innerDiameter) || (d.outer&&!d.inner) ||
              (d.original&&measure(obj.innerDiameter)>=d.original))
            throw Error(t('Choose a construction and enter a positive core or bore diameter smaller than the outside diameter.',
              'Odaberite konstrukciju i unesite pozitivan promjer jezgre ili provrta manji od vanjskog promjera.'));
        }
        if(selected)obj.companyId=selected.id;
        if(existing)Object.assign(obj,{companyId:existing.companyId,revision:existing.revision});
        const result=await request(existing?'rollers/'+part(existing.id):'rollers',obj);
        return {path:!existing&&result.id?'/r/'+part(result.id):null};
      },true);
  }
  function print(r) {
    const qr=code(r);
    if(!qr)return toast(t('Refresh to load the QR label.','Osvježite stranicu za učitavanje QR oznake.'));
    const label=$('label');
    label.innerHTML='<img class="logo" src="/logo.svg" alt="Roller Technic"><strong>'+text(shortId(r))+'</strong>'+
      qr+'<small>'+text(location.host)+'</small>';
    document.body.classList.add('printing');
    try {window.print();}finally {document.body.classList.remove('printing');label.replaceChildren();}
  }
  function quote(r) {
    const url='https://rollertechnic.hr/'+t('','hr/')+'contact-and-quote.html';
    ask(t('Review quote details','Provjerite podatke za ponudu'),
      msg(t('Copy these details and paste them into the public quote form. Review your request before sending.',
          'Kopirajte podatke i zalijepite ih u javni obrazac za upit. Provjerite upit prije slanja.'))+
      '<textarea rows="8" id="copy" aria-label="'+t('Quote details','Podaci za ponudu')+'">'+text(lines(r))+'</textarea>'+
      '<a class="back" rel="noopener noreferrer" href="'+url+'" target="_blank">'+t('Open quote form','Otvori obrazac za upit')+icon('arrow')+'</a>',
      t('Copy details','Kopiraj podatke'),async()=>{
        try {
          await navigator.clipboard.writeText($('copy').value);
          $('issue').textContent=t('Copied. Open the quote form above.','Kopirano. Otvorite obrazac iznad.');
          $('issue').classList.add('success');
        } catch {
          $('copy').focus();$('copy').select();
          $('issue').textContent=t('Select and copy the text manually.','Označite i kopirajte tekst ručno.');
        }
      });
  }
  const inviteLanguage=preferred=>choose('language',[['hr','Hrvatski'],['en','English']],preferred||lang);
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
      ask(title,msg(r.ref+' · Rev. '+q.revision+' · '+fieldNames().quantity+' '+q.quantity)+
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
      const match=action.match(/^(grant|passports|roller|delete|restore|member|change|resend)-(\d+)$/);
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
        if(op==='passports'){
          company=c.id;filter='all';query=status='';
          location.hash='passports';
        }else if(op==='roller')edit(null,null,c);
        else if(op==='delete')manageCompany(c,false);
        else manageMember(op,c,m);
        return;
      }
    }
    if(action==='new')edit();
    if(action==='edit'&&r)edit(r);
    if(action==='import')ask(t('Open a local passport','Otvori lokalnu putovnicu'),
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
    if(action==='approve'&&r)ask(t('Engineering approval','Tehničko odobrenje'),
      msg(client(r.companyId)+' · Rev. '+r.revision)+'<p class="copy">'+text(lines(r))+'</p>'+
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
    if(action==='clear'){filter='all';query=company=status='';dashboard();return;}
    if(action==='quote'&&r){quote(r);return;}
    if(action==='print'&&r){print(r);return;}
    if(action==='repeat'&&r?.approvedBy){
      ask(repeatLabel(),msg(client(r.companyId)+' · '+r.ref+' · Rev. '+r.revision)+
        field('quantity',1,'min="1" max="9999" step="1" required','number')+
        '<label>'+t('Note (optional)','Napomena (neobavezno)')+'<textarea name="note" maxlength="4000" rows="3"></textarea></label>'+
        msg(t('This records a request for the approved specification in the portal only. It sends no email and places no order.',
          'Upit za odobrenu specifikaciju sprema se samo na portalu. Ne šalje se e-poruka niti se izrađuje narudžba.')),
        t('Record request','Spremi upit'),async fd=>{
          await request('rollers/'+part(r.id)+'/requests',{revision:r.revision,quantity:Number(fd.get('quantity')),note:fd.get('note').trim()});
          return {message:t('Request recorded in the portal.','Upit je spremljen na portalu.')};
        });
      return;
    }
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
    sequence++;data=null;directoryQuery=expanded='';closeDialog();view.replaceChildren();$('foot').replaceChildren();$('mast').replaceChildren();$('alerts').textContent='';
  });
  window.addEventListener('pageshow',e=>{if(e.persisted)location.reload();});
  window.matchMedia?.('(prefers-color-scheme: dark)').addEventListener?.('change',options);
  options();
  load();
})();
