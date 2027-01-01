"""Installable public engineering reference. No runtime crawl or customer content."""
import json
from html import escape
from pathlib import Path
from hashlib import sha256
from bs4 import BeautifulSoup
from urllib.parse import urlsplit

HERE=Path(__file__).parent
COPY={
'en':"Offline workshop|Save the tools, CAD viewer and guides in this language on your device. Quotes and customer records require a connection.|Save offline|Install app|Saving…|Ready offline|Remove download|Couldn’t save. Check your connection and storage.|Open the browser menu and choose Install app or Share → Add to Home Screen.|Offline · Quotes and customer login need a connection.|Refresh download",
'hr':"Izvanmrežni rad|Na ovaj uređaj spremite alate, preglednik CAD datoteka i vodiče na odabranom jeziku. Za slanje upita i pristup podacima kupaca potrebna je internetska veza.|Spremi za rad bez mreže|Instaliraj aplikaciju|Spremanje…|Dostupno bez mreže|Ukloni preuzeti sadržaj|Provjerite vezu i slobodan prostor pa pokušajte ponovno.|U izborniku preglednika odaberite Instaliraj aplikaciju ili Dijeli → Dodaj na početni zaslon.|Bez mreže · Za upit i prijavu potrebna je veza.|Ažuriraj preuzeti sadržaj",
'it':"Officina offline|Salva su questo dispositivo strumenti, visualizzatore CAD e guide in questa lingua. Per inviare richieste e accedere ai dati dei clienti serve una connessione.|Salva offline|Installa app|Salvataggio…|Disponibile offline|Rimuovi download|Controlla la connessione e lo spazio disponibile.|Dal menu del browser scegli Installa app oppure Condividi → Aggiungi alla schermata Home.|Offline · Richieste e accesso clienti richiedono una connessione.|Aggiorna download",
'de':"Offline-Werkstatt|Werkzeuge, CAD-Viewer und Leitfäden in dieser Sprache auf diesem Gerät speichern. Zum Senden von Anfragen und zum Abrufen von Kundendaten ist eine Internetverbindung erforderlich.|Offline speichern|App installieren|Wird gespeichert…|Offline verfügbar|Download entfernen|Verbindung und Speicherplatz prüfen und erneut versuchen.|Im Browsermenü App installieren oder Teilen → Zum Home-Bildschirm wählen.|Offline · Anfragen und Kundenlogin benötigen eine Verbindung.|Download aktualisieren",
'zh':"离线工具箱|将当前语言的工具、CAD 查看器和指南保存到此设备。提交询价和查看客户记录需要联网。|离线保存|安装应用|保存中…|可离线使用|移除下载|请检查网络连接和存储空间后重试。|在浏览器菜单中选择“安装应用”或“分享 → 添加到主屏幕”。|当前离线 · 询价和客户登录需要联网。|更新下载",
'fr':"Atelier hors ligne|Enregistrez les outils, la visionneuse CAO et les guides dans cette langue sur cet appareil. Connectez-vous à Internet pour envoyer une demande ou consulter les dossiers clients.|Enregistrer hors ligne|Installer l’application|Enregistrement…|Disponible hors ligne|Supprimer le téléchargement|Vérifiez la connexion et l’espace disponible.|Dans le navigateur, choisissez Installer l’application ou Partager → Sur l’écran d’accueil.|Hors ligne · Reconnexion requise pour les devis et l’espace client.|Actualiser le téléchargement",
'es':"Taller sin conexión|Guarde en este dispositivo las herramientas, el visor CAD y las guías en el idioma seleccionado. Para enviar consultas y acceder a los datos de clientes necesita conexión.|Guardar sin conexión|Instalar aplicación|Guardando…|Disponible sin conexión|Eliminar descarga|Compruebe la conexión y el espacio disponible.|En el menú del navegador, elija Instalar aplicación o Compartir → Añadir a pantalla de inicio.|Sin conexión · Las consultas y el acceso de clientes requieren conexión.|Actualizar descarga",
'pl':"Warsztat offline|Zapisz narzędzia, przeglądarkę CAD i poradniki w tym języku na urządzeniu. Do wysyłania zapytań i przeglądania danych klientów potrzebne jest połączenie z internetem.|Zapisz offline|Zainstaluj aplikację|Zapisywanie…|Dostępne offline|Usuń pobrane dane|Sprawdź połączenie i wolne miejsce.|W menu przeglądarki wybierz Zainstaluj aplikację lub Udostępnij → Dodaj do ekranu głównego.|Offline · Zapytania i logowanie klienta wymagają połączenia.|Odśwież pobrane dane",
"sr": "Рад ван мреже|На овај уређај сачувајте алате, прегледач CAD датотека и водиче на изабраном језику. За слање упита и приступ подацима клијената потребна је интернет веза.|Сачувај за рад ван мреже|Инсталирај апликацију|Чување…|Доступно ван мреже|Уклони преузети садржај|Проверите везу и слободан простор па покушајте поново.|У менију прегледача изаберите Инсталирај апликацију или Дели → Додај на почетни екран.|Без мреже · За упит и пријаву потребна је веза.|Ажурирај преузети садржај"
}

def local_menu(d):
    # Keep the existing Webflow menu usable when disconnected.
    jq=d.select_one('script[src*="jquery-"]')
    if jq:
        jq['src']='/js/jquery-3.7.1.min.js'
        jq.attrs.pop('integrity',None)
        jq.attrs.pop('crossorigin',None)

    for tag in d.select('script[src*="webfont"], link[href*="fonts.gstatic"], link[href*="fonts.googleapis"]'):
        tag.decompose()
    for s in d.select('head script:not([src])'):
        if s.string and s.string.strip().startswith('WebFont.load('):
            s.decompose()

def setup(d,r,hub):
    locale=r.tags[r.lang]
    label=r.pages['tools/index.html'][0]
    manifest={'id':'/tools/','scope':'/','name':'Roller Technic · '+label,'short_name':'Roller Technic',
        'start_url':r.url('tools/index.html'),'lang':locale,'display':'standalone',
        'background_color':'#f1f2f4','theme_color':'#0b2275',
        'icons':[{'src':f'/images/rt-app-{n}.png','sizes':f'{n}x{n}','type':'image/png'} for n in (192,512)]}
    if hub:
        Path('rt-'+r.lang+'.webmanifest').write_text(json.dumps(manifest,ensure_ascii=False))
    d.head.append(d.new_tag('link',rel='manifest',href='/rt-'+r.lang+'.webmanifest'))
    d.head.append(d.new_tag('link',rel='stylesheet',href='/css/workshop.css?v='+r.version('workshop.css')))
    t=COPY[r.lang].split('|')
    d.head.append(d.new_tag('script',src='/js/workshop.js?v='+r.version('workshop.js'),
        attrs={'defer':'','data-cfasync':'false','data-rt-pack':r.lang,'data-net':t[9]}))
    local_menu(d)
    if hub:
        block=d.new_tag('section',attrs={'class':'rt-download','data-copy':json.dumps(t,ensure_ascii=False),'hidden':''})
        block.append(BeautifulSoup(f'''<div><h2>{escape(t[0])}</h2><p>{escape(t[1])}</p>
        <p class="rt-download-state" role="status"></p></div><div class="rt-download-actions">
        <button type="button" data-download>{escape(t[2])}</button>
        <button type="button" data-install>{escape(t[3])}</button>
        <button type="button" data-remove hidden>{escape(t[6])}</button></div>''','html.parser'))
        d.select_one('.et-grid').insert_before(block)

def publish(prefix):
    # Explicit paths only. Never include the enquiry form, portal, uploads or API.
    import engineering as et
    from resources import GUIDES,INDEX,article
    routes=[*et.ROUTES,INDEX,*(article(key) for key in GUIDES)]
    packs={}
    assets={'/fonts/rt-flags.woff','/fonts/inter-cyrillic-wght-normal.woff2','/fonts/inter-latin-wght-normal.woff2','/fonts/inter-latin-ext-wght-normal.woff2','/images/rt-app-192.png','/images/rt-app-512.png'}
    # The footer drawing is referenced by CSS, outside the HTML asset scan.
    assets.add('/images/rt-roller-end.svg')
    for lang,pre in prefix.items():
        packs[lang]=[pre+'/'+file.removesuffix('index.html') for file in routes]
        assets.add('/rt-'+lang+'.webmanifest')
        for file in routes:
            d=BeautifulSoup(Path(pre.strip('/'),file).read_text(),'html.parser')
            for el in d.select('script[src], img[src], link[rel=stylesheet],link[rel*=icon],link[rel=apple-touch-icon]'):
                url=el.get('src') or el['href']
                if url.startswith(('/css/','/js/','/images/')):
                    assets.add(url)
    if Path('js/cad-worker.js').exists():
        assets.add('/js/cad-worker.js?v='+sha256(Path('js/cad-worker.js').read_bytes()).hexdigest()[:12])
        assets.update('/'+p.as_posix() for p in Path('js').glob('rt-cad-*/*') if p.suffix in ('.js','.wasm','.txt'))
    version=sha256()
    for path in sorted(assets.union(*packs.values())):
        p=Path(urlsplit(path).path[1:])
        version.update(path.encode())
        version.update((p/'index.html' if p.is_dir() else p).read_bytes())
    src=(HERE/'offline-worker.js').read_text()
    version.update(src.encode())
    config=dict(rev=version.hexdigest()[:16],packs=packs,assets=sorted(assets))
    Path('rt-offline.js').write_text('const workshop='+json.dumps(config,separators=(',',':'))+';\n'+src)
