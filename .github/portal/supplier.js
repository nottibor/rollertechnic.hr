(() => {
'use strict';
const $=id=>document.getElementById(id), doc=document.documentElement, preview=doc.dataset.mode==='preview';
const main=$('workspace'),modal=$('popup'),esc=s=>String(s??'').replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]));
const icons={
 board:'M3 4h18v16H3z M9 4v16m6-16v16',table:'M3 5h18v14H3z M3 10h18M3 15h18M9 5v14',
 add:'M12 5v14M5 12h14', close:'M6 6l12 12M18 6L6 18', check:'M4 12l5 5L20 6',
 tasks:'M9 4H4v16h16V9 M9 11l4 4 8-10', date:'M4 6h16v15H4zM4 10h16M8 3v5m8-5v5',
 chat:'M5 17a8 8 0 0 1-2-5.5C3 6.8 7 3 12 3s9 3.8 9 8.5S17 20 12 20a9 9 0 0 1-4-.9L3 21z',
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0zM15.5 15.5L21 21', import:'M4 15v5h16v-5M12 15V3M7 8l5-5 5 5',
 archive:'M3 4h18v4H3z M5 8v12h14V8m-9 4h4', person:'M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0zM4 21v-2a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v2',
 down:'M7 10l5 5 5-5', sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0 M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
 moon:'M20 14a8 8 0 0 1-10-10 9 9 0 1 0 10 10z',lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3m-4 5v2',
 clip:'M20 11L11 20a5 5 0 0 1-7-7L14 3a3.5 3.5 0 0 1 5 5L9 18a2 2 0 0 1-3-3l8-8',
 refresh:'M20 10a8 8 0 1 0-1 7M20 4v6h-6', filter:'M3 6h5m4 0h9M3 17h10m4 0h4M8 4h4v4H8zM13 15h4v4h-4z',
 menu:'M5 12h.1m6.9 0h.1m6.9 0h.1',info:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0zM12 11v5m0-9v.4'
};
const icon=k=>'<svg viewBox="0 0 24 24" aria-hidden="true" class="i '+k+'"><path d="'+icons[k]+'"/></svg>';
const button=(key,label,ico='',cls='',val='')=>'<button type="button" class="'+cls+'" data-cmd="'+key+'" data-id="'+esc(val)+'">'+(ico?icon(ico):'')+esc(label)+'</button>';
const ib=(key,ico,label,val='',cls='')=>'<button type="button" class="ib '+cls+'" data-cmd="'+key+'" title="'+esc(label)+'" aria-label="'+esc(label)+'" data-id="'+esc(val)+'">'+icon(ico)+'</button>';
const uid=()=>crypto.randomUUID(),sampleKey='rt-board-demo-v1';
let board,revision=0,admin=false,reviewOnly=false,labelFilter='',email='',archive=false,table=false,person='',search='',deadline='',dark=matchMedia('(prefers-color-scheme:dark)').matches,busy=false,drag=null,timer,memoryImport=false,pendingImport;
if(!preview)try{
 const saved=localStorage.getItem('rt-portal-theme');
 if(saved==='light'||saved==='dark')dark=saved==='dark';
}catch{}
const labelKey=l=>JSON.stringify([l.name,l.color]);
const catalog=()=>[...new Map([...(board.palette||[]),...board.cards.flatMap(c=>c.labels)].map(l=>[labelKey(l),l])).values()];
const lists=()=>board.lists.filter(l=>!l.closed), getList=id=>board.lists.find(l=>l.id===id), getCard=id=>board.cards.find(c=>c.id===id);
const opts=(arr,v)=>arr.map(([id,name])=>'<option value="'+esc(id)+'" '+(id===v?'selected':'')+'>'+esc(name)+'</option>').join('');
const select=(label,id,arr,value,ico)=>'<label class="pick">'+icon(ico)+'<select id="'+id+'" aria-label="'+esc(label)+'">'+opts(arr,value)+'</select>'+icon('down')+'</label>';
function flash(s){clearTimeout(timer);$('toast').textContent=s;timer=setTimeout(()=>$('toast').textContent='',4200)}
function pop(t,html,submit,fn,wide=false){
 if(modal.open)modal.close();
 modal.className=wide?'wide':'';
 modal.innerHTML='<form><div class="dialog-head"><h2 id="popup-title">'+esc(t)+'</h2>'+ib('cancel','close','Close')+'</div><div class="body">'+html+'</div><div class="dialog-actions"><span role="alert" id="error"></span>'+button('cancel','Cancel')+(submit?'<button type="submit" class="primary">'+esc(submit)+'</button>':'')+'</div></form>';
 modal.querySelector('form').onsubmit=async e=>{e.preventDefault();if(!busy)try{await fn(new FormData(e.target))}catch(err){$('error').textContent=err.message}};
 modal.showModal();modal.scrollTop=0;
}
const toastError=m=>modal.open?$('error').textContent=m:flash(m);
async function api(data){
 const r=await fetch('/api/supplier',{method:data?'POST':'GET',redirect:'error',cache:'no-store',headers:{'Content-Type':'application/json','X-RT-Request':'portal'},body:data&&JSON.stringify(data)});
 if(!r.ok)throw Error(({403:'Supplier board access required.',409:'A newer version exists. Refresh before editing again.',413:'Board exceeds the 1.5 MiB pilot limit.',400:'Check the board data and field lengths.',422:'Keep jobs technical. Send other details by email.'})[r.status]||'The board could not be saved or loaded.');
 return r.json();
}
function accept(data){({board,admin,email,revision,reviewOnly}=data)}
function clearFilters(){person=search=deadline=labelFilter='';archive=false}
async function load(){
 if(busy)return;
 try{
   if(preview){admin=true;email='Administrator';try{board=JSON.parse(localStorage.getItem(sampleKey))}catch{}if(!board)board=window.sampleJobs()}
   else accept(await api());
   clearFilters();draw();
 }catch(e){main.innerHTML='<div class="empty"><h2>'+esc(e.message)+'</h2>'+button('reload','Try again','refresh')+' <a href="/">Portal home</a></div>'}
}
async function save(change,msg,reset=false){
 if(busy)return;
 busy=true;doc.classList.add('busy');
 try{
  let next=structuredClone(board);
  next=change(next)||next;
  if(preview){
   if(!memoryImport){try{localStorage.setItem(sampleKey,JSON.stringify(next))}catch{msg='Changes are in memory only.'}}
   board=next;
  }else accept(await api({revision,board:next}));
  const oldScroll=main.querySelector('.grid')?.scrollLeft||0;
  if(modal.open)modal.close();
  if(reset)clearFilters();
  draw();
  if(!reset&&main.querySelector('.grid'))main.querySelector('.grid').scrollLeft=oldScroll;
  flash(msg||'Saved');
 }catch(e){toastError(e.message)}finally{busy=false;doc.classList.remove('busy')}
}
function day(s){
 if(!s)return '';
 if(s.length===10)return s;
 const d=new Date(s);
 if(!Number.isFinite(d.getTime()))return '';
 return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
}
const today=()=>day(new Date().toISOString());
const dueState=c=>c.dueComplete?'done':!day(c.due)?'':day(c.due)<today()?'late':day(c.due)===today()?'today':'';
function fmt(s,year=false){return day(s)?new Date(day(s)+'T12:00:00').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:year?'numeric':undefined}):''}
const swatches=['blue','green','yellow','orange','red','purple','pink','sky','lime','black'];
const tone=s=>['lime_dark','red_light','orange_light','orange_dark','purple_dark','black_dark'].includes(s)?s:swatches.find(c=>s===c||s.startsWith(c+'_'))||'gray';
function avatar(id){
 const i=board.members.findIndex(x=>x.id===id),name=board.members[i]?.name||'?';
 return '<span class="ava p'+(i%5)+'" title="'+esc(name)+'" aria-label="'+esc(name)+'">'+esc(name.trim().split(/\s+/).slice(0,2).map(n=>n[0]).join('').toUpperCase())+'</span>';
}
const field=(c,k)=>c.fields.find(f=>f.name===k)?.value||'';

function roller(type){
 if(!['blue','groove','red','teal'].includes(type))return '';
 const id='r'+uid(),shades=({blue:['#1f367b','#698be7','#294eaf','#142a7e','#07174c','#3359b6'],red:['#a73220','#ff9775','#fc5836','#c52715','#7c160e','#e84a2f'],groove:['#212831','#7c8798','#3e4a58','#1b2533','#0c1119','#404a59'],teal:['#157e80','#88e7de','#31bbb5','#098080','#035659','#229894']})[type];
 const fill=k=>'url(#'+id+k+')';
 const gradient=(k,s)=>'<linearGradient id="'+id+k+'" x2="0" y2="1">'+s.map((x,i)=>'<stop offset="'+i/(s.length-1)+'" stop-color="'+x+'"/>').join('')+'</linearGradient>';
 const shaft=(x,w,r)=>'<rect x="'+x+'" y="'+(50-r)+'" width="'+w+'" height="'+2*r+'" fill="'+fill('m')+'"/><ellipse cx="'+(x+w)+'" cy="50" rx="'+r*.39+'" ry="'+r+'" fill="#cad4e2" stroke="#647085" stroke-width=".8"/>';
 const ring=(x,r,color)=>'<ellipse cx="'+x+'" cy="50" rx="'+.37*r+'" ry="'+r+'" fill="'+color+'"/>';
 return '<svg class="roll '+type+'" viewBox="0 0 300 106" aria-hidden="true"><defs>'+gradient('m',['#566279','#f9ffff','#a0acbd','#e0e6ec','#546178','#354055','#dfe9f1'])+gradient('c',shades)+'<radialGradient id="'+id+'s"><stop stop-color="#1f365e" stop-opacity=".24"/><stop offset="1" stop-color="#1f365e" stop-opacity="0"/></radialGradient></defs>'+
 '<ellipse cx="145" cy="86" rx="126" ry="13" fill="'+fill('s')+'"/><g transform="rotate(-10 150 50)">'+shaft(17,40,6)+shaft(34,40,10)+ring(66,27,fill('c'))+
 '<path d="M66 23H225V77H66a10 27 0 1 1 0-54" fill="'+fill('c')+'"/>'+
 (type==='groove'?Array.from({length:19},(_,i)=>'<path d="M'+(74+i*8)+' 23a10 27 0 0 0 0 54" fill="none" stroke="#0d1423" stroke-width="2"/><path d="M'+(76+i*8)+' 23a10 27 0 0 0 0 54" fill="none" stroke="#ffffff" stroke-opacity=".38"/>').join(''):'')+
 ring(225,27,shades[4])+ring(226,26,shades[2])+ring(226,20,'#34465e')+ring(227,19,fill('m'))+ring(228,13,'#485363')+shaft(228,19,11)+shaft(247,20,8)+shaft(267,13,5.5)+ring(280,2.6,'#384663')+'</g></svg>';
}
function draw(){
 doc.dataset.theme=dark?'dark':'light';
 main.removeAttribute('aria-busy');
 $('header').innerHTML='<div class="container bar"><img src="/logo.svg" class="brand" alt="Roller Technic"><span class="section-name">Supplier portal</span><div class="right">'+
 (preview?'<span class="status">'+icon('lock')+(memoryImport?'Private import · in memory':'Private preview')+'</span>':(admin?'<a href="/">Passports</a>':'')+'<a href="/logout">Sign out</a>')+ib('theme',dark?'sun':'moon','Switch colour theme')+'</div></div>';
 if(!board){
  main.innerHTML='<div class="empty"><h1>Supplier board</h1><p>'+(admin?'Import a Trello board or start a new one.':'Your board hasn’t been set up yet.')+'</p>'+(admin?button('import','Import Trello','import')+button('paste','Paste board JSON')+button('start','New board','add','primary'):'')+'</div><input id="json" type="file" accept=".json,application/json" hidden>';$('json').onchange=readImport;return;
 }

 const heads=board.members.slice(0,4).map(m=>avatar(m.id)).join('');
 main.innerHTML='<div class="container top"><section class="heading"><div><div class="eyebrow">'+(preview&&!memoryImport?'<span class="flag" aria-hidden="true"></span>Slovenia <b>/</b> Demo workshop':reviewOnly?icon('lock')+'Administrator review':'Supplier workspace')+'</div><h1>'+esc(board.title)+'</h1>'+(reviewOnly?'<p class="hint">Only administrators can see this board.</p>':'')+'</div>'+
 '<div class="controls">'+(admin?'<button type="button" data-cmd="people" class="avatars people" aria-label="Board members" title="Board members">'+(heads||icon('person')):'<div class="avatars">'+heads)+(board.members.length>4?'<span class="ava">+'+(board.members.length-4)+'</span>':'')+(admin?'</button>':'</div>')+
 (admin?button('import','Import Trello','import','bdr'):'')+
 (lists().length?button('new','New job','add','primary'):button('new-list','Add list','add','primary'))+'</div></section>'+
 '<div class="tools"><div class="mode">'+['Board','List','Archive'].map((n,i)=>button(n.toLowerCase(),n,['board','table','archive'][i],((i===2?archive:!archive&&i===Number(table))?'sel':''))).join('')+'</div>'+
 '<div class="filters"><label class="find">'+icon('search')+'<input id="search" type="search" aria-label="Search jobs" placeholder="Search jobs" value="'+esc(search)+'"></label>'+
 select('Assignee','person',[['','Everyone'],['none:','Unassigned'],...board.members.map(x=>[x.id,x.name])],person,'person')+
 select('Filter by label','labelFilter',[['','All labels'],...catalog().map(l=>[labelKey(l),l.name||l.color])],labelFilter,'filter')+
 select('Due dates','deadline',[['','All dates'],['late','Overdue'],['today','Due today'],['week','Next 7 days'],['done','Completed'],['unscheduled','No due date']],deadline,'date')+
 (preview?ib('reset','refresh',memoryImport?'Return to demo':'Reset demo'):ib('reload','refresh','Refresh board'))+'</div></div></div>'+
 '<div id="results" class="container"></div>'+
 '<footer class="container"><span>'+(preview?(memoryImport?'Local preview · Imported data clears on reload.':'Fictional jobs · Edits stay in this browser.'):'Revision '+revision+' · '+esc(email))+'</span>'+
 (archive?'':button('new-list','Add list','add','quiet'))+(preview&&memoryImport?button('reset','Return to demo','','quiet'):'')+'</footer><input id="json" type="file" accept=".json,application/json" hidden>';
 $('search').oninput=e=>{search=e.target.value;results()};
 $('person').onchange=e=>{person=e.target.value;results()};
 $('labelFilter').onchange=e=>{labelFilter=e.target.value;results()};
 $('deadline').onchange=e=>{deadline=e.target.value;results()};
 $('json').onchange=readImport;
 results();
}
function visible(c){
 if(labelFilter&&!c.labels.some(l=>labelKey(l)===labelFilter))return false;
 if(person&&(person==='none:'?c.memberIds.length:!c.memberIds.includes(person)))return false;
 if(deadline){
   const d=day(c.due);
   if(deadline==='unscheduled'?d:deadline==='week'?(!d||c.dueComplete||d<today()||(Date.parse(d)-Date.parse(today()))>=7*86400000):dueState(c)!==deadline)return false;
 }
 return !search||[c.title,c.description,c.ref,...c.labels.map(l=>l.name),...c.fields.map(f=>f.value),...c.comments.map(f=>f.text),...c.checklists.flatMap(l=>l.items.map(x=>x.title))].join(' ').toLowerCase().includes(search.trim().toLowerCase());
}
function card(c){
 const items=c.checklists.flatMap(l=>l.items),finished=items.filter(x=>x.done).length,date=day(c.due),due=dueState(c);
 const dim=field(c,'Dimensions');
 return '<button type="button" draggable="'+(!archive&&!table)+'" data-id="'+esc(c.id)+'" data-cmd="edit" class="card">'+
 '<span class="card-main"><span class="line"><span class="ref">'+esc(c.ref||'Job')+'</span>'+c.labels.map(l=>'<span class="tag '+tone(l.color)+'">'+esc(l.name||l.color)+'</span>').join('')+'</span><strong>'+esc(c.title)+'</strong>'+(dim?'<span class="dim">'+esc(dim)+'</span>':'')+'</span>'+
 (archive||table?'<span class="status-text">'+esc(getList(c.listId).title)+'</span>':preview&&!memoryImport?roller(field(c,'Illustration')):'')+
 '<span class="foot">'+(date?'<span class="due '+due+'">'+icon(c.dueComplete?'check':'date')+(due==='today'?'Today':fmt(date))+'</span>':'')+
 (items.length?'<span class="'+(finished===items.length?'done':'')+'">'+icon('tasks')+finished+'/'+items.length+'</span>':'')+(c.comments.length?'<span>'+icon('chat')+c.comments.length+'</span>':'')+(c.attachments.length?'<span>'+icon('clip')+c.attachments.length+'</span>':'')+
 '<span class="avatars">'+c.memberIds.slice(0,2).map(avatar).join('')+'</span></span></button>';
}
function results(){
 const host=$('results'),columns=lists(),grouped=new Map(board.lists.map(l=>[l.id,[]])),shown=[];
 for(const c of board.cards)if(Boolean(c.closed||getList(c.listId)?.closed)===archive&&visible(c)){grouped.get(c.listId)?.push(c);shown.push(c)}
 const none='<div class="empty"><h2>'+(archive?'No matching archived jobs':'No jobs found')+'</h2>'+(search||person||deadline||labelFilter?button('clear','Clear filters','','bdr'):'')+'</div>';
 if(archive||table){
   host.innerHTML='<div class="list">'+(archive?board.lists.filter(l=>l.closed).map(l=>'<div class="closed">Archived list · '+esc(l.title)+button('restore-list','Restore list','','bdr',l.id)+'</div>').join(''):'')+(shown.map(card).join('')||none)+'</div>';return;
 }
 const lastX=host.querySelector('.grid')?.scrollLeft||0;
 host.innerHTML=(columns.length?'<div class="grid">'+columns.map((l,i)=>{
  const jobs=grouped.get(l.id);
  return '<section class="lane" data-lane="'+esc(l.id)+'"><div class="lane-h"><i class="dot d'+(i%5)+'"></i><h2>'+esc(l.title)+'</h2><small>'+jobs.length+'</small>'+ib('lane','menu','Edit list '+l.title,l.id)+'</div><div class="drop">'+jobs.map(card).join('')+'</div>'+button('new','Add job','add','quiet',l.id)+'</section>';
 }).join('')+'</div>':none)+(!shown.length&&(search||person||deadline||labelFilter)?button('clear','Clear filters','','bdr'):'');
 if(host.querySelector('.grid'))host.querySelector('.grid').scrollLeft=lastX;
}
function listEditor(id){
 const l=getList(id);
 pop(l?'Edit list':'New list','<label>List name<input required name="title" maxlength="512" value="'+esc(l?.title)+'"></label>'+
 (l?'<label>Position<select name="idx">'+opts(lists().map((x,i)=>[x.id,String(i+1)]),id)+'</select></label><label class="tick"><input name="archive" type="checkbox"> Archive this list and hide its jobs</label>':''),'Save list',fd=>{
 const title=fd.get('title').trim();if(!title)throw Error('Enter a list name.');
 return save(b=>{
   if(!l){b.lists.push({id:uid(),title,closed:false});return}
   const a=b.lists.findIndex(x=>x.id===id),z=b.lists.findIndex(x=>x.id===fd.get('idx'));
   const [m]=b.lists.splice(a,1);m.title=title;m.closed=fd.has('archive');b.lists.splice(z,0,m);
 },'List saved',true);
 });
}


function editor(id,lane,source){
 const c=getCard(id),fresh=!c,o=c||{id:uid(),title:'',ref:'',description:'',labels:[],fields:[],checklists:[],comments:[],attachments:[],due:'',start:'',dueComplete:false,memberIds:[],listId:lane||lists()[0]?.id};
 if(!lists().length)return flash('Restore or add a list first.');

 // Reuse the work instructions without copying the history of an earlier order.
 if(fresh&&source){
  o.title=source.title;
  o.description=source.description;
  o.labels=structuredClone(source.labels);
  o.fields=source.fields.filter(f=>f.name==='Dimensions').map(f=>({...f}));
  o.checklists=source.checklists.map(l=>({id:uid(),title:l.title,items:l.items.map(i=>({id:uid(),title:i.title,done:false}))}));
 }
 const assigned=board.members.map(m=>'<label class="tick"><input type="checkbox" name="assignee" value="'+esc(m.id)+'" '+(o.memberIds.includes(m.id)?'checked':'')+'>'+esc(m.name)+'</label>').join('');
 const input=(name,label,val,max=512,extra='')=>'<label>'+label+'<input name="'+name+'" value="'+esc(val)+'" maxlength="'+max+'" '+extra+'></label>';
 const labels=catalog(),chosen=new Set(o.labels.map(labelKey));
 const fields=o.fields.map((f,i)=>f.name==="Trello card"&&/^[a-zA-Z0-9]{8}$/.test(f.value)?'<a class="source-card" rel="noopener noreferrer" target="_blank" href="https://trello.com/c/'+f.value+'">Open in Trello</a>':f.name==='Illustration'&&preview&&!memoryImport?'':'<label>'+esc(f.name)+'<textarea rows="1" name="f'+i+'" maxlength="65536">'+esc(f.value)+'</textarea></label>').join('');
 const dims=(!o.fields.some(f=>f.name==='Dimensions'))?input('dim','Dimensions','',512,'placeholder="Ø × face length (mm)"'):'';
 const checklists=o.checklists.map((list,n)=>'<fieldset><legend>'+esc(list.title)+'</legend>'+list.items.map((it,i)=>'<label class="tick"><input type="checkbox" name="task'+n+'-'+i+'" '+(it.done?'checked':'')+'>'+esc(it.title)+'</label>').join('')+'</fieldset>').join('');
 const notes=o.comments.map(v=>'<article><b>'+esc(v.author)+'</b> <time>'+esc(fmt(v.at,true))+'</time><p>'+esc(v.text)+'</p></article>').join('');
 const docs=o.attachments.length?'<section><h3>Attachment names</h3><p class="hint">Files remain in Trello.</p>'+o.attachments.map(a=>'<p>'+icon('clip')+esc(a.name)+'</p>').join('')+'</section>':'';
 const archived=c&&(c.closed||getList(c.listId).closed);
 pop(fresh?'New job':(o.ref||'Job details'),'<div class="edit-grid"><div>'+
 (fresh?'':button('reuse','Use as template','add','bdr reuse',o.id))+
 input('title','Job title',o.title,512,'required autofocus')+
 '<label>Description<textarea rows="4" maxlength="65536" name="description">'+esc(o.description)+'</textarea></label>'+
 checklists+'<label>Add checklist steps<textarea rows="2" name="addsteps" placeholder="One step per line" maxlength="4096"></textarea></label>'+docs+
 '<section><h3>Comments</h3>'+notes+'<label><textarea name="comment" aria-label="Add comment" rows="2" maxlength="65536" placeholder="Add a comment"></textarea></label></section></div>'+
 '<div><label>List<select name="lane">'+opts(lists().map(l=>[l.id,l.title]),o.listId)+'</select></label>'+
 (fresh?input('ref','Reference','',128,'placeholder="RT-…"'):'')+
 '<div class="dates">'+input('start','Start',day(o.start),32,'type="date"')+input('due','Due',day(o.due),32,'type="date"')+'</div>'+
 '<label class="tick"><input type="checkbox" name="done" '+(o.dueComplete?'checked':'')+'> Mark due date complete</label>'+
 fields+dims+'<fieldset><legend>Assigned to</legend>'+(assigned||'<small>No people assigned to this board.</small>')+'</fieldset>'+
 '<fieldset><legend>Labels</legend>'+labels.map((l,i)=>'<label class="tick"><input type="checkbox" name="tag'+i+'" '+(chosen.has(labelKey(l))?'checked':'')+'><span class="tag '+tone(l.color)+'">'+esc(l.name||l.color)+'</span></label>').join('')+
 '<div class="dates"><input name="tag" aria-label="New label" maxlength="512" placeholder="New label"><select name="colour" aria-label="Label colour">'+opts(swatches.map(x=>[x,x[0].toUpperCase()+x.slice(1)]),'blue')+'</select></div></fieldset>'+
 (fresh?'':archived?'<p class="hint">Saving restores this job to the selected list.</p>':'<label class="tick"><input type="checkbox" name="archive"> Archive job</label>')+
 '</div></div>',archived?'Restore job':fresh?'Create job':'Save changes',fd=>{
   const get=k=>String(fd.get(k)||'').trim(),changes=structuredClone(o);
   changes.title=get('title');if(!changes.title)throw Error('Job title is required.');
   changes.listId=get('lane');changes.closed=fd.has('archive');changes.description=get('description');
   changes.memberIds=fd.getAll('assignee');changes.dueComplete=fd.has('done');
   for(const k of ['start','due'])if(day(changes[k])!==get(k))changes[k]=get(k);
   if(changes.start&&changes.due&&day(changes.start)>day(changes.due))throw Error('Start must precede the due date.');
   if(fresh)changes.ref=get('ref')||'RT-'+(board.cards.length+1)+'-'+changes.id.slice(0,4);
   changes.fields.forEach((f,i)=>{if(fd.has('f'+i))f.value=get('f'+i)});
   if(get('dim'))changes.fields.push({name:'Dimensions',value:get('dim')});
   changes.labels=labels.filter((_,i)=>fd.has('tag'+i));
   if(get('tag'))changes.labels.push({name:get('tag'),color:get('colour')});
   changes.checklists.forEach((l,n)=>l.items.forEach((it,i)=>it.done=fd.has('task'+n+'-'+i)));
   const steps=get('addsteps').split('\n').map(x=>x.trim()).filter(Boolean);
   if(steps.some(s=>s.length>512))throw Error('Use 512 characters or fewer per step.');
   if(steps.length) {
    if(!changes.checklists.length) changes.checklists.push({id:uid(),title:'Work steps',items:[]});
    changes.checklists[0].items.push(...steps.map(title=>({id:uid(),title,done:false})));
   }
   if(get('comment'))changes.comments.push({id:uid(),text:get('comment'),author:preview?'You':admin?'Roller Technic':'Supplier',at:new Date().toISOString()});
   return save(b=>{
     if(admin&&get('tag') && (b.palette?.length||0)<500){
       const last=changes.labels.at(-1);
       if(!b.palette?.some(l=>labelKey(l)===labelKey(last)))(b.palette??=[]).push(last);
     }
     if(fresh)b.cards.unshift(changes);else b.cards[b.cards.findIndex(x=>x.id===id)]=changes;
   },fresh?'Job created':changes.closed?'Moved to archive':archived?'Job restored':'Changes saved',fresh||archived);
 },true);
}
async function readImport(e){
 const f=typeof e==='string'?new Blob([e]):e.target.files[0];
 if(typeof e!=='string')e.target.value='';if(!f||busy||!admin)return;
 try{
   if(f.size>64*1024*1024)throw Error('This file exceeds 64 MiB. Export just the supplier board.');
   pendingImport=globalThis.parseTrelloBoard(await f.text());
   const {board:incoming,warnings,stats}=pendingImport;
   const names={lists:'Lists',cards:'Jobs',archivedCards:'Archived jobs',members:'People',comments:'Comments',checklists:'Checklists',items:'Steps',attachments:'File names'};
   const blocked=!preview&&(!!board||stats.exceedsLimits);
   pop('Review Trello import','<h3>'+esc(incoming.title)+'</h3><dl class="summary">'+Object.entries(names).map(([k,label])=>'<div><dt>'+label+'</dt><dd>'+stats[k]+'</dd></div>').join('')+'</dl>'+
   '<details><summary>Review lists and job titles</summary>'+incoming.lists.map(l=>'<h3>'+esc(l.title)+'</h3>'+incoming.cards.filter(c=>c.listId===l.id).map(c=>'<p>'+esc(c.title)+'</p>').join('')).join('')+'</details>'+
   '<ul class="hint">'+warnings.map(w=>'<li>'+esc(w)+'</li>').join('')+'</ul>'+
   (preview?'<p>This opens the export in this tab only. Nothing is uploaded or shared. Refresh to return to your demo.</p>':
   blocked?'<p>The pilot can import only into an empty board within its size limit. No changes made.</p>':
   reviewOnly?'<label class="tick"><input type="checkbox" required> Import this copy for administrator review only. This will not invite or give access to anyone.</label>':
    '<label class="tick"><input type="checkbox" required> I reviewed this board, including archived jobs, notes and custom fields. All its contents may be shared with the authorised supplier team.</label>'),
    blocked?'':preview?'Open local preview':'Import board',()=>{
     if(preview){board=incoming;memoryImport=true;table=false;clearFilters();modal.close();draw();flash('Local preview only');return}
     if(!blocked&&!board)return save(()=>incoming,'Board imported',true);
   });
 }catch(e){pop('Cannot import board','<p>'+esc(e.message)+'</p>','','')}
}
function people(){
 pop('Board members','<p class="hint">These names are for job assignments. Adding a name sends no invitation and grants no access.</p>'+
 board.members.map(m=>'<p class="member">'+avatar(m.id)+esc(m.name)+'</p>').join('')+
 '<label>New name<input name="name" required maxlength="512"></label>','Add member',fd=>{
 const name=fd.get('name').trim();if(!name||board.members.some(x=>x.name.toLowerCase()===name.toLowerCase()))throw Error('Use a new name.');
 return save(b=>{b.members.push({id:uid(),name})},'Name added');
 });
}
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-cmd]');if(!el||busy)return;
 const {cmd,id}=el.dataset;
 switch(cmd){
 case 'cancel':modal.close();break;
 case 'theme':dark=!dark;doc.dataset.theme=dark?'dark':'light';if(!preview)try{localStorage.setItem('rt-portal-theme',doc.dataset.theme)}catch{}el.innerHTML=icon(dark?'sun':'moon');break;
 case 'reload':load();break;
 case 'board':case 'list':case 'archive':table=cmd==='list';archive=cmd==='archive';draw();break;
 case 'new':editor(null,id);break;
 case 'edit':editor(id);break;
 case 'reuse':{
  const source=getCard(id);
  if(source)editor(null,undefined,source);
  break;
 }
 case 'people':if(admin)people();break;
 case 'lane':listEditor(id);break;
 case 'new-list':listEditor();break;
 case 'restore-list':save(b=>{b.lists.find(l=>l.id===id).closed=false},'List restored',true);break;
 case 'clear':clearFilters();draw();break;
 case 'start':
  if(admin&&!board)pop('New supplier board','<label>Name<input name="title" maxlength="512" required value="Production board"></label>','Create board',fd=>{
    const title=fd.get('title').trim();if(!title)throw Error('Enter a title.');
    return save(()=>({id:uid(),title,lists:['Incoming','In production','Quality check','Ready to ship'].map(title=>({id:uid(),title,closed:false})),members:[],cards:[]}), 'Board created',true);
  });break;
 case 'paste':
  if(admin&&!board)pop('Paste board JSON','<label>Paste board JSON<textarea required name="raw" rows="8" autocomplete="off" spellcheck="false"></textarea></label>','Review JSON',fd=>readImport(fd.get('raw')));break;
 case 'import':
  if(admin)pop('Import from Trello','<p>Open the supplier board in Trello. In the board menu, choose <b>Print, export, and share</b>, then <b>Export as JSON</b>.</p><p>Choose one board file to review it locally. Include only workshop and delivery details.</p><p class="hint">This is a one-time copy. Changes won’t sync with Trello. Attachment files and automations stay in Trello.</p>','Choose JSON file',()=>{modal.close();$('json').click()});break;
 case 'reset':
  if(preview)pop(memoryImport?'Return to demo?':'Reset demo?', '<p>'+(memoryImport?'This discards the in-memory import and its edits. Your demo is preserved.':'This restores the ten original fictional jobs and removes your local edits.')+'</p>','Continue',()=>{
   if(!memoryImport)try{localStorage.removeItem(sampleKey)}catch{}
   board=null;memoryImport=false;modal.close();table=false;load();
  });break;
 }
});
modal.addEventListener('cancel',e=>{if(busy)e.preventDefault()});
modal.addEventListener('close',()=>{pendingImport=null;if(!modal.open)modal.replaceChildren()});
document.addEventListener('dragstart',e=>{
 const el=e.target.closest('.card');if(!el||busy||archive||table)return;
 drag=el.dataset.id;e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain','job');
 el.classList.add('holding');
});
const clearDrop=()=>document.querySelectorAll('.target,.before').forEach(el=>el.classList.remove('target','before'));
const before=(lane,y)=>[...lane.querySelectorAll('.card:not(.holding)')].find(el=>{const b=el.getBoundingClientRect();return y<b.top+b.height/2});
document.addEventListener('dragover',e=>{
 if(!drag)return;const lane=e.target.closest('.lane');clearDrop();if(!lane)return;
 e.preventDefault();lane.classList.add('target');before(lane,e.clientY)?.classList.add('before');
 const grid=lane.parentElement,b=grid.getBoundingClientRect();if(e.clientX>b.right-40)grid.scrollLeft+=20;if(e.clientX<b.left+40)grid.scrollLeft-=20;
});
function end(){drag=null;clearDrop();document.querySelector('.holding')?.classList.remove('holding')}
document.addEventListener('dragend',end);
document.addEventListener('drop',e=>{
 const lane=e.target.closest('.lane');if(!lane||!drag)return;
 e.preventDefault();
 const id=drag,next=before(lane,e.clientY)?.dataset.id,to=lane.dataset.lane;end();
 if(!getCard(id)||!getList(to))return;
 save(b=>{
  const [item]=b.cards.splice(b.cards.findIndex(x=>x.id===id),1);item.listId=to;
  b.cards.splice(next?b.cards.findIndex(x=>x.id===next):b.cards.length,0,item);
 },'Moved to '+getList(to).title);
});
// Refresh on returning to the portal without interrupting a draft or drag.
if(!preview)document.addEventListener('visibilitychange',async()=>{
 if(document.hidden||modal.open||busy||drag||!board)return;
 const original=revision;
 try{
  const data=await api();
  if(original===revision&&data.revision!==revision&&!modal.open&&!busy&&!drag){
   accept(data);draw();flash('Board updated');
  }
 }catch{flash('Refresh to verify access before editing.')}
});
load();
})();
