import {createRemoteJWKSet, jwtVerify} from 'jose';
import {api} from './api.mjs';
import {isSupplier} from './supplier-api.mjs';

const boardAssets=new Set(['/supplier','/supplier.css','/supplier.js','/trello-import.js']);

// All assets are bundled by build.mjs. Never read the application identity
// from an email header or use a request-controlled host as the issuer.
const policies={
  'Cache-Control':'private, no-store, no-transform',
  'X-Robots-Tag':'noindex, nofollow, noarchive',
  'X-Content-Type-Options':'nosniff',
  'Referrer-Policy':'no-referrer',
  'Cross-Origin-Opener-Policy':'same-origin',
  'Cross-Origin-Resource-Policy':'same-origin',
  'X-Frame-Options':'DENY',
  'Permissions-Policy':'camera=(), microphone=(), geolocation=(), payment=()',
  'Content-Security-Policy':"default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'; object-src 'none'"
};
function protect(response) {
  const headers=new Headers(response.headers);
  for(const [name,value] of Object.entries(policies)){
    if(name==='Content-Security-Policy'&&headers.has(name))continue;
    headers.set(name,value);
  }
  return new Response(response.body,{headers,status:response.status});
}
function reject(status) {
  const msg=status===401?'Sign in through Cloudflare Access.':status===503?'Portal unavailable.':'Access denied.';
  return protect(Response.json({error:msg},{status}));
}

export function application({origin,issuer,audience,administrator,assets},keys,handler=api) {
  if(!/^https:\/\/[a-z0-9.-]+$/.test(origin) || !/^https:\/\/[a-z0-9-]+\.cloudflareaccess\.com$/.test(issuer) ||
     !/^[a-f0-9]{64}$/.test(audience) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(administrator))throw Error('Missing portal configuration');
  const jwks=keys||createRemoteJWKSet(new URL(issuer+'/cdn-cgi/access/certs'),{timeoutDuration:5000});
  return {
    async fetch(request,env) {
      const {origin:dest,pathname:path}=new URL(request.url);
      if(dest!==origin)return reject(403);
      if(!['POST','GET','HEAD'].includes(request.method))return reject(405);
      const change=request.method==='POST';
      if(change && (request.headers.get('Origin')!==origin || request.headers.get('X-RT-Request')!=='portal' ||
        (request.headers.has('Sec-Fetch-Site') && request.headers.get('Sec-Fetch-Site')!=='same-origin')))return reject(403);
      const assertion=request.headers.get('Cf-Access-Jwt-Assertion');
      if(!assertion || assertion.length>16384)return reject(401);
      let email;
      try {
        const {payload}=await jwtVerify(assertion,jwks,{
          issuer,audience,algorithms:['RS256'],requiredClaims:['exp','iat','sub','email'],clockTolerance:5
        });
        if(payload.type!=='app' || typeof payload.email!=='string'||!payload.email||!payload.sub)return reject(401);
        email=payload.email.trim().toLowerCase();
      } catch { return reject(401); }

      try {
        const bindings={DB:env.DB,FILES:env.FILES,ADMIN_EMAIL:administrator,SUPPLIER_EMAILS:env.SUPPLIER_ACCESS==='enabled'?(env.SUPPLIER_EMAILS||''):''};
        const supplier=isSupplier(bindings,email);
        const board=boardAssets.has(path) || path==='/api/supplier';
        if(board && !supplier && email!==administrator.trim().toLowerCase())return reject(403);
        if (path.startsWith('/api/')) {
          if (request.method==='HEAD')return reject(405);
          if (supplier && !board)return reject(403);
          if (!bindings.DB || (!board && !bindings.FILES))return reject(503);
          return protect(await handler(request,bindings,email));
        }
        if(change)return reject(405);
        if(path==='/logout')return protect(Response.redirect(origin+'/cdn-cgi/access/logout',302));
        if(path==='/demo.js' || path==='/supplier.html')return reject(404);
        if(supplier && path!=='/logo.svg') {
          if(path!=='/' && !board)return reject(403);
          // Deny conflicting customer identities before serving the board UI.
          // The API repeats this check inside the actual board read/write.
          if(await bindings.DB.prepare('SELECT 1 FROM rt_members WHERE email=? COLLATE NOCASE').bind(email).first())return reject(403);
          if(path==='/')return protect(Response.redirect(origin+'/supplier',302));
        }
        const file=path==='/'||/^\/r\/[0-9a-f-]{36}$/.test(path)?'/index.html':path;
        if(!Object.hasOwn(assets,file))return reject(404);
        const [type,body]=assets[file];
        return protect(new Response(request.method==='HEAD'?null:body,{headers:{'Content-Type':type+'; charset=utf-8'}}));
      } catch {return reject(503);}
    }
  };
}
