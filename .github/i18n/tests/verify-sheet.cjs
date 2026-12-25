// Offline parser tests. Node 22.15+ provides native raw DEFLATE and CRC32.
'use strict';
const {test,after}=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const {deflateRawSync,crc32}=require('node:zlib');
const {JSDOM}=require('jsdom');
const w=new JSDOM('').window;
after(()=>w.close());
const source=process.env.RT_ROOT
  ? join(process.env.RT_ROOT,'js/sheet.js') : join(__dirname,'../sheet.js');
new Function('window','DOMParser',readFileSync(source,'utf8'))(w,w.DOMParser);
const read=(value,type='csv')=>w.rtReadSheet(new File([value],'sheet.'+type));

test('CSV, TSV, UTF-8 BOM, decimal commas, quoted cells and embedded newlines',async()=>{
  const header=['Ref','Qty','Service','Note'];
  assert.deepEqual(await read('\uFEFFRef,Qty,Service,Note\r\n"Č-1",4,"Finish, ""smooth""","A\nB"\r\n'),
    [header,['Č-1','4','Finish, "smooth"','A\nB']]);
  assert.deepEqual(await read('Ref;Qty;Service;Note\n;; ;\n辊;3;;0,8;;;;'),[header,['辊','3','','0,8']]);
  assert.deepEqual(await read('sep=;\nRef;Qty;Service;Note\nR1;1;Finish;'),[header,['R1','1','Finish']]);
  assert.deepEqual(await read('Ref\tQty\tService\tNote\nX\t2\tA,B\t0,8','TSV'),[header,['X','2','A,B','0,8']]);
  assert.equal((await read('a,b,c,d\n'.repeat(21))).length,21);
});
test('Reject malformed records, formulas, unusable files and excess data',async()=>{
  for(const value of ['','  \n,,,','"open','a,b,"broken"x','bad"quote',Buffer.from([255]),
      'a,b,c,d,e','A,B\n'.repeat(22),'A,=SUM(B2)','A,"  @SUM(C1)"','A, +1*5',Buffer.alloc(2097153)]) {
    await assert.rejects(read(value));
  }
  await assert.rejects(read('a,b,c,d','xls'));
});

// Build both stored and DEFLATE fixtures with real central directory offsets.
// First listed worksheet has a noncanonical path, and the second is deliberately invalid.
function fixture(rows,{compressed=true,shared='<si><r><t>R</t></r><r><t>2</t></r></si>',
    lengthDelta=0,crcDelta=0,external=false}={}) {
  const entries={
    'xl/workbook.xml':'<workbook xmlns:r="urn:rel"><sheets><sheet r:id="s2"/><sheet r:id="s1"/></sheets></workbook>',
    'xl/_rels/workbook.xml.rels':'<Relationships>'+
      '<Relationship Id="s1" Type="office/worksheet" Target="worksheets/sheet1.xml"/>'+
      '<Relationship Id="s2" Type="office/worksheet" '+(external?'TargetMode="External" ':'')+'Target="/xl/worksheets/first.xml"/>'+
      '<Relationship Id="t" Type="office/sharedStrings" Target="sharedStrings.xml"/></Relationships>',
    'xl/sharedStrings.xml':'<sst>'+shared+'</sst>',
    'xl/worksheets/sheet1.xml':'unreadable',
    'xl/worksheets/first.xml':'<worksheet><sheetData>'+rows+'</sheetData></worksheet>'
  };
  const data=[],central=[];
  let offset=0;
  for(const [name,xml] of Object.entries(entries)){
    const bytes=Buffer.from(xml),packed=compressed?deflateRawSync(bytes):bytes;
    const local=Buffer.alloc(30+name.length),record=Buffer.alloc(46+name.length);
    local.writeUInt32LE(0x04034b50,0);local.writeUInt16LE(20,4);
    local.writeUInt16LE(compressed?8:0,8);
    local.writeUInt32LE((crc32(bytes)+crcDelta)>>>0,14);
    local.writeUInt32LE(packed.length,18);
    local.writeUInt32LE(bytes.length+lengthDelta,22);
    local.writeUInt16LE(name.length,26);local.write(name,30);
    record.writeUInt32LE(0x02014b50,0);
    local.copy(record,6,4,28);
    record.writeUInt32LE(offset,42);record.write(name,46);
    data.push(local,packed);central.push(record);
    offset+=local.length+packed.length;
  }
  const end=Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50,0);
  end.writeUInt16LE(central.length,8);end.writeUInt16LE(central.length,10);
  end.writeUInt32LE(Buffer.concat(central).length,12);end.writeUInt32LE(offset,16);
  return Buffer.concat([...data,...central,end]);
}
test('First XLSX worksheet, shared and rich strings, inline text, sparse cells, empty rows',async()=>{
  const rows='<row><c r="A1" t="inlineStr"><is><t>Ref</t></is></c><c t="str"><v>Qty</v></c></row>'+
    '<row/><row><c r="A3" t="s"><v>0</v></c><c r="B3"><v>4</v></c>'+
    '<c r="D3" t="inlineStr"><is><t>Ø145 &amp; 2_x000A_Č</t></is></c><c r="AA3"/></row>';
  for(const compressed of [true,false]){
    assert.deepEqual(await read(fixture(rows,{compressed}),'XLSX'),
      [['Ref','Qty'],['R2','4','','Ø145 & 2\nČ']]);
  }
});
test('Reject formula results, ambiguous rows, invalid references and unsafe XLSX payloads',async()=>{
  for(const rows of ['<row><c><f>1+1</f><v>2</v></c></row>','<row><c r="E1"><v>2</v></c></row>',
    '<row><c t="s"><v>9</v></c></row>','<row><c t="str"><v>=1+1</v></c></row>',
    '<row><c><v>1</v></c></row>'.repeat(22),'<!DOCTYPE a>','<row>'.repeat(24000)]){
    await assert.rejects(read(fixture(rows),'xlsx'));
  }
  for(const opts of [{external:true},{crcDelta:1},{lengthDelta:1},{lengthDelta:-1},
      {lengthDelta:2097152},{shared:'<si><t>'+'z'.repeat(300000)+'</t></si>'}]){
    await assert.rejects(read(fixture('<row><c><v>42</v></c></row>',opts),'xlsx'));
  }
  await assert.rejects(read(Buffer.from([0,1]),'xlsx'));
});
