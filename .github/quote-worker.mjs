// Transactional mail. The visitor's text, links and filenames belong only in the office copy.
const copy = {
  fr: {
    subject:'Nous avons reçu votre demande', heading:['Demande','reçue.'],
    preview:'Conservez cette référence pour nos prochains échanges.',
    intro:'Merci d’avoir contacté Roller Technic. Nous allons étudier les détails de votre demande et vous répondrons par e-mail.',
    prompt:'Une précision à apporter ?',
    reply:'Répondez à cet e-mail pour nous transmettre des cotes, des plans ou des photos supplémentaires.',
    ref:'Référence', files:'Pièces jointes', country:'Croatie',
    office:'Demande de devis', officeTitle:['Nouvelle','demande.'],
    officePreview:'Nouvelle demande sur le site. Répondez à cet e-mail pour contacter le client.',
    name:'Nom', company:'Entreprise', email:'E-mail', phone:'Téléphone',
    product:'Produit ou application', message:'Message',
  },
  es: {
    subject:'Hemos recibido su consulta', heading:['Consulta','recibida.'],
    preview:'Guarde esta referencia para futuras consultas.',
    intro:'Gracias por contactar con Roller Technic. Revisaremos su solicitud y le responderemos por correo electrónico.',
    prompt:'¿Quiere añadir algún detalle?',
    reply:'Responda a este correo para enviarnos otras medidas, planos o fotografías.',
    ref:'Referencia', files:'Archivos adjuntos', country:'Croacia',
    office:'Solicitud de presupuesto', officeTitle:['Nueva','consulta.'],
    officePreview:'Ha recibido una consulta desde la web. Responda a este mensaje para contactar con el cliente.',
    name:'Nombre', company:'Empresa', email:'Correo electrónico', phone:'Teléfono',
    product:'Producto o aplicación', message:'Mensaje',
  },
  pl: {
    subject:'Otrzymaliśmy Twoje zapytanie', heading:['Zapytanie','przyjęte.'],
    preview:'Zachowaj numer zapytania do dalszej korespondencji.',
    intro:'Dziękujemy za kontakt z Roller Technic. Zapoznamy się ze szczegółami zapytania i odpowiemy e-mailem.',
    prompt:'Chcesz uzupełnić informacje?',
    reply:'Odpowiedz na tę wiadomość, aby przesłać dodatkowe wymiary, rysunki lub zdjęcia.',
    ref:'Numer zapytania', files:'Załączniki', country:'Chorwacja',
    office:'Zapytanie ofertowe', officeTitle:['Nowe','zapytanie.'],
    officePreview:'Nowe zapytanie ze strony internetowej. Odpowiedz na tę wiadomość, aby skontaktować się z klientem.',
    name:'Imię i nazwisko', company:'Firma', email:'E-mail', phone:'Telefon',
    product:'Produkt lub zastosowanie', message:'Wiadomość',
  },
  en: {
    subject: 'We’ve received your enquiry', heading: ['Enquiry', 'received.'],
    preview: 'Keep this reference handy if you need to send more details.',
    intro: 'Thank you for contacting Roller Technic. We’ll review your requirements and get back to you by email.',
    prompt: 'Need to add something?',
    reply: 'Just reply to this email with any extra measurements, drawings or photos.',
    ref: 'Reference', files: 'Attachments', country: 'Croatia',
    office: 'Quote request', officeTitle: ['Quote', 'request.'],
    officePreview: 'New website enquiry. Reply to this email to contact the customer.',
    name: 'Name', company: 'Company', email: 'Email', phone: 'Phone',
    product: 'Product or application', message: 'Message',
  },
  hr: {
    subject: 'Zaprimili smo vaš upit', heading: ['Upit', 'zaprimljen.'],
    preview: 'Sačuvajte broj upita za daljnju komunikaciju.',
    intro: 'Hvala što ste se obratili tvrtki Roller Technic. Pregledat ćemo vaš upit i javiti vam se e-poštom.',
    prompt: 'Želite li nešto dodati?',
    reply: 'Dodatne mjere, nacrte ili fotografije možete nam poslati u odgovoru na ovu poruku.',
    ref: 'Broj upita', files: 'Prilozi', country: 'Hrvatska',
    office: 'Upit za ponudu', officeTitle: ['Upit za', 'ponudu.'],
    officePreview: 'Novi upit s web-stranice. Odgovor na ovu poruku šalje se izravno kupcu.',
    name: 'Ime i prezime', company: 'Tvrtka', email: 'E-pošta', phone: 'Telefon',
    product: 'Proizvod ili namjena', message: 'Poruka',
  },
  sr: {
    subject: 'Примили смо ваш упит', heading: ['Упит је', 'примљен.'],
    preview: 'Сачувајте број упита за даљу преписку.',
    intro: 'Хвала што сте се обратили компанији Roller Technic. Размотрићемо ваш упит и одговорити вам имејлом.',
    prompt: 'Желите ли нешто да додате?',
    reply: 'Додатне димензије, цртеже или фотографије можете нам послати у одговору на ову поруку.',
    ref: 'Број упита', files: 'Прилози', country: 'Хрватска',
    office: 'Захтев за понуду', officeTitle: ['Нови', 'упит.'],
    officePreview: 'Стигао је нови упит са сајта. Одговор на ову поруку шаље се директно купцу.',
    name: 'Име и презиме', company: 'Компанија', email: 'Имејл', phone: 'Телефон',
    product: 'Производ или намена', message: 'Порука',
  },
  it: {
    subject: 'Abbiamo ricevuto la tua richiesta', heading: ['Richiesta', 'ricevuta.'],
    preview: 'Conserva il numero di riferimento per le prossime comunicazioni.',
    intro: 'Grazie per aver contattato Roller Technic. Esamineremo la tua richiesta e ti risponderemo via email.',
    prompt: 'Vuoi aggiungere qualcosa?',
    reply: 'Per inviarci altre misure, disegni o foto, ti basta rispondere a questa email.',
    ref: 'Riferimento', files: 'Allegati', country: 'Croazia',
    office: 'Richiesta di preventivo', officeTitle: ['Richiesta di', 'preventivo.'],
    officePreview: 'Nuova richiesta dal sito. Rispondi a questa email per contattare il cliente.',
    name: 'Nome e cognome', company: 'Azienda', email: 'Email', phone: 'Telefono',
    product: 'Prodotto o applicazione', message: 'Messaggio',
  },
  zh: {
    subject: '我们已收到您的询价', heading: ['询价', '已收到'],
    preview: '请保留询价编号，方便后续沟通。',
    intro: '感谢您联系 Roller Technic。我们会仔细查看您的需求，并通过电子邮件回复您。',
    prompt: '需要补充信息吗？',
    reply: '请直接回复此邮件，补充尺寸、图纸或照片等资料。',
    ref: '询价编号', files: '附件数量', country: '克罗地亚',
    office: '网站询价', officeTitle: ['新的', '网站询价'],
    officePreview: '您收到了一份新询价。直接回复此邮件即可联系客户。',
    name: '姓名', company: '公司名称', email: '电子邮箱', phone: '电话',
    product: '产品或用途', message: '需求说明',
  },
  de: {
    subject: 'Wir haben Ihre Anfrage erhalten', heading: ['Anfrage', 'erhalten.'],
    preview: 'Bitte bewahren Sie die Vorgangsnummer für Rückfragen auf.',
    intro: 'Vielen Dank für Ihr Interesse an Roller Technic. Wir prüfen Ihre Angaben und melden uns per E-Mail bei Ihnen.',
    prompt: 'Fehlt noch etwas?',
    reply: 'Weitere Maße, Zeichnungen oder Fotos können Sie uns einfach als Antwort auf diese E-Mail schicken.',
    ref: 'Vorgangsnummer', files: 'Anhänge', country: 'Kroatien',
    office: 'Angebotsanfrage', officeTitle: ['Neue', 'Angebotsanfrage.'],
    officePreview: 'Neue Anfrage über die Website. Ihre Antwort geht direkt an den Kunden.',
    name: 'Name', company: 'Unternehmen', email: 'E-Mail', phone: 'Telefon',
    product: 'Produkt oder Anwendung', message: 'Nachricht',
  },
};

const site = 'https://rollertechnic.hr';
const logo = site + '/images/rt-mail-logo.png';
const email = 'info@rollertechnic.hr';
const phone = '+385 99 309 7267';
const navy = '#0b2275';
const ink = '#1a1d46';
const body = '#343d5a';
const muted = '#58637c';
const font = 'font-family:Arial,Helvetica,sans-serif';
const table = 'role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%"';
const wrap = 'overflow-wrap:anywhere;word-break:break-word;word-wrap:break-word';
const esc = value => String(value).replace(/[&<>"']/g, ch => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[ch]);
const lines = value => esc(value).replace(/\r\n?|\n/g, '<br>');
const language = code => typeof code === 'string' && Object.hasOwn(copy, code) ? code : 'en';

// A fluid table plus an Outlook-only fixed wrapper keeps the letter legible without media queries.
function render(lang, subject, title, preview, ref, count, contents, plain) {
  const t = copy[lang];
  const home = site + (lang === 'en' ? '/' : `/${lang}/`);
  const company = 'Roller Technic d.o.o.';
  const address = `Motovunska 9a, 52440 Poreč, ${t.country}`;
  const label = `${font};color:#c5d4ff;font-size:13px;line-height:20px;font-weight:600`;
  const number = 'font-family:Consolas,Menlo,"Courier New",monospace;color:#ffffff;font-size:22px;line-height:30px;font-weight:bold';
  const link = `${font};color:${navy};font-weight:600;text-decoration:none`;
  const html = `<!doctype html>
<html lang="${lang === 'zh' ? 'zh-Hans' : lang === 'sr' ? 'sr-Cyrl' : lang}" xmlns:o="urn:schemas-microsoft-com:office:office">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="x-apple-disable-message-reformatting">
<meta name="color-scheme" content="light dark">
<meta name="supported-color-schemes" content="light dark">
<title>${esc(subject)}</title>
<!--[if mso]><xml><o:OfficeDocumentSettings><o:PixelsPerInch>96</o:PixelsPerInch></o:OfficeDocumentSettings></xml><![endif]-->
<style>
:root { color-scheme:light dark; supported-color-schemes:light dark }
table {mso-table-lspace:0pt;mso-table-rspace:0pt}
body,table,td,a { -webkit-text-size-adjust:100%; -ms-text-size-adjust:100% }
a[x-apple-data-detectors] {color:inherit!important;text-decoration:none!important}
@media only screen and (max-width:540px) {
  .page {padding:12px 8px!important}
  .inset {padding-left:21px!important;padding-right:21px!important}
  .heading {font-size:30px!important;line-height:39px!important;letter-spacing:-1px!important}
  .brand {width:174px!important;height:auto!important}
  .panel {padding:15px!important}
  .number {font-size:18px!important;line-height:26px!important}
  .cell {display:block!important;width:auto!important;padding:0 0 12px!important;text-align:left!important}
  .cell.secondary {padding:0!important}
  .address {line-height:21px!important}
}
@media (prefers-color-scheme:dark) {
  .canvas {background-color:#010736!important}
  .paper {background-color:#1a1d46!important;border-color:#323967!important}
  .foot {background-color:#12163a!important}
  .heading,.strong {color:#ffffff!important}
  .text {color:#e2e7fa!important}
  .secondary {color:#b9c4df!important}
  .link {color:#c1d2ff!important}
  .rule {border-color:#39416e!important}
  .panel {background-color:#0b2275!important}
}
</style></head>
<body class="canvas" style="margin:0;padding:0;width:100%;background-color:#eff1f6;${font}">
<div style="display:none;max-height:0;overflow:hidden;font-size:1px;line-height:1px;opacity:0;mso-hide:all">${esc(preview)}</div>
<table ${table} class="canvas" bgcolor="#eff1f6"><tr><td align="center" class="page" style="padding:34px 12px">
<!--[if mso]><table ${table.replace('100%', '600')} align="center"><tr><td><![endif]-->
<table ${table} bgcolor="#ffffff" align="center" class="paper" style="width:100%;max-width:600px;table-layout:fixed;border:1px solid #e1e5f0;border-radius:18px;border-collapse:separate">
<tr><td class="inset" style="padding:32px 40px 0">
<table ${table}><tr><td class="rule" align="left" style="padding-bottom:24px;border-bottom:1px solid #e1e5f0">
<a href="${home}" style="display:inline-block;color:${navy};font-weight:bold;text-decoration:none"><img src="${logo}" class="brand strong" alt="Roller Technic" width="200" height="30" style="display:block;width:200px;max-width:100%;height:auto;border:0;color:${navy};${font};font-size:20px"></a>
</td></tr></table>
</td></tr>
<tr><td class="inset" align="left" style="padding:28px 40px 0">
<h1 class="heading" style="margin:0;${font};color:${navy};font-size:42px;font-weight:700;line-height:52px;letter-spacing:-1.6px">${title[0]} <em style="font-style:italic;padding-bottom:2px;border-bottom:3px solid #da3932">${title[1]}</em></h1>
</td></tr>
${contents.before}
<tr><td class="inset" style="padding:26px 40px 0">
<table ${table}><tr><td class="panel" bgcolor="${navy}" style="padding:18px 24px;border-radius:12px;background-color:${navy}">
<table ${table}><tr>
<td align="left" valign="top" style="${label}">${t.ref}<br><span class="number" style='${number}'>${esc(ref)}</span></td>
${count ? `<td align="right" valign="top" style="${label}">${t.files}<br><span class="number" style='${number}'>${count}</span></td>` : ''}
</tr></table></td></tr></table>
</td></tr>
<tr><td class="inset text" align="left" style="padding:26px 40px 34px;${font};color:${body};font-size:16px;line-height:25px">
${contents.after}
</td></tr>
<tr><td align="left" class="inset foot secondary" bgcolor="#f8f9fc" style="padding:23px 40px 25px;border-radius:0 0 18px 18px;${font};font-size:14px;line-height:24px;color:${muted}">
<strong class="strong" style="color:${ink}">${company}</strong><br>
<span class="address">${address}</span><br>
<a class="link" href="mailto:${email}" style="${link};display:inline-block;margin-right:16px">${email}</a>
<a class="link" href="tel:+385993097267" style="${link};display:inline-block;white-space:nowrap">${phone}</a>
</td></tr></table>
<!--[if mso]></td></tr></table><![endif]-->
</td></tr></table></body></html>`;
  const text = [
    title.join(' '), plain.before, `${t.ref}  ${ref}` + (count ? `\n${t.files}  ${count}` : ''),
    plain.after, [company, address, email, phone, home].join('\n'),
  ].filter(Boolean).join('\n\n');
  return {subject, html, text};
}

// Fixed translations only. Never reflect a visitor's text into a receipt.
const eyewear = {
  en:['Safety glasses','Please keep employee names, prescriptions and eye reports out of email. We will arrange fitting separately.'],
  hr:['Zaštitne naočale','Nemojte e-poštom slati imena zaposlenika, podatke o dioptriji ni nalaze. Termin za probu dogovorit ćemo zasebno.'],
  it:['Occhiali protettivi','Non inviate per e-mail nomi dei dipendenti, prescrizioni o referti oculistici. Concorderemo la prova separatamente.'],
  de:['Schutzbrillen','Bitte senden Sie keine Namen von Beschäftigten, Brillenrezepte oder Augenbefunde per E-Mail. Wir vereinbaren die Anprobe separat.'],
  fr:['Lunettes de protection','Merci de ne pas envoyer de noms de salariés, d’ordonnances ou de bilans visuels par e-mail. Nous organiserons les essayages séparément.'],
  es:['Gafas de seguridad','No envíe por correo electrónico nombres de empleados, recetas ni informes oftalmológicos. Coordinaremos la prueba por separado.'],
  pl:['Okulary ochronne','Prosimy nie przesyłać e-mailem nazwisk pracowników, recept ani wyników badań wzroku. Przymiarkę ustalimy osobno.'],
  zh:['防护眼镜','请勿通过电子邮件发送员工姓名、配镜处方或视力检查报告。我们将另行安排试戴。'],
  sr:['Заштитне наочаре','Не шаљите имена запослених, диоптрију или налазе имејлом. Пробу ћемо договорити засебно.']
};

function customerMail(data, ref) {
  const lang = language(data.lang);
  const [label,guide] = eyewear[lang];
  const t = data.glasses ? {...copy[lang],subject:label+' · '+copy[lang].subject,prompt:label,reply:guide} : copy[lang];
  const content = {
    before: `<tr><td class="inset text" align="left" style="padding:22px 40px 0;${font};color:${body};font-size:17px;line-height:27px">${t.intro}</td></tr>`,
    after: `<strong class="strong" style="color:${ink};font-size:17px">${t.prompt}</strong><br>${t.reply}`,
  };
  return render(lang, `${t.subject} · ${ref}`, t.heading, t.preview, ref, data.files.length,
    content, {before:t.intro, after:`${t.prompt}\n${t.reply}`});
}

function officeMail(data, ref) {
  const lang = language(data.lang);
  const t = copy[lang];
  const board = 'https://portal.rollertechnic.hr/#board/'+ref;
  const details = [
    [t.name, lang === 'zh' ? data.last + data.first : [data.first, data.last].filter(Boolean).join(' ')],
    [t.company, data.company], [t.email, data.email], [t.phone, data.phone],
    [t.product, data.product], [t.message, data.message],
  ].filter(([, value]) => value);
  if (data.files.length) {
    details.push([t.files, data.files.map(f => `${f.filename} (${Math.ceil(f.size / 1024)} KiB)`).join('\n')]);
  }
  const after = `<table ${table} style="table-layout:fixed">${details.map(([label, value]) => `
<tr>
<td class="cell secondary" width="32%" valign="top" style="padding:6px 10px 6px 0;${font};font-weight:bold;font-size:14px;line-height:23px;color:${muted}">${label}</td>
<td class="cell text" valign="top" style="padding:6px 0;${font};font-size:16px;line-height:23px;color:${ink};${wrap}">${lines(value)}</td>
</tr>`).join('')}</table>`;
  return render(lang, `Roller Technic • ${t.office} · ${ref}`, t.officeTitle, t.officePreview,
    ref, data.files.length, {before:'', after:after+`<p><a href="${board}" style="color:${navy}">My Roller Technic ↗</a></p>`},
      {after:details.map(pair => pair.join('\n')).join('\n\n')+'\n\n'+board});
}

const ORIGINS = new Set(['https://rollertechnic.hr', 'https://www.rollertechnic.hr']);
const FROM = 'Roller Technic <quotes@mail.rollertechnic.hr>';
const OFFICE = 'info@rollertechnic.hr';
const FILE_MAX = 10 * 1024 * 1024;
const BODY_MAX = FILE_MAX + 128 * 1024;
const TYPES = /\.(pdf|png|jpe?g|webp|tiff?|hei[cf]|dxf|dwg|ste?p|igs|iges|docx|xlsx|txt|csv)$/i;
const FIELDS = ['first','last','email','phone','company','product','message','lang','requestId','_honey'];
const EMAIL = /^[A-Z0-9_+'%.-]+@[A-Z0-9](?:[A-Z0-9-]{0,61}[A-Z0-9])?(?:\.[A-Z0-9](?:[A-Z0-9-]{0,61}[A-Z0-9])?)+$/i;
const UUID4 = /^[a-f\d]{8}-[a-f\d]{4}-4[a-f\d]{3}-[89ab][a-f\d]{3}-[a-f\d]{12}$/i;
const pause = ms => new Promise(done => setTimeout(done,ms));

// Per-isolate backstop for dashboard deployments without a bound rate limiter.
const bursts = new Map();
function allowed(key, max) {
  const now = Date.now();
  let state = bursts.get(key);
  if (!state || state.until <= now) {
    if (bursts.size >= 2048) bursts.delete(bursts.keys().next().value);
    state = {n:0, until:now+60000};
    bursts.set(key,state);
  }
  return ++state.n <= max;
}

async function human(token, ip, origin, secret) {
  const body = new URLSearchParams({secret, response:token});
  if (ip) body.set('remoteip',ip);
  const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method:'POST', redirect:'manual', body, signal:AbortSignal.timeout(12000)
  });
  if (!res.ok) throw new Error('Unavailable');
  const check = await res.json();
  return check.success === true && check.action === 'quote' && check.hostname === new URL(origin).hostname;
}

function decode(form) {
  const data = {files:[]};
  for (const field of FIELDS) {
    const values = form.getAll(field);
    const value = values[0] ?? '';
    if (values.length > 1 || typeof value !== 'string' ||
        (field !== 'message' && /[\u0000-\u001f\u007f]/.test(value))) return {error:'validation'};
    data[field] = value.replace(/\r\n?/g,'\n').trim();
    if (data[field].length > (field === 'message' ? 10000 : 250)) return {error:'validation'};
  }
  if (data._honey || !data.first || !data.last || !data.message ||
      !EMAIL.test(data.email) || data.email.startsWith('.') || data.email.includes('..') ||
      data.email.includes('.@') || data.email.split('@')[0].length > 64 ||
      !UUID4.test(data.requestId) || !Object.hasOwn(copy, data.lang)) return {error:'validation'};
  let total = 0;
  for (const [key, file] of form) {
    if (FIELDS.includes(key)) continue;
    if (key !== 'attachment' || typeof file === 'string' || !file.size ||
        file.name.lastIndexOf('.') < 1 || !TYPES.test(file.name) ||
        /[\\/\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/.test(file.name) ||
        file.name.length > 240 || data.files.length >= 20) return {error:'file'};
    total += file.size;
    if (total > FILE_MAX) return {error:'size'};
    data.files.push({filename:file.name, size:file.size});
  }
  return data;
}

// Base64 uses only JSON-safe ASCII. Avoid stringify/escape/copy of the entire 14 MB string.
function encodeAttachment(bytes) {
  if(typeof bytes.toBase64==='function')return bytes.toBase64();
  // Each non-final segment is divisible by three so padding is only added once.
  const parts=[];
  for(let i=0;i<bytes.length;i+=24576)
    parts.push(btoa(String.fromCharCode(...bytes.subarray(i,i+24576))));
  return parts.join('');
}
async function officeBody(mail, files) {
  if (!files.length) return JSON.stringify(mail);
  const parts = [JSON.stringify(mail).slice(0,-1), ',"attachments":['];
  for (let i=0; i<files.length; i++) {
    const file = files[i];
    if (i) parts.push(',');
    parts.push('{"filename":', JSON.stringify(file.name), ',"content":"',
      encodeAttachment(new Uint8Array(await file.arrayBuffer())), '"}');
  }
  parts.push(']}');
  return new Blob(parts,{type:'application/json'});
}

async function submitMail(key, id, body) {
  for (let attempt=0; attempt<2; attempt++) {
    if (attempt) await pause(1200);
    try {
      const res = await fetch('https://api.resend.com/emails', {
        method:'POST', redirect:'manual', signal:AbortSignal.timeout(20000),
        headers:{Authorization:'Bearer '+key, 'Content-Type':'application/json','Idempotency-Key':id},
        body
      });
      const result = await res.json().catch(()=>({}));
      if (res.ok && result?.id) return 'ok';
      if (res.status === 409 && result?.name !== 'concurrent_idempotent_requests') return 'conflict';
      if (res.status === 429 && attempt) return 'rate';
      if (res.status < 500 && res.status !== 429 && res.status !== 409) return 'delivery';
    } catch { /* Recover from an uncertain provider response with the same idempotency key. */ }
  }
  return 'delivery';
}

// Store only office-accepted, verified requests. Retries reuse both the email
// idempotency key and the D1 primary key. Files stay in the office inbox.
async function record(env, data, id) {
  const card={id,kind:data.glasses?'glasses':'web',quantity:data.quantity,
    name:[data.first,data.last].join(' '),email:data.email,company:data.company,
    phone:data.phone,title:data.product,note:data.message,attachments:data.files.length};
  for(const wait of [0,350,1200]) {
    if(wait)await pause(wait);
    try {if(await env.INTAKE.record(card))return true;} catch { /* transient */ }
  }
  return false;
}

export default {
  async fetch(request,env) {
    const url = new URL(request.url);
    const origin = request.headers.get('origin');
    const headers = {'Vary':'Origin', 'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'};
    const fail = (error,status=400) => Response.json({ok:false,error}, {status,headers});
    if (url.pathname !== '/quote') return fail('validation',404);
    if (!ORIGINS.has(origin)) return fail('validation',403);
    headers['Access-Control-Allow-Origin'] = origin;
    if (request.method === 'OPTIONS') {
      return new Response(null, {status:204, headers:{...headers,
        'Access-Control-Allow-Methods':'POST', 'Access-Control-Allow-Headers':'Content-Type, X-Turnstile-Token',
        'Access-Control-Max-Age':'600'}});
    }
    if (request.method !== 'POST') return fail('validation',405);
    if (!env.RESEND_API_KEY || !env.TURNSTILE_SECRET) return fail('unavailable',503);
    if (!/^multipart\/form-data\s*;/i.test(request.headers.get('content-type')||'')) return fail('validation',415);
    const length = Number(request.headers.get('content-length'));
    if (length > BODY_MAX) return fail('size',413);
    const token = request.headers.get('x-turnstile-token');
    if (!token || token.length>2048) return fail('challenge',403);
    const ip = request.headers.get('cf-connecting-ip');
    try {
      if (ip && !(env.QUOTE_LIMITER ? (await env.QUOTE_LIMITER.limit({key:ip})).success : allowed(ip,12)))
        return fail('rate',429);
      if (!await human(token,ip,origin,env.TURNSTILE_SECRET)) return fail('challenge',403);
      let form;
      try {
        if (length) {
          form = await request.formData();
        } else {
          // Bound chunked requests before parsing.
          const parts = [];
          let total = 0;
          for await (const chunk of request.body) {
            if ((total += chunk.byteLength) > BODY_MAX) return fail('size',413);
            parts.push(chunk);
          }
          form = await new Response(new Blob(parts), {headers:{'content-type': request.headers.get('content-type')}}).formData();
        }
      } catch { return fail('validation'); }
      const data = decode(form);
      if (data.error) return fail(data.error, data.error === 'size' ? 413 : 400);
      const requested = url.searchParams.get('locale');
      if (data.lang === 'en' && ['zh','es','fr','pl','sr'].includes(requested)) data.lang = requested;
      const id = data.requestId.toLowerCase();
      data.glasses=url.searchParams.get('type')==='glasses';
      data.quantity=null;
      if(data.glasses){
        const count=Number(data.message.split('\n',1)[0].match(/: ([0-9]{1,4})$/)?.[1]);
        if(data.files.length || !count || !data.product.startsWith('uvex'))return fail('validation');
        data.quantity=count;
      }
      const reference = 'RT-' + id.replaceAll('-','').slice(0,12).toUpperCase();
      const office = await submitMail(env.RESEND_API_KEY,'rt-office/'+id, await officeBody({
        from:FROM, to:[OFFICE], reply_to:data.email, ...officeMail(data,reference)
      }, form.getAll('attachment')));
      if (office !== 'ok') return fail(office,office === 'rate' ? 429 : office === 'conflict' ? 409 : 502);
      if(!await record(env,data,id))return fail('unavailable',503);
      let confirmation = false;
      try {
        confirmation = await submitMail(env.RESEND_API_KEY,'rt-customer/'+id, JSON.stringify({
          from:FROM, to:[data.email], reply_to:OFFICE, ...customerMail(data,reference)
        })) === 'ok';
      } catch { /* An accepted office request must never be submitted a second time for a receipt. */ }
      return Response.json({ok:true,reference,confirmation},{headers});
    } catch {
      return fail('unavailable',503);
    }
  }
};
