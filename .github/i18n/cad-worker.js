// The worker receives a single local File and posts only raster frames and size.
// STEP/IGES use a pinned, same-origin OpenCascade build. No model network requests.
'use strict';
const MAX_TRIANGLES=250000;
let geometry, sizes, radius;

function readSTL(bytes){
  const view=new DataView(bytes.buffer);
  const count=bytes.length>=84 ? view.getUint32(80,true) : 0;
  if(count && 84+count*50===bytes.length){
    if(count>MAX_TRIANGLES)throw Error();
    const data=new Float32Array(count*9);
    for(let i=0;i<count;i++)
      for(let j=0;j<9;j++)data[i*9+j]=view.getFloat32(96+i*50+j*4,true);
    return data;
  }
  const text=new TextDecoder().decode(bytes);
  if(!/^\s*solid\b/i.test(text) || !/\bendsolid\b/i.test(text))throw Error();
  const values=[];
  for(const m of text.matchAll(/\bvertex\s+([-+.\deE]+)\s+([-+.\deE]+)\s+([-+.\deE]+)/gi)){
    values.push(Number(m[1]),Number(m[2]),Number(m[3]));
    if(values.length>MAX_TRIANGLES*9)throw Error();
  }
  return new Float32Array(values);
}

async function readCAD(bytes,step){
  const dir='/js/rt-cad-0.0.23/';
  importScripts(dir+'occt-import-js.js');
  const occt=await occtimportjs({locateFile:s=>dir+s,print:()=>{},printErr:()=>{}});
  const mesh=occt[step?'ReadStepFile':'ReadIgesFile'](bytes,{linearUnit:'millimeter'});
  if(!mesh.success)throw Error();
  const count=mesh.meshes.reduce((n,m)=>n+m.index.array.length,0);
  if(count>3*MAX_TRIANGLES)throw Error();
  const data=new Float32Array(count*3);
  let i=0;
  for(const part of mesh.meshes){
    const vertices=part.attributes.position.array;
    for(let id of part.index.array){
      data[i++]=vertices[3*id];
      data[i++]=vertices[3*id+1];
      data[i++]=vertices[3*id+2];
    }
  }
  return data;
}

async function load(file){
  if(!file.size || file.size>10000000)throw Error();
  const bytes=new Uint8Array(await file.arrayBuffer());
  const stl=/\.stl$/i.test(file.name);
  geometry=stl?readSTL(bytes):await readCAD(bytes,/\.st(e)?p$/i.test(file.name));
  if(!geometry.length || geometry.length%9)throw Error();
  const min=[Infinity,Infinity,Infinity],max=min.map(n=>-n);
  for(let i=0;i<geometry.length;i++){
    const x=geometry[i], k=i%3;
    if(!Number.isFinite(x))throw Error();
    min[k]=Math.min(min[k],x);max[k]=Math.max(max[k],x);
  }
  sizes=max.map((x,k)=>x-min[k]);
  radius=.5*Math.hypot(...sizes);
  if(!radius)throw Error();
  for(let i=0;i<geometry.length;i++)geometry[i]-=(min[i%3]+max[i%3])/2;
  postMessage({sizes,stl});
}

// Software z-buffer so private models still work on devices without WebGL.
function render({yaw,pitch,zoom,fast}){
  const width=fast?480:960,height=fast?310:620;
  const p=new Uint8ClampedArray(width*height*4);
  const z=new Float32Array(width*height).fill(-Infinity);
  const sy=Math.sin(yaw),cy=Math.cos(yaw),sp=Math.sin(pitch),cp=Math.cos(pitch);
  const scale=height*.4375*zoom/radius;
  const projected=new Float64Array(9);
  let areaBudget=120000000;
  for(let i=0;i<geometry.length;i+=9){
    for(let k=0;k<9;k+=3){
      const x=geometry[i+k],y=geometry[i+k+1],v=geometry[i+k+2];
      const t=x*sy+y*cy;
      projected[k]=width*.5+(x*cy-y*sy)*scale;
      projected[k+1]=height*.5-(v*cp+t*sp)*scale;
      projected[k+2]=(v*sp-t*cp)*scale;
    }
    const [ax,ay,az,bx,by,bz,cx,cy2,cz]=projected;
    const x0=Math.max(0,Math.ceil(Math.min(ax,bx,cx))),x1=Math.min(width-1,Math.floor(Math.max(ax,bx,cx)));
    const y0=Math.max(0,Math.ceil(Math.min(ay,by,cy2))),y1=Math.min(height-1,Math.floor(Math.max(ay,by,cy2)));
    if(x0>x1||y0>y1)continue;
    const dx=bx-ax,dy=by-ay,dz=bz-az,ex=cx-ax,ey=cy2-ay,ez=cz-az;
    let a=dy*ez-dz*ey,b=dz*ex-dx*ez,c=dx*ey-dy*ex;
    if(Math.abs(c)<1e-7)continue;
    if((areaBudget-=(x1-x0+1)*(y1-y0+1))<0)throw Error();
    const inv=Math.sign(c)/Math.hypot(a,b,c);
    const light=Math.max(0,(-.38*a-.78*b+.49*c)*inv);
    const spec=Math.pow(Math.max(0,(-.19*a-.41*b+.892*c)*inv),32);
    const rim=Math.pow(1-c*inv,3);
    const r=36+121*light+108*spec+38*rim,g=60+120*light+100*spec+47*rim,blue=113+104*light+71*spec+32*rim;
    for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
      const u=((x-ax)*ey-(y-ay)*ex)/c,v=((y-ay)*dx-(x-ax)*dy)/c;
      if(u< -1e-7||v< -1e-7||u+v>1.0000001)continue;
      const index=x+y*width,depth=az+u*dz+v*ez;
      if(depth<=z[index])continue;
      z[index]=depth;
      p[index*4]=r;p[index*4+1]=g;p[index*4+2]=blue;p[index*4+3]=255;
    }
  }
  postMessage({width,height,p},[p.buffer]);
}
onmessage=async e=>{
  try{
    if(e.data.file)await load(e.data.file);
    else if(geometry)render(e.data);
  }catch{
    postMessage({error:true});
  }
};
