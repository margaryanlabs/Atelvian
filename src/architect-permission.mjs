import {planStatus} from './factory-activation.mjs';
import {createHash} from 'node:crypto';

export async function websiteGrant(call,hotel){
 const plan=planStatus(await call('billing.get',hotel.id),hotel.dna.roomCount,Date.now());
 if(plan.eligible&&plan.features.includes('website'))return plan.version;
 return null;
}

// Always resolve against the exact spec about to become the next version.
// A configured profile reader lacking this capability cannot attest a switch.
export async function targetFor(profiles,hotel,version,spec){
 if(!profiles)return null;
 const target=await profiles.designTarget(hotel,{...spec,propertyId:hotel.id,version:version+1});
 if(target===null)return null;
 if(!['base','approved'].includes(target?.kind)||!Number.isSafeInteger(target.expires)||
  target.expires<=Date.now()||!/^[a-f0-9]{32}$/.test(target.revision))throw Error('Design unavailable');
 return target;
}

export async function restoreDecision(profiles,call,hotel,view){
 const addingJournal=view.selected.edition==='journal'&&view.current.edition!=='journal';
 if(!addingJournal&&view.current.collection===view.selected.collection)return {stamp:view.stamp};
 // A withdrawn alternative must never trap an owner in that collection.
 // The original profile and unbound drafts retain ordinary G22 recovery.
 const read=()=>targetFor(profiles,hotel,view.version,view.selected);
 const target=await read();
 const requiresCoverage=addingJournal||target?.kind==='approved';
 const grant=requiresCoverage?await websiteGrant(call,hotel):null;
 if(requiresCoverage&&!grant)throw Error('Website coverage required');
 const stamp=createHash('sha256').update(JSON.stringify(['restore-design-v1',view.stamp,target,grant])).digest('hex');
 const recheck=async()=>JSON.stringify(await read())===JSON.stringify(target);
 return {stamp,transition:{grant,expires:target?.expires??null,recheck}};
}
