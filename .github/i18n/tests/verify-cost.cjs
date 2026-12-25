// Offline tests against a build at RT_ROOT, including the shared print action.
'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {join} = require('node:path');
const {JSDOM,VirtualConsole} = require('jsdom');
const read = p => readFileSync(join(process.env.RT_ROOT || process.cwd(), p), 'utf8');

for(const lang of ['en','hr','it','de','zh','fr','es','pl']) {
  test(lang+' · annualisation, downtime, validation and local print',t=>{
    const path = (lang==='en'?'':lang+'/')+'tools/roller-downtime.html';
    const vc = new VirtualConsole(), errors=[];
    vc.on('jsdomError',e=>{if(!e.message.includes('Could not parse CSS stylesheet'))errors.push(e.message)});
    const w=new JSDOM(read(path), {runScripts:'outside-only',virtualConsole:vc,url:'https://rollertechnic.hr/'+path}).window;
    t.after(()=>{w.close();assert.deepEqual(errors,[])});
    let printed = '';
    const $ = sel=>w.document.querySelector(sel);
    const by = id=>$('#rtc-'+id);
    const locale = w.document.documentElement.lang;
    const hours = n=>new Intl.NumberFormat(locale,
      {style:'unit',unit:'hour',maximumFractionDigits:2}).format(n);
    const count = n=>new Intl.NumberFormat(locale,{maximumFractionDigits:2}).format(n);
    const set=(id,v)=>{
      by(id).value=v;
      by(id).dispatchEvent(new w.Event('input',{bubbles:true}));
    };
    w.print=()=>{printed=$('.et-print pre').textContent};
    w.fetch=()=>{throw Error('Unexpected fetch')};
    for (const file of ['js/tools.js','js/downtime.js']) w.eval(read(file));
    assert.equal(w.document.querySelectorAll('#rt-downtime [data-rt-actions] button').length,1);
    assert.ok(!by('demo').hidden);
    assert.deepEqual([...w.document.querySelectorAll('#rt-downtime input,#rt-downtime select')].map(x=>x.id),
      ['rtc-lifeA','rtc-pauseA','rtc-lifeB','rtc-pauseB','rtc-days','rtc-positions']);
    assert.equal(by('changesA').textContent,count(15));
    assert.equal(by('changesB').textContent,count(10));
    assert.equal(by('yearA').textContent,hours(15));
    assert.equal(by('yearB').textContent,hours(10));
    assert.equal(by('diff').textContent,hours(5));
    assert.equal(by('barB').style.width,'66.667%');
    assert.ok(by('winner').textContent.endsWith('B'));
    set('days','200');set('positions','3');
    set('pauseA','0,5');set('pauseB','1.25');
    assert.equal(by('yearA').textContent,hours(15));
    assert.equal(by('yearB').textContent,hours(25));
    assert.equal(by('diff').textContent,hours(10));
    assert.ok(by('winner').textContent.endsWith('A'));
    assert.ok(by('demo').hidden);
    set('lifeA','7');
    assert.equal(by('changesA').textContent,count(85.71));
    assert.equal(by('yearA').textContent,hours(42.86));
    assert.equal(by('diff').textContent,hours(17.86));
    $('#rt-downtime [data-rt-actions] button').click();
    assert.ok(printed.includes(hours(17.86)));
    assert.doesNotMatch(printed,/undefined|EUR|CNY|GBP|USD|€|£|¥/);
    assert.equal(w.sessionStorage.length,0);
    for(const [id,raw] of [['days','367'],['lifeB',''],['positions','1.4'],['pauseB','-1'],['lifeA','0'],['pauseA','1e5'],['pauseA','1.234']]) {
      set(id,raw);
      assert.equal(by(id).getAttribute('aria-invalid'),'true');
      assert.ok(by('results').hidden);
      assert.ok($('#rt-downtime [data-rt-actions]').hidden);
      by('reset').click();
      assert.ok(!by('results').hidden);
      assert.ok(!by('demo').hidden);
      assert.equal(by('diff').textContent,hours(5));
    }
    set('pauseA',0);set('pauseB',0);
    assert.equal(by('winner').textContent,$('#rt-downtime').dataset.equal);
    assert.equal(by('barA').style.width,'0%');
    assert.equal(by('diff').textContent,hours(0));
  });
}
