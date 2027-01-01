"""Localized controls for batch enquiries."""
from engineering import strings
from html import escape
import json

FIELDS=[
'ref qty service note file none add remove heading sample load total failed missing duplicate length cover grind repair new other',
'Roller ID|Quantity|Service|Dimensions / notes|Drawing|None|Add roller|Remove|Rollers|CSV template|Import sheet|Total quantity|Check the template, file format, limits and quantities. Use values only, without formulas.|Enter a roller ID, a service and a whole number for the quantity on each line.|Use unique file names for drawings.|Shorten the notes and message to 10,000 characters in total.|New covering|Regrind|Core repair|New roller|Other',
'Oznaka valjka|Količina|Usluga|Dimenzije / napomene|Crtež|Bez crteža|Dodaj valjak|Ukloni|Valjci|CSV predložak|Uvezi tablicu|Ukupna količina|Provjerite predložak, format, ograničenja i količine. Koristite vrijednosti bez formula.|U svaki redak unesite oznaku valjka i uslugu. Količina mora biti cijeli broj.|Koristite različite nazive datoteka za crteže.|Skratite napomene i poruku na ukupno 10.000 znakova.|Nova obloga|Brušenje|Popravak jezgre|Novi valjak|Ostalo',
'Codice rullo|Quantità|Servizio|Dimensioni / note|Disegno|Nessuno|Aggiungi rullo|Rimuovi|Rulli|Modello CSV|Importa foglio|Quantità totale|Verifica modello, formato, limiti e quantità. Usa solo valori senza formule.|Inserisci un codice, un servizio e una quantità intera per ogni riga.|Usa nomi diversi per i disegni.|Riduci note e messaggio a 10.000 caratteri totali.|Nuovo rivestimento|Rettifica|Riparazione dell’anima|Nuovo rullo|Altro',
'Walzen-ID|Anzahl|Leistung|Maße / Hinweise|Zeichnung|Keine|Walze hinzufügen|Entfernen|Walzen|CSV-Vorlage|Tabelle einlesen|Gesamtmenge|Vorlage, Format, Grenzen und Mengen prüfen. Nur Werte ohne Formeln verwenden.|Geben Sie je Zeile die Walzen-ID, die Leistung und die Stückzahl als ganze Zahl an.|Jede Zeichnung braucht einen eigenen Dateinamen.|Hinweise und Nachricht auf insgesamt 10.000 Zeichen kürzen.|Neubeschichtung|Nachschleifen|Kernreparatur|Neue Walze|Sonstiges',
'辊编号|数量|服务|尺寸 / 备注|图纸|无|添加辊|移除|辊清单|CSV 模板|导入表格|总数量|请检查模板、格式、限制和数量。仅使用数值或文本，不含公式。|请在每行填写辊编号、服务和数量。数量必须为整数。|请为每个图纸文件使用不同的名称。|请将备注和留言缩短至共 10,000 个字符以内。|重新包胶|重磨|修复辊芯|新辊|其他',
'Réf. du rouleau|Quantité|Prestation|Dimensions / notes|Plan|Aucun|Ajouter un rouleau|Retirer|Rouleaux|Modèle CSV|Importer un fichier|Quantité totale|Vérifiez le modèle, le format, les limites et les quantités. Utilisez des valeurs sans formules.|Saisissez une référence, une prestation et une quantité en nombre entier par ligne.|Utilisez des noms de fichiers distincts pour les plans.|Limitez les notes et le message à 10 000 caractères au total.|Regarnissage|Rectification|Réparation du noyau|Rouleau neuf|Autre',
'ID del rodillo|Cantidad|Servicio|Dimensiones / notas|Plano|Ninguno|Añadir rodillo|Eliminar|Rodillos|Plantilla CSV|Importar hoja|Cantidad total|Revise la plantilla, el formato, los límites y las cantidades. Use solo valores sin fórmulas.|Indique la referencia y el servicio en cada fila. Introduzca la cantidad como número entero.|Use nombres distintos para los archivos de planos.|Reduzca las notas y el mensaje a 10.000 caracteres en total.|Nuevo recubrimiento|Rectificado|Reparación del núcleo|Rodillo nuevo|Otro',
'ID wałka|Liczba sztuk|Usługa|Wymiary / uwagi|Rysunek|Brak|Dodaj wałek|Usuń|Wałki|Szablon CSV|Importuj arkusz|Łączna liczba sztuk|Sprawdź szablon, format, limity i ilości. Wprowadź tylko wartości bez formuł.|Każdy wiersz wymaga ID, usługi i całkowitej liczby sztuk.|Każdy plik rysunku musi mieć inną nazwę.|Skróć uwagi i wiadomość łącznie do 10 000 znaków.|Nowa powłoka|Szlifowanie|Naprawa rdzenia|Nowy wałek|Inne',
"Ознака ваљка|Количина|Услуга|Димензије / напомене|Цртеж|Без цртежа|Додај ваљак|Уклони|Ваљци|CSV шаблон|Увези табелу|Укупна количина|Проверите шаблон, формат, ограничења и количине. Користите вредности без формула.|У сваки ред унесите ознаку ваљка и услугу. Количина мора бити цео број.|Користите различите називе датотека за цртеже.|Скратите напомене и поруку на укупно 10.000 знакова.|Нова облога|Брушење|Поправка језгра|Нови ваљак|Остало"]
HELP=[
'importText drawingText',
'Up to 20 lines. Use all four template columns and the header row on the first sheet. CSV, TSV or XLSX up to 2 MB. Import adds rows locally. The spreadsheet is not attached.|Add drawings in the form below, then select a file for each line. Up to 20 attachments and 10 MB in total.',
'Najviše 20 stavki. Koristite četiri stupca iz predloška sa zaglavljem na prvom listu. CSV, TSV ili XLSX do 2 MB. Uvoz dodaje stavke lokalno, bez slanja tablice.|Dodajte crteže u obrascu ispod pa odaberite datoteku za svaku stavku. Najviše 20 privitaka i ukupno 10 MB.',
'Fino a 20 righe. Usa le quattro colonne del modello con le intestazioni nel primo foglio. CSV, TSV o XLSX fino a 2 MB. Le righe sono aggiunte in locale senza allegare il file.|Aggiungi i disegni nel modulo qui sotto e scegli un file per ogni riga. Fino a 20 allegati e 10 MB in totale.',
'Bis zu 20 Positionen. Die vier Vorlagenspalten mit Kopfzeile im ersten Blatt verwenden. CSV, TSV oder XLSX bis 2 MB. Der Import ergänzt Zeilen lokal, die Datei wird nicht angehängt.|Zeichnungen unten im Formular hinzufügen, dann je Position eine Datei auswählen. Maximal 20 Anhänge und insgesamt 10 MB.',
'最多 20 行。请在首个工作表中使用模板的四列，保留表头。支持 CSV、TSV 或 XLSX，最大 2 MB。导入仅在本地添加行，不附加原表格。|请在下方表单中添加图纸，然后为每行选择文件。最多 20 个附件，总计不超过 10 MB。',
'Jusqu’à 20 lignes. Utilisez les quatre colonnes du modèle avec en-têtes sur la première feuille. CSV, TSV ou XLSX de 2 Mo maximum. L’import ajoute les lignes en local sans joindre le fichier.|Ajoutez vos plans dans le formulaire ci-dessous, puis sélectionnez un fichier par ligne. Maximum 20 pièces jointes et 10 Mo au total.',
'Hasta 20 líneas. Use las cuatro columnas de la plantilla con encabezados en la primera hoja. CSV, TSV o XLSX hasta 2 MB. La importación agrega filas localmente sin adjuntar la hoja.|Añada los planos en el formulario y elija un archivo por línea. Máximo 20 adjuntos y 10 MB en total.',
'Do 20 pozycji. W pierwszym arkuszu użyj czterech kolumn szablonu z nagłówkami. CSV, TSV lub XLSX do 2 MB. Import dodaje wiersze lokalnie bez załączania arkusza.|Dodaj rysunki w formularzu poniżej i wybierz plik dla każdego wiersza. Do 20 załączników, łącznie do 10 MB.',
"Највише 20 ставки. Користите четири колоне из шаблона са заглављем на првом листу. CSV, TSV или XLSX до 2 MB. Увоз додаје ставке локално, без слања табеле.|Додајте цртеже у обрасцу испод па изаберите датотеку за сваку ставку. Највише 20 прилога и укупно 10 MB."]

def render(lang):
    t=strings(FIELDS,lang)
    h=strings(HELP,lang)
    options=''.join(f'<option value="{escape(t[k])}"></option>' for k in ['cover','grind','repair','new','other'])
    return f'''<fieldset class="et-panel" id="et-batch" data-labels="{escape(json.dumps(t,ensure_ascii=False))}" aria-labelledby="et-lines-title" hidden>
    <div><h2 id="et-lines-title">{t['heading']}</h2><p>{h['importText']}</p></div>
    <div class="et-buttons"><a class="et-btn" id="et-template" download="roller-technic.csv">{t['sample']} ↓</a>
    <button type="button" class="et-btn" id="et-load">{t['load']} ↑</button>
    <input id="et-sheet" type="file" accept=".csv,.tsv,.xlsx" aria-label="{t['load']}" hidden></div>
    <p>{h['drawingText']}</p>
    <datalist id="et-services">{options}</datalist>
    <div id="et-lines"></div>
    <div class="et-buttons"><button type="button" class="et-btn et-primary" id="et-add">＋ {t['add']}</button>
    <output class="et-stats" id="et-tally"></output></div>
    <p class="et-error" role="alert" tabindex="-1" id="et-issue"></p>
    </fieldset>'''
