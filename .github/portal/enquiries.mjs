// The public quote Worker only has a binding to the write-only RPC entrypoint.
// Portal members can read their own glasses enquiries, never the admin board.
import catalogue from '../i18n/eyewear.json' with {type:'json'};
import '../i18n/eye-form.js';
import {restrictedText,technicalOnly} from './operational.mjs';
import {languageValid} from './notifications.mjs';

const models=catalogue.flatMap(({model,variants})=>variants.map(({code})=>
  'uvex '+model+(code?' · '+code.split('+').map(c=>c.slice(0,4)+'.'+c.slice(4)).join(' + '):'')));
const stages=['new','review','waiting','sent','done'];
const uuid4=/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/;
const webDDL=`CREATE TABLE IF NOT EXISTS rt_web_enquiries (
  id TEXT PRIMARY KEY, kind TEXT NOT NULL, company TEXT NOT NULL, name TEXT NOT NULL,
  email TEXT NOT NULL, phone TEXT NOT NULL, title TEXT NOT NULL, note TEXT NOT NULL,
  quantity INTEGER, attachments INTEGER NOT NULL, createdAt TEXT NOT NULL)`;
export const enquiryDDL=[
  webDDL,
  `CREATE TABLE IF NOT EXISTS rt_glasses (
    id TEXT PRIMARY KEY, companyId TEXT NOT NULL REFERENCES rt_companies, actor TEXT NOT NULL,
    token TEXT NOT NULL, title TEXT NOT NULL, quantity INTEGER NOT NULL, details TEXT NOT NULL,
    note TEXT NOT NULL, createdAt TEXT NOT NULL, UNIQUE(companyId,actor,token))`,
  `CREATE TABLE IF NOT EXISTS rt_board (
    id TEXT PRIMARY KEY, stage TEXT NOT NULL, memo TEXT NOT NULL, version INTEGER NOT NULL, changedAt TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS rt_eye_mail (
    id TEXT PRIMARY KEY, enquiry TEXT NOT NULL REFERENCES rt_glasses, recipient TEXT NOT NULL,
    language TEXT NOT NULL, action TEXT NOT NULL, created INTEGER NOT NULL, attempts INTEGER NOT NULL DEFAULT 0,
    next INTEGER NOT NULL, status TEXT NOT NULL DEFAULT 'pending', UNIQUE(enquiry,recipient))`,
  'CREATE INDEX IF NOT EXISTS rt_glasses_company ON rt_glasses(companyId,createdAt DESC)',
  'CREATE INDEX IF NOT EXISTS rt_inbox_v1 ON rt_eye_mail(status,next)'
];

// Keep attachments and commercial details in the original office email.
// A customer's own idempotency key is scoped to web intake only.
export async function ingest(db,item){
  if(!item||typeof item!=='object')return false;
  const {id,kind,quantity,attachments}=item;
  if(typeof id!=='string'||!uuid4.test(id)||!['web','glasses'].includes(kind)||
    !Number.isInteger(attachments)||attachments<0||attachments>20||
    !(quantity===null || (Number.isInteger(quantity)&&quantity>=1&&quantity<=9999)))return false;
  for(const key of ['company','name','email','phone','title','note']){
    if(typeof item[key]!=='string'||item[key].length>(key==='note'?10000:key==='name'?501:250))return false;
  }
  if(!item.email||!item.name||!item.note)return false;
  const safe=s=>s.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g,'');
  // Common 'request a quote' phrases alone do not indicate commercial figures.
  const technical=s=>safe(s).split('\n').filter(line=>!restrictedText(line.replace(
    /\b(?:quote|quotation|ponud[uae]|offerta|angebot|devis|presupuesto|wycen[ęa])\b|报价|понуд[уае]/giu,''))).join('\n');
  // This table may be needed before the first administrator visit.
  await db.prepare(webDDL).run();
  const fields=[kind,safe(item.company),safe(item.name),item.email,safe(item.phone),
    technical(item.title),technical(item.note),quantity,attachments];
  const saved=await db.prepare(`INSERT INTO rt_web_enquiries
    (id,kind,company,name,email,phone,title,note,quantity,attachments,createdAt)
    VALUES(?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(id) DO NOTHING`)
    .bind(id,...fields,new Date().toISOString()).run();
  if(saved.meta.changes===1)return true;
  const same=await db.prepare(`SELECT id FROM rt_web_enquiries WHERE id=? AND kind=? AND company=? AND name=?
    AND email=? AND phone=? AND title=? AND note=? AND quantity IS ? AND attachments=?`).bind(id,...fields).first();
  return !!same;
}

const source=`WITH passport AS (
    SELECT *, 'repeat' AS kind FROM rt_requests UNION ALL SELECT *, 'spec' AS kind FROM rt_spec_requests
  ), cards AS (
    SELECT 'p-'||p.id AS id,p.kind,'portal' AS source,c.name AS company,'' AS name,p.actor AS email,
      '' AS phone,json_extract(s.spec,'$.ref') AS title,p.note,p.quantity,p.createdAt,p.rollerId,
      p.closedAt,0 AS attachments
    FROM passport p JOIN rt_rollers r ON r.id=p.rollerId JOIN rt_companies c ON c.id=r.companyId
    JOIN rt_specs s ON s.rollerId=r.id AND s.revision=p.revision
    WHERE c.id NOT IN (SELECT companyId FROM rt_trash)
    UNION ALL
    SELECT 'g-'||g.id,'glasses','portal',c.name,'',g.actor,'',g.title,g.note,g.quantity,g.createdAt,NULL,NULL,0
      FROM rt_glasses g JOIN rt_companies c ON c.id=g.companyId
      WHERE c.id NOT IN (SELECT companyId FROM rt_trash)
    UNION ALL
    SELECT 'w-'||id,kind,'website',company,name,email,phone,title,note,quantity,createdAt,NULL,NULL,attachments
      FROM rt_web_enquiries
  ) `;
export async function board({q,admin},check){
  check(admin,403);
  const {results}=await q(source+`SELECT c.*,coalesce(b.version,0) AS version,coalesce(b.memo,'') AS memo,
    CASE WHEN c.closedAt IS NOT NULL AND (b.id IS NULL OR b.changedAt<c.closedAt) THEN 'done'
      ELSE coalesce(b.stage,'new') END AS stage
    FROM cards c LEFT JOIN rt_board b ON b.id=c.id ORDER BY coalesce(b.changedAt,c.createdAt) DESC,c.id`).run();
  return {cards:results.map(({closedAt,...c})=>({...c,reference:'RT-'+c.id.slice(2).replaceAll('-','').slice(0,c.source==='website'?12:8).toUpperCase()}))};
}
export async function move({q,admin},id,body,{check,field}){
  check(admin,403);
  const {version,stage}=body,memo=field(body.memo,2000,false,true);
  check(stages.includes(stage)&&Number.isSafeInteger(version)&&version>=0&&typeof body.memo==='string');
  check(!restrictedText(memo),422,technicalOnly);
  // Compare-and-set. A stale tab can never undo another change or a private note.
  const write=await q(source+`INSERT INTO rt_board(id,stage,memo,version,changedAt)
    SELECT c.id,?,?,?,? FROM cards c LEFT JOIN rt_board b ON b.id=c.id
      WHERE c.id=? AND coalesce(b.version,0)=?
    ON CONFLICT(id) DO UPDATE SET stage=excluded.stage,memo=excluded.memo,
      version=excluded.version,changedAt=excluded.changedAt`,
    stage,memo,version+1,new Date().toISOString(),id,version).run();
  check(write.meta.changes===1,409);
  return {ok:true,version:version+1};
}
export async function glasses({q,admin,scope,args,email}) {
  const list=await q(`SELECT g.id,g.companyId,c.name AS company,g.actor AS email,g.title,
    g.quantity,g.note,g.details,g.createdAt FROM rt_glasses g JOIN rt_companies c ON c.id=g.companyId
    WHERE `+scope('g.companyId')+(admin?'':' AND g.actor=?')+' ORDER BY g.createdAt DESC LIMIT 100',
    ...args,...(admin?[]:[email])).run();
  return {models,requests:list.results.map(r=>({...r,details:JSON.parse(r.details)}))};
}
export async function createGlasses({q,db,env,admin,email,scope,args},body,check) {
  const {companyId,requestId,language,details}=body;
  check(typeof companyId==='string'&&typeof requestId==='string'&&uuid4.test(requestId)&&languageValid(language)&&
    Object.keys(body).every(k=>['companyId','requestId','language','details'].includes(k)));
  const note=globalThis.RTEyeForm.format(details,language,models);
  check(!!note);
  const id=crypto.randomUUID(),clock=Date.now(),office=env.ADMIN_EMAIL.trim().toLowerCase();
  const raw=JSON.stringify(details,Object.keys(details).sort());
  const reserve=(to,lang,action)=>q(`INSERT INTO rt_eye_mail(id,enquiry,recipient,language,action,created,next)
    SELECT ?,id,?,coalesce(?,(SELECT language FROM rt_notify WHERE email=?),'hr'),?,?,?
    FROM rt_glasses WHERE id=?`,crypto.randomUUID(),to,lang,office,action,clock,clock,id);
  const [found,write,prior]=await db.batch([
    q('SELECT id FROM rt_companies WHERE id=? AND '+scope('id'),companyId,...args),
    q(`INSERT INTO rt_glasses (id,companyId,actor,token,title,quantity,details,note,createdAt)
      SELECT ?,id,?,?,?,?,?,?,? FROM rt_companies WHERE id=? AND `+scope('id')+
      ' ON CONFLICT(companyId,actor,token) DO NOTHING',id,email,requestId,details.model||'uvex',
      details.quantity,raw,note,new Date(clock).toISOString(),companyId,...args),
    q('SELECT id,details FROM rt_glasses WHERE companyId=? AND actor=? AND token=? AND '+scope('companyId'),
      companyId,email,requestId,...args),
    reserve(office,null,'glasses'),...admin?[]:[reserve(email,language,'receipt')]
  ]);
  check(found.results.length,403);
  check(write.meta.changes===1||prior.results[0]?.details===raw,409);
  return {ok:true,id:prior.results[0].id};
}
