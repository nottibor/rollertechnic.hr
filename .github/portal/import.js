// Browser-only reader for the public site's encrypted RTP1 snapshots.
// Return only the preview fields. The caller is responsible for explicit import.
(() => {
  'use strict';
  const limits = [90, 160, 160, 160, 160, 160, 160, 4000];
  window.openRTP = async function openRTP(file, passphrase) {
    try {
      if (!Number.isSafeInteger(file?.size) || file.size < 65 || file.size > 49152 ||
          typeof passphrase !== 'string' || !passphrase || passphrase.length > 256) throw Error();
      const token = (await file.text()).trim();
      if (token.length > 49152 || !/^RTP1\.[A-Za-z0-9_-]{60,}$/.test(token)) throw Error();

      const packed = Uint8Array.from(atob(token.slice(5).replace(/-/g, '+').replace(/_/g, '/')),
        c => c.charCodeAt(0));
      const utf8 = new TextEncoder();
      const base = await crypto.subtle.importKey('raw', utf8.encode(passphrase), 'PBKDF2', false, ['deriveKey']);
      const key = await crypto.subtle.deriveKey({
        name: 'PBKDF2', hash: 'SHA-256', iterations: 600000, salt: packed.slice(0, 16)
      }, base, {name: 'AES-GCM', length: 256}, false, ['decrypt']);
      const bytes = await crypto.subtle.decrypt({
        name: 'AES-GCM', iv: packed.slice(16, 28), additionalData: utf8.encode('RTP1'), tagLength: 128
      }, key, packed.slice(28));
      const data = JSON.parse(new TextDecoder('utf-8', {fatal: true}).decode(bytes));
      if (!Array.isArray(data) || data.length !== 10 || typeof data[0] !== 'string' ||
          !/^[A-F0-9]{16}$/.test(data[0]) || !Number.isSafeInteger(data[1]) ||
          !Number.isFinite(new Date(data[1]).valueOf()) ||
          !limits.every((max, i) => typeof data[i+2] === 'string' && data[i+2].length <= max) ||
          !data[2].trim()) throw Error();
      const [, , ref, machine, cover, hardness, size, diameter, cert, log] = data;
      return {ref, machine, cover, hardness, size, diameter, cert, log};
    } catch {
      throw Error('Check the passport file and passphrase.');
    }
  };
})();
