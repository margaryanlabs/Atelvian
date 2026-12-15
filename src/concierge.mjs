import {randomUUID} from 'node:crypto';
import {validateIntent} from './ai-router.mjs';
export function createConcierge({operations,knowledge,router,id=randomUUID,now=Date.now}){
 const pending=new Map();
 async function ask(raw,input,locale='en'){
  const stay=operations.resolveStay(raw);const routed=await router.route(input);const intent=validateIntent(routed);
  // Revalidate after asynchronous routing; never trust stale guest capability.
  const current=operations.resolveStay(raw);if(current.id!==stay.id)throw Error('Access denied');
  if(intent.intent==='fact'){
   const fact=knowledge.guestFact(raw,intent.topic,locale);
   return fact?{kind:'answer',source:'owner_approved_fact',answer:fact.text,evidence:fact.evidence}:{kind:'handoff',reason:'verified_information_unavailable'}
  }
  if(intent.intent==='status')return {kind:'status',requests:operations.guestView(raw).requests};
  if(intent.intent==='service'){
   const p={id:id(),stayId:stay.id,kind:intent.kind,expiresAt:now()+300000,state:'pending'};pending.set(p.id,p);
   return {kind:'confirmation_required',proposalId:p.id,service:p.kind,expiresAt:p.expiresAt}
  }
  return {kind:'handoff',reason:'intent_not_understood'}
 }
 function confirm(raw,proposalId,approved){
  const stay=operations.resolveStay(raw),p=pending.get(proposalId);if(!p||p.stayId!==stay.id||p.state!=='pending'||now()>=p.expiresAt)throw Error('Proposal unavailable');
  if(typeof approved!=='boolean')throw Error('Explicit decision required');
  if(!approved){p.state='rejected';return {state:p.state}}
  const task=operations.request(raw,p.kind);p.state='applied';return {state:p.state,requestId:task.id,status:task.status}
 }
 return Object.freeze({ask,confirm})
}
