// Owner-only review for the current staged edition. No publication side effects.
import {compareInventory,compareServices} from './factory-inventory.mjs';
import {auditSEO,searchPage} from './growth.mjs';
import {hotelSchema} from './horizon.mjs';
import {inspectHotelArtifacts} from './growth-observatory.mjs';
import {approvedContacts} from './factory-information.mjs';
import {compatible,sectionLimit} from './site-sections.mjs';
import {stayEntries} from './factory-profile-view.mjs';
import {composeWebsite,openingCopy} from './factory-website.mjs';
import {activationEvidence} from './factory-activation.mjs';
import {readActivation} from './factory-activation-http.mjs';

export function hotelSearchPage(page,dna,origin){
 const {name,city}=dna;
 const title=page.title.trim().toLowerCase()===name.trim().toLowerCase()?name+' · '+city:page.title+' · '+name;
 return searchPage({slug:page.slug,title,body:openingCopy(page,dna)},origin);
}

export function discoveryPreview(v){
 const {hotel,draft,profile,informationOnly}=v.ctx;
 const {name,city,country}=hotel.dna;
 const {ready,grants}=v.assessment;
 if(!ready||!grants.host||!v.release||v.status!=='active'||hotel.id!==draft.propertyId||
    profile?.propertyId!==hotel.id||profile.state!=='active'||draft.version!==v.version)return null;
 const origin='https://'+grants.host;
 const contacts=approvedContacts(profile);
 // Information-only releases use their own one-page renderer. Do not project
 // draft copy, inventory, services, questions or reservation links into it.
 const views=[];
 let pages,findings,answers;
 if(informationOnly){
  if(!contacts)return null;
  pages=[searchPage({slug:'home',title:name+' · '+city,body:[name,city,country,contacts.phone,contacts.email].join(' · ')},origin)];
  findings=[];
 }else{
  findings=auditSEO(draft).findings;
  pages=draft.pages.map(({slug})=>{
   const w=composeWebsite(hotel,draft,profile,new URLSearchParams({version:v.version,page:slug,view:'reviewed'}));
   if(w.status!==200||!w.copyChecked||w.omitted||w.pages.length!==draft.pages.length)throw Error('Unreviewed page');
   views.push(w);
   return hotelSearchPage({...w.current,body:w.body},hotel.dna,origin);
  });
  findings=previewFindings(pages,findings);
  answers=travelerEvidence(views,draft,profile,hotel.dna.locale);
 }
 const phones=profile.contacts.filter(c=>c.key==='phone');
 const number=(informationOnly?contacts.phone:phones.length===1&&answers.some(a=>a.key==='phone'&&a.sources.length)?phones[0].value:'').replace(/[ ()-]/g,'');
 const structuredData=hotelSchema(hotel.dna,origin,{phone:/^\+[1-9]\d{6,14}$/.test(number)?number:undefined});
 const {missing}=inspectHotelArtifacts({structuredData,pages});
 return {pages,findings,structuredData,missing,answers};
}

// Operational evidence is independent of approval to stage a website.
// Only aggregate data is projected into the launch screen.
export function operationalReview(hotel,profile,snapshot,withServices=false){
 const {id,dna}=hotel;
 const {rooms,staffing,pulse,inventory}=snapshot??{};
 if(!id||profile?.state!=='active'||profile.propertyId!==id||snapshot?.propertyId!==id||
    snapshot.currency!==dna.currency||pulse?.scope!=='property'||!Number.isFinite(Date.parse(pulse.asOf))||
    !Array.isArray(inventory)||!rooms||!staffing)return null;
 const {total,ready,occupied,dirty,inspection}=rooms;
 const {housekeeping,maintenance}=staffing;
 if(![total,ready,occupied,dirty,inspection,housekeeping,maintenance,...inventory.map(r=>r.count)]
  .every(n=>Number.isSafeInteger(n)&&n>=0)||total!==ready+occupied+dirty+inspection||
  inventory.reduce((sum,r)=>sum+r.count,0)!==total)return null;
 const groups=compareInventory(profile,inventory,dna.currency);
 const differences=groups.filter(r=>r.issues.length).length;
 const services=withServices?serviceCoverage(compareServices(profile,snapshot.catalogue,dna.locale,dna.currency)):undefined;
 return {...(withServices?{services}:{}),at:Date.parse(pulse.asOf),registered:total,declared:dna.roomCount,inspection,dirty,housekeeping,maintenance,
  compared:groups.length,differences,aligned:total===dna.roomCount&&groups.length>0&&!differences};
}

// No catalogue names, prices or order details in the launch summary.
function serviceCoverage(review){
 if(!review||review.limited)return null;
 const {rows,untranslated,differences}=review;
 const count=issue=>rows.filter(r=>r.issue===issue).length;
 return {groups:rows.length,differences,untranslated,missing:count('Missing at the desk'),
  hidden:count('Hidden at the desk'),ambiguous:count('Ambiguous name'),
  outside:count('No approval in this language'),prices:count('Price differs')+count('Currency differs')};
}

export async function launchReview(v,profiles,call,servicePilot=false,inspectDecision){
 const preview=discoveryPreview(v);
 if(!preview||v.ctx.informationOnly)return {preview};
 try{
  const {hotel,draft,profile}=v.ctx;
  const {brief,record,now,validUntil}=await readActivation(hotel,draft,profile,profiles,call,inspectDecision);
  const evidence=activationEvidence(brief,record,now);
  let operations;
  if(brief.plan.features.includes('operations')){
   const services=servicePilot&&brief.plan.eligible&&brief.plan.features.includes('commerce');
   try{operations=operationalReview(hotel,profile,await call('owner.snapshot',hotel.id,{services}),services)}
   catch{operations=null}
  }
  return {preview,operations,plan:brief.plan.state,checks:[...brief.checks,...evidence.rows].map(([label,ok])=>[label,ok]),
   current:validUntil>now&&evidence.complete&&brief.plan.state==='active'};
 }catch{
  // G23 may be unavailable. Keep the release review readable and unconfirmed.
  return {preview,current:false};
 }
}

// Check the final preview after hotel branding and snippet truncation.
// Duplicate findings belong to every affected page, including the first.
export function previewFindings(pages,structural){
 // Group the final text, not the raw headings from the structural audit.
 const findings=structural.filter(f=>!['duplicate_title','duplicate_description'].includes(f.code));
 const add=(page,code,severity='advisory')=>{
  if(!findings.some(f=>f.page===page&&f.code===code))findings.push({page,code,severity});
 };
 for(const field of ['title','description']){
  const groups=new Map();
  for(const page of pages){
   const key=page[field].normalize('NFKC').toLowerCase().trim().replace(/\s+/gu,' ');
   if(!key){add(page.slug,'missing_'+field,'warning');continue}
   if(field==='title'&&[...page.title].length>60)add(page.slug,'long_title');
   if(!groups.has(key))groups.set(key,[]);
   groups.get(key).push(page.slug);
  }
  for(const group of groups.values())if(group.length>1)
   for(const slug of group)findings.push({page:slug,code:'duplicate_'+field,severity:'warning',
    matches:group.filter(other=>other!==slug)});
 }
 return findings;
}

// Use the same visible, localized profile sections as the release renderer.
// No inference from prose or private source notes. Only return page references.
const questions=[
 ['rooms','Which rooms and reference rates can I compare?','Rooms and rates'],
 ['location','How do I reach the hotel?','Location'],
 ['breakfast','What are the breakfast arrangements?','Breakfast'],
 ['checkout','When should I check out?','Stay policies'],
 ['services','What guest services are offered?','Guest services'],
 ['phone','Can I call the hotel?','Contact details'],
 ['email','Can I email the hotel?','Contact details']
];
// Resolve only a repair destination. Never copy a hidden value, source or
// reviewer into the discovery report. A hidden section wins over a new one.
function placement(key,draft,profile,locale){
 const kind=({phone:'contact',email:'contact',breakfast:'restaurant',checkout:'policies'})[key]??key;
 const entries=kind==='contact'?profile.contacts:kind==='rooms'?profile.rooms:stayEntries(profile,kind,locale);
 const available=['rooms','services'].includes(kind)?entries.length>0:entries.some(r=>r.key===key&&r.value?.trim());
 if(!available)return {action:'approval'};
 const pages=draft.pages.filter(p=>compatible(kind,p.slug));
 const hidden=pages.find(p=>p.sections?.some(s=>s.kind===kind&&s.hidden));
 if(hidden)return {action:'show',slug:hidden.slug,kind};
 const page=pages.find(p=>(p.sections?.length??0)<sectionLimit&&!p.sections?.some(s=>s.kind===kind));
 if(page)return {action:'add',slug:page.slug,kind};
 return pages.length?{action:'space',slug:pages[0].slug}:{action:'page'};
}

export function travelerEvidence(views,draft,profile,locale){
 return questions.map(([key,question,section])=>{
  const sources=[];
  for(const {current,blocks} of views){
   const shown=blocks.find(block=>{
    if(!Array.isArray(block.values))return false;
    if(key==='rooms'||key==='services')return block.kind===key&&block.values.length>0;
    return block.values.some(row=>row.key===key&&typeof row.value==='string'&&row.value.trim());
   });
   if(shown)sources.push({slug:current.slug,kind:shown.kind});
  }
  return {key,question,section,sources,...(!sources.length&&draft?{repair:placement(key,draft,profile,locale)}:{})};
 });
}
