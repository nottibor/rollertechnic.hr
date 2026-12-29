// Transfer engineering details to the localised enquiry form for review before sending.
(() => {
  'use strict';
  const Math = window.Math;
  const byId = id => document.getElementById(id);
  const key = 'rt-roller-spec-v1';
  const lang = document.documentElement.lang || 'en';
  const quote = byId('q-message');
  if (quote && location.hash === '#roller-spec') {
    try {
      const saved = JSON.parse(sessionStorage.getItem(key));
      sessionStorage.removeItem(key);
      if (!saved || saved.lang !== lang || Date.now() > saved.until ||
          typeof saved.text !== 'string' || saved.text.length > 8000) return;
      const value = saved.text + '\n\n' + quote.value;
      if (quote.value.includes(saved.text) || (quote.maxLength > 0 && value.length > quote.maxLength)) return;
      quote.value = value;
      quote.dispatchEvent(new Event('input', {bubbles: true}));
      history.replaceState(history.state, '', location.pathname + location.search);
    } catch { /* No storage or the visitor opened the quote form independently. */ }
    return;
  }
  const form = byId('rs-builder');
  if (!form) return;
  const t = form.dataset;
  const get = id => byId('rs-' + id);
  const bodyDimensions = [...'ABCDEFGH'];
  const grooveDimensions = ['pitch','width','depth'];
  const grooveOptions = ['pattern','section','starts','hand'];
  const dimensions = [...bodyDimensions,...grooveDimensions];
  const keys = [...bodyDimensions,'material','hardness','colour','finish','profile',...grooveOptions,...grooveDimensions,'quantity'];
  const numeric = [...dimensions,'hardness','quantity'];
  const pins = [...form.querySelectorAll('[data-pin]')];
  const units = [...form.querySelectorAll('[data-switch]')];
  const views = [...form.querySelectorAll('[data-view]')];
  const patterns = [...form.querySelectorAll('[data-pattern]')];
  const decimal = new Intl.NumberFormat(lang).format(1.1).includes(',') ? ',' : '.';
  const grooved = () => get('profile').value === 'grooves';
  const activePattern = () => grooved() ? get('pattern').value : get('profile').value === 'plain' ? 'smooth' : '';
  const isGrooveSetting = id => grooveDimensions.includes(id) || grooveOptions.includes(id);
  const isExtension = id => id === 'G' || id === 'H';
  const clamp = (lo,x,hi) => Math.min(hi,Math.max(lo,x));
  let unit = 'mm';
  const factor = () => unit === 'mm' ? 1 : 25.4;
  // Keep unrounded dimensions in mm across switches. Empty controls never
  // inherit values from the visual example, including on the drawing export.
  const metric = {};
  let thickness;
  function fmt(n) {
    if (n > 0 && n < 0.000001) return n.toFixed(12).replace(/0+$/, '').replace('.', decimal);
    return String(+n.toFixed(6)).replace('.', decimal);
  }
  function number(id) {
    const raw = get(id).value.trim().replace(',', '.');
    return !raw ? null : /^(?:\d+\.?\d*|\.\d+)$/.test(raw) ? Number(raw) : NaN;
  }
  function measure(k) {
    const n = number(k);
    metric[k] = n == null ? null : n * factor();
  }
  function validate() {
    const errors = {};
    for (const k of dimensions) {
      if (!grooved() && isGrooveSetting(k)) continue;
      const n = metric[k];
      if (n != null && (!(n >= (isExtension(k) ? 0 : 1e-9)) || n > 1e9)) {
        errors[k] = isExtension(k) ? t.zero : t.positive;
      }
    }
    const {A,B,C,D,G,H,width,depth,pitch} = metric;
    if (!errors.A && !errors.B && A != null && B != null && A <= B) errors.B = t.diameter;
    if (!errors.C && !errors.D && C != null && D != null) {
      if (D + 1e-9 < C) errors.D = t.length;
      else if (!errors.G && !errors.H && (G != null || H != null)) {
        // Allow for rounding on mixed-unit entries only at the last displayed decimal.
        const diff = C + (G || 0) + (H || 0) - D;
        if (diff > .0000254 || (G != null && H != null && diff < -.0000254))
          errors[H != null ? 'H' : 'G'] = t.extensions;
      }
    }
    const shore = number('hardness'), count = number('quantity');
    if (shore != null && !(shore >= 0 && shore <= 100)) errors.hardness = t.shore;
    if (count != null && (!Number.isSafeInteger(count) || count <= 0)) errors.quantity = t.count;
    const knownCover = !errors.A && !errors.B && A != null && B != null;
    if (grooved()) {
      if (!errors.width && !errors.pitch && width != null && pitch != null && width >= pitch) errors.width = t.checkwidth;
      if (!errors.depth && knownCover && depth != null && depth >= (A-B)/2) errors.depth = t.checkdepth;
    }
    for (const id of numeric) {
      const error = errors[id] || '';
      const field = get(id);
      field.setCustomValidity(error);
      field.setAttribute('aria-invalid', String(!!error));
      if (get(id+'-error').textContent !== error) get(id+'-error').textContent = error;
    }
    thickness = knownCover ? fmt((A-B) / (2*factor())) + ' ' + unit : '';
    const out = get('thickness');
    if (out.value !== (thickness || '—')) out.value = thickness || '—';
    return Object.keys(errors)[0];
  }

  function entries(blanks) {
    const list = [];
    for (const id of keys) {
      if (isGrooveSetting(id) && get(id).disabled) continue;
      const el = get(id);
      const label = (bodyDimensions.includes(id) ? id+' · ' : '') + el.dataset.label;
      const suffix = dimensions.includes(id) ? ' '+unit : id === 'hardness' ? ' Shore A' : '';
      const raw = el.value.trim();
      const value = !raw ? '' : el.tagName === 'SELECT' ? el.selectedOptions[0].textContent : raw+suffix;
      if (value || blanks) list.push([label,value || '________________']);
      if (id === 'D' && thickness) list.push([t.thickness,thickness]);
    }
    if(grooved()){
      const {wall,lead}=grooveInfo();
      if(wall!=='—')list.push([t.wall,wall]);
      if(lead!=='—')list.push([t.lead,lead]);
    }
    return list;
  }

  const lengthValue=n=>Number.isFinite(n) && n>0 ? fmt(n/factor())+' '+unit : '—';
  function grooveInfo() {
    const wall=thickness && metric.depth>0 && !get('depth').validationMessage ?
      lengthValue((metric.A-metric.B)/2-metric.depth) : '—';
    const lead=!get('starts').disabled && get('starts').value && !get('pitch').validationMessage ?
      lengthValue(metric.pitch*Number(get('starts').value)) : '—';
    return {wall,lead};
  }
  // Enlarged axial section. Unspecified geometry stays schematic on screen and
  // is excluded from the customer drawing until a profile is selected.
  function sectionDiagram(m){
    const w=m.width||m.pitch*.28;
    const cut=clamp(12,92*w/m.pitch,84);
    const h=clamp(6,cut*(m.depth||w*.42)/w,31);
    const valley=x=>{
      const l=x-cut/2,r=x+cut/2;
      if(m.section==='round')return 'H'+l+'a'+cut/2+' '+h+' 0 0 0 '+cut+' 0';
      if(m.section==='vee')return 'H'+l+'L'+x+' '+(17+h)+'L'+r+' 17';
      return 'H'+l+'v'+h+'H'+r+'V17';
    };
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 310 78" role="img" aria-label="${escape(t.section)}">
      <path d="M2 17${valley(60)}${valley(155)}${valley(250)}H308V59H2Z" fill="#708edc" stroke="#163e9e" stroke-width="1.5"/>
      <path d="M2 61H308" stroke="#ce433e" stroke-width="2"/><path d="M2 68H308" stroke="#a6b5cb" stroke-width="10"/>
      <path d="M60 13V2M155 13V2M60 7H155M66 4L60 7L66 10M149 4L155 7L149 10" stroke="currentColor" stroke-width="1.5" fill="none"/>
    </svg>`;
  }
  function showSection(m){
    const out=get('section-view');
    out.hidden=!grooved();
    if(out.hidden)return;
    const {wall,lead}=grooveInfo();
    const under=get('section').value?get('section').selectedOptions[0].textContent:'—';
    out.innerHTML=sectionDiagram(m)+
      `<div>${escape(t.section)} <b>${escape(under)}</b><br>${escape(t.wall)} <b>${wall}</b>`+
      (get('starts').disabled?'':'<br>'+escape(t.lead)+' <b>'+lead+'</b>')+'</div>';
  }

  // Dimension reference for the drawing tab, printed page and standalone SVG.
  // Geometry is deliberately bounded so very long rolls and thin coatings remain legible.
  const designValue = (name,example) => Number.isFinite(metric[name]) && !get(name).validationMessage ? metric[name] : example;
  function model() {
    const diameter = designValue('A',140);
    const scale = 140 / diameter, radius = 70;
    const face = designValue('C',380 / scale);
    const core = clamp(14,designValue('B',diameter * .75)*scale/2,67);
    const left = designValue('G',null), right = designValue('H',null), total = designValue('D',null);
    const gap = total == null ? null : Math.max(0,total-face);
    const extension = (direct,other) => {
      const length = direct ?? (gap == null ? 79/scale : gap - (other ?? gap/2));
      return length <= 0 ? 0 : clamp(20,length*scale,230);
    };
    return {
      scale,radius,core,
      length:clamp(165,face*scale,1120), left:extension(left,right), right:extension(right,left),
      lrad:clamp(4,designValue('E',diameter*.18)*scale/2,65),
      rrad:clamp(4,designValue('F',diameter*.18)*scale/2,65),
      colour:get('colour').value, finish:get('finish').value, profile:get('profile').value,
      pattern:activePattern(), section:get('section').value, starts:Number(get('starts').value),
      hand:get('hand').disabled?'':get('hand').value,
      pitch:designValue('pitch',24), width:designValue('width',null), depth:designValue('depth',null)
    };
  }
  function escape(text) {
    return text.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  }
  function diagram(m, labelPins) {
    const left = m.left ? clamp(56,415*m.left/m.length,146) : 0;
    const right = m.right ? clamp(56,415*m.right/m.length,146) : 0;
    const x = 108+left, y = 692-right;
    const r = Math.round(clamp(59,(y-x)*m.radius/m.length,95)), core = Math.round(clamp(22,r*m.core/m.radius,r-9));
    const hue = '#123681', pen = '#49618a';
    const dimension = (name, x1,y1,x2,y2) => {
      const midX=(x1+x2)/2, midY=(y1+y2)/2;
      const inset=labelPins ? 18 : 30;
      const path=x1===x2
        ? `M${x1-4} ${y1+8}l4 -8 4 8M${x2-4} ${y2-8}l4 8 4 -8`
        : `M${x1+8} ${y1-4}l-8 4 8 4M${x2-8} ${y2-4}l8 4 -8 4`;
      const arrow = Math.hypot(x1-x2,y1-y2) > 30 ? path : '';
      return `<path data-line="${name}" d="M${x1} ${y1}L${x2} ${y2}${arrow}" stroke="${pen}" stroke-width="1.6" fill="none"/>` +
        (labelPins || !'ABCD'.includes(name) ?
          `<text x="${midX+(name==='E' ? inset : name==='F' ? -inset : 0)}" y="${midY+7}" fill="${hue}" text-anchor="middle" font-family="Arial,sans-serif" font-weight="bold" font-size="20" paint-order="stroke" stroke="#fff" stroke-width="5">${name}</text>` : '');
    };
    const shaft = (start,end,rad,side,ext,sx) => {
      const h = Math.round(clamp(5,r*rad/70,r-8)),leftSide=side==='E';
      return `<rect x="${start}" y="${180-h}" width="${end-start}" height="${2*h}" fill="#d5deec" stroke="${pen}" stroke-width="2"/>
        <path d="M${start} ${180-h}H${sx}M${start} ${180+h}H${sx}M${leftSide?start:end} ${180+h}V322" stroke="${pen}" fill="none"/>`+
        dimension(side,sx,180-h,sx,180+h)+dimension(ext,start,292,end,292);
    };
    if (!labelPins) {
      form.style.setProperty('--rs-face-mid', ((x+y)/16)+'%');
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 360" class="rs-drawing" role="img" aria-label="${escape(t.sketch)}">
      <rect width="800" height="360" fill="#fff"/>
      <rect x="${x}" y="${180-r}" width="${y-x}" height="${r*2}" rx="3" fill="#bfceef" stroke="${hue}" stroke-width="2"/>
      <rect x="${x}" y="${180-core}" width="${y-x}" height="${core*2}" fill="#ecf1f9" stroke="${hue}" stroke-width="1.6"/>
      <path d="M${x} ${180-r}H38M${x} ${180+r}H38M${y} ${180-core}H762M${y} ${180+core}H762M${x} 23V${180-r}M${y} 23V${180-r}M${x} ${180+r}V${left?302:322}M${y} ${180+r}V${right?302:322}" fill="none" stroke="${pen}"/>
      ${left?shaft(108,x,m.lrad,'E','G',77):''}
      ${right?shaft(y,692,m.rrad,'F','H',723):''}
      <path d="M105 180H695" stroke="${pen}" stroke-width="1" stroke-dasharray="15 4 2 4"/>
      ${dimension('A',42,180-r,42,180+r)}
      ${dimension('B',758,180-core,758,180+core)}
      ${dimension('C',x,38,y,38)}
      ${dimension('D',108,322,692,322)}
    </svg>`;
  }
  function download() {
    if (!valid()) return;
    const rows = entries(true);
    const inset=grooved() && get('section').value ? sectionDiagram(model()) : '';
    const top=inset?578:463;
    const height = top+47+rows.length*31;
    const names = rows.map(([k,v],i)=>`<g transform="translate(36 ${top+i*31})">
      <text fill="#243358">${escape(k)}</text><text x="728" text-anchor="end" fill="#092371">${escape(v)}</text>
      <path d="M0 8H728" stroke="#dce4f2"/></g>`).join('');
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="${height}" viewBox="0 0 800 ${height}" font-family="Arial,sans-serif" font-size="16" xml:lang="${lang}">
      <title>${escape(t.title)}</title><rect width="800" height="${height}" fill="#fff"/>
      <text x="36" y="40" font-size="22" font-weight="bold" fill="#092371">Roller Technic / ${escape(t.title)}</text>
      <path stroke="#d33a32" stroke-width="4" d="M36 55h130"/>
      <g transform="translate(20 64)">${diagram(model(),true).replace('<svg ','<svg width="760" height="342" ')}</g>
      <text x="400" y="423" fill="#516488" text-anchor="middle">${escape(t.nts)}</text>
      ${inset?'<g transform="translate(207 438)">'+inset.replace('<svg ','<svg width="386" height="98" ')+'</g>':''}
      ${names}<text x="36" y="${height-23}" fill="#516488">rollertechnic.hr · info@rollertechnic.hr</text></svg>`;
    const link=document.createElement('a');
    const url=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml;charset=utf-8'}));
    link.href=url;
    link.download='Roller-Technic-'+lang+'.svg';
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(()=>URL.revokeObjectURL(url),15000);
  }

  // Orthographic view of a surface of revolution. Each row intersects the machined
  // cylinders in depth order. Project groove traces in the unwrapped surface plane.
  const canvas = get('render'), angle = get('angle'), spacing = get('spacing');
  const paints = {
    blue:[14,53,136],red:[177,37,33],black:[36,39,46],
    white:[205,208,203],green:[10,116,91],orange:[211,91,34]
  };
  const sq=n=>n*n,glow=(n,w)=>Math.exp(-sq(n/w));
  let frame=0, lastPaint='';
  const ctx=typeof CanvasRenderingContext2D !== 'undefined' && canvas.getContext('2d');
  function render(m, degrees, fast) {
    const width = fast ? 640 : 1100, height = Math.round(width*.47);
    const identity = JSON.stringify([m,degrees,width]);
    if (!ctx || identity===lastPaint) return;
    lastPaint=identity;
    if (canvas.width!==width) { canvas.width=width;canvas.height=height; }
    const image=ctx.createImageData(width,height), pixels=image.data;
    const flip=degrees<0, sin=Math.sin(Math.abs(degrees)*Math.PI/180),cos=Math.sqrt(1-sin*sin);
    const L=m.length/2,R=m.radius,core=m.core;
    const rgb=paints[m.colour] || paints.blue;
    const bands=[];
    const shaft = (len,r,atRight) => {
      if(!len)return;
      const collar = Math.min(.95*core,r*1.75);
      const segments = [[0,.16,Math.max(r,collar)],[.16,.22,r],[.22,.69,r*1.15],[.69,.73,r*.92],[.73,1,r]];
      for(const [p,q,rad] of segments) {
        const a=L+len*p,b=L+len*q;
        if(atRight)bands.push([a,b,rad,false,q===1]);
        else bands.unshift([-b,-a,rad,false,false]);
      }
    };
    const left=flip?m.right:m.left,right=flip?m.left:m.right;
    shaft(left,flip?m.rrad:m.lrad,false);
    bands.push([-L,L,R,true,false]);
    shaft(right,flip?m.lrad:m.rrad,true);
    const low = Math.min(...bands.map(([u,v,r])=>u*cos-r*sin));
    const high = Math.max(...bands.map(([u,v,r])=>v*cos+r*sin));
    const scale=Math.min(width*.92/(high-low),height*.74/(2*R));
    const cx=width/2-(high+low)*scale/2,cy=height*.475;
    const set=(i,r,g,b,a=255)=>{
      pixels[i]=r;pixels[i+1]=g;pixels[i+2]=b;pixels[i+3]=a;
    };
    const steel=(i,l)=>set(i,l*.96,l,l*1.055);
    // Scale minor details up to the display resolution, not the exported dimensions.
    const pitch=clamp(3.8/scale,m.pitch*m.scale,2*L);
    // On the unwrapped cylinder a complete turn advances pitch × starts.
    // Keep the auto-preview visually distinct until the visitor specifies starts.
    const starts=m.starts||Math.max(1,Math.round(2*Math.PI*R*.63/pitch));
    const slope=(m.hand==='left'?-1:1)*pitch*starts/(2*Math.PI);
    const cut=clamp(.57/scale,(m.width==null?pitch*.15:m.width*m.scale)/2,pitch*.45);
    const shadow=clamp(.18,(m.depth==null ? .69 : m.depth*m.scale/Math.max(cut,1)*.72),.88);
    const step=.82/scale;
    const patterned=['chevron','spiral','diamond','rings'].includes(m.pattern);
    const polish=m.finish==='polished',fine=m.finish==='fine';
    const crown=m.profile==='crown';
    // Contact shadow.
    for(let j=Math.floor(cy+R*scale-5);j<height;j++) {
      const yy=(j-cy)/scale-R;
      const blur=49*glow(yy-7,8)+24*glow(yy-9,15);
      if(blur<.6)continue;
      for(let k=0;k<width;k++){
        const x=(k-cx)/scale;
        set((j*width+k)*4,6,22,52,blur*Math.exp(-Math.pow(x/(L*cos+R*sin*.34),6)));
      }
    }
    for(const [u,v,r,body,end] of bands) {
      const faceRadius=body&&crown?r*.954:r;
      for(let j=Math.ceil(cy-r*scale);j<=cy+r*scale;j++){
        const y=(j-cy)/scale, t=y/r, z=Math.sqrt(Math.max(0,faceRadius*faceRadius-y*y));
        const tFace=clamp(-1,y/faceRadius,1);
        const highlight=glow(t+.68,polish ? .19 : .28);
        const bright=1-.32*t-.26*t*t+.22*highlight+.18*glow(t-.86,.19)-.20*glow(t-.47,.29);
        const shine=31*highlight+(polish?61:fine?22:12)*glow(t+.78,polish ? .055 : .09)+
          21*glow(t-.86,.19)+18*glow(Math.abs(t)-.995,.008);
        const mirror=143+85*glow(t+.55,.23)+61*glow(t-.59,.17)-89*glow(t-.13,.19)-81*glow(t+.94,.10)-74*glow(t-.93,.10);
        const phase=Math.asin(tFace)*slope;
        const begin=Math.ceil(cx+(u*cos-z*sin)*scale);
        const boundary=cx+(v*cos-z*sin)*scale,stop=cx+(v*cos+z*sin)*scale;
        for(let k=begin;k<=stop;k++){
          const x=(k-cx)/scale,i=(j*width+(flip?width-1-k:k))*4;
          const noise=(((Math.imul(i+7,1597334677)^Math.imul(j+83,3812015801))>>>10)%521)/521-.5;
          if(k<=boundary || sin===0){
            const a=(x+z*sin)/cos,edge=Math.min(a-u,v-a);
            if(!body){
              const machined=mirror+9*noise+6*Math.sin(a*7);
              steel(i,machined*(1-.36*glow(a-u,1.8)-.2*glow(v-a,1))+45*glow(edge-.85,.48));
              continue;
            }
            if(crown && Math.abs(y)>r*(1-.046*sq(a/L)))continue;
            const chamfer=.79+.21*Math.min(1,edge/1.9);
            let tone=1,lip=0;
            if(patterned){
              const axial=flip?-a:a;
              const offset=(m.pattern==='chevron'?Math.abs(axial):axial)-(m.pattern==='rings'?0:phase);
              let d=offset-Math.round(offset/pitch)*pitch;
              if(m.pattern==='diamond'){
                const q=axial+phase;
                const other=q-Math.round(q/pitch)*pitch;
                if(Math.abs(other)<Math.abs(d))d=-other;
              }
              if(Math.abs(d)<cut+step*2){
                const u=clamp(-1,d/cut,1);
                const recess=m.section==='vee'?1-Math.abs(u):m.section==='round'?Math.sqrt(1-u*u):1;
                const tilt=m.section==='vee'?Math.sign(u):m.section==='round'?u:0;
                const inside=clamp(0,(cut-Math.abs(d))/step+.5,1);
                tone=1-shadow*inside*(.27+.73*recess+.18*tilt);
                lip=shadow*(65*glow(d+cut-.13,step)+11*glow(d-.2,step)-10*glow(d-cut+step,step));
              }
            }
            const specular=shine+(polish?3:fine?6:12)*noise;
            const base=bright*chamfer*tone,add=(chamfer*specular+(edge<2 ? 24*glow(edge-.65,.33) : 0))*tone+lip;
            set(i,base*rgb[0]+add,base*rgb[1]+add,base*rgb[2]+add);
          }else{
            const q=(x-v*cos)/sin,rr=Math.hypot(q,y);
            if(rr>faceRadius)continue;
            const ang=Math.atan2(y,q);
            if(body&&rr>core+1.25){
              const light=.98-.24*t+.38*glow(rr-faceRadius+.9,.6)-.38*glow(rr-core-2,.9)+.08*noise;
              set(i,light*rgb[0]+6,light*rgb[1]+6,light*rgb[2]+6);
            }else if(body&&rr>core){
              set(i,182-45*t,53-13*t,51-12*t);
            }else if(end&&rr<r*.43){
              const l=rr<r*.31?17:84+38*Math.sin(ang);
              set(i,l,l+6,l+15);
            }else{
              const disc=body?core:r;
              const l=147+57*Math.sin(2*ang+.45)+18*Math.cos(4*ang)+6*Math.cos(6.7*rr)+7*noise+
                52*glow(rr-disc+1,.55)-52*glow(rr-disc,.4)-(body?54*glow(rr-core*.45,5)+33*glow(rr-core*.88,.56):0);
              steel(i,l);
            }
          }
        }
      }
    }
    ctx.putImageData(image,0,0);
  }
  function showRender(fast=false) {
    get('degrees').value=angle.value+'°';
    if(!ctx || get('model').hidden)return;
    if(frame)cancelAnimationFrame(frame);
    frame=requestAnimationFrame(()=>{
      frame=0;
      render(model(),Number(angle.value),fast);
    });
  }
  function setView(name) {
    for(const view of views) {
      const visible=view.dataset.view===name;
      view.setAttribute('aria-pressed',String(visible));
      get(view.dataset.view).hidden=!visible;
    }
    form.dataset.view=name;
    if(name==='model')showRender();
    if(name!=='cad' && location.hash==='#cad'){
      try{history.replaceState(history.state,'',location.pathname+location.search)}catch{}
    }
  }
  for(const view of views)view.addEventListener('click',()=>setView(view.dataset.view));
  if(!ctx){
    views[0].hidden=true;
    setView('sketch');
  }
  // The file input has no name, never enters entries() and is held in memory
  // only as long as the preview is open. Geometry stays in a disposable worker.
  function setupCAD(){
    const panel=get('cad'),labels=panel.dataset,input=get('file'),status=get('cad-status');
    const view=get('part'),zoom=get('zoom'),handle=view.getContext('2d');
    let worker=null,timer=0,yaw=0,pitch=0,ready=false,busy=false,pending=null,pointer;
    function close(msg=''){
      clearTimeout(timer);
      if(worker)worker.terminate();
      worker=null;ready=busy=false;pending=pointer=null;
      get('cad-stage').hidden=get('orbit').hidden=get('remove').hidden=true;
      input.value='';view.width=960;status.textContent=msg;
    }
    function fail(){close(labels.unsupported)}
    function request(fast=false){
      if(!ready)return;
      if(busy){pending=fast;return}
      busy=true;
      worker.postMessage({yaw,pitch,zoom:Number(zoom.value)/100,fast});
    }
    function fit(){
      yaw=.54;pitch=.45;zoom.value='100';request();
    }
    function select(){
      const file=input.files[0];
      if(!file)return;
      close();
      if(!/\.(stl|stp|step|igs|iges)$/i.test(file.name)||!file.size||file.size>10000000){
        status.textContent=labels.limit+' · STL / STEP / IGES';return;
      }
      status.textContent=labels.loading;get('remove').hidden=false;
      try{
        const current=new Worker(labels.worker);
        worker=current;
        timer=setTimeout(fail,40000);
        current.onerror=()=>{if(worker===current)fail()};
        current.onmessage=({data})=>{
          if(worker!==current)return;
          if(data.error){fail();return}
          if(data.sizes){
            status.textContent=file.name+' · '+labels.bounds+' (X × Y × Z) ≈ '+
              data.sizes.map(v=>v.toLocaleString(lang,{maximumSignificantDigits:6})).join(' × ')+
              ' '+(data.stl?labels.unitless:'mm');
            ready=true;fit();return;
          }
          clearTimeout(timer);
          view.width=data.width;view.height=data.height;
          handle.putImageData(new ImageData(data.p,data.width,data.height),0,0);
          get('cad-stage').hidden=get('orbit').hidden=false;
          busy=false;
          if(pending!==null){const fast=pending;pending=null;request(fast)}
        };
        current.postMessage({file});
      }catch{fail()}
    }
    get('open').onclick=()=>input.click();
    input.onchange=select;
    get('fit').onclick=fit;
    get('remove').onclick=()=>{close();get('open').focus()};
    zoom.oninput=()=>request(true);
    zoom.onchange=()=>request();
    view.addEventListener('pointerdown',e=>{
      if(!e.isPrimary||e.button!==0)return;
      view.setPointerCapture(e.pointerId);
      pointer={x:e.clientX,y:e.clientY,yaw,pitch};
    });
    view.addEventListener('pointermove',e=>{
      if(!pointer||!view.hasPointerCapture(e.pointerId))return;
      yaw=pointer.yaw+(e.clientX-pointer.x)*5/view.clientWidth;
      pitch=pointer.pitch-(e.clientY-pointer.y)*4/view.clientHeight;
      request(true);
    });
    view.addEventListener('lostpointercapture',()=>{pointer=null;request()});
    view.addEventListener('keydown',e=>{
      if(!['ArrowRight','ArrowLeft','ArrowUp','ArrowDown'].includes(e.key))return;
      e.preventDefault();
      if(e.key==='ArrowRight')yaw+=.12;
      if(e.key==='ArrowLeft')yaw-=.12;
      if(e.key==='ArrowUp')pitch+=.12;
      if(e.key==='ArrowDown')pitch-=.12;
      request();
    });
    panel.oninput=panel.onchange=e=>e.stopPropagation();
    form.addEventListener('reset',()=>close());
    window.addEventListener('pagehide',()=>close());
  }
  const cadAvailable=typeof Worker!=='undefined' && ctx;
  if(cadAvailable)setupCAD();
  else views.find(v=>v.dataset.view==='cad').hidden=true;
  function openCAD(){
    if(cadAvailable && location.hash==='#cad'){
      setView('cad');
      form.scrollIntoView({block:'start'});
    }
  }
  window.addEventListener('hashchange',openCAD);

  let drag;
  canvas.addEventListener('pointerdown',e=>{
    if(e.button!==0 || !e.isPrimary)return;
    drag={x:e.clientX,start:Number(angle.value)};
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove',e=>{
    if(!drag || !canvas.hasPointerCapture(e.pointerId))return;
    angle.value=String(drag.start-135*(e.clientX-drag.x)/canvas.clientWidth);
    showRender(true);
  });
  canvas.addEventListener('lostpointercapture',()=>{drag=null;showRender()});

  function active(k) {
    form.dataset.active = k;
    for (const pin of pins) pin.classList.toggle('rs-active',pin.dataset.pin === k);
  }
  function update(fast=false) {
    get('error').textContent='';
    get('copy').hidden=true;
    const pattern=activePattern();
    get('groove-fields').hidden=!grooved();
    get('pitch-slider').hidden=!grooved();
    for(const button of patterns)button.setAttribute('aria-pressed',String(button.dataset.pattern===pattern));
    for(const field of [...grooveDimensions,...grooveOptions])get(field).disabled=!grooved();
    for(const id of ['hand','starts']){
      const available=id==='hand'?pattern==='spiral':['diamond','spiral','chevron'].includes(pattern);
      get(id).closest('.rs-field').hidden=get(id).disabled=!available;
    }
    const invalid=validate();
    const m=model();
    spacing.min=String(Math.min(1,m.pitch));
    spacing.max=String(Math.max(60,m.pitch));
    spacing.value=String(m.pitch);
    const label=fmt(m.pitch/factor())+' '+unit;
    get('preview-pitch').value=label;
    spacing.setAttribute('aria-valuetext',label);
    get('diagram').innerHTML=diagram(m,false);
    showSection(m);
    get('print-diagram').innerHTML=diagram(m,true)+
      (grooved()&&m.section?sectionDiagram(m).replace('<svg ','<svg class="rs-profile-print" '):'');
    get('values').textContent=invalid ? get(invalid).validationMessage : summary(false);
    canvas.setAttribute('aria-label',[t.sketch,...['colour','profile','pattern'].filter(id=>!get(id).disabled&&get(id).value)
      .map(id=>get(id).selectedOptions[0].textContent)].join(' · '));
    showRender(fast);
  }
  for(const pin of pins)pin.addEventListener('click',()=>{
    const field=get(pin.dataset.pin);
    field.focus();
    field.select();
  });
  for(const button of patterns)button.addEventListener('click',()=>{
    const type=button.dataset.pattern;
    get('profile').value=type==='smooth'?'plain':'grooves';
    get('pattern').value=type==='smooth'?'':type;
    update();
  });
  for(const k of dimensions){
    get(k).addEventListener('focus',()=>active(k));
    measure(k);
  }
  function changed(event){
    const target=event.target;
    if(target===angle){showRender(event.type==='input');return}
    if(target===spacing){
      metric.pitch=Number(spacing.value);
      get('pitch').value=fmt(metric.pitch/factor());
    }
    const k=target.id.slice(3);
    if(dimensions.includes(k))measure(k);
    if(target===get('pattern') && get('pattern').value && ctx)setView('model');
    update(target===spacing && event.type==='input');
  }
  form.addEventListener('input',changed);
  form.addEventListener('change',changed);
  function switchTo(next) {
    unit = next;
    for (const el of units) el.setAttribute('aria-pressed',String(el.dataset.switch === unit));
    for (const el of form.querySelectorAll('[data-unit]')) el.textContent = unit;
    for (const k of dimensions) if (Number.isFinite(metric[k])) get(k).value = fmt(metric[k] / factor());
    update();
  }
  function focusError(id) {
    if ('EFGH'.includes(id)) get('shafts').open=true;
    get(id).focus();
  }
  for (const button of units) button.addEventListener('click', () => {
    if (button.dataset.switch === unit) return;
    const invalid = dimensions.find(id => Number.isNaN(metric[id]));
    if (invalid) {
      if(isGrooveSetting(invalid)&&!grooved()){
        for(const k of grooveDimensions)if(Number.isNaN(metric[k])){metric[k]=null;get(k).value=''}
      }else{focusError(invalid);return}
    }
    switchTo(button.dataset.switch);
  });
  function summary(quote) {
    const rows=entries(false);
    const lines=rows.length ? rows : entries(true);
    if(quote) return [t.title,...lines.map(line=>line.join('    '))].join('\n');
    return lines.map(line=>line.join('    ')).join('\n');
  }
  function valid() {
    const invalid = validate();
    if (invalid) {focusError(invalid); return false}
    return true;
  }
  form.addEventListener('reset', () => {
    for (const k of dimensions) metric[k] = null;
    active('');
    get('shafts').open=false;
    queueMicrotask(() => {
      switchTo('mm');
      setView(ctx?'model':'sketch');
    });
  });
  get('export').addEventListener('click',download);
  get('print').addEventListener('click', () => {
    if (!valid())return;
    get('values').textContent=summary(false);
    window.print();
  });
  form.addEventListener('submit', e => {
    e.preventDefault();
    if(form.dataset.view==='cad'||!valid())return;
    if (!keys.some(k => k !== 'quantity' && !get(k).disabled && get(k).value.trim())) {
      get('error').textContent = t.empty;
      get('A').focus();
      return;
    }
    const text = summary(true);
    try {
      sessionStorage.setItem(key, JSON.stringify({lang, text, until:Date.now()+300000}));
    } catch {
      get('copy').hidden = false;
      get('text').value = text;
      get('text').focus();
      get('text').select();
      return;
    }
    document.dispatchEvent(new Event('rt:spec-attached'));
    location.assign(t.goto+'#roller-spec');
  });
  update();
  form.hidden = false;
  openCAD();
})();
