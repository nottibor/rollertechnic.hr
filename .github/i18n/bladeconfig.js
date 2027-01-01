// Shared geometry and labels for both the public preview and the existing quote form.
// Only the explicitly submitted numeric brief is passed to the next page.
(() => {
  'use strict';
  const lang = document.documentElement.lang;
  const briefKey = 'rt-knife-brief';
  const clamp = (x,a,b) => Math.max(a, Math.min(b, x));
  const fmt = new Intl.NumberFormat(lang, {maximumFractionDigits: 6, useGrouping:false});
  const el = (tag, cls, text) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  };
  function button(text, action, cls = '') {
    const node = el('button', cls, text);
    node.type='button';
    node.addEventListener('click', action);
    return node;
  }
  function options(select, choices, value) {
    select.replaceChildren(...choices.map(([id,name]) => new Option(name,id,id===value,id===value)));
  }
  const gradeOptions = (data,t) => [['',t.unknown], ...data.grades.map(id => [id,id])];

  function controls(cfg, initial, inForm) {
    const {types,t} = cfg;
    const root=el('div','bc-fields');
    const f={};
    const box = (k, tag, full=false, numeric=false) => {
      const label=el('label',full?'bc-span':'');
      const input=el(tag);
      input.id='bc-'+k;
      label.htmlFor=input.id;
      input.autocomplete='off';
      label.append(el('span','',t[k]),input);
      if (numeric) {
        input.type='number';
        input.inputMode=k==='quantity'?'numeric':'decimal';
        input.step=k==='quantity'?'1':'0.000001';
        input.min=k==='quantity'?'1':'0.000001';
        input.max=k==='quantity'?'9999999':'1000000';
        input.placeholder='—';
        if (k!=='quantity') {
          label.classList.add('bc-unit');
          if (k.length===1) label.firstChild.textContent=k+' · '+t[k];
        }
      }
      root.append(label);
      return f[k]=input;
    };
    const pick = box('type','select',true);
    options(pick,[...(inForm?[['',cfg.title]]:[]),...Object.entries(types).map(([k,v]) => [k,v.name])],initial);
    const job=box('job','select',true);
    options(job,[['new',t.new],['sharpen',t.sharpen]],'new');
    const hint=el('small','bc-span');
    root.append(hint);
    const dimBoxes=el('div','bc-dims bc-span');
    root.append(dimBoxes);
    const quantity=box('quantity','input',false,true);
    const grade=box('grade','select');
    if (inForm) {
      box('work','input').maxLength=120;
      box('thickness','input',false,true);
    }
    const dims = () => types[pick.value]?.dims || '';
    const get = k => f[k]?.value || '';
    function refresh() {
      const group=types[pick.value];
      dimBoxes.replaceChildren();
      for (const k of dims()) {
        const input=box(k,'input',false,true);
        dimBoxes.append(input.parentNode);
        // A catalogue limit is guidance. Refurbishment and custom requests may differ.
      }
      dimBoxes.hidden=!group;
      hint.textContent=[group?.range, inForm?t.optional:t.help].filter(Boolean).join(' · ');
      options(grade,gradeOptions(group||{grades:[]},t),'');
      grade.parentNode.hidden=!group?.grades.length;
      quantity.parentNode.classList.toggle('bc-span',grade.parentNode.hidden);
    }
    function validate() {
      if (dims().includes('d') && f.d) {
        const bad=get('D') && get('d') && +get('d') >= +get('D');
        f.d.setCustomValidity(bad?t.invalid:'');
      }
    }
    function summary(includeTitle=true) {
      const vals=[includeTitle && (types[pick.value]?.name||cfg.title),t.job+' · '+t[job.value]];
      for(const k of [...dims(),'grade','quantity','work','thickness']) {
        if (get(k)) {
          const numeric=f[k].type==='number';
          const unit = numeric && k!=='quantity'?' mm':'';
          vals.push((k.length===1?k+' · ':'')+t[k]+'   '+(numeric?fmt.format(+get(k)):get(k).trim())+unit);
        }
      }
      return vals.filter(Boolean).join('\n');
    }
    pick.addEventListener('change', refresh);
    root.addEventListener('input',validate);
    root.addEventListener('change',validate);
    refresh();
    return {root,pick,job,grade,dims,f,get,summary,validate,refresh};
  }

  // Only restore known catalogue choices and bounded numeric fields for the same route.
  function restore(ctrl, slug) {
    try {
      const raw=sessionStorage.getItem(briefKey);
      sessionStorage.removeItem(briefKey);
      const b=JSON.parse(raw);
      if (!b || b.lang!==lang || b.slug!==slug || !Number.isFinite(b.until) ||
          b.until<Date.now() || b.until>Date.now()+300000) return;
      if (b.job==='sharpen') ctrl.job.value=b.job;
      if (Array.from(ctrl.grade.options).some(o=>o.value===b.grade)) ctrl.grade.value=b.grade;
      for (const k of [...ctrl.dims(),'quantity']) {
        const x=b.values?.[k];
        if (typeof x==='number' && Number.isFinite(x) && x>0) ctrl.f[k].value=String(x);
      }
      ctrl.validate();
    } catch { /* Direct enquiry with no brief. */ }
  }

  window.RTBlades = (form, product, slug) => {
    const cfg=JSON.parse(product.dataset.blades);
    const c=controls(cfg,slug,true);
    const message=form.querySelector('#q-message');
    const startProduct=product.value;
    message.closest('.rt-field').before(c.root);
    message.required=false;
    message.closest('.rt-field').querySelector('label').textContent=cfg.t.notes;
    message.placeholder=cfg.t.notes;
    message.maxLength=9000;
    c.pick.addEventListener('change',()=>{
      const name=cfg.types[c.pick.value]?.name;
      product.value=cfg.title+(name?' · '+name:'');
    });
    function clearError() { message.setCustomValidity(''); }
    c.root.addEventListener('input', clearError);
    message.addEventListener('input', clearError);
    restore(c,slug);
    return {
      message(notes, count) {
        c.validate();
        // A drawing can stand on its own. Do not require the buyer to type it twice.
        const detail=[...c.dims(),'work','thickness','grade','quantity'].some(k=>c.get(k).trim());
        message.setCustomValidity(!notes && !count && !detail ? cfg.t.optional : '');
        return [c.summary(), notes].filter(Boolean).join('\n\n');
      },
      files: clearError,
      reset() {
        clearError();
        queueMicrotask(()=>{
          product.value=startProduct;
          c.pick.value=slug;
          c.refresh();
        });
      }
    };
  };

  // A two-view vector sketch. Positions are schematic so even a very thin disc stays legible.
  function sketch(c) {
    const ns='http://www.w3.org/2000/svg';
    const svg=document.createElementNS(ns,'svg');
    svg.setAttribute('viewBox','0 0 480 286');
    svg.setAttribute('aria-hidden','true');
    const path=(d,cls='bc-line')=>{
      const p=document.createElementNS(ns,'path');
      p.setAttribute('d',d); p.setAttribute('class',cls);svg.append(p);
    };
    function mark(k,x,y) {
      const node=document.createElementNS(ns,'text');
      node.setAttribute('x',x);node.setAttribute('y',y);
      node.textContent=k+(c.get(k)?' '+fmt.format(+c.get(k)):'');
      if(node.textContent.length>10) {
        node.setAttribute('textLength', '102');
        node.setAttribute('lengthAdjust', 'spacingAndGlyphs');
      }
      svg.append(node);
    }
    function dimension(x,y,w,key) {
      const ticks=[x,x+w].map(v=>'M'+v+' '+(y-8)+'v16m-5 -3l10 -10').join('');
      path('M'+x+' '+y+'h'+w+ticks,'bc-dim');
      mark(key,x+w/2,y>260?y+19:y-11);
    }
    const dims=c.dims();
    if(dims.includes('D')){
      path('M249 142a102 102 0 1 1-204 0a102 102 0 1 1 204 0M191 142a44 44 0 1 1-88 0a44 44 0 1 1 88 0');
      path('M29 142H269M147 30V254M303 142H451','bc-axis');
      path('M45 142V263M249 142V263M103 142V31M191 142V31','bc-fine');
      dimension(45,264,204,'D');dimension(103,31,88,'d');
      const isLong=dims.includes('L'), x=isLong?314:348, a=isLong?122:54;
      for (const y of [40,186]) path('M'+x+' '+y+'h'+a+'v58h-'+a+'Z');
      path('M'+x+' 98h'+a+'m0 88h-'+a,'bc-fine');
      path('M'+x+' 244V264M'+(x+a)+' 244V264','bc-fine');
      dimension(x,264,a,dims[2]);
      if(dims.length>3)mark(dims[3],375,127);
    } else {
      path('M44 72H332V212H44ZM385 72H425V212H385Z');
      path('M24 142H456M188 55V228','bc-axis');
      path('M44 212V258M332 212V258M385 212V258M425 212V258','bc-fine');
      dimension(44,258,288,'L');dimension(385,258,40,'T');
      path('M352 72V212M343 72H361M343 212H361','bc-dim');
      mark('B',352,57);
      if(dims.includes('P'))mark('P',170,44);
    }
    return svg;
  }

  // Closed solids of revolution and prismatic blanks. The envelope is for
  // visual orientation only, never a machining profile or tool recommendation.
  function solid(c) {
    const triangles=[];
    const size=k=>+c.get(k);
    const slug=c.pick.value;
    const triangle=(a,b,d)=>triangles.push([a,b,d]);
    function quad(a,b,d,e) {triangle(a,b,d);triangle(d,e,a);}
    if (c.dims().includes('D')) {
      const D=size('D') || 150;
      const r=clamp((size('d')||D*.4)/D,.075,.9);
      const h=clamp((size(c.dims()[2])||D*({bottom:.22,crush:.2,'cutting-sleeves':.78,punching:.52}[slug]||.064))/D,.04,1.25);
      const dish=slug==='dished'?clamp((size('H')||D*.06)/D,.02,.43)*2:0;
      const edge=(1-r)*.24;
      const tooth=slug==='perforating'||slug==='punching';
      const pitch=size('P');
      const n=tooth?clamp(pitch?Math.round(Math.PI*D/pitch):32,6,66)*4:180;
      const cap=tooth?.038:0;
      // Profile runs from the bore, over both faces and back along the bore.
      const profile=[
        [r,-h*.81],[r,h*.81],[r+.012,h],[r+(1-r)*.26,h],[1-edge,h-dish],
        [1,h*.16-dish],[1,-h*.14-dish],[1-edge,-h-dish],[r+.012,-h]
      ];
      if (slug==='bottom'||slug==='cutting-sleeves'||slug==='punching'){
        profile.splice(4,4,[.975,h],[1,h*.91],[1,-h*.91],[.975,-h]);
      }
      function ring(i) {
        const a=i/n*2*Math.PI, step=i%4<2;
        return profile.map(([rad,z],k)=>{
          if (step && (k===5 || k===6) && slug==='perforating') rad-=cap;
          if (step && k<5 && slug==='punching') z-=cap*2;
          return [rad*Math.cos(a),rad*Math.sin(a),z+dish/2];
        });
      }
      let prev=ring(0);
      for(let i=1;i<=n;i++){
        const next=ring(i);
        for(let j=0;j<next.length;j++){
          const k=(j+1)%next.length;
          quad(prev[j],next[j],next[k],prev[k]);
        }
        prev=next;
      }
    } else {
      const L=size('L')||300;
      const b=clamp((size('B') || L*.28)/L,.11,.86);
      const h=clamp((size('T') || L*.065)/L,.025,.38);
      const teeth=slug==='perforating-blades';
      const n=teeth?clamp(size('P')?Math.round(L/size('P')):22,4,60)*4:8;
      function bar(i,dy) {
        const x=i/n*2-1,y=dy-b;
        const tip=teeth && i%4<2?.065:0;
        return [[x,y,h],[x,y+b*1.6,h],[x,y+b*2-tip,0],[x,y+b*1.65,-h],[x,y,-h]];
      }
      for (const dy of (slug==='shear-pairs'?[b*1.15,-b*1.15]:[0])) {
        let prev=bar(0,dy);
        for(let i=1;i<=n;i++) {
          const next=bar(i,dy);
          for(let j=0;j<5;j++){const k=(j+1)%5;quad(prev[j],prev[k],next[k],next[j]);}
          prev=next;
        }
        for (const end of [bar(0,dy),bar(n,dy)]) {
          for(let j=2;j<5;j++)triangle(end[0],end[j-1],end[j]);
        }
      }
    }
    return triangles;
  }

  // Software z-buffer keeps the model usable without WebGL or remote assets.
  function viewer(canvas,c) {
    const ctx=canvas.getContext('2d');
    if(!ctx)return null;
    const width=canvas.width=860, height=canvas.height=480;
    const image=ctx.createImageData(width,height), rgba=image.data, zbuf=new Float32Array(width*height);
    let mesh, yaw, pitch, roll, pending=0, held;
    function orient() {
      const round=c.dims().includes('D');
      yaw=round?-.35:.48;pitch=round?-.90:-.65;roll=round?-.32:-.26;
    }
    function paint() {
      pending=0;
      zbuf.fill(-Infinity);rgba.fill(0);
      const round=c.dims().includes('D');
      const sx=Math.sin(pitch),cx=Math.cos(pitch),sy=Math.sin(yaw),cy=Math.cos(yaw);
      const sr=Math.sin(roll),cr=Math.cos(roll);
      let limX=.001,limY=.001;
      const transformed=mesh.map(face=>face.map(([x,y,z])=>{
        const x1=x*cy+z*sy,z1=z*cy-x*sy,y1=y*cx-z1*sx,z2=z1*cx+y*sx;
        const X=x1*cr-y1*sr,Y=x1*sr+y1*cr;
        limX=Math.max(limX,Math.abs(X));limY=Math.max(limY,Math.abs(Y));
        return [X,Y,z2];
      }));
      const scale=Math.min((width*.444)/limX,(height*.428)/limY,390);
      for(const [a,b,d] of transformed){
        const u=b[0]-a[0],v=b[1]-a[1],w=b[2]-a[2];
        const U=d[0]-a[0],V=d[1]-a[1],W=d[2]-a[2];
        const det=u*V-v*U;
        if(Math.abs(det)<1e-8) continue;
        const norm=[v*W-w*V,w*U-u*W,det],gain=Math.sign(det)/Math.hypot(...norm);
        const [nx,ny,nz]=norm.map(q=>q*gain);
        const diffuse=nx*-.45-ny*.69+nz*.52;
        const rad=Math.atan2(a[1]+b[1]+d[1],a[0]+b[0]+d[0]);
        const metal=round ? .5+.5*Math.cos(3*rad-.85+pitch) : .5;
        const strip=Math.pow(1-Math.min(1,Math.abs(nx*.7+ny*.5+.14)),4);
        const light=clamp(86+diffuse*58+strip*65+metal*62,45,239);
        const x0=width/2+a[0]*scale, y0=height/2+a[1]*scale;
        const minX=Math.max(0,Math.floor(x0+Math.min(0,u,U)*scale));
        const maxX=Math.min(width-1,Math.ceil(x0+Math.max(0,u,U)*scale));
        const minY=Math.max(0,Math.floor(y0+Math.min(0,v,V)*scale));
        const maxY=Math.min(height-1,Math.ceil(y0+Math.max(0,v,V)*scale));
        const inv=1/(det*scale);
        for(let y=minY;y<=maxY;y++){
          let p=((minX-x0)*V-(y-y0)*U)*inv;
          let q=((y-y0)*u-(minX-x0)*v)*inv;
          for(let x=minX;x<=maxX;x++,p+=V*inv,q-=v*inv){
            if(p<-.0001||q<-.0001||p+q>1.0001) continue;
            const z=a[2]+p*w+q*W;
            const index=y*width+x;
            if(z<=zbuf[index]) continue;
            zbuf[index]=z;
            const rgb=index*4;
            const reflection=round ? 0 : 33*Math.cos((x+y*.6)/78+yaw);
            const value=light+reflection+z*12+(((17*x+71*y)%9)-4)*.8;
            rgba[rgb]=value-14;rgba[rgb+1]=value-4;rgba[rgb+2]=value+9;rgba[rgb+3]=255;
          }
        }
      }
      ctx.putImageData(image,0,0);
    }
    function schedule(){if (!pending) pending=requestAnimationFrame(paint);}
    function rotate(dx,dy) {yaw+=dx;pitch+=dy;schedule();}
    canvas.addEventListener('pointerdown',e=>{
      if(!e.isPrimary)return;
      canvas.setPointerCapture(e.pointerId);held={x:e.clientX,y:e.clientY,id:e.pointerId};
    });
    canvas.addEventListener('pointermove',e=>{
      if(held?.id!==e.pointerId)return;
      rotate((e.clientX-held.x)*.012,(held.y-e.clientY)*.012);
      held.x=e.clientX;held.y=e.clientY;
    });
    canvas.addEventListener('lostpointercapture',()=>held=null);
    canvas.addEventListener('keydown',e=>{
      const dir={ArrowUp:[0,.14],ArrowDown:[0,-.14],ArrowLeft:[-.14,0],ArrowRight:[.14,0]}[e.key];
      if(dir){e.preventDefault();rotate(...dir);}
    });
    orient();
    return {reset(){orient();schedule();}, update(){mesh=solid(c);schedule();}};
  }

  function comparison(cfg,c) {
    const host=el('details','bc-compare');
    host.append(el('summary','',cfg.t.compare));
    const fields=el('div','bc-pair');
    const pair=[el('select'),el('select')];
    const result=el('div','bc-result');
    const find=id=>cfg.rows.find(row=>row[0]===id);
    function show() {
      result.replaceChildren();
      const rows=pair.map(s=>find(s.value));
      cfg.headers.forEach((name,i)=>{
        const row=el('div','bc-row');
        for(const value of [name,rows[0][i],rows[1][i]])row.append(el('span','',value));
        result.append(row);
      });
      for(const s of pair) {
        const other=pair.find(o=>o!==s);
        for(const option of s.options)option.disabled=option.value===other.value;
      }
    }
    function reset() {
      const data=cfg.types[c.pick.value];
      const ids=data.grades.length?data.grades:cfg.rows.map(row=>row[0]);
      pair.forEach((s,i)=>options(s,ids.map(id=>[id,id]),ids[i]));
      show();
    }
    pair.forEach((s,i)=>{
      s.setAttribute('aria-label',cfg.t.grade+' '+(i+1));
      s.addEventListener('change',show);fields.append(s);
    });
    host.append(fields,result,el('small','',cfg.note));
    c.pick.addEventListener('change',reset);
    c.grade.addEventListener('change',()=>{
      const id=c.grade.value;
      if(!id)return;
      if (pair[1].value===id)pair[1].value=pair[0].value;
      pair[0].value=id;show();
    });
    reset();
    return host;
  }

  function printBrief(c,cfg) {
    document.getElementById('bc-print')?.remove();
    const paper=el('div');
    paper.id='bc-print';
    const logo=el('img');
    logo.src='/images/logo-new-colors.svg';logo.alt='Roller Technic';
    paper.append(logo,el('h1','',cfg.types[c.pick.value].name),
      el('p','',cfg.t.sketch+'   /   mm'),sketch(c),el('div','bc-summary',c.summary(false)),
      el('p','',cfg.t.notice),el('footer','','Roller Technic d.o.o.    ·    info@rollertechnic.hr    ·    rollertechnic.hr'));
    document.body.append(paper);
    const cleanup=()=>paper.remove();
    window.addEventListener('afterprint',cleanup,{once:true});
    window.print();
  }

  const studio=document.getElementById('blade-config');
  if (!studio)return;
  const cfg=JSON.parse(studio.dataset.settings);
  const {t}=cfg;
  const chosen=studio.dataset.slug;
  const c=controls(cfg,chosen||'circular',false);
  if(chosen) c.pick.disabled=true;
  const wrap=el('div','bc-wrap');
  const drawing=el('div','bc-drawing');
  const stage=el('div','bc-stage');
  const canvas=el('canvas');
  canvas.tabIndex=0;
  canvas.setAttribute('aria-label',t.spin+(lang.startsWith('zh')?'。':'. ')+t.drag);
  const model=viewer(canvas,c);
  const help=el('small','bc-help',t.drag);
  const reset=button(t.reset,()=>model?.reset());
  function setView(three) {
    draw.hidden=three;canvas.hidden=!three;reset.hidden=!three;help.hidden=!three;
    sketchBtn.setAttribute('aria-pressed',String(!three));
    threeBtn.setAttribute('aria-pressed',String(three));
  }
  const threeBtn=button(t.spin,()=>setView(true));
  threeBtn.disabled=!model;
  const sketchBtn=button(t.sketch,()=>setView(false));
  const tabs=el('div','bc-tabs');
  tabs.append(threeBtn,sketchBtn,reset);
  const draw=el('div','bc-vector');
  draw.setAttribute('role','img');
  const foot=el('div','bc-foot');
  foot.append(help,el('small','',t.notice));
  stage.append(canvas,draw);
  drawing.append(tabs,stage,foot,comparison(cfg,c));
  const controlsPanel=el('div','bc-panel');
  const controlsActions=el('div','bc-actions');
  const fallback=el('div','bc-fallback');
  fallback.hidden=true;
  function valid() {
    c.validate();
    for(const control of c.root.querySelectorAll('input,select')){
      if(!control.reportValidity())return false;
    }
    return true;
  }
  function request() {
    if(!valid())return;
    const slug=c.pick.value;
    const url=studio.dataset.contact.split('#')[0]+'#for-industrial-knives-'+slug;
    const values={};
    for (const key of [...c.dims(),'quantity']) if(c.get(key))values[key]=+c.get(key);
    try {
      sessionStorage.setItem(briefKey,JSON.stringify({
        lang,slug,job:c.job.value,grade:c.grade.value,values,until:Date.now()+300000
      }));
    } catch {
      const copy=el('textarea');copy.readOnly=true;copy.value=c.summary();
      copy.setAttribute('aria-label',t.unavailable);
      const link=el('a','',t.fallback+' ↗');link.href=url;
      fallback.replaceChildren(el('small','',t.unavailable),copy,link);
      fallback.hidden=false;copy.focus();copy.select();
      return;
    }
    document.dispatchEvent(new Event('rt:spec-attached'));
    location.assign(url);
  }
  controlsActions.append(button(cfg.cta+' ↗',request,'bc-action'),button(t.print,()=>{if(valid())printBrief(c,cfg);}));
  controlsPanel.append(c.root,controlsActions,fallback);
  wrap.append(drawing,controlsPanel);
  studio.append(wrap);
  function update() {
    fallback.hidden=true;
    if(c.dims().includes('d'))c.f.d.setAttribute('aria-invalid',String(!c.f.d.validity.valid));
    draw.replaceChildren(sketch(c));draw.setAttribute('aria-label',c.summary());
    model?.update();
  }
  c.root.addEventListener('input',e=>{if(e.target!==c.pick)update();});
  c.root.addEventListener('change',e=>{
    if(e.target===c.pick)model?.reset();
    update();
  });
  setView(!!model);
  update();
  studio.hidden=false;
})();
