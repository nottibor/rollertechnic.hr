// RT_ROOT=/path/to/generated/site node --test .github/i18n/tests/verify-passport.cjs
// The public page is now a portal link and a legacy reader, with no creation form.
'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {join} = require('node:path');
const {JSDOM,VirtualConsole} = require('jsdom');
const {webcrypto} = require('node:crypto');
const root = process.env.RT_ROOT || process.cwd();
const read = p=> readFileSync(join(root,p),'utf8');
const host = 'https://rollertechnic.hr';
function page(t, lang, hash='') {
  const file = (lang === 'en' ? '' : lang+'/')+'tools/roller-passport.html';
  const vc = new VirtualConsole(), errors=[];
  vc.on('jsdomError',e => {
    if (!/Could not parse CSS|Not implemented: navigation/.test(e.message)) errors.push(e.message);
  });
  const w = new JSDOM(read(file),{url:host+'/'+file+hash,runScripts:'outside-only',virtualConsole:vc}).window;
  t.after(()=>{w.close();assert.deepEqual(errors,[]);});
  Object.defineProperty(w,'crypto',{value:webcrypto});
  Object.assign(w,{TextEncoder,TextDecoder,confirm:()=>true});
  w.fetch = () => {assert.fail('unexpected network request');};
  for(const js of ['tools','passport']) w.eval(read('js/'+js+'.js'));
  return {w,el:k=>w.document.getElementById('rp-'+k)};
}
const password='private test passphrase';
const legacyPassport=require('./legacy-passport.cjs');
const sample={ref:'RT-test-私密',diameter:'120.50',cover:'EPDM',cert:'restricted certificate',log:'service-čšž Ć'};
const fixture=legacyPassport(sample,password);
const portalURL='https://my.rollertechnic.hr/';
for (const lang of ['en','hr','it','de','zh','fr','es','pl','sr']) {
  test(lang+' · creation requires portal access and old QR links are read-only',async t=>{
    const token=await (await fixture).text();
    const {w,el}=page(t,lang,'#rt='+token);
    assert.equal(w.location.hash,'');
    assert.equal(el('gate').hidden,false);
    assert.equal(el('new').href,portalURL+'?new=passport');
    assert.equal(el('portal').href,portalURL);
    for(const id of ['new','portal'])assert.equal(el(id).rel,'noreferrer');
    assert.equal(w.document.querySelector('#rp-save,#rp-store,#rp-print,#rp-editor,#rp-pw,#rp-confirm'),null);
    el('key').value=password;
    await el('unlock').onclick();
    assert.equal(el('error').textContent,'');
    assert.equal(el('key').value,'');
    assert.equal(el('output').hidden,false);
    assert.ok(el('details').textContent.includes(sample.ref));
    assert.ok(el('details').textContent.includes(sample.log));
    assert.equal(el('download').href.split(',')[1],token);
    assert.equal(el('new').href,portalURL+'?new=passport');
    assert.equal(w.localStorage.length+w.sessionStorage.length,0);
    w.document.querySelector('[data-rt-actions] button').click();
    const data=JSON.parse(w.sessionStorage.getItem('rt-roller-spec-v1'));
    assert.match(data.text,/EPDM/);
    assert.match(data.text,/120\.50/);
    assert.doesNotMatch(data.text,/restricted|certificate|service-|private test/);
    el('lock').click();
    assert.equal(el('output').hidden,true);
    assert.equal(el('details').textContent,'');
    assert.equal(el('download').hasAttribute('href'),false);
    assert.equal(w.localStorage.length,0);
  });
}
test('Old browser inventory stays encrypted and readable without auto-migration',async t=>{
  const {w,el}=page(t,'hr');
  const key='rt-passport-v1-1735732800000-1234567890ABCDEF';
  const token=await (await fixture).text();
  w.localStorage.setItem(key,token);
  w.dispatchEvent(new w.Event('storage'));
  el('list').querySelector('button').click();
  el('key').value=password;
  await el('unlock').onclick();
  assert.equal(el('error').textContent,'');
  assert.equal(w.localStorage.length,1);
  assert.equal(w.localStorage.getItem(key),token);
  assert.equal(w.sessionStorage.length,0);
  w.dispatchEvent(new w.Event('pagehide'));
  assert.equal(el('details').textContent,'');
  assert.equal(el('download').hasAttribute('href'),false);
  w.confirm=()=>false;
  el('list').querySelector('button:last-child').click();
  assert.equal(w.localStorage.getItem(key),token);
});
test('Long encrypted local files are reviewable and only the original file can be downloaded',async t=>{
  const {w,el}=page(t,'hr');
  const file=await legacyPassport({...sample,log:'<img src=x onerror="throw 1">'+'ž'.repeat(2900)},password);
  await el('file').onchange({target:{files:[file]}});
  el('key').value='wrong password';
  await el('unlock').onclick();
  assert.ok(el('error').textContent);
  assert.equal(el('details').textContent,'');
  el('key').value=password;
  await el('unlock').onclick();
  assert.equal(el('details').querySelector('img'),null);
  assert.ok(el('details').textContent.length>2900);
  assert.equal(el('download').href.split(',')[1],await file.text());
  assert.equal(w.localStorage.length+w.sessionStorage.length,0);
});
test('Cancel while unlocking clears the pending transaction and leaves both portal links available',async t=>{
  const {el}=page(t,'en','#rt='+await (await fixture).text());
  el('key').value=password;
  const pending=el('unlock').onclick();
  el('cancel').click();
  await pending;
  assert.equal(el('output').hidden,true);
  assert.equal(el('details').textContent,'');
  assert.equal(el('key').value,'');
  assert.equal(el('new').href,portalURL+'?new=passport');
  assert.equal(el('portal').href,portalURL);
});
