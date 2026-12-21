import {randomUUID} from 'node:crypto';
import {applyPageEdit,normalizeSiteSpec,inspectSite} from './site-spec.mjs';
export function architectChange(draft,command){
 if(command?.type==='edit_page')return applyPageEdit(draft,command.slug,command.patch);
 if(command?.type==='change_collection')return normalizeSiteSpec({...draft,collection:command.collection});
 throw Error('Unsupported Architect command');
}
// The preview and write paths construct exactly the same proposal.
export function proposeDesign(source,{collection,page,layout,navigation,edition}){
 const site=architectChange(source,{type:'change_collection',collection});
 if(edition!==undefined)site.edition=edition;
 if(navigation!==undefined)site.navigation=navigation;
 return architectChange(site,{type:'edit_page',slug:page,patch:{layout}});
}
export function createArchitect({foundation,id=randomUUID,now=Date.now}){
 const proposals=new Map();
 function propose(actor,p,{version,command}){
  const draft=foundation.getDraft(actor,p);if(!draft||draft.version!==version)throw Error('Version conflict');
  const next=architectChange(draft,command);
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
