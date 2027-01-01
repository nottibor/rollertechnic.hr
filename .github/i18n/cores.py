"""Build the roller service page from the translated, quote-linked Webflow export."""
from bs4 import BeautifulSoup


# The service directory describes the operations. Start with the information
# needed to distinguish a new core enquiry from a repair.
INTRO = {
    'en': 'For a new core, send a drawing showing the dimensions of the journals and bearing seats. For a repair, include a photo of the worn area and the finish you need.',
    'hr': 'Za novu jezgru pošaljite nacrt s mjerama rukavaca i dosjeda ležajeva. Za popravak priložite fotografiju istrošenog dijela i navedite željenu završnu obradu.',
    'it': 'Per una nuova anima, inviaci un disegno con le quote dei perni e delle sedi dei cuscinetti. Per una riparazione, allega una foto della zona usurata e indica la finitura desiderata.',
    'de': 'Für einen neuen Walzenkern benötigen wir eine Zeichnung mit den Maßen der Zapfen und Lagersitze. Bei einer Reparatur senden Sie uns ein Foto der verschlissenen Stelle und Angaben zur gewünschten Oberfläche.',
    'zh': '订购新辊芯时，请提供标有轴颈和轴承安装位尺寸的图纸。如需维修，请附上磨损部位的照片，并说明表面加工要求。',
    'fr': 'Pour un noyau neuf, envoyez un plan indiquant les dimensions des tourillons et des portées de roulement. Pour une réparation, joignez une photo de la zone usée et précisez la finition souhaitée.',
    'es': 'Para un núcleo nuevo, envíenos un plano con las medidas de los muñones y los asientos de los rodamientos. Para una reparación, adjunte una foto de la zona desgastada e indique el acabado deseado.',
    'pl': 'Jeśli potrzebujesz nowego rdzenia, prześlij rysunek z wymiarami czopów i osadzeń łożysk. W przypadku naprawy dołącz zdjęcie zużytego miejsca i podaj wymagane wykończenie powierzchni.',
    'sr': 'За ново језгро пошаљите цртеж са димензијама рукаваца и седишта лежајева. За поправку приложите фотографију истрошеног дела и наведите жељену завршну обраду.',
}

# These symbols also appear on the drawing. They represent dimensions, not
# product tolerances or the dimensions of a specific order.
DIMENSIONS = {
    'en': ('Overall length', 'Face length', 'Core diameter'),
    'hr': ('Ukupna duljina', 'Radna duljina', 'Promjer jezgre'),
    'it': ('Lunghezza totale', 'Lunghezza utile', 'Diametro dell’anima'),
    'de': ('Gesamtlänge', 'Ballenlänge', 'Kerndurchmesser'),
    'zh': ('总长', '辊面长度', '辊芯直径'),
    'fr': ('Longueur totale', 'Longueur utile', 'Diamètre du noyau'),
    'es': ('Longitud total', 'Longitud útil', 'Diámetro del núcleo'),
    'pl': ('Długość całkowita', 'Długość robocza', 'Średnica rdzenia'),
    'sr': ('Укупна дужина', 'Радна дужина', 'Пречник језгра'),
}

# A machined core with stepped journals. Each cylinder is drawn from the
# centre of its back face to the centre of its front face in parallel projection.
def _turned(x, end, radius, finish='cs-polish'):
    r = round(radius * .48, 1)
    return f'''
      <path d="M{x} {-radius} H{end} A{r} {radius} 0 0 1 {end} {radius}
        H{x} A{r} {radius} 0 0 1 {x} {-radius}Z"
        stroke="#41506b" stroke-width=".8" fill="url(#{finish})"/>
      <ellipse cx="{end}" rx="{r}" ry="{radius}" fill="url(#cs-rim)" stroke="#445472"/>
      <ellipse cx="{end}" rx="{r-.95}" ry="{radius-2}" fill="url(#cs-lathe)"/>
    '''


def _drawing():
    tapped = ''.join(f'''
        <ellipse cx="{x}" cy="{y}" rx="2.8" ry="5.8" fill="#606d82" stroke="#e3ebf8"/>
        <ellipse cx="{x+.6}" cy="{y}" rx="1.8" ry="4" fill="#273348"/>'''
        for x,y in ((486,-44),(528,-44),(486,44),(528,44)))
    return f'''
    <svg class="cs-drawing" viewBox="0 0 694 390" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="cs-steel" x2="0" y2="1">
          <stop stop-color="#647891"/><stop offset=".04" stop-color="#a3b4cc"/>
          <stop offset=".15" stop-color="#f5faff"/><stop offset=".21" stop-color="#e5edf7"/>
          <stop offset=".36" stop-color="#b4c2d6"/><stop offset=".48" stop-color="#9cacc4"/>
          <stop offset=".53" stop-color="#7a8ba5"/><stop offset=".67" stop-color="#45546c"/>
          <stop offset=".76" stop-color="#36445b"/><stop offset=".92" stop-color="#94a4bd"/>
          <stop offset=".97" stop-color="#c5d0e0"/><stop offset="1" stop-color="#55637b"/>
        </linearGradient>
        <linearGradient id="cs-polish" x2="0" y2="1">
          <stop stop-color="#47576b"/><stop offset=".08" stop-color="#a6b5c6"/>
          <stop offset=".18" stop-color="#fff"/><stop offset=".3" stop-color="#eff3fc"/>
          <stop offset=".43" stop-color="#8396aa"/><stop offset=".53" stop-color="#394a61"/>
          <stop offset=".67" stop-color="#27354c"/><stop offset=".8" stop-color="#9db1c8"/>
          <stop offset=".92" stop-color="#d2deed"/><stop offset="1" stop-color="#546681"/>
        </linearGradient>
        <linearGradient id="cs-rim" x1="0" y1=".3" x2=".98" y2=".6">
          <stop stop-color="#8796ad"/><stop offset=".32" stop-color="#f6fbff"/>
          <stop offset=".56" stop-color="#53647d"/><stop offset=".84" stop-color="#bbc6d7"/>
          <stop offset="1" stop-color="#eef3fa"/>
        </linearGradient>
        <linearGradient id="cs-lathe" x1=".2" x2=".85" y2="1">
          <stop stop-color="#ecf1fc"/><stop offset=".28" stop-color="#a5b2c5"/>
          <stop offset=".5" stop-color="#808da3"/><stop offset=".64" stop-color="#c0ccdc"/>
          <stop offset="1" stop-color="#6e7c92"/>
        </linearGradient>
        <pattern id="cs-machining" patternUnits="userSpaceOnUse" width="3.25" height="200" y="-100">
          <path d="M2 0V200" stroke="#fff" opacity=".12" stroke-width=".85"/>
        </pattern>
        <radialGradient id="cs-shadow">
          <stop stop-color="#000a23" stop-opacity=".28"/>
          <stop offset="1" stop-color="#000a23" stop-opacity="0"/>
        </radialGradient>
        <marker id="cs-arrow" viewBox="0 0 10 6" refX="10" refY="3" orient="auto-start-reverse"
            markerWidth="10" markerHeight="6"><path d="M0 0L10 3L0 6Z" fill="currentColor"/></marker>
      </defs>
      <g transform="translate(0 184) rotate(11 347 0)">
        <ellipse cx="338" cy="100" rx="221" ry="34" fill="url(#cs-shadow)"/>
        <path d="M13 0H685" stroke="currentColor" opacity=".55" stroke-dasharray="15 5 2 5"/>
        {_turned(48,97,19)}{_turned(97,135,26)}{_turned(135,170,36)}
        {_turned(170,507,88,'cs-steel')}
        <path d="M170 -87H497A42 87 0 0 0 497 87H170A42 87 0 0 1 170 -87Z" fill="url(#cs-machining)"/>
        <path d="M176 -86A41.3 86 0 0 0 176 86M499 -86A41.3 86 0 0 0 499 86" fill="none" stroke="#394c65" opacity=".45"/>
        <path d="M178 -86A41.3 86 0 0 0 178 86M501 -86A41.3 86 0 0 0 501 86" fill="none" stroke="#fff" opacity=".7"/>
        <ellipse cx="507" rx="39" ry="81" fill="none" stroke="#edf4fe" opacity=".66"/>
        <ellipse cx="507" rx="38" ry="79" fill="none" stroke="#3b485d"/>
        <ellipse cx="507" rx="37.4" ry="78" fill="none" stroke="#ebf1ff"/>
        <ellipse cx="507" rx="22.6" ry="47" fill="none" stroke="#475972"/>
        <ellipse cx="507" rx="22" ry="46" fill="none" stroke="#eaf0ff"/>
        {tapped}
        {_turned(507,538,37)}{_turned(538,545,24)}{_turned(545,588,27)}
        {_turned(588,593,17)}{_turned(593,641,19)}
        <path d="M598 -6Q595 -8 598 -11H627C631 -11 629 -6 627 -6Z" fill="#27354a" stroke="#f4f7ff" stroke-width=".9"/>
        <ellipse cx="641" rx="4.5" ry="9.5" fill="#425068" stroke="#e6eef8"/>
        <ellipse cx="642" rx="3" ry="6" fill="#172136"/>
        <g fill="none" stroke="currentColor" stroke-width="1.2">
          <path d="M48 31V141M641 31V141M170 -100V-141M507 -100V-141M513 -88H590M513 88H590" opacity=".58"/>
          <g marker-start="url(#cs-arrow)" marker-end="url(#cs-arrow)">
            <path d="M48 130H641"/><path d="M170 -128H507"/>
          </g>
          <path d="M578 -88V-37" marker-start="url(#cs-arrow)"/>
          <path d="M578 88V37" marker-start="url(#cs-arrow)"/>
        </g>
        <g fill="currentColor" text-anchor="middle" font-weight="650" font-size="20">
          <text x="346" y="122">L</text><text x="338" y="-136">L₁</text>
          <text x="606" y="-50" transform="rotate(-11 606 -55)">ØD</text>
        </g>
      </g>
    </svg>
    '''


# Line icons in service order, with the operation picked out in the brand red.
ICONS = [
    ('M7 8h22v19H7zM7 13H2v9h5m22 0h5v-9h-5', 'M12 12v11m12-11v11'),
    ('M18 5a13 13 0 1 1-10 4.7L9 15M8 10l-5 1M18 11a7 7 0 1 0 .1 0Z', 'M15 18h6m-3-3v6'),
    ('M20 6a9 9 0 1 0 .1 0ZM26 22l7 8M4 8v14h4M2 13h2M2 17h2', 'M16 15h8M20 11v8'),
    ('M3 8v20h30V8', 'M3 8h5v9h5V8h7v9h5V8h8'),
    ('M12 3a9 9 0 1 0 .1 0ZM12 9a3 3 0 1 0 .1 0ZM3 25h30v6H3z', 'M24 20l6-4m-5 6h8'),
]


def render(doc, lang, destination, version):
    """Adapt existing service content only after localising the quote intents."""
    assert destination.endswith('/services/new-cores-service.html')
    hero = doc.select_one('.header-section-s')
    services = doc.select_one('.services-section')
    specs = doc.select_one('.cleanup-section')
    doc.head.append(doc.new_tag('link', rel='stylesheet', href='/css/cores.css?v='+version('cores.css')))

    def add(parent, name, cls, text=None, **attrs):
        element = doc.new_tag(name, attrs={'class': cls, **attrs})
        if text:
            element.string = text
        parent.append(element)
        return element

    def unhide(tag):
        tag.attrs.pop('data-w-id', None)
        tag.attrs.pop('style', None)
        return tag.extract()

    root = doc.new_tag('main', attrs={'class':'rt-cores'})
    hero.insert_before(root)
    lead = add(root,'header','cs-intro')
    copy = add(lead,'div','cs-copy')
    copy.append(unhide(hero.h1))
    add(copy,'p','cs-lead',INTRO[lang])
    actions = add(copy,'div','cs-actions')
    quote = hero.select_one('.header-button-group a').extract()
    quote['class'].append('reverse-colour')
    actions.append(quote)
    more = add(actions,'a','cs-more',services.h2.get_text(strip=True),href='#services')
    add(more,'span','cs-jump','↓',**{'aria-hidden':'true'})

    figure = add(lead,'figure','cs-figure')
    figure.append(BeautifulSoup(_drawing(),'html5lib').svg)
    legend = add(figure,'figcaption','cs-legend')
    for symbol, label in zip(('L','L₁','ØD'), DIMENSIONS[lang]):
        item = add(legend,'span','cs-measure')
        add(item,'b','cs-symbol',symbol)
        item.append(label)

    directory = add(root,'section','cs-services',id='services')
    add(directory,'h2','cs-title',services.h2.get_text(strip=True))
    rows = add(directory,'div','cs-rows')
    cards = services.select('.layout377_card-small-content,.layout377_card-large-content')
    assert len(cards)==len(ICONS), destination
    for n, (card, (outline, accent)) in enumerate(zip(cards, ICONS),1):
        row = add(rows,'article','cs-row layout377_card-small-content')
        icon = add(row,'span','cs-icon')
        icon.append(BeautifulSoup(f'''<svg width="32" height="32" viewBox="0 0 36 36" fill="none"
            stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"
            aria-hidden="true"><path d="{outline}"/><path d="{accent}" stroke="var(--pref-accent)"/></svg>''','html5lib').svg)
        heading = add(row,'h3','cs-service',card.h3.get_text(' ',strip=True),id=f'cs-service-{n}')
        add(row,'p','cs-detail',card.p.get_text(' ',strip=True))
        control = add(row,'div','button-group-3')
        link = add(control,'a','cs-request',card.a.get_text(' ',strip=True),href=card.a['href'],id=f'cs-ask-{n}')
        link['aria-labelledby']=link['id']+' '+heading['id']
        link.append(BeautifulSoup('''<svg class="cs-arrow" width="18" height="18" viewBox="0 0 18 18"
            aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8">
            <path d="M3 15 15 3M4 3H15V14"/></svg>''','html5lib').svg)

    brief = add(root,'section','cs-brief')
    intro = add(brief,'div','cs-summary')
    add(intro,'h2','cs-title',specs.h2.get_text(' ',strip=True))
    add(intro,'p','cs-detail',specs.p.get_text(' ',strip=True))
    intro.append(specs.select_one('.cleanup-cta').extract())
    checklist = add(brief,'dl','cs-list')
    for tr in specs.select('tbody tr'):
        item = add(checklist,'div','cs-spec')
        add(item,'dt','cs-term',tr.th.get_text(' ',strip=True))
        add(item,'dd','cs-detail',tr.td.get_text(' ',strip=True))
    add(brief,'p','cs-note',specs.select_one('.technical-note').get_text(' ',strip=True))

    root.append(unhide(hero.select_one('.header-detail-wrap')))
    for block in (hero,services,specs):
        block.decompose()
