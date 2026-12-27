// Read-only viewer for existing encrypted RTP1 files, browser copies and printed links.
// New records are created only in the signed-in portal.
(() => {
  'use strict';
  const root = document.getElementById('rt-passport');
  if (!root) return;
  const el = id => document.getElementById('rp-'+id);
  const t = JSON.parse(root.dataset.labels);
  const fields = ['id','machine','cover','hardness','size','diameter','cert','log'];
  const prefix = 'rt-passport-v1-';
  const incoming = location.hash.startsWith('#rt=') ? location.hash.slice(4) : '';
  if (incoming) history.replaceState(history.state,'',location.pathname + location.search);
  if (!window.crypto?.subtle || !window.TextEncoder || !window.TextDecoder) return;
  const utf8 = new TextEncoder();
  let pending = '', preview = null, active = false, epoch = 0;
  const limits = [90,160,160,160,160,160,160,4000];
  function fail(message) {
    el('error').textContent = message;
    el('error').focus();
  }
  async function key(pass,salt) {
    const base = await crypto.subtle.importKey('raw',utf8.encode(pass),'PBKDF2',false,['deriveKey']);
    return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:600000,hash:'SHA-256'},
      base,{name:'AES-GCM',length:256},false,['decrypt']);
  }
  const params = iv => ({name:'AES-GCM',iv,additionalData:utf8.encode('RTP1'),tagLength:128});
  function valid(token) {
    return typeof token === 'string' && token.length <= 49152 && /^RTP1\.[\w-]{60,}$/.test(token);
  }
  async function decrypt(token,pass) {
    if (!valid(token)) throw Error();
    const buf = Uint8Array.from(atob(token.slice(5).replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
    const plain = await crypto.subtle.decrypt(params(buf.slice(16,28)),await key(pass,buf.slice(0,16)),buf.slice(28));
    const record = JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(plain));
    if (!Array.isArray(record) || record.length !== 10 || typeof record[0] !== 'string' || !/^[0-9A-F]{16}$/.test(record[0]) ||
        !Number.isSafeInteger(record[1]) || isNaN(new Date(record[1]).valueOf()) ||
        !fields.every((k,i)=>typeof record[i+2] === 'string' && record[i+2].length <= limits[i]) ||
        !record[2].trim()) throw Error();
    return record;
  }
  function reset(token='') {
    epoch++;
    pending = token;
    preview = null;
    el('output').hidden = true;
    el('details').replaceChildren();
    el('download').removeAttribute('href');
    el('download').removeAttribute('download');
    el('label').textContent = '';
    root.querySelector('.et-manual')?.remove();
    el('key').value = el('file').value = '';
    el('gate').hidden = !token;
    el('error').textContent = '';
    busy(false);
  }
  function busy(state) {
    active = state;
    el('unlock').disabled = el('key').disabled = state;
    el('library').inert = state;
    root.setAttribute('aria-busy',String(state));
  }
  function open(token) {
    if (active) return;
    if (!valid(token)) return fail(t.bad);
    reset(token);
    el('key').focus();
  }
  function list() {
    const target = el('list');
    target.replaceChildren();
    try {
      const keys = Object.keys(localStorage).filter(k => k.startsWith(prefix) &&
        /^\d{13}-[0-9A-F]{16}$/.test(k.slice(prefix.length))).sort().reverse();
      for (const k of keys) {
        const [stamp, ref] = k.slice(prefix.length).split('-');
        const li = document.createElement('li');
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'et-btn';
        button.textContent = 'RT-'+ref+' · '+new Date(+stamp).toLocaleString(document.documentElement.lang);
        button.onclick = () => {
          try { open(localStorage.getItem(k)); } catch { fail(t.bad); }
        };
        const remove = button.cloneNode(false);
        remove.textContent = t.remove;
        remove.onclick = () => {
          if (active || !window.confirm(t.ask)) return;
          try { localStorage.removeItem(k); list(); } catch { fail(t.lost); }
        };
        li.append(button,remove);
        target.append(li);
      }
    } catch { /* File and QR access still work if storage is disabled. */ }
  }
  function show(record,token) {
    const ref = 'RT-'+record[0];
    preview = record.slice(2);
    el('label').textContent = ref+' · '+new Date(record[1]).toLocaleDateString(document.documentElement.lang);
    el('download').download = ref+'.rtp';
    el('download').href = 'data:application/octet-stream;charset=us-ascii,'+token;
    fields.forEach((key,i)=>{
      if (!preview[i].trim()) return;
      const dt = document.createElement('dt'), dd = document.createElement('dd');
      dt.textContent = t[key];
      dd.textContent = preview[i];
      el('details').append(dt,dd);
    });
    el('output').hidden = false;
    el('label').focus();
  }
  el('unlock').onclick = async () => {
    if (active || !pending) return;
    const token = pending, generation = epoch;
    busy(true);
    try {
      const record = await decrypt(token,el('key').value);
      if (generation !== epoch) return;
      reset();
      show(record,token);
    } catch { if (generation === epoch) fail(t.bad); }
    finally { if (generation === epoch) { el('key').value = ''; busy(false); } }
  };
  el('key').onkeydown = e => { if (e.key==='Enter') el('unlock').click(); };
  el('cancel').onclick = el('lock').onclick = () => {
    reset();
    el('open').focus();
  };
  el('open').onclick = () => el('file').click();
  el('file').onchange = async e => {
    const file = e.target.files[0], generation = epoch;
    e.target.value = '';
    if (!file) return;
    try {
      if (!Number.isSafeInteger(file.size) || file.size < 65 || file.size > 49152) throw Error();
      const token = (await file.text()).trim();
      if (epoch === generation) open(token);
    } catch { if(epoch===generation)fail(t.bad); }
  };
  window.rtTools.attach(root,() => {
    if (!preview) return '';
    return fields.slice(0,6).flatMap((k,i)=>preview[i].trim()?[t[k]+' · '+preview[i].trim()]:[]).join('\n');
  });
  window.addEventListener('pagehide',() => reset());
  window.addEventListener('storage',list);
  el('fallback').hidden = true;
  el('library').hidden = false;
  reset();
  list();
  if (incoming) open(incoming);
})();
