import {test} from 'node:test';
import assert from 'node:assert/strict';
import {generateKeyPair,SignJWT} from 'jose';
import {application} from '../worker.mjs';
const origin='https://portal.example.test';
const issuer='https://pilot.cloudflareaccess.com';
const audience='0'.repeat(64), administrator='office@example.test';
const assets={'/font.woff2':['font/woff2','AP8B','base64'], '/index.html':['text/html','pilot'], '/style.css':['text/css','main{}']};
const cfg={origin,issuer,audience,administrator,assets};
const {publicKey,privateKey}=await generateKeyPair('RS256');
const epoch=Math.floor(Date.now()/1000);
const sign=(changes={})=>new SignJWT({iss:issuer,aud:[audience],sub:'demo',type:'app',exp:epoch+600,iat:epoch,email:administrator,...changes})
 .setProtectedHeader({alg:'RS256'}).sign(privateKey);
const token=await sign();
const env={DB:{},FILES:{}};
function fixture(){
 const calls=[];
 const site=application(cfg,publicKey,async (request,bindings,email)=>{
   calls.push({email,owner:bindings.ADMIN_EMAIL,path:new URL(request.url).pathname});
   return Response.json({ok:true});
 });
 const load=(path='/',jwt=token,params={},bindings=env)=>site.fetch(new Request(new URL(path,origin),{
   method:params.method||'GET',headers:{'Cf-Access-Jwt-Assertion':jwt,...params.headers}
 }),bindings);
 return {load,calls};
}
test('Only a current application session for the configured origin and audience reaches the API',async ()=>{
 const {load,calls}=fixture();
 const path='/api/state';
 for(const credential of ['', 'no-token', await sign({iss:'https://other.example.test'}),await sign({aud:'1'.repeat(64)}),
    await sign({exp:epoch-30}),await sign({type:'org'}),await sign({email:null})]){
    assert.equal((await load(path,credential,{headers:{'Cf-Access-Authenticated-User-Email':administrator}})).status,401);
 }
 assert.equal((await load('https://portal.user.workers.dev/api/state')).status,403);
 assert.equal((await load(path,token,{},{})).status,503);
 assert.equal(calls.length,0);
 const approved=await load(path,await sign({email:'Person@Example.Test'}));
 assert.equal(approved.status,200);
 assert.match(approved.headers.get('Cache-Control'),/no-store/);
 assert.deepEqual(calls,[{email:'person@example.test',owner:administrator,path}]);
});
test('Mutation requests require the custom header, matching origin and browser context',async()=>{
 const {load,calls}=fixture();
 const post=headers=>load('/api/companies',token,{method:'POST',headers});
 const normal={'X-RT-Request':'portal',origin};
 for (const h of [{origin},{...normal,origin:'https://example.test'},{...normal,'Sec-Fetch-Site':'cross-site'}])
  assert.equal((await post(h)).status,403);
 assert.equal(calls.length,0);
 assert.equal((await post(normal)).status,200);
 assert.equal(calls.length,1);
});
test('Private assets and QR deep links are protected, and logout removes the Access session',async()=>{
 const {load}=fixture();
 for(const path of ['/','/r/10101010-aaaa-4455-9999-111111111111','/style.css']) {
   assert.equal((await load(path,'')).status,401);
   const res=await load(path);
   assert.equal(res.status,200);
   assert.match(res.headers.get('content-security-policy'),/frame-ancestors 'none'/);
   assert.equal(res.headers.get('referrer-policy'),'no-referrer');
 }
 assert.equal((await load('/logout')).headers.get('location'),origin+'/cdn-cgi/access/logout');
 assert.equal((await load('/__proto__')).status,404);
 assert.equal((await load('/worker.mjs')).status,404);
});

test('Retired links lead home and obsolete settings cannot enable a board or demo writes',async()=>{
  const {load,calls}=fixture();
  const old={...env,SUPPLIER_ACCESS:'enabled',SUPPLIER_EMAILS:'partner@example.test'};
  for(const jwt of [token,await sign({email:'partner@example.test'})]){
    for(const path of ['/supplier','/supplier/']){
      const res=await load(path,jwt,{},old);
      assert.equal(res.status,302);
      assert.equal(res.headers.get('location'),origin+'/');
    }
    for(const path of ['/supplier.html','/supplier.js','/supplier.css','/trello-import.js','/demo.js','/api/supplier','/api/seed'])
      assert.equal((await load(path,jwt,{},old)).status,404);
    for(const path of ['/api/supplier','/api/seed'])
      assert.equal((await load(path,jwt,{method:'POST',headers:{'X-RT-Request':'portal',origin}},old)).status,404);
  }
  assert.equal(calls.length,0);
});

test('Access PIN by itself cannot open the application or its assets',async()=>{
 const {load}=fixture(),email='customer@example.test',jwt=await sign({email});
 let active=false;
 const DB={prepare:sql=>{
   assert.match(sql,/rt_members.+active=1.+rt_trash/);
   return {bind:user=>({first:()=>active&&user===email?{companyId:'company'}:null})};
 }};
 const check=path=>load(path,jwt,{},{...env,DB});
 const blocked=await check('/');
 assert.equal(blocked.status,403);
 assert.match(await blocked.text(),/lang="sr-Cyrl">Приступ није одобрен/);
 assert.equal((await check('/style.css')).status,403);
 assert.equal((await check('/logout')).status,302);
 active=true;
 assert.equal((await check('/')).status,200);
 active=false;
 assert.equal((await check('/r/10101010-aaaa-4455-9999-111111111111')).status,403);
});

test('Bundled mobile assets are byte accurate and keep the portal access controls',async()=>{
  const {load}=fixture();
  assert.equal((await load('/font.woff2','')).status,401);
  const res=await load('/font.woff2');
  assert.equal(res.headers.get('content-type'),'font/woff2');
  assert.match(res.headers.get('content-security-policy'),/font-src 'self'/);
  assert.deepEqual([...new Uint8Array(await res.arrayBuffer())],[0,255,1]);
  assert.equal((await load('/font.woff2',token,{method:'HEAD'})).body,null);
});

test('Cron handles mail internally and browser actions have no mail dispatch route',async()=>{
  const worker=application(cfg,publicKey);
  let job;
  await worker.scheduled({}, {}, {waitUntil(p){job=p;}});
  assert.ok(job instanceof Promise);
  await job;
  const res=await worker.fetch(new Request(origin+'/api/scheduled'),env);
  assert.equal(res.status,401);
  let forwarded;
  const withContext=application(cfg,publicKey,async (_req,_bindings,_user,ctx)=>{
    forwarded=ctx;
    return Response.json({ok:true});
  });
  const ctx={waitUntil(){}};
  await withContext.fetch(new Request(origin+'/api/state',{headers:{'Cf-Access-Jwt-Assertion':token}}),env,ctx);
  assert.equal(forwarded,ctx);
});
