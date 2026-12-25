"""Portable roller records. No sign-in, customer database or secret in the page."""
from engineering import strings
from html import escape
import json

TEXT=[
'new inventory open unlock id machine cover hardness size diameter cert log pw confirm store protect print download lock reorder remove',
'New passport|My Roller Technic · This browser|Open .rtp file|Unlock|Serial / roller reference|Machine and position|Covering / compound|Shore hardness and scale|Original dimensions (mm)|Current diameter (mm)|Inspection / certificate reference|Service history · dates and work|Passphrase|Confirm passphrase|Keep an encrypted copy in this browser|Create encrypted snapshot|Print QR label|Download .rtp|Lock|Request this specification|Remove',
'Nova putovnica|Moj Roller Technic · Ovaj preglednik|Otvori .rtp datoteku|Otključaj|Serijski broj / oznaka valjka|Stroj i položaj|Obloga / smjesa|Tvrdoća i Shore ljestvica|Izvorne dimenzije (mm)|Trenutačni promjer (mm)|Oznaka pregleda / certifikata|Povijest servisa · datumi i radovi|Lozinka|Potvrdite lozinku|Spremi šifriranu kopiju u ovaj preglednik|Izradi šifriranu kopiju|Ispiši QR naljepnicu|Preuzmi .rtp|Zaključaj|Zatraži ponudu za ovu specifikaciju|Ukloni',
'Nuovo passaporto|Il mio Roller Technic · Questo browser|Apri file .rtp|Sblocca|Numero di serie / codice rullo|Macchina e posizione|Rivestimento / mescola|Durezza e scala Shore|Dimensioni iniziali (mm)|Diametro attuale (mm)|Rif. ispezione / certificato|Storico interventi · date e lavori|Passphrase|Conferma passphrase|Salva una copia cifrata nel browser|Crea copia cifrata|Stampa etichetta QR|Scarica .rtp|Blocca|Richiedi queste specifiche|Rimuovi',
'Neuer Pass|Mein Roller Technic · Dieser Browser|.rtp-Datei öffnen|Entsperren|Seriennummer / Walzen-ID|Maschine und Position|Bezug / Mischung|Härte und Shore-Skala|Ursprungsmaße (mm)|Aktueller Durchmesser (mm)|Prüf- / Zertifikatnummer|Serviceverlauf · Datum und Arbeiten|Passphrase|Passphrase bestätigen|Verschlüsselte Kopie in diesem Browser speichern|Verschlüsselte Kopie erstellen|QR-Etikett drucken|.rtp herunterladen|Sperren|Diese Spezifikation anfragen|Entfernen',
'新建档案|我的 Roller Technic · 此浏览器|打开 .rtp 文件|解锁|序列号 / 辊编号|机器与位置|包胶 / 胶料|邵氏硬度及标尺|原始尺寸 (mm)|当前直径 (mm)|检验 / 证书编号|维修记录 · 日期及内容|口令|确认口令|在此浏览器中保存加密副本|创建加密快照|打印二维码标签|下载 .rtp|锁定|按此规格询价|移除',
'Nouveau passeport|Mon Roller Technic · Ce navigateur|Ouvrir un fichier .rtp|Déverrouiller|N° de série / réf. rouleau|Machine et position|Revêtement / mélange|Dureté et échelle Shore|Dimensions initiales (mm)|Diamètre actuel (mm)|Réf. inspection / certificat|Historique · dates et interventions|Phrase secrète|Confirmer la phrase secrète|Conserver une copie chiffrée dans ce navigateur|Créer une copie chiffrée|Imprimer le QR code|Télécharger le fichier .rtp|Verrouiller|Demander un devis pour ces spécifications|Retirer',
'Nuevo pasaporte|Mi Roller Technic · Este navegador|Abrir archivo .rtp|Desbloquear|N.º de serie / referencia|Máquina y posición|Recubrimiento / compuesto|Dureza y escala Shore|Dimensiones originales (mm)|Diámetro actual (mm)|Ref. de inspección / certificado|Historial · fechas y trabajos|Frase de contraseña|Confirme la frase|Guardar una copia cifrada en este navegador|Crear copia cifrada|Imprimir etiqueta QR|Descargar .rtp|Bloquear|Solicitar estas especificaciones|Eliminar',
'Nowy paszport|Mój Roller Technic · Ta przeglądarka|Otwórz plik .rtp|Odblokuj|Numer seryjny / ID wałka|Maszyna i pozycja|Powłoka / mieszanka|Twardość i skala Shore|Wymiary początkowe (mm)|Aktualna średnica (mm)|Nr kontroli / certyfikatu|Historia serwisu · daty i prace|Hasło|Potwierdź hasło|Zachowaj zaszyfrowaną kopię w tej przeglądarce|Utwórz zaszyfrowaną kopię|Drukuj etykietę QR|Pobierz .rtp|Zablokuj|Zapytaj o tę specyfikację|Usuń']
INFO=[
'help hint transfer error bad large lost ask discard unavailable',
'Snapshots stay on your device. Save a backup and issue a new QR after each change. Old copies remain readable with their original passphrase.|Use at least 12 characters. Share the passphrase separately. We cannot recover it.|Only roller details through current diameter go to the quote form. Review before sending.|Enter a roller reference and matching passphrases of at least 12 characters.|Check the file, QR or passphrase.|Too much detail for a QR. Download the encrypted file instead.|Browser storage unavailable. Download a backup now.|Remove this copy from this browser?|Discard the current draft?|A secure, up-to-date browser is required.',
'Kopije ostaju na vašem uređaju. Spremite sigurnosnu kopiju i izradite novi QR nakon izmjena. Stare kopije otvaraju se izvornom lozinkom.|Najmanje 12 znakova. Lozinku pošaljite odvojeno. Ne možemo je vratiti.|U upit se prenose samo podaci do trenutačnog promjera. Provjerite prije slanja.|Unesite oznaku valjka i jednake lozinke od najmanje 12 znakova.|Provjerite datoteku, QR ili lozinku.|Previše podataka za QR. Preuzmite šifriranu datoteku.|Pohrana u pregledniku nije dostupna. Odmah preuzmite kopiju.|Ukloniti kopiju iz ovog preglednika?|Odbaciti trenutačni nacrt?|Potreban je siguran i ažuran preglednik.',
'Le copie restano sul dispositivo. Conserva un backup e aggiorna il QR dopo ogni modifica. Le vecchie copie si aprono con la passphrase originale.|Usa almeno 12 caratteri. Comunica la passphrase separatamente. Non possiamo recuperarla.|Il modulo riceve solo i dati fino al diametro attuale. Verifica prima di inviare.|Inserisci il codice rullo e due passphrase uguali di almeno 12 caratteri.|Verifica il file, il QR o la passphrase.|Troppi dati per un QR. Scarica il file cifrato.|Memoria del browser non disponibile. Scarica una copia ora.|Rimuovere la copia dal browser?|Scartare la bozza attuale?|È necessario un browser sicuro e aggiornato.',
'Kopien bleiben auf dem Gerät. Sicherung speichern und nach jeder Änderung einen neuen QR-Code erstellen. Ältere Kopien lassen sich mit der ursprünglichen Passphrase öffnen.|Mindestens 12 Zeichen. Passphrase getrennt übermitteln. Eine Wiederherstellung ist nicht möglich.|Nur Angaben bis zum aktuellen Durchmesser werden ins Formular übernommen. Vor dem Absenden prüfen.|Walzen-ID und zwei identische Passphrasen mit mindestens 12 Zeichen eingeben.|Datei, QR-Code oder Passphrase prüfen.|Zu viele Daten für einen QR-Code. Verschlüsselte Datei herunterladen.|Browserspeicher nicht verfügbar. Jetzt Sicherung herunterladen.|Kopie aus diesem Browser entfernen?|Aktuellen Entwurf verwerfen?|Ein sicherer, aktueller Browser ist erforderlich.',
'快照保留在您的设备上。请保存备份，每次更改后生成新的二维码。旧副本仍可使用原口令打开。|至少使用 12 个字符。请单独传递口令。我们无法恢复口令。|仅将截至当前直径一栏的资料转入询价表。发送前请核对。|请填写辊编号，并输入两次相同的口令，长度至少为 12 个字符。|请检查文件、二维码或口令。|内容超出二维码容量，请下载加密文件。|浏览器存储不可用，请立即下载备份。|从此浏览器中移除此副本？|放弃当前草稿？|需要安全且已更新的浏览器。',
'Les copies restent sur votre appareil. Conservez une sauvegarde et créez un nouveau QR code après chaque modification. Les anciennes copies restent lisibles avec leur phrase secrète initiale.|Utilisez au moins 12 caractères. Transmettez la phrase séparément. Nous ne pouvons pas la récupérer.|Seules les données jusqu’au diamètre actuel seront reprises. Vérifiez avant envoi.|Saisissez une référence et deux phrases secrètes identiques de 12 caractères minimum.|Vérifiez le fichier, le QR code ou la phrase secrète.|Trop de données pour le QR code. Téléchargez le fichier chiffré.|Stockage indisponible. Téléchargez une sauvegarde maintenant.|Retirer cette copie du navigateur ?|Abandonner le brouillon ?|Un navigateur sécurisé et récent est nécessaire.',
'Las copias permanecen en su dispositivo. Guarde una copia de seguridad y genere un nuevo QR tras cada cambio. Las anteriores se abren con su frase original.|Use al menos 12 caracteres. Comparta la frase por separado. No podemos recuperarla.|El formulario solo recibe los datos hasta el diámetro actual. Revise antes de enviar.|Indique la referencia y dos frases idénticas de al menos 12 caracteres.|Compruebe el archivo, el QR o la frase.|Demasiados datos para el QR. Descargue el archivo cifrado.|Almacenamiento no disponible. Descargue una copia ahora.|¿Eliminar esta copia del navegador?|¿Descartar el borrador actual?|Se necesita un navegador seguro y actualizado.',
'Kopie pozostają na urządzeniu. Zapisz kopię zapasową i utwórz nowy kod QR po każdej zmianie. Starsze kopie otworzysz za pomocą pierwotnego hasła.|Użyj co najmniej 12 znaków. Przekaż hasło osobno. Nie możemy go odzyskać.|Formularz otrzyma tylko dane do pola aktualnej średnicy włącznie. Sprawdź je przed wysłaniem.|Wprowadź ID wałka i dwa identyczne hasła o długości co najmniej 12 znaków.|Sprawdź plik, kod QR lub hasło.|Za dużo danych na kod QR. Pobierz zaszyfrowany plik.|Brak dostępu do pamięci przeglądarki. Pobierz kopię teraz.|Usunąć tę kopię z przeglądarki?|Odrzucić bieżącą wersję?|Wymagana jest aktualna, bezpieczna przeglądarka.']
def render(lang):
    t={**strings(TEXT,lang),**strings(INFO,lang)}
    fields=''
    for key in ['id','machine','cover','hardness','size','diameter','cert']:
        attr='required maxlength="90"' if key=='id' else 'maxlength="160"'
        fields+=f'<label>{t[key]}{" *" if key=="id" else ""}<input id="rp-{key}" {attr}></label>'
    return f'''<div class="et-pass layout" id="rt-passport" data-labels="{escape(json.dumps(t,ensure_ascii=False))}">
    <div>
      <div class="et-panel" id="rp-fallback">{t['unavailable']}</div>
      <div class="et-panel" hidden id="rp-gate">
        <h2>{t['unlock']}</h2>
        <label>{t['pw']}<input id="rp-key" type="password" maxlength="256" autocomplete="off"></label>
        <div class="et-buttons"><button type="button" class="et-btn et-primary" id="rp-unlock">{t['unlock']}</button>
        <button type="button" class="et-btn" id="rp-new">{t['new']}</button></div>
      </div>
      <fieldset class="et-panel" hidden id="rp-editor" aria-labelledby="rp-title">
        <h2 id="rp-title">{t['new']}</h2>
        <div class="et-fields">{fields}</div>
        <label>{t['log']}<textarea id="rp-log" rows="4" maxlength="4000"></textarea></label>
        <div class="et-outline et-fields">
          <label>{t['pw']}<input id="rp-pw" type="password" minlength="12" maxlength="256" autocomplete="new-password"></label>
          <label>{t['confirm']}<input id="rp-confirm" type="password" minlength="12" maxlength="256" autocomplete="new-password"></label>
        </div>
        <p>{t['hint']}</p>
        <label class="et-inline"><input type="checkbox" id="rp-store">{t['store']}</label>
        <div class="et-buttons"><button type="button" id="rp-save" class="et-btn et-primary">{t['protect']}</button>
        <button type="button" class="et-btn" id="rp-lock">{t['lock']}</button></div>
        <p class="et-outline">{t['transfer']}</p>
        <div data-rt-actions data-quote-only data-quote="{escape(t['reorder'])}"></div>
      </fieldset>
    </div>
    <div>
      <div class="et-panel" id="rp-output" hidden>
        <strong id="rp-label"></strong>
        <div class="et-code" id="rp-code"></div>
        <div class="et-buttons">
          <button type="button" class="et-btn" id="rp-print">{t['print']}</button>
          <a class="et-btn et-primary" id="rp-download">{t['download']}</a>
        </div>
      </div>
      <div class="et-panel" id="rp-library" hidden>
        <h2>{t['inventory']}</h2>
        <p>{t['help']}</p>
        <div class="et-buttons">
          <button type="button" class="et-btn" id="rp-open">{t['open']}</button>
          <input type="file" id="rp-file" aria-label="{escape(t['open'])}" accept=".rtp" hidden>
          <button type="button" class="et-btn" id="rp-blank">{t['new']}</button>
        </div>
        <ul class="et-inventory" id="rp-list"></ul>
      </div>
    </div>
    <p class="et-error" id="rp-error" tabindex="-1" role="alert"></p>
    </div>'''
