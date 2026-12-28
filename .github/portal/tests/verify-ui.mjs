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
async function fixture(t,path='/',options={},denied=false,delivery='sent',browserLanguages=null) {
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
    if(input.matches('.pref')){
      input.click();
      q(sel+'-options button[value="'+value+'"]').click();
      return;
    }
    input.value=value;
    input.dispatchEvent(new w.Event(input.type==='search'?'input':'change'));
  };
  if(browserLanguages) {
    Object.defineProperty(w.navigator,'languages',{value:browserLanguages});
    Object.defineProperty(w.navigator,'language',{value:browserLanguages[0]});
  }
  w.eval(get('locales.js')+'\n'+get('fleet-ui.js')+'\n'+get('../i18n/eye-form.js')+'\n'+get('board.js')+'\n'+get('safety.js')+'\n'+get('app.js'));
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
  assert.match(q('dialog .copy').textContent,/EPDM/);
  assert.doesNotMatch(q('dialog .copy').textContent,/Demo A|Private notes|Hidden cost|Sample|Report/);
  assert.equal(q('dialog a'),null);
  assert.equal(posts.length,1);
  set('[name=quantity]','3');
  set('[name=note]','With bearings');
  await submit();
  assert.deepEqual(posts[1],['/api/rollers/abc-123/requests',{revision:2,quantity:3,note:'With bearings',kind:'spec',language:'en'}]);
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
  assert.equal(posts[1][1].opsVersion,0);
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
test('Repeat quotes require current approval, valid quantity and an explicit in-portal submission',async t=>{
  const draft=await fixture(t,'/r/abc-123');
  assert.equal(draft.q('[data-action=repeat]'),null);
  const {q,act,submit,posts,set}=await fixture(t,'/r/abc-123',{admin:false,rollers:[approvedRoller]});
  assert.equal(q('[data-action=finish-0]'),null);
  assert.equal(q('article em'),null);
  assert.match(q('main').textContent,/Plant A/);
  assert.ok(q('[data-action=quote]'));
  act('repeat');
  assert.match(q('dialog').textContent,/does not place an order/);
  set('[name=quantity]','10000');
  await submit();
  assert.equal(posts.length,0);
  set('[name=quantity]','4');
  set('textarea[name=note]',' Pilot ');
  await submit();
  assert.deepEqual(posts,[['/api/rollers/abc-123/requests',{revision:2,quantity:4,note:'Pilot',kind:'repeat',language:'en'}]]);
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
  set('[name=construction]','roller');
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
test('Twin geometry uses explicit diameters, supports Croatian decimal notation and never exposes internal details',async t=>{
  const item={...record,construction:'sleeve',size:'Ø120,0 × 850 mm',diameter:'119.7',innerDiameter:'90'};
  const {q,posts,set,w}=await fixture(t,'/r/abc-123',{admin:false,rollers:[item]});
  assert.match(q('#geometry').textContent,/850 mm.*119.7 mm/);
  assert.match(q('.twin').textContent,/Sleeve.*Change in Ø -0.3 mm/);
  q('[data-twin=end]').click();
  assert.equal(q('[data-twin=end]').getAttribute('aria-pressed'),'true');
  assert.match(q('#geometry').textContent,/Bore Ø · 90 mm/);
  assert.ok(Math.abs(Number(q('#geometry [fill="url(#rt-bore)"]').getAttribute('ry'))-77*90/119.7)<.001);
  assert.doesNotMatch(q('main').textContent,/Private notes|Hidden cost/);
  set('#language','hr');
  assert.match(q('.twin').textContent,/Trenutačno · Ø 119,7 mm/);
  assert.equal(posts.length,0);
  assert.doesNotMatch(JSON.stringify(w.localStorage),/119|abc-123|sleeve/);
});
test('A drawing code or compound tolerance cannot become a measurement',async t=>{
  const item={...record,size:'Ø190 × Ø80 × 500',diameter:'Ø190 ± 2 mm',ref:'Sleeve Ø190'};
  const {q}=await fixture(t,'/r/abc-123',{rollers:[item]});
  assert.match(q('#geometry').textContent,/L —.*Ø —/);
  assert.doesNotMatch(q('.twin').textContent,/Change in Ø|190/);
  assert.match(q('.twin').textContent,/Illustrative/);
});
test('The QR alone remains printable after asynchronous printing or cancellation, until exit',async t=>{
  const id='ee112233-aaaa-4455-9999-111111111111';
  const {w,q,act,posts}=await fixture(t,'/r/'+id,{admin:false,rollers:[{...record,id}]});
  w.eval(get('../i18n/qr.js'));
  const urls=[],original=w.qrcode;
  w.qrcode=(...args)=>{
    const matrix=original(...args),add=matrix.addData;
    matrix.addData=(s,mode)=>{urls.push(s);return add(s,mode);};
    return matrix;
  };
  q('#language').click();
  q('#language-options button[value=en]').click();
  const preview=q('.code svg').outerHTML;
  assert.match(q('.identification').textContent,/RT-EE112233/);
  let prints=0;
  w.print=()=>prints++;
  assert.equal(q('#label').innerHTML,preview);
  act('print');
  await tick();
  assert.equal(q('body.qr-view #label').innerHTML,preview);
  w.dispatchEvent(new w.Event('afterprint'));
  act('print');
  assert.equal(prints,2);
  assert.equal(q('#label').innerHTML,preview);
  assert.doesNotMatch(w.document.title,/R-007|Demo A/);
  assert.deepEqual(urls,['https://portal.example.test/r/'+id]);
  assert.equal(posts.length,0);
  w.dispatchEvent(new w.Event('pagehide'));
  assert.equal(q('#label').childElementCount,0);
  assert.equal(q('main').textContent,'');
  assert.doesNotMatch(w.document.title,/R-007/);
  const other=await fixture(t,'/r/'+id,{admin:false});
  assert.equal(other.q('.identification,.twin,[data-action=print]'),null);
});
test('Never open the print dialog without a QR, a print stylesheet, or a visible passport',async t=>{
  const {w,q,act,state}=await fixture(t,'/r/abc-123');
  let prints=0;
  w.print=()=>prints++;
  act('print');
  assert.equal(prints,0);
  w.eval(get('../i18n/qr.js'));
  q('#label').getClientRects=()=>[{}];
  act('print');
  assert.ok(q('#label svg'));
  assert.equal(prints,0);
  state.rollers=[];
  act('refresh');
  await tick();
  assert.equal(q('#label svg, .code, [data-action="print"]'),null);
});
test('The label identifier also finds the matching passport in the directory',async t=>{
  const {q,set}=await fixture(t,'/',{admin:false,rollers:[{...record,id:'ee112233-aaaa-4455-9999-111111111111'},record]});
  set('#search','RT-EE112233');
  assert.equal(q('.row[href]').pathname,'/r/ee112233-aaaa-4455-9999-111111111111');
  assert.equal(q('.row[href] + .row[href]'),null);
});
test('Refreshing a revoked passport drops the twin, QR, title and customer identity',async t=>{
  const {w,q,act}=await fixture(t,'/r/abc-123',{admin:false});
  assert.ok(q('.twin'));
  w.fetch=async()=>Response.json({error:'Denied'},{status:403});
  act('refresh');
  await tick();
  assert.equal(q('h1').textContent,'Access required');
  assert.equal(q('.twin,.identification'),null);
  assert.doesNotMatch(w.document.documentElement.textContent,/R-007|pilot@example.test|EPDM/);
});

const jobsDemo=[
  {...record,ref:'=Sensitive(1)',jobs:[
    {id:'aa1',kind:'service',sent:'2024-03-30',received:'2024-04-02',supplier:'Workshop A',note:'refinish',by:'demo@example.test'},
    {id:'aa2',kind:'production',sent:'2024-02-28',received:'2024-03-02',supplier:'Workshop B',note:'',by:'Customer'},
  ]},
  {...record,id:'abc-456',ref:'Roller A2',jobs:[
    {id:'aa3',kind:'production',sent:'2024-06-05',received:null,supplier:'Workshop B',note:'',by:'Customer'},
    {id:'aa4',kind:'production',sent:'2024-05-10',received:'2024-05-18',supplier:'workshop a',note:'',by:'Customer'},
  ]},
  {...record,id:'def-123',companyId:'company-b',ref:'Other company roller',jobs:[
    {id:'bb1',kind:'service',sent:'2024-04-01',received:'2024-04-01',supplier:'Workshop B',note:'',by:'Customer'}
  ]}
];
const jobCompanies=[{id:'company-a',name:'Example A'},{id:'company-b',name:'Example B'}];
test('Customer from public site starts one unapproved passport in the signed-in company only',async t=>{
  const {q,submit,set,posts,w}=await fixture(t,'/?new=passport',{admin:false,rollers:[]});
  assert.ok(q('dialog[open] [name=ref]'));
  assert.equal(q('dialog [name=companyId],dialog [name=internal]'),null);
  assert.match(q('dialog').textContent,/Demo A/);
  assert.equal(w.location.search,'');
  set('[name=construction]','roller');
  set('[name=ref]','R-001');
  await submit();
  assert.equal(posts.length,1);
  assert.equal(posts[0][0],'/api/rollers');
  assert.equal(posts[0][1].companyId,'company-a');
  assert.ok(!('internal' in posts[0][1]));
  assert.ok(q('[data-action=import]'));
  assert.equal(q('dialog[open]'),null);
});
test('Customer can open manufacture, with shared notes only, and confirm an actual receipt day',async t=>{
  const {q,act,set,posts,submit,state}=await fixture(t,'/r/abc-123',{admin:false,rollers:[{...record}]});
  act('job-new');
  assert.equal(q('dialog [name=supplier]'),null);
  set('[name=kind]','production');
  set('[name=sent]','2024-03-31');
  set('[name=note]','New sleeve');
  state.rollers[0]={...record,jobs:[{...jobsDemo[1].jobs[0],sent:'2024-03-31'}]};
  await submit();
  assert.deepEqual(posts[0],['/api/rollers/abc-123/jobs',{kind:'production',sent:'2024-03-31',note:'New sleeve'}]);
  assert.equal(q('[data-action=job-new],[data-action=job-supplier-0]'),null);
  assert.doesNotMatch(q('main').textContent,/Workshop B/);
  act('job-receive-0');
  set('[name=received]','2024-03-30');
  await submit();
  assert.equal(posts.length,1);
  set('[name=received]','2024-04-02');
  await submit();
  assert.deepEqual(posts[1],['/api/jobs/aa3/close',{received:'2024-04-02'}]);
});
test('Supplier changes are explicit and admin-only, even after closing a job',async t=>{
  const {act,set,submit,posts}=await fixture(t,'/r/abc-123',{rollers:jobsDemo});
  act('job-supplier-0');
  set('[name=supplier]','Workshop C');
  await submit();
  assert.deepEqual(posts[0],['/api/jobs/aa1/supplier',{previous:'Workshop A',supplier:'Workshop C'}]);
  const c=await fixture(t,'/#turnaround',{admin:false});
  assert.equal(c.q('#download-jobs,#report-results,[href="/#turnaround"]'),null);
});
test('Admin reports compare closed durations only, keep company and operation filters, and export a safe CSV',async t=>{
  const {q,set,w,posts}=await fixture(t,'/#turnaround',{companies:jobCompanies,rollers:jobsDemo});
  const list=()=>Array.from(w.document.querySelectorAll('.report-stats dd'),n=>n.textContent);
  assert.deepEqual(list(),['1','4','3.5','3']);
  set('#rep-company','company-a');
  assert.deepEqual(list(),['1','3','4.7','2']);
  assert.equal(q('[data-pick=supplier][data-value="vworkshop a"] strong:last-child').textContent,'5.5');
  let csv,filename;
  w.URL.createObjectURL=b=>{csv=b;return 'blob:local'};
  w.HTMLAnchorElement.prototype.click=function(){filename=this.download};
  q('#download-jobs').click();
  const read=b=>new Promise(resolve=>{const reader=new w.FileReader();reader.onload=()=>resolve(reader.result);reader.readAsText(b)});
  const contents=await read(csv);
  assert.match(filename,/Example-A/);
  assert.match(contents,/"'=Sensitive/);
  assert.doesNotMatch(contents,/Other company|Private notes|demo@example|refinish/);
  assert.equal(contents.trim().split('\r\n').length,5);
  assert.ok(contents.trim().split('\r\n').slice(1).every(row=>row.endsWith(',"5.5","3"')));
  set('#rep-kind','production');
  assert.deepEqual(list(),['1','2','5.5','2']);
  set('#language','hr');
  assert.deepEqual(list(),['1','2','5,5','2']);
  q('#download-jobs').click();
  assert.match(await read(csv),/"Kupac";"Oznaka proizvoda"/);
  set('#language','sr');
  assert.deepEqual(list(),['1','2','5,5','2']);
  q('#download-jobs').click();
  assert.match(await read(csv),/"Клијент";"Ознака производа"/);
  set('#language','hr');
  assert.equal(posts.length,0);
  set('#rep-supplier','vworkshop a');
  assert.deepEqual(list(),['0','1','8','1']);
  set('#rep-kind','service');
  set('#rep-supplier','vworkshop b');
  assert.ok(q('#download-jobs').disabled);
});

test('All localized UI labels include every translated catalog',()=>{
  const catalogs=Function(get('locales.js')+'\nreturn portalMessages')();
  const keys=[...get('app.js').matchAll(/\bt\(\s*'([^']+)'\s*,/g)].map(m=>m[1]);
  assert.ok(keys.length>290);
  for(const language of ['it','de','sr','zh','fr','es','pl']){
    for(const key of keys){
      const label=catalogs[language][key];
      assert.ok(label?.trim(),language+' missing '+key);
      assert.doesNotMatch(label,/[<>"]/);
      if(language==='sr')assert.match(label,/\p{Script=Cyrillic}/u,key);
    }
  }
});
for(const [code,locale,title,nav,action] of [
  ['de','de-AT','Produktpässe','Durchlaufzeiten','Produkt hinzufügen'],
  ['it','it-CH','Passaporti dei prodotti','Tempi di consegna','Aggiungi prodotto'],
  ['zh','zh-CN','产品档案','交付周期','添加产品'],
  ['fr','fr-CA','Passeports produits','Délais','Ajouter un produit'],
  ['es','es-MX','Pasaportes de productos','Plazos','Añadir producto'],
  ['pl','pl-PL','Paszporty produktów','Czas realizacji','Dodaj produkt'],
  ['sr','sr-Cyrl-RS','Пасоши производа','Рокови','Додај производ']
])test('Sidebar, settings, customer links and invites in '+code,async t=>{
  const {w,q,set,act,posts}=await fixture(t,'/',{},false,'sent',[locale,'en-US']);
  assert.equal(w.document.documentElement.lang,code==='sr'?'sr-Cyrl':code==='zh'?'zh-Hans':code);
  assert.equal(q('h1').textContent.trim(),title);
  assert.equal(q('nav a[href="/#turnaround"]').textContent,nav);
  assert.equal(q('.profile span').textContent.startsWith('pilot@example.test'),true);
  assert.equal(q('#foot a').href,'https://rollertechnic.hr/'+code+'/');
  assert.equal(q('[data-action="new"]').textContent,action);
  assert.equal(q('#language-options').querySelectorAll('button[lang]').length,9);
  assert.equal(q('#language .pref-value').textContent,({it:'🇮🇹',de:'🇩🇪',zh:'🇨🇳',fr:'🇫🇷',es:'🇪🇸',pl:'🇵🇱',sr:'🇷🇸'})[code]);
  assert.equal(q('#language-options [aria-pressed=true]').textContent,({it:'Lingua del browser',de:'Browsersprache',zh:'浏览器语言',fr:'Langue du navigateur',es:'Idioma del navegador',pl:'Język przeglądarki',sr:'Језик прегледача'})[code]);
  set('#language','hr');
  assert.equal(w.localStorage.getItem('rt-portal-lang'),'hr');
  assert.equal(q('h1').textContent.trim(),'Putovnice proizvoda');
  assert.equal(posts.length,0);
  const access=await fixture(t,'/#access',{},false,'sent',['nl-NL',locale]);
  access.act('grant-0');
  assert.equal(access.q('[name="language"]').value,code);
  assert.equal(access.q('[name="language"]').options.length,9);
  const customer=await fixture(t,'/',{admin:false},false,'sent',[locale]);
  assert.ok(customer.q('.client-links a[href="/#passports"]'));
  assert.equal(customer.q('a[href="/#turnaround"],a[href="/#access"]'),null);
  assert.equal(customer.q('h1').textContent.trim(),title);
});

test('The desktop separator is visible and draggable without adding a grip to mobile',async t=>{
  const {w,q}=await fixture(t);
  const style=w.document.createElement('style');
  style.textContent=get('style.css');
  w.document.head.append(style);
  const grip=q('#rail-resize');
  assert.equal(w.getComputedStyle(grip).display,'none');
  // JSDOM does not resolve viewport queries. Apply the desktop rules explicitly.
  const desktop=[...style.sheet.cssRules].find(r=>r.media?.mediaText==='screen and (min-width:992px)');
  assert.ok(desktop);
  const extra=w.document.createElement('style');
  extra.textContent=[...desktop.cssRules].map(r=>r.cssText).join('\n');
  w.document.head.append(extra);
  const active=w.getComputedStyle(grip);
  assert.equal(active.display,'block');
  assert.equal(active.cursor,'col-resize');
  assert.ok(parseFloat(active.width)>=16);
});

test('Sidebar keyboard controls, labels and width survive re-renders and mobile breakpoints',async t=>{
  const {w,q,set,posts}=await fixture(t);
  const press=(key,shiftKey=false)=>q('#rail-resize').dispatchEvent(new w.KeyboardEvent('keydown',{key,shiftKey,bubbles:true}));
  const width=()=>Number(q('#rail-resize').getAttribute('aria-valuenow'));
  const resize=size=>{w.innerWidth=size;w.dispatchEvent(new w.Event('resize'));};
  resize(1440);
  const normal=width();
  assert.equal(q('#rail-toggle').getAttribute('aria-expanded'),'true');
  press('ArrowRight',true);
  assert.equal(width(),normal+32);
  q('#rail-toggle').click();
  assert.equal(width(),80);
  assert.equal(q('#rail-toggle').getAttribute('aria-label'),'Expand sidebar');
  q('nav a[href="/#turnaround"]').focus();
  assert.equal(q('#rail-tip').textContent,'Turnaround');
  assert.equal(q('#rail-tip').hidden,false);
  press('Escape');
  assert.equal(q('#rail-tip').hidden,true);
  q('#theme').focus();
  assert.equal(q('#rail-tip').textContent,'Theme · Automatic');
  set('#language','it');
  assert.equal(q('#rail-toggle').getAttribute('aria-label'),'Espandi barra laterale');
  assert.equal(width(),80);
  resize(390);
  assert.equal(w.document.body.classList.contains('rail-compact'),false);
  q('#menu-toggle').click();
  assert.equal(q('#menu-toggle').getAttribute('aria-expanded'),'true');
  q('#menu-toggle').click();
  resize(1440);
  assert.equal(width(),80);
  press('Enter');
  assert.equal(width(),normal+32);
  press('End');
  assert.equal(width(),384);
  resize(992);
  assert.equal(width(),256);
  resize(1440);
  assert.equal(width(),384);
  press('Home');
  assert.equal(width(),80);
  q('#rail-resize').dispatchEvent(new w.MouseEvent('dblclick'));
  assert.equal(width(),normal);
  assert.equal(w.localStorage.getItem('rt-portal-rail-width'),'0');
  assert.deepEqual(posts,[]);
});
test('Customers can resize or fold by dragging without saving any identity or changing access',async t=>{
  const {w,q,posts}=await fixture(t,'/',{admin:false});
  w.innerWidth=1500;
  w.dispatchEvent(new w.Event('resize'));
  const grip=q('#rail-resize');
  let captured;
  grip.setPointerCapture=id=>captured=id;
  grip.releasePointerCapture=()=>captured=null;
  grip.hasPointerCapture=id=>captured===id;
  const pointer=(name,clientX)=>{
    const e=new w.MouseEvent('pointer'+name,{clientX,bubbles:true});
    Object.defineProperty(e,'pointerId',{value:2});
    grip.dispatchEvent(e);
  };
  pointer('down',270);pointer('move',352);pointer('up',352);
  assert.equal(w.localStorage.getItem('rt-portal-rail-width'),'352');
  assert.equal(w.document.body.style.getPropertyValue('--rail-width'),'352px');
  pointer('down',352);pointer('move',120);pointer('cancel',120);
  assert.equal(grip.getAttribute('aria-valuenow'),'352');
  pointer('down',352);pointer('move',120);pointer('up',120);
  assert.equal(w.localStorage.getItem('rt-portal-rail-compact'),'1');
  assert.equal(q('#rail-toggle').getAttribute('aria-expanded'),'false');
  q('.client-links a').dispatchEvent(new w.Event('pointerenter'));
  assert.equal(q('#rail-tip').textContent,'Passports');
  q('.profile').focus();
  assert.equal(q('#rail-tip').textContent,'pilot@example.test · Customer');
  q('#rail-toggle').click();
  assert.equal(grip.getAttribute('aria-valuenow'),'352');
  assert.doesNotMatch(JSON.stringify(w.localStorage),/pilot|example|Demo A/);
  assert.equal(q('a[href="/#access"],a[href="/#turnaround"]'),null);
  assert.deepEqual(posts,[]);
});

test('Preference menus share the website choices, remember changes and restore browser language',async t=>{
  const {q,w,set,posts}=await fixture(t,'/',{admin:false},false,'sent',['nl-NL','de-AT']);
  const selected=id=>q('#'+id+'-options button[aria-pressed=true]').value;
  assert.equal(q('#mast select'),null);
  assert.equal(q('#language').getAttribute('aria-label'),'Sprache · Deutsch');
  assert.equal(q('#language .pref-value').getAttribute('aria-hidden'),'true');
  assert.ok(q('#language-options [value=auto] svg'));
  assert.equal(q('#language-options [value=auto] .pref-flag'),null);
  for(const [code,flag,name] of [
    ['en','🇬🇧','English'],['hr','🇭🇷','Hrvatski'],['it','🇮🇹','Italiano'],['de','🇩🇪','Deutsch'],
    ['zh','🇨🇳','简体中文'],['fr','🇫🇷','Français'],['es','🇪🇸','Español'],['pl','🇵🇱','Polski'],['sr','🇷🇸','Српски (ћирилица)']
  ]){
    const button=q('#language-options [value='+code+']');
    assert.equal(button.querySelector('.pref-flag[aria-hidden=true]').textContent,flag);
    assert.equal(button.lastElementChild.textContent,name);
  }
  assert.equal(selected('language'),'auto');
  assert.equal(selected('theme'),'auto');
  assert.deepEqual([...q('#language-options').querySelectorAll('[lang]')].map(b=>b.lang),['en','hr','it','de','zh-Hans','fr','es','pl','sr-Cyrl']);
  set('#language','hr');
  assert.equal(q('#language-options button[value=auto]').textContent,'Jezik preglednika');
  assert.equal(selected('language'),'hr');
  assert.equal(q('#language .pref-value').textContent,'🇭🇷');
  set('#theme','dark');
  assert.equal(selected('theme'),'dark');
  assert.equal(q('#theme').getAttribute('aria-label'),'Tema · Tamna');
  assert.equal(w.document.activeElement,q('#theme'));
  assert.equal(w.localStorage.getItem('rt-portal-theme'),'dark');
  set('#language','auto');
  assert.equal(selected('language'),'auto');
  assert.equal(w.document.documentElement.lang,'de');
  assert.equal(w.document.documentElement.dataset.theme,'dark');
  assert.equal(w.document.activeElement,q('#language'));
  assert.equal(w.localStorage.getItem('rt-portal-lang'),'auto');
  assert.equal(q('#language .pref-value').textContent,'🇩🇪');
  set('#theme','light');
  assert.equal(w.document.documentElement.dataset.theme,'light');
  w.matchMedia=()=>({matches:true});
  set('#theme','auto');
  assert.equal(w.document.documentElement.dataset.theme,'dark');
  assert.equal(selected('theme'),'auto');
  assert.deepEqual(posts,[]);
});

test('Keyboard control, click outside and nested Escape work in the mobile menu',async t=>{
  const {q,w,posts}=await fixture(t);
  w.innerWidth=360;
  w.dispatchEvent(new w.Event('resize'));
  const key=k=>w.document.activeElement.dispatchEvent(new w.KeyboardEvent('keydown',{key:k,bubbles:true}));
  q('#menu-toggle').click();
  q('#language').focus();
  key('ArrowDown');
  assert.equal(q('#language').getAttribute('aria-expanded'),'true');
  assert.equal(q('#language-options').hidden,false);
  assert.equal(w.document.activeElement.value,'auto');
  key('ArrowUp');
  assert.equal(w.document.activeElement.value,'sr');
  key('ArrowDown');
  assert.equal(w.document.activeElement.value,'auto');
  key('End');
  assert.equal(w.document.activeElement.value,'sr');
  key('Home');
  assert.equal(w.document.activeElement.value,'auto');
  key('Escape');
  assert.equal(w.document.activeElement,q('#language'));
  assert.equal(q('#language-options').hidden,true);
  assert.equal(q('#menu-toggle').getAttribute('aria-expanded'),'true');
  key('Escape');
  assert.equal(w.document.activeElement,q('#menu-toggle'));
  assert.equal(q('#menu-toggle').getAttribute('aria-expanded'),'false');
  q('#menu-toggle').click();
  q('#language').click();
  q('#theme').click();
  assert.equal(q('#language-options').hidden,true);
  assert.equal(q('#theme-options').hidden,false);
  q('#mast a.logout').focus();
  assert.equal(q('#theme-options').hidden,true);
  q('#theme').click();
  q('main').click();
  assert.equal(q('#theme-options').hidden,true);
  assert.equal(q('#menu-toggle').getAttribute('aria-expanded'),'false');
  assert.deepEqual(posts,[]);
});

test('Icon-only preferences replace tooltips with menus and keep the rail folded',async t=>{
  const {q,w,posts}=await fixture(t);
  q('#rail-toggle').click();
  q('#theme').focus();
  assert.equal(q('#rail-tip').hidden,false);
  q('#theme').click();
  assert.equal(q('#rail-tip').hidden,true);
  assert.equal(q('#theme-options').hidden,false);
  q('#theme-options [value=dark]').click();
  assert.equal(q('#theme-options').hidden,true);
  assert.equal(q('#rail-tip').textContent,'Theme · Dark');
  q('#language').click();
  q('#language-options [value=it]').click();
  assert.ok(w.document.body.classList.contains('rail-compact'));
  assert.equal(q('#language').getAttribute('aria-label'),'Lingua · Italiano');
  assert.equal(q('#rail-tip').textContent,'Lingua · Italiano');
  assert.deepEqual(posts,[]);
});

test('Serbian Cyrillic search, local measurements and elapsed days preserve source records',async t=>{
  const recordSr={...record,ref:'Навлака Ø120 х 1500',machine:'Štampač 2',size:'Ø120 мм х 1500 мм',diameter:'119,5 мм',
    jobs:[{kind:'service',sent:'2024-01-01',received:'2024-01-22'},{kind:'service',sent:'2024-01-01',received:'2024-01-12'}]};
  const {q,set,w,posts}=await fixture(t,'/',{admin:false,rollers:[recordSr]},false,'sent',['sr-RS']);
  assert.equal(w.document.documentElement.lang,'sr-Cyrl');
  assert.equal(q('#language-options [value=sr]').lang,'sr-Cyrl');
  for(const query of ['navlaka','Штампач','Ø120x1500']){
    set('#search',query);
    assert.equal(q('.thumb use').getAttribute('href'),'#rt-sleeve');
    assert.equal(q('.row .identity strong').textContent,recordSr.ref);
  }
  set('#language','hr');
  set('#language','sr');
  assert.equal(w.localStorage.getItem('rt-portal-lang'),'sr');
  const preview=await fixture(t,'/r/abc-123',{admin:false,rollers:[recordSr]},false,'sent',['sr-Cyrl']);
  assert.match(preview.q('#geometry').textContent,/1500 mm.*119,5 mm/);
  assert.match(preview.q('.work-history').textContent,/21 дан ·|21 дан[^а]/);
  assert.match(preview.q('.work-history').textContent,/11 дана/);
  assert.match(preview.q('.work-history').textContent,/јан/);
  assert.equal(posts.length+preview.posts.length,0);
});

test('Changed specifications require explicit changes and use the preferred confirmation language',async t=>{
  const {q,act,set,submit,posts}=await fixture(t,'/r/abc-123',{admin:false,rollers:[approvedRoller]});
  set('#language','sr');
  act('quote');
  await submit();
  assert.equal(posts.length,0);
  set('[name=note]','Ø 90 mm');
  await submit();
  assert.deepEqual(posts[0][1],{kind:'spec',revision:2,language:'sr',quantity:1,note:'Ø 90 mm'});
  assert.match(q('#alerts').textContent,/Упит/);
});

test('Only the admin advances work. Customer sees dated progress and confirms receipt after the latest step',async t=>{
  const job={id:'j7',kind:'service',sent:'2024-02-10',supplier:'Workshop A',progress:{arrival:'2024-02-12',expected:'2024-03-01',version:3}};
  const rollers=[{...record,jobs:[job]}];
  const admin=await fixture(t,'/r/abc-123',{rollers});
  assert.equal(admin.q('.tracker [aria-current] strong').textContent,'At workshop');
  admin.act('job-progress-0');
  assert.equal(admin.q('[name=stage] [value=arrival]'),null);
  admin.set('[name=stage]','processing');
  admin.set('[name=date]','2024-02-11');
  await admin.submit();
  assert.equal(admin.posts.length,0);
  admin.set('[name=date]','2024-02-16');
  await admin.submit();
  assert.deepEqual(admin.posts[0],['/api/jobs/j7/progress',{version:3,stage:'processing',date:'2024-02-16'}]);
  admin.act('job-progress-0');
  admin.set('[name=expected]','2024-03-02');
  await admin.submit();
  assert.deepEqual(admin.posts[1],['/api/jobs/j7/progress',{version:3,expected:'2024-03-02'}]);
  const c=await fixture(t,'/r/abc-123',{admin:false,rollers});
  assert.equal(c.q('[data-action=job-progress-0]'),null);
  assert.match(c.q('.tracker').textContent,/Expected return/);
  assert.doesNotMatch(c.q('main').textContent,/Workshop A/);
  c.act('job-receive-0');
  assert.equal(c.q('[name=received]').min,'2024-02-12');
});
test('Email alerts are explicit, personal and independent from language selection',async t=>{
  const {q,act,set,posts,submit}=await fixture(t,'/',{admin:false,notifications:{docs:true,language:'it'}});
  act('alerts');
  assert.ok(q('[name=docs]').checked);
  assert.equal(q('[name=stage]').checked,false);
  set('[name=language]','de');
  q('[name=shipping]').click();
  assert.equal(posts.length,0);
  await submit();
  assert.deepEqual(posts[0],['/api/notifications',{stage:false,shipping:true,docs:true,service:false,language:'de'}]);
});

test('Overview links to upcoming returns, service and recent activity without stale search results',async t=>{
  const rollers=[{...approvedRoller,jobs:[{kind:'production',sent:'2024-01-01',progress:{expected:'2024-04-03'}}]},
    {...record,id:'zz',ref:'R-103',due:'',jobs:[{kind:'service',sent:'2025-01-01',progress:{arrival:'2025-01-02'}}]}];
  const {q,w,set}=await fixture(t,'/',{admin:false,rollers});
  assert.equal(q('[data-filter=production] strong').textContent,'1');
  assert.equal(q('[data-filter=service] strong').textContent,'1');
  assert.equal(q('[data-filter=quotes] strong').textContent,'2');
  assert.match(q('#highlights time').textContent,/Overdue/);
  q('[data-filter=service]').click();
  assert.deepEqual([...w.document.querySelectorAll('#rows a')].map(a=>a.pathname),['/r/zz']);
  assert.equal(q('#highlights a').pathname,'/r/zz');
  set('#search','anything unmatched');
  assert.ok(q('#highlights').hidden);
  assert.equal(q('#highlights a'),null);
});

test('Supplier performance excludes missing intervals and uses original promises for delivery',async t=>{
  const jobs=[
    {id:'j1',kind:'production',sent:'2024-03-01',received:'2024-03-10',supplier:'A',
      progress:{arrival:'2024-03-02',shipped:'2024-03-08',promised:'2024-03-09',expected:'2024-03-11'}},
    {id:'j2',kind:'service',sent:'2024-04-01',received:'2024-04-06',supplier:'a',
      progress:{arrival:'2024-04-01',promised:'2024-04-06'}},
    {id:'j3',kind:'production',sent:'2024-05-10',supplier:'A',progress:{arrival:'2024-05-10',shipped:'2024-05-12'}},
    {id:'j4',kind:'service',sent:'2024-01-01',received:'2024-01-02',supplier:'A'}
  ];
  const {q,set,w}=await fixture(t,'/#turnaround',{rollers:[{...record,jobs}]});
  const values=()=>Array.from(w.document.querySelectorAll('.performance dd'),n=>[n.firstChild.nodeValue,n.lastChild.textContent]);
  assert.deepEqual(values(),[['0.5','2 / 3'],['6','1 / 3'],['2','1 / 3'],['3','1 / 3'],['50%','2 / 3']]);
  let csv;
  w.URL.createObjectURL=b=>{csv=b;return 'blob:local'};
  w.HTMLAnchorElement.prototype.click=()=>{};
  q('#download-jobs').click();
  const content=await new Promise(resolve=>{const reader=new w.FileReader();reader.onload=()=>resolve(reader.result);reader.readAsText(csv)});
  assert.match(content,/"2024-03-09","2024-03-11","1","6","2","3","0","3","0.5","2","6","1"/);
  set('#rep-kind','service');
  assert.deepEqual(values(),[['0','1 / 2'],['—','0 / 2'],['—','0 / 2'],['—','0 / 2'],['100%','1 / 2']]);
});

test('A customer can tell whether enquiry mail was queued and a failed delivery must not be resubmitted',async t=>{
  for(const delivery of ['queued','unavailable']){
    const {q,act,submit,posts}=await fixture(t,'/r/abc-123',{admin:false,notificationsEnabled:delivery==='queued'},false,delivery);
    act('quote');
    assert.match(q('dialog').textContent,delivery==='queued'?/pilot@example.test/:/Email is unavailable/);
    await submit();
    assert.equal(posts.length,1);
    assert.match(q('#alerts').textContent,delivery==='queued'?/Email queued/:/Do not resubmit/);
  }
});

test('The operational version and the technical revision are both preserved when editing the service date',async t=>{
  const {act,set,submit,posts}=await fixture(t,'/r/abc-123',{rollers:[{...approvedRoller,opsVersion:7}]});
  act('edit');
  set('[name=due]','2027-05-17');
  await submit();
  assert.equal(posts.length,1);
  assert.equal(posts[0][1].revision,2);
  assert.equal(posts[0][1].opsVersion,7);
});

test('Fleet follows the chosen company and machine, with keyboard controls and finite groups',async t=>{
  const rows=Array.from({length:8},(_,i)=>({...record,id:'r-'+i,ref:'X'+i,due:'',
    fleet:{plant:'Plant 1',line:'A',machine:'Print',station:'Pos '+(i+1),version:1,spare:i===2}}));
  rows.push({...record,id:'r-8',fleet:{...rows[0].fleet,machine:'Laminator'}},
    {...record,id:'r-9',companyId:'b',ref:'Other customer',fleet:{...rows[0].fleet,plant:'<i>Other</i>'}});
  const {w,q,set,posts}=await fixture(t,'/#fleet/r-0',{companies:[{id:'company-a',name:'A'},{id:'b',name:'B'}],rollers:rows});
  assert.equal(w.document.querySelectorAll('.fm-list [data-slot]').length,6);
  assert.ok(!q('#view').textContent.includes('Other customer'));
  q('.fm-button[data-slot="2"]').dispatchEvent(new w.KeyboardEvent('keydown',{key:'Enter',bubbles:true}));
  assert.equal(q('.fm-actions a').pathname,'/r/r-2');
  assert.match(q('.fm-stage .fm-summary').textContent,/Spare in stock/);
  const before=q('#fm-drawing').innerHTML;
  q('#fm-angle').value='50';
  q('#fm-angle').dispatchEvent(new w.Event('input'));
  assert.notEqual(q('#fm-drawing').innerHTML,before);
  q('#fm-next').click();
  assert.equal(w.document.querySelectorAll('.fm-list [data-slot]').length,2);
  q('#fm-prev').click();
  set('#fm-machine','0');
  assert.equal(q('.fm-actions a').pathname,'/r/r-8');
  set('#fm-company','1');
  assert.equal(q('.fm-actions a').pathname,'/r/r-9');
  assert.equal(q('#fm-plant option').textContent,'<i>Other</i>');
  assert.equal(q('#view i'),null);
  assert.equal(posts.length,0);
});

test('A Fleet edit from an unassigned customer passport only writes operational fields',async t=>{
  const {q,set,posts,submit}=await fixture(t,'/#fleet',{admin:false});
  assert.equal(q('#fm-company'),null);
  assert.equal(q('#fm-plant option').textContent,'Unassigned');
  q('#fm-edit').click();
  const location={plant:'Unit 1',line:'Extrusion',machine:'X',station:'3'};
  for(const [name,value] of Object.entries(location))set('#modal [name='+name+']',value);
  assert.equal(q('#modal input[name=plant]').list.tagName,'DATALIST');
  q('#modal [name=spare]').click();
  await submit();
  assert.deepEqual(posts,[['/api/rollers/abc-123/fleet',{...location,spare:true,version:0}]]);
});

test('Clearing an assignment uses its saved version and leaves the passport intact',async t=>{
  const r={...record,fleet:{plant:'Unit',line:'A',machine:'X',station:'3',version:4,spare:false}};
  const {q,act,posts,submit}=await fixture(t,'/r/abc-123',{admin:false,rollers:[r]});
  assert.equal(q('.fm-card [data-map]').hash,'#fleet/abc-123');
  act('locate');
  q('[name=clear]').click();
  assert.ok(q('[name=plant]').disabled);
  await submit();
  assert.deepEqual(posts,[['/api/rollers/abc-123/fleet',{plant:'',line:'',machine:'',station:'',spare:false,version:4}]]);
});
test('Fleet empty state and location controls remain localized in all portal languages',async t=>{
  const {q,set}=await fixture(t,'/#fleet',{rollers:[],admin:false});
  for(const [code,fragment] of Object.entries({hr:'Još nema putovnica',it:'Nessun passaporto',de:'Noch keine Pässe',sr:'Још нема пасоша',fr:'Aucun passeport',es:'Aún no hay pasaportes',zh:'暂无产品档案',pl:'Brak paszportów',en:'No passports yet'})){
    set('#language',code);
    assert.ok(q('#view').textContent.includes(fragment));
  }
});

test('New product entry starts type-neutral and sends only relevant measurements for each product',async t=>{
  for(const [type,name] of Object.entries({roller:'Roller',sleeve:'Sleeve',seal:'Seal',component:'Component',other:'Other'})){
    const {q,act,set,submit,posts}=await fixture(t,'/',{admin:false,rollers:[]});
    assert.equal(q('h1').textContent.trim(),'Product passports');
    assert.equal(q('[data-action=new]').textContent,'Add product');
    assert.equal(q('.empty .roller'),null);
    act('new');
    assert.ok(q('[name=construction]').required);
    assert.ok(q('[name=diameter]').disabled);
    set('[name=ref]','XYZ');
    await submit();
    assert.equal(posts.length,0);
    set('[name=construction]','roller');
    set('[name=diameter]','100');
    set('[name=innerDiameter]','70');
    set('[name=construction]',type);
    assert.equal(q('[name=construction] option:checked').textContent,name);
    const special=type==='roller'||type==='sleeve';
    assert.equal(q('[name=innerDiameter]').disabled,!special);
    assert.equal(q('#round-help').hidden,!special);
    assert.equal(q('[name=cover]').closest('label').textContent,special?'Covering / compound':'Material');
    set('[name=size]',special?'Ø100 × 250':'20 × 30 × 4');
    await submit();
    assert.equal(posts.length,1);
    const [url,payload]=posts[0];
    assert.equal(url,'/api/rollers');
    assert.equal(payload.construction,type);
    assert.equal(payload.diameter,special?'100':undefined);
    assert.equal(payload.innerDiameter,special?'70':undefined);
    assert.equal(payload.companyId,'company-a');
  }
});
test('A part has no fabricated cylinder in its passport, approval, enquiry or Fleet',async t=>{
  const seal={...record,ref:'T-504',construction:'seal',diameter:'',size:'23 × 45 × 5'};
  const {q,act,posts}=await fixture(t,'/r/abc-123',{rollers:[seal]});
  assert.equal(q('#geometry,.twin-switch'),null);
  assert.equal(q('.part-type h2').textContent,'Seal');
  assert.doesNotMatch(q('#view').textContent,/Current diameter|Bore Ø|Roller reference|Core Ø/);
  for(const action of ['quote','approve']){
    act(action);
    assert.match(q('#modal').textContent,/Product type · Seal/);
    assert.match(q('#modal').textContent,/Material · EPDM/);
    assert.doesNotMatch(q('#modal').textContent,/Construction · Roller/);
    act('close');
  }
  assert.equal(posts.length,0);
  const mixed=[seal,{...seal,id:'part',construction:'component'},{...seal,id:'box',construction:'other'}, {...seal,id:'roll',construction:'roller'}];
  const fleet=await fixture(t,'/#fleet',{rollers:mixed});
  for(const type of ['seal','component','other','roller'])assert.ok(fleet.q('.fm-body[data-product="'+type+'"]'));
  const dash=await fixture(t,'/',{rollers:mixed});
  dash.set('#search','seal');
  assert.equal(dash.q('.row[href]').pathname,'/r/abc-123');
  assert.equal(dash.q('.row .thumb use'),null);
  dash.set('#language','hr');
  dash.set('#search','brtva');
  assert.equal(dash.q('.row[href]').pathname,'/r/abc-123');
});
test('Reclassifying an older roller explicitly confirms omitted dimensions before saving the new revision',async t=>{
  const {q,act,set,submit,posts}=await fixture(t,'/r/abc-123',{rollers:[approvedRoller]});
  act('edit');
  set('[name=construction]','component');
  assert.equal(q('#part-change').hidden,false);
  await submit();
  assert.equal(posts.length,0);
  set('[name=construction]','roller');
  assert.equal(q('[name=diameter]').value,'72');
  assert.equal(q('#part-change').hidden,true);
  set('[name=construction]','component');
  q('#part-change input').click();
  await submit();
  assert.equal(posts[0][0],'/api/rollers/abc-123');
  assert.equal(posts[0][1].construction,'component');
  assert.equal(posts[0][1].revision,2);
  assert.ok(!('diameter' in posts[0][1]));
});
