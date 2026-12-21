import {handoffPanel} from './presentation-handoff.mjs';
import {readFile} from 'node:fs/promises';
import {e,link,hidden} from './factory-revenue-format.mjs';
import {profilePicture,slotPhoto} from './factory-profile-view.mjs';
import {requiredGrants,publishingURL,releaseURL} from './factory-release.mjs';
import {qualityURL} from './factory-quality.mjs';

export const publishingCSS=await readFile(new URL('../public/factory-decision.css',import.meta.url),'utf8')+
 await readFile(new URL('../public/factory-publishing.css',import.meta.url),'utf8');
const tabs={overview:'Overview',checks:'Checks',history:'History'};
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
 const {gates,grants,template}=v.assessment;
 const row=([title,ok,detail])=>`<li><div>${e(title)}${!ok&&detail?`<p>${e(detail)}</p>`:''}</div><strong>${ok?'Recorded':'Pending'}</strong></li>`;
 return `<div class="heading"><p class="eyebrow">${e(v.ctx.hotel.dna.name)} · Publishing</p><h1>Release checks</h1></div>
 <section class="ledger"><div><h2>Hotel review</h2><p>Check the approved website, hotel facts and independent operator observations.</p>
 ${link(quality,'Quality review')}</div><ul>${gates.map(row).join('')}</ul></section>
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
 <body class="publishing ${e(draft.collection)}"><a class="skip" href="#publishing">Skip to content</a>
 <div class="review"><a href="${base}">← Studio</a><span>Owner access · V${v.version}</span></div>
 <header class="mast"><a class="identity" href="${base}">ATELVIAN</a>
 <nav aria-label="Publishing">${Object.entries(tabs).map(([key,title])=>`<a href="${e(path+'&view='+key)}"${key===view?' aria-current="page"':''}>${title}</a>`).join('')}</nav></header>
 <main id="publishing">${view==='overview'?overview(v,path,csrf,format):view==='checks'?checks(v,quality):history(v,format)}</main>
 <footer><span>Public access disabled</span>${view==='checks'?'':link(quality,'Quality review')}${link(base,'Return to studio')}</footer></body></html>`;
}
