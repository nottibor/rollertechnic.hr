// No network traffic or real recipients. All calls inject a fake mail transport.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {sendInvitation} from '../invitation.mjs';

const sample = {
  apiKey:'test-key', idempotencyKey:'rt-portal/80a7ab99-64a2-4857-af6b-3dc4e8b36eae',
  company:'Test & Co. <img src="other">', to:"o'neil+team@example.test", language:'hr',
};

const phrases = {
  zh: [/诚邀您使用/, /产品档案/, /一次性验证码/, /无需密码/],
  fr: [/Votre invitation/, /passeports produits/, /code à usage unique/, /Aucun mot de passe/],
  es: [/Su invitación/, /pasaportes de productos/, /código de un solo uso/, /No necesita contraseña/],
  pl: [/Zaproszenie/, /paszportów produktów/, /jednorazowy kod/, /Hasło nie jest potrzebne/],
  hr: [/Pozivnica/, /putovnice proizvoda/, /svakoj prijavi.+jednokratni kod/i, /Lozinka vam nije potrebna/, /niste očekivali ovu pozivnicu/],
  en: [/Your invitation/, /product passports/, /each time you sign in.+one-time code/i, /No password is required/, /weren’t expecting this invitation/],
  de: [/Ihre Einladung/, /Produktpässen/, /jeder Anmeldung.+Einmalcode/, /Passwort ist nicht erforderlich/, /Einladung nicht erwartet haben/],
  it: [/Il tuo invito/, /passaporti dei prodotti/, /ogni accesso.+codice monouso/, /Non serve una password/, /non ti aspettavi questo invito/],
  sr: [/Позивница/u, /пасоше производа/u, /свакој пријави.+једнократни код/u, /Лозинка вам није потребна/u, /нисте очекивали ову позивницу/u]
};
for (const [language,[subject,...body]] of Object.entries(phrases)) {
  test('Invitation is scoped to one approved address and localized in HTML and text ('+language+')',async()=>{
    let attempted;
    const result=await sendInvitation({...sample, language},async(url,options)=>{
      attempted={url,...options};
      return Response.json({id:'mail-id',message:'not for storage'});
    });
    assert.deepEqual(result,{id:'mail-id'});
    assert.equal(attempted.url,'https://api.resend.com/emails');
    assert.equal(attempted.method,'POST');
    assert.equal(attempted.redirect,'error');
    assert.equal(attempted.headers.Authorization,'Bearer '+sample.apiKey);
    assert.equal(attempted.headers['Idempotency-Key'],sample.idempotencyKey);
    assert.equal(attempted.headers['Content-Type'],'application/json');
    assert.ok(attempted.signal instanceof AbortSignal);
    assert.ok(!attempted.body.includes(sample.apiKey));
    assert.ok(!attempted.body.includes(sample.idempotencyKey));

    const msg=JSON.parse(attempted.body);
    assert.equal(msg.from,'My Roller Technic <portal@mail.rollertechnic.hr>');
    assert.equal(msg.reply_to,'info@rollertechnic.hr');
    assert.deepEqual(msg.to,[sample.to]);
    assert.equal(msg.cc,undefined);
    assert.equal(msg.bcc,undefined);
    assert.match(msg.subject,subject);
    const dom=new JSDOM(msg.html);
    const doc=dom.window.document;
    assert.equal(doc.documentElement.lang,language==='sr'?'sr-Cyrl':language==='zh'?'zh-Hans':language);
    assert.equal(doc.title,msg.subject);
    assert.equal(doc.querySelectorAll('img').length,1);
    assert.equal(doc.querySelector('img').src,'https://rollertechnic.hr/images/rt-mail-logo.png');
    assert.deepEqual([...doc.links].map(a=>a.href),['https://portal.rollertechnic.hr/','mailto:info@rollertechnic.hr']);
    assert.ok(msg.text.includes('https://portal.rollertechnic.hr/'));
    assert.ok(!msg.html.includes(sample.company));
    for (const content of [doc.body.textContent,msg.text]) {
      assert.ok(content.includes(sample.company));
      assert.ok(content.includes(sample.to));
      for (const phrase of body) assert.match(content,phrase);
      assert.doesNotMatch(content,/€|cijen[ae]|račun|ponud[ae]|price|cost|invoice|quote|margin/i);
    }
    dom.window.close();
  });
}

test('Invalid recipients and header values never reach the mail provider',async()=>{
  let calls=0;
  for(const bad of [
    {to:''},{to:'x@invalid'},{to:'a@example.test,b@example.test'},{to:['a@example.test']},
    {to:'test@example.test\r\nBcc:other@example.test'},{to:'oops..x@example.test'},
    {company:''},{company:'A\nB'},{company:'X'.repeat(121)},{language:'__proto__'},
    {apiKey:''},{apiKey:'key\r\nX-Test:a'},{idempotencyKey:' '},{idempotencyKey:'id\nNew:x'},
  ]) {
    await assert.rejects(sendInvitation({...sample,...bad},async()=>{calls++}),
      {message:'Invalid invitation configuration.'});
  }
  assert.equal(calls,0);
});

test('Provider errors, timeout and missing receipt do not leak details or imply success',async()=>{
  for (const fail of [
    async()=>{throw new Error(sample.apiKey);},
    async()=>{throw new DOMException(sample.to,'TimeoutError');},
    async()=>Response.json({id:'unexpected',error:sample.to},{status:429}),
    async()=>Response.json({id:''}),
    async()=>Response.json({id:sample.to}),
    async()=>new Response('unreadable receipt'),
  ]) {
    await assert.rejects(sendInvitation(sample,fail),
      {message:'Invitation delivery could not be confirmed.'});
  }
});

test('Retrying one invitation preserves the same key and payload after an uncertain result',async()=>{
  const sends=[];
  const send=async(url,req)=>{
    sends.push([req.headers['Idempotency-Key'],req.body]);
    if(sends.length===1)throw new DOMException('timeout','TimeoutError');
    return Response.json({id:'mail-id'});
  };
  await assert.rejects(sendInvitation(sample,send));
  assert.deepEqual(await sendInvitation(sample,send),{id:'mail-id'});
  assert.equal(sends.length,2);
  assert.deepEqual(sends[0],sends[1]);
});
