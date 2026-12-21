import {navigationNames,editions} from './design-library.mjs';
import {readFile} from 'node:fs/promises';
import {historySize} from './site-history.mjs';
import {sectionTypes,photoSubjects} from './site-sections.mjs';
import {collections} from './collections.mjs';
import {profilePicture,slotPhoto} from './factory-profile-view.mjs';
import {e,hidden,link} from './factory-revenue-format.mjs';
import {qualityURL} from './factory-quality.mjs';

export const historyCSS=await readFile(new URL('../public/factory-decision.css',import.meta.url),'utf8')+
 await readFile(new URL('../public/factory-history.css',import.meta.url),'utf8');
const design=id=>e(collections.find(c=>c.id===id)?.name??id);
const quantity=(n,word)=>n+' '+word+(n===1?'':'s');
const path=(v,page=1)=>'/studio/project/'+v.propertyId+'/history?version='+v.version+(page===1?'':'&page='+page);
const compare=(v,source)=>path(v)+'&source='+source;

function shell(hotel,v,collection,body){
 const base='/studio/project/'+hotel.id;
 const page=v.source?1+Math.floor((v.version-v.source)/historySize):v.page;
 const back=path(v,page);
 return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
 <meta name="robots" content="noindex,nofollow"><title>${e(hotel.dna.name)} · ${v.source?'Compare V'+v.source:'Website history'}</title>
 <link rel="stylesheet" href="/studio/website.css"><link rel="stylesheet" href="/studio/history.css"></head>
 <body class="history ${e(collection)}"><a class="skip" href="#main">Skip to content</a>
 <div class="review"><a href="${base}">← Studio</a><span>Owner access · Private draft</span></div>
 <header class="mast"><a class="identity" href="${base}">ATELVIAN</a><nav aria-label="Website history">
 <a href="${e(back)}"${v.source?'':' aria-current="page"'}>Versions</a>
 ${v.source?`<a href="${e(compare(v,v.source))}" aria-current="page">Compare V${v.source}</a>`:''}
 <a href="${e(qualityURL(base,v.version))}">Quality review</a></nav></header>
 <main id="main">${body}</main>
 <footer><span>${e(hotel.dna.name)}</span>${v.source?link(back,'All versions'):''}${link(base,'Return to editor')}</footer></body></html>`;
}

export function renderHistory(hotel,draft,v,profile){
 const fmt=new Intl.DateTimeFormat('en-GB',{timeZone:hotel.dna.timezone,dateStyle:'medium',timeStyle:'short'});
 const photo=slotPhoto(profile,'hero')?profilePicture(profile,'hero'):'';
 const base='/studio/project/'+hotel.id;
 const list=v.entries.map(r=>`<li>
  <span class="number">V${r.version}</span>
  <div><h3>${e(r.title)}</h3><p>${design(r.collection)} · ${quantity(r.count,'page')}</p></div>
  ${r.at?`<time datetime="${e(r.at)}">${e(fmt.format(new Date(r.at)))}</time>`:'<span>Time unavailable</span>'}
  ${r.version===v.version?'<strong>Current draft</strong>':link(compare(v,r.version),'Compare V'+r.version)}</li>`).join('');
 return shell(hotel,v,draft.collection,`<section class="intro${photo?' illustrated':''}"><div>
  <p class="eyebrow">${e(hotel.dna.name)} · ${e(hotel.dna.city)}</p>
  <h1>Website history</h1><p>Compare any saved version with the current draft. Restoring saves a new draft and keeps the original versions.</p>
  ${link(base+'/website?page='+(draft.pages.find(p=>p.slug==='home')??draft.pages[0]).slug+'&version='+v.version,'Open current site · V'+v.version)}
 </div>${photo}</section>
 <section class="timeline"><div class="bar"><h2>Saved versions</h2><span>${e(hotel.dna.timezone)} · Page ${v.page} of ${v.pages}</span></div>
 <ol>${list}</ol>
 ${v.version===1?'<p class="empty">Your first draft is saved. Save an edit to compare versions.</p>':''}
 ${v.pages>1?`<div class="pager">${v.page>1?link(path(v,v.page-1),'Newer versions'):''}${v.page<v.pages?link(path(v,v.page+1),'Older versions'):''}</div>`:''}</section>`);
}
function section(row,position){
 if(!row)return '<p>Absent</p>';
 const extra=row.subject?' · '+photoSubjects[row.subject]:row.target?' · Links to /'+row.target:'';
 return `<p>${position} · ${e(sectionTypes[row.kind].name)} · ${row.hidden?'Hidden':'Visible'}${e(extra)}</p>
 <strong>${e(row.title)}</strong>${row.body?`<p class="copy">${e(row.body)}</p>`:''}`;
}
function side(title,body){
 return `<div><p class="eyebrow">${title}</p>${body}</div>`;
}
function detail(v,p,open){
 const page=(row,position)=>row?`<h3>${e(row.title)}</h3>
 <p>Position ${position} · ${e(row.layout)} · ${quantity(row.sections?.length??0,'section')}</p>
 <p class="copy">${e(row.body)}</p>`:'<p>Page absent</p>';
 const pair=(left,right)=>`<div class="pair">${side('Current · V'+v.version,left)}${side('Selected · V'+v.source,right)}</div>`;
 const rows=p.sections.map(s=>pair(section(s.current,s.from),section(s.source,s.to))).join('');
 return `<details class="difference"${open?' open':''}><summary><span>/${e(p.id)}</span><strong>${p.changes.join(' · ')||'Unchanged'}</strong></summary>
 ${pair(page(p.current,p.from),page(p.source,p.to))}
 ${rows?`<h3 class="subhead">Changed sections</h3>${rows}`:''}
 ${p.source?link(compare(v,v.source)+'&preview='+p.id,'Preview /'+p.id+' · V'+v.source):''}</details>`;
}
export function renderComparison(hotel,v,csrf){
 const href=compare(v,v.source);
 const first=v.pages.find(p=>p.changes.length);
 const intro=`<section class="heading"><p class="eyebrow">${e(hotel.dna.name)} · Website history</p>
 <h1>Compare versions</h1><p>Changes are shown from the current draft to the selected version.</p></section>
 <section class="contrast" aria-label="Version comparison">
 ${side('Current draft',`<h2>V${v.version}</h2><p>${design(v.current.collection)} · ${navigationNames[v.current.navigation??'auto']} navigation · ${editions[v.current.edition??'classic']} · ${quantity(v.current.pages.length,'page')}</p>`)}
 ${side('Selected version',`<h2>V${v.source}</h2><p>${design(v.selected.collection)} · ${navigationNames[v.selected.navigation??'auto']} navigation · ${editions[v.selected.edition??'classic']} · ${quantity(v.selected.pages.length,'page')}</p>`)}
 </section>`;
 const title=v.changed?(v.count?quantity(v.count,'page')+' changed':v.current.collection!==v.selected.collection?'Design collection changed':v.current.edition!==v.selected.edition?'Site details changed':'Navigation changed'):'Versions match';
 const differences=`<section class="changes"><div class="bar"><h2>${title}</h2>
 ${link(href+'&preview='+(v.selected.pages.find(p=>p.slug==='home')??v.selected.pages[0]).slug,'Preview selected site')}</div>
 <p>Previews use currently permitted hotel data when the collection matches. Past photos, rates and approvals are never restored.</p>
 ${v.pages.map(p=>detail(v,p,p===first)).join('')}</section>`;
 const decision=v.changed&&!v.stamp?
  '<p class="empty">This collection needs current profile approval and access. Choose a version with the original collection or ask the operator to check access.</p>':
  v.changed?`<section class="decision"><div><p class="eyebrow">Owner decision</p><h2>Restore V${v.source}</h2>
 <p>This creates V${v.version+1}. Earlier versions stay in history. Review the new draft again before staging it. An existing candidate will stop opening.</p></div>
 <form method="post" action="${e(href)}">${hidden('csrf',csrf)}${hidden('stamp',v.stamp)}
 <label><input type="checkbox" name="confirm" value="yes" required><span>Restore V${v.source} as a new private draft.</span></label>
 <button>Save as V${v.version+1}</button></form></section>`:
 '<p class="empty">The same content and design are already saved. No new version is needed.</p>';
 return shell(hotel,v,v.current.collection,intro+differences+decision);
}
