// Shared by the public quote form, portal and server. Public summaries contain
// procurement choices only. Wearer data is collected and submitted separately.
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
      title:'Safety glasses', intro:'Tell us about the work and how the glasses should fit, whether you need one pair or enough for a whole team.',
      order:'Glasses and quantities', job:'Working conditions', delivery:'Fitting and delivery', contact:'Contact details', regular:'Other products',
      model:'Preferred model', any:'Help me choose', quantity:'Number of pairs', rxCount:'Pairs with prescription lenses', optional:'If known',
      prescription:'Type of glasses', lens:'Prescription lens type', use:'Work environment', protection:'Hazards and features', fitting:'Preferred fitting option', timing:'When do you need the glasses?',
      multi:'Select all that apply.', minimum:'For a mixed order, enter at least two pairs.', range:'The number of prescription pairs must be less than the total number of pairs.',
      options:{
        prescription:['Prescription','Non-prescription','Both','Not sure yet'],
        lens:['Single vision','Progressive','Bifocal','Office or intermediate distance','Multiple lens types','Please advise'],
        use:['Production','Maintenance','Laboratory','Construction','Warehouse','Outdoor work','Other','To be confirmed'],
        protection:['Flying particles','Dust','Splashes','Sun / UV','Anti-fog','Scratch resistance','Compatibility with other PPE'],
        fitting:['On-site team fitting','At an optician','Try sample frames','Repeat order','Please advise'],
        timing:['As soon as possible','Within a month','Within three months','Annual supply','Planning only','Flexible']
      }
    },
    hr: {
      title:'Zaštitne naočale', intro:'Trebate li jedan par naočala ili opremate cijeli tim? Opišite uvjete rada i odaberite način isprobavanja okvira.',
      order:'Naočale i količina', job:'Uvjeti rada', delivery:'Isprobavanje i isporuka', contact:'Kontaktni podaci', regular:'Ostali proizvodi',
      model:'Željeni model', any:'Trebam preporuku', quantity:'Broj pari', rxCount:'Od toga s dioptrijom', optional:'Ako je poznato',
      prescription:'Vrsta naočala', lens:'Vrsta dioptrijskih leća', use:'Radno okruženje', protection:'Rizici i svojstva', fitting:'Način isprobavanja', timing:'Željeni rok isporuke',
      multi:'Možete odabrati više opcija.', minimum:'Ako naručujete obje vrste naočala, unesite najmanje dva para.', range:'Broj pari s dioptrijom mora biti manji od ukupnog broja pari.',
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
      order:'Occhiali e quantità', job:'Condizioni di lavoro', delivery:'Prova e consegna', contact:'Recapiti', regular:'Altri prodotti',
      model:'Modello preferito', any:'Vorrei un consiglio', quantity:'Numero di paia', rxCount:'Paia con lenti graduate', optional:'Se noto',
      prescription:'Tipo di occhiali', lens:'Tipo di lenti graduate', use:'Ambiente di lavoro', protection:'Rischi e caratteristiche', fitting:'Modalità di prova', timing:'Periodo richiesto',
      multi:'Puoi selezionare più opzioni.', minimum:'Se scegli entrambi i tipi di occhiali, indica almeno due paia.', range:'Il numero di paia con lenti graduate deve essere inferiore al totale.',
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
      title:'Schutzbrillen', intro:'Ob für eine Person oder das ganze Team – beschreiben Sie die Arbeitsbedingungen und wählen Sie aus, wie Sie die Fassungen anprobieren möchten.',
      order:'Brillen und Stückzahl', job:'Arbeitsbedingungen', delivery:'Anprobe und Lieferung', contact:'Kontaktdaten', regular:'Weitere Produkte',
      model:'Wunschmodell', any:'Bitte beraten Sie mich', quantity:'Anzahl Brillen', rxCount:'Davon mit Sehstärke', optional:'Falls bekannt',
      prescription:'Brillentyp', lens:'Art der Korrektionsgläser', use:'Arbeitsumgebung', protection:'Risiken und Eigenschaften', fitting:'Gewünschte Anprobe', timing:'Gewünschter Zeitraum',
      multi:'Mehrfachauswahl möglich.', minimum:'Wenn Sie beide Varianten wählen, geben Sie mindestens zwei Brillen an.', range:'Die Anzahl mit Sehstärke muss kleiner als die Gesamtzahl sein.',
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
      order:'眼镜和数量', job:'工作条件', delivery:'试戴和交付', contact:'联系方式', regular:'其他产品',
      model:'首选型号', any:'请帮我选择', quantity:'眼镜数量（副）', rxCount:'其中配有度数的眼镜（副）', optional:'如已知',
      prescription:'眼镜类型', lens:'矫正镜片类型', use:'工作环境', protection:'风险和功能', fitting:'试戴方式', timing:'期望交付时间',
      multi:'可多选。', minimum:'选择两种类型时至少需要两副眼镜。', range:'有度数的眼镜数量必须少于总数。',
      options:{
        prescription:['有度数的防护眼镜','平光防护眼镜','两种都要','待定'],
        lens:['单光','渐进多焦点','双光','办公 / 中距离','多种镜片','请提供建议'],
        use:['生产','维修','实验室','施工现场','仓库','户外作业','其他','待定'],
        protection:['飞溅颗粒','粉尘','液体飞溅','阳光 / 紫外线','防雾','耐刮擦','兼容其他防护装备'],
        fitting:['上门为团队试戴','前往眼镜店','试戴样品','再次订购','请提供建议'],
        timing:['尽快','一个月内','三个月内','年度供应','仅作计划','时间灵活']
      }
    },
    fr: {
      title:'Lunettes de protection', intro:'Pour une paire ou toute une équipe, précisez vos conditions de travail et vos préférences d’essayage.',
      order:'Lunettes et quantité', job:'Conditions de travail', delivery:'Essayage et livraison', contact:'Coordonnées', regular:'Autres produits',
      model:'Modèle souhaité', any:'Aidez-moi à choisir', quantity:'Nombre de paires', rxCount:'Dont paires de lunettes correctrices', optional:'Si connu',
      prescription:'Type de lunettes', lens:'Type de verres correcteurs', use:'Environnement de travail', protection:'Risques et caractéristiques', fitting:'Mode d’essayage', timing:'Délai souhaité',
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
      title:'Gafas de seguridad', intro:'Tanto si necesita un par como si equipa a todo el personal, indique las condiciones de trabajo y cómo prefiere realizar la prueba de monturas.',
      order:'Gafas y cantidad', job:'Condiciones de trabajo', delivery:'Prueba y entrega', contact:'Datos de contacto', regular:'Otros productos',
      model:'Modelo preferido', any:'Necesito ayuda para elegir', quantity:'Número de pares', rxCount:'Pares graduados', optional:'Si se conoce',
      prescription:'Tipo de gafas', lens:'Tipo de lentes graduadas', use:'Entorno de trabajo', protection:'Riesgos y características', fitting:'Modalidad de prueba', timing:'Plazo de entrega deseado',
      multi:'Puede elegir varias opciones.', minimum:'Para combinar ambos tipos de gafas, indique al menos dos pares.', range:'Los pares graduados deben ser menos que el total.',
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
      order:'Okulary i liczba par', job:'Warunki pracy', delivery:'Przymiarka i dostawa', contact:'Dane kontaktowe', regular:'Inne produkty',
      model:'Preferowany model', any:'Proszę o pomoc w wyborze', quantity:'Liczba par', rxCount:'W tym z korekcją', optional:'Jeśli wiadomo',
      prescription:'Rodzaj okularów', lens:'Rodzaj soczewek korekcyjnych', use:'Środowisko pracy', protection:'Zagrożenia i właściwości', fitting:'Sposób przymiarki', timing:'Oczekiwany termin dostawy',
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
      order:'Наочаре и количина', job:'Услови рада', delivery:'Испробавање и испорука', contact:'Контакт подаци', regular:'Остали производи',
      model:'Жељени модел', any:'Треба ми препорука', quantity:'Број пари', rxCount:'Од тога са диоптријом', optional:'Ако је познато',
      prescription:'Врста наочара', lens:'Врста диоптријских сочива', use:'Радно окружење', protection:'Ризици и својства', fitting:'Начин испробавања', timing:'Жељени рок испоруке',
      multi:'Можете изабрати више опција.', minimum:'Ако наручујете обе врсте наочара, унесите најмање два пара.', range:'Број пари са диоптријом мора бити мањи од укупног броја пари.',
      options:{
        prescription:['Са диоптријом','Без диоптрије','Обе врсте','Још не знамо'],
        lens:['Једнофокусна','Прогресивна','Бифокална','Канцеларијска / средње даљине','Више врста сочива','Треба ми препорука'],
        use:['Производња','Одржавање','Лабораторија','Градилиште','Складиште','Рад на отвореном','Остало','Још није познато'],
        protection:['Летеће честице','Прашина','Прскање','Сунце / УВ','Против магљења','Отпорност на огреботине','Уз другу заштитну опрему'],
        fitting:['Проба оквира за тим у просторијама компаније','У оптици','Испробавање узорака','Поновна поруџбина','Треба ми препорука'],
        timing:['Што пре','У року од месец дана','У року од три месеца','Годишње снабдевање','Само планирање','По договору']
      }
    }
  };
  const copy=lang=>translations[String(lang).split('-')[0].toLowerCase()] || translations.en;
  const languages=['en','hr','it','de','zh','fr','es','pl','sr'];
  const wearerCopy={
    wear:'Wearer details (optional)|Podaci o korisnicima (neobavezno)|Dati di chi indossa gli occhiali (facoltativi)|Trägerdaten (optional)|佩戴者资料（选填）|Données des porteurs (facultatif)|Datos de los usuarios (opcional)|Dane użytkowników (opcjonalnie)|Подаци о корисницима (необавезно)',
    skip:'Skip this section for a team estimate. You can send individual details later.|Za okvirnu ponudu za tim preskočite ovaj dio. Podatke za pojedine osobe možete poslati naknadno.|Per un preventivo di gruppo salta questa sezione. Puoi inviare i dati individuali in seguito.|Für ein Gruppenangebot können Sie diesen Abschnitt überspringen und die Daten später übermitteln.|团体估价可跳过此部分，个人资料可稍后提供。|Pour un devis de groupe, passez cette section. Les données individuelles peuvent être transmises plus tard.|Para un presupuesto de grupo, omita esta sección. Puede facilitar los datos individuales más adelante.|Do wyceny grupowej pomiń tę sekcję. Dane poszczególnych osób możesz przesłać później.|За оквирну понуду за тим прескочите овај део. Податке за поједине особе можете послати накнадно.',
    wearer:'Wearer|Korisnik|Persona|Brillenträger|佩戴者|Porteur|Usuario|Użytkownik|Корисник',
    add:'Add wearer|Dodajte korisnika|Aggiungi persona|Person hinzufügen|添加佩戴者|Ajouter un porteur|Añadir usuario|Dodaj osobę|Додајте корисника',
    remove:'Remove|Uklonite|Rimuovi|Entfernen|移除|Retirer|Quitar|Usuń|Уклоните',
    name:'Full name|Ime i prezime|Nome e cognome|Vor- und Nachname|姓名|Nom et prénom|Nombre y apellidos|Imię i nazwisko|Име и презиме',
    mode:'Prescription|Dioptrija|Prescrizione|Korrektionswerte|配镜处方|Ordonnance|Graduación|Recepta|Диоптрија',
    later:'Name only, prescription to follow|Samo ime i prezime, nalaz naknadno|Solo nome e cognome, prescrizione in seguito|Nur Name, Verordnung folgt|仅填写姓名，稍后提供处方|Nom et prénom, ordonnance à fournir plus tard|Solo nombre y apellidos, graduación más adelante|Tylko imię i nazwisko, recepta później|Само име и презиме, налаз накнадно',
    manual:'Enter values|Unesite vrijednosti|Inserisci i valori|Werte eingeben|手动输入|Saisir les valeurs|Introducir valores|Wpisz wartości|Унесите вредности',
    pdf:'Upload PDF|Priložite PDF|Allega PDF|PDF hochladen|上传 PDF|Joindre un PDF|Adjuntar PDF|Dodaj PDF|Приложите PDF',
    file:'Prescription PDF|Nalaz u PDF-u|Prescrizione in PDF|Verordnung als PDF|处方 PDF|Ordonnance en PDF|Receta en PDF|Recepta w PDF|Налаз у PDF-у',
    limits:'Upload one prescription PDF per person. You can attach up to 15 files totalling no more than 10 MB.|Priložite po jedan nalaz u PDF-u za svaku osobu. Možete priložiti najviše 15 datoteka ukupne veličine do 10 MB.|Allega un PDF con la prescrizione per ciascuna persona. Puoi allegare fino a 15 file per un totale massimo di 10 MB.|Laden Sie pro Person eine Brillenverordnung als PDF hoch. Sie können bis zu 15 Dateien mit einer Gesamtgröße von höchstens 10 MB anhängen.|请为每人上传一份眼镜处方 PDF，最多 15 份，总大小不得超过 10 MB。|Joignez une ordonnance au format PDF par personne. Vous pouvez joindre jusqu’à 15 fichiers, dans la limite de 10 Mo au total.|Adjunte una receta en PDF por persona. Puede adjuntar hasta 15 archivos con un tamaño total máximo de 10 MB.|Załącz po jednej recepcie na okulary w formacie PDF dla każdej osoby. Możesz załączyć do 15 plików o łącznym rozmiarze do 10 MB.|Приложите по један налаз у ПДФ формату за сваку особу. Можете приложити највише 15 датотека укупне величине до 10 MB.',
    right:'Right eye (OD)|Desno oko (OD)|Occhio destro (OD)|Rechtes Auge (OD)|右眼 (OD)|Œil droit (OD)|Ojo derecho (OD)|Prawe oko (OD)|Десно око (OD)',
    left:'Left eye (OS)|Lijevo oko (OS)|Occhio sinistro (OS)|Linkes Auge (OS)|左眼 (OS)|Œil gauche (OS)|Ojo izquierdo (OS)|Lewe oko (OS)|Лево око (OS)',
    axis:'Axis (°)|Os (°)|Asse (°)|Achse (°)|轴位（°）|Axe (°)|Eje (°)|Oś (°)|Оса (°)',
    pd:'Total PD (mm)|Ukupni PD (mm)|DP totale (mm)|Gesamt-PD (mm)|总瞳距 (mm)|Écart pupillaire total (mm)|DP total (mm)|Łączne PD (mm)|Укупни PD (mm)',
    notes:'Prism, base or prescription notes|Prizma, baza ili napomena o dioptriji|Prisma, base o note sulla prescrizione|Prisma, Basis oder Hinweise zur Verordnung|棱镜、基底方向或处方说明|Prisme, base ou précisions sur l’ordonnance|Prisma, base o notas de la receta|Pryzmat, baza lub uwagi do recepty|Призма, база или напомена о диоптрији',
    hint:'Copy the values and their plus or minus signs exactly as shown on the prescription. If a pupillary distance (PD) is listed, enter either the value for each eye or the combined value.|Prepišite vrijednosti i predznake s nalaza. Ako je naveden razmak zjenica (PD), unesite ga za svako oko zasebno ili kao ukupnu vrijednost.|Copia i valori e i segni esattamente come indicati nella prescrizione. Se è riportata la distanza interpupillare (PD), inseriscila per ciascun occhio oppure come valore totale.|Übernehmen Sie die Werte und Vorzeichen genau aus der Verordnung. Falls die Pupillendistanz (PD) angegeben ist, tragen Sie diese je Auge oder als Gesamtwert ein.|请按照处方原样填写数值和正负号。如处方注明瞳距（PD），请填写双眼总瞳距或分别填写左右眼的瞳距。|Recopiez les valeurs et les signes de l’ordonnance. Si la distance pupillaire (PD) est indiquée, saisissez la valeur pour chaque œil ou la valeur totale.|Copie los valores y los signos de la receta. Si se indica la distancia pupilar (DP), introduzca el valor de cada ojo o la distancia total.|Przepisz z recepty wartości wraz ze znakami. Jeśli podano rozstaw źrenic (PD), wpisz go oddzielnie dla każdego oka lub łącznie.|Препишите вредности и предзнаке са налаза. Ако је наведен размак зеница (PD), унесите га за свако око посебно или као укупну вредност.',
    invalid:'Check this value. Use up to two decimal places.|Provjerite vrijednost. Unesite do dvije decimale.|Controlla il valore. Usa fino a due decimali.|Prüfen Sie den Wert. Geben Sie höchstens zwei Nachkommastellen ein.|请检查数值，最多两位小数。|Vérifiez la valeur. Saisissez au maximum deux décimales.|Revise el valor. Use como máximo dos decimales.|Sprawdź wartość. Wpisz maksymalnie dwie cyfry po przecinku.|Проверите вредност. Унесите до две децимале.',
    axisError:'Enter a whole number from 0 to 180.|Unesite cijeli broj od 0 do 180.|Inserisci un intero da 0 a 180.|Ganze Zahl von 0 bis 180 eingeben.|请输入 0 到 180 的整数。|Saisissez un entier de 0 à 180.|Introduzca un número entero de 0 a 180.|Podaj liczbę całkowitą od 0 do 180.|Унесите цео број од 0 до 180.',
    tooMany:'Check the total number of pairs and the number of prescription pairs for these wearers.|Provjerite ukupan broj pari naočala i broj pari s dioptrijom za navedene osobe.|Verifica il numero totale di paia di occhiali e il numero di paia con lenti graduate.|Bitte Gesamtzahl der Brillen und Anzahl mit Sehstärke prüfen.|请检查眼镜总数和有度数的眼镜数量。|Vérifiez le nombre total de paires et le nombre de paires avec correction.|Revise el número total de pares y el número de pares graduados para estas personas.|Sprawdź łączną liczbę par i liczbę par z korekcją.|Проверите укупан број пари наочара и број пари са диоптријом за наведене особе.',
    required:'Complete this field.|Ispunite ovo polje.|Compila questo campo.|Dieses Feld ausfüllen.|请填写此项。|Remplissez ce champ.|Complete este campo.|Wypełnij to pole.|Попуните ово поље.',
    consent:'I explicitly consent to Roller Technic using my name and any prescription for this quote and to fulfil the order if accepted. If submitting for someone else, I confirm they authorised me and explicitly consented to each use I select.|Izričito pristajem da Roller Technic koristi moje ime i podatke o dioptriji za ponudu i izvršenje narudžbe ako prihvatim ponudu. Ako šaljem tuđe podatke, potvrđujem da me ta osoba ovlastila i dala izričitu privolu za svaku odabranu svrhu.|Acconsento esplicitamente all’uso del mio nome e dei dati della prescrizione da parte di Roller Technic per il preventivo e, se accettato, per eseguire l’ordine. Se invio i dati per conto di altri, confermo di avere l’autorizzazione e il consenso esplicito della persona per ogni uso selezionato.|Ich willige ausdrücklich ein, dass Roller Technic meinen Namen und gegebenenfalls meine Sehstärken für das Angebot und bei Annahme für die Ausführung der Bestellung nutzt. Handle ich für eine andere Person, bestätige ich ihre Vollmacht und ihre ausdrückliche Einwilligung für jeden gewählten Zweck.|我明确同意 Roller Technic 使用我的姓名及所提供的处方数据来报价，并在报价获接受后履行订单。如代他人提交，我确认已获得佩戴者的授权及其对每项所选用途的明确同意。|Je consens expressément à ce que Roller Technic utilise mon nom et les données de mon ordonnance pour établir le devis et, en cas d’acceptation, exécuter la commande. Si j’agis pour un tiers, je confirme avoir son autorisation et son consentement explicite pour chaque usage choisi.|Consiento expresamente que Roller Technic use mi nombre y los datos de mi receta para el presupuesto y, si se acepta, para tramitar el pedido. Si actúo en nombre de otra persona, confirmo que me ha autorizado y ha dado su consentimiento explícito para cada uso seleccionado.|Wyraźnie zgadzam się, aby Roller Technic wykorzystywał moje imię, nazwisko i dane z recepty do wyceny, a po jej przyjęciu do realizacji zamówienia. Jeśli działam w imieniu innej osoby, potwierdzam, że mam jej upoważnienie oraz wyraźną zgodę na każdy wybrany cel.|Изричито пристајем да Roller Technic користи моје име и податке о диоптрији за понуду и извршење наруџбине ако се понуда прихвати. Ако шаљем туђе податке, потврђујем да ме је та особа овластила и дала изричит пристанак за сваку изабрану сврху.',
    after:'After delivery (optional)|Nakon isporuke (neobavezno)|Dopo la consegna (facoltativo)|Nach der Lieferung (optional)|交付后（可选）|Après la livraison (facultatif)|Tras la entrega (opcional)|Po dostawie (opcjonalnie)|После испоруке (необавезно)',
    support:'I agree to keep these details if needed for adjustments or complaints for up to 12 months after delivery.|Pristajem na čuvanje ovih podataka prema potrebi za prilagodbe ili reklamacije do 12 mjeseci od isporuke.|Acconsento a conservare questi dati se necessari per regolazioni o reclami fino a 12 mesi dalla consegna.|Ich willige in die Speicherung dieser Daten für nötige Anpassungen oder Reklamationen für bis zu 12 Monate ab Lieferung ein.|我同意在需要时保留这些资料，以便调整眼镜或处理投诉，交付后最长保留 12 个月。|J’accepte la conservation de ces données si nécessaire pour les ajustements ou réclamations jusqu’à 12 mois après la livraison.|Acepto que se guarden estos datos si son necesarios para ajustes o reclamaciones hasta 12 meses después de la entrega.|Zgadzam się na przechowywanie tych danych w razie potrzeby do dopasowania okularów lub obsługi reklamacji do 12 miesięcy od dostawy.|Пристајем на чување ових података ако су потребни за подешавања или рекламације до 12 месеци од испоруке.',
    repeat:'I agree to store and reuse these details for repeat orders for up to 24 months after delivery.|Pristajem na čuvanje i ponovnu uporabu ovih podataka za ponovne narudžbe do 24 mjeseca od isporuke.|Acconsento alla conservazione e al riutilizzo di questi dati per riordini fino a 24 mesi dalla consegna.|Ich willige in die Speicherung und Nutzung dieser Daten für Nachbestellungen für bis zu 24 Monate ab Lieferung ein.|我同意保留这些资料并用于再次订购，交付后最长保留 24 个月。|J’accepte la conservation et la réutilisation de ces données pour de nouvelles commandes jusqu’à 24 mois après la livraison.|Acepto que se conserven y reutilicen estos datos para repetir pedidos hasta 24 meses después de la entrega.|Zgadzam się na przechowywanie i ponowne wykorzystanie tych danych na potrzeby kolejnych zamówień do 24 miesięcy od dostawy.|Пристајем на чување и поновно коришћење ових података за поновљене наруџбине до 24 месеца од испоруке.',
    privacy:'We delete wearer details 90 days after submission or, if the quote is accepted, at delivery. The optional choices below let us keep them longer and do not affect your quote or order. To withdraw consent or request earlier deletion, contact|Podatke korisnika brišemo 90 dana nakon slanja upita. Ako prihvatite ponudu, brišemo ih pri isporuci. Neobavezne privole u nastavku dopuštaju dulje čuvanje i ne utječu na ponudu ni narudžbu. Za povlačenje privole ili ranije brisanje pišite na|Eliminiamo i dati personali dopo 90 giorni dall’invio o, se il preventivo è accettato, alla consegna. I consensi facoltativi qui sotto consentono di conservarli più a lungo e non incidono sul preventivo o sull’ordine. Per revocare il consenso o chiedere la cancellazione anticipata, scrivi a|Wir löschen die Daten 90 Tage nach der Anfrage oder bei Annahme des Angebots mit der Lieferung. Die folgenden freiwilligen Einwilligungen ermöglichen eine längere Speicherung und haben keinen Einfluss auf Angebot oder Bestellung. Für Widerruf oder vorzeitige Löschung schreiben Sie an|提交 90 天后我们会删除佩戴者资料。若报价获接受，则在交付时删除。下方的自愿选项允许延长保存时间，不影响报价或订单。如需撤回同意或提前删除，请联系|Nous supprimons les données des porteurs 90 jours après l’envoi ou, si le devis est accepté, à la livraison. Les choix facultatifs ci-dessous permettent une conservation plus longue sans incidence sur le devis ni sur la commande. Pour retirer votre consentement ou demander un effacement anticipé, écrivez à|Eliminamos los datos 90 días después del envío o, si se acepta el presupuesto, en el momento de la entrega. Las opciones voluntarias de abajo permiten conservarlos más tiempo y no afectan al presupuesto ni al pedido. Para retirar el consentimiento o solicitar la eliminación anticipada, escriba a|Usuwamy dane użytkowników po 90 dniach od wysłania zapytania lub, po przyjęciu oferty, w chwili dostawy. Poniższe dobrowolne zgody pozwalają przechowywać je dłużej i nie wpływają na wycenę ani zamówienie. Aby wycofać zgodę lub poprosić o wcześniejsze usunięcie, napisz na|Податке корисника бришемо 90 дана након слања упита или, ако је понуда прихваћена, при испоруци. Необавезни избори у наставку омогућавају дуже чување и не утичу на понуду ни наруџбину. За повлачење пристанка или раније брисање пишите на',
    policyLink:'Privacy policy|Pravila privatnosti|Informativa sulla privacy|Datenschutzerklärung|隐私政策|Politique de confidentialité|Política de privacidad|Polityka prywatności|Политика приватности'
  };
  for (const [key,line] of Object.entries(wearerCopy)) {
    const values=line.split('|');
    if(values.length!==languages.length)throw Error('Missing translation for '+key);
    languages.forEach((code,i)=>{translations[code][key]=values[i];});
  }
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
          const pick=key==='prescription' && initialModel ? 'rx' : 'unsure';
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
    // Keep wearer data out of data(), format(), repeat requests and summaries.
    // No named input here can become part of a regular form submission.
    const box=section('wear','04');
    box.classList.add('eq-wearers');
    el('p',box,'eq-full eq-explain',t.skip);
    // The same notice is accessible in the signed-in portal and the public form.
    const notice=el('p',box,'eq-full eq-privacy',t.privacy+' ');
    el('a',notice,'','info@rollertechnic.hr').href='mailto:info@rollertechnic.hr';
    const more=el('a',notice,'eq-policy',t.policyLink);
    const code=languages.find(code=>translations[code]===t);
    more.href='https://rollertechnic.hr/'+(code==='en'?'':code+'/')+'privacy-and-terms/privacy-policy.html#eyewear';
    more.target='_blank';
    more.rel='noopener noreferrer';
    const list=el('div',box,'eq-full eq-list');
    const actions=el('div',box,'eq-full eq-wear-actions');
    const add=el('button',actions,'eq-add-wearer','+ '+t.add);
    add.type='button';
    const indicator=el('small',actions,'');
    indicator.setAttribute('aria-live','polite');
    const entries=[];
    let revision=0;
    function refreshWearers() {
      add.hidden=entries.length>=150;
      indicator.textContent=entries.length?entries.length+' / 150':'';
      notice.hidden=entries.length===0;
      entries.forEach((entry,i)=>{
        entry.heading.textContent=t.wearer+' '+(i+1);
        entry.remove.setAttribute('aria-label',t.remove+' · '+entry.heading.textContent);
      });
      ++revision;
      validateRows();
    }
    function clearWearers() {
      entries.length=0;
      list.replaceChildren();
      refreshWearers();
    }
    const special=/[\x00-\x1f\x7f\u202a-\u202e\u2066-\u2069]/;
    const decimal=input=>input.value.trim().replace(',','.').replace(/^−/,'-').replace(/^([+-]?)\./,'$10.');
    function validateRows(){
      let rx=0,bytes=0,docs=0;
      entries.forEach(({c},i)=>{
        const mode=c.mode.value;
        const limit=prescription.value==='standard'?0:prescription.value==='mix'
          ? (count.value?count.valueAsNumber:quantity.valueAsNumber-1) : quantity.valueAsNumber;
        c.name.setCustomValidity(!c.name.value.trim()||special.test(c.name.value)?t.required:i>=quantity.valueAsNumber?t.tooMany:'');
        c.mode.setCustomValidity(mode!=='name' && ++rx>limit?t.tooMany:'');
        if(mode==='manual'){
          c.notes.setCustomValidity(special.test(c.notes.value)?t.invalid:'');
          for(const side of ['right','left']){
            const axis=c[side+'-axis'];
            axis.required=Number(decimal(c[side+'-cyl']))!==0;
            const v=axis.value.trim();
            axis.setCustomValidity((!v&&axis.required)||(v&&(!/^\d{1,3}$/.test(v)||+v>180))?t.axisError:'');
          }
          for(const [key,input] of Object.entries(c)){
            if(!/(?:^|-)(sph|cyl|add|pd)$/.test(key))continue;
            const v=decimal(input);
            const bad=key.endsWith('pd')?(!/^\d{1,3}(?:\.\d{1,2})?$/.test(v)||+v<=0):!/^[-+]?\d{1,3}(?:\.\d{1,2})?$/.test(v);
            input.setCustomValidity((v&&bad)||(!v&&input.required)?t.invalid:'');
          }
        } else if(mode==='pdf'){
          const file=c.pdf.files[0];
          bytes+=file?.size||0;
          ++docs;
          c.pdf.setCustomValidity(!file?.size||!/\.pdf$/i.test(file.name)||
            !['','application/pdf','application/octet-stream'].includes(file.type)||docs>15||bytes>10*1024*1024?t.limits:'');
        }
      });
    }
    function wearers(){
      validateRows();
      const rows=[],files=[];
      for(const {c} of entries){
        if(!Object.values(c).every(input=>input.validity.valid))return null;
        const row={name:c.name.value.trim(),mode:c.mode.value,consent:c.consent.checked,
          policy:2,support:c.support.checked,repeat:c.repeat.checked};
        if(row.mode==='pdf')files.push(c.pdf.files[0]);
        if(row.mode==='manual'){
          for(const side of ['right','left']){
            row[side]={};
            for(const k of ['sph','cyl','axis','add','pd'])row[side][k]=decimal(c[side+'-'+k]);
          }
          row.pd=decimal(c.pd);
          row.notes=c.notes.value.trim();
        }
        rows.push(row);
      }
      return {rows,files};
    }
    function addWearer(){
      if(entries.length>=150)return;
      const block=el('div',list,'eq-wearer');
      const top=el('div',block,'eq-wear-top');
      const heading=el('strong',top);
      const remove=el('button',top,'eq-remove-wearer',t.remove);
      remove.type='button';
      const person=el('div',block,'eq-fields');
      const c={};
      const addField=(container,key,label,tag='input',required=false)=>{
        const wrap=el('label',container,'eq-field');
        const title=el('span',wrap,'',label);
        if(required)el('b',title,'',' *').setAttribute('aria-hidden','true');
        const input=c[key]=el(tag,wrap);
        input.autocomplete='off';
        input.spellcheck=false;
        input.dataset.wearer=key;
        input.required=required;
        return input;
      };
      const name=addField(person,'name',t.name,'input',true);
      name.maxLength=140;
      const mode=addField(person,'mode',t.mode,'select');
      for(const value of ['name','manual','pdf'])el('option',mode,'',value==='name'?t.later:t[value]).value=value;
      const detail=el('div',block,'eq-personal');
      const permission=(container,key,required=false)=>{
        const agree=el('label',container,'eq-agree');
        const control=c[key]=el('input',agree);
        control.type='checkbox';
        control.autocomplete='off';
        control.dataset.wearer=key;
        control.required=required;
        control.checked=false;
        const caption=el('span',agree,'',t[key]);
        if(required)el('b',caption,'',' *').setAttribute('aria-hidden','true');
      };
      permission(block,'consent',true);
      const options=el('fieldset',block,'eq-after');
      el('legend',options,'',t.after);
      permission(options,'support');
      permission(options,'repeat');
      const clearPermissions=()=>{c.consent.checked=c.support.checked=c.repeat.checked=false;};
      const entry={block,c,heading,remove};
      entries.push(entry);
      const rebuild=()=>{
        clearPermissions();
        updateMode(entry);
        // Discard a replaced prescription and every associated file reference.
        detail.replaceChildren();
        for(const k of Object.keys(c))if(!['name','mode','consent','support','repeat'].includes(k))delete c[k];
        if(mode.value==='pdf'){
          const file=addField(detail,'pdf',t.file,'input',true);
          file.type='file';file.accept='.pdf,application/pdf';
          el('p',detail,'eq-explain',t.limits);
        }
        if(mode.value==='manual'){
          el('p',detail,'eq-explain',t.hint);
          for(const side of ['right','left']){
            const group=el('fieldset',detail,'eq-side');
            el('legend',group,'',t[side]);
            const inputs=el('div',group,'eq-values');
            for(const key of ['sph','cyl','axis','add','pd']){
              const label=key==='axis'?t.axis:key==='pd'?'PD (mm)':key.toUpperCase();
              const value=addField(inputs,side+'-'+key,label,'input',key==='sph');
              value.maxLength=7;
              // Signed optical values need a keyboard with + and −.
              if(key==='axis'||key==='pd')value.inputMode=key==='axis'?'numeric':'decimal';
            }
          }
          const more=el('div',detail,'eq-fields');
          const pd=addField(more,'pd',t.pd);
          pd.inputMode='decimal';pd.maxLength=6;
          addField(more,'notes',t.notes).maxLength=400;
        }
        ++revision;
        validateRows();
      };
      mode.addEventListener('change',rebuild);
      name.addEventListener('input',clearPermissions);
      name.addEventListener('change',clearPermissions);
      remove.addEventListener('click',()=>{
        const idx=entries.indexOf(entry);
        if(idx<0)return;
        entries.splice(idx,1);
        block.remove();
        refreshWearers();
        (entries[idx]?.c.name||add).focus();
      });
      updateMode(entry);
      refreshWearers();
      name.focus();
    }
    function updateMode({c}) {
      const standard=prescription.value==='standard';
      for(const option of c.mode.options)if(option.value!=='name')option.disabled=standard;
      // If Rx data is already present, keep it visible. Changing the order
      // to non-prescription must not silently send or discard those details.
      c.mode.parentElement.hidden=standard&&c.mode.value==='name';
      c.name.parentElement.classList.toggle('eq-full',c.mode.parentElement.hidden);
    }
    add.addEventListener('click',addWearer);
    refreshWearers();


    const sync=()=>{
      const mixed=prescription.value==='mix';
      lens.parentNode.hidden=prescription.value==='standard';
      count.parentNode.hidden=!mixed;
      quantity.setCustomValidity(mixed && quantity.valueAsNumber===1?t.minimum:'');
      count.max=mixed && quantity.valueAsNumber>1 ? String(quantity.valueAsNumber-1):'9999';
      count.setCustomValidity(mixed && count.valueAsNumber>=quantity.valueAsNumber?t.range:'');
      // Hidden fields must not block a non-mixed order.
      if(!mixed) count.value='';
      entries.forEach(updateMode);
      validateRows();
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
    // All catalogue models have a prescription option. A deliberate choice
    // (including an imported order) always takes precedence over the default.
    let prescriptionChosen=false;
    const prefill=values=>{
      if(!format(values,lang,models)) return false;
      prescriptionChosen=true;
      clearWearers();
      for (const [key,control] of Object.entries(field)) control.value=key==='lens'&&!values.lens?'unsure':values[key]??'';
      for (const option of options) option.checked=values.protection.includes(option.value);
      sync();
      return true;
    };
    const changed=event=>{
      if(event.target===prescription)prescriptionChosen=true;
      if(event.target===model && !prescriptionChosen)prescription.value=model.value?'rx':'unsure';
      if(event.target.hasAttribute('data-wearer')){
        ++revision;
        if(event.target.dataset.wearer!=='mode')validateRows();
      }else sync();
    };
    host.addEventListener('input',changed);
    host.addEventListener('change',changed);
    host.closest('form')?.addEventListener('reset',()=>{
      prescriptionChosen=false;
      clearWearers();
      queueMicrotask(sync);
    });
    sync();
    return {
      title:t.title, intro:t.intro, data, prefill, wearers, clearWearers, revision:()=>revision,
      quantity:()=>quantity.valueAsNumber, model:()=>model.value,
      message:()=>format(data(),lang,models)
    };
  }
  globalThis.RTEyeForm=Object.assign(mount,{format,copy});
})();
