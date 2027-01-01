"""Shared landing pages for the engineering library, services and specification tool."""
from html import escape as esc
from pathlib import Path
from copy import deepcopy
import json
from bs4 import BeautifulSoup
import spec
import seo
import knives
import about
import workshop
import reference
import engineering as et

HERE = Path(__file__).parent
BASE = 'https://rollertechnic.hr'
PORTAL = 'https://portal.rollertechnic.hr/'
FOOTER_LABELS = {
    'en': ('Explore', 'Resources', 'Contact'),
    'hr': ('Ponuda', 'Resursi', 'Kontakt'),
    'it': ('Esplora', 'Risorse', 'Contatti'),
    'de': ('Entdecken', 'Ressourcen', 'Kontakt'),
    'zh': ('探索', '资源', '联系我们'),
    'fr': ('Découvrir', 'Ressources', 'Contact'),
    'es': ('Explorar', 'Recursos', 'Contacto'),
    'pl': ('Oferta', 'Zasoby', 'Kontakt'),
    'sr': ('Понуда', 'Ресурси', 'Контакт'),
}
BACK_TO_TOP = {
    'en': 'Back to top', 'hr': 'Na vrh stranice', 'it': 'Torna in alto',
    'de': 'Nach oben', 'zh': '返回顶部', 'fr': 'Haut de page',
    'es': 'Volver arriba', 'pl': 'Wróć na górę strony', 'sr': 'На врх странице',
}
PORTAL_LABELS = {
    'en': 'Client login',
    'hr': 'Prijava za kupce',
    'it': 'Accesso clienti',
    'de': 'Kundenlogin',
    'zh': '客户登录',
    'fr': 'Connexion clients',
    'es': 'Acceso para clientes',
    'pl': 'Logowanie klientów',
    "sr": "Пријава за клијенте",
}
TOOL = 'tools/roller-specification.html'
INDEX = 'engineering/index.html'
SOLUTIONS = 'services/roller-applications.html'
CONTACT = 'contact-and-quote.html'
PRODUCTS = 'services/services.html'
SLEEVES = 'services/sleeve-coverings.html'
RUBBER = 'services/rubber-polyurethane-coverings.html'
REPAIR = 'services/new-cores-service.html'
TOPICS = {
    'rubber-roller-refurbishment': (REPAIR,'regrind-or-recover','finished'),
    'polyurethane-rollers': (RUBBER,'rubber-vs-polyurethane','grooved'),
    'epdm-rollers': (RUBBER,'epdm-vs-nbr','finished'),
    'aluminium-varnishing-rollers': ('industries/metal-packaging.html','cracking-and-swelling','silicone'),
    'flexographic-sleeves': (SLEEVES,'printing-sleeve-life','sleeves'),
    'roller-regrinding': (REPAIR,'measuring-a-roller','grooved'),
    'lamination-nip-rollers': ('industries/flexible-packaging.html','shore-hardness','finished'),
    'silicone-rollers': (RUBBER,'delamination','silicone'),
    'roller-repair': (REPAIR,'delamination','grooved'),
    'heatset-rollers': ('industries/offset-industry.html','shore-hardness','finished'),
    'replacement-roller-from-sample': (REPAIR,'measuring-a-roller','finished'),
    'corrugated-board-feed-rollers': ('industries/board-packaging.html','rubber-vs-polyurethane','grooved'),
    'printing-roller-repeat-marks': ('industries/label-printing-industry.html','cracking-and-swelling','finished')
}
GUIDES = {
    'measuring-a-roller':'roller-regrinding',
    'regrind-or-recover':'rubber-roller-refurbishment',
    'rubber-vs-polyurethane':'polyurethane-rollers',
    'shore-hardness':'lamination-nip-rollers',
    'epdm-vs-nbr':'epdm-rollers',
    'cracking-and-swelling':'aluminium-varnishing-rollers',
    'printing-sleeve-life':'flexographic-sleeves',
    'delamination':'roller-repair'
}
EXTRA = {'industries/food-industry.html':'silicone-rollers',
         'industries/board-packaging.html':'roller-regrinding',
         'industries/steel-industry.html':'polyurethane-rollers',
         'industries/label-printing-industry.html':'flexographic-sleeves',
         'industries/other-industries.html':'rubber-roller-refurbishment',
         'industries/industries.html':'lamination-nip-rollers'}
def article(slug):
    return ('engineering/' if slug in GUIDES else 'services/') + slug + '.html'

# Navigation, introduction, CTA and checklist copy in the page language.
UI = {
'en': [
'Engineering library','Practical guides to roller dimensions, surface wear, elastomer selection and print quality. Start with the question that brought you here.',
'Rollers by application','Find a covering or repair service for your production line and see which details to send with your enquiry.',
'Roller specification builder','Select a dimension on the drawing. Add the measurements you know and print the sheet or include it in a quote request.',
'What to include in your enquiry','What to check','Related resources','Build a specification','Request a Quote','Roller engineering',
'Which roller do you need?','Measure a roller, compare materials or find a service for your application.'],
'hr': [
'Tehnička knjižnica','Praktični vodiči za mjerenje valjaka, trošenje površine, odabir elastomera i kvalitetu tiska. Krenite od pitanja koje vas zanima.',
'Valjci prema primjeni','Pronađite oblogu ili uslugu popravka za svoju proizvodnu liniju i provjerite koje podatke poslati uz upit.',
'Izrada specifikacije valjka','Odaberite kotu na crtežu. Unesite poznate mjere pa ispišite specifikaciju ili je priložite upitu.',
'Što navesti u upitu','Što provjeriti','Povezani sadržaji','Izradite specifikaciju','Zatražite ponudu','Tehnika valjaka',
'Koji vam valjak treba?','Izmjerite valjak, usporedite materijale ili pronađite odgovarajuću uslugu.'],
'de': [
'Technische Bibliothek','Praxisleitfäden zu Walzenmaßen, Verschleiß, Elastomerauswahl und Druckqualität. Wählen Sie das passende Thema.',
'Walzen nach Anwendung','Finden Sie den passenden Bezug oder Reparaturservice für Ihre Anlage und erfahren Sie, welche Angaben wir für ein Angebot benötigen.',
'Walzenspezifikation erstellen','Wählen Sie ein Maß in der Zeichnung. Tragen Sie die bekannten Werte ein. Das Datenblatt können Sie ausdrucken oder Ihrer Anfrage beifügen.',
'Angaben für Ihre Anfrage','Prüfpunkte','Passend zum Thema','Spezifikation erstellen','Angebot anfordern','Walzentechnik',
'Welche Walze benötigen Sie?','Messen Sie Ihre Walze, vergleichen Sie Werkstoffe oder wählen Sie den passenden Service.'],
'it': [
'Biblioteca tecnica','Guide pratiche alle dimensioni dei rulli, all’usura delle superfici, alla scelta degli elastomeri e alla qualità di stampa. Scegli l’argomento che ti interessa.',
'Rulli per applicazione','Trova il rivestimento o il servizio di riparazione per la tua linea e verifica quali dati inviare con la richiesta.',
'Configura la scheda del rullo','Seleziona una quota sul disegno. Inserisci le misure note e stampa la scheda oppure allegala alla richiesta di preventivo.',
'Dati da includere nella richiesta','Cosa controllare','Approfondimenti','Crea la scheda','Richiedi un preventivo','Tecnica dei rulli',
'Quale rullo ti serve?','Misura il rullo, confronta i materiali o trova il servizio adatto alla tua applicazione.'],
'zh': [
'辊筒技术资料库','了解辊筒尺寸、表面磨损、弹性体选择和印刷质量。从您关心的技术问题开始查阅。',
'按用途选择辊筒','根据生产线的需求查找合适的包胶或维修服务，并了解询价时需要提供的资料。',
'辊筒规格填写工具','在图中选择尺寸并填写已知数据。您可以打印规格表，也可以将规格随询价单一起提交。',
'询价时请提供','检查要点','相关资料','填写规格表','询价','辊筒技术',
'您需要哪种辊筒？','测量辊筒、对比材料或按用途查找服务。'],
'fr': [
'Bibliothèque technique','Des guides pratiques sur les dimensions des rouleaux, l’usure, le choix des élastomères et la qualité d’impression. Choisissez le sujet qui vous intéresse.',
'Rouleaux par application','Trouvez le revêtement ou le service de réparation pour votre ligne et les données à joindre à votre demande.',
'Fiche technique du rouleau','Sélectionnez une cote sur le dessin. Indiquez les dimensions connues, puis imprimez la fiche ou joignez-la à votre demande de devis.',
'À préciser dans votre demande','Points à vérifier','Pour aller plus loin','Créer une fiche','Demander un devis','Technique des rouleaux',
'Quel rouleau vous faut-il ?','Mesurez votre rouleau, comparez les matériaux ou trouvez le service adapté à votre application.'],
'es': [
'Biblioteca técnica','Guías prácticas sobre dimensiones de rodillos, desgaste, selección de elastómeros y calidad de impresión. Elija el tema que le interese.',
'Rodillos por aplicación','Encuentre el recubrimiento o la reparación para su línea y descubra qué datos incluir en la solicitud.',
'Ficha técnica del rodillo','Seleccione una cota en el dibujo. Introduzca las medidas conocidas e imprima la ficha o adjúntela a su solicitud de presupuesto.',
'Datos para su solicitud','Puntos de revisión','Recursos relacionados','Crear ficha técnica','Solicitar presupuesto','Ingeniería de rodillos',
'¿Qué rodillo necesita?','Mida el rodillo, compare materiales o encuentre el servicio adecuado para su aplicación.'],
'pl': [
'Biblioteka techniczna','Praktyczne poradniki o wymiarach wałków, zużyciu powierzchni, doborze elastomerów i jakości druku. Wybierz interesujący Cię temat.',
'Wałki według zastosowania','Znajdź odpowiednią okładzinę lub usługę naprawy dla swojej linii i sprawdź, jakie dane podać w zapytaniu.',
'Specyfikacja wałka','Wybierz wymiar na rysunku. Wpisz znane wartości i wydrukuj kartę lub dołącz ją do zapytania ofertowego.',
'Dane do zapytania','Co sprawdzić','Powiązane materiały','Utwórz specyfikację','Zapytaj o ofertę','Technika wałków',
'Jakiego wałka potrzebujesz?','Zmierz wałek, porównaj materiały lub znajdź usługę odpowiednią dla swojego zastosowania.'],
"sr": ["Техничка библиотека", "Практични водичи за мерење ваљака, трошење површине, избор еластомера и квалитет штампе. Крените од питања које вас занима.", "Ваљци по намени", "Пронађите облогу или услугу поправке за своју производну линију и проверите које податке послати уз упит.", "Израда спецификације ваљка", "Изаберите коту на цртежу. Унесите познате мере па одштампајте спецификацију или је приложите упиту.", "Шта навести у упиту", "Шта проверити", "Повезани садржаји", "Израдите спецификацију", "Затражите понуду", "Техника ваљака", "Који вам ваљак треба?", "Измерите ваљак, упоредите материјале или пронађите одговарајућу услугу."]
}

def dom(s):
    return BeautifulSoup(s,'html.parser')

def underline(title,lang):
    a, sep, b = title.rpartition(' ')
    if lang=='zh' and len(b)>5:
        a,b=b[:-4],b[-4:]
    return esc(a+sep)+'<em class="rt-mark">'+esc(b)+'''<svg aria-hidden="true" viewBox="0 0 440 14" preserveAspectRatio="none"><path d="M1 8Q52 3 112 4L100 3Q177 1 236 4C305 5 371 1 431 6L422 7L440 9L421 9L428 11C276 5 140 10 14 11L21 10L0 11Z"/></svg></em>'''

class Resources:
    def __init__(self,lang,prefix,tags,version,translate):
        self.translate=translate
        self.intents={}
        self.lang,self.pre,self.tags,self.version=lang,prefix,tags,version
        self.ui=reference.titles(lang)+UI[lang][2:]
        self.pages={INDEX:self.ui[:2],SOLUTIONS:self.ui[2:4],TOOL:self.ui[4:6]}
        self.short,tools=et.labels(lang)
        self.pages.update(tools)
        self.pages[knives.FILE] = (knives.DATA[lang]['title'], knives.DATA[lang]['intro'])
        for page, i in knives.DETAILS.items():
            group=knives.DATA[lang]['groups'][i]
            self.pages[page]=(group['name'],group['summary'])
        self.pages[about.FILE]=about.labels(lang)[:2]
        for name, slugs in [('topics',TOPICS),('guides',GUIDES)]:
            rows=json.loads((HERE/(name+'.json')).read_text())
            for key in slugs:
                data=rows[key][lang]
                assert len(data)==9 and all(data), (key,lang)
                self.pages[article(key)]=data

    def url(self,file,lang=None):
        return self.pre[lang or self.lang]+'/'+file.removesuffix('index.html')

    def button(self,file,title=None,kind=''):
        label=title or self.pages[file][0]
        return f'<a class="rr-go {kind}" href="{self.url(file)}">{esc(label)}<span aria-hidden="true">↗</span></a>'

    def related(self,files):
        links=''.join(self.button(f) for f in dict.fromkeys(files))
        return f'<nav class="rr-related" aria-label="{esc(self.ui[8])}"><h2>{esc(self.ui[8])}</h2><div>{links}</div></nav>'

    def quote_links(self,d,file):
        # Put only a public catalogue key in the URL, never customer input.
        # Each translated contact form resolves it against its own language.
        if not file.startswith(('services/', 'industries/', 'uvex-safety-equipment/')):
            return
        if file in (PRODUCTS, SOLUTIONS, 'industries/industries.html'):
            return
        key=Path(file).stem
        sections={
            REPAIR: ('new-cores','balancing','core-repair','grooving','regrinding'),
            'services/rubber-seals.html': ('rubber','ptfe','flat','polyurethane','parts')
        }.get(file,())
        count=0
        for a in d.find_all('a',href=self.url(CONTACT)):
            intent=key
            label=d.h1.get_text(' ',strip=True)
            if sections and a.find_parent(class_='button-group-3'):
                intent+='-'+sections[count]
                label=a.find_previous('h3').get_text(' ',strip=True)
                count+=1
            previous=self.intents.setdefault(intent,label)
            assert 0<len(label)<=250 and previous==label
            a['href']=self.url(CONTACT)+'#for-'+intent
        assert count==len(sections), (file,count)

    def augment(self,d,file):
        # Add crawlable links to the Webflow export without altering product photos.
        ui=self.ui
        menu=d.select_one('.products-menu-links')
        assert menu,file
        # A second Webflow dropdown keeps both groups keyboard- and touch-accessible.
        # Clone the toggle, leaving its unique interaction ID on Products only.
        tools=deepcopy(menu.find_parent(class_='w-dropdown'))
        tools.attrs.pop('data-w-id',None)
        tools.select_one('.w-dropdown-toggle > div').string=self.short
        choices=tools.select_one('.products-menu-links')
        choices.clear()
        choices['class']=['rr-tools-menu']
        for dest in (et.HUB, TOOL, INDEX):
            kind='et-nav products-menu-overview' if dest==et.HUB else 'rr-menu'
            link=d.new_tag('a',href=self.url(dest),attrs={'class':'products-menu-link w-dropdown-link '+kind})
            link.string=self.pages[dest][0]
            choices.append(link)
        d.select('.nav-menu-list > a.nav-link-4')[-1].insert_before(tools)
        # Webflow moves the mobile menu into its own overlay. Keep the floating
        # link independent so it remains available when the menu is closed.
        login_label=PORTAL_LABELS[self.lang]
        def login_link(classes):
            link=d.new_tag('a',href=PORTAL,attrs={
                'class':classes, 'aria-label':login_label, 'title':login_label, 'referrerpolicy':'no-referrer'
            })
            link.append(dom('''<svg width="19" height="19" viewBox="0 0 24 24"
                fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"
                aria-hidden="true"><circle cx="12" cy="7.5" r="4"/>
                <path d="M4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1"/></svg>''').svg)
            link.append(login_label)
            return link
        d.select_one('.navbar .nav-menu-list').append(login_link('nav-link-4 w-nav-link rr-login'))
        d.select_one('#rt-consent').insert_before(login_link(
            'uui-button is-button-large white reverse-colour w-inline-block rr-login rr-login-float'
        ))
        applications=d.new_tag('a',href=self.url(SOLUTIONS),attrs={'class':'products-menu-link w-dropdown-link rr-menu'})
        applications.string=self.pages[SOLUTIONS][0]
        menu.append(applications)
        d.head.append(d.new_tag('link',rel='stylesheet',href='/css/resources.css?v='+self.version('resources.css')))
        if file==SLEEVES:
            # Some legacy dual units use a conflicting conversion. Show their original
            # metric source only. Leave vendor tolerances, limits and notes intact.
            import re
            incorrect=r'1[.,]373|21[.,]569|196[.,]078|17[.,]647|137[.,]255|4[.,]72(?![0-9])'
            for node in list(d.find_all(string=re.compile(incorrect))):
                if 'mm' not in node or node.parent.name in ('script','style'):
                    continue
                raw=str(node)
                if re.search(r'4[.,]72(?![0-9])',raw):
                    raw=re.sub(r'\s*/{1,2}\s*4[.,]72\s*(?:"|″|英寸|inches|in\b|pulgadas|cala)', '',raw)
                else:
                    raw=re.split(r'\s*/{1,2}\s*',raw,maxsplit=1)[0]
                node.replace_with(raw)
        if file==PRODUCTS:
            desc=d.select_one('.feature-outline-s .paragraph-regular')
            if desc:
                desc.string={
                    'en':'Compare rubber and polyurethane roller coverings for printing, packaging and industrial handling by hardness, material and finish.',
                    'hr':'Usporedite gumene i poliuretanske obloge valjaka za tisak, ambalažu i transport prema tvrdoći, materijalu i završnoj obradi.',
                    'de':'Vergleichen Sie Gummi- und Polyurethanbezüge für Druck, Verpackung und Fördertechnik nach Härte, Werkstoff und Oberfläche.',
                    'it':'Confronta i rivestimenti in gomma e poliuretano per stampa, imballaggio e movimentazione in base a durezza, materiale e finitura.',
                    'zh':'按硬度、材料和表面处理方式，对比适用于印刷、包装与工业输送的橡胶及聚氨酯辊筒包胶。',
                    'fr':'Comparez les revêtements en caoutchouc et en polyuréthane pour l’impression, l’emballage et la manutention selon la dureté, la matière et la finition.',
                    'es':'Compare los recubrimientos de caucho y poliuretano para impresión, embalaje y transporte industrial según su dureza, material y acabado.',
                    'pl':'Porównaj gumowe i poliuretanowe okładziny wałków do druku, produkcji opakowań i transportu pod kątem twardości, materiału i wykończenia.',
                    "sr": "Упоредите гумене и полиуретанске облоге ваљака за штампу, амбалажу и транспорт према тврдоћи, материјалу и завршној обради."
                }[self.lang]
        if file==CONTACT:
            d.select_one('.contact11_content').insert_before(dom('<div class="et-batch-link">'+self.button(et.BATCH)+'</div>'))
            d.head.append(d.new_tag('script',src='/js/spec.js?v='+self.version('spec.js'),attrs={'defer':''}))
        if file=='index.html':
            block=f'<section class="rr-feature"><div><h2>{ui[12]}</h2><p>{ui[13]}</p></div><div>{self.button(et.HUB,kind="rr-primary")}{self.button(TOOL)}{self.button(INDEX)}{self.button(SOLUTIONS)}</div></section>'
            d.select_one('#roller-layers').insert_after(dom(block))
        else:
            related=[article(key) for key,(f,_,_) in TOPICS.items() if f==file]
            if file in EXTRA:
                related.append(article(EXTRA[file]))
            if file==PRODUCTS:
                related=[SOLUTIONS,INDEX]
            if file==REPAIR:related.extend([et.BATCH,et.DOWNTIME])
            if file==RUBBER:related.append(et.MATERIAL)
            if file==SLEEVES:related.append(et.DEFECT)
            if file.startswith('industries/'):related.append(et.MACHINE)
            if related:
                d.select_one('.uui-page-padding').insert_before(dom(self.related(related+[TOOL])))
        self.footer(d)
        knives.navigation(d, self, file)

    def footer(self,d):
        # Retain the exported local links, current-page markers, logo and legal controls.
        top=d.select_one('.uui-footer04_top-wrapper')
        root=top.find_parent(class_='uui-page-padding')
        if root.parent.name!='footer':
            root.name='footer'
        root['class'].append('rt-site-footer')
        brand=d.new_tag('div',attrs={'class':'rr-footer-brand'})
        logo=top.select_one('.uui-footer04_logo-link')
        logo.wrap(brand)
        line=d.new_tag('p',attrs={'class':'rr-footer-maker'})
        line.string=self.translate('We manufacture and refurbish industrial rollers.')
        brand.append(line)
        intro,library,contact=FOOTER_LABELS[self.lang]
        def heading(title):
            tag=d.new_tag('h2',attrs={'class':'rr-footer-heading'})
            tag.string=title
            return tag
        def group(links, title):
            section=d.new_tag('nav',attrs={'class':'rr-footer-group','aria-label':title})
            links.wrap(section)
            links.insert_before(heading(title))
        # The knife category joins the other three product links in knives.navigation.
        group(top.select_one('.uui-footer04_link-list'),intro)
        tools=d.new_tag('div',attrs={'class':'uui-footer04_link-list'})
        for url,label,kind in [(self.url(et.HUB),self.pages[et.HUB][0],'rr-footer'),
                               (self.url(INDEX),self.ui[0],'rr-footer'),
                               (self.url(about.FILE),about.labels(self.lang)[0],'rt-about-link'),
                               (PORTAL,PORTAL_LABELS[self.lang],'rr-login')]:
            a=d.new_tag('a',href=url,attrs={'class':['uui-footer04_link',kind]})
            if url==PORTAL:
                a['referrerpolicy']='no-referrer'
            a.string=label
            tools.append(a)
        top.append(tools)
        group(tools,library)
        address=dom('''
          <address class="rr-footer-contact">
            <a class="uui-footer04_link" href="mailto:info@rollertechnic.hr">
              <svg width="18" height="18" viewBox="0 0 24 24" stroke="currentColor" fill="none"
                stroke-width="1.8" stroke-linejoin="round" aria-hidden="true">
                <rect x="2" y="4.5" width="20" height="15" rx="2"/><path d="m3 6 9 7 9-7"/>
              </svg>info@rollertechnic.hr</a>
            <a class="uui-footer04_link" href="tel:+385993097267">
              <svg width="18" height="18" viewBox="0 0 24 24" stroke="currentColor" fill="none"
                stroke-width="1.8" stroke-linejoin="round" aria-hidden="true">
                <path d="M3 4.5 6.5 2l4 5-2.3 2.6a14 14 0 0 0 6.2 6.2L17 13.5l5 4-2.5 3.5C12 22 2 12 3 4.5Z"/>
              </svg>+385 99 309 7267</a>
          </address>''').address
        reach=d.new_tag('div',attrs={'class':'rr-reach'})
        reach.append(heading(contact))
        reach.append(address)
        social=top.select_one('.uui-footer04_social-list').extract()
        linkedin=social.select_one('a')
        linkedin['rel']='noopener noreferrer'
        linkedin.append('LinkedIn')
        reach.append(social)
        brand.append(reach)
        dial=dom('''<div class="rr-dial">
          <button type="button" class="rr-to-top" hidden>
            <svg width="24" height="24" viewBox="0 0 24 24" stroke="currentColor"
              stroke-linecap="round" stroke-linejoin="round" stroke-width="1.9"
              fill="none" aria-hidden="true"><path d="M12 20V4m-7 7 7-7 7 7"/></svg>
          </button>
        </div>''').div
        dial.button['aria-label']=dial.button['title']=BACK_TO_TOP[self.lang]
        top.append(dial)

    def listing(self,keys):
        cards=[]
        for i,key in enumerate(keys,1):
            file=article(key)
            title,desc=self.pages[file][:2]
            cards.append(f'''<a href="{self.url(file)}" class="rr-card">
            <div class="rr-count" aria-hidden="true">{i:02d}<span>↗</span></div>
            <h2>{esc(title)}</h2><p>{esc(desc)}</p></a>''')
        return '<div class="rr-grid">'+''.join(cards)+'</div>'

    def detail(self,file):
        key=Path(file).stem
        is_guide=key in GUIDES
        match=GUIDES[key] if is_guide else key
        parent,guide,pic=TOPICS[match]
        source=Path(self.url(parent).lstrip('/'))
        parent_title=dom(source.read_text()).h1.get_text(' ',strip=True)
        u=self.ui
        _,_,h2,p,h3,q,*items=map(esc,self.pages[file])
        points=''.join('<li>'+s+'</li>' for s in items)
        trail=[article(match if is_guide else guide),INDEX if is_guide else SOLUTIONS,TOOL]
        trail.append({
            'epdm-vs-nbr':et.MATERIAL,'rubber-vs-polyurethane':et.MATERIAL,
            'delamination':et.DEFECT,'cracking-and-swelling':et.DEFECT,
            'printing-sleeve-life':et.DOWNTIME,'regrind-or-recover':et.BATCH,
            'shore-hardness':et.MACHINE,'measuring-a-roller':et.PASS,
        }[guide])
        if key == 'printing-roller-repeat-marks':
            trail = [et.DEFECT, article('measuring-a-roller'), article('roller-repair'), TOOL]
        elif key == 'corrugated-board-feed-rollers':
            trail = [et.BATCH, et.MATERIAL, article(guide), SOLUTIONS]
        elif key == 'replacement-roller-from-sample':
            trail = [article(guide), article('roller-repair'), SOLUTIONS, TOOL]
        elif key == 'measuring-a-roller':
            trail.append(article('replacement-roller-from-sample'))
        elif key == 'aluminium-varnishing-rollers':
            trail.extend([article('epdm-vs-nbr'), et.MATERIAL])
        elif key == 'epdm-rollers':
            trail.append(article('aluminium-varnishing-rollers'))
        elif key == 'rubber-roller-refurbishment':
            trail.append(article('replacement-roller-from-sample'))
        copy=f'''<div class="rr-article"><article>
         <h2>{h2}</h2><p>{p}</p><h2>{h3}</h2><p>{q}</p>
         {self.button(parent,parent_title)}
        </article><aside><div class="rr-check">
        <h2>{u[7 if is_guide else 6]}</h2><ul>{points}</ul>
        {self.button(TOOL,u[9],"rr-primary")}{self.button(CONTACT,u[10])}
        </div></aside></div>'''
        return copy+self.related(trail),pic

    def create(self,file,template):
        # Reuse the translated header, footer, theme, analytics consent and navigation.
        d=BeautifulSoup(template,'html5lib')
        lang=self.lang
        u=self.ui
        url=BASE+self.url(file)
        title,desc=self.pages[file][:2]
        head=title+' | Roller Technic'
        guide=file.startswith('engineering/')
        index=file in (INDEX,SOLUTIONS,et.HUB)
        tool=file in et.ROUTES[1:]
        parent=et.HUB if tool else (INDEX if guide else SOLUTIONS)
        pic='finished'
        specific=file in knives.DETAILS
        blade=file==knives.FILE or specific
        company=file==about.FILE
        if company:
            d.head.append(d.new_tag('link',rel='stylesheet',href='/css/about.css?v='+self.version('about.css')))
        elif blade:
            d.head.append(d.new_tag('link',rel='stylesheet',href='/css/bladeconfig.css?v='+self.version('bladeconfig.css')))
            d.head.append(d.new_tag('script',src='/js/bladeconfig.js?v='+self.version('bladeconfig.js'),attrs={'defer':'','data-cfasync':'false'}))
            pic='knives'
            workshop.local_menu(d)
            d.head.append(d.new_tag('link',rel='stylesheet',href='/css/knives.css?v='+self.version('knives.css')))
        elif file==TOOL:
            content=spec.render(lang)+self.related([article('measuring-a-roller'),et.MATERIAL,et.BATCH,et.HUB])
            d.head.append(d.new_tag('link',rel='stylesheet',href='/css/spec.css?v='+self.version('spec.css')))
            d.head.append(d.new_tag('script',src='/js/spec.js?v='+self.version('spec.js'),attrs={'defer':''}))
        elif file in et.ROUTES:
            next_steps={
                et.HUB:[INDEX,SOLUTIONS],
                et.MACHINE:[TOOL,et.MATERIAL,et.DEFECT],
                et.MATERIAL:[article('epdm-vs-nbr'),article('rubber-vs-polyurethane'),TOOL],
                et.DEFECT:[article('printing-roller-repeat-marks'),article('cracking-and-swelling'),article('regrind-or-recover'),et.MATERIAL],
                et.DOWNTIME:[article('printing-sleeve-life'),et.BATCH,et.PASS],
                et.BATCH:[article('measuring-a-roller'),et.PASS,TOOL],
                et.PASS:[article('measuring-a-roller'),et.BATCH,TOOL],
            }
            content=et.render(self,d,file)+self.related(next_steps[file]+([et.HUB] if tool else []))
        elif index:
            if guide:
                d.head.append(d.new_tag('link',rel='stylesheet',href='/css/reference.css?v='+self.version('reference.css')))
                d.head.append(d.new_tag('script',src='/js/reference.js?v='+self.version('reference.js'),attrs={'defer':'','data-cfasync':'false'}))
                content=reference.centre(self)
            else:
                content=self.listing(TOPICS)
            content+=self.related([et.HUB,TOOL,SOLUTIONS if guide else INDEX])
            pic='grooved' if guide else 'finished'
        else:
            content,pic=self.detail(file)
        sub=esc(u[11] if index else self.pages[parent][0])
        if tool:sub=f'<a href="{self.url(et.HUB)}">← {sub}</a>' 
        lead=f'''<header class="rr-header"><div class="rr-kicker">{sub}</div>
          <h1>{underline(title,lang)}</h1><p>{esc(desc)}</p></header>'''
        d.select_one('body > .rr-related').decompose()
        if company:
            main=about.render(self,underline(title,lang))
            d.body['data-rt-inner']='about'
        elif blade:
            if specific:
                main=knives.detail(self,file,underline(title,lang),self.url(CONTACT))
                intent='industrial-knives-'+knives.SLUGS[knives.DETAILS[file]]
                for link in d.find_all('a',href=self.url(CONTACT)):
                    link['href']=self.url(CONTACT)+'#for-'+intent
            else:
                main=knives.render(self, underline(title,lang), self.url(CONTACT))
            d.body['data-rt-inner']='industrial-knives'
        else:
            main='<main class="rt-res">'+lead+content+'</main>'
            d.body['data-rt-inner']='specification' if file==TOOL else 'engineering'
        for sheet in d.select('link[href^="/css/families.css"]'):sheet.decompose()
        d.select_one('.products-section-main').replace_with(dom(main))
        d.title.string=head
        d.select_one('link[rel=canonical]')['href']=url
        for a in d.select('a.w--current'):
            a['class'].remove('w--current')
            a.attrs.pop('aria-current',None)
        if file in et.ROUTES:
            nav=d.select_one('.et-nav')
            nav['class'].append('w--current')
            if file==et.HUB:nav['aria-current']='page'
        for a in d.select('.rr-menu, .rt-knife-link'):
            if a['href']==self.url(file):a['aria-current']='page'
        tags={**{v:k for k,v in self.tags.items()},'x-default':'en'}
        for a in d.select('link[hreflang],.rt-prefs a[hreflang]'):
            dest=self.url(file,tags[a['hreflang']])
            a['href']=BASE+dest if a.name=='link' else dest
        d.select_one('meta[name="description"]')['content']=desc
        crumbs=d.select_one('.site-breadcrumb ol')
        home=crumbs.a.get_text(strip=True)
        crumbs.clear()
        chain=[(home,'')]
        if blade:chain.append((d.select_one('.products-menu-overview').get_text(strip=True), PRODUCTS))
        elif not index and not company:chain.append((self.pages[parent][0],parent))
        if specific:chain.append((self.pages[knives.FILE][0],knives.FILE))
        chain.append((title,file))
        trail=[]
        for i,(label,f) in enumerate(chain,1):
            target=self.url(f)
            li=d.new_tag('li')
            tag=d.new_tag('span',attrs={'aria-current':'page'}) if f==file else d.new_tag('a',href=target)
            tag.string=label
            li.append(tag)
            crumbs.append(li)
            trail.append({'@type':'ListItem','position':i,'name':label,'item':BASE+target})
        script=d.select_one('script[type="application/ld+json"]')
        graph=json.loads(script.string)
        for item in graph['@graph']:
            if item['@type']=='WebPage':
                item.update({'@id':url+'#webpage','url':url,'name':head,'description':desc})
                if index or file==knives.FILE:item['@type']='CollectionPage'
                if file==SOLUTIONS:
                    item['mainEntity']={
                        '@type':'ItemList','name':title,'numberOfItems':len(TOPICS),
                        'itemListElement':[
                            {'@type':'ListItem','position':i,'name':self.pages[article(slug)][0],
                             'url':BASE+self.url(article(slug))}
                            for i,slug in enumerate(TOPICS,1)
                        ]
                    }
                if file==knives.FILE:item['mainEntity']=knives.item_list(lang,url)
                if specific:item['mainEntity']=knives.entity(lang,file,url)
                if company:
                    item['@type']='AboutPage'
                    item['mainEntity']={'@id':BASE+'/#organization'}
                if guide and not index:item['@type']='TechArticle'
                if file.startswith('services/') and Path(file).stem in TOPICS:
                    item['mainEntity']={
                        '@type':'Service','@id':url+'#service','url':url,
                        'name':title,'description':desc,
                        'provider':{'@id':BASE+'/#organization'}
                    }
            if item['@type']=='BreadcrumbList':item['itemListElement']=trail
        script.string=json.dumps(graph,ensure_ascii=False).replace('</','<\\/')
        out=Path(self.pre[lang].lstrip('/'))/file
        out.parent.mkdir(exist_ok=True,parents=True)
        if file in et.ROUTES or guide:
            workshop.setup(d,self,file==et.HUB)
        self.quote_links(d,file)
        seo.publish(d,file,self.translate,pic,article=guide and not index)
        out.write_text(str(d))
        return url

    def publish(self):
        template=Path(self.url(PRODUCTS).lstrip('/')).read_text()
        urls=[self.create(file,template) for file in self.pages]
        contact=Path(self.url(CONTACT).lstrip('/'))
        d=BeautifulSoup(contact.read_text(),'html.parser')
        product=d.select_one('#q-product')
        product['data-products']=json.dumps(self.intents,ensure_ascii=False)
        product['data-knife-guide']=knives.DATA[self.lang]['advice']
        product['data-knife-page']=self.url(knives.FILE)
        contact.write_text(str(d))
        return urls


def proofread(d,file):
    fixes={
        'Veri good':'Very good', 'Conductiv compound':'Conductive compound',
        'INCKING':'INKING', 'VARNICHING':'VARNISHING',
        'PU-Lochzunge für Wandstärke ab 7,5 [mm]':'PU register tab for wall thicknesses of 7.5 mm and above'
    }
    for node in list(d.find_all(string=True)):
        if node.parent.name in ('script','style'):continue
        before=str(node)
        after=before
        for old,new in fixes.items():after=after.replace(old,new)
        if before!=after:node.replace_with(after)


def legacy():
    # GitHub Pages cannot configure HTTP redirects. Fixed zero-delay redirects
    # keep historical backlinks useful even when JavaScript is disabled.
    redirects=[('en/index.html','/','en'),('en/home/index.html','/','en'),
               ('products/index.html','/'+PRODUCTS,'en')]
    for lang in et.LANGS:
        folder='' if lang=='en' else lang+'/'
        redirects.append((folder+'tools/lifetime-cost.html','/'+folder+et.DOWNTIME,lang))
    for source,target,lang in redirects:
        out=Path(source)
        out.parent.mkdir(parents=True,exist_ok=True)
        if out.exists():
            raise ValueError('Legacy page already exists: '+source)
        out.write_text(f'''<!doctype html><html lang="{'zh-Hans' if lang=='zh' else 'sr-Cyrl' if lang=='sr' else lang}"><head><meta charset="utf-8">
<title>Roller Technic</title><link rel="canonical" href="{BASE+target}">
<meta http-equiv="refresh" content="0; url={target}"></head>
<body><a href="{target}">Roller Technic</a></body></html>''')
