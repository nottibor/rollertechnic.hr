// Read a small customer list locally. No external URLs are resolved, no formulas
// evaluated and no strings from the workbook are interpreted as HTML.
(() => {
  'use strict';
  const MiB = 1024 * 1024;
  const utf8 = bytes => new TextDecoder('utf-8',{fatal:true}).decode(bytes);
  function requireValid(ok) {
    if (!ok) throw Error('Unsupported spreadsheet');
  }

  // A:D only. Keep interior blanks to avoid assigning values to the wrong column.
  function append(rows, row) {
    while (row.length && !row[row.length-1].trim()) row.pop();
    if (!row.length) return;
    requireValid(row.length <= 4 && rows.length < 21);
    for (const value of row) {
      const s = value.trimStart();
      requireValid(!/^[=+@-]/.test(s) || /^[+-]?(?:\d+(?:[.,]\d*)?|[.,]\d+)(?:e[+-]?\d+)?$/i.test(s.trim()));
    }
    rows.push(row);
  }

  function delimited(text, tsv) {
    requireValid(!/[\x00-\x08\x0b\x0c\x0e-\x1f]/.test(text));
    let sep = tsv ? '\t' : '';
    const directive = text.match(/^sep=([,;\t])(?:\r\n|\r|\n)/i);
    if (directive) {
      sep = directive[1];
      text = text.slice(directive[0].length);
    }
    if (!sep) {
      // Count only separators outside quoted fields on the first nonblank record.
      const counts = new Map([['\t',0],[';',0],[',',0]]);
      let quoted = false, started = false;
      for (const c of text) {
        if (!quoted && (c === '\n' || c === '\r') && started) break;
        if (c.trim()) started = true;
        if (c === '"') quoted = !quoted;
        else if (!quoted && counts.has(c)) counts.set(c,counts.get(c)+1);
      }
      sep = [...counts].sort((a,b)=>b[1]-a[1])[0][0];
    }
    const rows = [];
    let i = 0, row = [], col = 0;
    while (i < text.length) {
      let field;
      if (text[i] === '"') {
        const start = ++i;
        for (;;) {
          i = text.indexOf('"',i);
          requireValid(i !== -1);
          if (text[i+1] !== '"') break;
          i += 2;
        }
        field = text.slice(start,i++).replace(/""/g,'"');
        while (text[i] === ' ') i++;
      } else {
        const start = i;
        while (i < text.length && text[i] !== sep && text[i] !== '\n' && text[i] !== '\r') {
          requireValid(text[i] !== '"');
          i++;
        }
        field = text.slice(start,i);
      }
      if (col < 4) row.push(field);
      else requireValid(!field.trim());
      col++;
      if (text[i] === sep) { i++; continue; }
      requireValid(i === text.length || text[i] === '\r' || text[i] === '\n');
      if (text[i] === '\r') i++;
      if (text[i] === '\n') i++;
      append(rows,row);
      row = []; col = 0;
    }
    append(rows,row);
    return rows;
  }

  const crcTable = Array.from({length:256},(_,n)=>{
    for(let i=0;i<8;i++) n = (n >>> 1) ^ (n & 1 ? 0xedb88320 : 0);
    return n;
  });
  function checksum(bytes) {
    let n = -1;
    for(const byte of bytes) n = (n >>> 8) ^ crcTable[(n ^ byte) & 255];
    return (n ^ -1) >>> 0;
  }

  // Read only the referenced XML entries of a conventional single-disk ZIP.
  // Check the actual inflate output as well as the declared size in the directory.
  function zip(bytes) {
    const view = new DataView(bytes.buffer,bytes.byteOffset,bytes.length);
    const u16 = p => view.getUint16(p,true), u32 = p => view.getUint32(p,true);
    let end = bytes.length - 22;
    const min = Math.max(0,end-65535);
    while (end >= min && (u32(end) !== 0x06054b50 || end+22+u16(end+20) !== bytes.length)) end--;
    requireValid(end >= min && u32(end+4) === 0);
    const count = u16(end+10);
    let p = u32(end+16);
    requireValid(count > 0 && count <= 1024 && count === u16(end+8) && p+u32(end+12) === end);
    const files = new Map();
    for (let i=0;i<count;i++) {
      requireValid(p+46 <= end && u32(p) === 0x02014b50);
      const n = u16(p+28), name = utf8(bytes.subarray(p+46,p+46+n));
      requireValid(n > 0 && n <= 1024 && !files.has(name));
      files.set(name,{flags:u16(p+8),method:u16(p+10),crc:u32(p+16),size:u32(p+20),length:u32(p+24),offset:u32(p+42)});
      p += 46+n+u16(p+30)+u16(p+32);
    }
    requireValid(p === end);
    let budget = 4*MiB;
    return async name => {
      const entry = files.get(name);
      requireValid(entry);
      const {flags,method,crc,size,length,offset} = entry;
      requireValid(!(flags & 1) && (method === 0 || method === 8));
      requireValid(length <= 2*MiB && length <= budget && length <= Math.max(65536,200*size));
      budget -= length;
      requireValid(offset+30 <= end && u32(offset) === 0x04034b50 && u16(offset+8) === method && u16(offset+6) === flags);
      const start = offset+30+u16(offset+26)+u16(offset+28);
      requireValid(start+size <= u32(end+16) && utf8(bytes.subarray(offset+30,offset+30+u16(offset+26))) === name);
      const src = bytes.subarray(start,start+size);
      let result = src;
      if (method === 8) {
        const reader = new Blob([src]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader();
        result = new Uint8Array(length);
        let cursor = 0;
        try {
          for (;;) {
            const {done,value} = await reader.read();
            if (done) break;
            requireValid(value.length <= length-cursor);
            result.set(value,cursor);
            cursor += value.length;
          }
        } finally { await reader.cancel(); }
        requireValid(cursor === length);
      }
      requireValid(result.length === length && checksum(result) === crc);
      const text = utf8(result);
      requireValid(!/<!DOCTYPE|<!ENTITY/i.test(text));
      // Avoid large DOMs, even if an input has many tiny or empty tags.
      let tags = 0;
      for (let i=0;i<text.length;i++) if (text[i] === '<') requireValid(++tags < 40000);
      const xml = new DOMParser().parseFromString(text,'application/xml');
      requireValid(!xml.getElementsByTagNameNS('*','parsererror').length);
      return xml.documentElement;
    };
  }

  const children = (el,tag) => Array.from(el.children).filter(node=>node.localName === tag);
  const elements = (el,tag) => Array.from(el.getElementsByTagNameNS('*',tag));
  function stringValue(el) {
    // Include inline and rich-text runs, excluding phonetic annotations.
    const value = Array.from(el.children).map(child=>{
      if (child.localName === 't') return child.textContent;
      if (child.localName === 'r') return children(child,'t').map(t=>t.textContent).join('');
      return '';
    }).join('');
    return value.replace(/_x([0-9a-f]{4})_/gi,(_,hex)=>String.fromCharCode(parseInt(hex,16)));
  }
  async function workbook(bytes) {
    const read = zip(bytes);
    const book = await read('xl/workbook.xml');
    const links = await read('xl/_rels/workbook.xml.rels');
    requireValid(book.localName === 'workbook' && links.localName === 'Relationships');
    const first = elements(book,'sheet')[0];
    const id = Array.from(first.attributes).find(attr => attr.localName === 'id')?.value;
    const rels = children(links,'Relationship');
    function part(rel) {
      requireValid(rel && rel.getAttribute('TargetMode') !== 'External');
      const target = rel.getAttribute('Target') || '';
      requireValid(!/[:\\?#]/.test(target) && !target.split('/').includes('..'));
      return read(target.startsWith('/') ? target.slice(1) : 'xl/'+target.replace(/^\.\//,''));
    }
    const sheet = rels.find(r=>r.getAttribute('Id')===id);
    requireValid(id && sheet && /\/worksheet$/.test(sheet.getAttribute('Type')));
    const xml = await part(sheet);
    requireValid(xml.localName === 'worksheet' && !elements(xml,'f').length);
    const shared = rels.find(r=>/\/sharedStrings$/.test(r.getAttribute('Type')));
    const strings = shared ? children(await part(shared),'si').map(stringValue) : [];
    const data = children(xml,'sheetData')[0];
    requireValid(data);
    const rows = [];
    for (const line of children(data,'row')) {
      const row = [];
      let col = -1;
      for (const cell of children(line,'c')) {
        const ref = cell.getAttribute('r');
        if (ref) {
          const label = /^([A-Z]{1,3})[1-9]\d*$/.exec(ref);
          requireValid(label);
          const next = Array.from(label[1]).reduce((acc,c)=>acc*26+c.charCodeAt(0)-64,0)-1;
          requireValid(next > col);
          col = next;
        } else col++;
        const type = cell.getAttribute('t') || 'n';
        let value = children(cell,'v')[0]?.textContent || '';
        if (type === 's') {
          requireValid(/^\d+$/.test(value) && Number(value) < strings.length);
          value = strings[Number(value)];
        } else if (type === 'inlineStr') {
          const inline = children(cell,'is')[0];
          value = inline ? stringValue(inline) : '';
        } else requireValid(['n','str','b','d'].includes(type));
        if (!value.trim()) continue;
        requireValid(col < 4);
        while (row.length < col) row.push('');
        row.push(value);
      }
      append(rows,row);
    }
    return rows;
  }

  window.rtReadSheet = async file => {
    requireValid(file.size > 0 && file.size <= 2*MiB && /\.(csv|tsv|xlsx)$/i.test(file.name));
    const bytes = new Uint8Array(await file.arrayBuffer());
    requireValid(bytes.length === file.size);
    const rows = /\.xlsx$/i.test(file.name) ? await workbook(bytes) : delimited(utf8(bytes),/\.tsv$/i.test(file.name));
    requireValid(rows.length);
    return rows;
  };
})();
