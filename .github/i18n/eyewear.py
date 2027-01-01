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
    'regular': 'Standard glasses|Standardne naočale|Occhiali standard|Standardbrillen|标准款眼镜|Lunettes standard|Gafas estándar|Okulary standardowe|Стандардне наочаре',
    'remove': 'Remove|Ukloni|Rimuovi|Entfernen|移除|Retirer|Quitar|Usuń|Уклони',
    'compare': 'Compare|Usporedi|Confronta|Vergleichen|对比|Comparer|Comparar|Porównaj|Упореди',
    'comparison': 'Frame comparison|Usporedba okvira|Confronto tra montature|Fassungsvergleich|镜框对比|Comparatif des montures|Comparación de monturas|Porównanie opraw|Поређење оквира',
    'pick': 'Choose a second frame|Odaberite drugi okvir|Scegli una seconda montatura|Zweite Fassung wählen|请选择第二款镜框|Choisir une deuxième monture|Elija una segunda montura|Wybierz drugą oprawę|Изаберите други оквир',
    'clear': 'Clear selection|Poništi odabir|Annulla selezione|Auswahl aufheben|清空选择|Effacer la sélection|Borrar selección|Wyczyść wybór|Поништи избор',
    'material': 'Frame type|Vrsta okvira|Tipo di montatura|Fassungsart|镜框类型|Type de monture|Tipo de montura|Rodzaj oprawy|Врста оквира',
    'kinds': 'All frame types|Sve vrste okvira|Tutti i tipi di montatura|Alle Fassungsarten|全部镜框类型|Tous les types de montures|Todos los tipos de montura|Wszystkie rodzaje opraw|Све врсте оквира',
    'team': 'Quotes for teams|Ponuda za tvrtke|Preventivi per aziende|Angebote für Firmen|企业询价|Devis pour les entreprises|Presupuestos para empresas|Oferta dla firm|Понуда за предузећа',
    'back': 'Back to models|Natrag na modele|Torna ai modelli|Zurück zu den Modellen|返回款式列表|Retour aux modèles|Volver a los modelos|Wróć do modeli|Назад на моделе',
    'more': 'Show more|Prikaži više|Mostra altro|Mehr anzeigen|显示更多|Afficher plus|Mostrar más|Pokaż więcej|Прикажи још',
    'zoom': 'Enlarge image|Povećaj sliku|Ingrandisci immagine|Bild vergrößern|放大图片|Agrandir l’image|Ampliar imagen|Powiększ zdjęcie|Увећај слику',
    'prev': 'Previous model|Prethodni model|Modello precedente|Vorheriges Modell|上一款|Modèle précédent|Modelo anterior|Poprzedni model|Претходни модел',
    'next': 'Next model|Sljedeći model|Modello successivo|Nächstes Modell|下一款|Modèle suivant|Modelo siguiente|Następny model|Следећи модел',
    'view': 'View model|Pogledaj model|Vedi modello|Modell ansehen|查看款式|Voir le modèle|Ver modelo|Zobacz model|Погледај модел',
    'features': 'Featured models|Izdvojeni modeli|Modelli in evidenza|Ausgewählte Modelle|精选款式|Modèles à la une|Modelos destacados|Polecane modele|Издвојени модели',
    'lead': 'With or without a prescription. Compare frames and request a quote for yourself or your whole team.|S dioptrijom ili bez nje. Usporedite okvire i zatražite ponudu za sebe ili cijeli tim.|Graduati o non graduati. Confronta le montature e chiedi un preventivo per te o per tutta la squadra.|Mit oder ohne Sehstärke. Vergleichen Sie Fassungen und fordern Sie ein Angebot für sich oder Ihr gesamtes Team an.|可选有度数或平光镜片。对比不同镜框，为您自己或整个团队询价。|Avec ou sans correction. Comparez les montures et demandez un devis pour vous ou pour toute votre équipe.|Graduadas o sin graduar. Compare las monturas y solicite un presupuesto para usted o para todo su equipo.|Z korekcją lub bez. Porównaj oprawy i poproś o ofertę dla siebie lub całego zespołu.|Са диоптријом или без ње. Упоредите оквире и затражите понуду за себе или цео тим.',
    'nav': 'Safety glasses|Zaštitne naočale|Occhiali protettivi|Schutzbrillen|防护眼镜|Lunettes de protection|Gafas de seguridad|Okulary ochronne|Заштитне наочаре',
    'title': 'uvex safety glasses|Zaštitne naočale uvex|Occhiali protettivi uvex|uvex Schutzbrillen|uvex 防护眼镜|Lunettes de protection uvex|Gafas de seguridad uvex|Okulary ochronne uvex|Заштитне наочаре uvex',
    'seo': 'Prescription safety glasses and goggles|Zaštitne naočale s dioptrijom i bez nje|Occhiali protettivi graduati e non graduati|Schutzbrillen mit und ohne Sehstärke|有度数和平光防护眼镜|Lunettes de protection avec ou sans correction|Gafas de seguridad graduadas y sin graduar|Okulary ochronne z korekcją i bez korekcji|Заштитне наочаре са диоптријом и без ње',
    'browse': 'Browse models|Pregledajte modele|Scopri i modelli|Modelle ansehen|浏览款式|Voir les modèles|Ver modelos|Zobacz modele|Погледајте моделе',
    'catalogue': 'Find a frame|Odaberite okvir|Scegli la montatura|Fassung finden|选择镜框|Choisir une monture|Elija una montura|Wybierz oprawę|Изаберите оквир',
    'all': 'All|Svi|Tutti|Alle|全部|Tous|Todas|Wszystkie|Сви',
    'rx': 'Prescription|S dioptrijom|Graduati|Mit Sehstärke|有度数|Avec correction|Graduadas|Korekcyjne|Са диоптријом',
    'plain': 'Non-prescription|Bez dioptrije|Non graduati|Ohne Sehstärke|平光|Sans correction|Sin graduar|Bez korekcji|Без диоптрије',
    'search': 'Model or article number|Model ili šifra artikla|Modello o codice articolo|Modell oder Artikelnummer|型号或货号|Modèle ou référence|Modelo o referencia|Model lub numer artykułu|Модел или шифра артикла',
    'empty': 'No matching models.|Nijedan model ne odgovara pretrazi.|Nessun modello trovato.|Keine passenden Modelle.|未找到匹配的款式。|Aucun modèle trouvé.|No se encontraron modelos.|Brak pasujących modeli.|Ниједан модел не одговара претрази.',
    'reset': 'Clear filters|Poništite filtre|Azzera filtri|Filter zurücksetzen|清除筛选条件|Effacer les filtres|Borrar filtros|Wyczyść filtry|Поништите филтере',
    'plastic': 'Plastic frame|Plastični okvir|Montatura in plastica|Kunststofffassung|塑料镜框|Monture en plastique|Montura de plástico|Oprawa z tworzywa|Пластични оквир',
    'metal': 'Metal frame|Metalni okvir|Montatura in metallo|Metallfassung|金属镜框|Monture en métal|Montura metálica|Oprawa metalowa|Метални оквир',
    'bio': 'Bio-based frame|Okvir na biološkoj osnovi|Montatura a base biologica|Biobasierte Fassung|生物基镜框|Monture biosourcée|Montura de origen biológico|Oprawa z biotworzywa|Оквир на биолошкој основи',
    'titanium': 'Titanium frame|Titanski okvir|Montatura in titanio|Titanfassung|钛镜框|Monture en titane|Montura de titanio|Oprawa tytanowa|Титанијумски оквир',
    'goggles': 'Safety goggles|Zatvorene naočale|Occhiali a mascherina|Vollsichtbrille|密闭式护目镜|Lunettes-masques|Gafas panorámicas|Gogle ochronne|Затворене наочаре',
    'otg': 'Over-glasses|Preko dioptrijskih naočala|Sovraocchiali|Überbrille|可套戴式防护眼镜|Surlunettes|Sobregafas|Na okulary korekcyjne|Преко диоптријских наочара',
    'seal': 'With seal kit|S brtvenim kompletom|Con kit di tenuta|Mit Dichtungsset|含密封套件|Avec kit d’étanchéité|Con kit de sellado|Z zestawem uszczelniającym|Са комплетом за заптивање',
    'variant': 'Choose a version|Odaberite izvedbu|Scegli la versione|Ausführung wählen|选择规格|Choisir la version|Elija la versión|Wybierz wersję|Изаберите варијанту',
    'size': 'Lens width / bridge width (mm)|Širina leće / mosta (mm)|Larghezza lente / ponte (mm)|Glasbreite / Stegbreite (mm)|镜片宽度 / 鼻梁宽度（毫米）|Largeur du verre / du pont (mm)|Ancho de lente / puente (mm)|Szerokość soczewki / mostka (mm)|Ширина сочива / моста (mm)',
    'play': 'Play video|Pokreni video|Riproduci video|Video abspielen|播放视频|Lire la vidéo|Reproducir vídeo|Odtwórz film|Покрени видео',
    'pause': 'Pause video|Pauziraj video|Pausa video|Video pausieren|暂停视频|Mettre en pause|Pausar vídeo|Wstrzymaj film|Паузирај видео',
    'close': 'Close|Zatvori|Chiudi|Schließen|关闭|Fermer|Cerrar|Zamknij|Затвори',
}
INTRO = {
    'en': 'Explore uvex frames for prescription lenses, standard safety glasses and goggles for your workplace. Select a model to include it in your quote request.',
    'hr': 'Pogledajte uvex okvire za dioptrijske leće, zaštitne naočale bez dioptrije i zatvorene zaštitne naočale. Odabrani model možete odmah dodati u upit.',
    'de': 'Entdecken Sie uvex Korrektionsschutzbrillen, Schutzbrillen ohne Sehstärke und Vollsichtbrillen. Wählen Sie ein Modell für Ihre Anfrage.',
    'it': 'Scopri le montature uvex per lenti graduate, gli occhiali protettivi non graduati e i modelli a mascherina. Seleziona un modello per richiedere un preventivo.',
    'fr': 'Découvrez les montures uvex pour verres correcteurs, les lunettes de protection sans correction et les lunettes-masques. Sélectionnez un modèle pour votre demande de devis.',
    'es': 'Descubra las monturas uvex para lentes graduadas, las gafas de seguridad sin graduar y las gafas panorámicas. Elija un modelo para solicitar un presupuesto.',
    'pl': 'Poznaj oprawy uvex do soczewek korekcyjnych, okulary ochronne bez korekcji i gogle do pracy. Wybierz model, aby dodać go do zapytania ofertowego.',
    'zh': '浏览 uvex 可配矫正镜片的镜框、平光防护眼镜和护目镜。选中款式即可将型号添加至询价单。',
    'sr': 'Погледајте uvex оквире за диоптријска сочива, заштитне наочаре без диоптрије и затворене заштитне наочаре. Изабрани модел можете одмах додати у упит.',
}
NOTE = {
    'en': 'For a group estimate, tell us how many pairs you need and what work they’re for. If you choose to share wearer details or prescriptions, use only the safety glasses form. Do not send these details by email.',
    'hr': 'Za okvirnu ponudu za više zaposlenika navedite samo broj pari naočala i vrstu posla. Imena korisnika i nalaze po potrebi pošaljite samo putem obrasca za naočale. Nemojte ih slati e-poštom.',
    'it': 'Per un preventivo indicativo per più persone bastano il numero di paia e il tipo di lavoro. Se necessario, invia i dati personali e le prescrizioni solo tramite il modulo per gli occhiali. Non inviarli via e-mail.',
    'de': 'Für eine erste Kostenschätzung für mehrere Personen genügen Stückzahl und Art der Tätigkeit. Übermitteln Sie Trägerdaten oder Verordnungen bei Bedarf nur über das Brillenformular. Bitte nicht per E-Mail senden.',
    'fr': 'Pour une estimation portant sur plusieurs personnes, précisez simplement le nombre de paires et le type de travail. Si nécessaire, transmettez les données des porteurs et les ordonnances uniquement via le formulaire dédié aux lunettes de protection. Ne les envoyez pas par e-mail.',
    'es': 'Para un presupuesto orientativo para varias personas, basta con indicar el número de pares y el tipo de trabajo. Si es necesario, facilite los datos de los usuarios y las prescripciones únicamente a través del formulario de gafas de seguridad. No los envíe por correo electrónico.',
    'pl': 'Do wstępnej wyceny grupowej wystarczą liczba par i rodzaj pracy. W razie potrzeby dane użytkowników i recepty przesyłaj wyłącznie przez formularz dotyczący okularów ochronnych. Nie wysyłaj ich e-mailem.',
    'zh': '团体估价只需提供数量和工作类型。佩戴者资料和处方为选填信息，请仅通过防护眼镜表单提交，切勿通过电子邮件发送。',
    'sr': 'За оквирну понуду за више запослених наведите само број пари наочара и врсту посла. Имена корисника и налазе по потреби пошаљите само путем обрасца за наочаре. Немојте их слати е-поштом.',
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
        sizes = {v['code']: v['size'] for v in variants if v.get('size')}
        for v in variants:
            code = v.get('code', '')
            label = ' + '.join(x[:4]+'.'+x[4:] for x in code.split('+')) if code else name
            intent = 'uvex-' + (code.replace('+','-') or slug)
            edition.intents[intent] = name + (' · ' + label if code else '')
            # A seal kit is sold with the base article. Use only its documented size.
            size = sizes.get(code.split('+')[0], '')
            detail = ' · '.join(filter(None, (t['seal'] if '+' in code else '',
                                              t['size']+' · '+size if size else '')))
            kit = f'<img loading="lazy" alt="" src="/images/{v["kit"]}">' if 'kit' in v else ''
            choices.append(f'''<div class="eye-choice" data-code="{code}" data-size="{size}">
              <div class="eye-thumb"><img loading="lazy" alt="" src="/images/{v['image']}">{kit}</div>
              <div class="eye-description"><b>{label}</b><small>{detail}</small></div>
              <a class="eye-quote" href="{contact}#for-{intent}" aria-label="{quote} · {name} {label if code else ''}">{quote}<span aria-hidden="true"> ↗</span></a>
            </div>''')
        codes = ' '.join(v.get('code','') for v in variants)
        badge = f'<span class="eye-count" title="{t["variant"]}">× {len(choices)}</span>' if len(choices)>1 else ''
        category = 'goggles' if kind=='standard_goggles' else kind
        cards.append(f'''<div class="eye-item">
          <details class="eye-card" data-kind="{category}" data-group="{group}" data-articles="{codes}" id="eye-{slug}">
            <summary>
              <span class="eye-photo">{badge}<img src="{photo}" alt="" width="800" height="370" decoding="async" loading="lazy"></span>
              <span class="eye-caption"><span><strong>{name}</strong><small>{title}</small></span>
                <span aria-hidden="true" class="eye-plus">+</span></span>
            </summary>
            <section class="eye-detail">
              <div class="eye-preview"><img src="{photo}" alt="{name}" loading="lazy" width="800" height="370"></div>
              <div class="eye-info">
                <p>{title}</p><h3>{name}</h3>
                {('<h4>'+t['variant']+'</h4>') if len(choices)>1 else ''}
                {''.join(choices)}
                <p class="eye-note">{NOTE[lang]}</p>
              </div>
            </section>
          </details>
          <button type="button" class="eye-compare-add" aria-label="{t['compare']} · {name}" aria-pressed="false" hidden>
            <span aria-hidden="true"></span>{t['compare']}
          </button>
        </div>''')
    tabs = ''.join(f'<button type="button" data-eye-filter="{k}" aria-pressed="{str(k=="all").lower()}">{t[k]}</button>' for k in ('all','rx','plain'))
    options = ''.join(f'<option value="{k}">{t["regular" if k=="standard" else k]}</option>' for k in
                      ('plastic','metal','bio','titanium','goggles','otg','standard'))
    featured = [next(r for r in MODELS if r['model'] == key)
                for key in ('RX sp 5510', 'RX ti 5905', 'RX cf 9501', 'RX cd 5521 planet')]
    stage = featured[0]
    feature_ids = ' '.join('eye-'+r['variants'][0]['code'] for r in featured)
    feature_id = feature_ids.split()[0]
    frame = 'uvex '+stage['model']
    left = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 12H4m7-7-7 7 7 7"/></svg>'
    close = f'<button type="button" class="eye-close" aria-label="{t["close"]}" autofocus>×</button>'
    block = f'''<main class="eyewear">
      <header class="eye-top">
        <div class="eye-copy">
          <h1>{underline(t['title'],lang)}</h1>
          <p>{t['lead']}</p>
          <div class="eye-actions"><a class="eye-primary" href="#frames">{t['browse']} <span aria-hidden="true">↓</span></a>
          <a href="{contact}">{t['team']} <span aria-hidden="true">↗</span></a></div>
        </div>
        <section class="eye-studio" aria-label="{t['features']}" data-frames="{feature_ids}">
          <div class="eye-index" aria-hidden="true">{t['features']}<span hidden><b>01</b> / {len(featured):02d}</span></div>
          <div class="eye-orbit" aria-hidden="true"></div>
          <a class="eye-display" href="#{feature_id}" aria-label="{t['view']} · {frame}" data-view="{t['view']}">
            <img src="/images/{stage['variants'][0]['image']}" alt="{frame}" fetchpriority="high" width="800" height="370">
          </a>
          <div class="eye-steps">
            <button type="button" aria-label="{t['prev']}" hidden>{left}</button>
            <a href="#{feature_id}" aria-live="polite" aria-atomic="true"><span>{frame}</span> <svg aria-hidden="true" width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 16 16 4M5 4h11v11"/></svg></a>
            <button type="button" aria-label="{t['next']}" hidden>{left}</button>
          </div>
        </section>
      </header>
      <section id="frames" aria-labelledby="eye-heading">
        <h2 id="eye-heading">{t['catalogue']} <span aria-live="polite" aria-atomic="true">{len(cards)}</span></h2>
        <div class="eye-tools" hidden>
          <div class="eye-filters">{tabs}</div>
          <label class="eye-kind"><select class="eye-type" aria-label="{t['material']}"><option value="">{t['kinds']}</option>{options}</select>
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 6l5 5 5-5" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>
          </label>
          <label class="eye-find"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true" width="20" height="20"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>
            <input type="search" autocomplete="off" placeholder="{t['search']}" aria-label="{t['search']}"></label>
        </div>
        <div class="eye-empty" hidden>{t['empty']} <button type="button">{t['reset']}</button></div>
        <div class="eye-grid" id="eye-grid">{''.join(cards)}</div>
        <button hidden type="button" class="eye-more" aria-controls="eye-grid">{t['more']} <span></span> <i aria-hidden="true">↓</i></button>
        <div class="eye-tray" hidden>
          <div class="eye-picks" data-remove="{t['remove']}"></div>
          <span role="status">{t['pick']}</span>
          <button class="eye-compare-open" aria-haspopup="dialog" type="button">{t['compare']} <b>2/2</b> <i aria-hidden="true">↗</i></button>
          <button class="eye-clear" aria-label="{t['clear']}" title="{t['clear']}" type="button">×</button>
        </div>
      </section>
      <section class="eye-team" aria-labelledby="eye-team-title">
        <div class="eye-film">
          <video playsinline muted loop preload="none" poster="/images/uvex-100.jpg" width="1280" height="720" aria-label="uvex · 100" src="/videos/uvex-100.mp4" controls></video>
          <button type="button" hidden data-pause="{t['pause']}" data-play="{t['play']}" aria-label="{t['play']}">
            <svg viewBox="0 0 24 24" aria-hidden="true" width="18" height="18" fill="currentColor"><path d="M7 4v16l13-8Z"/></svg>
          </button>
        </div>
        <div><h2 id="eye-team-title">{t['team']}</h2><p>{NOTE[lang]}</p>
        <a class="eye-primary" href="{contact}">{quote} <span aria-hidden="true">↗</span></a></div>
      </section>
      <dialog id="eye-modal" aria-labelledby="eye-detail-name" data-zoom="{t['zoom']}" data-measure="{t['size']}">{close}</dialog>
      <dialog id="eye-compare" aria-labelledby="eye-compare-title">
        {close}
        <h2 id="eye-compare-title">{t['comparison']}</h2>
        <div class="eye-pair"></div>
        <button type="button" class="eye-back">{left}{t['back']}</button>
      </dialog>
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
