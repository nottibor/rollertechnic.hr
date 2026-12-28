// Build a single Worker for dashboard deployment. No credentials are bundled.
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
// Serve licensed Inter and site icons from the same authenticated origin.
const font='node_modules/@fontsource-variable/inter/';
const binary=async (path,type)=>[type,(await readFile(resolve(here,path))).toString('base64'),'base64'];
const assets={
  '/inter-latin.woff2':await binary(font+'files/inter-latin-wght-normal.woff2','font/woff2'),
  '/inter-latin-ext.woff2':await binary(font+'files/inter-latin-ext-wght-normal.woff2','font/woff2'),
  '/inter-cyrillic.woff2':await binary(font+'files/inter-cyrillic-wght-normal.woff2','font/woff2'),
  '/rt-flags.woff':await binary(resolve(repo,'fonts/rt-flags.woff'),'font/woff'),
  '/rt-flags-license.txt':['text/plain',await read(resolve(repo,'fonts/rt-flags-license.txt'))],
  '/inter-license.txt':['text/plain',await read(font+'LICENSE')],
  '/images/favicon.png':await binary(resolve(repo,'images/favicon.png'),'image/png'),
  '/images/webclip.png':await binary(resolve(repo,'images/webclip.png'),'image/png'),
  '/index.html':['text/html',(await read('index.html')).replaceAll('<script src=', '<script data-cfasync="false" src=')],
  '/app.js':['text/javascript',await min(await read('locales.js')+'\n'+await read('fleet-ui.js')+'\n'+await read('../i18n/eye-form.js')+'\n'+await read('board.js')+'\n'+await read('safety.js')+'\n'+await read('app.js'))],
  '/import.js':['text/javascript',await min(await read('import.js'))],
  '/qr.js':['text/javascript',await min(await read(resolve(repo,'.github/i18n/qr.js')))],
  '/logo.svg':['image/svg+xml',await read(resolve(repo,'images/logo-new-colors.svg'))],
  '/style.css':['text/css',await min(await read('style.css')+'\n'+await read('fleet.css')+'\n'+await read('../i18n/eye-form.css')+'\n'+await read('safety.css')+'\n'+await read('board.css'),'css')]
};
const config={origin:'https://portal.rollertechnic.hr',issuer:'https://'+team+'.cloudflareaccess.com',audience,administrator,assets};
const license=await read('node_modules/jose/LICENSE.md');
const out=await build({stdin:{contents:'import {application} from "./worker.mjs"; export {QuoteIntake} from "./intake.mjs"; export default application('+JSON.stringify(config)+');',resolveDir:here},
 bundle:true,external:['cloudflare:workers'],format:'esm',platform:'browser',target:'es2022',minify:true,legalComments:'inline',
 banner:{js:'/*! jose · '+license+' */'},write:false});
await mkdir(resolve(here,'dist'),{recursive:true});
await writeFile(resolve(here,'dist/worker.mjs'),out.outputFiles[0].contents);
console.log('Bundled Worker',out.outputFiles[0].contents.length,'bytes');
