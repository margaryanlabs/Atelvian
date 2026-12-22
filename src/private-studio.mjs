import {proposalInspector} from './presentation-handoff.mjs';
import {startPages} from './onboarding.mjs';
import {foundation,designSheet} from './editorial.mjs';
// Keep G21 website.css byte-stable. Append the studio controls only to the
// authenticated workspaces, never to a reviewed property document.
const studioSkin='\n'+foundation+'\n'+await designSheet('atelier');
import {settingsRequest,settingsCSS} from './module-settings.mjs';
import {renderCommand} from './founder-command.mjs';
import {informationCSS} from './factory-information.mjs';
import {inboxRequest,inboxCSS} from './founder-inbox-view.mjs';
import {finishTiming,timingPanel} from './factory-timing.mjs';
import {accessRequest} from './hotel-access-http.mjs';
import {libraryPath,libraryCSS,journalPath,journalCSS,roomPath,roomCSS} from './design-library-view.mjs';
import {layoutNames,originalLayouts,pairedOpening} from './design-library.mjs';
import {cinemaCSS,cinemaPlayer} from './cinematic-view.mjs';
import {architectRequest} from './architect-http.mjs';
import {architectCSS} from './architect-view.mjs';
import {activationRequest,ownerOnboarding} from './factory-activation-http.mjs';
import {activationCSS} from './factory-activation-view.mjs';
import {historyRequest} from './factory-history.mjs';
import {historyCSS} from './factory-history-view.mjs';
import {publishingRequest} from './factory-publishing-http.mjs';
import {hotelSearchPage,previewFindings} from './factory-launch.mjs';
import {auditSEO} from './growth.mjs';
import {repairs,publishingCSS} from './factory-publishing-view.mjs';
import {publishingURL} from './factory-release.mjs';
import {qualityReport,qualitySelection,qualityURL,structuralRemedies as remedies} from './factory-quality.mjs';
import {qualityCSS,renderQuality} from './factory-quality-view.mjs';
import {prepareQualityReview,qualityObservations} from './factory-quality-review.mjs';
import {proposalURL,proposalBrief,proposalSelection} from './factory-proposal.mjs';
import {proposalCSS,renderProposal} from './factory-proposal-view.mjs';
import {compareShifts} from './factory-scenarios.mjs';
import {revenueBrief,revenueSelection,revenueEstimate,revenueURL} from './factory-revenue.mjs';
import {revenueCSS,renderRevenue} from './factory-revenue-view.mjs';
import {growthSelection,growthURL,growthCSS,renderGrowth} from './factory-growth-view.mjs';
import {staffURL,staffQueue} from './factory-staff.mjs';
import {renderStaff,staffCSS} from './factory-staff-view.mjs';
import {ownerBrief,ownerURL} from './factory-owner.mjs';
import {ownerCSS,renderOwnerBrief} from './factory-owner-view.mjs';
import {guestURL,guestGuide} from './factory-guest.mjs';
import {guestCSS,renderGuestGuide} from './factory-guest-view.mjs';
import {composeWebsite,websiteURL} from './factory-website.mjs';
import {copyReviewPanel,renderWebsite,websiteCSS} from './factory-website-view.mjs';
import {sectionRequest,sectionStream} from './factory-sections.mjs';
import {versionRequest} from './factory-versions.mjs';
import {intakeRequest} from './factory-intake-http.mjs';
import {onboardingCopy} from './acquisition.mjs';
import {profilePhotos,profileDetails,renderFactoryProfile} from './factory-profile-view.mjs';
import {ownerDraftReport,planningRate} from './private-growth-report.mjs';
import {pageCatalog} from './design-engine.mjs';
import {buildGrowthPassport} from './growth-passport.mjs';
import {collections} from './collections.mjs';
import {selectedCollection,collectionFromQuery} from './private-world.mjs';
import {royalePhoto,editorialPagePhoto,editorialCollectionBoard} from './collections-royale.mjs';
import {applyPageEdit,normalizeSiteSpec} from './site-spec.mjs';
const e=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const isId=x=>typeof x==='string'&&uuid.test(x);
const hidden=(n,v)=>'<input type="hidden" name="'+e(n)+'" value="'+e(v)+'">';
const arrow='<span class="factory-arrow" aria-hidden="true"></span>';
const link=(u,t)=>'<a class="ga-link" href="'+e(u)+'">'+e(t)+' '+arrow+'</a>';
const submit=t=>'<button class="ga-button" type="submit">'+e(t)+' '+arrow+'</button>';
const shell=(title,body)=>'<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>'+e(title)+' · ATELVIAN</title><link rel="stylesheet" href="/styles.css"></head><body class="grand-arrival activation-workspace"><header class="activation-header"><a class="ga-wordmark" href="/studio">ATELVIAN<span>PRIVATE HOTEL STUDIO</span></a>'+link('/studio','Your hotels')+'</header><main><section class="activation-shell">'+body+'</section></main><footer>ATELVIAN · Private workspace · Publication is not enabled.</footer></body></html>';
export function activationClosed(){return shell('Private studio','<p class="ga-kicker">YOUR DIGITAL HOTEL</p><h1>Your private workspace.</h1><p>Verified account access is required. Account connection is not enabled in this environment.</p>'+link('/welcome','Explore a concept'))}
const options=(xs,value)=>xs.map(([v,n])=>'<option value="'+e(v)+'"'+(v===value?' selected':'')+'>'+e(n)+'</option>').join('');
const input=(n,t,max)=>'<label>'+e(t)+'<input name="'+e(n)+'" required maxlength="'+max+'"></label>';
function firstWebsite(){
 const hints={home:'Introduce the hotel and its setting.',rooms:'Describe your rooms and who they suit.',
  gallery:'Introduce the photographs. Only approved images will appear.',services:'Describe services offered at the hotel.',
  location:'Give directions and local landmarks.',contact:'Explain how guests can reach the hotel.'};
 return `<details class="first-website"><summary>Build the website now</summary>
 <p>Write in the selected hotel language. Home, rooms and contact are always included. Writing a gallery, services or location introduction adds that page. You can edit every page later.</p>
 <div>${startPages.map(slug=>`<label>${pageCatalog.find(p=>p.slug===slug).title}
 <textarea name="copy-${slug}" maxlength="450" rows="4" placeholder="${hints[slug]}"></textarea></label>`).join('')}</div>
 <p>Adding text opens your private website after creation. Images, contact details and rates still require review.</p></details>`;
}
export function renderProjects(rows,csrf,requestKey,collection=null,access=false,timing=false,inbox=false,settings=false,platform=false){
 const direction=selectedCollection(collection)??'signature';
 const timer=timing===true?'<details class="activation-card"><summary>Time a prepared session</summary><p>Begin before entering hotel details. Time continues until the preview is ready for independent review.</p><form method="post" action="/studio/begin" class="activation-form">'+hidden('csrf',csrf)+hidden('collection',direction)+'<label class="activation-confirm"><input type="checkbox" name="prepared" value="yes" required> The facts and assets are ready.</label>'+submit('Start timed project')+'</form></details>':
  timing?.startedAt?'<p class="identity-selection">Timing started '+e(new Date(timing.startedAt).toISOString())+'. Create this project here, then finish in Quality review → Operator review.</p>':'';
 const cards=rows.map(p=>{
  const base='/studio/project/'+p.id;
  const preparing=timing===true&&Number.isSafeInteger(p.preparingVersion)&&p.preparingVersion>0;
  return '<article class="activation-card"><p class="ga-index">'+(preparing?'PREPARATION IN PROGRESS':'PRIVATE HOTEL')+'</p><h2>'+e(p.name)+'</h2><p>'+e(p.city)+' · '+e(p.roomCount)+' rooms</p>'+
   (preparing?link(qualityURL(base,p.preparingVersion,'evidence')+'#preparation','Resume preparation'):'')+
   '<div class="studio-actions">'+link(base,'Open studio')+link(base+'#page-editor','Editor')+link(base+'#spaces','Site & workspaces')+link(base+'#review','Review draft')+'</div>'+(settings?link(base+'/modules','Plan and modules'):'')+'</article>';
 }).join('');
 return shell('Your hotels','<p class="ga-kicker">WELCOME TO YOUR WORKSPACE</p><h1>Your hotels.</h1><nav class="studio-rail" aria-label="Studio shortcuts"><a href="#create">Create a hotel</a><a href="#portfolio">Portfolio · '+rows.length+'</a>'+(platform?link('/studio/platform','Platform settings'):'')+(inbox?link('/studio/command','Founder Command')+link('/studio/inbox','Presentation inbox'):'')+(access?link('/studio/join','Join a hotel')+link('/team','Team workspace'):'')+'</nav><div class="activation-projects" id="portfolio">'+(cards||(timing?.startedAt?'':'<p>Your first private hotel concept starts here.</p>'))+'</div>'+timer+'<section class="activation-card" id="create"><p class="ga-kicker">GENESIS · NEW CONCEPT</p><h2>Create your digital hotel.</h2><p>Create a private draft. This does not publish a website or start a paid subscription.</p><div class="identity-selection">'+(collection?'Your selected direction: '+e(collections.find(c=>c.id===direction).name):'Choose your creative direction below.')+'</div><form method="post" action="/studio/create" class="activation-form">'+hidden('csrf',csrf)+hidden('requestKey',requestKey)+input('name','Hotel name',160)+input('city','City',160)+input('country','Country code (e.g. GE)',2)+input('currency','Currency code (e.g. GEL)',3)+input('timezone','Time zone (e.g. Asia/Tbilisi)',160)+'<label>Rooms<input type="number" name="roomCount" min="1" max="10000" required></label><label>Language<select name="locale">'+options([['en','English'],['ru','Русский'],['ka','ქართული'],['hy','Հայերեն']],'en')+'</select></label><label>Creative direction<select name="collection">'+options(collections.map(c=>[c.id,c.name]),direction)+'</select></label>'+firstWebsite()+'<label class="activation-confirm"><input type="checkbox" name="confirm" value="yes" required> Create a private project for this property.</label>'+submit('Create private hotel')+'</form></section>');
}
const layouts=[['editorial','Editorial'],['immersive','Immersive'],['gallery','Gallery']];
const pageURL=(base,slug)=>base+'?page='+encodeURIComponent(slug);
function review(spec,base,canAdd,version){
 const {audit,checks}=buildGrowthPassport({spec});
 const groups=new Map();
 for(const finding of audit.findings){
  if(!groups.has(finding.page))groups.set(finding.page,[]);
  groups.get(finding.page).push(finding);
 }
 const rows=Array.from(groups,([slug,issues])=>{
  const page=spec.pages.find(p=>p.slug===slug);
  const label=e(page?.title??pageCatalog.find(p=>p.slug===slug)?.title??slug);
  const href=page?pageURL(base,slug)+'#page-editor':canAdd?base+'?new='+encodeURIComponent(slug)+'#page-editor':null;
  return '<li>'+(href?'<a href="'+e(href)+'">'+label+' '+arrow+'</a>':label)+
   '<div>'+issues.map(f=>'<p><strong>'+e(f.severity)+'</strong> '+e(remedies[f.code]??f.code)+'</p>').join('')+'</div></li>';
 }).join('');
 return '<section class="factory-review" id="review"><p class="ga-kicker">SAVED PAGES · STRUCTURAL CHECK</p><h2>Before going live.</h2>'+
  '<p>Automated checks cannot confirm accuracy, image rights or search visibility. Verify ownership, hotel facts, booking settings, domain and approved publication. Your draft is not publicly accessible.</p>'+
  '<div class="factory-links">'+link(qualityURL(base,version),'Quality review')+link(base+'/report','Open owner report')+'</div>'+
  (rows?'<ul>'+rows+'</ul>':'<p>No structural issues detected. Owner review is still required.</p>')+
  '<details><summary>Publication requirements</summary><dl>'+checks.map(c=>'<div><dt>'+e(c.title)+'</dt><dd>'+e(c.detail)+'</dd></div>').join('')+'</dl></details></section>';
}
function pagePreview(spec,page,trial=false,profile=null,currency=null){
 const key=editorialPagePhoto(spec.collection,page.slug);
 const extra=pairedOpening(page.layout)?editorialCollectionBoard(spec.collection).find(item=>item.key!==key):null;
 const photo=profile?profilePhotos(profile,page):royalePhoto(key,{eager:true,describe:true})+(extra?royalePhoto(extra.key,{describe:true}):'');
 // A placed profile section owns this source, even when explicitly hidden.
 const placed=page.sections?.some(r=>r.kind===page.slug);
 const details=placed?'':profileDetails(profile,page.slug,currency);
 // Keep author copy intact. Only suppress the onboarding placeholder in the rendered proof.
 const placeholder=(placed||details)&&onboardingCopy[page.slug];
 const copy=placeholder===page.body?'':'<p>'+e(page.body)+'</p>';
 return '<article class="activation-preview '+e(spec.collection)+'" data-composition="'+e(page.layout)+'">'+
  '<div class="factory-photos">'+photo+'</div><div class="factory-caption"><p class="ga-index">'+
  e(collections.find(c=>c.id===spec.collection).name)+(trial?' · TEMPORARY PREVIEW':' · SAVED PREVIEW')+'</p><h2>'+e(page.title)+'</h2>'+copy+details+'</div></article>';
}
function proofURL(base,slug,version,collection){
 return pageURL(base,slug)+'&proof='+version+(collection?'&collection='+encodeURIComponent(collection):'');
}
function renderProof(hotel,draft,params,profile){
 const spec=normalizeSiteSpec(draft),base='/studio/project/'+hotel.id;
 const page=spec.pages.find(p=>p.slug===params.get('page'));
 const back=link(pageURL(base,page?.slug??spec.pages[0].slug),'Return to editor');
 if(!page||params.getAll('proof').length!==1||params.get('proof')!==String(draft.version)){
  return shell('Preview unavailable','<h1>Reopen the saved draft.</h1><p>The selected page or version is no longer current.</p>'+back);
 }
 const collection=collectionFromQuery(params)??spec.collection;
 const design=collections.find(c=>c.id===collection);
 const trial=collection!==spec.collection;
 const url=slug=>proofURL(base,slug,draft.version,trial?collection:null);
 const nav=spec.pages.map((x,i)=>'<a href="'+e(url(x.slug))+'"'+(x===page?' aria-current="page"':'')+'><span>'+String(i+1).padStart(2,'0')+'</span>'+e(x.title)+'</a>').join('');
 const choices=collections.map(c=>[c.id,c.name+(c.id===spec.collection?' · saved':'')]);
 const website=link(websiteURL(base,page.slug,draft.version,{collection:trial?collection:null}),'Open hotel website');
 const controls='<div class="factory-proof-controls">'+back+website+'<details><summary>'+e(design.name)+' · Change look</summary><form method="get" action="'+e(base)+'">'+hidden('page',page.slug)+hidden('proof',draft.version)+
  '<label>Try a direction<select name="collection">'+options(choices,collection)+'</select></label>'+submit('Preview')+'</form>'+
  (trial?link(proofURL(base,page.slug,draft.version),'Restore saved look'):'')+'</details></div>';
 return shell(page.title,'<section class="factory-showing"><p class="ga-kicker">PRIVATE PREVIEW · VERSION '+e(draft.version)+' · '+(trial?'TEMPORARY DESIGN':'SAVED DESIGN')+'</p>'+
  '<h1>'+e(hotel.dna.name)+'</h1>'+controls+'<nav class="activation-pages" aria-label="Saved pages">'+nav+'</nav>'+
  '<div class="factory-proof"><p class="factory-disclosure">'+(profile?'Private profile · ':'Illustrative photography · ')+e(design.name)+'</p>'+pagePreview({...spec,collection},page,trial,profile,hotel.dna.currency)+
  sectionStream({page,spec:{...spec,collection},profile,dna:hotel.dna,url})+'</div>'+
  '<p><strong>'+e(design.name)+'</strong> · '+e(design.description)+'</p><p>'+(profile?'Private review only. ':'Editorial images are illustrative. ')+'Trying a direction leaves your private draft unchanged.</p>'+copyReviewPanel(hotel,draft,profile)+'</section>');
}
const searchButton='<button class="ga-button" name="operation" value="search">Preview search text</button>';
// Reuse the candidate's branded heading and opening copy, without issuing a
// canonical URL, changing approvals or loading protected profile fields.
function searchTrial(hotel,current,edit,slug,csrf){
 const {dna,id}=hotel;
 const base='/studio/project/'+id;
 const page=edit.spec.pages.find(p=>p.slug===slug);
 const render=(spec,title)=>{
  const pages=spec.pages.map(p=>hotelSearchPage(p,dna,''));
  const target=pages.find(p=>p.slug===slug);
  const issues=previewFindings(pages,auditSEO(spec).findings).filter(f=>f.page===slug);
  return `<article class="snippet"><p class="ga-kicker">${e(title)}</p>
   <h2>${e(target.title)}</h2><p>${e(target.description||'Description needed')}</p>
   <p>${[...target.title].length} title characters · ${[...target.description].length} excerpt characters</p>
   ${issues.length?`<ul>${issues.map(i=>`<li>${e(repairs[i.code]??i.code)}
    ${i.matches?.map(other=>`<a href="${e(proofURL(base,other,edit.version))}" target="_blank" rel="noopener">Compare saved page · /${e(other)} (new tab)</a>`).join('')??''}</li>`).join('')}</ul>`:'<p>No flags in this page check.</p>'}</article>`;
 };
 return shell('Search preview',`<div class="factory-heading"><div><p class="ga-kicker">AURORA · Private draft V${edit.version}</p>
  <h1>Search preview</h1><p>${e(dna.name)} · ${e(slug)} · Unsaved changes</p></div>
  ${link(pageURL(base,slug)+'#page-editor','Discard changes')}</div>
  <p>This compares proposed search text with the saved page. Search engines choose their own excerpts.</p>
  <div class="search-pair">${render(current,'Saved')}${render(edit.spec,'Proposed')}</div>
  <section class="activation-card" id="page-editor"><h2>Refine this page</h2>
  <p>Saving updates the private draft. Review the new version and renew approvals before staging.</p>
  <form method="post" class="activation-form" action="${e(base+'/save')}">
  ${hidden('csrf',csrf)}${hidden('version',edit.version)}${hidden('page',slug)}${hidden('layout',page.layout)}
  <label>Heading<input name="title" maxlength="160" required value="${e(page.title)}"></label>
  <label>Page content<textarea name="body" required maxlength="5000" rows="6">${e(page.body)}</textarea></label>
  ${searchButton}${submit('Save private draft')}</form></section>`);
}

export function renderProject(hotel,draft,csrf,slug='home',newSlug=null,profile=null,canPrepare=false,canReview=false,canOpenOwner=false,access=false,searchEnabled=true,preparing=false){
 const spec=normalizeSiteSpec(draft),page=spec.pages.find(p=>p.slug===slug)??spec.pages[0];
 const index=spec.pages.indexOf(page),dna=hotel.dna,base='/studio/project/'+hotel.id;
 const available=spec.pages.length>=30?[]:pageCatalog.filter(x=>!spec.pages.some(y=>y.slug===x.slug));
 const adding=available.some(p=>p.slug===newSlug);
 const tabs=spec.pages.map((x,i)=>'<a href="'+e(pageURL(base,x.slug))+'"'+(!adding&&x===page?' aria-current="page"':'')+'><span>'+String(i+1).padStart(2,'0')+'</span>'+e(x.title)+'</a>').join('');
 const add=available.length?'<a class="factory-add" href="'+e(base+'?new='+available[0].slug)+'#page-editor"'+(adding?' aria-current="page"':'')+'>+ Add page</a>':'';
 const facts=[['Language',dna.locale],['Currency',dna.currency],['Time zone',dna.timezone]];
 const heading='<div class="factory-heading"><div><p class="ga-kicker">PRIVATE DRAFT · VERSION '+e(draft.version)+'</p><h1>'+e(dna.name)+'</h1><p>'+e([dna.city,dna.country].filter(Boolean).join(', '))+' · '+e(dna.roomCount)+' rooms</p></div>'+
  '<div><dl>'+facts.map(([key,value])=>'<div><dt>'+key+'</dt><dd>'+e(value??'Not supplied')+'</dd></div>').join('')+'</dl>'+
  '<div class="factory-links">'+(preparing?link(qualityURL(base,draft.version,'evidence')+'#preparation','Resume preparation'):'')+link('#page-editor',adding?'New page':'Edit page')+link('#review','Review draft')+link(base+'/architect?version='+draft.version+'&page='+page.slug,'Design studio')+(canOpenOwner?link(base+'/history?version='+draft.version,'Website history'):'')+(canOpenOwner&&access?link(base+'/access','Team access'):'')+(canPrepare?link(base+'/intake','Prepare profile'):'')+(canReview?link(base+'/versions','Profile versions'):'')+link('/team/'+hotel.id,'Open hotel operations')+'</div></div></div>';
 const move=(op,title,disabled)=>'<button type="submit" name="operation" value="'+op+'"'+(disabled?' disabled':'')+'>'+title+'</button>';
 const form='<section class="activation-card" id="page-editor"><h2>'+(adding?'Add a page.':'Refine your page.')+'</h2>'+
  '<form method="post" action="'+e(base+'/save')+'" class="activation-form">'+hidden('csrf',csrf)+hidden('version',draft.version)+
  (adding?hidden('operation','add')+'<label>Page type<select name="page">'+options(available.map(x=>[x.slug,x.title]),newSlug)+'</select></label>':hidden('page',page.slug))+
  '<label>Heading<input name="title" required maxlength="160" value="'+e(adding?'':page.title)+'"></label>'+
  '<label>Page content<textarea name="body" required maxlength="5000" rows="5">'+e(adding?'':page.body)+'</textarea></label>'+
  '<label>Composition<select name="layout">'+options(adding||originalLayouts.includes(page.layout)?layouts:[[page.layout,layoutNames[page.layout]+' · Design studio']],adding?'editorial':page.layout)+'</select></label>'+
  submit(adding?'Add to private draft':'Save private draft')+(!adding&&searchEnabled?searchButton:'')+
  (adding?link(pageURL(base,page.slug),'Cancel'):spec.pages.length>1?'<div class="factory-move">'+move('earlier','Save & move earlier',index===0)+move('later','Save & move later',index===spec.pages.length-1)+'</div>':'')+
  '</form></section>';
 return shell(dna.name,heading+'<nav class="studio-rail" aria-label="Draft workflow"><a href="#page-editor">01 · Edit</a><a href="#spaces">02 · Preview & workspaces</a><a href="#review">03 · Check draft</a></nav><nav class="activation-pages" aria-label="Website pages">'+tabs+add+'</nav>'+
  '<div class="activation-editor"><div class="factory-proof">'+pagePreview(spec,page,false,profile,dna.currency)+
  '<div class="factory-open" id="spaces">'+link(proofURL(base,page.slug,draft.version),'Preview saved site')+(adding?'':link(base+'/sections?page='+page.slug,'Page sections')+link(websiteURL(base,page.slug,draft.version),'Open hotel website')+link(guestURL(base,draft.version,dna.locale??'en'),'Guest guide')+link(staffURL(hotel.id,{version:draft.version}),'Staff preview')+link(growthURL(base,draft.version),'Growth Observatory')+(canOpenOwner?link(ownerURL(base,draft.version),'Owner overview')+link(revenueURL(base,draft.version),'Revenue Intelligence')+link(proposalURL(base,draft.version,{lang:dna.locale==='ru'?'ru':'en'}),'Hotel proposal'):''))+(profile?link(base+'/profile','Review hotel profile'):'')+'</div><p>'+(adding?'Showing an existing page. ':'')+(profile?'Private review only. ':'Images are editorial references. ')+'Save to update the preview.</p>'+
  sectionStream({page,spec,profile,dna,url:slug=>proofURL(base,slug,draft.version)})+'</div>'+form+'</div>'+review(spec,base,available.length>0,draft.version));
}
export function parseCreation(f){
 if(f.confirm!=='yes'||!isId(f.requestKey)||!collections.some(c=>c.id===f.collection))throw Error('Invalid creation');
 const siteCopy=Object.fromEntries(startPages.filter(k=>f['copy-'+k]?.trim()).map(k=>[k,f['copy-'+k].replace(/\r\n?/g,'\n')]));
 return {requestKey:f.requestKey,confirmDraft:true,collection:f.collection,...(Object.keys(siteCopy).length?{siteCopy}:{}),dna:{name:f.name,city:f.city,country:f.country,currency:f.currency,timezone:f.timezone,roomCount:Number(f.roomCount),locale:f.locale}};
}
export function parseEdit(f,current){
 if(typeof f.version!=='string'||!/^[1-9]\d{0,9}$/.test(f.version)||Number(f.version)!==current.version)throw Error('Version or edit conflict');
 const patch={title:f.title,body:f.body,layout:f.layout},op=f.operation??'edit';
 const spec=normalizeSiteSpec(current);
 const prior=op==='add'?null:spec.pages.find(p=>p.slug===f.page);
 if(prior&&!originalLayouts.includes(prior.layout)?f.layout!==prior.layout:!originalLayouts.includes(f.layout))
  throw Error('Use Design studio to change this composition');
 if(op==='add'){
  if(!pageCatalog.some(p=>p.slug===f.page))throw Error('Unknown page type');
  spec.pages.push({slug:f.page,...patch});
 }else{
  if(!['edit','earlier','later'].includes(op))throw Error('Unknown operation');
  const edited=applyPageEdit(spec,f.page,patch);
  if(op==='edit')return {version:current.version,spec:edited};
  const index=edited.pages.findIndex(p=>p.slug===f.page),target=index+(op==='earlier'?-1:1);
  if(!edited.pages[target])throw Error('Invalid page position');
  const [moved]=edited.pages.splice(index,1);
  edited.pages.splice(target,0,moved);
  return {version:current.version,spec:edited};
 }
 return {version:current.version,spec:normalizeSiteSpec(spec)};
}
export function createPrivateStudio({application,resolveSession,origin,newRequestId,growthEvidence=null,factoryProfiles=null,factoryIntake=null,factoryAdoption=null,factoryPublishing=null,teamEnabled=false,inquiryRehearsals=[]}={}){
 if(!Array.isArray(inquiryRehearsals)||!inquiryRehearsals.every(isId))throw Error('Invalid inquiry selection');
 const inquiries=new Set(inquiryRehearsals);
 if(application?.mode!=='persistent_candidate'||typeof application.execute!=='function'||typeof resolveSession!=='function'||typeof newRequestId!=='function')throw Error('Verified persistent studio dependencies required');
 if(growthEvidence!==null&&typeof growthEvidence!=='function')throw Error('Invalid evidence reader');
 if(factoryProfiles!==null&&(!factoryProfiles||typeof factoryProfiles.inspect!=='function'||typeof factoryProfiles.media!=='function'))throw Error('Invalid profile reader');
 if(factoryIntake!==null&&['enabled','inspect','save','media'].some(k=>typeof factoryIntake?.[k]!=='function'))throw Error('Invalid private intake');
 if(factoryAdoption!==null){
  if(typeof application.resolveStaff!=='function'||!factoryAdoption.intake||
    ['enabled','inspect','decide','media'].some(k=>typeof factoryAdoption[k]!=='function'))throw Error('Invalid private adoption configuration');
 }
 if(factoryPublishing!==null&&(typeof factoryProfiles?.releaseEvidence!=='function'||
   typeof application.resolveStaff!=='function'||['enabled','inspect','decide'].some(k=>typeof factoryPublishing?.[k]!=='function')))
  throw Error('Invalid private publishing configuration');
 const intakeFor=id=>factoryAdoption?.enabled(id)?factoryAdoption.intake:factoryIntake;
 const searchEnabled=id=>!factoryPublishing?.enabled(id)||factoryPublishing.fullSite?.(id)===true;
 const u=new URL(origin);if(u.protocol!=='https:'||u.origin!==origin)throw Error('HTTPS origin required');
 const validSession=s=>s&&typeof s.raw==='string'&&/^[A-Za-z0-9_-]{43}$/.test(s.raw)&&typeof s.csrf==='string'&&/^[A-Za-z0-9_-]{32,128}$/.test(s.csrf);
 return async function studio(req,res){
  // Chromium suppresses Origin on form POST under no-referrer. Allow only
  // same-origin referrers here. The POST still requires the exact HTTPS origin.
  const send=(status,body)=>{res.writeHead(status,{'Referrer-Policy':'same-origin','Content-Type':'text/html; charset=utf-8'});res.end(body)};
  const redirect=path=>{res.writeHead(303,{Location:path});res.end()};
  const failure=(status,title)=>send(status,shell(title,'<h1>'+e(title)+'</h1><p>Return to your workspace to check the current state before trying again.</p>'+link('/studio','Your hotels')));
  if(req.headers.host!==u.host||req.headers['sec-fetch-site']==='cross-site')return failure(403,'Access unavailable.');
  let session;
  try{session=await resolveSession(req)}catch{return failure(503,'Account connection unavailable.')}
  if(!validSession(session))return send(401,activationClosed());
  const call=(action,propertyId=null,input={})=>application.execute(session.raw,{action,propertyId,input});
  const parsed=new URL(req.url,origin),path=parsed.pathname,project=/^\/studio\/project\/([0-9a-f-]{36})(\/(?:save|report|profile|sections|website|guest|owner|staff|growth|revenue|proposal|quality|publishing|history|activation|architect|access|timing|modules))?$/i.exec(path);
  const actor=async()=>(await application.resolveStaff(session.raw)).userId;
  const settingsEnabled=application.settingsEnabled===true;
  const platform=path==='/studio/platform';
  const settingsPath=settingsEnabled&&(platform||project?.[2]==='/modules'&&isId(project[1]));
  if(!settingsPath&&(platform||project?.[2]?.toLowerCase()==='/modules'))return failure(404,'Page not found.');
  const settings=form=>settingsRequest({call,command:application.inboxEnabled===true,id:project?.[1],platform,params:parsed.searchParams,csrf:session.csrf,form,send,failure,redirect,res,isId});
  const inboxPath=application.inboxEnabled===true&&path==='/studio/inbox';
  const inbox=form=>inboxRequest({call,params:parsed.searchParams,csrf:session.csrf,form,send,failure,redirect,res,isId});
  const timingEnabled=application.timingEnabled===true&&!!factoryProfiles?.qualityReview;
  const begin=timingEnabled&&path==='/studio/begin';
  const finish=timingEnabled&&project?.[2]==='/timing'&&isId(project[1]);
  if(project?.[2]?.toLowerCase()==='/timing'&&(!finish||req.method!=='POST'||parsed.search))
   return failure(404,'Page not found.');
  const accessEnabled=application.accessEnabled===true;
  const accessPath=accessEnabled&&(path==='/studio/join'||(project?.[2]==='/access'&&isId(project[1])));
  const access=form=>accessRequest({p:project?.[1],form,actor,csrf:session.csrf,call,send,redirect,failure,
   ui:{shell,hidden,link,submit,e,isId}});
  if(project?.[2]?.toLowerCase()==='/access'&&!accessPath)return failure(404,'Page not found.');
  if(accessPath&&parsed.search)return failure(400,'Use the team access form.');
  const versions=/^\/studio\/project\/([a-f0-9-]{36})\/versions(?:\/([a-f0-9]{64})\/([a-z]+|category-(?:[0-9]|[1-3][0-9]))\.webp)?$/.exec(path);
  if(versions&&isId(versions[1]))return versionRequest({req,res,parsed,session,origin,call,actor,factoryProfiles,adoption:factoryAdoption,match:versions,send,failure,shell,redirect});
  const intakeMatch=/^\/studio\/project\/([a-f0-9-]{36})\/intake(?:\/([a-f0-9]{32})\/([a-z]+|category-(?:[0-9]|[1-3][0-9]))\.webp)?$/.exec(path);
  if(intakeMatch&&isId(intakeMatch[1]))return intakeRequest({req,res,parsed,session,origin,call,factoryProfiles,intake:intakeFor(intakeMatch[1]),actor:factoryAdoption?.enabled(intakeMatch[1])?actor:null,match:intakeMatch,send,failure,shell,redirect});
  const architect=form=>architectRequest({id:project[1],call,profiles:factoryProfiles,params:parsed.searchParams,
   form,csrf:session.csrf,res,send,failure,redirect});
  const inspectDecision=proposalInspector({inspect:application.inspectProposal?.bind(application,session.raw),
   profiles:factoryProfiles,store:factoryPublishing,actor});
  const activation=form=>activationRequest({id:project[1],call,inspectDecision,profiles:factoryProfiles,params:parsed.searchParams,
   form,csrf:session.csrf,res,send,failure,redirect});
  const history=form=>historyRequest({id:project[1],call,profiles:factoryProfiles,params:parsed.searchParams,
   form,csrf:session.csrf,res,send,failure,redirect});
  const publishing=form=>publishingRequest({id:project[1],call,actor,inspectDecision,accessEnabled,teamEnabled,
   inquiry:inquiries.has(project[1]),handoff:application.ownerHandoff?.bind(application,session.raw),profiles:factoryProfiles,store:factoryPublishing,
   params:parsed.searchParams,form,csrf:session.csrf,res,send,failure,redirect});
  const sections=form=>sectionRequest({id:project[1],call,csrf:session.csrf,params:parsed.searchParams,form,factoryProfiles,opening:pagePreview,send,failure,redirect,shell});
  const revenue=async form=>{
   try{
    const p=project[1],params=parsed.searchParams;
    if(await call('owner.access',p)!==true)throw Error();
    const hotel=await call('hotel.get',p),draft=await call('site.get',p);
    if(hotel?.id!==p||draft?.propertyId!==p)throw Error();
    const selection=revenueSelection(params,draft.version);
    if(selection.status!==200)return failure(selection.status,selection.message);
    const {from,to,view}=selection;
    const snapshot=await call('owner.revenue',p,{from,to});
    const v=revenueBrief(hotel,draft,snapshot,selection,view==='acquisition'?growthEvidence?.(p):null);
    const result=form?(view==='scenarios'?compareShifts(v,form):revenueEstimate(v,form)):null;
    res.setHeader('Content-Security-Policy',"default-src 'none'; style-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'");
    if(result?.status===400&&view==='scenarios'&&(v.plan||v.ota))
     return send(400,renderRevenue(v,session.csrf,null,{message:result.message,form}));
    if(result&&result.status!==200)return failure(result.status,result.message);
    return send(200,renderRevenue(v,session.csrf,result));
   }catch{return failure(403,'Revenue report unavailable.')}
  };
  const guide=async form=>{
   try{
    const p=project[1];
    if(!(await call('hotel.projects')).some(x=>x.id===p))throw Error();
    const hotel=await call('hotel.get',p),draft=await call('site.get',p);
    if(hotel?.id!==p||draft?.propertyId!==p)throw Error();
    const profile=await factoryProfiles?.inspect(hotel,draft);
    const g=guestGuide(hotel,draft,profile,parsed.searchParams,form);
    if(g.status===303)return redirect(g.location);
    if(g.status!==200)return failure(g.status,g.message);
    res.setHeader('Content-Security-Policy',"default-src 'none'; style-src 'self'; img-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'");
    return send(200,renderGuestGuide(g,profile,session.csrf));
   }catch{return failure(403,'Guest guide unavailable.')}
  };
  if(req.method==='GET'){
   if(path==='/studio/information.css'&&factoryPublishing){
    res.writeHead(200,{'Content-Type':'text/css; charset=utf-8'});
    return res.end(informationCSS+studioSkin);
   }
   if(settingsPath)return settings(null);
   if(settingsEnabled&&path==='/studio/modules.css'){
    res.writeHead(200,{'Content-Type':'text/css; charset=utf-8'});
    return res.end(settingsCSS);
   }
   if(path==='/studio/command'&&application.inboxEnabled===true){
    res.setHeader('Cache-Control','private, no-store');
    res.setHeader('Content-Security-Policy',"default-src 'none'; style-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'");
    if(parsed.search)return failure(400,'No overview filters are available.');
    try{
     const snapshot=await call('founder.command.v2');
     return send(200,renderCommand(snapshot,settingsEnabled));
    }catch{return failure(403,'Overview unavailable.')}
   }
   if(inboxPath)return inbox(null);
   if(application.inboxEnabled===true&&path==='/studio/inbox.css'){
    res.writeHead(200,{'Content-Type':'text/css; charset=utf-8'});
    return res.end(inboxCSS);
   }
   if(accessPath)return access(null);
   if(path===libraryPath||path===journalPath||path===roomPath){
    res.writeHead(200,{'Content-Type':'text/css; charset=utf-8'});
    return res.end(path===roomPath?roomCSS:path===journalPath?journalCSS:libraryCSS);
   }
   if(path==='/studio/cinema.css'||path==='/studio/cinema.js'){
    const script=path.endsWith('.js');
    res.writeHead(200,{'Content-Type':script?'text/javascript; charset=utf-8':'text/css; charset=utf-8',
     'Cross-Origin-Resource-Policy':'same-origin','Cache-Control':'private, no-store'});
    return res.end(script?cinemaPlayer:cinemaCSS);
   }
   if(path==='/studio/architect.css'){
    res.writeHead(200,{'Content-Type':'text/css; charset=utf-8'});
    return res.end(architectCSS+studioSkin);
   }
   if(project?.[2]?.toLowerCase()==='/architect'&&isId(project[1]))return architect(null);
   if(path==='/studio/activation.css'){
    res.writeHead(200,{'Content-Type':'text/css; charset=utf-8'});
    return res.end(activationCSS+studioSkin);
   }
   if(project?.[2]?.toLowerCase()==='/activation'&&isId(project[1]))return activation(null);
   if(path==='/studio/history.css'){
    res.writeHead(200,{'Content-Type':'text/css; charset=utf-8'});
    return res.end(historyCSS+studioSkin);
   }
   if(project?.[2]?.toLowerCase()==='/history'&&isId(project[1]))return history(null);
   if(path==='/studio/publishing.css'){
    res.writeHead(200,{'Content-Type':'text/css; charset=utf-8'});
    return res.end(publishingCSS+studioSkin);
   }
   if(project?.[2]?.toLowerCase()==='/publishing'&&isId(project[1]))return publishing(null);
   if(path==='/studio/quality.css'){
    res.writeHead(200,{'Content-Type':'text/css; charset=utf-8'});
    return res.end(qualityCSS+studioSkin);
   }
   if(path==='/studio/proposal.css'){
    res.writeHead(200,{'Content-Type':'text/css; charset=utf-8'});
    return res.end(proposalCSS+studioSkin);
   }
   if(path==='/studio/revenue.css'){
    res.writeHead(200,{'Content-Type':'text/css; charset=utf-8'});
    return res.end(revenueCSS+studioSkin);
   }
   if(project?.[2]?.toLowerCase()==='/revenue'&&isId(project[1]))return revenue(null);
   if(project?.[2]?.toLowerCase()==='/guest'&&isId(project[1]))return guide(null);
   if(path==='/studio/growth.css'||path==='/studio/staff.css'||path==='/studio/owner.css'){
    res.writeHead(200,{'Content-Type':'text/css; charset=utf-8'});
    return res.end(path==='/studio/growth.css'?growthCSS+studioSkin:path==='/studio/staff.css'?staffCSS:ownerCSS+studioSkin);
   }
   if(path==='/studio/website.css'||path==='/studio/guest.css'){
    res.writeHead(200,{'Content-Type':'text/css; charset=utf-8'});
    return res.end(path==='/studio/guest.css'?guestCSS+studioSkin:websiteCSS);
   }
   if(project?.[2]?.toLowerCase()==='/sections'&&isId(project[1]))return sections(null);
   try{
    if(path==='/studio'){const rows=await call('hotel.projects',null,{preparation:timingEnabled});if(!Array.isArray(rows)||rows.some(x=>!isId(x.id)))throw Error('Invalid projects');let founder=false;
     if(application.inboxEnabled===true){
      try{founder=await call('founder.inbox.v1',null,{probe:true})===true}catch{}
     }
     let operator=false;
     if(settingsEnabled){
      try{operator=await call('founder.settings_access')===true}catch{}
     }
     return send(200,renderProjects(rows,session.csrf,newRequestId(),collectionFromQuery(parsed.searchParams),accessEnabled,timingEnabled,founder,settingsEnabled,operator))}
    const media=/^\/studio\/project\/([0-9a-f-]{36})\/media\/([0-9a-f]{32})\/([a-z][a-z0-9-]{0,50})(?:\.(640|1280))?\.webp$/.exec(path);
    if(media&&factoryProfiles&&isId(media[1])){
     const [,p,revision,name,width]=media;
     const hotel=await call('hotel.get',p),draft=await call('site.get',p);
     if(hotel?.id!==p||draft?.propertyId!==p)throw Error('Access denied');
     const bytes=await factoryProfiles.media(hotel,draft,revision,name,width?Number(width):null);
     if(!bytes)return send(404,'');
     res.writeHead(200,{'Content-Type':'image/webp','Cache-Control':'private, no-store','Cross-Origin-Resource-Policy':'same-origin'});
     return res.end(bytes);
    }
    if(project&&project[2]?.toLowerCase()!=='/save'&&isId(project[1])){
     const p=project[1],hotel=await call('hotel.get',p),draft=await call('site.get',p);
     if(hotel?.id!==p||draft?.propertyId!==p)throw Error('Access denied');
     if(project[2]?.toLowerCase()==='/quality'){
      if(!(await call('hotel.projects')).some(row=>row.id===p))throw Error('Access denied');
      const selection=qualitySelection(parsed.searchParams,draft.version);
      if(selection.status!==200)return failure(selection.status,selection.message);
      const profile=await factoryProfiles?.inspect(hotel,draft);
      const template=profile?.state==='active'&&factoryProfiles?.qualityReview?prepareQualityReview(hotel,draft,profile):null;
      const observations=template?await factoryProfiles.qualityReview(hotel,draft,profile.revision,template):qualityObservations(null);
      const v=qualityReport(hotel,draft,profile,observations);
      const owner=await call('owner.access',p)===true;
      const timing=timingEnabled&&owner&&selection.view==='evidence'?
       timingPanel(v,template,await call('factory.timing',p),session.csrf):'';
      res.setHeader('Content-Security-Policy',"default-src 'none'; style-src 'self'; img-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action "+(timing?"'self'":"'none'"));
      return send(200,renderQuality(v,selection,profile,owner,template,owner&&factoryPublishing?.enabled(p)?publishingURL(p,draft.version):null,timing));
     }
     if(project[2]?.toLowerCase()==='/proposal'){
      if(await call('owner.access',p)!==true)throw Error('Access denied');
      const selection=proposalSelection(parsed.searchParams,draft.version,hotel.dna.locale);
      if(selection.status!==200)return failure(selection.status,selection.message);
      const profile=await factoryProfiles?.inspect(hotel,draft);
      if(profile?.state==='active'&&profile.propertyId!==p)throw Error('Access denied');
      const offer=selection.view==='proposal'&&profile?.state==='active'?
       await factoryProfiles.ownerOffer?.(hotel,draft,profile.revision,selection.lang):null;
      const v=proposalBrief(hotel,draft,profile,selection,offer);
      res.setHeader('Content-Security-Policy',"default-src 'none'; style-src 'self'; img-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'");
      return send(200,renderProposal(v,profile));
     }
     if(project[2]?.toLowerCase()==='/staff'){
      if(!(await call('hotel.projects')).some(x=>x.id===p))throw Error('Access denied');
      const v=staffQueue(p,await call('task.workspace',p),parsed.searchParams,draft);
      if(v.status!==200)return failure(v.status,v.message);
      res.setHeader('Content-Security-Policy',"default-src 'none'; style-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'");
      return send(200,renderStaff(v,{teamEnabled:teamEnabled===true}));
     }
     if(project[2]?.toLowerCase()==='/report')return send(200,shell('Owner report',ownerDraftReport(hotel,draft,session.csrf,null,growthEvidence?.(p))));
     const profile=await factoryProfiles?.inspect(hotel,draft);
     if(profile?.state==='active'&&profile.propertyId!==p)throw Error('Access denied');
     if(project[2]?.toLowerCase()==='/profile')return profile?send(200,shell('Hotel profile',renderFactoryProfile(hotel,draft,profile))):failure(404,'No private profile.');
     const params=parsed.searchParams;
     if(project[2]?.toLowerCase()==='/growth'){
      if(!(await call('hotel.projects')).some(row=>row.id===p))throw Error('Access denied');
      const v=growthSelection(params,draft.version);
      if(v.status!==200)return failure(v.status,v.message);
      const history=v.view==='history'?await call('growth.history',p):null;
      if(history&&history[0]?.version!==draft.version)return failure(409,'Reopen the latest draft.');
      res.setHeader('Content-Security-Policy',"default-src 'none'; style-src 'self'; img-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'");
      return send(200,renderGrowth({hotel,draft,profile,view:v.view,history,evidence:growthEvidence?.(p)}));
     }
     if(project[2]?.toLowerCase()==='/owner'){
      const services=accessEnabled&&teamEnabled===true&&factoryPublishing?.reservationDesk?.(p)===true&&params.get('view')!=='reservations';
      const v=ownerBrief(hotel,draft,profile,await call('owner.snapshot',p,{services}),params);
      if(v.status!==200)return failure(v.status,v.message);
      res.setHeader('Content-Security-Policy',"default-src 'none'; style-src 'self'; img-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'");
      if(v.view==='overview'&&v.profileActive){
       try{
        v.onboarding=await ownerOnboarding(hotel,draft,profile,factoryProfiles,call,v.reconciliation,v.catalogue,inspectDecision);
       }catch{
        // Stale profile or unavailable billing must never imply approval.
        v.onboarding=null;
       }
       if(await call('owner.access',p)!==true)throw Error('Access denied');
      }
      return send(200,renderOwnerBrief(v,profile,factoryPublishing?.enabled(p)?publishingURL(p,draft.version):null,teamEnabled===true?staffURL(p):null,factoryPublishing?.reservationDesk?.(p)===true));
     }
     if(project[2]?.toLowerCase()==='/website'){
      if(!(await call('hotel.projects')).some(row=>row.id===p))throw Error('Access denied');
      const site=composeWebsite(hotel,draft,profile,params);
      if(site.status!==200)return failure(site.status,site.message);
      res.setHeader('Content-Security-Policy',"default-src 'none'; style-src 'self'; img-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'");
      return send(200,renderWebsite(site,profile));
     }
     if(params.has('proof'))return send(200,renderProof(hotel,draft,params,profile));
     const canPrepare=intakeFor(p)?.enabled(p)&&(!profile||profile.state==='active')&&(await call('hotel.projects')).some(row=>row.id===p);
     // A missing optional owner projection must not block the existing editor.
     let canOpenOwner=false;
     try{canOpenOwner=await call('owner.access',p)===true}catch{/* fail closed */}
     let preparing=false;
     if(timingEnabled&&canOpenOwner){
      try{
       const measurement=await call('factory.timing',p);
       preparing=!!measurement?.startedAt&&!measurement.finishedAt;
      }catch{/* Keep the editor available without a timing shortcut. */}
     }
     return send(200,renderProject(hotel,draft,session.csrf,params.get('page'),params.get('new'),profile,canPrepare,canPrepare&&factoryAdoption?.enabled(p),canOpenOwner,accessEnabled,searchEnabled(p),preparing));
    }
    return failure(404,'Page not found.');
   }catch{return failure(403,'Project unavailable.')}
  }
  if(req.method!=='POST'||(!begin&&!finish&&!accessPath&&!inboxPath&&!settingsPath&&path!=='/studio/create'&&!(['/save','/report','/sections','/guest','/revenue','/publishing','/history','/activation','/architect'].includes(project?.[2]?.toLowerCase())&&isId(project[1]))))return failure(405,'Action unavailable.');
  if(req.headers.origin!==origin)return failure(403,'Request not authorized.');
  if((req.headers['content-type']??'').split(';')[0]!=='application/x-www-form-urlencoded')return failure(415,'Use the studio form.');
  try{
   let n=0;const chunks=[];for await(const chunk of req){n+=chunk.length;if(n>32768)return failure(413,'Request too large.');chunks.push(chunk)}
   const q=new URLSearchParams(Buffer.concat(chunks).toString('utf8')),keys=[...q.keys()];if(keys.length!==new Set(keys).size)return failure(400,'Invalid form.');
   const f=Object.fromEntries(q);if(f.csrf!==session.csrf)return failure(403,'Request not authorized.');
   if(settingsPath)return settings(f);
   if(inboxPath)return inbox(f);
   if(begin){
    if(parsed.search||f.prepared!=='yes'||!selectedCollection(f.collection)||Object.keys(f).length!==3)return failure(400,'Confirm prepared assets.');
    const measurement=await call('factory.begin',null,{prepared:true});
    if(!isId(measurement?.requestKey)||!measurement.startedAt)throw Error();
    return send(200,renderProjects([],session.csrf,measurement.requestKey,f.collection,false,measurement));
   }
   if(finish)return finishTiming({call,id:project[1],form:f,profiles:factoryProfiles,redirect,failure});
   if(accessPath)return access(f);
   if(path==='/studio/create'){
    const input=parseCreation(f);
    const r=await call('hotel.onboard',null,input);if(!isId(r?.property?.id)||r.state!=='private_draft')throw Error('Creation not confirmed');
    const base='/studio/project/'+r.property.id;
    return redirect(input.siteCopy&&!r.replayed?websiteURL(base,'home',1):base);
   }
   if(project[2]?.toLowerCase()==='/architect')return architect(f);
   if(project[2]?.toLowerCase()==='/activation')return activation(f);
   if(project[2]?.toLowerCase()==='/history')return history(f);
   if(project[2]?.toLowerCase()==='/publishing')return publishing(f);
   if(project[2]?.toLowerCase()==='/revenue')return revenue(f);
   if(project[2]?.toLowerCase()==='/guest')return guide(f);
   if(project[2]?.toLowerCase()==='/sections')return sections(f);
   const p=project[1],current=await call('site.get',p);if(current?.propertyId!==p)throw Error('Access denied');
   if(project[2]?.toLowerCase()==='/report'){
    if(f.version!==String(current.version))return failure(409,'Reopen the latest report.');
    let rate;
    try{rate=planningRate(f.rate)}catch{return failure(400,'Check the hourly rate.')}
    const hotel=await call('hotel.get',p);
    if(hotel?.id!==p)throw Error('Access denied');
    return send(200,shell('Owner report',ownerDraftReport(hotel,current,session.csrf,rate,growthEvidence?.(p))));
   }
   if(f.operation==='search'){
    if(!searchEnabled(p)||!(await call('hotel.projects')).some(row=>row.id===p))return failure(403,'Search preview unavailable.');
    if(keys.some(k=>!['version','csrf','operation','title','body','layout','page'].includes(k)))return failure(400,'Check the preview fields.');
    const hotel=await call('hotel.get',p);
    if(hotel?.id!==p)return failure(403,'Project unavailable.');
    const trial=parseEdit({...f,operation:'edit'},current);
    return send(200,searchTrial(hotel,current,trial,f.page,session.csrf));
   }
   const edit=parseEdit(f,current),saved=await call('site.save',p,edit);
   if(saved?.propertyId!==p||saved.version!==edit.version+1)throw Error('Save not confirmed');
   return redirect('/studio/project/'+p+'?page='+encodeURIComponent(f.page));
  }catch{return failure(409,'Your change could not be saved.')}
 };
}
