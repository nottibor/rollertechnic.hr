// A passport is a versioned, immutable snapshot. Never send it to a server.
// RTP1: base64url(salt[16] || GCM nonce[12] || encrypted UTF-8 JSON and tag).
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
  let pending = '', current = '', dirty = false, active = false, epoch = 0;
  const bytes = size => crypto.getRandomValues(new Uint8Array(size));
  function id() {
    return Array.from(bytes(8),n => n.toString(16).padStart(2,'0')).join('').toUpperCase();
  }
  function fail(message) {
    el('error').textContent = message;
    el('error').focus();
  }
  async function key(pass,salt) {
    const base = await crypto.subtle.importKey('raw',utf8.encode(pass),'PBKDF2',false,['deriveKey']);
    return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:600000,hash:'SHA-256'},
      base,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
  }
  const params = iv => ({name:'AES-GCM',iv,additionalData:utf8.encode('RTP1'),tagLength:128});
  async function encrypt(record,pass) {
    const salt = bytes(16), iv = bytes(12);
    const cipher = new Uint8Array(await crypto.subtle.encrypt(params(iv),await key(pass,salt),
      utf8.encode(JSON.stringify(record))));
    const packed = new Uint8Array(28+cipher.length);
    packed.set(salt);
    packed.set(iv,16);
    packed.set(cipher,28);
    return 'RTP1.'+btoa(String.fromCharCode(...packed)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
  }
  function valid(token) {
    return typeof token === 'string' && token.length <= 49152 && /^RTP1\.[\w-]{60,}$/.test(token);
  }
  async function decrypt(token,pass) {
    if (!valid(token)) throw Error();
    const buf = Uint8Array.from(atob(token.slice(5).replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
    const plain = await crypto.subtle.decrypt(params(buf.slice(16,28)),await key(pass,buf.slice(0,16)),buf.slice(28));
    const record = JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(plain));
    if (!Array.isArray(record) || record.length !== 10 || !/^[0-9A-F]{16}$/.test(record[0]) ||
        !Number.isSafeInteger(record[1]) || isNaN(new Date(record[1]).valueOf()) ||
        !fields.every((k,i)=>typeof record[i+2] === 'string' && record[i+2].length <= el(k).maxLength) ||
        !record[2].trim()) throw Error();
    return record;
  }
  function clearOutput() {
    el('output').hidden = true;
    el('code').replaceChildren();
    el('download').removeAttribute('href');
    el('label').textContent = '';
    root.querySelector('.et-manual')?.remove();
  }
  function reset(token='') {
    epoch++;
    pending = token;
    active = dirty = false;
    current = '';
    clearOutput();
    for (const k of [...fields,'pw','confirm','key','file']) el(k).value = '';
    el('store').checked = false;
    el('gate').hidden = !token;
    el('editor').hidden = !!token;
    el('title').textContent = t.new;
    el('error').textContent = '';
    busy(false);
  }
  function busy(state) {
    active = state;
    el('editor').disabled = el('unlock').disabled = el('key').disabled = state;
    el('library').inert = state;
    root.setAttribute('aria-busy',String(state));
  }
  const discard = () => !active && (!dirty || window.confirm(t.discard));
  function open(token) {
    if (!valid(token)) return fail(t.bad);
    if (!discard()) return;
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
    } catch { el('store').disabled = true; }
  }
  function show(record,token) {
    current = record[0];
    const ref = 'RT-'+current;
    el('title').textContent = ref;
    el('label').textContent = ref+' · '+new Date(record[1]).toLocaleDateString(document.documentElement.lang);
    el('download').download = ref+'.rtp';
    el('download').href = 'data:application/octet-stream;charset=us-ascii,'+token;
    el('output').hidden = false;
    el('code').replaceChildren();
    const url = location.origin + location.pathname + '#rt=' + token;
    try {
      if (url.length > 1450) throw Error();
      const qr = window.qrcode(0,'M');
      qr.addData(url,'Byte');
      qr.make();
      // The library builds SVG from the binary matrix only, with no text attributes.
      const svg = new DOMParser().parseFromString(qr.createSvgTag(3,12),'image/svg+xml').documentElement;
      if (svg.localName !== 'svg') throw Error();
      svg.setAttribute('aria-label','QR · '+ref);
      svg.setAttribute('role','img');
      el('code').append(document.importNode(svg,true));
      el('print').hidden = false;
    } catch {
      el('code').textContent = t.large;
      el('print').hidden = true;
    }
    el('output').setAttribute('tabindex','-1');
    el('output').focus();
  }
  el('save').onclick = async () => {
    if (active) return;
    const pass = el('pw').value;
    if (!el('id').value.trim() || [...pass.trim()].length < 12 || pass !== el('confirm').value) return fail(t.error);
    const generation = epoch;
    const record = [current || id(),Date.now(),...fields.map(k=>el(k).value.trim())];
    busy(true);
    el('error').textContent = '';
    try {
      const token = await encrypt(record,pass);
      if (generation !== epoch) return;
      show(record,token);
      dirty = true;
      if (el('store').checked) {
        try {
          localStorage.setItem(prefix+record[1]+'-'+record[0],token);
          dirty = false;
          list();
        } catch { fail(t.lost); }
      }
    } catch { fail(t.unavailable); }
    finally {
      if (generation === epoch) {
        el('pw').value = el('confirm').value = '';
        busy(false);
      }
    }
  };
  el('unlock').onclick = async () => {
    if (active || !pending) return;
    const token = pending, generation = epoch;
    busy(true);
    try {
      const record = await decrypt(token,el('key').value);
      if (generation !== epoch) return;
      reset();
      fields.forEach((k,i)=> { el(k).value = record[i+2]; });
      show(record,token);
    } catch { if (generation === epoch) fail(t.bad); }
    finally { if (generation === epoch) { el('key').value = ''; busy(false); } }
  };
  el('key').onkeydown = e => { if (e.key==='Enter') el('unlock').click(); };
  el('editor').oninput = e => {
    el('error').textContent = '';
    if (fields.some(k=>e.target===el(k))) {
      dirty = true;
      clearOutput();
    }
  };
  for (const name of ['new','blank','lock']) el(name).onclick = () => {
    if (discard()) { reset(); el('id').focus(); }
  };
  el('open').onclick = () => el('file').click();
  el('file').onchange = async e => {
    const file = e.target.files[0], generation = epoch;
    e.target.value = '';
    if (!file) return;
    try {
      if (file.size > 49152) throw Error();
      const token = (await file.text()).trim();
      if (epoch === generation) open(token);
    } catch { fail(t.bad); }
  };
  el('print').onclick = () => {
    const svg = el('code').querySelector('svg');
    if (!svg) return;
    const area = document.createElement('section');
    area.className = 'et-print';
    const label = document.createElement('h2');
    label.textContent = 'Roller Technic · '+el('label').textContent;
    area.append(label,svg.cloneNode(true));
    document.body.append(area);
    document.body.classList.add('et-qr-print');
    try { window.print(); } finally {
      document.body.classList.remove('et-qr-print');
      area.remove();
    }
  };
  window.rtTools.attach(root,() => {
    if (!el('id').value.trim()) { el('id').reportValidity(); el('id').focus(); return ''; }
    return fields.slice(0,6).filter(k=>el(k).value.trim()).map(k=>t[k]+' · '+el(k).value.trim()).join('\n');
  });
  window.addEventListener('pagehide',() => reset());
  window.addEventListener('storage',list);
  el('fallback').hidden = true;
  el('library').hidden = false;
  reset();
  list();
  if (incoming) open(incoming);
})();
