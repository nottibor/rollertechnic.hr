// Offline checks on generated pages. No third-party CAD files or network needed.
'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const {JSDOM,VirtualConsole}=require('jsdom');
const dir=process.env.RT_ROOT||process.cwd();
const read=file=>readFileSync(join(dir,file),'utf8');

function worker(){
  const messages=[];
  const context=vm.createContext({postMessage:m=>messages.push(m), TextDecoder,onmessage:null});
  vm.runInContext(read('js/cad-worker.js'),context);
  return async data=>{
    await context.onmessage({data});
    assert.equal(messages.length,1);
    return messages.shift();
  };
}

test('ASCII and binary STL parse and draw locally without the STEP reader',async()=>{
  const ascii='solid rt\nfacet normal 0 0 1\nouter loop\nvertex 0 0 0\nvertex 3 0 0\nvertex 0 4 0\nendloop\nendfacet\nendsolid rt';
  const binary=Buffer.alloc(134);
  binary.writeUInt32LE(1,80);
  binary.writeFloatLE(3,108);
  binary.writeFloatLE(4,124);
  for(const body of [ascii,binary]){
    const send=worker();
    const file=new File([body],'local.stl');
    const {sizes,stl}=await send({file});
    assert.equal(stl,true);
    assert.deepEqual([...sizes],[3,4,0]);
    const image=await send({yaw:.25,pitch:.8,zoom:1,fast:true});
    assert.equal(image.width,480);
    assert.ok(image.p.some(v=>v>0));
    const rotated=await send({yaw:1.1,pitch:.4,zoom:1,fast:true});
    assert.ok(image.p.some((v,i)=>v!==rotated.p[i]));
  }
});

test('CAD reader rejects empty, malformed and oversized inputs',async()=>{
  const send=worker();
  for(const file of [new File([],'x.stl'),new File(['invalid'],'x.stl'),
    new File(['solid X vertex 9e56 0 1 vertex 1 0 0 vertex 0 1 0 endsolid X'],'x.stl'),{size:10000001}]){
    assert.equal((await send({file})).error,true);
  }
  const wasm=readFileSync(join(dir,'js/rt-cad-0.0.23/occt-import-js.wasm'));
  assert.deepEqual([...wasm.subarray(0,4)],[0,97,115,109]);
  assert.match(read('js/rt-cad-0.0.23/occt-import-js.js'),/occtimportjs/);
  for(const lib of ['occt','occt-import-js'])
    assert.match(read('js/rt-cad-0.0.23/license.'+lib+'.txt'),/LESSER GENERAL PUBLIC LICENSE/);
});

test('Groove section, starts and handedness reach drawings and summaries only when applicable',()=>{
  const dom=new JSDOM(read('tools/roller-specification.html'),{
    runScripts:'outside-only',url:'https://rollertechnic.hr/tools/roller-specification.html',
    virtualConsole:new VirtualConsole()
  });
  const {window:w}=dom;
  const el=k=>w.document.getElementById('rs-'+k);
  const set=(k,v)=>{el(k).value=v;el(k).dispatchEvent(new w.Event('input',{bubbles:true}))};
  try{
    w.eval(read('js/spec.js'));
    const preset=name=>w.document.querySelector('[data-pattern="'+name+'"]').click();
    for(const [k,v] of Object.entries({A:140,B:100}))set(k,v);
    preset('spiral');
    for(const [k,v] of Object.entries({pitch:15,width:3,depth:1,starts:8,section:'round',hand:'left'}))set(k,v);
    const values=()=>el('values').textContent;
    assert.match(values(),/Left-hand/);
    assert.match(values(),/Cover below groove\s+19 mm/);
    assert.match(values(),/Axial advance per turn\s+120 mm/);
    assert.match(values(),/U-shaped/);
    assert.ok(el('print-diagram').querySelector('.rs-profile-print'));
    preset('diamond');
    assert.doesNotMatch(values(),/Left-hand/);
    preset('rings');
    assert.doesNotMatch(values(),/Left-hand|Axial advance|Starts per/);
    preset('smooth');
    assert.doesNotMatch(values(),/U-shaped|Cover below groove/);
    assert.equal(el('print-diagram').querySelector('.rs-profile-print'),null);
  }finally{w.close()}
});
