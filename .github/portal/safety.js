// Customer requests are read from the authenticated API. Drafts stay in this form only.
function makeSafety({view,text,icon,heading,request,failed,t,locale,context}) {
  const words={
    browse:'Browse models|Pregledajte modele|Scopri i modelli|Modelle ansehen|浏览款式|Voir les modèles|Ver modelos|Zobacz modele|Погледајте моделе',
    select:'Select a company|Odaberite tvrtku|Seleziona un’azienda|Firma auswählen|选择公司|Choisir une entreprise|Elija una empresa|Wybierz firmę|Изаберите предузеће',
    recent:'Recent requests|Nedavni upiti|Richieste recenti|Letzte Anfragen|近期询价|Demandes récentes|Solicitudes recientes|Ostatnie zapytania|Недавни упити',
    empty:'Your safety glasses requests will appear here.|Ovdje ćete vidjeti upite za zaštitne naočale.|Qui troverai le richieste di occhiali protettivi.|Ihre Anfragen zu Schutzbrillen finden Sie hier.|您的防护眼镜询价记录将显示在这里。|Vos demandes de lunettes de protection apparaîtront ici.|Aquí verá las solicitudes de gafas de seguridad.|Tu pojawią się zapytania dotyczące okularów ochronnych.|Овде ћете видети упите за заштитне наочаре.',
    reuse:'Reuse these details|Preuzmi podatke iz upita|Riutilizza questi dati|Angaben übernehmen|复用这些选项|Reprendre ces choix|Reutilizar estos datos|Użyj ponownie tych danych|Преузми податке из упита',
    copied:'Check the quantities and options before sending.|Prije slanja provjerite količine i odabrane opcije.|Verifica le quantità e le opzioni prima di inviare.|Prüfen Sie die Mengen und Optionen vor dem Senden.|发送前请核对数量和选项。|Vérifiez les quantités et les options avant l’envoi.|Revise las cantidades y las opciones antes de enviar.|Przed wysłaniem sprawdź ilości i wybrane opcje.|Пре слања проверите количине и изабране опције.',
    again:'New enquiry|Novi upit|Nuova richiesta|Neue Anfrage|新询价|Nouvelle demande|Nueva solicitud|Nowe zapytanie|Нови упит',
    saved:'Enquiry received|Upit je zaprimljen|Richiesta ricevuta|Anfrage eingegangen|已收到询价|Demande reçue|Solicitud recibida|Otrzymaliśmy zapytanie|Упит је примљен',
    pending:'Sending…|Slanje…|Invio…|Wird gesendet…|正在发送…|Envoi en cours…|Enviando…|Wysyłanie…|Слање у току…',
    disclaimer:'This request is for a quote only.|Ovim upitom tražite samo ponudu.|Questa è solo una richiesta di preventivo.|Diese Anfrage ist unverbindlich.|本次提交仅用于询价。|Cette demande de devis est sans engagement.|Esta solicitud de presupuesto no implica una compra.|Zapytanie nie jest zamówieniem.|Овим упитом тражите само понуду.'
  };
  const tr=k=>words[k].split('|')['en hr it de zh fr es pl sr'.split(' ').indexOf(context().lang)];
  const copy=()=>window.RTEyeForm.copy(context().lang);
  const mark='<svg aria-hidden="true" class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12.5 4.2 6Q4.7 4.7 7 5m15 7.5L19.8 6Q19.3 4.7 17 5M2 12q4-1 8 0v3a4 4 0 0 1-8 0zm12 0q4-1 8 0v3a4 4 0 0 1-8 0zm-4 1q2-1.5 4 0"/></svg>';
  const active=()=>location.pathname==='/'&&location.hash==='#glasses';
  const nav=()=>'<a href="/#glasses"'+(active()?' aria-current="page"':'')+'>'+mark+'<span class="rail-name">'+copy().title+'</span></a>';

  async function show() {
    const {data,lang}=context(),{companies,admin}=data;
    const url='https://rollertechnic.hr/'+(lang==='en'?'':lang+'/')+'uvex-safety-equipment/uvex.html';
    const browse='<a class="btn" target="_blank" rel="noopener noreferrer" href="'+url+'">'+tr('browse')+'<span aria-hidden="true">↗</span></a>';
    view.innerHTML=heading(copy().title,browse)+'<section class="sg-layout" aria-busy="true"><p role="status">uvex…</p></section>';
    const root=view.querySelector('.sg-layout');
    // A response from a detached view must not overwrite a different page or session.
    const current=()=>root.isConnected&&active()&&context().data===data&&context().lang===lang;
    let answer;
    try { answer=await request('glasses'); }
    catch (error) { if(current())failed(error);return; }
    if(!current())return;
    root.removeAttribute('aria-busy');
    if(!companies.length) {
      root.innerHTML='<p class="panel box">'+t('Add a company first','Najprije dodajte tvrtku')+'</p>';
      return;
    }
    const {models,requests}=answer;
    const names=new Map(companies.map(c=>[c.id,c.name]));
    const qty=copy().quantity;
    const amount=n=>Number(n).toLocaleString(locale());
    const date=s=>new Date(s).toLocaleDateString(locale(),{year:'numeric',month:'short',day:'numeric'});
    const client=admin?'<label>'+t('Company','Tvrtka')+'<select required name="companyId"><option value="">'+tr('select')+'</option>'+
      companies.map(c=>'<option value="'+text(c.id)+'">'+text(c.name)+'</option>').join('')+'</select></label>':
      '<div class="sg-account">'+icon('companies')+'<div><strong>'+text(companies[0].name)+'</strong><small>'+text(data.email)+'</small></div></div>';
    root.innerHTML='<form class="panel box sg-form" autocomplete="off"><h2>'+t('Request a quote','Zatraži ponudu')+'</h2>'+
      '<p class="sg-intro"></p><fieldset class="sg-body">'+client+'<div class="sg-fields"></div></fieldset>'+
      '<div class="sg-review"></div><p role="alert" class="sg-error"></p><div class="sg-submit"><small>'+tr('disclaimer')+'</small>'+
      '<button class="primary" type="submit"></button></div></form>'+
      '<aside class="sg-side"><div class="panel box sg-preview"></div><section class="panel box sg-previous">'+
        '<h2>'+tr('recent')+'</h2><div class="sg-history"></div></section></aside>';
    const el=sel=>root.querySelector(sel),form=el('form'),body=el('.sg-body'),input=el('[name=companyId]');
    const companyId=()=>input?input.value:companies[0].id;
    const shared=window.RTEyeForm(el('.sg-fields'),lang,'',models);
    const submit=el('[type=submit]'),error=el('.sg-error'),history=el('.sg-history'),preview=el('.sg-preview');
    const send=admin?t('Record request','Evidentiraj upit'):t('Send enquiry','Pošalji upit');
    el('.sg-intro').textContent=shared.intro;
    let prior, busy=false;
    function setBusy(state) {
      busy=state;
      form.setAttribute('aria-busy',String(state));
      body.disabled=submit.disabled=state;
      submit.innerHTML=state?tr('pending'):text(send)+icon('arrow');
      history.querySelectorAll('button').forEach(button=>button.disabled=state);
    }
    function summary(){
      const d=shared.data();
      const n=d.quantity;
      let rx=null;
      if(d.prescription==='rx')rx=n;
      if(d.prescription==='standard')rx=0;
      if(d.prescription==='mix'&&d.rxCount>0&&d.rxCount<n)rx=d.rxCount;
      const valid=Number.isInteger(n)&&n>0&&n<=9999;
      const breakdown=(valid&&rx!==null?'<div class="sg-split"><div>'+copy().options.prescription[0]+' <b>'+amount(rx)+'</b></div><div>'+copy().options.prescription[1]+' <b>'+amount(n-rx)+'</b></div></div>':'')+
        (d.model?'<strong class="sg-model">'+text(d.model)+'</strong>':'');
      const count='<div><span>'+qty+'</span><strong>'+(valid?amount(n):'—')+'</strong></div>';
      preview.innerHTML='<div class="sg-count">'+count+mark+'</div>'+breakdown;
      // A long article number can be ellipsized by the native mobile picker.
      el('.sg-review').innerHTML=valid||d.model?count+breakdown:'';
    }
    function historyList(){
      const id=companyId();
      const rows=requests.filter(row=>names.has(row.companyId)&&(!id||row.companyId===id));
      history.innerHTML=rows.map((row,i)=>'<details><summary><span><small>'+text(date(row.createdAt))+'</small>'+
        '<strong>'+text(admin?names.get(row.companyId):row.title||copy().title)+'</strong></span><b>× '+amount(row.quantity)+'</b>'+icon('arrow')+'</summary>'+
        '<div class="sg-summary">'+text(window.RTEyeForm.format(row.details,lang,models)||row.note)+'</div>'+
        (row.details&&(!row.details.model||models.includes(row.details.model))?'<button type="button" data-reuse="'+i+'">'+icon('edit')+tr('reuse')+'</button>':'')+
        '</details>').join('')||'<p>'+tr('empty')+'</p>';
      for(const button of history.querySelectorAll('[data-reuse]'))button.onclick=()=>{
        if(busy||!current())return;
        const row=rows[Number(button.dataset.reuse)];
        if(input)input.value=row.companyId;
        if(!shared.prefill(row.details)){
          error.textContent=t('Check the values you entered.','Provjerite unesene podatke.');
        }else{
          error.textContent='';
          el('.sg-intro').textContent=tr('copied');
        }
        summary();
        historyList();
        form.scrollIntoView?.({block:'start'});
        el('[data-eye=quantity]')?.focus({preventScroll:true});
      };
    }
    setBusy(false);
    summary();
    historyList();
    form.addEventListener('input',summary);
    form.addEventListener('change',summary);
    if(input)input.onchange=historyList;
    form.onsubmit=async e=>{
      e.preventDefault();
      if(!current()||busy||!form.reportValidity())return;
      const id=companyId(),details=shared.data();
      if(!names.has(id))return;
      const message=shared.message();
      if(!message){error.textContent=t('Check the values you entered.','Provjerite unesene podatke.');return;}
      const signature=JSON.stringify([id,details]);
      if(!prior||prior.signature!==signature)prior={signature,id:crypto.randomUUID()};
      error.textContent='';
      setBusy(true);
      try {
        await request('glasses',{companyId:id,requestId:prior.id,language:lang,details});
      }catch(e){
        if(!current())return;
        if(e.auth){failed(e);return;}
        setBusy(false);
        error.textContent=e.message;
        return;
      }
      if(!current())return;
      root.innerHTML='<section class="panel box sg-receipt" tabindex="-1"><div class="sg-confirmed">'+icon('check')+
        '<h2>'+tr('saved')+'</h2></div><p><strong>'+text(names.get(id))+'</strong> · '+qty+' '+amount(details.quantity)+'</p>'+
        '<div class="sg-summary">'+text(message)+'</div><p>'+tr('disclaimer')+'</p>'+
        '<button class="primary" type="button">'+icon('plus')+tr('again')+'</button></section>';
      el('.sg-receipt').focus();
      el('button').onclick=show;
    };
  }
  return {nav,active,show};
}
