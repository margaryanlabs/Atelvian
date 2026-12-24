import {readFile} from 'node:fs/promises';
import {buildGrowthPassport} from './growth-passport.mjs';
import {slotPhoto,profilePicture} from './factory-profile-view.mjs';
import {scopedEvidence,growthActions,technicalPanel,researchPanel,measurementPanel,paidPanel} from './private-growth-report.mjs';

export const growthCSS=await readFile(new URL('../public/factory-growth.css',import.meta.url),'utf8');
const views={overview:'Overview',aurora:'AURORA',horizon:'HORIZON',actions:'Actions',history:'History'};
const titles={aurora:'Website readiness',horizon:'AI discovery',actions:'Action plan',history:'Change history'};
const e=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const growthURL=(base,version,view='overview')=>base+'/growth?version='+version+'&view='+view;
const link=(url,label)=>`<a class="destination" href="${e(url)}">${e(label)}<span class="arrow" aria-hidden="true"></span></a>`;
const rows=items=>`<dl>${items.map(([k,v])=>`<div><dt>${e(k)}</dt><dd>${e(v)}</dd></div>`).join('')}</dl>`;
const date=at=>new Date(at).toISOString().slice(0,16).replace('T',' ')+' UTC';
const percent=n=>n==null?'Unavailable':Number(n.toFixed(1))+'%';
const sample=r=>r.comparable?`${r.mentions} of ${r.comparable} comparable answers · 95% interval ${percent(100*r.interval.lower)}–${percent(100*r.interval.upper)}`:'No comparable answers';
const finding={
 missing_page:'Essential page missing',short_content:'Brief page copy',long_title:'Long title',
 duplicate_title:'Repeated title',unverified_content:'Provisional text'
};
export function growthSelection(params,version){
 const view=params.get('view')??'overview';
 if(!Object.hasOwn(views,view)||[...params.keys()].some(k=>!['version','view'].includes(k)||params.getAll(k).length!==1))
  return {status:400,message:'Invalid growth view.'};
 if(!Number.isSafeInteger(version)||version<1||params.get('version')!==String(version))
  return {status:409,message:'Open Growth Observatory from the latest draft.'};
 return {status:200,view};
}

function overview({audit,actions,url,evidence}){
 const first=actions[0],blockers=audit.findings.filter(f=>f.severity==='blocker').length;
 return `<section class="lead"><div><p class="eyebrow">First priority · ${e(first.owner)}</p>
 <h2>${e(first.title)}</h2><p>${e(first.next)}</p></div>${link(url('actions'),'Review all actions · '+actions.length)}</section>
 <div class="split"><section><p class="eyebrow">AURORA · SEO</p><h2>Hotel website</h2>
 <p>${audit.pageCount} saved pages · ${blockers} blocking findings. Search traffic and indexing remain unknown.</p>
 ${link(url('aurora'),'Review website')}</section>
 <section><p class="eyebrow">HORIZON · GEO</p><h2>AI discovery</h2>
 <p>${evidence?.api?e('Unverified API sample · '+date(evidence.api.completedAt)+(evidence.api.stale?' · Historical only. ':'. ')+sample(evidence.api)):'No API samples supplied. Review the questions guests might ask when comparing hotels.'}</p>
 ${link(url('horizon'),'Explore discovery')}</section></div>
 <section><h2>Booking acquisition</h2>
 <dl>${paidPanel(evidence?.paid)}</dl></section>`;
}

function aurora({audit,checks,evidence,base,draft}){
 const groups=new Map();
 for(const f of audit.findings){
  if(!groups.has(f.page))groups.set(f.page,[]);
  groups.get(f.page).push(finding[f.code]+' · '+f.severity);
 }
 return `<section><h2>${audit.pageCount} saved pages</h2><p>${audit.findings.length} findings in the current draft. Check guest-facing details before release.</p>
 ${[...groups].map(([slug,items])=>{
  const page=draft.pages.find(p=>p.slug===slug);
  const href=page?'?page='+slug+'#page-editor':draft.pages.length<30?'?new='+slug+'#page-editor':'#review';
  return `<div class="issue">${link(base+href,page?.title??'Missing · '+slug)}<p>${e(items.join(' / '))}</p></div>`;
 }).join('')}</section>
 <section><h2>Release checks</h2><p>Readiness is based on the private draft. Listing verification, rankings and Core Web Vitals are unavailable.</p>
 ${rows(checks.map(x=>[x.title,x.detail]))}</section>
 ${technicalPanel(evidence?.site)||'<section><h2>Public website</h2><p>No website capture supplied. Crawler rules, sitemap and Hotel structured data are unknown.</p></section>'}`;
}

function horizon({evidence,hotel}){
 const api=evidence?.api,peers=evidence?.peers??[],d=evidence?.diagnosis;
 const details=api?`<section><h2>Guest intent</h2>
 <p>${e(api.market)} · ${e(api.season)} · ${e(api.locale)}. Weighted answer presence · ${percent(api.demand.weightedPresencePercent)}. Weighted share of named mentions · ${percent(api.demand.weightedNamedSharePercent)}. Both estimates use the frozen intent weights. Presence counts answers. Share counts the hotel and other distinct names in each answer.</p>
 ${rows(api.demand.intents.map(i=>[i.intent,'Answer presence · '+percent(i.answerPresencePercent)+' / Share of named mentions · '+percent(i.namedEntitySharePercent)]))}
 <details class="series"><summary>Evidence by question · ${api.perQuestion.length}</summary>
 <p>Questions follow the original order. Wilson intervals describe the sample. Repeatability estimates how consistently pairs of answers agree about a mention, including repeated absence. It uses a 0–100 scale.</p>
 ${rows(api.perQuestion.map((q,i)=>['Question '+(i+1),sample(q)+' · '+(q.answers-q.comparable)+' excluded · Repeatability '+(q.repeatability??'unavailable')]))}</details>
 </section><section><h2>Other names in answers</h2>
 <p>Up to ten other names in comparable answers. Names can overlap. Counts cannot establish hotel market share.</p>
 ${api.competitors.length?rows(api.competitors.map(c=>[c.name,c.observations+' of '+api.comparable])):'<p>No other names observed in comparable answers.</p>'}</section>`:'';
 return `<section><h2>Evidence</h2><dl>${measurementPanel(evidence)}</dl>
 <p>Consumer results in ChatGPT, Gemini, AI Overviews, Perplexity and Copilot remain unmeasured. No live requests were made.</p></section>
 ${details}${peers.length?`<section><h2>Matched API samples</h2>
 <p>Unverified imports for the same questions and sampling rules. Models and collection times may differ. Samples older than seven days are historical only.</p>
 ${rows([api,...peers].map(r=>[r.label+' · '+r.model,date(r.completedAt)+' · '+sample(r)+(r.stale?' · Historical only':'')]))}
 ${d?`<p>Commercial mention rates differ by ${e(d.spread)} percentage points across recent samples. The cause is unknown. ${e(d.falsification)}</p>`:''}</section>`:''}
 <section><h2>Guest questions</h2>${researchPanel(hotel.dna)||'<p>Hotel name and city required.</p>'}</section>`;
}

function actionsView({actions,base}){
 return `<section class="plan"><p>Illustrative effort for each task. Enter a local hourly rate in the owner report to estimate labour costs. External fees excluded. Effects are uncertain.</p>
 ${link(base+'/report#estimates','Estimate labour costs')}
 <ol>${actions.map(a=>`<li><div><p class="eyebrow">${e(a.priority)} priority · ${e(a.status)}</p><h3>${e(a.title)}</h3>
 <p>${e(a.owner)} · ${e(a.difficulty)} difficulty · ${e(a.hours)} h</p></div>
 <div><p>${e(a.reason)}</p><p><strong>Next step</strong> · ${e(a.next)}</p><p>${e(a.effect)}</p></div></li>`).join('')}</ol>
 ${link(base+'#review','Check saved pages')}</section>`;
}
function historyView({history,evidence}){
 const timeline=evidence?.timeline??[];
 const changes=diff=>{
  if(!diff)return 'First draft in this window';
  const edits=[];
  for(const [key,label] of [['added','New'],['removed','No longer flagged'],['returned','Returned']]){
   for(const item of diff[key]){
    const [slug,code]=item.split('/');
    edits.push(label+' · '+slug+' / '+finding[code]);
   }
  }
  return edits.join('\n')||'No change in findings';
 };
 const changed=r=>!r.changes||Object.values(r.changes).some(xs=>xs.length);
 const entry=r=>['Version '+r.version+(r.at?' · '+date(r.at):''),r.pageCount+' pages · '+r.count+' findings · '+r.blockers+' blockers\n'+changes(r.changes)];
 const quiet=history.filter((r,i)=>i>0&&!changed(r));
 return `<section><h2>Saved drafts</h2><p>Up to 12 recent versions. A flag can disappear when a page is removed. Changes here do not measure search performance.</p>
 ${rows(history.filter((r,i)=>!i||changed(r)).map(entry))}
 ${quiet.length?`<details class="series"><summary>Other versions with unchanged findings · ${quiet.length}</summary>${rows(quiet.map(entry))}</details>`:''}</section>
 <section><h2>API mention history</h2>${timeline.length?`<p>Unverified imports · ${e(evidence.api.label)} · ${e(evidence.api.model)} · ${e(evidence.api.mode)} · ${e(evidence.api.locale)}. Change from the previous matched sample in percentage points. No causal attribution.</p>
 ${rows(timeline.toReversed().map(r=>[date(r.completedAt),sample(r)+' · '+(r.answers-r.comparable)+' excluded'+(r.change?.delta!=null?'\n'+(r.change.delta*100).toFixed(1)+' pp · '+r.change.direction:'')]))}`:'<p>No comparable measurement history supplied.</p>'}</section>`;
}

export function renderGrowth({hotel,draft,profile,view,history,evidence,now}){
 const {dna,id}=hotel,base='/studio/project/'+id,url=k=>growthURL(base,draft.version,k);
 const scoped=scopedEvidence(hotel,draft,evidence,now);
 const passport=buildGrowthPassport({spec:draft});
 if(profile?.state==='active'&&profile.propertyId!==id)throw Error('Profile mismatch');
 if(view==='history'&&(history?.[0]?.version!==draft.version||history.some(r=>r.propertyId!==id)))throw Error('History mismatch');
 const ctx={...passport,hotel,base,draft,history,url,evidence:scoped,actions:growthActions(passport,scoped)};
 const body=({overview,aurora,horizon,history:historyView,actions:actionsView})[view](ctx);
 const image=view==='overview'&&profile?.state==='active'&&slotPhoto(profile,'hero')?profilePicture(profile,'hero'):'';
 const heading=view==='overview'?dna.name:titles[view];
 return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
 <meta name="robots" content="noindex,nofollow"><title>${e(dna.name)} · Growth Observatory · ${e(views[view])}</title>
 <link rel="stylesheet" href="/studio/website.css"><link rel="stylesheet" href="/studio/growth.css"></head>
 <body class="growth ${e(draft.collection)}"><a class="skip" href="#growth">Skip to content</a>
 <div class="review"><a href="${e(base)}">← Studio</a><span>Private · V${draft.version}</span></div>
 <header class="mast"><a class="identity" href="${e(url('overview'))}">ATELVIAN</a>
 <nav aria-label="Growth Observatory">${Object.entries(views).map(([k,v])=>`<a href="${e(url(k))}"${k===view?' aria-current="page"':''}>${v}</a>`).join('')}</nav></header>
 <main id="growth"><div class="heading${image?' illustrated':''}"><div><p class="eyebrow">Growth Observatory${view==='overview'?'':' · '+e(views[view])}</p>
 <h1>${e(heading)}</h1><p>${view==='overview'?'':e(dna.name)+' · '}${e(dna.city)} · ${e(dna.country)} · ${e(dna.roomCount)} rooms</p></div>${image}</div>
 ${view==='horizon'||view==='overview'?`<p class="sample-scope"><strong>AI visibility</strong> ${scoped?.api?scoped.api.stale?'Historical only · Unverified API sample':'Unverified API sample':'Not measured'} · Consumer results unknown</p>`:''}
 ${body}</main><footer><span>${e(dna.name)}</span>${link(base+'/report','Owner report')}</footer></body></html>`;
}
