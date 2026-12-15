import {randomUUID,createHash} from 'node:crypto';
import {stayNights} from './reservations.mjs';
import {validatePmsAdapter,assessExternalAvailability} from './pms-contract.mjs';
const deny=()=>{throw Error('Access denied')};
const key=(...v)=>JSON.stringify(v);
const text=(v,max=128)=>{if(typeof v!=='string'||!v.trim()||v.length>max)throw Error('Invalid field');return v.trim()};
const digest=x=>createHash('sha256').update(x).digest('hex');
const providers=['cloudbeds','mews','siteminder','little_hotelier','ezee_absolute','hotelrunner','fixture'];
// Registered adapters and their credential resolution are trusted server configuration.
// External reservations are a separate reconciliation ledger, NEVER native confirmations.
export function createNexus({foundation,reservations,adapters=[],now=Date.now,id=randomUUID}){
 const registry=new Map(),connections=new Map(),mappings=new Map(),events=new Map(),external=new Map(),incidents=new Map();
 for(const a of adapters){validatePmsAdapter(a);if(!providers.includes(a.id)||registry.has(a.id))throw Error('Invalid adapter registry');registry.set(a.id,a)}
 function auth(a,p,roles=['owner','manager']){if(!roles.includes(foundation.getPropertyRole(a,p)))deny()}
 function connection(p,c){const x=connections.get(c);if(!x||x.propertyId!==p)deny();return x}
 function sanitized(c){const {credentialRef,...rest}=c;return structuredClone(rest)}
 function configure(a,p,input){
  auth(a,p,['owner']);if(!providers.includes(input.provider))throw Error('Unknown provider');
  const ext=text(input.externalPropertyId),ref=text(input.credentialRef);
  if([...connections.values()].some(c=>c.propertyId===p&&c.state!=='disabled'))throw Error('Existing connection must be disabled');
  const c={id:id(),propertyId:p,provider:input.provider,externalPropertyId:ext,credentialRef:ref,state:'configured',version:1,createdAt:now(),lastEventAt:null};
  connections.set(c.id,c);return sanitized(c)
 }
 function enableReference(a,p,cId,v){
  auth(a,p,['owner']);const c=connection(p,cId);
  if(c.version!==v||c.state!=='configured'||c.provider!=='fixture'||!registry.has('fixture'))throw Error('Provider activation not supported');
  c.state='reference_enabled';c.version++;return sanitized(c)
 }
 function disable(a,p,cId,v){
  auth(a,p,['owner']);const c=connection(p,cId);if(c.version!==v||c.state==='disabled')throw Error('Version or state conflict');
  c.state='disabled';c.version++;return sanitized(c)
 }
 function mapRoom(a,p,cId,{externalTypeId,localTypeId}){
  auth(a,p);const c=connection(p,cId);if(c.state==='disabled')throw Error('Connection disabled');
  const ext=text(externalTypeId),local=text(localTypeId);reservations.getType(a,p,local);
  const k=key(cId,ext),old=mappings.get(k);
  if(old&&old!==local&&[...external.values()].some(b=>b.connectionId===cId&&b.externalTypeId===ext))throw Error('Existing bookings require reconciliation');
  if([...mappings].some(([k,v])=>{const [cid,e]=JSON.parse(k);return cid===cId&&e!==ext&&v===local}))throw Error('Room mapping must be one-to-one');
  mappings.set(k,local);return {externalTypeId:ext,localTypeId:local}
 }
 function incident(c,eventId,reason){const i={id:id(),connectionId:c.id,propertyId:c.propertyId,eventId,reason,state:'open',at:now()};incidents.set(i.id,i);return i}
 function parseEvent(c,raw){
  const e=JSON.parse(raw);
  if(!e||e.propertyId!==c.externalPropertyId||!['reservation.upsert','reservation.cancel'].includes(e.type))throw Error('Invalid event');
  const eventId=text(e.eventId),reservationId=text(e.reservationId);
  if(!Number.isSafeInteger(e.sequence)||e.sequence<1)throw Error('Invalid sequence');
  const r={eventId,reservationId,sequence:e.sequence,type:e.type};
  if(e.type==='reservation.upsert'){r.externalTypeId=text(e.externalTypeId);stayNights(e.arrival,e.departure);r.arrival=e.arrival;r.departure=e.departure}
  return r
 }
 async function ingest(cId,{raw,signature}){
  const c=connections.get(cId);if(!c||c.state!=='reference_enabled'||typeof raw!=='string'||raw.length>16384||typeof signature!=='string'||signature.length>512)deny();
  const adapter=registry.get(c.provider),v=c.version;
  if(await adapter.verifyWebhook({raw,signature,credentialRef:c.credentialRef,externalPropertyId:c.externalPropertyId})!==true)deny();
  if(c.version!==v||c.state!=='reference_enabled')deny();
  const e=parseEvent(c,raw),ek=key(cId,e.eventId),fingerprint=digest(raw),prior=events.get(ek);
  if(prior){if(prior.fingerprint!==fingerprint)throw Error('Event identity conflict');return {status:prior.status,replayed:true}}
  const bk=key(cId,e.reservationId),old=external.get(bk);
  let status;
  if(old&&e.sequence<=old.sequence){status='stale';if(e.sequence===old.sequence)incident(c,e.eventId,'sequence_collision')}
  else if(e.type==='reservation.cancel'){
   external.set(bk,{...old,connectionId:cId,propertyId:c.propertyId,reservationId:e.reservationId,sequence:e.sequence,status:'cancelled'});status='recorded'
  }else{
   const localTypeId=mappings.get(key(cId,e.externalTypeId))??null;
   external.set(bk,{connectionId:cId,propertyId:c.propertyId,reservationId:e.reservationId,sequence:e.sequence,status:'external_confirmed',externalTypeId:e.externalTypeId,localTypeId,arrival:e.arrival,departure:e.departure});
   if(!localTypeId)incident(c,e.eventId,'unmapped_room_type');
   status=localTypeId?'recorded':'quarantined'
  }
  events.set(ek,{fingerprint,status});c.lastEventAt=now();return {status,replayed:false}
 }
 async function availability(a,p,cId,{externalTypeId,arrival,departure}){
  auth(a,p,['owner','manager','reception']);const c=connection(p,cId);stayNights(arrival,departure);const ext=text(externalTypeId);
  if(c.state!=='reference_enabled'||!mappings.has(key(cId,ext)))return {status:'unknown',canConfirm:false};
  const version=c.version;let result;try{result=await registry.get(c.provider).availability({credentialRef:c.credentialRef,externalPropertyId:c.externalPropertyId,externalTypeId:ext,arrival,departure})}catch{return {status:'unknown',canConfirm:false}}
  if(c.version!==version||c.state!=='reference_enabled')return {status:'unknown',canConfirm:false};
  return {...assessExternalAvailability(result,{now:now()}),source:'reference_adapter'}
 }
 function report(a,p,cId){
  auth(a,p,['owner','manager','reception']);const c=connection(p,cId),rows=[...external.values()].filter(b=>b.connectionId===cId),groups=new Map();
  for(const b of rows)if(b.status==='external_confirmed'&&b.localTypeId)for(const date of stayNights(b.arrival,b.departure)){const k=key(b.localTypeId,date);groups.set(k,(groups.get(k)??0)+1)}
  const conflicts=[];
  for(const [k,count] of groups){const [typeId,date]=JSON.parse(k);const next=new Date(Date.parse(date)+86400000).toISOString().slice(0,10),local=reservations.calendar(a,p,typeId,date,next)[0];if(count+local.confirmed>local.inventory)conflicts.push({typeId,date,external:count,native:local.confirmed,inventory:local.inventory})}
  return {connection:sanitized(c),externalReservations:structuredClone(rows),incidents:[...incidents.values()].filter(i=>i.connectionId===cId).map(i=>structuredClone(i)),conflicts,liveConnected:false,canConfirm:false,source:'reference_reconciliation'}
 }
 function list(a,p){auth(a,p);return [...connections.values()].filter(c=>c.propertyId===p).map(sanitized)}
 return Object.freeze({configure,enableReference,disable,mapRoom,ingest,availability,report,list})
}
