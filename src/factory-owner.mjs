import {compareInventory,compareServices} from './factory-inventory.mjs';
import {confirmedAmounts} from './revenue.mjs';
import {normalizeSiteSpec} from './site-spec.mjs';
import {collections} from './collections.mjs';

export const statuses=['requested','confirmed','completed','cancelled'];
export const ownerViews=['overview','reservations','property'];
const size=12;
export const dailyFilters=['arrivals','departures','checkout'];
export const ledgerFilters=['all',...statuses,...dailyFilters,'balance'];
const count=x=>Number.isSafeInteger(x)&&x>=0;
const date=x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&Number.isFinite(Date.parse(x))&&new Date(x).toISOString().startsWith(x);
function check(ok){if(!ok)throw Error('Invalid owner snapshot')}

export function ownerURL(base,version,view='overview',status='all',page=1,day=null){
 const q=new URLSearchParams({version:String(version),view});
 if(status!=='all')q.set('status',status);
 if(day)q.set('day',day);
 if(page!==1)q.set('page',String(page));
 return base+'/owner?'+q;
}

export function ownerBrief(hotel,draft,profile,snapshot,params){
 const {id,dna}=hotel,{currency}=dna;
 check(id&&id===draft.propertyId&&snapshot.propertyId===id&&snapshot.currency===currency&&/^[A-Z]{3}$/.test(currency));
 check(Number.isSafeInteger(draft.version)&&draft.version>0);
 const active=profile?.state==='active'?profile:null;
 check(!active||active.propertyId===id);
 const bad={status:400,message:'Check the owner view or reservation filter.'};
 const view=params.get('view')??'overview',filter=params.get('status')??'all',page=params.get('page')??'1';
 if([...params.keys()].some(k=>!['version','view','status','page','day'].includes(k)||params.getAll(k).length!==1)||
  !ownerViews.includes(view)||view!=='reservations'&&(params.has('status')||params.has('page'))||
  params.has('day')&&(!dailyFilters.includes(filter)||!date(params.get('day'))||params.get('day').startsWith('0000'))||
  !ledgerFilters.includes(filter)||!/^[1-9]\d?$/.test(page))return bad;
 if(params.get('version')!==String(draft.version))return {status:409,message:'Reopen the current owner overview.'};
 const spec=normalizeSiteSpec(draft);
 const {rooms,pulse,reservations}=snapshot;
 const {total,ready,inspection,dirty,occupied}=rooms;
 check([total,ready,inspection,dirty,occupied].every(count)&&ready+inspection+dirty+occupied===total);
 const {open,overdue,completed,cancelled}=pulse.summary;
 check(pulse.scope==='property'&&[open,overdue,completed,cancelled].every(count)&&overdue<=open&&
  open+completed+cancelled===pulse.summary.total&&typeof pulse.asOf==='string'&&Number.isFinite(Date.parse(pulse.asOf)));
 check(Array.isArray(reservations)&&reservations.length<=500);
 const counts=Object.fromEntries(statuses.map(k=>[k,0]));
 const rows=reservations.map(b=>{
  check(statuses.includes(b.status)&&count(b.total)&&count(b.paid)&&b.paid<=b.total&&b.currency===currency&&
   date(b.arrival)&&date(b.departure)&&b.arrival<b.departure);
  counts[b.status]++;
  return {status:b.status,arrival:b.arrival,departure:b.departure,total:b.total,paid:b.paid};
 });
 const orderCounts=snapshot.orderCounts;
 if(orderCounts)check([orderCounts.requested,orderCounts.accepted].every(count));
 const zone=dna.timezone;
 check(typeof zone==='string'&&zone.length>0);
 const today=new Intl.DateTimeFormat('sv-SE',{timeZone:zone}).format(new Date(pulse.asOf));
 const day=params.get('day')??today;
 const confirmed=rows.filter(r=>r.status==='confirmed');
 const focus={
  arrivals:confirmed.filter(r=>r.arrival===day),
  departures:confirmed.filter(r=>r.departure===day),
  checkout:confirmed.filter(r=>r.departure===day&&r.total>r.paid),
  balance:confirmed.filter(r=>r.total>r.paid)
 };
 for(const [k,list] of Object.entries(focus))counts[k]=list.length;
 const subset=Object.hasOwn(focus,filter)?focus[filter]:rows.filter(r=>filter==='all'||r.status===filter);
 let schedule=null;
 if(dailyFilters.includes(filter)){
  // Use the hotel's calendar labels directly. Local days can span 23 or 25 hours.
  const dates=confirmed.filter(r=>filter!=='checkout'||r.total>r.paid)
   .map(r=>filter==='arrivals'?r.arrival:r.departure).sort();
  const amounts=confirmedAmounts(subset.map(r=>({...r,currency})),currency);
  schedule={day,previous:dates.findLast(d=>d<day),next:dates.find(d=>d>day),...amounts};
 }
 const pages=Math.max(1,Math.ceil(subset.length/size));
 if(Number(page)>pages)return bad;
 const reviewed=new Set(active?.reviewedPages??[]);
 const content=spec.pages.map(p=>({slug:p.slug,reviewed:reviewed.has(p.slug)}));
 const asOf=new Intl.DateTimeFormat('en-GB',{dateStyle:'medium',timeStyle:'short',timeZone:zone}).format(new Date(pulse.asOf));
 return {status:200,base:'/studio/project/'+id,version:draft.version,view,filter,page:Number(page),pages,
  name:dna.name,city:dna.city,currency,locale:dna.locale,zone,asOf,collection:spec.collection,
  design:collections.find(c=>c.id===spec.collection).name,declared:dna.roomCount,
  rooms:{total,ready,inspection,dirty,occupied},service:{open,overdue,completed,cancelled},
  counts,today,schedule,amounts:confirmedAmounts(reservations,currency),rowCount:rows.length,
  ledger:view==='reservations'?subset.slice((Number(page)-1)*size,Number(page)*size):[],
  content,reviewed:content.filter(p=>p.reviewed).length,profileActive:!!active,
  ...(view==='overview'&&orderCounts?{orders:{requested:orderCounts.requested,accepted:orderCounts.accepted}}:{}),
  ...(view!=='reservations'&&snapshot.catalogue!==undefined?{catalogue:compareServices(active,snapshot.catalogue,dna.locale,currency)}:{}),
  reconciliation:view!=='reservations'?compareInventory(active,snapshot.inventory,currency):[],
  categories:active?.rooms?.length??0,contacts:active?.contacts?.length??0};
}
