"""Static, translatable UI for the roller defect and covering comparison tools."""

# Roll circumference model: E. Cohen, Coating Defects, Detection, Causes and Cures
# https://library.rolltoroll.org/content/files/2024/03/cohen2.pdf
# https://wolorin.com/blog/repeat-marks-web-materials/
DEFECT = {
'en': """Repeating marks|Distance between marks|Units|Equally spaced marks per turn|Compare roller diameters (optional)|Diameter difference|Estimated diameter|Illustration only|Use the average distance between marks on a sample. Slip, compression and web stretch can change the repeat. A close match suggests a possible cause but does not confirm it.|Enter a positive decimal without thousands separators.|Other signs|Cracks or swelling|List the fluids, cleaners and temperature changes before the damage appeared.|Uneven wear|Compare the centre and end diameters from your inspection report.|Covering separation|Record where the separation starts and any recent changes in load or heat.|Measure along the direction of travel.|Known diameters""",
'hr': """Tragovi koji se ponavljaju|Razmak između tragova|Jedinice|Broj jednako razmaknutih tragova po okretaju|Usporedba promjera valjaka (neobavezno)|Razlika u promjeru|Procijenjeni promjer|Shematski prikaz|Koristite prosječan razmak na uzorku. Proklizavanje, stlačivanje i istezanje trake mogu utjecati na razmak. Podudarnost nije dokaz uzroka.|Unesite pozitivan broj bez razdjelnika tisućica.|Ostali znakovi|Pukotine ili bubrenje|Navedite tekućine, sredstva za čišćenje i promjene temperature prije pojave oštećenja.|Neravnomjerno trošenje|U izvješću o pregledu usporedite promjere izmjerene na sredini i krajevima valjka.|Odvajanje obloge|Zabilježite početak odvajanja i nedavne promjene opterećenja ili temperature.|Mjerite u smjeru kretanja trake.|Poznati promjeri""",
'it': """Segni ripetitivi|Distanza tra i segni|Unità|Segni equidistanti per giro|Confronto dei diametri (facoltativo)|Differenza di diametro|Diametro stimato|Schema indicativo|Usa la distanza media su un campione. Slittamento, compressione e allungamento del nastro possono alterare il passo. Una corrispondenza è solo un indizio.|Inserisci un numero positivo senza separatori delle migliaia.|Altri sintomi|Crepe o rigonfiamenti|Indica i fluidi, i detergenti e le variazioni di temperatura precedenti al danno.|Usura irregolare|Confronta i diametri al centro e alle estremità nel rapporto di controllo.|Distacco del rivestimento|Annota dove inizia il distacco ed eventuali variazioni recenti di carico o temperatura.|Misura nel senso di avanzamento.|Diametri noti""",
'de': """Wiederkehrende Abdrücke|Abstand der Abdrücke|Einheiten|Gleichmäßig verteilte Abdrücke pro Umdrehung|Walzendurchmesser vergleichen (optional)|Durchmesserabweichung|Geschätzter Durchmesser|Schematische Darstellung|Nutzen Sie den mittleren Abstand auf einem Muster. Schlupf, Kompression und Bahndehnung können den Abstand ändern. Eine Übereinstimmung ist nur ein Hinweis.|Bitte eine positive Zahl ohne Tausendertrennzeichen eingeben.|Weitere Anzeichen|Risse oder Quellung|Notieren Sie Medien, Reiniger und Temperaturänderungen vor dem Schaden.|Ungleichmäßiger Verschleiß|Vergleichen Sie die Durchmesser an den Enden und in der Mitte laut Prüfbericht.|Ablösung des Bezugs|Notieren Sie den Ausgangspunkt der Ablösung und Änderungen der Last oder Temperatur.|In Laufrichtung messen.|Bekannte Durchmesser""",
'fr': """Marques périodiques|Distance entre les marques|Unités|Marques équidistantes par tour|Comparer les diamètres (facultatif)|Écart de diamètre|Diamètre estimé|Schéma indicatif|Utilisez l’écart moyen sur un échantillon. Glissement, compression et étirement de la bande peuvent modifier le pas. Une correspondance reste un indice.|Saisissez un nombre positif sans séparateur de milliers.|Autres symptômes|Fissures ou gonflement|Indiquez les fluides et nettoyants utilisés ainsi que les variations de température avant l’apparition du défaut.|Usure irrégulière|Comparez les diamètres au centre et aux extrémités dans le rapport de contrôle.|Décollement du revêtement|Notez le point de départ du décollement et tout changement récent de charge ou de température.|Mesurez dans le sens de défilement.|Diamètres connus""",
'es': """Marcas periódicas|Distancia entre marcas|Unidades|Marcas equidistantes por vuelta|Comparar diámetros (opcional)|Diferencia de diámetro|Diámetro estimado|Esquema orientativo|Use la distancia media en una muestra. El deslizamiento, la compresión y el estiramiento de la banda pueden alterar el paso. Una coincidencia es solo una pista.|Introduzca un número positivo sin separador de miles.|Otros síntomas|Grietas o hinchamiento|Anote los fluidos, limpiadores y cambios de temperatura previos al daño.|Desgaste desigual|En el informe de inspección, compare los diámetros medidos en el centro y en los extremos del rodillo.|Desprendimiento del recubrimiento|Anote dónde empieza el desprendimiento y los cambios recientes de carga o temperatura.|Mida en el sentido de avance.|Diámetros conocidos""",
'pl': """Powtarzające się ślady|Odstęp między śladami|Jednostki|Równomiernie rozmieszczone ślady na obrót|Porównaj średnice wałków (opcjonalnie)|Różnica średnic|Szacowana średnica|Schemat poglądowy|Użyj średniego odstępu na próbce. Poślizg, ściskanie i rozciąganie wstęgi mogą zmieniać odstęp. Zgodność to tylko wskazówka.|Wpisz liczbę dodatnią bez separatora tysięcy.|Inne objawy|Pęknięcia lub pęcznienie|Wymień płyny, środki czyszczące i zmiany temperatury przed pojawieniem się uszkodzeń.|Nierównomierne zużycie|Porównaj średnice na końcach i w środku z protokołu kontroli.|Odspajanie powłoki|Zapisz miejsce początku odspojenia i ostatnie zmiany obciążenia lub temperatury.|Mierz w kierunku przesuwu wstęgi.|Znane średnice""",
'zh': """周期性印痕|相邻印痕间距|单位|每转一圈产生的等距印痕数|比较已知辊径（选填）|辊径差值|估算辊径|示意图|取样品上多个间距的平均值。打滑、压缩和卷材拉伸都可能改变间距。尺寸吻合只能提供线索，不能确定原因。|请输入正数，不要使用千位分隔符。|其他迹象|开裂或溶胀|请列出受损前接触的液体及清洗剂，并说明温度变化。|磨损不均|对比检验报告中的辊面中部和两端直径。|包胶脱层|记录脱层起点以及近期载荷和温度的变化。|沿卷材运行方向测量。|已知辊径""",
"sr": "Трагови који се понављају|Размак између трагова|Јединице|Број једнако размакнутих трагова по обртају|Поређење пречника ваљака (необавезно)|Разлика у пречнику|Процењени пречник|Шематски приказ|Користите просечан размак на узорку. Проклизавање, сабијање и истезање траке могу утицати на размак. Подударност није доказ узрока.|Унесите позитиван број без сепаратора хиљада.|Остали знаци|Пукотине или бубрење|Наведите течности, средства за чишћење и промене температуре пре појаве оштећења.|Неравномерно трошење|У извештају о прегледу упоредите пречнике измерене на средини и крајевима ваљка.|Одвајање облоге|Забележите почетак одвајања и недавне промене оптерећења или температуре.|Мерите у смеру кретања траке.|Познати пречници"
}

# Starting points for a technical review, deliberately no product ratings.
# https://www.hannecard.com/media/files/hannecard-selection-guide-en.pdf
# https://www.trelleborg.com/en/fluidhandling/about-us/knowledge-and-experience/epdm-or-nbr
MATERIAL = {
'en': """Operating conditions|Contact medium|Dry contact|Water|Mineral oil|Ink, solvent or mixture|Unknown|Main priority|General use|Abrasion resistance|Release|Weather resistance|Surface temperature|Ambient|Elevated|Load|Steady|Heavy or cyclic|Families to compare|Discuss first|Technical review|Polyurethane|Consider for dry abrasion. Check heat build-up under load.|Nitrile rubber|Consider for mineral oils. Check additives and temperature.|Consider for water or ozone exposure. Avoid mineral oils.|Silicone|Consider for heat or release. Check wear under load.|Provide the fluid and cleaner names, concentration and contact time.|Confirm continuous and peak temperatures, speed and load.|Combined demands need a compound review.|This screen cannot confirm compatibility. Validate the exact formulation in service conditions before ordering.|Ethylene propylene diene rubber|Covering selection""",
'hr': """Radni uvjeti|Kontaktni medij|Suhi kontakt|Voda|Mineralno ulje|Boja, otapalo ili mješavina|Nepoznato|Glavni zahtjev|Opća uporaba|Otpornost na habanje|Neprianjanje|Otpornost na vremenske utjecaje|Temperatura površine|Temperatura okoline|Povišena|Opterećenje|Stalno|Veliko ili cikličko|Usporedba materijala|Prvo razmotrite|Tehnička provjera|Poliuretan|Za uvjete suhog trenja. Provjerite zagrijavanje pod opterećenjem.|Nitrilna guma|Za mineralna ulja. Provjerite aditive i temperaturu.|Za vodu ili ozon. Izbjegavajte mineralna ulja.|Silikon|Za rad pri povišenim temperaturama ili kada je potrebno spriječiti prianjanje. Provjerite trošenje pod opterećenjem.|Navedite nazive tekućina i sredstava za čišćenje, koncentraciju i trajanje kontakta.|Potvrdite stalnu i vršnu temperaturu, brzinu i opterećenje.|Kombinirani zahtjevi traže provjeru smjese.|Ovaj pregled ne potvrđuje kompatibilnost. Prije narudžbe provjerite konkretnu smjesu u radnim uvjetima.|Etilen-propilen-dienska guma|Odabir obloge""",
'it': """Condizioni operative|Mezzo a contatto|Contatto a secco|Acqua|Olio minerale|Inchiostro, solvente o miscela|Non noto|Priorità|Uso generale|Resistenza all’abrasione|Antiaderenza|Resistenza agli agenti atmosferici|Temperatura superficiale|Ambiente|Elevata|Carico|Costante|Elevato o ciclico|Materiali a confronto|Da valutare per primo|Verifica tecnica|Poliuretano|Per abrasione a secco. Verifica il riscaldamento sotto carico.|Gomma nitrilica|Per oli minerali. Verifica gli additivi e la temperatura.|Per acqua o ozono. Evita gli oli minerali.|Silicone|Per calore o antiaderenza. Verifica l’usura sotto carico.|Indica i nomi dei fluidi e dei detergenti, le concentrazioni e la durata del contatto.|Conferma le temperature di esercizio e di picco, la velocità e il carico.|I requisiti combinati richiedono una verifica della mescola.|La selezione non garantisce la compatibilità. Prima di ordinare, verifica la mescola specifica nelle condizioni operative.|Gomma etilene-propilene-diene|Scelta del rivestimento""",
'de': """Betriebsbedingungen|Kontaktmedium|Trockenkontakt|Wasser|Mineralöl|Druckfarbe, Lösemittel oder Gemisch|Unbekannt|Hauptanforderung|Allgemeiner Einsatz|Abriebfestigkeit|Antihaftwirkung|Witterungsbeständigkeit|Oberflächentemperatur|Umgebungstemperatur|Erhöht|Belastung|Gleichmäßig|Hoch oder zyklisch|Werkstoffvergleich|Zuerst prüfen|Technische Prüfung|Polyurethan|Bei trockenem Abrieb. Erwärmung unter Last prüfen.|Nitrilkautschuk|Bei Mineralölen. Zusätze und Temperatur prüfen.|Bei Wasser oder Ozon. Mineralöle vermeiden.|Silikon|Bei Hitze oder für Antihaftwirkung. Verschleiß unter Last prüfen.|Medien und Reiniger, Konzentration und Kontaktdauer angeben.|Dauer- und Spitzentemperatur, Geschwindigkeit und Last bestätigen.|Die Kombination erfordert eine Prüfung der Mischung.|Die Vorauswahl bestätigt keine Verträglichkeit. Prüfen Sie die konkrete Mischung vor der Bestellung unter Einsatzbedingungen.|Ethylen-Propylen-Dien-Kautschuk|Bezugsauswahl""",
'fr': """Conditions de service|Milieu en contact|Contact à sec|Eau|Huile minérale|Encre, solvant ou mélange|Inconnu|Priorité|Usage général|Résistance à l’abrasion|Antiadhérence|Résistance aux intempéries|Température de surface|Ambiante|Élevée|Charge|Constante|Forte ou cyclique|Familles à comparer|À étudier en premier|Étude technique|Polyuréthane|Pour l’abrasion à sec. Vérifiez l’échauffement en charge.|Caoutchouc nitrile|Pour les huiles minérales. Vérifiez les additifs et la température.|Pour l’eau ou l’ozone. Évitez les huiles minérales.|Silicone|Pour la chaleur ou l’antiadhérence. Vérifiez l’usure en charge.|Précisez les fluides et nettoyants, la concentration et la durée de contact.|Confirmez les températures en continu et en pointe, la vitesse et la charge.|Ces exigences combinées nécessitent une étude du mélange.|Ce premier tri ne garantit pas la compatibilité. Validez la formulation en conditions réelles avant toute commande.|Caoutchouc éthylène-propylène-diène|Choix du revêtement""",
'es': """Condiciones de trabajo|Medio de contacto|Contacto seco|Agua|Aceite mineral|Tinta, disolvente o mezcla|Desconocido|Prioridad|Uso general|Resistencia a la abrasión|Antiadherencia|Resistencia a la intemperie|Temperatura superficial|Ambiente|Elevada|Carga|Constante|Alta o cíclica|Familias para comparar|Evaluar primero|Revisión técnica|Poliuretano|Para abrasión en seco. Compruebe el calentamiento bajo carga.|Caucho nitrílico|Para aceites minerales. Compruebe aditivos y temperatura.|Para agua u ozono. Evite los aceites minerales.|Silicona|Para calor o antiadherencia. Compruebe el desgaste bajo carga.|Indique fluidos y limpiadores, concentración y tiempo de contacto.|Confirme temperaturas continuas y máximas, velocidad y carga.|Los requisitos combinados requieren revisar el compuesto.|Esta selección no confirma la compatibilidad. Valide la formulación en condiciones de trabajo antes de hacer el pedido.|Caucho de etileno-propileno-dieno|Selección de recubrimiento""",
'pl': """Warunki pracy|Medium kontaktowe|Kontakt na sucho|Woda|Olej mineralny|Farba, rozpuszczalnik lub mieszanina|Nieznane|Priorytet|Zastosowanie ogólne|Odporność na ścieranie|Nieprzywieranie|Odporność na warunki atmosferyczne|Temperatura powierzchni|Otoczenia|Podwyższona|Obciążenie|Stałe|Wysokie lub cykliczne|Porównanie materiałów|Sprawdź najpierw|Ocena techniczna|Poliuretan|Przy ścieraniu na sucho. Sprawdź nagrzewanie pod obciążeniem.|Kauczuk nitrylowy|Przy olejach mineralnych. Sprawdź dodatki i temperaturę.|Przy kontakcie z wodą lub ozonem. Unikaj olejów mineralnych.|Silikon|Przy wysokiej temperaturze lub przywieraniu. Sprawdź zużycie pod obciążeniem.|Podaj nazwy płynów i środków czyszczących, stężenie i czas kontaktu.|Potwierdź temperaturę ciągłą i szczytową, prędkość i obciążenie.|Jeśli trzeba spełnić kilka wymagań jednocześnie, sprawdź skład mieszanki.|Wynik nie potwierdza zgodności. Przed zamówieniem sprawdź konkretną mieszankę w warunkach pracy.|Kauczuk etylenowo-propylenowo-dienowy|Dobór powłoki""",
'zh': """工况|接触介质|干接触|水|矿物油|油墨、溶剂或混合物|未知|首要要求|一般用途|耐磨|防粘|耐候|表面温度|常温|高温|载荷|稳定|重载或循环载荷|材料对比|优先评估|技术评估|聚氨酯|可考虑用于干摩擦工况。需核实受载发热情况。|丁腈橡胶|可考虑用于矿物油工况。需核实添加剂和温度。|可考虑用于接触水或臭氧的工况。避免接触矿物油。|硅橡胶|可考虑用于高温或防粘工况。需核实受载磨损情况。|请提供接触液体及清洗剂的名称、浓度和接触时间。|请确认持续工作温度、峰值温度、速度和载荷。|多项要求并存时，需专门评估配方。|初筛不能确认相容性。订购前需在实际工况下验证具体配方。|三元乙丙橡胶|包胶材料选择""",
"sr": "Радни услови|Контактни медиј|Суви контакт|Вода|Минерално уље|Боја, растварач или мешавина|Непознато|Главни захтев|Општа употреба|Отпорност на хабање|Неприањање|Отпорност на временске утицаје|Температура површине|Температура околине|Повишена|Оптерећење|Стално|Велико или циклично|Поређење материјала|Прво размотрите|Техничка провера|Полиуретан|За услове сувог трења. Проверите загревање под оптерећењем.|Нитрилна гума|За минерална уља. Проверите адитиве и температуру.|За воду или озон. Избегавајте минерална уља.|Силикон|За рад при повишеним температурама или када треба спречити приањање. Проверите трошење под оптерећењем.|Наведите називе течности и средстава за чишћење, концентрацију и трајање контакта.|Потврдите сталну и највишу температуру, брзину и оптерећење.|Комбиновани захтеви траже проверу смеше.|Овај преглед не потврђује компатибилност. Пре поруџбине проверите конкретну смешу у радним условима.|Етилен-пропилен-диенска гума|Избор облоге"
}

MORE = {
'en':'Cleaning agents|Line speed|Extra details (optional)|Industry|Temperature|Example|No repeating marks|Repeat pitch',
'hr':'Sredstva za čišćenje|Brzina linije|Dodatni podaci (neobavezno)|Industrija|Temperatura|Primjer|Bez ponavljajućih tragova|Korak ponavljanja',
'it':'Detergenti|Velocità di linea|Dati aggiuntivi (facoltativi)|Settore|Temperatura|Esempio|Nessun segno ripetitivo|Passo di ripetizione',
'de':'Reinigungsmittel|Bahngeschwindigkeit|Weitere Angaben (optional)|Branche|Temperatur|Beispiel|Keine wiederkehrenden Abdrücke|Wiederholabstand',
'fr':'Produits de nettoyage|Vitesse de ligne|Précisions (facultatives)|Secteur|Température|Exemple|Aucune marque périodique|Pas de répétition',
'es':'Productos de limpieza|Velocidad de línea|Datos adicionales (opcionales)|Sector|Temperatura|Ejemplo|Sin marcas periódicas|Paso de repetición',
'pl':'Środki czyszczące|Prędkość linii|Dodatkowe dane (opcjonalnie)|Branża|Temperatura|Przykład|Bez powtarzających się śladów|Skok powtórzenia',
'zh':'清洗剂|线速度|更多信息（选填）|行业|温度|示例|无周期性印痕|重复间距',
"sr": "Средства за чишћење|Брзина линије|Додатни подаци (необавезно)|Индустрија|Температура|Пример|Без понављајућих трагова|Корак понављања"
}


NONE = {'en':'None','hr':'Bez sredstva','it':'Nessuno','de':'Keine','fr':'Aucun','es':'Ninguno','pl':'Brak','zh':'无', "sr": "Без средства"}
OBS = {
    'en':'Select observed symptoms', 'hr':'Odaberite uočene znakove', 'it':'Seleziona i sintomi osservati',
    'de':'Beobachtete Anzeichen auswählen', 'es':'Seleccione los síntomas observados',
    'fr':'Sélectionnez les symptômes observés', 'pl':'Zaznacz zaobserwowane objawy', 'zh':'请选择已观察到的现象',
    "sr": "Изаберите уочене знаке"
}


def _choice(key, title, options, selected=0):
    tags=''.join(f'<option value="{k}"{" selected" if j==selected else ""}>{label}</option>'
                 for j, (k,label) in enumerate(options))
    return f'<label class="dg-field"><span>{title}</span><select id="dg-{key}">{tags}</select></label>'


def _number(key, title, default=''):
    return f'''<label class="dg-field"><span>{title} <small data-dg-unit>mm</small></span>
        <input inputmode="decimal" id="dg-{key}" maxlength="18" value="{default}" aria-describedby="dg-error" autocomplete="off"></label>'''


# A schematic side view. Reposition both the contact marks and the dimension as
# the repeat changes. There are deliberately no animated moving parts.
_WHEEL = """
<svg class="dg-drawing" viewBox="0 0 440 192" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
<defs>
 <radialGradient id="dg-rubber" cx="25%" cy="17%" r="88%">
  <stop stop-color="#6687d8"/><stop offset=".48" stop-color="#2447a1"/><stop offset="1" stop-color="#0b1a65"/>
 </radialGradient>
 <linearGradient id="dg-steel" x1=".2" y1="0" x2=".9" y2="1">
  <stop stop-color="#77859e"/><stop offset=".34" stop-color="#f9fcff"/><stop offset=".59" stop-color="#bac8da"/><stop offset=".84" stop-color="#778197"/><stop offset="1" stop-color="#dce9f7"/>
 </linearGradient>
 <pattern id="dg-grid" width="16" height="16" patternUnits="userSpaceOnUse">
  <circle cx="8" cy="8" r=".7" fill="currentColor" opacity=".22"/>
 </pattern>
</defs>
<rect width="440" height="192" fill="url(#dg-grid)"/>
<g id="dg-cylinder" transform="translate(84 93)">
 <circle r="44" fill="url(#dg-rubber)" stroke="#112662" stroke-width="1"/>
 <circle r="41.5" fill="none" stroke="#8bafff" stroke-width=".65"/>
 <circle r="32" fill="url(#dg-steel)" stroke="#162761" stroke-width="1.6"/>
 <circle r="24" fill="none" stroke="#4e5971" stroke-width=".55"/>
 <circle r="15" fill="#39475e"/><circle r="13" fill="url(#dg-steel)"/>
 <circle r="5" fill="#253851"/>
 <path d="M0 -5v-3h4v6h-4" fill="#253851"/>
 <path d="M-35 11a37 37 0 0 0 12 18m-7 1 8-.4-2-8" fill="none" stroke="#eaf3ff" stroke-width="2" stroke-linecap="round"/>
 <g id="dg-marks"></g>
</g>
<g stroke="currentColor" fill="none" stroke-width="1.2">
 <path d="M12 142H428M12 152H428M376 174H420l-7-6m7 6-7 6"/>
 <path id="dg-dimension"/>
</g>
<g id="dg-repeat"></g>
</svg>"""


TRACE = {
'en':'Printed sample|Tap a roller to enter its diameter.|Within 1 mm of the estimate|No comparison within 1 mm|The highlight uses a 1 mm window for illustration only. Check the actual operating diameters and surface speeds.|Preview enquiry|Enter a diameter for each position you want to compare.|Explore this position',
'hr':'Uzorak otiska|Dodirnite valjak za unos promjera.|Odstupanje do 1 mm od procjene|Nema podudaranja unutar 1 mm|Prag od 1 mm služi samo za prikaz. Provjerite stvarne radne promjere i obodne brzine.|Pregled upita|Unesite promjer za svaku poziciju koju želite usporediti.|Istražite ovu poziciju',
'it':'Campione stampato|Seleziona un rullo per inserire il diametro.|Entro 1 mm dalla stima|Nessun riscontro entro 1 mm|La soglia di 1 mm è solo indicativa. Verifica i diametri effettivi di lavoro e le velocità periferiche.|Anteprima della richiesta|Inserisci il diametro di ogni posizione che vuoi confrontare.|Esplora questa posizione',
'de':'Druckmuster|Auf eine Walze tippen und Durchmesser eingeben.|Abweichung vom Schätzwert bis 1 mm|Keine Übereinstimmung innerhalb von 1 mm|Die Schwelle von 1 mm dient nur zur Veranschaulichung. Prüfen Sie die tatsächlichen Arbeitsdurchmesser und Umfangsgeschwindigkeiten.|Anfragevorschau|Geben Sie für jede zu vergleichende Position einen Durchmesser ein.|Diese Position ansehen',
'fr':'Échantillon imprimé|Touchez un rouleau pour saisir son diamètre.|Écart maximal de 1 mm par rapport à l’estimation|Aucune correspondance à 1 mm près|Le seuil de 1 mm est donné à titre illustratif. Vérifiez les diamètres réels en service et les vitesses périphériques.|Aperçu de la demande|Saisissez le diamètre de chaque position à comparer.|Explorer cette position',
'es':'Muestra impresa|Toque un rodillo para introducir el diámetro.|Diferencia de hasta 1 mm respecto a la estimación|Sin coincidencias a 1 mm o menos|El umbral de 1 mm es ilustrativo. Compruebe los diámetros reales de trabajo y las velocidades periféricas.|Vista previa de la consulta|Introduzca el diámetro de cada posición que desee comparar.|Explorar esta posición',
'pl':'Próbka wydruku|Dotknij wałka, aby wpisać średnicę.|Różnica do 1 mm względem szacunku|Brak dopasowania w granicach 1 mm|Próg 1 mm służy jedynie do ilustracji. Sprawdź rzeczywiste średnice robocze i prędkości obwodowe.|Podgląd zapytania|Podaj średnicę wałka na każdej pozycji, którą chcesz porównać.|Zobacz tę pozycję',
'zh':'印刷样张|点选辊筒以输入直径。|与估算值相差不超过 1 毫米|没有相差 1 毫米以内的匹配项|1 毫米阈值仅用于演示。请核对实际工作直径和辊面线速度。|预览询价|请为需要比较的每个位置输入直径。|查看此位置',
"sr": "Узорак отиска|Додирните ваљак за унос пречника.|Одступање до 1 mm од процене|Нема подударања унутар 1 mm|Праг од 1 mm служи само за приказ. Проверите стварне радне пречнике и ободне брзине.|Преглед упита|Унесите пречник за сваку позицију коју желите да упоредите.|Истражите ову позицију"
}


def _translation(lang):
    # Retain a second set of labels for a bilingual shop floor / engineering handoff.
    import machine
    _,processes,positions=machine.layout(lang)
    return dict(fields=DEFECT[lang].split('|'), lines=processes,
                rolls=[row[0] for row in positions], sample=MORE[lang].split('|')[5],
                notes=TRACE[lang].split('|'), no_pitch=MORE[lang].split('|')[6])


def defect(lang):
    from html import escape
    import json
    import machine
    ui,processes,positions=machine.layout(lang)
    tr=TRACE[lang].split('|')
    secondary='hr' if lang=='en' else 'en'
    labels=escape(json.dumps(_translation(secondary),ensure_ascii=False))
    prefix='' if lang=='en' else '/'+lang
    lines=_choice('line',ui[0],list(enumerate(processes)))
    stages=[]
    order=0
    for i,name in enumerate(processes):
        pins=[]
        for n,(x,y,*_) in enumerate(machine.ROLLS[i]):
            key='ABCDE'[n]
            title=positions[order][0]
            pins.append(f'''<button type="button" class="dg-pin" id="line-{i+1}-{n+1}" data-letter="{key}" data-name="{title}" data-order="{order}"
              aria-label="{key} · {title}" aria-controls="dg-known-{key}" style="left:{x/6.2:.3f}%;top:{y/3.56:.3f}%">{key}</button>''')
            order+=1
        stages.append(f'<div class="dg-process" hidden>{machine.diagram(i,name)}{"".join(pins)}</div>')
    p=DEFECT[lang].split('|')
    m=MORE[lang].split('|')
    assert len(p)==19 and len(m)==8
    units=_choice('units',p[2],[('mm','mm'),('in','in')])
    count=_choice('count',p[3],[(n,n) for n in range(1,9)])
    examples='628.32' if lang in ('en','zh') else '628,32'
    known=''.join(f'''<div class="dg-row" id="dg-row-{k}">
        <label for="dg-known-{k}"><b>{k}</b><span id="dg-name-{k}"></span></label>
        <input inputmode="decimal" id="dg-known-{k}" aria-labelledby="dg-name-{k} dg-dim-title" maxlength="18" aria-describedby="dg-error" autocomplete="off">
        <span id="dg-gap-{k}">—</span></div>''' for k in 'ABCDE')
    symptoms=''.join(f'''<label class="dg-check"><input type="checkbox" value="{p[k]}">
      <span>{p[k]}</span></label>''' for k in [11,13,15])
    advice=''.join(f'<div class="dg-advice"><h3>{p[k]}</h3><p>{p[k+1]}</p></div>' for k in [11,13,15])
    return f'''<section class="rt-dg" id="dg-defect" data-heading="{p[0]}" data-known="{p[18]}" data-translation="{labels}" data-alt="{secondary}" data-labels="{escape(json.dumps(tr,ensure_ascii=False))}">
    <div class="dg-wrap">
    <div class="dg-card dg-stack">
     <h2>{p[0]}</h2>
     <label class="dg-check"><input type="checkbox" id="dg-none"><span>{m[6]}</span></label>
     <div class="dg-stack" id="dg-measure">
      <div class="dg-pitch">{_number('pitch',p[1],examples)}{units}</div>
      <div class="dg-hint"><span id="dg-example">{m[5]} · </span>{p[17]}</div>
      <div id="dg-sample">
       <div class="dg-key"><span>{tr[0]} →</span><b id="dg-readout"></b></div>
       <svg viewBox="0 0 460 77" aria-hidden="true">
        <defs><pattern id="dg-swatch" width="51" height="44" patternUnits="userSpaceOnUse">
          <rect width="51" height="44" fill="#e5ebf8"/>
          <path fill="#b4c5e6" d="M6 11h11L9 25H-2zm15 0h21L34 25H13z"/>
          <path d="M5 31h29" stroke="#819ed1" stroke-width="3"/>
          <path d="M47 6V39" stroke="#abb7d0" stroke-dasharray="2 3"/>
        </pattern></defs>
        <rect width="460" height="44" fill="url(#dg-swatch)" rx="5"/>
        <path id="dg-sample-marks" fill="#d03832"/>
        <path id="dg-sample-span" stroke="#d03832" fill="none" stroke-width="2"/>
       </svg>
       <input id="dg-slide" type="range" min="1" max="1600" step="1" aria-label="{p[1]}" />
      </div>
      <div class="dg-presets"><span>{m[5]}</span><button type="button" class="et-btn" data-pitch="314.16"></button><button type="button" class="et-btn" data-pitch="628.32"></button><button type="button" class="et-btn" data-pitch="879.65"></button></div>
      {count}
      {lines}
      <div class="dg-compare">
       <h3>{p[4]}</h3>
       <div class="dg-meta">{p[5]} · Δ <b id="dg-demo">{m[5]}</b></div>
       <div class="dg-row dg-label"><span>{ui[4]}</span><span id="dg-dim-title">Ø <span data-dg-unit>mm</span></span><span>Δ <span data-dg-unit>mm</span></span></div>
       {known}
      </div>
      <div id="dg-error" role="alert" hidden>{p[9]}</div>
     </div>
     <details id="dg-signs" class="dg-notes"><summary>{p[10]}</summary>
      <div class="dg-stack"><p>{OBS[lang]}</p>{symptoms}</div></details>
    </div>
    <div class="dg-card dg-stack">
     <div class="dg-stack" id="dg-estimate">
      <div class="dg-result" aria-live="polite"><h2>{p[6]}</h2><output id="dg-diameter">—</output></div>
      <div class="dg-stage">
        <div class="dg-machine-bar"><b id="dg-process-name"></b><button class="et-btn" type="button" id="dg-motion" data-play="{ui[3]}" data-pause="{ui[2]}">{ui[3]}</button></div>
        {''.join(stages)}
        <div class="dg-key"><span>{tr[1]}</span><span>{p[7]}</span></div>
      </div>
      <div class="dg-verdict" role="status" id="dg-verdict"></div>
      <a id="dg-explore" href="{prefix}/tools/machine-explorer.html">{tr[7]} ↗</a>
      <div class="dg-explanation"><p>{p[8]} {tr[4]}</p></div>
      <details class="dg-notes"><summary>{m[7]} <b id="dg-formula"></b></summary>{_WHEEL}</details>
     </div>
     <div class="dg-stack" id="dg-checks"><h2>{p[10]}</h2>{advice}</div>
     <details id="dg-preview" class="dg-notes"><summary>{tr[5]} · {lang.upper()} / {secondary.upper()}</summary><div id="dg-brief"></div><div id="dg-alt" lang="{secondary}"></div></details>
     <div data-rt-actions></div>
    </div>
    </div></section>'''


def material(lang):
    p=MATERIAL[lang].split('|')
    m=MORE[lang].split('|')
    assert len(p)==34
    fluid=list(zip(['dry','water','oil','mixed','unknown'],p[2:7]))
    controls=(
        _choice('medium',p[1],fluid)
        +_choice('priority',p[7],zip(['general','wear','release','weather'],p[8:12]),1)
        +_choice('thermal',p[12],[('ambient',p[13]),('hot',p[14]),('unknown',p[6])])
        +_choice('load',p[15],[('steady',p[16]),('heavy',p[17]),('unknown',p[6])])
        +_choice('clean',m[0],[('dry',NONE[lang]),*fluid[1:]])
    )
    notes=''.join(f'''<label class="dg-field"><span>{title}</span>
        <input type="text" maxlength="70" autocomplete="off"></label>'''
        for title in [m[3],p[1],m[4]+' (°C)',m[1]+' (m/min)'])
    families=[('PU',21,22),('NBR',23,24),('EPDM',32,25),('VMQ',26,27)]
    cards=''.join(f'''<li data-family="{key}"><b>{key}</b><div><strong>{p[name]}</strong>
      <span>{p[info]}</span></div></li>''' for key,name,info in families)
    return f'''<section class="rt-dg" id="dg-material" data-heading="{p[33]}" data-review="{p[20]}"
    data-first="{p[19]}" data-fluids="{p[28]}" data-heat="{p[29]}" data-check="{p[30]}">
    <div class="dg-wrap">
     <div class="dg-card dg-stack">
      <h2>{p[0]}</h2>{controls}
      <details class="dg-notes"><summary>{m[2]}</summary><div class="dg-stack">{notes}</div></details>
     </div>
     <div class="dg-card dg-stack">
      <div class="dg-answer" aria-live="polite"><h2>{p[20]}</h2><p></p></div>
      <h3>{p[18]}</h3>
      <ul class="dg-list">{cards}</ul>
      <p>{p[31]}</p>
      <div data-rt-actions></div>
     </div>
    </div></section>'''
