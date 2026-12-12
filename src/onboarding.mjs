import {createHotelDNA} from './foundation.mjs';
import {conceptFor} from './acquisition.mjs';
export function reviewOnboarding(input){
 const dna=createHotelDNA(input.dna);const spec=conceptFor(dna,input.collection);
 return {dna,spec,requiredBeforePublication:['Verify hotel ownership','Approve public facts and media','Configure real booking mode','Approve cancellation and privacy policies','Verify domain and accessibility'],state:'review'};
}
export function completeOnboarding(foundation,actor,input){
 const review=reviewOnboarding(input);
 if(input.confirmDraft!==true)throw new Error('Confirm draft creation first');
 const {property}=foundation.bootstrap(actor,review.dna.name,review.dna);
 const draft=foundation.saveDraft(actor,property.id,review.spec,0);
 return {property,draft,state:'private_draft'};
}
export function ownerOverview(foundation,actor,propertyId){
 const property=foundation.getHotel(actor,propertyId);
 const draft=foundation.getDraft(actor,propertyId);
 return {property,draftVersion:draft?.version??null,attention:[{title:'Review public hotel information',status:'required'},{title:'Connect reservations',status:'not_connected'},{title:'Publish after verification',status:'not_ready'}],metrics:null};
}
