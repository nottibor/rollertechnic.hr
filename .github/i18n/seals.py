"""Product guide for seals and technical parts. Product names and quotes come from the export."""
from bs4 import BeautifulSoup
import seal_art

# The vertical bar marks the part of the headline underlined in red.
COPY = {
    'hr': {
        'title': 'Industrijske |brtve',
        'lead': 'Prema vašem nacrtu ili uzorku izrađujemo brtve od gume, poliuretana i PTFE-a te tehničke dijelove po mjeri.',
        'range': 'Koji proizvod trebate?',
        'rubber': 'Za O-prsten navedite unutarnji promjer i promjer presjeka. Za plošnu gumenu brtvu pošaljite obris i debljinu.',
        'ptfe': 'Pošaljite presjek brtve i mjere utora. Prema mediju i radnoj temperaturi provjerit ćemo koja vrsta PTFE-a odgovara vašoj primjeni.',
        'flat': 'Brtve za prirubnice izrezujemo iz ploča Klingerita ili Tesnita. Na nacrtu označite promjere, debljinu i raspored rupa za vijke.',
        'polyurethane': 'Za odabir profila navedite što se pomiče, kojom brzinom i pod kojim opterećenjem. Priložite mjere ugradbenog prostora.',
        'parts': 'Izrađujemo odbojnike, mjehove, vakuumske hvataljke i kotače protiv gnječenja. Opišite funkciju dijela i navedite potrebnu tvrdoću ako je poznata.',
        'brief': 'Što poslati za ponudu?',
        'steps': [
            ('Nacrt ili mjere', 'Priložite kotirani nacrt ili fotografiju uzorka s glavnim mjerama u milimetrima.'),
            ('Radni uvjeti', 'Navedite medij, tlak i raspon temperatura. Napišite i je li dio pomičan ili nepomičan.'),
            ('Količina i rok', 'Napišite koliko komada trebate i do kojeg datuma. Prije izrade s vama ćemo potvrditi materijal i dimenzije.'),
        ],
    },
    'en': {
        'title': 'Industrial |seals',
        'lead': 'We make rubber, polyurethane and PTFE seals and custom technical parts to your drawing or sample.',
        'range': 'Which product do you need?',
        'rubber': 'For an O-ring, specify the inside diameter and cross-section diameter. For a flat rubber gasket, send the outline and thickness.',
        'ptfe': 'Send the seal profile and groove dimensions. We’ll check which PTFE grade suits the fluid or gas and operating temperature.',
        'flat': 'We cut flange gaskets from Klingerit or Tesnit sheet. Mark the diameters, thickness and bolt hole pattern on your drawing.',
        'polyurethane': 'To help us select the profile, tell us which part moves, how fast and under what load. Include the dimensions of the available space.',
        'parts': 'We make buffers, bellows, vacuum cups and crushless wheels. Describe what the part does and specify the required hardness if known.',
        'brief': 'What to send for a quote',
        'steps': [
            ('Drawing or dimensions', 'Attach a dimensioned drawing or a photo of the sample marked with the main dimensions in millimetres.'),
            ('Operating conditions', 'Specify the medium, pressure and temperature range. Tell us whether the part moves or stays in place.'),
            ('Quantity and delivery', 'Include the number of parts and your preferred delivery date. We’ll confirm the material and dimensions with you before production.'),
        ],
    },
    'de': {
        'title': 'Dichtungen |nach Maß',
        'lead': 'Wir fertigen Dichtungen aus Gummi, Polyurethan und PTFE sowie technische Formteile nach Ihrer Zeichnung oder Ihrem Muster.',
        'range': 'Welches Produkt benötigen Sie?',
        'rubber': 'Bei O-Ringen benötigen wir den Innendurchmesser und die Schnurstärke. Bei Flachdichtungen aus Gummi geben Sie bitte die Kontur und die Dicke an.',
        'ptfe': 'Senden Sie uns das Dichtungsprofil und die Nutmaße. Anhand des Mediums und der Betriebstemperatur prüfen wir, welche PTFE-Sorte infrage kommt.',
        'flat': 'Wir schneiden Flanschdichtungen aus Klingerit- oder Tesnit-Platten. Tragen Sie Durchmesser, Dicke und Lochbild in die Zeichnung ein.',
        'polyurethane': 'Für die Profilauswahl benötigen wir die Maße des Einbauraums. Welches Bauteil bewegt sich mit welcher Geschwindigkeit und unter welcher Last?',
        'parts': 'Wir fertigen Puffer, Faltenbälge, Vakuumsauger und quetschfreie Transportrollen. Beschreiben Sie die Funktion des Teils und geben Sie, falls bekannt, die gewünschte Härte an.',
        'brief': 'Angaben für Ihr Angebot',
        'steps': [
            ('Zeichnung oder Maße', 'Fügen Sie eine bemaßte Zeichnung oder ein Foto des Musters mit den wichtigsten Maßen in Millimetern bei.'),
            ('Betriebsbedingungen', 'Geben Sie Medium, Druck und Temperaturbereich an. Wird das Teil statisch oder dynamisch eingesetzt?'),
            ('Stückzahl und Liefertermin', 'Nennen Sie uns die Stückzahl und Ihren Wunschtermin. Vor der Fertigung stimmen wir Werkstoff und Maße mit Ihnen ab.'),
        ],
    },
    'it': {
        'title': 'Guarnizioni |industriali',
        'lead': 'Realizziamo guarnizioni in gomma, poliuretano e PTFE e articoli tecnici su misura, partendo da un disegno o da un campione.',
        'range': 'Quale prodotto ti serve?',
        'rubber': 'Per un O-ring indica il diametro interno e il diametro della sezione. Per una guarnizione piana in gomma invia il contorno e lo spessore.',
        'ptfe': 'Inviaci il profilo della guarnizione e le quote della sede. Verificheremo quale tipo di PTFE è adatto al fluido e alla temperatura di esercizio.',
        'flat': 'Tagliamo le guarnizioni per flange da lastre di Klingerit o Tesnit. Indica sul disegno i diametri, lo spessore e la disposizione dei fori per i bulloni.',
        'polyurethane': 'Per scegliere il profilo dobbiamo sapere quale parte si muove, a che velocità e con quale carico. Allega le dimensioni della sede.',
        'parts': 'Realizziamo tamponi, soffietti, ventose e ruote antischiacciamento. Descrivi la funzione del pezzo e indica la durezza richiesta, se la conosci.',
        'brief': 'Cosa inviare per un preventivo',
        'steps': [
            ('Disegno o misure', 'Allega un disegno quotato oppure una foto del campione con le misure principali in millimetri.'),
            ('Condizioni di esercizio', 'Specifica il fluido, la pressione e l’intervallo di temperatura. Indica se il pezzo è fisso o in movimento.'),
            ('Quantità e consegna', 'Indica il numero di pezzi e la data di consegna desiderata. Prima della produzione confermeremo con te il materiale e le dimensioni.'),
        ],
    },
    'fr': {
        'title': 'Joints |industriels',
        'lead': 'Nous fabriquons des joints en caoutchouc, en polyuréthane et en PTFE ainsi que des pièces techniques sur mesure, à partir de vos plans ou d’un échantillon.',
        'range': 'Quel produit recherchez-vous ?',
        'rubber': 'Pour un joint torique, précisez le diamètre intérieur et le diamètre du tore. Pour un joint plat en caoutchouc, indiquez le contour et l’épaisseur.',
        'ptfe': 'Envoyez-nous le profil du joint et les cotes de la gorge. Nous vérifierons quel type de PTFE convient au fluide et à la température de service.',
        'flat': 'Nous découpons les joints de bride dans des plaques de Klingerit ou de Tesnit. Indiquez sur le plan les diamètres, l’épaisseur et la disposition des trous de fixation.',
        'polyurethane': 'Pour choisir le profil, nous devons savoir quelle pièce se déplace, à quelle vitesse et sous quelle charge. Joignez les cotes du logement.',
        'parts': 'Nous fabriquons des butées, des soufflets, des ventouses et des roues anti-écrasement. Décrivez la fonction de la pièce et précisez la dureté souhaitée si vous la connaissez.',
        'brief': 'Que joindre à votre demande de devis ?',
        'steps': [
            ('Plan ou dimensions', 'Joignez un plan coté ou une photo de l’échantillon indiquant les principales dimensions en millimètres.'),
            ('Conditions de service', 'Précisez le fluide, la pression et la plage de températures. Indiquez si la pièce est fixe ou mobile.'),
            ('Quantité et délai', 'Indiquez le nombre de pièces et la date de livraison souhaitée. Nous validerons avec vous la matière et les dimensions avant fabrication.'),
        ],
    },
    'es': {
        'title': 'Juntas |industriales',
        'lead': 'Fabricamos juntas de caucho, poliuretano y PTFE y piezas técnicas a medida a partir de un plano o una muestra.',
        'range': '¿Qué producto necesita?',
        'rubber': 'Para una junta tórica, indique el diámetro interior y el diámetro de la sección. Para una junta plana de caucho, envíe el contorno y el espesor.',
        'ptfe': 'Envíenos el perfil de la junta y las dimensiones del alojamiento. Comprobaremos qué tipo de PTFE se adapta al fluido y a la temperatura de trabajo.',
        'flat': 'Cortamos juntas para bridas a partir de planchas de Klingerit o Tesnit. Marque en el plano los diámetros, el espesor y la distribución de los orificios para los pernos.',
        'polyurethane': 'Para elegir el perfil, necesitamos saber qué pieza se mueve, a qué velocidad y con qué carga. Incluya las dimensiones del alojamiento.',
        'parts': 'Fabricamos topes, fuelles, ventosas y ruedas antiaplastamiento. Describa la función de la pieza e indique la dureza requerida si la conoce.',
        'brief': '¿Qué debe enviar para solicitar un presupuesto?',
        'steps': [
            ('Plano o medidas', 'Adjunte un plano acotado o una foto de la muestra con las medidas principales en milímetros.'),
            ('Condiciones de trabajo', 'Especifique el fluido, la presión y el intervalo de temperaturas. Indique si la pieza es fija o móvil.'),
            ('Cantidad y entrega', 'Indique el número de piezas y la fecha de entrega deseada. Confirmaremos con usted el material y las dimensiones antes de fabricarlas.'),
        ],
    },
    'pl': {
        'title': 'Uszczelnienia |przemysłowe',
        'lead': 'Na podstawie rysunku lub wzoru wykonujemy uszczelnienia z gumy, poliuretanu i PTFE oraz części techniczne na wymiar.',
        'range': 'Jakiego produktu potrzebujesz?',
        'rubber': 'W przypadku o-ringu podaj średnicę wewnętrzną i średnicę przekroju. W przypadku płaskiej uszczelki gumowej prześlij jej zarys i podaj grubość.',
        'ptfe': 'Prześlij przekrój uszczelnienia i wymiary rowka. Na podstawie rodzaju medium i temperatury pracy sprawdzimy, jaki gatunek PTFE będzie odpowiedni.',
        'flat': 'Uszczelki kołnierzowe wycinamy z płyt Klingerit lub Tesnit. Na rysunku zaznacz średnice, grubość i rozmieszczenie otworów na śruby.',
        'polyurethane': 'Aby dobrać profil, musimy wiedzieć, który element się porusza, z jaką prędkością i pod jakim obciążeniem. Podaj też wymiary miejsca montażu.',
        'parts': 'Wykonujemy odboje, mieszki, przyssawki próżniowe i koła zapobiegające zgniataniu. Opisz funkcję części i podaj wymaganą twardość, jeśli ją znasz.',
        'brief': 'Co dołączyć do zapytania ofertowego?',
        'steps': [
            ('Rysunek lub wymiary', 'Dołącz zwymiarowany rysunek lub zdjęcie wzoru z głównymi wymiarami w milimetrach.'),
            ('Warunki pracy', 'Podaj rodzaj medium, ciśnienie i zakres temperatur. Określ, czy element jest nieruchomy, czy pracuje w ruchu.'),
            ('Liczba sztuk i termin', 'Podaj liczbę sztuk i oczekiwany termin dostawy. Przed rozpoczęciem produkcji uzgodnimy z Tobą materiał i wymiary.'),
        ],
    },
    'sr': {
        'title': 'Индустријске |заптивке',
        'lead': 'Према вашем цртежу или узорку израђујемо заптивке од гуме, полиуретана и PTFE-а, као и техничке делове по мери.',
        'range': 'Који производ вам је потребан?',
        'rubber': 'За О-прстен наведите унутрашњи пречник и пречник попречног пресека. За равну гумену заптивку пошаљите контуру и наведите дебљину.',
        'ptfe': 'Пошаљите профил заптивке и мере жлеба. На основу радног медијума и температуре проверићемо која врста PTFE-а одговара вашој примени.',
        'flat': 'Заптивке за прирубнице изрезујемо из плоча Klingerit или Tesnit. На цртежу означите пречнике, дебљину и распоред отвора за завртње.',
        'polyurethane': 'За избор профила наведите који се део креће, којом брзином и под којим оптерећењем. Приложите мере простора за уградњу.',
        'parts': 'Израђујемо одбојнике, мехове, вакуумске хватаљке и точкове против гњечења. Опишите функцију дела и наведите потребну тврдоћу ако је позната.',
        'brief': 'Шта послати за понуду?',
        'steps': [
            ('Цртеж или мере', 'Приложите котирани цртеж или фотографију узорка са главним мерама у милиметрима.'),
            ('Радни услови', 'Наведите радни медијум, притисак и распон температура. Назначите да ли се део креће или мирује.'),
            ('Количина и рок', 'Наведите број комада и жељени датум испоруке. Пре израде ћемо са вама потврдити материјал и димензије.'),
        ],
    },
    'zh': {
        'title': '工业|密封件',
        'lead': '我们按图纸或样品定制橡胶、聚氨酯和聚四氟乙烯（PTFE）密封件及其他工业零件。',
        'range': '您需要哪种产品？',
        'rubber': '如需 O 形圈，请提供内径和截面直径。如需平面橡胶垫片，请提供轮廓图和厚度。',
        'ptfe': '请提供密封件的截面图和沟槽尺寸。我们将根据工作介质和温度确认适用的 PTFE 牌号。',
        'flat': '我们用 Klingerit 或 Tesnit 板材切割法兰垫片。请在图纸上标明内外径、厚度和螺栓孔的分布。',
        'polyurethane': '请说明运动部件、运动速度和载荷，并提供安装空间尺寸，以便我们选择合适的密封件截面形状。',
        'parts': '我们可定制缓冲块、波纹管、真空吸盘和防压轮。请说明零件的用途。如有硬度要求，请一并注明。',
        'brief': '询价需要哪些资料？',
        'steps': [
            ('图纸或尺寸', '请附上标有尺寸的图纸，或在样品照片上用毫米标注主要尺寸。'),
            ('工作条件', '请说明工作介质、压力、温度范围以及零件处于静止还是运动状态。'),
            ('数量和交期', '请提供所需数量和期望交货日期。投产前，我们会与您确认材料和尺寸。'),
        ],
    },
}

PRODUCTS = ('rubber', 'ptfe', 'flat', 'polyurethane', 'parts')


def render(d, lang, edition, version):
    """Expose each product and its own prefilled enquiry without a tab or a script."""
    t = COPY[lang]
    hero = d.select_one('.header-section-s')
    services = d.select_one('.services-section')
    specs = d.select_one('.cleanup-section')
    d.head.append(d.new_tag('link', rel='stylesheet', href='/css/seals.css?v=' + version('seals.css')))

    def add(parent, tag, cls, text='', **attrs):
        element = d.new_tag(tag, attrs={'class': cls, **attrs})
        if text:
            element.string = text
        parent.append(element)
        return element

    def draw(parent, svg):
        # Preserve case-sensitive SVG attribute names through the HTML round trip.
        parent.append(BeautifulSoup(svg, 'html5lib').svg)

    main = d.new_tag('main', attrs={'class': 'rt-seals'})
    hero.insert_before(main)
    head = add(main, 'header', 'seal-intro')
    copy = add(head, 'div', 'seal-copy')
    title = t['title'].replace('|', '')
    edition.intents['rubber-seals'] = title
    d.select_one('.site-breadcrumb [aria-current]').string = title
    first, last = t['title'].split('|')
    h1 = add(copy, 'h1', 'seal-title', first)
    mark = add(h1, 'em', 'rt-mark', last)
    mark.append(hero.select_one('h1 .rt-mark svg').extract())
    add(copy, 'p', 'seal-lead', t['lead'])
    actions = add(copy, 'div', 'seal-actions')
    quote = hero.select_one('.header-button-group a').extract()
    quote['class'].append('reverse-colour')
    actions.append(quote)
    more = add(actions, 'a', 'seal-jump', services.h2.get_text(strip=True), href='#seal-range')
    add(more, 'span', 'seal-down', '↓', **{'aria-hidden':'true'})
    draw(add(head, 'div', 'seal-display'), seal_art.hero())

    catalogue = add(main, 'section', 'seal-range', id='seal-range')
    add(catalogue, 'h2', 'seal-heading', t['range'])
    rows = add(catalogue, 'div', 'seal-list')
    cards = services.select('.button-group-3 a')
    assert len(cards) == len(PRODUCTS)
    for index, (key, link) in enumerate(zip(PRODUCTS, cards)):
        intent = 'rubber-seals-' + key
        assert link['href'].endswith('#for-' + intent)
        item = add(rows, 'article', 'seal-item', id='seal-' + key)
        draw(add(item, 'div', 'seal-sample'), seal_art.part(index))
        heading = add(item, 'h3', 'seal-name', edition.intents[intent], id='seal-name-' + key)
        add(item, 'p', 'seal-overview', t[key])
        action = add(item, 'a', 'seal-quote', link.get_text(strip=True),
                     id='seal-ask-' + key, href=link['href'])
        action['aria-labelledby'] = action['id'] + ' ' + heading['id']
        draw(action, '''<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"
            stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"
            fill="none"><path d="M4 16 16 4M5 4h11v11"/></svg>''')

    brief = add(main, 'section', 'seal-brief')
    add(brief, 'h2', 'seal-heading', t['brief'])
    steps = add(brief, 'dl', 'seal-steps')
    for number, (term, text) in enumerate(t['steps'], 1):
        row = add(steps, 'div', 'seal-step')
        label = add(row, 'dt', 'seal-term')
        add(label, 'span', 'seal-number', f'{number:02}', **{'aria-hidden':'true'})
        label.append(term)
        add(row, 'dd', 'seal-note', text)
    add(brief, 'a', 'seal-start', quote.get_text(strip=True), href=quote['href'])

    customers = hero.select_one('.header-detail-wrap').extract()
    customers.attrs.pop('data-w-id', None)
    customers.attrs.pop('style', None)
    main.append(customers)
    for block in (hero, services, specs):
        block.decompose()
