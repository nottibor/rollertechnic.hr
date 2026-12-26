// Build prepends the release digest, static tools and guide routes, and their assets.
// No runtime response is ever saved. No forms, third-party URLs, file data or portal.
const prefix='rt-workshop-v1-';
const pages=new Set(Object.values(workshop.packs).flat());
const assets=new Set(workshop.assets);
// A saved language may still use earlier revision queries until its next refresh.
// Look up that exact cache key only, never mix script versions across releases.
const assetPaths=new Set(workshop.assets.map(url=>url.split('?')[0]));
const readyKey='/rt-offline-complete';
const pending=new Map();
const nameFor=lang=>prefix+lang+'-'+workshop.rev;
async function packs(lang=''){
  const names=(await caches.keys()).filter(n=>n.startsWith(prefix+(lang?lang+'-':'')));
  const ready=await Promise.all(names.map(async name=>(await caches.open(name)).match(readyKey)));
  return names.filter((_,i)=>ready[i]).reverse();
}
async function download(lang,port){
  const name=nameFor(lang);
  if ((await packs(lang)).includes(name))return;
  await caches.delete(name);
  const cache=await caches.open(name);
  const paths=[...workshop.packs[lang],...assets];
  let done=0,failed=false;
  const abort=new AbortController();
  async function next(){
    while(paths.length && !failed){
      const url=paths.pop();
      try{
        const response=await fetch(url,{credentials:'omit',cache:'reload',redirect:'error',signal:abort.signal});
        const mime=response.headers.get('content-type')||'';
        if(response.status!==200 || response.type!=='basic' || (pages.has(url)!==mime.includes('text/html')))
          throw Error('Unexpected download');
        await cache.put(url,response);
        done++;
        port?.postMessage({progress:Math.floor(100*done/(done+paths.length+1))+'%'});
      }catch{
        failed=true;abort.abort();
      }
    }
  }
  await Promise.all(Array.from({length:4},next));
  if(failed){await caches.delete(name);throw Error('Incomplete pack')}
  await cache.put(readyKey,new Response(workshop.rev));
  for(const older of await packs(lang)) if(older!==name)await caches.delete(older);
}
async function handle({op,lang},port){
  const name=nameFor(lang);
  if(op==='save'){
    if(!pending.has(lang))pending.set(lang,download(lang,port).finally(()=>pending.delete(lang)));
    await pending.get(lang);
  }else if(op==='remove'){
    await pending.get(lang);
    for(const key of await caches.keys())if(key.startsWith(prefix+lang+'-'))await caches.delete(key);
  }
  const available=await packs(lang);
  port.postMessage({saved:!!available.length,stale:available.length>0&&!available.includes(name)});
}
self.addEventListener('message',e=>{
  const p=e.ports[0],l=e.data?.lang;
  if(!p||!Object.hasOwn(workshop.packs,l)||e.origin!==location.origin||!e.source?.url)return;
  const source=new URL(e.source.url);
  if(source.origin!==location.origin||!workshop.packs[l].includes(source.pathname))return;
  e.waitUntil(handle(e.data,p).catch(()=>p.postMessage({error:true})));
});
self.addEventListener('activate',e=>e.waitUntil(clients.claim()));
async function offline(request,key){
  try{return await fetch(request)}catch(err){
    for(const name of await packs()){
      const hit=await (await caches.open(name)).match(key);
      if(hit)return hit;
    }
    throw err;
  }
}
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET'||r.headers.has('range')||r.headers.has('authorization'))return;
  const u=new URL(r.url);
  if(u.origin!==location.origin)return;
  const key=pages.has(u.pathname)?u.pathname:u.pathname+u.search;
  if(pages.has(key)||assetPaths.has(u.pathname))e.respondWith(offline(r,key));
});
