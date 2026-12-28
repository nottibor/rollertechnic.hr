// This board has its own admin endpoint. No enquiries, searches or notes enter
// browser storage, the client-facing passport state or the drag clipboard.
function makeBoard({view,text,icon,heading,ask,request,toast,failed,t,btn,locale,context}) {
  const labels={
    nav:['Enquiries','Upiti','Anfragen','Richieste','Упити','询价','Demandes','Consultas','Zapytania'],
    title:['Customer enquiries','Upiti kupaca','Kundenanfragen','Richieste dei clienti','Упити купаца','客户询价','Demandes clients','Consultas de clientes','Zapytania klientów'],
    new:['New','Novi','Neu','Nuove','Нови','新询价','Nouvelles','Nuevas','Nowe'],
    review:['In review','U obradi','In Prüfung','In esame','У обради','处理中','À étudier','En revisión','W trakcie analizy'],
    waiting:['Awaiting reply','Čeka se odgovor','Antwort ausstehend','In attesa di risposta','Чека се одговор','等待回复','En attente','En espera','Oczekują na odpowiedź'],
    sent:['Quote sent','Ponuda poslana','Angebot versandt','Offerta inviata','Понуда послата','已报价','Devis envoyé','Presupuesto enviado','Wysłano ofertę'],
    done:['Done','Završeni','Erledigt','Completate','Завршени','已完成','Terminées','Resueltas','Zakończone'],
    allKinds:['All types','Sve vrste','Alle Arten','Tutti i tipi','Све врсте','所有类型','Tous les types','Todos los tipos','Wszystkie rodzaje'],
    allSources:['All sources','Svi izvori','Alle Quellen','Tutte le fonti','Сви извори','所有来源','Toutes les sources','Todos los canales','Wszystkie źródła'],
    website:['Website','Web-stranica','Website','Sito web','Веб-сајт','网站','Site web','Sitio web','Strona WWW'],
    portal:['Portal','Portal','Portal','Portale','Портал','门户','Portail','Portal','Portal'],
    web:['General','Opći upit','Allgemein','Generale','Општи упит','常规询价','Demande générale','General','Ogólne'],
    glasses:['Safety glasses','Zaštitne naočale','Schutzbrillen','Occhiali di protezione','Заштитне наочаре','防护眼镜','Lunettes de protection','Gafas de seguridad','Okulary ochronne'],
    repeat:['Repeat request','Ponovljeni upit','Folgeanfrage','Richiesta ripetuta','Поновљени упит','再次询价','Renouvellement','Repetición','Ponowne zapytanie'],
    search:['Search enquiries','Pretraži upite','Anfragen suchen','Cerca richieste','Претражи упите','搜索询价','Rechercher une demande','Buscar consultas','Szukaj zapytań'],
    attachments:['Attachments in email','Privici u e-pošti','Anhänge in der E-Mail','Allegati nell’email','Прилози у имејлу','邮件附件','Pièces jointes dans l’e-mail','Adjuntos en el correo','Załączniki w e-mailu'],
    memo:['Private note','Privatna bilješka','Private Notiz','Nota privata','Приватна белешка','私人备注','Note privée','Nota privada','Notatka prywatna'],
    column:['Column','Stupac','Spalte','Colonna','Колона','分栏','Colonne','Columna','Kolumna'],
    open:['Open passport','Otvori putovnicu','Pass öffnen','Apri passaporto','Отвори пасош','打开产品档案','Ouvrir le passeport','Abrir pasaporte','Otwórz paszport'],
    note:['Moving a card only updates this private board. It never emails customers or closes their requests.',
      'Premještanje kartice mijenja samo ovu privatnu ploču. Kupcu se ne šalje poruka i upit se ne zatvara.',
      'Verschieben ändert nur dieses private Board. Anfragen bleiben offen und Kunden erhalten keine E-Mail.',
      'Spostare una scheda aggiorna solo questa bacheca privata. La richiesta resta aperta e il cliente non riceve email.',
      'Померање картице мења само ову приватну таблу. Купцу се не шаље порука и упит се не затвара.',
      '移动卡片只会更新私人看板，不会向客户发送邮件或关闭客户的询价。',
      'Déplacer une fiche modifie uniquement ce tableau privé. La demande reste ouverte et le client ne reçoit aucun e-mail.',
      'Mover una tarjeta solo actualiza este tablero privado. No se envían correos ni se cierran las consultas.',
      'Przeniesienie karty zmienia tylko prywatną tablicę. Nie zamyka zapytania ani nie wysyła wiadomości do klienta.'],
    empty:['New enquiries from the website and portal will appear here.','Ovdje će se pojaviti novi upiti s web-stranice i portala.',
      'Neue Anfragen über Website und Portal erscheinen hier.','Le nuove richieste dal sito e dal portale appariranno qui.',
      'Овде ће се појавити нови упити са сајта и портала.','网站和门户收到的新询价将在此显示。','Les nouvelles demandes du site et du portail apparaîtront ici.',
      'Aquí aparecerán las nuevas consultas del sitio web y del portal.','Tutaj pojawią się nowe zapytania ze strony i portalu.'],
    none:['No matching enquiries','Nema odgovarajućih upita','Keine passenden Anfragen','Nessuna richiesta corrispondente','Нема одговарајућих упита','无匹配的询价','Aucune demande correspondante','No hay consultas coincidentes','Brak pasujących zapytań'],
    clear:['Clear filters','Poništi filtre','Filter löschen','Azzera filtri','Поништи филтере','清除筛选','Effacer les filtres','Restablecer filtros','Wyczyść filtry']
  };
  const tr=key=>key==='spec'?t('New specification','Nova specifikacija'):labels[key][['en','hr','de','it','sr','zh','fr','es','pl'].indexOf(context().lang)];
  const symbols={
    board:'M3 4h18v16H3zM9 4v16M15 4v16M5.8 7h.4m5.6 0h.4m5.6 0h.4M5.8 10h.4m11.6 0h.4',
    lock:'M5 10h14v11H5zM8 10V7a4 4 0 1 1 8 0v3m-4 4v3',
    glasses:'M2 12l2-7h2m16 7-2-7h-2m-8 8a3 3 0 0 1 4 0M2 14a4 4 0 1 0 8 0 4 4 0 1 0-8 0m12 0a4 4 0 1 0 8 0 4 4 0 1 0-8 0',
    repeat:'M5 11a5 5 0 0 1 5-5h9m-3-3 3 3-3 3M19 13a5 5 0 0 1-5 5H5m3 3-3-3 3-3',
    memo:'M5 3h14v12l-6 6H5zM13 21v-6h6M9 7h6m-6 4h4'
  };
  const glyph=key=>'<svg class="ic" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+symbols[key]+'"/></svg>';
  const stages=['new','review','waiting','sent','done'], kinds=['web','glasses','repeat','spec'], sources=['website','portal'];
  const boardRoute=()=>/^#board(?:\/(RT-[A-F0-9]{8}(?:[A-F0-9]{4})?))?$/.exec(location.hash);
  const active=()=>context().data?.admin===true&&location.pathname==='/'&&!!boardRoute();
  const nav=()=>context().data?.admin?'<a href="/#board" '+(active()?'aria-current="page"':'')+'>'+glyph('board')+'<span class="rail-name">'+tr('nav')+'</span></a>':'';
  const option=(key,selected)=>'<option value="'+key+'"'+(key===selected?' selected':'')+'>'+tr(key)+'</option>';
  const filter=(name,values)=>'<select aria-label="'+tr(name)+'" class="kb-'+name+'"><option value="">'+tr(name)+'</option>'+values.map(v=>option(v)).join('')+'</select>';
  const normalize=s=>String(s).normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[đð]/g,'d').replace(/ł/g,'l');
  const badge=kind=>'<span class="kb-badge" data-kind="'+kind+'">'+(kind==='web'?icon('mail'):kind==='spec'?icon('files'):glyph(kind))+tr(kind)+'</span>';
  const owner=c=>c.company||c.name||c.email||tr(c.kind);
  const quantity=c=>c.quantity?'<span class="kb-qty" title="'+t('Quantity','Količina')+'">× '+text(c.quantity)+'</span>':'';
  const formats=()=>[
    new Intl.DateTimeFormat(locale(),{day:'numeric',month:'short'}),
    new Intl.DateTimeFormat(locale(),{dateStyle:'medium',timeStyle:'short'})
  ];
  const date=(c,formats,full=false)=>{
    const d=new Date(c.createdAt);
    if(!Number.isFinite(+d))return '';
    const long=formats[1].format(d);
    return '<time datetime="'+d.toISOString()+'" title="'+text(long)+'">'+text(full||d.getFullYear()!==new Date().getFullYear()?long:formats[0].format(d))+'</time>';
  };
  const card=(c,i,dates)=>'<button type="button" draggable="true" class="kb-card" data-index="'+i+'">'+
    '<span class="kb-tagline">'+badge(c.kind)+(c.memo?'<span title="'+tr('memo')+'">'+glyph('memo')+'</span>':'')+'</span>'+
    '<strong>'+text(owner(c))+'</strong><span class="kb-reference">'+text(c.title||c.note||'—')+'</span>'+
    '<span class="kb-meta"><span>'+tr(c.source)+'</span>'+quantity(c)+date(c,dates)+'</span></button>';
  function detail(c,dates) {
    const email=String(c.email||'').trim(),phone=String(c.phone||'').trim();
    const contact=[
      c.name&&c.name!==owner(c)?text(c.name):'',
      /^[\w.+-]+@[\w.-]+$/.test(email)?'<a href="mailto:'+text(email)+'">'+text(email)+'</a>':text(email),
      /^\+?[\d ().-]{5,30}$/.test(phone)?'<a href="tel:'+phone.replace(/[^+0-9]/g,'')+'">'+text(phone)+'</a>':text(phone)
    ].filter(Boolean);
    return '<div class="kb-detail"><div class="kb-meta">'+badge(c.kind)+'<span>'+tr(c.source)+'</span>'+date(c,dates,true)+'</div>'+
      '<strong>'+text(owner(c))+'</strong><div class="kb-contact">'+contact.map(v=>'<span>'+v+'</span>').join('')+'</div>'+
      (c.reference||c.attachments>0?'<div class="kb-contact kb-reference-line">'+
        (c.reference?'<span>'+text(c.reference)+'</span>':'')+
        (c.attachments>0?'<span>'+icon('mail')+' '+tr('attachments')+' · '+text(c.attachments)+'</span>':'')+'</div>':'')+'</div>'+
      '<div class="copy kb-content"><strong>'+text(c.title||tr(c.kind))+'</strong>'+
      (c.quantity?'<span>'+t('Quantity','Količina')+' · '+text(c.quantity)+'</span>':'')+
      (c.note?'<p>'+text(c.note)+'</p>':'')+'</div>'+
      (c.rollerId&&/^[\w-]+$/.test(c.rollerId)?'<a class="kb-pass" href="/r/'+encodeURIComponent(c.rollerId)+'">'+icon('files')+tr('open')+icon('arrow')+'</a>':'')+
      '<label>'+tr('column')+'<select name="stage">'+stages.map(k=>option(k,c.stage)).join('')+'</select></label>'+
      '<label>'+tr('memo')+'<textarea rows="3" name="memo" maxlength="2000" spellcheck="false">'+text(c.memo)+'</textarea></label>'+
      '<p class="kb-privacy">'+glyph('lock')+tr('note')+'</p>';
  }
  function show(){
    if(!active())return;
    const title=tr('title');
    view.innerHTML=heading(title,btn('refresh',t('Refresh','Osvježi'),'refresh'))+
      '<section class="kb-root" aria-label="'+title+'" aria-busy="true"><div role="status" class="kb-wait">…</div></section>';
    const root=view.querySelector('.kb-root');
    request('board').then(({cards})=>{
      if(root.isConnected&&active())mount(root,cards);
    }).catch(err=>{
      if(!root.isConnected||!active())return;
      if(err.auth)return failed(err);
      root.setAttribute('aria-busy','false');
      root.innerHTML='<p role="alert" class="panel box">'+text(err.message)+'</p>';
    });
  }
  function mount(root,initial) {
    const dates=formats();
    let rows,drag,busy=false,refreshing=false;
    root.innerHTML='<div class="kb-tools panel"><label class="find">'+icon('search')+'<input type="search" placeholder="'+tr('search')+
      '" aria-label="'+tr('search')+'" autocomplete="off"></label>'+filter('allKinds',kinds)+filter('allSources',sources)+'</div>'+
      '<div class="kb-status"><p class="kb-privacy">'+glyph('lock')+tr('note')+'</p><button class="kb-clear" type="button" hidden>'+tr('clear')+'</button><span role="status"></span></div>'+
      '<div class="kb-jump"><button type="button" aria-label="'+tr('new')+'">'+icon('back')+'</button><select aria-label="'+tr('column')+'">'+
      stages.map(k=>option(k)).join('')+'</select><button type="button" aria-label="'+tr('done')+'">'+icon('arrow')+'</button></div>'+
      '<div class="kb-empty" hidden></div><div class="kb-lanes">'+
      stages.map(s=>'<section class="kb-lane" data-stage="'+s+'" aria-labelledby="kb-'+s+'"><h2 id="kb-'+s+'">'+tr(s)+'<span></span></h2><div class="kb-list"></div></section>').join('')+
      '</div><p class="kb-error" role="alert"></p>';
    root.setAttribute('aria-busy','false');
    const find=s=>root.querySelector(s);
    const [search,type,source,jump]=root.querySelectorAll('input,select');
    const [prev,next]=root.querySelectorAll('.kb-jump button');
    const clear=find('.kb-clear');
    const linked=boardRoute()?.[1];
    if(linked)search.value=linked;
    const lanes=find('.kb-lanes'), columns=[...lanes.children], empty=find('.kb-empty'), error=find('.kb-error');
    const connected=()=>root.isConnected&&active();
    const setBusy=v=>{busy=v;root.setAttribute('aria-busy',String(v));};
    const locate=i=>{
      prev.disabled=i===0;next.disabled=i===stages.length-1;
      prev.setAttribute('aria-label',tr(stages[Math.max(i-1,0)]));
      next.setAttribute('aria-label',tr(stages[Math.min(i+1,stages.length-1)]));
      jump.selectedIndex=i;
    };
    function go(i){
      locate(i);
      const target=columns[i].getBoundingClientRect(),bounds=lanes.getBoundingClientRect();
      lanes.scrollLeft+=target.left-bounds.left;
    }
    jump.onchange=()=>go(jump.selectedIndex);
    prev.onclick=()=>go(Math.max(jump.selectedIndex-1,0));
    next.onclick=()=>go(Math.min(jump.selectedIndex+1,stages.length-1));
    lanes.onscroll=()=>{
      if(lanes.scrollWidth<=lanes.clientWidth)return;
      // A jump to a trailing column can place it at the right edge when
      // several columns fit. Keep that choice while the column is in view.
      const selected=columns[jump.selectedIndex].getBoundingClientRect(),bounds=lanes.getBoundingClientRect();
      if(selected.left>=bounds.left-1&&selected.right<=bounds.right+1)return;
      const gap=columns[1].offsetLeft-columns[0].offsetLeft;
      if(gap)locate(Math.min(4,Math.max(0,Math.round(lanes.scrollLeft/gap))));
    };
    locate(0);
    function redraw() {
      // Admin email links contain a reference only. Do not add typed search
      // terms, customer contact details or filter choices to browser history.
      const reference=boardRoute()?.[1];
      if(reference&&search.value!==reference)history.replaceState(history.state,'','/#board');
      const query=normalize(search.value.trim()).split(/\s+/).filter(Boolean);
      const html=stages.map(()=>[]);
      let count=0;
      rows.forEach((c,i)=>{
        if(type.value&&type.value!==c.kind||source.value&&source.value!==c.source)return;
        if(reference&&reference===search.value){
          if(c.reference!==reference)return;
        } else if(query.length){
          const terms=normalize([c.company,c.name,c.email,c.phone,c.note,c.memo,c.title,c.quantity,c.reference,tr(c.kind),tr(c.source)].join(' '));
          if(!query.every(term=>terms.includes(term)))return;
        }
        html[stages.indexOf(c.stage)].push(card(c,i,dates));
        count++;
      });
      columns.forEach((col,i)=>{
        col.querySelector('h2 span').textContent=html[i].length;
        jump.options[i].textContent=tr(stages[i])+' · '+html[i].length;
        col.lastElementChild.innerHTML=html[i].join('');
      });
      find('[role=status]').textContent=count+' / '+rows.length;
      empty.hidden=count>0;
      clear.hidden=!count||!(query.length||type.value||source.value);
      empty.innerHTML=count?'':'<span>'+(rows.length?tr('none'):tr('empty'))+'</span>'+(rows.length?'<button type="button">'+tr('clear')+'</button>':'');
      if(count&&!html[jump.selectedIndex].length&&lanes.scrollWidth>lanes.clientWidth)go(html.findIndex(a=>a.length));
    }
    search.oninput=type.onchange=source.onchange=redraw;
    clear.onclick=empty.onclick=e=>{
      if(!e.target.closest('button'))return;
      search.value=type.value=source.value='';
      redraw();search.focus();
    };
    // Restrict all dynamic attributes to fixed labels or integer indexes.
    function read(cards){
      rows=cards.map(c=>({...c,kind:kinds.includes(c.kind)?c.kind:'web',source:sources.includes(c.source)?c.source:'website',
        stage:stages.includes(c.stage)?c.stage:'new',memo:c.memo||''}));
      redraw();
    }
    read(initial);
    const pick=e=>{
      const hit=e.target.closest('.kb-card');
      return hit&&rows[+hit.dataset.index];
    };
    async function save(c,stage,memo,fromDialog) {
      if(!connected()||busy||!stages.includes(stage))return;
      const i=rows.indexOf(c);
      if(i<0)return;
      if(stage===c.stage&&memo===c.memo)return {skip:true};
      setBusy(true);
      try{
        const result=await request('board/'+encodeURIComponent(c.id),{stage,memo,version:c.version});
        if(!connected())return;
        Object.assign(c,{stage,memo,version:result.version??Number(c.version)+1});
        // The API sorts by last change. Match it instantly when a card moves.
        rows.splice(i,1);rows.unshift(c);
        error.textContent='';
        redraw();
        const node=lanes.querySelector('[data-index="0"]');
        // The modal returns focus to the card in its new column after closing.
        if(node) {
          if(lanes.scrollWidth>lanes.clientWidth)go(stages.indexOf(stage));
          if(fromDialog)setTimeout(()=>{if(node.isConnected)node.focus();},0);
          else node.scrollIntoView?.({block:'nearest',inline:'nearest'});
        } else if(fromDialog)setTimeout(()=>{if(connected())search.focus();},0);
        const message=t('Saved.','Spremljeno.')+' · '+tr(stage);
        if(!fromDialog)toast(message);
        return {skip:true,message};
      } finally {setBusy(false);}
    }
    lanes.onclick=e=>{
      const c=pick(e);
      if(c&&!busy&&!drag&&connected())ask(tr('nav'),detail(c,dates),t('Save','Spremi'),fd=>save(c,fd.get('stage'),fd.get('memo').trim(),true),true);
    };
    const clearTargets=()=>columns.forEach(col=>col.classList.remove('kb-target'));
    function end(){
      drag=null;
      clearTargets();
      lanes.querySelector('.kb-moving')?.classList.remove('kb-moving');
    }
    lanes.ondragstart=e=>{
      const c=pick(e);
      if(!c||!e.dataTransfer||busy||!connected()){e.preventDefault();return;}
      drag=c;
      e.dataTransfer.effectAllowed='move';
      e.dataTransfer.setData('application/x-rt-card','move');
      e.target.closest('.kb-card').classList.add('kb-moving');
    };
    lanes.ondragover=e=>{
      if(!drag)return;
      const col=e.target.closest('.kb-lane');
      clearTargets();
      if(!col||col.dataset.stage===drag.stage)return;
      e.preventDefault();e.dataTransfer.dropEffect='move';
      col.classList.add('kb-target');
    };
    lanes.ondragleave=e=>{if(!lanes.contains(e.relatedTarget))clearTargets();};
    lanes.ondragend=end;
    lanes.ondrop=e=>{
      if(!drag)return;
      e.preventDefault();
      const stage=e.target.closest('.kb-lane')?.dataset.stage,c=drag;
      end();
      if(stage&&c.stage!==stage)save(c,stage,c.memo,false).catch(err=>{
        if(!connected())return;
        if(err.auth)failed(err);else toast(err.message);
      });
    };
    // Refresh new leads without interrupting an open enquiry, drag or edit.
    const available=()=>connected()&&!document.hidden&&!busy&&!drag&&!document.querySelector('dialog[open]');
    const timer=setInterval(async()=>{
      if(refreshing||!available())return;
      refreshing=true;
      const before=rows.map(c=>[c.id,c.version,c.stage]);
      try {
        const {cards}=await request('board');
        if(!available())return;
        error.textContent='';
        if(JSON.stringify(before)!==JSON.stringify(rows.map(c=>[c.id,c.version,c.stage])))return;
        if(JSON.stringify(before)!==JSON.stringify(cards.map(c=>[c.id,c.version,c.stage]))){
          const focused=lanes.contains(document.activeElement)?rows[+document.activeElement.dataset.index]?.id:null;
          read(cards);
          if(focused){
            const i=rows.findIndex(c=>c.id===focused);
            const replacement=lanes.querySelector('[data-index="'+i+'"]');
            (replacement||search).focus({preventScroll:true});
          }
        }
      } catch(err) {
        if(connected()){
          if(err.auth)failed(err);else error.textContent=err.message;
        }
      } finally {refreshing=false;}
    },60000);
    const cleanup=new MutationObserver(()=>{
      if(!root.isConnected){clearInterval(timer);cleanup.disconnect();}
    });
    cleanup.observe(view,{childList:true});
  }
  return {active,nav,show};
}
