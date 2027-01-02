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
    section['class'] = ['products-section-main', 'rt-families']
    entries = [(k, v[0], t[k+'_info'], 'rf-card') for k,v in PRODUCTS.items()]
    entries.append(('service', SERVICE, t['work'], 'rf-repair'))
    glasses = localized('Prescription safety glasses for individual wearers and teams.|Zaštitne naočale s dioptrijom za pojedince i timove.|Occhiali di protezione graduati per singoli lavoratori e gruppi.|Korrektionsschutzbrillen für Einzelpersonen und Teams.|为个人和团队定制的带度数安全眼镜。|Lunettes de protection correctrices pour les particuliers et les équipes.|Gafas de protección graduadas para personas y equipos de trabajo.|Korekcyjne okulary ochronne dla osób indywidualnych i zespołów.|Заштитне наочаре са диоптријом за појединце и тимове.', lang)
    entries.append(('eye', eyewear.FILE, glasses, 'rf-eyewear'))
    items = []
    for key, path, desc, cls in entries:
        if key == 'knife':
            cls += ' rt-knife-tile'
        label = escape(t[key]).replace('Industrie', 'Industrie&shy;', 1) if lang == 'de' else escape(t[key])
        items.append(f'''<a class="id-tile {cls}" href="{prefix}{path}" aria-labelledby="product-{key}">
           <div class="id-visual">{sector_picture(key, PRODUCT_ART)}</div>
           <div class="id-copy"><h2 id="product-{key}">{label}</h2><p>{escape(desc)}</p></div>
           <span class="id-go">{ARROW}</span></a>''')
    section.append(dom(f'''<div class="id-overview">
        <header><h1>{underline(title, lang)}</h1><p>{escape(t['description'])}</p></header>
        <div class="id-grid">{''.join(items)}</div></div>'''))
    section.append(contact)


PRODUCT_ART = {
    'roll': """
      <g transform="rotate(15 80 64)">
        <rect x="4" y="57" width="152" height="14" rx="4" fill="url(#metal)"/>
        <rect x="21" y="32" width="102" height="64" rx="15" fill="url(#blue)"/>
        <ellipse cx="118" cy="64" rx="16" ry="32" fill="#0b2566" stroke="#718fd8"/>
        <ellipse cx="118" cy="64" rx="12" ry="25" fill="url(#steel)"/>
        <rect x="117" y="51" width="15" height="26" rx="6" fill="url(#metal)"/>
        <rect x="127" y="57" width="28" height="14" rx="3" fill="url(#metal)"/>
        <ellipse cx="154" cy="64" rx="3" ry="7" fill="#56637b"/>
        <path d="M30 45h72" stroke="#fff" opacity=".65"/></g>""",
    'print': """
      <g transform="rotate(-14 80 64)">
        <rect x="34" y="17" width="109" height="44" rx="12" fill="url(#fruit)"/>
        <ellipse cx="131" cy="39" rx="13" ry="22" fill="#ec6256"/>
        <ellipse cx="131" cy="39" rx="9" ry="17" fill="#611621" stroke="#ffc7bf" stroke-width="3"/>
        <rect x="11" y="56" width="119" height="56" rx="15" fill="url(#blue)"/>
        <ellipse cx="114" cy="84" rx="17" ry="28" fill="#345eb4"/>
        <ellipse cx="114" cy="84" rx="12" ry="22" fill="#0c1940" stroke="url(#metal)" stroke-width="5"/></g>""",
    'knife': """
      <g transform="rotate(12 78 68)">
        <path fill="url(#steel)" d="M18 32h119l-15 36H3Z"/>
        <path fill="white" d="M6 61h119l-3 7H3Z"/>
        <path d="M29 46h12m18 0h12" stroke="#27375a" stroke-width="6" stroke-linecap="round"/></g>
      <g transform="rotate(30 99 68)">
        <ellipse cx="101" cy="69" rx="40" ry="52" fill="#53627a"/>
        <ellipse cx="98" cy="67" rx="40" ry="52" fill="url(#steel)" stroke="#f1f5ff" stroke-width="2"/>
        <ellipse cx="98" cy="67" rx="32" ry="43" fill="url(#metal)" stroke="#8a98ab"/>
        <ellipse cx="98" cy="67" rx="13" ry="17" fill="#2b3a56" stroke="white" stroke-width="3"/></g>""",
    'seal': """
      <g transform="rotate(-19 80 64)" fill="none">
        <ellipse cx="65" cy="51" rx="46" ry="29" stroke="#172343" stroke-width="17"/>
        <ellipse cx="65" cy="47" rx="46" ry="29" stroke="url(#foil)" stroke-width="14"/>
        <ellipse cx="95" cy="83" rx="44" ry="25" stroke="#7c1514" stroke-width="10"/>
        <ellipse cx="95" cy="80" rx="44" ry="25" stroke="url(#fruit)" stroke-width="9"/>
        <ellipse cx="107" cy="81" rx="20" ry="12" stroke="#192538" stroke-width="6"/></g>""",
    'service': """
      <g transform="rotate(18 80 64)">
        <rect x="7" y="55" width="146" height="18" rx="4" fill="url(#metal)"/>
        <rect x="24" y="39" width="107" height="50" rx="12" fill="url(#metal)"/>
        <ellipse cx="122" cy="64" rx="11" ry="25" fill="url(#steel)"/>
        <rect x="120" y="55" width="33" height="18" rx="4" fill="url(#metal)"/></g>
      <path fill="url(#foil)" stroke="#8ba7de" d="M112 10a23 23 0 0 0-29 29L29 94a12 12 0 0 0 17 17l54-56a23 23 0 0 0 28-30l-17 17-13-3-3-13Z"/>
      <circle cx="38" cy="102" r="5" fill="#edf3ff"/>""",
    'eye': """
      <g transform="rotate(-8 80 64)" stroke-linejoin="round">
        <path d="M14 57L49 29Q53 26 60 27L124 38M146 57L121 30Q118 26 109 27L47 39" stroke="#253968" stroke-width="7" fill="none"/>
        <path d="M50 29l23 3m41-3-24 3" stroke="#ee4534" stroke-width="8"/>
        <path d="M13 54Q40 47 75 56L67 87Q64 99 32 94Q20 93 17 80ZM147 54Q120 47 85 56L93 87Q96 99 128 94Q140 93 143 80Z" fill="url(#steel)" stroke="#0c275b" stroke-width="5"/>
        <path d="M10 56Q40 49 73 58H87Q120 49 150 56" fill="none" stroke="#153c97" stroke-width="9"/>
        <path d="M28 81L45 64M104 82L121 65" stroke="white" stroke-width="5" opacity=".75"/></g>"""
}
# Inline artwork keeps all eight application links usable without scripts.
SECTOR_ART = {
    'offset-industry': """
      <g transform="translate(4 0) rotate(-10 80 65)">
        <path d="M20 47h102l19 61H39Z" fill="#98aac8"/>
        <path d="M20 42h102l19 61H39Z" fill="white"/>
        <path d="M40 84h39v12H44Z" fill="#e44739"/>
        <path d="M85 84h41m-40 5h41m-39 5h29" stroke="#8b9cc0" stroke-width="2"/>
        <rect x="24" y="26" width="100" height="26" rx="12" fill="url(#blue)"/>
        <rect x="20" y="52" width="100" height="26" rx="12" fill="url(#metal)"/>
        <g fill="#162d66" stroke="#ecf4ff" stroke-width="2">
        <circle cx="112" cy="39" r="12"/><circle cx="108" cy="65" r="12"/></g>
        <path d="M112 39h15m-19 26h15" stroke="#8497b8" stroke-width="7"/>
        <path d="M29 33h67M26 59h67" stroke="#fff" opacity=".55" stroke-width="2"/>
      </g>""",
    'flexible-packaging': """
      <g transform="rotate(-9 80 64)">
        <path d="M41 15h77l-3 17q-6 30 5 65l-3 14H39l-2-13q11-37 7-66Z" fill="url(#foil)"/>
        <path d="M44 32h71m-76 65h80M42 21h75m-77 83h77" stroke="white" opacity=".64"/>
        <path d="M45 38Q53 60 39 95L55 84Z" fill="white" opacity=".2"/>
        <path d="M113 37Q104 53 117 94l-17-12Z" fill="#071739" opacity=".28"/>
        <path d="M42 76Q70 84 114 45l1 17Q73 92 41 87" fill="white"/>
        <path d="M41 87Q75 91 115 62l1 11Q82 95 40 92" fill="#ed473d"/>
        <circle cx="78" cy="49" r="11" fill="none" stroke="white" stroke-width="3"/>
      </g>""",
    'board-packaging': """
      <path d="M27 40 79 16l54 24-54 26Z" fill="#efcca1"/>
      <path d="M27 40v49l52 26V66Z" fill="#d89b65"/>
      <path d="M79 66v49l54-26V40Z" fill="#a96b40"/>
      <path d="M47 31 61 25l54 24-15 7Z" fill="#4267c9"/>
      <path d="M100 56v21l15-7V49Z" fill="#163c91"/>
      <path d="M39 63 64 75v17L39 80Z" fill="#fff5eb"/>
      <path d="M43 69l16 8m-16-4 10 5" stroke="#72422d" stroke-width="2"/>
      <path d="M114 88l11-5m-11 1 11-5" stroke="#ffdbb0" stroke-width="2"/>""",
    'metal-packaging': """
      <g id="can"><path d="M33 24Q29 30 29 37v61c0 15 56 15 56 0V37q0-7-4-13Z" fill="url(#steel)"/>
      <ellipse cx="57" cy="24" rx="24" ry="7.5" fill="#7887a2" stroke="#fafcff" stroke-width="2.4"/>
      <ellipse cx="57" cy="24" rx="18" ry="5" fill="#cbd5e5"/>
      <ellipse cx="61" cy="24" rx="6" ry="2.5" stroke="#74859e" stroke-width="2" fill="none"/>
      <path d="M29 42q26 12 56 0v38q-26 12-56 0Z" fill="url(#foil)"/>
      <path d="M29 72q25 7 56-23v12Q52 83 29 78Z" fill="#fff"/>
      <path d="M32 97q21 10 50 0" stroke="white" fill="none"/></g>
      <use href="#can" transform="translate(70 35) scale(.72)"/>""",
    'food-industry': """
      <g transform="rotate(9 80 90)">
      <g id="belt"><rect x="17" y="68" width="116" height="19" rx="9" fill="url(#metal)"/><circle cx="126" cy="77.5" r="9" fill="#243c78" stroke="#dce6fc" stroke-width="2"/><circle cx="126" cy="77.5" r="3" fill="#bbcbe6"/></g>
      <use href="#belt" x="9" y="19"/></g>
      <path d="M77 32C35 10 40 65 60 77Q69 83 78 78C104 95 128 14 86 30Z" fill="url(#fruit)"/>
      <path d="M76 36Q74 21 69 16" stroke="#764226" stroke-width="4" fill="none"/>
      <path d="M77 27Q81 5 105 12Q98 29 77 27" fill="#509357"/>
      <path d="M55 48q0-10 8-10" fill="none" stroke="#ffbbb3" stroke-width="4" stroke-linecap="round"/>""",
    'label-printing-industry': """
      <path d="M24 56 85 33l58 46-56 32Z" fill="#c2cde2"/>
      <path d="M23 52 85 30l58 46-56 32Z" fill="white"/>
      <path d="M50 76q26 31 67-13l15 11-44 25Z" fill="#2b54b7"/>
      <path d="M18 60C12 3 74 1 98 52l-45 32Z" fill="url(#foil)"/>
      <ellipse cx="52" cy="63" rx="31" ry="34" fill="#fff" stroke="#94a8ce" stroke-width="2"/>
      <ellipse cx="52" cy="63" rx="17" ry="19" fill="#ac7958"/>
      <ellipse cx="49" cy="63" rx="13" ry="16" fill="#4f392c"/>
      <ellipse cx="98" cy="71" rx="15" ry="9" transform="rotate(-25 98 71)" fill="#e64435" stroke="white" stroke-width="2"/>""",
    'steel-industry': """
      <path d="M18 68 67 48l83 34-53 27Z" fill="url(#steel)"/>
      <path d="M97 109l53-27" stroke="#52627a" stroke-width="3"/>
      <path d="M51 29 91 12C139 1 145 70 115 85L69 104Z" fill="url(#steel)"/>
      <ellipse cx="58" cy="66" rx="37" ry="40" fill="url(#metal)" stroke="#697d9f" stroke-width="2"/>
      <g stroke="#4d617d" opacity=".45" fill="none"><ellipse cx="58" cy="66" rx="33" ry="36"/><ellipse cx="58" cy="66" rx="29" ry="32"/><ellipse cx="58" cy="66" rx="25" ry="28"/></g>
      <ellipse cx="58" cy="66" rx="19" ry="22" fill="#243752" stroke="#e8f2ff" stroke-width="2"/>
      <path d="M69 22Q120 11 112 85" stroke="#254ea4" stroke-width="8" fill="none"/>""",
    'other-industries': """
      <g transform="rotate(-23 80 60)">
        <g id="roll"><rect x="13" y="36" width="134" height="10" rx="3" fill="url(#metal)"/>
        <rect x="32" y="23" width="94" height="36" rx="10" fill="url(#blue)"/>
        <ellipse cx="119" cy="41" rx="11" ry="18" fill="#102761"/>
        <ellipse cx="119" cy="41" rx="8" ry="13" fill="url(#metal)"/>
        <rect x="119" y="36" width="28" height="10" rx="3" fill="url(#metal)"/></g>
        <use href="#roll" y="39"/><rect x="32" y="62" width="84" height="36" rx="9" fill="url(#fruit)"/>
        <path d="M58 63v34m9-34v34m9-34v34m9-34v34m9-34v34" stroke="#90201f" stroke-width="2"/>
      </g>"""
}

def sector_picture(key, artwork=SECTOR_ART):
    stops = {
        'blue': '#0b2267 #668ee8 #254caa #092265 #153e8b',
        'metal': '#6b7b98 #fff #b0bdd1 #516078 #dde7f6',
        'foil': '#112c72 #3869d4 #234ab1 #173582 #071b55',
        'steel': '#657692 #eff6ff #acbed5 #56657c #d9e3ef',
        'fruit': '#aa211b #fa6955 #e03832 #b31f22 #851521'
    }
    art = artwork[key]
    defs = ''
    for name, colors in stops.items():
        if f'#{name})' not in art:
            continue
        direction = 'x2="0" y2="1"' if name in ('blue', 'metal', 'fruit') else ''
        points = ''.join(f'<stop offset="{i*25}%" stop-color="{v}"/>' for i,v in enumerate(colors.split()))
        defs += f'<linearGradient id="{key}-{name}" {direction}>{points}</linearGradient>'
        art = art.replace(f'#{name})', f'#{key}-{name})')
    return f'<svg class="id-art" viewBox="0 0 160 128" width="160" height="128" aria-hidden="true" focusable="false"><defs>{defs}</defs>{art}</svg>'


def directory(d, lang):
    intro = localized('Choose your industry to see which rollers we manufacture and refurbish for your production line.|Odaberite industriju i pogledajte koje valjke proizvodimo i obnavljamo za vašu proizvodnu liniju.|Seleziona il tuo settore per scoprire quali rulli produciamo e ricondizioniamo per la tua linea.|Wählen Sie Ihre Branche und erfahren Sie, welche Walzen wir für Ihre Anlagen fertigen und aufarbeiten.|选择您所在的行业，了解我们可为您的生产线制造和翻新的辊筒。|Sélectionnez votre secteur pour découvrir les rouleaux que nous fabriquons et rénovons pour votre ligne de production.|Seleccione su sector para conocer los rodillos que fabricamos y reacondicionamos para su línea de producción.|Wybierz branżę i sprawdź, jakie wałki produkujemy i regenerujemy do Twojej linii produkcyjnej.|Изаберите индустрију и погледајте које ваљке производимо и обнављамо за вашу производну линију.',lang)
    area = d.select_one('.products-section-main')
    heading = area.h1.extract()
    contact = area.select_one('.nav-footer').extract()
    tiles = []
    for item in area.select('.feature-outline-s'):
        url = item.a['href']
        key = url.split('/')[-1].removesuffix('.html')
        title = item.h2.get_text(strip=True)
        if lang == 'en':
            title = title.capitalize()
        copy = item.select_one('.text-color-gray-500').get_text(strip=True)
        tiles.append(f'<a class="id-tile" href="{escape(url)}" aria-labelledby="id-{key}">'
                     f'<div class="id-visual">{sector_picture(key)}</div>'
                     f'<div class="id-copy"><h2 id="id-{key}">{escape(title)}</h2>'
                     f'<p>{escape(copy)}</p></div><span class="id-go">{ARROW}</span></a>')
    assert len(tiles)==len(SECTOR_ART)
    area.clear()
    area['class']=['id-overview']
    area.append(dom(f'<header>{heading}<p>{escape(intro)}</p></header><div class="id-grid">{"".join(tiles)}</div>'))
    area.append(contact)


def industry(d, t, lang, prefix, key):
    if key == 'industries':
        directory(d, lang)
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
