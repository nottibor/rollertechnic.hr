// No customer names, filter values or machine locations are stored in the browser.
function makeFleet({text,icon,heading,ask,request,openJob,workDay,sleeveShape,productName,saveText,btn,context}) {
  const dictionary={
    plant:['Plant','Pogon','Werk','Stabilimento','Погон',"工厂","Usine","Planta","Zakład"],
    line:['Production line','Proizvodna linija','Produktionslinie','Linea di produzione','Производна линија',"生产线","Ligne de production","Línea de producción","Linia produkcyjna"],
    machine:['Machine','Stroj','Maschine','Macchina','Машина',"设备","Machine","Máquina","Maszyna"],
    station:['Position','Pozicija','Position','Posizione','Позиција',"安装位置","Position","Posición","Pozycja"],
    spare:['Spare in stock','Rezerva na skladištu','Ersatz auf Lager','Ricambio a magazzino','Резерва на залихама',"在库备件","Pièce de rechange en stock","Repuesto en stock","Część zapasowa w magazynie"],
    installed:['In use','U radu','Im Einsatz','In uso','У раду',"使用中","En service","En uso","W użyciu"],
    offline:['Out of use','Izvan uporabe','Außer Betrieb','Fuori uso','Ван употребе',"已停用","Hors service","Fuera de uso","Poza eksploatacją"],
    inspection:['Inspection','Pregled','Prüfung','Controllo','Преглед',"检查中","En inspection","En inspección","W trakcie kontroli"],
    ready:['Ready','Spreman','Bereit','Pronto','Спреман',"可投入使用","Prêt","Listo","Gotowy do użycia"],
    urgent:['Service due','Potreban servis','Service fällig','Manutenzione necessaria','Потребан сервис',"保养到期","Entretien à effectuer","Mantenimiento pendiente","Wymagany serwis"],
    soon:['Service within 30 days','Servis u 30 dana','Service in 30 Tagen','Manutenzione entro 30 giorni','Сервис у наредних 30 дана',"30 天内需保养","Entretien à prévoir sous 30 jours","Mantenimiento en los próximos 30 días","Serwis w ciągu 30 dni"],
    job:['Service or manufacture','Servis ili izrada','Service oder Fertigung','Manutenzione o produzione','Сервис или израда',"维保或生产","Entretien ou fabrication","Mantenimiento o fabricación","Serwis lub produkcja"],
    assign:['Assign position','Dodijeli poziciju','Position zuweisen','Assegna posizione','Додели позицију',"分配安装位置","Attribuer une position","Asignar posición","Przypisz pozycję"],
    edit:['Change position','Promijeni poziciju','Position ändern','Cambia posizione','Промени позицију',"更改安装位置","Modifier la position","Cambiar posición","Zmień pozycję"],
    remove:['Remove assignment only','Ukloni samo dodijeljenu poziciju','Nur Zuordnung entfernen','Rimuovi solo assegnazione','Уклони само додељену позицију',"仅解除位置分配","Retirer uniquement l’affectation","Quitar solo la asignación","Usuń tylko przypisanie"],
    noPlace:['Unassigned','Neraspoređeno','Nicht zugeordnet','Non assegnato','Нераспоређено',"未分配","Sans affectation","Sin asignar","Nie przypisano"],
    caption:['Schematic layout, not a machine drawing.','Shematski prikaz, nije nacrt stroja.','Schematische Ansicht, keine Maschinenzeichnung.','Schema indicativo, non un disegno macchina.','Шематски приказ, није цртеж машине.',"示意图仅展示设备部件的布局。","Vue schématique. Ne pas utiliser comme plan de la machine.","Vista esquemática. No sustituye al plano de la máquina.","Schemat poglądowy rozmieszczenia elementów maszyny."],
    intro:['Select a product to assign it to a plant, line and machine.','Odaberite proizvod i dodijelite mu pogon, liniju i stroj.','Produkt auswählen und Werk, Linie und Maschine zuweisen.','Seleziona un prodotto per assegnarlo a stabilimento, linea e macchina.','Изаберите производ и доделите му погон, линију и машину.',"请选择产品，并为其指定工厂、生产线和设备。","Sélectionnez un produit pour l’affecter à une usine, une ligne et une machine.","Seleccione un producto para asignarlo a una planta, una línea y una máquina.","Wybierz produkt, aby przypisać go do zakładu, linii i maszyny."],
    angle:['Viewing angle','Kut gledanja','Blickwinkel','Angolo di vista','Угао гледања',"视角","Angle de vue","Ángulo de visión","Kąt widzenia"],
    empty:['No passports yet.','Još nema putovnica.','Noch keine Pässe.','Nessun passaporto.','Још нема пасоша.',"暂无产品档案。","Aucun passeport pour le moment.","Aún no hay pasaportes.","Brak paszportów."],
    go:['Open passport','Otvori putovnicu','Pass öffnen','Apri passaporto','Отвори пасош',"打开产品档案","Ouvrir le passeport","Abrir pasaporte","Otwórz paszport"],
    location:['Location','Položaj','Standort','Ubicazione','Положај',"位置","Emplacement","Ubicación","Lokalizacja"],
    note:['Location changes leave the approved specification unchanged.','Promjena pozicije ne mijenja odobrenu specifikaciju.','Die freigegebene Spezifikation bleibt unverändert.','La specifica approvata rimane invariata.','Промена положаја не мења одобрену спецификацију.',"位置变更不会影响已批准的技术规格。","Le changement d’emplacement ne modifie pas la spécification approuvée.","El cambio de ubicación no modifica la especificación aprobada.","Zmiana pozycji nie wpływa na zatwierdzoną specyfikację."],
    conflict:['Position occupied or assignment changed. Refresh and check the position.','Pozicija je zauzeta ili promijenjena. Osvježite prikaz i provjerite poziciju.','Position belegt oder geändert. Bitte aktualisieren und prüfen.','Posizione occupata o modificata. Aggiorna e verifica.','Позиција је заузета или промењена. Освежите приказ и проверите позицију.',"位置已被占用或分配已更改。请刷新页面并核对位置。","Position occupée ou affectation modifiée. Actualisez la page et vérifiez la position.","La posición está ocupada o la asignación ha cambiado. Actualice la página y compruebe la posición.","Pozycja jest zajęta lub przypisanie uległo zmianie. Odśwież stronę i sprawdź pozycję."],
    previous:['Previous group','Prethodna grupa','Vorherige Gruppe','Gruppo precedente','Претходна група',"上一组","Groupe précédent","Grupo anterior","Poprzednia grupa"],
    next:['Next group','Sljedeća grupa','Nächste Gruppe','Gruppo successivo','Следећа група',"下一组","Groupe suivant","Grupo siguiente","Następna grupa"],
    all:['All passports','Sve putovnice','Alle Pässe','Tutti i passaporti','Сви пасоши',"全部产品档案","Tous les passeports","Todos los pasaportes","Wszystkie paszporty"]
  };
  const tr=k=>dictionary[k][['en','hr','de','it','sr','zh','fr','es','pl'].indexOf(context().lang)];
  const nonCylindrical=r=>['seal','component','other'].includes(r.construction);
  const typeLabel=r=>r.construction?productName(r.construction):'';
  const fields=['plant','line','machine','station'];
  const pin=()=>icon('fleet');
  const nav=()=>'<a href="/#fleet" '+(active()?'aria-current="page"':'')+'>'+pin()+'<span class="rail-name">Fleet</span></a>';
  const active=()=>location.pathname==='/'&&/^#fleet(?:\/[a-zA-Z0-9_-]+)?$/.test(location.hash);
  let current='',angle=34;
  function status(r){
    if(openJob(r)||r.status==='repair')return 'job';
    if(r.status==='retired')return 'offline';
    if(r.due&&r.due<=workDay())return 'urgent';
    if(r.due&&Date.parse(r.due)-Date.parse(workDay())<=30*86400000)return 'soon';
    if(r.fleet?.spare)return 'spare';
    return ({ready:'ready',inspection:'inspection'})[r.status]||'installed';
  }
  const spareLabel=()=>tr('spare');
  const badge=r=>'<span class="fm-badge fm-'+status(r)+'">'+tr(status(r))+'</span>';
  const choices=(arr,value)=>arr.map((s,i)=>'<option value="'+i+'"'+(s===value?' selected':'')+'>'+text(s||tr('noPlace'))+'</option>').join('');
  const unique=xs=>[...new Set(xs)].sort((a,b)=>!a-!b||a.localeCompare(b,context().lang,{numeric:true}));
  const belongs=r=>context().data.rollers.filter(v=>v.companyId===r.companyId);
  const action=r=>r.fleet?.plant?'edit':'assign';
  function edit(r){
    const loc=r.fleet||{},same=belongs(r);
    const inputs=fields.map(k=>{
      const limit=k==='machine'?160:80;
      return '<label>'+tr(k)+'<input required name="'+k+'" list="fm-suggest-'+k+'" maxlength="'+limit+'" value="'+text(loc[k]||'')+'">'+
        '<datalist id="fm-suggest-'+k+'">'+unique(same.map(v=>v.fleet?.[k]).filter(Boolean)).map(v=>'<option value="'+text(v)+'"></option>').join('')+'</datalist></label>';
    }).join('');
    ask(tr(action(r)),'<p class="copy">'+text(r.ref)+'</p><div class="fm-fields">'+inputs+'</div>'+
      '<label class="confirm"><input type="checkbox" name="spare" '+(loc.spare?'checked':'')+'>'+tr('spare')+'</label>'+
      (loc.plant?'<label class="confirm"><input type="checkbox" name="clear">'+tr('remove')+'</label>':'')+
      '<p class="hint">'+tr('note')+'</p>',saveText(),async fd=>{
        const clear=fd.has('clear'),item={version:loc.version||0,spare:!clear&&fd.has('spare')};
        for(const k of fields)item[k]=clear?'':fd.get(k).trim();
        await request('rollers/'+encodeURIComponent(r.id)+'/fleet',item);
        current=r.id;
        return {};
      });
    const clear=document.querySelector('#modal [name=clear]');
    if(clear)clear.onchange=()=>clear.form.querySelectorAll('.fm-fields input,[name=spare]').forEach(el=>el.disabled=clear.checked);
  }
  function address(r){
    const value=r.fleet?.plant?fields.map(k=>r.fleet[k]).join(' / '):tr('noPlace');
    return '<section class="panel box fm-card"><div class="spread"><a data-map href="/#fleet/'+encodeURIComponent(r.id)+'">'+pin()+' Fleet</a>'+
      btn('locate',tr(action(r)),'edit')+'</div><p>'+text(value)+'</p>'+(r.fleet?.spare?'<strong>'+tr('spare')+'</strong>':'')+'</section>';
  }

  // Schematic symbols share the same projection as the shafts. No dimensions
  // are inferred from the symbol or from a legacy product reference.
  function machine(rows,focus,offset){
    const theta=angle*Math.PI/180,phi=.34;
    const s=Math.sin(theta),c=Math.cos(theta),p=Math.sin(phi),q=Math.cos(phi);
    const axial=Math.hypot(s,c*p),turn=Math.atan2(c*p,s)*180/Math.PI;
    const count=Math.ceil(rows.length/2);
    const xyz=(x,y,z)=>[380+x*s+z*c,222+x*c*p-y*q-z*s*p];
    const point=(i,x)=>xyz(x,rows.length===1?0:i%2?-58:58,(Math.floor(i/2)-(count-1)/2)*182);
    const key=i=>String(i+offset+1).padStart(2,'0');
    const cylinder=(from,to,r,fill,edge)=>{
      const a=from*axial,b=to*axial,m=r*c*q;
      return '<path d="M'+a+' '+(-r)+'H'+b+'v'+(r*2)+'H'+a+'A'+m+' '+r+' 0 0 1 '+a+' '+(-r)+'" fill="url(#fm-'+fill+')" stroke="#091a452d"/>'+
        '<ellipse cx="'+b+'" rx="'+m+'" ry="'+r+'" fill="'+edge+'" stroke="#edf3ff" stroke-opacity=".48" stroke-width="1.3"/>';
    };
    const grad=(id,colors)=>'<linearGradient id="fm-'+id+'" x2="0%" y2="100%">'+colors.map((col,i)=>'<stop offset="'+i/(colors.length-1)+'" stop-color="'+col+'"/>').join('')+'</linearGradient>';
    const paths=(a,b)=>'<path d="M'+a+'L'+b+'" stroke="#889ab6" stroke-width="19"/><path d="M'+a+'L'+b+'" stroke="#cbd6e8" stroke-width="10"/>';
    function symbol(type,col){
      const paint='url(#fm-'+col+')',edge=col==='red'?'#94201c':'#162966';
      if(type==='other'){
        // An isometric package for an item of unknown shape.
        const corner=(x,y,z)=>[(x*s+z*c)*27,(x*c*p-y*q-z*s*p)*27];
        const face=(points,fill)=>'<polygon points="'+points.join(' ')+'" fill="'+fill+'" stroke="#edf4fd" stroke-width="1.2"/>';
        const a=corner(-1,1,-1),b=corner(1,1,-1),d=corner(1,1,1),base=corner(1,-1,-1);
        return face([a,b,base,corner(-1,-1,-1)],edge)+face([b,d,corner(1,-1,1),base],paint)+
          face([a,b,d,corner(-1,1,1)],paint)+face([corner(-1,1,-.16),corner(-1,1,.16),corner(1,1,.16),corner(1,1,-.16)],'#e8efff');
      }
      // Open ring for seals and a toothed wheel for components.
      const ring=type==='seal';
      const points=Array.from({length:40},(_,i)=>{
        const radius=ring?40:i%4<2?41:32,rad=i*Math.PI/20;
        return [radius*Math.cos(rad),radius*Math.sin(rad)];
      });
      const h=ring?23:11;
      const outline='M'+points.join('L')+'Z M'+h+' 0a'+h+' '+h+' 0 1 1 -'+(2*h)+' 0a'+h+' '+h+' 0 1 1 '+(2*h)+' 0Z';
      const face=(x,fill)=>'<path transform="translate('+(x*axial)+' 0) scale('+(c*q)+' 1)" d="'+outline+'" fill-rule="evenodd" fill="'+fill+'"/>';
      return face(-4,edge)+face(2,edge)+face(8,paint)+'<ellipse cx="'+8*axial+'" rx="'+(c*q*(h+2))+'" ry="'+(h+2)+'" fill="none" stroke="#e0edff" stroke-opacity=".75" stroke-width="2"/>';
    }
    const n=rows.length;
    let rails='',bodies='',labels='';
    for(const x of [-142,142]){
      rails+=paths(xyz(x,-130,(1-count)*91-58),xyz(x,-130,(count-1)*91+58));
    }
    for(let i=n-1;i>=0;i--){
      const r=rows[i],chosen=r===focus,xy=point(i,0);
      const compact=nonCylindrical(r),sleeve=!compact&&sleeveShape(r);
      if(!(i%2)){
        const z=(Math.floor(i/2)-(count-1)/2)*182;
        rails+=paths(xyz(-142,-130,z),xyz(-142,89,z))+paths(xyz(-142,-130,z),xyz(142,-130,z));
      }
      const col=chosen?'red':'blue';
      const [bx,by]=point(i,compact?146:178);
      const product=compact?r.construction:sleeve?'sleeve':'roller';
      bodies+='<g class="fm-body" data-slot="'+i+'" data-product="'+product+'" transform="translate('+xy+') rotate('+(product==='other'?0:turn)+')">'+
        (compact?symbol(product,col):(sleeve?'':cylinder(-159,-97,10,'steel','#94a7be'))+cylinder(-113,113,34,col,chosen?'#ae2e29':'#1f367b')+
        cylinder(113,114,27,'steel','#d0d8e5')+
        (sleeve?'<ellipse cx="'+(114*axial)+'" cy="0" rx="'+(20*c*q)+'" ry="20" fill="#142240"/>':
          cylinder(114,136,14,'steel','#7085a2')+cylinder(136,158,10,'steel','#aebcce')+
          '<ellipse cx="'+(158*axial)+'" rx="'+(4*c*q)+'" ry="4" fill="#35486a"/>'))+'</g>';
      labels+='<g class="fm-button fm-'+status(r)+'" role="button" tabindex="0" aria-pressed="'+chosen+'" aria-label="'+text([key(i),typeLabel(r),r.ref,tr(status(r))].filter(Boolean).join(' · '))+'" data-slot="'+i+'" transform="translate('+bx+' '+by+')">'+
        '<circle r="23" fill="var(--paper)" stroke="currentColor" stroke-width="3"/><text text-anchor="middle" y="7" fill="currentColor" font-size="19" font-weight="750">'+key(i)+'</text></g>';
    }
    return '<svg class="fm-machine" role="group" aria-label="'+tr('machine')+'" viewBox="0 0 760 448"><defs>'+
      grad('blue',['#1b3481','#6087dc','#3557a9','#142e73','#0c2156','#3a589a'])+
      grad('red',['#b52624','#fb8580','#e13c33','#bf211f','#891f24','#cb413d'])+
      grad('steel',['#546781','#fff','#bfcadd','#7c90ac','#edf4fd'])+
      '</defs><g stroke-linecap="round" opacity=".72">'+rails+'</g>'+bodies+labels+'</svg>';
  }
  function show(){
    const {data,lang}=context(),view=document.getElementById('view');
    const back='<a class="btn" href="/#passports">'+icon('files')+tr('all')+'</a>';
    const title=heading('Roller Technic Fleet',back);
    if(!data.rollers.length){view.innerHTML=title+'<p class="panel box">'+tr('empty')+'</p>';return;}
    const cmp=(a,b)=>String(a).localeCompare(String(b),lang,{numeric:true});
    const initial=location.hash.slice(7)||current;
    const selected=data.rollers.find(r=>r.id===initial)||data.rollers.find(r=>r.fleet?.plant)||data.rollers[0];
    current=selected.id;
    const companies=data.companies.filter(c=>data.rollers.some(r=>r.companyId===c.id));
    const company=companies.find(c=>c.id===selected.companyId);
    const handlers={};
    const picker=(k,label,options,value,onSelect)=>{
      handlers[k]=onSelect;
      return '<label>'+text(label)+'<select id="fm-'+k+'">'+choices(options,value)+'</select></label>';
    };
    let filters=companies.length>1?picker('company',context().company,companies.map(c=>c.name),company?.name,
      i=>data.rollers.find(r=>r.companyId===companies[i].id&&r.fleet?.plant)||data.rollers.find(r=>r.companyId===companies[i].id)):'';
    let group=belongs(selected);
    for(const k of fields.slice(0,3)){
      const pool=group,values=unique(pool.map(r=>r.fleet?.[k]||'')),value=selected.fleet?.[k]||'';
      filters+=picker(k,tr(k),values,value,i=>pool.find(r=>(r.fleet?.[k]||'')===values[i]));
      group=pool.filter(r=>(r.fleet?.[k]||'')===value);
    }
    group.sort((a,b)=>cmp(a.fleet?.station||'',b.fleet?.station||'')||cmp(a.ref,b.ref));
    const first=Math.floor(group.indexOf(selected)/6)*6,rows=group.slice(first,first+6);
    const pager=group.length>6?'<div class="fm-pager"><button id="fm-prev" '+(!first?'disabled':'')+' aria-label="'+tr('previous')+'">←</button>'+
      (first+1)+'–'+(first+rows.length)+' / '+group.length+'<button id="fm-next" '+(first+6>=group.length?'disabled':'')+' aria-label="'+tr('next')+'">→</button></div>':'';
    const place=selected.fleet?.plant;
    const meta=r=>[r.fleet?.station,typeLabel(r),r.fleet?.spare&&status(r)!=='spare'?tr('spare'):'',r.cover,r.size||(!nonCylindrical(r)&&r.diameter?'Ø '+r.diameter+' mm':'')].filter(Boolean).map(text).join(' · ');
    const info=r=>'<span class="fm-summary"><span><strong>'+text(r.ref)+'</strong><small>'+meta(r)+'</small></span>'+badge(r)+'</span>';
    view.innerHTML=title+'<div class="fm-filters">'+filters+'</div>'+
      '<div class="fm-board"><section class="panel box fm-stage"><div class="spread"><h2>'+text(selected.fleet?.machine||tr('noPlace'))+'</h2><span class="hint">'+text(company?.name)+'</span></div>'+
      '<div id="fm-drawing">'+machine(rows,selected,first)+'</div>'+
      '<div class="fm-controls"><label>'+tr('angle')+'<input id="fm-angle" type="range" min="22" max="53" value="'+angle+'"></label><span>'+tr('caption')+'</span></div>'+
      info(selected)+'<div class="fm-actions"><a class="btn primary" href="/r/'+encodeURIComponent(selected.id)+'">'+icon('files')+tr('go')+'</a>'+
      '<button id="fm-edit">'+icon('edit')+tr(action(selected))+'</button></div></section>'+
      '<section class="panel box fm-list"><div class="spread"><h2>'+tr('station')+'</h2>'+pager+'</div>'+
      (!place?'<p class="hint">'+tr('intro')+'</p>':'')+rows.map((r,i)=>'<button type="button" data-slot="'+i+'" aria-pressed="'+(r===selected)+'"><span class="fm-number">'+
        String(i+first+1).padStart(2,'0')+'</span>'+info(r)+'</button>').join('')+'</section></div>';
    const el=id=>document.getElementById('fm-'+id);
    const choose=(r,selector)=>{
      if(!r)return;
      current=r.id;
      if(location.hash!=='#fleet')history.replaceState(null,'','/#fleet');
      show();
      if(selector)view.querySelector(selector)?.focus({preventScroll:true});
    };
    for(const [k,chooseItem] of Object.entries(handlers))el(k).onchange=e=>choose(chooseItem(Number(e.target.value)),'#fm-'+k);
    el('edit').onclick=()=>edit(selected);
    el('angle').oninput=e=>{angle=Number(e.target.value);el('drawing').innerHTML=machine(rows,selected,first);};
    if(pager){
      el('prev').onclick=()=>choose(group[first-6],'.fm-list [aria-pressed=true]');
      el('next').onclick=()=>choose(group[first+6],'.fm-list [aria-pressed=true]');
    }
    const board=view.querySelector('.fm-board');
    function pick(e){
      const target=e.target.closest('[data-slot]');
      if(!target)return;
      if(e.type==='keydown'){
        if(!target.classList.contains('fm-button')||!['Enter',' '].includes(e.key))return;
        e.preventDefault();
      }
      const idx=Number(target.dataset.slot);
      const fromList=!!target.closest('.fm-list');
      choose(rows[idx],target.closest('svg')?'.fm-button[aria-pressed=true]':'.fm-list [aria-pressed=true]');
      if(fromList&&e.detail>0&&window.innerWidth<=1100)view.querySelector('.fm-stage>.fm-summary').scrollIntoView?.({block:'center'});
    }
    board.onclick=pick;
    board.onkeydown=pick;
  }
  return {nav,active,show,edit,address,spareLabel,conflict:()=>tr('conflict')};
}
