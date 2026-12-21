import {words} from './factory-property-language.mjs';
import {createHotelDNA} from './foundation.mjs';
import {conceptFor} from './acquisition.mjs';
// Only author copy crosses this boundary. Page identity, layout and order
// belong to the existing editor, and a new site never inherits approvals.
export const startPages=Object.freeze(['home','rooms','gallery','services','location','contact']);
function applyCopy(spec,copy,locale){
 if(!copy||typeof copy!=='object'||Array.isArray(copy)||Object.keys(copy).some(key=>!startPages.includes(key)))
  throw Error('Invalid site copy');
 const original=new Map(spec.pages.map(row=>[row.slug,row]));
 const pages=[];
 for(const slug of startPages){
  const value=Object.hasOwn(copy,slug)?copy[slug]:'';
  if(typeof value!=='string'||value.length>450||/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(value)||/<\/?[a-z][^>]*>/i.test(value))
   throw Error('Use plain text of up to 450 characters per page');
  const body=value.trim().replace(/\r\n?/g,'\n');
  const base=original.get(slug);
  if(!body&&!base)continue;
  pages.push({slug,title:slug==='home'?base.title:words[locale][slug],body:body||base.body,
   layout:slug==='gallery'?'gallery':'editorial'});
 }
 spec.pages=pages;
}
export function reviewOnboarding(input){
 const dna=createHotelDNA(input.dna);const spec=conceptFor(dna,input.collection);
 if(input.siteCopy!==undefined)applyCopy(spec,input.siteCopy,dna.locale);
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
