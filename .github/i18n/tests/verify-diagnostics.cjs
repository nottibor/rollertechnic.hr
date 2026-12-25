// Run offline against generated pages with RT_ROOT pointing to the site root.
'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {join} = require('node:path');
const {JSDOM,VirtualConsole} = require('jsdom');
const read = p => readFileSync(join(process.env.RT_ROOT || process.cwd(), p), 'utf8');
function open(t,lang,name) {
  const path = (lang==='en'?'':lang+'/')+'tools/'+name+'.html';
  const vc = new VirtualConsole(), errors=[];
  vc.on('jsdomError', e=>{if(!e.message.includes('Could not parse CSS stylesheet'))errors.push(e.message)});
  const w = new JSDOM(read(path),{runScripts:'outside-only',virtualConsole:vc,url:'https://rollertechnic.hr/'+path}).window;
  t.after(()=>{w.close();assert.deepEqual(errors,[])});
  let summary;
  w.rtTools = {attach:(root,cb)=>{summary=cb}};
  w.eval(read('js/diagnostics.js'));
  const $ = sel=>w.document.querySelector(sel);
  const change = (id,value) => {
    const f = $('#dg-'+id);
    if (f.type==='checkbox') f.checked=value;
    else f.value=value;
    for (const ev of ['input','change']) f.dispatchEvent(new w.Event(ev,{bubbles:true}));
  };
  assert.ok(summary());
  return {w,$,change,summary};
}

for(const lang of ['en','hr','it','de','zh','fr','es','pl']) {
  test(lang+' · repeat pitch, rotation, unit conversion and inspection',t=>{
    const {w,$,change,summary}=open(t,lang,'roller-defects');
    const diameter = ()=>parseFloat($('#dg-diameter').textContent.slice(2).replace(',','.'));
    assert.ok(Math.abs(diameter()-200)<.001);
    change('pitch','314,159265');
    change('count','2');
    assert.equal(diameter(),200);
    assert.equal(w.document.querySelectorAll('#dg-marks circle').length,2);
    assert.ok(w.document.querySelectorAll('#dg-repeat circle').length>1);
    change('known-A','205');
    assert.equal($('#dg-gap-A').textContent,'5');
    assert.ok(summary().includes('A 205 mm'));
    change('units','in');
    assert.ok(Math.abs(diameter()-200/25.4)<.0001);
    change('units','mm');
    assert.equal(diameter(),200);
    assert.equal($('#dg-known-A').value,'205');
    for(const raw of ['-3','1.2.3','0','Infinity','<script>','']) {
      change('pitch',raw);
      assert.equal(summary(),'');
      assert.ok($('[data-rt-actions]').hidden);
    }
    change('pitch','200');
    change('known-B','bad');
    assert.equal(summary(),'');
    change('known-B','');
    assert.ok(summary());
    change('none',true);
    assert.ok($('#dg-estimate').hidden);
    assert.equal(summary(),'');
    const check=$('#dg-signs input');
    check.click();
    assert.ok(summary().includes(check.value));
    assert.equal(w.document.querySelectorAll('.dg-advice:not([hidden])').length,1);
    change('none',false);
    assert.ok(summary().includes('200 mm'));
  });

  test(lang+' · material shortlist and conflicting requirements', t=>{
    const {$,change,summary,w}=open(t,lang,'material-selector');
    const family = ()=>$('.dg-first')?.dataset.family || '';
    assert.equal(family(),'PU');
    change('medium','oil');
    assert.equal(family(),'');
    change('priority','general');
    assert.equal(family(),'NBR');
    change('clean','water');
    assert.equal(family(),'');
    change('medium','water');
    assert.equal(family(),'EPDM');
    change('thermal','hot');
    assert.equal(family(),'');
    change('medium','dry');
    change('clean','dry');
    assert.equal(family(),'VMQ');
    change('load','heavy');
    assert.equal(family(),'');
    change('load','steady');
    change('clean','mixed');
    assert.equal(family(),'');
    change('clean','unknown');
    assert.equal(family(),'');
    const notes=$('.dg-notes input');
    notes.value='<b id="rt-test">TEST</b>';
    notes.dispatchEvent(new w.Event('input',{bubbles:true}));
    assert.ok(summary().includes(notes.value));
    assert.equal($('#rt-test'),null);
    assert.ok(!summary().includes('undefined'));
  });
}
