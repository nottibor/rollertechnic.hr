"""Server-rendered controls and technical sketch for the specification builder."""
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


def drawing():
    # Individual machined steel journals, an exposed core and a concentric covering.
    rings = ''.join(f'<ellipse cx="522" cy="164" rx="{r*.5}" ry="{r}"/>' for r in range(21, 67, 3))
    grooves = ''.join(f'<path d="M{x} 79a42.5 85 0 0 0 0 170"/>' for x in range(179, 519, 22))
    return f"""
    <svg aria-hidden="true" viewBox="0 0 680 328" class="rs-drawing" fill="none">
      <defs>
        <linearGradient id="rs-blue" x2="0" y2="1">
          <stop stop-color="#153475"/><stop offset=".06" stop-color="#385dba"/>
          <stop offset=".19" stop-color="#638de3"/><stop offset=".31" stop-color="#416bc1"/>
          <stop offset=".54" stop-color="#204497"/><stop offset=".82" stop-color="#0a1e60"/>
          <stop offset=".97" stop-color="#1d3992"/><stop offset="1" stop-color="#3858a5"/>
        </linearGradient>
        <linearGradient id="rs-metal" x2="0" y2="1">
          <stop stop-color="#6b758c"/><stop offset=".15" stop-color="#ced5df"/>
          <stop offset=".28" stop-color="#fff"/><stop offset=".46" stop-color="#a9b7ca"/>
          <stop offset=".69" stop-color="#5e6e85"/><stop offset=".9" stop-color="#bdcbd5"/><stop offset="1" stop-color="#737e93"/>
        </linearGradient>
        <linearGradient id="rs-face" x2=".85" y2=".55">
          <stop stop-color="#6c7b96"/><stop offset=".48" stop-color="#f4f8ff"/><stop offset=".72" stop-color="#aab8c8"/><stop offset="1" stop-color="#e1e6ef"/>
        </linearGradient>
        <radialGradient id="rs-shadow">
          <stop stop-color="#091741" stop-opacity=".28"/><stop offset="1" stop-color="#102052" stop-opacity="0"/>
        </radialGradient>
        <pattern id="rs-grid" width="17" height="17" patternUnits="userSpaceOnUse">
          <path d="M0 17V0H17" stroke="currentColor" stroke-opacity=".1"/>
        </pattern>
      </defs>
      <rect width="680" height="328" fill="url(#rs-grid)"/>
      <ellipse cx="350" cy="260" rx="262" ry="14" fill="url(#rs-shadow)"/>
      <g stroke="#647794" stroke-width=".7">
        <path d="M155 143H110a10 21 0 0 0 0 42H155" fill="url(#rs-metal)"/>
        <path d="M110 150H73a7 14 0 0 0 0 28H110a7 14 0 0 1 0-28Z" fill="url(#rs-metal)"/>
      </g>
      <path d="M522 79H158a42.5 85 0 0 0 0 170H522Z" fill="url(#rs-blue)"/>
      <g id="rs-grooves" stroke="#091a4f" stroke-opacity=".58" stroke-width="3">{grooves}</g>
      <path d="M151 80H522" stroke="#acc7ff" stroke-opacity=".52"/>
      <ellipse cx="522" cy="164" rx="42.5" ry="85" fill="#203f93" stroke="#7899e3" stroke-width="2"/>
      <ellipse cx="522" cy="164" rx="34.5" ry="69" fill="#bc3d36" stroke="#192b73"/>
      <ellipse cx="522" cy="164" rx="33.5" ry="67" fill="url(#rs-face)" stroke="#4c5a72"/>
      <g stroke="#36466c" stroke-width=".6" opacity=".32">{rings}</g>
      <ellipse cx="522" cy="164" rx="13" ry="26" fill="#465778"/>
      <path d="M522 143H579V185H522a10.5 21 0 0 1 0-42Z" fill="url(#rs-metal)" stroke="#596e8a"/>
      <ellipse cx="579" cy="164" rx="10.5" ry="21" fill="url(#rs-face)" stroke="#647794"/>
      <path d="M579 150H607V178H579a7 14 0 0 1 0-28Z" fill="url(#rs-metal)" stroke="#647794"/>
      <ellipse cx="607" cy="164" rx="7" ry="14" fill="url(#rs-face)" stroke="#647794"/>
      <ellipse cx="607" cy="164" rx="3.5" ry="7" fill="#394965"/>
      <g stroke-width="1.5" stroke="currentColor">
        <path data-line="A" d="M146 79H29M146 249H29M40 79V249M36 90L40 79L44 90M36 238L40 249L44 238"/>
        <path data-line="B" d="M524 97H651M524 231H651M640 97V231M636 108L640 97L644 108M636 220L640 231L644 220"/>
        <path data-line="C" d="M158 73V23M522 73V23M158 34H522M169 30L158 34L169 38M511 30L522 34L511 38"/>
        <path data-line="D" d="M73 186V305M607 186V305M73 294H607M84 290L73 294L84 298M596 290L607 294L596 298"/>
      </g>
    </svg>"""


def render(lang):
    i = LANGS.index(lang)
    t = {k: escape(v.split('|')[i], quote=True) for k, v in WORDS.items()}
    attrs = ' '.join(f'data-{k}="{t[k]}"' for k in ('title','positive','diameter','length','count','shore','empty','thickness'))
    pins = ''.join(
        f'<button class="rs-pin" type="button" data-pin="{k}" aria-label="{k} · {t[k]}" aria-controls="rs-{k}">{k}</button>'
        for k in 'ABCD'
    )

    def field(k, suffix='', tip=''):
        key = f'<b>{k}</b>' if k in 'ABCD' else ''
        unit = '<span data-unit>mm</span>' if key else f'<span>{suffix}</span>'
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
        <div class="rs-row"><strong>{t['sketch']}</strong>
          <div role="group" aria-label="{t['units']}" class="rs-units">
            <button type="button" data-switch="mm" aria-pressed="true">mm</button>
            <button type="button" data-switch="in" aria-pressed="false">in</button>
          </div>
        </div>
        <div class="rs-sketch">{drawing()}{pins}</div>
        <div class="rs-caption">{t['hint']}</div>
        <div class="rs-calc">
          <div>{t['thickness']} <small>(A − B) / 2</small></div>
          <output id="rs-thickness" for="rs-A rs-B" aria-live="polite"></output>
        </div>
      </div>
      <div class="rs-controls">
        <fieldset><legend>{t['size']}</legend>
          <div class="rs-note">{t['optional']}</div>
          <div class="rs-grid">{''.join(field(k) for k in 'ABCD')}</div>
        </fieldset>
        <fieldset><legend>{t['cover']}</legend>
          <div class="rs-grid">
            {dropdown('material',('rubber','pu','EPDM','NBR','silicone','custom'))}
            {field('hardness','Shore A','0–100')}
            {dropdown('profile',('plain','crown','grooves','custom'))}
            {field('quantity')}
          </div>
        </fieldset>
        <div class="rs-note">{t['transfer']}</div>
        <div id="rs-error" role="alert"></div>
        <div class="rs-actions">
          <button type="submit">{t['go']} <span aria-hidden="true">→</span></button>
          <button type="button" id="rs-print">{t['print']}</button>
          <button type="reset">{t['reset']}</button>
        </div>
        <div id="rs-copy" hidden><label for="rs-text">{t['copy']}</label>
          <textarea readonly rows="6" id="rs-text"></textarea>
          <a href="../contact-and-quote.html" target="_blank" rel="noopener">{t['quote']} →</a>
        </div>
      </div>
      <div class="rs-sheet"><strong>Roller Technic · {t['title']}</strong>
        <pre id="rs-values"></pre><small>rollertechnic.hr · info@rollertechnic.hr</small>
      </div>
    </form>
    <noscript><a href="../contact-and-quote.html">{t['quote']} →</a></noscript>"""
