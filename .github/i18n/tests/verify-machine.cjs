// Run offline against generated pages with RT_ROOT pointing to the site root.
'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {join} = require('node:path');
const {JSDOM,VirtualConsole} = require('jsdom');
const read = p => readFileSync(join(process.env.RT_ROOT || process.cwd(), p), 'utf8');

for (const lang of ['en','hr','it','de','zh','fr','es','pl']) {
  test(lang+' · five machines, roller controls, handoff and reduced motion',t=>{
    const prefix = lang==='en' ? '' : lang+'/';
    const page = prefix+'tools/machine-explorer.html';
    const vc = new VirtualConsole(), errors=[];
    vc.on('jsdomError', e=>{if(!e.message.includes('Could not parse CSS stylesheet')) errors.push(e.message);});
    const w = new JSDOM(read(page),{url:'https://rollertechnic.hr/'+page,runScripts:'outside-only',virtualConsole:vc}).window;
    t.after(()=>{w.close();assert.deepEqual(errors,[]);});
    let summary,changed;
    w.rtTools = {attach:(root,cb)=>{summary=cb;}};
    w.matchMedia = q=>({matches:q.includes('reduce'),addEventListener:(ev,fn)=>{changed=fn;}});
    w.eval(read('js/machine.js'));
    const root = w.document.querySelector('#rt-machine');
    const lines = [...root.querySelectorAll('[data-rm-line]')];
    assert.equal(lines.length,5);
    const toggle = root.querySelector('.rm-motion');
    assert.equal(toggle.textContent,toggle.dataset.rmPlay);
    assert.equal(root.classList.contains('rm-running'),false);
    toggle.click();
    assert.equal(toggle.textContent,toggle.dataset.rmPause);
    assert.equal(root.classList.contains('rm-running'),true);
    changed({matches:true});
    assert.equal(root.classList.contains('rm-running'),false);
    const summaries = new Set();
    lines.forEach((line,i)=>{
      line.click();
      const shown = root.querySelectorAll('.rm-page:not([hidden])');
      assert.equal(shown.length,1);
      const section = shown[0];
      assert.equal(section.querySelector('h2').textContent,line.textContent);
      assert.equal(section.querySelector('svg').getAttribute('viewBox'),'0 0 620 356');
      assert.equal(section.querySelector('.rm-pin[aria-pressed=true]').dataset.rmPin,section.dataset.rmStart);
      assert.ok(section.querySelector('a').pathname.startsWith('/'+prefix+'services/'));
      assert.ok(section.querySelectorAll('.rm-spin').length>=4);
      assert.ok(section.querySelectorAll('.rm-flow').length>=2);
      const pins = [...section.querySelectorAll('.rm-pin')];
      assert.equal(pins.length,[4,4,3,5,4][i]);
      for(const pin of pins){
        pin.click();
        const selected = section.querySelectorAll('[data-rm-role]:not([hidden])');
        assert.equal(selected.length,1);
        assert.equal(pin.dataset.rmPin,selected[0].dataset.rmRole);
        assert.equal(section.querySelector('.rm-option[aria-pressed=true]').dataset.rmPin,pin.dataset.rmPin);
        assert.equal(section.querySelector('.rm-current').dataset.rmRing,pin.dataset.rmPin);
        const msg = summary();
        assert.ok(msg.includes(line.textContent));
        assert.ok(msg.includes(selected[0].querySelector('h3').textContent));
        assert.ok(msg.includes(selected[0].querySelector('p:last-child').textContent));
        assert.ok(!msg.includes('undefined'));
        summaries.add(msg);
      }
      section.querySelector('.rm-option').click();
      assert.equal(pins[0].getAttribute('aria-pressed'),'true');
    });
    assert.equal(summaries.size,20);
    lines[0].click();
    assert.equal(root.querySelector('.rm-page [data-rm-role="1"]').hidden,false);
  });
}
