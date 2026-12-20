import {statuses} from './factory-owner.mjs';
import {confirmedAmounts} from './revenue.mjs';
import {bookingChannels,channelTotals} from './distribution.mjs';
import {directContribution} from './direct-contribution.mjs';
import {selectedCollection} from './private-world.mjs';
import {scopedEvidence} from './private-growth-report.mjs';

export const revenueViews=['overview','channels','acquisition','return','scenarios'];
const count=x=>Number.isSafeInteger(x)&&x>=0;
const check=ok=>{if(!ok)throw Error('Invalid owner revenue snapshot')};
const date=x=>typeof x==='string'&&/^[1-9]\d{3}-\d\d-\d\d$/.test(x)&&Number.isFinite(Date.parse(x))&&new Date(x).toISOString().slice(0,10)===x;
const bad={status:400,message:'Check the revenue view and arrival dates.'};

export function revenueURL(base,version,view='overview',from=null,to=null,plan=false){
 const q=new URLSearchParams({version,view});
 if(plan)q.set('model','plan');
 else if(from&&to){q.set('from',from);q.set('to',to)}
 return base+'/revenue?'+q;
}

export function revenueSelection(params,version){
 const view=params.get('view')??'overview',from=params.get('from'),to=params.get('to');
 const plan=params.get('model')==='plan';
 if(params.has('model')&&(!plan||view!=='scenarios'||from!==null||to!==null))return bad;
 if(!revenueViews.includes(view)||[...params.keys()].some(k=>!['version','view','from','to','model'].includes(k)||params.getAll(k).length!==1))return bad;
 if((from!==null||to!==null)&&(!date(from)||!date(to)||from>to))return bad;
 if(params.get('version')!==String(version))return {status:409,message:'Reopen the current revenue report.'};
 return {status:200,view,from,to,plan};
}

const sum=(rows,k)=>{
 const n=rows.reduce((v,r)=>v+r[k],0);
 check(count(n));
 return n;
};
export function revenueBrief(hotel,draft,snapshot,selection,evidence=null){
 const {id,dna}=hotel,{currency,timezone}=dna,{from,to,view}=selection;
 check(id&&draft.propertyId===id&&snapshot.propertyId===id&&currency===snapshot.currency&&/^[A-Z]{3}$/.test(currency));
 check(selectedCollection(draft.collection)&&Number.isSafeInteger(draft.version)&&draft.version>0&&selection.status===200);
 check(from===snapshot.from&&to===snapshot.to&&typeof timezone==='string'&&typeof snapshot.asOf==='string');
 const asOf=new Intl.DateTimeFormat('en-GB',{dateStyle:'medium',timeStyle:'short',timeZone:timezone}).format(new Date(snapshot.asOf));
 const rows=snapshot.groups,seen=new Set();
 check(Array.isArray(rows)&&rows.length<=statuses.length*bookingChannels.length);
 for(const r of rows){
  const key=r.channel+'/'+r.status;
  check(!seen.has(key)&&r.currency===currency&&statuses.includes(r.status)&&bookingChannels.includes(r.channel)
   &&[r.bookings,r.total,r.paid,r.nights].every(count)&&r.bookings>0&&r.paid<=r.total&&r.nights>=r.bookings&&r.nights<=90*r.bookings);
  seen.add(key);
 }
 const confirmed=rows.filter(r=>r.status==='confirmed'),mix=channelTotals(confirmed);
 const {confirmedBookingValue,cashRecorded,outstanding}=confirmedAmounts(confirmed,currency);
 const nights=sum(confirmed,'nights');
 const buckets=statuses.map(status=>{
  const entries=rows.filter(r=>r.status===status);
  return {status,count:sum(entries,'bookings'),value:sum(entries,'total'),paid:sum(entries,'paid')};
 });
 const {services}=snapshot;
 check(Array.isArray(services)&&services.length<=1);
 let orders=null;
 if(services.length){
  const {currency:unit,requested,accepted,accepted_value,fulfilled,fulfilled_value}=services[0];
  check(unit===currency&&[requested,accepted,accepted_value,fulfilled,fulfilled_value].every(count));
  orders={requested,accepted,acceptedValue:accepted_value,fulfilled,fulfilledValue:fulfilled_value};
 }
 const {paid,acquisition}=scopedEvidence(hotel,draft,evidence)??{};
 if(acquisition)check(paid&&acquisition.currency===currency&&acquisition.propertyId===id&&acquisition.verification==='unverified_import');
 if(paid)check(paid.verification==='unverified_import');
 return {view,from,to,plan:selection.plan,roomCount:dna.roomCount,base:'/studio/project/'+id,version:draft.version,collection:draft.collection,
  asOf,timezone,currency,name:dna.name,city:dna.city,buckets,orders,mix,nights,
  confirmedBookingValue,cashRecorded,outstanding,ota:mix.channels.find(c=>c.channel==='ota').bookingValue,
  paid,acquisition,recognizedRevenue:null,profit:null,actualCommissionSavings:null};
}

export const costFields=['commission','shift','directCostRate','fixed','setup'];
export function revenueEstimate(v,form){
 if(v.view!=='return'||Object.keys(form).some(k=>!['csrf','basis',...costFields].includes(k)))return bad;
 if(!v.ota||form.basis!==String(v.ota))return {status:409,message:'The OTA booking value changed. Reopen the calculation.'};
 const input=costInputs(form);
 if(!input)return {status:400,message:'Enter each cost and percentage with up to two decimal places.'};
 return contributionEstimate(v.ota/100,input,isCalendarMonth(v));
}

export function decimalInput(raw,max){
 if(typeof raw!=='string'||!/^(0|[1-9]\d{0,6})(\.\d{1,2})?$/.test(raw)||Number(raw)>max)return null;
 return Number(raw);
}
export function costInputs(form){
 const input={};
 for(const field of costFields){
  input[field]=decimalInput(form[field],['fixed','setup'].includes(field)?9999999.99:100);
  if(input[field]===null)return null;
 }
 return input;
}
export function isCalendarMonth({from,to}){
 return !!from&&from.endsWith('-01')&&from.slice(0,7)===to.slice(0,7)&&
  new Date(Date.parse(to)+86400000).getUTCDate()===1;
}
// All currency inputs are in major units. Only annualize complete months.
export function contributionEstimate(ota,input,monthly){
 const {fixed,setup}=input;
 const r=directContribution(ota,{...input,extraMonthlyCost:0},{monthly:fixed,setup});
 const cost=r.totalIncrementalCost+setup;
 return {status:200,input,commission:ota*input.commission/100,shifted:r.shifted,saving:r.saving,
  variable:r.variableDirectCost,net:r.net,afterSetup:r.net-setup,roi:cost?(r.net-setup)/cost:null,
  breakEven:r.monthlyBreakEvenShift,monthly:!!monthly,firstYearNet:monthly?r.firstYearNet:null,
  paybackMonths:monthly&&setup>0?r.paybackMonths:null};
}
