// node --test tests/verify-api.mjs (Node 24). All fixtures are fictional.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {createHash} from 'node:crypto';
import {api} from '../api.mjs';

function fixture(t) {
  const db=new DatabaseSync(':memory:');
  t.after(()=>db.close());
  db.exec('PRAGMA foreign_keys=ON');
  function prepare(sql,...params) {
    const run=()=>{
      const st=db.prepare(sql);
      const args=params.map(x=>x instanceof ArrayBuffer?new Uint8Array(x):x);
      if(st.columns().length) return {results:st.all(...args),meta:{changes:0}};
      return {meta:st.run(...args),results:[]};
    };
    return {bind:(...args)=>prepare(sql,...args),run,first:()=>run().results[0]||null};
  }
  function batch(statements) {
    db.exec('BEGIN');
    try {
      const results=statements.map(q=>q.run());
      db.exec('COMMIT');
      return results;
    } catch(e) { db.exec('ROLLBACK'); throw e; }
  }
  const mail=[];
  const env={ADMIN_EMAIL:'owner@example.test',DB:{prepare,batch},RESEND_API_KEY:'mock-for-tests',
    mailTransport:async (url,opts)=>{mail.push(JSON.parse(opts.body));return Response.json({id:'mock'});}};
  const call=(who,path='state',data)=>{
    const opts=data===undefined?{}:{method:'POST',body:data instanceof FormData?data:JSON.stringify(data)};
    if(data!==undefined && !(data instanceof FormData)) opts.headers={'Content-Type':'application/json'};
    return api(new Request('https://pilot.test/api/'+path,opts),env,who);
  };
  const read=async(who,path,data,status=200)=>{
    const res=await call(who,path,data);
    const json=await res.json();
    assert.equal(res.status,status,JSON.stringify(json).slice(0,200)+' '+path);
    assert.match(res.headers.get('cache-control'),/no-store/);
    if(status!==200) assert.ok(json.error);
    return json;
  };
  const admin=(...args)=>read(env.ADMIN_EMAIL,...args);
  return {db,env,call,read,admin,mail};
}
const a='first@example.test',b='second@example.test';
async function pilot(f) {
  for (const name of ['Factory A','Factory B']) {
    const {id:companyId}=await f.admin('companies',{name});
    for (const ref of ['Guide','Nip']) {
      const {id}=await f.admin('rollers',{companyId,ref});
      await f.admin('rollers/'+id+'/events',{date:'2026-01-01',text:'Initial inspection'});
    }
  }
  const {companies,rollers}=await f.admin();
  const companyId=companies[0].id, other=companies[1].id;
  await f.admin('members',{companyId,email:a,active:true,invite:true,language:'hr'});
  await f.admin('members',{companyId:other,email:b,active:true,invite:true,language:'hr'});
  return {companyId,other,r:rollers.find(r=>r.companyId===companyId),s:rollers.find(r=>r.companyId===other)};
}

test('Unbound database, missing admin and unknown identities fail closed',async t=>{
  const f=fixture(t);
  await f.read(a,'state',undefined,403);
  await f.read('','state',undefined,401);
  await f.read('NOT-AN-EMAIL','state',undefined,401);
  assert.equal(f.db.prepare('SELECT 1 FROM sqlite_master').all().length,0);
  assert.equal((await f.admin()).companies.length,0);
  await f.read(a,'state',undefined,403);
  f.env.ADMIN_EMAIL='';
  await f.read(a,'state',undefined,503);
  f.env.ADMIN_EMAIL='owner@example.test';
  f.env.DB=null;
  await f.admin('state',undefined,503);
});
test('Seeding unavailable, memberships scoped, disabled access immediately lost',async t=>{
  const f=fixture(t);
  const {companyId,other,r}=await pilot(f);
  await f.admin('seed',{},404);
  const all=await f.admin();
  assert.equal(all.companies.length,2);
  assert.equal(all.rollers.length,4);
  assert.equal(all.members.length,2);
  for(const roll of all.rollers) assert.equal(roll.events.length,1);
  const first=await f.read(a.toUpperCase());
  assert.deepEqual(first.companies.map(c=>c.id),[companyId]);
  assert.equal(first.rollers.length,2);
  assert.equal(first.admin,false);
  assert.equal('members' in first,false);
  assert.equal(JSON.stringify(first).includes(other),false);
  assert.equal(JSON.stringify(first).includes(f.env.ADMIN_EMAIL),false);
  await f.admin('members',{companyId:other,email:a,active:true,invite:true,language:'hr'},409);
  await f.admin('members',{companyId,email:a,active:false});
  await f.read(a,'state',undefined,403);
  await f.read(a,'rollers/'+r.id+'/events',{date:'2026-08-20',text:'Rejected'},403);
  await f.admin('members',{companyId,email:a,active:true,invite:true,language:'hr'});
  assert.equal((await f.read(a)).rollers.length,2);
  await f.admin('members',{companyId,email:f.env.ADMIN_EMAIL,active:true,invite:true,language:'hr'},400);
});
test('Customers cannot write admin endpoints or append history to another company',async t=>{
  const f=fixture(t);
  const {companyId,r,s}=await pilot(f);
  for(const url of ['seed','companies','members','rollers','rollers/'+r.id,'rollers/'+r.id+'/approve','rollers/'+r.id+'/files']) {
    await f.read(a,url,{companyId,email:a,ref:'Roll',revision:1},403);
  }
  const note={date:'2026-08-20',text:'Ground to 198.8 mm',by:'forged',staff:true,companyId};
  const suffix=id=>'rollers/'+id+'/events';
  await f.read(a,suffix(s.id),note,404);
  await f.read(a,suffix(r.id),note);
  await f.read(a,suffix(r.id),note,409);
  await f.read(a,suffix(r.id),{...note,date:'2026-02-30'},400);
  const customer=(await f.read(a)).rollers.find(i=>i.id===r.id);
  const admin=(await f.admin()).rollers.find(i=>i.id===r.id);
  assert.equal(customer.events.find(i=>i.text===note.text).by,'Customer');
  assert.equal(admin.events.find(i=>i.text===note.text).by,a);
  assert.equal(JSON.stringify(await f.read(b)).includes(note.text),false);
});
test('No duplicate records, stale approvals, tenant moves or private field leaks',async t=>{
  const f=fixture(t);
  const {companyId,other}=await pilot(f);
  const body={companyId,ref:'Line A',size:'125 × 1600',internal:'Private supplier info',status:'repair',bypass:'secret text'};
  const {id}=await f.admin('rollers',body);
  await f.admin('rollers',{...body,ref:' line  A '},409);
  await f.admin('rollers',{...body,companyId:other});
  await f.admin('companies',{name:'Test Co'});
  await f.admin('companies',{name:'Test co'},409);
  const url='rollers/'+id;
  await f.admin(url+'/approve',{revision:1});
  await f.admin(url+'/approve',{revision:1},409);
  const current=await f.read(a);
  assert.doesNotMatch(JSON.stringify(current),/Private supplier|450 EUR|secret text|owner@example|internal|"cost"/);
  const visible=current.rollers.find(i=>i.id===id);
  assert.equal(visible.approvedBy,'Roller Technic');
  assert.match(visible.approvedAt,/^\d{4}-\d\d-\d\d$/);
  assert.equal((await f.admin()).rollers.find(i=>i.id===id).approvedBy,f.env.ADMIN_EMAIL);
  await f.admin(url,{...body,revision:1,companyId:other},409);
  await f.admin(url,{...body,revision:1,diameter:'124.2',approvedBy:a});
  await f.admin(url,{...body,revision:1,diameter:'140'},409);
  await f.admin(url+'/approve',{revision:1},409);
  const next=(await f.admin()).rollers.find(i=>i.id===id);
  assert.equal(next.diameter,'124.2');
  assert.equal(next.revision,2);
  assert.equal(next.approvedBy,'');
  assert.equal('cost' in next,false);
  assert.equal(f.db.prepare('SELECT * FROM rt_specs WHERE rollerId=?').all(id).length,2);
  assert.equal(f.db.prepare('SELECT * FROM rt_approvals WHERE rollerId=?').all(id).length,1);
});
const pdf='%PDF-1.7\n% example document\n%%EOF\n';
function attachment(content=pdf,filename='Mjerenje č.pdf',type='application/pdf'){
  const form=new FormData();
  form.set('file',new Blob([content],{type}),filename);
  return form;
}
for(const useR2 of [false,true]){
  test((useR2?'R2':'D1')+' enforces document isolation, approval reset, file limits and revocation',async t=>{
    const f=fixture(t);
    const objects=new Map();
    if(useR2) f.env.FILES={put:(k,x)=>{objects.set(k,x);return {etag:createHash('sha256').update(new Uint8Array(x)).digest('hex')};},get:k=>({body:objects.get(k)}),delete:k=>objects.delete(k)};
    const {companyId,r}=await pilot(f);
    const max=(await f.admin()).filesMax;
    assert.equal(max,useR2?10*1024*1024:1536*1024);
    const url='rollers/'+r.id;
    await f.admin(url+'/approve',{revision:1});
    const dest=url+'/files';
    await f.admin(dest,attachment('invalid'),415);
    await f.admin(dest,attachment(pdf,'bad.html'),415);
    await f.admin(dest,attachment(pdf,'bad.pdf','text/html'),415);
    await f.admin(dest,attachment(new Uint8Array(max+1)),413);
    const {id}=await f.admin(dest,attachment());
    await f.admin(dest,attachment(pdf,'same.pdf'),409);
    const customer=(await f.read(a)).rollers.find(i=>i.id===r.id);
    assert.equal(customer.revision,2);
    assert.equal(customer.approvedAt,'');
    assert.equal(customer.files.length,1);
    assert.equal(customer.files[0].name,'Mjerenje č.pdf');
    assert.equal(objects.size,useR2?1:0);
    const endpoint='files/'+id;
    await f.read(b,endpoint,undefined,404);
    const res=await f.call(a,endpoint);
    assert.equal(res.status,200);
    assert.match(res.headers.get('content-disposition'),/^attachment;/);
    assert.match(res.headers.get('cache-control'),/no-store/);
    assert.equal(res.headers.get('x-content-type-options'),'nosniff');
    assert.equal(await res.text(),pdf);
    await f.admin('members',{companyId,email:a,active:false});
    await f.read(a,endpoint,undefined,403);
  });
}

test('Repeat enquiries are scoped, approval-bound and duplicate-safe until admin closure',async t=>{
  const f=fixture(t);
  const {r,companyId}=await pilot(f);
  const url='rollers/'+r.id, create=url+'/requests';
  const details={revision:r.revision,quantity:2,note:'Please include a spare.'};
  await f.read(a,create,details,409);
  await f.admin(url+'/approve',{revision:r.revision});
  await f.read(b,create,details,404);
  await f.read('unknown@example.test',create,details,403);
  for(const quantity of [0,1.5,10000,'1',null]) await f.read(a,create,{...details,quantity},400);
  await f.read(a,create,{...details,note:'x'.repeat(4001)},400);
  const {id}=await f.read(a,create,{...details,by:b,closed:true,companyId:'bogus'});
  await f.read(a,create,{...details,note:' '+details.note},409);
  await f.admin(create,details,409);
  const queue=async who=>(await f.read(who)).rollers.find(i=>i.id===r.id).requests;
  const [entry]=await queue(a);
  assert.match(entry.date,/^\d{4}-\d\d-\d\d$/);
  assert.deepEqual(entry,{id,...details,kind:'repeat',date:entry.date,by:'Customer',closed:false});
  assert.equal((await queue(f.env.ADMIN_EMAIL))[0].by,a);
  assert.equal(JSON.stringify(await f.read(b)).includes(id),false);
  const close='requests/'+id+'/close';
  await f.read(a,close,{},403);
  await f.read(b,close,{},403);
  await f.admin(close,{});
  await f.admin(close,{},409);
  assert.equal((await queue(a))[0].closed,true);
  const again=await f.admin(create,details);
  assert.notEqual(again.id,id);
  assert.equal((await queue(a)).find(x=>x.id===again.id).by,'Roller Technic');
  await f.admin(url,{...r,diameter:'121.0'});
  await f.read(a,create,details,409);
  await f.read(a,create,{revision:2,quantity:1},409);
  await f.admin(url+'/approve',{revision:2});
  await f.read(a,create,{revision:1,quantity:9999},409);
  await f.read(a,create,{revision:2,quantity:9999});
  assert.equal((await queue(a)).length,3);
  await f.admin('members',{companyId,email:a,active:false});
  await f.read(a,create,{revision:2,quantity:25},403);
});
test('A v1 database gains the requests queue without resetting earlier records',async t=>{
  const f=fixture(t);
  const {r}=await pilot(f);
  f.db.exec('DROP TABLE rt_requests; CREATE TABLE rt_portal_v1 (version INTEGER PRIMARY KEY)');
  await f.read(a,'state',undefined,403);
  const state=await f.admin();
  assert.equal(state.rollers.length,4);
  assert.deepEqual(state.rollers.find(x=>x.id===r.id).requests,[]);
  assert.equal((await f.read(a)).rollers.length,2);
});

test('Technical passports exclude commercial inputs, historical extra keys, notes and document names',async t=>{
  const f=fixture(t);
  const {companyId,r}=await pilot(f);
  const path='rollers/'+r.id;
  assert.ok(!f.db.prepare('PRAGMA table_info(rt_specs)').all().some(c=>c.name==='cost'));
  for (const field of ['cost','price','currency','margin','profit','discount','invoice','unitPrice','purchaseCost']) {
    await f.admin('rollers',{companyId,ref:'Test roller',[field]:'10'},422);
  }
  await f.admin('rollers',{companyId,ref:'Test roller',internal:'nabavna cijena 12'},422);
  await f.admin(path+'/events',{text:'Recoat for €90',date:'2026-12-20'},422);
  await f.read(a,path+'/events',{text:'Unit price',date:'2026-12-20'},422);
  await f.admin(path+'/approve',{revision:1});
  await f.read(a,path+'/requests',{revision:1,quantity:2,note:'discount 7%'},422);
  await f.admin(path+'/files',attachment(pdf,'Invoice-2026.pdf'),422);
  assert.equal(f.db.prepare('SELECT COUNT(*) AS n FROM rt_files').get().n,0);
  f.db.prepare("UPDATE rt_specs SET spec=json_set(spec,'$.cost','legacy','$.markup',5,'$.cover','25 EUR'), internal='Margin 10%' WHERE rollerId=?").run(r.id);
  for(const view of [await f.admin(),await f.read(a)]){
    const current=view.rollers.find(x=>x.id===r.id);
    assert.equal(current.cover,'');
    assert.doesNotMatch(JSON.stringify(current),/legacy|markup|25 EUR|Margin|cost/);
  }
});

test('A directory of companies has no memberships, history or invitations by default',async t=>{
  const f=fixture(t);
  for (const name of ['Factory A','Factory B']) await f.admin('companies',{name});
  await f.admin('companies',{name:'factory  A'},409);
  const {companies,members,rollers}=await f.admin();
  assert.equal(companies.length,2);
  assert.deepEqual(members,[]);
  assert.deepEqual(rollers,[]);
  assert.equal(f.db.prepare('SELECT count(*) AS n FROM rt_grants').get().n,0);
  await f.read(a,'state',undefined,403);
  for (const path of ['supplier','seed']) {
    await f.admin(path,undefined,404);
    await f.admin(path,{},404);
  }
});

test('Only the admin grants access and a new active email receives one invitation',async t=>{
  const f=fixture(t);
  const {id:companyId}=await f.admin('companies',{name:'One mill'});
  const details={companyId,email:a,active:true,language:'hr'};
  await f.admin('members',details,400);
  assert.equal(f.mail.length,0);
  const invite={...details,invite:true};
  const key=f.env.RESEND_API_KEY;
  f.env.RESEND_API_KEY='';
  await f.admin('members',invite,503);
  assert.deepEqual((await f.admin()).members,[]);
  f.env.RESEND_API_KEY=key;
  const response=await f.admin('members',invite);
  assert.equal(response.delivery,'sent');
  assert.deepEqual(f.mail[0].to,[a]);
  await f.admin('members',invite,409);
  await f.admin('members/resend',details,429);
  for(const path of ['members/change','members/resend','invitations/test','companies/'+companyId+'/delete'])
    await f.read(a,path,{...details,name:'One mill',newEmail:b},403);
  assert.equal(f.mail.length,1);
  const switched=await f.admin('members/change',{...details,newEmail:b,language:'en'});
  assert.equal(switched.delivery,'sent');
  assert.deepEqual(f.mail[1].to,[b]);
  await f.read(a,'state',undefined,403);
  assert.equal((await f.read(b)).companies[0].id,companyId);
  const status=await f.admin();
  assert.equal(status.members[0].email,b);
  assert.equal(status.members[0].language,'en');
  assert.equal(status.members[0].delivery,'sent');
  assert.equal(JSON.stringify(status).includes(key),false);
  const {id:second}=await f.admin('companies',{name:'Two mills'});
  await f.admin('members',{...invite,companyId:second},409);
  await f.admin('members/change',{...details,newEmail:'third@example.test'},409);
  await f.admin('members',{companyId,email:b,active:false});
  await f.admin('members/change',{companyId,email:b,newEmail:a,active:false});
  await f.read(a,'state',undefined,403);
  assert.equal(f.mail.length,2);
});

test('Trash hides records and never reactivates old grants, even after recovery',async t=>{
  const f=fixture(t);
  const {companyId,other,r}=await pilot(f);
  const dest='companies/'+companyId, del=dest+'/delete',restore=dest+'/restore';
  const body={name:'Factory A'};
  await f.admin(del,{name:'Factory B'},409);
  assert.equal((await f.read(a)).rollers.length,2);
  await f.admin(del,body);
  await f.admin(del,body,409);
  await f.read(a,'state',undefined,403);
  const hidden=await f.admin();
  assert.deepEqual(hidden.companies.map(c=>c.id),[other]);
  assert.equal(hidden.deletedCompanies[0].name,body.name);
  assert.equal(hidden.rollers.length,2);
  assert.deepEqual(hidden.members.map(m=>m.email),[b]);
  const customer=await f.read(b);
  assert.equal('deletedCompanies' in customer,false);
  assert.equal('invitations' in customer,false);
  assert.equal(customer.rollers.length,2);
  await f.admin('members',{companyId,email:a,active:true,invite:true,language:'en'},409);
  await f.admin('rollers',{companyId,ref:'Secret'},409);
  await f.admin('rollers/'+r.id+'/approve',{revision:1},409);
  await f.admin('rollers/'+r.id+'/events',{date:'2026-01-01',text:'Old page'},404);
  await f.admin(restore,body);
  await f.read(a,'state',undefined,403);
  const restored=await f.admin();
  assert.equal(restored.rollers.length,4);
  assert.equal(restored.deletedCompanies.length,0);
  assert.equal(restored.members.find(x=>x.email===a).active,false);
  assert.equal(f.mail.length,2);
});

test('Email delivery failures stay visible, explicit resend and admin-only preview are scoped',async t=>{
  const f=fixture(t);
  const {companyId}=await pilot(f);
  const send=f.env.mailTransport;
  f.env.mailTransport=async()=>{throw Error('Provider failed');};
  const body={companyId,email:a,newEmail:'old@example.test',active:true,language:'hr'};
  assert.equal((await f.admin('members/change',body)).delivery,'failed');
  assert.equal((await f.admin()).members.find(m=>m.email===body.newEmail).delivery,'failed');
  await f.read(a,'state',undefined,403);
  f.env.mailTransport=send;
  await f.admin('members/resend',{companyId,email:body.newEmail,language:'hr'});
  assert.deepEqual(f.mail.at(-1).to,[body.newEmail]);
  assert.equal((await f.admin()).members.find(m=>m.email===body.newEmail).delivery,'sent');
  await f.admin('invitations/test',{language:'hr',email:b});
  assert.deepEqual(f.mail.at(-1).to,[f.env.ADMIN_EMAIL]);
  assert.equal((await f.admin()).members.length,2);
  await f.admin('invitations/test',{language:'hr'},429);
});
test('Twin measurements are revisioned, optional and scoped to one company',async t=>{
  const f=fixture(t);
  const {companyId}=await pilot(f);
  const body={companyId,ref:'Sample 602',construction:'sleeve',size:'Ø120 × 800',diameter:'119.7',innerDiameter:'94,65'};
  for(const invalid of [{construction:'tube'},{construction:''},{innerDiameter:'-2'},{innerDiameter:'0'},{innerDiameter:'119,7'},
    {innerDiameter:'123'},{innerDiameter:'NaN'},{innerDiameter:'random'},{innerDiameter:92}])
    await f.admin('rollers',{...body,...invalid},400);
  const {id}=await f.admin('rollers',body);
  const path='rollers/'+id;
  const visible=async email=>(await f.read(email)).rollers.find(item=>item.id===id);
  assert.equal((await visible(a)).innerDiameter,'94,65');
  assert.equal(await visible(b),undefined);
  await f.read(a,path,{...body,revision:1},403);
  await f.admin(path+'/approve',{revision:1});
  await f.admin(path,{...body,revision:1,construction:'roller',innerDiameter:'108'});
  assert.equal((await visible(a)).revision,2);
  assert.equal((await visible(a)).construction,'roller');
  assert.equal((await visible(a)).approvedBy,'');
  assert.equal(await visible(b),undefined);
  await f.admin('members',{companyId,email:a,active:false});
  await f.read(a,'state',undefined,403);
});

test('A registered customer can create only an unapproved passport for its own company',async t=>{
  const f=fixture(t);
  const {companyId,other}=await pilot(f);
  const roll={ref:'Web guide 25',machine:'Press A',size:'Ø120 × 900',construction:'roller',innerDiameter:'104'};
  await f.read('','rollers',roll,401);
  await f.read('unknown@example.test','rollers',roll,403);
  for(const edit of [{companyId:other},{internal:'secret'},{revision:1},{approvedAt:'2024-01-01'},
    {approvedBy:a},{jobs:[]},{companyId:null},{status:'ready',admin:true},{files:[]}]){
    await f.read(a,'rollers',{...roll,...edit},403);
  }
  await f.read(a,'rollers',{...roll,price:'secret'},422);
  await f.read(a,'rollers',{...roll,cover:'500 EUR'},422);
  const {id}=await f.read(a,'rollers',roll);
  await f.read(a,'rollers',{...roll,ref:'  WEB guide   25 '},409);
  await f.read(a,'rollers/'+id,{...roll,revision:1},403);
  await f.read(a,'rollers/'+id+'/approve',{revision:1},403);
  await f.read(a,'rollers/'+id+'/requests',{revision:1,quantity:1},409);
  const visible=(await f.read(a)).rollers.find(r=>r.id===id);
  assert.equal(visible.revision,1);
  assert.equal(visible.approvedBy,'');
  assert.equal(visible.companyId,companyId);
  assert.equal(visible.innerDiameter,'104');
  assert.equal('internal' in visible,false);
  assert.equal((await f.read(b)).rollers.some(r=>r.id===id),false);
  const snapshot=f.db.prepare('SELECT internal,changedBy FROM rt_specs WHERE rollerId=?').get(id);
  assert.equal(snapshot.changedBy,a);
  assert.equal(snapshot.internal,'');
  await f.read(a,'rollers',{...roll,companyId,ref:'Web guide 26'});
  await f.admin('members',{companyId,email:a,active:false});
  await f.read(a,'rollers',{ref:'Web guide 27'},403);
  assert.equal((await f.admin()).rollers.length,6);
  assert.equal(f.mail.length,2);
});

test('Job migration is additive and preserves original service notes without inferring receipt dates',async t=>{
  const f=fixture(t);
  const {r}=await pilot(f);
  f.db.exec('DROP TABLE rt_jobs');
  const before=await f.read(a);
  assert.equal(before.jobsReady,false);
  assert.equal(before.rollers.length,2);
  assert.equal(before.rollers.some(x=>x.companyId!==r.companyId),false);
  assert.equal(f.db.prepare("SELECT 1 FROM sqlite_master WHERE name='rt_jobs'").get(),undefined);
  await f.read(a,'rollers/'+r.id+'/jobs',{kind:'service',sent:'2024-02-01'},503);
  const copy=(await f.admin()).rollers.find(x=>x.id===r.id);
  assert.deepEqual(copy.jobs,[]);
  assert.deepEqual(copy.events,r.events);
  assert.equal(copy.revision,r.revision);
  assert.ok(f.db.prepare("SELECT 1 FROM sqlite_master WHERE name='rt_open_job'").get());
  assert.equal((await f.read(a)).rollers.length,2);
});

test('Jobs measure dispatch to receipt, accept either closer and keep identities and suppliers private',async t=>{
  const f=fixture(t);
  const {r,s}=await pilot(f);
  const jobs=async who=>(await f.read(who)).rollers.find(i=>i.id===r.id).jobs;
  const path='rollers/'+r.id+'/jobs';
  const start={kind:'service',sent:'2024-02-26',note:'Replace covering'};
  const progress={version:0,arrival:'',processing:'',quality:'',shipped:'',expected:'',promised:''};
  await f.read(a,'rollers/'+s.id+'/jobs',start,404);
  await f.read(a,path,{...start,supplier:'Internal workshop'},403);
  const {id}=await f.read(a,path,start);
  const close='jobs/'+id+'/close',assign='jobs/'+id+'/supplier';
  assert.deepEqual(await jobs(a),[{...start,id,progress,by:'Customer',received:null,closedBy:''}]);
  assert.equal((await jobs(f.env.ADMIN_EMAIL))[0].by,a);
  assert.equal((await jobs(f.env.ADMIN_EMAIL))[0].supplier,'');
  await f.admin(path,start,409);
  await f.read(b,close,{received:'2024-03-01'},404);
  await f.read(a,assign,{supplier:'Workshop B',previous:''},403);
  await f.admin(assign,{supplier:'Workshop B',previous:''});
  await f.admin(assign,{supplier:'Stale edit',previous:''},409);
  assert.equal((await jobs(f.env.ADMIN_EMAIL))[0].supplier,'Workshop B');
  await f.admin(close,{received:'2024-03-01'});
  await f.read(a,close,{received:'2024-03-02'},409);
  assert.deepEqual(await jobs(a),[{...start,id,progress,by:'Customer',received:'2024-03-01',closedBy:'Roller Technic'}]);
  await f.admin(assign,{supplier:'Workshop C',previous:'Workshop B'});
  const production={kind:'production',sent:'2024-03-01',supplier:'Internal workshop'};
  await f.admin(path,{...production,sent:'2024-02-29'},409);
  const next=await f.admin(path,production);
  const sameDay={received:production.sent};
  const race=await Promise.all([f.call(a,'jobs/'+next.id+'/close',sameDay),f.call(a,'jobs/'+next.id+'/close',sameDay)]);
  assert.deepEqual(race.map(x=>x.status).sort(),[200,409]);
  const [recent,past]=await jobs(f.env.ADMIN_EMAIL);
  assert.equal(recent.kind,'production');
  assert.equal(recent.closedBy,a);
  assert.equal(recent.by,f.env.ADMIN_EMAIL);
  assert.equal(recent.received,recent.sent);
  assert.equal(past.closedBy,f.env.ADMIN_EMAIL);
  assert.equal(past.supplier,'Workshop C');
  const customer=await jobs(a);
  assert.equal(customer[0].by,'Roller Technic');
  assert.equal(customer[0].closedBy,'Customer');
  assert.doesNotMatch(JSON.stringify(customer),/supplier|workshop|@/i);
  const outside=JSON.stringify(await f.read(b));
  assert.ok(!outside.includes(id) && !outside.includes(next.id));
  assert.equal((await f.admin()).rollers.find(x=>x.id===r.id).revision,r.revision);
  assert.equal(f.mail.length,2);
});

test('Jobs reject invalid dates, unsolicited fields and commercial text at every write',async t=>{
  const f=fixture(t);
  const {r}=await pilot(f);
  const path='rollers/'+r.id+'/jobs';
  const start={kind:'service',sent:'2024-02-29'};
  for(const sent of ['2023-02-29','2024-13-01','0000-01-01','2999-01-01','2024-2-29','',undefined,null,1]) {
    await f.admin(path,{...start,sent},400);
  }
  for(const bad of [{kind:'unknown'},{kind:1},{staff:true},{note:'n'.repeat(4001)},{companyId:r.companyId},
    {received:'2024-03-01'},{supplier:'A'.repeat(101)},{supplier:'a\nB'},{supplier:null}]) {
    await f.admin(path,{...start,...bad},400);
  }
  for(const bad of [{supplier:'100 EUR'},{note:'Net price'},{cost:12}])await f.admin(path,{...start,...bad},422);
  const {id}=await f.admin(path,start);
  const assign='jobs/'+id+'/supplier',close='jobs/'+id+'/close';
  await f.admin(assign,{supplier:'100 EUR',previous:''},422);
  await f.admin(assign,{supplier:'House'},400);
  await f.admin(assign,{supplier:'House',previous:'',kind:'production'},400);
  await f.admin(assign,{supplier:'House',previous:''});
  await f.admin(assign,{supplier:'',previous:'House'});
  for(const received of ['',null,'2024-02-28','2024-02-30','2999-01-01'])await f.read(a,close,{received},400);
  await f.admin(close,{received:'2024-03-01',closedBy:a},400);
  await f.read(a,close,{received:'2024-03-01',supplier:'secret'},400);
  const [saved]=(await f.admin()).rollers.find(x=>x.id===r.id).jobs;
  assert.equal(saved.received,null);
  assert.equal(saved.supplier,'');
  f.db.prepare("UPDATE rt_jobs SET note='Invoice 5',supplier='12 EUR' WHERE id=?").run(id);
  for(const who of [a,f.env.ADMIN_EMAIL])assert.doesNotMatch(JSON.stringify(await f.read(who)),/Invoice 5|12 EUR/);
});

test('Date boundary uses Zagreb, including summer time, and trusts neither browser nor UTC day',async t=>{
  const f=fixture(t);
  const {r}=await pilot(f);
  const path='rollers/'+r.id+'/jobs';
  let utc='2024-06-30T22:30:00Z';
  t.mock.method(Date,'now',()=>Date.parse(utc));
  const {id}=await f.admin(path,{sent:'2024-07-01',kind:'production'});
  await f.read(a,'jobs/'+id+'/close',{received:'2024-07-02'},400);
  await f.read(a,'jobs/'+id+'/close',{received:'2024-07-01'});
  utc='2024-12-31T22:30:00Z';
  await f.admin(path,{sent:'2025-01-01',kind:'service'},400);
});

test('No job changes during revocation or trash, even if the form was already open',async t=>{
  const f=fixture(t);
  const {r,companyId}=await pilot(f);
  const path='rollers/'+r.id+'/jobs',start={sent:'2024-01-01',kind:'service'};
  const {id}=await f.read(a,path,start);
  const dest='companies/'+companyId,body={name:'Factory A'};
  const close='jobs/'+id+'/close',end={received:'2024-01-02'};
  await f.admin(dest+'/delete',body);
  await f.read(a,close,end,403);
  await f.admin(close,end,404);
  await f.admin(path,start,404);
  await f.admin('jobs/'+id+'/supplier',{supplier:'Test',previous:''},404);
  assert.ok(!JSON.stringify(await f.admin()).includes(id));
  await f.admin(dest+'/restore',body);
  await f.read(a,close,end,403);
  await f.admin('members',{companyId,email:a,active:true,invite:true,language:'en'});
  // Revoke access after the API identity check but before D1 runs the batch.
  const batch=f.env.DB.batch;
  f.env.DB.batch=statements=>{
    f.db.prepare('UPDATE rt_members SET active=0 WHERE email=?').run(a);
    return batch(statements);
  };
  await f.read(a,close,end,404);
  assert.equal(f.db.prepare('SELECT received FROM rt_jobs WHERE id=?').get(id).received,null);
  f.db.prepare('UPDATE rt_members SET active=1 WHERE email=?').run(a);
  await f.read(a,'rollers',{ref:'Old tab',companyId},409);
  assert.equal(f.db.prepare("SELECT count(*) AS n FROM rt_rollers WHERE refKey='old tab'").get().n,0);
});

test('German, Italian and Serbian invitations use the selected locale in both formats',async t=>{
  const f=fixture(t);
  const {id:companyId}=await f.admin('companies',{name:'Demo'});
  for(const language of ['xx','__proto__',['it']]){
    await f.admin('members',{companyId,email:a,active:true,invite:true,language},400);
  }
  assert.equal(f.mail.length,0);
  for(const [email,language,code,subject] of [[a,'de','Einmalcode','Einladung'],[b,'it','codice monouso','invito'],['rs@example.test','sr','једнократни код','Позивница']]){
    await f.admin('members',{companyId,email,active:true,invite:true,language});
    const message=f.mail.at(-1);
    assert.ok(message.html.includes('lang="'+(language==='sr'?'sr-Cyrl':language)+'"'));
    assert.ok(message.html.includes(code)&&message.text.includes(code));
    assert.ok(message.subject.includes(subject));
    assert.deepEqual(message.to,[email]);
    assert.equal((await f.admin()).members.find(m=>m.email===email).language,language);
  }
});

import {scheduledMail} from '../api.mjs';
import {dispatch} from '../notifications.mjs';

const subscriptions=(change={})=>({stage:true,shipping:true,service:true,docs:true,language:'de',...change});
const latest=async(f,ref,person=a)=>(await f.read(person)).rollers.find(x=>x.id===ref);
test('Operational status and due dates keep approval, stale edits conflict, drawings and specifications still require review',async t=>{
  const f=fixture(t),{r}=await pilot(f),url='rollers/'+r.id;
  await f.admin(url+'/approve',{revision:1});
  await f.admin(url,{...r,status:'repair',due:'2027-02-08'});
  const changed=await latest(f,r.id);
  assert.equal(changed.revision,1);assert.equal(changed.opsVersion,1);
  assert.equal(changed.approvedBy,'Roller Technic');assert.equal(changed.status,'repair');
  assert.equal(changed.due,'2027-02-08');
  await f.admin(url,{...r,due:'2028-02-09'},409);
  await f.admin(url,{...r,cover:'PU'},409);
  await f.read(a,url+'/requests',{revision:1,quantity:1});
  await f.admin(url+'/files',attachment());
  const withPDF=await latest(f,r.id);
  assert.equal(withPDF.revision,2);assert.equal(withPDF.opsVersion,0);
  assert.equal(withPDF.approvedBy,'');assert.equal(withPDF.due,'2027-02-08');
  assert.equal(withPDF.status,'repair');
  await f.admin(url+'/approve',{revision:2});
  await f.admin(url,{...withPDF,diameter:'86'});
  const revised=await latest(f,r.id);
  assert.equal(revised.revision,3);assert.equal(revised.approvedBy,'');
  await f.read(a,url+'/requests',{revision:3,quantity:2},409);
  assert.equal(f.db.prepare("SELECT json_extract(spec,'$.due') AS due FROM rt_specs WHERE rollerId=? AND revision=1").get(r.id).due,'');
});
test('Direct enquiries bind to snapshot, prevent duplicates, deliver only to requester and owner with privacy by default',async t=>{
  const f=fixture(t),{r}=await pilot(f),url='rollers/'+r.id+'/requests';
  const spec={revision:1,quantity:2,kind:'spec',language:'sr',note:'Change cover to NBR'};
  await f.read(b,url,spec,404);
  await f.read(a,url,{...spec,language:'fake'},400);
  await f.read(a,url,{...spec,note:'120 EUR'},422);
  const saved=await f.read(a,url,{...spec,email:b});
  await f.read(a,url,spec,409);
  assert.equal(saved.delivery,'queued');
  assert.equal((await latest(f,r.id)).requests[0].kind,'spec');
  assert.equal((await latest(f,r.id)).approvedBy,'');
  assert.ok(!JSON.stringify(await f.read(b)).includes(saved.id));
  f.mail.length=0;
  await Promise.all([dispatch(f.env),scheduledMail(f.env)]);
  assert.equal(f.mail.length,2);
  assert.deepEqual(f.mail.flatMap(x=>x.to).sort(),[a,f.env.ADMIN_EMAIL]);
  const message=f.mail.find(m=>m.to[0]===a);
  assert.match(message.html,/lang="sr-Cyrl"/);
  assert.ok(message.text.includes('/r/'+r.id));assert.ok(!message.text.includes(spec.note));
  await f.admin('requests/'+saved.id+'/close',{});
  assert.equal((await latest(f,r.id)).requests[0].closed,true);
  await f.admin(url,spec);
  await scheduledMail(f.env);
  assert.equal(f.mail.length,3);
  assert.equal(f.mail[2].to[0],f.env.ADMIN_EMAIL);
  await f.admin('rollers/'+r.id+'/approve',{revision:1});
  await f.read(a,url,{...spec,kind:'repeat',language:'it'});
  await dispatch(f.env);
  assert.equal(f.mail.length,5);
  assert.match(f.mail.filter(m=>m.to[0]===a).at(-1).html,/lang="it"/);
});
test('Milestones are append-only, monotonic and scoped and do not change the first ETA',async t=>{
  const f=fixture(t),{r}=await pilot(f);
  const {id}=await f.read(a,'rollers/'+r.id+'/jobs',{sent:'2025-01-01',kind:'service'});
  const path='jobs/'+id+'/progress';
  const next=(stage,date,version)=>({stage,date:'2025-01-0'+date,version});
  await f.read(a,path,next('arrival',2,0),403);
  await f.read(b,path,next('arrival',2,0),403);
  await f.admin(path,{...next('arrival',2,0),date:'2024-12-30'},400);
  await f.admin(path,{...next('arrival',2,0),expected:'2025-01-15'});
  await f.admin(path,next('arrival',2,1),409);
  await f.admin(path,next('processing',3,0),409);
  await f.admin(path,next('processing',3,1));
  await f.admin(path,next('quality',2,2),400);
  await f.admin(path,next('quality',5,2));
  await f.admin(path,{version:3,expected:'2025-01-21'});
  await f.admin(path,next('shipped',7,4));
  const active=await latest(f,r.id);
  assert.deepEqual(active.jobs[0].progress,{version:5,arrival:'2025-01-02',processing:'2025-01-03',quality:'2025-01-05',shipped:'2025-01-07',promised:'2025-01-15',expected:'2025-01-21'});
  await f.read(a,'jobs/'+id+'/close',{received:'2025-01-06'},409);
  await f.read(a,'jobs/'+id+'/close',{received:'2025-01-08'});
  await f.admin(path,{version:5,expected:'2025-01-27'},409);
  const result=(await latest(f,r.id)).jobs[0];
  assert.equal(result.received,'2025-01-08');
  assert.doesNotMatch(JSON.stringify(result),/supplier|@/i);
});
test('No opt-in by default. New documents, milestones and shipments go only to active, opted-in users',async t=>{
  const f=fixture(t),{r,companyId}=await pilot(f);
  t.mock.method(Date,'now',()=>Date.parse('2026-04-15T10:00:00Z'));
  assert.deepEqual((await f.read(a)).notifications,subscriptions({stage:false,docs:false,service:false,shipping:false,language:'en'}));
  await f.read(b,'notifications',subscriptions());
  await f.read(a,'notifications',{...subscriptions(),email:b},400);
  await f.read(a,'notifications',subscriptions({language:'fr'}),400);
  const url='rollers/'+r.id;
  const {id}=await f.admin(url+'/jobs',{sent:'2026-04-02',kind:'production',supplier:'Po Box',expected:'2026-04-21'});
  const dest='jobs/'+id+'/progress';
  await f.read(a,'notifications',subscriptions({stage:false}));
  await f.admin(dest,{stage:'arrival',date:'2026-04-15',version:1});
  await dispatch(f.env);
  f.mail.length=0;
  await f.admin(dest,{stage:'shipped',date:'2026-04-15',version:2});
  await f.admin(url+'/files',attachment());
  await scheduledMail(f.env);
  assert.equal(f.mail.length,2);
  assert.ok(f.mail.every(m=>m.to[0]===a&&m.html.includes('lang="de"')&&!m.html.includes('Po Box')));
  assert.ok(f.mail.some(m=>m.subject.includes('versandt')));
  await f.read(a,'notifications',subscriptions({language:'sr'}));
  await f.admin('jobs/'+id+'/close',{received:'2026-04-15'});
  await f.admin('members',{companyId,email:a,active:false});
  await scheduledMail(f.env);
  assert.equal(f.mail.length,2);
});
test('Upcoming service sends once within the seven-day window, and changing the due date before delivery cancels the old reminder',async t=>{
  const f=fixture(t),{r}=await pilot(f);
  t.mock.method(Date,'now',()=>Date.parse('2026-06-03T08:00:00Z'));
  await f.read(a,'notifications',subscriptions({language:'hr'}));
  await f.admin('rollers/'+r.id,{...r,due:'2026-06-11'});
  f.mail.length=0;
  await scheduledMail(f.env);
  assert.equal(f.mail.length,0);
  await f.admin('rollers/'+r.id,{...r,due:'2026-06-10',opsVersion:1});
  await scheduledMail(f.env);
  await scheduledMail(f.env);
  assert.equal(f.mail.length,1);assert.ok(f.mail[0].subject.includes('servis'));
  await f.admin('rollers/'+r.id,{...r,due:'2026-06-09',opsVersion:2});
  f.env.mailTransport=async()=>Response.error();
  await scheduledMail(f.env);
  await f.admin('rollers/'+r.id,{...r,due:'2026-07-01',opsVersion:3});
  f.env.mailTransport=async()=>{assert.fail('Old reminder should not be sent');};
  f.db.exec('UPDATE rt_outbox SET next=0');
  await scheduledMail(f.env);
  assert.equal(f.db.prepare("SELECT COUNT(*) AS n FROM rt_outbox WHERE status='cancelled'").get().n,1);
});
test('Retries retain provider keys. Revoking before retries prevents stale delivery',async t=>{
  const f=fixture(t),{r,companyId}=await pilot(f),records=[];
  await f.read(a,'rollers/'+r.id+'/requests',{kind:'spec',quantity:1,revision:1});
  f.env.mailTransport=async(url,opts)=>{records.push(opts.headers['Idempotency-Key']);return Response.error();};
  await dispatch(f.env);
  assert.equal(records.length,2);
  await f.admin('members',{companyId,email:a,active:false});
  f.db.exec('UPDATE rt_outbox SET next=0');
  await dispatch(f.env);
  assert.equal(records.length,3);assert.equal(new Set(records).size,2);
});

test('An active member can migrate a prior installation. Re-grant never opts them back in',async t=>{
  const f=fixture(t),{r,companyId}=await pilot(f);
  f.db.exec('DROP INDEX rt_portal_ops_v2; DROP TABLE rt_notify');
  await f.read('unassigned@example.com','state',undefined,403);
  assert.equal(f.db.prepare("SELECT 1 FROM sqlite_master WHERE name='rt_notify'").get(),undefined);
  assert.ok((await f.read(a)).rollers.some(x=>x.id===r.id));
  await f.read(a,'notifications',subscriptions());
  await f.admin('members',{companyId,email:a,active:false});
  await f.admin('members',{companyId,email:a,active:true,invite:true,language:'hr'});
  const prefs=(await f.read(a)).notifications;
  assert.equal(prefs.stage||prefs.shipping||prefs.docs||prefs.service,false);
});

test('Fleet locations stay within the account and never supersede technical approval',async t=>{
  const f=fixture(t),{r,s,companyId}=await pilot(f);
  const url='rollers/'+r.id,loc=url+'/fleet';
  const assignment={version:0,plant:'Factory 1',line:'Press 04',machine:'Coater',station:'S3',spare:false};
  await f.admin(url+'/approve',{revision:1});
  await f.read(b,loc,assignment,404);
  await f.read(a,loc,assignment);
  const state=await f.read(a);
  const fresh=state.rollers.find(x=>x.id===r.id);
  assert.equal(fresh.revision,1);
  assert.equal(fresh.approvedBy,'Roller Technic');
  assert.deepEqual(fresh.fleet,{...assignment,version:1});
  assert.ok(!JSON.stringify(await f.read(b)).includes('Press 04'));
  await f.read(b,'rollers/'+s.id+'/fleet',assignment);
  await f.admin(loc,{...assignment,station:'S4'},409);
  const other=state.rollers.find(x=>x.companyId===companyId&&x.id!==r.id);
  const otherURL='rollers/'+other.id+'/fleet';
  await f.read(a,otherURL,{...assignment,station:'  s3 '},409);
  await f.read(a,otherURL,{...assignment,spare:true});
  await f.read(a,loc,{...assignment,version:1,machine:'50 EUR'},422);
  await f.read(a,loc,{...assignment,version:1,companyId},400);
  await f.read(a,loc,{...assignment,version:1,station:''},400);
  await f.admin(loc,{version:1,plant:'',line:'',machine:'',station:'',spare:false});
  await f.admin(loc,assignment,409);
  await f.read(a,otherURL,{...assignment,version:1});
  await f.admin('members',{companyId,email:a,active:false});
  await f.read(a,loc,{...assignment,version:2},403);
  assert.equal(f.db.prepare('SELECT count(*) AS n FROM rt_fleet').get().n,3);
});
