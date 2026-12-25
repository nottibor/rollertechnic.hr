"""Check a generated site. Run from its root using the same deps as build.py."""
from pathlib import Path
from bs4 import BeautifulSoup
from urllib.parse import urljoin,urlsplit
import json
import re
import xml.etree.ElementTree as xml

host='https://rollertechnic.hr'
urls=[v.text for v in xml.parse('sitemap.xml').findall('.//{*}loc')]
pages=set(urls)
codes={'en':'','hr':'/hr','de':'/de','it':'/it','zh-Hans':'/zh','fr':'/fr','pl':'/pl','es':'/es'}
assert len(urls)==len(pages)==len(codes)*51
titles=set()
descriptions=set()
links=0
for url in urls:
    name=urlsplit(url).path
    file=Path(name[1:]+('index.html' if name.endswith('/') else ''))
    d=BeautifulSoup(file.read_bytes(),'html.parser')
    lang=d.html['lang']
    assert name.startswith(codes[lang]+'/')
    key=name[len(codes[lang]):]
    assert d.select_one('link[rel=canonical]')['href']==url,url
    assert d.select_one('meta[property="og:url"]')['content']==url
    title=d.title.get_text(strip=True)
    desc=d.select_one('meta[name="description"]')['content']
    assert title and title not in titles,(url,title)
    assert desc and desc not in descriptions,(url,desc)
    titles.add(title)
    descriptions.add(desc)
    alternates={el['hreflang']:el['href'] for el in d.select('head link[hreflang]')}
    assert alternates=={code:host+prefix+key for code,prefix in {**codes,'x-default':''}.items()},url
    assert set(alternates.values())<=pages,url
    assert len(d.select('.rt-language-options a'))==len(codes)
    assert len(d.select('h1'))==1 and d.h1.get_text(strip=True),(url,len(d.select('h1')))
    assert len(d.select('.rr-related'))<=1,url
    assert len(d.select('.rr-menu'))==3,url
    portal='https://portal.rollertechnic.hr/'
    login=d.select_one('.navbar .nav-menu-list > a.rr-login')
    footer=d.select_one('.uui-footer04_link-list > a.rr-login')
    assert login and footer and login['href']==footer['href']==portal,url
    assert len(d.select(f'a[href="{portal}"]'))==2,url
    assert login['aria-label']==login['title']==login.select_one('.rr-login-full').get_text(strip=True)==footer.get_text(strip=True),url
    assert login.select_one('svg[aria-hidden=true]') and login.select_one('.rr-login-short').get_text(strip=True),url
    assert not d.select('[name=robots][content*=noindex]'),url
    if key=='/privacy-and-terms/privacy-policy.html':
        assert 'Tally' not in d.get_text() and 'rt_analytics_v1' in d.get_text(),url
    # The same translated buttons should stay in their fixed corners on every route.
    assert not d.select('.et-quick,.et-trail'),url
    assert len(d.select('#rt-settings'))==len(d.select('#rt-consent'))==1,url
    assert d.select_one('body > button#rt-settings[aria-controls=rt-consent][aria-label] svg'),url
    assert d.select_one('body > #rt-consent a')['href']==codes[lang]+'/privacy-and-terms/privacy-policy.html',url
    assert {b['value'] for b in d.select('#rt-consent button[value]')}=={'yes','no'},url
    assert len(d.select('script[src^="/js/rt-consent.js"]'))==1,url
    assert len(d.select('.sticky-button'))==2,url
    for kind,expected in [('email',codes[lang]+'/contact-and-quote.html'),('phone','tel:+385993097267')]:
        link=d.select_one(f'body > .sticky-button.{kind}-button > a.navigation-icon-button[aria-label]')
        assert link and link['href']==expected and link.select_one('svg'),(url,kind)
    if key=='/tools/roller-downtime.html':
        assert d.select_one('script[src^="/js/downtime.js?v="]'),url
        assert d.select_one('link[href^="/css/downtime.css?v="]'),url
        assert not d.select('#rt-cost,[id^=rtc-price],#rtc-currency,#rtc-loss'),url
        assert len(d.select('#rt-downtime input'))==6,url
    if key=='/tools/roller-passport.html':
        assert 'WebFont.load' not in str(d) and not d.select('[src*="webfont"]'),url
        assert d.select_one('meta[name=referrer]')['content']=='no-referrer'
    if key=='/services/sleeve-coverings.html':
        assert not re.search(r'1[.,]373|21[.,]569|196[.,]078|17[.,]647|137[.,]255|4[.,]72(?![0-9])',d.get_text()),url
    if d.select_one('.rt-res'):
        assert len(d.select('.rr-related'))==1
        assert d.select_one('.site-breadcrumb [aria-current=page]').get_text(strip=True)
        assert len(d.select('.rr-card')) in [0,8,10]
        assert d.select_one('script[type="application/ld+json"]')
    for sc in d.select('script[type="application/ld+json"]'):
        for entity in json.loads(sc.string)['@graph']:
            if entity['@type'] in ('WebPage','TechArticle','CollectionPage'):
                assert entity['url']==url and entity['inLanguage']==lang
            if entity['@type']=='BreadcrumbList':
                assert entity['itemListElement'][-1]['item']==url
    for a in d.select('a[href]'):
        dest=urlsplit(urljoin(url,a['href']))
        if dest.netloc!='rollertechnic.hr' or not dest.path.endswith(('/','.html')):continue
        links+=1
        assert host+dest.path in pages,(url,dest.path)
        if a.has_attr('hreflang'):
            assert host+dest.path==alternates[a['hreflang']]
        elif lang!='en':
            assert dest.path.startswith(codes[lang]+'/'),(url,dest.path)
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
