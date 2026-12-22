import {ownerURL} from './factory-owner.mjs';
import {growthURL} from './factory-growth-view.mjs';
import {activationURL} from './factory-activation.mjs';
import {handoffPanel} from './presentation-handoff.mjs';
import {readFile} from 'node:fs/promises';
import {e,link,hidden} from './factory-revenue-format.mjs';
import {profilePicture,slotPhoto} from './factory-profile-view.mjs';
import {requiredGrants,publishingURL,releaseURL} from './factory-release.mjs';
import {manualChecks} from './factory-quality-review.mjs';
import {qualityURL} from './factory-quality.mjs';

export const publishingCSS=await readFile(new URL('../public/factory-decision.css',import.meta.url),'utf8')+
 await readFile(new URL('../public/factory-publishing.css',import.meta.url),'utf8');
const tabs={overview:'Overview',checks:'Checks',launch:'Launch review',history:'History'};
const states={
 pending:['Review required','Complete the checks before preparing a private website.'],
 ready:['Ready to stage','All required records are present. Confirm this version to open a private candidate.'],
 active:['Private candidate','Only signed-in owners of this hotel can open the candidate. New edits or changed permissions suspend access.'],
 suspended:['Access suspended','The saved site or its permissions no longer match. Revoke the previous candidate before staging another.'],
 expired:['Access expired','The review period has ended. Revoke this candidate and renew the evidence before staging another.']
};
function decision(v,path,csrf){
 const revoke=!!v.selected;
 if(!revoke&&!v.assessment.ready)return '';
 const version=v.selected?.version??v.version;
 return `<section class="decision"><div><p class="eyebrow">Owner decision · V${version}</p>
  <h2>${revoke?'Revoke access':'Stage privately'}</h2>
  <p>${revoke?'This closes the candidate and its image links. The draft and decision history stay intact.':
  'This creates a private link for this version. The public domain and booking settings remain unchanged.'}</p>
  ${!revoke?`<p>Proposed domain · <strong>${e(v.assessment.grants.host)}</strong></p>`:''}</div>
  <form action="${e(path)}" method="post">${hidden('csrf',csrf)}${hidden('stamp',v.stamp)}${hidden('action',revoke?'revoke':'stage')}
  <label><input type="checkbox" name="confirm" value="yes" required><span>I confirm ${revoke?'revocation of':'private staging for'} version ${version}.</span></label>
  <button type="submit">${revoke?'Revoke candidate':'Stage candidate'}</button></form></section>`;
}
function overview(v,path,csrf,format){
 const {hotel,profile}=v.ctx,a=v.assessment;
 const [status,message]=states[v.status];
 const photo=slotPhoto(profile,'hero')?profilePicture(profile,'hero'):'';
 const expires=v.selected?.expiresAt??a.expiresAt;
 return `<section class="spread${photo?' illustrated':''}"><div>
  <p class="eyebrow">Publishing · ${e(hotel.dna.city)}</p><h1>${e(hotel.dna.name)}</h1>
  <h2>${status}</h2>${v.ctx.informationOnly?'<p>Information and contacts only · No inquiry, reservations or payments</p>':''}<p>${message}</p>
  ${v.release?link(releaseURL(hotel.id,v.version,v.release,'home'),'Open candidate'):link(path+'&view=checks','Review checks')}
  </div>${photo}</section>
  <dl class="strip"><div><dt>Reviewed pages</dt><dd>${a.reviewed} of ${a.count}</dd></div>
  <div><dt>Release approvals</dt><dd>${a.grants.passed.length} of ${Object.keys(requiredGrants).length}</dd></div>
  <div><dt>${v.selected?'Candidate deadline':'Approval deadline'}</dt><dd>${expires?format(expires):'Pending'}</dd></div></dl>
  ${v.inquiryAvailable?link(path+'&view=inquiry','Rehearse a stay inquiry'):''}${decision(v,path,csrf)}${handoffPanel(v,path,csrf)}`;
}
function checks(v,quality){
 const {gates,grants,template,nextCheck}=v.assessment;
 const resume=nextCheck?link(qualityURL('/studio/project/'+v.ctx.hotel.id,v.version,'evidence')+'#check-'+nextCheck,'Review '+manualChecks[nextCheck]):'';
 const row=([title,ok,detail])=>`<li><div>${e(title)}${!ok&&detail?`<p>${e(detail)}</p>`:''}</div><strong>${ok?'Recorded':'Pending'}</strong></li>`;
 return `<div class="heading"><p class="eyebrow">${e(v.ctx.hotel.dna.name)} · Publishing</p><h1>Release checks</h1></div>
 <section class="ledger"><div><h2>Hotel review</h2><p>Check the approved website, hotel facts and independent operator observations.</p>
 <div class="review-actions">${link(quality,'Quality review')}${resume}</div></div><ul>${gates.map(row).join('')}</ul></section>
 <section class="ledger"><div><h2>Release approvals</h2>
 <p>${grants.invalid?'The release record is invalid, expired or out of date. Replace it after checking this version.':
 'A trusted operator records each approval for the same hotel, version and destination. No external service is contacted.'}</p>
 ${grants.host?`<p>Proposed domain<br><strong>${e(grants.host)}</strong></p>`:''}</div>
 <ul>${Object.entries(requiredGrants).map(([key,label])=>row([v.ctx.informationOnly&&key==='booking'?'Booking and inquiry disabled':label,grants.passed.includes(key)])).join('')}</ul></section>
 ${template?`<details class="record"><summary>Prepare a release record</summary>
 <p>Copy this pending template for the trusted operator. Store supporting evidence separately. This form cannot grant approval.</p>
 <label>Version ${v.version} template<textarea readonly rows="9" spellcheck="false">${e(JSON.stringify(template,null,2))}</textarea></label></details>`:
 '<p class="record">Complete the hotel review to prepare the release record.</p>'}`;
}
function operationsPanel(v,base,format){
 const {operations:o,accessEnabled,teamEnabled,deskEnabled}=v.launch;
 if(v.ctx.informationOnly||o===undefined)return '';
 const team='/team/'+v.ctx.hotel.id;
 const inventory=link(ownerURL(base,v.version,'property'),'Reconcile rooms and rates');
 if(!o)return `<section class="ledger"><div><h2>Hotel operations</h2><p>Current register unavailable. Recheck with the owner.</p>${inventory}</div></section>`;
 const stock=!o.compared?'Comparison unavailable':o.aligned?'Matched':
  o.differences?o.differences+' groups to check':'Check declared count';
 return `<section class="ledger"><div><p class="eyebrow">Hotel Command · ${format(o.at)}</p>
 <h2>Hotel operations</h2><p>Confirm inventory and shift coverage before opening guest services. Roster counts show eligible members. Duty hours require confirmation.</p>
 ${inventory}${deskEnabled?link(team+'/rooms?view=turnover','Inspect turnover'):''}
 ${accessEnabled?link(base+'/access','Manage staff access'):''}
 ${teamEnabled?link(team+'?queue=visits','Review housekeeping visits'):''}</div>
 <ul><li>Registered rooms<strong>${o.registered} of ${o.declared}</strong></li>
 <li>Categories and rates<strong>${stock}</strong></li>
 <li>Cleaning due<strong>${o.dirty}</strong></li><li>Inspection due<strong>${o.inspection}</strong></li>
 <li>Housekeeping<strong>${o.housekeeping||'Assign staff'}</strong></li>
 <li>Maintenance<strong>${o.maintenance||'Assign staff'}</strong></li></ul></section>`;
}

function cataloguePanel(v,base){
 const s=v.launch.operations?.services;
 if(v.ctx.informationOnly||s===undefined)return '';
 const status=!s?'Comparison unavailable':s.differences||s.untranslated?'Review service offers':
  s.groups?'Names and prices match':'No offers to compare';
 return `<section class="ledger" id="service-coverage"><div><p class="eyebrow">Hotel Command · Guest services</p>
 <h2>${status}</h2><p>Compare primary language approvals with desk prices. Verify offer terms separately before opening the catalogue.</p>
 ${link(ownerURL(base,v.version,'property')+'#services','Compare services and prices')}</div>
 ${s?`<ul><li>Groups to check<strong>${s.differences} of ${s.groups}</strong></li>
 <li>Missing at the desk<strong>${s.missing}</strong></li><li>Hidden at the desk<strong>${s.hidden}</strong></li>
 <li>Price or currency differs<strong>${s.prices}</strong></li><li>Ambiguous names<strong>${s.ambiguous}</strong></li>
 <li>Unmatched desk offers<strong>${s.outside}</strong></li><li>Missing primary translations<strong>${s.untranslated}</strong></li></ul>`:
 '<p>Reopen the owner comparison to check profile coverage and catalogue limits.</p>'}</section>`;
}

export const repairs={
 long_title:'Consider shortening the title including the hotel name.',
 duplicate_title:'Give this page a distinct title.',
 duplicate_description:'Open with a different detail. The proposed excerpt matches another page.',
 short_content:'Add verified details that a traveler needs to decide.',
 missing_description:'Add an approved opening paragraph.',
 missing_title:'Provide a descriptive page title.',
 unverified_content:'Replace provisional wording with reviewed facts.'
};
function fixes(page,findings,base){
 const issues=findings.filter(f=>f.page===page.slug);
 if(!issues.length)return '';
 return `<div class="repairs">${issues.map(f=>`<p>${e(f.severity)} · ${e(repairs[f.code]??f.code)}</p>
 ${f.matches?.map(slug=>link('#search-'+slug,'Compare · /'+slug)).join('')??''}`).join('')}
 ${link(base+'?page='+encodeURIComponent(page.slug)+'#page-editor','Edit draft · '+page.title)}</div>`;
}

function travelerPanel(v,base){
 const {answers,pages}=v.launch.preview;
 if(v.ctx.informationOnly||!answers)return '';
 const pageTitles=new Map(pages.map(page=>[page.slug,page.title]));
 const gaps=answers.filter(a=>!a.sources.length);
 const guide=({section,repair:r})=>{
  if(!r||r.action==='approval')return `<p>Verify an approved entry in the website language before adding this section.</p>
   ${link(base+'/profile','Check '+section)}`;
  if(r.action==='page')return link(base,'Review available pages');
  const params=new URLSearchParams({page:r.slug,version:String(v.version)});
  if(r.action==='add')params.set('add',r.kind);
  const action=r.action==='show'?'Find the hidden section and choose Show after checking its contents.':
   r.action==='space'?'Check the page order and make room for this section.':'Preview the approved information before saving.';
  const target=base+'/sections?'+params+(r.action==='add'?'#section-editor':'#order');
  return `<p>${action}</p>${link(target,(r.action==='add'?'Add ':'Review ')+section+' · '+pageTitles.get(r.slug))}`;
 };
 return `<section class="ledger"><div><p class="eyebrow">HORIZON · ${e(v.ctx.hotel.dna.locale)}</p>
 <h2>Traveler questions</h2>
 <p>Follow each link to verify the approved section on this edition. This check covers visible profile sections only. It does not measure recommendations by AI services.</p>
 <p>${answers.length-gaps.length} of ${answers.length} questions have a visible section. Saving a draft suspends this candidate. Review the new version before staging again.</p>
 ${link(base+'/profile','Review hotel profile')}</div>
 <ol class="answers">${answers.map(a=>`<li><article><h3>${e(a.question)}</h3>
 ${a.sources.length?a.sources.map(({slug,kind})=>link(releaseURL(v.ctx.hotel.id,v.version,v.release,slug)+'#source-'+kind,pageTitles.get(slug)+' · /'+slug)).join(''):
 guide(a)}</article></li>`).join('')}</ol></section>`;
}

function launch(v,base,path,format){
 const {preview,plan,current,checks=[]}=v.launch;
 const limited=v.ctx.informationOnly;
 const heading=`<div class="heading"><p class="eyebrow">${e(v.ctx.hotel.dna.name)} · V${v.version}</p><h1>Launch review</h1>
 <p>Private review only. No public traffic, indexing or billing is enabled here.</p></div>`;
 if(!preview)return heading+`<section class="ledger"><div><h2>Candidate required</h2><p>Complete release checks and stage this version privately to inspect its search appearance.</p>${link(path,'Review publishing')}</div></section>`;
 const {pages,findings,structuredData,missing}=preview;
 const pending=checks.filter(([,ok])=>!ok);
 const details=limited?'Information and contacts only':current?'Commercial checks recorded':'Commercial review pending';
 const commercial=limited?'':`<section class="ledger"><div><h2>Commercial terms</h2>
 <p>${plan?'Term · '+e(plan):'Term unavailable'}. A current active term and all activation checks are required before a commercial handoff.</p>
 ${link(activationURL(base,v.version,true),'Compare price and coverage')}</div>
 <ul>${pending.map(([label])=>`<li>${e(label)}<strong>Pending</strong></li>`).join('')||
  '<li>'+(current?'Terms and module evidence recorded.':'Verify assignment and evidence in Activation.')+'</li>'}</ul></section>`;
 const missingLabels={telephone:'international phone number',streetAddress:'street address',addressCountry:'country',addressLocality:'city'};
 return heading+`<dl class="strip"><div><dt>Website</dt><dd>Private · ${pages.length} ${pages.length===1?'page':'pages'}</dd></div>
 <div><dt>Scope</dt><dd>${details}</dd></div><div><dt>Candidate expires</dt><dd>${format(v.selected.expiresAt)}</dd></div></dl>
 ${commercial}
 ${operationsPanel(v,base,format)}
 ${cataloguePanel(v,base)}
 <section class="ledger"><div><p class="eyebrow">AURORA · SEO</p><h2>Search previews</h2>
 <p>Proposed titles, addresses and descriptions for approved pages. Search engines may display different text.</p>
 ${findings.filter(f=>f.code==='missing_page').map(f=>`<p>Missing page · ${e(f.page)}</p>`).join('')}
 ${limited?'':link(growthURL(base,v.version,'aurora'),'Check website quality')}</div>
 <ol class="results">${pages.map(p=>`<li><article id="search-${e(p.slug)}" tabindex="-1"><small>${e(p.canonical)}</small><h3>${e(p.title)}</h3><p>${e(p.description||'Description needed')}</p>
 ${limited?'':fixes(p,findings,base)}
 ${link(releaseURL(v.ctx.hotel.id,v.version,v.release,p.slug),'Review '+p.title)}</article></li>`).join('')}</ol></section>
 <section class="ledger"><div><p class="eyebrow">HORIZON · GEO</p><h2>Hotel identity</h2><p>Compare these proposed Hotel fields with the reviewed website. They cannot establish visibility in AI answers.</p>
 ${limited?'':link(growthURL(base,v.version,'horizon'),'Review discovery evidence')}</div>
 <div><p>${missing.length?'Still needed · '+e(missing.map(k=>missingLabels[k]||k).join(', ')):'Required fields present.'}</p>
 <pre>${e(JSON.stringify(structuredData,null,2))}</pre></div></section>
 ${travelerPanel(v,base)}
 <section class="ledger"><div><h2>Next decision</h2><p>Resolve pending items with the operator. Confirm domain control, TLS, independent acceptance and separate production authorization before opening access.</p>
 ${link(path+'&view=checks','Check release approvals')}</div></section>`;
}

function history(v,format){
 return `<div class="heading"><p class="eyebrow">${e(v.ctx.hotel.dna.name)} · Publishing</p><h1>Decision history</h1></div>
 <section class="ledger"><div><h2>Private releases</h2><p>Owner decisions appear here in reverse order. Deadlines and access changes can close a candidate before revocation.</p></div>
 ${v.events.length?`<ol>${v.events.slice().reverse().map(r=>`<li><div>${r.action==='stage'?'Staged privately':'Revoked'}<p>${format(r.at)}</p></div>
 <strong>V${r.version}</strong></li>`).join('')}</ol>`:'<p>No decisions recorded.</p>'}</section>`;
}
export function renderPublishing(v,view,csrf){
 const {hotel,draft}=v.ctx,base='/studio/project/'+hotel.id;
 const path=publishingURL(hotel.id,v.version),quality=qualityURL(base,v.version);
 const clock=new Intl.DateTimeFormat('en-GB',{timeZone:hotel.dna.timezone,dateStyle:'medium',timeStyle:'medium'});
 const format=t=>e(clock.format(t)+' · '+hotel.dna.timezone);
 return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
 <meta name="robots" content="noindex,nofollow"><title>${e(hotel.dna.name)} · Publishing · ${tabs[view]}</title>
 <link rel="stylesheet" href="/studio/website.css"><link rel="stylesheet" href="/studio/publishing.css"></head>
 <body class="publishing ${e(draft.collection)}${view==='launch'?' launch':''}"><a class="skip" href="#publishing">Skip to content</a>
 <div class="review"><a href="${base}">← Studio</a><span>Owner access · V${v.version}</span></div>
 <header class="mast"><a class="identity" href="${base}">ATELVIAN</a>
 <nav aria-label="Publishing">${Object.entries(tabs).map(([key,title])=>`<a href="${e(path+'&view='+key)}"${key===view?' aria-current="page"':''}>${title}</a>`).join('')}</nav></header>
 <main id="publishing">${view==='overview'?overview(v,path,csrf,format):view==='checks'?checks(v,quality):view==='launch'?launch(v,base,path,format):history(v,format)}</main>
 <footer><span>Public access disabled</span>${view==='checks'?'':link(quality,'Quality review')}${link(base,'Return to studio')}</footer></body></html>`;
}
