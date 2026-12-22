import {contentIssues} from './factory-content.mjs';
// The existing collection uses positional room and service rows. Keep positions
// stable throughout a proposal, even when a translation is missing or removed.
export class IntakeProblem extends Error {}
export const requireField=(ok,msg)=>{if(!ok)throw new IntakeProblem(msg)};
export function commercialKey(key){
 if(typeof key!=='string')return null;
 const room=/^room\.([0-9]|[1-3][0-9])$/.exec(key);
 if(room)return {kind:'room',index:Number(room[1])};
 const item=/^service\.([0-9]|1[0-9])\.(en|ru)$/.exec(key);
 return item?{kind:'service',index:Number(item[1]),lang:item[2]}:null;
}
function number(x,min,max,field){
 requireField(typeof x==='string'&&/^(0|[1-9][0-9]{0,6})$/.test(x)&&Number(x)>=min&&Number(x)<=max,
  'Enter a whole number from '+min+' to '+max+' for '+field+'.');
 return Number(x);
}
const normalized=x=>x.normalize('NFKC').toLowerCase().replace(/\s+/g,' ').trim();
export function commercialFields(key,f,dna,clean){
 const item=commercialKey(key);
 requireField(item&&/^[A-Z]{3}$/.test(dna.currency)&&Number.isInteger(dna.roomCount),'Check the property and currency.');
 const name=clean(f.name,100,'the name');
 const currency=dna.currency;
 if(item.kind==='room'){
  return {name,currency,count:number(f.count,1,dna.roomCount,'room count'),area:number(f.area,1,10000,'area'),
   guests:number(f.guests,1,20,'guest capacity'),night:number(f.night,0,1000000,'nightly rate')};
 }
 return {name,currency,detail:clean(f.detail,700,'the service description'),price:number(f.price,0,1000000,'service price')};
}
export function currentValues(profile){
 const values={};
 for(const [i,r] of (profile?.rooms??[]).entries())values['room.'+i]={...r,source:profile.inventorySource};
 for(const s of profile?.stay??[]){
  const match=/^service-([0-9]+)$/.exec(s.key);
  if(match)values['service.'+match[1]+'.'+s.lang]={name:s.title,detail:s.value,price:s.price,source:s.source};
 }
 return values;
}
function slots(rows,max){
 const indexes=new Set(rows.map(x=>x.index));
 // Only the next free position can be added. Discarding a new row reopens its slot.
 for(let i=0;i<max;i++)if(!indexes.has(i)){indexes.add(i);break}
 return [...indexes].sort((a,b)=>a-b);
}
export function catalog(property,profile,facts){
 const approved=currentValues(profile);
 const proposals=Object.fromEntries(Object.entries(facts).filter(([key])=>commercialKey(key)));
 const effective={...approved,...proposals};
 const rows=Object.entries(effective).map(([key,value])=>({key,value,...commercialKey(key)}));
 const rooms=rows.filter(x=>x.kind==='room').sort((a,b)=>a.index-b.index);
 const services=rows.filter(x=>x.kind==='service').sort((a,b)=>a.index-b.index);
 const total=rooms.reduce((n,row)=>n+row.value.count,0);
 const expected=property.dna.roomCount;
 const issues=[];
 const keys=Object.keys(proposals);
 if(keys.some(k=>k.startsWith('room.'))){
  if(total!==expected)issues.push('Room categories cover '+total+' of '+expected+' rooms. Adjust the counts before handoff.');
  if(rooms.some((row,i)=>row.index!==i))issues.push('Fill the gap in the room category sequence.');
  if(new Set(rooms.map(r=>normalized(r.value.name))).size!==rooms.length)issues.push('Give each room category a distinct name.');
 }
 const required=profile?.languages??[property.dna.locale??'en'];
 const touched=new Set(keys.filter(k=>k.startsWith('service.')).map(k=>commercialKey(k).index));
 for(const i of touched){
  const items=services.filter(s=>s.index===i);
  if(new Set(items.map(s=>s.value.price)).size>1)issues.push('Service '+(i+1)+' needs the same price in each language.');
  for(const lang of required)if(!items.some(s=>s.lang===lang))issues.push('Service '+(i+1)+' needs '+lang.toUpperCase()+' details.');
  for(const item of items){
   if(services.some(s=>s.index!==i&&s.lang===item.lang&&normalized(s.value.name)===normalized(item.value.name))){
    issues.push('Give service '+(i+1)+' a distinct '+item.lang.toUpperCase()+' name.');
   }
  }
 }
 if(touched.size&&[...new Set(services.map(s=>s.index))].some((index,i)=>i!==index))issues.push('Fill the gap in the service sequence.');
 if(keys.some(k=>proposals[k].currency!==property.dna.currency))issues.push('Recheck the prices in the current property currency.');
 return {rooms,services,total,expected,issues,approved,proposals,roomSlots:slots(rooms,40),serviceSlots:slots(services,20)};
}
export function handoffIssues(property,draft,profile,snapshot){
 const entries=[...Object.values(snapshot.facts),...Object.values(snapshot.photos)];
 const model=catalog(property,profile,snapshot.facts);
 const issues=[...model.issues,...contentIssues(property,profile,model,snapshot)];
 if(!entries.length)issues.push('Save a proposal first.');
 if(entries.some(row=>row.siteVersion!==draft.version||row.profileRevision!==(profile?.revision??null)))
  issues.push('Recheck and save changes made against an earlier site or profile.');
 return issues;
}

// GENESIS prices are whole units. CONTINUUM stores hundredths.
export function compareInventory(profile,types,currency){
 if(!profile?.inventory||!profile.rooms?.length||!Array.isArray(types))return [];
 const groups=new Map();
 for(const [side,rows] of [['approved',profile.rooms],['registered',types]]){
  for(const row of rows){
   const key=normalized(row.name);
   if(!groups.has(key))groups.set(key,{approved:[],registered:[]});
   groups.get(key)[side].push(row);
  }
 }
 return [...groups.values()].map(({approved,registered})=>{
  const issues=[],a=approved[0],r=registered[0];
  if(approved.length>1||registered.length>1)issues.push('Ambiguous name');
  else if(!a)issues.push('Outside approved inventory');
  else if(!r)issues.push('Category missing');
  else{
   if(a.count!==r.count)issues.push('Room count');
   if(a.guests!==r.capacity)issues.push('Capacity');
   if((a.currency??currency)!==currency)issues.push('Currency');
   else if(a.night*100!==r.rate)issues.push('Base rate');
  }
  return {approved,registered,issues};
 });
}

// Operational names have no language tag. Compare one approved language only.
// The desk displays 500 entries. Never present a truncated comparison as complete.
export function compareServices(profile,items,locale,currency){
 if(profile?.state!=='active'||!Array.isArray(profile.stay)||!Array.isArray(items))return null;
 if(items.length>500)return {limited:true};
 const groups=new Map();
 function group(name){
  const key=normalized(name);
  if(!groups.has(key))groups.set(key,{name,approved:[],offers:[],hidden:[]});
  return groups.get(key);
 }
 const translated=new Set(),all=new Set();
 for(const s of profile.stay){
  if(/^service-\d+$/.test(s.key))all.add(s.key);
  if(!/^service-\d+$/.test(s.key)||s.lang!==locale)continue;
  if(!s.title?.trim()||!Number.isSafeInteger(s.price)||s.price<0||!Number.isSafeInteger(s.price*100))return null;
  translated.add(s.key);
  group(s.title).approved.push({name:s.title,price:s.price*100,currency:s.currency??currency});
 }
 for(const item of items){
  if(!item.name?.trim()||typeof item.active!=='boolean'||!Number.isSafeInteger(item.price)||item.price<0)return null;
  group(item.name)[item.active?'offers':'hidden'].push({name:item.name,price:item.price,currency});
 }
 const rows=[];
 for(const {name,approved,offers,hidden} of groups.values()){
  if(!approved.length&&!offers.length)continue;
  let issue=null;
  if(approved.length>1||offers.length>1)issue='Ambiguous name';
  else if(!approved.length)issue='No approval in this language';
  else if(!offers.length)issue=hidden.length?'Hidden at the desk':'Missing at the desk';
  else if(approved[0].currency!==currency)issue='Currency differs';
  else if(approved[0].price!==offers[0].price)issue='Price differs';
  rows.push({name,approved,offers,hidden,issue});
 }
 rows.sort((a,b)=>Number(!!b.issue)-Number(!!a.issue));
 return {rows,locale,untranslated:all.size-translated.size,differences:rows.filter(r=>r.issue).length};
}
