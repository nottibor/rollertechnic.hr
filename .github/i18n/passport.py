"""Sign-in entry for new passports and read-only access to legacy RTP1 files."""
from engineering import strings
from html import escape
import json

TEXT=[
'new open unlock id machine cover hardness size diameter cert log pw download lock reorder remove',
'New passport|Open .rtp file|Unlock|Serial / roller reference|Machine and position|Covering / compound|Shore hardness and scale|Original dimensions (mm)|Current diameter (mm)|Inspection / certificate reference|Service history · dates and work|Passphrase|Download .rtp|Lock|Request this specification|Remove',
'Nova putovnica|Otvori .rtp datoteku|Otključaj|Serijski broj / oznaka valjka|Stroj i položaj|Obloga / smjesa|Tvrdoća i ljestvica Shore|Izvorne dimenzije (mm)|Trenutačni promjer (mm)|Oznaka pregleda / certifikata|Povijest servisa · datumi i radovi|Lozinka|Preuzmi .rtp|Zaključaj|Zatraži ponudu za ovu specifikaciju|Ukloni',
'Nuovo passaporto|Apri un file .rtp|Sblocca|Numero di serie / codice rullo|Macchina e posizione|Rivestimento / mescola|Durezza e scala Shore|Dimensioni iniziali (mm)|Diametro attuale (mm)|Rif. ispezione / certificato|Storico interventi · date e lavori|Passphrase|Scarica .rtp|Blocca|Richiedi un preventivo per queste specifiche|Rimuovi',
'Neuer Pass|.rtp-Datei öffnen|Entsperren|Seriennummer / Walzen-ID|Maschine und Position|Bezug / Mischung|Härte und Shore-Skala|Ursprungsmaße (mm)|Aktueller Durchmesser (mm)|Prüfbericht- oder Zertifikatsnummer|Serviceverlauf · Datum und Arbeiten|Passphrase|.rtp herunterladen|Sperren|Diese Spezifikation anfragen|Entfernen',
'新建档案|打开 .rtp 文件|解锁|序列号 / 辊编号|机器与位置|包胶 / 胶料|邵氏硬度及标尺|原始尺寸 (mm)|当前直径 (mm)|检验 / 证书编号|维修记录 · 日期及内容|口令|下载 .rtp|锁定|按此规格询价|移除',
'Nouveau passeport|Ouvrir un fichier .rtp|Déverrouiller|N° de série / réf. rouleau|Machine et position|Revêtement / mélange|Dureté et échelle Shore|Dimensions initiales (mm)|Diamètre actuel (mm)|Réf. inspection / certificat|Historique · dates et interventions|Phrase secrète|Télécharger le fichier .rtp|Verrouiller|Demander un devis pour ces spécifications|Retirer',
'Nuevo pasaporte|Abrir archivo .rtp|Desbloquear|N.º de serie / referencia|Máquina y posición|Recubrimiento / compuesto|Dureza y escala Shore|Dimensiones originales (mm)|Diámetro actual (mm)|Ref. de inspección / certificado|Historial · fechas y trabajos|Frase de contraseña|Descargar .rtp|Bloquear|Solicitar un presupuesto para estas especificaciones|Eliminar',
'Nowa karta|Otwórz plik .rtp|Odblokuj|Numer seryjny / ID wałka|Maszyna i pozycja|Powłoka / mieszanka|Twardość i skala Shore|Wymiary początkowe (mm)|Aktualna średnica (mm)|Nr kontroli / certyfikatu|Historia serwisu · daty i prace|Hasło|Pobierz .rtp|Zablokuj|Poproś o wycenę według tej specyfikacji|Usuń',
"Нови пасош|Отвори .rtp датотеку|Откључај|Серијски број / ознака ваљка|Машина и положај|Облога / смеша|Тврдоћа и скала Shore|Оригиналне димензије (mm)|Тренутни пречник (mm)|Ознака прегледа / сертификата|Историја сервиса · датуми и радови|Лозинка|Преузми .rtp|Закључај|Затражи понуду за ову спецификацију|Уклони"]
INFO=[
'transfer bad lost ask unavailable',
'Only the fields up to and including the current diameter are copied into your enquiry. Check them before sending.|Check the file, QR code or passphrase.|Browser storage unavailable. Download a backup now.|Remove this copy from this browser?|A secure, up-to-date browser is required.',
'U upit se prenose samo podaci do polja za trenutačni promjer, uključujući i to polje. Provjerite ih prije slanja.|Provjerite datoteku, QR kod ili lozinku.|Pohrana u pregledniku nije dostupna. Odmah preuzmite kopiju.|Ukloniti kopiju iz ovog preglednika?|Potreban je siguran i ažuran preglednik.',
'Il modulo riceve solo i dati fino al diametro attuale. Verifica prima di inviare.|Verifica il file, il codice QR o la passphrase.|Memoria del browser non disponibile. Scarica una copia ora.|Rimuovere la copia dal browser?|È necessario un browser sicuro e aggiornato.',
'Nur Angaben bis einschließlich des aktuellen Durchmessers werden ins Formular übernommen. Vor dem Absenden prüfen.|Datei, QR-Code oder Passphrase prüfen.|Browserspeicher nicht verfügbar. Jetzt Sicherung herunterladen.|Kopie aus diesem Browser entfernen?|Ein sicherer, aktueller Browser ist erforderlich.',
'仅将从首项到“当前直径”（含）之间的资料转入询价表。发送前请核对。|请检查文件、二维码或口令。|浏览器存储不可用，请立即下载备份。|从此浏览器中移除此副本？|需要安全且已更新的浏览器。',
'Seuls les champs jusqu’au diamètre actuel inclus sont repris dans la demande de devis. Vérifiez avant envoi.|Vérifiez le fichier, le code QR ou la phrase secrète.|Stockage indisponible. Téléchargez une sauvegarde maintenant.|Retirer cette copie du navigateur ?|Un navigateur sécurisé et récent est nécessaire.',
'El formulario solo recibe los datos hasta el diámetro actual. Revise antes de enviar.|Compruebe el archivo, el código QR o la frase de contraseña.|Almacenamiento no disponible. Descargue una copia ahora.|¿Eliminar esta copia del navegador?|Se necesita un navegador seguro y actualizado.',
'Formularz otrzyma tylko dane do pola aktualnej średnicy włącznie. Sprawdź je przed wysłaniem.|Sprawdź plik, kod QR lub hasło.|Brak dostępu do pamięci przeglądarki. Pobierz kopię teraz.|Usunąć tę kopię z przeglądarki?|Wymagana jest aktualna, bezpieczna przeglądarka.',
"У упит се преносе само подаци до поља за тренутни пречник, укључујући и то поље. Проверите их пре слања.|Проверите датотеку, QR код или лозинку.|Чување у прегледачу није доступно. Одмах преузмите копију.|Уклонити копију из овог прегледача?|Потребан је сигуран и ажуран прегледач."]
PORTAL_TEXT=[
'portal sign help inventory archive cancel',
'Customer portal|Open portal|Use your approved company email and the one-time code sent to your inbox. Only authorised users can open the passport from its QR code.|Older passports|Open an encrypted .rtp file or a copy saved in this browser with its original passphrase. You can read it offline. To move it to the portal, sign in, import the file and review the details before saving.|Cancel',
'Portal za kupce|Otvori portal|Prijavite se odobrenom e-adresom i jednokratnim kodom koji ćete dobiti e-poštom. Putovnicu putem QR koda mogu otvoriti samo ovlašteni korisnici.|Starije putovnice|Izvornom lozinkom otvorite šifriranu datoteku .rtp ili kopiju iz ovog preglednika. Možete je pregledati i bez interneta. Za prijenos se prijavite na portal, uvezite datoteku i provjerite podatke prije spremanja.|Odustani',
'Portale clienti|Apri il portale|Usa l’indirizzo e-mail autorizzato e il codice monouso che ricevi via e-mail. Solo gli utenti autorizzati possono aprire il passaporto tramite il codice QR.|Passaporti precedenti|Apri un file .rtp cifrato o una copia salvata in questo browser con la passphrase originale. Puoi consultarlo offline. Per trasferirlo, accedi al portale, importa il file e verifica i dati prima di salvare.|Annulla',
'Kundenportal|Portal öffnen|Melden Sie sich mit Ihrer freigeschalteten E-Mail-Adresse und dem per E-Mail gesendeten Einmalcode an. Nur berechtigte Personen können den Walzenpass über den QR-Code öffnen.|Ältere Walzenpässe|Öffnen Sie eine verschlüsselte .rtp-Datei oder eine Kopie aus diesem Browser mit der ursprünglichen Passphrase. Das geht auch offline. Zum Übertragen melden Sie sich im Portal an, importieren die Datei und prüfen die Angaben vor dem Speichern.|Abbrechen',
'客户门户|打开门户|请使用已获授权的邮箱和发送至该邮箱的一次性验证码登录。只有获授权的用户可通过二维码打开档案。|旧版档案|使用原口令打开加密的 .rtp 文件或此浏览器保存的副本。可离线查看。如需转入门户，请先登录，导入文件并核对信息后再保存。|取消',
'Espace client|Accéder au portail|Utilisez votre adresse e-mail autorisée et le code à usage unique envoyé par e-mail. Seules les personnes autorisées peuvent ouvrir le passeport via le code QR.|Anciens passeports|Ouvrez un fichier .rtp chiffré ou une copie enregistrée dans ce navigateur avec la phrase secrète d’origine. La lecture est possible hors ligne. Pour le transférer, connectez-vous au portail, importez le fichier et vérifiez les données avant de les enregistrer.|Annuler',
'Portal de clientes|Abrir el portal|Utilice su dirección de correo autorizada y el código de un solo uso que recibirá por correo. Solo los usuarios autorizados pueden abrir el pasaporte mediante el código QR.|Pasaportes anteriores|Abra un archivo .rtp cifrado o una copia guardada en este navegador con la frase de contraseña original. Puede consultarlo sin conexión. Para transferirlo, inicie sesión en el portal, importe el archivo y revise los datos antes de guardarlos.|Cancelar',
'Portal klienta|Otwórz portal|Zaloguj się za pomocą zatwierdzonego adresu e-mail i jednorazowego kodu wysłanego na ten adres. Tylko uprawnieni użytkownicy mogą otworzyć kartę za pomocą kodu QR.|Starsze karty|Otwórz zaszyfrowany plik .rtp lub kopię z tej przeglądarki za pomocą pierwotnego hasła. Kartę możesz odczytać bez internetu. Aby przenieść ją do portalu, zaloguj się, zaimportuj plik i sprawdź dane przed zapisaniem.|Anuluj',
"Портал за клијенте|Отвори портал|Пријавите се одобреном е-адресом и једнократним кодом који ћете добити е-поштом. Пасош путем QR кода могу отворити само овлашћени корисници.|Старији пасоши|Оригиналном лозинком отворите шифровану датотеку .rtp или копију из овог прегледача. Можете је прегледати и без интернета. За пренос се пријавите на портал, увезите датотеку и проверите податке пре чувања.|Одустани"]

def render(lang):
    from resources import PORTAL
    t={**strings(TEXT,lang),**strings(INFO,lang),**strings(PORTAL_TEXT,lang)}
    labels={k:t[k] for k in ('bad','ask','lost','remove','id','machine','cover','hardness','size','diameter','cert','log')}
    return f'''<div class="et-pass layout" id="rt-passport" data-labels="{escape(json.dumps(labels,ensure_ascii=False))}">
    <section class="et-panel rp-portal">
      <h2>{t['portal']}</h2>
      <p>{t['help']}</p>
      <div class="et-buttons">
        <a id="rp-new" href="{PORTAL}?new=passport" class="et-btn et-primary" rel="noreferrer">{t['new']} <span aria-hidden="true">↗</span></a>
        <a id="rp-portal" href="{PORTAL}" class="et-btn" rel="noreferrer">{t['sign']}</a>
      </div>
    </section>
    <section class="et-panel">
      <h2>{t['inventory']}</h2>
      <p>{t['archive']}</p>
      <p id="rp-fallback">{t['unavailable']}</p>
      <div id="rp-library" hidden>
        <button type="button" class="et-btn" id="rp-open">{t['open']}</button>
        <input type="file" id="rp-file" aria-label="{escape(t['open'])}" accept=".rtp" hidden>
        <ul class="et-inventory" id="rp-list"></ul>
      </div>
      <div class="et-outline" hidden id="rp-gate">
        <label>{t['pw']}<input id="rp-key" type="password" maxlength="256" autocomplete="off"></label>
        <div class="et-buttons"><button type="button" class="et-btn et-primary" id="rp-unlock">{t['unlock']}</button>
        <button type="button" class="et-btn" id="rp-cancel">{t['cancel']}</button></div>
      </div>
      <p class="et-error" id="rp-error" tabindex="-1" role="alert"></p>
    </section>
    <section class="et-panel" id="rp-output" hidden aria-labelledby="rp-label">
      <h2 id="rp-label" tabindex="-1"></h2>
      <div class="et-buttons">
        <a class="et-btn" id="rp-download">{t['download']}</a>
        <button type="button" class="et-btn" id="rp-lock">{t['lock']}</button>
      </div>
      <dl id="rp-details"></dl>
      <p class="et-outline">{t['transfer']}</p>
      <div data-rt-actions data-quote-only data-quote="{escape(t['reorder'])}"></div>
    </section>
    </div>'''
