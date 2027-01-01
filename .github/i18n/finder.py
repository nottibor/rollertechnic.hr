"""Build public, local search data for each edition after all translated pages exist."""
from collections import defaultdict
from hashlib import sha256
from html import escape
import json
from pathlib import Path
from urllib.parse import urlsplit

from bs4 import BeautifulSoup, SoupStrainer
import bladeconfig
import knives

# UI, then category labels. Search labels are sent with the page so that even a
# failed/offline index request can show a useful message in the right language.
COPY = {
    'en': 'Search the site|Product, model, material or tool|Close|Search examples|Results|No matches. Try a model code or a shorter term.|Loading…|Check your connection and try again.|Retry|Request a quote|Show more|Products|Industries|Tools|Guides|Safety glasses|Steel grades|Contact|Catalogue',
    'hr': 'Pretraži stranicu|Proizvod, model, materijal ili alat|Zatvori|Primjeri pretraživanja|Rezultati|Nema rezultata. Pokušajte sa šifrom modela ili kraćim pojmom.|Učitavanje…|Provjerite vezu i pokušajte ponovno.|Pokušaj ponovno|Zatražite ponudu|Prikaži više|Proizvodi|Industrije|Alati|Vodiči|Zaštitne naočale|Oznake čelika|Kontakt|Katalog',
    'it': 'Cerca nel sito|Prodotto, modello, materiale o strumento|Chiudi|Prova a cercare|Risultati|Nessun risultato. Prova con il codice di un modello o un termine più breve.|Caricamento…|Verifica la connessione e riprova.|Riprova|Richiedi un preventivo|Mostra altri risultati|Prodotti|Settori|Strumenti|Guide|Occhiali protettivi|Tipi di acciaio|Contatti|Catalogo',
    'de': 'Website durchsuchen|Produkt, Modell, Werkstoff oder Werkzeug|Schließen|Suchbeispiele|Ergebnisse|Keine Treffer. Verwenden Sie die Modellnummer oder einen kürzeren Begriff.|Suche wird geladen …|Prüfen Sie Ihre Verbindung und versuchen Sie es erneut.|Erneut versuchen|Angebot anfordern|Mehr anzeigen|Produkte|Branchen|Werkzeuge|Ratgeber|Schutzbrillen|Stahlsorten|Kontakt|Katalog',
    'zh': '搜索全站|产品、型号、材料或工具|关闭|搜索示例|搜索结果|没有匹配的结果。请尝试输入型号或较短的关键词。|正在加载…|请检查网络连接后重试。|重试|询价|显示更多|产品|应用行业|工具|指南|防护眼镜|钢材牌号|联系我们|目录',
    'fr': 'Rechercher sur le site|Produit, modèle, matériau ou outil|Fermer|Exemples de recherche|Résultats|Aucun résultat. Essayez une référence ou un terme plus court.|Chargement…|Vérifiez votre connexion et réessayez.|Réessayer|Demander un devis|Afficher plus|Produits|Secteurs|Outils|Guides|Lunettes de protection|Nuances d’acier|Contact|Catalogue',
    'es': 'Buscar en el sitio|Producto, modelo, material o herramienta|Cerrar|Ejemplos de búsqueda|Resultados|Sin resultados. Pruebe con un código de modelo o una palabra más corta.|Cargando…|Compruebe la conexión e inténtelo de nuevo.|Reintentar|Solicitar presupuesto|Ver más|Productos|Sectores|Herramientas|Guías|Gafas de seguridad|Grados de acero|Contacto|Catálogo',
    'pl': 'Przeszukaj stronę|Produkt, model, materiał lub narzędzie|Zamknij|Przykładowe wyszukiwania|Wyniki|Brak wyników. Spróbuj podać kod modelu lub krótsze hasło.|Ładowanie…|Sprawdź połączenie i spróbuj ponownie.|Spróbuj ponownie|Zapytaj o ofertę|Pokaż więcej|Produkty|Branże|Narzędzia|Poradniki|Okulary ochronne|Gatunki stali|Kontakt|Katalog',
    'sr': 'Претражите сајт|Производ, модел, материјал или алат|Затвори|Примери претраге|Резултати|Нема резултата. Унесите шифру модела или краћи појам.|Учитавање…|Проверите везу и покушајте поново.|Покушај поново|Затражите понуду|Прикажи више|Производи|Индустрије|Алати|Водичи|Заштитне наочаре|Ознаке челика|Контакт|Каталог',
}
CONTACT = '/contact-and-quote.html'
KNIVES = '/' + knives.FILE
EYE = '/uvex-safety-equipment/uvex.html'
MATERIALS = ('/services/rubber-polyurethane-coverings.html', '/services/sleeve-coverings.html')
GROUPS = ('/services/', '/industries/', '/tools/', '/engineering/', '/uvex-safety-equipment/')
PRE = {lang: '' if lang == 'en' else '/' + lang for lang in COPY}


def parts(url):
    path = urlsplit(url).path
    lang = path.split('/')[1]
    if lang not in PRE:
        lang = 'en'
    return lang, path[len(PRE[lang]):], Path(path[1:] + ('index.html' if path.endswith('/') else ''))


def compact(value):
    return json.dumps(value, ensure_ascii=False, separators=(',', ':'))


def rows(source, key, lang):
    """Each row is public page URL, kind, title, subtitle, keywords and optional quote URL."""
    pre = PRE[lang]
    head = BeautifulSoup(source.partition('</head>')[0], 'html.parser',
                         parse_only=SoupStrainer(['title','meta']))
    title = head.title.get_text(strip=True).replace('\xad', '').split(' | ')[0]
    desc = head.select_one('meta[name="description"]')['content']
    kind = next((11+i for i, prefix in enumerate(GROUPS) if key.startswith(prefix)), 17 if key == CONTACT else 0)
    label = COPY[lang].split('|')
    quote = ''
    extra = key.rsplit('.', 1)[0].replace('/', ' ').replace('-', ' ')
    if key == KNIVES:
        quote = CONTACT + '#for-industrial-knives'
        extra += ' ' + label[18] + ' PDF'
    elif key == EYE:
        quote = CONTACT + '?type=glasses'
        extra += ' uvex ' + ' '.join(t.split('|')[15] for t in COPY.values())
    elif key.startswith(KNIVES[:-5] + '/'):
        slug = Path(key).stem
        n = knives.SLUGS.index(slug)
        group = knives.DATA[lang]['groups'][n]
        title = group['name']
        extra += ' ' + ' '.join([group['size'], *group['grades'], *group['features'], *group['uses']])
        quote = CONTACT + '#for-industrial-knives-' + slug
    elif key == '/engineering/shore-hardness.html':
        extra += ' Shore A D 70 Shore'
    elif key == CONTACT:
        extra += ' ' + label[9]
    elif kind in (11, 12):
        candidate = CONTACT + '#for-' + Path(key).stem
        if 'href="' + pre + candidate + '"' in source:
            quote = candidate
    yield [key, kind, title, desc, extra, quote]
    if key == KNIVES:
        if 'id="blade-config"' in source:
            yield [key + '#blade-config', 13, bladeconfig.label(lang), title, '3D PDF', quote]
        for steel in knives.DATA[lang]['steels']:
            anchor = 'steel-' + steel[0].lower().replace('.', '-')
            assert 'id="' + anchor + '"' in source
            yield [key + '#' + anchor, 16, steel[0], ' · '.join(s for s in steel[1:] if s != '—'), title, quote]
        yield [knives.PDF[lang], 18, title + ' · PDF', label[18], 'catalog pdf ' + ' '.join(d['title'] for d in knives.DATA.values()), quote]
    elif key == EYE:
        doc = BeautifulSoup(source, 'html.parser')
        for model in doc.select('details.eye-card[id]'):
            name = model.select_one('.eye-caption strong').get_text(strip=True)
            kind = model.select_one('.eye-caption small').get_text(' · ', strip=True)
            for choice in model.select('.eye-choice'):
                dest = choice.select_one('.eye-quote')['href']
                assert dest.startswith(pre + CONTACT + '?type=glasses#for-uvex-')
                code = choice.get('data-code', '')
                serial = choice.b.get_text(strip=True) if code else ''
                variant = ' · '.join(filter(None,[serial, choice.small.get_text(strip=True), kind]))
                yield [key + '#' + model['id'], 15, name, variant, code, dest[len(pre):]]
    elif key == '/services/rubber-seals.html':
        doc = BeautifulSoup(source, 'html.parser')
        for item in doc.select('.seal-item[id]'):
            product = item.select_one('.seal-name').get_text(strip=True)
            details = item.select_one('.seal-overview').get_text(strip=True)
            dest = item.select_one('.seal-quote')['href']
            assert dest.startswith(pre + CONTACT + '#for-rubber-seals-')
            yield [key + '#' + item['id'], kind, product, details, title, dest[len(pre):]]
    elif key in MATERIALS:
        doc = BeautifulSoup(source, 'html.parser')
        for item in doc.select('.faq-item'):
            heading = item.select_one('.faq-title')
            if heading:
                anchor = '#' + item['id'] if item.get('id') else ''
                direct = item.select_one('a.mt-quote[href]')
                if direct:
                    assert direct['href'].startswith(pre + CONTACT + '#for-')
                dest = direct['href'][len(pre):] if direct else quote
                yield [key + anchor, 11, ' '.join(heading.stripped_strings), title,
                       ' '.join(item.stripped_strings)[:320], dest]


def publish(urls, version):
    # Cross-edition title matches land on the corresponding local page. Never
    # collect text from arbitrary forms, inline JS, account data or local storage.
    docs = defaultdict(list)
    aliases = defaultdict(set)
    pages = [parts(url) for url in urls]
    for lang, key, file in pages:
        for row in rows(file.read_text(), key, lang):
            docs[lang].append(row)
            if '#' not in row[0] or '#material-' in row[0] or '#seal-' in row[0] or row[0].endswith('#blade-config'):
                aliases[row[0]].add(row[2])
    includes = {}
    targets = {key for _, key, _ in pages}
    for lang, data in docs.items():
        ui = COPY[lang].split('|')
        assert len(ui) == 19
        for row in data:
            path = row[0]
            if not path.startswith('/documents/'):
                assert path.split('#')[0] in targets
                row[0] = PRE[lang] + path
            if row[5]:
                row[5] = PRE[lang] + row[5]
            row[4] += ' ' + ' '.join(sorted(aliases[path] - {row[2]}))
        payload = compact(data).encode()
        suffix = sha256(payload).hexdigest()[:12]
        filename = f'js/finder-{lang}.json'
        Path(filename).write_bytes(payload)
        includes[lang] = (
            f'<link rel="stylesheet" href="/css/finder.css?v={version("finder.css")}"/>'
            f'<script src="/js/finder.js?v={version("finder.js")}" defer data-cfasync="false" '
            f'data-index="/{filename}?v={suffix}" data-ui="{escape(COPY[lang], quote=True)}" '
            f'data-contact="{PRE[lang]+CONTACT}"></script>'
        )
    for lang, key, file in pages:
        html = file.read_text()
        assert '</head>' in html and '/js/finder.js?' not in html
        file.write_text(html.replace('</head>', includes[lang] + '</head>', 1))
