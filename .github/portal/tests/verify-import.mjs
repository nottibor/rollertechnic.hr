// Use RT_ROOT=/path/to/generated/site to exercise download of an unmodified legacy RTP1 file.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {webcrypto} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {join} from 'node:path';
import legacyPassport from '../../i18n/tests/legacy-passport.cjs';
const {JSDOM, VirtualConsole} = createRequire(import.meta.url)('jsdom');
const helper = readFileSync(new URL('../import.js',import.meta.url),'utf8');
const webRoot = process.env.RT_ROOT;
const passphrase = '  Probni valjak · ČĆŠ ŽĐ  ';
const fields = {
  ref:'V-012 · 私密',machine:'Stroj 2 · preša',cover:'EPDM',hardness:'70 Shore A',
  size:'Ø 200 × 1500',diameter:'197,35',cert:'Potvrda 试/12',
  log:'Pregled — površina uredna.\n'+'Brušenje. '.repeat(340).trim()
};
function browser(t, html = '') {
  const w = new JSDOM(html,{url:'https://example.invalid/', runScripts:'outside-only',virtualConsole:new VirtualConsole()}).window;
  t.after(()=>w.close());
  Object.defineProperty(w,'crypto',{value:webcrypto});
  Object.assign(w,{TextEncoder,TextDecoder});
  return w;
}
function portal(t) {
  const w = browser(t);
  const calls = [];
  w.fetch = () => { calls.push('fetch'); throw Error(); };
  w.XMLHttpRequest = class {constructor(){calls.push('xhr');throw Error();}};
  for (const prop of ['localStorage','sessionStorage']) {
    Object.defineProperty(w,prop,{get(){calls.push(prop);throw Error();}});
  }
  w.console = new Proxy({},{get:()=>()=>calls.push('console')});
  w.eval(helper);
  t.after(()=>assert.deepEqual(calls,[]));
  return w.openRTP;
}
async function publicDownload(t, record) {
  const fixture = await legacyPassport(record,passphrase);
  if (!webRoot) return fixture;
  const read = p => readFileSync(join(webRoot,p),'utf8');
  const w = browser(t,read('hr/tools/roller-passport.html'));
  const el = k=>w.document.getElementById('rp-'+k);
  for (const name of ['tools','passport']) w.eval(read('js/'+name+'.js'));
  assert.equal(el('save'),null);
  await el('file').onchange({target:{files:[fixture]}});
  el('key').value = passphrase;
  await el('unlock').onclick();
  assert.equal(el('error').textContent,'');
  const token = el('download').href.split(',')[1];
  assert.equal(token,await fixture.text());
  return new File([token], el('download').download);
}
test('Legacy RTP1 → portal preview preserves eight fields and excludes private snapshot metadata',async t=>{
  const read=portal(t), file=await publicDownload(t,fields);
  assert.deepEqual({...await read(file,passphrase)},fields);
  await assert.rejects(read(file,passphrase.trim()),/Check the passport/);
  await assert.rejects(read(file,'wrong passphrase'),/Check the passport/);
});
test('RTP1 preview checks record limits after decryption',async t=>{
  const read=portal(t);
  const file=await legacyPassport({...fields,ref:'V'.repeat(91)},passphrase);
  await assert.rejects(read(file,passphrase),/Check the passport/);
});
test('Invalid and oversized input is rejected locally',async t=>{
  const read=portal(t);
  let oversizedRead=false;
  const oversized={size:49153,text:async()=>{oversizedRead=true;return '';}};
  for (const file of [null,oversized,new File(['RTP2.'+'a'.repeat(90)],'test.rtp'),new File(['RTP1.invalid'],'test.rtp')]) {
    await assert.rejects(read(file,passphrase),/Check the passport/);
  }
  assert.equal(oversizedRead,false);
});
