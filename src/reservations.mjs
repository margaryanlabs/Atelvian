import {randomUUID} from 'node:crypto';
import {bookingChannels} from './distribution.mjs';
// Reference domain only: trusted staff actors; no payment processing or public routes.
// Monetary values are integer minor units in the hotel's currency.
const copy=x=>structuredClone(x);
const reject=x=>{throw new Error(x)};
const modes=['direct_inquiry','native','connected_pms','external'];
const staffRoles=['owner','manager','reception'];
const managerRoles=['owner','manager'];
const validDate=x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&Number.isFinite(Date.parse(x))&&new Date(x).toISOString().slice(0,10)===x;
export function stayNights(arrival,departure){
 if(!validDate(arrival)||!validDate(departure)||departure<=arrival)reject('Invalid stay dates');
 const n=(Date.parse(departure)-Date.parse(arrival))/86400000;if(n>90)reject('Maximum stay 90 nights');
 return Array.from({length:n},(_,i)=>new Date(Date.parse(arrival)+i*86400000).toISOString().slice(0,10));
}
const money=x=>{if(!Number.isSafeInteger(x)||x<0||x>100000000)reject('Invalid amount');return x};
const text=(x,max=100)=>{if(typeof x!=='string'||!x.trim()||x.trim().length>max)reject('Invalid text');return x.trim()};
export function createReservations({foundation,id=randomUUID,now=Date.now}){
 const configs=new Map(),types=new Map(),rates=new Map(),bookings=new Map(),receipts=new Map(),requests=new Map(),extras=new Map(),events=[];
 function auth(actor,p,roles){if(!roles.includes(foundation.getPropertyRole(actor,p)))reject('Access denied')}
 function config(p){return configs.get(p)??{mode:'direct_inquiry',enabled:false}}
 function type(p,t){const x=types.get(t);if(!x||x.propertyId!==p)reject('Access denied');return x}
 function booking(p,b){const x=bookings.get(b);if(!x||x.propertyId!==p)reject('Access denied');return x}
 function version(b,v){if(b.version!==v)reject('Version conflict')}
 function emit(p,b,action,actor){events.push({id:id(),propertyId:p,bookingId:b,action,actor:actor.userId,at:now()})}
 function configure(actor,p,mode){
  auth(actor,p,managerRoles);if(!modes.includes(mode))reject('Invalid booking mode');
  // External providers cannot be activated without a verified adapter.
  if(config(p).mode!==mode&&[...bookings.values()].some(b=>b.propertyId===p&&b.status==='confirmed'))reject('Resolve confirmed reservations before switching mode');
  const c={mode,enabled:['native','direct_inquiry'].includes(mode)};configs.set(p,c);return copy(c)
 }
 function addType(actor,p,{name,capacity,inventory,baseRate}){
  auth(actor,p,managerRoles);const hotel=foundation.getHotel(actor,p);
  if(!Number.isInteger(capacity)||capacity<1||capacity>20||!Number.isInteger(inventory)||inventory<1||inventory>hotel.dna.roomCount)reject('Invalid capacity or inventory');
  if([...types.values()].filter(t=>t.propertyId===p).reduce((sum,t)=>sum+t.inventory,0)+inventory>hotel.dna.roomCount)reject('Hotel inventory exceeded');
  const t={id:id(),propertyId:p,name:text(name),capacity,inventory,baseRate:money(baseRate),currency:hotel.dna.currency};types.set(t.id,t);return copy(t)
 }
 function setRate(actor,p,tId,date,amount){
  auth(actor,p,managerRoles);type(p,tId);if(!validDate(date))reject('Invalid date');rates.set(JSON.stringify([tId,date]),money(amount))
 }
 function addExtra(actor,p,{name,unitPrice}){
  auth(actor,p,managerRoles);const x={id:id(),propertyId:p,name:text(name),unitPrice:money(unitPrice)};extras.set(x.id,x);return copy(x)
 }
 function quote(p,{typeId,arrival,departure,guests,extraIds=[]},exclude=null){
  const t=type(p,typeId),nights=stayNights(arrival,departure);
  if(!Number.isInteger(guests)||guests<1||guests>t.capacity)reject('Invalid guest count');
  if(!Array.isArray(extraIds)||extraIds.length>20||new Set(extraIds).size!==extraIds.length)reject('Invalid extras');
  const selected=extraIds.map(k=>{const x=extras.get(k);if(!x||x.propertyId!==p)reject('Invalid extra');return {id:x.id,name:x.name,unitPrice:x.unitPrice}});
  const nightly=nights.map(date=>({date,amount:rates.get(JSON.stringify([t.id,date]))??t.baseRate}));
  const available=nights.every(date=>[...bookings.values()].filter(b=>b.id!==exclude&&b.propertyId===p&&b.typeId===t.id&&b.status==='confirmed'&&b.arrival<=date&&date<b.departure).length<t.inventory);
  const total=nightly.reduce((s,n)=>s+n.amount,0)+selected.reduce((s,x)=>s+x.unitPrice,0);
  return {typeId,arrival,departure,guests,extraIds:[...extraIds],nightly,extras:selected,total,currency:t.currency,available:config(p).enabled&&available}
 }
 function getType(actor,p,tId){auth(actor,p,staffRoles);return copy(type(p,tId))}
 function staffQuote(actor,p,input){auth(actor,p,staffRoles);return quote(p,input)}
 function createInquiry(actor,p,input){
  auth(actor,p,staffRoles);if(!config(p).enabled)reject('Booking mode not active');
  const channel=input.channel??'unknown';if(!bookingChannels.includes(channel))reject('Invalid booking channel');
  const requestKey=input.requestKey===undefined?null:JSON.stringify([p,text(input.requestKey,120)]);
  const fingerprint=JSON.stringify([input.typeId,input.arrival,input.departure,input.guests,input.extraIds??[],channel]);
  if(requestKey&&requests.has(requestKey)){const old=requests.get(requestKey);if(old.fingerprint!==fingerprint)reject('Request identity conflict');return copy(booking(p,old.bookingId))}
  const q=quote(p,input);if(q.currency!==foundation.getHotel(actor,p).dna.currency)reject('Currency reconciliation required');const b={...q,channel,id:id(),propertyId:p,status:'requested',paymentMethod:'cash_at_property',paid:0,paymentStatus:q.total===0?'not_required':'unpaid',version:1};
  delete b.available;bookings.set(b.id,b);if(requestKey)requests.set(requestKey,{fingerprint,bookingId:b.id});emit(p,b.id,'requested',actor);return copy(b)
 }
 function confirm(actor,p,bId,v){
  auth(actor,p,staffRoles);const b=booking(p,bId);version(b,v);
  if(b.status!=='requested'||!config(p).enabled)reject('Cannot confirm');
  // Synchronous single-process check + write; database transaction required in production.
  if(b.currency!==foundation.getHotel(actor,p).dna.currency)reject('Currency reconciliation required');
  if(!quote(p,b,b.id).available)reject('Inventory conflict');
  b.status='confirmed';b.version++;emit(p,b.id,'confirmed',actor);return copy(b)
 }
 function amend(actor,p,bId,v,input){
  auth(actor,p,staffRoles);const b=booking(p,bId);version(b,v);
  if(!['requested','confirmed'].includes(b.status)||b.paid!==0||!config(p).enabled)reject('Cannot amend; resolve payments first');
  if(!input||typeof input!=='object'||Array.isArray(input)||Object.keys(input).some(k=>!['typeId','arrival','departure','guests','extraIds'].includes(k)))reject('Invalid amendment fields');
  const q=quote(p,{...b,...input},b.id);if(q.currency!==b.currency||q.currency!==foundation.getHotel(actor,p).dna.currency)reject('Currency reconciliation required');if(b.status==='confirmed'&&!q.available)reject('Inventory conflict');
  const {available,...snapshot}=q;Object.assign(b,snapshot,{paymentStatus:q.total===0?'not_required':'unpaid',version:b.version+1});emit(p,b.id,'amended',actor);return copy(b)
 }
 function recordCash(actor,p,bId,v,{amount,receiptId}){
  auth(actor,p,staffRoles);const b=booking(p,bId);const key=JSON.stringify([p,text(receiptId,120)]);
  if(receipts.has(key)){const old=receipts.get(key);if(old.bookingId!==bId||old.amount!==amount)reject('Receipt conflict');return copy(b)}
  version(b,v);if(b.currency!==foundation.getHotel(actor,p).dna.currency)reject('Currency reconciliation required');money(amount);if(b.status!=='confirmed'||amount===0||b.paid+amount>b.total)reject('Invalid cash amount');
  b.paid+=amount;b.paymentStatus=b.paid===b.total?'paid':'partial';b.version++;receipts.set(key,{bookingId:bId,amount});emit(p,b.id,'cash_recorded',actor);return copy(b)
 }
 function cancel(actor,p,bId,v){
  auth(actor,p,staffRoles);const b=booking(p,bId);version(b,v);
  if(!['requested','confirmed'].includes(b.status)||b.paid>0)reject('Resolve paid balance before cancellation');
  b.status='cancelled';b.version++;emit(p,b.id,'cancelled',actor);return copy(b)
 }
 function calendar(actor,p,tId,arrival,departure){
  auth(actor,p,staffRoles);const t=type(p,tId);return stayNights(arrival,departure).map(date=>{const used=[...bookings.values()].filter(b=>b.propertyId===p&&b.typeId===t.id&&b.status==='confirmed'&&b.arrival<=date&&date<b.departure).length;return {date,inventory:t.inventory,confirmed:used,remaining:config(p).enabled?t.inventory-used:null,rate:rates.get(JSON.stringify([tId,date]))??t.baseRate}})
 }
 function ledger(actor,p){auth(actor,p,[...staffRoles,'accountant']);return [...bookings.values()].filter(b=>b.propertyId===p).map(copy)}
 function history(actor,p){auth(actor,p,managerRoles);return events.filter(e=>e.propertyId===p).map(copy)}
 return Object.freeze({configure,getType,addType,setRate,addExtra,staffQuote,createInquiry,confirm,amend,recordCash,cancel,calendar,ledger,history})
}
