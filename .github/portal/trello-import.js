// Read a single Trello board export locally. Only the explicit board fields
// below survive normalization. Membership here is for display and assignment.
(() => {
  'use strict';

  function check(ok, message) {
    if (!ok) throw Error(message);
  }
  function object(x) {
    check(x && typeof x === 'object' && !Array.isArray(x), 'Invalid Trello record.');
    return x;
  }
  function rows(value) {
    if (value == null) return [];
    check(Array.isArray(value), 'Expected an array in this Trello export.');
    return value;
  }
  function ordered(values) {
    const pos = x => Number.isFinite(x.pos) ? x.pos : Infinity;
    return rows(values).map(object).sort((a,b) => pos(a) - pos(b));
  }
  function id(value) {
    check(typeof value === 'string' && /^[a-z0-9_-]{1,128}$/i.test(value) &&
      !['__proto__','constructor','prototype'].includes(value), 'Invalid or missing Trello ID.');
    return value;
  }
  function unique(set,value) {
    const key=id(value);
    check(!set.has(key), 'Duplicate Trello ID. Check the board export.');
    set.add(key);
    return key;
  }
  function index(records) {
    const map=new Map();
    for (const item of rows(records)) {
      const key=id(object(item).id);
      check(!map.has(key), 'Duplicate Trello ID. Check the board export.');
      map.set(key,item);
    }
    return map;
  }
  function bool(value) {
    check(value == null || typeof value === 'boolean', 'Invalid Trello flag.');
    return value === true;
  }
  function date(value) {
    if (value == null || value === '') return '';
    check(typeof value === 'string' &&
      /^\d{4}-\d\d-\d\d(?:T\d\d:\d\d(?::\d\d(?:\.\d+)?)?(?:Z|[+-]\d\d:\d\d))?$/.test(value) &&
      Number.isFinite(Date.parse(value)) &&
      new Date(value.slice(0,10)).toISOString().slice(0,10) === value.slice(0,10),
      'Invalid Trello date. Check the board export.');
    return value.length===10 ? value : new Date(value).toISOString();
  }
  function displayName(member) {
    for (const name of [member?.fullName,member?.username]) {
      if (typeof name === 'string' && name.trim() && !name.includes('@')) return name.trim();
    }
    return '';
  }
  function fieldText(value) {
    if (!value || typeof value !== 'object') return null;
    const raw=value.text ?? value.number ?? value.date ?? value.checked;
    return ['boolean','number','string'].includes(typeof raw) ? String(raw) : null;
  }

  globalThis.parseTrelloBoard = function parseTrelloBoard(rawText) {
    check(typeof rawText === 'string' && rawText.length <= 64*1024*1024,
      'Choose a Trello board JSON file under 64 million characters.');
    let src;
    try { src=JSON.parse(rawText.replace(/^\uFEFF/,'')); }
    catch { throw Error('Choose one Trello board JSON file. Unzip a workspace export first.'); }
    check(Array.isArray(src?.lists) && src.lists.length && Array.isArray(src.cards),
      'Choose one Trello board JSON file with lists and cards.');
    const messages=new Map();
    const warn=(message,n=1)=>messages.set(message,(messages.get(message)||0)+n);
    // A repeated label, member or dropdown option may be much larger after
    // expanding references. Bound the output as well as the source.
    let exceedsLimits=false, budget=16*1024*1024;
    function text(value,limit=512) {
      if (value == null) return '';
      check(typeof value === 'string', 'Expected text in this Trello export.');
      check(!/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f\u202a-\u202e\u2066-\u2069]/.test(value),
        'Export contains unsafe text control characters.');
      budget-=value.length;
      check(budget>=0,'Expanded board is too large for preview. Split the export first.');
      if (value.length > limit) exceedsLimits=true;
      return value;
    }
    function title(value) {
      const name=text(value).trim();
      check(name, 'A board, list, card or checklist is missing a title.');
      return name;
    }
    const board={id:id(src.id),title:title(src.name),members:[],lists:[],cards:[]};
    const members=index(src.members), labels=index(src.labels);
    const fields=index(src.customFields);
    const options=new Map();
    for (const f of fields.values()) options.set(f.id,index(f.options));
    const names=new Map();
    function remember(key,member) {
      if (names.has(key)) return;
      const shown=displayName(member);
      if (!shown) warn('Member names replaced with placeholders');
      const name=text(shown || 'Member '+(names.size+1));
      names.set(key,name);
      board.members.push({id:key,name});
    }
    for (const [key,m] of members) remember(key,m);

    const lists=new Map(), byCard=new Map(), byChecklist=new Map();
    const itemIds=new Set(), commentIds=new Set();
    const stats={lists:0,archivedLists:0,cards:0,archivedCards:0,members:0,
      labels:0,checklists:0,items:0,comments:0,attachments:0,fields:0};
    for (const l of ordered(src.lists)) {
      const list={id:id(l.id),title:title(l.name),closed:bool(l.closed)};
      check(!lists.has(list.id),'Duplicate Trello list ID.');
      lists.set(list.id,list);
      board.lists.push(list);
      if (list.closed) stats.archivedLists++;
    }

    function cardLabels(c) {
      const entries=rows(c.labels).map(object);
      const found=index(entries.filter(l=>l.id!=null));
      for (const key of rows(c.idLabels).map(id)) {
        if (!found.has(key)) {
          if (labels.has(key)) {
            found.set(key,labels.get(key));
            entries.push(labels.get(key));
          }
          else warn('Missing label references');
        }
      }
      return entries.map(label=>{
        const color=text(label.color).toLowerCase();
        check(/^(?:[a-z0-9_-]{1,32}|#[a-f0-9]{3,8})?$/.test(color),'Invalid Trello label color.');
        return {name:text(label.name).trim() || color || 'Label',color};
      });
    }
    if (src.labels?.length) {
      board.palette=cardLabels({labels:src.labels});
      if (board.palette.length>500) exceedsLimits=true;
    }
    function cardFields(c) {
      const out=[];
      for (const entry of rows(c.customFieldItems).map(object)) {
        const key=id(entry.idCustomField), def=fields.get(key);
        const source=entry.idValue ? options.get(key)?.get(id(entry.idValue)) : entry;
        const value=fieldText(source?.value);
        if (value == null) { warn('Custom field values unavailable'); continue; }
        if (!def?.name) warn('Custom field names unavailable');
        out.push({name:text(def?.name).trim() || 'Custom field '+(out.length+1),value:text(value,65536)});
      }
      return out;
    }
    function fileName(attachment) {
      const raw=text(object(attachment).name).trim();
      if (!raw || /(?:^|[\s(<\[])(?:[a-z][\w+.-]*:|\/\/)/i.test(raw)) {
        warn('Linked or unnamed attachments shown as placeholders');
        return {name:'Attachment'};
      }
      return {name:raw};
    }
    const nested=[];
    for (const c of ordered(src.cards)) {
      const key=id(c.id), listId=id(c.idList);
      check(!byCard.has(key), 'Duplicate Trello card ID.');
      check(lists.has(listId), 'A card references a missing list. Export the complete board.');
      if(c.idBoard) check(c.idBoard===board.id, 'A card belongs to a different board.');
      const assigned=[...new Set(rows(c.idMembers).map(id))];
      for (const key of assigned) remember(key,members.get(key));
      const card={
        id:key,listId,title:title(c.name),description:text(c.desc,65536),closed:bool(c.closed),
        labels:cardLabels(c),memberIds:assigned,due:date(c.due),start:date(c.start),
        dueComplete:bool(c.dueComplete),checklists:[],comments:[],
        attachments:rows(c.attachments).map(fileName),fields:cardFields(c),
        ref:Number.isSafeInteger(c.idShort) && c.idShort>0 ? '#'+c.idShort : ''
      };
      if(typeof c.shortLink==='string' && /^[a-zA-Z0-9]{8}$/.test(c.shortLink))
        card.fields.push({name:"Trello card",value:c.shortLink});
      board.cards.push(card);
      byCard.set(key,card);
      if (card.closed || lists.get(listId).closed) stats.archivedCards++;
      stats.attachments+=card.attachments.length;
      if (Number.isSafeInteger(c.badges?.attachments) && c.badges.attachments>card.attachments.length)
        warn('Missing attachment records',c.badges.attachments-card.attachments.length);
      stats.fields+=card.fields.length;
      stats.labels+=card.labels.length;
      for (const ck of rows(c.idChecklists).map(id)) {
        check(!byChecklist.has(ck), 'A checklist is referenced more than once.');
        byChecklist.set(ck,key);
      }
      for (const ck of rows(c.checklists).map(object)) {
        check(!ck.idCard || ck.idCard===key, 'A checklist belongs to another card.');
        nested.push({...ck,idCard:key});
      }
    }
    const listIndex=new Map(board.lists.map((l,i)=>[l.id,i]));
    board.cards.sort((a,b)=>listIndex.get(a.listId)-listIndex.get(b.listId));
    const exported=index(src.checklists);
    for (const ck of nested) {
      if (exported.has(id(ck.id))) {
        const existing=exported.get(ck.id);
        check(!existing.idCard || existing.idCard===ck.idCard, 'A checklist belongs to another card.');
        warn('Duplicate embedded checklists skipped');
      } else exported.set(ck.id,ck);
    }
    for (const ck of ordered([...exported.values()])) {
      const key=ck.id;
      const owner=byChecklist.get(key);
      check(!owner || !ck.idCard || ck.idCard===owner,'A checklist belongs to another card.');
      const card=byCard.get(ck.idCard || owner);
      if (!card) {warn('Checklists without a matching card');continue;}
      if (!ck.checkItems) warn('Checklists missing item data');
      const items=ordered(ck.checkItems).map(item=>{
        if (item.idMember || item.due) warn('Checklist items with separate dates or assignments omitted from the item details');
        check(['incomplete','complete'].includes(item.state),'Invalid checklist item status.');
        return {id:unique(itemIds,item.id),title:title(item.name),done:item.state==='complete'};
      });
      card.checklists.push({id:key,title:title(ck.name),items});
      stats.checklists++;
      stats.items+=items.length;
    }
    for (const key of byChecklist.keys()) if (!exported.has(key)) warn('Referenced checklists missing from the export');

    for (const a of rows(src.actions).map(object)) {
      if (!['commentCard','copyCommentCard'].includes(a.type)) continue;
      const card=byCard.get(a.data?.card?.id);
      if (!card) {warn('Comments without a matching card'); continue;}
      if (!text(a.data?.text,65536).trim()) {warn('Comments without text'); continue;}
      const author=displayName(a.memberCreator) || names.get(a.idMemberCreator) || 'Former member';
      card.comments.push({id:unique(commentIds,a.id),author:text(author),text:a.data.text,at:date(a.date)});
      stats.comments++;
    }
    for (const c of board.cards) {
      c.comments.sort((a,b)=>a.at.localeCompare(b.at));
      if (c.labels.length>100 || c.comments.length>5000 || c.fields.length>250 || c.attachments.length>1000 ||
          c.checklists.length>200 || c.checklists.some(l=>l.items.length>2000)) exceedsLimits=true;
    }
    for (const source of src.cards) {
      const count=source.badges?.comments;
      const seen=byCard.get(source.id).comments.length;
      if (Number.isSafeInteger(count) && count>seen) warn('Missing comments based on card counts',count-seen);
    }

    stats.lists=board.lists.length;
    stats.cards=board.cards.length;
    stats.members=board.members.length;
    const warnings=Array.from(messages,([message,n])=>message+' ('+n+').');
    if (src.actions == null) warnings.push('No action history in this file. No comments imported.');
    else warnings.push('Only comments in this file are included. Single-board exports may omit older comments.');
    if (stats.attachments) warnings.push('Attachment names only. No files or download links were copied.');
    warnings.push('Review all notes and custom fields before sharing. Member names do not grant portal access.');
    stats.bytes=new Blob([JSON.stringify(board)]).size;
    stats.exceedsLimits=exceedsLimits || stats.bytes+64>1572864 || stats.lists>250 || stats.cards>5000 || stats.members>500;
    if (stats.exceedsLimits) warnings.push('Board exceeds portal limits. Review locally and split the export before sharing.');
    return {board,warnings,stats};
  };
})();
