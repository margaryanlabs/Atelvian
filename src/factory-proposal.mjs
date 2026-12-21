import {publicPlans} from './public-offers.mjs';
import {commercialComparison,offerPair} from './commercial-guidance.mjs';
import {collections} from './collections.mjs';
import {normalizeSiteSpec} from './site-spec.mjs';

export const terms=[1,3,6,12,24];
export function proposalURL(base,version,{view='proposal',lang='en',months=12,from,to}={}){
 const q=new URLSearchParams({version,view,lang,months});
 if(view==='plans'){
  if(from)q.set('from',from);
  if(to)q.set('to',to);
 }
 return base+'/proposal?'+q;
}
const bad={status:400,message:'Check the proposal language, plans and period.'};
const validPlan=id=>publicPlans.some(p=>p.id===id);
const check=ok=>{if(!ok)throw Error('Invalid proposal context')};
export function proposalSelection(params,version,locale){
 const view=params.get('view')??'proposal',lang=params.get('lang')??(locale==='ru'?'ru':'en');
 const keys=['version','view','lang','months',...(view==='plans'?['from','to']:[])];
 const duration=params.get('months')??'12';
 if(!['proposal','plans'].includes(view)||!['en','ru'].includes(lang)||
  !terms.some(n=>String(n)===duration)||[...params.keys()].some(k=>!keys.includes(k)||params.getAll(k).length!==1))return bad;
 if(params.get('version')!==String(version))return {status:409,message:'Reopen the current proposal.'};
 const selected={status:200,view,lang,months:Number(duration)};
 if(view==='proposal')return selected;
 const from=params.get('from')??'essential',to=params.get('to')??'professional';
 return validPlan(from)&&validPlan(to)?{...selected,from,to}:bad;
}

export function schedule({setup,monthly},months){
 return {setup,monthly,recurring:monthly*months,total:setup+monthly*months};
}
function catalog({from,to,months}){
 const pair=offerPair(new URLSearchParams({from,to}));
 const option=p=>({name:p.name,...schedule(p,months)});
 const a=publicPlans.indexOf(pair.from),b=publicPlans.indexOf(pair.to);
 return {left:option(pair.from),right:option(pair.to),difference:months===12?pair.firstYear:schedule(pair,months).total,
  rows:commercialComparison.map(r=>({name:r.name,left:r.values[a],right:r.values[b]}))};
}

// The caller checks owner.access before resolving either profile projection.
// No operator references, guest information or financial history in the model.
export function proposalBrief(hotel,draft,profile,selection,offer){
 const {id,dna}=hotel,{view,lang,months}=selection;
 check(id&&draft.propertyId===id&&Number.isSafeInteger(draft.version)&&draft.version>0);
 check(selection.status===200&&terms.includes(months)&&['proposal','plans'].includes(view)&&['en','ru'].includes(lang));
 const active=profile?.state==='active';
 check(!active||profile.propertyId===id);
 const spec=normalizeSiteSpec(draft);
 const v={...selection,base:'/studio/project/'+id,version:draft.version,name:dna.name,city:dna.city,country:dna.country,
  rooms:dna.roomCount,zone:dna.timezone,collection:spec.collection,design:collections.find(c=>c.id===spec.collection).name,
  page:spec.pages[0].slug};
 if(view==='plans'){
  check(!offer&&validPlan(v.from)&&validPlan(v.to));
  return {...v,catalog:catalog(selection)};
 }
 if(!offer)return v;
 check(active&&offer.propertyId===id&&offer.revision===profile.revision&&offer.lang===lang&&
  [offer.plan,offer.scope,offer.terms].every(s=>typeof s==='string'&&s.trim())&&/^[A-Z]{3}$/.test(offer.currency)&&
  [offer.setup,offer.monthly].every(n=>Number.isSafeInteger(n)&&n>=0&&n<=1000000)&&
  Number.isSafeInteger(offer.approvedAt)&&Number.isSafeInteger(offer.expiresAt)&&offer.approvedAt>0&&
  offer.approvedAt<offer.expiresAt&&offer.expiresAt<=profile.expires);
 return {...v,activationLanguage:dna.locale==='ru'?'ru':'en',offer:{plan:offer.plan,scope:offer.scope,terms:offer.terms,currency:offer.currency,
  approvedAt:offer.approvedAt,expiresAt:offer.expiresAt,...schedule(offer,months)}};
}
