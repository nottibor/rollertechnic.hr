// Location is operational metadata, independent of immutable engineering revisions.
// An empty assignment is a versioned tombstone, so clearing cannot revive stale writes.
import {containsRestricted} from './operational.mjs';
export const fleetDDL=[
  `CREATE TABLE IF NOT EXISTS rt_fleet(
     rollerId TEXT PRIMARY KEY REFERENCES rt_rollers(id),
     companyId TEXT NOT NULL REFERENCES rt_companies(id),
     plant TEXT NOT NULL,line TEXT NOT NULL,machine TEXT NOT NULL,station TEXT NOT NULL,
     spare INTEGER NOT NULL CHECK(spare IN(0,1)),slot TEXT,version INTEGER NOT NULL,
     changedBy TEXT NOT NULL,changedAt TEXT NOT NULL,
     UNIQUE(companyId,slot))`
];

export async function readFleet({q,db,scope,args,jobsReady},index){
  if(!jobsReady || !index.size)return;
  const [rows]=await db.batch([q(
    'SELECT a.rollerId,a.plant,a.line,a.machine,a.station,a.spare,a.version FROM rt_fleet a '+
    'JOIN rt_rollers r ON a.rollerId=r.id AND a.companyId=r.companyId WHERE '+scope('r.companyId'),...args)]);
  for(const {rollerId,spare,...fields} of rows.results){
    const r=index.get(rollerId);
    if(r && !containsRestricted(fields))r.fleet={...fields,spare:!!spare};
  }
}

export async function saveFleet(ctx,id,body,{field,check,conflict,done,technicalOnly}){
  const {q,db,email,scope,args,jobsReady}=ctx;
  check(jobsReady,503);
  const keys=['plant','line','machine','station'];
  check(body && Object.keys(body).every(k=>keys.includes(k)||k==='spare'||k==='version'));
  check(!containsRestricted(body),422,technicalOnly);
  const {version,spare}=body;
  check(Number.isSafeInteger(version)&&version>=0&&typeof spare==='boolean');
  const labels=keys.map(k=>field(body[k],k==='machine'?160:80).replace(/\s+/g,' '));
  check(labels.every(Boolean)||(!spare&&labels.every(s=>!s)));
  const slot=(!spare&&labels[0])?JSON.stringify(labels.map(s=>s.normalize('NFKC').toLowerCase())):null;
  const allowed='r.id=? AND '+scope('r.companyId');
  const modified=[...labels,Number(spare),slot,email,new Date().toISOString()];
  const create=q('INSERT OR IGNORE INTO rt_fleet (rollerId,companyId,plant,line,machine,station,spare,slot,changedBy,changedAt,version) '+
    'SELECT r.id,r.companyId,?,?,?,?,?,?,?,?,1 FROM rt_rollers r WHERE '+allowed,...modified,id,...args);
  const update=q('UPDATE OR IGNORE rt_fleet SET plant=?,line=?,machine=?,station=?,spare=?,slot=?,changedBy=?,changedAt=?,version=version+1 '+
    'WHERE version=? AND rollerId=? AND companyId IN (SELECT r.companyId FROM rt_rollers r WHERE '+allowed+')',
    ...modified,version,id,id,...args);
  const [found,result]=await db.batch([q('SELECT r.id FROM rt_rollers r WHERE '+allowed,id,...args),version?update:create]);
  check(found.results.length,404,'Record not found.');
  conflict(result,'Position is occupied or the assignment changed.');
  return done(id);
}
