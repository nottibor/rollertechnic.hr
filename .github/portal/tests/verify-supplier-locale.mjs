import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {JSDOM,VirtualConsole} from 'jsdom';
import {transformSync} from 'esbuild';
import bilingual from '../supplier-locale.js';

const read=name=>readFileSync(new URL('../'+name,import.meta.url),'utf8');
const compile=(name,kind)=>transformSync(bilingual(read(name),kind),{loader:'js',target:'es2022',minify:true}).code;
const importer=compile('trello-import.js','trello'), ui=compile('supplier.js','supplier');
const tick=()=>new Promise(r=>setImmediate(r));
const raw=JSON.stringify({
  id:'board',name:'Board members',members:[{id:'m1',fullName:'New job'}],
  lists:[{id:'A',name:'Archive'},{id:'B',name:'Comments'}],
  cards:[{id:'card',idList:'A',idMembers:['m1'],idShort:12,shortLink:'AbCd0102',name:'Import Trello',desc:'Job title <mark>Cancel</mark> — Žćšđ',
    due:'2026-09-03',start:'2026-09-01',labels:[{name:'Save changes',color:'blue'}],
    attachments:[{name:'Comments.pdf'}],customFieldItems:[{idCustomField:'f1',value:{text:'Close'}}]}],
  customFields:[{id:'f1',name:'Description'}],
  actions:[{type:'commentCard',id:'a',date:'2025-03-02T01:00:00Z',idMemberCreator:'m1',data:{card:{id:'card'},text:'Supplier portal'}}],
  checklists:[{id:'ch1',idCard:'card',name:'Work steps',checkItems:[{id:'step',name:'Mark due date complete',state:'incomplete'}]}]
});
async function fixture(t,preference,language='en-US',admin=true,empty=false){
  const console=new VirtualConsole(), errors=[];
  console.on('jsdomError',e=>errors.push(e.message));
  const w=new JSDOM(read('supplier.html'),{runScripts:'outside-only',url:'https://portal.example.test/supplier',virtualConsole:console}).window;
  t.after(()=>{w.close();assert.deepEqual(errors,[]);});
  Object.defineProperty(w.navigator,'language',{value:language});
  if(preference==='restricted')Object.defineProperty(w,'localStorage',{get(){throw new Error('Unavailable')}});
  else if(preference)w.localStorage.setItem('rt-portal-lang',preference);
  w.structuredClone=structuredClone;
  w.Blob=Blob;
  w.matchMedia=()=>({matches:false});
  const q=selector=>w.document.querySelector(selector);
  const act=cmd=>q('[data-cmd="'+cmd+'"]').click();
  const modal=q('dialog');
  modal.showModal=()=>{modal.open=true;};
  modal.close=()=>{modal.open=false;};
  w.eval(importer);
  const normalized=w.parseTrelloBoard(raw);
  let revision=1,board=empty?null:structuredClone(normalized.board);
  const requests=[];
  w.fetch=async(url,init)=>{
    assert.equal(url,'/api/supplier');
    requests.push(init.method);
    if(init.method==='POST'){
      board=JSON.parse(init.body).board;
      revision++;
    }
    return Response.json({revision,admin,reviewOnly:admin,email:'operator@example.test',board});
  };
  w.eval(ui);
  await tick();
  return {w,q,act,normalized,requests,current:()=>board};
}

test('Saved portal language wins. Browser Croatian works without saved preferences or local storage',async t=>{
  for(const [pref,browser,expected] of [['hr','en-US','hr'],['en','hr-HR','en'],[null,'hr-HR','hr'],['restricted','hr-HR','hr'],[null,'de-DE','en']]){
    const {w,q,requests}=await fixture(t,pref,browser);
    assert.equal(w.document.documentElement.lang,expected);
    assert.equal(q('[data-cmd=new]').textContent,expected==='hr'?'Novi nalog':'New job');
    assert.equal(q('#search').placeholder,expected==='hr'?'Pretraži naloge':'Search jobs');
    assert.equal(q('a[href="/logout"]').textContent,expected==='hr'?'Odjava':'Sign out');
    assert.deepEqual(requests,['GET']);
  }
});

test('Croatian labels keep command IDs, access checks and imported board values independent of language',async t=>{
  const {w,q,act,normalized,current,requests}=await fixture(t,'hr');
  const original=structuredClone(normalized.board);
  const english=await fixture(t,'en');
  assert.deepEqual(original,structuredClone(english.normalized.board));
  assert.equal(normalized.warnings.some(w=>w.includes('nazivi privitaka')),true);
  assert.equal(q('h1').textContent,'Board members');
  assert.equal(q('.eyebrow').textContent,'Administratorski pregled');
  assert.equal(q('.heading .hint').textContent,'Ovu ploču vide samo administratori.');
  assert.equal(q('#labelFilter').getAttribute('aria-label'),'Filtriraj po oznaci');
  assert.equal(q('#labelFilter').options[0].textContent,'Sve oznake');
  assert.equal(q('#labelFilter').options[1].textContent,'Save changes');
  assert.equal(q('.lane h2').textContent,'Archive');
  assert.equal(q('.card strong').textContent,'Import Trello');
  assert.equal(q('.tag').textContent,'Save changes');
  assert.equal(q('.card .ava').title,'New job');
  assert.equal(q('[data-cmd=board]').textContent,'Ploča');
  act('list');
  assert.ok(q('.list .card'));
  act('archive');
  assert.ok(q('.empty'));
  act('board');
  q('.card').click();
  assert.equal(q('[name=title]').value,'Import Trello');
  assert.equal(q('[name=description]').value,'Job title <mark>Cancel</mark> — Žćšđ');
  assert.equal(q('mark'),null);
  assert.equal(q('[name=lane]').value,'A');
  assert.equal(q('[name=lane]').selectedOptions[0].textContent,'Archive');
  assert.equal(q('[name=due]').value,'2026-09-03');
  assert.equal(q('[name=start]').value,'2026-09-01');
  assert.equal(q('[name=f0]').value,'Close');
  assert.equal(q('.source-card').textContent,'Otvori u Trellu');
  assert.equal(q('.source-card').href,'https://trello.com/c/AbCd0102');
  assert.equal(q('[name=task0-0]').parentElement.textContent,'Mark due date complete');
  assert.equal(q('article p').textContent,'Supplier portal');
  assert.equal(q('[name=colour]').value,'blue');
  assert.equal(q('[name=colour]').selectedOptions[0].textContent,'Plava');
  assert.equal(q('[type=submit]').textContent,'Spremi izmjene');
  q('[type=submit]').click();await tick();
  assert.deepEqual(current(),original);
  assert.deepEqual(requests,['GET','POST']);
  const member=await fixture(t,'hr','hr-HR',false);
  assert.equal(member.q('[data-cmd=people],[data-cmd=import],a[href="/"]'),null);
  assert.throws(()=>w.parseTrelloBoard('{}'),/Odaberite JSON/);
});

test('Private import confirmation remains required in Croatian and the JSON body is untouched',async t=>{
  const {q,act,normalized,current,requests}=await fixture(t,'hr','en-US',true,true);
  assert.equal(q('[data-cmd=paste]').textContent,'Zalijepi JSON ploče');
  act('paste');
  q('[name=raw]').value=raw;
  assert.equal(q('[type=submit]').textContent,'Pregledaj JSON');
  q('[type=submit]').click();await tick();
  const confirm=q('dialog [type=checkbox]');
  assert.ok(confirm.required);
  assert.match(confirm.parentElement.textContent,/samo za administratorski pregled/);
  assert.equal(q('dialog h3').textContent,'Board members');
  assert.equal(q('dialog details p').textContent,'Import Trello');
  assert.equal(q('[type=submit]').textContent,'Uvezi ploču');
  q('[type=submit]').click();await tick();
  assert.deepEqual(requests,['GET']);
  confirm.checked=true;
  q('[type=submit]').click();await tick();
  assert.deepEqual(requests,['GET','POST']);
  assert.deepEqual(current(),structuredClone(normalized.board));
});
