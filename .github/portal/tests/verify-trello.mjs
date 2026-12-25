import test from 'node:test';
import assert from 'node:assert/strict';
import '../trello-import.js';

const parse=src=>globalThis.parseTrelloBoard(JSON.stringify(src));
const sample=()=>({
  id:'b1',name:'Demo press',lists:[
    {id:'l3',name:'Closed',pos:30,closed:true},
    {id:'l1',name:'Inspection',pos:10},{id:'l2',name:'Grinding',pos:20}
  ],members:[{id:'m1',fullName:'Test Operator',email:'private@example.test',avatarUrl:'https://example.test/unused'}],
  labels:[{id:'red',color:'red',name:'Rush'}],
  cards:[
    {id:'c2',idList:'l1',name:'Guide',pos:40,closed:true},
    {id:'c3',idList:'l3',name:'Spare',pos:50},
    {id:'c1',idList:'l1',idShort:34,pos:1,name:'Coater',desc:'Line 1\nLine 2',
      start:'2026-05-01T09:30:00+02:00',due:'2026-05-14T00:00:00Z',dueComplete:true,idMembers:['m1'],
      idChecklists:['q1'],idLabels:['red','blue'],labels:[{id:'blue',color:'blue',name:'Repair'}],
      attachments:[{name:'drawing.pdf',url:'https://example.test/private',bytes:45,previews:[{id:'secret'}]}],
      customFieldItems:[{idCustomField:'f1',idValue:'opt1'},{idCustomField:'f2',value:{number:0}},
        {idCustomField:'f3',value:{checked:'false'}}]}
  ],
  customFields:[{id:'f1',name:'Material',options:[{id:'opt1',value:{text:'EPDM'}}]},
    {id:'f2',name:'Passes'},{id:'f3',name:'Released'}],
  checklists:[{id:'q1',name:'Measure',checkItems:[
    {id:'i2',name:'Verify',state:'incomplete',pos:2},
    {id:'i1',name:'Check core',state:'complete',pos:1}]}],
  actions:[
    {id:'a2',type:'commentCard',date:'2026-03-12T00:00:00Z',idMemberCreator:'m1',data:{text:'Second',card:{id:'c1'}}},
    {id:'a1',type:'commentCard',date:'2026-03-11T00:00:00Z',memberCreator:{fullName:'Former Operator'},data:{text:'First',card:{id:'c1'}}},
    {type:'updateCard',data:{text:'secret'}}]
});

test('Trello preview preserves ordered cards, dates, lists, labels, members, checklists and custom fields',()=>{
  const {board,warnings,stats}=globalThis.parseTrelloBoard('\uFEFF'+JSON.stringify(sample()));
  assert.deepEqual(board.lists.map(l=>l.id),['l1','l2','l3']);
  assert.equal(board.lists[2].closed,true);
  assert.deepEqual(board.cards.map(c=>c.id),['c1','c2','c3']);
  assert.equal(board.cards[1].closed,true);
  assert.equal(board.cards[2].closed,false);
  assert.deepEqual(board.members,[{id:'m1',name:'Test Operator'}]);
  const c=board.cards[0];
  assert.equal(c.ref,'#34');
  assert.equal(c.description,'Line 1\nLine 2');
  assert.deepEqual(c.memberIds,['m1']);
  assert.deepEqual(c.labels,[{name:'Repair',color:'blue'},{name:'Rush',color:'red'}]);
  assert.equal(c.start,'2026-05-01T07:30:00.000Z');
  assert.equal(c.due,'2026-05-14T00:00:00.000Z');
  assert.equal(c.dueComplete,true);
  assert.deepEqual(c.checklists[0].items,[{id:'i1',title:'Check core',done:true},{id:'i2',title:'Verify',done:false}]);
  assert.deepEqual(c.fields,[{name:'Material',value:'EPDM'},{name:'Passes',value:'0'},{name:'Released',value:'false'}]);
  assert.deepEqual(c.comments.map(x=>[x.author,x.text]),[['Former Operator','First'],['Test Operator','Second']]);
  assert.deepEqual(c.attachments,[{name:'drawing.pdf'}]);
  assert.doesNotMatch(JSON.stringify(board),/example\.test|secret/);
  assert.deepEqual(stats,{lists:3,archivedLists:1,cards:3,archivedCards:2,members:1,labels:2,checklists:1,
    items:2,comments:2,attachments:1,fields:3,bytes:Buffer.byteLength(JSON.stringify(board)),exceedsLimits:false});
  assert.match(warnings.join(' '),/Attachment names only/);
});
test('Board palette includes unused labels without private metadata or changes to job labels',()=>{
  const src=sample();
  src.labels.push({id:'unused',name:'  Čeka kupca  ',color:'GREEN_DARK',idBoard:'secret',uses:0});
  const {board,stats}=parse(src);
  assert.deepEqual(board.palette,[{name:'Rush',color:'red'},{name:'Čeka kupca',color:'green_dark'}]);
  assert.equal(stats.labels,2);
  assert.ok(board.cards.every(c=>c.labels.every(l=>l.name!=='Čeka kupca')));
  src.labels[1].color='url(bad)';
  assert.throws(()=>parse(src),/Invalid Trello label color/);
  src.labels=[];
  assert.equal(Object.hasOwn(parse(src).board,'palette'),false);
  delete src.labels;
  assert.equal(Object.hasOwn(parse(src).board,'palette'),false);
});
test('A palette above 500 remains available in preview but cannot be saved',()=>{
  const src=sample();
  src.labels=Array.from({length:500},(_,i)=>({id:'l'+i,name:'Label '+i,color:'blue'}));
  assert.equal(parse(src).stats.exceedsLimits,false);
  src.labels.push({id:'extra',name:'Extra',color:'red'});
  const preview=parse(src);
  assert.equal(preview.stats.exceedsLimits,true);
  assert.equal(preview.board.palette.length,501);
});
test('Missing records are counted and never associated with another job',()=>{
  const src=sample();
  src.cards[2].badges={comments:7,attachments:2};
  src.cards[2].idLabels.push('unknown');
  src.cards[2].idMembers.push('missing');
  src.cards[2].idChecklists.push('q0');
  src.actions.push({type:'commentCard',id:'a3',data:{card:{id:'other'},text:'Hidden'}});
  src.checklists.push({id:'q9',idCard:'missing',name:'Hidden'});
  const {board,warnings}=parse(src);
  assert.doesNotMatch(JSON.stringify(board),/Hidden/);
  assert.equal(board.members.length,2);
  for (const term of ['Missing comments based on card counts (5)','Missing attachment records (1)',
    'Missing label references','checklists missing','without a matching card','placeholders'])
    assert.ok(warnings.some(w=>w.includes(term)),term);
});
test('Only display names and attachment file names survive metadata filtering',()=>{
  const src=sample();
  src.members[0].fullName='fake@example.test';
  src.actions[0].memberCreator={fullName:'fake@example.test'};
  src.cards[2].attachments.push({name:'https://example.test/file?key=secret'});
  const {board}=parse(src);
  assert.doesNotMatch(JSON.stringify(board),/example\.test|https:|secret/);
  assert.equal(board.cards[0].attachments[1].name,'Attachment');
});
test('Trello rejects invalid or ambiguous imports without leaking raw contents',()=>{
  assert.throws(()=>globalThis.parseTrelloBoard('{secret'),/Choose one/);
  for (const mutate of [
    s=>{s.lists=[]}, s=>{s.cards[0].idList='x'},s=>{s.cards[1].id='c1'},s=>{s.cards[0].id='__proto__'},
    s=>{s.cards[0].due='2026-02-30'},s=>{s.members={}},s=>{s.cards[0].closed='true'},
    s=>{s.cards[2].labels[0].color='url(bad)'},s=>{s.cards[2].name='\u202eTitle'},
    s=>{s.checklists[0].idCard='c2'}
  ]) {
    const src=sample(); mutate(src); assert.throws(()=>parse(src));
  }
});
test('Oversized text remains intact in preview and is flagged before saving',()=>{
  const src=sample();src.cards[0].desc='č'.repeat(65537);
  const r=parse(src);
  assert.equal(r.board.cards[1].description,src.cards[0].desc);
  assert.equal(r.stats.exceedsLimits,true);
  assert.equal(r.stats.bytes,Buffer.byteLength(JSON.stringify(r.board)));
});
test('Calendar days, inline labels and nested checklists survive Trello exports without expansion tables',()=>{
  const src=sample();
  const c=src.cards[2];
  c.labels=[{name:'Rush',color:'orange_dark'}];
  c.idLabels=[];
  c.due='2026-12-24';
  c.checklists=src.checklists;
  delete src.checklists;
  src.cards[1].pos=-1;
  const r=parse(src);
  assert.equal(r.board.cards[0].id,c.id);
  assert.equal(r.board.cards[0].due,c.due);
  assert.deepEqual(r.board.cards[0].labels,c.labels);
  assert.equal(r.stats.items,2);
});
