// Invented workshop jobs for the owner-only interactive preview.
window.sampleJobs = function(){
  const day = offset => {const d = new Date();d.setDate(d.getDate()+offset);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')};
  const board = {id:'workshop-demo',title:'Production board',
    members:[{id:'1',name:'Coordinator'},{id:'2',name:'Planner'},{id:'3',name:'Operator'}],
    lists:['Incoming','In production','Quality check','Ready to ship'].map((title,i)=>({id:'L'+i,title,closed:false})),cards:[]};
  function job(stage,num,title,mat,clr,dim,owner,days,desc,tasks,done,messages,art){
    const id='job'+num;
    board.cards.push({id,listId:'L'+stage,ref:'RT–'+num,title,description:desc,closed:false,labels:[{name:mat,color:clr}],memberIds:[String(owner)],due:day(days),dueComplete:false,start:'',
      fields:[{name:'Dimensions',value:dim},...(art?[{name:'Illustration',value:art}]:[])],
      checklists:[{id:id+'list',title:'Work steps',items:tasks.map((title,i)=>({id:id+'step'+i,title,done:i<done}))}],
      comments:messages.map((text,i)=>({id:id+'note'+i,author:board.members[(owner+i)%3].name,text,at:day(-1)+'T09:00:00.000Z'})),attachments:[]});
  }
  job(0,2618,'Laminator nip roller','Polyurethane','blue','Ø 180 × 1,240 mm',2,4,'Recover the pair of nip rollers. Check the incoming cores before confirming the grinding allowance.',['Log both cores','Measure journals','Confirm finish'],1,['Both cores are on the same pallet.'],'blue');
  job(0,2617,'Infeed guide roller','NBR','purple','Ø 115 × 920 mm',1,7,'Check the drawing revision before scheduling the job.',['Check drawing','Book machine'],0,[]);
  job(0,2616,'Print sleeve set','EPDM','green','Ø 144 × 820 mm',2,8,'Check the bore measurement on each sleeve.',['Review dimensions','Confirm quantity'],0,['Four sleeves in this set.']);
  job(1,2615,'Grooved drive roller','NBR','purple','Ø 220 × 1,600 mm',3,-1,'Reproduce the groove spacing from the signed drawing. Record a test measurement here before the finishing pass.',['Inspect the core','Prepare the surface','Apply covering','Cut grooves','Final grind'],3,['Drawing checked.','Ready for the grooving station.']);
  job(1,2614,'Coating roller','Silicone','red','Ø 160 × 1,100 mm',3,2,'Replace the damaged covering. Keep the original core and shaft together.',['Strip old covering','Check runout','Recover','Grind'],2,['Core inspected and ready.'],'red');
  job(1,2613,'Web tension roller','Polyurethane','blue','Ø 125 × 880 mm',2,6,'Repair the original core and renew the covering.',['Inspect','Cover','Grind'],1,[]);
  job(2,2612,'Spreader roller','NBR','purple','Ø 200 × 1,350 mm',3,0,'Inspect the grooves across the full face. Record the measured diameter before releasing the roller.',['Check journals','Verify diameter','Inspect grooves','Record results'],3,['Please include both journal measurements.'],'groove');
  job(2,2611,'Varnishing sleeve','EPDM','green','Ø 132 × 760 mm',2,3,'Inspect the sleeve surface under angled light.',['Check surface','Measure bore','Record results'],2,[]);
  job(3,2610,'Impression roller pair','EPDM','green','Ø 190 × 1,450 mm',2,1,'Pack both rollers on one pallet with end supports.',['Check report','Fit end caps','Mark pallet'],3,['Packed as a pair.','Collection booked.']);
  job(3,2609,'Transfer roller','Polyurethane','blue','Ø 140 × 980 mm',1,1,'Ready for pickup with the impression rollers.',['Check diameter','Protect working surface'],2,[],'teal');
  return board;
};
