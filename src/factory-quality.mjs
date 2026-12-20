import {inspectSite,normalizeSiteSpec} from './site-spec.mjs';
import {pageCatalog} from './design-engine.mjs';
import {buildGrowthPassport} from './growth-passport.mjs';
import {composeWebsite,websiteURL} from './factory-website.mjs';
import {guestGuide,guestURL} from './factory-guest.mjs';
import {supportedLocales} from './locale.mjs';
import {slotPhoto} from './factory-profile-view.mjs';
import {manualChecks,qualityObservations} from './factory-quality-review.mjs';

export const qualityViews={overview:'Overview',pages:'Pages',profile:'Hotel data',evidence:'Operator review'};
export const qualityURL=(base,version,view='overview',filter='all')=>{
 const query=new URLSearchParams({version,view});
 if(filter!=='all')query.set('filter',filter);
 return base+'/quality?'+query;
};
export function qualitySelection(params,version){
 const view=params.get('view')??'overview',filter=params.get('filter')??'all';
 if(!Object.hasOwn(qualityViews,view)||!['all','blocker','review','note'].includes(filter)||
  view!=='overview'&&params.has('filter')||
  [...params.keys()].some(k=>!['view','version','filter'].includes(k)||params.getAll(k).length!==1))
  return {status:400,message:'Check the quality view and filter.'};
 if(params.get('version')!==String(version))return {status:409,message:'Reopen the current quality review.'};
 return {status:200,view,filter};
}
export const structuralRemedies={
 missing_page:'Add this essential page.',
 unverified_content:'Replace draft text with owner-approved details.',
 duplicate_title:'Give this page a distinct heading.',
 short_content:'Check whether the brief text answers guest questions.',
 long_title:'Consider a shorter heading for search results.'
};
const rank={blocker:0,review:1,note:2};
const severity={blocker:'blocker',warning:'review',advisory:'note'};

export function qualityReport(hotel,draft,profile,observations=qualityObservations(null)){
 const {id,dna}=hotel,version=draft.version,base='/studio/project/'+id;
 const active=profile?.state==='active'?profile:null;
 if(!id||draft.propertyId!==id||active&&active.propertyId!==id||!Number.isSafeInteger(version)||version<1)
  throw Error('Invalid quality scope');
 const spec=normalizeSiteSpec(draft);
 const {audit}=buildGrowthPassport({spec});
 const issues=new Map();
 function add(area,key,level,title,detail,action,href){
  const code=area+'/'+key,prior=issues.get(code);
  if(!prior||rank[level]<rank[prior.level])issues.set(code,{area,key,level,title,detail,action,href});
 }
 const lookup=new Map(spec.pages.map(p=>[p.slug,p]));
 for(const finding of [...inspectSite(spec).findings,...audit.findings]){
  const missing=finding.code.startsWith('missing_');
  const key=missing?'missing_page':finding.code;
  const slug=finding.page??finding.code.slice('missing_'.length);
  const page=lookup.get(slug);
  const title=page?.title??pageCatalog.find(p=>p.slug===slug)?.title??slug;
  const full=!page&&spec.pages.length>=30;
  add('pages',slug+'/'+key,severity[finding.severity],title,
   full?'The 30-page limit prevents adding this required page. Review the page list.':structuralRemedies[key],
   page?'Edit page':full?'Review draft':'Add page',full?base+'#review':base+'?'+(page?'page':'new')+'='+slug+'#page-editor');
 }
 const pages=spec.pages.map(page=>{
  const {slug,title}=page;
  const compose=reviewed=>composeWebsite(hotel,draft,active,new URLSearchParams({page:slug,version,...(reviewed?{view:'reviewed'}:{})}));
  const site=compose(false),checked=site.copyChecked;
  const preview=websiteURL(base,slug,version),proof=base+'?page='+slug+'&proof='+version;
  const reviewed=checked?websiteURL(base,slug,version,{reviewed:true}):null;
  const sections=base+'/sections?page='+slug;
  const hidden=(page.sections??[]).filter(r=>r.hidden).length;
  const missingLinks=checked&&site.blocks.some(b=>b.kind==='link')?compose(true).omitted-site.omitted:0;
  if(site.omitted)add('pages',slug+'/omitted','blocker',title,(site.omitted===1?'One visible section lacks':site.omitted+' visible sections lack')+' a permitted source. Restore the source or edit the placement.','Review sections',sections);
  if(missingLinks)add('pages',slug+'/links','review',title,(missingLinks===1?'One link disappears':missingLinks+' links disappear')+' in reviewed mode. Check the pending destinations.','Check links',reviewed);
  if(!checked)add('pages',slug+'/copy','review',title,'The saved page has no current private copy review.','Inspect proof',proof);
  return {slug,title,checked,preview,reviewed,proof,sections,hidden,omitted:site.omitted,missingLinks,
   layout:site.layout,covers:site.photos.length};
 });
 const profileURL=profile?base+'/profile':base+'#review';
 const checkData=(key,level,title,detail)=>add('profile',key,level,title,detail,profile?'Inspect profile':'Review draft',profileURL);
 const rooms=active?.inventory?active.rooms.reduce((total,r)=>total+r.count,0):null;
 const contacts=active?.contacts.length??0,photos=active?.photos??[];
 const unique=new Set(photos.map(p=>p.duplicateOf??p.name)).size;
 if(!active)checkData('access','review','Hotel profile',profile?'Private access or matching evidence is unavailable. Recheck the invitation and profile binding.':'No private profile is linked to this project.');
 else{
  if(rooms===null)checkData('inventory','review','Room inventory','No room categories are approved for this preview.');
  else if(rooms!==dna.roomCount)checkData('capacity','blocker','Room inventory',rooms+' approved rooms differ from the declared '+dna.roomCount+'.');
  if(!contacts)checkData('contact','review','Hotel contact','No approved contact method is available.');
  if(!slotPhoto(active,'hero'))checkData('cover','review','Opening photograph','Check the photograph, file access and current usage rights. The opening uses text when unavailable.');
  if(photos.length<active.required)checkData('media','note','Photo coverage',photos.length+' of '+active.required+' referenced files are available. Check missing files and permissions.');
  if(unique<photos.length)checkData('repeat','note','Repeated photography','Distinct approved files share identical image content. Review the sequence.');
 }
 const languages=[...new Set([dna.locale,...(active?.languages??[])])].map(lang=>{
  if(!supportedLocales.includes(lang))throw Error('Invalid hotel language');
  const guide=guestGuide(hotel,draft,active,new URLSearchParams({lang,version}));
  const missing=['location','policy','checkout','breakfast'].filter(k=>!guide.facts[k]);
  const url=guestURL(base,version,lang);
  if(active&&missing.length)add('profile','guide/'+lang,'review','Guest guide · '+lang.toUpperCase(),
   'Check missing information for this language. '+missing.join(', ')+'.','Open guide',url);
  return {lang,missing,services:guide.services.length,url};
 });
 for(const [key,label] of Object.entries(manualChecks)){
  const result=observations.results[key]?.result;
  if(result==='issue'||result==='over')add('evidence',key,'review',label,result==='over'?
   'The recorded session reached or exceeded 15 minutes.':'An operator reported an issue. Check the retained evidence.',
   'View record',qualityURL(base,version,'evidence')+'#check-'+key);
 }
 if(observations.status==='invalid')add('evidence','invalid','review','Operator record',
  'The evidence cannot be applied to the current draft. Check its scope, dates and references.','Review evidence',qualityURL(base,version,'evidence'));
 const findings=[...issues.values()].sort((a,b)=>rank[a.level]-rank[b.level]);
 const totals={all:findings.length,blocker:0,review:0,note:0};
 for(const f of findings)totals[f.level]++;
 return {base,version,collection:spec.collection,name:dna.name,city:dna.city,declared:dna.roomCount,
  findings,totals,pages,reviewed:pages.filter(p=>p.checked).length,profileURL,active:!!active,rooms,contacts,
  photoCount:photos.length,unique,languages,observations,publicationAuthorized:false};
}
