import {selectedCollection} from './private-world.mjs';

// UNITY supplies the authorized window. Filters never choose an actor or expand that window.
export const kinds={cleaning:'Housekeeping',towels:'Fresh towels',maintenance:'Maintenance'};
export const stages={requested:'Request received',assigned:'Assigned',accepted:'Accepted',in_progress:'In progress',completed:'Completed',cancelled:'Cancelled'};
export const next={assigned:'accepted',accepted:'in_progress',in_progress:'completed'};
export const verbs={accepted:'Accept task',in_progress:'Start service',completed:'Complete service'};
const bucket={requested:'waiting',assigned:'active',accepted:'active',in_progress:'active',completed:'history',cancelled:'history'};
const validId=x=>typeof x==='string'&&/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(x);
const size=12;
const check=ok=>{if(!ok)throw Error('Invalid workspace')};
export function staffURL(id,{version,queue='all',kind='all',page=1}={}){
 const q=new URLSearchParams();
 if(version!==undefined)q.set('version',String(version));
 if(queue!=='all')q.set('queue',queue);
 if(kind!=='all')q.set('kind',kind);
 if(page!==1)q.set('page',String(page));
 return (version===undefined?'/team/'+id:'/studio/project/'+id+'/staff')+(q.size?'?'+q:'');
}

export function staffSelection(params,version){
 const allowed=version===undefined?['queue','kind','page']:['version','queue','kind','page'];
 const queue=params.get('queue')??'all',kind=params.get('kind')??'all',page=params.get('page')??'1';
 if([...params.keys()].some(k=>!allowed.includes(k)||params.getAll(k).length!==1)||
    !['all','waiting','active','history','recovery'].includes(queue)||kind!=='all'&&!Object.hasOwn(kinds,kind)||
    !/^[1-9]\d?$/.test(page)||Number(page)>Math.ceil(500/size))return {status:400,message:'Check the service queue filters.'};
 if(version!==undefined&&params.get('version')!==String(version))return {status:409,message:'Open the latest staff preview from the studio.'};
 return {status:200,queue,kind,page:Number(page),version};
}

export function staffQueue(propertyId,data,params=new URLSearchParams(),draft=null){
 const management=data.scope==='property',preview=draft!==null;
 check(validId(propertyId)&&propertyId===data.propertyId&&(management||data.scope==='assigned_tasks'));
 check(typeof data.name==='string'&&data.name.trim()&&Array.isArray(data.tasks)&&data.tasks.length<=500);
 if(preview)check(management&&draft.propertyId===propertyId&&Number.isSafeInteger(draft.version)&&draft.version>0&&selectedCollection(draft.collection));
 const selected=staffSelection(params,draft?.version);
 if(selected.status!==200)return selected;
 const {kind,queue}=selected;
 const workers=management?data.workers:[];
 check(Array.isArray(workers));
 const departments={housekeeping:[],maintenance:[]};
 for(const w of workers){
  check(validId(w.id)&&Object.hasOwn(departments,w.role));
  departments[w.role].push(w.id);
 }
 const ids=new Set();
 const totals={all:0,waiting:0,active:0,history:0};
 const tasks=[];
 let recoveries=0;
 for(const t of data.tasks){
  check(validId(t.id)&&!ids.has(t.id)&&typeof t.room==='string'&&t.room.trim()&&
   Number.isSafeInteger(t.version)&&t.version>0&&Object.hasOwn(kinds,t.kind)&&Object.hasOwn(bucket,t.status));
  ids.add(t.id);
  check(management||t.assignedToMe===true);
  if(kind!=='all'&&kind!==t.kind)continue;
  const group=bucket[t.status];
  totals.all++;
  totals[group]++;
  const recovery=t.recovery===true&&group!=='history';
  if(recovery)recoveries++;
  if(queue==='recovery'?!recovery:queue!=='all'&&queue!==group)continue;
  const row={room:t.room,kind:t.kind,status:t.status,group};
  if(t.recovery===true)row.recovery=true;
  if(t.handedOver===true)row.handedOver=true;
  const transfer=management&&!preview&&['assigned','accepted'].includes(t.status)&&validId(t.assignedTo);
  if(transfer||management&&t.status==='requested'){
   row.department=t.kind==='maintenance'?'maintenance':'housekeeping';
   const team=departments[row.department];
   if(transfer){
    const current=team.indexOf(t.assignedTo);
    Object.assign(row,{id:t.id,version:t.version,handoff:true,current:current+1,
     choices:team.filter(id=>id!==t.assignedTo)});
   }else if(preview)row.eligible=team.length;
   else Object.assign(row,{id:t.id,version:t.version,choices:team});
  }else if(!management&&Object.hasOwn(next,t.status)){
   Object.assign(row,{id:t.id,version:t.version,advance:next[t.status]});
  }
  tasks.push(row);
 }
 // Keep open work above history while retaining source order within each group.
 const rank={waiting:0,active:1,history:2};
 tasks.sort((a,b)=>rank[a.group]-rank[b.group]);
 const pages=Math.max(1,Math.ceil(tasks.length/size)),page=Math.min(selected.page,pages);
 return {...selected,propertyId,name:data.name,management,preview,collection:draft?.collection??'signature',
  page,pages,totals,recoveries,limited:data.tasks.length===500,rows:tasks.slice((page-1)*size,page*size)};
}
