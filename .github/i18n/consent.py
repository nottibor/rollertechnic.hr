"""Publish the consent script with a fixed list of non-sensitive page names."""
from hashlib import sha256
import json
from pathlib import Path

# The notice appears in both the banner and footer preferences.
COPY = {
    'en': (
        'May we use PostHog to count page views, uses of our tools, clicks on quote links and submitted enquiries? You can change your choice at any time.',
        'With your consent, we also use PostHog to count interactions with engineering tools, clicks on quote links and enquiries submitted successfully. This includes the language and, when available, the preceding public page on our site. We exclude safety glasses pages and forms, passports and the customer portal. We never send search terms, drawings, files or form contents to PostHog. Declining stops all of these counts.'
    ),
    'hr': (
        'Smijemo li putem PostHoga pratiti koliko se često pregledavaju stranice, koriste alati, otvaraju poveznice za ponudu i šalju upiti? Svoj odabir možete promijeniti u bilo kojem trenutku.',
        'Uz vašu privolu pratimo i učestalost korištenja inženjerskih alata, klikove na poveznice za ponudu i uspješno poslane upite. Bilježimo jezik i, kada je dostupna, prethodnu javnu stranicu na našem web-mjestu. Izuzimamo stranice i obrasce za zaštitne naočale, putovnice i portal za kupce. PostHogu ne šaljemo pojmove pretraživanja, nacrte, datoteke ni sadržaj obrazaca. Odbijanjem zaustavljate sva ta mjerenja.'
    ),
    'de': (
        'Dürfen wir mit PostHog erfassen, wie oft Seiten aufgerufen, Werkzeuge genutzt, Angebotslinks angeklickt und Anfragen gesendet werden? Sie können Ihre Auswahl jederzeit ändern.',
        'Mit Ihrer Einwilligung erfassen wir auch die Nutzung der technischen Werkzeuge, Klicks auf Angebotslinks und erfolgreich gesendete Anfragen. Wir erfassen die Sprache und, sofern verfügbar, die zuvor besuchte öffentliche Seite unserer Website. Seiten und Formulare für Schutzbrillen, Produktpässe und das Kundenportal sind ausgenommen. Wir übertragen keine Suchbegriffe, Zeichnungen, Dateien oder Formularinhalte an PostHog. Bei Ablehnung enden alle diese Messungen.'
    ),
    'it': (
        'Possiamo usare PostHog per misurare le visualizzazioni delle pagine, l’uso degli strumenti, i clic sui link per richiedere un preventivo e il numero di richieste inviate? Puoi modificare la tua scelta in qualsiasi momento.',
        'Con il tuo consenso misuriamo anche l’uso degli strumenti tecnici, i clic sui link per richiedere un preventivo e le richieste inviate con successo. Includiamo la lingua e, se disponibile, la pagina pubblica precedente del nostro sito. Escludiamo le pagine e i moduli degli occhiali protettivi, i passaporti e il portale clienti. Non inviamo a PostHog termini di ricerca, disegni, file o contenuti dei moduli. Il rifiuto interrompe tutte queste misurazioni.'
    ),
    'fr': (
        'Pouvons-nous utiliser PostHog pour mesurer le nombre de pages vues, l’utilisation des outils, les clics sur les liens de demande de devis et le nombre de demandes envoyées ? Vous pouvez modifier votre choix à tout moment.',
        'Avec votre accord, nous mesurons aussi l’utilisation des outils techniques, les clics sur les liens de demande de devis et les demandes envoyées avec succès. Ces données comprennent la langue et, si elle est disponible, la page publique précédente de notre site. Les pages et formulaires des lunettes de protection, les passeports et le portail client sont exclus. Nous ne transmettons à PostHog aucun terme de recherche, plan, fichier ou contenu de formulaire. Un refus interrompt toutes ces mesures.'
    ),
    'es': (
        '¿Podemos usar PostHog para medir las visitas a las páginas, el uso de las herramientas, los clics en los enlaces para pedir presupuesto y el número de consultas enviadas? Puede cambiar su elección en cualquier momento.',
        'Con su consentimiento, también medimos el uso de las herramientas técnicas, los clics en enlaces para pedir presupuesto y las solicitudes enviadas correctamente. Incluimos el idioma y, si está disponible, la página pública anterior de nuestro sitio. Excluimos las páginas y los formularios de gafas de seguridad, los pasaportes y el portal de clientes. No enviamos a PostHog términos de búsqueda, planos, archivos ni contenido de formularios. El rechazo detiene todas estas mediciones.'
    ),
    'pl': (
        'Czy możemy za pomocą PostHog zliczać odsłony stron, użycia narzędzi, kliknięcia w linki do formularza wyceny i wysłane zapytania? W każdej chwili możesz zmienić swoją decyzję.',
        'Za Twoją zgodą zliczamy też użycia narzędzi technicznych, kliknięcia w linki do formularza wyceny i pomyślnie wysłane zapytania. Uwzględniamy język i poprzednią publiczną stronę naszej witryny, jeśli jest dostępna. Wyłączamy strony i formularze dotyczące okularów ochronnych, paszporty i portal klienta. Nie przekazujemy do PostHog wyszukiwanych haseł, rysunków, plików ani treści formularzy. Odmowa zatrzymuje wszystkie te pomiary.'
    ),
    'zh': (
        '我们可以使用 PostHog 统计页面浏览量、工具使用次数、询价链接点击次数和询价提交量吗？您可以随时更改选择。',
        '经您同意，我们还会统计工程工具的使用次数、询价链接的点击次数和成功提交的询价数量。统计内容包括语言，以及在可用时记录您上一个访问的本站公开页面。防护眼镜页面和表单、产品护照以及客户门户均不在统计范围内。我们不会向 PostHog 发送搜索词、图纸、文件或表单内容。拒绝后将停止所有这些统计。'
    ),
    'sr': (
        'Да ли смемо да користимо PostHog за мерење броја прегледа страница, коришћења алата, кликова на везе за понуду и послатих упита? Свој избор можете променити у сваком тренутку.',
        'Уз вашу сагласност пратимо и учесталост коришћења инжењерских алата, кликове на везе за понуду и успешно послате упите. Бележимо језик и, када је доступна, претходну јавну страницу нашег сајта. Изузимамо странице и обрасце за заштитне наочаре, пасоше и портал за клијенте. Сервису PostHog не шаљемо појмове претраге, цртеже, датотеке ни садржај образаца. Одбијањем заустављате сва ова мерења.'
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
