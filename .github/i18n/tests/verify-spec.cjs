// Offline regression checks. RT_ROOT=/path/to/built/pages node --test .github/i18n/tests/verify-spec.cjs
'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const {JSDOM,VirtualConsole}=require('jsdom');
const dir=process.env.RT_ROOT || process.argv[2] || process.cwd();
const read=p=>readFileSync(join(dir,p),'utf8');
const home=new JSDOM(read('index.html'));
const locales=[...home.window.document.querySelectorAll('link[hreflang]:not([hreflang="x-default"])')]
  .map(link=>[link.hreflang,link.href]);
home.window.close();
assert.ok(locales.length,'no language alternatives found');

function page(t,url) {
  const errors=[], nav=[], console=new VirtualConsole();
  console.on('jsdomError',e=>{if(!e.message.includes('Could not parse CSS stylesheet'))errors.push(e)});
  // No network, third-party scripts, form delivery or actual print dialog.
  const w=new JSDOM(read(url.pathname),{url:url.href,runScripts:'outside-only',virtualConsole:console}).window;
  t.after(()=>{w.close();assert.deepEqual(errors,[])});
  w.fetch=async()=>{errors.push('Unexpected network request');throw Error('Offline test')};
  const $=sel=>w.document.querySelector(sel);
  const loc=Object.assign(new URL(url),{assign:href=>nav.push(new URL(href,url))});
  function run() {
    assert.equal(w.document.querySelectorAll('script[src*="/js/spec.js"]').length,1);
    for(const el of w.document.querySelectorAll('script[src*="/js/spec.js"],script[src*="/js/quotes.js"]')) {
      assert.ok(el.defer);
      w.Function('location',read(new URL(el.src).pathname))(loc);
    }
  }
  return {w,$,nav,run};
}

for(const [lang,base] of locales)test(lang+' specification, print and quote transfer',async t=>{
  const {w,$,nav,run}=page(t,new URL('tools/roller-specification.html',base));
  const form=$('#rs-builder'),field=id=>$('#rs-'+id);
  const set=(id,x)=>{field(id).value=x;field(id).dispatchEvent(new w.Event('input',{bubbles:true}))};
  const send=()=>form.querySelector('button[type=submit]').click();
  const units=u=>$('[data-switch="'+u+'"]').click();
  const prints=[];
  w.print=()=>prints.push($('.rs-sheet #rs-values').textContent);
  assert.match(read(new URL($('link[href*="/css/spec.css"]').href).pathname),/@media print/);
  run();
  assert.ok(!form.hidden);
  assert.equal(w.document.documentElement.lang,lang);
  for(const id of 'ABCD'){
    $('[data-pin="'+id+'"]').click();
    assert.equal(w.document.activeElement,field(id));
  }
  send();assert.ok(field('error').textContent);
  set('A','101,6');set('B','102');send();field('print').click();
  assert.equal(w.document.activeElement,field('B'));
  assert.ok(field('B-error').textContent);
  assert.equal(prints.length,0);
  set('B','50.8');assert.match(field('thickness').value,/^25[.,]4 mm$/);
  set('C','900');set('D','890');assert.ok(!form.checkValidity());set('D','950');
  set('hardness','101');assert.ok(!form.checkValidity());set('hardness','75');
  set('quantity','1.5');assert.ok(!form.checkValidity());set('quantity','2');
  set('material','EPDM');set('profile','grooves');assert.ok(form.checkValidity());
  for(let i=0;i<3;i++){
    units('in');assert.equal(field('A').value,'4');assert.equal(field('thickness').value,'1 in');
    units('mm');assert.equal(field('D').value,'950');
  }
  field('print').click();
  assert.equal(prints.length,1);
  for(const text of ['900 mm','950 mm',field('thickness').value,'EPDM','75 Shore A',
    field('profile').selectedOptions[0].textContent])assert.ok(prints[0].includes(text),text);
  assert.equal(nav.length,0);
  send();assert.equal(nav.length,1);
  assert.equal(nav[0].href,new URL('contact-and-quote.html#roller-spec',base).href);
  const key='rt-roller-spec-v1',data=w.sessionStorage.getItem(key);
  const quote=page(t,nav[0]),message=quote.$('#q-message');
  message.value='Existing note';
  quote.w.sessionStorage.setItem(key,data);
  quote.run();
  assert.ok(!quote.$('#rt-enquiry').hidden);
  assert.equal(message.value,form.dataset.title+'\n'+prints[0]+'\n\nExisting note');
  assert.equal(quote.w.sessionStorage.getItem(key),null);
  assert.equal(quote.w.location.hash,'');
  assert.equal(quote.nav.length,0);
  Object.defineProperty(w,'sessionStorage',{get(){throw Error('Storage blocked')}});
  send();assert.equal(nav.length,1);
  assert.ok(!field('copy').hidden);
  assert.equal(field('text').value,JSON.parse(data).text);
  assert.equal($('#rs-copy a').href,new URL('contact-and-quote.html',base).href);
  form.reset();await Promise.resolve();
  assert.equal(field('A').value,'');assert.equal(field('thickness').value,'—');
});
