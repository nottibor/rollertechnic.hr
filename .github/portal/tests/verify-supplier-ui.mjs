// Simulate only the supplier endpoint and a locally selected synthetic export.
import {JSDOM, VirtualConsole} from 'jsdom';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const get=name=>readFileSync(new URL('../'+name,import.meta.url),'utf8');
const tick=()=>new Promise(resolve=>setImmediate(resolve));
const inputExport={
  id:'example',name:'Synthetic private board',lists:[{id:'l1',name:'Check'}],
  cards:[{id:'c1',idList:'l1',name:'Private test roller <i>quoted</i>',desc:'For local review only',
    attachments:[{name:'test.pdf',url:'https://example.test/never-send'}]}],
  members:[{id:'p1',fullName:'Example user',email:'hidden@example.test'}]
};

async function fixture(t,{preview=true,admin=true,existing=false,conflict=false}={}) {
  const errors=[],requests=[],writes=[];
  const console=new VirtualConsole();
  console.on('jsdomError',e=>errors.push(e.message));
  const {window:w}=new JSDOM(get('supplier.html'),{
    runScripts:'outside-only',url:'https://portal.example.test/supplier',virtualConsole:console
  });
  t.after(()=>{w.close(); assert.deepEqual(errors,[]);});
  const d=w.document, q=selector=>d.querySelector(selector), all=selector=>[...d.querySelectorAll(selector)];
  if(preview)d.documentElement.dataset.mode='preview';
  w.matchMedia=()=>({matches:false});
  w.structuredClone=structuredClone;
  const dialog=q('dialog');
  dialog.showModal=()=>{dialog.open=true;};
  dialog.close=()=>{dialog.open=false;w.queueMicrotask(()=>dialog.dispatchEvent(new w.Event('close')));};
  const persist=w.Storage.prototype.setItem;
  w.Storage.prototype.setItem=function(k,v){writes.push([k,v]);return persist.call(this,k,v);};
  w.eval(get('demo.js'));
  const state={admin,email:'operator@example.test',revision:existing?3:0,board:existing?w.sampleJobs():null};
  w.fetch=async(url,init)=>{
    requests.push({url,...init});
    if(preview || url!=='/api/supplier')throw Error('Unexpected network access');
    if(init.method==='POST') {
      if(conflict)return Response.json({}, {status:409});
      state.board=JSON.parse(init.body).board;
      state.revision++;
    }
    return Response.json(state);
  };
  const act=cmd=>q('[data-cmd="'+cmd+'"]').click();
  const submit=async()=>{q('dialog[open] [type=submit]').click();await tick();};
  function set(sel,value) {
    const el=q(sel);
    el.value=value;
    el.dispatchEvent(new w.Event(el.type==='search'?'input':'change',{bubbles:true}));
  }
  async function choose(payload) {
    act('import');
    const file=q('input[type=file]');
    assert.ok(file,'Board file chooser must exist even before first import');
    let opened=false;
    file.addEventListener('click',()=>{opened=true;},{once:true});
    await submit();
    assert.equal(opened,true);
    const value=JSON.stringify(payload);
    Object.defineProperty(file,'files',{configurable:true,value:[{name:'board.json',size:Buffer.byteLength(value),text:async()=>value}]});
    file.dispatchEvent(new w.Event('change',{bubbles:true}));
    await tick();
  }
  w.eval(get('trello-import.js'));
  w.eval(get('supplier.js'));
  await tick();
  return {w,q,all,dialog,act,submit,set,choose,requests,writes};
}

test('Workshop preview filters by text, assignment and due date in both layouts',async t=>{
  const {q,all,set,act,requests,writes}=await fixture(t);
  assert.equal(all('.card').length,10);
  set('#search','lAmINATOR');
  assert.equal(all('.card').length,1);
  set('#search','same pallet');
  assert.equal(q('.card').dataset.id,'job2618');
  set('#person','3');
  assert.equal(all('.card').length,0);
  act('clear');
  set('#deadline','late');
  act('list');
  assert.equal(all('.list .card').length,1);
  assert.equal(q('.card').dataset.id,'job2615');
  act('board');
  assert.ok(q('.lane .due.late'));
  assert.deepEqual(requests,[]);
  assert.deepEqual(writes,[]);
});

test('Editing a job moves it, preserves prior comments and updates checklist progress',async t=>{
  const {q,act,submit,set,requests,writes}=await fixture(t);
  const job='.card[data-id=job2618]';
  q(job).click();
  set('[name=title]','Measured core');
  set('[name=lane]','L2');
  q('[name=task0-1]').click();
  set('[name=addsteps]','Verify runout');
  set('[name=comment]','Test complete');
  await submit();
  assert.equal(q('[data-lane=L2] '+job+' strong').textContent,'Measured core');
  assert.match(q(job+' .foot').textContent,/2\/4/);
  q(job).click();
  assert.ok(q('[name=task0-1]').checked);
  assert.match(q('fieldset').textContent,/Verify runout/);
  assert.match(q('dialog').textContent,/same pallet.*Test complete/s);
  q('[name=archive]').click();
  await submit();
  assert.equal(q(job),null);
  act('archive');
  q(job).click();
  await submit();
  assert.ok(q('[data-lane=L2] '+job));
  assert.equal(writes.length,3);
  assert.deepEqual(requests,[]);
});

test('Board drag and drop moves a job between active lanes',async t=>{
  const {q,w,requests}=await fixture(t);
  const lane=q('[data-lane=L3]'), job='.card[data-id=job2618]';
  const transfer={setData(){}};
  for(const [el,kind] of [[q(job),'dragstart'],[lane,'dragover'],[lane,'drop']]) {
    const e=new w.MouseEvent(kind,{bubbles:true,cancelable:true,clientY:50});
    Object.defineProperty(e,'dataTransfer',{value:transfer});
    el.dispatchEvent(e);
  }
  await tick();
  assert.ok(q('[data-lane=L3] '+job));
  assert.equal(q('.holding,.target,.before'),null);
  assert.deepEqual(requests,[]);
});

test('Preview never persists or uploads imported content, even after edits and restoring the demo',async t=>{
  const {q,w,act,choose,submit,set,requests,writes}=await fixture(t);
  await choose(inputExport);
  assert.match(q('dialog').textContent,/Review Trello import/);
  assert.ok(q('dialog').textContent.includes('Private test roller <i>quoted</i>'));
  assert.equal(q('dialog details i'),null);
  assert.equal(q('h1').textContent,'Production board');
  await submit();
  assert.equal(q('h1').textContent,inputExport.name);
  assert.equal(q('.card strong').textContent,inputExport.cards[0].name);
  q('.card').click();
  assert.equal(q('dialog a'),null);
  set('[name=title]','Edited private roller');
  await submit();
  assert.equal(q('.card strong').textContent,'Edited private roller');
  act('reset');
  await submit();
  assert.equal(q('h1').textContent,'Production board');
  assert.equal(w.localStorage.length,0);
  assert.equal(w.sessionStorage.length,0);
  assert.deepEqual(writes,[]);
  assert.deepEqual(requests,[]);
});

test('Blank portal opens the import chooser, reviews locally and submits only after explicit approval',async t=>{
  const {q,choose,submit,requests,writes,dialog}=await fixture(t,{preview:false});
  await choose(inputExport);
  assert.match(dialog.textContent,/Review Trello import/);
  assert.match(dialog.textContent,/Private test roller/);
  assert.equal(q('dialog [type=submit]').textContent,'Import board');
  assert.deepEqual(requests.map(r=>r.method),['GET']);
  await submit();
  assert.equal(dialog.open,true);
  assert.equal(requests.length,1);
  q('dialog input[type=checkbox][required]').click();
  await submit();
  assert.deepEqual(requests.map(r=>r.method),['GET','POST']);
  const send=requests[1];
  assert.equal(send.url,'/api/supplier');
  assert.equal(send.headers['X-RT-Request'],'portal');
  assert.equal(JSON.parse(send.body).revision,0);
  assert.doesNotMatch(send.body,/hidden@example|never-send/);
  assert.equal(q('h1').textContent,inputExport.name);
  assert.deepEqual(writes,[]);
});

test('Existing portal rejects replacement and non-administrators get no import or membership controls',async t=>{
  const admin=await fixture(t,{preview:false,existing:true});
  await admin.choose(inputExport);
  assert.match(admin.dialog.textContent,/empty board/);
  assert.equal(admin.q('dialog [type=submit]'),null);
  assert.equal(admin.requests.length,1);
  const member=await fixture(t,{preview:false,admin:false,existing:true});
  assert.equal(member.q('[data-cmd=import],[data-cmd=people],a[href="/"]'),null);
  assert.equal(member.all('.card').length,10);
});

test('Conflict leaves draft in the dialog and preserves the original board',async t=>{
  const {q,set,submit,requests,dialog}=await fixture(t,{preview:false,existing:true,conflict:true});
  const original=q('.card strong').textContent;
  q('.card').click();
  set('[name=title]','Draft title');
  await submit();
  assert.equal(requests.length,2);
  assert.equal(dialog.open,true);
  assert.match(q('#error').textContent,/newer version/i);
  assert.equal(q('[name=title]').value,'Draft title');
  assert.equal(q('.card strong').textContent,original);
});

test('An administrator can add and assign a name without granting authentication or sending an invitation',async t=>{
  const {q,act,set,submit,requests}=await fixture(t,{preview:false,existing:true});
  act('people');
  assert.match(q('dialog').textContent,/no invitation/);
  set('[name=name]','Sample Operator');
  await submit();
  const added=JSON.parse(requests[1].body).board.members.at(-1);
  assert.deepEqual(Object.keys(added).sort(),['id','name']);
  assert.equal(added.name,'Sample Operator');
  q('.card').click();
  q('[name=assignee][value="'+added.id+'"]').click();
  await submit();
  assert.equal(requests.length,3);
  assert.ok(requests.every(r=>r.url==='/api/supplier'));
  const payload=JSON.parse(requests[2].body);
  assert.equal(payload.revision,4);
  assert.ok(payload.board.cards[0].memberIds.includes(added.id));
});

test('All labels remain visible, filterable and reusable when a job is added',async t=>{
  const {q,act,set,submit,all,choose}=await fixture(t);
  const labels=['received','complaint','in production'].map((name,i)=>({name,color:['orange','red_light','blue'][i]}));
  await choose({...inputExport,cards:[{...inputExport.cards[0],labels,shortLink:'Ab1cd2Ef'},{id:'c2',idList:'l1',name:'Unlabelled',shortLink:'bad?link'}]});
  await submit();
  assert.equal(all('.card .tag').length,3);
  set('#labelFilter',JSON.stringify(['complaint','red_light']));
  assert.equal(all('.card').length,1);
  act('new');
  set('[name=title]','New work');
  q('[name=tag1]').click();
  await submit();
  assert.equal(all('.tag.red_light').length,2);
  q('.card[data-id="c2"]').click();
  assert.equal(q('dialog .source-card'),null);
  act('cancel');
  q('.card[data-id="c1"]').click();
  assert.equal(q('dialog .source-card').href,'https://trello.com/c/Ab1cd2Ef');
});

test('Use as template leaves an archived job intact and starts a clean draft',async t=>{
 const {q,all,act,submit,set,choose,requests}=await fixture(t);
 const template={...inputExport.cards[0],closed:true,shortLink:'a123bc45',idShort:15,idMembers:['p1'],due:'2026-01-15',checklists:[{id:'c4',name:'Work',checkItems:[{id:'x',name:'Cut',state:'complete'}]}]};
 await choose({...inputExport,cards:[template],labels:[{id:'extra',name:'Unassigned status',color:'sky'}],actions:[{id:'n2',type:'commentCard',data:{card:{id:'c1'},text:'Private old note'}}]});
 await submit();
 assert.equal(q('#labelFilter').options.length,2);
 act('archive');q('.card').click();act('reuse');
 assert.equal(q('[name=description]').value,template.desc);
 assert.equal(q('[name=due]').value,'');
 assert.equal(q('[name=ref]').value,'');
 assert.equal(q('[name=assignee]').checked,false);
 assert.equal(q('[name=task0-0]').checked,false);
 assert.equal(q('.source-card'),null);
 assert.doesNotMatch(q('dialog').textContent,/Private old note|test.pdf/);
 set('[name=title]','New job from template');
 await submit();
 assert.equal(all('.card').length,1);
 assert.equal(q('.card strong').textContent,'New job from template');
 act('archive');
 assert.equal(all('.card').length,1);
 q('.card').click();
 assert.equal(q('[name=task0-0]').checked,true);
 assert.match(q('dialog').textContent,/Private old note/);
 assert.deepEqual(requests,[]);
});
