"""Localized controls for roller geometry, surface preview and drawing export."""
from html import escape

# Store related terms together so changes to the dimensional key stay in sync.
LANGS = ('en', 'hr', 'de', 'it', 'zh', 'fr', 'es', 'pl', 'sr')
WORDS = {
    'title': 'Roller specification|Specifikacija valjka|Walzenspezifikation|Specifica del rullo|辊筒规格|Fiche du rouleau|Ficha del rodillo|Specyfikacja wałka|Спецификација ваљка',
    'sketch': 'Roller drawing|Crtež valjka|Walzenzeichnung|Disegno del rullo|辊筒示意图|Schéma du rouleau|Esquema del rodillo|Rysunek wałka|Цртеж ваљка',
    'hint': 'Select a letter to enter a dimension. Drawing not to scale.|Odaberite slovo za unos mjere. Crtež nije u mjerilu.|Für die Maßeingabe einen Buchstaben wählen. Skizze nicht maßstabsgetreu.|Seleziona una lettera per inserire una quota. Disegno non in scala.|点击字母输入尺寸。示意图未按比例绘制。|Sélectionnez une lettre pour saisir une cote. Schéma hors échelle.|Elija una letra para introducir una medida. Esquema sin escala.|Wybierz literę, aby wpisać wymiar. Rysunek poglądowy, bez skali.|Изаберите слово за унос мере. Цртеж није у размери.',
    'units': 'Units|Mjerne jedinice|Einheiten|Unità|单位|Unités|Unidades|Jednostki|Мерне јединице',
    'size': 'Dimensions|Dimenzije|Abmessungen|Dimensioni|尺寸|Dimensions|Dimensiones|Wymiary|Димензије',
    'optional': 'Leave unknown values blank.|Nepoznate vrijednosti ostavite prazne.|Unbekannte Werte frei lassen.|Lascia vuoti i valori sconosciuti.|不确定的项目可留空。|Laissez les valeurs inconnues en blanc.|Deje en blanco los datos que no conoce.|Nieznane wartości pozostaw puste.|Непознате вредности оставите празне.',
    'A': 'Finished diameter|Završni promjer|Fertigdurchmesser|Diametro finito|成品外径|Diamètre fini|Diámetro final|Średnica końcowa|Завршни пречник',
    'B': 'Core diameter|Promjer jezgre|Kerndurchmesser|Diametro dell’anima|辊芯直径|Diamètre du noyau|Diámetro del núcleo|Średnica rdzenia|Пречник језгра',
    'C': 'Covered face length|Duljina obloge|Belaglänge|Lunghezza rivestita|包胶面长度|Longueur revêtue|Longitud revestida|Długość powłoki|Дужина облоге',
    'D': 'Overall length|Ukupna duljina|Gesamtlänge|Lunghezza totale|总长|Longueur totale|Longitud total|Długość całkowita|Укупна дужина',
    'thickness': 'Nominal radial thickness|Nazivna radijalna debljina obloge|Radiale Nennbelagstärke|Spessore radiale nominale|公称单边厚度|Épaisseur radiale nominale|Espesor radial nominal|Nominalna grubość promieniowa powłoki|Називна радијална дебљина облоге',
    'cover': 'Covering|Obloga|Belag|Rivestimento|包胶|Revêtement|Revestimiento|Powłoka|Облога',
    'material': 'Material|Materijal|Werkstoff|Materiale|材料|Matière|Material|Materiał|Материјал',
    'hardness': 'Hardness|Tvrdoća|Härte|Durezza|硬度|Dureté|Dureza|Twardość|Тврдоћа',
    'profile': 'Surface profile|Profil površine|Oberflächenprofil|Profilo della superficie|表面轮廓|Profil de surface|Perfil de superficie|Profil powierzchni|Профил површине',
    'quantity': 'Quantity|Količina|Stückzahl|Quantità|数量|Quantité|Cantidad|Liczba sztuk|Количина',
    'unknown': 'To be confirmed|Za potvrdu|Noch offen|Da confermare|待确认|À confirmer|Por confirmar|Do uzgodnienia|За потврду',
    'rubber': 'Rubber|Guma|Gummi|Gomma|橡胶|Caoutchouc|Caucho|Guma|Гума',
    'pu': 'Polyurethane|Poliuretan|Polyurethan|Poliuretano|聚氨酯|Polyuréthane|Poliuretano|Poliuretan|Полиуретан',
    'silicone': 'Silicone|Silikon|Silikon|Silicone|硅橡胶|Silicone|Silicona|Silikon|Силикон',
    'plain': 'Cylindrical|Cilindrični|Zylindrisch|Cilindrico|圆柱形|Cylindrique|Cilíndrico|Walcowy|Цилиндрични',
    'crown': 'Crowned|Bombirani|Ballig|Bombato|中高形|Bombé|Abombado|Baryłkowy|Бомбирани',
    'grooves': 'Grooved|Žljebljeni|Genutet|Scanalato|开槽|Rainuré|Ranurado|Rowkowany|Ожлебљени',
    'custom': 'As per drawing|Prema crtežu|Nach Zeichnung|Come da disegno|按图纸|Selon plan|Según plano|Według rysunku|Према цртежу',
    'review': 'Review before sending|Pregled prije slanja|Vor dem Senden prüfen|Rivedi prima di inviare|发送前请核对|Vérifier avant envoi|Revisar antes de enviar|Sprawdź przed wysłaniem|Преглед пре слања',
    'go': 'Use in quote request|Dodaj u upit|In Anfrage übernehmen|Aggiungi alla richiesta|添加到询价单|Ajouter à la demande de devis|Añadir a la solicitud|Dodaj do zapytania|Додај у упит',
    'transfer': 'Only these specifications pass to the quote form in this tab. Add drawings and contact details there.|U obrazac u ovoj kartici prenose se samo specifikacije. Tamo dodajte crteže i kontaktne podatke.|Nur diese Angaben werden in diesem Tab ins Anfrageformular übernommen. Dort können Sie Zeichnungen und Kontaktdaten hinzufügen.|In questa scheda vengono trasferite al modulo solo le specifiche. Aggiungi lì disegni e recapiti.|仅将以上规格转入当前标签页的询价表单。请在表单中添加图纸和联系方式。|Seules ces spécifications sont transférées au formulaire dans cet onglet. Ajoutez-y vos plans et coordonnées.|Solo se transfieren estas especificaciones al formulario de esta pestaña. Añada allí sus planos y datos de contacto.|Do formularza na tej karcie zostaną przeniesione tylko te parametry. Tam dodaj rysunki i dane kontaktowe.|У образац у овој картици преносе се само спецификације. Тамо додајте цртеже и контактне податке.',
    'print': 'Print / PDF|Ispis / PDF|Drucken / PDF|Stampa / PDF|打印 / PDF|Imprimer / PDF|Imprimir / PDF|Drukuj / PDF|Штампање / PDF',
    'reset': 'Reset|Poništi|Zurücksetzen|Azzera|重置|Réinitialiser|Restablecer|Wyczyść|Поништи',
    'positive': 'Enter a dimension greater than zero.|Unesite pozitivnu mjeru.|Positives Maß eingeben.|Inserisci una misura positiva.|请输入大于零的尺寸。|Entrez une cote positive.|Introduzca una medida positiva.|Wpisz dodatni wymiar.|Унесите позитивну меру.',
    'diameter': 'The core diameter must be smaller than the finished diameter.|Promjer jezgre mora biti manji od završnog promjera.|Der Kerndurchmesser muss kleiner als der Fertigdurchmesser sein.|Il diametro dell’anima deve essere inferiore a quello finito.|辊芯直径应小于成品外径。|Le diamètre du noyau doit être inférieur au diamètre fini.|El diámetro del núcleo debe ser menor que el final.|Średnica rdzenia musi być mniejsza niż końcowa.|Пречник језгра мора бити мањи од завршног пречника.',
    'length': 'Overall length must include the entire covered face.|Ukupna duljina mora uključivati cijelu oblogu.|Die Gesamtlänge muss die gesamte Belaglänge umfassen.|La lunghezza totale deve comprendere tutta la parte rivestita.|总长不能小于包胶面长度。|La longueur totale doit inclure toute la partie revêtue.|La longitud total debe incluir toda la parte revestida.|Długość całkowita musi obejmować całą powłokę.|Укупна дужина мора укључивати целу облогу.',
    'shore': 'Enter a value from 0 to 100.|Unesite vrijednost od 0 do 100.|0 bis 100 eingeben.|Inserisci un valore da 0 a 100.|请输入 0 到 100 之间的值。|Entrez une valeur de 0 à 100.|Introduzca un valor de 0 a 100.|Wpisz wartość od 0 do 100.|Унесите вредност од 0 до 100.',
    'count': 'Enter a whole number of at least one.|Unesite cijeli broj veći od nule.|Positive ganze Zahl eingeben.|Inserisci un intero positivo.|请输入正整数。|Entrez un entier positif.|Introduzca un entero positivo.|Wpisz dodatnią liczbę całkowitą.|Унесите цео број већи од нуле.',
    'empty': 'Add a dimension or a covering detail first.|Prvo unesite mjeru ili podatak o oblozi.|Zuerst ein Maß oder Belagdetail angeben.|Aggiungi prima una misura o un dettaglio del rivestimento.|请先填写尺寸或包胶信息。|Ajoutez une cote ou un détail du revêtement.|Añada una medida o un dato del revestimiento.|Wprowadź wymiar lub parametr powłoki.|Прво унесите меру или податак о облози.',
    'copy': 'Transfer unavailable. Copy this text into the quote form.|Prijenos nije dostupan. Kopirajte ovaj tekst u upit.|Übernahme nicht möglich. Text ins Anfrageformular kopieren.|Trasferimento non disponibile. Copia il testo nel modulo.|无法自动转入。请将以下内容复制到询价单。|Transfert impossible. Copiez le texte dans le formulaire.|Transferencia no disponible. Copie el texto en el formulario.|Nie można przenieść danych. Skopiuj tekst do formularza.|Пренос није доступан. Копирајте овај текст у упит.',
    'quote': 'Open quote form|Otvori obrazac|Anfrageformular öffnen|Apri il modulo|打开询价单|Ouvrir le formulaire|Abrir formulario|Otwórz formularz|Отвори образац',
}


WORDS.update({
    'model': '3D view|3D prikaz|3D-Ansicht|Vista 3D|三维预览|Vue 3D|Vista 3D|Widok 3D|3D приказ',
    'view': 'View angle|Kut gledanja|Blickwinkel|Angolo di vista|视角|Angle de vue|Ángulo de vista|Kąt widzenia|Угао гледања',
    'reference': 'The shape and colours are illustrative. Check the dimensions against your machine drawing.|Oblik i boje služe samo kao primjer. Provjerite mjere prema crtežu stroja.|Geometrie und Farben sind beispielhaft. Maße mit der Maschinenzeichnung abgleichen.|Geometria e colori indicativi. Verifica le quote sul disegno della macchina.|几何形状与颜色仅供参考。请对照设备图纸核实尺寸。|Géométrie et couleurs indicatives. Vérifiez les cotes sur le plan de la machine.|Geometría y colores ilustrativos. Compruebe las cotas en el plano de la máquina.|Kształt i kolory są poglądowe. Sprawdź wymiary na rysunku maszyny.|Облик и боје служе само као пример. Проверите мере према цртежу машине.',
    'nts': 'Reference drawing · Not to scale|Informativni crtež · Nije u mjerilu|Referenzskizze · Nicht maßstäblich|Disegno indicativo · Fuori scala|参考示意图 · 未按比例绘制|Schéma indicatif · Hors échelle|Esquema orientativo · Sin escala|Rysunek poglądowy · Bez skali|Информативни цртеж · Није у размери',
    'shaft': 'Shaft ends|Krajevi osovine|Wellenenden|Estremità dell’albero|轴头|Extrémités d’arbre|Extremos del eje|Końce wału|Крајеви осовине',
    'E': 'Left shaft diameter|Promjer lijevog kraja osovine|Wellendurchmesser links|Diametro albero sinistro|左轴头直径|Diamètre d’arbre gauche|Diámetro del eje izquierdo|Średnica lewego czopa|Пречник левог краја осовине',
    'F': 'Right shaft diameter|Promjer desnog kraja osovine|Wellendurchmesser rechts|Diametro albero destro|右轴头直径|Diamètre d’arbre droit|Diámetro del eje derecho|Średnica prawego czopa|Пречник десног краја осовине',
    'G': 'Left extension|Lijevi prepust|Überstand links|Sporgenza sinistra|左侧伸出长度|Dépassement gauche|Saliente izquierdo|Wysunięcie z lewej|Леви препуст',
    'H': 'Right extension|Desni prepust|Überstand rechts|Sporgenza destra|右侧伸出长度|Dépassement droit|Saliente derecho|Wysunięcie z prawej|Десни препуст',
    'extensions': 'Check all lengths. D must equal C + G + H.|Provjerite duljine. D mora biti C + G + H.|Längen prüfen. D muss C + G + H entsprechen.|Controlla le lunghezze. D deve essere uguale a C + G + H.|请检查各项长度，确保 D = C + G + H。|Vérifiez les longueurs. D doit être égal à C + G + H.|Revise las longitudes. D debe ser igual a C + G + H.|Sprawdź długości. D musi równać się C + G + H.|Проверите дужине. D мора бити C + G + H.',
    'zero': 'Enter zero or a positive length.|Unesite nulu ili pozitivnu duljinu.|Null oder positive Länge eingeben.|Inserisci zero o una lunghezza positiva.|请输入零或正长度。|Entrez zéro ou une longueur positive.|Introduzca cero o una longitud positiva.|Wpisz zero lub dodatnią długość.|Унесите нулу или позитивну дужину.',
    'pattern': 'Groove pattern|Raspored utora|Nutmuster|Tipo di scanalatura|槽纹|Motif des rainures|Patrón de ranuras|Układ rowków|Распоред жлебова',
    'smooth': 'Smooth|Glatki|Glatt|Liscio|光面|Lisse|Liso|Gładki|Глатки',
    'chevron': 'Chevron|V-uzorak|Pfeilnut|A V|人字纹|Chevron|En V|Jodełka|V-узорак',
    'spiral': 'Spiral|Spiralni|Spirale|Spirale|螺旋纹|Spirale|Espiral|Spiralne|Спирални',
    'diamond': 'Diamond|Rombovi|Rauten|Romboidale|菱形纹|Losanges|Rombos|Rombowe|Ромбови',
    'rings': 'Rings|Prstenasti|Ringnuten|Anelli|环形槽|Anneaux|Anillos|Pierścienie|Прстенасти',
    'pitch': 'Axial pitch|Aksijalni korak|Axialteilung|Passo assiale|轴向节距|Pas axial|Paso axial|Podziałka osiowa|Аксијални корак',
    'depth': 'Groove depth|Dubina utora|Nuttiefe|Profondità scanalatura|槽深|Profondeur de rainure|Profundidad de ranura|Głębokość rowka|Дубина жлеба',
    'width': 'Axial groove width|Aksijalna širina utora|Axiale Nutbreite|Larghezza assiale della scanalatura|轴向槽宽|Largeur axiale de la rainure|Ancho axial de ranura|Szerokość osiowa rowka|Аксијална ширина жлеба',
    'checkwidth': 'Width must be less than pitch.|Širina mora biti manja od koraka.|Breite muss kleiner als die Teilung sein.|La larghezza deve essere inferiore al passo.|槽宽应小于节距。|La largeur doit être inférieure au pas.|El ancho debe ser menor que el paso.|Szerokość musi być mniejsza niż podziałka.|Ширина мора бити мања од корака.',
    'checkdepth': 'Depth must be less than the covering thickness.|Dubina mora biti manja od debljine obloge.|Tiefe muss kleiner als die Belagstärke sein.|La profondità deve essere inferiore allo spessore del rivestimento.|槽深应小于包胶厚度。|La profondeur doit être inférieure à l’épaisseur du revêtement.|La profundidad debe ser menor que el espesor del recubrimiento.|Głębokość musi być mniejsza niż grubość powłoki.|Дубина мора бити мања од дебљине облоге.',
    'finish': 'Surface finish|Završna obrada|Oberflächenfinish|Finitura|表面处理|Finition|Acabado|Wykończenie|Завршна обрада',
    'ground': 'Ground|Brušena|Geschliffen|Rettificata|磨削|Rectifiée|Rectificado|Szlifowana|Брушена',
    'polished': 'Polished|Polirana|Poliert|Lucidata|抛光|Polie|Pulido|Polerowana|Полирана',
    'fine': 'Finely ground|Fino brušena|Feingeschliffen|Rettificata finemente|精磨|Rectifiée finement|Rectificado fino|Szlifowana precyzyjnie|Фино брушена',
    'colour': 'Colour|Boja|Farbe|Colore|颜色|Couleur|Color|Kolor|Боја',
    'blue': 'Blue|Plava|Blau|Blu|蓝色|Bleu|Azul|Niebieski|Плава',
    'red': 'Red|Crvena|Rot|Rosso|红色|Rouge|Rojo|Czerwony|Црвена',
    'black': 'Black|Crna|Schwarz|Nero|黑色|Noir|Negro|Czarny|Црна',
    'white': 'White|Bijela|Weiß|Bianco|白色|Blanc|Blanco|Biały|Бела',
    'green': 'Green|Zelena|Grün|Verde|绿色|Vert|Verde|Zielony|Зелена',
    'orange': 'Orange|Narančasta|Orange|Arancione|橙色|Orange|Naranja|Pomarańczowy|Наранџаста',
    'export': 'Download SVG|Preuzmi SVG|SVG herunterladen|Scarica SVG|下载 SVG|Télécharger SVG|Descargar SVG|Pobierz SVG|Преузми SVG',
    'drawing': 'Drawing|Crtež|Skizze|Disegno|图纸|Schéma|Dibujo|Rysunek|Цртеж',
    'pitchdemo': 'Preview pitch|Korak u prikazu|Teilung in der Ansicht|Passo in anteprima|预览节距|Pas de l’aperçu|Paso de la vista previa|Podziałka na podglądzie|Корак у приказу',
})


WORDS.update({
    'section':'Groove section|Presjek utora|Nutquerschnitt|Sezione della scanalatura|槽截面|Section de la rainure|Sección de la ranura|Przekrój rowka|Пресек жлеба',
    'square':'Flat bottom|Ravno dno|Flachgrund|Fondo piatto|平底|Fond plat|Fondo plano|Płaskie dno|Равно дно',
    'round':'U-shaped|U-profil|U-Profil|Profilo a U|U 形|Profil en U|Perfil en U|Profil U|U-профил',
    'vee':'V-shaped|V-profil|V-Profil|Profilo a V|V 形|Profil en V|Perfil en V|Profil V|V-профил',
    'starts':'Starts per helix direction|Broj početaka po smjeru|Gänge je Richtung|Principi per direzione|各方向螺旋头数|Filets par sens|Entradas por sentido|Liczba zwojów na kierunek|Број почетака по смеру',
    'hand':'Spiral direction|Smjer spirale|Spiralrichtung|Direzione spirale|螺旋方向|Sens de la spirale|Sentido de la espiral|Kierunek spirali|Смер спирале',
    'left':'Left-hand|Lijevi|Links|Sinistrorsa|左旋|À gauche|Izquierda|Lewy|Леви',
    'right':'Right-hand|Desni|Rechts|Destrorsa|右旋|À droite|Derecha|Prawy|Десни',
    'wall':'Cover below groove|Obloga ispod utora|Belag unter der Nut|Rivestimento sotto la scanalatura|槽底胶层厚度|Revêtement sous la rainure|Revestimiento bajo la ranura|Powłoka pod rowkiem|Облога испод жлеба',
    'lead':'Axial advance per turn|Aksijalni pomak po okretaju|Vorschub pro Umdrehung|Avanzamento per giro|每转轴向进给量|Avance par tour|Avance por vuelta|Posuw na obrót|Аксијални помак по окретају',
    'open':'Open a CAD file|Otvori CAD datoteku|CAD-Datei öffnen|Apri file CAD|打开 CAD 文件|Ouvrir un fichier CAO|Abrir archivo CAD|Otwórz plik CAD|Отвори CAD датотеку',
    'privacy':'Local preview only. No file is sent or attached to your quote. STEP and IGES need a 7 MB reader on first use.|Lokalni pregled. Datoteka se ne šalje niti prilaže upitu. Za STEP i IGES pri prvoj uporabi preuzima se čitač od 7 MB.|Lokale Vorschau. Die Datei wird weder versandt noch angehängt. Für STEP und IGES wird beim ersten Mal ein 7-MB-Modul geladen.|Anteprima locale. Il file non viene inviato né allegato al preventivo. Al primo utilizzo STEP e IGES richiedono un lettore da 7 MB.|仅供本地预览。文件不会上传或附加到询价中。首次打开 STEP 或 IGES 时需下载 7 MB 的读取模块。|Aperçu local. Le fichier n’est ni envoyé ni joint au devis. STEP et IGES nécessitent un lecteur de 7 Mo à la première utilisation.|Vista local. No se envía ni adjunta el archivo a la solicitud. STEP e IGES requieren un lector de 7 MB al primer uso.|Podgląd lokalny. Plik nie jest wysyłany ani dołączany do zapytania. Pierwsze użycie STEP i IGES wymaga pobrania czytnika 7 MB.|Локални преглед. Датотека се не шаље нити прилаже упиту. За STEP и IGES при првој употреби преузима се читач од 7 MB.',
    'loading':'Reading model…|Učitavanje modela…|Modell wird eingelesen…|Lettura del modello…|正在读取模型…|Lecture du modèle…|Leyendo el modelo…|Wczytywanie modelu…|Учитавање модела…',
    'unsupported':'Could not open this model. Check the format, complexity and connection.|Nije moguće otvoriti model. Provjerite format, složenost i vezu.|Modell konnte nicht geöffnet werden. Format, Komplexität und Verbindung prüfen.|Impossibile aprire il modello. Verifica formato, complessità e connessione.|无法打开模型。请检查格式、复杂度和网络连接。|Impossible d’ouvrir le modèle. Vérifiez le format, la complexité et la connexion.|No se pudo abrir el modelo. Compruebe el formato, la complejidad y la conexión.|Nie można otworzyć modelu. Sprawdź format, złożoność i połączenie.|Није могуће отворити модел. Проверите формат, сложеност и везу.',
    'limit':'Supported formats up to 10 MB|Podržani formati do 10 MB|Unterstützte Formate bis 10 MB|Formati supportati fino a 10 MB|支持的格式，最大 10 MB|Formats acceptés jusqu’à 10 Mo|Formatos compatibles hasta 10 MB|Obsługiwane formaty do 10 MB|Подржани формати до 10 MB',
    'remove':'Clear file|Ukloni datoteku|Datei entfernen|Rimuovi file|清除文件|Retirer le fichier|Quitar archivo|Usuń plik|Уклони датотеку',
    'bounds':'Approx. extents|Približne vanjske mjere|Ungefähre Außenmaße|Ingombro approssimativo|近似外形尺寸|Encombrement approximatif|Dimensiones aprox.|Przybliżone wymiary|Приближне спољашње мере',
    'unitless':'STL units|STL jedinice|STL-Einheiten|Unità STL|STL 单位|Unités STL|Unidades STL|Jednostki STL|STL јединице',
    'zoom':'Zoom|Povećanje|Zoom|Zoom|缩放|Zoom|Zoom|Powiększenie|Повећање',
    'orbit':'Drag to rotate or use arrow keys|Povucite za okretanje ili koristite strelice|Zum Drehen ziehen oder Pfeiltasten verwenden|Trascina per ruotare o usa le frecce|拖动或使用方向键旋转|Faites glisser ou utilisez les flèches pour pivoter|Arrastre o use las flechas para girar|Przeciągnij lub użyj strzałek, aby obrócić|Повуците за окретање или користите стрелице',
    'source':'Source code|Izvorni kod|Quellcode|Codice sorgente|源代码|Code source|Código fuente|Kod źródłowy|Изворни код',
})


# Unmodified, same-origin CAD reader. Pin both version and npm integrity and
# publish both license notices. Only the CAD worker loads the reader on demand.
from functools import lru_cache
from pathlib import Path
import hashlib
import io
import tarfile
from urllib.request import urlopen

@lru_cache(maxsize=1)
def cad_assets():
    worker = Path(__file__).with_name('cad-worker.js').read_bytes()
    target = Path('js/rt-cad-0.0.23')
    target.mkdir(exist_ok=True, parents=True)
    Path('js/cad-worker.js').write_bytes(worker)
    source = 'https://registry.npmjs.org/occt-import-js/-/occt-import-js-0.0.23.tgz'
    digest = '4457d84176055f90b5981d40cb09b44a17142b35ceaff5734e797384148324e47a60200fb751d80b37975a0d6fc308e7fdc531c2a44d861b5fd5d95ec2865809'
    for attempt in range(3):
        try:
            with urlopen(source, timeout=25) as res:
                data=res.read(6000000)
            break
        except OSError:
            if attempt==2:
                raise
    if hashlib.sha512(data).hexdigest()!=digest:
        raise ValueError('Unexpected CAD reader package')
    with tarfile.open(fileobj=io.BytesIO(data), mode='r:gz') as archive:
        for name in ['occt-import-js.wasm','occt-import-js.js','license.occt-import-js.txt','license.occt.txt']:
            (target/name).write_bytes(archive.extractfile('package/dist/'+name).read())
    return hashlib.sha256(worker).hexdigest()[:12]


def render(lang):
    i = LANGS.index(lang)
    t = {k: escape(v.split('|')[i], quote=True) for k, v in WORDS.items()}
    attrs = ' '.join(f'data-{k}="{t[k]}"' for k in ('title','positive','diameter','length','count','shore','empty','thickness',
        'extensions','zero','checkwidth','checkdepth','nts','sketch','reference','pattern','wall','lead','section'))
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
            <button type="button" data-view="cad" aria-pressed="false">CAD</button>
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
        <div id="rs-cad" hidden data-worker="/js/cad-worker.js?v={cad_assets()}" data-loading="{t['loading']}" data-unsupported="{t['unsupported']}" data-limit="{t['limit']}" data-bounds="{t['bounds']}" data-unitless="{t['unitless']}">
          <div class="rs-stage" id="rs-cad-stage" hidden>
            <canvas width="960" height="620" id="rs-part" tabindex="0" aria-label="{t['orbit']}"></canvas>
          </div>
          <div id="rs-orbit" hidden>
            <div class="rs-caption">{t['orbit']}</div>
            <div class="rs-slide"><label for="rs-zoom">{t['zoom']}</label>
              <input id="rs-zoom" type="range" min="50" max="350" step="5" value="100"/>
              <button type="button" id="rs-fit">{t['reset']}</button>
            </div>
          </div>
          <div id="rs-cad-status" role="status"></div>
          <div class="rs-file-actions">
            <button type="button" id="rs-open">{t['open']} ↗</button>
            <button type="button" id="rs-remove" hidden>{t['remove']}</button>
            <input type="file" id="rs-file" accept=".step,.stp,.stl,.igs,.iges" hidden/>
          </div>
          <div class="rs-note">{t['limit']} · STL / STEP / IGES</div>
          <div class="rs-note">{t['privacy']}</div>
          <small>occt-import-js 0.0.23 · <a href="/js/rt-cad-0.0.23/license.occt-import-js.txt" target="_blank" rel="noopener">LGPL 2.1</a> · <a href="/js/rt-cad-0.0.23/license.occt.txt" target="_blank" rel="noopener">OCCT</a> · <a href="https://github.com/kovacsv/occt-import-js/tree/c2148e54b456b571238d35cac037d304053d64b2" rel="noopener noreferrer" target="_blank">{t['source']}</a></small>
        </div>
        <div class="rs-patterns" role="group" aria-label="{t['pattern']}">{patterns}</div>
        <div class="rs-slide" id="rs-pitch-slider" hidden>
          <label for="rs-spacing">{t['pitchdemo']}</label>
          <input id="rs-spacing" type="range" min="1" max="60" step="0.1" value="24"/>
          <output id="rs-preview-pitch" for="rs-spacing"></output>
        </div>
          <div class="rs-grid" id="rs-groove-fields" hidden>
            {dropdown('pattern',('chevron','spiral','diamond','rings','custom'))}
            {field('pitch')}{field('width')}{field('depth')}
            {dropdown('section',('square','round','vee'))}
            {dropdown('starts',('1','2','3','4','6','8','10','12','16','20','24'))}
            {dropdown('hand',('left','right'))}
          </div>
        <div id="rs-section-view" hidden></div>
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
