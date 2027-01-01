// Offline integration checks for the generated Roller Technic static site.
// Use Node 24 with jsdom 26. Run node --test .github/i18n/tests/verify-site.cjs from a generated site (or set RT_ROOT=/path/to/generated/site).
'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const {JSDOM,VirtualConsole}=require('jsdom');
const dir=process.env.RT_ROOT || process.argv[2] || process.cwd();
const read=p=>readFileSync(join(dir,p),'utf8');
const host='https://rollertechnic.hr';
const zh='zh-Hans';
const locales=Object.fromEntries(Array.from(new JSDOM(read('index.html')).window.document.querySelectorAll('link[hreflang]:not([hreflang="x-default"])'),l=>[l.hreflang,new URL(l.href).pathname]));
const chinese=/\p{Script=Han}/u;
const flush=()=>new Promise(r=>setImmediate(r));
function page(t,path,langs=['zh-CN','en'],query='') {
  const errors=[];
  const console=new VirtualConsole();
  console.on('jsdomError',e=>{if(!e.message.includes('Could not parse CSS stylesheet'))errors.push(e.detail || e)});
  // Outside-only execution means no network loads or third-party scripts.
  const dom=new JSDOM(read(path.endsWith('/')?path+'index.html':path),{
    url:host+path+query,runScripts:'outside-only',virtualConsole:console
  });
  const w=dom.window, d=w.document, $=s=>d.querySelector(s);
  t.after(()=>{w.close();assert.deepEqual(errors,[])});
  const media=new Map();
  w.matchMedia=q=>{
    if(!media.has(q))media.set(q,Object.assign(new w.EventTarget(),{media:q,matches:false}));
    return media.get(q);
  };
  const toggle=(q,v)=>{const mq=w.matchMedia(q);mq.matches=v;mq.dispatchEvent(new w.Event('change'))};
  const lang=xs=>{
    Object.defineProperty(w.navigator,'languages',{value:xs, configurable:true});
    Object.defineProperty(w.navigator,'language',{value:xs[0]||'en',configurable:true});
  };
  lang(langs);
  const navigations=[];
  const loc=Object.assign(new URL(w.location.href),{
    replace:s=>navigations.push(new URL(s,w.location.href).href),
    assign:s=>navigations.push(new URL(s,w.location.href).href)
  });
  const exec=src=>w.Function('location',src)(loc);
  const early=()=>exec([...d.head.querySelectorAll('script:not([src])')].find(x=>x.textContent.includes('rt-lang')&&x.textContent.includes('rt-theme')).textContent);
  const run=file=>{
    const tag=$('script[src*="/js/'+file+'.js"]');
    assert.ok(tag,'page must include '+file);
    exec(read(new URL(tag.src).pathname));
  };
  return {w,d,$,toggle,lang,navigations,early,run,loc};
}

test('first visit stays on the requested URL and only saved explicit choices redirect',t=>{
  const {w,lang,navigations,early,loc,d,toggle}=page(t,'/',[],'?src=example#gallery');
  const redir=(xs,target)=>{
    navigations.length=0;lang(xs);early();
    assert.deepEqual(navigations,target?[host+target+'?src=example#gallery']:[],xs.join(', '));
  };
  for(const tag of ['zh','zh-CN','zh-Hans','zh-Hans-CN','zh-SG','zh-TW','zh-Hant-HK','cmn','cmn-Hans-CN'])redir([tag,'en'],null);
  redir(['fr-FR','zh-CN','en'],null);
  redir(['de-DE','zh-CN'],null);
  redir(['en-US','zh-CN'],null);
  redir(['ja-JP'],null);
  w.localStorage.setItem('rt-lang','it');redir(['zh-CN'],'/it/');
  w.localStorage.setItem('rt-lang','zh');redir(['en'],'/zh/');
  loc.search='?lang=en';redir(['zh-CN'],null);
  loc.pathname='/hr/';loc.search='';redir(['zh-CN'],null);
  w.localStorage.clear();
  toggle('(prefers-color-scheme: dark)',true);early();assert.ok(d.documentElement.hasAttribute('data-night'));
  w.localStorage.setItem('rt-theme','light');early();assert.ok(!d.documentElement.hasAttribute('data-night'));
});

test('Serbian browser preferences suggest Cyrillic and saved choices redirect',t=>{
  const {w,$,run,early,navigations}=page(t,'/',['sr-Cyrl-RS']);
  early();run('preferences');
  assert.equal(navigations.length,0);
  assert.equal($('.rt-suggestion a').href,host+'/sr/');
  w.localStorage.setItem('rt-lang','sr-Cyrl');
  early();
  assert.equal(navigations.at(-1),host+'/sr/');
});
test('A first visit offers a language without moving or hiding the page',t=>{
  const {w,$,run,early,navigations}=page(t,'/',['zh-Hans-CN'],'?src=web#industries');
  early();run('preferences');
  assert.equal(navigations.length,0);
  assert.equal($('.rt-suggestion a').href,host+'/zh/?src=web#industries');
  $('.rt-suggestion button').click();
  w.dispatchEvent(new w.Event('pageshow'));
  assert.equal($('.rt-suggestion'),null);
  assert.equal(w.localStorage.getItem('rt-lang'),null);
});

for(const [code,prefix] of Object.entries(locales))test(code+' language selector, browser preference, alternate URLs and mobile themes',async t=>{
  const url=prefix+'contact-and-quote.html',query='?ref=test#q-title';
  const {d,w,$,early,run,toggle,lang,navigations}=page(t,url,['cmn-Hans-CN','en'],query);
  early();assert.equal(navigations.length,0);
  assert.equal(d.documentElement.lang,code);
  assert.equal($('link[rel=canonical]').href,host+url);
  assert.equal(d.querySelectorAll('head link[hreflang]').length,Object.keys(locales).length+1);
  const langPanel=$('.rt-language-options'),prefs=$('.rt-prefs'),auto=$('.rt-auto');
  assert.equal(langPanel.querySelectorAll('a[hreflang]').length,Object.keys(locales).length);
  run('preferences');
  assert.ok(!auto.hidden);
  assert.equal(auto.getAttribute('aria-pressed'),String(code===zh));
  const flags={en:'🇬🇧',hr:'🇭🇷',it:'🇮🇹',de:'🇩🇪',[zh]:'🇨🇳',fr:'🇫🇷',es:'🇪🇸',pl:'🇵🇱','sr-Cyrl':'🇷🇸'};
  assert.equal($('.rt-languages summary .rt-flag[aria-hidden=true]').textContent,flags[code]);
  assert.ok(auto.querySelector('svg.pref-language') && !auto.querySelector('.rt-flag'));
  for(const [langCode,base] of Object.entries(locales)){
    const link=langPanel.querySelector('a[hreflang="'+langCode+'"]');
    const expected=host+base+'contact-and-quote.html';
    assert.equal($('link[hreflang="'+langCode+'"]').href,expected);
    assert.equal(link.href,expected+query);
    assert.equal(link.getAttribute('aria-current'),String(langCode===code));
    assert.equal(link.querySelector('.rt-flag[aria-hidden=true]').textContent,flags[langCode]);
    assert.equal(link.querySelector('.rt-language-name').textContent,link.getAttribute('aria-label'));
  }
  const china=langPanel.querySelector('a[hreflang="zh-Hans"]');
  assert.match(china.textContent,chinese);
  const ld=$('.rt-languages'),td=$('.rt-theme');
  ld.querySelector('summary').click();assert.ok(ld.open);
  td.querySelector('summary').click();assert.ok(td.open&&!ld.open);
  td.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Escape',bubbles:true}));
  assert.ok(!td.open);
  const login=$('body > a.rr-login-float');
  const full={'sr-Cyrl':'Пријава за клијенте',en:'Client login',hr:'Prijava za kupce',it:'Accesso clienti',de:'Kundenlogin',[zh]:'客户登录',fr:'Connexion clients',es:'Acceso para clientes',pl:'Logowanie klientów'};
  assert.equal(login.textContent.trim(),full[code]);
  assert.equal(login.getAttribute('aria-label'),full[code]);
  assert.equal($('.nav-menu-list > a.rr-login').textContent.trim(),full[code]);
  assert.equal(login.href,'https://my.rollertechnic.hr/');
  assert.equal($('.rr-footer-contact a[href^="mailto:"]').href,'mailto:info@rollertechnic.hr');
  assert.equal($('.rr-footer-contact a[href^="tel:"]').href,'tel:+385993097267');
  assert.equal($('.email-button,.phone-button'),null);
  const hamburger=$('.w-nav-button');
  const quoteButton=$('.nav-button-wrapper-4 .nav-button-group-3 a');
  toggle('(max-width: 991px)',true);
  hamburger.setAttribute('aria-controls','test-overlay');
  await flush();
  assert.equal($('.nav-menu-list > :first-child.nav-button-group-3 a'),quoteButton);
  assert.equal($('.nav-button-wrapper-4 .nav-button-group-3'),null);
  const mobileLogin=$('.nav-menu-list > a.rr-login');
  assert.equal(mobileLogin.href,login.href);
  assert.equal(mobileLogin.textContent.trim(),full[code]);
  assert.equal(mobileLogin.getAttribute('aria-label'),full[code]);
  assert.equal($('body > a.rr-login-float'),login);
  assert.equal($('.nav-menu-list .rt-mobile-prefs .rt-language-options'),langPanel);
  assert.equal(d.querySelectorAll('.rt-mobile-prefs a[hreflang]').length,Object.keys(locales).length);
  assert.ok(prefs.hidden);
  assert.equal(d.querySelectorAll('.rt-mobile-prefs .rt-flag + .rt-language-name').length,Object.keys(flags).length);
  china.addEventListener('click',e=>e.preventDefault());
  china.click();
  const memory=w.localStorage.getItem('rt-lang');assert.match(memory,/^zh(?:-Hans)?$/);
  assert.equal(auto.getAttribute('aria-pressed'),'false');
  if(code===zh)assert.ok(china.hasAttribute('data-selected'));
  const dark=$('.rt-mobile-prefs [data-mode=dark]');
  dark.click();
  assert.equal(w.localStorage.getItem('rt-theme'),'dark');
  assert.equal(dark.getAttribute('aria-pressed'),'true');
  assert.ok(d.documentElement.hasAttribute('data-night'));
  $('.rt-mobile-prefs [data-mode=system]').click();
  assert.equal(w.localStorage.getItem('rt-theme'),null);
  assert.ok(!d.documentElement.hasAttribute('data-night'));
  toggle('(prefers-color-scheme: dark)',true);assert.ok(d.documentElement.hasAttribute('data-night'));
  toggle('(max-width: 991px)',false);
  assert.equal($('body > a.rr-login-float'),login);
  assert.equal(d.querySelectorAll('.nav-menu-list > a.rr-login').length,1);
  assert.equal($('.nav-button-wrapper-4 .nav-button-group-3 a'),quoteButton);
  assert.equal($('.nav-menu-list .nav-button-group-3'),null);
  assert.ok(!prefs.hidden&&!$('.rt-mobile-prefs'));assert.equal($('.rt-prefs .rt-language-options'),langPanel);
  auto.click();
  assert.equal(w.localStorage.getItem('rt-lang'),null);
  assert.equal(navigations.at(-1),host+'/zh/contact-and-quote.html'+query);
  lang(['en-GB']);w.dispatchEvent(new w.Event('languagechange'));
  assert.equal(auto.getAttribute('aria-pressed'),String(code==='en'));
});

test('Chinese homepage keeps the explicit English override, query string and section',t=>{
  const {d,$,run}=page(t,'/zh/',['zh-CN'],'?src=web#industries');
  run('preferences');
  const en=$('.rt-languages a[hreflang=en]');
  assert.equal(en.pathname,'/');assert.equal(en.hash,'#industries');
  assert.equal(new URL(en.href).searchParams.get('lang'),'en');
  assert.equal(new URL(en.href).searchParams.get('src'),'web');
  const titles=[...d.querySelectorAll('.rt-headline-line')].map(h=>h.textContent.replace(/\s/g,''));
  assert.equal(titles.length,2);for(const line of titles)assert.match(line,chinese);
  assert.ok($('.rt-headline-line .rt-mark svg,.rt-headline-line .rt-accent svg'));
});

for(const [code,prefix] of Object.entries(locales))test(code+' offline quote, validation, retry, success receipt and confirmation delay',async t=>{
  const {d,w,$,run}=page(t,prefix+'contact-and-quote.html');
  const form=$('#rt-enquiry'),send=$('#rt-enquiry button[type=submit]'),receipt=$('#sent');
  assert.ok(form.hidden&&!$('#q-fallback').hidden&&receipt.hidden);
  const calls=[], widgets=[],removed=[], receipts=[];
  d.addEventListener('rt:quote-sent', e=>receipts.push(e.detail));
  w.turnstile={
    render:(s,opt)=>{widgets.push(opt);return 'widget-'+widgets.length},
    execute:()=>widgets.at(-1).callback('local-token'),
    remove:id=>removed.push(id)
  };
  w.fetch=async (url,options)=>{
    calls.push({url:new URL(url),...options});
    const n=calls.length;
    return {ok:n!==1,json:async()=>n===1?{ok:false,error:'delivery'}:
      {ok:true,reference:'RT-123456ABCDEF',confirmation:n===2}};
  };
  run('quotes');
  assert.ok(!form.hidden&&$('#q-fallback').hidden&&!send.disabled);
  const submit=()=>form.dispatchEvent(new w.Event('submit',{bubbles:true,cancelable:true}));
  submit();await flush();assert.equal(widgets.length,0);
  if(code===zh){
    for(const node of d.querySelectorAll('#rt-enquiry label,.rt-receipt h2,#q-confirmed,#q-pending,#q-another,#q-reference,#q-title,#q-fallback p,.rt-notice'))assert.match(node.textContent,chinese);
    assert.match($('#q-first').validationMessage,chinese);
    assert.match($('#q-message').placeholder,chinese);
    assert.equal($('.rt-notice a').pathname,'/zh/privacy-and-terms/privacy-policy.html');
    for(const message of Object.values(JSON.parse(form.dataset.messages)))assert.match(message,chinese);
  }
  const vals={first:'小明',last:'王',email:'test@example.com',company:'测试公司',message:'请提供 2 支印刷胶辊的报价。'};
  const populate=()=>{for(const [name,value] of Object.entries(vals)){
    const input=$('#q-'+name);input.value=value;input.dispatchEvent(new w.Event('input',{bubbles:true}));
  }};
  populate();
  const drop=file=>{
    const ev=new w.Event('drop',{bubbles:true,cancelable:true});
    Object.defineProperty(ev,'dataTransfer',{value:{files:[file]}});$('.rt-drop').dispatchEvent(ev);
  };
  if(code===zh){
    drop(new w.File(['test'],'图纸.exe'));submit();await flush();assert.equal(widgets.length,0);
    assert.match($('.rt-file-error').textContent,chinese);$('.rt-files button').click();
  }
  const attachment=new w.File(['abc'],'图纸.pdf',{type:'application/pdf'});
  drop(attachment);submit();submit();await flush();
  assert.equal(calls.length,1);assert.equal(widgets.length,1);assert.equal(removed.length,1);
  const call=calls[0],body=call.body;
  assert.equal(call.method,'POST');assert.equal(call.headers['X-Turnstile-Token'],'local-token');
  assert.equal(call.url.pathname,'/quote');assert.equal(call.url.protocol,'https:');
  assert.equal(widgets[0].action,'quote');assert.equal(widgets[0].language.toLowerCase(),code===zh?'zh-cn':code==='sr-Cyrl'?'sr':code);
  assert.equal(body.get('lang'),[zh,'fr','es','pl','sr-Cyrl'].includes(code)?'en':code);
  if(code===zh)assert.equal(call.url.searchParams.get('locale'),'zh');
  else if(code==='sr-Cyrl')assert.equal(call.url.searchParams.get('locale'),'sr');
  else if(['fr','es','pl'].includes(code))assert.equal(call.url.searchParams.get('locale'),code);
  else assert.equal(call.url.searchParams.get('locale'),null);
  for(const [name,value] of Object.entries(vals))assert.equal(body.get(name),value);
  assert.equal(body.get('attachment').name,attachment.name);
  assert.equal(body.get('attachment').size,attachment.size);
  assert.ok(!form.hidden&&!$('#q-error').hidden&&!send.disabled&&receipt.hidden);
  assert.equal($('#q-error strong').textContent,JSON.parse(form.dataset.messages).delivery);
  assert.deepEqual(receipts,[]);
  submit();await flush();
  assert.equal(calls.length,2);assert.ok(body.get('requestId'));assert.equal(calls[1].body.get('requestId'),body.get('requestId'));
  assert.ok(form.hidden&&!receipt.hidden&&!$('#q-confirmed').hidden&&$('#q-pending').hidden);
  assert.equal($('#q-reference strong').textContent,'RT-123456ABCDEF');
  $('#q-another').click();assert.ok(!form.hidden&&receipt.hidden);
  populate();submit();await flush();
  assert.equal(calls.length,3);assert.notEqual(calls[2].body.get('requestId'),body.get('requestId'));
  assert.ok(form.hidden&&!receipt.hidden&&$('#q-confirmed').hidden&&!$('#q-pending').hidden);
  assert.equal(calls[2].body.get('attachment'),null);
  assert.deepEqual(receipts,[undefined,undefined]);
});

test('Footer keeps links and keyboard focus on resize and preserves the active quote when returning to the top',t=>{
  const {w,d,$,run,toggle}=page(t,'/hr/contact-and-quote.html',['hr'],'?ref=test#for-sleeve-coverings');
  const footer=$('.rt-site-footer'), up=$('.rr-to-top');
  const links=[...footer.querySelectorAll('a')];
  assert.ok(up.hidden && !footer.querySelector('details'));
  run('preferences');
  const narrow='(max-width: 700px)';
  toggle(narrow,true);
  assert.equal(footer.querySelectorAll('details:not([open])').length,2);
  const summary=footer.querySelector('summary');
  summary.click();
  const first=footer.querySelector('details[open] a');
  first.focus();
  toggle(narrow,false);
  assert.equal(footer.querySelector('details'),null);
  assert.equal(d.activeElement,first);
  toggle(narrow,true);
  assert.ok(first.closest('details').open);
  assert.deepEqual([...footer.querySelectorAll('a')],links);
  assert.equal(up.title,'Na vrh stranice');
  assert.ok(!up.hidden);
  const original=w.location.href;
  let scroll;
  w.scrollTo=options=>{scroll=options};
  toggle('(prefers-reduced-motion: reduce)',true);
  up.click();
  assert.equal(scroll.top,0);
  assert.equal(scroll.behavior,'instant');
  assert.equal(w.location.href,original);
  assert.equal(d.activeElement,$('.navbar .w-nav-brand'));
});

test('Footer consent controls reopen and withdraw without tracking before opt-in or moving initial focus to the footer',t=>{
  for (const path of ['/','/hr/tools/roller-defects.html','/de/','/it/services/replacement-roller-from-sample.html']) {
    const {w,d,$,run}=page(t,path);
    const events=[];
    w.fetch=async url=>{ events.push(url); return {ok:true}; };
    const trigger=$('.uui-footer04_legal-list button#rt-settings');
    const panel=$('#rt-consent');
    assert.ok(trigger && trigger.textContent.includes('🍪'));
    assert.equal(trigger.querySelector('[aria-hidden=true]').textContent,'🍪');
    assert.ok(trigger.textContent.includes(trigger.getAttribute('aria-label')));
    run('rt-consent');
    assert.equal(panel.hidden,false);
    assert.equal(events.length,0);
    panel.querySelector('[value=no]').click();
    assert.equal(panel.hidden,true);
    assert.notEqual(d.activeElement,trigger);
    assert.equal(events.length,0);
    trigger.click();
    assert.equal(trigger.getAttribute('aria-expanded'),'true');
    assert.equal(panel.contains(d.activeElement),true);
    panel.querySelector('[value=yes]').click();
    assert.equal(events.length,1);
    assert.equal(d.activeElement,trigger);
    trigger.click();
    panel.querySelector('[value=no]').click();
    assert.equal(trigger.getAttribute('aria-expanded'),'false');
    assert.match(d.cookie,/rt_analytics_v1=no/);
    run('rt-consent');
    assert.equal(panel.hidden,true);
    assert.equal(events.length,1);
  }
});

test('Serbian terms match in Cyrillic and Latin across the engineering library',t=>{
  const {w,d,run,$}=page(t,'/sr/engineering/',['sr-RS']);
  run('reference');
  const input=$('.rt-library input');
  function find(query){
    input.value=query;
    input.dispatchEvent(new w.Event('input'));
    return [...d.querySelectorAll('.lib-list > :not([hidden])')].map(n=>n.textContent);
  }
  const results=find('Завршни пречник');
  assert.ok(results.some(text=>text.includes('Завршни пречник')));
  assert.deepEqual(find('završni prečnik'),results);
  assert.deepEqual(find('zavrsni precnik'),results);
  assert.deepEqual(find('ваљци'),find('valjci'));
});

for(const [code,prefix] of Object.entries(locales)) test(code+' carries a service selection to the editable quote form', t=>{
  const source=page(t,prefix+'services/new-cores-service.html');
  const link=source.$('.button-group-3 a[href$="#for-new-cores-service-balancing"]');
  assert.ok(link);
  const heading=link.closest('.layout377_card-small-content').querySelector('h3').textContent.trim();
  assert.equal(link.pathname,prefix+'contact-and-quote.html');
  const {w,$,run}=page(t,link.pathname,[],link.hash);
  w.fetch=async()=>{throw Error('Unexpected network access')};
  run('quotes');
  const product=$('#q-product');
  assert.ok(!product.disabled&&!product.readOnly);
  assert.equal(product.value,heading);
});

for(const [code,prefix] of Object.entries(locales)) test(code+' keeps the knife quote, guide and return link in the same language', t=>{
  const source=page(t,prefix+'services/industrial-knives.html');
  const guide=source.$('.kn-brief p').textContent;
  const title=source.$('h1').textContent.trim();
  for(const selector of ['.kn-actions a','.kn-card#cutting-sleeves .kn-ask']){
    const link=source.$(selector);
    const {w,d,$,run}=page(t,link.pathname,[],link.hash);
    w.fetch=async()=>{throw Error('Unexpected network access')};
    run('eye-form');
    run('quotes');
    assert.equal($('h1').parentElement.querySelector('.cleanup-lead').textContent,guide);
    assert.equal($('#q-product').placeholder,title);
    assert.ok(d.title.includes($('#q-product').value));
    const back=$('.et-batch-link a');
    assert.equal(back.pathname,prefix+'services/industrial-knives.html');
    assert.equal(back.hash,selector.includes('sleeves')?'#cutting-sleeves':'');
    assert.ok($('#rt-files') && $('#q-message') && !$('.rt-glasses-quote'));
  }
});

test('Collapsing the menu retains the exact product, knife or glasses quote destination',t=>{
  for(const [path,suffix] of [
    ['services/rubber-polyurethane-coverings.html','#for-rubber-polyurethane-coverings'],
    ['services/industrial-knives.html','#for-industrial-knives'],
    ['uvex-safety-equipment/uvex.html','?type=glasses']
  ]){
    const {$,toggle,run}=page(t,'/hr/'+path,['hr']);
    const button=$('.nav-button-group-3 a');
    assert.equal(button.href,host+'/hr/contact-and-quote.html'+suffix);
    $('.w-nav-button').setAttribute('aria-controls','test-overlay');
    run('preferences');
    for(const collapsed of [true,false,true,false]){
      toggle('(max-width: 991px)',collapsed);
      const holder=collapsed?'.nav-menu-list':'.nav-button-wrapper-4';
      assert.equal($(holder+' .nav-button-group-3 a'),button);
      assert.equal(button.href,host+'/hr/contact-and-quote.html'+suffix);
    }
  }
});

test('Prescription availability is independent of uvex naming and respects the buyer’s selection',t=>{
  const {w,$,run}=page(t,'/hr/contact-and-quote.html',[],'?type=glasses#for-uvex-sportstyle');
  w.fetch=async()=>{throw Error('Unexpected network access')};
  run('eye-form');run('quotes');
  const model=$('[data-eye=model]');
  const mode=$('[data-eye=prescription]');
  const set=(el,value)=>{
    el.value=value;
    assert.equal(el.value,value);
    el.dispatchEvent(new w.Event('change',{bubbles:true}));
  };
  assert.equal(model.value,'uvex sportstyle');
  assert.equal(mode.value,'rx');
  for(const name of ['pheos cx2','megasonic','suXXeed','ultrasonic planet','super OTG planet']){
    set(model,'uvex '+name);
    assert.equal(mode.value,'rx');
    assert.ok(!$('[data-eye=lens]').parentNode.hidden);
  }
  for(const choice of ['standard','mix','unsure','rx']){
    set(mode,choice);
    for(const name of ['uvex RX cd 5525 · 6109.259','uvex sportstyle']){
      set(model,name);
      assert.equal(mode.value,choice);
      assert.equal($('[data-eye=lens]').parentNode.hidden,choice==='standard');
      assert.equal($('[data-eye=rxCount]').parentNode.hidden,choice!=='mix');
    }
  }
});

test('Eyewear comparison retains separate articles, sizes and quote links across filtered searches',t=>{
  const {w,d,$,run}=page(t,'/hr/uvex-safety-equipment/uvex.html');
  for(const dialog of d.querySelectorAll('.eyewear dialog')){
    dialog.showModal=()=>dialog.setAttribute('open','');
    dialog.close=()=>{dialog.removeAttribute('open');dialog.dispatchEvent(new w.Event('close'))};
  }
  $('video').play=async()=>{};
  $('video').pause=()=>{};
  run('eyewear');
  const count=()=>d.querySelectorAll('.eye-card:not([hidden])').length;
  assert.equal(count(),12);
  $('.eye-more').click();
  assert.equal(count(),34);
  const search=$('.eye-find input');
  const select=value=>{
    search.value=value;
    search.dispatchEvent(new w.Event('input'));
    assert.equal(count(),1);
    $('.eye-item:not([hidden]) .eye-compare-add').click();
  };
  select('6109.209 + 6118.001');
  select('6109.264');
  const check=(left,right)=>{
    const sections=d.querySelectorAll('#eye-compare .eye-detail');
    assert.equal(sections.length,2);
    for(const [i,[article,size]] of [left,right].entries()){
      const panel=sections[i];
      assert.equal(panel.querySelector('.is-selected').dataset.code,article);
      assert.equal(panel.querySelector('.eye-scale text').textContent,size+' mm');
      const links=panel.querySelectorAll('.eye-quote:not([hidden])');
      assert.equal(links.length,1);
      assert.equal(links[0].hash,'#for-uvex-'+article.replace('+','-'));
    }
  };
  $('.eye-compare-open').click();
  check(['6109209+6118001',57],['6109264',57]);
  $('#eye-compare [data-code="6109208"] button').click();
  check(['6109208',55],['6109264',57]);
  $('#eye-compare .eye-back').click();
  $('.eye-compare-open').click();
  check(['6109208',55],['6109264',57]);
  $('#eye-compare .eye-close').click();
  $('.eye-picks button').click();
  assert.equal($('.eye-compare-open').hidden,true);
  assert.equal(d.querySelectorAll('.eye-compare-add[aria-pressed=true]').length,1);
  $('.eye-clear').click();
  assert.equal($('.eye-tray').hidden,true);
});

test('Reopening an eyewear model keeps the active variant and quote destination in sync',t=>{
  const {w,d,$,run}=page(t,'/hr/uvex-safety-equipment/uvex.html');
  const dialog=$('#eye-modal');
  dialog.showModal=()=>dialog.setAttribute('open','');
  dialog.close=()=>{dialog.removeAttribute('open');dialog.dispatchEvent(new w.Event('close'))};
  $('video').play=async()=>{};
  $('video').pause=()=>{};
  run('eyewear');
  const search=$('.eye-find input');
  search.value='6109.259';
  search.dispatchEvent(new w.Event('input'));
  const found=d.querySelectorAll('.eye-card:not([hidden])');
  assert.equal(found.length,1);
  const summary=found[0].querySelector('summary');
  function pick(code) {
    const selected=$('dialog .eye-choice.is-selected');
    assert.equal(selected.dataset.code,code);
    const active=d.querySelectorAll('dialog .eye-quote:not([hidden])');
    assert.equal(active.length,1);
    assert.equal(active[0].hash,'#for-uvex-'+code);
    assert.equal($('dialog .eye-preview img').src,selected.querySelector('img').src);
    return active[0];
  }
  for(let i=0;i<2;i++){
    summary.click();
    pick('6109259');
    $('dialog .eye-choice[data-code="6109258"] button').click();
    const link=pick('6109258');
    assert.equal(link.search,'?type=glasses');
    const quote=page(t,link.pathname,[],link.search+link.hash);
    quote.w.fetch=async()=>{throw Error('Unexpected network access')};
    quote.run('eye-form');quote.run('quotes');
    assert.equal(quote.$('[data-eye=model]').value,'uvex RX cd 5525 · 6109.258');
    $('dialog .eye-close').click();
    assert.ok(!dialog.open);
  }
});

for(const [code,prefix] of Object.entries(locales))test(code+' dedicated glasses enquiry validates teams and submits only procurement choices',async t=>{
  const {w,d,$,run}=page(t,prefix+'contact-and-quote.html',[],'?type=glasses#for-uvex-6109259');
  const calls=[];
  let check;
  w.turnstile={
    render:(s,opt)=>{check=opt;return 'challenge';},
    execute:()=>check.callback('local-token'),
    remove:()=>{}
  };
  w.fetch=async(url,request)=>{
    calls.push({...request,url:new URL(url)});
    return {ok:true,json:async()=>({ok:true,reference:'TEST',confirmation:true})};
  };
  run('eye-form');run('quotes');
  const form=$('#rt-enquiry');
  assert.equal($('h1').textContent.trim(),w.RTEyeForm.copy(code).title);
  assert.ok(!form.hidden && !$('#rt-files') && !$('#q-message') && !$('#q-product'));
  assert.equal($('.rt-quote-kind').search,'');
  const field=k=>$('[data-eye="'+k+'"]');
  const set=(el,value)=>{el.value=value;el.dispatchEvent(new w.Event('input',{bubbles:true}));};
  const submit=()=>form.dispatchEvent(new w.Event('submit',{bubbles:true,cancelable:true}));
  assert.equal(field('model').value,'uvex RX cd 5525 · 6109.259');
  assert.equal(field('model').options.length,55);
  assert.equal(field('prescription').value,'rx');
  for(const [k,v] of Object.entries({first:'Test',last:'Contact',email:'test@example.com'}))set($('#q-'+k),v);
  set(field('prescription'),'mix');
  assert.ok(!field('rxCount').parentElement.hidden);
  set(field('quantity'),1);submit();await flush();assert.equal(calls.length,0);
  set(field('quantity'),120);set(field('rxCount'),120);submit();await flush();assert.equal(calls.length,0);
  set(field('rxCount'),45);set(field('lens'),'progressive');
  set(field('use'),'factory');set(field('fitting'),'site');set(field('timing'),'annual');
  $('[data-eye=protection][value=dust]').click();
  submit();submit();await flush();
  assert.equal(calls.length,1);
  const {body,url}=calls[0],copy=w.RTEyeForm.copy(code);
  assert.equal(url.searchParams.get('type'),'glasses');
  assert.equal(url.searchParams.get('locale'),[zh,'fr','es','pl','sr-Cyrl'].includes(code)?code.split('-')[0]:null);
  assert.equal(body.get('product'),'uvex RX cd 5525 · 6109.259');
  assert.equal(body.get('attachment'),null);
  const summary=body.get('message');
  assert.ok(summary.startsWith(copy.quantity+': 120\n'));
  for(const item of [copy.rxCount+': 45',copy.options.lens[1],copy.options.protection[1],copy.options.fitting[0],copy.options.timing[3]])assert.ok(summary.includes(item));
  assert.ok(form.hidden&&!$('#sent').hidden);
  $('#q-another').click();
  assert.equal(field('quantity').value,'');
  assert.equal(field('prescription').value,'rx');
  assert.ok(field('rxCount').parentElement.hidden);
  set(field('prescription'),'standard');
  assert.ok(field('lens').parentElement.hidden);
});

for(const [code,prefix] of Object.entries(locales))test(code+' optional wearer data stays out of the regular quote and can be skipped',async t=>{
  const {w,d,$,run}=page(t,prefix+'contact-and-quote.html',[],'?type=glasses#for-uvex-6109259');
  const calls=[];
  let challenge;
  w.turnstile={
    render:(s,opt)=>{challenge=opt;return 'challenge';},
    execute:()=>challenge.callback('dummy'),remove:()=>{}
  };
  w.fetch=async(url,request)=>{
    calls.push({...request,url:new URL(url)});
    return {ok:calls.length>1,json:async()=>calls.length===1?{ok:false,error:'delivery'}:{ok:true,confirmation:true}};
  };
  run('eye-form');run('quotes');
  const form=$('#rt-enquiry'),get=key=>$('[data-wearer="'+key+'"]');
  const set=(input,value)=>{
    input.value=value;
    for(const type of ['input','change'])input.dispatchEvent(new w.Event(type,{bubbles:true}));
  };
  const submit=async()=>{form.dispatchEvent(new w.Event('submit',{bubbles:true,cancelable:true}));await flush();};
  assert.equal(d.title,w.RTEyeForm.copy(code).title+' · uvex | Roller Technic');
  for(const [k,v] of Object.entries({first:'Test',last:'Contact',email:'test@example.com'}))set($('#q-'+k),v);
  set($('[data-eye=quantity]'),2);
  $('.eq-add-wearer').click();
  assert.equal(get('consent').checked,false);
  assert.equal(get('mode').value,'name');
  assert.ok($('.eq-privacy').textContent.includes('90')&&$('.eq-privacy a').href==='mailto:info@rollertechnic.hr');
  assert.equal($('.eq-policy').href,host+prefix+'privacy-and-terms/privacy-policy.html#eyewear');
  assert.equal($('.eq-policy').target,'_blank');
  assert.ok($('.eq-policy').relList.contains('noreferrer'));
  assert.ok(get('consent').required);
  for(const [key,months] of [['support','12'],['repeat','24']]){
    const option=get(key);
    assert.equal(option.checked,false);
    assert.equal(option.required,false);
    assert.ok(option.closest('label').textContent.includes(months));
    assert.equal(option.name,'');
  }
  set(get('name'),'Private Example');
  set(get('mode'),'manual');
  set(get('right-sph'),'−1,25');
  set(get('right-cyl'),'-.5');
  set(get('left-sph'),'+0,50');
  set(get('pd'),'63,5');
  set(get('notes'),'Private note');
  assert.ok(!get('right-axis').validity.valid);
  set(get('right-axis'),181);
  await submit();assert.equal(calls.length,0);
  set(get('right-axis'),90);
  get('support').click();
  assert.equal(get('repeat').checked,false);
  await submit();assert.equal(calls.length,0);
  get('consent').click();
  $('.eq-add-wearer').click();
  const second=$('.eq-wearer:last-child');
  set(second.querySelector('[data-wearer=name]'),'Another Example');
  second.querySelector('[data-wearer=consent]').click();
  set($('[data-eye=quantity]'),1);
  await submit();assert.equal(calls.length,0);
  set($('[data-eye=quantity]'),2);
  await submit();
  assert.equal(calls.length,1);
  const body=calls[0].body,rows=JSON.parse(body.get('wearers'));
  assert.equal(rows.length,2);
  assert.equal(rows[0].name,'Private Example');
  assert.equal(rows[0].mode,'manual');
  assert.equal(rows[0].consent,true);
  assert.equal(rows[0].policy,2);
  assert.equal(rows[0].support,true);
  assert.equal(rows[0].repeat,false);
  assert.deepEqual(rows[0].right,{sph:'-1.25',cyl:'-0.5',axis:'90',add:'',pd:''});
  assert.equal(rows[0].left.sph,'+0.50');
  assert.equal(rows[0].pd,'63.5');
  assert.equal(rows[0].notes,'Private note');
  assert.deepEqual(rows[1],{name:'Another Example',mode:'name',consent:true,policy:2,support:false,repeat:false});
  assert.equal(body.get('attachment'),null);
  assert.equal(body.get('prescription'),null);
  assert.equal(JSON.parse(body.get('eyeDetails')).quantity,2);
  assert.doesNotMatch(body.get('message')+body.get('eyeDetails')+body.get('product')+calls[0].url.href,/Private|Another|-1\.25|63\.5/);
  assert.equal(w.localStorage.length+w.sessionStorage.length,0);
  assert.equal($('#q-error a'),null);
  await submit();
  assert.equal(calls[1].body.get('requestId'),body.get('requestId'));
  assert.equal($('.eq-wearer'),null);
  $('#q-another').click();
  assert.equal($('.eq-wearer'),null);
  assert.ok(!d.body.textContent.includes('Private Example'));
});

test('Wearer consent, prescription values and PDF references clear on mode change or removal', t=>{
  const {w,$,run}=page(t,'/contact-and-quote.html',[],'?type=glasses');
  w.fetch=async()=>{throw Error('Unexpected network access')};
  run('eye-form');run('quotes');
  const set=(input,value)=>{input.value=value;input.dispatchEvent(new w.Event('change',{bubbles:true}));};
  const get=key=>$('[data-wearer="'+key+'"]');
  set($('[data-eye=quantity]'),4);
  set($('[data-eye=prescription]'),'standard');
  $('.eq-add-wearer').click();
  assert.ok(get('mode').parentNode.hidden);
  assert.equal(get('pdf'),null);
  set($('[data-eye=prescription]'),'mix');
  assert.ok(!get('mode').parentNode.hidden);
  set(get('mode'),'manual');
  get('consent').click();
  get('support').click();
  get('repeat').click();
  set(get('right-sph'),'1.2');
  set(get('mode'),'pdf');
  for(const key of ['consent','support','repeat'])assert.equal(get(key).checked,false);
  assert.equal(get('right-sph'),null);
  assert.equal(get('pdf').accept,'.pdf,application/pdf');
  assert.ok(!get('pdf').multiple);
  Object.defineProperty(get('pdf'),'files',{value:[new w.File(['x'],'test.exe',{type:'application/octet-stream'})]});
  get('pdf').dispatchEvent(new w.Event('change',{bubbles:true}));
  assert.ok(get('pdf').validity.customError);
  set(get('mode'),'name');
  assert.equal(get('pdf'),null);
  $('.eq-remove-wearer').click();
  assert.equal($('.eq-wearer'),null);
});


test('Private retention choices are independent, reset for a new name and never enter a reused order', t=>{
  const {w,$,run}=page(t,'/hr/contact-and-quote.html',[],'?type=glasses');
  run('eye-form');
  const host=w.document.createElement('div');
  w.document.body.append(host);
  const eq=w.RTEyeForm(host,'hr');
  const set=(input,value)=>{input.value=value;input.dispatchEvent(new w.Event('input',{bubbles:true}));};
  const get=key=>host.querySelector('[data-wearer="'+key+'"]');
  set(host.querySelector('[data-eye=quantity]'),'1');
  host.querySelector('.eq-add-wearer').click();
  set(get('name'),'Example');
  get('consent').click();
  const revision=eq.revision();
  get('repeat').click();
  assert.ok(eq.revision()>revision);
  assert.equal(eq.wearers().rows[0].support,false);
  assert.equal(eq.wearers().rows[0].repeat,true);
  get('support').click();
  assert.equal(eq.wearers().rows[0].support,true);
  assert.equal(eq.wearers().rows[0].repeat,true);
  assert.doesNotMatch(JSON.stringify(eq.data())+eq.message(),/Example|support|repeat|policy|consent/);
  set(get('name'),'Other');
  for(const key of ['consent','support','repeat'])assert.equal(get(key).checked,false);
  assert.equal(eq.wearers(),null);
  get('consent').click();
  assert.equal(eq.wearers().rows[0].support,false);
  assert.equal(eq.wearers().rows[0].repeat,false);
  eq.prefill(eq.data());
  assert.equal(eq.wearers().rows.length,0);
  assert.equal(host.querySelector('.eq-privacy').hidden,true);
});

for(const [code,prefix] of Object.entries(locales))test(code+' policy separates wearer consent and retention from commercial records',t=>{
  const {$,d}=page(t,prefix+'privacy-and-terms/privacy-policy.html');
  assert.equal(d.querySelectorAll('h2#eyewear').length,1);
  const periods=[...d.querySelectorAll('h2#eyewear + p + p + ul > li')];
  assert.equal(periods.length,4);
  for(const [i,n] of [90,90,12,24].entries())assert.ok(periods[i].textContent.includes(String(n)));
  const legacy=$('h2#eyewear + p + p + ul + p');
  assert.ok(legacy.textContent.includes('30'));
  assert.equal(legacy.nextElementSibling.querySelector('a').href,'mailto:info@rollertechnic.hr');
});

test('A legacy yes needs fresh permission, a refusal is kept, public events exclude form and URL details', t=>{
  const {w,d,$,run}=page(t,'/hr/tools/roller-specification.html',[],'?redact=a#redact');
  const events=[];
  w.fetch=async (_,opts)=>{
    assert.equal(opts.credentials,'omit');
    assert.equal(opts.referrerPolicy,'no-referrer');
    events.push(JSON.parse(opts.body));
  };
  const link=(path)=>{
    const a=d.createElement('a');
    a.href=path;
    a.onclick=e=>e.preventDefault();
    d.body.append(a);
    a.click();
  };
  d.cookie='rt_analytics_v1=yes; Path=/; Secure';
  run('rt-consent');
  assert.equal($('#rt-consent').hidden,false);
  link('/hr/contact-and-quote.html');
  assert.equal(events.length,0);
  $('#rt-consent button[value=yes]').click();
  w.dispatchEvent(new w.Event('pageshow'));
  link('https://my.rollertechnic.hr/');
  link('/hr/contact-and-quote.html?type=glasses');
  link('/hr/contact-and-quote.html#for-uvex-123');
  link('/hr/tools/roller-passport.html');
  link('/hr/tools/secret.html');
  link('/hr/tools/roller-downtime.html?redact=b#redact');
  for (let i=0;i<2;i++) $('#rs-builder input').dispatchEvent(new w.Event('change',{bubbles:true}));
  d.dispatchEvent(new w.CustomEvent('rt:spec-attached',{detail:'redact'}));
  link('/hr/contact-and-quote.html?redact=c#redact');
  $('#rt-settings').click();
  $('#rt-consent button[value=no]').click();
  link('/hr/contact-and-quote.html');
  d.dispatchEvent(new w.Event('rt:spec-attached'));
  assert.deepEqual(events.map(e=>e.event),['$pageview','rt_tool_click','rt_tool_used','rt_tool_quote','rt_quote_click']);
  assert.equal(new Set(events.map(e=>e.distinct_id)).size,events.length);
  assert.doesNotMatch(JSON.stringify(events),/redact|secret|uvex|glasses|passport|(?:portal|my)\.rollertechnic\./);
});

test('Private pages and prescription forms never fire PostHog requests', t=>{
  for(const [url,query] of [['/hr/contact-and-quote.html','?type=glasses'],['/contact-and-quote.html','#for-uvex-6109259'],
    ['/hr/tools/roller-passport.html',''],['/it/privacy-and-terms/privacy-policy.html',''],['/de/uvex-safety-equipment/uvex.html','']]){
    const {d,w,run}=page(t,url,[],query);
    d.cookie='rt_analytics_v1=counts2; Path=/; Secure';
    const events=[];
    w.fetch=async (...args)=>events.push(args);
    run('rt-consent');
    d.dispatchEvent(new w.Event('rt:quote-sent'));
    assert.deepEqual(events,[]);
  }
});

test('A successful quote can be attributed only to a known local source after opt-in', t=>{
  for (const [referrer,source] of [[host+'/hr/services/printing-roller-repeat-marks.html?redact=1#redact','/services/printing-roller-repeat-marks.html'],
    [host+'/hr/uvex-safety-equipment/uvex.html'],[host+'/hr/secret'],['https://my.rollertechnic.hr/redact'],[host+'/contact-and-quote.html?type=glasses']]) {
    const {d,w,run}=page(t,'/hr/contact-and-quote.html',[],'#for-redact');
    Object.defineProperty(d,'referrer',{value:referrer});
    d.cookie='rt_analytics_v1=counts2; Path=/; Secure';
    const events=[];
    w.fetch=async (_,opts)=>events.push(JSON.parse(opts.body));
    run('rt-consent');
    d.dispatchEvent(new w.CustomEvent('rt:quote-sent',{detail:'redact'}));
    assert.deepEqual(events.map(e=>e.event),['$pageview','rt_quote_sent']);
    assert.equal(events[1].properties.source_page,source);
    assert.doesNotMatch(JSON.stringify(events),/redact|secret|uvex|glasses|(?:portal|my)\.rollertechnic\./);
  }
});

test('Blocked preference storage closes the prompt without enabling measurement', t=>{
  const {w,d,$,run}=page(t,'/it/');
  const events=[];
  w.fetch=async (...args)=>events.push(args);
  Object.defineProperty(d,'cookie',{get(){return ''},set(){}});
  run('rt-consent');
  $('#rt-consent button[value=yes]').click();
  assert.equal($('#rt-consent').hidden,true);
  assert.deepEqual(events,[]);
});

for (const [code,prefix] of Object.entries(locales)) test(code+' puts the brief before contact details and keeps other quote paths reachable',t=>{
  const pathname=prefix+'contact-and-quote.html';
  const {d,w,$,run}=page(t,pathname);
  w.fetch=async()=>{throw Error('Unexpected network access')};
  run('eye-form');run('quotes');
  const form=$('#rt-enquiry');
  const names=code===zh?['q-last','q-first']:['q-first','q-last'];
  assert.deepEqual(Array.from(form.querySelectorAll('.rt-fields input,.rt-fields textarea'),el=>el.id),
    ['q-product','q-message','rt-files',...names,'q-email','q-phone','q-company']);
  assert.deepEqual(Array.from(form.querySelectorAll('[required]'),el=>el.id),['q-message',...names,'q-email']);
  assert.equal($('.rt-notice a').pathname,prefix+'privacy-and-terms/privacy-policy.html');
  assert.doesNotMatch($('.rt-notice').textContent,/Turnstile|Resend/);
  const privacy=read($('.rt-notice a').pathname);
  assert.match(privacy,/Turnstile/);
  assert.match(privacy,/Resend/);
  assert.deepEqual(Array.from(d.querySelectorAll('.et-batch-link a'),a=>a.pathname+a.search+a.hash),
    [prefix+'tools/multi-roller-quote.html',pathname+'?type=knives#for-industrial-knives',pathname+'?type=glasses']);
  assert.ok($('.et-batch-link').compareDocumentPosition(form)&w.Node.DOCUMENT_POSITION_FOLLOWING);
  const picked=page(t,pathname,[],'#for-flexible-packaging');
  picked.w.fetch=w.fetch;
  picked.run('eye-form');picked.run('quotes');
  assert.ok(picked.$('#q-product').value);
  assert.equal(picked.d.querySelectorAll('.et-batch-link a').length,3);
  assert.ok(picked.$('#rt-enquiry').compareDocumentPosition(picked.$('.et-batch-link'))&w.Node.DOCUMENT_POSITION_FOLLOWING);
});

for (const [code,prefix] of Object.entries(locales)) test(code+' roller and sleeve use complete localized action labels after interaction',t=>{
  const {d,$,run}=page(t,prefix,[code]);
  const actions=[...d.querySelectorAll('.rt-explorer g[data-roller-layer]')];
  const labels=()=>actions.map(el=>el.getAttribute('aria-label'));
  const original=labels();
  assert.equal(actions.length,6);
  assert.equal(new Set(original).size,5); // Only the bonding layer has a shared name.
  assert.ok(original.every(label=>label&&(code==='en'||!label.startsWith('Select '))));
  run('roller-interactive');
  for(const product of ['sleeve','roller']){
    $('[data-roller-product="'+product+'"]').click();
    for(const layer of ['core','bonding','covering']){
      const button=$('button[data-roller-layer="'+layer+'"]');
      button.click();
      assert.equal(button.getAttribute('aria-pressed'),'true');
      assert.deepEqual(labels(),original);
      assert.equal($('.rt-layer-details h3').textContent,button.children[1].textContent);
      if(code!=='en')assert.doesNotMatch($('.rt-layer-details p').textContent,/^(The |A |We |This )/);
    }
    $('.rt-explode-toggle').click();
    assert.equal($('.rt-explode-toggle').getAttribute('aria-pressed'),'true');
    if(code!=='en')assert.doesNotMatch($('.rt-explode-toggle').textContent,/Assemble /);
    $('.rt-explode-toggle').click();
  }
});
