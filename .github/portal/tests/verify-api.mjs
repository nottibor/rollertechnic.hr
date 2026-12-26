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
  assert.deepEqual(entry,{id,...details,date:entry.date,by:'Customer',closed:false});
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
