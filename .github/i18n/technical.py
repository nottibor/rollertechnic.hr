"""One comparison row per material. Keep process-specific guidance on industry pages."""
from bs4 import BeautifulSoup
from html import escape as esc
import re

COAT='services/rubber-polyurethane-coverings.html'
SLEEVE='services/sleeve-coverings.html'
# Reference ranges from the existing technical sheets. Never convert A to D or
# interpolate grades. Conflicting L/LX endpoints need a compound-specific sheet.
COATINGS=[
 ('TECNOSINT H','60–95 A'), ('TECNOFLEX L / LX',''), ('MONKAL JL / JLX','50 / 55 / 60 A'),
 ('RILSAN R','75 D'), ('SNE C','35–90 A'), ('HYPATEC Y','60–95 A'), ('EBANITE E','75 / 85 D'),
 ('TPM T','20–90 A'), ('SAK S','20–95 A'), ('PARATEC P','30–70 A'), ('ELASTEC N','40–85 A'),
 ('SILICONE O','20–90 A'), ('SINTEC Z','40–90 A'), ('TECNOLAST V','38–46 A'), ('SAK SX','60–90 A'), ('SAK SH','60–90 A')]
SLEEVES=[
 ('Glow','75 ± 5 D'),('Shine','75 ± 5 D'),('Bright','80 ± 5 D'),('Lumina','80 ± 5 D'),
 ('Radiance','75 ± 5 D'),('Thin Sleeve','90 ± 5 D'),('AMS 87 PSI',''),('Black sleeve','75 ± 5 D'),
 ('Glass Blanket','90 ± 5 D'),('OE23','50–90 ± 3 A'),('A-EU RED','60–90 ± 3 A'),('Silicone','40–90 ± 5 A'),('PU','50–95 ± 3 A')]
PLASTIC={'en':'Plastic','hr':'Plastika','de':'Kunststoff','it':'Plastica','zh':'塑料',
         'fr':'Plastique','es':'Plástico','pl':'Tworzywo sztuczne','sr':'Пластика'}
COPY={
'en':'Product|Process / family|Hardness|To be confirmed|Filter by name or grade|All|Compare selected|Reset|Select for comparison|Confirm hardness for the exact compound before ordering. Shore A and Shore D are different scales.|Details',
'hr':'Proizvod|Postupak / skupina|Tvrdoća|Potrebna potvrda|Filtrirajte prema nazivu ili oznaci|Sve|Usporedi odabrane|Poništi|Odaberi za usporedbu|Prije narudžbe potvrdite tvrdoću za točnu smjesu. Shore A i Shore D različite su ljestvice.|Pojedinosti',
'it':'Prodotto|Processo / famiglia|Durezza|Da confermare|Filtra per nome o sigla|Tutti|Confronta selezionati|Azzera|Seleziona per il confronto|Prima di ordinare, confermare la durezza della mescola specifica. Shore A e Shore D sono scale diverse.|Dettagli',
'de':'Produkt|Verfahren / Gruppe|Härte|Zu bestätigen|Nach Name oder Kürzel filtern|Alle|Auswahl vergleichen|Zurücksetzen|Zum Vergleich auswählen|Bitte die Härte der konkreten Mischung vor der Bestellung bestätigen lassen. Shore A und Shore D sind unterschiedliche Skalen.|Details',
'zh':'产品|工艺或类别|硬度|待确认|按名称或牌号筛选|全部|对比所选项|重置|选择对比项|订购前请确认具体胶料的硬度。邵氏 A 和邵氏 D 是两种不同的硬度标尺。|详情',
'fr':'Produit|Procédé / famille|Dureté|À confirmer|Filtrer par nom ou référence|Tous|Comparer la sélection|Réinitialiser|Sélectionner pour comparer|Avant la commande, faites confirmer la dureté du mélange retenu. Shore A et Shore D sont deux échelles différentes.|Détails',
'es':'Producto|Proceso / familia|Dureza|Por confirmar|Filtrar por nombre o código|Todos|Comparar selección|Restablecer|Seleccionar para comparar|Confirme la dureza del compuesto exacto antes de hacer el pedido. Shore A y Shore D son escalas diferentes.|Detalles',
'pl':'Produkt|Proces / grupa|Twardość|Do potwierdzenia|Filtruj według nazwy lub oznaczenia|Wszystkie|Porównaj wybrane|Wyczyść|Wybierz do porównania|Przed zamówieniem potwierdź twardość konkretnej mieszanki. Shore A i Shore D to różne skale.|Szczegóły',
'sr':'Производ|Поступак / група|Тврдоћа|Потребна потврда|Филтрирајте по називу или ознаци|Све|Упореди изабрано|Поништи|Изабери за поређење|Пре поруџбине потврдите тврдоћу тачне смеше. Shore A и Shore D су различите скале.|Детаљи'
}
def dom(html):
    return BeautifulSoup(html,'html.parser')
def hardness(raw,confirm):
    return raw[:-2]+' Shore '+raw[-1] if raw else confirm

def apply(d,r,file):
    if file not in (COAT,SLEEVE):return
    u=COPY[r.lang].split('|')
    rows=COATINGS if file==COAT else SLEEVES
    if file==COAT:
        h1,l1,l2,h2=d.select('.faq-item')[:4]
        # Retain both sets of material notes, without the two conflicting ranges.
        lead=l2.select_one('p').find(string=lambda s:s and '20' in s and '55' in s)
        assert lead and len(lead)<95,(r.lang,lead)
        lead.replace_with(u[9])
        for dst,src in [(l1,l2),(h1,h2)]:
            dst.select_one('.tab-content').extend(list(src.select_one('.tab-content').contents))
            src.decompose()
        l1.select_one('.faq-title').string='TECNOFLEX L / LX'
        h1.select_one('.faq-title').string='TECNOSINT H · 60–95 Shore A'
        d.select('.faq-title')[3].string='RILSAN R · 75 Shore D'
    items=d.select('.faq-item')
    assert len(items)==len(rows), (file,len(items))
    tabs={a['data-w-tab']:a.get_text(' ',strip=True) for a in d.select('.faq-tab-link')}
    if file==COAT:
        # The source groups one rigid plastic with the rubber compounds.
        d.select_one('.faq-tab-link[data-w-tab="Rubber"] div').string=tabs['Rubber']+' / '+PLASTIC[r.lang]
    preview=d.select_one('.spec-table-wrap')
    old=preview.table
    # Preserve original application summaries as a short optional guide.
    note=old.caption.get_text(strip=True)
    prompt=d.select_one('.nav-button-wrapper-4 a[href*="contact-and-quote"]') or d.select_one('.navbar a[href*="contact-and-quote"]')
    quote=esc(prompt.get_text(' ',strip=True))
    out=[]
    for i,((code,hard),item) in enumerate(zip(rows,items),1):
        item['id']=f'material-{i}'
        pane=item.find_parent(class_='w-tab-pane')
        family=PLASTIC[r.lang] if code=='RILSAN R' else tabs[pane['data-w-tab']]
        label=esc(family)
        value=esc(hardness(hard,u[3]))
        intent=('covering-' if file==COAT else 'sleeve-')+str(i)
        r.intents[intent]=family+' · '+code
        url=r.url('contact-and-quote.html')+'#for-'+intent
        item.select_one('.tab-content').append(dom(f'<a class="mt-quote" href="{url}">{quote} · {esc(code)} ↗</a>'))
        out.append(f'''<tr data-scale="{hard[-1:]}" data-code="{esc(code)}"><th scope="row">
        <label hidden><input type="checkbox" aria-label="{u[8]} · {esc(code)}"></label><a href="#material-{i}">{esc(code)} ↗</a></th>
        <td data-label="{u[1]}">{label}</td><td data-label="{u[2]}">{value}</td></tr>''')
    html=f'''<div class="mt-compare"><div class="mt-filter" hidden>
      <input type="search" aria-label="{u[4]}" placeholder="{u[4]}">
      <select aria-label="{u[2]}"><option value="">{u[5]}</option><option value="A">Shore A</option><option value="D">Shore D</option></select>
      <button type="button" class="mt-choose" disabled aria-pressed="false">{u[6]} <span>0</span></button>
      <button type="button" class="mt-clear">{u[7]}</button><output aria-live="polite"></output></div>
      <table aria-label="{esc(note)}"><thead><tr><th scope="col">{u[0]}</th><th scope="col">{u[1]}</th><th scope="col">{u[2]}</th></tr></thead>
      <tbody>{''.join(out)}</tbody></table>
      <p>{u[9]}</p><details><summary>{esc(note)}</summary></details></div>'''
    comp=dom(html).div
    old.caption.decompose()
    preview.replace_with(comp)
    comp.details.append(preview)
    d.head.append(d.new_tag('link',rel='stylesheet',href='/css/technical.css?v='+r.version('technical.css')))
    d.body.append(d.new_tag('script',src='/js/technical.js?v='+r.version('technical.js'),attrs={'defer':'','data-cfasync':'false'}))
