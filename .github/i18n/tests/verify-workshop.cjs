'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync,existsSync}=require('node:fs');
const {join}=require('node:path');
const {JSDOM,VirtualConsole}=require('jsdom');
const dir=process.env.RT_ROOT||process.cwd();
const read=file=>readFileSync(join(dir,file),'utf8');
const release=JSON.parse(read('rt-offline.js').split('\n')[0].slice('const workshop='.length,-1));
test('Offline packages are limited to public engineering routes and first-party static assets',()=>{
  assert.deepEqual(Object.keys(release.packs).sort(),['de','en','es','fr','hr','it','pl','sr','zh']);
  assert.ok(release.assets.some(x=>x.endsWith('.wasm')));
  for(const path of release.assets){
    assert.match(path,/^\/(?:rt-[a-z]+\.webmanifest$|(?:fonts|css|js|images)\/[\w.-]+(?:\/[\w.-]+)*(?:\?v=[\w-]+)?$)/);
    assert.ok(existsSync(join(dir,path.split('?')[0])),path);
  }
  for(const [lang,pages] of Object.entries(release.packs)){
    const manifest=JSON.parse(read('rt-'+lang+'.webmanifest'));
    const base=lang==='en'?'/':'/'+lang+'/';
    assert.equal(manifest.start_url,base+'tools/');
    assert.ok(pages.includes(manifest.start_url));
    assert.ok(pages.includes(base+'engineering/'));
    for(const page of pages){
      assert.ok(page.startsWith(base));
      assert.match(page.slice(base.length),/^(tools|engineering)\/(?:[a-z-]+\.html)?$/);
      assert.ok(existsSync(join(dir,page.endsWith('/')?page+'index.html':page)));
    }
    const home=read(base+'index.html');
    assert.ok(home.includes('/js/motion.js?'));
    assert.ok(home.includes('/js/jquery-3.7.1.min.js'));
  }
});
test('Cross-language lookup finds a Croatian term in every locale and resets from zero results',()=>{
  for(const lang of Object.keys(release.packs)){
    const base=lang==='en'?'/':'/'+lang+'/';
    const dom=new JSDOM(read(base+'engineering/index.html'),{runScripts:'outside-only',virtualConsole:new VirtualConsole()});
    const w=dom.window;
    w.eval(read('js/reference.js'));
    const lib=w.document.querySelector('.rt-library');
    const input=lib.querySelector('input');
    const count=()=>Number(lib.querySelector('output').textContent);
    const search=value=>{input.value=value;input.dispatchEvent(new w.Event('input'))};
    const total=count();
    assert.ok(total>=37);
    search('rukavac');
    assert.ok(count()>0&&count()<total);
    assert.ok(lib.querySelector('details:not([hidden])'));
    search('zzzx9999');
    assert.equal(count(),0);
    lib.querySelector('.lib-empty button').click();
    assert.equal(count(),total);
    w.close();
  }
});
test('After a release, saved pages still load exact older script revisions without intercepting private requests',async()=>{
  const handlers={};
  const vm=require('node:vm');
  const origin='https://example.test';
  const oldUrl='/js/spec.js?v=previous';
  const cached=new Map([['/rt-offline-complete','saved'],[oldUrl,'previous script']]);
  const ctx={
    URL,location:{origin},
    self:{addEventListener:(type,fn)=>handlers[type]=fn},
    fetch:async()=>{throw Error('offline')},
    caches:{keys:async()=>['rt-workshop-v1-en-old'],open:async()=>({match:key=>cached.get(key)})}
  };
  vm.runInNewContext(read('rt-offline.js'),ctx);
  function get(path,method='GET'){
    let response;
    handlers.fetch({request:new Request(origin+path,{method}),respondWith:p=>response=p});
    return response;
  }
  assert.equal(await get(oldUrl),'previous script');
  await assert.rejects(get('/js/spec.js?v=unknown'),/offline/);
  for(const path of ['/contact-and-quote.html','/api/companies','/r/test','/cdn-cgi/access/login'])assert.equal(get(path),undefined);
  assert.equal(get('/tools/','POST'),undefined);
});
