(() => {
  const root=document.querySelector('.rt-library');
  if(!root)return;
  const clean=s=>s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/ł/g,'l').replace(/ß/g,'ss');
  const input=root.querySelector('input'),empty=root.querySelector('.lib-empty');
  const buttons=Array.from(root.querySelectorAll('.lib-tabs button'));
  const groups=Array.from(root.querySelectorAll('.lib-group'),section=>({
    section, rows:Array.from(section.querySelectorAll('.lib-list > *'),el=>[el,clean(el.textContent+' '+(el.dataset.terms||''))])
  }));
  let selected=0;
  function update(){
    let total=0;
    const words=clean(input.value.trim()).split(/\s+/);
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===selected)));
    groups.forEach(({section,rows},i)=>{
      let count=0;
      for(const [el,text] of rows){
        const visible=(!selected||i+1===selected)&&words.every(word=>text.includes(word));
        el.hidden=!visible;
        if(visible)count++;
      }
      section.hidden=!count;
      total+=count;
    });
    root.querySelector('output').textContent=total;
    empty.hidden=!!total;
  }
  buttons.forEach((b,i)=>b.onclick=()=>{selected=i;update()});
  input.addEventListener('input',update);
  empty.querySelector('button').onclick=()=>{selected=0;input.value='';update();input.focus()};
  root.querySelector('.lib-controls').hidden=false;
  update();
})();
