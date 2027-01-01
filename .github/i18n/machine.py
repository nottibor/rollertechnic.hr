"""Original, illustrative side views of five converting and paper processes."""
from html import escape

# Each row is a labelled position, its function, and what to check before quoting.
# Keep these separate from compound specifications and machine-specific drawings.
COPY = {
'en': """
Process|Choose a numbered roller|Pause|Play|Position|What to check|Related service|Illustrative layout. Confirm the surface and material against your machine drawing and operating conditions.
Flexographic printing|Aluminium varnishing|Lamination|Offset printing|Paper press
Fountain roller|Lifts ink from the tray and feeds the anilox roll.|Check the rubber’s compatibility with both the ink and the cleaning agent. Include the required hardness.
Anilox roll|Engraved cells meter ink onto the plate.|Record the cell volume, screen count and engraving. A rubber covering cannot replace these cells.
Plate cylinder|Carries the printing plate and transfers the image to the web.|Check the print repeat, sleeve fit and combined plate and tape thickness.
Impression cylinder|Supports the web against the printing plate.|Specify the substrate, cylinder finish and permitted runout. Check whether the design uses a hard surface.
Pick-up roll|Draws varnish from the pan into the coating train.|Identify the varnish, solvents and surface finish. Check the original roll material.
Metering roll|Controls the amount of varnish passed to the applicator.|Include the specified gap, finish and direction of rotation. Retain any specified hard coating.
Applicator roll|Transfers the varnish film onto aluminium.|Evaluate the elastomer against the varnish and cleaner. Include line speed and target film weight.
Backup roll|Supports the strip at the coating nip.|Record the strip thickness, load and roll profile. Confirm whether a resilient cover is required.
Adhesive applicator|Deposits adhesive on the first web.|Specify the adhesive, cleaning agent and application temperature before selecting a rubber compound.
Pressure roller|Presses the second film onto the coated web.|Check that the rubber covering can withstand the operating temperature and nip load. Include hardness and crown.
Laminating cylinder|Provides a firm backing as the films bond.|Check the surface finish and any heating or cooling circuits. Include a drawing of the journals.
Ink form roller|Applies a thin ink film to the plate.|Specify the ink system and wash chemistry. Check rubber hardness and the specified contact stripe.
Dampening form roller|Transfers fountain solution to the plate.|Check wetting, solution chemistry and rubber condition. Include the roller setting specification.
Plate cylinder|Transfers the inked image to the blanket.|Check the plate format, packing and cylinder runout. Identify any damage to the cylinder body.
Blanket cylinder|Carries the removable rubber blanket that prints the substrate.|Confirm blanket type and packing thickness. Distinguish a replaceable blanket from a bonded cover.
Impression cylinder|Supports the substrate as it meets the blanket.|Specify the substrate and jacket type. Include finish requirements and any marks on the surface.
Felt stretch roll|Maintains tension in the press felt.|Check tension, bearing condition and the cover’s resistance to water and cleaning agents.
Upper press roll|Compresses the sheet against the felt and helps it release.|Include sheet grade, release requirements and surface finish. Check the original cover design.
Lower press roll|Supports the felt as water is pressed from the sheet.|Compare rubber or polyurethane against the load, groove design and water removal requirements.
Felt guide roll|Steers the returning felt around the press section.|Check the guiding system and wet traction. Include the original surface profile and felt speed.
""",
'hr': """
Postupak|Odaberite valjak prema broju|Pauza|Pokreni|Položaj|Što provjeriti|Povezana usluga|Prikaz je ilustrativan. Površinu i materijal provjerite prema nacrtu stroja i radnim uvjetima.
Fleksotisak|Lakiranje aluminija|Kaširanje|Ofsetni tisak|Prešanje papira
Duktor za boju|Uzima boju iz korita i dovodi je do aniloks valjka.|Provjerite otpornost gume na boju i sredstvo za pranje. Navedite traženu tvrdoću.
Aniloks valjak|Gravirane ćelije doziraju boju na tiskovnu formu.|Navedite volumen ćelija, linijaturu i vrstu gravure. Gumena obloga ne može zamijeniti ćelije.
Temeljni cilindar|Nosi tiskovnu formu i prenosi sliku na traku.|Provjerite raport tiska, dosjed sleevea i ukupnu debljinu klišeja i montažne trake.
Tiskovni cilindar|Pridržava traku uz tiskovnu formu.|Navedite podlogu, završnu obradu i dopušteno radijalno bacanje. Provjerite traži li se tvrda površina.
Valjak za prihvat laka|Zahvaća lak iz korita i prenosi ga do dozirnog valjka.|Navedite lak, otapala i završnu obradu. Provjerite izvorni materijal valjka.
Dozirni valjak|Određuje količinu laka na nanosnom valjku.|Navedite propisani zazor, obradu i smjer vrtnje. Zadržite propisanu tvrdu prevlaku.
Nanosni valjak|Nanosi sloj laka na aluminij.|Provjerite otpornost elastomera na lak i sredstvo za čišćenje. Navedite brzinu linije i željenu gramaturu nanosa.
Potporni valjak|Podupire traku na mjestu nanošenja laka.|Navedite debljinu trake, opterećenje i profil valjka. Provjerite treba li elastična obloga.
Valjak za nanošenje ljepila|Nanosi ljepilo na prvu traku.|Prije odabira gumene smjese navedite ljepilo, sredstvo za čišćenje i temperaturu nanošenja.
Pritisni valjak|Pritišće drugu foliju uz traku s ljepilom.|Provjerite odgovara li gumena obloga radnoj temperaturi i opterećenju u zoni dodira. Navedite tvrdoću i bombiranje.
Cilindar za kaširanje|Daje čvrstu potporu pri spajanju folija.|Provjerite obradu površine te kanale za grijanje ili hlađenje. Priložite nacrt rukavaca osovine.
Nanosni valjak za boju|Nanosi tanak sloj boje na ploču.|Navedite sustav boja i sastav sredstva za pranje. Provjerite tvrdoću gume i propisanu širinu dodira.
Nanosni valjak za vlaženje|Prenosi otopinu za vlaženje na ploču.|Provjerite kvašenje, sastav otopine i stanje gume. Navedite propisane postavke valjka.
Temeljni cilindar|Prenosi obojenu sliku na gumenu navlaku.|Provjerite format ploče, podloge i radijalno bacanje. Opišite oštećenja tijela cilindra.
Ofsetni cilindar|Nosi izmjenjivu gumenu navlaku koja otiskuje sliku na podlogu.|Provjerite vrstu navlake i debljinu podloge. Razlikujte izmjenjivu navlaku od vezane gumene obloge.
Tiskovni cilindar|Podupire tiskovnu podlogu u dodiru s gumenom navlakom.|Navedite tiskovnu podlogu, vrstu plašta, zahtjeve obrade i tragove na površini.
Valjak za napinjanje filca|Održava napetost filca u preši.|Provjerite napetost, stanje ležajeva i otpornost obloge na vodu i sredstva za čišćenje.
Gornji valjak preše|Pritišće papir uz filc i olakšava njegovo odvajanje.|Navedite vrstu papira, uvjete odvajanja i obradu površine. Provjerite izvornu oblogu.
Donji valjak preše|Podupire filc pri istiskivanju vode iz papira.|Usporedite gumu i poliuretan prema opterećenju, utorima i zahtjevima za odvodnju.
Vodeći valjak filca|Usmjerava povratni hod filca u preši.|Provjerite sustav vođenja i prianjanje u mokrim uvjetima. Navedite izvorni profil i brzinu filca.
""",
'de': """
Verfahren|Nummerierte Walze auswählen|Pause|Start|Position|Prüfpunkte|Passende Leistung|Schematische Darstellung. Oberfläche und Werkstoff mit Maschinenzeichnung und Betriebsbedingungen abgleichen.
Flexodruck|Aluminiumlackierung|Kaschierung|Offsetdruck|Papierpresse
Tauchwalze|Nimmt Farbe aus der Wanne auf und führt sie der Rasterwalze zu.|Beständigkeit des Gummis gegen Farbe und Waschmittel prüfen. Gewünschte Härte angeben.
Rasterwalze|Gravierte Näpfchen dosieren Farbe auf die Druckform.|Schöpfvolumen, Rasterweite und Gravur angeben. Ein Gummibezug ersetzt die Näpfchen nicht.
Formzylinder|Trägt die Druckform und überträgt das Bild auf die Bahn.|Druckrapport, Sleeve-Passung und Gesamtdicke von Klischee und Klebeband prüfen.
Gegendruckzylinder|Stützt die Bahn an der Druckform ab.|Bedruckstoff, Oberfläche und zulässigen Rundlauf angeben. Prüfen, ob eine harte Oberfläche vorgesehen ist.
Schöpfwalze|Nimmt Lack aus der Wanne auf und führt ihn zur Dosierwalze.|Lack, Lösemittel und Oberflächengüte angeben. Ursprünglichen Walzenwerkstoff prüfen.
Dosierwalze|Regelt die Lackmenge an der Auftragswalze.|Vorgegebenen Spalt, Oberflächengüte und Drehrichtung angeben. Vorgeschriebene Hartschicht beibehalten.
Auftragswalze|Überträgt den Lackfilm auf das Aluminium.|Beständigkeit des Elastomers gegen Lack und Reiniger prüfen. Bahngeschwindigkeit und Auftragsgewicht angeben.
Stützwalze|Stützt das Band im Auftragsspalt ab.|Banddicke, Belastung und Walzenprofil angeben. Prüfen, ob ein elastischer Bezug erforderlich ist.
Klebstoffauftragswalze|Trägt Klebstoff auf die erste Bahn auf.|Vor der Auswahl der Gummimischung Klebstoff, Reinigungsmittel und Auftragstemperatur angeben.
Andruckwalze|Presst die zweite Folie auf die beschichtete Bahn.|Gummibezug auf Temperatur und Linienlast abstimmen. Härte und Bombierung angeben.
Kaschierzylinder|Stützt die Folien beim Verbinden ab.|Oberfläche sowie Heiz- oder Kühlkanäle prüfen. Zapfenzeichnung beifügen.
Farbauftragswalze|Trägt einen dünnen Farbfilm auf die Druckplatte auf.|Farbsystem und Waschmittel angeben. Gummihärte und Sollbreite des Kontaktstreifens prüfen.
Feuchtauftragswalze|Überträgt Feuchtmittel auf die Druckplatte.|Benetzung, Feuchtmittelzusammensetzung und Gummizustand prüfen. Einstellvorgaben angeben.
Plattenzylinder|Überträgt das eingefärbte Druckbild auf das Gummituch.|Plattenformat, Aufzug und Rundlauf prüfen. Schäden am Zylinderkörper benennen.
Gummituchzylinder|Trägt das wechselbare Gummituch, das das Druckbild auf den Bedruckstoff überträgt.|Tuchart und Unterlagenstärke prüfen. Wechselbares Gummituch und fest haftenden Bezug unterscheiden.
Gegendruckzylinder|Stützt den Bedruckstoff beim Kontakt mit dem Gummituch ab.|Bedruckstoff, Manteltyp, Oberflächenanforderungen und sichtbare Spuren angeben.
Filzspannwalze|Hält den Pressfilz unter Spannung.|Spannung, Lagerzustand und Beständigkeit des Bezugs gegen Wasser und Reiniger prüfen.
Obere Presswalze|Presst die Papierbahn gegen den Filz und unterstützt die Ablösung.|Papiersorte, Ablöseverhalten und Oberflächengüte angeben. Ursprüngliche Bezugsausführung prüfen.
Untere Presswalze|Stützt den Filz beim Entwässern der Bahn ab.|Gummi und Polyurethan hinsichtlich Linienlast, Rillengeometrie und Entwässerungsbedarf vergleichen.
Filzleitwalze|Führt den umlaufenden Filz in der Pressenpartie.|Bahnregelung und Nasshaftung prüfen. Ausgangsprofil und Filzgeschwindigkeit angeben.
""",
'it': """
Processo|Seleziona un rullo numerato|Pausa|Avvia|Posizione|Dati da verificare|Servizio correlato|Schema indicativo. Verifica superficie e materiale in base al disegno della macchina e alle condizioni di esercizio.
Stampa flexo|Verniciatura dell’alluminio|Accoppiamento|Stampa offset|Pressa per carta
Rullo pescante|Preleva l’inchiostro dalla vaschetta e alimenta il rullo anilox.|Verifica la resistenza della gomma a inchiostro e detergente. Indica la durezza richiesta.
Rullo anilox|Le celle incise dosano l’inchiostro sul cliché.|Indica volume delle celle, lineatura e incisione. Un rivestimento in gomma non sostituisce le celle.
Cilindro portacliché|Porta il cliché e trasferisce l’immagine sul nastro.|Verifica sviluppo di stampa, calettamento della manica e spessore totale di cliché e biadesivo.
Cilindro di contropressione|Sostiene il nastro a contatto con il cliché.|Indica supporto, finitura e tolleranza di oscillazione radiale. Verifica se è prevista una superficie dura.
Rullo pescante|Preleva la vernice dalla vasca e la porta al dosatore.|Indica vernice, solventi e finitura superficiale. Verifica il materiale originale.
Rullo dosatore|Regola la quantità di vernice che raggiunge l’applicatore.|Indica luce prescritta, finitura e senso di rotazione. Mantieni il riporto duro se previsto.
Rullo applicatore|Trasferisce il film di vernice sull’alluminio.|Verifica l’elastomero con vernice e detergente. Indica velocità della linea e grammatura richiesta.
Rullo di contrasto|Sostiene il nastro nel punto di verniciatura.|Indica spessore del nastro, carico e profilo. Verifica se serve un rivestimento elastico.
Rullo spalmatore|Stende l’adesivo sul primo nastro.|Prima di scegliere la mescola indica adesivo, detergente e temperatura di applicazione.
Rullo pressore|Preme il secondo film contro il nastro spalmato.|Verifica la gomma in base alla temperatura e al carico lineare. Indica durezza e bombatura.
Cilindro di accoppiamento|Sostiene i film durante l’unione.|Verifica la finitura e gli eventuali circuiti di riscaldamento o raffreddamento. Allega il disegno dei perni.
Rullo inchiostratore|Stende un sottile strato d’inchiostro sulla lastra.|Indica sistema d’inchiostrazione e detergente. Verifica durezza e larghezza della fascia di contatto.
Rullo bagnatore|Trasferisce la soluzione di bagnatura alla lastra.|Verifica bagnabilità, composizione della soluzione e stato della gomma. Indica le regolazioni prescritte.
Cilindro portalastra|Trasferisce l’immagine inchiostrata sul caucciù.|Verifica formato lastra, sottolastra e oscillazione radiale. Segnala eventuali danni al corpo.
Cilindro portacaucciù|Porta il telo gommato sostituibile che stampa sul supporto.|Verifica tipo di telo e spessore del sottocaucciù. Distingui il telo sostituibile dal rivestimento incollato.
Cilindro di pressione|Sostiene il supporto a contatto con il telo gommato.|Indica supporto, tipo di camicia, finitura richiesta e tracce sulla superficie.
Rullo tenditore del feltro|Mantiene la tensione del feltro della pressa.|Verifica tensione, cuscinetti e resistenza del rivestimento ad acqua e detergenti.
Rullo superiore della pressa|Preme il foglio sul feltro e ne favorisce il distacco.|Indica tipo di carta, requisiti di distacco e finitura. Verifica il rivestimento originale.
Rullo inferiore della pressa|Sostiene il feltro durante la disidratazione del foglio.|Confronta gomma e poliuretano in base a carico, geometria delle scanalature e drenaggio richiesto.
Rullo guidafeltro|Guida il ritorno del feltro nella sezione presse.|Verifica il sistema di guida e l’aderenza sul bagnato. Indica profilo originale e velocità del feltro.
""",
'fr': """
Procédé|Choisissez un rouleau numéroté|Pause|Lecture|Position|Points à vérifier|Service associé|Schéma indicatif. Vérifiez la surface et le matériau en fonction du plan de la machine et des conditions de service.
Flexographie|Vernissage de l’aluminium|Complexage|Impression offset|Presse à papier
Rouleau barboteur|Prélève l’encre dans le bac et alimente l’anilox.|Vérifiez la tenue du caoutchouc à l’encre et au produit de lavage. Précisez la dureté requise.
Rouleau anilox|Ses alvéoles gravées dosent l’encre sur le cliché.|Indiquez le volume des alvéoles, la linéature et la gravure. Un garnissage en caoutchouc ne remplace pas ces alvéoles.
Cylindre porte-cliché|Porte le cliché et transfère l’image sur la bande.|Vérifiez le développé d’impression, l’ajustement du manchon et l’épaisseur totale du cliché et de l’adhésif.
Cylindre de contre-pression|Soutient la bande contre le cliché.|Précisez le support, la finition et le faux-rond admissible. Vérifiez si une surface dure est prévue.
Rouleau preneur|Prélève le vernis dans le bac et alimente le doseur.|Indiquez le vernis, les solvants et la finition. Vérifiez le matériau d’origine du rouleau.
Rouleau doseur|Règle la quantité de vernis transmise à l’applicateur.|Indiquez l’entrefer prescrit, la finition et le sens de rotation. Conservez tout revêtement dur spécifié.
Rouleau applicateur|Dépose le film de vernis sur l’aluminium.|Vérifiez la tenue de l’élastomère au vernis et au nettoyant. Précisez la vitesse de ligne et le grammage visé.
Rouleau d’appui|Soutient la bande au point d’enduction.|Précisez l’épaisseur de la bande, la charge et le profil. Vérifiez si un garnissage souple est requis.
Rouleau encolleur|Dépose l’adhésif sur la première bande.|Indiquez l’adhésif, le nettoyant et la température d’application avant de choisir le mélange.
Rouleau presseur|Presse le second film contre la bande encollée.|Vérifiez le garnissage selon la température et la charge linéaire. Précisez la dureté et le bombé.
Cylindre de complexage|Soutient les films pendant leur assemblage.|Vérifiez la finition et les circuits de chauffage ou de refroidissement. Joignez un plan des tourillons.
Rouleau toucheur encreur|Dépose un mince film d’encre sur la plaque.|Indiquez le type d’encre et le produit de lavage. Vérifiez la dureté et la largeur de la bande de contact.
Rouleau toucheur mouilleur|Transfère la solution de mouillage sur la plaque.|Vérifiez la mouillabilité, la composition de la solution et l’état du caoutchouc. Précisez les réglages requis.
Cylindre porte-plaque|Transfère l’image encrée sur le blanchet.|Vérifiez le format de la plaque, l’habillage et le faux-rond. Signalez les dommages sur le corps du cylindre.
Cylindre porte-blanchet|Porte le blanchet amovible qui imprime le support.|Vérifiez le type de blanchet et l’épaisseur de l’habillage. Distinguez le blanchet amovible du garnissage collé.
Cylindre de pression|Soutient le support au contact du blanchet.|Précisez le support, le type de chemise, la finition requise et les marques visibles.
Rouleau tendeur de feutre|Maintient le feutre de presse sous tension.|Vérifiez la tension, les roulements et la tenue du garnissage à l’eau et aux nettoyants.
Rouleau supérieur de presse|Comprime la feuille contre le feutre et facilite son détachement.|Indiquez la qualité du papier, les exigences de détachement et la finition. Vérifiez le garnissage d’origine.
Rouleau inférieur de presse|Soutient le feutre pendant l’essorage de la feuille.|Comparez caoutchouc et polyuréthane selon la charge, les rainures et les besoins de drainage.
Rouleau guide-feutre|Guide le retour du feutre dans la section des presses.|Vérifiez le guidage et l’adhérence en milieu humide. Indiquez le profil d’origine et la vitesse du feutre.
""",
'es': """
Proceso|Seleccione un rodillo numerado|Pausa|Reproducir|Posición|Datos que verificar|Servicio relacionado|Esquema orientativo. Confirme la superficie y el material según el plano de la máquina y las condiciones de trabajo.
Flexografía|Barnizado de aluminio|Laminación|Impresión offset|Prensa de papel
Rodillo tintero|Recoge la tinta de la cubeta y alimenta el anilox.|Compruebe la resistencia del caucho a la tinta y al limpiador. Indique la dureza necesaria.
Rodillo anilox|Las celdas grabadas dosifican la tinta sobre el cliché.|Indique el volumen de las celdas, la lineatura y el tipo de grabado. Un recubrimiento de caucho no sustituye las celdas.
Cilindro portaclichés|Sujeta el cliché y transfiere la imagen a la banda.|Compruebe el desarrollo de impresión, el ajuste de la camisa y el espesor total del cliché y la cinta.
Cilindro de contrapresión|Sostiene la banda contra el cliché.|Indique el sustrato, el acabado y la desviación radial admisible. Compruebe si se requiere una superficie dura.
Rodillo pescador|Recoge el barniz de la cubeta y lo pasa al dosificador.|Identifique el barniz, los disolventes y el acabado. Compruebe el material original.
Rodillo dosificador|Regula la cantidad de barniz que recibe el aplicador.|Indique la separación especificada, el acabado y el sentido de giro. Conserve el recubrimiento duro si se exige.
Rodillo aplicador|Deposita la capa de barniz sobre el aluminio.|Compruebe la resistencia del elastómero al barniz y al limpiador. Indique velocidad de línea y gramaje objetivo.
Rodillo de apoyo|Sostiene la banda en la zona de aplicación.|Indique el espesor de la banda, la carga y el perfil del rodillo. Confirme si se necesita un recubrimiento elástico.
Rodillo encolador|Aplica adhesivo sobre la primera banda.|Especifique adhesivo, limpiador y temperatura de aplicación antes de elegir la mezcla de caucho.
Rodillo de presión|Presiona la segunda película contra la banda encolada.|Verifique la cubierta de caucho según la temperatura y la carga lineal. Indique la dureza y el abombamiento.
Cilindro laminador|Ofrece apoyo firme durante la unión de las películas.|Compruebe el acabado y los circuitos de calefacción o refrigeración. Adjunte el plano de las muñequillas.
Rodillo dador de tinta|Aplica una fina capa de tinta sobre la plancha.|Especifique el sistema de tintas y el limpiador. Compruebe la dureza y el ancho de la franja de contacto.
Rodillo dador de agua|Transfiere la solución de mojado a la plancha.|Compruebe la humectación, la composición de la solución y el estado del caucho. Indique el ajuste prescrito.
Cilindro portaplanchas|Transfiere la imagen entintada a la mantilla.|Compruebe el formato de plancha, el alzado y la desviación radial. Describa los daños en el cuerpo.
Cilindro portamantillas|Sujeta la mantilla desmontable que imprime sobre el sustrato.|Compruebe el tipo de mantilla y el espesor del alzado. Distinga la mantilla sustituible del revestimiento adherido.
Cilindro impresor|Sostiene el sustrato en contacto con la mantilla.|Indique sustrato, tipo de camisa, acabado requerido y marcas superficiales.
Rodillo tensor del fieltro|Mantiene la tensión del fieltro de prensa.|Compruebe la tensión, los rodamientos y la resistencia de la cubierta al agua y a los limpiadores.
Rodillo superior de prensa|Comprime la hoja contra el fieltro y facilita su desprendimiento.|Indique tipo de papel, requisitos de desprendimiento y acabado. Compruebe la cubierta original.
Rodillo inferior de prensa|Sostiene el fieltro al extraer agua de la hoja.|Compare caucho y poliuretano según carga, ranurado y necesidades de drenaje.
Rodillo guía del fieltro|Guía el retorno del fieltro en la sección de prensas.|Compruebe el guiado y el agarre en húmedo. Indique el perfil original y la velocidad del fieltro.
""",
'pl': """
Proces|Wybierz wałek oznaczony numerem|Pauza|Uruchom|Pozycja|Co sprawdzić|Powiązana usługa|Schemat poglądowy. Potwierdź rodzaj powierzchni i materiał na podstawie rysunku maszyny oraz warunków pracy.
Fleksografia|Lakierowanie aluminium|Laminowanie|Druk offsetowy|Prasa papiernicza
Wałek kałamarzowy|Pobiera farbę z kałamarza i przekazuje ją na aniloks.|Sprawdź odporność gumy na farbę i środek myjący. Podaj wymaganą twardość.
Wałek rastrowy|Grawerowane komórki dozują farbę na formę drukową.|Podaj pojemność komórek, liniaturę i rodzaj graweru. Powłoka gumowa nie zastąpi komórek.
Cylinder formowy|Podtrzymuje formę i przenosi obraz na wstęgę.|Sprawdź raport druku, pasowanie tulei i łączną grubość formy oraz taśmy.
Cylinder dociskowy|Dociska wstęgę do formy drukowej.|Podaj podłoże, wykończenie i dopuszczalne bicie promieniowe. Sprawdź, czy wymagana jest twarda powierzchnia.
Wałek pobierający|Pobiera lakier z wanny i przekazuje go na wałek dozujący.|Podaj rodzaj lakieru, rozpuszczalniki i wykończenie. Sprawdź pierwotny materiał wałka.
Wałek dozujący|Reguluje ilość lakieru przekazywaną na wałek nakładający.|Podaj wymaganą szczelinę, wykończenie i kierunek obrotów. Zachowaj wymaganą twardą powłokę.
Wałek nakładający|Nanosi warstwę lakieru na aluminium.|Sprawdź odporność elastomeru na lakier i środek czyszczący. Podaj prędkość linii i wymaganą gramaturę.
Wałek podporowy|Podpiera taśmę w miejscu nanoszenia lakieru.|Podaj grubość taśmy, obciążenie i profil. Potwierdź, czy wymagana jest elastyczna powłoka.
Wałek klejowy|Nanosi klej na pierwszą wstęgę.|Przed wyborem mieszanki podaj rodzaj kleju, środek czyszczący i temperaturę nanoszenia.
Wałek dociskowy|Dociska drugą folię do wstęgi pokrytej klejem.|Sprawdź powłokę pod kątem temperatury i nacisku liniowego. Podaj twardość i wypukłość wałka.
Cylinder laminujący|Zapewnia podparcie folii podczas łączenia.|Sprawdź wykończenie i układ grzania lub chłodzenia. Dołącz rysunek czopów.
Wałek nadający farbę|Nakłada cienką warstwę farby na płytę.|Podaj rodzaj farby i zmywacza. Sprawdź twardość gumy i wymaganą szerokość paska kontaktowego.
Wałek nawilżający|Przenosi roztwór zwilżający na płytę.|Sprawdź zwilżalność, skład roztworu i stan gumy. Podaj wymagane ustawienie wałka.
Cylinder płytowy|Przenosi obraz z płyty na obciąg gumowy.|Sprawdź format płyty, podkład i bicie cylindra. Wskaż uszkodzenia korpusu.
Cylinder pośredni|Podtrzymuje wymienny obciąg gumowy przenoszący obraz na podłoże.|Sprawdź rodzaj obciągu i grubość podkładu. Odróżnij wymienny obciąg od powłoki trwale związanej z rdzeniem.
Cylinder dociskowy|Podtrzymuje podłoże przy kontakcie z obciągiem.|Podaj rodzaj podłoża i płaszcza, wymagane wykończenie i widoczne ślady.
Wał napinający filc|Utrzymuje napięcie filcu prasowego.|Sprawdź napięcie, stan łożysk oraz odporność powłoki na wodę i środki myjące.
Górny wał prasy|Dociska wstęgę papieru do filcu i ułatwia jej oddzielenie.|Podaj gatunek papieru, wymagania dotyczące oddzielania i wykończenie. Sprawdź pierwotną powłokę.
Dolny wał prasy|Podpiera filc podczas odwadniania wstęgi.|Porównaj gumę i poliuretan pod kątem obciążenia, rowków i wymagań odwadniania.
Wał prowadzący filc|Prowadzi filc na odcinku powrotnym w części prasowej.|Sprawdź układ prowadzenia i przyczepność na mokro. Podaj pierwotny profil i prędkość filcu.
""",
'zh': """
工艺|选择带编号的辊筒|暂停|播放|辊位|需确认的参数|相关服务|本图仅为示意。请根据设备图纸和实际工况确认表面要求及材料。
柔版印刷|铝材涂漆|复合|胶印|造纸压榨
墨斗辊|从墨槽取墨并送至网纹辊。|检查橡胶对油墨和清洗剂的耐受性，并注明所需硬度。
网纹辊|通过雕刻的网穴向印版定量供墨。|请提供网穴容积、网线数及雕刻形式。普通包胶无法替代网穴结构。
印版滚筒|承载印版，将图文转印到卷材上。|核对印刷重复长度、套筒配合尺寸及印版与贴版胶带的总厚度。
压印滚筒|支撑卷材，使其与印版接触。|注明承印材料、表面光洁度与允许的径向跳动。核对是否要求硬质表面。
取漆辊|从漆槽取漆并送至计量辊。|注明涂料、溶剂及表面光洁度，并确认原辊材料。
计量辊|控制输送至涂布辊的涂料量。|注明规定间隙、表面要求及旋转方向。如指定硬质涂层，请保留该要求。
涂布辊|将漆膜转移到铝材表面。|核对弹性体对涂料与清洗剂的耐受性。注明线速度及目标涂布量。
背压辊|在涂布压区支撑铝带。|注明带材厚度、载荷及辊面轮廓，确认是否需要弹性包覆层。
涂胶辊|在第一层卷材上涂布胶黏剂。|选择胶料前请注明胶黏剂、清洗剂和涂布温度。
复合压辊|将第二层薄膜压合到已涂胶的卷材上。|根据温度和线压力核对包胶要求，注明硬度和中高度。
复合辊|在薄膜复合时提供支撑。|核对表面要求及加热或冷却通道，并附上轴颈图纸。
着墨辊|在印版表面涂布一层薄墨。|注明油墨体系及清洗剂，核对橡胶硬度和规定的接触条带宽度。
着水辊|将润版液转移到印版上。|检查润湿性、润版液成分及橡胶状态。请注明辊筒设定要求。
印版滚筒|将着墨的图文转移到橡皮布上。|检查印版规格、衬垫和滚筒径向跳动，注明筒体损伤情况。
橡皮布滚筒|承载可更换的橡皮布，将图文转印到承印物上。|核对橡皮布类型及衬垫厚度。可更换的橡皮布与粘接包胶层有所不同。
压印滚筒|在承印物接触橡皮布时提供支撑。|注明承印物、护套类型、表面要求及可见痕迹。
毛毯张紧辊|维持压榨毛毯的张力。|检查张力、轴承状态及包覆层对水和清洗剂的耐受性。
上压榨辊|将纸幅压向毛毯，帮助纸幅脱离。|注明纸种、脱离要求和表面光洁度。核对原有包覆层结构。
下压榨辊|在纸幅脱水时支撑毛毯。|结合载荷、沟槽设计和排水要求，比较橡胶与聚氨酯包覆层。
毛毯导辊|引导压榨部回程毛毯运行。|检查导向系统和湿态附着力，注明原始辊面轮廓及毛毯速度。
""",
"sr": """
Поступак|Изаберите ваљак према броју|Пауза|Покрени|Положај|Шта проверити|Повезана услуга|Приказ је илустративан. Површину и материјал проверите према цртежу машине и радним условима.
Флексо штампа|Лакирање алуминијума|Каширање|Офсет штампа|Пресовање папира
Дуктор за боју|Узима боју из корита и доводи је до анилокс ваљка.|Проверите отпорност гуме на боју и средство за прање. Наведите тражену тврдоћу.
Анилокс ваљак|Гравиране ћелије дозирају боју на штампарску форму.|Наведите запремину ћелија, линијатуру и врсту гравуре. Гумена облога не може заменити ћелије.
Темељни цилиндар|Носи штампарску форму и преноси слику на траку.|Проверите рапорт штампе, налегање навлаке и укупну дебљину клишеа и монтажне траке.
Штампарски цилиндар|Придржава траку уз штампарску форму.|Наведите подлогу, завршну обраду и дозвољено радијално бацање. Проверите да ли је потребна тврда површина.
Ваљак за прихват лака|Захвата лак из корита и преноси га до дозирног ваљка.|Наведите лак, раствараче и завршну обраду. Проверите оригинални материјал ваљка.
Дозирни ваљак|Одређује количину лака на наносном ваљку.|Наведите прописани зазор, обраду и смер обртања. Задржите прописану тврду превлаку.
Наносни ваљак|Наноси слој лака на алуминијум.|Проверите отпорност еластомера на лак и средство за чишћење. Наведите брзину линије и жељену граматуру наноса.
Потпорни ваљак|Подупире траку на месту наношења лака.|Наведите дебљину траке, оптерећење и профил ваљка. Проверите да ли је потребна еластична облога.
Ваљак за наношење лепка|Наноси лепак на прву траку.|Пре избора гумене смеше наведите лепак, средство за чишћење и температуру наношења.
Притисни ваљак|Притиска другу фолију уз траку с лепком.|Проверите да ли гумена облога одговара радној температури и оптерећењу у зони контакта. Наведите тврдоћу и бомбирање.
Цилиндар за каширање|Даје чврсту потпору при спајању фолија.|Проверите обраду површине и канале за грејање или хлађење. Приложите цртеж рукаваца осовине.
Наносни ваљак за боју|Наноси танак слој боје на плочу.|Наведите систем боја и састав средства за прање. Проверите тврдоћу гуме и прописану ширину додира.
Наносни ваљак за влажење|Преноси раствор за влажење на плочу.|Проверите квашење, састав раствора и стање гуме. Наведите прописана подешавања ваљка.
Темељни цилиндар|Преноси обојену слику на гумену навлаку.|Проверите формат плоче, подлоге и радијално бацање. Опишите оштећења тела цилиндра.
Офсетни цилиндар|Носи измењиву гумену навлаку која отискује слику на подлогу.|Проверите врсту навлаке и дебљину подлоге. Разликујте измењиву навлаку од везане гумене облоге.
Штампарски цилиндар|Подупире штампарску подлогу у додиру с гуменом навлаком.|Наведите штампарску подлогу, врсту плашта, захтеве обраде и трагове на површини.
Ваљак за напињање филца|Одржава напетост филца у преси.|Проверите напетост, стање лежајева и отпорност облоге на воду и средства за чишћење.
Горњи ваљак пресе|Притиска папир уз филц и олакшава његово одвајање.|Наведите врсту папира, услове одвајања и обраду површине. Проверите оригиналну облогу.
Доњи ваљак пресе|Подупире филц при истискивању воде из папира.|Упоредите гуму и полиуретан према оптерећењу, жлебовима и захтевима за одводњу.
Водећи ваљак филца|Усмерава повратни ход филца у преси.|Проверите систем вођења и приањање у мокрим условима. Наведите оригинални профил и брзину филца.
""",
}

# Machine layouts in drawing units. Each working roller is defined once for
# the artwork, the interactive hit target and the corresponding text below.
# x, y, radius, rim, rotation in the viewing plane (+1 clockwise).
ROLLS = (
    ((152,130,46,'rubber',-1),(238,130,40,'mesh',1),(338,130,60,'plate',-1),(338,262,66,'steel',1)),
    ((480,129,45,'steel',-1),(404,73,49,'mesh',1),(316,139,61,'rubber',-1),(316,269,63,'steel',1)),
    ((173,139,49,'coat',-1),(341,106,83,'rubber',-1),(341,262,67,'steel',1)),
    ((405,81,34,'rubber',-1),(238,44,31,'water',-1),(319,81,52,'plate',1),(319,185,52,'rubber',-1),(319,291,48,'steel',1)),
    ((132,249,61,'steel',1),(288,102,74,'steel',-1),(288,249,61,'drain',1),(450,249,61,'rubber',1)),
)
# Related product pages, default selected roller (1-based).
SERVICE = (
    ('flexographic-sleeves',3),('aluminium-varnishing-rollers',3),
    ('lamination-nip-rollers',2),('heatset-rollers',4),('rubber-polyurethane-coverings',3)
)
PALETTES = {
    'rubber': ('#779aff','#2f5ac7','#143a9b','#091e69','#4365cb'),
    'steel': ('#a5b7ce','#f7fbff','#b3c1d2','#6a809e','#c1d0e4'),
    'plate': ('#73b4be','#bde6f3','#68adcc','#326988','#b5dbee'),
    'water': ('#7ed9ee','#38adcf','#2690b1','#11617b','#69d4ec'),
    'coat': ('#ffd68c','#ffaf65','#dd7c46','#9c452a','#ffb574'),
    'paper': ('#fff','#fafbff','#e3eaf2','#c1cde1','#e3edf6'),
    'mesh': ('#ccdef8','#8faad1','#59769a','#345272','#91b7de'),
    'drain': ('#7992eb','#3d5bba','#2e4eaf','#152d71','#4969c8')
}


def definitions(key, materials):
    gradients = []
    for item in sorted(set(materials) | {'steel', 'mesh', 'paper'}):
        stops = ''.join(f'<stop offset="{x}%" stop-color="{color}"/>' for x,color in
                        zip((0,24,50,83,100), PALETTES[item]))
        gradients.append(f'<linearGradient id="{key}-{item}" x1=".32" y1="0" x2=".68" y2="1">{stops}</linearGradient>')
    return f'''<defs>{''.join(gradients)}
      <pattern id="{key}-hatch" width="5" height="5" patternUnits="userSpaceOnUse">
      <path d="M-2 3l5 -5M0 6l6 -6M3 8l5 -5" stroke="#152f59" opacity=".48" fill="none" stroke-width="1.4"/></pattern>
      <g id="{key}-screw">
      <circle r="4.2" fill="#526589"/><circle r="3.3" fill="url(#{key}-steel)"/>
      <path d="M-1 -1.2L1 1.2" stroke="#384868" stroke-width="1.35"/></g>
    </defs>'''


def wheel(key, item):
    x,y,r,finish,spin=item
    reel=finish=='paper'
    # Same tangential travel at each nip. Keep gradients stationary and
    # rotate only the physical markings, screws and registration ticks.
    rotor=''.join(f'<use href="#{key}-screw" transform="rotate({angle}) translate(0 {-r*.54:.2f})"/>'
                  for angle in range(0,360,60)) if r>=40 and not reel else ''
    if finish=='mesh':
        rotor+=f'<circle r="{r-1}" fill="url(#{key}-hatch)"/>'
    if finish=='drain':
        rotor+=''.join(f'<circle r="{r-d}" fill="none" stroke="#122860" stroke-width="3" stroke-dasharray="2 4"/>'
                       for d in (5,11))
    if reel:
        rotor+=''.join(f'<circle r="{p}" fill="none" stroke="#667492" stroke-opacity=".38"/>' for p in range(18,r,4))
    rotor+=f'''<path d="M{-r+4} 0h{max(5,r*.19):.1f}" stroke="{'#435573' if finish in ('steel','paper','plate') else '#fff'}"
      stroke-width="3.5" stroke-linecap="round" fill="none"/>'''
    speed=round(6.283185*r/60,3)
    motion=f'animation-duration:{speed}s;animation-direction:{"normal" if spin==1 else "reverse"}'
    core=round(r*(.35 if reel else .70),1)
    shaft=round(min(18,core*.68),1)
    return f'''<g transform="translate({x} {y})">
       <circle r="{r}" fill="url(#{key}-{finish})" stroke="#50658b" stroke-width="1.3"/>
       <circle r="{r-2}" stroke="#fff" fill="none" stroke-opacity=".45"/>
       <circle r="{core}" fill="url(#{key}-steel)" stroke="#344662" stroke-width="1.8"/>
       <circle r="{core-3}" fill="none" stroke="#fff" stroke-opacity=".75"/>
       <g class="rm-spin" style="{motion}">{rotor}</g>
       <circle r="{shaft}" fill="url(#{key}-mesh)" stroke="#364864"/>
       <circle r="{shaft*.72:.1f}" fill="url(#{key}-steel)"/>
       <circle r="{shaft*.39:.1f}" fill="#334569"/></g>'''


def mount(k,x,y,w,h):
    return f'''<g class="rm-mount" transform="translate({x} {y})">
      <rect width="{w}" height="{h}" rx="14"/>
      <rect x="6" y="6" width="{w-12}" height="{h-12}" rx="10" fill="none"/>
      {''.join(f'<use href="#{k}-screw" x="{p}" y="{q}"/>' for p in (15,w-15) for q in (15,h-15))}
    </g>'''


def web(path, surface='#5475a8', width=7, print_run=False):
    mark=10 if print_run else 5
    return f'''<path d="{path}" stroke="{surface}" stroke-width="{width}" fill="none"/>
     <path d="{path}" class="rm-flow" stroke="#fff" stroke-opacity=".93" stroke-width="{width-3}"
       stroke-dasharray="{mark} {20-mark}" fill="none" />'''


def trough(x,y,w,paint):
    return f'''<g transform="translate({x} {y})">
      <path d="M0 0h{w}l-8 26H8z" fill="{paint}" fill-opacity=".75"/>
      <path d="M-2 -5l10 31h{w-16}l10 -31" fill="none" stroke="#7284a3" stroke-width="5" stroke-linejoin="round"/>
    </g>'''


def diagram(index, name):
    k=f'rm{index}'
    rollers=ROLLS[index]
    frame,extra,flow='',[],''
    if index==0:
        frame=mount(k,256,35,164,307)+mount(k,108,68,183,104)+trough(94,154,116,'#264eac')
        extra=[(59,245,52,'paper',1),(557,245,52,'paper',1)]
        flow=web('M59 193H338')+web('M338 193H557','#234ab1',7,True)
    elif index==1:
        frame=mount(k,230,54,172,286)+mount(k,345,12,194,159)+trough(425,154,111,'#ed984a')
        extra=[(64,256,53,'paper',1),(557,256,53,'paper',1)]
        flow=web('M64 203H316','#8497ac')+web('M316 203H557','#b35c22')
    elif index==2:
        frame=mount(k,237,10,210,330)+mount(k,115,78,114,177)
        extra=[(62,245,53,'paper',1),(550,76,53,'paper',-1),(550,245,53,'paper',1),
               (173,237,41,'steel',1),(174,58,32,'coat',1)]
        flow=web('M550 23H341A83 83 0 0 0 341 189','#1c93ab',6)
        flow+=web('M62 192H173')+web('M173 192H341','#b96525',7)+web('M341 192H550','#264cac',9)
    elif index==3:
        frame=mount(k,250,16,138,332)+mount(k,382,23,132,139)+mount(k,135,8,124,76)
        frame+=trough(424,146,100,'#263b87')+trough(115,62,86,'#1b9bc8')
        extra=[(474,81,35,'mesh',1),(474,140,24,'rubber',-1),(177,44,30,'steel',1),
               (66,285,45,'paper',1),(555,285,45,'paper',1)]
        flow=web('M66 240H319')+web('M319 240H555','#234ab1',6,True)
    else:
        frame=mount(k,197,12,182,322)+mount(k,59,174,147,153)+mount(k,373,174,155,153)
        extra=[(555,141,35,'steel',-1)]
        flow=web('M132 184H450A65 65 0 0 1 450 314H132A65 65 0 0 1 132 184','#2d8b9e',7)
        flow+=web('M12 178H288','#798ba6',6)+web('M288 178H608','#4265b6',6)
    defs=definitions(k,[roll[3] for roll in (*extra,*rollers)])
    allrolls=''.join(wheel(k,roll) for roll in (*extra,*rollers))
    rings=''.join(f'<circle data-rm-ring="{i}" cx="{x}" cy="{y}" r="{r-4}" class="rm-ring"/>'
                  for i,(x,y,r,*_) in enumerate(rollers,1))
    # Flow arrows are placed alongside the web rather than over a clickable shaft.
    x,y=[(473,193),(163,203),(463,192),(451,240),(54,178)][index]
    arrow=f'<path d="M{x-23} {y-17}h46m-8 -7l8 7 -8 7" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none" class="rm-arrow"/>'
    return f'''<svg class="rm-diagram" viewBox="0 0 620 356" role="img" aria-label="{name}" focusable="false">
      {defs}{frame}{allrolls}{flow}{arrow}{rings}
    </svg>'''


def layout(lang):
    """Use the exact same names and position order in the repeat finder."""
    ui,processes,*positions=[list(map(escape,s.split('|'))) for s in COPY[lang].strip().splitlines()]
    assert len(processes)==len(ROLLS)==len(SERVICE) and len(positions)==sum(map(len,ROLLS))
    return ui, processes, positions


def render(lang):
    from diagnostics import DEFECT
    ui,processes,positions=layout(lang)
    trace=DEFECT[lang].split('|')[0]
    label,hint,pause,play,position,checks,service,caution=ui
    prefix='' if lang=='en' else '/'+lang
    pages=[]
    for i,name in enumerate(processes):
        slug,preferred=SERVICE[i]
        pins,options,descriptions=[],[],[]
        for n,(x,y,r,*_) in enumerate(ROLLS[i],1):
            heading,job,consider=positions.pop(0)
            which=f'{n:02d}'
            pin_label=f'{which} · {heading}'
            title_id=f'rm-title-{i}-{n}'
            pins.append(f'''<button type="button" class="rm-pin" id="line-{i+1}-{n}" data-rm-pin="{n}" aria-label="{pin_label}"
                style="left:{x/6.2:.3f}%;top:{y/3.56:.3f}%">{which}</button>''')
            options.append(f'''<button type="button" class="rm-option" data-rm-pin="{n}">
              <span>{which}</span>{heading}</button>''')
            descriptions.append(f'''<article data-rm-role="{n}" aria-labelledby="{title_id}">
              <span class="rm-counter">{position} {which} / {len(ROLLS[i]):02d}</span>
              <h3 id="{title_id}">{heading}</h3><p>{job}</p>
              <h4>{checks}</h4><p>{consider}</p></article>''')
        pages.append(f'''<section class="rm-page" aria-labelledby="rm-name-{i}" data-rm-start="{preferred}">
            <div class="rm-visual">
              <h2 id="rm-name-{i}">{name}</h2>
              <div class="rm-stage">{diagram(i,name)}{''.join(pins)}</div>
              <div class="rm-options" role="group" aria-label="{hint}">{''.join(options)}</div>
            </div>
            <div class="rm-details">
              <div aria-live="polite" aria-atomic="true">{''.join(descriptions)}</div>
              <div class="rm-links">
                <a href="{prefix}/services/{slug}.html">{service}<span aria-hidden="true">↗</span></a>
                <a class="rm-trace" href="{prefix}/tools/roller-defects.html#line-{i+1}-{preferred}" data-line="{i+1}">{trace}<span aria-hidden="true">↗</span></a>
              </div>
            </div>
          </section>''')
    buttons=''.join(f'<button type="button" data-rm-line="{i}">{name}</button>' for i,name in enumerate(processes))
    return f'''<div id="rt-machine">
      <div class="rm-switch" role="group" aria-label="{label}">{buttons}</div>
      <div class="rm-nav">
        <span>{hint}</span>
        <button type="button" class="rm-motion" data-rm-pause="{pause}" data-rm-play="{play}">{play}</button>
      </div>
      {''.join(pages)}
      <p class="rm-caution">{caution}</p>
      <div data-rt-actions></div>
    </div>'''
