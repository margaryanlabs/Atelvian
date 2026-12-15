// Proposed commercial policy. No billing provider or collection of money.
const plan=(monthlyUsd,roomLimit,features)=>Object.freeze({monthlyUsd,roomLimit,features:Object.freeze(features)});
export const plans=Object.freeze({
 preview:plan(0,0,[]),
 starter:plan(29,10,['website','reservations']),
 professional:plan(49,40,['website','reservations','operations','commerce']),
 intelligence:plan(79,100,['website','reservations','operations','commerce','growth'])
});
export function createEntitlements({foundation,founderIds=[],now=Date.now}){
 const founders=new Set(founderIds),records=new Map(),history=[];
 const fail=()=>{throw Error('Access denied')};
 function view(p){
  const record=records.get(p)??{plan:'preview',state:'preview',expiresAt:null,version:0};
  const expired=record.expiresAt!==null&&now()>=record.expiresAt;
  return {...record,effectiveState:expired&&['trial','active'].includes(record.state)?'expired':record.state,limits:structuredClone(plans[record.plan]),billingMode:'manual_reference'};
 }
 function get(actor,p){if(!['owner','manager'].includes(foundation.getPropertyRole(actor,p)))fail();return view(p)}
 // Staff identities are trusted in-process inputs. Founder authorization does not
 // confer hotel read access; ownership evidence must be established externally.
 function assign(actor,p,{plan:code,state,expiresAt,expectedVersion,evidenceRef}){
  if(!founders.has(actor?.userId))fail();
  // A founder cannot assign an arbitrary tenant ID: the target must first be
  // registered by its owner through registerProperty.
  if(!records.has(p))throw Error('Property not enrolled');
  const current=records.get(p);
  if(current.version!==expectedVersion)throw Error('Version conflict');
  if(!Object.hasOwn(plans,code)||code==='preview'||!['trial','active','suspended'].includes(state)||!Number.isSafeInteger(expiresAt)||expiresAt<=now()||expiresAt-now()>366*86400000||typeof evidenceRef!=='string'||!evidenceRef.trim()||evidenceRef.length>500)throw Error('Invalid entitlement');
  const next={plan:code,state,expiresAt,version:current.version+1};
  records.set(p,next);history.push({propertyId:p,actorId:actor.userId,version:next.version,plan:code,state,evidenceRef:evidenceRef.trim(),at:now()});
  return view(p)
 }
 function registerProperty(actor,p){
  if(foundation.getPropertyRole(actor,p)!=='owner')fail();
  if(!records.has(p))records.set(p,{plan:'preview',state:'preview',expiresAt:null,version:0});
  return view(p)
 }
 function requireFeature(actor,p,feature){
  foundation.getPropertyRole(actor,p);
  const e=view(p);
  if(!['active','trial'].includes(e.effectiveState)||!e.limits.features.includes(feature))throw Error('Entitlement required');
  if(foundation.getHotel(actor,p).dna.roomCount>e.limits.roomLimit)throw Error('Plan room limit exceeded');
  return e
 }
 function audit(actor,p){if(!founders.has(actor?.userId))fail();return history.filter(h=>h.propertyId===p).map(x=>structuredClone(x))}
 return Object.freeze({registerProperty,assign,get,requireFeature,audit})
}
