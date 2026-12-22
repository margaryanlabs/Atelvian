import {readFile} from 'node:fs/promises';
import {e,link} from './factory-revenue-format.mjs';
import {ownerURL} from './factory-owner.mjs';
import {profilePicture,slotPhoto} from './factory-profile-view.mjs';
import {qualityURL,qualityViews} from './factory-quality.mjs';
import {manualChecks,reviewProgress} from './factory-quality-review.mjs';

export const qualityCSS=await readFile(new URL('../public/factory-quality.css',import.meta.url),'utf8');
const levels={all:'All',blocker:'Blockers',review:'Review',note:'Notes'};
const labels={blocker:'Blocker',review:'Review',note:'Note'};
const row=(k,v)=>`<div><dt>${e(k)}</dt><dd>${e(v)}</dd></div>`;
const tab=(href,label,selected)=>`<a href="${e(href)}"${selected?' aria-current="page"':''}>${e(label)}</a>`;
const plural=(n,label)=>n+' '+label+(n===1?'':'s');
const recordLabels={issue:'Issue reported',pass:'Pass reported',under:'Under target',over:'Target missed'};
function summary(v,filter,url){
 const {totals:t,findings}=v;
 const shown=filter==='all'?findings:findings.filter(r=>r.level===filter);
 const first=findings[0];
 const title=t.blocker?plural(t.blocker,'blocker'):t.review?plural(t.review,'review item'):'No blocking findings';
 const lead=first?first.title+' · '+first.detail:'Check the independent observations before sharing a preview.';
 const remaining=Object.keys(manualChecks).length-Object.keys(v.observations.results).length;
 return `<section class="priority"><div><p class="eyebrow">First action</p><h2>${title}</h2>
 <p>${e(lead)}</p>${link(first?.href??url('evidence'),first?.action??'Inspect operator review')}</div>
 <dl>${row('Page copy reviewed',v.reviewed+' of '+v.pages.length)}${row('Approved rooms',v.rooms===null?'Unknown':v.rooms+' of '+v.declared)}
 ${row('Operator checks pending',remaining)}</dl></section>
 <section class="findings"><h2 tabindex="-1" id="findings">Findings</h2>
 <nav class="filters" aria-label="Filter findings">${Object.keys(levels).map(k=>tab(url('overview',k)+'#findings',levels[k]+' · '+t[k],filter===k)).join('')}</nav>
 ${shown.length?`<ol>${shown.map(r=>`<li><span class="eyebrow">${labels[r.level]}</span>
 <div><h3>${e(r.title)}</h3><p>${e(r.detail)}</p></div>${link(r.href,r.action)}</li>`).join('')}</ol>`:
 `<p class="empty">No matching findings. ${filter==='all'?'Manual review is still required.':link(url('overview')+'#findings','Show all findings')}</p>`}
 <p>Page structure, source availability and reported issues are checked against this saved version. Missing operator observations remain pending.</p></section>`;
}
function pages(v){
 return `<section class="register"><h2>${v.reviewed} of ${v.pages.length} pages reviewed</h2>
 <p>Copy approval applies to the saved page. Images, prices and hotel facts have separate permissions.</p>
 <ol>${v.pages.map(p=>`<li><div><p class="eyebrow">${p.checked?'Copy reviewed':'Copy pending'} · ${e(p.layout)}</p>
 <h3>${e(p.title)}</h3><p>${plural(p.covers,'cover image')} · ${p.hidden} hidden · ${p.omitted} unavailable</p>
 ${p.missingLinks?`<p>${plural(p.missingLinks,'link')} omitted in reviewed mode.</p>`:''}</div>
 <div class="actions">${link(p.preview,'Preview')}${p.reviewed?link(p.reviewed,'Reviewed view'):''}${link(p.proof,'Copy review')}${link(p.sections,'Sections')}</div></li>`).join('')}</ol></section>`;
}
function data(v){
 return `<section class="data"><div><h2>${v.active?'Private profile':'No active profile'}</h2>
 <p>${v.active?'Only current approvals are counted. Room inventory describes capacity. It does not check availability.':'Hotel data is withheld until a matching private profile and its permissions are available.'}</p>
 ${link(v.profileURL,v.profileURL.endsWith('/profile')?'Inspect profile':'Review draft')}</div>
 <dl>${row('Declared rooms',v.declared)}${row('Approved rooms',v.rooms??'Unknown')}
 ${row('Contact methods',v.contacts)}${row('Available photos',v.photoCount)}${row('Distinct images',v.unique)}</dl></section>
 <section class="register"><h2>Guest information</h2><p>Check the location, hotel policy, check-out and breakfast in each available language. No automatic translation is applied.</p>
 <ol>${v.languages.map(l=>`<li><div><h3 lang="${l.lang}">${({en:'English',ru:'Русский',ka:'ქართული',hy:'Հայերեն'})[l.lang]}</h3>
 <p>${l.missing.length?'Missing · '+e(l.missing.join(', ')):'All four facts available'} · ${plural(l.services,'service')}</p></div>
 ${link(l.url,'Open guide · '+l.lang.toUpperCase())}</li>`).join('')}</ol></section>`;
}
function evidence(v,template,timing,publishing){
 const {pending,issues,passed,total,next}=reviewProgress(v.observations);
 const actions=[...issues,...pending];
 const onward=next?link('#check-'+next,'Review '+manualChecks[next]):
  publishing?link(publishing+'&view=checks','Review release checks'):'';
 const recipient=v.observations.results.recipient?.result;
 const progress=`<div class="review-progress">
 <p class="eyebrow">Website review</p><h3>${passed.length} of ${total} passed</h3>
 <progress aria-label="Website review" value="${passed.length}" max="${total}">${passed.length} / ${total}</progress>
 <p>${issues.length} to revisit · ${pending.length} pending</p>
 ${onward}
 </div>`;
 const {status,results}=v.observations;
 const explanation=status==='invalid'?'The retained record is invalid, expired or no longer matches. Recheck the protected file.':
  status==='reported'?'These observations were supplied by an operator. Keep supporting records with the private project.':
  'No current observations. Screen emulation does not confirm performance on physical devices.';
 return `<section class="evidence">${timing}<h2 id="independent">Independent checks</h2><p>${explanation}</p>
 ${progress}
 ${timing?'<p>Verify the timing reference and record the operator’s result separately. Automated trials do not count.</p>':'<p>Time the complete session with assets prepared. The target is under 15 minutes.</p>'}
 <dl>${[...actions,...passed].map(key=>{
  const measured=results[key];
  return `<div id="check-${key}" tabindex="-1"><dt>${manualChecks[key]}</dt><dd>${measured?.ms?e(measured.ms/1000)+' s · ':''}${recordLabels[measured?.result]??'Pending'}</dd></div>`;
 }).join('')}</dl>
 <h3>Sharing the preview</h3>
 <p>Check the intended recipient separately before sharing. Website checks alone cannot authorize contact.</p>
 <dl><div id="check-recipient" tabindex="-1"><dt>${manualChecks.recipient}</dt><dd>${recordLabels[recipient]??'Pending'}</dd></div></dl>
 ${template?`<details><summary>Prepare a review record</summary>
 <p>Copy this pending template for the trusted operator. Record findings and evidence references in the protected project folder. This page cannot save or approve a review.</p>
 <label>Current version template<textarea readonly spellcheck="false" rows="10">${e(JSON.stringify(template,null,2))}</textarea></label></details>`:
 '<p>A matching private profile is required for a review record.</p>'}
 <p>Operator observations never authorize publication, outreach, payments or activation.</p></section>`;
}
export function renderQuality(v,selection,profile,owner,template,publishing=null,timing=''){
 const {view,filter}=selection;
 const url=(key,level)=>qualityURL(v.base,v.version,key,level);
 const image=view==='overview'&&slotPhoto(profile,'hero')?profilePicture(profile,'hero'):'';
 const body=view==='overview'?summary(v,filter,url):view==='pages'?pages(v):view==='profile'?data(v):evidence(v,template,timing,owner?publishing:null);
 return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
 <meta name="robots" content="noindex,nofollow"><title>${e(v.name)} · Quality review · ${qualityViews[view]}</title>
 <link rel="stylesheet" href="/studio/website.css"><link rel="stylesheet" href="/studio/quality.css"></head>
 <body class="quality ${e(v.collection)}"><a class="skip" href="#quality">Skip to content</a>
 <div class="review"><a href="${e(v.base)}">← Studio</a><span>Private draft · V${v.version}</span></div>
 <header class="mast"><a class="identity" href="${e(v.base)}">ATELVIAN</a>
 <nav aria-label="Quality review">${Object.entries(qualityViews).map(([key,label])=>tab(url(key),label,view===key)).join('')}</nav></header>
 <main id="quality"><div class="title${image?' illustrated':''}"><div><p class="eyebrow">Quality review · ${e(v.city)}</p>
 <h1>${e(view==='overview'?v.name:qualityViews[view])}</h1>
 <p>${view==='overview'?plural(v.pages.length,'saved page'):e(v.name)} · ${e(v.collection)} · Private preview only</p></div>${image}</div>
 ${body}</main><footer><span>Public access disabled</span>${owner&&publishing?link(publishing,'Publishing'):''}${owner?link(ownerURL(v.base,v.version),'Owner overview'):''}${link(v.base,'Return to studio')}</footer></body></html>`;
}
