"""Product families and application-specific links for the translated catalogue."""
from html import escape
import json

import eyewear
import knives
from resources import dom, underline

LANGS = 'en hr it de zh fr es pl sr'.split()
TEXT = {
    'about': 'About Roller Technic|O nama|Chi siamo|Über uns|关于我们|Qui sommes-nous ?|Quiénes somos|O nas|О нама',
    'title': 'Products and services|Proizvodi i usluge|Prodotti e servizi|Produkte und Dienstleistungen|产品与服务|Produits et services|Productos y servicios|Produkty i usługi|Производи и услуге',
    'roll': 'Industrial rollers|Industrijski valjci|Rulli industriali|Industriewalzen|工业辊筒|Rouleaux industriels|Rodillos industriales|Wałki przemysłowe|Индустријски ваљци',
    'print': 'Printing sleeves|Tiskarski sleeveovi|Maniche da stampa|Drucksleeves|印刷套筒|Manchons d’impression|Camisas de impresión|Tuleje drukarskie|Штампарске навлаке',
    'seal': 'Industrial seals|Industrijske brtve|Guarnizioni industriali|Industriedichtungen|工业密封件|Joints industriels|Juntas industriales|Uszczelnienia przemysłowe|Индустријске заптивке',
    'service': 'Service and refurbishment|Servis i obnova|Manutenzione e ricondizionamento|Service und Instandsetzung|维修与翻新|Entretien et remise en état|Mantenimiento y reacondicionamiento|Serwis i regeneracja|Сервис и обнова',
    'line': 'Products for your line|Proizvodi za vašu liniju|Prodotti per la tua linea|Produkte für Ihre Anlage|生产线配套产品|Produits pour votre ligne|Productos para su línea|Produkty do Twojej linii|Производи за вашу линију',
    'roll_info': 'We manufacture and refurbish rollers for printing, coating and conveying.|Proizvodimo i obnavljamo valjke za tisak, premazivanje i transport.|Produciamo e ricondizioniamo rulli per stampa, spalmatura e trasporto.|Wir fertigen und überholen Walzen für Druck, Beschichtung und Transport.|我们制造和翻新用于印刷、涂布和输送的辊筒。|Nous fabriquons et rénovons des rouleaux pour l’impression, l’enduction et le convoyage.|Fabricamos y reacondicionamos rodillos para impresión, recubrimiento y transporte.|Produkujemy i regenerujemy wałki do druku, powlekania i transportu.|Производимо и обнављамо ваљке за штампу, премазивање и транспорт.',
    'print_info': 'Sleeves for flexography, gravure, offset and lamination.|Sleeveovi za fleksotisak, duboki tisak, ofset i laminaciju.|Maniche per stampa flessografica, rotocalco, stampa offset e accoppiamento.|Sleeves für Flexo-, Tief- und Offsetdruck sowie Kaschierung.|用于柔印、凹印、胶印与复合工艺的套筒。|Manchons pour la flexographie, l’héliogravure, l’offset et le contrecollage.|Camisas para flexografía, huecograbado, impresión offset y laminación.|Tuleje do fleksografii, wklęsłodruku, offsetu i laminowania.|Навлаке за флексографску, дубоку и офсет штампу, као и за каширање.',
    'knife_info': 'Circular and straight knives, perforating blades and sharpening services.|Kružni i ravni noževi, perforacijske oštrice i usluge oštrenja.|Lame circolari, diritte e per perforazione, con servizio di affilatura.|Kreis-, Lang- und Perforiermesser sowie Schärfservice.|圆刀、直刀、打孔刀片及刃磨服务。|Lames circulaires, lames droites, lames de perforation et service d’affûtage.|Cuchillas circulares, rectas y perforadoras, con servicio de afilado.|Noże krążkowe, proste i perforujące oraz usługi ostrzenia.|Кружни и равни ножеви, оштрице за перфорацију и оштрење.',
    'seal_info': 'O-rings, flat gaskets and custom rubber and PTFE parts.|O-prsteni, ravne brtve te dijelovi od gume i PTFE-a po mjeri.|O-ring, guarnizioni piane e particolari su misura in gomma e PTFE.|O-Ringe, Flachdichtungen und Formteile nach Maß aus Gummi und PTFE.|O 形圈、平垫片及定制橡胶和聚四氟乙烯零件。|Joints toriques, joints plats et pièces sur mesure en caoutchouc et PTFE.|Juntas tóricas, juntas planas y piezas a medida de caucho y PTFE.|O-ringi, uszczelki płaskie i części z gumy oraz PTFE na wymiar.|О-прстенови, равне заптивке и делови од гуме и ПТФЕ-а по мери.',
    'work': 'Core repairs, balancing, grooving and regrinding|Popravak jezgri, balansiranje, žljebljenje i brušenje|Riparazione delle anime, equilibratura, scanalatura e rettifica|Reparatur von Walzenkernen, Auswuchten, Nuten und Nachschleifen|辊芯维修、动平衡、开槽与修磨|Réparation des noyaux, équilibrage, rainurage et rectification|Reparación de núcleos, equilibrado, ranurado y rectificado|Naprawa rdzeni, wyważanie, rowkowanie i szlifowanie|Поправка језгара, балансирање, израда жлебова и брушење',
    'description': 'We manufacture and refurbish industrial rollers. Explore rubber and polyurethane coverings, printing sleeves, industrial knives, seals and roller services.|Proizvodimo i obnavljamo industrijske valjke. Istražite gumene i poliuretanske obloge, tiskarske sleeveove, industrijske noževe, brtve i servis valjaka.|Produciamo e ricondizioniamo rulli industriali. Scopri rivestimenti in gomma e poliuretano, maniche da stampa, lame industriali, guarnizioni e servizi per rulli.|Wir fertigen und überholen Industriewalzen. Entdecken Sie Gummi- und Polyurethanbezüge, Drucksleeves, Industriemesser, Dichtungen und Walzenservice.|我们制造和翻新工业辊筒。了解橡胶和聚氨酯包胶、印刷套筒、工业刀具、密封件和辊筒维修服务。|Nous fabriquons et rénovons des rouleaux industriels. Découvrez nos garnissages en caoutchouc et en polyuréthane, manchons d’impression, lames industrielles, joints et services.|Fabricamos y reacondicionamos rodillos industriales. Descubra recubrimientos de caucho y poliuretano, camisas de impresión, cuchillas industriales, juntas y servicios para rodillos.|Produkujemy i regenerujemy wałki przemysłowe. Poznaj okładziny gumowe i poliuretanowe, tuleje drukarskie, noże przemysłowe, uszczelnienia i usługi serwisowe.|Производимо и обнављамо индустријске ваљке. Истражите гумене и полиуретанске облоге, штампарске навлаке, индустријске ножеве, заптивке и сервис ваљака.',
}

# Make the two suggested tools match the process and the materials in knife-data.
# The link to the complete range is always present, too.
APPLICATIONS = {
    'industries': ('circular', 'straight', True, 'Cutting and converting|Rezanje i prerada|Taglio e trasformazione|Schneiden und Verarbeiten|切割与加工|Coupe et transformation|Corte y transformación|Cięcie i przetwarzanie|Сечење и прерада'),
    'flexible-packaging': ('dished', 'perforating-blades', True, 'Slitting and perforating film|Uzdužno rezanje i perforiranje folije|Taglio longitudinale e perforazione di film|Folien längs schneiden und perforieren|薄膜分切与打孔|Refente et perforation de films|Corte longitudinal y perforación de películas|Rozcinanie i perforacja folii|Уздужно сечење и перфорација фолије'),
    'metal-packaging': ('rotary-shear', 'shear-pairs', True, 'Cutting sheet metal and foil|Rezanje lima i metalne folije|Taglio di lamiere e fogli metallici|Bleche und Metallfolien schneiden|金属板材与箔材剪切|Cisaillage de tôles et de feuilles métalliques|Corte de chapas y láminas metálicas|Cięcie blach i folii metalowych|Сечење лима и металне фолије'),
    'board-packaging': ('crush', 'cutting-sleeves', True, 'Cutting board and cardboard cores|Rezanje kartona i kartonskih jezgri|Taglio di cartone e di anime in cartone|Karton und Papphülsen schneiden|纸板与纸芯切割|Découpe de carton et de mandrins en carton|Corte de cartón y tubos de cartón|Cięcie tektury i tulei kartonowych|Сечење картона и картонских језгара'),
    'label-printing-industry': ('perforating', 'perforating-blades', True, 'Perforating labels and adhesive tapes|Perforiranje etiketa i ljepljivih traka|Perforazione di etichette e nastri adesivi|Etiketten und Klebebänder perforieren|标签与胶带打孔|Perforation d’étiquettes et de rubans adhésifs|Perforación de etiquetas y cintas adhesivas|Perforacja etykiet i taśm samoprzylepnych|Перфорација етикета и лепљивих трака'),
    'offset-industry': ('straight', 'perforating', True, 'Trimming and perforating paper|Obrezivanje i perforiranje papira|Rifilo e perforazione della carta|Papier beschneiden und perforieren|纸张裁切与打孔|Rognage et perforation du papier|Recorte y perforación de papel|Przycinanie i perforacja papieru|Обрезивање и перфорација папира'),
    'steel-industry': ('rotary-shear', 'shear-pairs', False, 'Slitting and shearing metal strip|Uzdužno i poprečno rezanje metalne trake|Taglio longitudinale e trasversale di nastri metallici|Metallband längs und quer schneiden|金属带材纵剪与横剪|Refente et cisaillage de bandes métalliques|Corte longitudinal y transversal de bandas metálicas|Cięcie wzdłużne i poprzeczne taśmy metalowej|Уздужно и попречно сечење металне траке'),
    'food-industry': ('circular', 'straight', False, 'Cutting on food processing lines|Rezanje u preradi hrane|Taglio sulle linee di trasformazione alimentare|Schneiden in der Lebensmittelverarbeitung|食品加工线切割|Découpe sur les lignes de transformation alimentaire|Corte en líneas de procesado de alimentos|Cięcie w przetwórstwie żywności|Сечење у преради хране'),
    'other-industries': ('custom', 'granulator', True, 'Special profiles and shredding|Posebni profili i usitnjavanje|Profili speciali e triturazione|Sonderprofile und Zerkleinerung|异形切割与破碎|Profils spéciaux et broyage|Perfiles especiales y trituración|Profile specjalne i rozdrabnianie|Специјални профили и уситњавање'),
}

PRODUCTS = {
    'roll': ('services/rubber-polyurethane-coverings.html', 'rt-finished.webp', 960, 1200),
    'print': ('services/sleeve-coverings.html', 'rt-sleeves.webp', 1000, 700),
    'knife': (knives.FILE, 'industrial-knives.webp', 1536, 1024),
    'seal': ('services/rubber-seals.html', 'KlingeritTesnitCover.webp', 800, 280),
}
SERVICE = 'services/new-cores-service.html'
ARROW = '''<svg class="rf-arrow" width="18" height="18" viewBox="0 0 18 18" fill="none"
  stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"
  aria-hidden="true" focusable="false"><path d="M4 14 14 4M4 4h10v10"/></svg>'''
WRENCH = '''<svg class="rf-wrench" width="28" height="28" viewBox="0 0 24 24" fill="none"
  stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"
  aria-hidden="true" focusable="false"><path d="M22 6.5a6.5 6.5 0 0 1-8.6 8.1l-6.8 6.8a2.83 2.83 0 1 1-4-4l6.8-6.8A6.5 6.5 0 0 1 17.5 2L13 6.5 17.5 11Z"/><path d="M4.8 19h.1"/></svg>'''


def localized(row, lang):
    words = row.split('|')
    assert len(words) == len(LANGS) and all(words), row
    return words[LANGS.index(lang)]


def navigation(d, lang, prefix):
    # Use the same localized names and order as the product cards. Generated
    # guides, tools and blade detail pages inherit this menu from the overview.
    menu = d.select_one('.navbar .products-menu-links')
    applications = menu.select_one('.rr-menu')
    routes = {key: product[0] for key, product in PRODUCTS.items()}
    routes['service'] = SERVICE
    for key, path in routes.items():
        link = menu.select_one(f'a[href="{prefix}{path}"]')
        link.string = knives.DATA[lang]['title'] if key == 'knife' else localized(TEXT[key], lang)
        applications.insert_before(link.extract())


def cards(t, prefix, home):
    heading = 'h3' if home else 'h2'
    out = []
    for n, (key, (path, image, width, height)) in enumerate(PRODUCTS.items(), 1):
        extra = ' rt-knife-tile' if key == 'knife' else ''
        copy = '' if home else f'<p>{escape(t[key+"_info"])}</p>'
        label = escape(t[key])
        # Preserve the German compound on narrow cards, even without a hyphenation dictionary.
        if label.startswith('Industrie'):
            label = label.replace('Industrie', 'Industrie&shy;', 1)
        out.append(f'''<a class="rf-card rf-{key} content-link-card{extra}" href="{prefix}{path}">
          <span class="rf-studio"><img src="/images/{image}" alt="" width="{width}" height="{height}"
            loading="lazy" decoding="async"></span>
          <div class="rf-copy">
            <span class="rf-count" aria-hidden="true">{n:02d}</span>
            <{heading}>{label}</{heading}>{copy}
            {ARROW}
          </div></a>''')
    return '<div class="rf-grid">' + ''.join(out) + '</div>'


def service(t, prefix):
    return f'''<a class="rf-repair" href="{prefix}{SERVICE}">{WRENCH}
      <strong>{escape(t["service"])}</strong><span>{escape(t["work"])}</span>{ARROW}</a>'''


def homepage(d, t, prefix):
    section = d.select_one('.products-section-homepage')
    heading = escape(section.h2.get_text(strip=True))
    overview = escape(d.select_one('.products-menu-overview').get_text(strip=True))
    section.clear()
    section['class'].append('rt-families')
    section.append(dom(f'''<header class="rf-head">
         <h2 id="{section["aria-labelledby"]}">{heading}</h2>
         <a href="{prefix}services/services.html">{overview}{ARROW}</a>
       </header>{cards(t, prefix, True)}{service(t, prefix)}'''))
    # Keep the original partner strip and hero. A secondary link sits under its heading.
    partner = d.select_one('.header-detail-wrap h2')
    partner.wrap(d.new_tag('div', attrs={'class': 'rf-history'})).append(
        dom(f'<a class="rf-about" href="{prefix}about.html">{escape(t["about"])}{ARROW}</a>'))


def overview(d, t, lang, prefix):
    section = d.select_one('.products-section-main')
    title = t['title']
    d.title.string = title + ' | Roller Technic'
    d.select_one('meta[name="description"]')['content'] = t['description']
    d.select_one('.site-breadcrumb [aria-current]').string = title
    for script in d.select('script[type="application/ld+json"]'):
        obj = json.loads(script.string)
        for entry in obj['@graph']:
            if entry['@type'] == 'WebPage':
                entry.update(name=d.title.string, description=t['description'])
            if entry['@type'] == 'BreadcrumbList':
                entry['itemListElement'][-1]['name'] = title
        script.string = json.dumps(obj, ensure_ascii=False).replace('</', '<\\/')
    # Resources uses this wrapper as its replacement point when generating other pages.
    contact = section.select_one('.nav-footer').extract()
    section.clear()
    section['class'].append('rt-families')
    section.append(dom(f'''<div class="rf-range">
          <h1>{underline(title, lang)}</h1>
          {cards(t, prefix, False)}
          {service(t, prefix)}
          <a class="rf-glasses" href="{prefix}{eyewear.FILE}">{escape(t["eye"])}{ARROW}</a>
        </div>'''))
    section.append(contact)


def industry(d, t, lang, prefix, key):
    first, second, sleeves, process = APPLICATIONS[key]
    def link(label, path):
        return f'<a href="{prefix}{path}">{escape(label)}{ARROW}</a>'
    def tool(slug):
        number = knives.SLUGS.index(slug)
        name = knives.DATA[lang]['groups'][number]['name']
        return f'''<a class="rf-blade" href="{prefix}services/industrial-knives/{slug}.html">
          <img loading="lazy" decoding="async" src="/images/blade-{number+1}.svg"
            width="90" height="60" alt="">{escape(name)}{ARROW}</a>'''
    items = ['roll', 'print', 'seal'] if sleeves else ['roll', 'seal']
    links = ''.join(link(t[k], PRODUCTS[k][0]) for k in items)
    related = dom(f'''<section class="rf-line" aria-labelledby="rf-heading">
        <div>
          <h2 id="rf-heading">{escape(t["line"])}</h2>
          {links}{link(t['service'], SERVICE)}{link(t['eye'], eyewear.FILE)}
        </div>
        <div class="rf-tools">
          <h3>{escape(localized(process, lang))}</h3>
          {tool(first)}{tool(second)}{link(t["knife"], knives.FILE)}
        </div></section>''')
    # Keep the technical guides in their own block. Show matching products before the brief.
    area = d.select_one('body > .cleanup-section') or d.select_one('body > .rr-related')
    area.insert_before(related)


def apply(d, lang, file):
    if file not in ('index.html', 'services/services.html') and not file.startswith('industries/'):
        return
    prefix = '/' if lang == 'en' else f'/{lang}/'
    t = {key: localized(line, lang) for key, line in TEXT.items()}
    t.update(knife=knives.DATA[lang]['title'], eye=eyewear.labels(lang)['title'])
    if file == 'index.html':
        homepage(d, t, prefix)
    elif file == 'services/services.html':
        overview(d, t, lang, prefix)
    else:
        industry(d, t, lang, prefix, file.split('/')[-1].removesuffix('.html'))
