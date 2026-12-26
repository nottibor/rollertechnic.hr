// UI smoke tests, no network. npm install jsdom before running with node --test.
import {JSDOM,VirtualConsole} from 'jsdom';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const get = name=>readFileSync(new URL('../'+name,import.meta.url),'utf8');
const tick = ()=>new Promise(r=>setImmediate(r));
const record = {
  id:'abc-123',ref:'R-007',machine:'First line',companyId:'company-a',cover:'EPDM',diameter:'72',
  due:'2020-03-14',status:'active',revision:2,events:[{text:'<i>Sample</i>',date:'2020-01-01'}],
  files:[{id:'doc-1',name:'Report.pdf',date:'2020-01-01',size:2112}],cost:'Hidden cost',internal:'Private notes'
};
async function fixture(t,path='/',options={},denied=false,delivery='sent') {
  const virtualConsole=new VirtualConsole();
  let errors=[];
  virtualConsole.on('jsdomError',e=>errors.push(e.message));
  const {window:w}=new JSDOM(get('index.html'),{virtualConsole,runScripts:'outside-only',url:'https://portal.example.test'+path});
  t.after(()=>{w.close();assert.deepEqual(errors,[]);});
  const state={admin:true,invitations:true,deletedCompanies:[],email:'pilot@example.test',members:[],companies:[{id:'company-a',name:'Demo A'}],rollers:[record],filesMax:1572864,...options};
  const posts=[];
  w.fetch=async (url,init)=>{
    if (url==='/api/state')return Response.json(denied?{error:'Denied'}:state,{status:denied?403:200});
    assert.equal(init.headers['X-RT-Request'],'portal');
    assert.equal(init.method,'POST');
    posts.push([url,typeof init.body==='string'?JSON.parse(init.body):init.body]);
    return Response.json({ok:true,delivery});
  };
  const dialog=w.document.getElementById('modal');
  dialog.showModal=()=>dialog.open=true;
  dialog.close=()=>dialog.open=false;
  const q=sel=>w.document.querySelector(sel);
  const act=name=>q('[data-action="'+name+'"]').click();
  const submit=async()=>{
    q('[type="submit"]').click();
    await tick();
  };
  const set=(sel,value)=>{
    const input=q(sel);
    input.value=value;
    input.dispatchEvent(new w.Event(input.type==='search'?'input':'change'));
  };
  w.eval(get('app.js'));
  await tick();
  return {w,q,act,submit,set,posts,state};
}
test('Dashboard filtering and HR theme changes are local',async t=>{
  const {q,set,w,posts}=await fixture(t);
  assert.equal(q('.row[href]').pathname,'/r/abc-123');
  set('#search','No matching');
  assert.equal(q('.row[href]'),null);
  set('#search','EpdM');
  assert.ok(q('.row[href]'));
  q('[data-filter=due]').click();
  assert.ok(q('.late'));
  set('#language','hr');
  assert.match(q('h1').textContent,/Putovnice/);
  set('#theme','dark');
  assert.equal(w.document.documentElement.dataset.theme,'dark');
  assert.doesNotMatch(JSON.stringify(w.localStorage),/EPDM/);
  assert.equal(posts.length,0);
});
test('Private portal requires an authorised identity and hides foreign rollers',async t=>{
  const denied=await fixture(t,'/',{},true);
  assert.equal(denied.q('h1').textContent,'Access required');
  assert.equal(denied.q('a.row'),null);
  const unknown=await fixture(t,'/r/other',{admin:false});
  assert.equal(unknown.q('h1').textContent,'Passport unavailable');
  assert.doesNotMatch(unknown.q('main').textContent,/R-007/);
});
test('Client can add service notes, see files and review a quote without exposing staff-only fields',async t=>{
  const {q,act,posts,submit,set}=await fixture(t,'/r/abc-123',{admin:false});
  assert.ok(q('a[download][href="/api/files/doc-1"]'));
  assert.equal(q('[data-action=approve]'),null);
  assert.equal(q('[data-action=upload]'),null);
  assert.doesNotMatch(q('main').textContent,/Hidden cost|Private notes/);
  assert.equal(q('.entry i'),null);
  act('service');
  set('[name=note]','Inspection only');
  set('[name=date]','2026-12-25');
  await submit();
  assert.deepEqual(posts[0],['/api/rollers/abc-123/events',{date:'2026-12-25',text:'Inspection only'}]);
  act('quote');
  assert.match(q('#copy').value,/EPDM/);
  assert.doesNotMatch(q('#copy').value,/Demo A|Private notes|Hidden cost|Sample|Report/);
  assert.equal(q('dialog a').href,'https://rollertechnic.hr/contact-and-quote.html');
  assert.equal(posts.length,1);
});
test('Manual invitations require explicit confirmation for one company',async t=>{
  const {q,act,posts,submit,set}=await fixture(t,'/#access');
  act('grant-0');
  assert.equal(q('dialog strong').textContent,'Demo A');
  assert.equal(q('[name=companyId]'),null);
  set('[name=email]','client@example.test');
  await submit();
  assert.equal(posts.length,0);
  q('dialog [type=checkbox]').checked=true;
  await submit();
  assert.deepEqual(posts[0],['/api/members',{email:'client@example.test',companyId:'company-a',active:true,language:'en',invite:true}]);
  assert.equal(q('#alerts').textContent,'Invitation sent.');
});
test('Empty workspace cannot add sample records or reach a partner board',async t=>{
  const {q,posts}=await fixture(t,'/',{companies:[],rollers:[]});
  assert.equal(q('[data-action=seed],a[href*="supplier"]'),null);
  assert.ok(q('[data-action=company]'));
  assert.deepEqual(posts,[]);
});
test('Approval, edit and permanent QR label are revision- and identity-aware',async t=>{
  const {q,act,w,submit,posts,set}=await fixture(t,'/r/abc-123');
  act('approve');
  await submit();
  assert.equal(posts.length,0);
  q('dialog input[type=checkbox]').checked=true;
  await submit();
  assert.deepEqual(posts[0],['/api/rollers/abc-123/approve',{revision:2}]);
  act('edit');
  set('[name=cover]','PU');
  await submit();
  assert.equal(posts[1][1].cover,'PU');
  assert.equal(posts[1][1].companyId,'company-a');
  assert.equal(posts[1][1].revision,2);
  let url,printed=false;
  w.qrcode=()=>({addData:v=>url=v,make(){},createSvgTag:()=>'<svg></svg>'});
  w.print=()=>{printed=true;assert.ok(q('#label svg'));assert.doesNotMatch(q('#label').textContent,/Private notes/);};
  act('print');
  assert.ok(printed);
  assert.equal(url,'https://portal.example.test/r/abc-123');
});
test('Import previews locally, strips notes, certificate data, file and password from submitted values',async t=>{
  const {q,act,w,submit,posts,set}=await fixture(t);
  act('import');
  q('input[type=file]').required=false;
  let received;
  w.openRTP=async(file,pw)=>{
    received=pw;
    return {ref:'R-099',machine:'<mark>Test</mark>',log:'private log',cert:'certificate'};
  };
  set('[name=pw]','  local passphrase  ');
  await submit();
  assert.equal(received,'  local passphrase  ');
  assert.equal(q('dialog mark'),null);
  assert.equal(posts.length,0);
  assert.equal(q('[name=ref]').value,'R-099');
  set('[name=companyId]','company-a');
  await submit();
  assert.equal(posts[0][0],'/api/rollers');
  assert.equal(posts[0][1].machine,'<mark>Test</mark>');
  assert.doesNotMatch(JSON.stringify(posts),/certificate|private log|passphrase/);
});

const approvedRoller={...record,approvedBy:'Roller Technic',approvedAt:'2026-12-24',requests:[
  {id:'req1',revision:1,quantity:4,note:'<em>Plant A</em>',closed:false,date:'2026-12-23',by:'Customer'},
  {id:'req2',revision:2,quantity:5,note:'',closed:false,date:'2026-12-24'},
  {id:'req3',revision:2,quantity:5,note:'',closed:true,date:'2026-12-25'}
]};
test('Repeat quotes require current approval, valid quantity and an explicit portal-only submission',async t=>{
  const draft=await fixture(t,'/r/abc-123');
  assert.equal(draft.q('[data-action=repeat]'),null);
  const {q,act,submit,posts,set}=await fixture(t,'/r/abc-123',{admin:false,rollers:[approvedRoller]});
  assert.equal(q('[data-action=finish-0]'),null);
  assert.equal(q('article em'),null);
  assert.match(q('main').textContent,/Plant A/);
  assert.ok(q('[data-action=quote]'));
  act('repeat');
  assert.match(q('dialog').textContent,/no email and places no order/);
  set('[name=quantity]','10000');
  await submit();
  assert.equal(posts.length,0);
  set('[name=quantity]','4');
  set('textarea[name=note]',' Pilot ');
  await submit();
  assert.deepEqual(posts,[['/api/rollers/abc-123/requests',{revision:2,quantity:4,note:'Pilot'}]]);
});
test('Admin counts open quotes per request and closes a selected request only after confirmation',async t=>{
  const home=await fixture(t,'/',{rollers:[approvedRoller,{...record,id:'different'}]});
  assert.equal(home.q('[data-filter=quotes] strong').textContent,'2');
  home.q('[data-filter=quotes]').click();
  assert.equal(home.w.document.querySelectorAll('.row[href]').length,1);
  const {act,q,submit,posts}=await fixture(t,'/r/abc-123',{rollers:[approvedRoller]});
  assert.equal(q('[data-action=finish-2]'),null);
  act('finish-0');
  assert.equal(posts.length,0);
  await submit();
  assert.deepEqual(posts,[['/api/requests/req1/close',{}]]);
});
test('Invitations explain passwordless login and only mention manual access when required',async t=>{
  const {act,q,set}=await fixture(t,'/#access');
  act('grant-0');
  assert.match(q('dialog').textContent,/one-time code/);
  assert.doesNotMatch(q('dialog').textContent,/Cloudflare Access/);
  act('close');
  set('#language','hr');
  act('grant-0');
  assert.match(q('dialog').textContent,/jednokratni kod/);
  assert.equal(q('dialog [name=language]').value,'hr');
  assert.doesNotMatch(q('dialog').textContent,/Cloudflare Access/);
  const manual=await fixture(t,'/#access',{manualAccess:true});
  manual.act('grant-0');
  assert.match(manual.q('dialog').textContent,/Cloudflare Access/);
});

test('The administrator has technical notes and no monetary field',async t=>{
  const {q,act}=await fixture(t,'/r/abc-123');
  assert.doesNotMatch(q('main').textContent,/Hidden cost|Cost and currency/);
  act('edit');
  assert.equal(q('[name=cost]'),null);
  assert.ok(q('[name=internal]'));
});

test('Changing a selected customer PDF clears the technical file confirmation',async t=>{
  const {q,act,w}=await fixture(t,'/r/abc-123');
  act('upload');
  const reviewed=q('dialog [name=reviewed]');
  assert.ok(reviewed.required);
  reviewed.checked=true;
  q('dialog [name=pdf]').dispatchEvent(new w.Event('change',{bubbles:true}));
  assert.equal(reviewed.checked,false);
});

const directory={
  companies:[{id:'company-a',name:'Šuma & <b>Test</b>'},{id:'company-b',name:'Example B'},{id:'company-c',name:'Example C'}],
  members:[
    {companyId:'company-a',email:'a@example.test',active:true},
    {companyId:'company-a',email:'b@example.test',active:false},
    {companyId:'company-b',email:'c@example.test',active:false}
  ]
};
test('Company search, status counts and drilldowns stay local and use original company identities',async t=>{
  const {q,w,set,posts,act}=await fixture(t,'/#access',directory);
  assert.equal(q('[data-directory=all] strong').textContent,'3');
  assert.equal(q('[data-directory=on] strong').textContent,'1');
  assert.equal(q('[data-directory=off] strong').textContent,'2');
  assert.equal(q('summary strong b'),null);
  q('[data-directory=off]').click();
  assert.equal(w.document.querySelectorAll('.firm').length,2);
  assert.ok(q('.firm .flag.wait'));
  set('#directory-search','SUMA');
  assert.ok(q('[data-action=reset-directory]'));
  act('reset-directory');
  set('#directory-search','suma');
  assert.equal(q('.firm').dataset.index,'0');
  set('#directory-search','c@examp');
  assert.equal(q('.firm').dataset.index,'1');
  set('#language','hr');
  assert.equal(q('.firm').dataset.index,'1');
  assert.equal(q('.firm .flag').textContent,'Onemogućen');
  act('grant-1');
  assert.equal(q('dialog strong').textContent,'Example B');
  act('close');
  set('#directory-search','suma');
  act('passports-0');
  await new Promise(resolve=>w.setTimeout(resolve,5));
  assert.equal(q('#company').value,'company-a');
  assert.equal(q('.row[href] strong').textContent,'R-007');
  assert.equal(posts.length,0);
  assert.doesNotMatch(JSON.stringify(w.localStorage),/example.test|Šuma/i);
});
test('The admin starts in the directory with staged companies and no automatic access',async t=>{
  const {q,act,set,submit,posts}=await fixture(t,'/',{companies:directory.companies,rollers:[]});
  assert.ok(q('#directory-search'));
  assert.equal(q('[data-directory=off] strong').textContent,'3');
  assert.equal(q('[data-directory=on] strong').textContent,'0');
  act('company');
  set('[name=name]','Example D');
  await submit();
  assert.deepEqual(posts,[['/api/companies',{name:'Example D'}]]);
  const other=await fixture(t,'/#passports',{companies:directory.companies,rollers:[]});
  assert.ok(other.q('#search'));
});
test('Customer membership and the admin directory cannot be reached by a customer hash change',async t=>{
  const {q,posts}=await fixture(t,'/#access',{admin:false,rollers:[]});
  assert.equal(q('#directory-search,[data-action=company],nav'),null);
  assert.ok(q('#search'));
  assert.deepEqual(posts,[]);
});
test('A roller created from a company row stays scoped to the selected company',async t=>{
  const {q,act,set,submit,posts}=await fixture(t,'/#access',directory);
  act('roller-2');
  assert.equal(q('dialog [name=companyId]'),null);
  assert.match(q('dialog').textContent,/Example C/);
  set('[name=ref]','R-100');
  await submit();
  assert.equal(posts[0][1].companyId,'company-c');
  assert.equal(posts.length,1);
});

test('Delete requires an exact company name and never sends email',async t=>{
  const {q,act,set,submit,posts}=await fixture(t,'/#access',directory);
  act('delete-0');
  assert.ok(q('dialog button.danger'));
  assert.match(q('dialog').textContent,/hides its passports/);
  assert.equal(q('dialog strong b'),null);
  set('[name=name]','Example B');
  await submit();
  assert.match(q('#issue').textContent,/does not match/);
  assert.deepEqual(posts,[]);
  set('[name=name]',directory.companies[0].name);
  await submit();
  assert.deepEqual(posts,[['/api/companies/company-a/delete',{name:directory.companies[0].name}]]);
  assert.match(q('#alerts').textContent,/Trash/);
});
test('Trash remains available when there are no active companies and restore does not invite',async t=>{
  const {q,act,posts,submit}=await fixture(t,'/',{companies:[],rollers:[],
    deletedCompanies:[{id:'company-a',name:'<i>Retired</i>',deletedAt:'2026-12-23T12:00:00Z'}]});
  assert.match(q('[data-action=trash]').textContent,/Trash \(1\)/);
  act('trash');
  assert.equal(q('.bin-row i'),null);
  assert.equal(q('[data-action^=grant]'),null);
  act('restore-0');
  assert.match(q('dialog').textContent,/Access stays disabled/);
  await submit();
  assert.deepEqual(posts,[['/api/companies/company-a/restore',{name:'<i>Retired</i>'}]]);
  assert.match(q('#alerts').textContent,/Access remains disabled/);
});
test('Active address changes require a new email, confirmation and a selected invitation language',async t=>{
  const {q,w,act,posts,submit,set}=await fixture(t,'/#access',directory);
  act('change-0');
  assert.match(q('dialog').textContent,/a@example.test.*old address/);
  set('[name=newEmail]','A@example.test');
  q('[type=checkbox]').checked=true;
  await submit();
  assert.match(q('#issue').textContent,/different email/);
  assert.deepEqual(posts,[]);
  set('[name=newEmail]','new@example.test');
  q('[name=newEmail]').dispatchEvent(new w.Event('input',{bubbles:true}));
  assert.equal(q('[type=checkbox]').checked,false);
  q('[type=checkbox]').checked=true;
  set('[name=language]','hr');
  await submit();
  assert.deepEqual(posts,[['/api/members/change',{companyId:'company-a',email:'a@example.test',newEmail:'new@example.test',active:true,language:'hr'}]]);
});
test('Disabling and correcting an inactive address remain possible when email delivery is unavailable',async t=>{
  const {q,act,posts,submit,set}=await fixture(t,'/#access',{...directory,invitations:false});
  for(const action of ['grant-0','resend-0','change-0','member-1'])assert.equal(q('[data-action='+action+']').disabled,true);
  assert.equal(q('[data-action=test-invitation]'),null);
  act('member-0');
  await submit();
  act('change-1');
  assert.equal(q('dialog [name=language]'),null);
  set('[name=newEmail]','new@example.test');
  await submit();
  assert.deepEqual(posts,[
    ['/api/members',{companyId:'company-a',email:'a@example.test',active:false}],
    ['/api/members/change',{companyId:'company-a',email:'b@example.test',newEmail:'new@example.test',active:false,language:'en'}]
  ]);
});
test('Failed and pending invitation status, resend and reactivation are company specific',async t=>{
  const {q,act,posts,submit}=await fixture(t,'/#access',{...directory,members:[
    {...directory.members[0],delivery:'failed',language:'hr',invitedAt:'2026-12-26'},
    directory.members[1],{...directory.members[2],active:true,delivery:'pending'}
  ]},false,'failed');
  assert.match(q('main').textContent,/Invitation failed/);
  assert.match(q('main').textContent,/Sending invitation/);
  assert.equal(q('[data-action=resend-1]'),null);
  act('resend-0');
  assert.equal(q('dialog [name=email]'),null);
  assert.equal(q('dialog [name=language]').value,'hr');
  q('dialog [type=checkbox]').checked=true;
  await submit();
  assert.match(q('#alerts').textContent,/Sending failed/);
  act('member-1');
  await submit();
  assert.equal(posts.length,1);
  q('dialog [type=checkbox]').checked=true;
  await submit();
  assert.deepEqual(posts,[
    ['/api/members/resend',{companyId:'company-a',email:'a@example.test',language:'hr'}],
    ['/api/members',{companyId:'company-a',email:'b@example.test',language:'en',active:true,invite:true}]
  ]);
});
test('A test invitation always uses the signed-in administrator and sends only the language',async t=>{
  const {q,act,set,submit,posts}=await fixture(t,'/#access');
  act('test-invitation');
  assert.equal(q('dialog strong').textContent,'pilot@example.test');
  assert.equal(q('dialog input'),null);
  assert.equal(posts.length,0);
  set('[name=language]','hr');
  await submit();
  assert.deepEqual(posts,[['/api/invitations/test',{language:'hr'}]]);
  assert.equal(q('#alerts').textContent,'Test invitation sent.');
});

test('Mobile navigation stays open through link focus, closes on Escape and preserves preferences',async t=>{
  const {w,q,set,posts}=await fixture(t);
  const menu=()=>q('#menu-toggle');
  menu().querySelector('svg').dispatchEvent(new w.MouseEvent('click',{bubbles:true}));
  q('#mast nav a[href="/#access"]').focus();
  assert.equal(menu().getAttribute('aria-expanded'),'true');
  set('#language','hr');
  assert.equal(menu().getAttribute('aria-expanded'),'true');
  w.document.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Escape'}));
  assert.equal(menu().getAttribute('aria-expanded'),'false');
  assert.equal(w.document.activeElement,menu());
  menu().click();
  q('#search').focus();
  assert.equal(menu().getAttribute('aria-expanded'),'false');
  assert.equal(q('#language').value,'hr');
  assert.deepEqual(posts,[]);
});
test('Mobile passport cards distinguish sleeves and support common dimension formats',async t=>{
  const {q,set,posts}=await fixture(t,'/',{rollers:[record,{...record,id:'def',ref:'Tlačni sleeve Ø160 × 1250'}]});
  assert.equal(q('.thumb use').getAttribute('href'),'#rt-roller');
  q('#show-filters').click();
  assert.equal(q('#show-filters').getAttribute('aria-expanded'),'true');
  for(const query of ['tlacni','160x1250','⌀ 160 × 1250']){
    set('#search',query);
    assert.equal(q('.thumb use').getAttribute('href'),'#rt-sleeve');
  }
  set('#status','repair');
  assert.equal(q('#show-filters span').textContent,'1');
  assert.equal(q('.row[href]'),null);
  assert.deepEqual(posts,[]);
});
