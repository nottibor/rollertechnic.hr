"""A multilingual index of the existing library, applications, tools and drawing vocabulary."""
from html import escape as esc
from functools import lru_cache
from pathlib import Path
import json

# Language order follows the controls, not locale codes sorted alphabetically.
LANGS='en hr it de zh fr es pl sr'.split()
UI=[
'Engineering knowledge centre|Search guides, tools and technical terms in any of nine languages. Expand a term to compare the names used on technical drawings.|All|Guides|Tools|Applications|Glossary|Search in any language|No matches. Try a shorter term or another language.|Clear|Results',
'Centar tehničkog znanja|Pretražite vodiče, alate i stručne pojmove na bilo kojem od devet jezika. Otvorite pojam i usporedite nazive koji se koriste na tehničkim crtežima.|Sve|Vodiči|Alati|Primjene|Pojmovnik|Pretražite na bilo kojem jeziku|Nema rezultata. Pokušajte s kraćim pojmom ili drugim jezikom.|Očisti|Rezultati',
'Centro di documentazione tecnica|Cerca guide, strumenti e termini tecnici in nove lingue. Apri una voce per confrontare i termini usati nei disegni.|Tutto|Guide|Strumenti|Applicazioni|Glossario|Cerca in qualsiasi lingua|Nessun risultato. Prova un termine più breve o un’altra lingua.|Cancella|Risultati',
'Technisches Wissenszentrum|Durchsuchen Sie Leitfäden, Werkzeuge und Fachbegriffe in neun Sprachen. Klappen Sie einen Eintrag auf, um die Bezeichnungen auf technischen Zeichnungen zu vergleichen.|Alle|Leitfäden|Werkzeuge|Anwendungen|Glossar|In allen Sprachen suchen|Keine Treffer. Versuchen Sie einen kürzeren Begriff oder eine andere Sprache.|Löschen|Ergebnisse',
'辊筒工程知识中心|可用九种语言搜索指南、工具和技术术语。展开词条即可对照技术图纸中的多语言术语。|全部|指南|工具|应用|术语表|多语言搜索|没有匹配项。请尝试更短的词或其他语言。|清除|结果',
'Centre de ressources techniques|Recherchez des guides, des outils et des termes techniques en neuf langues. Dépliez une entrée pour comparer les termes employés sur les plans.|Tout|Guides|Outils|Applications|Glossaire|Rechercher dans toutes les langues|Aucun résultat. Essayez un terme plus court ou une autre langue.|Effacer|Résultats',
'Centro de conocimiento técnico|Busque guías, herramientas y términos técnicos en nueve idiomas. Despliegue una entrada para comparar los términos utilizados en los planos.|Todo|Guías|Herramientas|Aplicaciones|Glosario|Buscar en cualquier idioma|Sin resultados. Pruebe con un término más corto u otro idioma.|Borrar|Resultados',
'Centrum wiedzy technicznej|Przeszukaj poradniki, narzędzia i terminy techniczne w dziewięciu językach. Otwórz hasło, aby porównać nazwy stosowane na rysunkach.|Wszystko|Poradniki|Narzędzia|Zastosowania|Słownik|Szukaj w dowolnym języku|Brak wyników. Spróbuj krótszego hasła lub innego języka.|Wyczyść|Wyniki',
"Центар техничког знања|Претражите водиче, алате и стручне појмове на било којем од девет језика. Отворите појам и упоредите називе који се користе на техничким цртежима.|Све|Водичи|Алати|Примене|Појмовник|Претражите на било којем језику|Нема резултата. Покушајте с краћим појмом или другим језиком.|Очисти|Резултати"
]
# Link each definition to its technical context rather than an automatic recommendation.
TERMS=[
('measuring-a-roller','Face length|Radna duljina|Lunghezza utile|Ballenlänge|辊面长度|Longueur utile|Longitud útil|Długość robocza|Радна дужина',
'Length of the working surface, excluding journals.|Duljina radne površine bez rukavaca.|Lunghezza della superficie di lavoro, esclusi i perni.|Länge der Arbeitsfläche ohne Zapfen.|工作表面的轴向长度，不含轴颈。|Longueur de la surface de travail hors tourillons.|Longitud de la superficie de trabajo sin los muñones.|Długość powierzchni roboczej bez czopów.|Дужина радне површине без рукаваца.'),
('measuring-a-roller','Journal|Rukavac|Perno|Zapfen|轴颈|Tourillon|Muñón|Czop|Рукавац',
'The end of the shaft supported by a bearing.|Dio osovine koji leži u ležaju.|Parte terminale dell’albero sostenuta da un cuscinetto.|Das im Lager abgestützte Wellenende.|轴承支承的轴端部分。|Extrémité de l’arbre portée par un palier.|Extremo del eje apoyado en un cojinete.|Część wału podparta w łożysku.|Део осовине који лежи у лежају.'),
('regrind-or-recover','Finished diameter|Završni promjer|Diametro finito|Fertigdurchmesser|成品直径|Diamètre fini|Diámetro final|Średnica końcowa|Завршни пречник',
'Required outside diameter after finishing. Record the diameter of the worn roller separately.|Potreban vanjski promjer nakon obrade. Zasebno zabilježite izmjereni promjer istrošenog valjka.|Diametro esterno richiesto dopo la finitura. Annota separatamente il diametro del rullo usurato.|Geforderter Außendurchmesser nach der Bearbeitung. Den gemessenen Durchmesser der verschlissenen Walze gesondert angeben.|精加工后要求的外径。磨损后的实测直径需另行记录。|Diamètre extérieur demandé après finition. Notez séparément le diamètre du rouleau usé.|Diámetro exterior requerido tras el acabado. Anote por separado el diámetro del rodillo desgastado.|Wymagana średnica zewnętrzna po obróbce. Osobno podaj średnicę zużytego wałka.|Потребан спољашњи пречник након обраде. Посебно забележите измерени пречник истрошеног ваљка.'),
('shore-hardness','Shore hardness|Tvrdoća po Shoreu|Durezza Shore|Shore-Härte|邵氏硬度|Dureté Shore|Dureza Shore|Twardość Shore’a|Тврдоћа по Шору',
'Indentation hardness. Specify the scale alongside the value, e.g. 70 Shore A.|Tvrdoća mjerena utiskivanjem. Uz broj navedite ljestvicu, npr. 70 Shore A.|Durezza misurata per penetrazione. Indica anche la scala, ad esempio 70 Shore A.|Eindringhärte. Messwert mit Skala angeben, z. B. 70 Shore A.|压入硬度。数值应附标尺，例如 70 Shore A。|Dureté par pénétration. Indiquez la valeur et l’échelle, par exemple 70 Shore A.|Dureza por penetración. Indique también la escala, por ejemplo 70 Shore A.|Twardość mierzona przez wgłębienie. Podaj wartość wraz ze skalą, np. 70 Shore A.|Тврдоћа мерена утискивањем. Уз број наведите скалу, нпр. 70 Shore A.'),
('delamination','Delamination|Odvajanje obloge|Delaminazione|Ablösung|脱层|Délaminage|Delaminación|Rozwarstwienie|Одвајање облоге',
'Separation between bonded layers. Record where it begins.|Razdvajanje spojenih slojeva. Zabilježite gdje počinje.|Distacco tra strati incollati. Annota dove inizia.|Trennung verbundener Schichten. Beginn der Ablösung dokumentieren.|粘接层之间发生分离。记录起始位置。|Séparation de couches collées. Repérez son point de départ.|Separación entre capas adheridas. Anote dónde comienza.|Rozdzielenie połączonych warstw. Zapisz, gdzie się zaczyna.|Раздвајање спојених слојева. Забележите где почиње.'),
('printing-sleeve-life','Mandrel|Trn|Mandrino|Trägerdorn|芯轴|Mandrin|Mandril|Trzpień|Трн',
'The shaft that carries the sleeve. Identify its interface on the machine drawing.|Osovina na koju se postavlja sleeve. Provjerite dosjed na crtežu stroja.|Albero su cui si monta la manica. Verifica l’accoppiamento sul disegno.|Welle zur Aufnahme des Sleeves. Passung der Maschinenzeichnung entnehmen.|安装套筒的轴。请根据设备图纸确认配合面。|Arbre portant le manchon. Vérifiez la portée sur le plan de la machine.|Eje que sostiene la camisa. Identifique el ajuste en el plano de la máquina.|Wał do mocowania tulei. Sprawdź pasowanie na rysunku maszyny.|Осовина на коју се поставља навлака. Проверите налегање на цртежу машине.'),
('printing-sleeve-life','Bore diameter|Promjer provrta|Diametro interno|Bohrungsdurchmesser|内孔直径|Diamètre d’alésage|Diámetro interior|Średnica otworu|Пречник проврта',
'Inside diameter of the sleeve, distinct from its working diameter.|Unutarnji promjer sleevea, različit od radnog promjera.|Diametro interno della manica, distinto da quello di lavoro.|Innendurchmesser des Sleeves, vom Arbeitsdurchmesser zu unterscheiden.|套筒的内径，与工作外径不同。|Diamètre intérieur du manchon, distinct du diamètre de travail.|Diámetro interior de la camisa, distinto del diámetro de trabajo.|Średnica wewnętrzna tulei, inna niż jej średnica robocza.|Унутрашњи пречник навлаке, различит од радног пречника.'),
('regrind-or-recover','Regrinding|Ponovno brušenje|Rettifica|Nachschleifen|重新研磨|Rectification|Rectificado|Ponowne szlifowanie|Поновно брушење',
'Removing material from an existing cover to restore its profile. Check the minimum diameter first.|Skidanje materijala s postojeće obloge radi obnove profila. Prvo provjerite najmanji dopušteni promjer.|Asportazione di materiale dal rivestimento per ripristinare il profilo. Verifica prima il diametro minimo ammesso.|Materialabtrag am vorhandenen Bezug zur Wiederherstellung des Profils. Erst Mindestdurchmesser prüfen.|从现有包胶层去除材料以恢复辊面轮廓。先确认最小允许直径。|Enlèvement de matière pour rétablir le profil du garnissage. Vérifiez au préalable le diamètre minimal admissible.|Eliminación de material para recuperar el perfil del recubrimiento. Compruebe antes el diámetro mínimo admisible.|Usunięcie materiału z okładziny w celu przywrócenia jej profilu. Najpierw sprawdź minimalną dopuszczalną średnicę.|Скидање материјала с постојеће облоге ради обнове профила. Прво проверите најмањи дозвољени пречник.'),
('rubber-vs-polyurethane','Roller covering|Obloga valjka|Rivestimento del rullo|Walzenbezug|辊面包胶|Garnissage de rouleau|Recubrimiento del rodillo|Okładzina wałka|Облога ваљка',
'Outer working layer that contacts the material or another roller.|Vanjski radni sloj u dodiru s materijalom ili drugim valjkom.|Strato esterno a contatto con il materiale o un altro rullo.|Äußere Arbeitsschicht in Kontakt mit der Bahn oder Gegenwalze.|与材料或另一根辊接触的外部工作层。|Couche extérieure en contact avec la matière ou un autre rouleau.|Capa exterior en contacto con el material u otro rodillo.|Zewnętrzna warstwa stykająca się z materiałem lub innym wałkiem.|Спољашњи радни слој у додиру с материјалом или другим ваљком.'),
('epdm-vs-nbr','EPDM|EPDM|EPDM|EPDM|EPDM|EPDM|EPDM|EPDM|EPDM',
'Ethylene propylene diene rubber. State the exact compound in the specification.|Etilen-propilen-dienska guma. Navedite točnu oznaku smjese.|Gomma etilene-propilene-diene. Specifica la mescola esatta.|Ethylen-Propylen-Dien-Kautschuk. Genaue Mischung angeben.|三元乙丙橡胶。请在规格中注明具体胶料。|Caoutchouc éthylène-propylène-diène. Précisez le mélange exact.|Caucho de etileno, propileno y dieno. Indique el compuesto exacto en la especificación.|Kauczuk etylenowo-propylenowo-dienowy. Podaj dokładną mieszankę.|Етилен-пропилен-диенска гума. Наведите тачну ознаку смеше.'),
('epdm-vs-nbr','NBR|NBR|NBR|NBR|NBR|NBR|NBR|NBR|NBR',
'Nitrile rubber. Include the cleaning fluid and its concentration in the enquiry.|Nitrilna guma. U upitu navedite sredstvo za čišćenje i koncentraciju.|Gomma nitrilica. Indica il detergente e la sua concentrazione.|Nitrilkautschuk. Reiniger und Konzentration in der Anfrage nennen.|丁腈橡胶。询价时请注明清洗液及其浓度。|Caoutchouc nitrile. Précisez le produit de nettoyage et sa concentration.|Caucho de nitrilo. Indique el limpiador y su concentración en la solicitud.|Kauczuk nitrylowy. Podaj środek czyszczący i jego stężenie.|Нитрилна гума. У упиту наведите средство за чишћење и концентрацију.'),
('roller-defects','Repeat distance|Razmak između tragova|Passo di ripetizione|Wiederholabstand|重复间距|Pas de répétition|Distancia de repetición|Odstęp między śladami|Размак између трагова',
'Distance along the web between matching points on successive marks.|Udaljenost između istih točaka uzastopnih tragova u smjeru trake.|Distanza lungo il nastro tra punti corrispondenti di due segni successivi.|Abstand gleicher Punkte aufeinanderfolgender Markierungen in Bahnlaufrichtung.|沿走料方向两个连续印痕对应点之间的距离。|Distance entre deux points correspondants de marques successives, mesurée dans le sens de défilement de la bande.|Distancia entre puntos equivalentes de marcas sucesivas en el sentido de avance.|Odległość między odpowiadającymi sobie punktami kolejnych śladów wzdłuż wstęgi.|Удаљеност између истих тачака узастопних трагова у смеру траке.')
]

@lru_cache(maxsize=2)
def entries(file):
    return json.loads((Path(__file__).parent/file).read_text())

def titles(lang):
    return UI[LANGS.index(lang)].split('|')[:2]

def centre(r):
    import engineering as et
    from resources import GUIDES,TOPICS,article
    idx=LANGS.index(r.lang)
    ui=UI[idx].split('|')
    out=['<div class="rt-library"><div class="lib-controls" hidden>',
         f'<label><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"><circle cx="10" cy="10" r="7"/><path d="M15 15l7 7"/></svg><input type="search" maxlength="120" autocomplete="off" aria-label="{esc(ui[7])}" placeholder="{esc(ui[7])}"/></label>',
         '<div class="lib-tabs">']
    for i,word in enumerate(ui[2:7]):
        out.append(f'<button type="button" aria-pressed="{str(i==0).lower()}">{esc(word)}</button>')
    out.append(f'</div><div class="lib-info" role="status">{esc(ui[10])} <output></output></div></div>')
    for n,keys in enumerate([GUIDES,et.ROUTES[1:],TOPICS,TERMS],1):
        out.append(f'<section class="lib-group"><h2>{esc(ui[n+2])}</h2><div class="lib-list">')
        for i,key in enumerate(keys):
            if n==4:
                link,names,abstract=key
                rows=names.split('|')
                assert len(rows)==len(abstract.split('|'))==len(LANGS)
                file=et.DEFECT if link=='roller-defects' else article(link)
                words=''.join(f'<div><dt>{code.upper()}</dt><dd lang="{r.tags[code]}">{esc(word)}</dd></div>' for code,word in zip(LANGS,rows))
                out.append(f'<details><summary>{esc(rows[idx])}</summary><p>{esc(abstract.split("|")[idx])}</p><dl>{words}</dl><a href="{r.url(file)}">{esc(r.pages[file][0])} ↗</a></details>')
            else:
                if n==2:
                    file=key
                    variants=[et.labels(code)[1][file][0] for code in LANGS]
                else:
                    file=article(key)
                    variants=[v[0] for v in entries('guides.json' if n==1 else 'topics.json')[key].values()]
                name,desc=r.pages[file][:2]
                cls='rr-card' if n==1 else 'lib-link'
                out.append(f'<a href="{r.url(file)}" class="{cls}" data-terms="{esc(" ".join(variants))}"><span class="lib-counter" aria-hidden="true">{i+1:02} <b>↗</b></span><h3>{esc(name)}</h3><p>{esc(desc)}</p></a>')
        out.append('</div></section>')
    return ''.join(out)+f'<p class="lib-empty" hidden>{esc(ui[8])} <button type="button">{esc(ui[9])}</button></p></div>'
