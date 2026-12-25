import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {supplierAPI,isSupplier} from '../supplier-api.mjs';

const owner='operator@example.test', editor='partner@example.test', client='customer@example.test';
function fixture(t) {
  const db=new DatabaseSync(':memory:');
  t.after(()=>db.close());
  db.exec('CREATE TABLE rt_members(email TEXT PRIMARY KEY,companyId TEXT,active INTEGER)');
  function prepare(sql,...args) {
    const run=()=>{
      const s=db.prepare(sql);
      if(s.columns().length) return {results:s.all(...args),meta:{changes:0}};
      return {meta:s.run(...args),results:[]};
    };
    return {bind:(...v)=>prepare(sql,...v),first:()=>run().results[0]||null,run};
  }
  function batch(statements) {
    db.exec('BEGIN');
    try {
      const results=statements.map(s=>s.run());
      db.exec('COMMIT');
      return results;
    } catch(e) {db.exec('ROLLBACK');throw e;}
  }
  const env={DB:{prepare,batch},ADMIN_EMAIL:owner,SUPPLIER_EMAILS:' '+editor.toUpperCase()+', planner@example.test '};
  async function request(email,payload,status=200,options={}) {
    const init=payload===undefined?{}:{method:'POST',body:JSON.stringify(payload),headers:{'Content-Type':'application/json'}};
    const res=await supplierAPI(new Request('https://portal.example.test/api/supplier',{...init,...options}),env,email);
    assert.match(res.headers.get('cache-control'),/no-store/);
    const result=await res.json();
    assert.equal(res.status,status,result.error);
    if(status!==200) assert.deepEqual(Object.keys(result),['error']);
    return result;
  }
  const audit=()=>db.prepare('SELECT revision,actor FROM rt_supplier_audit ORDER BY revision').all().map(x=>[x.revision,x.actor]);
  return {db,env,request,audit};
}

function sample() {
  return {
    id:'b',title:'Demo board',members:[{id:'m',name:'Example'}],
    lists:[{id:'a',title:'Incoming',closed:false},{id:'z',title:'Finished',closed:false}],
    cards:[{id:'c',listId:'a',title:'Grinding',description:'Shop note',closed:false,
      labels:[{name:'Review',color:'yellow'}],memberIds:['m'],due:'2027-02-28',start:'',dueComplete:false,
      checklists:[{id:'cl',title:'Checks',items:[{id:'i',title:'Verify',done:false}]}],
      comments:[{id:'note',author:'Technician',text:'Draft',at:'2026-12-24T01:30:00.000Z'}],
      attachments:[{name:'sample.pdf'}],fields:[{name:'Diameter',value:'180'}],ref:'#42'}]};
}
const first=()=>({revision:0,board:sample()});

test('Only exact supplier addresses or admin qualify. No client role overlap, even after revocation',async t=>{
  const {request,db,env}=fixture(t);
  assert.equal(isSupplier(env,editor.toUpperCase()),true);
  assert.equal(isSupplier(env,owner),false);
  await request('',undefined,401);
  await request(editor,undefined,403);
  await request('someone@'+editor.split('@')[1],undefined,403);
  assert.equal(db.prepare("SELECT 1 FROM sqlite_master WHERE name='rt_supplier_board'").get(),undefined);
  await request(owner,first());
  assert.equal((await request(editor)).admin,false);
  assert.equal((await request(editor.toUpperCase())).email,editor);
  assert.equal((await request('planner@example.test')).revision,1);
  await request(client,undefined,403);
  env.SUPPLIER_EMAILS='*@example.test, invalid';
  await request(editor,undefined,403);
  delete env.SUPPLIER_EMAILS;
  await request(editor,undefined,403);
  env.SUPPLIER_EMAILS=client;
  db.prepare("INSERT INTO rt_members VALUES(?,'demo',1)").run(client.toUpperCase());
  await request(client,undefined,403);
  db.exec('UPDATE rt_members SET active=0');
  await request(client,{revision:1,board:sample()},403);
  db.exec('DROP TABLE rt_members');
  await request(client,undefined,503);
});

test('Admin controls imports. Supplier can edit and archive but cannot impersonate, replace or erase',async t=>{
  const {request,audit}=fixture(t);
  assert.deepEqual(await request(owner),{admin:true,email:owner,reviewOnly:false,revision:0,board:null});
  await request(editor,first(),403);
  const original=await request(owner,first());
  assert.equal(original.revision,1);
  for(const mutate of [
    b=>b.id='another', b=>b.title='another', b=>b.members[0].name='Owner',
    b=>b.lists.pop(), b=>b.cards.pop(), b=>b.cards[0].attachments.pop(),
    b=>b.cards[0].comments.pop(), b=>b.cards[0].comments[0].text='edited',
    b=>b.cards[0].checklists[0].items.pop(), b=>b.cards[0].fields.pop()
  ]) {
    const board=sample();mutate(board);
    await request(editor,{revision:1,board},403);
  }
  const board=sample(), card=board.cards[0];
  card.listId='z';
  card.closed=true;
  card.dueComplete=true;
  card.checklists[0].items[0].done=true;
  card.comments.push({id:'c2',author:owner,text:'Complete',at:'2000-01-01'});
  const edited=await request(editor,{revision:1,board});
  assert.equal(edited.revision,2);
  const last=edited.board.cards[0].comments.at(-1);
  assert.equal(last.author,'Supplier');
  assert.notEqual(last.at,'2000-01-01');
  assert.ok(!JSON.stringify(await request(editor)).includes(owner));
  assert.deepEqual((await request(owner)).board,edited.board);
  await request(owner,{revision:1,board:sample()},409);
  const replacement=sample();
  replacement.id='another';
  await request(owner,{revision:2,board:replacement});
  assert.deepEqual(audit(),[[1,owner],[2,editor],[3,owner]]);
});

test('Only administrators can create, modify, reorder or remove the board palette',async t=>{
  const {request,audit}=fixture(t);
  const board=sample();
  await request(owner,{revision:0,board});
  board.palette=[];
  await request(editor,{revision:1,board},403);
  board.palette=[{name:'Rush',color:'red'},{name:'On hold',color:'orange_dark'}];
  await request(owner,{revision:1,board});
  assert.deepEqual((await request(editor)).board.palette,board.palette);
  for(const change of [
    b=>delete b.palette,b=>b.palette.reverse(),b=>b.palette.pop(),
    b=>b.palette[0].name='Other',b=>b.palette[0].color='blue'
  ]) {
    const edited=structuredClone(board);
    change(edited);
    await request(editor,{revision:2,board:edited},403);
  }
  board.cards[0].labels.push(board.palette[1]);
  await request(editor,{revision:2,board});
  delete board.palette;
  await request(owner,{revision:3,board});
  assert.deepEqual(audit(),[[1,owner],[2,owner],[3,editor],[4,owner]]);
});

test('Palette entries use the card label schema with an independent 500-label limit',async t=>{
  const {request}=fixture(t);
  const labels=Array.from({length:500},(_,i)=>({name:'Label '+i,color:'blue'}));
  for(const palette of [null,{},[null],[{name:'No colour'}],[{name:'x',color:'url(bad)'}],
      [{name:'x'.repeat(513),color:'red'}],[{name:'x',color:'red',id:'secret'}],[...labels,labels[0]]]) {
    await request(owner,{revision:0,board:{...sample(),palette}},400);
  }
  const board={...sample(),palette:labels};
  board.cards[0].labels=labels.slice(0,101);
  await request(owner,{revision:0,board},400);
  board.cards[0].labels.pop();
  await request(owner,{revision:0,board});
  assert.deepEqual((await request(editor)).board,board);
});

test('Malformed boards and oversized or non-JSON requests leave the board unchanged',async t=>{
  const {request,audit}=fixture(t);
  await request(owner,undefined,405,{method:'DELETE'});
  await request(owner,first(),415,{headers:{'Content-Type':'text/plain'}});
  await request(owner,first(),400,{body:'{invalid'});
  await request(owner,first(),413,{body:' '.repeat(1536*1024+1)});
  await request(owner,{revision:'0',board:sample()},400);
  for(const mutate of [
    b=>b.admin=true,b=>b.password='stray data',b=>b.id='__proto__',b=>b.cards[0].attachments[0].name='https://example.test',b=>b.lists.push(b.lists[0]),
    b=>b.cards[0].memberIds=['nobody'],b=>b.cards[0].listId='missing',
    b=>b.cards[0].labels[0].color='url(data:example)',b=>b.cards[0].due='2027-02-29',
    b=>b.cards[0].checklists[0].items[0].done=1,b=>b.cards[0].title='',
    b=>b.cards[0].attachments[0].url='https://example.test',b=>b.cards[0].comments[0].id=null
  ]) {
    const board=sample();mutate(board);
    await request(owner,{revision:0,board},400);
  }
  assert.equal((await request(owner)).board,null);
  assert.deepEqual(audit(),[]);
});

test('Concurrent writes have exactly one winner. Failed audit rolls back board contents',async t=>{
  const {db,env,request,audit}=fixture(t);
  await request(owner,first());
  const write=async title=>{
    const board=sample();board.cards[0].title=title;
    return supplierAPI(new Request('https://portal.example.test/api/supplier',{
      method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({revision:1,board})}),env,editor);
  };
  const results=await Promise.all([write('A'),write('B')]);
  assert.deepEqual(results.map(r=>r.status).sort(),[200,409]);
  const snapshot=await request(owner);
  assert.equal(snapshot.revision,2);
  assert.equal(audit().length,2);
  db.exec("CREATE TRIGGER reject_audit BEFORE INSERT ON rt_supplier_audit BEGIN SELECT RAISE(ABORT,'rollback'); END");
  await request(editor,{revision:2,board:sample()},503);
  assert.deepEqual(await request(owner),snapshot);
});

test('A locally normalized export can be reviewed and saved without raw membership or file details',async t=>{
  await import('../trello-import.js');
  const raw={id:'source',name:'Pilot',lists:[{id:'list1',name:'Received'}],
    members:[{id:'m1',fullName:'Operator',email:'secret@example.test'}],
    labels:[{id:'l1',name:'QA',color:'blue'},{id:'l2',name:'Next',color:'pink'}],
    cards:[{id:'job',name:'Example',idList:'list1',idMembers:['m1'],due:'2027-02-21',
      labels:[{id:'l1',name:'QA',color:'blue'}],
      attachments:[{name:'drawing.pdf',url:'https://files.example.test/private'}]}],
    checklists:[{id:'qc',idCard:'job',name:'Details',checkItems:[{id:'item',name:'Check',state:'incomplete'}]}],
    actions:[{type:'commentCard',id:'c',data:{card:{id:'job'},text:'Draft'},memberCreator:{fullName:'Technician'}}]};
  const {board}=globalThis.parseTrelloBoard(JSON.stringify(raw));
  const {request}=fixture(t);
  await request(owner,{board,revision:0});
  const saved=await request(editor);
  assert.deepEqual(saved.board,board);
  assert.deepEqual(saved.board.palette,[{name:'QA',color:'blue'},{name:'Next',color:'pink'}]);
  assert.doesNotMatch(JSON.stringify(saved.board),/secret@example|files\.example/);
  assert.equal(saved.board.cards[0].comments[0].text,'Draft');
});

test('Commercial text is refused on first import, new edits and stale reads, including archived jobs',async t=>{
 const {request,db}=fixture(t);
 const hidden=sample();
 hidden.cards[0].closed=true;
 hidden.cards[0].comments[0].text='Nabavna cijena 55';
 await request(owner,{revision:0,board:hidden},422);
 await request(owner, first());
 for(const who of [owner,editor]){
   for(const field of [{description:'Unit price 100'},{fields:[{name:'Margin',value:'15%'}]},{title:'iznos 200€'},{attachments:[{name:'Ponuda-2025.pdf'}]}]) {
     const board=sample();
     Object.assign(board.cards[0],field);
     await request(who,{revision:1,board},422);
   }
 }
 assert.equal((await request(owner)).revision,1);
 db.prepare('UPDATE rt_supplier_board SET payload=?').run(JSON.stringify(hidden));
 await request(editor,undefined,422);
 await request(owner,undefined,422);
});

test('Supplier responses omit source links, edits retain them for administrators only',async t=>{
 const {request}=fixture(t);
 const initial=first(), card=initial.board.cards[0];
 card.fields.push({name:'Trello card',value:'AB123456'});
 await request(owner,initial);
 const {revision,board}=await request(editor);
 assert.doesNotMatch(JSON.stringify(board),/AB123456|Trello card/);
 board.cards[0].description='Measured on incoming inspection';
 const saved=await request(editor,{revision,board});
 assert.doesNotMatch(JSON.stringify(saved),/AB123456|Trello card/);
 const original=await request(owner);
 assert.equal(original.board.cards[0].fields.at(-1).value,'AB123456');
 assert.equal(original.board.cards[0].description,board.cards[0].description);
});
