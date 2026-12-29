"""Publish the consent script with a fixed list of non-sensitive page names."""
from hashlib import sha256
import json
from pathlib import Path

# The notice appears in both the banner and footer preferences.
COPY = {
    'en': (
        'May we use PostHog to count page views, tool use, quote clicks and sent enquiries? You can change your choice anytime.',
        'With your consent, we also use PostHog to count interactions with engineering tools, clicks leading to a quote and successful enquiries. This includes the language and, when available, the preceding public page on our site. We exclude safety glasses pages and forms, passports and the customer portal. We never send search terms, drawings, files or form contents. Declining stops all of these counts.'
    ),
    'hr': (
        'Smijemo li putem PostHoga brojiti preglede stranica, korištenje alata, klikove na ponudu i poslane upite? Odabir možete promijeniti u bilo kojem trenutku.',
        'Uz vašu privolu brojimo i korištenje inženjerskih alata, klikove na poveznice za ponudu i uspješno poslane upite. Bilježimo jezik i, kada je dostupna, prethodnu javnu stranicu na našem web-mjestu. Izuzimamo stranice i obrasce za zaštitne naočale, putovnice i portal za kupce. PostHogu ne šaljemo pojmove pretraživanja, nacrte, datoteke ni sadržaj obrazaca. Odbijanjem zaustavljate sva ta mjerenja.'
    ),
    'de': (
        'Dürfen wir mit PostHog Seitenaufrufe, Werkzeugnutzung, Klicks auf Angebotslinks und gesendete Anfragen zählen? Sie können Ihre Wahl jederzeit ändern.',
        'Mit Ihrer Einwilligung zählen wir auch die Nutzung der technischen Werkzeuge, Klicks auf Angebotslinks und erfolgreich gesendete Anfragen. Wir erfassen die Sprache und, sofern verfügbar, die zuvor besuchte öffentliche Seite unserer Website. Seiten und Formulare für Schutzbrillen, Produktpässe und das Kundenportal sind ausgenommen. Wir übertragen keine Suchbegriffe, Zeichnungen, Dateien oder Formularinhalte an PostHog. Bei Ablehnung enden alle diese Messungen.'
    ),
    'it': (
        'Possiamo usare PostHog per contare visite, uso degli strumenti, clic sui preventivi e richieste inviate? Puoi cambiare idea in qualsiasi momento.',
        'Con il tuo consenso contiamo anche gli utilizzi degli strumenti tecnici, i clic sui link ai preventivi e le richieste inviate con successo. Includiamo la lingua e, se disponibile, la pagina pubblica precedente del nostro sito. Escludiamo le pagine e i moduli degli occhiali protettivi, i passaporti e il portale clienti. Non inviamo a PostHog termini di ricerca, disegni, file o contenuti dei moduli. Il rifiuto interrompe tutte queste misurazioni.'
    ),
    'fr': (
        'Pouvons-nous utiliser PostHog pour compter les visites, les utilisations des outils, les clics sur les liens de devis et les demandes envoyées ? Vous pouvez changer d’avis à tout moment.',
        'Avec votre accord, nous comptons aussi les utilisations des outils techniques, les clics sur les liens de devis et les demandes envoyées avec succès. Ces données comprennent la langue et, si elle est disponible, la page publique précédente de notre site. Les pages et formulaires des lunettes de protection, les passeports et le portail client sont exclus. Nous ne transmettons à PostHog aucun terme de recherche, plan, fichier ou contenu de formulaire. Un refus interrompt toutes ces mesures.'
    ),
    'es': (
        '¿Podemos contar las visitas, el uso de herramientas, los clics en presupuestos y las solicitudes enviadas con PostHog? Puede cambiar de opinión en cualquier momento.',
        'Con su consentimiento, contamos también los usos de las herramientas técnicas, los clics en enlaces de presupuesto y las solicitudes enviadas correctamente. Incluimos el idioma y, si está disponible, la página pública anterior de nuestro sitio. Excluimos las páginas y los formularios de gafas de seguridad, los pasaportes y el portal de clientes. No enviamos a PostHog términos de búsqueda, planos, archivos ni contenido de formularios. El rechazo detiene todas estas mediciones.'
    ),
    'pl': (
        'Czy możemy używać PostHog do zliczania odsłon, użycia narzędzi, kliknięć w linki do wyceny i wysłanych zapytań? W każdej chwili możesz zmienić decyzję.',
        'Za Twoją zgodą zliczamy też użycia narzędzi technicznych, kliknięcia w linki do wyceny i pomyślnie wysłane zapytania. Uwzględniamy język i poprzednią publiczną stronę naszej witryny, jeśli jest dostępna. Wyłączamy strony i formularze dotyczące okularów ochronnych, paszporty i portal klienta. Nie przekazujemy do PostHog wyszukiwanych haseł, rysunków, plików ani treści formularzy. Odmowa zatrzymuje wszystkie te pomiary.'
    ),
    'zh': (
        '可以使用 PostHog 统计网页浏览量、工具使用次数、询价点击次数和已提交的询价吗？您可以随时更改选择。',
        '经您同意，我们还会统计工程工具的使用次数、询价链接的点击次数和成功提交的询价数量。统计内容包括语言，以及在可用时记录您上一个访问的本站公开页面。防护眼镜页面和表单、产品护照以及客户门户均不在统计范围内。我们不会向 PostHog 发送搜索词、图纸、文件或表单内容。拒绝后将停止所有这些统计。'
    ),
    'sr': (
        'Да ли смемо да користимо PostHog за бројање прегледа страница, коришћења алата, кликова на понуду и послатих упита? Избор можете променити у сваком тренутку.',
        'Уз вашу сагласност бројимо и коришћење инжењерских алата, кликове на везе за понуду и успешно послате упите. Бележимо језик и, када је доступна, претходну јавну страницу нашег сајта. Изузимамо странице и обрасце за заштитне наочаре, пасоше и портал за клијенте. Алатки PostHog не шаљемо појмове претраге, цртеже, датотеке ни садржај образаца. Одбијањем заустављате сва ова мерења.'
    )
}

def publish(files, languages):
    allowed = sorted('/' + name.removesuffix('index.html') for name in files
                     if not name.startswith(('uvex-safety-equipment/', 'privacy-and-terms/'))
                     and name != 'tools/roller-passport.html')
    assert set(languages) == set(COPY)
    source = Path(__file__).with_suffix('.js').read_text()
    source = source.replace('__PUBLIC_ROUTES__', json.dumps(allowed))
    source = source.replace('__LANGUAGES__', json.dumps(sorted(set(languages) - {'en'})))
    asset = Path('js/rt-consent.js')
    asset.write_text(source)
    return '/js/rt-consent.js?v=' + sha256(asset.read_bytes()).hexdigest()[:12]


def label(doc, lang, policy):
    question, detail = COPY[lang]
    panel = doc.select_one('#rt-consent p')
    link = panel.a.extract()
    panel.clear()
    panel.append(question + ' ')
    panel.append(link)
    if policy:
        note = doc.new_tag('p', attrs={'class': 'rt-counts-notice'})
        note.string = detail
        doc.find(string=lambda t: t and 'rt_analytics_v1' in t and t.parent.name == 'p').parent.insert_before(note)
