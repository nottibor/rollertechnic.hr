// Identity and same-origin checks are enforced by the Worker before calling api().
// D1 is authoritative for memberships, revisions and private document access.
import {containsRestricted,restrictedText,technicalOnly} from './operational.mjs';
import {sendInvitation} from './invitation.mjs';
const schema = [
  'CREATE TABLE IF NOT EXISTS rt_companies (id TEXT PRIMARY KEY, name TEXT NOT NULL, nameKey TEXT UNIQUE NOT NULL)',
  'CREATE TABLE IF NOT EXISTS rt_members (email TEXT PRIMARY KEY, companyId TEXT NOT NULL REFERENCES rt_companies, active INTEGER NOT NULL)',
  'CREATE TABLE IF NOT EXISTS rt_grants (email TEXT NOT NULL, companyId TEXT NOT NULL, active INTEGER NOT NULL, changedBy TEXT NOT NULL, changedAt TEXT NOT NULL)',
  'CREATE TABLE IF NOT EXISTS rt_rollers (id TEXT PRIMARY KEY, companyId TEXT NOT NULL REFERENCES rt_companies, refKey TEXT NOT NULL, revision INTEGER NOT NULL, marker TEXT NOT NULL, UNIQUE(companyId,refKey))',
  'CREATE TABLE IF NOT EXISTS rt_specs (rollerId TEXT NOT NULL REFERENCES rt_rollers, revision INTEGER NOT NULL, spec TEXT NOT NULL, internal TEXT NOT NULL, changedBy TEXT NOT NULL, changedAt TEXT NOT NULL, PRIMARY KEY(rollerId,revision))',
  'CREATE TABLE IF NOT EXISTS rt_approvals (rollerId TEXT NOT NULL, revision INTEGER NOT NULL, approvedBy TEXT NOT NULL, approvedAt TEXT NOT NULL, PRIMARY KEY(rollerId,revision), FOREIGN KEY(rollerId,revision) REFERENCES rt_specs)',
  'CREATE TABLE IF NOT EXISTS rt_events (id TEXT PRIMARY KEY, rollerId TEXT NOT NULL REFERENCES rt_rollers, date TEXT NOT NULL, text TEXT NOT NULL, actor TEXT NOT NULL, staff INTEGER NOT NULL, createdAt TEXT NOT NULL, UNIQUE(rollerId,date,text))',
  'CREATE TABLE IF NOT EXISTS rt_files (id TEXT PRIMARY KEY, rollerId TEXT NOT NULL, revision INTEGER NOT NULL, name TEXT NOT NULL, date TEXT NOT NULL, size INTEGER NOT NULL, store TEXT NOT NULL, digest TEXT NOT NULL, UNIQUE(rollerId,digest), FOREIGN KEY(rollerId,revision) REFERENCES rt_specs)',
  'CREATE TABLE IF NOT EXISTS rt_pdf (id TEXT PRIMARY KEY REFERENCES rt_files, body BLOB NOT NULL)',
  'CREATE TABLE IF NOT EXISTS rt_requests (id TEXT PRIMARY KEY, rollerId TEXT NOT NULL, revision INTEGER NOT NULL, quantity INTEGER NOT NULL CHECK(quantity BETWEEN 1 AND 9999), note TEXT NOT NULL, createdAt TEXT NOT NULL, actor TEXT NOT NULL, staff INTEGER NOT NULL, closedAt TEXT, closedBy TEXT, FOREIGN KEY(rollerId,revision) REFERENCES rt_approvals)',
  'CREATE TABLE IF NOT EXISTS rt_trash (companyId TEXT PRIMARY KEY REFERENCES rt_companies, deletedAt TEXT NOT NULL, deletedBy TEXT NOT NULL, token TEXT UNIQUE NOT NULL)',
  'CREATE TABLE IF NOT EXISTS rt_access_log (id TEXT PRIMARY KEY, companyId TEXT NOT NULL, email TEXT NOT NULL, prior TEXT NOT NULL, action TEXT NOT NULL, language TEXT NOT NULL, delivery TEXT NOT NULL, createdAt TEXT NOT NULL, actor TEXT NOT NULL)',
  'CREATE INDEX IF NOT EXISTS rt_mail_log ON rt_access_log(email,createdAt DESC)',
  'CREATE UNIQUE INDEX IF NOT EXISTS rt_pending_requests ON rt_requests(rollerId,revision,quantity,note) WHERE closedAt IS NULL',
  // Historical notes have no reliable return date. Keep them separate from measured jobs.
  `CREATE TABLE IF NOT EXISTS rt_jobs (
    id TEXT PRIMARY KEY, rollerId TEXT NOT NULL REFERENCES rt_rollers,
    kind TEXT NOT NULL CHECK(kind IN ('service','production')), sent TEXT NOT NULL, received TEXT,
    note TEXT NOT NULL, supplier TEXT NOT NULL, actor TEXT NOT NULL, staff INTEGER NOT NULL, createdAt TEXT NOT NULL,
    closedBy TEXT, closedStaff INTEGER, closedAt TEXT,
    CHECK(received IS NULL OR received>=sent)
  )`,
  'CREATE INDEX IF NOT EXISTS rt_job_history ON rt_jobs(rollerId,received)',
  'CREATE UNIQUE INDEX IF NOT EXISTS rt_open_job ON rt_jobs(rollerId) WHERE received IS NULL'
];

const uuid = () => crypto.randomUUID();
const now = () => new Date().toISOString();
const pdfMax = env => env.FILES ? 10*1024*1024 : 1536*1024;
const privateHeaders = {'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'};
const json = (data,status=200) => Response.json(data,{status,headers:privateHeaders});
const done = id => json({ok:true,id});
class Failure extends Error {
  constructor(status,message) { super(message); this.status=status; }
}
function check(ok,status=400,message='Check the supplied values.') {
  if (!ok) throw new Failure(status,message);
}
function conflict(result,message='Record changed or already exists. Refresh and retry.') {
  check(result.meta.changes===1,409,message);
}
const unavailable = 'Portal storage is unavailable.';
const denied = 'Access has not been granted.';
const missing = 'Record not found.';
function field(value,length,required=false,multiline=false) {
  if(value===undefined && !required) return '';
  check(typeof value==='string' && value.length<=length);
  const s=value.trim();
  check((!required || s) && !/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f\u202a-\u202e\u2066-\u2069]/.test(s));
  if(!multiline) check(!/[\r\n\t]/.test(s));
  return s;
}
const nameKey = s => s.normalize('NFKC').toLowerCase().replace(/\s+/g,' ').trim();
const validEmail = s => typeof s==='string' && s.length<=254 && /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]{1,64}@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/.test(s)
  && !s.startsWith('.') && !s.includes('..') && !s.includes('.@');
function date(value,required=false) {
  const s=field(value,10,required);
  if (!s) return '';
  check(/^\d{4}-\d\d-\d\d$/.test(s) && Number.isFinite(Date.parse(s)) &&
        new Date(s).toISOString().slice(0,10)===s,400,'Check the date.');
  return s;
}
function spec(body) {
  const out = {ref:field(body.ref,90,true)};
  for (const k of ['machine','cover','hardness','size','diameter']) out[k]=field(body[k],160);
  // Optional measurements live inside the existing immutable specification.
  // They cannot change without creating a new revision for engineering review.
  out.construction=field(body.construction,6);
  check(['','roller','sleeve'].includes(out.construction));
  out.innerDiameter=field(body.innerDiameter,11);
  if(out.innerDiameter){
    const inner=Number(out.innerDiameter.replace(',','.'));
    check(out.construction && /^\d{1,6}(?:[.,]\d{1,4})?$/.test(out.innerDiameter) && inner>0);
    // Keep unstructured legacy dimension strings. Compare only explicit diameters.
    const original=out.size.match(/^[Øø⌀]\s*(\d+(?:[.,]\d+)?)\s*(?:mm)?\s*(?:[x×]\s*\d+(?:[.,]\d+)?\s*(?:mm)?)?$/i);
    const current=out.diameter.match(/^[Øø⌀]?\s*(\d+(?:[.,]\d+)?)\s*(?:mm)?$/i);
    for(const match of [original,current])if(match)check(inner<Number(match[1].replace(',','.')));
  }
  out.status=body.status===undefined?'active':body.status;
  check(['active','inspection','repair','ready','retired'].includes(out.status));
  out.due=date(body.due);
  return out;
}
function revision(n) {
  check(Number.isSafeInteger(n) && n>0,400,'Supply the current revision.');
  return n;
}
async function bounded(req,max) {
  const length=Number(req.headers.get('content-length')||0);
  check(length<=max,413,'File or request is too large.');
  // Workers supplies the length of fixed-length requests. Avoid reading and
  // reassembling the multipart body twice. Bound chunked bodies as they arrive.
  if(length>0) return req;
  const reader=req.body?.getReader();
  check(reader);
  let size=0;
  const parts=[];
  for (;;) {
    const {done,value}=await reader.read();
    if(done) break;
    if ((size+=value.length)>max) {
      await reader.cancel();
      throw new Failure(413,'File or request is too large.');
    }
    parts.push(value);
  }
  return new Response(new Blob(parts),{headers:{'Content-Type':req.headers.get('content-type')||''}});
}
async function input(req) {
  check(/^application\/json(?:;|$)/i.test(req.headers.get('content-type')||''),415,'Use JSON.');
  const data=await (await bounded(req,65536)).json().catch(()=>null);
  check(data && typeof data==='object' && !Array.isArray(data));
  return data;
}
async function documentInput(request,max) {
  check(/^multipart\/form-data;/i.test(request.headers.get('content-type')||''),415,'Use a PDF attachment.');
  const form=await (await bounded(request,max+8192)).formData().catch(()=>null);
  const f=form?.get('file');
  check(f && typeof f.arrayBuffer==='function' && [...form].length===1);
  const name=field(f.name,180,true);
  check(!restrictedText(name),422,technicalOnly);
  check(f.size<=max,413,'PDF exceeds the file limit.');
  check(/^[^\\/:]+\.pdf$/i.test(name) && f.type==='application/pdf',415,'Use a PDF attachment.');
  const bytes=await f.arrayBuffer();
  const decoder=new TextDecoder();
  check(/^%PDF-(1\.[0-7]|2\.0)\b/.test(decoder.decode(bytes.slice(0,12))) &&
    /%%EOF\s*$/.test(decoder.decode(bytes.slice(-1024))),415,'Check the PDF format.');
  return {name,bytes};
}

async function initialize(db,admin) {
  const markers=await db.prepare("SELECT COUNT(*) AS n, MAX(name='rt_open_job') AS jobs FROM sqlite_master WHERE type='index' AND name IN ('rt_mail_log','rt_pending_requests','rt_open_job')").first();
  if(markers?.n===3)return true;
  // Let existing members continue using passports while an administrator is
  // yet to initialise the new jobs table. No schema writes by customers.
  if(!admin && markers?.n===2 && !markers.jobs)return false;
  check(admin,403,denied);
  await db.batch(schema.map(s=>db.prepare(s)));
  return true;
}

// A random marker couples a successful optimistic update and its immutable
// revision in one transactional D1 batch. Stale writes can create no snapshots.
function saveSpec(q,id,companyId,body,email,create,ctx) {
  const item=spec(body), marker=uuid();
  const internal=field(body.internal,4000,false,true);
  return [
    create ? q('INSERT OR IGNORE INTO rt_rollers SELECT ?,id,?,1,? FROM rt_companies WHERE id=? AND '+ctx.scope('id'),
        id,nameKey(item.ref),marker,companyId,...ctx.args)
      : q('UPDATE OR IGNORE rt_rollers SET refKey=?,revision=revision+1,marker=? WHERE id=? AND companyId=? AND revision=? AND companyId '+visibleCompany,
        nameKey(item.ref),marker,id,companyId,revision(body.revision)),
    q('INSERT INTO rt_specs(rollerId,revision,spec,internal,changedBy,changedAt) SELECT id,revision,?,?,?,? FROM rt_rollers WHERE id=? AND marker=?',
      JSON.stringify(item),internal,email,now(),id,marker)
  ];
}
// Only explicitly supported technical fields can leave a specification.
function readSpec(raw) {
  const item=JSON.parse(raw);
  const safe=Object.fromEntries(['ref','machine','cover','hardness','size','diameter','status','due']
    .map(k=>[k,typeof item[k]==='string'&&!restrictedText(item[k])?item[k]:'']));
  if(['roller','sleeve'].includes(item.construction)){
    safe.construction=item.construction;
    if(typeof item.innerDiameter==='string'&&/^\d{1,6}(?:[.,]\d{1,4})?$/.test(item.innerDiameter))
      safe.innerDiameter=item.innerDiameter;
  }
  return safe;
}
const inviteEnabled=env=>typeof env.RESEND_API_KEY==='string' && !!env.RESEND_API_KEY.trim();
const visibleCompany='NOT IN (SELECT companyId FROM rt_trash)';
export const activeCompany='SELECT companyId FROM rt_members WHERE email=? AND active=1 AND companyId '+visibleCompany;

async function trashCompany(ctx,company,action,body) {
  const {q,db,email}=ctx, name=field(body.name,120,true);
  if(action==='restore'){
    const r=await q('DELETE FROM rt_trash WHERE companyId=? AND EXISTS (SELECT 1 FROM rt_companies WHERE id=? AND name=?)',
      company,company,name).run();
    conflict(r);
    // Restoring a company never restores old login rights.
  }else{
    const stamp=now(), token=uuid();
    const [moved]=await db.batch([
      q('INSERT OR IGNORE INTO rt_trash SELECT id,?,?,? FROM rt_companies WHERE id=? AND name=?',
        stamp,email,token,company,name),
      q('INSERT INTO rt_grants SELECT email,companyId,0,?,? FROM rt_members WHERE companyId=? AND active=1 AND '+
        'EXISTS (SELECT 1 FROM rt_trash WHERE token=?)',email,stamp,company,token),
      q('UPDATE rt_members SET active=0 WHERE companyId=? AND EXISTS (SELECT 1 FROM rt_trash WHERE token=?)',
        company,token)
    ]);
    conflict(moved);
  }
  return done(company);
}

async function membership(ctx,path,body){
  const {env,db,q,email:admin}=ctx;
  const preview=path==='/api/invitations/test', resend=path==='/api/members/resend', change=path==='/api/members/change';
  const company=preview?'':field(body.companyId,36,true);
  const old=preview?admin:field(body.email,254,true).toLowerCase();
  const member=change?field(body.newEmail,254,true).toLowerCase():old;
  check(validEmail(member) && validEmail(old) && (preview || (member!==admin && old!==admin)));
  check(!change || member!==old);
  const active=preview||resend||body.active;
  check(typeof active==='boolean');
  if(active){
    check(path!=='/api/members'||body.invite===true,400,'Confirm the invitation.');
    check(['hr','en','de','it','sr'].includes(body.language));
    check(inviteEnabled(env),503,'Email invitations are unavailable.');
  }
  const stamp=now(), id=uuid(), language=active?body.language:'', status=active?'pending':'';
  const kind=preview?'test':resend?'resend':change?'change':active?'grant':'disable';
  const cooldown=new Date(Date.now()-60000).toISOString();
  // Only a successful reservation can mutate a membership, create audit events,
  // or send mail. D1 batches commit atomically, even for two simultaneous edits.
  const args=[id,company,member,old,kind,language,status,stamp,admin];
  let sql='INSERT INTO rt_access_log (id,companyId,email,prior,action,language,delivery,createdAt,actor) '+
    'SELECT ?,?,?,?,?,?,?,?,? WHERE 1';
  if(!preview){
    sql+=' AND EXISTS(SELECT 1 FROM rt_companies WHERE id=? AND id '+visibleCompany+')';
    args.push(company);
    if(change||resend||!active){
      sql+=' AND EXISTS(SELECT 1 FROM rt_members WHERE email=? AND companyId=? AND active=?)';
      args.push(old,company,change?Number(active):1);
    }
    if(change||kind==='grant'){
      sql+=' AND NOT EXISTS(SELECT 1 FROM rt_members WHERE email=?'+(change?'':' AND (companyId<>? OR active=1)')+')';
      args.push(member);
      if(!change)args.push(company);
      sql+=' AND NOT EXISTS(SELECT 1 FROM rt_grants WHERE email=? AND companyId<>?)';
      args.push(member,company);
    }
  }
  if(resend||preview){
    sql+=" AND NOT EXISTS(SELECT 1 FROM rt_access_log WHERE email=? AND delivery IN ('pending','sent') AND createdAt>?)";
    args.push(member,cooldown);
  }
  const batch=[q(sql,...args)];
  if(!(resend||preview)){
    if(change){
      batch.push(q('UPDATE rt_members SET email=? WHERE email=? AND companyId=? AND EXISTS (SELECT 1 FROM rt_access_log WHERE id=?)',member,old,company,id),
        q('INSERT INTO rt_grants SELECT prior,companyId,0,actor,createdAt FROM rt_access_log WHERE id=?',id));
    }else{
      batch.push(q('INSERT INTO rt_members SELECT email,companyId,? FROM rt_access_log WHERE id=? '+
        'ON CONFLICT(email) DO UPDATE SET active=excluded.active WHERE rt_members.companyId=excluded.companyId',Number(active),id));
    }
    batch.push(q('INSERT INTO rt_grants SELECT email,companyId,?,actor,createdAt FROM rt_access_log WHERE id=?',Number(active),id));
  }
  const [result]=await db.batch(batch);
  if(!result.meta.changes && (resend||preview) && await q("SELECT 1 FROM rt_access_log WHERE email=? AND delivery IN ('pending','sent') AND createdAt>?",member,cooldown).first())
    throw new Failure(429,'Wait one minute before sending again.');
  conflict(result,'Check the company, address and current access.');
  if(!active)return done();
  const org=preview?{name:'Roller Technic d.o.o.'}:await q('SELECT name FROM rt_companies WHERE id=? AND id=('+activeCompany+')',company,member).first();
  let delivery='failed';
  if(org)try {
    await sendInvitation({to:member,company:org.name,language,idempotencyKey:'rt-portal/'+id,apiKey:env.RESEND_API_KEY},env.mailTransport);
    delivery='sent';
  }catch { /* The saved assignment remains visible for a manual resend or revocation. */ }
  await q('UPDATE rt_access_log SET delivery=? WHERE id=?',delivery,id).run();
  return json({ok:true,delivery});
}

async function state(ctx) {
  const {db,q,admin,email,scope,args,env}=ctx;
  const queries=[
    q('SELECT id,name FROM rt_companies WHERE '+scope('id')+' ORDER BY nameKey',...args),
    q('SELECT r.id,r.companyId,r.revision,s.spec,'+
      (admin?'s.internal,a.approvedBy':'CASE WHEN a.approvedBy IS NOT NULL THEN \'Roller Technic\' END AS approvedBy')+
      ',a.approvedAt FROM rt_rollers r JOIN rt_specs s ON s.rollerId=r.id AND s.revision=r.revision '+
      'LEFT JOIN rt_approvals a ON a.rollerId=r.id AND a.revision=r.revision WHERE '+scope('r.companyId')+' ORDER BY r.refKey',...args),
    q('SELECT e.id,e.rollerId,e.date,e.text,'+
      (admin?'e.actor':"CASE WHEN e.staff THEN 'Roller Technic' ELSE 'Customer' END")+
      ' AS author FROM rt_events e JOIN rt_rollers r ON r.id=e.rollerId WHERE '+scope('r.companyId')+
      ' ORDER BY e.date DESC,e.createdAt DESC',...args),
    q('SELECT f.id,f.rollerId,f.name,f.date,f.size FROM rt_files f JOIN rt_rollers r ON r.id=f.rollerId WHERE '+
      scope('r.companyId')+' ORDER BY f.revision DESC',...args),
    q('SELECT x.id,x.rollerId,x.revision,x.quantity,x.note,substr(x.createdAt,1,10) AS date,x.closedAt IS NOT NULL AS closed,'+
      (admin?'x.actor':"CASE WHEN x.staff THEN 'Roller Technic' ELSE 'Customer' END")+
      ' AS author FROM rt_requests x JOIN rt_rollers r ON r.id=x.rollerId WHERE '+scope('r.companyId')+
      ' ORDER BY x.createdAt DESC',...args),
    // Never select supplier names or account identifiers for a customer.
    !ctx.jobsReady?q('SELECT 1 WHERE 0'):q('SELECT j.id,j.rollerId,j.kind,j.sent,j.received,j.note,'+
      (admin ? "j.supplier,j.actor AS author,coalesce(j.closedBy,'')" :
        "CASE WHEN j.staff THEN 'Roller Technic' ELSE 'Customer' END AS author,"+
        "CASE WHEN j.received IS NULL THEN '' WHEN j.closedStaff THEN 'Roller Technic' ELSE 'Customer' END")+
      ' AS closedBy FROM rt_jobs j JOIN rt_rollers r ON r.id=j.rollerId WHERE '+scope('r.companyId')+
      ' ORDER BY j.sent DESC,j.createdAt DESC,j.rowid DESC',...args)
  ];
  if(admin) queries.push(
    q("SELECT m.email,m.companyId,m.active,l.delivery,l.language,l.createdAt AS invitedAt FROM rt_members m "+
      "LEFT JOIN rt_access_log l ON m.active=1 AND l.id=(SELECT id FROM rt_access_log WHERE email=m.email AND companyId=m.companyId AND delivery<>'' ORDER BY createdAt DESC,rowid DESC LIMIT 1) "+
      "WHERE m.companyId "+visibleCompany+" ORDER BY m.email"),
    q('SELECT c.id,c.name,t.deletedAt FROM rt_companies c JOIN rt_trash t ON c.id=t.companyId ORDER BY t.deletedAt DESC'));
  const [companies,specs,events,files,requests,jobs,members,deletedCompanies]=(await db.batch(queries)).map(r=>r.results);
  check(admin || companies.length,403,denied);
  const rollers=specs.map(({spec,approvedBy,approvedAt,...r})=>({
    ...r,...readSpec(spec),approvedBy:approvedBy || '',approvedAt:approvedAt?.slice(0,10)||'',events:[],files:[],requests:[],jobs:[]
  }));
  if(admin)for(const r of rollers)if(restrictedText(r.internal))r.internal='';
  const index=new Map(rollers.map(r=>[r.id,r]));
  for (const {rollerId,author,...e} of events) if(!restrictedText(e.text)) index.get(rollerId)?.events.push({...e,by:author});
  for (const {rollerId,...f} of files) if(!restrictedText(f.name)) index.get(rollerId)?.files.push(f);
  for (const {rollerId,author,closed,...x} of requests) index.get(rollerId)?.requests.push({...x,note:restrictedText(x.note)?'':x.note,by:author,closed:!!closed});
  for (const {rollerId,author,...job} of jobs) {
    if(restrictedText(job.note)) job.note='';
    if(admin && restrictedText(job.supplier)) job.supplier='';
    index.get(rollerId)?.jobs.push({...job,by:author});
  }
  const out={email,admin,companies,rollers,filesMax:pdfMax(env),jobsReady:ctx.jobsReady};
  if(admin){
    out.members=members.map(m=>({...m,active:!!m.active}));
    out.deletedCompanies=deletedCompanies;
    out.invitations=inviteEnabled(env);
    out.manualAccess=env.MANUAL_ACCESS===true;
  }
  return json(out);
}

async function appendFile(ctx,id,request) {
  const {q,db,env,email}=ctx;
  const curr=await q('SELECT revision FROM rt_rollers WHERE id=? AND companyId '+visibleCompany,id).first();
  check(curr,404,missing);
  const {name,bytes}=await documentInput(request,pdfMax(env));
  const fileId=uuid(), stamp=now(), store=env.FILES?'r2':'db';
  const key='roller-docs/'+fileId;
  let digest;
  if(env.FILES) {
    // A single-part R2 upload already produces an ETag. Use it only as a
    // duplicate hint for this roller, never as an access credential.
    const object=await env.FILES.put(key,bytes);
    check(object?.etag,503,unavailable);
    digest='r2:'+object.etag;
  } else {
    const hash=await crypto.subtle.digest('SHA-256',bytes);
    digest=Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,'0')).join('');
  }
  // Supporting documents are part of the revision under review. Adding a
  // document advances the revision, without changing the prior sign-off.
  const jobs=[
    q('UPDATE rt_rollers SET revision=revision+1,marker=? WHERE id=? AND revision=? '+
      'AND NOT EXISTS (SELECT 1 FROM rt_files WHERE rollerId=? AND digest=?) AND companyId '+visibleCompany,fileId,id,curr.revision,id,digest),
    q('INSERT INTO rt_specs(rollerId,revision,spec,internal,changedBy,changedAt) SELECT r.id,r.revision,s.spec,s.internal,?,? FROM rt_rollers r JOIN rt_specs s '+
      'ON s.rollerId=r.id AND s.revision=r.revision-1 WHERE r.id=? AND r.marker=?',email,stamp,id,fileId),
    q('INSERT INTO rt_files SELECT ?,id,revision,?,?,?,?,? FROM rt_rollers WHERE id=? AND marker=?',
      fileId,name,stamp.slice(0,10),bytes.byteLength,store,digest,id,fileId)
  ];
  if(!env.FILES) jobs.push(q('INSERT INTO rt_pdf SELECT id,? FROM rt_files WHERE id=?',bytes,fileId));
  try {
    const [result]=await db.batch(jobs);
    conflict(result,'Document already present or record changed. Refresh and retry.');
  } catch(err) {
    // A response can fail after a commit. Never remove a referenced object.
    if(env.FILES && !await q('SELECT 1 FROM rt_files WHERE id=?',fileId).first()) await env.FILES.delete(key);
    throw err;
  }
  return done(fileId);
}

async function download(ctx,id) {
  const {env,q,scope,args}=ctx;
  const f=await q('SELECT f.name,f.size,f.store FROM rt_files f JOIN rt_rollers r ON r.id=f.rollerId '+
    'WHERE f.id=? AND '+scope('r.companyId'),id,...args).first();
  check(f && !restrictedText(f.name),404,missing);
  let body;
  if (f.store==='r2') body=(await env.FILES?.get('roller-docs/'+id))?.body;
  else {
    const row=await q('SELECT body FROM rt_pdf WHERE id=?',id).first();
    if (row) body=new Uint8Array(row.body);
  }
  check(body,503,unavailable);
  const name=encodeURIComponent(f.name).replace(/['()*]/g,x=>'%'+x.charCodeAt(0).toString(16));
  return new Response(body,{headers:{...privateHeaders,
    'Content-Type':'application/octet-stream',
    'Content-Disposition':"attachment; filename=\"roller-document.pdf\"; filename*=UTF-8''"+name,
    'Content-Security-Policy':"default-src 'none'; sandbox",
    'Cross-Origin-Resource-Policy':'same-origin'
  }});
}

// Store the two local calendar days separately from the actual time of each entry.
function jobDate(value) {
  const day=date(value,true);
  const civil=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Zagreb',year:'numeric',month:'2-digit',day:'2-digit'});
  check(day>='0001-01-01' && day<=civil.format(Date.now()),400,'Check the date.');
  return day;
}

async function startJob(ctx,roller,body) {
  const {q,db,email,admin,scope,args}=ctx;
  check(admin || !Object.hasOwn(body,'supplier'),403,denied);
  check(Object.keys(body).every(k=>['sent','kind','note','supplier'].includes(k)));
  check(['service','production'].includes(body.kind));
  const id=uuid(),sent=jobDate(body.sent);
  const note=field(body.note,4000,false,true),supplier=field(body.supplier,100);
  // An open job extends to today. It cannot precede an existing return or
  // overlap another open job. Sending it out again on the return day is valid.
  const [visible,write]=await db.batch([
    q('SELECT id FROM rt_rollers WHERE id=? AND '+scope('companyId'),roller,...args),
    q('INSERT INTO rt_jobs(id,rollerId,kind,sent,note,supplier,actor,staff,createdAt) '+
      'SELECT ?,r.id,?,?,?,?,?,?,? FROM rt_rollers r WHERE r.id=? AND '+scope('r.companyId')+
      ' AND NOT EXISTS (SELECT 1 FROM rt_jobs j WHERE j.rollerId=r.id AND (j.received IS NULL OR j.received>?))',
      id,body.kind,sent,note,supplier,email,Number(admin),now(),roller,...args,sent)
  ]);
  check(visible.results.length,404,missing);
  conflict(write,'Another job is open or overlaps this date.');
  return done(id);
}

async function changeJob(ctx,id,action,body) {
  const {q,db,email,admin,scope,args}=ctx;
  const target=' WHERE id=? AND rollerId IN (SELECT id FROM rt_rollers WHERE '+scope('companyId')+')';
  let update,received;
  if(action==='supplier') {
    check(admin,403,denied);
    check(Object.keys(body).every(k=>k==='supplier'||k==='previous') && Object.keys(body).length===2);
    update=q('UPDATE rt_jobs SET supplier=?'+target+' AND supplier=?',
      field(body.supplier,100),id,...args,field(body.previous,100));
  }else{
    check(Object.keys(body).every(k=>k==='received'));
    received=jobDate(body.received);
    update=q('UPDATE rt_jobs SET received=?,closedBy=?,closedStaff=?,closedAt=?'+target+
      ' AND received IS NULL AND sent<=?',received,email,Number(admin),now(),id,...args,received);
  }
  const [visible,write]=await db.batch([q('SELECT sent FROM rt_jobs'+target,id,...args),update]);
  check(visible.results.length,404,missing);
  if(received)check(received>=visible.results[0].sent,400,'Receipt cannot precede dispatch.');
  conflict(write,'Job already closed or changed. Refresh and retry.');
  return done(id);
}

async function post(ctx,path,request) {
  const {q,db,email,admin,scope,args}=ctx;
  const match=path.match(/^\/api\/rollers\/([a-f0-9-]{36})(?:\/(events|files|approve|requests|jobs))?$/);
  const job=path.match(/^\/api\/jobs\/([a-f0-9-]{36})\/(close|supplier)$/);
  const id=match?.[1], op=match?.[2];
  check(admin || path==='/api/rollers' || op==='events' || op==='requests' || op==='jobs' || job?.[2]==='close',
    403,'Administrator access required.');
  if(job || op==='jobs')check(ctx.jobsReady,503,unavailable);
  if (op==='files') return appendFile(ctx,id,request);
  const body=await input(request);
  // Access identities aren't free text. Reject stale forms before any writes.
  if(['/api/members','/api/members/change','/api/members/resend','/api/invitations/test'].includes(path))
    return membership(ctx,path,body);
  const removal=path.match(/^\/api\/companies\/([a-f0-9-]{36})\/(delete|restore)$/);
  if(removal)return trashCompany(ctx,removal[1],removal[2],body);
  {
    // A generated ID can include a sequence such as '-cad2-'. Apply content
    // checks to user-entered values, not to a structurally valid company UUID.
    const {companyId,...technical}=body;
    if(companyId!==undefined) check(/^[a-f0-9-]{36}$/.test(companyId)||!restrictedText(companyId),422,technicalOnly);
    check(!containsRestricted(technical) && !Object.keys(body).some(k=>restrictedText(k)||
      /price|cost|profit|margin|markup|discount|invoice|currency|amount|ratePer|unitRate|subtotal/i.test(k)),422,technicalOnly);
  }
  if(op==='jobs')return startJob(ctx,id,body);
  if(job)return changeJob(ctx,job[1],job[2],body);
  if (path==='/api/companies') {
    const name=field(body.name,120,true), company=uuid();
    conflict(await q('INSERT OR IGNORE INTO rt_companies VALUES (?,?,?)',company,name,nameKey(name)).run());
    return done(company);
  }
  // A request asks for a quote. It never places an order or authorises payment.
  const closeId=path.match(/^\/api\/requests\/([a-f0-9-]{36})\/close$/)?.[1];
  if(closeId) {
    check(admin,403,'Administrator access required.');
    conflict(await q('UPDATE rt_requests SET closedAt=?,closedBy=? WHERE id=? AND closedAt IS NULL AND rollerId IN (SELECT id FROM rt_rollers WHERE companyId '+visibleCompany+')',
      now(),email,closeId).run(),'Request already closed or unavailable.');
    return done(closeId);
  }
  if(op==='requests') {
    const token=uuid(),rev=revision(body.revision),qty=body.quantity,note=field(body.note,4000,false,true);
    check(Number.isInteger(qty) && qty>=1 && qty<=9999,400,'Enter a whole quantity from 1 to 9999.');
    // Check the tenant and the approved revision in the same atomic write, so
    // a concurrent edit or revocation cannot create an outdated request.
    const [a,b]=await db.batch([
      q('SELECT id FROM rt_rollers WHERE id=? AND '+scope('companyId'),id,...args),
      q('INSERT OR IGNORE INTO rt_requests (id,rollerId,revision,quantity,note,createdAt,actor,staff) '+
        'SELECT ?,r.id,r.revision,?,?,?,?,? FROM rt_rollers r JOIN rt_approvals a ON a.rollerId=r.id AND a.revision=r.revision '+
        'WHERE r.id=? AND r.revision=? AND '+scope('r.companyId'),token,qty,note,now(),email,Number(admin),id,rev,...args)
    ]);
    check(a.results.length,404,missing);
    conflict(b,'A matching request is open or the current revision needs approval.');
    return done(token);
  }
  if(op==='events') {
    const event=uuid(), day=date(body.date,true), text=field(body.text,4000,true,true);
    const [a,b]=await db.batch([
      q('SELECT id FROM rt_rollers WHERE id=? AND '+scope('companyId'),id,...args),
      q('INSERT OR IGNORE INTO rt_events SELECT ?,id,?,?,?,?,? FROM rt_rollers WHERE id=? AND '+scope('companyId'),
        event,day,text,email,Number(admin),now(),id,...args)
    ]);
    check(a.results.length,404,missing);
    conflict(b,'This event already exists.');
    return done(event);
  }
  if(op==='approve') {
    const rev=revision(body.revision);
    conflict(await q('INSERT OR IGNORE INTO rt_approvals SELECT id,revision,?,? FROM rt_rollers WHERE id=? AND revision=? AND companyId '+visibleCompany,
      email,now(),id,rev).run(),'Revision changed or already approved. Refresh and retry.');
    return done(id);
  }
  const create=path==='/api/rollers';
  check(create || id,404,missing);
  const record=create?uuid():id;
  let companyId=body.companyId;
  if(!admin){
    // Customers can create an unapproved first revision only. An active membership
    // is checked again in the INSERT, within the same batch as that revision.
    const fields=['companyId','ref','machine','cover','hardness','size','diameter','construction','innerDiameter','status','due'];
    check(create && Object.keys(body).every(k=>fields.includes(k)),403,denied);
    const membership=await q(activeCompany,email).first();
    check(membership && (companyId===undefined || companyId===membership.companyId),403,denied);
    companyId=membership.companyId;
  }
  const [write]=await db.batch(saveSpec(q,record,field(companyId,36,true),body,email,create,ctx));
  conflict(write,'Duplicate roller ID, unknown company or outdated revision. Refresh and retry.');
  return done(record);
}

export async function api(request,env,identity) {
  try {
    const owner=String(env?.ADMIN_EMAIL||'').trim().toLowerCase();
    const email=typeof identity==='string'?identity.trim().toLowerCase():'';
    const db=env?.DB;
    check(db && validEmail(owner),503,unavailable);
    check(validEmail(email),401,'Sign in first.');
    const admin=owner===email;
    const path=new URL(request.url).pathname;
    const jobsReady=await initialize(db,admin);
    const q=(sql,...v)=>v.length ? db.prepare(sql).bind(...v) : db.prepare(sql);
    if(!admin) check(await q(activeCompany,email).first(),403,denied);
    const scope=col=>admin?col+' '+visibleCompany:col+'=('+activeCompany+')';
    const ctx={env,db,q,admin,email,scope,jobsReady,args:admin?[]:[email]};
    if (request.method==='GET') {
      if(path==='/api/state') return await state(ctx);
      const id=path.match(/^\/api\/files\/([a-f0-9-]{36})$/)?.[1];
      if(id) return await download(ctx,id);
      throw new Failure(404,missing);
    }
    check(request.method==='POST',405,'Method not allowed.');
    return await post(ctx,path,request);
  } catch (error) {
    if(error instanceof Failure) return json({error:error.message},error.status);
    return json({error:unavailable},503);
  }
}

