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
    const path = (lang==='en'?'':lang+'/')+'tools/lifetime-cost.html';
    const vc = new VirtualConsole(), errors=[];
    vc.on('jsdomError',e=>{if(!e.message.includes('Could not parse CSS stylesheet'))errors.push(e.message)});
    const w=new JSDOM(read(path), {runScripts:'outside-only',virtualConsole:vc,url:'https://rollertechnic.hr/'+path}).window;
    t.after(()=>{w.close();assert.deepEqual(errors,[])});
    let printed = '';
    const $ = sel=>w.document.querySelector(sel);
    const by = id=>$('#rtc-'+id);
    const money = (n,c='EUR')=>new Intl.NumberFormat(w.document.documentElement.lang,
      {style:'currency',currency:c,minimumFractionDigits:2,maximumFractionDigits:2}).format(n);
    const set=(id,v)=>{
      by(id).value=v;
      by(id).dispatchEvent(new w.Event('input',{bubbles:true}));
    };
    w.print=()=>{printed=$('.et-print pre').textContent};
    w.fetch=()=>{throw Error('Unexpected fetch')};
    for (const file of ['js/tools.js','js/cost.js']) w.eval(read(file));
    assert.equal(w.document.querySelectorAll('#rt-cost [data-rt-actions] button').length,1);
    assert.ok(!by('demo').hidden);
    assert.equal(by('dayA').textContent,money(26.67));
    assert.equal(by('yearA').textContent,money(9733.33));
    assert.equal(by('yearB').textContent,money(7300));
    assert.equal(by('diff').textContent,money(2433.33));
    assert.equal(by('barB').style.width,'75%');
    assert.ok(by('winner').textContent.endsWith('B'));
    set('days','200');set('positions','3');set('loss','20');
    set('pauseA','0,5');set('pauseB','12.5');
    assert.equal(by('yearA').textContent,money(16400));
    assert.equal(by('yearB').textContent,money(17000));
    assert.equal(by('diff').textContent,money(600));
    assert.ok(by('winner').textContent.endsWith('A'));
    assert.ok(by('demo').hidden);
    set('currency','USD');
    assert.equal(by('diff').textContent,money(600,'USD'));
    $('#rt-cost [data-rt-actions] button').click();
    assert.ok(printed.includes(money(600,'USD')));
    assert.ok(!printed.includes('undefined'));
    assert.equal(w.sessionStorage.length,0);
    for(const [id,raw] of [['days','367'],['priceB',''],['positions','1.4'],['loss','-1'],['lifeA','0'],['pauseA','1e5'],['priceA','1.234']]) {
      set(id,raw);
      assert.equal(by(id).getAttribute('aria-invalid'),'true');
      assert.ok(by('results').hidden);
      assert.ok($('#rt-cost [data-rt-actions]').hidden);
      by('reset').click();
      assert.ok(!by('results').hidden);
      assert.ok(!by('demo').hidden);
      assert.equal(by('diff').textContent,money(2433.33));
    }
    set('priceA',0);set('priceB',0);
    assert.equal(by('winner').textContent,$('#rt-cost').dataset.equal);
    assert.equal(by('barA').style.width,'0%');
    assert.equal(by('diff').textContent,money(0));
  });
}
