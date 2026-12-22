import {createFoundation} from '../foundation.mjs';
import {createReservations} from '../reservations.mjs';
import {revenueSummary} from '../revenue.mjs';
import {distributionSummary} from '../distribution.mjs';
import {createOperations} from '../operations.mjs';
import {createKnowledge} from '../knowledge.mjs';
import {createConcierge} from '../concierge.mjs';
import {createAIRouter} from '../ai-router.mjs';
import {estimateROI} from '../experience.mjs';
import {serviceNames} from '../guest-experience.mjs';

export const shiftDate = (day,n) => new Date(Date.parse(day)+n*86400000).toISOString().slice(0,10);
export function today(h,now) {
  return new Intl.DateTimeFormat('sv-SE',{timeZone:h.timezone}).format(now);
}

export function economics(h,params) {
  const adr=Math.round(h.rooms.reduce((total,r)=>total+r.night*r.count,0)/h.roomCount);
  const model=estimateROI({rooms:h.roomCount,adr,occupancy:65,otaShare:50,shift:20,commission:15,
    ...Object.fromEntries(['adr','occupancy','otaShare','shift','commission'].filter(k=>params.has(k))
      .map(k=>[k,params.get(k)]))});
  return {...model,net:h.offer.currency&&h.offer.currency!==h.currency?null:model.saving-h.offer.monthly};
}

// One ephemeral foundation per viewer. Never accept a platform actor, stay or property ID.
export function createScenario(h,now=Date.now) {
  const owner={userId:'director'}, foundation=createFoundation();
  const {property:{id:p}}=foundation.bootstrap(owner,h.name,h);
  const reservations=createReservations({foundation,now});
  reservations.configure(owner,p,'direct_inquiry');
  const types=h.rooms.map(r=>reservations.addType(owner,p,{
    name:r.name,capacity:r.guests,inventory:r.count,baseRate:r.night*100
  }));
  const extras=h.services.map(s=>reservations.addExtra(owner,p,{name:s.name[h.locale],unitPrice:s.price*100}));
  const end=today(h,now());
  const start=shiftDate(end,-7);
  // Explicitly fictional history for the channel comparison. Never occupies future inventory.
  ['direct_website','ota','direct_phone','ota','direct_website','ota','direct_website'].forEach((channel,i)=>{
    const b=reservations.createInquiry(owner,p,{typeId:types[i%types.length].id,guests:1,
      arrival:shiftDate(start,i),departure:shiftDate(start,i+1),channel});
    reservations.confirm(owner,p,b.id,b.version);
  });

  const operations=createOperations({foundation,now});
  const knowledge=createKnowledge({foundation,operations,now});
  for(const role of ['housekeeping','maintenance']) foundation.grant(owner,p,role,role);
  const room=operations.registerRoom(owner,p,'01');
  const ready=operations.inspectRoom(owner,p,room.id,room.version);
  const stay=operations.checkIn(owner,p,room.id,ready.version,{durationMs:86400000});
  const {token}=operations.issueAccess(owner,p,stay.id);
  for (const locale of h.languages) for(const topic of ['breakfast','checkout','wifi_help']) {
    const fact=knowledge.draft(owner,p,{topic,locale,text:h.facts[topic][locale],sourceRef:'Collection scenario'});
    knowledge.decide(owner,p,fact.id,fact.version,'approved');
  }
  const concierge=createConcierge({operations,knowledge,router:createAIRouter(),now});
  let actions=0;
  function limit() {
    if(++actions>150) throw Error('Demo session full');
  }
  function quote(params,submit=false) {
    const room=params.get('room')??'0';
    const indexes=params.getAll('extra');
    if(!/^\d{1,2}$/.test(room) || !types[room] || indexes.some(i=>!/^\d{1,2}$/.test(i)||!extras[i])) throw Error('Invalid selection');
    const arrival=params.get('arrival'), departure=params.get('departure');
    const guests=Number(params.get('guests'));
    if(!arrival || arrival<today(h,now())) throw Error('Past arrival');
    const input={typeId:types[room].id,arrival,departure,guests,extraIds:indexes.map(i=>extras[i].id),
      channel:'direct_website',requestKey:[room,arrival,departure,guests,...indexes].join('/')};
    const price=reservations.staffQuote(owner,p,input);
    if(!price.available) throw Error('Unavailable');
    if(submit) { limit(); reservations.createInquiry(owner,p,input) }
    return {...price,room,indexes};
  }
  function view() {
    const deps={foundation,reservations};
    const rows=reservations.ledger(owner,p);
    const staffTasks=operations.staffView(owner,p).tasks;
    const guestView=operations.guestView(token);
    const fields=['createdAt','assignedAt','acceptedAt','startedAt','completedAt'];
    // Only copy timestamps for requests already visible to the scoped guest.
    const requests=guestView.requests.map(r=>{
      const task=staffTasks.find(t=>t.id===r.id);
      return {...r,...Object.fromEntries(fields.filter(k=>Number.isFinite(task?.[k])).map(k=>[k,task[k]]))};
    });
    return {
      guest:{...guestView,requests,sampleCategory:{name:h.rooms[0].name,photo:h.rooms[0].photo}},
      tasks:staffTasks,
      inquiries:rows.filter(b=>b.status==='requested').map(b=>({...b,room:h.rooms[types.findIndex(t=>t.id===b.typeId)].name})),
      week:rows.filter(b=>b.status==='confirmed'),
      revenue:revenueSummary(deps,owner,p),
      channels:distributionSummary(deps,owner,p,{arrival:start,departure:end})
    };
  }
  async function ask(input,lang) {
    limit();
    return concierge.ask(token,input,lang);
  }
  function request(id) {
    limit();
    return concierge.confirm(token,id,true);
  }
  function advance(id,version) {
    limit();
    const task=operations.staffView(owner,p).tasks.find(t=>t.id===id && t.version===version);
    if (!task || !Object.hasOwn(serviceNames,task.kind)) throw Error('Stale task');
    const role=task.kind==='maintenance'?'maintenance':'housekeeping';
    if(task.status==='requested') return operations.assign(owner,p,id,role,version);
    const next={assigned:'accepted',accepted:'in_progress',in_progress:'completed'}[task.status];
    return operations.advance({userId:role},p,id,next,version);
  }
  return {quote,view,ask,request,advance};
}
