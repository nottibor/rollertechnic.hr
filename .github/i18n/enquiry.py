"""Localized Roller Technic quote forms, processed by FormSubmit with reCAPTCHA."""
from html import escape
from bs4 import BeautifulSoup

# Fields, client receipt and on-site confirmation always use the same language.
COPY = {
    "en": dict(
        title="Your enquiry", required="Required", first="First name", last="Last name",
        email="Email", phone="Phone", company="Company", product="Product or application",
        example="Roller, sleeve, seal…", details="What do you need?",
        hint="Include dimensions, material, quantity and your preferred delivery date, if known.",
        files="Drawings or photos", choose="Choose files or drop them here", limit="10 MB total",
        remove="Remove", oversize="Your files exceed 10 MB. Remove a file to continue.",
        too_many="You can attach up to 20 files. Remove a file to continue.",
        missing="Please complete this field.", invalid="Enter a valid email address.",
        privacy="Privacy policy", via="FormSubmit delivers your enquiry. Google reCAPTCHA checks for spam.",
        send="Send enquiry", subject="Roller Technic • Quote request",
        receipt="Thank you for contacting Roller Technic. We’ve received your enquiry and will review your requirements. If you’d like to add a drawing or any other details, please email us at info@rollertechnic.hr. — The Roller Technic team",
        sent="Thank you for your enquiry.",
        confirmation="Your enquiry has been sent. We’ll review the details and get back to you by email. If your confirmation is missing, please check your spam folder.",
        another="Send another enquiry",
        old="Our quote form is provided by Tally.",
        notice="FormSubmit processes your enquiry and attachments to deliver them to us and sends you a confirmation email. It retains form entries for 30 days. Google reCAPTCHA is used to help prevent spam.",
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
        privacy="Pravila privatnosti", via="FormSubmit nam prosljeđuje vaš upit. Google reCAPTCHA pomaže spriječiti neželjene poruke.",
        send="Pošalji upit", subject="Roller Technic • Upit za ponudu",
        receipt="Hvala što ste se obratili tvrtki Roller Technic. Zaprimili smo vaš upit. Pregledat ćemo podatke i javiti vam se e-poštom. Dodatne nacrte ili informacije možete poslati na info@rollertechnic.hr. Lijep pozdrav, tim Roller Technic",
        sent="Hvala na upitu.",
        confirmation="Vaš je upit poslan. Pregledat ćemo podatke i javiti vam se e-poštom. Ako ne vidite potvrdu primitka, provjerite mapu s neželjenom poštom.",
        another="Pošalji novi upit",
        old="Obrazac za ponudu pruža Tally.",
        notice="FormSubmit obrađuje vaš upit i priloge kako bi nam ih dostavio, a vama šalje potvrdu e-poštom. Podatke iz obrasca čuva 30 dana. Za zaštitu od neželjenih poruka koristi se Google reCAPTCHA.",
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
        privacy="Informativa sulla privacy", via="FormSubmit ci inoltra la tua richiesta. Google reCAPTCHA protegge dallo spam.",
        send="Invia richiesta", subject="Roller Technic • Richiesta di preventivo",
        receipt="Grazie per la tua richiesta. L’abbiamo ricevuta e ti risponderemo via email dopo aver esaminato i dettagli. Puoi inviare altri disegni o informazioni a info@rollertechnic.hr. Un cordiale saluto dal team Roller Technic",
        sent="Grazie per la tua richiesta.",
        confirmation="La tua richiesta è stata inviata. Esamineremo i dettagli e ti risponderemo via email. Se non trovi la conferma, controlla la cartella spam.",
        another="Invia un’altra richiesta",
        old="Il modulo di preventivo è fornito da Tally.",
        notice="FormSubmit elabora la richiesta e gli allegati per inoltrarceli e ti invia un’email di conferma. Conserva i dati del modulo per 30 giorni. Per prevenire lo spam viene utilizzato Google reCAPTCHA.",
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
        privacy="Datenschutzerklärung", via="FormSubmit übermittelt Ihre Anfrage. Google reCAPTCHA schützt vor Spam.",
        send="Anfrage senden", subject="Roller Technic • Angebotsanfrage",
        receipt="Vielen Dank für Ihre Anfrage. Wir haben sie erhalten und melden uns nach Prüfung Ihrer Angaben per E-Mail. Weitere Zeichnungen oder Details senden Sie bitte an info@rollertechnic.hr. Freundliche Grüße, Ihr Team von Roller Technic",
        sent="Vielen Dank für Ihre Anfrage.",
        confirmation="Ihre Anfrage wurde gesendet. Wir prüfen Ihre Angaben und melden uns per E-Mail bei Ihnen. Falls Sie die Bestätigung nicht finden, prüfen Sie bitte Ihren Spam-Ordner.",
        another="Weitere Anfrage senden",
        old="Unser Anfrageformular wird von Tally bereitgestellt.",
        notice="FormSubmit verarbeitet Ihre Anfrage und Anhänge zur Weiterleitung an uns und sendet Ihnen eine Bestätigung per E-Mail. Die Formulardaten werden 30 Tage lang gespeichert. Zum Schutz vor Spam wird Google reCAPTCHA eingesetzt.",
    ),
}


def notice(doc, lang):
    copy = COPY[lang]
    sentence = doc.find(string=lambda s: s and copy["old"] in s)
    if sentence is None:
        raise ValueError("Check the quote form privacy notice for " + lang)
    sentence.replace_with(sentence.replace(copy["old"], copy["notice"]))
    date = doc.select_one(".text-size-medium-4")
    date.string = date.get_text().replace("16", "25", 1)


def render(doc, lang, destination, privacy, version):
    copy = {k: escape(v) for k, v in COPY[lang].items()}
    star = '<span class="rt-star" aria-hidden="true">*</span>'
    def field(key, autocomplete, kind="text", required=False):
        label = copy[key]
        name = "email" if kind == "email" else label
        hint = f' placeholder="{copy["example"]}"' if key == "product" else ""
        return f"""<div class="rt-field">
          <label for="q-{key}">{label}{' ' + star if required else ''}</label>
          <input type="{kind}" id="q-{key}" name="{name}" autocomplete="{autocomplete}"
                 maxlength="250"{hint}{' required' if required else ''}>
        </div>"""

    # No AJAX and no _captcha override. FormSubmit requires the regular POST for receipts.
    # Keep a single native file control usable without JavaScript.
    block = f"""
    <div class="rt-quote">
      <section class="rt-receipt quote-brief" id="sent" tabindex="-1" aria-labelledby="q-success">
        <h2 id="q-success">{copy['sent']}</h2>
        <p>{copy['confirmation']}</p>
        <a class="rt-send" href="{escape(destination)}">{copy['another']}</a>
      </section>
      <form class="quote-brief" id="rt-enquiry" method="post" action="https://formsubmit.co/info@rollertechnic.hr"
            enctype="multipart/form-data" accept-charset="UTF-8" aria-labelledby="q-title"
            data-file-limit="{copy['too_many']}" data-over-limit="{copy['oversize']}" data-remove="{copy['remove']}"
            data-missing="{copy['missing']}" data-invalid-email="{copy['invalid']}">
        <input type="hidden" name="_subject" value="{copy['subject']}">
        <input type="hidden" name="_autoresponse" value="{copy['receipt']}">
        <input type="hidden" name="_next" value="{escape(destination)}#sent">
        <input type="text" name="_honey" hidden tabindex="-1" autocomplete="off" aria-hidden="true" style="display:none">
        <div class="rt-form-heading">
          <h2 id="q-title">{copy['title']}</h2>
          <span class="rt-required">{star} {copy['required']}</span>
        </div>
        <div class="rt-fields">
          {field('first', 'given-name', required=True)}
          {field('last', 'family-name', required=True)}
          {field('email', 'email', 'email', True)}
          {field('phone', 'tel', 'tel')}
          {field('company', 'organization')}
          {field('product', 'off')}
          <div class="rt-field rt-wide">
            <label for="q-message">{copy['details']} {star}</label>
            <textarea id="q-message" name="{copy['details']}" rows="4" placeholder="{copy['hint']}" required></textarea>
          </div>
          <div class="rt-field rt-wide">
            <span class="rt-label" id="q-file-label">{copy['files']}</span>
            <label class="rt-drop" for="rt-files">
              <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
                <path d="M12 15V3m-5 5 5-5 5 5M4 14v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/>
              </svg>
              <span><strong id="q-choose">{copy['choose']}</strong><small id="q-limit">{copy['limit']}</small></span>
              <input type="file" id="rt-files" name="attachment" aria-labelledby="q-file-label q-choose" aria-describedby="q-limit q-upload-error">
            </label>
            <ul class="rt-files" aria-labelledby="q-file-label"></ul>
            <span class="rt-file-state" role="status"></span>
            <span class="rt-file-error" id="q-upload-error" role="alert"></span>
          </div>
        </div>
        <div class="rt-notice">{copy['via']} <a href="{escape(privacy)}">{copy['privacy']}</a></div>
        <button class="rt-send" type="submit">{copy['send']}
          <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h16m-6-6 6 6-6 6"/></svg>
        </button>
      </form>
    </div>"""
    embed = doc.select_one('.contact11_content iframe[data-tally-src]')
    if not embed or not embed.parent.select_one('.quote-brief'):
        raise ValueError("Check the quote form embed before publishing")
    embed.parent.replace_with(BeautifulSoup(block, "html.parser").div)
    doc.head.append(doc.new_tag("meta",attrs={"name":"referrer","content":"strict-origin-when-cross-origin"}))
    doc.head.append(doc.new_tag("link", rel="stylesheet", href="/css/enquiry.css?v=" + version("enquiry.css")))
    doc.head.append(doc.new_tag("script", src="/js/enquiry.js?v=" + version("enquiry.js"), attrs={"defer":"", "data-cfasync":"false"}))
    fallback = doc.new_tag("noscript")
    style = doc.new_tag("style")
    style.string = ".rt-drop {flex-wrap:wrap}.rt-drop input#rt-files{position:static;opacity:1;height:auto}"
    fallback.append(style)
    doc.head.append(fallback)
    assert not doc.select('iframe[data-tally-src]') and 'tally.so/' not in str(doc)
