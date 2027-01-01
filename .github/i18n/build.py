"""Generate localized Webflow exports after the Webflow preparation step.
Edit the gettext catalogs in .github/i18n with any PO editor. English text is
the lookup key. Keep the original HTML paths and shared media in the site root.
"""

import re, json
import quotes as enquiry
import resources
import consent
import seo
import workshop
import homebody
import families
import technical
import finder
import cores
import seals
import navigation
import eyewear
from hashlib import sha256
from bs4 import BeautifulSoup, Comment, Doctype
from pathlib import Path


def norm(s):
    return " ".join(s.split())


def texts(d):
    for e in d.find_all(string=True):
        if (
            isinstance(e, (Comment, Doctype))
            or e.parent.name in ("style", "script")
            or e.find_parent("h1")
        ):
            continue
        yield e, None, str(e)
    for t in d.find_all(True):
        for attr in ("alt", "aria-label", "title", "placeholder"):
            if t.has_attr(attr):
                yield t, attr, t[attr]
        if t.name == "meta" and t.get("property", t.get("name")) in [
            "description",
            "og:title",
            "twitter:title",
            "og:description",
            "twitter:description",
        ]:
            yield t, "content", t["content"]


def load(source):
    return BeautifulSoup(source, "html5lib")


import gettext, io, polib, shutil
from urllib.parse import urljoin, urlsplit, quote
from html import escape

base = Path(__file__).parent
def version(asset):
    return sha256((base / asset).read_bytes()).hexdigest()[:12]


host = "https://rollertechnic.hr"
names = {"en": "English", "hr": "Hrvatski", "it": "Italiano", "de": "Deutsch", "zh": "简体中文", "fr": "Français", "es": "Español", "pl": "Polski", "sr": "Српски (ћирилица)"}
tags = {k: {"zh": "zh-Hans", "sr": "sr-Cyrl"}.get(k, k) for k in names}
flags = {"en": "🇬🇧", "hr": "🇭🇷", "it": "🇮🇹", "de": "🇩🇪", "zh": "🇨🇳", "fr": "🇫🇷", "es": "🇪🇸", "pl": "🇵🇱", "sr": "🇷🇸"}
prefix = {k: ("" if k == "en" else "/" + k) for k in names}
pages = {
    p.as_posix(): p
    for p in Path(".").rglob("*.html")
    if p.parts[0] not in names and not p.parts[0].startswith(".")
}


def path(lang, file):
    return prefix[lang] + "/" + ("" if file == "index.html" else file)


def local(lang, file, url):
    if not url or url.startswith(("#", "data:", "tel:", "mailto:", "javascript:")):
        return url
    resolved = urljoin(host + "/" + file, url)
    if not resolved.startswith(host + "/"):
        return url
    u = urlsplit(resolved)
    p = u.path.lstrip("/") or "index.html"
    dest = path(lang, p) if p in pages else u.path
    return (
        dest
        + ("?" + u.query if u.query else "")
        + ("#" + u.fragment if u.fragment else "")
    )


def catalog(lang):
    # en.po is a partial editorial catalogue. Unchanged Webflow keys fall back to the source.
    po = polib.pofile(str(base / (lang + ".po")), check_for_duplicates=True)
    if po.untranslated_entries() or po.fuzzy_entries():
        raise ValueError("Incomplete catalog " + lang)
    return gettext.GNUTranslations(io.BytesIO(po.to_binary())).gettext


def translate(d, T, *, rebuild_headings=True):
    for e, attr, s in list(texts(d)):
        key = norm(s)
        if not key or T(key) == key:
            continue
        value = s[: len(s) - len(s.lstrip())] + T(key) + s[len(s.rstrip()) :]
        if attr:
            e[attr] = value
        else:
            e.replace_with(value)
    if not rebuild_headings:
        return
    # Rebuild the words and underline after translation, allowing different word counts.
    for h in d.select("h1:not(.rt-hero-headline),.rt-headline-line"):
        title = T(norm(h.get_text()))
        hero = "rt-headline-line" in h.get("class", [])
        mark = h.select_one(".rt-accent,.rt-mark")
        if mark:
            svg = mark.svg.extract()
            mark.clear()
            mark.extract()
        h.clear()
        if not hero:
            if not mark:
                h.append(title)
            else:
                first, _, last = title.rpartition(" ")
                if first:
                    h.append(first + " ")
                mark.append(last)
                mark.append(svg)
                h.append(mark)
            continue
        words = title.split()
        start = 0 if len(words) == 1 else max(1, len(words) - 2)
        for i, word in enumerate(words):
            if i:
                h.append(" ") if not mark or i <= start else mark.append(" ")
            if mark and i == start:
                h.append(mark)
            outer = d.new_tag("span", attrs={"class": "rt-hover-word"})
            inner = d.new_tag("span", attrs={"class": "rt-hover-word-inner"})
            inner.string = word
            outer.append(inner)
            (mark if mark and i >= start else h).append(outer)
        if mark:
            mark.append(svg)


def chinese_inline_spacing(d):
    # English whitespace can survive at a change of emphasis within a Chinese word.
    # Never join across <br>, product identifiers, measurements or Latin words.
    for bold in d.select('p > strong'):
        if not bold.contents:
            continue
        for before in (True, False):
            left, right = (bold.previous_sibling, bold.contents[0]) if before else (bold.contents[-1], bold.next_sibling)
            if not isinstance(left, str) or not isinstance(right, str):
                continue
            if re.search('[一-鿿]$', left.rstrip()) and re.match('[一-鿿]', right.lstrip()):
                if left != left.rstrip():
                    left.replace_with(left.rstrip())
                if right != right.lstrip():
                    right.replace_with(right.lstrip())
        tail = bold.next_sibling
        if isinstance(tail, str) and tail.strip() == '.' and re.search('[一-鿿]$', bold.get_text()):
            tail.replace_with('。')


def links(d, lang, file, T):
    for tag in d.find_all(True):
        for a in ["href", "src", "poster"]:
            if tag.has_attr(a):
                tag[a] = local(lang, file, tag[a])
        if tag.has_attr("srcset") and "data:" not in tag["srcset"]:
            tag["srcset"] = re.sub(
                r"(^|,\s*)([^\s,]+)",
                lambda m: m[1] + local(lang, file, m[2]),
                tag["srcset"],
            )
        if (
            tag.name == "a"
            and tag.get("href", "").startswith("mailto:info@rollertechnic.hr?")
            and lang != "en"
        ):
            tag["href"] = "mailto:info@rollertechnic.hr?subject=" + quote(
                T("Request a quote")
            )
    for sc in d.select("script.w-json"):
        info = json.loads(sc.string)
        for item in info["items"]:
            if "url" in item:
                item["url"] = local(lang, file, item["url"])
            if "caption" in item:
                item["caption"] = T(item["caption"])
        sc.string = json.dumps(info, ensure_ascii=False)
    for tag in d.select('script[src*="roller-interactive.js"]'):
        script = prefix[lang] + "/js/roller-interactive.js"
        tag["src"] = script + "?v=" + sha256(Path(script.lstrip("/")).read_bytes()).hexdigest()[:12]


def metadata(d, lang, file, T):
    url = host + path(lang, file)
    d.html["lang"] = tags[lang]
    d.select_one('link[rel="canonical"]')["href"] = url
    for k in [*names, "x-default"]:
        d.head.append(
            d.new_tag(
                "link",
                rel="alternate",
                hreflang=tags.get(k, k),
                href=host + path("en" if k == "x-default" else k, file),
            )
        )
    d.head.append(
        d.new_tag(
            "meta",
            property="og:locale",
            content={"en": "en_GB", "hr": "hr_HR", "it": "it_IT", "de": "de_DE", "zh": "zh_CN", "fr": "fr_FR", "es": "es_ES", "pl": "pl_PL", "sr": "sr_RS"}[lang],
        )
    )
    for sc in d.select('script[type="application/ld+json"]'):
        obj = json.loads(sc.string)
        for el in obj.get("@graph", []):
            if el["@type"] == "WebPage":
                el.update(
                    url=url,
                    name=d.title.get_text(),
                    description=d.select_one('meta[name="description"]')["content"],
                    inLanguage=tags[lang],
                )
                el["@id"] = url + "#webpage"
            elif el["@type"] == "BreadcrumbList":
                for entry in el["itemListElement"]:
                    entry["item"] = host + local(lang, file, entry["item"])
                    entry["name"] = T(entry["name"])
        sc.string = json.dumps(obj, ensure_ascii=False).replace("</", "<\\/")


# Run before Webflow and before paint. An explicit URL wins over browser detection.
early = """(()=>{
 const root=document.documentElement, get=k=>{try{return localStorage.getItem(k)}catch{return null}};
 const mode=get('rt-theme');
 if(mode==='light'||mode==='dark')root.dataset.theme=mode;
 root.toggleAttribute('data-night',mode==='dark'||(mode!=='light'&&matchMedia('(prefers-color-scheme: dark)').matches));
 if(location.pathname!=='/' || new URLSearchParams(location.search).get('lang')==='en')return;
 // Browser preferences are suggestions. Redirect only on a saved, explicit choice.
 const choices=[get('rt-lang')];
 const chosen=choices.filter(Boolean).map(x=>x.toLowerCase().split('-')[0]).map(x=>x==='cmn'?'zh':x).find(x=>['en','hr','it','de','zh','fr','es','pl','sr'].includes(x));
 if(chosen&&chosen!=='en')location.replace('/'+chosen+'/'+location.search+location.hash);
})();"""
icons = {
    "language": '<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
    "light": '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
    "dark": '<path d="M20.8 14A9 9 0 0 1 10 3.2 9 9 0 1 0 20.8 14Z"/>',
    "system": '<circle cx="12" cy="12" r="9"/><path fill="currentColor" d="M12 3a9 9 0 0 0 0 18Z"/>',
}


def icon(key):
    return f'<svg class="pref-{key}" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75" aria-hidden="true">{icons[key]}</svg>'


def flag(lang):
    return f'<span class="rt-flag" aria-hidden="true">{flags[lang]}</span>'


def preferences(d, lang, file, T):
    label = escape(T("Language"))
    theme = escape(T("Theme"))
    langs = "".join(
        f'<a href="{path(k,file)}" lang="{tags[k]}" hreflang="{tags[k]}" title="{name}" aria-label="{name}" aria-current="{str(k==lang).lower()}">{flag(k)}<span class="rt-language-name">{name}</span></a>'
        for k, name in names.items()
    )
    auto = {
        "en": "Browser language",
        "hr": "Jezik preglednika",
        "it": "Lingua del browser",
        "de": "Browsersprache",
        "zh": "浏览器语言", "fr": "Langue du navigateur", "es": "Idioma del navegador", "pl": "Język przeglądarki",
        "sr": "Језик прегледача",
    }[lang]
    automatic = {"en":"Automatic","hr":"Automatski","it":"Automatico","de":"Automatisch","zh":"自动","fr":"Automatique","es":"Automático","pl":"Automatyczny", "sr": "Аутоматски"}[lang]
    def choice(mode):
        text = automatic if mode == "system" else escape(T(mode.title()))
        return f'<button type="button" data-mode="{mode}" aria-label="{text}">{icon(mode)}<span class="rt-option-name">{text}</span></button>'
    modes = ["system", "light", "dark"]
    buttons = "".join(choice(m) for m in modes)
    widget = f"""<div class="rt-prefs">
 <details class="rt-languages"><summary title="{label}" aria-label="{label} · {names[lang]}">{flag(lang)}<svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M2 4l4 4 4-4" stroke="currentColor" stroke-width="1.6" fill="none"/></svg></summary>
 <div class="rt-pop rt-language-options"><strong>{label}<span class="rt-active-language" lang="{tags[lang]}">{names[lang]}</span></strong><button type="button" hidden class="rt-auto" aria-label="{auto}" title="{auto}">{icon("language")}<span class="rt-option-name">{auto}</span></button>{langs}</div></details>
 <details class="rt-theme"><summary title="{theme}" aria-label="{theme}">{''.join(icon(m) for m in modes)}</summary>
 <div class="rt-pop rt-theme-options"><strong>{theme}</strong>{buttons}</div></details></div>"""
    gallery = d.select_one(".gallery8_component")
    if gallery:
        gallery["data-labels"] = json.dumps(
            [
                T(x)
                for x in [
                    "Previous image",
                    "Next image",
                    "Close gallery",
                    "Image",
                    "of",
                ]
            ],
            ensure_ascii=False,
        )
    d.select_one(".w-nav-button")["aria-label"] = {
        "en": "Menu",
        "hr": "Izbornik",
        "it": "Menu",
        "de": "Menü",
        "zh": "菜单", "fr":"Menu", "es":"Menú", "pl":"Menu",
        "sr": "Мени",
    }[lang]
    d.select_one(".w-nav-brand")["aria-label"] = T("Roller Technic home")
    d.select_one(".nav-button-wrapper-4").insert(
        0, BeautifulSoup(widget, "html.parser").div
    )
    script = d.new_tag("script", attrs={"data-cfasync": "false"})
    script.string = early
    d.head.meta.insert_after(script)
    d.head.append(
        d.new_tag("link", rel="stylesheet", href="/css/site-preferences.css?v=" + version("theme.css"))
    )
    d.head.append(
        d.new_tag(
            "script",
            src="/js/preferences.js?v=" + version("preferences.js"),
            attrs={"defer": "", "data-cfasync": "false"},
        )
    )


def footer_settings(d, script_url):
    settings = d.select_one("button#rt-settings")
    settings.clear()
    settings["class"] = ["uui-footer04_link"]
    emoji = d.new_tag("span", attrs={"aria-hidden": "true"})
    emoji.string = "🍪"
    settings.append(emoji)
    settings.append(settings["aria-label"])
    d.select_one(".uui-footer04_legal-list .uui-footer04_legal-link").insert_after(settings)
    d.select_one('script[src="/js/rt-consent.js"]')["src"] = script_url


def explorer(source, lang, T):
    # Translate only human-readable strings. Leave SVG IDs, selectors and data keys intact.
    def repl(m):
        s = m[1]
        if not re.match("[A-Z]", s) or s == "Enter":
            return m[0]
        return json.dumps(
            T(s.strip()) + (" " if s.endswith(" ") else ""), ensure_ascii=False
        )

    source = re.sub(r"'([^'\n]+)'", repl, source)
    source = source.replace(
        "`Assemble ${product} `",
        "(product==='roller'?"
        + json.dumps(T("Assemble roller") + " ")
        + ":"
        + json.dumps(T("Assemble sleeve") + " ")
        + ")",
    )
    out = Path(prefix[lang].lstrip("/")) / "js/roller-interactive.js"
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(source)


def build():
    enquiry.publish_logo()
    for asset in ("about.css", "technical.css", "technical.js", "finder.css", "finder.js", "families.css", "bladeconfig.css", "bladeconfig.js", "knives.css", "eye-form.css", "eye-form.js", "cores.css", "seals.css", "navigation.css", "eyewear.css", "eyewear.js", "reference.css", "reference.js", "motion.css", "motion.js", "homebody.css", "workshop.js", "workshop.css", "quotes.css", "quotes.js", "resources.css", "spec.css", "spec.js", *resources.et.ASSETS):
        shutil.copyfile(base / asset, asset.split(".")[-1] + "/" + resources.et.public_asset(asset))
    shutil.copyfile(base / "theme.css", "css/site-preferences.css")
    shutil.copyfile(base / "preferences.js", "js/preferences.js")
    original = Path("js/roller-interactive.js").read_text()
    catalogs = {lang: catalog(lang) for lang in names}
    for lang, T in catalogs.items():
        explorer(original, lang, T)
    editions = {lang: resources.Resources(lang, prefix, tags, version, catalogs[lang]) for lang in names}
    script_url = consent.publish(set(pages) | set(editions["en"].pages), names)
    urls = []
    # Home is translated before the range overview. Store the finished Webflow
    # lightbox markup with its localized captions, controls and absolute URLs.
    galleries = {}
    for file, page in sorted(pages.items()):
        # Keep the old exports in Git. The hosting step redirects those pages.
        if file in eyewear.LEGACY:
            continue
        source = page.read_text()
        if page.stem == "sleeve-coverings":
            source = source.replace(
                "<strong>Colour</strong>Black<strong>Rubber-coated roller",
                "<strong>Colour: </strong>Black<br><br><strong>Rubber-coated roller",
            )
            source = source.replace(
                "sleeve assembly</strong>Max 6", "sleeve assembly </strong>Max 6"
            )
        for lang, T in catalogs.items():
            d = load(source)
            workshop.local_menu(d)
            # The shared footer now carries the contact details.
            for legacy in d.select("body > .sticky-button.email-button, body > .sticky-button.phone-button"):
                legacy.decompose()
            translate(d, T, rebuild_headings=lang != "en")
            if lang == 'zh' and page.parent.name == 'industries':
                chinese_inline_spacing(d)
            footer_settings(d, script_url)
            consent.label(d, lang, page.stem == "privacy-policy")
            if page.stem == "food-industry":
                # The export split "Resistant" between a bold and a plain text node.
                for tag in d.find_all(string=T("- Resistan")):
                    if tag.next_sibling is None and tag.parent.name == "strong":
                        tail = tag.parent.next_sibling
                        if isinstance(tail, str) and tail.strip() == T("t up to 95 °C").strip():
                            tag.replace_with(str(tag).rstrip())
                            tail.replace_with(" " + tail.lstrip())
            if page.stem == "privacy-policy":
                note = d.new_tag("p")
                note.string = {
                    "fr": "Votre navigateur mémorise vos choix de langue et de thème (rt-lang et rt-theme). Modifiez-les dans l’en-tête ou effacez les données du site dans votre navigateur.",
                    "es": "Su navegador guarda sus preferencias de idioma y tema (rt-lang y rt-theme). Puede cambiarlas en la cabecera o borrar los datos del sitio en el navegador.",
                    "pl": "Przeglądarka zapisuje wybrany język i motyw (rt-lang i rt-theme). Możesz je zmienić w nagłówku lub usunąć w ustawieniach danych witryny.",
                    "zh": "当您选择语言或主题时，浏览器会在本地保存这些偏好设置（rt-lang 和 rt-theme）。您可以在页眉中更改设置，也可以在浏览器的网站数据中将其清除。",
                    "en": "When you choose a language or theme, your browser stores that preference locally (rt-lang and rt-theme). You can change it in the header or clear it in your browser’s site data.",
                    "hr": "Kada odaberete jezik ili temu, preglednik lokalno sprema vaš odabir (rt-lang i rt-theme). Odabir možete promijeniti u zaglavlju ili izbrisati u postavkama podataka web-mjesta u pregledniku.",
                    "de": "Wenn Sie eine Sprache oder ein Erscheinungsbild wählen, speichert Ihr Browser diese Einstellung lokal (rt-lang und rt-theme). Sie können sie in der Kopfzeile ändern oder über die Websitedaten Ihres Browsers löschen.",
                    "it": "Quando scegli la lingua o il tema, il browser salva la preferenza in locale (rt-lang e rt-theme). Puoi modificarla in alto nella pagina o cancellare i dati del sito nel browser.",
                    "sr": "Када изаберете језик или тему, прегледач локално чува ваш избор (rt-lang и rt-theme). Избор можете променити у заглављу или избрисати у подешавањима података сајта у прегледачу.",
                }[lang]
                note.string += " " + {
                    "en":"If you transfer a roller specification, your browser keeps the values in this tab until the form reads them. The form accepts them for five minutes. They are sent to us only when you submit the enquiry.",
                    "hr":"Pri prijenosu specifikacije valjka preglednik čuva vrijednosti u ovoj kartici dok ih obrazac ne preuzme. Obrazac ih prihvaća pet minuta. Šalju nam se tek kada pošaljete upit.",
                    "de":"Beim Übertragen einer Walzenspezifikation speichert der Browser die Werte in diesem Tab, bis das Formular sie übernimmt. Es akzeptiert die Daten fünf Minuten lang. Wir erhalten sie erst beim Absenden Ihrer Anfrage.",
                    "it":"Se trasferisci una scheda tecnica, il browser conserva i dati nella scheda aperta fino alla lettura da parte del modulo, che li accetta per cinque minuti. Li riceviamo solo quando invii la richiesta.",
                    "zh":"转入辊筒规格时，浏览器会在当前标签页中暂存数据，直至表单读取。表单只接受五分钟内转入的数据。仅当您提交询价时，我们才会收到这些信息。",
                    "fr":"Si vous transférez une fiche, le navigateur conserve les données dans cet onglet jusqu’à leur lecture par le formulaire, qui les accepte pendant cinq minutes. Nous les recevons uniquement à l’envoi de la demande.",
                    "es":"Si transfiere una ficha técnica, el navegador conserva los datos en esta pestaña hasta que el formulario los lee. El formulario los acepta durante cinco minutos. Solo los recibimos cuando envía su solicitud.",
                    "pl":"Podczas przenoszenia specyfikacji przeglądarka przechowuje dane w tej karcie do czasu ich odczytania przez formularz. Formularz przyjmuje dane przez pięć minut. Otrzymujemy je dopiero po wysłaniu zapytania.",
                    "sr": "При преносу спецификације ваљка прегледач чува вредности у овој картици док их образац не преузме. Образац их прихвата пет минута. Шаљу нам се тек када пошаљете упит."
                }[lang]
                note.string += " " + {
                    "en":"Other tool summaries use the same transfer. Spreadsheets are read locally. New passports are saved in the customer portal after sign-in. Portal QR codes link to a record that requires authorised access. Older encrypted copies remain on your device until removed and are never imported automatically.",
                    "hr":"Sažeci ostalih alata prenose se jednako. Tablice se čitaju lokalno. Nove putovnice spremate na portalu za kupce nakon prijave. QR kod vodi do zapisa za koji je potreban odobren pristup. Stare šifrirane kopije ostaju na uređaju dok ih ne uklonite i ne uvoze se automatski.",
                    "de":"Für weitere Tool-Ergebnisse gilt dasselbe. Tabellen werden lokal gelesen. Neue Walzenpässe speichern Sie nach der Anmeldung im Kundenportal. Ein QR-Code aus dem Portal führt zum zugriffsgeschützten Datensatz. Ältere verschlüsselte Kopien bleiben bis zum Löschen auf Ihrem Gerät und werden nicht automatisch importiert.",
                    "it":"Lo stesso vale per gli altri riepiloghi. I fogli sono letti localmente. I nuovi passaporti sono salvati nel portale clienti dopo l’accesso. Per aprire la scheda tramite codice QR occorre essere autorizzati. Le vecchie copie cifrate restano sul dispositivo fino alla rimozione e non vengono importate automaticamente.",
                    "zh":"其他工具摘要以相同方式传输。表格在本地读取。登录客户门户后才能保存新档案。通过门户二维码查看档案需要访问权限。旧版加密副本会保留在设备上，直至删除，不会自动导入。",
                    "fr":"Il en va de même pour les autres résumés. Les feuilles sont lues localement. Les nouveaux passeports sont enregistrés dans l’espace client après connexion. Le code QR du portail mène à une fiche dont l’accès nécessite une autorisation. Les anciennes copies chiffrées restent sur votre appareil jusqu’à leur suppression, sans importation automatique.",
                    "es":"Los demás resúmenes se transfieren igual. Las hojas se leen localmente. Los nuevos pasaportes se guardan en el portal de clientes tras iniciar sesión. El código QR del portal conduce a una ficha de acceso restringido. Las copias cifradas anteriores se conservan en el dispositivo hasta que se eliminen y no se importan automáticamente.",
                    "pl":"Tak samo przekazywane są inne podsumowania. Arkusze są odczytywane lokalnie. Nowe karty zapisuje się w portalu klienta po zalogowaniu. Kod QR prowadzi do karty wymagającej uprawnień. Starsze zaszyfrowane kopie pozostają na urządzeniu do czasu usunięcia i nie są importowane automatycznie.",
                    "sr": "Сажеци осталих алата преносе се једнако. Табеле се читају локално. Нове пасоше чувате на порталу за клијенте након пријаве. QR код води до записа за који је потребан одобрен приступ. Старе шифроване копије остају на уређају док их не уклоните и не увозе се аутоматски."
                }[lang]
                d.find(
                    string=lambda x: x
                    and "rt_analytics_v1" in x
                    and x.parent.name == "p"
                ).parent.insert_after(note)
            if lang == "en":
                resources.proofread(d, file)
            links(d, lang, file, T)
            metadata(d, lang, file, T)
            if file == "index.html" and lang == "en":
                d.head.append(d.new_tag("meta", attrs={"name": "msvalidate.01", "content": "7BB38B990B0FC0AC40A94B3CDF59EE4F"}))
            preferences(d, lang, file, T)
            dest = page if lang == "en" else Path(lang) / page
            dest.parent.mkdir(exist_ok=True, parents=True)
            assert (
                len(d.select("html")) == 1
                and len(d.select(".rt-prefs")) == 1
                and len(d.select("link[hreflang]")) == len(names) + 1
            ), file
            assert d.html["lang"] == tags[lang] and d.title.string and d.h1, file
            if page.stem == "contact-and-quote":
                enquiry.render(d, lang, host + path(lang, file),
                               path(lang, "privacy-and-terms/privacy-policy.html"), version)
            if page.stem == "privacy-policy":
                enquiry.notice(d, lang)
            editions[lang].augment(d, file)
            families.navigation(d, lang, prefix[lang]+"/")
            eyewear.navigation(d, lang, file)
            navigation.style(d, version)
            if file == eyewear.FILE:
                eyewear.render(d, lang, editions[lang], version)
            editions[lang].quote_links(d, file)
            if page.stem == "new-cores-service":
                cores.render(d, lang, path(lang, file), version)
            if file == "services/rubber-seals.html":
                seals.render(d, lang, editions[lang], version)
            if file == "index.html":
                hero=d.select_one('.header-section-s')
                hero['data-rt-hero']=''
                hero.select_one('.header-wrapper-small').append(d.new_tag('img',attrs={
                    'class':'rt-hero-rollers','src':'/images/rt-hero-rollers.webp',
                    'alt':'','width':1481,'height':538,'fetchpriority':'high','decoding':'async'
                }))
                d.head.append(d.new_tag("link",rel="stylesheet",href="/css/motion.css?v="+version("motion.css")))
                d.body.append(d.new_tag("script",src="/js/motion.js?v="+version("motion.js"),attrs={"defer":"","data-cfasync":"false"}))
                galleries[lang] = d.select_one(".section_gallery8").extract()
                homebody.apply(d, lang)
                d.head.append(d.new_tag("link",rel="stylesheet",href="/css/homebody.css?v="+version("homebody.css")))
            if file in ("index.html","services/services.html") or file.startswith("industries/"):
                families.apply(d, lang, file)
                d.head.append(d.new_tag("link",rel="stylesheet",href="/css/families.css?v="+version("families.css")))
            if file == resources.PRODUCTS:
                gallery = galleries.pop(lang)
                gallery.h2["id"] = "rt-gallery-title"
                gallery["aria-labelledby"] = gallery.h2["id"]
                # Generated guides replace the entire range, including this script.
                gallery.append(d.new_tag("script", src="/js/motion.js?v="+version("motion.js"),
                                         attrs={"defer": "", "data-cfasync": "false"}))
                d.select_one(".products-section-main .nav-footer").insert_before(gallery)
            technical.apply(d, editions[lang], file)
            # Remove the unused, hidden Webflow template logo.
            for logo in d.select('img.uui-logo_image[src="/images/untitled-ui-logo.png"]'):
                logo.decompose()
            # Webflow reuses the same clip ID for every card arrow.
            for i, clip in enumerate(d.select('svg [id="clip0_165_174"]'), 1):
                clip["id"] = f"rt-clip-{i}"
                for g in clip.find_parent("svg").select('[clip-path="url(#clip0_165_174)"]'):
                    g["clip-path"] = f"url(#rt-clip-{i})"
            seo.publish(d, file, T)
            dest.write_text(str(d))
            urls.append(host + path(lang, file))
    for edition in editions.values():
        urls.extend(edition.publish())
    resources.legacy()
    finder.publish(urls, version)
    workshop.publish(prefix)
    assert len(urls) == len(set(urls))
    Path("sitemap.xml").write_text(
        '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        + "".join("<url><loc>" + u + "</loc></url>\n" for u in urls)
        + "</urlset>\n"
    )
    print("Generated", len(urls), "localized pages")


if __name__ == "__main__":
    build()
