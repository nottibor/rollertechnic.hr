import {test} from 'node:test';
import assert from 'node:assert/strict';
import {generateKeyPair,SignJWT} from 'jose';
import {application} from '../worker.mjs';
const origin='https://portal.example.test';
const issuer='https://pilot.cloudflareaccess.com';
const audience='0'.repeat(64), administrator='office@example.test';
const assets={'/index.html':['text/html','pilot'], '/style.css':['text/css','main{}']};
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
 const post=headers=>load('/api/seed',token,{method:'POST',headers});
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

// Exercise the real application + both API handlers against an isolated SQLite
// database. Only signature verification keys and D1's statement shape are local.
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {JSDOM} from 'jsdom';
const source = file=>readFileSync(new URL('../'+file,import.meta.url),'utf8');
const editor='supplier@example.test', client='customer@example.test';
async function pilot(t) {
 const db=new DatabaseSync(':memory:');
 t.after(()=>db.close());
 const prepare=(sql,...args)=>{
   const run=()=>{
     const st=db.prepare(sql);
     if(st.columns().length)return {results:st.all(...args),meta:{changes:0}};
     return {meta:st.run(...args),results:[]};
   };
   return {bind:(...v)=>prepare(sql,...v),run,first:()=>run().results[0]||null};
 };
 const batch=statements=>{
   db.exec('BEGIN');
   try {
     const result=statements.map(item=>item.run());
     db.exec('COMMIT');
     return result;
   } catch (e) {
     db.exec('ROLLBACK');
     throw e;
   }
 };
 const settings={DB:{prepare,batch},FILES:{},SUPPLIER_ACCESS:'enabled',SUPPLIER_EMAILS:editor};
 const pages={...assets,'/logo.svg':['image/svg+xml','logo'],'/supplier':['text/html',source('supplier.html')],
   '/supplier.css':['text/css','main{}'],'/supplier.js':['text/javascript','board'],
   '/trello-import.js':['text/javascript','importer']};
 const app=application({...cfg,assets:pages},publicKey);
 const jwt={[administrator]:token,[editor]:await sign({email:editor.toUpperCase()}),[client]:await sign({email:client})};
 const visit=(address,path,payload,headers={})=>{
   const opts={headers:{'Cf-Access-Jwt-Assertion':jwt[address]||''}};
   if(payload!==undefined) {
     Object.assign(opts,{method:'POST',body:JSON.stringify(payload)});
     Object.assign(opts.headers,{origin,'X-RT-Request':'portal','Content-Type':'application/json'});
   }
   Object.assign(opts.headers,headers);
   return app.fetch(new Request(origin+path,opts),settings);
 };
 const check=async(address,path,status,payload,headers)=>{
   const response=await visit(address,path,payload,headers);
   assert.equal(response.status,status,path);
   assert.match(response.headers.get('Cache-Control'),/no-store/);
   return response;
 };
 return {settings,check};
}

test('Review mode denies suppliers even with an email list configured',async t=>{
 const {settings,check}=await pilot(t);
 delete settings.SUPPLIER_ACCESS;
 for(const path of ['/supplier','/api/supplier','/supplier.js']) {
   await check(editor,path,403);
   await check(client,path,403);
 }
 await check(administrator,'/supplier',200);
 assert.equal((await (await check(administrator,'/api/supplier',200)).json()).reviewOnly,true);
});

test('Only supplier and administrator can see the board. Its API inherits origin and JWT checks',async t=>{
 const {settings,check}=await pilot(t);
 const api='/api/supplier';
 const page=await check(administrator,'/supplier',200);
 const html=await page.text();
 assert.match(html,/data-mode="portal"/);
 assert.doesNotMatch(html,/demo\.js/);
 assert.match(page.headers.get('Content-Security-Policy'),/script-src 'self'/);
 assert.equal((await (await check(administrator,api,200)).json()).revision,0);
 for(const path of ['/supplier','/supplier.js','/supplier.css','/trello-import.js',api]){
   await check('',path,401);
   await check(client,path,403);
   await check(editor,path,200);
 }
 assert.equal((await check(editor,'/',302)).headers.get('location'),origin+'/supplier');
 assert.equal((await check(editor,'/logout',302)).headers.get('location'),origin+'/cdn-cgi/access/logout');
 await check(editor,'/logo.svg',200);
 for(const path of ['/index.html','/r/10101010-aaaa-4455-9999-111111111111','/api/state','/api/files/001','/api/supplier/']) {
   await check(editor,path,403);
 }
 for(const who of [editor,client,administrator]){
   await check(who,'/demo.js',404);
   await check(who,'/supplier.html',404);
 }
 await check(editor,'/api/seed',403,{});
 const board={id:'demo',title:'Pilot',members:[],lists:[{id:'in',title:'Incoming',closed:false}],cards:[]};
 const post={revision:0,board};
 await check(editor,api,403,post);
 await check(administrator,api,403,post,{origin:'https://other.example.test'});
 await check(administrator,api,403,post,{'X-RT-Request':''});
 await check(administrator,api,200,post);
 const state=await (await check(editor,api,200)).json();
 assert.deepEqual(state,{admin:false,email:editor,revision:1,board});
 board.lists.push({id:'out',title:'Ready',closed:false});
 await check(editor,api,200,{revision:1,board});
 await check(editor,api,409,{revision:1,board});
 assert.deepEqual((await (await check(administrator,api,200)).json()).board,board);
 delete settings.SUPPLIER_EMAILS;
 await check(editor,api,403);
 await check(editor,'/supplier',403);
 await check(editor,'/api/state',403);
});

test('Role overlaps fail closed, including reactivation of an inactive passport customer',async t=>{
 const {settings,check}=await pilot(t);
 const companyId=(await (await check(administrator,'/api/companies',200,{name:'Customer'})).json()).id;
 const grant=(email,active,status)=>check(administrator,'/api/members',status,{email,active,companyId});
 await grant(editor.toUpperCase(),true,409);
 await grant(client,true,200);
 await check(client,'/api/state',200);
 await check(client,'/api/supplier',403);
 settings.SUPPLIER_EMAILS=client+','+editor;
 for (const path of ['/','/supplier','/supplier.js','/api/supplier','/api/state'])await check(client,path,403);
 await grant(client,false,200);
 await grant(client,true,409);
 await check(client,'/api/supplier',403);
 await check(client,'/supplier',403);
 await check(client,'/api/state',403);
});

test('Only admins get supplier navigation in English and Croatian',async t=>{
 for (const admin of [true,false]){
   const {window:w}=new JSDOM(source('index.html'),{url:origin,runScripts:'outside-only'});
   t.after(()=>w.close());
   w.fetch=async()=>Response.json({admin,email:admin?administrator:client,companies:[],rollers:[],members:[]});
   w.eval(source('app.js'));
   await new Promise(resolve=>setImmediate(resolve));
   const label=()=>w.document.querySelector('nav a[href="/supplier"]')?.textContent;
   assert.equal(label(),admin?'Suppliers':undefined);
   const select=w.document.getElementById('language');
   select.value='hr'; select.dispatchEvent(new w.Event('change'));
   assert.equal(label(),admin?'Dobavljači':undefined);
 }
});
