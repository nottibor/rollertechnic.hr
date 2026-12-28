"""One safety eyewear catalogue at the established, localised uvex URL.
Frame snapshot: alcom-safety.com/katalog/ (December 2026). Identify frames by
article number, using the manufacturer's uvex RX model names for each code.
The original six occupational models are kept in the standard range.
"""
import json
import re
from pathlib import Path
from bs4 import BeautifulSoup
from resources import underline, CONTACT

FILE = 'uvex-safety-equipment/uvex.html'
LEGACY = {f'uvex-safety-equipment/uvex-{slug}.html' for slug in (
    'safety-glasses','lifestyle-eyewear','ski-goggles','sports-eyewear','store---rijeka-croatia')}
MODELS = json.loads(Path(__file__).with_name('eyewear.json').read_text())
LANGS = 'en hr it de zh fr es pl sr'.split()
# Keep translations together so adding a locale cannot silently fall back to English.
LABELS = {
    'nav': 'Safety glasses|Zaštitne naočale|Occhiali protettivi|Schutzbrillen|防护眼镜|Lunettes de protection|Gafas de seguridad|Okulary ochronne|Заштитне наочаре',
    'title': 'uvex safety glasses|Zaštitne naočale uvex|Occhiali protettivi uvex|uvex Schutzbrillen|uvex 防护眼镜|Lunettes de protection uvex|Gafas de seguridad uvex|Okulary ochronne uvex|Заштитне наочаре uvex',
    'seo': 'Prescription safety glasses & goggles|Zaštitne naočale s dioptrijom i bez nje|Occhiali di protezione graduati e non graduati|Schutzbrillen mit und ohne Sehstärke|有度数及平光安全防护眼镜|Lunettes de sécurité avec ou sans correction|Gafas de protección graduadas y sin graduar|Okulary ochronne z korekcją i bez korekcji|Заштитне наочаре са диоптријом и без ње',
    'browse': 'Browse models|Pregledajte modele|Scopri i modelli|Modelle ansehen|浏览款式|Voir les modèles|Ver modelos|Zobacz modele|Погледајте моделе',
    'catalogue': 'Find a frame|Odaberite okvir|Scegli la montatura|Fassung finden|选择镜框|Choisir une monture|Elija una montura|Wybierz oprawę|Изаберите оквир',
    'all': 'All|Svi|Tutti|Alle|全部|Tous|Todas|Wszystkie|Сви',
    'rx': 'Prescription|S dioptrijom|Graduati|Mit Sehstärke|有度数|Avec correction|Graduadas|Korekcyjne|Са диоптријом',
    'plain': 'Non-prescription|Bez dioptrije|Non graduati|Ohne Sehstärke|平光|Sans correction|Sin graduar|Bez korekcji|Без диоптрије',
    'search': 'Model or article number|Model ili šifra artikla|Modello o codice articolo|Modell oder Artikelnummer|型号或货号|Modèle ou référence|Modelo o referencia|Model lub numer artykułu|Модел или шифра артикла',
    'empty': 'No matching models.|Nema takvih modela.|Nessun modello trovato.|Keine passenden Modelle.|未找到匹配的款式。|Aucun modèle trouvé.|No se encontraron modelos.|Brak pasujących modeli.|Нема таквих модела.',
    'reset': 'Clear filters|Poništite filtre|Azzera filtri|Filter zurücksetzen|清除筛选条件|Effacer les filtres|Borrar filtros|Wyczyść filtry|Поништите филтере',
    'plastic': 'Plastic frame|Plastični okvir|Montatura in plastica|Kunststofffassung|塑料镜框|Monture en plastique|Montura de plástico|Oprawa z tworzywa|Пластични оквир',
    'metal': 'Metal frame|Metalni okvir|Montatura in metallo|Metallfassung|金属镜框|Monture en métal|Montura metálica|Oprawa metalowa|Метални оквир',
    'bio': 'Bio-based frame|Okvir na biološkoj osnovi|Montatura a base biologica|Biobasierte Fassung|生物基镜框|Monture biosourcée|Montura de origen biológico|Oprawa z biotworzywa|Оквир на биолошкој основи',
    'titanium': 'Titanium frame|Titanski okvir|Montatura in titanio|Titanfassung|钛镜框|Monture en titane|Montura de titanio|Oprawa tytanowa|Титанијумски оквир',
    'goggles': 'Safety goggles|Zatvorene naočale|Occhiali a mascherina|Vollsichtbrille|密闭式护目镜|Lunettes-masque|Gafas panorámicas|Gogle ochronne|Затворене наочаре',
    'otg': 'Over-glasses|Preko dioptrijskih naočala|Sovraocchiali|Überbrille|可套戴式|Surlunettes|Sobregafas|Na okulary korekcyjne|Преко диоптријских наочара',
    'seal': 'With seal kit|S brtvenim kompletom|Con kit di tenuta|Mit Dichtungsset|含密封套件|Avec kit d’étanchéité|Con kit de sellado|Z zestawem uszczelniającym|Са комплетом за заптивање',
    'variant': 'Choose a version|Odaberite izvedbu|Scegli la versione|Ausführung wählen|选择规格|Choisir la version|Elija la versión|Wybierz wersję|Изаберите варијанту',
    'size': 'Lens / bridge (mm)|Širina leće / mosta (mm)|Lente / ponte (mm)|Glas / Steg (mm)|镜片宽度 / 鼻梁宽度（毫米）|Verre / pont (mm)|Lente / puente (mm)|Soczewka / mostek (mm)|Ширина сочива / моста (mm)',
    'play': 'Play video|Pokreni video|Riproduci video|Video abspielen|播放视频|Lire la vidéo|Reproducir vídeo|Odtwórz film|Покрени видео',
    'pause': 'Pause video|Pauziraj video|Pausa video|Video pausieren|暂停视频|Mettre en pause|Pausar vídeo|Wstrzymaj film|Паузирај видео',
    'close': 'Close|Zatvori|Chiudi|Schließen|关闭|Fermer|Cerrar|Zamknij|Затвори',
}
INTRO = {
    'en': 'Explore uvex prescription frames, standard safety glasses and goggles for your workplace. Select a model to include it in your quote request.',
    'hr': 'Istražite dioptrijske okvire, zaštitne naočale bez dioptrije i zatvorene modele za rad. Odabrani model možete odmah dodati u upit.',
    'de': 'Entdecken Sie uvex Korrektionsschutzbrillen, Schutzbrillen ohne Sehstärke und Vollsichtbrillen. Wählen Sie ein Modell für Ihre Anfrage.',
    'it': 'Scopri le montature graduate uvex, gli occhiali protettivi non graduati e i modelli a mascherina. Seleziona un modello per richiedere un preventivo.',
    'fr': 'Découvrez les montures uvex avec correction, les lunettes sans correction et les lunettes-masques. Sélectionnez un modèle pour votre demande de devis.',
    'es': 'Explore las monturas graduadas uvex, las gafas de protección sin graduar y las gafas panorámicas. Elija un modelo para solicitar un presupuesto.',
    'pl': 'Poznaj oprawy korekcyjne uvex, okulary ochronne bez korekcji i gogle do pracy. Wybierz model, aby dodać go do zapytania ofertowego.',
    'zh': '浏览 uvex 工作场所用矫正镜框、平光防护眼镜和护目镜。选中款式即可将型号添加至询价单。',
    'sr': 'Погледајте диоптријске оквире, заштитне наочаре без диоптрије и затворене моделе за рад. Изабрани модел можете одмах додати у упит.',
}
NOTE = {
    'en': 'For a group estimate, all you need is the quantity and the work involved. Send optional wearer details or prescriptions only through the safety glasses form. Please keep them out of email.',
    'hr': 'Za okvirnu ponudu za tim dovoljni su količina i vrsta posla. Imena korisnika i nalaze po potrebi pošaljite samo putem obrasca za naočale. Nemojte ih slati e-poštom.',
    'it': 'Per una stima di gruppo bastano quantità e tipo di lavoro. Se necessario, invia i dati personali e le prescrizioni solo tramite il modulo per gli occhiali. Evita di inviarli via email.',
    'de': 'Für ein Gruppenangebot genügen Stückzahl und Tätigkeit. Übermitteln Sie Trägerdaten oder Verordnungen bei Bedarf nur über das Brillenformular. Bitte nicht per E-Mail senden.',
    'fr': 'Pour une estimation de groupe, indiquez la quantité et le type de travail. Si nécessaire, transmettez les données des porteurs et les ordonnances uniquement via le formulaire lunettes. Évitez les envois par e-mail.',
    'es': 'Para una estimación de grupo bastan la cantidad y el tipo de trabajo. Si es necesario, facilita los datos personales y las recetas solo a través del formulario de gafas. Evita enviarlos por correo electrónico.',
    'pl': 'Do wstępnej wyceny grupowej wystarczą liczba par i rodzaj pracy. W razie potrzeby dane użytkowników i recepty przesyłaj wyłącznie przez formularz okularów. Nie wysyłaj ich e-mailem.',
    'zh': '团体估价只需提供数量和工作类型。佩戴者资料和处方为选填信息，请仅通过防护眼镜表单提交，切勿通过电子邮件发送。',
    'sr': 'За оквирну понуду за тим довољни су количина и врста посла. Имена корисника и налазе по потреби пошаљите само путем обрасца за наочаре. Немојте их слати е-поштом.',
}
def labels(lang):
    return {key: line.split('|')[LANGS.index(lang)] for key, line in LABELS.items()}


def navigation(d, lang, file):
    # The resources and engineering pages reuse the translated services shell.
    t = labels(lang)
    for link in d.select(f'.navbar a.nav-link-4[href$="/{FILE}"],footer a[href$="/{FILE}"]'):
        link.string = t['nav']
    if file == 'index.html':
        strip = d.select_one('.cleanup-uvex')
        strip.h2.string = t['title']
        strip.p.string = INTRO[lang]
        strip.a.string = t['browse']


def render(d, lang, edition, version):
    t = labels(lang)
    t.update(standard=t['nav'], standard_goggles=t['goggles'])
    quote = d.select_one('.navbar a[href*="contact-and-quote.html"]').get_text(strip=True)
    contact = edition.url(CONTACT) + '?type=glasses'
    for link in d.find_all('a', href=edition.url(CONTACT)):
        link['href'] = contact
    d.title.string = t['seo'] + ' | uvex · Roller Technic'
    d.select_one('meta[name="description"]')['content'] = INTRO[lang]
    d.select_one('.site-breadcrumb [aria-current]').string = t['nav']
    canonical = d.select_one('link[rel=canonical]')['href']
    cards, items = [], []
    for row in MODELS:
        name = 'uvex ' + row['model']
        kind = row['kind']
        group = 'rx' if row['model'].startswith('RX ') else 'plain'
        variants = row['variants']
        first = variants[0]
        slug = first.get('code') or re.sub('[^a-z0-9]+', '-', row['model'].lower())
        photo = '/images/' + first['image']
        title = t[group] + ' · ' + t[kind]
        items.append({'@type': 'ListItem', 'position': len(items)+1, 'name': name,
                      'url': canonical+'#eye-'+slug, 'image': 'https://rollertechnic.hr'+photo})
        choices = []
        for v in variants:
            code = v.get('code', '')
            label = ' + '.join(x[:4]+'.'+x[4:] for x in code.split('+')) if code else name
            intent = 'uvex-' + (code.replace('+','-') or slug)
            edition.intents[intent] = name + (' · ' + label if code else '')
            detail = t['seal'] if '+' in code else (t['size'] + ' · ' + v['size'] if v.get('size') else '')
            kit = f'<img loading="lazy" alt="" src="/images/{v["kit"]}">' if 'kit' in v else ''
            choices.append(f'''<div class="eye-choice" data-code="{code}">
              <div class="eye-thumb"><img loading="lazy" alt="" src="/images/{v['image']}">{kit}</div>
              <div class="eye-description"><b>{label}</b><small>{detail}</small></div>
              <a class="eye-quote" href="{contact}#for-{intent}" aria-label="{quote} · {name} {label if code else ''}">{quote}<span aria-hidden="true"> ↗</span></a>
            </div>''')
        codes = ' '.join(v.get('code','') for v in variants)
        cards.append(f'''<details class="eye-card" data-group="{group}" data-articles="{codes}" id="eye-{slug}">
          <summary>
            <span class="eye-photo"><img src="{photo}" alt="" width="800" height="370" decoding="async" loading="lazy"></span>
            <span class="eye-caption"><span><strong>{name}</strong><small>{title}</small></span>
              <span aria-hidden="true" class="eye-plus">+</span></span>
          </summary>
          <section class="eye-detail">
            <div class="eye-preview"><img src="{photo}" alt="{name}" loading="lazy"></div>
            <div class="eye-info">
              <p>{title}</p><h3>{name}</h3>
              {('<h4>'+t['variant']+'</h4>') if len(choices)>1 else ''}
              {''.join(choices)}
              <p class="eye-note">{NOTE[lang]}</p>
            </div>
          </section>
        </details>''')
    tabs = ''.join(f'<button type="button" data-eye-filter="{k}" aria-pressed="{str(k=="all").lower()}">{t[k]}</button>' for k in ('all','rx','plain'))
    block = f'''<main class="eyewear">
      <header class="eye-top">
        <div><h1>{underline(t['title'],lang)}</h1>
          <p>{INTRO[lang]}</p>
          <div class="eye-actions"><a class="eye-primary" href="#frames">{t['browse']} <span aria-hidden="true">↓</span></a>
          <a href="{contact}">{quote} <span aria-hidden="true">↗</span></a></div>
        </div>
        <div class="eye-film">
          <video playsinline muted loop preload="none" poster="/images/uvex-100.jpg" width="1280" height="720" aria-label="uvex · 100" src="/videos/uvex-100.mp4" controls></video>
          <button type="button" hidden data-pause="{t['pause']}" data-play="{t['play']}" aria-label="{t['play']}">
            <svg viewBox="0 0 24 24" aria-hidden="true" width="18" height="18" fill="currentColor"><path d="M7 4v16l13-8Z"/></svg>
          </button>
        </div>
      </header>
      <section id="frames" aria-labelledby="eye-heading">
        <h2 id="eye-heading">{t['catalogue']} <span aria-live="polite">{len(cards)}</span></h2>
        <div class="eye-tools" hidden>
          <div class="eye-filters">{tabs}</div>
          <label class="eye-find"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true" width="20" height="20"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>
            <input type="search" autocomplete="off" placeholder="{t['search']}" aria-label="{t['search']}"></label>
        </div>
        <div class="eye-empty" hidden>{t['empty']} <button type="button">{t['reset']}</button></div>
        <div class="eye-grid">{''.join(cards)}</div>
      </section>
      <dialog id="eye-modal" aria-labelledby="eye-detail-name"><button type="button" class="eye-close" aria-label="{t['close']}" autofocus>×</button></dialog>
    </main>'''
    d.select_one('.products-section-main').replace_with(BeautifulSoup(block, 'html.parser').main)
    d.head.append(d.new_tag('link',rel='stylesheet',href='/css/eyewear.css?v='+version('eyewear.css')))
    d.body.append(d.new_tag('script',src='/js/eyewear.js?v='+version('eyewear.js'),attrs={'defer':'','data-cfasync':'false'}))
    sc=d.select_one('script[type="application/ld+json"]')
    obj=json.loads(sc.string)
    for entity in obj['@graph']:
        if entity['@type']=='WebPage':
            entity.update({'@type':'CollectionPage','name':d.title.string,'description':INTRO[lang],
                           'mainEntity':{'@type':'ItemList','numberOfItems':len(items),'itemListElement':items}})
        if entity['@type']=='BreadcrumbList':
            entity['itemListElement'][-1]['name']=t['nav']
    sc.string=json.dumps(obj,ensure_ascii=False,separators=(',',':'))
