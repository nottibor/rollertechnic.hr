"""Industrial knives. All catalogue content and navigation are static HTML."""
from copy import deepcopy
from html import escape as esc
import json
import bladeconfig
from pathlib import Path

from bs4 import BeautifulSoup

FILE = "services/industrial-knives.html"
DATA = json.loads(Path(__file__).with_name("knife-data.json").read_text())
SLUGS = (
    "dished", "bottom", "circular", "crush", "perforating", "rotary-shear", "straight", "custom",
    "punching", "shear-pairs", "embossing", "granulator", "perforating-blades", "plezer",
    "cutting-sleeves", "custom-circular",
)
HERO = "/images/industrial-knives.webp"
PDF = {
    "hr": "/documents/roller-technic-nozevi.pdf",
    "en": "/documents/roller-technic-knives.pdf",
    **{lang: f"/documents/roller-technic-knives-{lang}.pdf" for lang in ("it", "de", "zh", "fr", "es", "pl", "sr")},
}
LABELS = {
    "en": ("Knife types", "Specifications", "Steel grade comparison", "What to send with your enquiry"),
    "hr": ("Vrste noževa", "Tehnički podaci", "Usporedba vrsta čelika", "Što priložiti uz upit"),
    "it": ("Tipi di lame", "Dati tecnici", "Confronto tra tipi di acciaio", "Cosa allegare alla richiesta"),
    "de": ("Messertypen", "Technische Daten", "Stahlvergleich", "Angaben für Ihre Anfrage"),
    "zh": ("刀具类型", "技术参数", "钢材牌号对照", "询价所需资料"),
    "fr": ("Types de lames", "Caractéristiques techniques", "Comparaison des nuances d’acier", "Éléments à joindre à votre demande"),
    "es": ("Tipos de cuchillas", "Datos técnicos", "Comparación de tipos de acero", "Qué incluir en la solicitud"),
    "pl": ("Rodzaje noży", "Dane techniczne", "Porównanie gatunków stali", "Co dołączyć do zapytania"),
    "sr": ("Врсте ножева", "Технички подаци", "Поређење врста челика", "Шта приложити уз упит"),
}


# The catalogue numbers are shared by the illustrations, printed index and links.
INDEX = ((1, 2, 3, 4, 5, 6, 15, 16), (7, 10, 12, 13), (8, 9, 11, 14))
INDEX_LABELS = {
    "en": ("Choose a knife type", "Circular knives and cutting sleeves", "Blades and shears", "Special tools"),
    "hr": ("Odaberite vrstu noža", "Kružni noževi i rezni tuljci", "Oštrice i škare", "Posebni alati"),
    "it": ("Scegli il tipo di lama", "Lame circolari e manicotti di taglio", "Lame e cesoie", "Utensili speciali"),
    "de": ("Messertyp auswählen", "Kreismesser und Schneidhülsen", "Klingen und Scheren", "Sonderwerkzeuge"),
    "zh": ("按刀具类型查找", "圆刀与切割刀套", "刀片与剪切刀具", "专用工具"),
    "fr": ("Choisir un type de lame", "Lames circulaires et manchons de coupe", "Lames et cisailles", "Outils spéciaux"),
    "es": ("Elegir un tipo de cuchilla", "Cuchillas circulares y manguitos de corte", "Cuchillas y cizallas", "Herramientas especiales"),
    "pl": ("Wybierz typ noża", "Noże krążkowe i tuleje tnące", "Ostrza i nożyce", "Narzędzia specjalne"),
    "sr": ("Изаберите врсту ножа", "Кружни ножеви и резне чауре", "Сечива и маказе", "Посебни алати"),
}


def family_index(lang):
    action, *categories = INDEX_LABELS[lang]
    groups = DATA[lang]["groups"]
    assert sorted(n for entries in INDEX for n in entries) == list(range(1, len(groups) + 1))
    columns = []
    for title, entries in zip(categories, INDEX):
        links = "".join(
            f'<li><a href="#{SLUGS[n-1]}"><span aria-hidden="true">{n:02d}</span>'
            f'{esc(groups[n-1]["name"])}</a></li>' for n in entries
        )
        columns.append(f'<div><h3>{title}</h3><ul>{links}</ul></div>')
    return f'''<details class="kn-index">
      <summary><span>{action}</span><b>{len(groups)}</b></summary>
      <nav aria-label="{action}">{"".join(columns)}</nav>
    </details>'''


def navigation(d, edition, file):
    """The products page doubles as the template for the other generated routes."""
    t = DATA[edition.lang]
    href = edition.url(FILE)
    for container, classes in ((".products-menu-links", "products-menu-link w-dropdown-link"),
                               (".rt-site-footer .uui-footer04_link-list", "uui-footer04_link")):
        link = d.new_tag("a", href=href, attrs={"class": classes + " rt-knife-link"})
        link.string = t["title"]
        items = d.select_one(container)
        if container == ".products-menu-links":
            items.select_one(".rr-menu").insert_before(link)
        else:
            items.append(link)

    if file == "index.html":
        grid = d.select_one(".products-section-homepage .content-link-grid")
        card = deepcopy(grid.select(".content-link-card")[-1])
        card["href"] = href
        card["class"].append("rt-knife-tile")
        card.select_one(".label-small").string = t["title"]
        icon = card.select_one(".icon-wrapper-small")
        icon.clear()
        icon.append(BeautifulSoup('''<svg viewBox="0 0 48 48" aria-hidden="true" class="rt-family-symbol"
            fill="none" stroke="currentColor" stroke-width="1.65" transform="rotate(-29)">
            <ellipse cx="24" cy="23" rx="21" ry="15"/><ellipse cx="24" cy="23" rx="8" ry="5.6"/>
            <ellipse class="rt-cut" cx="24" cy="23" rx="17" ry="12"/>
            <path d="M3 23v3a21 15 0 0 0 42 0v-3M17 26a8 5.6 0 0 1 14 0"/>
            </svg>''', 'html5lib').svg)
        grid.append(card)
    elif file == "services/services.html":
        grid = d.select_one(".products-section-main .grid-two-column")
        card = deepcopy(grid.select(".feature-outline-s")[-1])
        card.attrs.pop("id", None)
        card["class"].append("rt-knife-tile")
        card.h2.string = t["title"]
        card.select_one(".paragraph-regular").string = t["intro"]
        card.a["href"] = href
        card.a["aria-label"] = card.a.get_text(strip=True) + " · " + t["title"]
        card.append(d.new_tag("img", src=HERO, alt="", loading="lazy", decoding="async"))
        grid.append(card)


def catalogue(lang):
    t = DATA[lang]
    language = {"zh": "zh-Hans", "sr": "sr-Cyrl"}.get(lang, lang)
    caption = esc(t["catalogue"])
    return f'''<a class="kn-download" href="{PDF[lang]}" hreflang="{language}" type="application/pdf" download>
        <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none"
             stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
          <path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/></svg>{caption}</a>'''


def render(edition, heading, contact):
    lang = edition.lang
    t = DATA[lang]
    groups, specs, steels, brief = LABELS[lang]
    cards = []
    rows = []
    grades = {}
    for row in t["steels"]:
        assert len(row) == len(t["steelHeaders"]) and row[0] not in grades
        anchor = "steel-" + row[0].lower().replace(".", "-")
        grades[row[0]] = anchor
        values = "".join(f"<td>{esc(val)}</td>" for val in row[1:])
        rows.append(f'<tr id="{anchor}" data-scroll="mid" tabindex="-1"><th scope="row">{esc(row[0])}</th>{values}</tr>')
    heads = "".join(f'<th scope="col">{esc(val)}</th>' for val in t["steelHeaders"])
    assert len(t["groups"]) == len(SLUGS)
    for n, (slug, group) in enumerate(zip(SLUGS, t["groups"]), 1):
        intent = "industrial-knives-" + slug
        edition.intents[intent] = t["title"] + " · " + group["name"]
        assert len(edition.intents[intent]) <= 250
        features = "".join(f"<li>{esc(val)}</li>" for val in group["features"])
        uses = ("、" if lang == "zh" else " · ").join(map(esc, group["uses"]))
        links = "".join(f'<a href="#{grades[val]}">{esc(val)}</a>' for val in group["grades"])
        materials = f'<dt>{esc(t["materials"])}</dt><dd class="kn-grades">{links}</dd>' if links else ""
        cards.append(f'''<article class="kn-card" id="{slug}" data-scroll="mid" tabindex="-1" aria-labelledby="name-{slug}">
          <div class="kn-visual">
            <div class="kn-label"><span aria-hidden="true">{n:02d}</span>
              <span><span class="kn-sr">{esc(t["range"])} </span>{esc(group["size"])}</span></div>
            <img loading="lazy" src="/images/blade-{n}.svg" width="360" height="240" alt=""/>
          </div>
          <h3 id="name-{slug}"><a href="{edition.url(detail_url(n-1))}">{esc(group["name"])}</a></h3>
          <p>{esc(group["summary"])}</p>
          <details>
            <summary aria-labelledby="spec-{slug} name-{slug}"><span id="spec-{slug}">{specs}</span></summary>
            <ul>{features}</ul>
            <dl><dt>{esc(t["industries"])}</dt><dd>{uses}</dd>{materials}</dl>
          </details>
          <a class="kn-ask" href="{contact}#for-{intent}" aria-labelledby="ask-{slug} name-{slug}">
            <span id="ask-{slug}">{esc(t["cta"])}</span><span aria-hidden="true">↗</span></a>
        </article>''')
    quote = f'<a class="uui-button is-button-large white reverse-colour w-inline-block" href="{contact}">{esc(t["cta"])}</a>'
    return f'''<main class="rt-knives">
      <header class="kn-hero">
        <div><h1>{heading}</h1><p>{esc(t["intro"])}</p>
          <div class="kn-actions">{quote}{catalogue(lang)}<a class="kn-studio-link" href="#blade-config">{esc(bladeconfig.label(lang))} ↓</a></div>
        </div>
        <img src="{HERO}" width="1536" height="1024" alt="{esc(t["title"])}" fetchpriority="high" decoding="async">
      </header>
      <section id="knives" aria-labelledby="kn-title">
        <div class="kn-bar"><h2 id="kn-title">{groups}</h2>
          <a href="#steels">{steels} <span aria-hidden="true">↓</span></a></div>
        {family_index(lang)}
        <div class="kn-grid">{"".join(cards)}</div>
      </section>
      {bladeconfig.render(lang, contact)}
      <section id="steels" data-scroll="mid" tabindex="-1" aria-labelledby="steel-title">
        <div class="kn-bar"><h2 id="steel-title">{steels}</h2>{catalogue(lang)}</div>
        <div class="kn-table" tabindex="0" role="region" aria-labelledby="steel-title">
          <table aria-labelledby="steel-title"><thead><tr>{heads}</tr></thead><tbody>{"".join(rows)}</tbody></table>
        </div>
        <p>{esc(t["materialNote"])}</p>
      </section>
      <section class="kn-services" aria-labelledby="service-title">
        <h2 id="service-title">{esc(t["services"]["title"])}</h2>
        <p>{esc(t["services"]["text"])}</p>
      </section>
      <section class="kn-brief">
        <div><h2>{brief}</h2><p>{esc(t["advice"])}</p></div>{quote}
      </section>
    </main>'''


def item_list(lang, url):
    return {"@type": "ItemList", "itemListElement": [
        {"@type": "ListItem", "position": n, "name": group["name"], "url": url.removesuffix(".html") + "/" + slug + ".html",
         "description": group["summary"]}
        for n, (slug, group) in enumerate(zip(SLUGS, DATA[lang]["groups"]), 1)
    ]}

# Stable product URLs coexist with the catalogue's old fragments and PDF links.
DETAILS = {f"services/industrial-knives/{slug}.html": i for i, slug in enumerate(SLUGS)}
BRIEFS = json.loads(Path(__file__).with_name('knife-briefs.json').read_text())
MATCHES = [(2,3),(1,6),(6,16),(5,11),(13,4),(2,10),(10,13),(16,9),(8,13),(7,6),(4,8),(10,8),(5,7),(3,8),(3,2),(3,1)]
def detail_url(i):
    return 'services/industrial-knives/'+SLUGS[i]+'.html'

def detail(edition, file, heading, contact):
    lang=edition.lang
    i=DETAILS[file]
    t=DATA[lang]
    g=t['groups'][i]
    overview=edition.url(FILE)
    slug=SLUGS[i]
    url=contact+'#for-industrial-knives-'+slug
    heading2,specs,steels,brief=LABELS[lang]
    grades=''.join(f'<a href="{overview}#steel-{x.lower().replace(".", "-")}">{esc(x)}</a>' for x in g['grades'])
    steel=f'<dt>{esc(t["materials"])}</dt><dd class="kn-grades">{grades}</dd>' if grades else ''
    features=''.join(f'<li>{esc(x)}</li>' for x in g['features'])
    uses=('、' if lang=='zh' else ' · ').join(esc(x) for x in g['uses'])
    more=''.join(f'<a href="{edition.url(detail_url(n-1))}"><img alt="" width="116" height="78" src="/images/blade-{n}.svg" loading="lazy"><span>{esc(t["groups"][n-1]["name"])} ↗</span></a>' for n in MATCHES[i])
    return f'''<main class="rt-knives kn-single">
      <header class="kn-hero">
        <div><a href="{overview}#{slug}" class="kn-back">← {esc(t["title"])}</a>
        <h1>{heading}</h1><p>{esc(g["summary"])}</p>
        <div class="kn-actions"><a class="uui-button is-button-large white reverse-colour w-inline-block" href="{url}">{esc(t["cta"])}</a>
        <a class="kn-studio-link" href="#blade-config">{esc(bladeconfig.label(lang))} ↓</a></div></div>
        <figure><img src="/images/blade-{i+1}.svg" width="360" height="240" alt="{esc(g["name"])}" fetchpriority="high">
        <figcaption><b>{i+1:02d}</b><span>{esc(t["range"])} · {esc(g["size"])}</span></figcaption></figure>
      </header>
      <section class="kn-pair">
       <article><h2>{specs}</h2><ul>{features}</ul>
       <dl><dt>{esc(t["industries"])}</dt><dd>{uses}</dd>{steel}</dl></article>
       <aside><h2>{brief}</h2><p>{esc(BRIEFS[lang][i])}</p>
        <p>{esc(t["advice"])}</p>
        <div class="kn-actions">{catalogue(lang)}<a href="{overview}#steels">{steels} ↗</a></div></aside>
      </section>
      {bladeconfig.render(lang, contact, slug)}
      <section><div class="kn-bar"><h2>{heading2}</h2><a href="{overview}#knives">{esc(t["title"])} ↗</a></div><div class="kn-related">{more}</div></section>
    </main>'''

def entity(lang,file,url):
    i=DETAILS[file]
    t=DATA[lang]
    g=t['groups'][i]
    return {'@type':'Product','@id':url+'#product','url':url,'name':g['name'],
            'image':'https://rollertechnic.hr/images/blade-'+str(i+1)+'.svg',
            'description':g['summary'],'category':t['title'],
            'additionalProperty':[{'@type':'PropertyValue','name':t['range'],'value':g['size']}]}
