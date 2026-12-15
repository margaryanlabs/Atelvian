import {randomUUID,randomBytes,createHash} from 'node:crypto';
// Reference domain service only. Trusted server staff actors, opaque guest
// capabilities; no public mutation routes or durable database in this cycle.
const management=['owner','manager','reception'];
const departments={cleaning:'housekeeping',towels:'housekeeping',maintenance:'maintenance'};
const active=['requested','assigned','accepted','in_progress'];
const copy=x=>structuredClone(x);
const deny=()=>{throw new Error('Access denied')};
const invalid=x=>{throw new Error(x)};
const hash=x=>createHash('sha256').update(x).digest('hex');
const label=x=>{if(typeof x!=='string'||!x.trim()||x.trim().length>80)invalid('Invalid room label');return x.trim()};
export function createOperations({foundation,id=randomUUID,now=Date.now,token=()=>randomBytes(32).toString('base64url')}){
 const rooms=new Map(),stays=new Map(),access=new Map(),tasks=new Map(),events=[];
 function role(actor,p){return foundation.getPropertyRole(actor,p)}
 function staff(actor,p,allowed){if(!allowed.includes(role(actor,p)))deny()}
 function room(p,r){const x=rooms.get(r);if(!x||x.propertyId!==p)deny();return x}
 function task(p,t){const x=tasks.get(t);if(!x||x.propertyId!==p)deny();return x}
 function record(p,type,entity,actor){events.push({id:id(),propertyId:p,type,entity,actor,at:now()})}
 function checkVersion(x,v){if(x.version!==v)invalid('Version conflict')}
 function registerRoom(actor,p,name){
  staff(actor,p,['owner','manager']);name=label(name);
  if([...rooms.values()].some(r=>r.propertyId===p&&r.label===name))invalid('Duplicate room');
  const r={id:id(),propertyId:p,label:name,readiness:'inspection_required',stayId:null,dnd:false,version:1};rooms.set(r.id,r);record(p,'room.created',r.id,actor.userId);return copy(r)
 }
 function inspectRoom(actor,p,r,v){
  staff(actor,p,['owner','manager','reception']);const x=room(p,r);checkVersion(x,v);
  if(x.stayId||x.readiness!=='inspection_required'||[...tasks.values()].some(t=>t.roomId===r&&active.includes(t.status)))invalid('Room not ready for inspection');
  x.readiness='ready';x.version++;record(p,'room.inspected',r,actor.userId);return copy(x)
 }
 function checkIn(actor,p,r,v,{durationMs}){
  staff(actor,p,management);const x=room(p,r);checkVersion(x,v);
  if(x.stayId||x.readiness!=='ready'||[...tasks.values()].some(t=>t.roomId===r&&active.includes(t.status)))invalid('Room unavailable');
  if(!Number.isSafeInteger(durationMs)||durationMs<=0||durationMs>90*86400000)invalid('Invalid stay duration');
  const s={id:id(),propertyId:p,roomId:r,endsAt:now()+durationMs,state:'active'};
  stays.set(s.id,s);x.stayId=s.id;x.readiness='occupied';x.dnd=false;x.version++;record(p,'stay.checked_in',s.id,actor.userId);return copy(s)
 }
 function getStayForStaff(actor,p,stayId){staff(actor,p,management);const s=stays.get(stayId);if(!s||s.propertyId!==p||s.state!=='active'||now()>=s.endsAt)deny();return {id:s.id,endsAt:s.endsAt}}
 function issueAccess(actor,p,stayId){
  staff(actor,p,management);const s=stays.get(stayId);if(!s||s.propertyId!==p||s.state!=='active'||now()>=s.endsAt)deny();
  const raw=token();if(typeof raw!=='string'||!/^[A-Za-z0-9_-]{32,128}$/.test(raw))invalid('Invalid token');const k=hash(raw);if(access.has(k))invalid('Token collision');
  for(const a of access.values())if(a.stayId===stayId)a.revoked=true;
  access.set(k,{stayId,revoked:false});record(p,'stay.access_issued',stayId,actor.userId);return {token:raw,expiresAt:s.endsAt}
 }
 function revokeAccess(actor,p,stayId){
  getStayForStaff(actor,p,stayId);for(const a of access.values())if(a.stayId===stayId)a.revoked=true;
  record(p,'stay.access_revoked',stayId,actor.userId);return {revoked:true}
 }
 function guest(raw){
  if(typeof raw!=='string'||!/^[A-Za-z0-9_-]{32,128}$/.test(raw))deny();
  const a=access.get(hash(raw));const s=a&&!a.revoked?stays.get(a.stayId):null;
  if(!s||s.state!=='active'||now()>=s.endsAt||room(s.propertyId,s.roomId).stayId!==s.id)deny();return s
 }
 function setDND(raw,enabled,v){
  const s=guest(raw),r=room(s.propertyId,s.roomId);checkVersion(r,v);
  if(typeof enabled!=='boolean')invalid('Invalid DND');
  if(enabled&&[...tasks.values()].some(t=>t.roomId===r.id&&t.status==='in_progress'))invalid('Service already in progress; contact reception');
  r.dnd=enabled;r.version++;record(s.propertyId,'room.dnd_changed',r.id,s.id);return {dnd:r.dnd,version:r.version}
 }
 function newTask(p,r,stayId,kind,by){
  if(!Object.hasOwn(departments,kind))invalid('Unknown service');
  if([...tasks.values()].some(t=>t.roomId===r.id&&t.kind===kind&&active.includes(t.status)))invalid('Active request already exists');
  const t={id:id(),propertyId:p,roomId:r.id,stayId,kind,status:'requested',assignedTo:null,version:1,createdAt:now(),updatedAt:now(),rating:null};tasks.set(t.id,t);record(p,'task.requested',t.id,by);return copy(t)
 }
 function request(raw,kind){const s=guest(raw),r=room(s.propertyId,s.roomId);if(r.dnd&&kind==='cleaning')invalid('Disable DND before requesting cleaning');return newTask(s.propertyId,r,s.id,kind,s.id)}
 function assign(actor,p,tId,workerId,v){
  staff(actor,p,management);const t=task(p,tId);checkVersion(t,v);
  if(t.status!=='requested')invalid('Cannot assign');
  if(typeof workerId!=='string'||role({userId:workerId},p)!==departments[t.kind])deny();
  t.assignedTo=workerId;t.status='assigned';t.version++;t.updatedAt=now();t.assignedAt=t.updatedAt;record(p,'task.assigned',t.id,actor.userId);return copy(t)
 }
 function reassign(actor,p,tId,workerId,v,confirm){
  staff(actor,p,management);const t=task(p,tId);checkVersion(t,v);
  if(confirm!==true||!['assigned','accepted'].includes(t.status)||t.assignedTo===workerId)invalid('Explicit reassignment required before work starts');
  if(typeof workerId!=='string'||role({userId:workerId},p)!==departments[t.kind])deny();
  t.assignedTo=workerId;t.status='assigned';t.version++;t.updatedAt=now();t.assignedAt=t.updatedAt;delete t.acceptedAt;record(p,'task.reassigned',t.id,actor.userId);return copy(t)
 }
 function advance(actor,p,tId,next,v){
  const t=task(p,tId),r=room(p,t.roomId);staff(actor,p,[departments[t.kind]]);
  if(t.assignedTo!==actor.userId)deny();checkVersion(t,v);
  const allowed={assigned:'accepted',accepted:'in_progress',in_progress:'completed'};
  if(allowed[t.status]!==next)invalid('Invalid transition');
  if(next==='in_progress'&&r.dnd)invalid('DND active');
  if(t.stayId&&r.stayId!==t.stayId)invalid('Stay no longer active');
  t.status=next;t.version++;t.updatedAt=now();if(next==='accepted')t.acceptedAt=t.updatedAt;if(next==='in_progress')t.startedAt=t.updatedAt;if(next==='completed')t.completedAt=t.updatedAt;
  if(next==='completed'&&t.kind==='cleaning'&&!r.stayId){r.readiness='inspection_required';r.version++}
  record(p,'task.'+next,t.id,actor.userId);return copy(t)
 }
 function cancel(actor,p,tId,v){
  staff(actor,p,management);const t=task(p,tId);checkVersion(t,v);
  if(!active.includes(t.status))invalid('Task already closed');
  t.status='cancelled';t.version++;t.updatedAt=now();record(p,'task.cancelled',t.id,actor.userId);return copy(t)
 }
 // Verified capability resolver for trusted server modules; never expose as a public endpoint.
 function resolveStay(raw){const s=guest(raw);return {id:s.id,propertyId:s.propertyId,endsAt:s.endsAt}}
 function guestView(raw){
  const s=guest(raw),r=room(s.propertyId,s.roomId);
  return {room:{label:r.label,dnd:r.dnd,version:r.version},requests:[...tasks.values()].filter(t=>t.stayId===s.id).map(t=>({id:t.id,kind:t.kind,status:t.status,version:t.version,updatedAt:t.updatedAt,rating:t.rating}))}
 }
 function rate(raw,tId,rating,v){
  const s=guest(raw),t=task(s.propertyId,tId);if(t.stayId!==s.id)deny();checkVersion(t,v);
  if(t.status!=='completed'||t.rating!==null||!Number.isInteger(rating)||rating<1||rating>5)invalid('Invalid rating');
  t.rating=rating;t.version++;record(s.propertyId,'task.rated',t.id,s.id);return {rating,version:t.version}
 }
 function checkOut(actor,p,stayId,v){
  staff(actor,p,management);const s=stays.get(stayId);if(!s||s.propertyId!==p||s.state!=='active')deny();const r=room(p,s.roomId);checkVersion(r,v);
  if([...tasks.values()].some(t=>t.roomId===r.id&&t.status==='in_progress'))invalid('Resolve active service first');
  for(const t of tasks.values())if(t.stayId===s.id&&active.includes(t.status)){if(t.kind==='maintenance'){t.stayId=null;t.version++;t.updatedAt=now();record(p,'task.carried_to_vacant_room',t.id,actor.userId)}else{t.status='cancelled';t.version++;t.updatedAt=now();record(p,'task.cancelled',t.id,actor.userId)}}
  s.state='checked_out';for(const a of access.values())if(a.stayId===s.id)a.revoked=true;
  r.stayId=null;r.dnd=false;r.readiness='dirty';r.version++;record(p,'stay.checked_out',s.id,actor.userId);
  newTask(p,r,null,'cleaning',actor.userId);return copy(r)
 }
 function staffView(actor,p){
  const rr=role(actor,p);if(![...management,'housekeeping','maintenance'].includes(rr))deny();
  const visible=[...tasks.values()].filter(t=>t.propertyId===p&&(management.includes(rr)||t.assignedTo===actor.userId));
  return {rooms:management.includes(rr)?[...rooms.values()].filter(r=>r.propertyId===p).map(copy):[],tasks:visible.map(copy)}
 }
 function timeline(actor,p){staff(actor,p,management);return events.filter(x=>x.propertyId===p).map(copy)}
 return Object.freeze({registerRoom,inspectRoom,checkIn,issueAccess,revokeAccess,setDND,request,assign,reassign,advance,cancel,guestView,rate,checkOut,staffView,timeline,resolveStay,getStayForStaff})
}
