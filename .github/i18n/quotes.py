"""Localize the quote form and publish only its public Worker URL and Turnstile site key."""
import base64
import json
import re
from html import escape
from pathlib import Path

from bs4 import BeautifulSoup


def configuration():
    data = {"endpoint": "https://rollertechnic-quotes.tibor-kusic.workers.dev/quote", "sitekey": "0x4AAAAAAHAABXhjzdj5iZ3A"}
    endpoint, sitekey = data["endpoint"].strip(), data["sitekey"].strip()
    if not endpoint and not sitekey:
        return "", ""
    if (set(data) != {"endpoint", "sitekey"}
        or not re.fullmatch(r"https://(?:[a-z0-9-]+\.)*(?:rollertechnic\.hr|[a-z0-9-]+\.workers\.dev)(?:/[a-zA-Z0-9/_-]*)?", endpoint)
        or not re.fullmatch(r"[a-zA-Z0-9_-]{10,64}", sitekey)):
        raise ValueError("Set a valid HTTPS quote endpoint and a public Turnstile site key together.")
    return endpoint, sitekey


ENDPOINT, SITEKEY = configuration()
ADDENDUM = "https://www.cloudflare.com/turnstile-privacy-policy/"
ACCEPT = ".pdf,.png,.jpg,.jpeg,.webp,.tif,.tiff,.heic,.heif,.dxf,.dwg,.step,.stp,.igs,.iges,.docx,.xlsx,.txt,.csv"

# The old sentences are lookup keys in the original Webflow export and gettext catalogs.
COPY = {
    "fr": dict(
        title="Votre demande", required="Obligatoire", first="Prénom", last="Nom",
        email="E-mail", phone="Téléphone", company="Entreprise", product="Produit ou application",
        example="Rouleau, manchon, joint…", details="Quel est votre besoin ?",
        hint="Si possible, précisez les dimensions, le matériau, la quantité et la date de livraison souhaitée.",
        files="Plans ou photos", choose="Choisissez des fichiers ou déposez-les ici", limit="10 Mo maximum au total",
        remove="Retirer", oversize="Les fichiers dépassent 10 Mo. Retirez un fichier pour continuer.",
        too_many="Vous pouvez joindre jusqu’à 20 fichiers. Retirez un fichier pour continuer.",
        missing="Veuillez remplir ce champ.", invalid="Saisissez une adresse e-mail valide.",
        privacy="Politique de confidentialité", intro="Précisez l’usage et la quantité. Si possible, joignez un plan ou indiquez les dimensions.",
        send="Envoyer la demande", sending="Envoi en cours…", sent="Merci pour votre demande.",
        confirmation="Nous avons reçu votre demande et vous avons envoyé une confirmation par e-mail. Nous vous répondrons après avoir étudié les détails.",
        pending="Votre demande est bien arrivée. Nous n’avons pas pu vérifier l’envoi de la confirmation. Conservez cette référence. Il est inutile de renvoyer le formulaire.",
        reference="Votre référence", another="Envoyer une autre demande",
        fallback="Envoyez votre demande et ses pièces jointes par e-mail à",
        alternative="Vous pouvez aussi nous écrire à",
        validation="Vérifiez les champs obligatoires et votre adresse e-mail, puis réessayez.",
        size="Joignez jusqu’à 20 fichiers et 10 Mo au total.",
        file="Choisissez un fichier non vide, au nom court, dans l’un des formats indiqués.",
        challenge="La vérification antispam a échoué. Autorisez Cloudflare Turnstile dans votre navigateur et réessayez.",
        rate="Trop de tentatives. Attendez quelques minutes avant de réessayer.",
        delivery="Échec de l’envoi. Vos données sont toujours dans le formulaire. Veuillez réessayer.",
        unavailable="Nous n’avons pas pu confirmer l’envoi. Vérifiez votre connexion et réessayez avec les mêmes informations.",
        conflict="Nous n’avons pas pu vérifier l’état de cette demande. Veuillez nous contacter par e-mail.",
        old="Notre formulaire de devis est fourni par Tally.",
        notice="Cloudflare Workers traite votre demande et vos pièces jointes. Cloudflare Turnstile analyse des signaux du navigateur et du réseau pour prévenir les envois indésirables. Resend nous transmet votre demande par e-mail et vous envoie une confirmation.",
        addendum="Addendum de confidentialité de Cloudflare Turnstile",
    ),
    "es": dict(
        title="Su consulta", required="Obligatorio", first="Nombre", last="Apellidos",
        email="Correo electrónico", phone="Teléfono", company="Empresa", product="Producto o aplicación",
        example="Rodillo, camisa, junta…", details="¿Qué necesita?",
        hint="Indique las dimensiones, el material, la cantidad y la fecha de entrega deseada si los conoce.",
        files="Planos o fotos", choose="Seleccione archivos o arrástrelos aquí", limit="Hasta 10 MB en total",
        remove="Quitar", oversize="Los archivos superan los 10 MB. Quite un archivo para continuar.",
        too_many="Puede adjuntar hasta 20 archivos. Quite un archivo para continuar.",
        missing="Complete este campo.", invalid="Introduzca una dirección de correo válida.",
        privacy="Política de privacidad", intro="Indique el uso y la cantidad. Si puede, adjunte un plano o incluya las medidas.",
        send="Enviar consulta", sending="Enviando…", sent="Gracias por su consulta.",
        confirmation="Hemos recibido su solicitud y le hemos enviado un correo de confirmación. Revisaremos los datos y nos pondremos en contacto con usted.",
        pending="Hemos recibido su consulta, pero no hemos podido comprobar el envío del correo de confirmación. Guarde esta referencia. No hace falta volver a enviar el formulario.",
        reference="Su referencia", another="Enviar otra consulta",
        fallback="Envíe su consulta y los archivos adjuntos por correo a",
        alternative="También puede escribirnos a",
        validation="Revise los campos obligatorios y su correo electrónico e inténtelo de nuevo.",
        size="Adjunte un máximo de 20 archivos con un total de hasta 10 MB.",
        file="Elija un archivo que no esté vacío, con un nombre corto y en uno de los formatos indicados.",
        challenge="La comprobación antispam no se completó. Permita Cloudflare Turnstile en su navegador e inténtelo de nuevo.",
        rate="Demasiados intentos. Espere unos minutos antes de volver a intentarlo.",
        delivery="No se pudo enviar su consulta. Los datos siguen en el formulario. Inténtelo de nuevo.",
        unavailable="No se pudo confirmar la entrega. Compruebe su conexión y vuelva a intentarlo con los mismos datos.",
        conflict="No se pudo verificar el estado de su consulta. Escríbanos por correo electrónico.",
        old="Nuestro formulario de presupuesto lo proporciona Tally.",
        notice="Cloudflare Workers procesa su consulta y sus archivos adjuntos. Cloudflare Turnstile comprueba señales del navegador y de la red para evitar el correo no deseado. Resend nos entrega su consulta por correo y le envía una confirmación.",
        addendum="Anexo de privacidad de Cloudflare Turnstile",
    ),
    "pl": dict(
        title="Twoje zapytanie", required="Pole wymagane", first="Imię", last="Nazwisko",
        email="E-mail", phone="Telefon", company="Firma", product="Produkt lub zastosowanie",
        example="Wałek, tuleja, uszczelka…", details="Czego potrzebujesz?",
        hint="Jeżeli znasz te dane, podaj wymiary, materiał, liczbę sztuk i preferowany termin dostawy.",
        files="Rysunki lub zdjęcia", choose="Wybierz pliki lub przeciągnij je tutaj", limit="Łącznie do 10 MB",
        remove="Usuń", oversize="Rozmiar plików przekracza 10 MB. Usuń plik, aby kontynuować.",
        too_many="Możesz dodać do 20 plików. Usuń plik, aby kontynuować.",
        missing="Wypełnij to pole.", invalid="Podaj prawidłowy adres e-mail.",
        privacy="Polityka prywatności", intro="Podaj zastosowanie i liczbę sztuk. Jeśli możesz, dołącz rysunek lub podaj wymiary.",
        send="Wyślij zapytanie", sending="Wysyłanie…", sent="Dziękujemy za zapytanie.",
        confirmation="Otrzymaliśmy zapytanie i wysłaliśmy potwierdzenie na Twój adres e-mail. Zapoznamy się ze szczegółami i odpowiemy.",
        pending="Zapytanie dotarło, ale nie udało się sprawdzić, czy wysłano potwierdzenie. Zachowaj numer zapytania. Nie wysyłaj formularza ponownie.",
        reference="Numer zapytania", another="Wyślij kolejne zapytanie",
        fallback="Wyślij zapytanie wraz z załącznikami na adres",
        alternative="Możesz też napisać na adres",
        validation="Sprawdź wymagane pola i adres e-mail, a następnie spróbuj ponownie.",
        size="Dołącz maksymalnie 20 plików o łącznym rozmiarze do 10 MB.",
        file="Wybierz niepusty plik o krótkiej nazwie w jednym z podanych formatów.",
        challenge="Nie udało się zakończyć kontroli antyspamowej. Zezwól na Cloudflare Turnstile w przeglądarce i spróbuj ponownie.",
        rate="Zbyt wiele prób. Odczekaj kilka minut i spróbuj ponownie.",
        delivery="Nie udało się wysłać zapytania. Dane pozostały w formularzu. Spróbuj ponownie.",
        unavailable="Nie udało się potwierdzić dostarczenia. Sprawdź połączenie i ponów próbę z tymi samymi danymi.",
        conflict="Nie udało się sprawdzić stanu zapytania. Skontaktuj się z nami e-mailem.",
        old="Formularz zapytania ofertowego udostępnia Tally.",
        notice="Cloudflare Workers przetwarza zapytanie i załączniki. Cloudflare Turnstile analizuje sygnały z przeglądarki i sieci, aby zapobiec spamowi. Resend dostarcza nam zapytanie i wysyła potwierdzenie na podany adres e-mail.",
        addendum="Dodatek dotyczący prywatności Cloudflare Turnstile",
    ),
    "zh": dict(
        title="询价信息", required="必填", first="名", last="姓",
        email="电子邮箱", phone="电话", company="公司名称", product="产品或用途",
        example="例如辊筒、套筒、密封件", details="请描述您的需求",
        hint="请尽量提供尺寸、材料、数量和期望交付日期。",
        files="图纸或照片", choose="选择文件或将文件拖放至此", limit="文件总大小不超过 10 MB",
        remove="移除", oversize="文件总大小超过 10 MB，请移除部分文件后继续。",
        too_many="最多可上传 20 个文件，请移除部分文件后继续。",
        missing="请填写此项。", invalid="请输入有效的电子邮箱地址。",
        privacy="隐私政策", intro="请说明用途和数量。如有图纸或尺寸，请一并提供。",
        send="提交询价", sending="正在提交…", sent="感谢您的询价！",
        confirmation="我们已收到您的询价，并已发送确认邮件。我们会查看您的需求并尽快回复。",
        pending="我们已收到您的询价，但无法确认邮件是否已发出。请保留询价编号，无需重复提交。",
        reference="询价编号", another="再次询价",
        fallback="请将询价信息和附件发送至",
        alternative="您也可以发送邮件至",
        validation="请检查必填项和电子邮箱地址，然后重试。",
        size="最多可上传 20 个文件，总大小不超过 10 MB。",
        file="请选择非空文件，使用较短的文件名和下方列出的文件格式。",
        challenge="未能完成安全验证。请在浏览器中允许 Cloudflare Turnstile 运行后重试。",
        rate="操作过于频繁，请稍等几分钟后重试。",
        delivery="询价未能发送，您填写的内容已保留，请重试。",
        unavailable="无法确认询价是否已送达。请检查网络连接，保持内容不变并重试。",
        conflict="无法确认此询价的状态，请通过电子邮件联系我们。",
        old="询价表单由 Tally 提供。",
        notice="Cloudflare Workers 处理您的询价信息和附件。Cloudflare Turnstile 检查浏览器和网络信号以防范垃圾信息。Resend 将询价以邮件形式发送给我们，并向您发送确认邮件。",
        addendum="《Cloudflare Turnstile 隐私附录》",
    ),
    "en": dict(
        title="Your enquiry", required="Required", first="First name", last="Last name",
        email="Email", phone="Phone", company="Company", product="Product or application",
        example="Roller, sleeve, seal…", details="What do you need?",
        hint="Include dimensions, material, quantity and your preferred delivery date, if known.",
        files="Drawings or photos", choose="Choose files or drop them here", limit="Up to 10 MB in total",
        remove="Remove", oversize="Your files exceed 10 MB. Remove a file to continue.",
        too_many="You can attach up to 20 files. Remove a file to continue.",
        missing="Please complete this field.", invalid="Enter a valid email address.",
        privacy="Privacy policy", intro="Tell us the application and quantity. Include a drawing or dimensions if available.",
        send="Send enquiry", sending="Sending…", sent="Thank you for your enquiry.",
        confirmation="We’ve received your enquiry and sent you a confirmation email. Our team will review the details and get back to you.",
        pending="We’ve received your enquiry, but couldn’t confirm that your receipt was sent. Keep this reference for your records. There’s no need to send the form again.",
        reference="Your reference", another="Send another enquiry",
        fallback="Please email your enquiry and attachments to",
        alternative="You can also email us at",
        validation="Check the required fields and your email address, then try again.",
        size="Attach up to 20 files with a combined size of 10 MB or less.",
        file="Choose a non-empty file with a short name and one of the listed formats.",
        challenge="The spam check couldn’t finish. Allow Cloudflare Turnstile in your browser and try again.",
        rate="Too many attempts. Please wait a few minutes before trying again.",
        delivery="We couldn’t send your enquiry. Your details are still here. Please try again.",
        unavailable="We couldn’t confirm delivery. Check your connection and try again with the same details.",
        conflict="We couldn’t verify the status of this enquiry. Please contact us by email.",
        old="Our quote form is provided by Tally.",
        notice="Cloudflare Workers processes your enquiry and attachments. Cloudflare Turnstile checks browser and network signals to help prevent spam. Resend delivers the enquiry to us by email and sends a confirmation to your email address.",
        addendum="Cloudflare Turnstile Privacy Addendum",
    ),
    "hr": dict(
        title="Vaš upit", required="Obvezno polje", first="Ime", last="Prezime",
        email="E-pošta", phone="Telefon", company="Tvrtka", product="Proizvod ili namjena",
        example="Valjak, sleeve, brtva…", details="Što vam je potrebno?",
        hint="Navedite dimenzije, materijal, količinu i željeni rok isporuke ako su vam poznati.",
        files="Nacrti ili fotografije", choose="Odaberite datoteke ili ih povucite ovdje", limit="Ukupno do 10 MB",
        remove="Ukloni", oversize="Ukupna veličina datoteka prelazi 10 MB. Za nastavak uklonite neku od datoteka.",
        too_many="Možete priložiti najviše 20 datoteka. Za nastavak uklonite višak datoteka.",
        missing="Ispunite ovo polje.", invalid="Unesite valjanu adresu e-pošte.",
        privacy="Pravila privatnosti", intro="Navedite namjenu i količinu. Ako imate nacrt ili mjere, priložite ih uz upit.",
        send="Pošalji upit", sending="Slanje…", sent="Hvala na upitu.",
        confirmation="Zaprimili smo vaš upit i poslali vam potvrdu e-poštom. Pregledat ćemo podatke i javiti vam se.",
        pending="Zaprimili smo vaš upit. Potvrda možda neće stići e-poštom. Sačuvajte broj upita. Nema potrebe za ponovnim slanjem.",
        reference="Broj upita", another="Pošalji novi upit",
        fallback="Upit i priloge pošaljite e-poštom na adresu",
        alternative="Možete nam pisati i na adresu",
        validation="Provjerite obvezna polja i adresu e-pošte pa pokušajte ponovno.",
        size="Možete priložiti najviše 20 datoteka ukupne veličine do 10 MB.",
        file="Odaberite datoteku koja nije prazna, ima kratak naziv i u jednom je od navedenih formata.",
        challenge="Provjera neželjenih poruka nije uspjela. Omogućite Cloudflare Turnstile u pregledniku pa pokušajte ponovno.",
        rate="Previše pokušaja. Pričekajte nekoliko minuta pa pokušajte ponovno.",
        delivery="Slanje upita nije uspjelo. Vaši su podaci još u obrascu. Pokušajte ponovno.",
        unavailable="Ne možemo potvrditi dostavu. Provjerite internetsku vezu pa pokušajte ponovno s istim podacima.",
        conflict="Ne možemo provjeriti status upita. Javite nam se e-poštom.",
        old="Obrazac za ponudu pruža Tally.",
        notice="Usluga Cloudflare Workers obrađuje vaš upit i priloge. Cloudflare Turnstile provjerava podatke o pregledniku i mreži radi zaštite od neželjenih poruka. Usluga Resend dostavlja nam upit e-poštom, a vama šalje potvrdu primitka.",
        addendum="Dodatak pravilima privatnosti za Cloudflare Turnstile",
    ),
    "it": dict(
        title="La tua richiesta", required="Campo obbligatorio", first="Nome", last="Cognome",
        email="Email", phone="Telefono", company="Azienda", product="Prodotto o applicazione",
        example="Rullo, manica, guarnizione…", details="Di cosa hai bisogno?",
        hint="Se li conosci, indica dimensioni, materiale, quantità e data di consegna desiderata.",
        files="Disegni o foto", choose="Scegli i file o trascinali qui", limit="Fino a 10 MB in totale",
        remove="Rimuovi", oversize="I file superano i 10 MB complessivi. Rimuovi un file per continuare.",
        too_many="Puoi allegare fino a 20 file. Rimuovi i file in eccesso per continuare.",
        missing="Compila questo campo.", invalid="Inserisci un indirizzo email valido.",
        privacy="Informativa sulla privacy", intro="Indica l’uso e la quantità. Se possibile, allega un disegno o specifica le misure.",
        send="Invia richiesta", sending="Invio in corso…", sent="Grazie per la tua richiesta.",
        confirmation="Abbiamo ricevuto la tua richiesta e ti abbiamo inviato un’email di conferma. Esamineremo i dettagli e ti risponderemo.",
        pending="Abbiamo ricevuto la tua richiesta, ma non abbiamo potuto verificare l’invio dell’email di conferma. Conserva il numero di riferimento. Non occorre inviare di nuovo la richiesta.",
        reference="Numero di riferimento", another="Invia un’altra richiesta",
        fallback="Invia la richiesta e gli allegati via email a",
        alternative="Puoi anche scriverci a",
        validation="Controlla i campi obbligatori e l’indirizzo email, poi riprova.",
        size="Puoi allegare fino a 20 file per un totale massimo di 10 MB.",
        file="Scegli un file non vuoto con un nome breve e in uno dei formati indicati.",
        challenge="La verifica antispam non è riuscita. Consenti Cloudflare Turnstile nel browser e riprova.",
        rate="Troppi tentativi. Attendi qualche minuto e riprova.",
        delivery="Non è stato possibile inviare la richiesta. I tuoi dati sono ancora nel modulo. Riprova.",
        unavailable="Non possiamo confermare la consegna. Controlla la connessione e riprova con gli stessi dati.",
        conflict="Non possiamo verificare lo stato della richiesta. Contattaci via email.",
        old="Il modulo di preventivo è fornito da Tally.",
        notice="Cloudflare Workers elabora la richiesta e gli allegati. Cloudflare Turnstile analizza i dati del browser e della rete per prevenire lo spam. Resend ci recapita la richiesta via email e invia una conferma al tuo indirizzo email.",
        addendum="Informativa integrativa sulla privacy di Cloudflare Turnstile",
    ),
    "de": dict(
        title="Ihre Anfrage", required="Pflichtfeld", first="Vorname", last="Nachname",
        email="E-Mail", phone="Telefon", company="Unternehmen", product="Produkt oder Anwendung",
        example="Walze, Sleeve, Dichtung…", details="Was benötigen Sie?",
        hint="Bitte nennen Sie uns, soweit bekannt, Maße, Material, Stückzahl und gewünschten Liefertermin.",
        files="Zeichnungen oder Fotos", choose="Dateien auswählen oder hier ablegen", limit="Insgesamt bis zu 10 MB",
        remove="Entfernen", oversize="Die Dateien sind zusammen größer als 10 MB. Bitte entfernen Sie eine Datei.",
        too_many="Sie können bis zu 20 Dateien anhängen. Bitte entfernen Sie überzählige Dateien.",
        missing="Bitte füllen Sie dieses Feld aus.", invalid="Bitte geben Sie eine gültige E-Mail-Adresse ein.",
        privacy="Datenschutzerklärung", intro="Nennen Sie uns Einsatzbereich und Stückzahl. Ergänzen Sie nach Möglichkeit eine Zeichnung oder die Maße.",
        send="Anfrage senden", sending="Wird gesendet…", sent="Vielen Dank für Ihre Anfrage.",
        confirmation="Wir haben Ihre Anfrage erhalten und Ihnen eine Bestätigung per E-Mail geschickt. Wir prüfen Ihre Angaben und melden uns bei Ihnen.",
        pending="Ihre Anfrage ist bei uns eingegangen. Ob die Bestätigungs-E-Mail versendet wurde, konnten wir nicht feststellen. Bewahren Sie die Referenznummer auf. Sie müssen die Anfrage nicht erneut senden.",
        reference="Ihre Referenznummer", another="Weitere Anfrage senden",
        fallback="Bitte senden Sie Ihre Anfrage und Anhänge per E-Mail an",
        alternative="Sie erreichen uns auch per E-Mail unter",
        validation="Bitte prüfen Sie die Pflichtfelder und Ihre E-Mail-Adresse und versuchen Sie es erneut.",
        size="Sie können bis zu 20 Dateien mit insgesamt höchstens 10 MB anhängen.",
        file="Wählen Sie eine nicht leere Datei mit kurzem Namen in einem der angegebenen Formate.",
        challenge="Die Spamprüfung ist fehlgeschlagen. Bitte erlauben Sie Cloudflare Turnstile im Browser und versuchen Sie es erneut.",
        rate="Zu viele Versuche. Bitte warten Sie einige Minuten und versuchen Sie es erneut.",
        delivery="Ihre Anfrage konnte nicht gesendet werden. Ihre Angaben stehen noch im Formular. Bitte versuchen Sie es erneut.",
        unavailable="Wir konnten die Zustellung nicht bestätigen. Bitte prüfen Sie Ihre Verbindung und versuchen Sie es mit denselben Angaben erneut.",
        conflict="Wir können den Status Ihrer Anfrage nicht prüfen. Bitte kontaktieren Sie uns per E-Mail.",
        old="Unser Anfrageformular wird von Tally bereitgestellt.",
        notice="Cloudflare Workers verarbeitet Ihre Anfrage und Anhänge. Cloudflare Turnstile prüft Browser- und Netzwerkdaten zum Schutz vor Spam. Resend übermittelt uns Ihre Anfrage per E-Mail und sendet eine Bestätigung an Ihre E-Mail-Adresse.",
        addendum="Datenschutznachtrag zu Cloudflare Turnstile",
    ),
    "sr": dict(
        title="Ваш упит",
        required="Обавезно поље",
        first="Име",
        last="Презиме",
        email="Е-пошта",
        phone="Телефон",
        company="Предузеће",
        product="Производ или намена",
        example="Ваљак, навлака, заптивка…",
        details="Шта вам је потребно?",
        hint="Наведите димензије, материјал, количину и жељени рок испоруке ако су вам познати.",
        files="Нацрти или фотографије",
        choose="Изаберите датотеке или их превуците овде",
        limit="Укупно до 10 MB",
        remove="Уклони",
        oversize="Укупна величина датотека прелази 10 MB. За наставак уклоните неку од датотека.",
        too_many="Можете приложити највише 20 датотека. За наставак уклоните вишак датотека.",
        missing="Попуните ово поље.",
        invalid="Унесите исправну адресу е-поште.",
        privacy="Политика приватности",
        intro="Наведите намену и количину. Ако имате цртеж или мере, приложите их уз упит.",
        send="Пошаљи упит",
        sending="Слање…",
        sent="Хвала на упиту.",
        confirmation="Примили смо ваш упит и послали вам потврду е-поштом. Прегледаћемо податке и јавити вам се.",
        pending="Примили смо ваш упит. Потврда можда неће стићи е-поштом. Сачувајте број упита. Нема потребе за поновним слањем.",
        reference="Број упита",
        another="Пошаљи нови упит",
        fallback="Упит и прилоге пошаљите на адресу е-поште",
        alternative="Можете нам писати и на адресу",
        validation="Проверите обавезна поља и адресу е-поште па покушајте поново.",
        size="Можете приложити највише 20 датотека укупне величине до 10 MB.",
        file="Изаберите датотеку која није празна, има кратак назив и у једном је од наведених формата.",
        challenge="Провера нежељених порука није успела. Омогућите Cloudflare Turnstile у прегледачу па покушајте поново.",
        rate="Превише покушаја. Сачекајте неколико минута па покушајте поново.",
        delivery="Слање упита није успело. Ваши подаци су још у обрасцу. Покушајте поново.",
        unavailable="Не можемо потврдити доставу. Проверите интернет везу па покушајте поново са истим подацима.",
        conflict="Не можемо проверити статус упита. Јавите нам се е-поштом.",
        old="Образац за понуду пружа Tally.",
        notice="Услуга Cloudflare Workers обрађује ваш упит и прилоге. Cloudflare Turnstile проверава податке о прегледачу и мрежи ради заштите од нежељених порука. Услуга Resend доставља нам упит е-поштом, а вама шаље потврду пријема.",
        addendum="Додатак правилима приватности за Cloudflare Turnstile",
    ),
}


INBOX_NOTICE = {
    "en": "We store enquiry details and contact information in a private Cloudflare database for follow-up. We do not copy attachments to this board.",
    "hr": "Podatke iz upita i kontaktne podatke čuvamo u privatnoj bazi na Cloudflareu kako bismo pratili vaš upit. Privitke ne kopiramo na ploču s upitima.",
    "it": "Conserviamo i dati della richiesta e i recapiti in un database privato su Cloudflare per dare seguito alla richiesta. Gli allegati non vengono copiati nella bacheca.",
    "de": "Für die Bearbeitung speichern wir Anfrage- und Kontaktdaten in einer privaten Datenbank bei Cloudflare. Anhänge werden nicht in die Anfrageübersicht kopiert.",
    "fr": "Nous conservons les détails de votre demande et vos coordonnées dans une base de données privée chez Cloudflare pour en assurer le suivi. Les pièces jointes ne sont pas copiées dans le tableau de suivi.",
    "es": "Guardamos los datos de contacto y de la consulta en una base de datos privada en Cloudflare para su seguimiento. No copiamos los archivos adjuntos al tablero.",
    "pl": "Dane kontaktowe i treść zapytania przechowujemy w prywatnej bazie danych w Cloudflare w celu obsługi zgłoszenia. Nie kopiujemy załączników na tablicę zapytań.",
    "zh": "我们将询价内容和联系方式保存在 Cloudflare 的私有数据库中，以便跟进。我们不会将附件复制到询价看板。详情请参阅",
    "sr": "Податке о упиту и контакту чувамо у приватној бази на платформи Cloudflare ради праћења упита. Прилоге не копирамо на таблу са упитима.",
}


# Keep the dedicated section linked from the portal and public form separate
# from ordinary commercial correspondence and accounting retention.
EYE_NOTICE = {
    "en": (
        "Safety glasses and prescriptions",
        "You can request a group estimate without identifying anyone. If you add a wearer on our website or in the customer portal, Roller Technic d.o.o. processes their name and any prescription values, notes or PDF with their explicit consent to prepare the quote and fulfil the order if accepted. Before submitting for someone else, show them this notice and obtain their authorisation and explicit consent for each selected use.",
        "We store these details separately and encrypted on Cloudflare. Only the portal administrator can access them in the portal. They are excluded from email notifications. Use only the dedicated fields for prescriptions.",
        [
            "If the quote is not accepted, we automatically delete the details 90 days after submission.",
            "For an accepted order we keep them until delivery, with a review every 90 days. We delete them on recording delivery unless a separate option below applies.",
            "With separate explicit consent and only where needed, we may keep them for adjustments or complaints for up to 12 months from delivery.",
            "With separate explicit consent we may keep and use them for repeat orders for up to 24 months from delivery.",
        ],
        "Each extension is voluntary and applies only if the administrator records the corresponding need. Refusing either has no effect on the quote or order. If both apply, the periods run concurrently and each use ends at its own deadline. We automatically delete the details when the last applicable period ends. Details submitted under the former 30-day notice keep their original deadline.",
        "To withdraw any consent or request earlier deletion, email {email}. Withdrawal does not affect the lawfulness of earlier processing. The ordinary enquiry and order records remain subject to the separate rules above.",
    ),
    "hr": (
        "Zaštitne naočale i podaci o dioptriji",
        "Za okvirnu skupnu ponudu nisu potrebna imena. Ako na stranici ili u portalu za kupce dodate korisnika naočala, Roller Technic d.o.o. uz njegovu izričitu privolu obrađuje ime i prezime te eventualne podatke o dioptriji, napomene ili PDF nalaz radi izrade ponude i izvršenja narudžbe ako je ponuda prihvaćena. Prije slanja tuđih podataka pokažite osobi ovu obavijest i zatražite njezino ovlaštenje i izričitu privolu za svaku odabranu svrhu.",
        "Podatke čuvamo odvojeno i šifrirano na Cloudflareu. U portalu im može pristupiti samo administrator. Ne uključujemo ih u obavijesti e-poštom. Nalaze šaljite isključivo u za to predviđenim poljima.",
        [
            "Ako ponuda nije prihvaćena, podatke automatski brišemo 90 dana nakon slanja upita.",
            "Za prihvaćene narudžbe podatke čuvamo do isporuke i svakih 90 dana provjeravamo jesu li još potrebni. Brišemo ih pri evidentiranju isporuke ako se ne primjenjuje jedna od dodatnih mogućnosti u nastavku.",
            "Uz zasebnu izričitu privolu i samo prema potrebi podatke možemo čuvati za prilagodbe ili reklamacije do 12 mjeseci od isporuke.",
            "Uz zasebnu izričitu privolu podatke možemo čuvati i koristiti za ponovne narudžbe do 24 mjeseca od isporuke.",
        ],
        "Obje su dodatne privole dobrovoljne. Odbijanje ne utječe na ponudu ni narudžbu. Rok produljujemo samo ako administrator evidentira odgovarajuću potrebu. Ako se primjenjuju oba roka, teku istodobno i svaka uporaba prestaje istekom svojeg roka. Podatke automatski brišemo kad istekne posljednji primjenjivi rok. Za podatke poslane prema prethodnoj obavijesti ostaje izvorni rok od 30 dana.",
        "Za povlačenje bilo koje privole ili ranije brisanje pišite na {email}. Povlačenje ne utječe na zakonitost prethodne obrade. Za poslovne podatke o upitu i narudžbi vrijede zasebna pravila navedena iznad.",
    ),
    "it": (
        "Occhiali di protezione e prescrizioni",
        "Puoi chiedere un preventivo di gruppo senza indicare nomi. Se aggiungi una persona sul sito o nel portale clienti, Roller Technic d.o.o. tratta, con il suo consenso esplicito, nome e cognome ed eventuali dati della prescrizione, note o PDF per preparare il preventivo ed eseguire l’ordine se accettato. Prima di inviare dati altrui, mostra questa informativa alla persona e ottieni la sua autorizzazione e il suo consenso esplicito per ogni uso selezionato.",
        "Conserviamo i dati separatamente e in forma cifrata su Cloudflare. Nel portale vi accede solo l’amministratore. Le notifiche e-mail non contengono questi dati. Per le prescrizioni usa soltanto i campi dedicati.",
        [
            "Se il preventivo non viene accettato, cancelliamo automaticamente i dati 90 giorni dopo l’invio della richiesta.",
            "Per gli ordini accettati conserviamo i dati fino alla consegna e ne verifichiamo la necessità ogni 90 giorni. Li cancelliamo quando registriamo la consegna, salvo le opzioni seguenti.",
            "Con un consenso esplicito separato e solo se necessario, possiamo conservarli per regolazioni o reclami fino a 12 mesi dalla consegna.",
            "Con un consenso esplicito separato, possiamo conservarli e usarli per riordini fino a 24 mesi dalla consegna.",
        ],
        "Entrambe le opzioni sono facoltative. Rifiutarle non incide sul preventivo o sull’ordine. La proroga si applica solo se l’amministratore registra la relativa necessità. Se valgono entrambe, i termini decorrono insieme e ogni uso cessa alla propria scadenza. Cancelliamo automaticamente i dati all’ultima scadenza applicabile. Per i dati inviati con la precedente informativa resta il termine originario di 30 giorni.",
        "Per revocare qualsiasi consenso o chiedere la cancellazione anticipata, scrivi a {email}. La revoca non pregiudica la liceità del trattamento precedente. Per i dati commerciali relativi a richieste e ordini valgono le regole separate indicate sopra.",
    ),
    "de": (
        "Schutzbrillen und Korrektionswerte",
        "Ein Gruppenangebot ist ohne Namen möglich. Fügen Sie auf der Website oder im Kundenportal eine Person hinzu, verarbeitet Roller Technic d.o.o. mit deren ausdrücklicher Einwilligung ihren Namen und gegebenenfalls Korrektionswerte, Anmerkungen oder eine PDF-Verordnung für das Angebot und bei Annahme für die Bestellung. Zeigen Sie der Person vorher diesen Hinweis und holen Sie ihre Erlaubnis zur Übermittlung und ihre ausdrückliche Einwilligung für jeden gewählten Zweck ein.",
        "Wir speichern diese Daten getrennt und verschlüsselt bei Cloudflare. Im Portal hat nur der Administrator Zugriff. Die Daten sind nicht in E-Mail-Benachrichtigungen enthalten. Nutzen Sie für Verordnungen nur die vorgesehenen Felder.",
        [
            "Wird das Angebot nicht angenommen, löschen wir die Daten automatisch 90 Tage nach der Anfrage.",
            "Bei angenommenen Aufträgen speichern wir die Daten bis zur Lieferung und prüfen alle 90 Tage, ob sie noch benötigt werden. Mit Erfassung der Lieferung löschen wir sie, sofern keine der folgenden Optionen gilt.",
            "Mit gesonderter ausdrücklicher Einwilligung können wir die Daten bei Bedarf für Anpassungen oder Reklamationen bis zu 12 Monate ab Lieferung speichern.",
            "Mit gesonderter ausdrücklicher Einwilligung können wir sie für Nachbestellungen bis zu 24 Monate ab Lieferung speichern und nutzen.",
        ],
        "Beide Optionen sind freiwillig. Eine Ablehnung hat keinen Einfluss auf Angebot oder Bestellung. Eine Verlängerung setzt voraus, dass der Administrator den jeweiligen Bedarf erfasst. Gelten beide Fristen, laufen sie parallel und jede Nutzung endet mit ihrer eigenen Frist. Nach Ablauf der letzten anwendbaren Frist löschen wir die Daten automatisch. Für Daten, die unter dem früheren Hinweis übermittelt wurden, gilt die ursprüngliche Frist von 30 Tagen.",
        "Für den Widerruf einer Einwilligung oder eine frühere Löschung schreiben Sie an {email}. Der Widerruf berührt die Rechtmäßigkeit der bisherigen Verarbeitung nicht. Für geschäftliche Anfrage- und Bestelldaten gelten die oben genannten gesonderten Regeln.",
    ),
    "zh": (
        "安全眼镜与验光处方",
        "团体估价无需提供姓名。若您在网站或客户门户中添加佩戴者，Roller Technic d.o.o. 将在获得佩戴者明确同意后，使用姓名及所提供的验光数据、备注或 PDF 处方进行报价，并在报价获接受后履行订单。代他人提交前，请先向其出示本声明，取得其授权及对每项所选用途的明确同意。",
        "这些资料在 Cloudflare 上单独加密保存，在门户内仅管理员可以访问。电子邮件通知不含这些资料。请仅使用指定字段提交处方。",
        [
            "若报价未被接受，我们会在询价提交 90 天后自动删除资料。",
            "若报价获接受，我们会将资料保留至交付，并每 90 天核查一次是否仍需保留。登记交付时即删除资料，除非适用下列选项。",
            "经另行明确同意，在调整眼镜或处理投诉确有需要时，我们可将资料保留至交付后最多 12 个月。",
            "经另行明确同意，我们可保留资料用于再次订购，最长期限为交付后 24 个月。",
        ],
        "两项选择均为自愿，拒绝不会影响报价或订单。仅在管理员记录相应用途的实际需求后才会延长保存期限。若两项均适用，期限同时起算，每种用途在各自期限届满时停止。最后一个适用期限届满后，资料将自动删除。依据旧声明提交的资料仍适用原来的 30 天期限。",
        "如需撤回任一同意或申请提前删除，请联系 {email}。撤回不影响此前处理的合法性。一般询价及订单记录适用上文所述的单独规定。",
    ),
    "fr": (
        "Lunettes de protection et ordonnances",
        "Un devis de groupe ne nécessite aucun nom. Si vous ajoutez un porteur sur le site ou le portail client, Roller Technic d.o.o. traite son nom et, le cas échéant, sa correction, ses notes ou son ordonnance PDF avec son consentement explicite pour établir le devis et, s’il est accepté, exécuter la commande. Avant tout envoi pour un tiers, présentez-lui cette notice et obtenez son autorisation et son consentement explicite pour chaque usage choisi.",
        "Nous conservons ces données séparément et sous forme chiffrée chez Cloudflare. Seul l’administrateur y a accès dans le portail. Elles ne figurent pas dans les notifications par e-mail. Utilisez uniquement les champs prévus pour les ordonnances.",
        [
            "Si le devis n’est pas accepté, nous supprimons automatiquement les données 90 jours après l’envoi de la demande.",
            "Pour une commande acceptée, nous les conservons jusqu’à la livraison et vérifions leur nécessité tous les 90 jours. Nous les supprimons à l’enregistrement de la livraison sauf si une des options suivantes s’applique.",
            "Avec un consentement explicite distinct, nous pouvons les conserver si nécessaire pour les ajustements ou réclamations pendant 12 mois au maximum après la livraison.",
            "Avec un consentement explicite distinct, nous pouvons les conserver et les utiliser pour de nouvelles commandes pendant 24 mois au maximum après la livraison.",
        ],
        "Ces deux choix sont facultatifs. Un refus ne change ni le devis ni la commande. Toute prolongation exige que l’administrateur enregistre le besoin correspondant. Les délais courent en parallèle si les deux s’appliquent et chaque usage cesse à sa propre échéance. Les données sont automatiquement supprimées à la dernière échéance applicable. Les données transmises sous l’ancienne notice gardent leur délai initial de 30 jours.",
        "Pour retirer un consentement ou demander un effacement anticipé, écrivez à {email}. Le retrait ne remet pas en cause la licéité du traitement antérieur. Les données commerciales des demandes et commandes relèvent des règles distinctes ci-dessus.",
    ),
    "es": (
        "Gafas de seguridad y graduación",
        "Puede solicitar un presupuesto de grupo sin dar nombres. Si añade a una persona en la web o el portal de clientes, Roller Technic d.o.o. trata su nombre y apellidos y, si se facilitan, su graduación, notas o receta en PDF con su consentimiento explícito para preparar el presupuesto y tramitar el pedido si se acepta. Antes de enviar datos de otra persona, muéstrele este aviso y obtenga su autorización y su consentimiento explícito para cada uso elegido.",
        "Guardamos estos datos por separado y cifrados en Cloudflare. Solo el administrador puede acceder a ellos en el portal. No se incluyen en las notificaciones por correo electrónico. Envíe las recetas solo a través de los campos específicos.",
        [
            "Si no se acepta el presupuesto, eliminamos automáticamente los datos 90 días después de enviar la solicitud.",
            "En pedidos aceptados los conservamos hasta la entrega y revisamos cada 90 días si siguen siendo necesarios. Los eliminamos al registrar la entrega salvo que se aplique alguna de las opciones siguientes.",
            "Con un consentimiento explícito aparte y solo si es necesario, podemos conservarlos para ajustes o reclamaciones hasta 12 meses desde la entrega.",
            "Con un consentimiento explícito aparte, podemos conservarlos y usarlos para repetir pedidos hasta 24 meses desde la entrega.",
        ],
        "Ambas opciones son voluntarias. Rechazarlas no afecta al presupuesto ni al pedido. Solo se amplía el plazo si el administrador registra la necesidad correspondiente. Si se aplican ambos plazos, transcurren en paralelo y cada uso termina al vencer su plazo. Eliminamos automáticamente los datos al vencer el último plazo aplicable. Los datos enviados bajo el aviso anterior mantienen su plazo original de 30 días.",
        "Para retirar cualquier consentimiento o solicitar la eliminación anticipada, escriba a {email}. La retirada no afecta a la licitud del tratamiento previo. Los datos comerciales de las consultas y pedidos se rigen por las reglas específicas anteriores.",
    ),
    "pl": (
        "Okulary ochronne i dane z recepty",
        "Wycena grupowa nie wymaga imion ani nazwisk. Jeśli dodasz użytkownika na stronie lub w portalu klienta, Roller Technic d.o.o. za jego wyraźną zgodą przetwarza imię i nazwisko oraz ewentualne parametry korekcji, uwagi lub receptę w PDF w celu przygotowania oferty i realizacji zamówienia po jej przyjęciu. Przed wysłaniem cudzych danych pokaż tej osobie tę informację i uzyskaj jej upoważnienie oraz wyraźną zgodę na każdy wybrany cel.",
        "Dane przechowujemy oddzielnie i w postaci zaszyfrowanej w Cloudflare. W portalu ma do nich dostęp tylko administrator. Powiadomienia e-mail nie zawierają tych danych. Recepty przesyłaj wyłącznie przez przeznaczone do tego pola.",
        [
            "Jeśli oferta nie zostanie przyjęta, automatycznie usuwamy dane 90 dni po wysłaniu zapytania.",
            "Po przyjęciu oferty przechowujemy dane do dostawy i co 90 dni sprawdzamy, czy są potrzebne. Usuwamy je przy rejestracji dostawy, chyba że ma zastosowanie jedna z poniższych opcji.",
            "Za odrębną wyraźną zgodą możemy w razie potrzeby przechowywać dane do dopasowania okularów lub obsługi reklamacji do 12 miesięcy od dostawy.",
            "Za odrębną wyraźną zgodą możemy przechowywać dane i wykorzystywać je do ponownych zamówień do 24 miesięcy od dostawy.",
        ],
        "Obie zgody są dobrowolne. Odmowa nie wpływa na wycenę ani zamówienie. Przedłużenie okresu wymaga odnotowania odpowiedniej potrzeby przez administratora. Jeśli obowiązują oba terminy, biegną równolegle i każdy cel wygasa z upływem właściwego terminu. Dane usuwamy automatycznie po upływie ostatniego właściwego terminu. Dane przesłane na podstawie poprzedniej informacji zachowują pierwotny termin 30 dni.",
        "Aby wycofać dowolną zgodę lub poprosić o wcześniejsze usunięcie, napisz na {email}. Wycofanie zgody nie wpływa na zgodność z prawem wcześniejszego przetwarzania. Do danych handlowych związanych z zapytaniami i zamówieniami stosujemy odrębne zasady opisane powyżej.",
    ),
    "sr": (
        "Заштитне наочаре и подаци о диоптрији",
        "За оквирну групну понуду нису потребна имена. Ако на сајту или порталу за купце додате корисника наочара, Roller Technic d.o.o. уз његов изричит пристанак обрађује име и презиме и евентуалне податке о диоптрији, напомене или PDF налаз ради израде понуде и извршења наруџбине ако је понуда прихваћена. Пре слања туђих података покажите тој особи ово обавештење и затражите њено овлашћење и изричит пристанак за сваку изабрану сврху.",
        "Податке чувамо одвојено и шифровано на платформи Cloudflare. У порталу им може приступити само администратор. Не укључујемо их у обавештења е-поштом. Налазе шаљите искључиво путем предвиђених поља.",
        [
            "Ако понуда није прихваћена, податке аутоматски бришемо 90 дана након слања упита.",
            "За прихваћене наруџбине податке чувамо до испоруке и сваких 90 дана проверавамо да ли су и даље потребни. Бришемо их при евидентирању испоруке осим ако се не примењује нека од следећих могућности.",
            "Уз посебан изричит пристанак и само по потреби можемо их чувати за подешавања или рекламације до 12 месеци од испоруке.",
            "Уз посебан изричит пристанак можемо их чувати и користити за поновљене наруџбине до 24 месеца од испоруке.",
        ],
        "Оба додатна пристанка су добровољна. Одбијање не утиче на понуду ни наруџбину. Рок продужавамо само ако администратор забележи одговарајућу потребу. Ако важе оба рока, теку истовремено и свака употреба престаје истеком свог рока. Податке аутоматски бришемо кад истекне последњи применљиви рок. За податке послате према претходном обавештењу остаје првобитни рок од 30 дана.",
        "За повлачење било ког пристанка или раније брисање пишите на {email}. Повлачење не утиче на законитост претходне обраде. За пословне податке о упитима и наруџбинама важе засебна правила наведена изнад.",
    ),
}


def eyewear_notice(doc, lang, anchor):
    title, purpose, storage, periods, options, rights = EYE_NOTICE[lang]
    heading = doc.new_tag("h2", id="eyewear", style="scroll-margin-top:110px")
    heading.string = title
    paragraphs = []
    for value in (purpose, storage, options):
        para = doc.new_tag("p")
        para.string = value
        paragraphs.append(para)
    schedule = doc.new_tag("ul")
    for period in periods:
        item = doc.new_tag("li")
        item.string = period
        schedule.append(item)
    withdrawal = doc.new_tag("p")
    before, after = rights.split("{email}")
    email = doc.new_tag("a", href="mailto:info@rollertechnic.hr")
    email.string = "info@rollertechnic.hr"
    withdrawal.extend([before, email, after])
    anchor.insert_after(heading, *paragraphs[:2], schedule, paragraphs[2], withdrawal)


def notice(doc, lang):
    copy = COPY[lang]
    sentence = doc.find(string=lambda s: s and copy["old"] in s)
    if sentence is None:
        raise ValueError("Check the quote form privacy notice for " + lang)
    before, after = sentence.split(copy["old"], 1)
    stop = "。" if lang == "zh" else "."
    if ENDPOINT:
        link = doc.new_tag("a", href=ADDENDUM, rel="noreferrer")
        link.string = copy["addendum"]
        paragraph = sentence.find_parent("p")
        sentence.replace_with(before + copy["notice"] + " " + INBOX_NOTICE[lang] + " ", link, stop + after)
        eyewear_notice(doc, lang, paragraph)
    else:
        sentence.replace_with(before + after.lstrip())
    date = doc.select_one(".text-size-medium-4")
    date.string = date.get_text().replace("16", "28", 1)


def contact_sidebar(doc):
    """Reuse the translated export's contact links, icons and office address."""
    panel = doc.select_one('.contact11_content-right')
    panel.name = 'aside'
    email, phone, office = panel.select('.contact11_item')

    def section(item, label):
        icon = item.select_one('svg').extract()
        icon['aria-hidden'] = 'true'
        icon['focusable'] = 'false'
        item.clear()
        wrapper = doc.new_tag('span', attrs={'class': 'contact11_icon-wrapper'})
        wrapper.append(icon)
        item.append(wrapper)
        details = doc.new_tag('div', attrs={'class': 'rt-contact-body'})
        title = doc.new_tag('h2')
        title.string = label.rstrip(' ：:–')
        details.append(title)
        item.append(details)
        return details

    mail = email.select_one('a[href^="mailto:"]').extract()
    section(email, email.h3.get_text(strip=True)).append(mail)

    numbers = []
    for link in phone.select('a[href^="tel:"]'):
        country = link.parent.find(string=True, recursive=False).strip().rstrip(' ：:–')
        numbers.append((country, link.extract()))
    telephone = section(phone, phone.h3.get_text(strip=True))
    rows = doc.new_tag('div', attrs={'class': 'rt-contact-numbers'})
    for country, link in numbers:
        label = doc.new_tag('span')
        label.string = country
        rows.extend([label, link])
    telephone.append(rows)

    address = office.strong.parent
    label = office.strong.extract().get_text(strip=True)
    street, city = address.get_text(strip=True).split(', ', 1)
    location = section(office, label)
    lines = doc.new_tag('address')
    lines.extend([street, doc.new_tag('br'), city])
    location.append(lines)


def render(doc, lang, destination, privacy, version):
    copy = {k: escape(v) for k, v in COPY[lang].items()}
    star = '<span class="rt-star" aria-hidden="true">*</span>'
    mail = '<a href="mailto:info@rollertechnic.hr">info@rollertechnic.hr</a>'
    messages = escape(json.dumps({
        k: COPY[lang][k] for k in (
            "validation", "size", "file", "challenge", "rate", "delivery", "unavailable", "conflict"
        )
    }, ensure_ascii=False))

    def field(key, autocomplete, kind="text", required=False):
        label = copy[key]
        hint = f' placeholder="{copy["example"]}"' if key == "product" else ""
        wide = ' rt-wide' if key in ('product', 'email') else ''
        return f"""<div class="rt-field{wide}">
          <label for="q-{key}">{label}{' ' + star if required else ''}</label>
          <input type="{kind}" id="q-{key}" autocomplete="{autocomplete}"
                 maxlength="250"{hint}{' required' if required else ''}>
        </div>"""

    given = field('first', 'given-name', required=True)
    family = field('last', 'family-name', required=True)
    name_fields = family + given if lang == 'zh' else given + family
    stop = '。' if lang == 'zh' else '.'

    # Only the JS handler constructs a named payload. Without JS or a configured
    # service, show the contact email instead of posting customer data anywhere.
    block = f"""
    <div class="rt-quote">
      <div class="quote-brief" id="q-fallback">
        <h2>{copy['title']}</h2>
        <p>{copy['fallback']} {mail}{stop}</p>
      </div>
      <section class="rt-receipt quote-brief" id="sent" tabindex="-1" aria-labelledby="q-success" hidden>
        <h2 id="q-success">{copy['sent']}</h2>
        <p id="q-confirmed">{copy['confirmation']}</p>
        <p id="q-pending" hidden>{copy['pending']}</p>
        <p id="q-reference" hidden>{copy['reference']} <strong></strong></p>
        <button type="button" class="rt-send" id="q-another">{copy['another']}</button>
      </section>
      <form class="quote-brief" id="rt-enquiry" method="post" hidden
            enctype="multipart/form-data" accept-charset="UTF-8" aria-labelledby="q-title"
            data-endpoint="{escape(ENDPOINT)}" data-sitekey="{escape(SITEKEY)}"
            data-messages="{messages}" data-sending="{copy['sending']}"
            data-file-limit="{copy['too_many']}" data-over-limit="{copy['oversize']}" data-remove="{copy['remove']}"
            data-missing="{copy['missing']}" data-invalid-email="{copy['invalid']}">
        <input type="text" id="q-honey" name="_honey" hidden tabindex="-1" autocomplete="off" aria-hidden="true" style="display:none">
        <div class="rt-form-heading">
          <h2 id="q-title">{copy['title']}</h2>
          <span class="rt-required">{star} {copy['required']}</span>
        </div>
        <div class="rt-fields">
          {field('product', 'off')}
          <div class="rt-field rt-wide">
            <label for="q-message">{copy['details']} {star}</label>
            <textarea id="q-message" maxlength="10000" rows="4" placeholder="{copy['hint']}" required></textarea>
          </div>
          <div class="rt-field rt-wide">
            <span class="rt-label" id="q-file-label">{copy['files']}</span>
            <label class="rt-drop" for="rt-files">
              <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
                <path d="M12 15V3m-5 5 5-5 5 5M4 14v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/>
              </svg>
              <span><strong id="q-choose">{copy['choose']}</strong><small id="q-limit">{copy['limit']}</small></span>
              <input type="file" id="rt-files" multiple accept="{ACCEPT}" aria-labelledby="q-file-label q-choose" aria-describedby="q-limit q-upload-error q-formats">
            </label>
            <ul class="rt-files" aria-labelledby="q-file-label"></ul>
            <span class="rt-file-state" role="status"></span>
            <small id="q-formats" hidden>{ACCEPT.replace(".", "").replace(",", " · ").upper()}</small>
            <span class="rt-file-error" id="q-upload-error" role="alert"></span>
          </div>
          {name_fields}
          {field('email', 'email', 'email', True)}
          {field('phone', 'tel', 'tel')}
          {field('company', 'organization')}
        </div>
        <div id="q-turnstile"></div>
        <div id="q-error" role="alert" tabindex="-1" hidden>
          <strong></strong> {copy['alternative']} {mail}{stop}
        </div>
        <div class="rt-submit-row">
          <div class="rt-notice"><a href="{escape(privacy)}">{copy['privacy']}</a></div>
          <button class="rt-send" type="submit" disabled><span role="status">{copy['send']}</span>
            <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h16m-6-6 6 6-6 6"/></svg>
          </button>
        </div>
      </form>
    </div>"""
    embed = doc.select_one('.contact11_content iframe[data-tally-src]')
    if not embed or not embed.parent.select_one('.quote-brief'):
        raise ValueError("Check the quote form embed before publishing")
    embed.parent.replace_with(BeautifulSoup(block, "html.parser").div)
    doc.select_one(".section_contact11 .cleanup-lead").string = COPY[lang]["intro"]
    contact_sidebar(doc)
    doc.head.append(doc.new_tag("meta",attrs={"name":"referrer","content":"strict-origin-when-cross-origin"}))
    doc.head.append(doc.new_tag("link", rel="stylesheet", href="/css/quotes.css?v=" + version("quotes.css")))
    if ENDPOINT:
        import bladeconfig
        doc.select_one('#q-product')['data-blades'] = bladeconfig.payload(lang)
        doc.head.append(doc.new_tag("link", rel="stylesheet", href="/css/bladeconfig.css?v=" + version("bladeconfig.css")))
        doc.head.append(doc.new_tag("script", src="/js/bladeconfig.js?v=" + version("bladeconfig.js"), attrs={"defer":"", "data-cfasync":"false"}))
        doc.head.append(doc.new_tag("link", rel="stylesheet", href="/css/eye-form.css?v=" + version("eye-form.css")))
        doc.head.append(doc.new_tag("script", src="/js/eye-form.js?v=" + version("eye-form.js"), attrs={"defer":"", "data-cfasync":"false"}))
        doc.head.append(doc.new_tag("script", src="/js/quotes.js?v=" + version("quotes.js"), attrs={"defer":"", "data-cfasync":"false"}))
    assert not doc.select('iframe[data-tally-src]') and 'tally.so/' not in str(doc)


def publish_logo():
    # Email clients need a raster image. This is the original logo-new-colors.svg at 720px.
    Path("images/rt-mail-logo.png").write_bytes(base64.b64decode("""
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
"""))
