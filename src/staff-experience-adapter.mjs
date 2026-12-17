import {sampleQuantity} from './commerce-presentation.mjs';
import {sampleServices} from './sample-services.mjs';
import {createFoundation} from './foundation.mjs';
import {createOperations} from './operations.mjs';
import {createReservations} from './reservations.mjs';
import {createCommerce} from './commerce.mjs';
import {createPulse} from './pulse.mjs';
import {staffState,renderStaffExperience,staffUnavailable} from './staff-experience.mjs';
// Per-request isolated domain replay. Public role selection never authorizes real actors.
export function replayStaffExperience(s){
 const now=()=>Date.parse('2027-01-01T08:00:00Z'),foundation=createFoundation(),operations=createOperations({foundation,now}),reservations=createReservations({foundation,now}),commerce=createCommerce({foundation,operations,now}),pulse=createPulse({foundation,operations,now});
 const owner={userId:'sample-owner'},actors=Object.fromEntries(['reception','housekeeping','maintenance','manager','restaurant'].map(r=>[r,{userId:'sample-'+r}]));
 const p=foundation.bootstrap(owner,'Ivory House',{name:'Ivory House',city:'Tbilisi',country:'GE',currency:'GEL',timezone:'Asia/Tbilisi',locale:'en',roomCount:12}).property.id;
 for(const [role,actor] of Object.entries(actors))foundation.grant(owner,p,actor.userId,role);
 const room=operations.registerRoom(owner,p,'204');operations.inspectRoom(owner,p,room.id,room.version);
 const stay=operations.checkIn(actors.reception,p,room.id,2,{durationMs:86400000}),raw=operations.issueAccess(actors.reception,p,stay.id).token;
 reservations.configure(owner,p,'native');
 const type=reservations.addType(owner,p,{name:'Signature Double',capacity:2,inventory:2,baseRate:18000});
 const booking=reservations.createInquiry(actors.reception,p,{typeId:type.id,arrival:'2027-01-01',departure:'2027-01-02',guests:2});
 reservations.confirm(actors.reception,p,booking.id,booking.version);
 for(const kind of ['cleaning','maintenance']){
  let t=operations.request(raw,kind),worker=actors[kind==='cleaning'?'housekeeping':'maintenance'];
  t=operations.assign(owner,p,t.id,worker.userId,t.version);
  if(s.step>=1)t=operations.advance(worker,p,t.id,'accepted',t.version);
  if(s.step>=2&&!s.dnd)t=operations.advance(worker,p,t.id,'in_progress',t.version);
  if(s.step>=3&&!s.dnd)operations.advance(worker,p,t.id,'completed',t.version);
 }
 if(s.dnd)operations.setDND(raw,true,operations.guestView(raw).room.version);
 const items=sampleServices.map(({name,category,unitPrice})=>commerce.addService(owner,p,{name,category,unitPrice}));
 const index=s.role==='restaurant'?sampleServices.findIndex(x=>x.key===s.item):-1;
 const item=items[index>=0?index:0];
 commerce.request(raw,{serviceId:item.id,quantity:s.role==='restaurant'?sampleQuantity(s.quantity):1,requestKey:'sample-service'});
 const out={tasks:[],rooms:[],bookings:[],orders:[],catalog:[],summary:null};
 const taskView=(actor)=>operations.staffView(actor,p).tasks.map(t=>({kind:t.kind,status:t.status,room:'204',dnd:s.dnd}));
 if(s.role==='housekeeping'||s.role==='maintenance')out.tasks=taskView(actors[s.role]);
 if(s.role==='reception'){
  out.rooms=operations.staffView(actors.reception,p).rooms.map(r=>({label:r.label,readiness:r.readiness,occupied:!!r.stayId}));
  out.bookings=reservations.ledger(actors.reception,p).map(({arrival,departure,guests,status,paymentStatus,total,currency})=>({arrival,departure,guests,status,paymentStatus,total,currency}));
 }
 if(s.role==='manager'){out.tasks=taskView(actors.manager);out.summary=pulse.snapshot(actors.manager,p).summary}
 // Explicit synthetic projection via authorized manager, NOT restaurant access authorization.
 if(s.role==='restaurant'){
  out.orders=commerce.staffOrders(actors.manager,p).map(({name,quantity,unitPrice,currency,status})=>({name,quantity,unitPrice,currency,status}));
  out.catalog=commerce.guestCatalog(raw).map(({name,category,unitPrice,currency})=>({key:sampleServices.find(x=>x.name===name).key,name,category,unitPrice,currency}));
 }
 return out;
}
export function staffExperiencePage(query=''){
 try{const s=staffState(query);return {status:200,html:renderStaffExperience(s,replayStaffExperience(s))}}
 catch{return {status:503,html:staffUnavailable()}}
}
