// Local QA only. Fictional artwork and sample profile from #28 at 16b02f0.
// No real owner approvals, deliveries or bearer material in fixtures.
import {mkdir,writeFile,copyFile} from 'node:fs/promises';
import {join} from 'node:path';
import sample from '../../../src/private-collection/preview.json' with {type:'json'};
import {issue} from '../../../src/private-collection/hotels.mjs';
import {prepareReview} from '../../../src/factory-profiles.mjs';

const alts={villa:'Lake villa and sunlit pool',lake:'Lake terrace at sunset',suite:'Suite with arched balcony doors',
 alpine:'Timber terrace overlooking snow-covered peaks',coastal:'Shaded balcony overlooking a coastal bay'};
export async function fixtureProfile(root,property,design,at,{exterior,roomPhotos}={}){
 const slug='qa-'+design,dir=join(root,slug);
 const media=join(dir,'media');
 await mkdir(dir,{mode:0o700});
 await mkdir(media,{mode:0o700});
 const h=structuredClone(sample);
 const {name,city,country,currency,timezone,roomCount}=property.dna;
 const hero=design==='signature'?'villa':design;
 const compact=design==='signature'?'lake':hero;
 const phone={signature:'+1 202 555 0101',alpine:'+1 202 555 0102',coastal:'+1 202 555 0103'}[design];
 Object.assign(h,{name,city,country,currency,timezone,contacts:{email:slug+'@example.org',phone,website:'https://example.org/'+slug}});
 h.brand.design=design;
 h.rooms[0].count=roomCount-2;
 h.rooms[1].count=h.rooms[2].count=1;
 h.rooms.forEach((r,i)=>{r.name=['Terrace suite','Courtyard room','Loft'][i];r.photo=roomPhotos?.[i]??'suite'});
 h.location={en:city+', '+country,ru:{signature:'Тбилиси, Грузия',alpine:'Дилижан, Армения',coastal:'Лиссабон, Португалия'}[design]};
 h.services=h.services.slice(0,1);
 h.services[0].photo=hero;
 h.services[0].price={signature:62,alpine:8500,coastal:34}[design];
 for(const k of Object.keys(h.photos))h.photos[k]=hero;
 h.photos.compact=compact;
 h.photos.interior='suite';
 if(exterior)h.photos.exterior=exterior;
 for(const k of new Set([hero,compact,'suite',h.photos.exterior??hero,...h.rooms.map(r=>r.photo)]))await copyFile(new URL(k+'.webp',import.meta.url),join(media,k+'.webp'));
 if(design==='signature')await copyFile(new URL('lake.640.webp',import.meta.url),join(media,'lake.640.webp'));
 await writeFile(join(dir,'profile.json'),JSON.stringify(h),{mode:0o600});
 const review=await prepareReview(root,slug,property.id);
 const stamp={source:'QA fixture · fictional property',approved:true,approvedAt:at-1000};
 Object.assign(review.inventory,stamp);
 for(const rows of Object.values(review.stay))for(const row of Object.values(rows))Object.assign(row,stamp);
 for(const row of Object.values(review.contacts))Object.assign(row,stamp);
 for(const [name,r] of Object.entries(review.media))Object.assign(r,stamp,{
  alt:alts[name],origin:'original-generated',rights:'W15 fictional editorial study · local QA only'});
 if(design==='signature')review.media.lake.variants[640].approved=true;
 const save=()=>writeFile(join(dir,'studio-review.json'),JSON.stringify(review),{mode:0o600});
 await save();
 await issue(dir,60000,at);
 return {slug,dir,review,save,binding:{propertyId:property.id,slug}};
}
