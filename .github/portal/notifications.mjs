// Messages contain a protected link and an event label. No free-form notes,
// customer names, supplier identities, addresses, drawings or technical data.
export const mailDDL=[
  `CREATE TABLE IF NOT EXISTS rt_notify (
    email TEXT PRIMARY KEY, language TEXT NOT NULL,
    stage INTEGER NOT NULL, shipping INTEGER NOT NULL, docs INTEGER NOT NULL, service INTEGER NOT NULL,
    updated TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS rt_outbox (
    id TEXT PRIMARY KEY, event TEXT NOT NULL, rollerId TEXT NOT NULL REFERENCES rt_rollers,
    recipient TEXT NOT NULL, language TEXT NOT NULL, category TEXT NOT NULL,
    action TEXT NOT NULL, day TEXT NOT NULL, created INTEGER NOT NULL, attempts INTEGER NOT NULL DEFAULT 0,
    next INTEGER NOT NULL, status TEXT NOT NULL DEFAULT 'pending', UNIQUE(event,recipient))`,
  'CREATE INDEX IF NOT EXISTS rt_due_mail ON rt_outbox(status,next)'
];
export const languageValid=s=>typeof s==='string' && ['hr','en','de','it','sr'].includes(s);
const options=['stage','shipping','docs','service'];
const owner=env=>env.ADMIN_EMAIL.toLowerCase().trim();
const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Zagreb'}).format(Date.now());
export async function preferences({q,email}) {
  const settings=await q('SELECT * FROM rt_notify WHERE email=?',email).first();
  return {language:settings?.language||'en',...Object.fromEntries(options.map(k=>[k,!!settings?.[k]]))};
}
export async function applyPreferences(ctx,body,check){
  check(languageValid(body.language) && options.every(k=>typeof body[k]==='boolean') &&
    Object.keys(body).every(k=>options.includes(k)||k==='language'));
  const {q,email,admin}=ctx;
  const changed=await q('INSERT INTO rt_notify (email,language,stage,shipping,docs,service,updated) '+
    'SELECT ?,?,?,?,?,?,? WHERE ? OR EXISTS(SELECT 1 FROM rt_members WHERE email=? AND active=1 '+
    'AND companyId NOT IN (SELECT companyId FROM rt_trash)) ON CONFLICT(email) DO UPDATE SET '+
    'language=excluded.language,stage=excluded.stage,shipping=excluded.shipping,docs=excluded.docs,'+
    'service=excluded.service,updated=excluded.updated',
    email,body.language,...options.map(k=>Number(body[k])),today(),Number(admin),email).run();
  check(changed.meta.changes===1,403);
}
const reserve="INSERT OR IGNORE INTO rt_outbox(id,event,rollerId,recipient,language,category,action,day,created,next) "+
  "SELECT lower(hex(randomblob(16))),";
export function enqueueRequest({q,env,admin},table,id,kind,language) {
  const clock=Date.now(),to=owner(env);
  const rows=[q(reserve+"?,rollerId,?,coalesce((SELECT language FROM rt_notify WHERE email=?),'hr'),'request',?,'',?,? FROM "+
    table+' WHERE id=?',id,to,to,kind,clock,clock,id)];
  if(!admin)rows.push(q(reserve+"?,rollerId,actor,?,'request','receipt','',?,? FROM "+table+
    ' WHERE id=?',id,language,clock,clock,id));
  return rows;
}
const permitted=`(p.email=? OR EXISTS(SELECT 1 FROM rt_members m
  WHERE m.email=p.email AND m.active=1 AND m.companyId=r.companyId))
  AND r.companyId NOT IN (SELECT companyId FROM rt_trash)`;
export function enqueueUpdate({q,env,email},category,action,id,source,day) {
  // Server-defined category names only. Reserve rows in the event transaction.
  if(!options.includes(category))throw Error('Unknown category');
  const clock=Date.now(),checkDay=category==='shipping'||(category==='stage'&&day&&action!=='expected');
  return q(reserve+'?,r.id,p.email,p.language,?,?,?,?,? FROM rt_rollers r JOIN rt_notify p ON p.'+category+
    '=1 AND p.email<>? WHERE r.id=('+source+') AND '+permitted+
    (checkDay?' AND p.updated<=?':''),
    action+'/'+id,category,action,day,clock,clock,email,id,owner(env),
    ...(checkDay?[day]:[]));
}
// The job reads only the current revision and latest operational date. Each
// due date can generate one reminder per subscribed address, even on retries.
const effectiveDue=`SELECT r.id,coalesce(o.due,json_extract(s.spec,'$.due')) AS due,
   coalesce(o.status,json_extract(s.spec,'$.status')) AS status
   FROM rt_rollers r JOIN rt_specs s ON s.rollerId=r.id AND s.revision=r.revision
   LEFT JOIN rt_ops o ON o.rollerId=r.id AND o.revision=r.revision AND o.version=
     (SELECT max(version) FROM rt_ops WHERE rollerId=r.id AND revision=r.revision)`;
export async function reminders(env){
  const day=today(),clock=Date.now();
  const hour=Number(new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Zagreb',hour:'2-digit',hourCycle:'h23'}).format(clock));
  if(hour<8||hour>=18)return;
  await env.DB.prepare(reserve+`'service/'||r.id||'/'||d.due,r.id,p.email,p.language,'service','service',d.due,?,?
    FROM (${effectiveDue}) d JOIN rt_rollers r ON d.id=r.id JOIN rt_notify p ON p.service=1
    WHERE d.due BETWEEN ? AND date(?,'+7 days') AND d.status<>'retired'
    AND NOT EXISTS(SELECT 1 FROM rt_jobs j WHERE j.rollerId=r.id AND j.received IS NULL)
    AND ${permitted}`).bind(clock,clock,day,day,owner(env)).run();
}

const messages={
  hr:{
    repeat:'Novi upit za odobrenu specifikaciju',spec:'Novi upit za tehničku provjeru',
    receipt:'Zaprimili smo vaš upit',arrival:'Valjak je stigao u radionicu',processing:'Obrada je u tijeku',
    quality:'U tijeku je kontrola kvalitete',shipped:'Valjak je otpremljen',expected:'Ažuriran je očekivani datum povratka',
    docs:'Dostupan je novi dokument',service:'Približava se sljedeći servis',sent:'Otvoren je novi nalog',
    received:'Potvrđen je primitak valjka',link:'Otvori putovnicu',prefs:'Obavijesti možete podesiti u portalu.',
    confirm:'Podatke ćemo pregledati i javiti vam se e-poštom. Ovaj upit nije narudžba.'
  },
  en:{
    repeat:'New enquiry for an approved specification',spec:'New enquiry for technical review',
    receipt:'We received your enquiry',arrival:'Your roller has reached the workshop',processing:'Work is in progress',
    quality:'Quality checks are in progress',shipped:'Your roller has been dispatched',expected:'The estimated return date has changed',
    docs:'A new document is available',service:'Service is due soon',sent:'A new job has been opened',
    received:'Roller receipt confirmed',link:'Open passport',prefs:'You can manage notifications in the portal.',
    confirm:'We will review the details and reply by email. This enquiry is not an order.'
  },
  de:{
    repeat:'Neue Anfrage zur freigegebenen Spezifikation',spec:'Neue Anfrage zur technischen Prüfung',
    receipt:'Wir haben Ihre Anfrage erhalten',arrival:'Ihre Walze ist in der Werkstatt angekommen',processing:'Die Bearbeitung läuft',
    quality:'Die Qualitätsprüfung läuft',shipped:'Ihre Walze wurde versandt',expected:'Der voraussichtliche Rückliefertermin wurde aktualisiert',
    docs:'Ein neues Dokument ist verfügbar',service:'Der nächste Service steht an',sent:'Ein neuer Vorgang wurde eröffnet',
    received:'Empfang der Walze bestätigt',link:'Walzenpass öffnen',prefs:'Ihre Benachrichtigungen können Sie im Portal verwalten.',
    confirm:'Wir prüfen die Angaben und melden uns per E-Mail. Diese Anfrage ist keine Bestellung.'
  },
  it:{
    repeat:'Nuova richiesta per una specifica approvata',spec:'Nuova richiesta di verifica tecnica',
    receipt:'Abbiamo ricevuto la sua richiesta',arrival:'Il rullo è arrivato in officina',processing:'Lavorazione in corso',
    quality:'Controllo qualità in corso',shipped:'Il rullo è stato spedito',expected:'Aggiornata la data prevista di riconsegna',
    docs:'È disponibile un nuovo documento',service:'Si avvicina la prossima manutenzione',sent:'Aperta una nuova lavorazione',
    received:'Ricezione del rullo confermata',link:'Apri il passaporto',prefs:'Può gestire le notifiche nel portale.',
    confirm:'Verificheremo i dati e le risponderemo via e-mail. La richiesta non costituisce un ordine.'
  },
  sr:{
    repeat:'Нови упит за одобрену спецификацију',spec:'Нови упит за техничку проверу',
    receipt:'Примили смо ваш упит',arrival:'Ваљак је стигао у радионицу',processing:'Обрада је у току',
    quality:'У току је контрола квалитета',shipped:'Ваљак је отпремљен',expected:'Ажуриран је очекивани датум повратка',
    docs:'Доступан је нови документ',service:'Приближава се следећи сервис',sent:'Отворен је нови налог',
    received:'Потврђен је пријем ваљка',link:'Отвори пасош',prefs:'Обавештења можете да подесите на порталу.',
    confirm:'Прегледаћемо податке и одговорити вам имејлом. Овај упит није поруџбина.'
  }
};
function format(row){
  const {recipient,language,rollerId,action,day}=row;
  if(!languageValid(language)||!Object.hasOwn(messages[language],action)||!/^[a-f0-9-]{36}$/.test(rollerId)||
    !/^[^\s@,;<>]+@[^\s@,;<>]+$/.test(recipient))throw Error('Invalid mail data');
  const lang=language==='sr'?'sr-Cyrl':language;
  const m=messages[language],title=m[action],link='https://portal.rollertechnic.hr/r/'+rollerId;
  const tag='RT-'+rollerId.slice(0,8).toUpperCase();
  const stamp=day?new Intl.DateTimeFormat(lang,{dateStyle:'medium',timeZone:'UTC'}).format(Date.parse(day)):'';
  const info=tag+(stamp?' · '+stamp:'');
  const detail=action==='receipt'?m.confirm:row.category==='request'?'':m.prefs;
  return {from:'My Roller Technic <portal@mail.rollertechnic.hr>',to:[recipient],reply_to:'info@rollertechnic.hr',
    subject:title+' · '+tag,text:[title,info,detail,m.link,link,'Roller Technic d.o.o.'].filter(Boolean).join('\n\n'),
    html:`<!doctype html><html lang="${lang}"><body style="margin:0;background:#eff1f6;padding:24px 10px;font:16px/1.55 Arial,sans-serif;color:#343d5a">
    <div style="margin:auto;max-width:520px;padding:32px;background:#fff;border-radius:18px">
    <img src="https://rollertechnic.hr/images/rt-mail-logo.png" width="200" alt="Roller Technic">
    <h1 style="color:#0b2275;font-size:28px;line-height:1.25;margin:26px 0 12px">${title}</h1>
    <div style="width:60px;border-top:3px solid #da3932"></div><p><strong>${info}</strong></p>
    <p>${detail}</p><a href="${link}" style="display:inline-block;padding:10px 18px;background:#0b2275;border-radius:9px;color:white;text-decoration:none;font-weight:bold">${m.link}</a>
    <p style="margin:26px 0 0;padding-top:14px;border-top:1px solid #e1e5f0;font-size:13px">Roller Technic d.o.o. · info@rollertechnic.hr</p></div></body></html>`};
}

async function send(row,env){
  const sendMail=env.mailTransport||fetch;
  const response=await sendMail('https://api.resend.com/emails',{method:'POST',redirect:'error',signal:AbortSignal.timeout(8000),
    headers:{Authorization:'Bearer '+env.RESEND_API_KEY,'Content-Type':'application/json','Idempotency-Key':'rt-notice/'+row.id},
    body:JSON.stringify(format(row))});
  if(!response.ok || !(await response.json()).id)throw Error('Delivery pending');
}

// Acquire a short lease in one statement. Recheck membership, opt-in and
// reminder date immediately before sending. Retry within one day only.
export async function dispatch(env,limit=6) {
  if(!env.RESEND_API_KEY)return;
  const db=env.DB,clock=Date.now();
  const rows=await db.prepare("SELECT id FROM rt_outbox WHERE status='pending' AND next<=? ORDER BY next,id LIMIT ?")
    .bind(clock,limit).run();
  let n=0;
  for(const {id} of rows.results){
    if(n++&&!env.mailTransport)await new Promise(resolve=>setTimeout(resolve,600));
    const start=Date.now(),lease=start+60000;
    const row=await db.prepare(`UPDATE rt_outbox SET next=?,attempts=attempts+1
      WHERE id=? AND status='pending' AND next<=? RETURNING *`).bind(lease,id,start).first();
    if(!row)continue;
    let allowed=start-row.created<23*3600000 && await db.prepare(`SELECT 1 FROM rt_rollers r
      WHERE r.id=? AND r.companyId NOT IN (SELECT companyId FROM rt_trash)
      AND (?=? OR EXISTS(SELECT 1 FROM rt_members WHERE email=? AND companyId=r.companyId AND active=1))`)
      .bind(row.rollerId,row.recipient,owner(env),row.recipient).first();
    if(allowed && row.category!=='request'){
      allowed=options.includes(row.category) && await db.prepare('SELECT 1 FROM rt_notify WHERE email=? AND '+row.category+'=1')
        .bind(row.recipient).first();
      if(allowed&&row.category==='service')allowed=await db.prepare(`SELECT 1 FROM (${effectiveDue}) d
        WHERE d.id=? AND d.status<>'retired' AND d.due=? AND d.due>=?
        AND NOT EXISTS(SELECT 1 FROM rt_jobs WHERE rollerId=d.id AND received IS NULL)`)
        .bind(row.rollerId,row.day,today()).first();
    }
    let status=allowed?'sent':'cancelled';
    if(allowed)try{await send(row,env);}catch{status=row.attempts>=5?'failed':'pending';}
    const retry=Date.now()+[0,60000,600000,3600000,21600000,0][Math.min(row.attempts,5)];
    await db.prepare('UPDATE rt_outbox SET status=?,next=? WHERE id=? AND next=? AND status=\'pending\'').bind(status,retry,id,lease).run();
  }
}
