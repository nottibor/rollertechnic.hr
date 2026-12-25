// RT_ROOT=/path/to/generated/site node --test .github/i18n/tests/verify-passport.cjs
// Install jsqr alongside jsdom to include the optical QR decode check.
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
  for(const js of ['tools','qr','passport']) w.eval(read('js/'+js+'.js'));
  return {w,el:k=>w.document.getElementById('rp-'+k)};
}
const password='private test passphrase';
const tokenOf=el=>el('download').href.split(',')[1];
async function make(el,long=false) {
  el('id').value='RT-test-私密';
  el('diameter').value='120.50';
  el('cover').value='EPDM';
  el('cert').value='restricted certificate';
  el('log').value='service-čšž Ć'+(long?'z'.repeat(2900):'');
  el('pw').value=el('confirm').value=password;
  el('store').checked=true;
  await el('save').onclick();
  assert.equal(el('error').textContent,'');
  assert.equal(el('output').hidden,false);
  assert.equal(el('pw').value,'');
}
for (const lang of ['en','hr','it','de','zh','fr','es','pl']) {
  test(lang+' · encrypted inventory, QR transfer and scoped reorder',async t=>{
    const {w,el}=page(t,lang);
    await make(el);
    const token=tokenOf(el);
    const storage=JSON.stringify(w.localStorage);
    assert.ok(token.startsWith('RTP1.'));
    assert.ok(storage.includes(token));
    assert.doesNotMatch(storage,/EPDM|private test|service-|RT-test|certificate/);
    assert.ok(el('code').querySelector('svg'));
    w.print=()=>{
      const s=w.document.querySelector('.et-print');
      assert.ok(s.querySelector('svg'));
      assert.doesNotMatch(s.textContent,/private test|service-|RT-test|certificate/);
    };
    el('print').click();
    el('lock').click();
    assert.equal(el('id').value,'');
    el('list').querySelector('button').click();
    assert.equal(el('gate').hidden,false);
    const next=page(t,lang,'#rt='+token);
    assert.equal(next.w.location.hash,'');
    next.el('key').value=password;
    await next.el('unlock').onclick();
    assert.equal(next.el('id').value,'RT-test-私密');
    assert.equal(next.el('log').value,'service-čšž Ć');
    assert.equal(next.el('key').value,'');
    assert.equal(next.w.localStorage.length,0);
    next.w.document.querySelector('[data-rt-actions] button').click();
    const data=JSON.parse(next.w.sessionStorage.getItem('rt-roller-spec-v1'));
    assert.match(data.text,/EPDM/);
    assert.match(data.text,/120\.50/);
    assert.doesNotMatch(data.text,/restricted|certificate|service-|private test/);
  });
}
test('bad passphrase, file transfer and a long stored history',async t=>{
  const {w,el}=page(t,'hr');
  await el('save').onclick();
  assert.ok(el('error').textContent);
  await make(el,true);
  const token=tokenOf(el);
  assert.ok(el('print').hidden);
  assert.equal(el('code').querySelector('svg'),null);
  el('lock').click();
  await el('file').onchange({target:{files:[{size:token.length,text:async()=>token}]}});
  el('key').value='wrong password';
  await el('unlock').onclick();
  assert.ok(el('error').textContent);
  assert.equal(el('id').value,'');
  el('key').value=password;
  await el('unlock').onclick();
  assert.ok(el('log').value.length>2900);
  el('list').querySelector('button:last-child').click();
  assert.equal(w.localStorage.length,0);
});
test('A phone can decode the protected snapshot from the QR matrix',async t=>{
  let decode;
  try { decode=require('jsqr'); } catch { return t.skip('Install jsqr to run the optical check'); }
  const {w,el}=page(t,'it');
  const impl=w.qrcode;
  let qr;
  w.qrcode=(...args)=>qr=impl(...args);
  await make(el);
  const size=qr.getModuleCount(), side=(size+8)*5;
  const pixels=new Uint8ClampedArray(side*side*4).fill(255);
  for(let y=0;y<side;y++) for(let x=0;x<side;x++){
    const a=Math.floor(y/5)-4,b=Math.floor(x/5)-4;
    if(a>=0&&b>=0&&a<size&&b<size&&qr.isDark(a,b))pixels.fill(0,(y*side+x)*4,(y*side+x)*4+3);
  }
  assert.equal(decode(pixels,side,side).data,w.location.href+'#rt='+tokenOf(el));
});
