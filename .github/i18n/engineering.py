"""Engineering hub content, stable routes and shared tool controls."""
from html import escape
from pathlib import Path
import json

HUB='tools/index.html'
SPEC='tools/roller-specification.html'
MACHINE='tools/machine-explorer.html'
DEFECT='tools/roller-defects.html'
MATERIAL='tools/material-selector.html'
DOWNTIME='tools/roller-downtime.html'
BATCH='tools/multi-roller-quote.html'
PASS='tools/roller-passport.html'
ROUTES=[HUB,SPEC,MACHINE,DEFECT,MATERIAL,DOWNTIME,BATCH,PASS]
ASSETS=['tools.css','tools.js','machine.css','machine.js','diagnostics.css','diagnostics.js','batch.js','sheet.js','cost.js','cost.css','passport.js']
# Publish descriptive asset URLs without breaking source file paths.
def public_asset(name):
    return {'cost.css':'downtime.css', 'cost.js':'downtime.js'}.get(name,name)

LANGS=['en','hr','it','de','zh','fr','es','pl','sr']

# Short navigation, heading, meta description and card text, in the same order as ROUTES.
NAMES={
'en': """Tools
Engineering tools|Configure a roller, trace a repeating mark or compare changeover times. Print the results or include them in an enquiry.
3D roller configurator|Design a grooved roller, export a drawing or view a local STEP, IGES or STL model.
Explore a production line|Follow material through five machines. Select a roller to explore its job and covering options.
Roller defect finder|Match repeating marks to possible roller diameters and investigate common signs of surface wear.
Material selector|Compare rubber and polyurethane options for your operating conditions, cleaning fluids and production process.
Roller downtime calculator|Compare the service life of two rollers or sleeves and estimate how many hours a year you spend changing each one.
Multi-roller quote|Import a spreadsheet or add individual rollers, match drawings to each item and send one enquiry.
Digital roller passport|Sign in to save a new roller passport, check dimensions and service history or print a QR code for your roller.""",
'hr': """Alati
Inženjerski alati|Konfigurirajte valjak, istražite tragove koji se ponavljaju ili usporedite vrijeme potrebno za zamjenu. Ispišite rezultate ili ih priložite upitu.
3D konfigurator valjaka|Oblikujte utore na valjku, preuzmite crtež ili otvorite lokalni 3D model u formatu STEP, IGES ili STL.
Istražite proizvodnu liniju|Pratite materijal kroz pet strojeva. Odaberite valjak i provjerite čemu služi i koje su obloge dostupne.
Dijagnostika oštećenja|Povežite razmak tragova s mogućim promjerima valjaka i istražite česte znakove trošenja površine.
Odabir materijala|Usporedite gumu i poliuretan prema uvjetima rada, sredstvima za čišćenje i proizvodnom procesu.
Kalkulator zastoja|Usporedite vijek trajanja dvaju valjaka ili sleeveova i procijenite koliko sati godišnje traje zastoj zbog zamjena.
Ponuda za više valjaka|Uvezite tablicu ili dodajte valjke, povežite nacrte sa stavkama i pošaljite jedan upit.
Digitalna putovnica valjka|Prijavite se kako biste spremili novu putovnicu valjka, provjerili dimenzije i povijest servisa ili ispisali QR kod.""",
'it': """Strumenti
Strumenti tecnici|Configura un rullo, analizza i segni ricorrenti o confronta i tempi di fermo. Stampa i risultati o allegali alla richiesta.
Configuratore 3D per rulli|Progetta le scanalature, esporta un disegno o visualizza un modello STEP, IGES o STL dal dispositivo.
Esplora la linea di produzione|Segui il materiale attraverso cinque macchine. Seleziona un rullo per scoprirne la funzione e i rivestimenti.
Diagnosi dei difetti|Collega i segni ripetitivi ai possibili diametri dei rulli e analizza le tracce di usura superficiale.
Selettore dei materiali|Confronta gomma e poliuretano in base a condizioni di lavoro, detergenti e processo di produzione.
Calcolo dei tempi di fermo|Confronta la durata di due rulli o maniche e stima quante ore di fermo comportano le sostituzioni ogni anno.
Preventivo per più rulli|Importa un foglio di calcolo o inserisci i rulli, abbina i disegni e invia una sola richiesta.
Passaporto digitale del rullo|Accedi per salvare un nuovo passaporto, consultare le misure e lo storico degli interventi o stampare il codice QR del rullo.""",
'de': """Werkzeuge
Technische Werkzeuge|Konfigurieren Sie eine Walze, prüfen Sie wiederkehrende Abdrücke oder vergleichen Sie Stillstandszeiten. Drucken Sie die Ergebnisse aus oder fügen Sie sie Ihrer Anfrage bei.
3D-Walzenkonfigurator|Gestalten Sie Nuten, exportieren Sie eine Zeichnung oder öffnen Sie ein lokales STEP-, IGES- oder STL-Modell.
Produktionslinien erkunden|Verfolgen Sie die Bahn durch fünf Maschinen. Wählen Sie eine Walze und prüfen Sie Funktion und Bezugsoptionen.
Walzenfehler erkennen|Vergleichen Sie den Abstand wiederkehrender Abdrücke mit Walzendurchmessern und prüfen Sie Verschleißbilder.
Werkstoffauswahl|Vergleichen Sie Gummi und Polyurethan anhand von Betriebsbedingungen, Reinigungsmitteln und Produktionsverfahren.
Stillstandszeiten berechnen|Vergleichen Sie die Standzeit zweier Walzen oder Sleeves und schätzen Sie den jährlichen Stillstand durch Wechsel.
Anfrage für mehrere Walzen|Importieren Sie eine Tabelle oder erfassen Sie einzelne Walzen, ordnen Sie Zeichnungen zu und senden Sie eine gemeinsame Anfrage.
Digitaler Walzenpass|Melden Sie sich an, um einen neuen Walzenpass zu speichern, Maße und Wartungsverlauf einzusehen oder den QR-Code zu drucken.""",
'zh': """工具
工程工具|配置辊筒、排查周期性印痕或比较停机时间。可打印结果或随询价单发送。
辊筒三维配置器|设计辊面沟槽，导出图纸，或在本地查看 STEP、IGES 和 STL 模型。
探索生产线|了解材料在五类设备中的输送和加工过程。选择辊筒，查看其功能和可选包胶材料。
辊面缺陷排查|根据周期性印痕的间距推算可能的辊径，了解常见的辊面磨损现象。
包胶材料选择|根据工况、清洗剂及生产工艺比较橡胶与聚氨酯材料。
换辊停机时间计算器|比较两种辊筒或套筒的使用寿命，估算每年因更换而停机的小时数。
多辊筒询价|导入电子表格或逐个添加辊筒，为每项选择对应图纸并统一询价。
辊筒数字档案|登录后可保存新的辊筒档案、查看尺寸和维修记录，或打印辊筒二维码。""",
'fr': """Outils
Outils techniques|Configurez un rouleau, analysez des marques répétitives ou comparez les temps d’arrêt. Imprimez les résultats ou joignez-les à votre demande.
Configurateur 3D de rouleaux|Concevez les rainures, exportez un plan ou ouvrez un modèle STEP, IGES ou STL sur votre appareil.
Explorer une ligne de production|Suivez la matière dans cinq machines. Sélectionnez un rouleau pour découvrir son rôle et les revêtements possibles.
Diagnostic des défauts|Comparez l’espacement des marques aux diamètres possibles des rouleaux et examinez les signes courants d’usure de surface.
Sélection des matériaux|Comparez le caoutchouc et le polyuréthane selon les conditions de service, les nettoyants et le procédé.
Calcul des temps d’arrêt|Comparez la durée de vie de deux rouleaux ou manchons et estimez le nombre annuel d’heures d’arrêt pour les remplacer.
Devis pour plusieurs rouleaux|Importez un tableau ou ajoutez des rouleaux, associez les plans aux lignes et envoyez une seule demande.
Passeport numérique du rouleau|Connectez-vous pour enregistrer un passeport, consulter les cotes et les interventions ou imprimer le code QR du rouleau.""",
'es': """Herramientas
Herramientas de ingeniería|Configure un rodillo, investigue marcas repetitivas o compare tiempos de parada. Imprima los resultados o adjúntelos a su consulta.
Configurador 3D de rodillos|Diseñe las ranuras, exporte un plano o abra un modelo STEP, IGES o STL en su dispositivo.
Explore una línea de producción|Siga el material por cinco máquinas. Seleccione un rodillo para conocer su función y sus posibles recubrimientos.
Diagnóstico de defectos|Compare la distancia entre marcas repetitivas con los posibles diámetros de los rodillos y analice el desgaste de la superficie.
Selector de materiales|Compare el caucho y el poliuretano según las condiciones de trabajo, los limpiadores y el proceso de producción.
Calculadora de tiempos de parada|Compare la vida útil de dos rodillos o camisas y estime las horas de parada al año por sustituciones.
Presupuesto para varios rodillos|Importe una hoja de cálculo o añada rodillos, asigne los planos a cada línea y envíe una sola consulta.
Pasaporte digital del rodillo|Inicie sesión para guardar un pasaporte, consultar las medidas y el historial de mantenimiento o imprimir el código QR del rodillo.""",
'pl': """Narzędzia
Narzędzia inżynierskie|Skonfiguruj wałek, zbadaj powtarzające się ślady lub porównaj czasy przestojów. Wydrukuj wyniki lub dodaj je do zapytania.
Konfigurator 3D wałków|Zaprojektuj rowki, wyeksportuj rysunek lub otwórz lokalny model STEP, IGES albo STL.
Poznaj linię produkcyjną|Prześledź drogę materiału przez pięć maszyn. Wybierz wałek, aby poznać jego funkcję i dostępne powłoki.
Diagnostyka wad|Porównaj rozstaw śladów z możliwymi średnicami wałków i sprawdź typowe objawy zużycia powierzchni.
Dobór materiału|Porównaj gumę i poliuretan z uwzględnieniem warunków pracy, środków czyszczących i procesu produkcji.
Kalkulator przestojów|Porównaj trwałość dwóch wałków lub tulei i oszacuj liczbę godzin przestoju w roku spowodowanych ich wymianą.
Wycena wielu wałków|Importuj arkusz lub dodaj wałki, przypisz rysunki do pozycji i wyślij jedno zapytanie.
Cyfrowa karta wałka|Zaloguj się, aby zapisać nową kartę wałka, sprawdzić wymiary i historię serwisu lub wydrukować kod QR.""",
"sr": """Алати
Инжењерски алати|Конфигуришите ваљак, истражите трагове који се понављају или упоредите време потребно за замену. Одштампајте резултате или их приложите упиту.
3D конфигуратор ваљака|Обликујте жлебове на ваљку, преузмите цртеж или отворите локални 3D модел у формату STEP, IGES или STL.
Истражите производну линију|Пратите материјал кроз пет машина. Изаберите ваљак и проверите чему служи и које су облоге доступне.
Дијагностика оштећења|Упоредите размак између трагова са могућим пречницима ваљака и проверите уобичајене знаке хабања површине.
Избор материјала|Упоредите гуму и полиуретан према условима рада, средствима за чишћење и производном процесу.
Калкулатор застоја|Упоредите век трајања два ваљка или две навлаке и процените колико сати годишње траје застој због замена.
Понуда за више ваљака|Увезите табелу или додајте ваљке, повежите цртеже са ставкама и пошаљите један упит.
Дигитални пасош ваљка|Пријавите се да бисте сачували нови пасош ваљка, проверили димензије и историју сервиса или одштампали QR код."""
}
def labels(lang):
    short,*rows=NAMES[lang].splitlines()
    assert len(rows)==len(ROUTES)
    return short,{r:line.split('|') for r,line in zip(ROUTES,rows)}

def strings(group,lang):
    keys=group[0].split()
    return dict(zip(keys,group[1+LANGS.index(lang)].split('|'),strict=True))

GENERAL=[
'quote print manual off back',
'Use in quote request|Print / PDF|Copy these details into your enquiry|Enable JavaScript to use this tool or contact us.|Review enquiry',
'Dodaj u upit|Ispis / PDF|Kopirajte ove podatke u upit|Omogućite JavaScript za rad s alatom ili nam se javite.|Pregled upita',
'Aggiungi alla richiesta|Stampa / PDF|Copia i dati nella richiesta|Attiva JavaScript per usare lo strumento o contattaci.|Rivedi la richiesta',
'Zur Anfrage hinzufügen|Drucken / PDF|Angaben in die Anfrage kopieren|Aktivieren Sie JavaScript oder kontaktieren Sie uns.|Anfrage prüfen',
'添加到询价单|打印 / PDF|将以下信息复制到询价单|请启用 JavaScript 或联系我们。|查看询价单',
'Joindre à la demande|Imprimer / PDF|Copiez ces informations dans votre demande|Activez JavaScript pour utiliser cet outil ou contactez-nous.|Vérifier la demande',
'Añadir a la consulta|Imprimir / PDF|Copie estos datos en su consulta|Active JavaScript para utilizar la herramienta o contáctenos.|Revisar la consulta',
'Dodaj do zapytania|Drukuj / PDF|Skopiuj te dane do zapytania|Włącz JavaScript, aby użyć narzędzia, lub skontaktuj się z nami.|Sprawdź zapytanie',
"Додај у упит|Штампање / PDF|Копирајте ове податке у упит|Омогућите JavaScript за рад с алатом или нам се јавите.|Преглед упита"]

def artwork(index):
    """Small self-contained technical drawings, no product or customer photos."""
    shapes=[]
    def circle(x,y,r):
        return f'<circle cx="{x}" cy="{y}" r="{r}" fill="url(#dr{index})"/><circle cx="{x}" cy="{y}" r="{r*.54}" fill="url(#metal{index})"/><circle cx="{x}" cy="{y}" r="{r*.21}" fill="#203762"/>'
    def roller(x,y,length,r):
        return f'''<g transform="translate({x} {y})">
        <rect x="{-r}" y="{-r*.22}" width="{length+r*2}" height="{r*.44}" rx="3" fill="url(#metal{index})"/>
        <path d="M0 -{r}h{length}v{2*r}H0A{r*.42} {r} 0 0 1 0 -{r}" fill="url(#bar{index})"/>
        <ellipse cx="{length}" rx="{r*.42}" ry="{r}" fill="#193c8e" stroke="#86a7e6"/>
        <ellipse cx="{length}" rx="{r*.33}" ry="{r*.8}" fill="url(#metal{index})" stroke="#db554b" stroke-width="1.5"/>
        <path d="M{length} -{r*.24}h{r}v{r*.48}h-{r}" fill="url(#metal{index})"/>
        <ellipse cx="{length+r}" rx="{r*.105}" ry="{r*.24}" fill="#9aaac1"/>
        <ellipse cx="{length+r}" rx="{r*.052}" ry="{r*.13}" fill="#414e70"/></g>'''
    if index==1:
        shapes.append(roller(83,79,189,45))
        shapes.append('<path d="M83 25V12m0 7h189m0 6V12M23 34h14m-7 0v90m-7 0h14" fill="none" stroke="#cc413c" stroke-width="1.8"/>')
    elif index==2:
        shapes.extend([circle(54,85,36),circle(130,65,17),circle(206,42,22),circle(206,88,22),circle(296,94,31)])
        shapes.append('<path d="M54 48h76q18 0 38 17h128" fill="none" stroke="#dc4039" stroke-width="3"/>')
    elif index==3:
        shapes.append(roller(86,74,172,41))
        shapes.append('<path d="m178 44 -9 14 8 7-8 16 4 7" stroke="#efeeed" stroke-width="2.4" fill="none"/><circle cx="173" cy="66" r="40" fill="#a0d8ff29" stroke="#ea5544" stroke-width="4"/><path d="m202 94 38 34" stroke="#df4739" stroke-width="9" stroke-linecap="round"/>')
    elif index==4:
        for x,y,c in [(88,90,'#193d8b'),(156,76,'#c65344'),(224,62,'#238176')]:
            shapes.append(f'<path d="M{x} {y}v16a46 14 0 0 0 92 0v-16" fill="{c}"/><ellipse cx="{x+46}" cy="{y}" rx="46" ry="14" fill="{c}"/><ellipse cx="{x+46}" cy="{y}" rx="46" ry="14" fill="#ffffff35"/><ellipse cx="{x+46}" cy="{y}" rx="22" ry="7" fill="#15255299"/>')
    elif index==5:
        shapes.append(roller(72,79,159,35))
        shapes.append('<circle cx="241" cy="83" r="48" fill="#f7f9ff" stroke="#213f84" stroke-width="5"/>')
        for i in range(12):
            shapes.append(f'<path transform="rotate({30*i} 241 83)" d="M241 44v7" stroke="#213f84" stroke-width="3"/>')
        shapes.append('<path d="M241 53v30l20 10" stroke="#d93a32" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="241" cy="83" r="4" fill="#213f84"/>')
    elif index==6:
        for i in range(3): shapes.append(roller(68+i*24,36+i*40,154,17))
    else:
        shapes.append(roller(73,73,137,33))
        shapes.append('<rect x="192" y="36" width="98" height="91" rx="6" fill="white" stroke="#b6c6e7"/>')
        shapes.append('<path d="M206 48h20v20h-20zM256 48h20v20h-20zM206 96h20v20h-20zM205 81h20m12-36v12m1 10v23h20v19h17m-35-10v18m10-39h25v14" stroke="#132965" fill="none" stroke-width="6"/>')
    return f'''<svg viewBox="0 0 350 150" class="et-art" aria-hidden="true" focusable="false"><defs>
    <linearGradient id="bar{index}" x2="0" y2="1"><stop stop-color="#163473"/><stop offset=".16" stop-color="#6685d4"/><stop offset=".4" stop-color="#3059b9"/><stop offset=".78" stop-color="#112765"/><stop offset="1" stop-color="#486abd"/></linearGradient>
    <linearGradient id="metal{index}" x2="0" y2="1"><stop stop-color="#7789a9"/><stop offset=".29" stop-color="#f5f8ff"/><stop offset=".61" stop-color="#879ab5"/><stop offset=".9" stop-color="#dbe5f4"/><stop offset="1" stop-color="#92a3be"/></linearGradient>
    <radialGradient id="dr{index}"><stop stop-color="#7895d2"/><stop offset="1" stop-color="#183d8a"/></radialGradient>
    </defs>{''.join(shapes)}</svg>'''

def hub(r):
    cards=[]
    for i,path in enumerate(ROUTES[1:],1):
        name,description=r.pages[path]
        cards.append(f'''<a class="et-card" href="{r.url(path)}"><div class="et-picture">{artwork(i)}</div>
        <div class="et-copy"><span aria-hidden="true">0{i}<b>↗</b></span><h2>{escape(name)}</h2><p>{escape(description)}</p></div></a>''')
    return '<div class="et-grid">'+''.join(cards)+'</div>'

def render(r,doc,file):
    from bs4 import BeautifulSoup
    lang=r.lang
    def asset(name):
        href='/'+name.split('.')[-1]+'/'+public_asset(name)+'?v='+r.version(name)
        if name.endswith('.js'):
            doc.head.append(doc.new_tag('script',src=href,attrs={'defer':'','data-cfasync':'false'}))
        else:doc.head.append(doc.new_tag('link',rel='stylesheet',href=href))
    asset("tools.css")
    if file==HUB:return hub(r)
    t=strings(GENERAL,lang)
    data=dict(t,contact=r.url('contact-and-quote.html'),title=r.pages[file][0])
    asset("tools.js")
    if file==MACHINE:
        import machine
        asset("machine.css")
        asset("machine.js")
        inside=machine.render(lang)
    elif file in (MATERIAL,DEFECT):
        import diagnostics
        asset("diagnostics.css")
        asset("diagnostics.js")
        inside=(diagnostics.material if file==MATERIAL else diagnostics.defect)(lang)
    elif file==BATCH:
        import batch
        inside=batch.render(lang)
        asset("sheet.js")
        asset("batch.js")
        contact=BeautifulSoup(Path(r.url('contact-and-quote.html').lstrip('/')).read_text(),'html.parser')
        inside+='<div class="section_contact11 et-enquiry">'+str(contact.select_one(".rt-quote"))+'</div>'
        asset("quotes.css")
        asset("quotes.js")
    elif file==PASS:
        import passport
        asset('passport.js')
        inside=passport.render(lang)
        # Never send a passport reference in an outbound referrer.
        for tag in doc.select('link[rel="preconnect"][href*="fonts.g"]'):tag.decompose()
        for tag in doc.select('script[src*="webfont"],script:not([src])'):
            if tag.has_attr('src') or 'WebFont.load' in str(tag.string or ''):tag.decompose()
        doc.head.insert(1,doc.new_tag('meta',attrs={'name':'referrer','content':'no-referrer'}))
    else:
        import costs
        asset("cost.css")
        asset("cost.js")
        inside=costs.render(lang)
    config=escape(json.dumps(data,ensure_ascii=False))
    return f'''<section class="et-app" data-tool="{config}"><noscript><a href="{data['contact']}">{t['off']}</a></noscript>{inside}</section>'''

