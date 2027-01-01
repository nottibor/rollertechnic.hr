// Run with RT_ROOT pointing at the generated site. No form submissions or network loads.
'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const {JSDOM,VirtualConsole}=require('jsdom');
const read=path=>readFileSync(join(process.env.RT_ROOT||process.cwd(),path),'utf8');
const origin='https://rollertechnic.hr';
const locales={en:'/',hr:'/hr/',it:'/it/',de:'/de/',fr:'/fr/',es:'/es/',pl:'/pl/','sr-Cyrl':'/sr/','zh-Hans':'/zh/'};
const categories=['rubber','ptfe','flat','polyurethane','parts'];
const text=el=>el.textContent.replace(/\s+/g,' ').trim();

function checkPrefill(link,html,lang,heading){
  const {window:w}=new JSDOM(html,{url:link.href,runScripts:'outside-only',virtualConsole:new VirtualConsole()});
  try {
    const d=w.document;
    assert.equal(d.documentElement.lang,lang);
    w.fetch=()=>assert.fail('Unexpected request while opening a seal enquiry');
    for(const name of ['eye-form','quotes']){
      const src=d.querySelector('script[src^="/js/'+name+'.js"]').src;
      w.eval(read(new URL(src).pathname));
    }
    const product=d.querySelector('#rt-enquiry #q-product');
    assert.ok(product && !product.disabled && !product.readOnly && !product.closest('[hidden]'),link.href);
    assert.ok(heading,link.href);
    assert.equal(product.value,heading,link.href);
  } finally {
    w.close();
  }
}

for(const [lang,prefix] of Object.entries(locales)) test(lang+' seal categories open matching editable quotes',t=>{
  const path=prefix+'services/rubber-seals.html';
  const {window:w}=new JSDOM(read(path),{url:origin+path,virtualConsole:new VirtualConsole()});
  t.after(()=>w.close());
  const d=w.document;
  assert.equal(d.documentElement.lang,lang);
  assert.equal(d.querySelectorAll('h1').length,1);
  assert.equal(d.querySelector('.spec-table'),null,'The generic roller specification table must stay off this page');
  const main=d.querySelector('main.rt-seals');
  assert.ok(main);
  const quote=prefix+'contact-and-quote.html';
  const html=read(quote);
  const general=main.querySelector('a[href$="#for-rubber-seals"]');
  assert.equal(general?.href,origin+quote+'#for-rubber-seals');
  checkPrefill(general,html,lang,text(main.querySelector('h1')));

  const items=main.querySelectorAll('article.seal-item');
  assert.equal(items.length,categories.length);
  const index=JSON.parse(read('js/finder-'+lang.split('-')[0]+'.json'));
  const expected=new Set(categories.map(key=>origin+quote+'#for-rubber-seals-'+key));
  for(const item of items){
    const link=item.querySelector('a[href*="#for-rubber-seals-"]');
    assert.ok(link && expected.delete(link.href),'Invalid or duplicate quote link for '+text(item.querySelector('h3')));
    const entry=index.find(row=>row[0]===path+'#'+item.id);
    assert.equal(entry?.[2],text(item.querySelector('h3')));
    assert.equal(entry?.[5],link.pathname+link.hash);
    checkPrefill(link,html,lang,text(item.querySelector('h3')));
  }
});
