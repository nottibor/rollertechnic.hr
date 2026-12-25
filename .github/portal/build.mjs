// Build a single Worker for dashboard deployment. No credentials are bundled.
import bilingual from './supplier-locale.js';
import {build,transform} from 'esbuild';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
const here=fileURLToPath(new URL('.',import.meta.url));
const read=(p)=>readFile(resolve(here,p),'utf8');
const repo=process.env.RT_PROJECT_ROOT || resolve(here,'../..');
const {RT_ACCESS_TEAM:team,RT_ACCESS_AUD:audience,RT_ADMIN_EMAIL:administrator}=process.env;
if(!/^[a-z0-9-]+$/.test(team||'')||!/^[0-9a-f]{64}$/.test(audience||'')||
   !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(administrator||''))throw Error('Set RT_ACCESS_TEAM, RT_ACCESS_AUD and RT_ADMIN_EMAIL');
const min=async (src,loader='js')=>(await transform(src,{loader,minify:true,target:'es2022',legalComments:'inline'})).code;
const assets={
  '/index.html':['text/html',(await read('index.html')).replaceAll('<script src=', '<script data-cfasync="false" src=')],
  // Only the portal-mode entry point is deployed. No sample jobs or editor addresses.
  '/supplier':['text/html',await read('supplier.html')],
  '/supplier.js':['text/javascript',await min(bilingual(await read('supplier.js')))],
  '/supplier.css':['text/css',await min(await read('supplier.css'),'css')],
  '/trello-import.js':['text/javascript',await min(bilingual(await read('trello-import.js'),'trello'))],
  '/app.js':['text/javascript',await min(await read('app.js'))],
  '/import.js':['text/javascript',await min(await read('import.js'))],
  '/qr.js':['text/javascript',await min(await read(resolve(repo,'.github/i18n/qr.js')))],
  '/logo.svg':['image/svg+xml',await read(resolve(repo,'images/logo-new-colors.svg'))],
  '/style.css':['text/css',await min(await read('style.css'),'css')]
};
const config={origin:'https://portal.rollertechnic.hr',issuer:'https://'+team+'.cloudflareaccess.com',audience,administrator,assets};
const license=await read('node_modules/jose/LICENSE.md');
const out=await build({stdin:{contents:'import {application} from "./worker.mjs"; export default application('+JSON.stringify(config)+');',resolveDir:here},
 bundle:true,format:'esm',platform:'browser',target:'es2022',minify:true,legalComments:'inline',
 banner:{js:'/*! jose · '+license+' */'},write:false});
await mkdir(resolve(here,'dist'),{recursive:true});
await writeFile(resolve(here,'dist/worker.mjs'),out.outputFiles[0].contents);
console.log('Bundled Worker',out.outputFiles[0].contents.length,'bytes');
