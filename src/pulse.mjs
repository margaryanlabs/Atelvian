// Derived operational inbox. No external notifications or invented timestamps.
const active=new Set(['requested','assigned','accepted','in_progress']);
const defaultTargets=Object.freeze({cleaning:45,towels:15,maintenance:60});
const average=xs=>xs.length?Math.round(xs.reduce((a,b)=>a+b,0)/xs.length*10)/10:null;
const minutes=(a,b)=>Number.isFinite(a)&&Number.isFinite(b)&&b>=a?(b-a)/60000:null;
export function createPulse({foundation,operations,now=Date.now}){
 const policies=new Map(),reads=new Map();
 function authorize(a,p){const r=foundation.getPropertyRole(a,p);if(!['owner','manager','reception','housekeeping','maintenance'].includes(r))throw Error('Access denied');return r}
 function configure(a,p,input){
  if(!['owner','manager'].includes(authorize(a,p)))throw Error('Access denied');
  const targets={};for(const k of Object.keys(defaultTargets)){const v=input?.[k];if(!Number.isInteger(v)||v<1||v>1440)throw Error('Invalid service target');targets[k]=v}
  policies.set(p,targets);return {...targets}
 }
 function readKey(a,p){return JSON.stringify([p,a.userId])}
 function snapshot(a,p){
  const role=authorize(a,p),management=['owner','manager','reception'].includes(role),view=operations.staffView(a,p),clock=now(),targets=policies.get(p)??defaultTargets;
  const rows=view.tasks.map(t=>{
   const elapsed=minutes(t.createdAt,clock),duration=minutes(t.createdAt,t.completedAt),target=targets[t.kind]??null;
   return {id:t.id,kind:t.kind,status:t.status,version:t.version,roomId:t.roomId,createdAt:t.createdAt,updatedAt:t.updatedAt,assignedAt:t.assignedAt??null,startedAt:t.startedAt??null,completedAt:t.completedAt??null,rating:t.rating,targetMinutes:target,elapsedMinutes:active.has(t.status)?elapsed:null,completionMinutes:duration,overdue:active.has(t.status)&&elapsed!==null&&target!==null&&elapsed>target}
  });
  const completed=rows.filter(t=>t.status==='completed'),measured=completed.filter(t=>t.completionMinutes!==null&&t.targetMinutes!==null),ratings=completed.filter(t=>Number.isInteger(t.rating)).map(t=>t.rating);
  // For workers only assigned tasks are visible. Management sees property scope.
  const notices=rows.flatMap(t=>{
   const list=[];if(t.status==='requested'&&management)list.push({id:t.id+':requested:'+t.version,type:'new_request',taskId:t.id,kind:t.kind,at:t.createdAt});
   if(t.status==='assigned'&&!management)list.push({id:t.id+':assigned:'+t.version,type:'assignment',taskId:t.id,kind:t.kind,at:t.assignedAt??t.updatedAt});
   if(t.overdue)list.push({id:t.id+':overdue:'+t.version,type:'overdue',taskId:t.id,kind:t.kind,at:t.createdAt+t.targetMinutes*60000});
   if(t.status==='completed'&&management)list.push({id:t.id+':completed:'+t.version,type:'completed',taskId:t.id,kind:t.kind,at:t.completedAt??t.updatedAt});
   return list
  }).sort((a,b)=>b.at-a.at||a.id.localeCompare(b.id));
  const seen=reads.get(readKey(a,p))??new Set();
  return {scope:management?'property':'assigned_tasks',asOf:clock,targets:{...targets},tasks:rows,summary:{total:rows.length,open:rows.filter(t=>active.has(t.status)).length,overdue:rows.filter(t=>t.overdue).length,completed:completed.length,cancelled:rows.filter(t=>t.status==='cancelled').length,measuredCompletions:measured.length,meanCompletionMinutes:average(completed.map(t=>t.completionMinutes).filter(x=>x!==null)),withinTarget:measured.filter(t=>t.completionMinutes<=t.targetMinutes).length,ratingCount:ratings.length,meanRating:average(ratings)},inbox:notices.map(n=>({...n,read:seen.has(n.id)})),unread:notices.filter(n=>!seen.has(n.id)).length};
 }
 function markRead(a,p,id){const v=snapshot(a,p);if(!v.inbox.some(n=>n.id===id))throw Error('Access denied');const k=readKey(a,p),s=reads.get(k)??new Set();s.add(id);reads.set(k,s);return {read:true}}
 return Object.freeze({configure,snapshot,markRead})
}
