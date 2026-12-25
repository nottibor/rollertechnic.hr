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
  let download,filename;
  w.URL.createObjectURL=blob=>{download=blob;return 'blob:reference'};
  w.HTMLAnchorElement.prototype.click=function(){filename=this.download};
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
  assert.ok(!field('groove-fields').hidden);
  set('E',20);set('F',22);set('G',-1);assert.ok(!form.checkValidity());
  set('G',25);set('H',30);send();assert.ok(field('shafts').open);
  assert.equal(w.document.activeElement,field('H'));assert.equal(nav.length,0);
  set('H',25);assert.ok(form.checkValidity());
  $('[data-pattern="chevron"]').click();
  assert.equal(field('pattern').value,'chevron');
  assert.equal(field('pitch').value,''); // Example dimensions must never become customer data.
  set('spacing',14);assert.equal(field('pitch').value,'14');
  set('width',14);field('export').click();assert.equal(download,undefined);
  assert.equal(w.document.activeElement,field('width'));
  set('width',2);set('depth','25.4');assert.ok(!form.checkValidity());
  $('[data-pattern="smooth"]').click();
  assert.ok(form.checkValidity());assert.ok(field('depth').disabled);
  assert.ok(!field('values').textContent.includes(field('depth').dataset.label+'    '));
  $('[data-pattern="diamond"]').click();assert.ok(!form.checkValidity());
  set('depth','1.27');set('colour','red');set('finish','ground');assert.ok(form.checkValidity());
  for(let i=0;i<3;i++){
    units('in');assert.equal(field('A').value,'4');assert.equal(field('thickness').value,'1 in');
    assert.match(field('depth').value,/^0[.,]05$/);
    units('mm');assert.equal(field('D').value,'950');assert.equal(field('pitch').value,'14');
  }
  field('print').click();
  assert.equal(prints.length,1);
  field('export').click();
  assert.equal(filename,'Roller-Technic-'+lang+'.svg');
  assert.match(download.type,/^image\/svg\+xml/);
  const svg=await new Promise((resolve,reject)=>{
    const reader=new w.FileReader();
    reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsText(download);
  });
  const xml=new w.DOMParser().parseFromString(svg,'image/svg+xml');
  assert.equal(xml.querySelector('parsererror'),null);
  assert.equal(xml.documentElement.getAttribute('xml:lang'),lang);
  for(const id of 'ABCDEFGH')assert.ok(xml.querySelector('[data-line="'+id+'"]'));
  for(const id of ['colour','pattern','finish']){
    const choice=field(id).selectedOptions[0].textContent;
    assert.ok(prints[0].includes(choice));assert.ok(xml.documentElement.textContent.includes(choice));
  }
  assert.ok(xml.documentElement.textContent.includes('14 mm'));
  assert.ok(xml.documentElement.textContent.includes(form.dataset.nts));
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


test('The canvas renderer produces distinct 3D views and follows surface choices',t=>{
  const {w,$,run}=page(t,new URL('tools/roller-specification.html',locales[0][1]));
  w.CanvasRenderingContext2D=Object;
  w.requestAnimationFrame=cb=>{cb();return 0};
  let pixels;
  w.HTMLCanvasElement.prototype.getContext=()=>({
    createImageData:(width,height)=>({data:new Uint8ClampedArray(width*height*4)}),
    putImageData:image=>{pixels=Buffer.from(image.data)}
  });
  run();
  assert.ok(!$('#rs-model').hidden && $('#rs-sketch').hidden);
  const plain=pixels;
  assert.ok(plain.some(byte=>byte>0));
  for (const name of ['chevron','spiral','diamond','rings']) {
    const before=pixels;
    $('[data-pattern="'+name+'"]').click();
    assert.ok(!before.equals(pixels) && !plain.equals(pixels));
  }
  const change=(id,value)=>{
    const before=pixels;
    $('#rs-'+id).value=value;
    $('#rs-'+id).dispatchEvent(new w.Event('change',{bubbles:true}));
    assert.ok(!before.equals(pixels),id);
  };
  change('spacing','10');change('colour','orange');change('angle','-55');change('C','795');
  $('[data-view="sketch"]').click();
  assert.ok($('#rs-model').hidden && !$('#rs-sketch').hidden);
});

test('Other tools can hand over a longer specification without triggering delivery',t=>{
  const {w,$,run,nav}=page(t,new URL('contact-and-quote.html#roller-spec',locales[0][1]));
  const data={text:'t'.repeat(8000),until:Date.now()+300000,lang:w.document.documentElement.lang};
  w.sessionStorage.setItem('rt-roller-spec-v1',JSON.stringify(data));
  run();
  assert.equal($('#q-message').value,data.text+'\n\n');
  assert.equal(nav.length,0);
});
