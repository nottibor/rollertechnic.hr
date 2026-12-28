// node --test verify-mail.mjs. Intercept all fetch calls before importing the Worker.
import {test} from 'node:test';
import {strict as assert} from 'node:assert';
import {randomUUID} from 'node:crypto';
import {Buffer} from 'node:buffer';

if (!Uint8Array.prototype.toBase64) Object.defineProperty(Uint8Array.prototype, 'toBase64', {
  value() { return Buffer.from(this).toString('base64'); },
});
const env = {INTAKE:{record:async card=>card.attachments===2 && card.kind==='web' && !card.files}, RESEND_API_KEY:'mock-only', TURNSTILE_SECRET:'mock-only'};
const customer = 'example+technical@example.invalid';
const office = 'info@rollertechnic.hr';
const origin = 'https://rollertechnic.hr';
const marker = '私有图纸';
const message = marker + ' <em>测试</em> & Ø80\n10 件';
const file = marker + '&尺寸.txt';
const calls = [];
globalThis.fetch = async (input, init) => {
  const req = new Request(input, init);
  const record = {url:req.url, method:req.method};
  calls.push(record);
  if (req.url === 'https://challenges.cloudflare.com/turnstile/v0/siteverify') {
    const params = new URLSearchParams(await req.text());
    record.token = params.get('response');
    return Response.json({success: record.token === 'pass' && params.get('secret')===env.TURNSTILE_SECRET, hostname:'rollertechnic.hr', action:'quote'});
  }
  if (req.url === 'https://api.resend.com/emails') {
    record.key = req.headers.get('idempotency-key');
    record.body = await req.json();
    return Response.json({id:'local-mock'});
  }
  throw Error('Unexpected outbound request');
};
const {default:worker} = await import('../../quote-worker.mjs');
async function post(lang, query='', id=randomUUID(), token='pass') {
  calls.length=0;
  const form = new FormData();
  const fields = {first:'明',last:'李',email:customer,company:'甲 & 乙',message,lang,requestId:id,_honey:''};
  for (const [name,value] of Object.entries(fields)) form.set(name,value);
  form.append('attachment',new Blob([marker]),file);
  form.append('attachment',new Blob([new Uint8Array([0,1,255])]),'drawing.dxf');
  const req = new Request('https://example.invalid/quote'+query,{method:'POST',body:form,headers:{'Origin':origin,'X-Turnstile-Token':token}});
  const res = await worker.fetch(req, env);
  assert.equal(res.headers.get('Access-Control-Allow-Origin'),origin);
  const result = await res.json();
  assert.equal(calls[0]?.token,token);
  assert.ok(calls.every(c=>c.method==='POST'));
  return {status:res.status, result, calls:calls.slice(), id};
}
const subjects = {
  fr:/reçu votre demande/, es:/recibido su consulta/, pl:/Otrzymaliśmy Twoje zapytanie/,
  en:/received your enquiry/i, hr:/Zaprimili smo vaš upit/, it:/Abbiamo ricevuto la tua richiesta/,
  de:/Wir haben Ihre Anfrage erhalten/, zh:/[\u4e00-\u9fff]{2}/,
};
function check(run,lang) {
  const {id,result,status,calls}=run;
  assert.equal(status,200,JSON.stringify(result));
  assert.equal(result.ok,true);
  assert.equal(result.confirmation,true);
  assert.equal(result.reference,'RT-'+id.replaceAll('-','').slice(0,12).toUpperCase());
  assert.equal(calls.length,3);
  const [,a,b]=calls;
  assert.equal(a.key,'rt-office/'+id);
  assert.equal(b.key,'rt-customer/'+id);
  const internal=a.body, receipt=b.body;
  // Gmail's rule matches the sending mailbox, office recipient and exact phrase in subject.
  assert.match(internal.from,/<quotes@mail\.rollertechnic\.hr>$/);
  assert.deepEqual(internal.to,[office]);
  assert.ok(internal.subject.includes('Roller Technic'));
  assert.equal(internal.reply_to,customer);
  assert.equal(receipt.from,internal.from);
  assert.deepEqual(receipt.to,[customer]);
  assert.equal(receipt.reply_to,office);
  assert.match(internal.html,/&lt;em&gt;测试&lt;\/em&gt; &amp; Ø80/);
  assert.ok(!internal.html.includes('<em>测试</em>'));
  assert.ok(internal.html.includes(marker+'&amp;尺寸.txt'));
  assert.ok(internal.text.includes(message));
  assert.deepEqual(internal.attachments.map(f=>f.filename),[file,'drawing.dxf']);
  assert.equal(Buffer.from(internal.attachments[0].content,'base64').toString(),marker);
  assert.deepEqual([...Buffer.from(internal.attachments[1].content,'base64')],[0,1,255]);
  assert.ok(!receipt.attachments?.length);
  assert.ok(!JSON.stringify(receipt).includes(marker));
  assert.match(receipt.subject,subjects[lang]);
  if (lang==='zh') {
    assert.match(receipt.text,/收到|收悉|接收|已收|收妥/);
    assert.match(receipt.html,/附件/);
  }
  for (const msg of [internal,receipt]) {
    assert.ok(msg.subject.includes(result.reference));
    assert.ok(msg.text.includes(result.reference));
    assert.ok(msg.html.includes(result.reference));
    assert.match(msg.html,new RegExp('<html lang="'+lang+'(?:-[A-Za-z]+)*"'));
    assert.ok(msg.html.includes('href="'+origin+(lang==='en'?'/':'/'+lang+'/')+'"'));
  }
}
for (const lang of Object.keys(subjects)) {
  test('Office and customer mail in '+lang,async()=>check(await post(lang),lang));
}
for(const code of ['zh','fr','es','pl'])test(code+' query compatibility and retry idempotency',async()=>{
  const id=randomUUID();
  const modern=await post(code,'',id);
  const legacy=await post('en','?locale='+code,id);
  check(legacy,code);
  check(modern,code);
  assert.deepEqual(legacy.calls,modern.calls);
  assert.deepEqual(legacy.result,modern.result);
});
test('Invalid Turnstile response stops both emails',async()=>{
  const run=await post('en','?locale=zh',randomUUID(),'fail');
  assert.equal(run.status,403);
  assert.equal(run.result.error,'challenge');
  assert.equal(run.calls.length,1);
});
