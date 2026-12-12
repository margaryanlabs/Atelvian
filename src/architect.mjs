import {randomUUID} from 'node:crypto';
import {applyPageEdit,normalizeSiteSpec,inspectSite} from './site-spec.mjs';
export function createArchitect({foundation,id=randomUUID,now=Date.now}){
 const proposals=new Map();
 function propose(actor,p,{version,command}){
  const draft=foundation.getDraft(actor,p);if(!draft||draft.version!==version)throw Error('Version conflict');
  let next;
  if(command?.type==='edit_page')next=applyPageEdit(draft,command.slug,command.patch);
  else if(command?.type==='change_collection')next=normalizeSiteSpec({...draft,collection:command.collection});
  else throw Error('Unsupported Architect command');
  const pr={id:id(),propertyId:p,proposer:actor.userId,baseVersion:version,before:normalizeSiteSpec(draft),after:next,inspection:inspectSite(next),state:'pending',expiresAt:now()+900000};
  proposals.set(pr.id,pr);return structuredClone(pr)
 }
 function decide(actor,p,proposalId,approve){
  if(foundation.getPropertyRole(actor,p)!=='owner')throw Error('Owner approval required');
  const pr=proposals.get(proposalId);if(!pr||pr.propertyId!==p||pr.state!=='pending'||now()>=pr.expiresAt)throw Error('Proposal unavailable');
  if(typeof approve!=='boolean')throw Error('Explicit decision required');
  if(!approve){pr.state='rejected';return {state:pr.state}}
  const result=foundation.saveDraft(actor,p,pr.after,pr.baseVersion);pr.state='applied';
  return {state:pr.state,draft:result}
 }
 return Object.freeze({propose,decide})
}
