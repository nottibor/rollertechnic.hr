// Single-board pilot. The Worker authenticates the Access JWT and checks the origin
// and CSRF header before dispatch. A board member is a display name, never a grant.
import {containsRestricted,technicalOnly} from './operational.mjs';
const limit = 1536 * 1024;
const denial = 'Board access denied.';
const stale = 'Board changed. Reload before saving.';
const json = (body,status=200) => Response.json(body,{status,headers:{
  'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'
}});
class BoardError extends Error {
  constructor(status,message) { super(message); this.status=status; }
}
function check(value,status=400,message='Check the board format.') {
  if (!value) throw new BoardError(status,message);
}
function address(value) {
  const s = typeof value === 'string' ? value.trim().toLowerCase() : '';
  return s.length <= 254 && /^[a-z0-9._%+-]{1,64}@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/.test(s)
    && !s.startsWith('.') && !s.includes('..') && !s.includes('.@') ? s : '';
}
export function isSupplier(env,identity) {
  const email=address(identity);
  return !!email && email !== address(env?.ADMIN_EMAIL) &&
    typeof env?.SUPPLIER_EMAILS === 'string' && env.SUPPLIER_EMAILS.split(',').some(x=>address(x)===email);
}

async function body(request) {
  check(/^application\/json(?:;|$)/i.test(request.headers.get('content-type')||''),415,'Use JSON.');
  const message='Board exceeds the 1.5 MiB limit.';
  check(Number(request.headers.get('content-length')||0)<=limit,413,message);
  const reader=request.body?.getReader();
  check(reader);
  const parts=[];
  let size=0;
  while(true) {
    const {done,value}=await reader.read();
    if(done) break;
    if((size+=value.length)>limit) {
      await reader.cancel();
      throw new BoardError(413,message);
    }
    parts.push(value);
  }
  const payload=await new Response(new Blob(parts)).json().catch(()=>null);
  shape(payload,'revision board');
  check(Number.isSafeInteger(payload.revision)&&payload.revision>=0);
  return payload;
}

// Exact keys exclude credentials, access flags, attachment URLs and unrelated
// fields copied from raw Trello exports. All text must be rendered as text.
function shape(o,names) {
  const keys=names.split(' ');
  check(o && typeof o==='object' && !Array.isArray(o) && Object.keys(o).length===keys.length &&
    keys.every(k=>Object.hasOwn(o,k)));
}
function list(a,n) {
  check(Array.isArray(a) && a.length<=n);
  return a;
}
function validID(id) {
  return typeof id==='string' && /^[a-z0-9_-]{1,128}$/i.test(id) && !['__proto__','constructor','prototype'].includes(id);
}
function unique(items,max,keys) {
  const ids=new Set();
  for(const row of list(items,max)) {
    shape(row,keys);
    check(validID(row.id) && !ids.has(row.id));
    ids.add(row.id);
  }
  return ids;
}
function text(s,max=512,required=true) {
  check(typeof s==='string' && s.length<=max && (!required || s.trim()) &&
    !/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f\u202a-\u202e\u2066-\u2069]/.test(s));
}
function date(value) {
  if(value==='') return;
  check(typeof value==='string' && /^\d{4}-\d\d-\d\d(?:T\d\d:\d\d(?::\d\d(?:\.\d{1,6})?)?(?:Z|[+-]\d\d:\d\d)?)?$/.test(value)
    && Number.isFinite(Date.parse(value)) && new Date(value.slice(0,10)).toISOString().slice(0,10)===value.slice(0,10));
}
function validateLabels(items,max) {
  for(const l of list(items,max)) {
    shape(l,'name color'); text(l.name,512,false);
    check(typeof l.color==='string' && /^(?:[a-z0-9_-]{1,32}|#[a-f0-9]{3,8})?$/i.test(l.color));
  }
}
function validate(b) {
  const hasPalette=b!=null && Object.hasOwn(b,'palette');
  shape(b,'id title members lists cards'+(hasPalette?' palette':''));
  if(hasPalette) validateLabels(b.palette,500);
  check(validID(b.id));
  text(b.title);
  const members=unique(b.members,500,'id name');
  b.members.forEach(m=>text(m.name));
  const lists=unique(b.lists,250,'id title closed');
  check(lists.size);
  for(const l of b.lists) {
    text(l.title);
    check(typeof l.closed==='boolean');
  }
  unique(b.cards,5000,'id listId title description closed labels memberIds due start dueComplete checklists comments attachments fields ref');
  for(const c of b.cards) {
    check(lists.has(c.listId) && typeof c.closed==='boolean' && typeof c.dueComplete==='boolean');
    text(c.title); text(c.description,65536,false); text(c.ref,128,false);
    date(c.due); date(c.start);
    check(list(c.memberIds,500).every(id=>members.has(id)) && new Set(c.memberIds).size===c.memberIds.length);
    validateLabels(c.labels,100);
    unique(c.checklists,200,'id title items');
    for(const cl of c.checklists) {
      text(cl.title);
      unique(cl.items,2000,'id title done');
      for(const item of cl.items) {
        text(item.title);
        check(typeof item.done==='boolean');
      }
    }
    unique(c.comments,5000,'id author text at');
    for(const comment of c.comments) {
      text(comment.author); text(comment.text,65536); date(comment.at);
    }
    for(const file of list(c.attachments,1000)) {
      shape(file,'name'); text(file.name);
      check(!/^(?:[a-z][\w+.-]*:|\/\/)/i.test(file.name.trim()));
    }
    for(const f of list(c.fields,250)) {
      shape(f,'name value'); text(f.name); text(f.value,65536,false);
    }
  }
}

const editable = ok=>check(ok,403,'This change needs administrator access.');
function retained(before,after,visit) {
  const next=new Map(after.map(row=>[row.id,row]));
  for(const row of before) {
    editable(next.has(row.id));
    if(visit) visit(row,next.get(row.id));
  }
}
// Editors may archive, move and update jobs, but cannot replace the board,
// delete records, rewrite comment history or impersonate a reviewer.
const source=f=>f.name==='Trello card';
function forViewer(b,admin) {
  if(!b || admin)return b;
  // Only the administrator can follow a reference back to the original CRM.
  const view=structuredClone(b);
  for(const c of view.cards)c.fields=c.fields.filter(f=>!source(f));
  return view;
}
function editorChanges(previous,b,now) {
  editable(previous && b.id===previous.id && b.title===previous.title && b.members.length===previous.members.length);
  editable(previous.palette?.length===b.palette?.length);
  if(b.palette) editable(b.palette.every((l,i)=>l.name===previous.palette[i].name && l.color===previous.palette[i].color));
  retained(previous.members,b.members,(a,z)=>editable(a.name===z.name));
  retained(previous.lists,b.lists);
  retained(previous.cards,b.cards,(a,z)=>{
    editable(a.ref===z.ref);
    retained(a.checklists,z.checklists,(x,y)=>retained(x.items,y.items));
  });
  const old=new Map(previous.cards.map(c=>[c.id,c]));
  for(const c of b.cards) {
    const before=old.get(c.id);
    const files=before?.attachments||[];
    const comments=before?.comments||[];
    const fields=(before?.fields||[]).filter(f=>!source(f));
    editable(!c.fields.some(source));
    if(before)c.fields.push(...before.fields.filter(source));
    editable(files.length===c.attachments.length && files.every((v,i)=>v.name===c.attachments[i].name));
    editable(fields.every((v,i)=>v.name===c.fields[i]?.name));
    editable(comments.every((v,i)=>Object.keys(v).every(k=>v[k]===c.comments[i]?.[k])));
    for(const added of c.comments.slice(comments.length)) {
      added.author='Supplier';
      added.at=now;
    }
  }
}

const schema=[
  'CREATE TABLE IF NOT EXISTS rt_supplier_board (id INTEGER PRIMARY KEY CHECK(id=1), revision INTEGER NOT NULL, payload TEXT, marker TEXT)',
  'INSERT OR IGNORE INTO rt_supplier_board(id,revision) VALUES (1,0)',
  'CREATE TABLE IF NOT EXISTS rt_supplier_audit (revision INTEGER PRIMARY KEY, actor TEXT NOT NULL, savedAt TEXT NOT NULL)'
];
// Exclude disabled customers too. No customer data leaves this query.
const separate='NOT EXISTS (SELECT 1 FROM rt_members WHERE email=? COLLATE NOCASE)';
export async function supplierAPI(request,env,identity) {
  try {
    const db=env?.DB, owner=address(env?.ADMIN_EMAIL), email=address(identity);
    check(db && owner,503,'Board unavailable.');
    check(email,401,'Sign in first.');
    const admin=email===owner;
    check(admin || isSupplier(env,email),403,denial);
    check(new URL(request.url).pathname==='/api/supplier',404,'Unknown route.');
    check(['GET','POST'].includes(request.method),405,'Method not allowed.');
    const q=(sql,...args)=>args.length?db.prepare(sql).bind(...args):db.prepare(sql);
    const ready=await q("SELECT 1 FROM sqlite_master WHERE type='table' AND name='rt_supplier_audit'").first();
    if(!ready) {
      check(admin,403,denial);
      await db.batch(schema.map(sql=>q(sql)));
    }
    const current=await q('SELECT revision,payload FROM rt_supplier_board WHERE id=1 AND '+separate,email).first();
    check(current,403,denial);
    const previous=current.payload ? JSON.parse(current.payload) : null;
    if(request.method==='GET'){
      check(!containsRestricted(previous),422,technicalOnly);
      return json({admin,email,...(admin?{reviewOnly:!env.SUPPLIER_EMAILS}:{}),revision:current.revision,board:forViewer(previous,admin)});
    }

    const {revision,board}=await body(request);
    check(revision===current.revision,409,stale);
    validate(board);
    check(!containsRestricted(board),422,technicalOnly);
    const now=new Date().toISOString();
    if(!admin) editorChanges(previous,board,now);
    const serialized=JSON.stringify(board);
    check(new TextEncoder().encode(serialized).length<=limit,413,'Board exceeds the 1.5 MiB limit.');
    // D1 batches are atomic. A failed compare-and-set cannot append a misleading audit entry.
    const marker=crypto.randomUUID();
    const [write]=await db.batch([
      q('UPDATE rt_supplier_board SET revision=revision+1,payload=?,marker=? WHERE id=1 AND revision=? AND '+separate,
        serialized,marker,revision,email),
      q('INSERT INTO rt_supplier_audit SELECT revision,?,? FROM rt_supplier_board WHERE id=1 AND marker=?',email,now,marker)
    ]);
    check(write.meta.changes===1,409,stale);
    return json({admin,email,...(admin?{reviewOnly:!env.SUPPLIER_EMAILS}:{}),revision:revision+1,board:forViewer(board,admin)});
  } catch(e) {
    if(e instanceof BoardError) return json({error:e.message},e.status);
    return json({error:'Board unavailable.'},503);
  }
}
