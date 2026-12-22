import {pairedOpening} from './design-library.mjs';
// Private website projection. All inputs except the route come from the authorized
// studio read. No writes, guest credentials, external media or booking actions.
import {normalizeSiteSpec} from './site-spec.mjs';
import {sectionTypes} from './site-sections.mjs';
import {onboardingCopy,onboardingHome} from './acquisition.mjs';
import {openingRole,slotPhoto,stayEntries} from './factory-profile-view.mjs';
import {heroLayout} from './theme-manifest.mjs';
import {selectedCollection} from './private-world.mjs';

export function websiteURL(base,page,version,{collection,reviewed=false}={}){
 const query=new URLSearchParams({page,version:String(version)});
 if(collection)query.set('collection',collection);
 if(reviewed)query.set('view','reviewed');
 return base+'/website?'+query;
}
function source(profile,kind,locale){
 if(!profile)return null;
 if(kind==='story')return profile.content?.['story.'+locale]?.value;
 if(kind==='rooms')return profile.rooms.map((r,i)=>({
  ...r,description:profile.content?.['roomcopy.'+i+'.'+locale]?.value
 }));
 if(kind==='contact')return profile.contacts.map(({key,value})=>({key,value}));
 return stayEntries(profile,kind,locale).map(({key,title,value,price})=>({key,title,value,price}));
}

function covers(page,profile){
 const first=openingRole(page.slug),slots=[],seen=new Set();
 // Save the feature photograph for its own section when composing a diptych.
 for(const r of page.sections??[]){
  if(r.hidden||r.kind!=='feature')continue;
  const feature=slotPhoto(profile,r.subject);
  if(feature)seen.add(feature.duplicateOf??feature.name);
 }
 for(const key of new Set(pairedOpening(page.layout)?[first,'interior','exterior','hero']:[first])){
  const photo=slotPhoto(profile,key);
  if(!photo||key!==first&&seen.has(photo.duplicateOf??photo.name))continue;
  seen.add(photo.duplicateOf??photo.name);
  slots.push(key);
  if(slots.length===2)break;
 }
 return slots;
}
function composeBlocks(page,profile,pages,locale){
 const rows=page.sections??[],blocks=[];
 let omitted=0;
 // A hidden placement still disables the legacy automatic detail on that page.
 if(!rows.some(r=>r.kind===page.slug)){
  let values=source(profile,page.slug,locale);
  if(values&&page.slug==='faq'&&rows.some(r=>r.kind==='policies'))values=values.filter(r=>r.key!=='checkout');
  if(values?.length)blocks.push({kind:page.slug,values});
 }
 for(const r of rows){
  if(r.hidden)continue;
  const {kind,title,body}=r;
  if(sectionTypes[kind].profile){
   const values=source(profile,kind,locale);
   if(values?.length)blocks.push({kind,title,values});
   else omitted++;
  }else if(kind==='feature'){
   if(slotPhoto(profile,r.subject))blocks.push({kind,title,body,subject:r.subject});
   else omitted++;
  }else if(kind==='link'){
   const target=pages.find(p=>p.slug===r.target);
   if(target)blocks.push({kind,title,body,target});
   else omitted++;
  }else blocks.push({kind,title,body});
 }
 return {blocks,omitted};
}

export function openingCopy(page,dna){
 return page.body===onboardingCopy[page.slug]||page.slug==='home'&&page.body===onboardingHome(dna)?'':page.body;
}

export function composeWebsite(hotel,draft,approved,params){
 const id=hotel.id;
 if(id!==draft.propertyId||!Number.isSafeInteger(draft.version)||draft.version<1||
    approved?.state==='active'&&approved.propertyId!==id)throw Error('Property mismatch');
 if([...params.keys()].some(k=>!['page','version','collection','view'].includes(k)||params.getAll(k).length!==1)||
   params.has('view')&&params.get('view')!=='reviewed'||params.has('collection')&&!selectedCollection(params.get('collection')))
  return {status:400,message:'Choose a valid website view.'};
 if(params.get('version')!==String(draft.version))return {status:409,message:'Reopen the current saved website.'};
 const spec=normalizeSiteSpec(draft),profile=approved?.state==='active'?approved:null;
 const reviewed=params.has('view'),granted=new Set(profile?.reviewedPages??[]);
 const selected=spec.pages.filter(p=>!reviewed||granted.has(p.slug));
 const page=selected.find(p=>p.slug===params.get('page'));
 if(!page)return {status:404,message:'This page is unavailable in the selected view.'};
 const collection=params.get('collection')??spec.collection;
 const trial=collection!==spec.collection;
 const base='/studio/project/'+id;
 const url=(slug,mode=reviewed)=>websiteURL(base,slug,draft.version,{collection:trial?collection:null,reviewed:mode});
 const pages=selected.map(({slug,title})=>({slug,title,href:url(slug)}));
 const current=pages.find(p=>p.slug===page.slug);
 const {name,city,country,locale,currency}=hotel.dna;
 const layout=heroLayout(collection,page.layout);
 const photos=covers({...page,layout},profile);
 const {blocks,omitted}=composeBlocks(page,profile,pages,locale);
 // A compact cover is an alternative crop, never a second gallery subject.
 // Pair an adjacent feature with the opening and keep its text in reading order.
 const lead=blocks[0];
 if(pairedOpening(layout)&&photos.length===1&&lead?.kind==='feature'){
  const first=slotPhoto(profile,photos[0]),detail=slotPhoto(profile,lead.subject);
  if((first.duplicateOf??first.name)!==(detail.duplicateOf??detail.name)){
   photos.push(lead.subject);
   lead.inCover=true;
  }
 }
 const body=openingCopy(page,hotel.dna);
 const contact=selected.find(row=>row.slug==='contact');
 const inquiry=spec.edition==='journal'&&!!contact&&!!profile?.contacts?.some(c=>['phone','email'].includes(c.key))
  &&!contact.sections?.some(row=>row.kind==='contact'&&row.hidden);
 const alternate=reviewed||granted.has(page.slug)?page:spec.pages.find(p=>granted.has(p.slug));
 return {status:200,base,version:draft.version,name,city,country,locale,currency,collection,trial,layout,
  navigation:spec.navigation,edition:spec.edition,inquiry,pages,current,photos,body,blocks,omitted,reviewed,copyChecked:granted.has(page.slug),
  switchView:alternate?url(alternate.slug,!reviewed):null};
}
