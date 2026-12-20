// Synthetic, isolated tests only. Never install these records for a real hotel.
import {prepareQualityReview} from '../../../src/factory-quality-review.mjs';
import {prepareWebsiteReview} from '../../../src/factory-profiles.mjs';

export function reviewPages(hotel,draft,at){
 const record=prepareWebsiteReview(hotel,draft);
 for(const row of Object.values(record.pages))Object.assign(row,{approved:true,approvedAt:at,source:'Fixture copy'});
 return record;
}
export function reviewSession(hotel,draft,profile,at){
 const record=prepareQualityReview(hotel,draft,profile);
 for(const row of Object.values(record.checks))Object.assign(row,{result:'pass',checkedAt:at,evidence:'PRIVATE TEST CHECK'});
 Object.assign(record.checks.timing,{result:'measured',prepared:true,startedAt:at-800000,finishedAt:at});
 return record;
}
export function releaseFixture(template,at){
 const record=structuredClone(template);
 record.host='juniper.example.org';
 for(const [key,row] of Object.entries(record.grants)){
  Object.assign(row,{approved:true,approvedAt:at,evidence:'PRIVATE TEST '+key,host:record.host});
 }
 return record;
}
export function reviewedSite(site){
 const copy=structuredClone(site);
 copy.pages=copy.pages.map(({slug,title,layout})=>({slug,title,layout,body:{
  home:'At the edge of the old town, the courtyard opens onto a shaded terrace. Breakfast is served beside the garden.',
  rooms:'Choose a courtyard room for a quiet morning or a terrace suite overlooking the hills above the city.',
  contact:'Our reception team can help plan the journey from the station and arrange access to the courtyard.'}[slug]}));
 return copy;
}
