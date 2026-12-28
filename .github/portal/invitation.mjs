// An invitation points to the portal only. Login codes are issued separately at sign-in.
const portal = 'https://portal.rollertechnic.hr/';
const logo = 'https://rollertechnic.hr/images/rt-mail-logo.png';
const office = 'info@rollertechnic.hr';
const copy = {
  zh: {
    "subject": "诚邀您使用 My Roller Technic",
    "preview": "使用邮箱和一次性验证码即可登录，无需密码。",
    "welcome": "欢迎使用",
    "intro": "诚邀您查看产品档案、维保记录和证书。所属公司为",
    "first": "打开门户，输入以下邮箱地址。",
    "second": "每次登录时，我们都会向您的邮箱发送一次性验证码。请在门户中输入验证码，无需密码。",
    "action": "打开门户",
    "advice": "请勿向他人透露验证码。如果此邀请出乎您的意料，请回复此邮件告知我们。",
    "country": "克罗地亚"
  },
  fr: {
    "subject": "Votre invitation à My Roller Technic",
    "preview": "Connectez-vous avec votre adresse e-mail et un code à usage unique. Aucun mot de passe n’est nécessaire.",
    "welcome": "Bienvenue sur",
    "intro": "Nous vous invitons à consulter les passeports produits, l’historique des interventions et les certificats de l’entreprise",
    "first": "Ouvrez le portail et saisissez cette adresse e-mail.",
    "second": "À chaque connexion, nous vous enverrons un code à usage unique par e-mail. Saisissez-le dans le portail. Aucun mot de passe n’est nécessaire.",
    "action": "Ouvrir le portail",
    "advice": "Ne communiquez jamais votre code. Si vous n’attendiez pas cette invitation, prévenez-nous en répondant à cet e-mail.",
    "country": "Croatie"
  },
  es: {
    "subject": "Su invitación a My Roller Technic",
    "preview": "Acceda con su correo electrónico y un código de un solo uso. No necesita contraseña.",
    "welcome": "Le damos la bienvenida a",
    "intro": "Le invitamos a consultar los pasaportes de productos, el historial de mantenimiento y los certificados de la empresa",
    "first": "Abra el portal e introduzca esta dirección de correo electrónico.",
    "second": "Cada vez que inicie sesión, recibirá un código de un solo uso por correo electrónico. Introdúzcalo en el portal. No necesita contraseña.",
    "action": "Abrir portal",
    "advice": "No comparta nunca su código. Si no esperaba esta invitación, avísenos respondiendo a este correo.",
    "country": "Croacia"
  },
  pl: {
    "subject": "Zaproszenie do portalu My Roller Technic",
    "preview": "Zaloguj się za pomocą adresu e-mail i jednorazowego kodu. Hasło nie jest potrzebne.",
    "welcome": "Witamy w portalu",
    "intro": "Zapraszamy do przeglądania paszportów produktów, historii serwisowej i certyfikatów firmy",
    "first": "Otwórz portal i wpisz ten adres e-mail.",
    "second": "Przy każdym logowaniu wyślemy Ci e-mailem jednorazowy kod. Wpisz go w portalu. Hasło nie jest potrzebne.",
    "action": "Otwórz portal",
    "advice": "Nikomu nie udostępniaj kodu. Jeśli to zaproszenie trafiło do Ciebie przez pomyłkę, poinformuj nas o tym w odpowiedzi na tę wiadomość.",
    "country": "Chorwacja"
  },
  de: {
    "subject": "Ihre Einladung zu My Roller Technic",
    "preview": "Melden Sie sich mit Ihrer E-Mail-Adresse und einem Einmalcode an. Sie brauchen kein Passwort.",
    "welcome": "Willkommen bei",
    "intro": "Sie erhalten Zugang zu den Produktpässen, der Servicehistorie und den Zertifikaten der Firma",
    "first": "Öffnen Sie das Portal und geben Sie diese E-Mail-Adresse ein.",
    "second": "Bei jeder Anmeldung senden wir Ihnen per E-Mail einen Einmalcode. Geben Sie ihn im Portal ein. Ein Passwort ist nicht erforderlich.",
    "action": "Portal öffnen",
    "advice": "Geben Sie Ihren Code niemals weiter. Falls Sie diese Einladung nicht erwartet haben, informieren Sie uns bitte, indem Sie auf diese E-Mail antworten.",
    "country": "Kroatien"
  },
  it: {
    "subject": "Il tuo invito a My Roller Technic",
    "preview": "Accedi con la tua email e un codice monouso. Non serve una password.",
    "welcome": "Ti diamo il benvenuto su",
    "intro": "Ti invitiamo a consultare i passaporti dei prodotti, lo storico degli interventi e i certificati dell’azienda",
    "first": "Apri il portale e inserisci questo indirizzo email.",
    "second": "A ogni accesso riceverai via email un codice monouso. Inseriscilo nel portale. Non serve una password.",
    "action": "Apri il portale",
    "advice": "Non condividere il codice con nessuno. Se non ti aspettavi questo invito, segnalacelo rispondendo a questa email.",
    "country": "Croazia"
  },
  sr: {
    subject: 'Позивница за портал My Roller Technic',
    preview: 'За пријаву су вам потребни само имејл адреса и једнократни код.',
    welcome: 'Добро дошли на портал',
    intro: 'Позивамо вас да прегледате пасоше производа, историју сервиса и сертификате компаније',
    first: 'Отворите портал и унесите ову имејл адресу.',
    second: 'При свакој пријави шаљемо вам једнократни код на ову адресу. Унесите га на порталу. Лозинка вам није потребна.',
    action: 'Отвори портал',
    advice: 'Никада не делите код са другима. Ако нисте очекивали ову позивницу, обавестите нас одговором на ову поруку.',
    country: 'Хрватска',
  },
  hr: {
    subject: 'Pozivnica za portal My Roller Technic',
    preview: 'Za prijavu su vam potrebni samo adresa e-pošte i jednokratni kod.',
    welcome: 'Dobro došli na portal',
    intro: 'Pozivamo vas da pregledate putovnice proizvoda, povijest servisa i certifikate za tvrtku',
    first: 'Otvorite portal i unesite ovu adresu e-pošte.',
    second: 'Pri svakoj prijavi na tu adresu šaljemo jednokratni kod. Unesite ga na portalu. Lozinka vam nije potrebna.',
    action: 'Otvori portal',
    advice: 'Kod nemojte dijeliti ni s kim. Ako niste očekivali ovu pozivnicu, javite nam se odgovorom na ovu poruku.',
    country: 'Hrvatska',
  },
  en: {
    subject: 'Your invitation to My Roller Technic',
    preview: 'Sign in with your email address and a one-time code. No password needed.',
    welcome: 'Welcome to',
    intro: 'You’re invited to view product passports, service history and certificates for',
    first: 'Open the portal and enter this email address.',
    second: 'Each time you sign in, we’ll email you a one-time code. Enter it in the portal. No password is required.',
    action: 'Open portal',
    advice: 'Never share your code. If you weren’t expecting this invitation, please let us know by replying to this email.',
    country: 'Croatia',
  },
};

const escape = s => s.replace(/[&<>"']/g, c => ({
  '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;',
})[c]);
const table = 'role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"';
const font = 'font-family:Arial,Helvetica,sans-serif';
const wrap = 'overflow-wrap:anywhere;word-break:break-word;word-wrap:break-word';

function invitation(to, company, language) {
  const t = copy[language];
  const address = 'Motovunska 9a, 52440 Poreč, ' + t.country;
  const intro = name => t.intro + ' ' + name + (/[.。]$/.test(company) ? '' : language==='zh' ? '。' : '.');
  const text = [
    t.welcome + ' My Roller Technic',
    intro(company),
    '1. ' + t.first + '\n' + to,
    '2. ' + t.second,
    t.action + '\n' + portal,
    t.advice,
    ['Roller Technic d.o.o.', address, office].join('\n'),
  ].join('\n\n');

  const html = `<!doctype html>
<html lang="${language==='sr'?'sr-Cyrl':language==='zh'?'zh-Hans':language}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="x-apple-disable-message-reformatting">
<meta name="color-scheme" content="light dark">
<meta name="supported-color-schemes" content="light dark">
<title>${t.subject}</title>
<style>
  :root{color-scheme:light dark;supported-color-schemes:light dark}
  table{mso-table-lspace:0pt;mso-table-rspace:0pt}
  body,table,td,a{-webkit-text-size-adjust:100%;-ms-text-size-adjust:100%}
  @media only screen and (max-width:540px){
    .page{padding:12px 8px!important}
    .inset{padding-left:20px!important;padding-right:20px!important}
    .title{font-size:26px!important;line-height:35px!important;letter-spacing:-.8px!important}
    .step{padding-left:14px!important;padding-right:10px!important}
    .logo{width:174px!important;height:auto!important}
  }
  @media (prefers-color-scheme:dark){
    .canvas{background-color:#010736!important}
    .paper{background-color:#1a1d46!important;border-color:#323967!important}
    .title,.strong{color:#fff!important}
    .body{color:#e2e7fa!important}
    .muted{color:#c1cbe4!important}
    .link{color:#bdceff!important}
    .steps{background-color:#101538!important}
    .button{background-color:#3257bd!important}
    .rule{border-color:#39416e!important}
  }
</style>
</head>
<body class="canvas" style="margin:0;padding:0;background-color:#eff1f6;${font}">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all">${t.preview}</div>
<table ${table} class="canvas" bgcolor="#eff1f6"><tr><td align="center" class="page" style="padding:32px 12px">
<!--[if mso]><table role="presentation" border="0" cellpadding="0" cellspacing="0" width="600"><tr><td><![endif]-->
<table ${table} align="center" class="paper" bgcolor="#ffffff" style="table-layout:fixed;max-width:600px;border:1px solid #e1e5f0;border-radius:18px">
<tr><td class="inset" style="padding:34px 40px 0">
<img class="logo strong" src="${logo}" alt="Roller Technic" width="200" height="30" style="display:block;width:200px;max-width:100%;height:auto;border:0;color:#0b2275;${font};font-size:20px;font-weight:bold">
<h1 class="title" style="margin:28px 0 18px;${font};font-size:36px;letter-spacing:-1.3px;line-height:46px;color:#0b2275">${t.welcome}<br><em style="border-bottom:3px solid #da3932;font-style:italic">My Roller Technic</em></h1>
<p class="body" style="margin:0;${font};font-size:17px;line-height:26px;color:#343d5a;${wrap}">${intro('<strong class="strong" style="color:#1a1d46">' + escape(company) + '</strong>')}</p>
</td></tr>
<tr><td class="inset" style="padding:22px 40px">
<table ${table} class="steps" bgcolor="#f2f5fc" style="table-layout:fixed;border-radius:12px">
<tr><td class="step link" width="24" valign="top" style="padding:18px 12px 14px 20px;${font};color:#0b2275;font-size:16px;line-height:24px;font-weight:bold">01</td>
<td class="body" style="padding:18px 18px 14px 0;${font};font-size:16px;line-height:24px;color:#343d5a;${wrap}">${t.first}<br><strong class="link" style="color:#0b2275;word-break:break-all">${escape(to)}</strong></td></tr>
<tr><td class="step link" width="24" valign="top" style="padding:0 12px 18px 20px;${font};color:#0b2275;font-size:16px;line-height:24px;font-weight:bold">02</td>
<td class="body" style="padding:0 18px 18px 0;${font};font-size:16px;line-height:24px;color:#343d5a">${t.second}</td></tr>
</table></td></tr>
<tr><td class="inset" style="padding:0 40px 26px">
<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
<td class="button" bgcolor="#0b2275" style="border-radius:10px;mso-padding-alt:11px 22px">
<a href="${portal}" style="display:inline-block;padding:11px 22px;${font};font-size:16px;line-height:22px;color:#fff;font-weight:bold;text-decoration:none">${t.action}</a>
</td></tr></table>
<p class="muted" style="margin:15px 0 0;${font};font-size:14px;line-height:21px;color:#58637c">${t.advice}</p>
</td></tr>
<tr><td class="inset" style="padding:0 40px 28px">
<div class="rule muted" style="padding-top:18px;border-top:1px solid #e1e5f0;${font};font-size:14px;line-height:22px;color:#58637c">
<strong class="strong" style="color:#1a1d46">Roller Technic d.o.o.</strong><br>${address}<br>
<a class="link" href="mailto:${office}" style="font-weight:bold;text-decoration:none;color:#0b2275">${office}</a>
</div></td></tr>
</table>
<!--[if mso]></td></tr></table><![endif]-->
</td></tr></table>
</body></html>`;
  return {from:'My Roller Technic <portal@mail.rollertechnic.hr>', to:[to], reply_to:office, subject:t.subject, text, html};
}

const mailbox = /^[a-z0-9.!#$%&'*+\/=?^_`{|}~-]{1,64}@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/i;

// Use the same server-generated key for every attempt at one invitation. An
// explicit resend is a separate invitation with a fresh key.
export async function sendInvitation({to, company, language, idempotencyKey, apiKey}, send=fetch) {
  if (typeof to !== 'string' || to.length>254 || !mailbox.test(to) || to.startsWith('.') ||
      to.includes('..') || to.includes('.@') ||
      typeof company !== 'string' || !company.trim() || company.length>120 ||
      /[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/.test(company) ||
      typeof language!=='string' || !Object.hasOwn(copy,language) ||
      typeof idempotencyKey !== 'string' || !/^[a-z0-9._:/-]{1,256}$/i.test(idempotencyKey) ||
      typeof apiKey !== 'string' || !/^[\x21-\x7e]+$/.test(apiKey)) {
    throw new Error('Invalid invitation configuration.');
  }
  try {
    const result = await send('https://api.resend.com/emails', {
      method:'POST', redirect:'error', signal:AbortSignal.timeout(10000),
      headers:{Authorization:'Bearer '+apiKey, 'Content-Type':'application/json', 'Idempotency-Key':idempotencyKey},
      body:JSON.stringify(invitation(to, company, language)),
    });
    if (result.ok) {
      const {id} = await result.json();
      if (typeof id==='string' && /^[a-z0-9_-]{1,128}$/i.test(id)) return {id};
    }
  } catch { /* Suppress provider diagnostics, credentials and recipient data. */ }
  throw new Error('Invitation delivery could not be confirmed.');
}
