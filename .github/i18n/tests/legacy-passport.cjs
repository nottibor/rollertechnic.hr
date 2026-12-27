// Test-only RTP1 fixture writer. Never copied into either deployed application.
'use strict';
const {webcrypto}=require('node:crypto');
const {subtle}=webcrypto;
module.exports=async function legacyPassport(fields,passphrase){
  const salt=webcrypto.getRandomValues(new Uint8Array(16));
  const iv=webcrypto.getRandomValues(new Uint8Array(12));
  const base=await subtle.importKey('raw',Buffer.from(passphrase),'PBKDF2',false,['deriveKey']);
  const key=await subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',iterations:600000,salt},
    base,{name:'AES-GCM',length:256},false,['encrypt']);
  const data=['1234567890ABCDEF',1735732800000,...['ref','machine','cover','hardness','size','diameter','cert','log'].map(k=>fields[k]??'')];
  const sealed=await subtle.encrypt({name:'AES-GCM',iv,additionalData:Buffer.from('RTP1'),tagLength:128},
    key,Buffer.from(JSON.stringify(data)));
  const packed=Buffer.concat([salt,iv,Buffer.from(sealed)]);
  return new File(['RTP1.'+packed.toString('base64url')],'RT-1234567890ABCDEF.rtp');
};
