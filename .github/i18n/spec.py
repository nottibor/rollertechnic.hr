"""Localized controls for roller geometry, surface preview and drawing export."""
from html import escape

# Store related terms together so changes to the dimensional key stay in sync.
LANGS = ('en', 'hr', 'de', 'it', 'zh', 'fr', 'es', 'pl')
WORDS = {
    'title': 'Roller specification|Specifikacija valjka|Walzenspezifikation|Specifica del rullo|辊筒规格|Fiche du rouleau|Ficha del rodillo|Specyfikacja wałka',
    'sketch': 'Roller drawing|Crtež valjka|Walzenzeichnung|Disegno del rullo|辊筒示意图|Schéma du rouleau|Esquema del rodillo|Rysunek wałka',
    'hint': 'Select a letter to enter a dimension. Drawing not to scale.|Odaberite slovo za unos mjere. Crtež nije u mjerilu.|Für die Maßeingabe einen Buchstaben wählen. Skizze nicht maßstabsgetreu.|Seleziona una lettera per inserire una quota. Disegno non in scala.|点击字母输入尺寸。示意图未按比例绘制。|Sélectionnez une lettre pour saisir une cote. Schéma hors échelle.|Elija una letra para introducir una medida. Esquema sin escala.|Wybierz literę, aby wpisać wymiar. Rysunek poglądowy, bez skali.',
    'units': 'Units|Mjerne jedinice|Einheiten|Unità|单位|Unités|Unidades|Jednostki',
    'size': 'Dimensions|Dimenzije|Abmessungen|Dimensioni|尺寸|Dimensions|Dimensiones|Wymiary',
    'optional': 'Leave unknown values blank.|Nepoznate vrijednosti ostavite prazne.|Unbekannte Werte frei lassen.|Lascia vuoti i valori sconosciuti.|不确定的项目可留空。|Laissez les valeurs inconnues en blanc.|Deje en blanco los datos que no conoce.|Nieznane wartości pozostaw puste.',
    'A': 'Finished diameter|Završni promjer|Fertigdurchmesser|Diametro finito|成品外径|Diamètre fini|Diámetro final|Średnica końcowa',
    'B': 'Core diameter|Promjer jezgre|Kerndurchmesser|Diametro dell’anima|辊芯直径|Diamètre du noyau|Diámetro del núcleo|Średnica rdzenia',
    'C': 'Covered face length|Duljina obloge|Belaglänge|Lunghezza rivestita|包胶面长度|Longueur revêtue|Longitud revestida|Długość powłoki',
    'D': 'Overall length|Ukupna duljina|Gesamtlänge|Lunghezza totale|总长|Longueur totale|Longitud total|Długość całkowita',
    'thickness': 'Nominal radial thickness|Nazivna debljina obloge|Nennbelagstärke|Spessore radiale nominale|公称单边厚度|Épaisseur radiale nominale|Espesor radial nominal|Nominalna grubość powłoki',
    'cover': 'Covering|Obloga|Belag|Rivestimento|包胶|Revêtement|Revestimiento|Powłoka',
    'material': 'Material|Materijal|Werkstoff|Materiale|材料|Matière|Material|Materiał',
    'hardness': 'Hardness|Tvrdoća|Härte|Durezza|硬度|Dureté|Dureza|Twardość',
    'profile': 'Surface profile|Profil površine|Oberflächenprofil|Profilo della superficie|表面轮廓|Profil de surface|Perfil de superficie|Profil powierzchni',
    'quantity': 'Quantity|Količina|Stückzahl|Quantità|数量|Quantité|Cantidad|Liczba sztuk',
    'unknown': 'To be confirmed|Za potvrdu|Noch offen|Da confermare|待确认|À confirmer|Por confirmar|Do uzgodnienia',
    'rubber': 'Rubber|Guma|Gummi|Gomma|橡胶|Caoutchouc|Caucho|Guma',
    'pu': 'Polyurethane|Poliuretan|Polyurethan|Poliuretano|聚氨酯|Polyuréthane|Poliuretano|Poliuretan',
    'silicone': 'Silicone|Silikon|Silikon|Silicone|硅橡胶|Silicone|Silicona|Silikon',
    'plain': 'Cylindrical|Cilindrični|Zylindrisch|Cilindrico|圆柱形|Cylindrique|Cilíndrico|Walcowy',
    'crown': 'Crowned|Bombirani|Ballig|Bombato|中高形|Bombé|Abombado|Baryłkowy',
    'grooves': 'Grooved|Žljebljeni|Genutet|Scanalato|开槽|Rainuré|Ranurado|Rowkowany',
    'custom': 'As per drawing|Prema crtežu|Nach Zeichnung|Come da disegno|按图纸|Selon plan|Según plano|Według rysunku',
    'review': 'Review before sending|Pregled prije slanja|Vor dem Senden prüfen|Rivedi prima di inviare|发送前请核对|Vérifier avant envoi|Revisar antes de enviar|Sprawdź przed wysłaniem',
    'go': 'Use in quote request|Dodaj u upit|In Anfrage übernehmen|Aggiungi alla richiesta|添加到询价单|Ajouter à la demande de devis|Añadir a la solicitud|Dodaj do zapytania',
    'transfer': 'Only these specifications pass to the quote form in this tab. Add drawings and contact details there.|U obrazac u ovoj kartici prenose se samo specifikacije. Tamo dodajte crteže i kontaktne podatke.|Nur diese Angaben werden in diesem Tab ins Anfrageformular übernommen. Dort können Sie Zeichnungen und Kontaktdaten hinzufügen.|In questa scheda vengono trasferite al modulo solo le specifiche. Aggiungi lì disegni e recapiti.|仅将以上规格转入当前标签页的询价表单。请在表单中添加图纸和联系方式。|Seules ces spécifications sont transférées au formulaire dans cet onglet. Ajoutez-y vos plans et coordonnées.|Solo se pasan estos datos al formulario de esta pestaña. Añada allí sus planos y datos de contacto.|Do formularza w tej karcie przejdą tylko parametry. Tam dodaj rysunki i dane kontaktowe.',
    'print': 'Print / PDF|Ispis / PDF|Drucken / PDF|Stampa / PDF|打印 / PDF|Imprimer / PDF|Imprimir / PDF|Drukuj / PDF',
    'reset': 'Reset|Poništi|Zurücksetzen|Azzera|重置|Réinitialiser|Restablecer|Wyczyść',
    'positive': 'Enter a positive dimension.|Unesite pozitivnu mjeru.|Positives Maß eingeben.|Inserisci una misura positiva.|请输入大于零的尺寸。|Entrez une cote positive.|Introduzca una medida positiva.|Wpisz dodatni wymiar.',
    'diameter': 'The core must be smaller than the finished diameter.|Promjer jezgre mora biti manji od završnog promjera.|Der Kerndurchmesser muss kleiner als der Fertigdurchmesser sein.|Il diametro dell’anima deve essere inferiore a quello finito.|辊芯直径应小于成品外径。|Le diamètre du noyau doit être inférieur au diamètre fini.|El diámetro del núcleo debe ser menor que el final.|Średnica rdzenia musi być mniejsza niż końcowa.',
    'length': 'Overall length must include the entire covered face.|Ukupna duljina mora uključivati cijelu oblogu.|Die Gesamtlänge muss die gesamte Belaglänge umfassen.|La lunghezza totale deve comprendere tutta la parte rivestita.|总长不能小于包胶面长度。|La longueur totale doit inclure toute la partie revêtue.|La longitud total debe incluir toda la parte revestida.|Długość całkowita musi obejmować całą powłokę.',
    'shore': 'Enter 0 to 100.|Unesite od 0 do 100.|0 bis 100 eingeben.|Inserisci da 0 a 100.|请输入 0 到 100 之间的值。|Entrez une valeur de 0 à 100.|Introduzca de 0 a 100.|Wpisz wartość od 0 do 100.',
    'count': 'Enter a whole number of at least one.|Unesite cijeli broj veći od nule.|Positive ganze Zahl eingeben.|Inserisci un intero positivo.|请输入正整数。|Entrez un entier positif.|Introduzca un entero positivo.|Wpisz dodatnią liczbę całkowitą.',
    'empty': 'Add a dimension or a covering detail first.|Prvo unesite mjeru ili podatak o oblozi.|Zuerst ein Maß oder Belagdetail angeben.|Aggiungi prima una misura o un dettaglio del rivestimento.|请先填写尺寸或包胶信息。|Ajoutez une cote ou un détail du revêtement.|Añada una medida o un dato del revestimiento.|Wprowadź wymiar lub parametr powłoki.',
    'copy': 'Transfer unavailable. Copy this text into the quote form.|Prijenos nije dostupan. Kopirajte ovaj tekst u upit.|Übernahme nicht möglich. Text ins Anfrageformular kopieren.|Trasferimento non disponibile. Copia il testo nel modulo.|无法自动转入。请将以下内容复制到询价单。|Transfert impossible. Copiez le texte dans le formulaire.|Transferencia no disponible. Copie el texto en el formulario.|Nie można przenieść danych. Skopiuj tekst do formularza.',
    'quote': 'Open quote form|Otvori obrazac|Anfrageformular öffnen|Apri il modulo|打开询价单|Ouvrir le formulaire|Abrir formulario|Otwórz formularz',
}


WORDS.update({
    'model': '3D view|3D prikaz|3D-Ansicht|Vista 3D|三维预览|Vue 3D|Vista 3D|Widok 3D',
    'view': 'View angle|Kut gledanja|Blickwinkel|Angolo di vista|视角|Angle de vue|Ángulo de vista|Kąt widzenia',
    'reference': 'Illustrative geometry and colours. Verify dimensions against your machine drawing.|Geometrija i boje služe za prikaz. Provjerite mjere prema crtežu stroja.|Geometrie und Farben sind beispielhaft. Maße mit der Maschinenzeichnung abgleichen.|Geometria e colori indicativi. Verifica le quote sul disegno della macchina.|几何形状与颜色仅供参考。请对照设备图纸核实尺寸。|Géométrie et couleurs indicatives. Vérifiez les cotes sur le plan de la machine.|Geometría y colores ilustrativos. Compruebe las cotas en el plano de la máquina.|Kształt i kolory są poglądowe. Sprawdź wymiary na rysunku maszyny.',
    'nts': 'Reference drawing · Not to scale|Informativni crtež · Nije u mjerilu|Referenzskizze · Nicht maßstäblich|Disegno indicativo · Fuori scala|参考示意图 · 未按比例绘制|Schéma indicatif · Hors échelle|Esquema orientativo · Sin escala|Rysunek poglądowy · Bez skali',
    'shaft': 'Shaft ends|Krajevi osovine|Wellenenden|Estremità dell’albero|轴头|Extrémités d’arbre|Extremos del eje|Końce wału',
    'E': 'Left shaft diameter|Lijevi promjer osovine|Wellendurchmesser links|Diametro albero sinistro|左轴头直径|Diamètre d’arbre gauche|Diámetro del eje izquierdo|Średnica lewego czopa',
    'F': 'Right shaft diameter|Desni promjer osovine|Wellendurchmesser rechts|Diametro albero destro|右轴头直径|Diamètre d’arbre droit|Diámetro del eje derecho|Średnica prawego czopa',
    'G': 'Left extension|Lijevi prepust|Überstand links|Sporgenza sinistra|左侧伸出长度|Dépassement gauche|Saliente izquierdo|Wysunięcie z lewej',
    'H': 'Right extension|Desni prepust|Überstand rechts|Sporgenza destra|右侧伸出长度|Dépassement droit|Saliente derecho|Wysunięcie z prawej',
    'extensions': 'Check all lengths. D must equal C + G + H.|Provjerite duljine. D mora biti C + G + H.|Längen prüfen. D muss C + G + H entsprechen.|Controlla le lunghezze. D deve essere uguale a C + G + H.|请检查长度，应满足 D = C + G + H。|Vérifiez les longueurs. D doit être égal à C + G + H.|Revise las longitudes. D debe ser igual a C + G + H.|Sprawdź długości. D musi równać się C + G + H.',
    'zero': 'Enter zero or a positive length.|Unesite nulu ili pozitivnu duljinu.|Null oder positive Länge eingeben.|Inserisci zero o una lunghezza positiva.|请输入零或正长度。|Entrez zéro ou une longueur positive.|Introduzca cero o una longitud positiva.|Wpisz zero lub dodatnią długość.',
    'pattern': 'Groove pattern|Raspored utora|Nutmuster|Tipo di scanalatura|槽纹|Motif des rainures|Patrón de ranuras|Układ rowków',
    'smooth': 'Smooth|Glatki|Glatt|Liscio|光面|Lisse|Liso|Gładki',
    'chevron': 'Chevron|V-uzorak|Pfeilnut|A V|人字纹|Chevron|En V|Jodełka',
    'spiral': 'Spiral|Spiralni|Spirale|Spirale|螺旋纹|Spirale|Espiral|Spiralne',
    'diamond': 'Diamond|Rombovi|Rauten|Romboidale|菱形纹|Losanges|Rombos|Rombowe',
    'rings': 'Rings|Prstenasti|Ringnuten|Anelli|环形槽|Anneaux|Anillos|Pierścienie',
    'pitch': 'Axial pitch|Aksijalni korak|Axialteilung|Passo assiale|轴向节距|Pas axial|Paso axial|Podziałka osiowa',
    'depth': 'Groove depth|Dubina utora|Nuttiefe|Profondità scanalatura|槽深|Profondeur de rainure|Profundidad de ranura|Głębokość rowka',
    'width': 'Axial groove width|Aksijalna širina utora|Axiale Nutbreite|Larghezza assiale|轴向槽宽|Largeur axiale|Ancho axial de ranura|Szerokość osiowa rowka',
    'checkwidth': 'Width must be less than pitch.|Širina mora biti manja od koraka.|Breite muss kleiner als die Teilung sein.|La larghezza deve essere inferiore al passo.|槽宽应小于节距。|La largeur doit être inférieure au pas.|El ancho debe ser menor que el paso.|Szerokość musi być mniejsza niż podziałka.',
    'checkdepth': 'Depth must be less than the covering thickness.|Dubina mora biti manja od debljine obloge.|Tiefe muss kleiner als die Belagstärke sein.|La profondità deve essere inferiore allo spessore del rivestimento.|槽深应小于包胶厚度。|La profondeur doit être inférieure à l’épaisseur du revêtement.|La profundidad debe ser menor que el espesor del recubrimiento.|Głębokość musi być mniejsza niż grubość powłoki.',
    'finish': 'Surface finish|Završna obrada|Oberflächenfinish|Finitura|表面处理|Finition|Acabado|Wykończenie',
    'ground': 'Ground|Brušena|Geschliffen|Rettificata|磨削|Rectifiée|Rectificado|Szlifowana',
    'polished': 'Polished|Polirana|Poliert|Lucidata|抛光|Polie|Pulido|Polerowana',
    'fine': 'Fine ground|Fino brušena|Feingeschliffen|Rettifica fine|精磨|Rectification fine|Rectificado fino|Szlifowana precyzyjnie',
    'colour': 'Colour|Boja|Farbe|Colore|颜色|Couleur|Color|Kolor',
    'blue': 'Blue|Plava|Blau|Blu|蓝色|Bleu|Azul|Niebieski',
    'red': 'Red|Crvena|Rot|Rosso|红色|Rouge|Rojo|Czerwony',
    'black': 'Black|Crna|Schwarz|Nero|黑色|Noir|Negro|Czarny',
    'white': 'White|Bijela|Weiß|Bianco|白色|Blanc|Blanco|Biały',
    'green': 'Green|Zelena|Grün|Verde|绿色|Vert|Verde|Zielony',
    'orange': 'Orange|Narančasta|Orange|Arancione|橙色|Orange|Naranja|Pomarańczowy',
    'export': 'Download SVG|Preuzmi SVG|SVG laden|Scarica SVG|下载 SVG|Télécharger SVG|Descargar SVG|Pobierz SVG',
    'drawing': 'Drawing|Crtež|Skizze|Disegno|图纸|Schéma|Dibujo|Rysunek',
    'pitchdemo': 'Preview pitch|Korak u prikazu|Teilung in der Ansicht|Passo in anteprima|预览节距|Pas de l’aperçu|Paso de la vista previa|Podziałka na podglądzie',
})


def render(lang):
    i = LANGS.index(lang)
    t = {k: escape(v.split('|')[i], quote=True) for k, v in WORDS.items()}
    attrs = ' '.join(f'data-{k}="{t[k]}"' for k in ('title','positive','diameter','length','count','shore','empty','thickness',
        'extensions','zero','checkwidth','checkdepth','nts','sketch','reference','pattern'))
    pins = ''.join(
        f'<button class="rs-pin" type="button" data-pin="{k}" aria-label="{k} · {t[k]}" aria-controls="rs-{k}">{k}</button>'
        for k in 'ABCD'
    )
    motifs = {
        'smooth': 'M4 8H32',
        'chevron': 'M3 5L10 1L17 5M3 11L10 7L17 11M19 5L26 1L33 5M19 11L26 7L33 11',
        'spiral': 'M3 1L10 13M11 1L18 13M19 1L26 13M27 1L34 13',
        'diamond': 'M2 7L7 2L18 13L29 2L34 7M2 7L7 12L18 1L29 12L34 7',
        'rings': 'M6 1V13M14 1V13M22 1V13M30 1V13',
    }
    patterns = ''.join(
        f'<button type="button" data-pattern="{k}" aria-pressed="false">'
        f'<svg aria-hidden="true" viewBox="0 0 36 14" width="36" height="14" fill="none" stroke="currentColor" stroke-width="1.5">'
        f'<path d="{motif}"/></svg>{t[k]}</button>'
        for k, motif in motifs.items()
    )

    def field(k, suffix='', tip=''):
        key = f'<b>{k}</b>' if k in 'ABCDEFGH' else ''
        unit = f'<span>{suffix}</span>' if suffix or k == 'quantity' else '<span data-unit>mm</span>'
        mode = 'numeric' if k == 'quantity' else 'decimal'
        return f"""<div class="rs-field">
        <label for="rs-{k}">{key}{t[k]}</label>
        <div><input id="rs-{k}" type="text" inputmode="{mode}" maxlength="16" autocomplete="off"
            aria-describedby="rs-{k}-error rs-{k}-unit" data-label="{t[k]}" placeholder="{tip}"/>
        <span id="rs-{k}-unit">{unit}</span></div>
        <small id="rs-{k}-error" role="alert"></small></div>"""

    def dropdown(k, options):
        values = ''.join(f'<option value="{v}">{t.get(v,v)}</option>' for v in options)
        return f"""<div class="rs-field"><label for="rs-{k}">{t[k]}</label>
          <select id="rs-{k}" data-label="{t[k]}"><option value="">{t['unknown']}</option>{values}</select></div>"""

    return f"""
    <form id="rs-builder" novalidate hidden {attrs} data-goto="../contact-and-quote.html">
      <div class="rs-plate">
        <div class="rs-row">
          <div class="rs-modes" role="group" aria-label="{t['sketch']}">
            <button type="button" data-view="model" aria-pressed="true">{t['model']}</button>
            <button type="button" data-view="sketch" aria-pressed="false">{t['drawing']}</button>
          </div>
          <div role="group" aria-label="{t['units']}" class="rs-units">
            <button type="button" data-switch="mm" aria-pressed="true">mm</button>
            <button type="button" data-switch="in" aria-pressed="false">in</button>
          </div>
        </div>
        <div id="rs-model">
          <div class="rs-stage"><canvas id="rs-render" width="1100" height="517" role="img" aria-label="{t['sketch']}"></canvas></div>
          <div class="rs-slide">
            <label for="rs-angle">{t['view']}</label>
            <input id="rs-angle" type="range" min="-62" max="62" value="25"/>
            <output id="rs-degrees" for="rs-angle">25°</output>
          </div>
        </div>
        <div id="rs-sketch" hidden>
          <div class="rs-sketch"><div id="rs-diagram"></div>{pins}</div>
          <div class="rs-caption">{t['hint']}</div>
        </div>
        <div class="rs-patterns" role="group" aria-label="{t['pattern']}">{patterns}</div>
        <div class="rs-slide" id="rs-pitch-slider" hidden>
          <label for="rs-spacing">{t['pitchdemo']}</label>
          <input id="rs-spacing" type="range" min="1" max="60" step="0.1" value="24"/>
          <output id="rs-preview-pitch" for="rs-spacing"></output>
        </div>
        <div class="rs-calc">
          <div>{t['thickness']} <small>(A − B) / 2</small></div>
          <output id="rs-thickness" for="rs-A rs-B" aria-live="polite"></output>
        </div>
        <div class="rs-caption">{t['reference']}</div>
      </div>
      <div class="rs-controls">
        <fieldset><legend>{t['size']}</legend>
          <div class="rs-note">{t['optional']}</div>
          <div class="rs-grid">{''.join(field(k) for k in 'ABCD')}</div>
          <details id="rs-shafts"><summary>{t['shaft']}</summary>
            <div class="rs-note">D = G + C + H</div>
            <div class="rs-grid">{''.join(field(k) for k in 'EFGH')}</div>
          </details>
        </fieldset>
        <fieldset><legend>{t['cover']}</legend>
          <div class="rs-grid">
            {dropdown('material',('rubber','pu','EPDM','NBR','silicone','custom'))}
            {field('hardness','Shore A','0–100')}
            {dropdown('colour',('blue','red','black','white','green','orange','custom'))}
            {dropdown('finish',('ground','fine','polished','custom'))}
            {dropdown('profile',('plain','crown','grooves','custom'))}
            {field('quantity')}
          </div>
          <div class="rs-grid" id="rs-groove-fields" hidden>
            {dropdown('pattern',('chevron','spiral','diamond','rings','custom'))}
            {field('pitch')}{field('width')}{field('depth')}
          </div>
        </fieldset>
        <div class="rs-note">{t['transfer']}</div>
        <div id="rs-error" role="alert"></div>
        <div class="rs-actions">
          <button type="submit">{t['go']} <span aria-hidden="true">→</span></button>
          <button type="button" id="rs-print">{t['print']}</button>
          <button type="button" id="rs-export">{t['export']}</button>
          <button type="reset">{t['reset']}</button>
        </div>
        <div id="rs-copy" hidden><label for="rs-text">{t['copy']}</label>
          <textarea readonly rows="6" id="rs-text"></textarea>
          <a href="../contact-and-quote.html" target="_blank" rel="noopener">{t['quote']} →</a>
        </div>
      </div>
      <div class="rs-sheet"><strong>Roller Technic · {t['title']}</strong>
        <div id="rs-print-diagram"></div><small>{t['nts']}</small>
        <pre id="rs-values"></pre><small>rollertechnic.hr · info@rollertechnic.hr</small>
      </div>
    </form>
    <noscript><a href="../contact-and-quote.html">{t['quote']} →</a></noscript>"""
