"""Knife envelope configurator and shared, localized order details."""
from html import escape
import json

KEYS = """title type job new sharpen D d T B L H P quantity work thickness grade unknown compare
sketch spin drag reset print notice help invalid unavailable fallback optional notes""".split()

TEXT = {
    "en": """3D knife configurator|Knife type|Service|New tool|Sharpening and refurbishment|Outside diameter|Bore diameter|Thickness|Width|Length|Dish depth|Tooth pitch|Quantity|Material to cut or process|Material thickness|Steel grade|To be confirmed|Compare designations|Dimensioned sketch|3D view|Drag to rotate or use the arrow keys.|Reset view|Print / Save PDF|Outline only, not to scale. Confirm the profile, mounting and tolerances before production.|Enter the dimensions you know in mm or attach a drawing on the next page. Only values you enter are transferred.|The bore diameter must be smaller than the outside diameter.|Automatic transfer is unavailable. Copy these details into the enquiry.|Open enquiry|Enter any known dimensions in mm. A drawing can replace the dimensions and notes.|Machine, mounting and other details""",
    "hr": """3D konfigurator noževa|Vrsta noža|Usluga|Novi alat|Oštrenje i obnova|Vanjski promjer|Promjer provrta|Debljina|Širina|Duljina|Dubina tanjura|Korak zuba|Količina|Materijal koji režete ili obrađujete|Debljina materijala|Oznaka čelika|Prema dogovoru|Usporedi oznake|Kotirana skica|3D prikaz|Za okretanje povucite model ili upotrijebite tipke sa strelicama.|Početni pogled|Ispiši / Spremi PDF|Obris je shematski, bez mjerila. Prije izrade potvrdite profil, način pričvršćenja i tolerancije.|Unesite poznate mjere u mm ili na sljedećoj stranici priložite nacrt. Prenose se samo uneseni podaci.|Promjer provrta mora biti manji od vanjskog promjera.|Automatski prijenos nije dostupan. Kopirajte ove podatke u upit.|Otvori upit|Unesite poznate mjere u mm. Ako priložite nacrt, možete preskočiti mjere i napomene.|Stroj, način pričvršćenja i ostale napomene""",
    "it": """Configuratore 3D di lame|Tipo di lama|Servizio|Utensile nuovo|Affilatura e ripristino|Diametro esterno|Diametro del foro|Spessore|Larghezza|Lunghezza|Profondità della tazza|Passo dei denti|Quantità|Materiale da tagliare o lavorare|Spessore del materiale|Tipo di acciaio|Da definire|Confronta le sigle|Disegno quotato|Vista 3D|Trascina il modello o usa le frecce per ruotarlo.|Vista iniziale|Stampa / Salva PDF|Sagoma indicativa, non in scala. Conferma profilo, fissaggio e tolleranze prima della produzione.|Inserisci le misure note in mm o allega un disegno nella pagina successiva. Vengono trasferiti solo i dati inseriti.|Il diametro del foro deve essere inferiore al diametro esterno.|Trasferimento automatico non disponibile. Copia questi dati nella richiesta.|Apri richiesta|Inserisci le misure note in mm. Se alleghi il disegno, puoi omettere misure e note.|Macchina, fissaggio e altre note""",
    "de": """3D-Messerkonfigurator|Messertyp|Leistung|Neues Werkzeug|Schärfen und Aufarbeiten|Außendurchmesser|Bohrungsdurchmesser|Dicke|Breite|Länge|Tellertiefe|Zahnteilung|Stückzahl|Zu bearbeitendes Material|Materialdicke|Stahlsorte|Nach Absprache|Bezeichnungen vergleichen|Maßskizze|3D-Ansicht|Zum Drehen ziehen oder Pfeiltasten verwenden.|Ausgangsansicht|Drucken / PDF speichern|Schematischer Umriss, nicht maßstäblich. Profil, Befestigung und Toleranzen vor der Fertigung bestätigen.|Bekannte Maße in mm eingeben oder im nächsten Schritt eine Zeichnung anhängen. Nur eingegebene Werte werden übernommen.|Der Bohrungsdurchmesser muss kleiner als der Außendurchmesser sein.|Automatische Übertragung nicht verfügbar. Kopieren Sie diese Angaben in die Anfrage.|Anfrage öffnen|Bekannte Maße in mm eingeben. Mit Zeichnung sind Maße und Anmerkungen optional.|Maschine, Befestigung und weitere Angaben""",
    "zh": """3D 刀具配置器|刀具类型|服务|新制刀具|刃磨与修复|外径|孔径|厚度|宽度|长度|碟形深度|齿距|数量|待切割或加工的材料|材料厚度|钢材牌号|待确认|对照牌号|尺寸简图|3D 视图|拖动模型或按方向键旋转。|重置视角|打印 / 保存为 PDF|轮廓仅供参考，未按比例绘制。生产前请确认轮廓、安装方式和公差。|请以毫米为单位输入已知尺寸，也可以在下一页上传图纸。仅传递您填写的数据。|孔径必须小于外径。|无法自动传递。请将以下内容复制到询价表中。|打开询价表|请以毫米为单位填写已知尺寸。如附图纸，可省略尺寸和备注。|设备、安装方式和其他说明""",
    "fr": """Configurateur 3D de lames|Type de lame|Prestation|Outil neuf|Affûtage et remise en état|Diamètre extérieur|Alésage|Épaisseur|Largeur|Longueur|Profondeur de cuvette|Pas de denture|Quantité|Matière à découper ou à travailler|Épaisseur de la matière|Nuance d’acier|À confirmer|Comparer les nuances|Croquis coté|Vue 3D|Faites glisser le modèle ou utilisez les flèches pour le faire pivoter.|Vue initiale|Imprimer / Enregistrer en PDF|Contour indicatif, hors échelle. Confirmez le profil, la fixation et les tolérances avant fabrication.|Indiquez les cotes connues en mm ou joignez un plan à l’étape suivante. Seules les valeurs saisies sont reprises.|Le diamètre de l’alésage doit être inférieur au diamètre extérieur.|Transfert automatique indisponible. Copiez ces données dans la demande.|Ouvrir la demande|Indiquez les cotes connues en mm. Si vous joignez un plan, les cotes et les notes sont facultatives.|Machine, fixation et autres précisions""",
    "es": """Configurador 3D de cuchillas|Tipo de cuchilla|Servicio|Herramienta nueva|Afilado y reacondicionamiento|Diámetro exterior|Diámetro del orificio|Espesor|Ancho|Longitud|Profundidad del plato|Paso de los dientes|Cantidad|Material que se va a cortar o procesar|Espesor del material|Tipo de acero|Por confirmar|Comparar designaciones|Croquis acotado|Vista 3D|Arrastre el modelo o use las flechas para girarlo.|Vista inicial|Imprimir / Guardar PDF|Contorno esquemático, sin escala. Confirme el perfil, la fijación y las tolerancias antes de la fabricación.|Indique las medidas conocidas en mm o adjunte un plano en el siguiente paso. Solo se transfieren los datos introducidos.|El diámetro del orificio debe ser menor que el diámetro exterior.|La transferencia automática no está disponible. Copie estos datos en la solicitud.|Abrir solicitud|Indique las medidas conocidas en mm. Si adjunta un plano, puede omitir las medidas y las notas.|Máquina, fijación y otros detalles""",
    "pl": """Konfigurator 3D noży|Typ noża|Usługa|Nowe narzędzie|Ostrzenie i regeneracja|Średnica zewnętrzna|Średnica otworu|Grubość|Szerokość|Długość|Głębokość talerza|Podziałka zębów|Liczba sztuk|Materiał do cięcia lub obróbki|Grubość materiału|Gatunek stali|Do uzgodnienia|Porównaj oznaczenia|Szkic z wymiarami|Widok 3D|Przeciągnij model lub użyj klawiszy strzałek, aby go obrócić.|Widok początkowy|Drukuj / Zapisz PDF|Zarys poglądowy, bez zachowania skali. Przed wykonaniem potwierdź profil, mocowanie i tolerancje.|Wpisz znane wymiary w mm lub załącz rysunek w następnym kroku. Przenoszone są tylko wpisane dane.|Średnica otworu musi być mniejsza od średnicy zewnętrznej.|Automatyczne przeniesienie jest niedostępne. Skopiuj dane do zapytania.|Otwórz zapytanie|Wpisz znane wymiary w mm. Jeśli załączysz rysunek, możesz pominąć wymiary i uwagi.|Maszyna, mocowanie i pozostałe uwagi""",
    "sr": """3D конфигуратор ножева|Врста ножа|Услуга|Нови алат|Оштрење и обнова|Спољни пречник|Пречник отвора|Дебљина|Ширина|Дужина|Дубина тањира|Корак зуба|Количина|Материјал који сечете или обрађујете|Дебљина материјала|Ознака челика|По договору|Упореди ознаке|Котирана скица|3D приказ|За окретање превуците модел или користите тастере са стрелицама.|Почетни приказ|Штампај / Сачувај PDF|Шематски обрис без размере. Пре израде потврдите профил, причвршћење и толеранције.|Унесите познате мере у mm или приложите цртеж на следећој страници. Преносе се само унети подаци.|Пречник отвора мора бити мањи од спољног пречника.|Аутоматски пренос није доступан. Копирајте ове податке у упит.|Отвори упит|Унесите познате мере у mm. Ако приложите цртеж, можете прескочити мере и напомене.|Машина, причвршћење и остале напомене""",
}

# Envelope dimensions depend on the tool, not on the visitor's language.
DIMS = (
    'DdTH', 'DdB', 'DdT', 'DdB', 'DdTP', 'DdT', 'LBT', 'LBT',
    'DdL', 'LBT', 'LBT', 'LBT', 'LBTP', 'LBT', 'DdL', 'DdT',
)


def label(lang):
    return TEXT[lang].split('|')[0]


def payload(lang, studio=False):
    from knives import DATA, SLUGS
    data = DATA[lang]
    t = dict(zip(KEYS, TEXT[lang].split('|'), strict=True))
    types = {}
    for slug, dims, group in zip(SLUGS, DIMS, data['groups'], strict=True):
        types[slug] = dict(name=group['name'], dims=dims, grades=group['grades'],
                           range=group['size'])
    cfg = dict(t=t, types=types, title=data['title'], cta=data['cta'])
    if studio:
        cfg.update(headers=data['steelHeaders'], rows=data['steels'], note=data['materialNote'])
    return json.dumps(cfg, ensure_ascii=False, separators=(',', ':'))


def render(lang, contact, slug=None):
    return f'''<section class="bc-studio" id="blade-config" hidden
      aria-labelledby="bc-title" data-settings="{escape(payload(lang, True))}"
      data-slug="{escape(slug or '')}" data-contact="{escape(contact)}">
      <h2 id="bc-title">{escape(label(lang))}</h2>
    </section>'''
