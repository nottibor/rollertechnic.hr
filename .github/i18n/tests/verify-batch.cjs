// Run with RT_ROOT pointing at the generated site. No requests leave this test.
'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {join} = require('node:path');
const {JSDOM, VirtualConsole} = require('jsdom');
const read = path => readFileSync(join(process.env.RT_ROOT || process.cwd(),path),'utf8');
const flush = () => new Promise(resolve => setImmediate(resolve));
const MiB = 1024 * 1024;

function open(t,lang='en') {
  const path = (lang==='en'?'':lang+'/')+'tools/multi-roller-quote.html';
  const errors = [], console = new VirtualConsole();
  console.on('jsdomError', e=>{if(!e.message.includes('Could not parse CSS stylesheet'))errors.push(e.message);});
  const w = new JSDOM(read(path),{
    url:'https://rollertechnic.hr/'+path,runScripts:'outside-only',virtualConsole:console
  }).window;
  t.after(()=>{w.close();assert.deepEqual(errors,[]);});
  const $ = q => w.document.querySelector(q);
  const form = $('#rt-enquiry'), panel = $('#et-batch'), issue = $('#et-issue');
  const labels = JSON.parse(panel.dataset.labels);
  const rows = () => [...$('#et-lines').children];
  const calls = [], widgets = [], removals = [];
  w.TextDecoder = TextDecoder;
  w.turnstile = {
    render:(id,options)=>{widgets.push({id,options});return 'widget-'+widgets.length;},
    execute:()=>widgets.at(-1).options.callback('local-test-'+widgets.length),
    remove:id=>removals.push(id)
  };
  w.fetch = async (url,init)=>{
    calls.push({url:new URL(url),...init});
    const n = calls.length;
    return {ok:n!==1,json:async()=>n===1 ? {ok:false,error:'delivery'} :
      {ok:true,reference:'RT-TEST00000001',confirmation:n===2}};
  };
  // Check that this generated page loads the right assets in the right order.
  const scripts = [...w.document.scripts].map(s=>s.getAttribute('src')?.split('?')[0])
    .filter(src=>['/js/sheet.js','/js/batch.js','/js/quotes.js'].includes(src));
  assert.deepEqual(scripts,['/js/sheet.js','/js/batch.js','/js/quotes.js']);
  for (const src of scripts) w.eval(read(src));
  assert.ok(!form.hidden && !panel.hidden && $('#q-fallback').hidden);
  assert.equal($('#q-message').required,false);
  assert.equal(rows().length,1);
  assert.equal(rows()[0].querySelector('button').disabled,true);
  const csvHeader = decodeURIComponent($('#et-template').href.split(',').slice(1).join(','));
  assert.equal(csvHeader.trim(),[labels.ref,labels.qty,labels.service,labels.note].join(','));
  async function upload(text,header=csvHeader) {
    const sheet = $('#et-sheet');
    Object.defineProperty(sheet,'files',{configurable:true,value:[new File([header+text],'rollers.csv')]});
    await sheet.onchange();
    assert.equal(panel.disabled,false);
  }
  function drop(...files) {
    const ev = new w.Event('drop',{bubbles:true,cancelable:true});
    Object.defineProperty(ev,'dataTransfer',{value:{files}});
    $('.rt-drop').dispatchEvent(ev);
  }
  function contact() {
    for (const [k,v] of Object.entries({first:'Ana', last:'Test',email:'ana@example.com'})) {
      const input = $('#q-'+k);
      input.value = v;
      input.dispatchEvent(new w.Event('input',{bubbles:true}));
    }
  }
  const submit = () => form.dispatchEvent(new w.Event('submit',{bubbles:true,cancelable:true}));
  return {w,$,form,panel,issue,labels,rows,calls,widgets,removals,upload,drop,contact,submit};
}

for (const lang of ['en','hr','it','de','zh','fr','es','pl']) {
  test(lang+' · localized CSV to drawings, quote, retry, receipt and new enquiry',async t=>{
    const {w,$,form,panel,issue,labels,rows,calls,widgets,removals,upload,drop,contact,submit} = open(t,lang);
    contact();
    submit();
    assert.equal(issue.textContent,labels.missing);
    assert.equal(widgets.length,0);
    await upload('RT-A,3,"'+labels.cover+'","Ø 90,5 mm"\r\nRT-B,2,"'+labels.grind+'",\r\n');
    assert.equal(issue.textContent,'');
    assert.equal(rows().length,2);
    assert.equal(rows()[0].inputs.note.value,'Ø 90,5 mm');
    assert.equal(rows()[1].inputs.service.value,labels.grind);
    assert.ok($('#et-tally').textContent.endsWith(' 5'));
    const files = [new w.File(['x'],'A.pdf'),new w.File(['yz'],'B.step')];
    drop(...files);
    const [a,b] = rows().map(row=>row.inputs.file);
    assert.equal(a.options.length,3);
    a.value = 'B.step';
    b.value = 'A.pdf';
    drop(new w.File(['more'],'A.pdf'));
    submit();
    assert.equal(issue.textContent,labels.duplicate);
    assert.equal(widgets.length,0);
    $('.rt-files li:last-child button').click();
    assert.equal(a.value,'B.step');
    assert.equal(b.value,'A.pdf');
    $('#q-message').value = 'Extra details';
    assert.equal(calls.length,0);
    submit();
    assert.equal(panel.disabled,true);
    submit();
    await flush();
    assert.equal(calls.length,1);
    assert.equal(removals.length,1);
    const {url,body,method,headers,credentials,referrerPolicy} = calls[0];
    assert.equal(method,'POST');
    assert.equal(credentials,'omit');
    assert.equal(referrerPolicy,'no-referrer');
    assert.equal(headers['X-Turnstile-Token'],'local-test-1');
    assert.equal(widgets[0].id,'#q-turnstile');
    assert.equal(widgets[0].options.language,lang==='zh'?'zh-cn':lang);
    assert.equal(widgets[0].options.action,'quote');
    assert.equal(url.pathname,'/quote');
    const locale = ['zh','fr','es','pl'].includes(lang) ? lang : null;
    assert.equal(url.searchParams.get('locale'),locale);
    assert.equal(body.get('lang'),locale?'en':lang);
    assert.equal(body.get('email'),'ana@example.com');
    assert.deepEqual(Array.from(body.getAll('attachment'),f=>f.name),['A.pdf','B.step']);
    const message = body.get('message'), parts = message.split('\n');
    assert.ok(parts[1].includes(labels.ref+' RT-A') && parts[1].includes(labels.file+' B.step'));
    assert.ok(parts[2].includes(labels.ref+' RT-B') && parts[2].includes(labels.file+' A.pdf'));
    assert.ok(message.includes('Ø 90,5 mm') && message.includes(labels.total+' 5') && message.endsWith('Extra details'));
    assert.ok(!form.hidden && !panel.disabled && !$('#q-error').hidden);
    assert.equal($('#q-error strong').textContent,JSON.parse(form.dataset.messages).delivery);
    assert.equal(rows().length,2);
    assert.equal(w.localStorage.length+w.sessionStorage.length,0);
    submit();
    await flush();
    assert.equal(calls.length,2);
    assert.ok(body.get('requestId'));
    assert.equal(calls[1].body.get('requestId'),body.get('requestId'));
    assert.equal(calls[1].body.get('message'),message);
    assert.equal(calls[1].headers['X-Turnstile-Token'],'local-test-2');
    assert.ok(form.hidden && panel.hidden && !$('#sent').hidden && !$('#q-confirmed').hidden);
    assert.equal($('#q-reference strong').textContent,'RT-TEST00000001');
    $('#q-another').click();
    assert.ok(!form.hidden && !panel.hidden && $('#sent').hidden);
    assert.equal(rows().length,1);
    assert.equal(rows()[0].inputs.ref.value,'');
    assert.equal(rows()[0].inputs.file.disabled,true);
    assert.equal($('.rt-files').children.length,0);
    contact();
    await upload('RT-C,1,Regrind,','Roller ID,Quantity,Service,Dimensions / notes\n');
    submit();
    await flush();
    assert.equal(calls.length,3);
    assert.notEqual(calls[2].body.get('requestId'),body.get('requestId'));
    assert.equal(calls[2].body.get('attachment'),null);
    assert.ok(!calls[2].body.get('message').includes('RT-A'));
    assert.ok(form.hidden && panel.hidden && !$('#sent').hidden && !$('#q-pending').hidden && $('#q-confirmed').hidden);
  });
}

test('Line and message limits, atomic import and local file validation',async t=>{
  const {w,$,issue,labels,rows,calls,widgets,upload,drop,contact,submit} = open(t);
  contact();
  await upload('Z,1,Grind,');
  for (const bad of ['A,2,Grind,\nB,0,Grind,','A,3,Grind,=A1','A,10000,Grind,','A,1.1,Grind,','A,4,,','A,1,Grind,'+'x'.repeat(241)]) {
    await upload(bad);
    assert.equal(issue.textContent,labels.failed);
    assert.equal(rows().length,1);
    assert.equal(rows()[0].inputs.ref.value,'Z');
  }
  await upload('A,1,Finish,','Invalid,heading\n');
  assert.equal(issue.textContent,labels.failed);
  await upload('A,1,Finish,\n'.repeat(20));
  assert.equal(issue.textContent,labels.failed);
  assert.equal(rows().length,1);
  await upload('A,1,Finish,\n'.repeat(18));
  $('#et-add').click();
  assert.equal(rows().length,20);
  assert.equal($('#et-add').disabled,true);
  rows()[19].querySelector('button').click();
  assert.equal($('#et-add').disabled,false);
  $('#q-message').value = 'x'.repeat(10000);
  submit();
  assert.equal(issue.textContent,labels.length);
  $('#q-message').value = '';
  for (const file of [new w.File([],'empty.pdf'),new w.File(['x'],'invalid.exe')]) {
    drop(file);
    submit();
    assert.equal($('#rt-files').validity.valid,false);
    $('.rt-files button').click();
  }
  drop(new w.File([new Uint8Array(10*MiB)],'drawing.pdf'));
  assert.equal($('#rt-files').validity.valid,true);
  rows()[0].inputs.file.value='drawing.pdf';
  drop(new w.File(['x'],'extra.pdf'));
  assert.equal($('#rt-files').validity.valid,false);
  submit();
  $('.rt-files button').click();
  assert.equal(rows()[0].inputs.file.value,'');
  assert.equal($('#rt-files').validity.valid,true);
  drop(...Array.from({length:19},(_,i)=>new w.File(['x'],i+'.pdf')));
  assert.equal($('#rt-files').validity.valid,true);
  drop(new w.File(['x'],'overflow.pdf'));
  submit();
  assert.equal($('#rt-files').validity.valid,false);
  await flush();
  assert.equal(widgets.length+calls.length,0);
});
