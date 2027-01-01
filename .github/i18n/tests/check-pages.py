"""Check a generated site. Run from its root using the same deps as build.py."""
from pathlib import Path
from hashlib import sha256
from bs4 import BeautifulSoup
from urllib.parse import urljoin,urlsplit
import json
import re
import xml.etree.ElementTree as xml

host='https://rollertechnic.hr'
urls=[v.text for v in xml.parse('sitemap.xml').findall('.//{*}loc')]
pages=set(urls)
codes={'en':'','hr':'/hr','de':'/de','it':'/it','zh-Hans':'/zh','fr':'/fr','pl':'/pl','es':'/es','sr-Cyrl':'/sr'}
assert len(urls)==len(pages)==len(codes)*(47+16+1+3)
titles=set()
descriptions=set()
links=0
cards=set()
navigation={url:set() for url in urls}
by_lang={lang:set() for lang in codes}
consent=Path("js/rt-consent.js").read_bytes()
consent_src="/js/rt-consent.js?v="+sha256(consent).hexdigest()[:12]
assert b'if (fromFooter) settings.focus({preventScroll: true})' in consent
assert b'settings.focus();' not in consent

def check_preview(d,url,title,desc):
    def meta(key):
        attr='property' if key.startswith('og:') else 'name'
        tags=d.head.find_all('meta',attrs={attr:key})
        assert len(tags)==1 and tags[0].get('content'),(url,key)
        return tags[0]['content']
    assert not d.head.select('meta[property^="twitter:"]'),url
    assert meta('twitter:card')=='summary_large_image',url
    assert meta('og:title')==meta('twitter:title')==title,url
    assert meta('og:description')==meta('twitter:description')==desc,url
    assert meta('og:image:type')=='image/jpeg',url
    assert meta('og:image:width')=='1200' and meta('og:image:height')=='630',url
    assert meta('og:image:alt')==meta('twitter:image:alt'),url
    image=meta('og:image')
    assert image==meta('twitter:image') and image.startswith(host+'/images/social/'),url
    if image not in cards:
        data=Path(urlsplit(image).path[1:]).read_bytes()
        # Baseline or progressive JPEG. SOF contains precision, height and width.
        assert data.startswith(b'\xff\xd8') and data.endswith(b'\xff\xd9'),image
        assert re.search(rb'\xff[\xc0\xc2]..\x08\x02\x76\x04\xb0',data,re.S),image
        cards.add(image)
    return image

for url in urls:
    name=urlsplit(url).path
    file=Path(name[1:]+('index.html' if name.endswith('/') else ''))
    d=BeautifulSoup(file.read_bytes(),'html.parser')
    lang=d.html['lang']
    assert name.startswith(codes[lang]+'/')
    by_lang[lang].add(url)
    key=name[len(codes[lang]):]
    if key.endswith('/sleeve-coverings.html'):
        copy=d.get_text()
        assert '[M]' not in copy and '14" - 30"' not in copy, url
        red=d.select_one('tr[data-code="A-EU RED"]')
        assert red and '60–90 ± 3 Shore A' in red.get_text(),url
    if key.startswith('/industries/'):
        copy=d.get_text()
        if lang == 'zh-Hans':
            for p in d.select('p'):
                assert not re.search(r'[一-鿿] +[一-鿿]',p.get_text()),url
        for typo in ('rolelrs','INCKING','VARNICHING','speedsIncrease','IPAR HYDROFILMcoverings','stabilityWorking'):
            assert typo not in copy,(url,typo)
    if key=='/':
        content=d.select_one('.rt-home-content')
        assert content and d.select_one('link[href^="/css/homebody.css?v="]'),url
        assert d.select_one('[data-rt-hero] .rt-hero-rollers') and d.select_one('.header-logo-grid'),url
        sections=['.products-section-homepage','#industries','#roller-layers',
                  '.rr-feature','.cleanup-uvex','.cta-section-bottom-page']
        assert content.find_all(recursive=False)==[content.select_one(k) for k in sections],url
        assert len(content.select('#industries a.rt-sector'))==3,url
    if key=='/services/services.html':
        gallery=d.select_one('.products-section-main .section_gallery8')
        assert gallery and len(json.loads(gallery.select_one('.gallery8_component')['data-labels']))==5,url
        slides=gallery.select('a.w-lightbox')
        assert len(slides)==4 and d.select_one('script[src^="/js/motion.js"]'),url
        for link,kind in zip(slides,('finished','grooved','sleeves','silicone')):
            data=json.loads(link.select_one('.w-json').string)
            assert data['group']=='roller-examples' and data['items'][0]['caption'],url
            assert data['items'][0]['url']==link.img['src']==f'/images/rt-{kind}.webp',url
            assert link['aria-label'] and link.select_one('.gallery-caption').get_text(strip=True),url
    else:
        assert not d.select_one('.section_gallery8'),url
    assert d.select_one('link[rel=canonical]')['href']==url,url
    assert d.select_one('meta[property="og:url"]')['content']==url
    title=d.title.get_text(strip=True)
    desc=d.select_one('meta[name="description"]')['content']
    assert title and title not in titles,(url,title)
    assert desc and desc not in descriptions,(url,desc)
    image=check_preview(d,url,title,desc)
    ids=[el['id'] for el in d.find_all(id=True)]
    assert len(ids)==len(set(ids)),url
    if key=='/':
        assert image.endswith('/industrial-rollers.jpg'),url
    if key=='/services/sleeve-coverings.html':
        assert image.endswith('/printing-sleeves.jpg'),url
    glasses = d.select('.navbar a.nav-link-4[href$="/uvex-safety-equipment/uvex.html"],footer a[href$="/uvex-safety-equipment/uvex.html"]')
    assert len(glasses)==2 and len({a.get_text(strip=True) for a in glasses})==1 and glasses[0].get_text(strip=True)!='uvex',url
    if key.startswith('/uvex-safety-equipment/'):
        assert key=='/uvex-safety-equipment/uvex.html' and image.endswith('/safety-glasses.jpg'),url
        eye_cards=d.select('.eye-card[data-kind]')
        assert len(eye_cards)==34 and not d.select('[data-eye-filter],.eye-card[data-group]'),url
        rx_label=d.select_one('.eye-caption .eye-rx').get_text(strip=True)
        assert rx_label and all(card.select_one('.eye-caption .eye-rx').get_text(strip=True)==rx_label
                                and rx_label in card.select_one('.eye-info p').get_text() for card in eye_cards),url
        assert d.select_one('video[muted][playsinline][src="/videos/uvex-100.mp4"]'),url
        for el in d.select('.eyewear img, .eyewear video'):
            assert el['src'].startswith(('/videos/', '/images/')) and Path(el['src'][1:]).is_file(),el['src']
        quote=BeautifulSoup(Path(codes[lang].strip('/'),'contact-and-quote.html').read_text(),'html.parser')
        intents=json.loads(quote.select_one('#q-product')['data-products'])
        assert len(d.select('a.eye-quote'))==54,url
        assert d.select_one('.eye-actions a[href$="contact-and-quote.html?type=glasses"]'),url
        for link in d.select('a.eye-quote'):
            assert urlsplit(link['href']).query=='type=glasses',url
            assert intents[link['href'].split('#for-')[1]].startswith('uvex '),url
    knife_path=codes[lang]+'/services/industrial-knives.html'
    assert [a['href'] for a in d.select('.navbar a.rt-knife-link,footer a.rt-knife-link')]==[knife_path]*2,url
    if key=='/about.html':
        story=d.select_one('main.rt-story')
        assert story and len(story.select('.rt-path article'))==3,url
        assert story.select_one('a[href="'+codes[lang]+'/contact-and-quote.html"]'),url
        assert not d.select('.rt-region, .rt-map, script[src*="/js/about.js"]'),url
    if key in ('/','/services/services.html'):
        assert d.select_one(f'a.rt-knife-tile[href="{knife_path}"],.rt-knife-tile a[href="{knife_path}"]'),url
    assert d.select_one('script[src^="/js/finder.js?v="]'),url
    assert d.select_one('footer .rt-about-link')['href']==codes[lang]+'/about.html',url
    if key in ('/','/services/services.html'):
        assert len(d.select('.rt-families .rf-card'))==4 and d.select_one('.rt-families a.rf-repair'),url
    if key.startswith('/industries/'):
        assert len(d.select('.rf-line a.rf-blade'))==2,url
    if key in ('/services/rubber-polyurethane-coverings.html','/services/sleeve-coverings.html'):
        assert len(d.select('.mt-compare > table tbody tr'))==len(d.select('.faq-item[id^=material-]'))>10,url
        assert '35 -. 60 SHA' not in d.get_text(),url
        quote=BeautifulSoup(Path(codes[lang].strip('/'),'contact-and-quote.html').read_text(),'html.parser')
        intents=json.loads(quote.select_one('#q-product')['data-products'])
        for row in d.select('.mt-compare > table tbody tr'):
            item=d.select_one(row.a['href'])
            q=item.select_one('.mt-quote')['href'].split('#for-')[1]
            assert intents[q]==row.td.get_text(strip=True)+' · '+row['data-code'], (url,q)

    if key.startswith('/services/industrial-knives/'):
        assert d.select_one('.kn-single #blade-config')['data-slug']==file.stem,url
        assert d.select_one('.kn-single .kn-hero a[href$="#for-industrial-knives-'+file.stem+'"]'),url
        assert len(d.select('.kn-related a'))==2,url
    if name==knife_path:
        assert image.endswith('/industrial-knives.jpg'),url
        knife_cards=d.select('.rt-knives .kn-card')
        assert len(knife_cards)==len(d.select('.rt-knives .kn-card details'))==16,url
        anchors=[a['href'] for a in d.select('.kn-index nav a')]
        assert sorted(anchors)==sorted('#'+card['id'] for card in knife_cards),url
        assert d.select_one('.kn-services h2').get_text(strip=True) and d.select_one('.kn-services p').get_text(strip=True),url
        assert len(d.select('.rt-knives tbody tr'))==11,url
        quote=BeautifulSoup(Path(codes[lang].strip('/'),'contact-and-quote.html').read_text(),'html.parser')
        intents=json.loads(quote.select_one('#q-product')['data-products'])
        title=d.h1.get_text(' ',strip=True)
        assert intents['industrial-knives']==title,url
        contact=codes[lang]+'/contact-and-quote.html#for-'
        assert len(d.select(f'.rt-knives a[href="{contact}industrial-knives"]'))==2,url
        for n,card in enumerate(knife_cards,1):
            intent='industrial-knives-'+card['id']
            assert card.select_one('.kn-ask')['href']==contact+intent,url
            assert intents[intent]==title+' · '+card.h3.get_text(strip=True),url
            assert card.h3.a['href']==knife_path[:-5]+'/'+card['id']+'.html',url
            assert card.img['src']==f'/images/blade-{n}.svg',url
            assert all(el.get_text(strip=True) for el in card.select('dd')),url
            assert bool(card.select('.kn-grades a'))==(n<=9),url
        for link in d.select('.rt-knives a[href^="#"]'):
            assert d.find(id=link['href'][1:]),(url,link['href'])
        for img in d.select('.rt-knives img'):
            assert img['src'].startswith('/images/') and Path(img['src'][1:]).is_file(),(url,img['src'])
        suffix={'hr':'nozevi','en':'knives'}.get(lang,'knives-'+codes[lang].strip('/'))
        pdf='/documents/roller-technic-'+suffix+'.pdf'
        downloads=d.select('.rt-knives a[download]')
        assert len(downloads)==2,url
        for link in downloads:
            assert link['href']==pdf and link['hreflang']==lang and link['type']=='application/pdf',url
            assert link.get_text(strip=True) and '· EN' not in link.get_text(strip=True),url
        assert Path(pdf[1:]).read_bytes().startswith(b'%PDF-'),pdf
    if key=='/services/roller-applications.html':
        nodes=json.loads(d.select_one('script[type="application/ld+json"]').string)['@graph']
        listing=next(node for node in nodes if node['@type']=='CollectionPage')['mainEntity']
        assert listing['numberOfItems']==len(d.select('.rr-grid > .rr-card'))==13,url
        assert [x['url'] for x in listing['itemListElement']]==[host+a['href'] for a in d.select('.rr-grid > .rr-card')],url
    if key in ('/services/replacement-roller-from-sample.html','/services/corrugated-board-feed-rollers.html',
               '/services/printing-roller-repeat-marks.html'):
        assert len(d.select('.rr-check li')) == 3,url
        intent = file.stem
        target = codes[lang] + '/contact-and-quote.html#for-' + intent
        assert d.select_one('.rr-check a[href="'+target+'"]'),url
        quote = BeautifulSoup(Path(codes[lang].strip('/'),'contact-and-quote.html').read_text(),'html.parser')
        assert json.loads(quote.select_one('#q-product')['data-products'])[intent] == d.h1.get_text(' ',strip=True),url
        assert any(record[0]==name and record[5]==target for record in json.loads(Path(
            'js/finder-'+(codes[lang][1:] or 'en')+'.json').read_text())),url
        nodes = json.loads(d.select_one('script[type="application/ld+json"]').string)['@graph']
        service = next(node for node in nodes if node['@type']=='WebPage')['mainEntity']
        assert service['@type']=='Service' and service['provider']['@id']==host+'/#organization',url
        assert service['url']==url and service['description']==desc,url
    if key=='/services/new-cores-service.html':
        assert len(d.select('.rt-cores .button-group-3 a[href*="#for-new-cores-service-"]'))==5,url
    titles.add(title)
    descriptions.add(desc)
    alternates={el['hreflang']:el['href'] for el in d.select('head link[hreflang]')}
    assert alternates=={code:host+prefix+key for code,prefix in {**codes,'x-default':''}.items()},url
    assert set(alternates.values())<=pages,url
    assert len(d.select('.rt-language-options a'))==len(codes)
    assert len(d.select('h1'))==1 and d.h1.get_text(strip=True),(url,len(d.select('h1')))
    assert len(d.select('.rr-related'))<=1,url
    assert len(d.select('.rr-menu'))==3,url
    nav=d.select_one('.navbar')
    products=nav.select('.products-menu-links > a')
    assert len(products)==7 and products[-1]['href']==codes[lang]+'/services/roller-applications.html',url
    assert [a['href'] for a in nav.select('.rr-tools-menu > a')]==[
        codes[lang]+path for path in ('/tools/', '/tools/roller-specification.html', '/engineering/')],url
    assert len(nav.select('.nav-button-group-3 a[href*="contact-and-quote.html"]'))==1,url
    if key in ('/','/services/services.html'):
        labels=[a.get_text(strip=True) for a in products[1:-1]]
        product_cards=d.select('.rt-families .rf-card,.rt-families .rf-repair')
        assert [a['href'] for a in product_cards]==[a['href'] for a in products[1:-1]],url
        assert labels==[a.select_one('h2,h3,strong').get_text(strip=True).replace('\u00ad','') for a in product_cards],url
        if lang=='hr':
            assert labels==['Industrijski valjci','Tiskarski sleeveovi','Industrijski noževi','Industrijske brtve','Servis i obnova'],url
    portal='https://portal.rollertechnic.hr/'
    login=d.select_one('.navbar .nav-menu-list > a.rr-login')
    footer=d.select_one('.uui-footer04_link-list > a.rr-login')
    floating=d.select('body > a.uui-button.is-button-large.white.reverse-colour.rr-login-float')
    assert len(floating)==1 and login and footer,url
    assert len(d.select(f'a[href="{portal}"]'))==(4 if key=='/tools/roller-passport.html' else 3),url
    for link in (login,floating[0],footer):
        assert link['href']==portal and link['referrerpolicy']=='no-referrer',url
        assert link.get_text(strip=True),url
    for link in (login,floating[0]):
        assert link.select_one('svg[aria-hidden=true]'),url
        assert link['aria-label']==link['title']==floating[0].get_text(strip=True)==footer.get_text(strip=True),url
    assert login.get_text(strip=True)==login['aria-label'],url
    if lang=='sr-Cyrl':
        assert login['aria-label']=='Пријава за клијенте',url
        assert d.select_one('meta[property="og:locale"]')['content']=='sr_RS',url
        assert any('А'<=c<='я' for c in d.title.get_text()),url
    assert not d.select('[name=robots][content*=noindex]'),url
    if key=='/privacy-and-terms/privacy-policy.html':
        assert 'PostHog' in d.select_one('.rt-counts-notice').get_text(),url
        assert 'Tally' not in d.get_text() and 'rt_analytics_v1' in d.get_text(),url
    # Settings sit next to the local privacy link. Only the login shortcut floats.
    assert not d.select('.et-quick,.et-trail'),url
    assert len(d.select('#rt-settings'))==len(d.select('#rt-consent'))==1,url
    settings=d.select_one('.uui-footer04_legal-list > .uui-footer04_legal-link + button#rt-settings.uui-footer04_link[type=button][aria-controls=rt-consent][aria-label]')
    assert settings and settings.find_previous_sibling('a')['href']==codes[lang]+'/privacy-and-terms/privacy-policy.html',url
    assert settings.select_one('span[aria-hidden=true]').get_text()=='🍪',url
    assert list(settings.stripped_strings)==['🍪',settings['aria-label']],url
    assert settings['aria-label']==settings['title'] and (lang=='en')==(settings['aria-label']=='Cookie settings'),url
    assert d.select_one('body > #rt-consent a')['href']==codes[lang]+'/privacy-and-terms/privacy-policy.html',url
    assert {b['value'] for b in d.select('#rt-consent button[value]')}=={'yes','no'},url
    assert len(d.select('script[src^="/js/rt-consent.js"]'))==1,url
    assert d.select_one('script[src^="/js/rt-consent.js"][defer]')['src']==consent_src,url
    assert not d.select('.sticky-button,.email-button,.phone-button'),url
    assert len(d.select('.rt-site-footer .rr-footer-heading'))==3,url
    makers=d.select('footer .rr-footer-brand .rr-footer-maker')
    assert len(makers)==1 and makers[0].get_text(strip=True),url
    maker=makers[0].get_text(strip=True)
    assert (lang=='en')==(maker=='We manufacture and refurbish industrial rollers.'),url
    graph=json.loads(d.select_one('script[type="application/ld+json"]').string)['@graph']
    assert any(x.get('@type')=='Organization' and x.get('description')==maker for x in graph),url
    if key.startswith(('/industries/','/services/')):
        assert not re.search(r'tecnorulli|production partners?|proizvodn\w* partner|partner in der fertigung|fertigungspartner|partner produttiv|partenaires? de (?:fabrication|production)|socios? de (?:fabricación|producción)|partner\w* produkcyjn|производн\w* партнер|生产伙伴|生产合作伙伴',d.get_text(' ',strip=True),re.I),url
    groups=d.select('.rt-site-footer nav.rr-footer-group')
    assert len(groups)==2 and all(g['aria-label']==g.h2.get_text(strip=True) for g in groups),url
    assert [len(g.select('.uui-footer04_link-list > a')) for g in groups]==[4,4],url
    up=d.select_one('.rt-site-footer button.rr-to-top[type=button][hidden]')
    assert up and up['title']==up['aria-label'] and up['title'],url
    assert (lang=='en')==(up['title']=='Back to top'),url
    assert not d.select_one('.rt-site-footer .uui-footer04_social-list, a[href*="linkedin.com" i]'),url
    contacts=d.select('.rt-site-footer .uui-footer04_top-wrapper .rr-footer-contact')
    assert len(contacts)==1,url
    assert [(a['href'],a.get_text(strip=True)) for a in contacts[0].select('a')]==[
        ('mailto:info@rollertechnic.hr','info@rollertechnic.hr'),('tel:+385993097267','+385 99 309 7267')],url
    if key=='/contact-and-quote.html':
        panel=d.select_one('aside.contact11_content-right')
        assert len(panel.select('.rt-contact-body h2'))==3 and panel.select_one('address br'),url
        assert panel.select_one('a[href^="mailto:info@rollertechnic.hr"]'),url
        assert len(panel.select('.rt-contact-numbers span + a[href^="tel:"]'))==2,url
        assert {a['href'] for a in d.select('.contact11_contact-list a[href^="tel:"]')}=={'tel:+385993097267','tel:+61429505900'},url
    if key=='/tools/roller-downtime.html':
        assert d.select_one('script[src^="/js/downtime.js?v="]'),url
        assert d.select_one('link[href^="/css/downtime.css?v="]'),url
        assert not d.select('#rt-cost,[id^=rtc-price],#rtc-currency,#rtc-loss'),url
        assert len(d.select('#rt-downtime input'))==6,url
    if key=='/tools/roller-passport.html':
        assert d.select_one('#rp-portal')['href']==portal and d.select_one('#rp-new')['href']==portal+'?new=passport',url
        assert 'WebFont.load' not in str(d) and not d.select('[src*="webfont"]'),url
        assert d.select_one('meta[name=referrer]')['content']=='no-referrer'
    if key=='/services/sleeve-coverings.html':
        assert not re.search(r'1[.,]373|21[.,]569|196[.,]078|17[.,]647|137[.,]255|4[.,]72(?![0-9])',d.get_text()),url
    if d.select_one('.rt-res'):
        assert len(d.select('.rr-related'))==1
        assert d.select_one('.site-breadcrumb [aria-current=page]').get_text(strip=True)
        assert len(d.select('.rr-card')) in [0,8,13]
        assert d.select_one('script[type="application/ld+json"]')
    for sc in d.select('script[type="application/ld+json"]'):
        for entity in json.loads(sc.string)['@graph']:
            if entity['@type'] in ('WebPage','TechArticle','CollectionPage','AboutPage'):
                assert entity['url']==url and entity['inLanguage']==lang
                assert entity['image']['url']==image and entity['image']['@id']==url+'#primaryimage',url
                if entity['@type']=='TechArticle':
                    assert entity['headline'] and entity['mainEntityOfPage']==url,url
                else:
                    assert entity['primaryImageOfPage']['@id']==entity['image']['@id'],url
            if entity['@type']=='BreadcrumbList':
                assert len(entity['itemListElement'])>=2 and entity['@id']==url+'#breadcrumb',url
                assert entity['itemListElement'][-1]['item']==url
    for a in d.select('a[href]'):
        dest=urlsplit(urljoin(url,a['href']))
        if dest.netloc!='rollertechnic.hr' or not dest.path.endswith(('/','.html')):continue
        links+=1
        assert host+dest.path in pages,(url,dest.path)
        if a.has_attr('hreflang'):
            assert host+dest.path==alternates[a['hreflang']]
        else:
            navigation[url].add(host+dest.path)
            if lang!='en':
                assert dest.path.startswith(codes[lang]+'/'),(url,dest.path)
# Crawl page links from each homepage without relying on the language picker.
for lang,prefix in codes.items():
    start=host+prefix+'/'
    reached={start}
    queue=[start]
    while queue:
        for target in navigation[queue.pop()] - reached:
            assert target in by_lang[lang],(lang,target)
            reached.add(target)
            queue.append(target)
    assert reached==by_lang[lang],sorted(by_lang[lang]-reached)
print(f'PASS {len(cards)} JPEG cards and {len(pages)} reachable pages')
for route,expected in [('products','/services/services.html'),('en','/'),('en/home','/')]:
    r=BeautifulSoup((Path(route)/'index.html').read_text(),'html.parser')
    assert r.find('meta',attrs={'http-equiv':'refresh'})['content']=='0; url='+expected
    assert host+expected in pages and r.a['href']==expected
for prefix in codes.values():
    old=prefix+'/tools/lifetime-cost.html'
    target=prefix+'/tools/roller-downtime.html'
    assert host+target in pages and host+old not in pages
    r=BeautifulSoup(Path(old.lstrip('/')).read_text(),'html.parser')
    assert r.find('meta',attrs={'http-equiv':'refresh'})['content']=='0; url='+target
    assert r.a['href']==target and r.select_one('link[rel=canonical]')['href']==host+target
    assert not r.select('form,input,script')
print(f'PASS {len(pages)} pages, {len(titles)} distinct titles, {len(descriptions)} distinct descriptions, {links} links and {3+len(codes)} legacy routes')
