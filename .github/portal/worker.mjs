import {createRemoteJWKSet, jwtVerify} from 'jose';
import {api,activeCompany,scheduledMail} from './api.mjs';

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
  'Content-Security-Policy':"default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; font-src 'self'; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'; object-src 'none'"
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
    // Cron is an internal trigger. Never expose a mail dispatch endpoint.
    async scheduled(_event,env,execution) {
      execution.waitUntil(scheduledMail({DB:env.DB,ADMIN_EMAIL:administrator,RESEND_API_KEY:env.RESEND_API_KEY}));
    },
    async fetch(request,env,execution) {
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
        const bindings={DB:env.DB,FILES:env.FILES,ADMIN_EMAIL:administrator,
          RESEND_API_KEY:env.RESEND_API_KEY,MANUAL_ACCESS:env.AUTO_ACCESS!=='enabled'};
        if(path==='/api/seed'||path==='/api/supplier')return reject(404);
        if (path.startsWith('/api/')) {
          if (request.method==='HEAD')return reject(405);
          if (!bindings.DB || !bindings.FILES)return reject(503);
          return protect(await handler(request,bindings,email,execution));
        }
        if(change)return reject(405);
        if(path==='/logout')return protect(Response.redirect(origin+'/cdn-cgi/access/logout',302));
        if(path==='/supplier'||path==='/supplier/')return protect(Response.redirect(origin+'/',302));
        const file=path==='/'||/^\/r\/[0-9a-f-]{36}$/.test(path)?'/index.html':path;
        if(!Object.hasOwn(assets,file))return reject(404);
        // A valid Access session proves the address only. Never serve the
        // customer application to an unassigned, revoked or deleted identity.
        if(email!==administrator.trim().toLowerCase()){
          if(!bindings.DB)return reject(503);
          if(!await bindings.DB.prepare(activeCompany).bind(email).first()){
            if(file!=='/index.html')return reject(403);
            return protect(new Response(request.method==='HEAD'?null:
              '<!doctype html><html lang="hr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'+
              '<title>My Roller Technic</title><main><h1>My Roller Technic</h1><p>Za ovu adresu nije odobren pristup. Prijavite se adresom na koju ste primili pozivnicu.</p>'+
              '<p lang="en">Access is unavailable. Sign in with the email address that received your invitation.</p>'+
              '<p lang="de">Kein Zugriff. Melden Sie sich mit der E-Mail-Adresse an, an die Ihre Einladung gesendet wurde.</p>'+
              '<p lang="it">Accesso non autorizzato. Accedi con l’indirizzo email a cui è stato inviato l’invito.</p>'+
              '<p lang="zh-Hans">无权访问。请使用收到邀请的邮箱地址登录。</p>'+
              '<p lang="fr">Accès refusé. Connectez-vous avec l’adresse e-mail qui a reçu votre invitation.</p>'+
              '<p lang="es">Acceso denegado. Inicie sesión con la dirección de correo que recibió la invitación.</p>'+
              '<p lang="pl">Brak dostępu. Zaloguj się adresem e-mail, na który wysłano zaproszenie.</p>'+
              '<p lang="sr-Cyrl">Приступ није одобрен. Пријавите се имејл адресом на коју сте примили позивницу.</p>'+
              '<a href="/logout">Odjava / Sign out / Abmelden / Esci / 退出登录 / Déconnexion / Cerrar sesión / Wyloguj się / Одјава</a></main></html>',{status:403,headers:{'Content-Type':'text/html; charset=utf-8'}}));
          }
        }
        const [type,body,encoding]=assets[file];
        const binary=encoding==='base64';
        const payload=request.method==='HEAD'?null:binary?Uint8Array.from(atob(body),c=>c.charCodeAt(0)):body;
        return protect(new Response(payload,{headers:{'Content-Type':binary?type:type+'; charset=utf-8'}}));
      } catch {return reject(503);}
    }
  };
}
