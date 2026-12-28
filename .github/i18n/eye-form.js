// Shared by the public quote form, portal and server. The payload is an
// allowlist of procurement choices. No employee list, prescription or uploads.
(() => {
  const keys = {
    prescription: ['rx','standard','mix','unsure'],
    lens: ['single','progressive','bifocal','office','mixed','unsure'],
    use: ['factory','maintenance','lab','construction','warehouse','outdoor','other','unsure'],
    protection: ['impact','dust','splash','sun','fog','scratch','ppe'],
    fitting: ['site','optician','samples','reorder','unsure'],
    timing: ['soon','month','quarter','annual','plan','unsure']
  };
  const translations = {
    en: {
      title:'Safety glasses', intro:'For one pair or a whole team, tell us about the job and the fit you need.',
      privacy:'Leave out employee names, prescription values and medical records. We’ll arrange individual measurements separately.',
      order:'Glasses and quantity', job:'At work', delivery:'Fitting and delivery', contact:'Contact details', regular:'Other products',
      model:'Preferred model', any:'Help me choose', quantity:'Pairs', rxCount:'Prescription pairs', optional:'If known',
      prescription:'Glasses', lens:'Prescription lens type', use:'Work environment', protection:'Hazards and features', fitting:'Preferred fitting', timing:'Requested timing',
      multi:'Select all that apply.', minimum:'A mixed order needs at least two pairs.', range:'Enter fewer prescription pairs than the total.',
      options:{
        prescription:['Prescription','Non-prescription','Both','Not sure yet'],
        lens:['Single vision','Progressive','Bifocal','Office / intermediate','Multiple lens types','Please advise'],
        use:['Production','Maintenance','Laboratory','Construction','Warehouse','Outdoor work','Other','To be confirmed'],
        protection:['Flying particles','Dust','Splashes','Sun / UV','Anti-fog','Scratch resistance','Fit with other PPE'],
        fitting:['On-site team fitting','At an optician','Try sample frames','Repeat order','Please advise'],
        timing:['As soon as possible','Within a month','Within three months','Annual supply','Planning only','Flexible']
      }
    },
    hr: {
      title:'Zaštitne naočale', intro:'Trebate jedan par ili naočale za cijeli tim? Odaberite uvjete rada i kako želite isprobati okvire.',
      privacy:'Ne unosite imena zaposlenika, vrijednosti dioptrije ni medicinske nalaze. Pojedinačna mjerenja dogovorit ćemo zasebno.',
      order:'Naočale i količina', job:'Uvjeti rada', delivery:'Isprobavanje i isporuka', contact:'Kontaktni podaci', regular:'Ostali proizvodi',
      model:'Željeni model', any:'Trebam preporuku', quantity:'Broj pari', rxCount:'Broj pari s dioptrijom', optional:'Ako je poznato',
      prescription:'Vrsta naočala', lens:'Vrsta dioptrijskih leća', use:'Radno okruženje', protection:'Rizici i svojstva', fitting:'Način isprobavanja', timing:'Željeni rok',
      multi:'Možete odabrati više opcija.', minimum:'Za obje vrste trebaju barem dva para.', range:'Broj pari s dioptrijom mora biti manji od ukupnog broja pari.',
      options:{
        prescription:['S dioptrijom','Bez dioptrije','Obje vrste','Još ne znamo'],
        lens:['Jednojakosne','Progresivne','Bifokalne','Uredske / srednje udaljenosti','Više vrsta leća','Trebam preporuku'],
        use:['Proizvodnja','Održavanje','Laboratorij','Gradilište','Skladište','Rad na otvorenom','Ostalo','Još nije poznato'],
        protection:['Leteće čestice','Prašina','Prskanje','Sunce / UV','Protiv magljenja','Otpornost na ogrebotine','Uz drugu zaštitnu opremu'],
        fitting:['Za tim u našoj tvrtki','U optici','Isprobavanje uzoraka','Ponovljena narudžba','Trebam preporuku'],
        timing:['Što prije','Unutar mjesec dana','Unutar tri mjeseca','Godišnja opskrba','Tek planiramo','Po dogovoru']
      }
    },
    it: {
      title:'Occhiali protettivi', intro:'Per un paio o per tutta la squadra, indicaci le condizioni di lavoro e come preferisci provare le montature.',
      privacy:'Non inserire nomi dei dipendenti, diottrie o referti medici. Concorderemo le misurazioni individuali separatamente.',
      order:'Occhiali e quantità', job:'Condizioni di lavoro', delivery:'Prova e consegna', contact:'Recapiti', regular:'Altri prodotti',
      model:'Modello preferito', any:'Vorrei un consiglio', quantity:'Numero di paia', rxCount:'Paia con lenti graduate', optional:'Se noto',
      prescription:'Occhiali', lens:'Tipo di lenti graduate', use:'Ambiente di lavoro', protection:'Rischi e caratteristiche', fitting:'Modalità di prova', timing:'Periodo richiesto',
      multi:'Puoi selezionare più opzioni.', minimum:'Per entrambi i tipi servono almeno due paia.', range:'Il numero di paia con lenti graduate deve essere inferiore al totale.',
      options:{
        prescription:['Graduati','Non graduati','Entrambi','Da definire'],
        lens:['Monofocali','Progressive','Bifocali','Ufficio / distanza intermedia','Più tipi di lenti','Vorrei un consiglio'],
        use:['Produzione','Manutenzione','Laboratorio','Cantiere','Magazzino','Esterni','Altro','Da definire'],
        protection:['Particelle volanti','Polvere','Schizzi','Sole / UV','Antiappannamento','Antigraffio','Compatibilità con altri DPI'],
        fitting:['In azienda per il team','Presso un ottico','Prova di campioni','Riordino','Vorrei un consiglio'],
        timing:['Appena possibile','Entro un mese','Entro tre mesi','Fornitura annuale','Solo pianificazione','Flessibile']
      }
    },
    de: {
      title:'Schutzbrillen', intro:'Für eine Brille oder Ihr ganzes Team. Wo werden die Brillen getragen und wie möchten Sie die Fassungen anprobieren?',
      privacy:'Bitte keine Namen von Mitarbeitenden, Dioptrienwerte oder Befunde angeben. Einzelmessungen vereinbaren wir separat.',
      order:'Brillen und Stückzahl', job:'Arbeitsbedingungen', delivery:'Anprobe und Lieferung', contact:'Kontaktdaten', regular:'Weitere Produkte',
      model:'Wunschmodell', any:'Bitte beraten Sie mich', quantity:'Anzahl Brillen', rxCount:'Davon mit Sehstärke', optional:'Falls bekannt',
      prescription:'Brillentyp', lens:'Art der Korrektionsgläser', use:'Arbeitsumgebung', protection:'Risiken und Eigenschaften', fitting:'Gewünschte Anprobe', timing:'Gewünschter Zeitraum',
      multi:'Mehrfachauswahl möglich.', minimum:'Für beide Typen brauchen Sie mindestens zwei Brillen.', range:'Die Anzahl mit Sehstärke muss kleiner als die Gesamtzahl sein.',
      options:{
        prescription:['Mit Sehstärke','Ohne Sehstärke','Beides','Noch offen'],
        lens:['Einstärken','Gleitsicht','Bifokal','Büro / mittlere Distanz','Mehrere Glasarten','Beratung gewünscht'],
        use:['Produktion','Instandhaltung','Labor','Baustelle','Lager','Im Freien','Sonstiges','Noch offen'],
        protection:['Fliegende Partikel','Staub','Spritzer','Sonne / UV','Beschlagschutz','Kratzfestigkeit','Mit anderer PSA tragbar'],
        fitting:['Team vor Ort','Beim Optiker','Muster zur Anprobe','Nachbestellung','Beratung gewünscht'],
        timing:['Schnellstmöglich','Innerhalb eines Monats','Innerhalb von drei Monaten','Jahresbedarf','Nur Planung','Flexibel']
      }
    },
    zh: {
      title:'防护眼镜', intro:'无论是个人还是整个团队采购，请选择工作环境和试戴方式。',
      privacy:'请勿填写员工姓名、验光度数或病历。个人验光将另行安排。',
      order:'眼镜和数量', job:'工作条件', delivery:'试戴和交付', contact:'联系方式', regular:'其他产品',
      model:'首选型号', any:'请帮我选择', quantity:'眼镜数量（副）', rxCount:'其中有度数的数量（副）', optional:'如已知',
      prescription:'眼镜类型', lens:'矫正镜片类型', use:'工作环境', protection:'风险和功能', fitting:'试戴方式', timing:'需求时间',
      multi:'可多选。', minimum:'选择两种类型时至少需要两副眼镜。', range:'有度数的眼镜数量必须少于总数。',
      options:{
        prescription:['有度数','平光','两种都要','待定'],
        lens:['单光','渐进多焦点','双光','办公 / 中距离','多种镜片','请提供建议'],
        use:['生产','维修','实验室','施工现场','仓库','户外作业','其他','待定'],
        protection:['飞溅颗粒','粉尘','液体飞溅','阳光 / 紫外线','防雾','耐刮擦','兼容其他防护装备'],
        fitting:['上门为团队试戴','前往眼镜店','试戴样品','再次订购','请提供建议'],
        timing:['尽快','一个月内','三个月内','年度供应','仅作计划','时间灵活']
      }
    },
    fr: {
      title:'Lunettes de protection', intro:'Pour une paire ou toute une équipe, précisez vos conditions de travail et vos préférences d’essayage.',
      privacy:'Ne saisissez ni nom d’employé, ni correction, ni dossier médical. Les mesures individuelles seront organisées séparément.',
      order:'Lunettes et quantité', job:'Conditions de travail', delivery:'Essayage et livraison', contact:'Coordonnées', regular:'Autres produits',
      model:'Modèle souhaité', any:'Aidez-moi à choisir', quantity:'Nombre de paires', rxCount:'Dont paires avec correction', optional:'Si connu',
      prescription:'Lunettes', lens:'Type de verres correcteurs', use:'Environnement de travail', protection:'Risques et caractéristiques', fitting:'Mode d’essayage', timing:'Délai souhaité',
      multi:'Plusieurs choix possibles.', minimum:'Prévoyez au moins deux paires pour les deux types.', range:'Le nombre de paires avec correction doit être inférieur au total.',
      options:{
        prescription:['Avec correction','Sans correction','Les deux','À définir'],
        lens:['Unifocaux','Progressifs','Bifocaux','Bureau / mi-distance','Plusieurs types de verres','Conseil souhaité'],
        use:['Production','Maintenance','Laboratoire','Chantier','Entrepôt','En extérieur','Autre','À définir'],
        protection:['Particules projetées','Poussière','Éclaboussures','Soleil / UV','Antibuée','Résistance aux rayures','Port avec d’autres EPI'],
        fitting:['En équipe sur site','Chez un opticien','Essai de montures','Renouvellement','Conseil souhaité'],
        timing:['Dès que possible','Sous un mois','Sous trois mois','Fourniture annuelle','Planification uniquement','Flexible']
      }
    },
    es: {
      title:'Gafas de seguridad', intro:'Para un par o para todo el equipo, indícanos las condiciones de trabajo y cómo prefieres probarte las monturas.',
      privacy:'No incluyas nombres de empleados, graduaciones ni informes médicos. Organizaremos las mediciones individuales por separado.',
      order:'Gafas y cantidad', job:'Condiciones de trabajo', delivery:'Prueba y entrega', contact:'Datos de contacto', regular:'Otros productos',
      model:'Modelo preferido', any:'Ayúdame a elegir', quantity:'Número de pares', rxCount:'Pares graduados', optional:'Si se conoce',
      prescription:'Gafas', lens:'Tipo de lentes graduadas', use:'Entorno de trabajo', protection:'Riesgos y características', fitting:'Modalidad de prueba', timing:'Plazo deseado',
      multi:'Puedes elegir varias opciones.', minimum:'Se necesitan al menos dos pares para ambos tipos.', range:'Los pares graduados deben ser menos que el total.',
      options:{
        prescription:['Graduadas','Sin graduar','Ambos tipos','Por definir'],
        lens:['Monofocales','Progresivas','Bifocales','Oficina / distancia media','Varios tipos de lentes','Necesito asesoramiento'],
        use:['Producción','Mantenimiento','Laboratorio','Obra','Almacén','Al aire libre','Otro','Por definir'],
        protection:['Partículas proyectadas','Polvo','Salpicaduras','Sol / UV','Antivaho','Resistencia a arañazos','Uso con otros EPI'],
        fitting:['En la empresa para el equipo','En una óptica','Prueba de muestras','Repetir pedido','Necesito asesoramiento'],
        timing:['Lo antes posible','En un mes','En tres meses','Suministro anual','Solo planificación','Flexible']
      }
    },
    pl: {
      title:'Okulary ochronne', intro:'Dla jednej osoby lub całego zespołu. Wybierz warunki pracy i sposób przymierzenia oprawek.',
      privacy:'Nie podawaj nazwisk pracowników, wartości korekcji ani wyników badań. Pomiary indywidualne ustalimy osobno.',
      order:'Okulary i liczba par', job:'Warunki pracy', delivery:'Przymiarka i dostawa', contact:'Dane kontaktowe', regular:'Inne produkty',
      model:'Preferowany model', any:'Proszę o pomoc w wyborze', quantity:'Liczba par', rxCount:'W tym z korekcją', optional:'Jeśli wiadomo',
      prescription:'Rodzaj okularów', lens:'Rodzaj soczewek korekcyjnych', use:'Środowisko pracy', protection:'Zagrożenia i właściwości', fitting:'Sposób przymiarki', timing:'Oczekiwany termin',
      multi:'Możesz wybrać kilka opcji.', minimum:'Przy obu rodzajach potrzebne są co najmniej dwie pary.', range:'Liczba par z korekcją musi być mniejsza niż liczba wszystkich par.',
      options:{
        prescription:['Z korekcją','Bez korekcji','Oba rodzaje','Do ustalenia'],
        lens:['Jednoogniskowe','Progresywne','Dwuogniskowe','Biurowe / odległości pośrednie','Kilka typów','Proszę o poradę'],
        use:['Produkcja','Konserwacja','Laboratorium','Budowa','Magazyn','Na zewnątrz','Inne','Do ustalenia'],
        protection:['Odpryski','Pył','Rozbryzgi','Słońce / UV','Ochrona przed parowaniem','Odporność na zarysowania','Z innymi środkami ochrony'],
        fitting:['Dla zespołu w firmie','U optyka','Przymiarka próbek','Ponowne zamówienie','Proszę o poradę'],
        timing:['Jak najszybciej','W ciągu miesiąca','W ciągu trzech miesięcy','Dostawy roczne','Tylko planowanie','Do uzgodnienia']
      }
    },
    sr: {
      title:'Заштитне наочаре', intro:'За један пар или цео тим, наведите услове рада и како желите да испробате оквире.',
      privacy:'Не уносите имена запослених, вредности диоптрије ни медицинске налазе. Појединачна мерења ћемо договорити засебно.',
      order:'Наочаре и количина', job:'Услови рада', delivery:'Испробавање и испорука', contact:'Контакт подаци', regular:'Остали производи',
      model:'Жељени модел', any:'Треба ми препорука', quantity:'Број пари', rxCount:'Од тога са диоптријом', optional:'Ако је познато',
      prescription:'Врста наочара', lens:'Врста диоптријских сочива', use:'Радно окружење', protection:'Ризици и својства', fitting:'Начин испробавања', timing:'Жељени рок',
      multi:'Можете изабрати више опција.', minimum:'За обе врсте су потребна барем два пара.', range:'Број пари са диоптријом мора бити мањи од укупног броја пари.',
      options:{
        prescription:['Са диоптријом','Без диоптрије','Обе врсте','Још не знамо'],
        lens:['Једнофокусна','Прогресивна','Бифокална','Канцеларијска / средње даљине','Више врста сочива','Треба ми препорука'],
        use:['Производња','Одржавање','Лабораторија','Градилиште','Складиште','Рад на отвореном','Остало','Још није познато'],
        protection:['Летеће честице','Прашина','Прскање','Сунце / УВ','Против магљења','Отпорност на огреботине','Уз другу заштитну опрему'],
        fitting:['За тим у нашој фирми','У оптици','Испробавање узорака','Поновна поруџбина','Треба ми препорука'],
        timing:['Што пре','У року од месец дана','У року од три месеца','Годишње снабдевање','Само планирање','По договору']
      }
    }
  };
  const copy = lang => translations[String(lang).split('-')[0].toLowerCase()] || translations.en;
  const fields = ['quantity','prescription','rxCount','lens','model','use','protection','fitting','timing'];
  function format(data,lang,models=[]) {
    if (!data || typeof data!=='object' || Object.keys(data).length!==fields.length ||
        !fields.every(key=>Object.prototype.hasOwnProperty.call(data,key))) return null;
    const {quantity,rxCount,prescription,lens,model,protection}=data;
    if (!Number.isInteger(quantity) || quantity<1 || quantity>9999 ||
        !['prescription','use','fitting','timing'].every(key=>keys[key].includes(data[key])) ||
        (prescription==='mix' && quantity<2) ||
        (rxCount!==null && (prescription!=='mix' || !Number.isInteger(rxCount) || rxCount<1 || rxCount>=quantity)) ||
        (prescription==='standard' ? lens!=='' : !keys.lens.includes(lens)) ||
        typeof model!=='string' || (model!=='' && !models.includes(model)) ||
        !Array.isArray(protection) || protection.length>keys.protection.length ||
        new Set(protection).size!==protection.length || !protection.every(p=>keys.protection.includes(p))) return null;
    const t=copy(lang);
    const name=(k,v)=>t.options[k][keys[k].indexOf(v)];
    return fields.map(k=>{
      let val=data[k];
      if (k==='model') val=val||t.any;
      else if (k==='protection') val=val.map(p=>name(k,p)).join(', ');
      else if (keys[k] && val) val=name(k,val);
      return val ? t[k]+': '+val : '';
    }).filter(Boolean).join('\n');
  }
  function mount(host,lang,initialModel='',models=[]) {
    const t=copy(lang);
    const field={};
    const el=(tag,parent,cls,txt)=>{
      const node=document.createElement(tag);
      if(cls) node.className=cls;
      if(txt) node.textContent=txt;
      parent.append(node);
      return node;
    };
    host.classList.add('rt-eye-form');
    host.replaceChildren();
    const section=(name,index)=>{
      const block=el('section',host,'eq-section');
      const heading=el('h3',block,'eq-name');
      el('span',heading,'',index).setAttribute('aria-hidden','true');
      heading.append(t[name]);
      return el('div',block,'eq-fields');
    };
    const control=(group,key,number=false)=>{
      const label=el('label',group,'eq-field');
      if(key==='model') label.classList.add('eq-full');
      el('span',label,'',t[key]);
      const input=field[key]=el(number?'input':'select',label);
      input.dataset.eye=key;
      if(number) {
        input.type='number';
        input.min='1'; input.max='9999';
        input.inputMode='numeric';
        if(key==='quantity'){
          input.required=true;
          el('b',label.firstChild,'',' *').setAttribute('aria-hidden','true');
        } else input.placeholder=t.optional;
      } else {
        const add=(key,label,selected)=>{
          const opt=el('option',input,'',label);
          opt.value=key;
          opt.defaultSelected=selected;
        };
        if(key==='model') {
          add('',t.any,!initialModel);
          for (const m of [...models].sort()) add(m,m,m===initialModel);
        } else {
          const pick=key==='prescription' && initialModel ? (initialModel.startsWith('uvex RX ')?'rx':'standard') : 'unsure';
          keys[key].forEach((v,i)=>add(v,t.options[key][i],v===pick));
        }
      }
      return input;
    };
    const order=section('order','01');
    const model=control(order,'model');
    const quantity=control(order,'quantity',true);
    const prescription=control(order,'prescription');
    const lens=control(order,'lens');
    const count=control(order,'rxCount',true);
    const job=section('job','02');
    control(job,'use').parentNode.classList.add('eq-full');
    const checks=el('fieldset',job,'eq-full eq-checks');
    const caption=el('legend',checks,'',t.protection);
    el('small',caption,'',' '+t.multi);
    const choices=el('div',checks,'eq-options');
    const options=keys.protection.map((value,i)=>{
      const choice=el('label',choices,'eq-option');
      const input=el('input',choice);
      input.type='checkbox';
      input.value=value;
      input.dataset.eye='protection';
      el('span',choice,'',t.options.protection[i]);
      return input;
    });
    const delivery=section('delivery','03');
    control(delivery,'fitting');
    control(delivery,'timing');
    el('p',host,'eq-privacy',t.privacy);

    const sync=()=>{
      const mixed=prescription.value==='mix';
      lens.parentNode.hidden=prescription.value==='standard';
      count.parentNode.hidden=!mixed;
      quantity.setCustomValidity(mixed && quantity.valueAsNumber===1?t.minimum:'');
      count.max=mixed && quantity.valueAsNumber>1 ? String(quantity.valueAsNumber-1):'9999';
      count.setCustomValidity(mixed && count.valueAsNumber>=quantity.valueAsNumber?t.range:'');
      // Hidden fields must not block a non-mixed order.
      if(!mixed) count.value='';
    };
    const data=()=>({
      quantity:quantity.valueAsNumber,
      prescription:prescription.value,
      rxCount:prescription.value==='mix' && count.value ? count.valueAsNumber : null,
      lens:prescription.value==='standard'?'':lens.value,
      model:model.value,
      use:field.use.value,
      protection:options.filter(input=>input.checked).map(input=>input.value),
      fitting:field.fitting.value,
      timing:field.timing.value
    });
    const prefill=values=>{
      if(!format(values,lang,models)) return false;
      for (const [key,control] of Object.entries(field)) control.value=key==='lens'&&!values.lens?'unsure':values[key]??'';
      for (const option of options) option.checked=values.protection.includes(option.value);
      sync();
      return true;
    };
    host.addEventListener('input',sync);
    host.addEventListener('change',event=>{
      if(event.target===model && model.value && prescription.value!=='mix')
        prescription.value=model.value.startsWith('uvex RX ')?'rx':'standard';
      sync();
    });
    host.closest('form')?.addEventListener('reset',()=>queueMicrotask(sync));
    sync();
    return {
      title:t.title, intro:t.intro, data, prefill,
      quantity:()=>quantity.valueAsNumber, model:()=>model.value,
      message:()=>format(data(),lang,models)
    };
  }
  globalThis.RTEyeForm=Object.assign(mount,{format,copy});
})();
