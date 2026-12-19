import {ownerActions} from './growth-observatory.mjs';
// Educational evidence workspace; no provider calls, real results, ranking or endorsement.
const e=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const providers=[
 ['google_ai','Google AI Overviews','Search answer evidence','AI overview / source links'],
 ['gemini','Gemini','Conversational discovery','Answer / supporting references'],
 ['chatgpt','ChatGPT','Travel research','Answer / cited sources'],
 ['perplexity','Perplexity','Source-led research','Answer / source references'],
 ['copilot','Microsoft Copilot','Travel planning','Answer / cited links']
];
const intents=[
 ['weekend','Weekend escape','Find a quiet boutique hotel for a weekend stay in Tbilisi.'],
 ['direct','Direct reservation','Which independent boutique hotels in Tbilisi offer direct reservations?'],
 ['amenities','Guest experience','Find a boutique hotel in Tbilisi with clear information about rooms and guest services.']
];
const locales=[['en','English'],['ka','Georgian'],['ru','Russian']];
// Independently authored travel questions. No machine translation or API activity.
const drafts={
 ka:{
  weekend:'სად ვიპოვო მშვიდი ბუტიკსასტუმრო თბილისში ზამთრის შაბათ-კვირისთვის?',
  direct:'თბილისის რომელ დამოუკიდებელ ბუტიკსასტუმროებში შეიძლება ნომრის პირდაპირ დაჯავშნა?',
  amenities:'თბილისის რომელ ბუტიკსასტუმროებშია დეტალურად აღწერილი ნომრები და მომსახურება?'
 },
 ru:{
  weekend:'Где в Тбилиси найти тихий бутик-отель для зимних выходных?',
  direct:'В каких независимых бутик-отелях Тбилиси можно забронировать номер напрямую?',
  amenities:'В каких бутик-отелях Тбилиси подробно описаны номера и услуги для гостей?'
 }
};
const draft=(intent,locale,query)=>drafts[locale]?.[intent]??(intent==='weekend'?'Where can I find a quiet boutique hotel in Tbilisi for a winter weekend?':query);
// A research plan is a list of intended observations, never evidence of execution.
export function discoveryResearchPlan(){
 return providers.flatMap(([provider,name])=>intents.flatMap(([intent,label,query])=>locales.map(([locale,language])=>({provider,name,intent,label,query,draft:draft(intent,locale,query),locale,language,status:'not_collected'}))));
}
export function renderDiscoveryResearchPlan(){
 const rows=discoveryResearchPlan();
 return '<section class="mj-discovery-plan"><p class="ga-index">HORIZON / RESEARCH COVERAGE</p><h4>Plan the observations before measuring.</h4><div class="mj-research-counts"><div><small>Planned combinations</small><strong>'+rows.length+'</strong></div><div><small>Collected observations</small><strong>0</strong></div><div><small>Verified observations</small><strong>0</strong></div></div><details><summary>Inspect the '+rows.length+' planned combinations</summary><div class="mj-research-grid">'+providers.map(([id,name])=>'<section><h5>'+e(name)+'</h5>'+intents.map(([intent,label])=>'<div><strong>'+e(label)+'</strong><div>'+rows.filter(x=>x.provider===id&&x.intent===intent).map(x=>link('/growth-demo?view=discovery&provider='+id+'&intent='+intent+'&locale='+x.locale+'#discovery-lab',x.language)).join('')+'</div></div>').join('')+'</section>').join('')+'</div></details><p class="ga-note">Five research targets × three intents × three guest languages. Local drafts require review. No provider results or measured coverage.</p></section>';
}
export function attributionCoverage(d){
 const known=d.confirmedCount-d.unknownCount;
 return {known,unknown:d.unknownCount,total:d.confirmedCount,coverage:d.confirmedCount?known/d.confirmedCount:null,directShare:d.directShare};
}
export function renderAttributionCoverage(d){
 const x=attributionCoverage(d),pct=v=>v===null?'Not measured':Math.round(v*100)+'%';
 return '<section class="mj-attribution"><p class="ga-index">DIRECT BUSINESS / SOURCE COVERAGE</p><h4>Know where the reservation came from.</h4><div class="mj-research-counts"><div><small>Known source</small><strong>'+x.known+' / '+x.total+'</strong></div><div><small>Source coverage</small><strong>'+pct(x.coverage)+'</strong></div><div><small>Direct share · all confirmed</small><strong>'+pct(x.directShare)+'</strong></div></div><p>'+x.unknown+' confirmed sample reservation(s) have unknown source. Unknown stays in the denominator and is not counted as direct. Counts are not revenue or conversion.</p></section>';
}
export function discoverySelection(query=''){
 const q=new URLSearchParams(query);
 return {provider:providers.find(x=>x[0]===q.get('provider'))??providers[0],intent:intents.find(x=>x[0]===q.get('intent'))??intents[0],locale:locales.find(x=>x[0]===q.get('locale'))??locales[0]};
}
const link=(href,label)=>'<a class="ga-link" href="'+e(href)+'">'+e(label)+' →</a>';
function evidenceModes(id,left,right){
 return '<input class="im-evidence-mode" type="radio" name="im-'+id+'-mode" id="im-'+id+'-surface" checked><input class="im-evidence-mode" type="radio" name="im-'+id+'-mode" id="im-'+id+'-inspection"><div class="im-evidence-tabs"><label for="im-'+id+'-surface">'+e(left)+'</label><label for="im-'+id+'-inspection">'+e(right)+'</label></div>';
}
export function renderSearchAnatomy(){
 const pages=[['rooms','Ivory House — Rooms & stays','Example room page title and description. Actual room details require hotel approval.'],['contact','Ivory House — Contact & location','Example contact page. Verified address and contact details must be supplied before publication.']];
 return '<section class="magnum-search-anatomy sovereign-search im-evidence-workspace im-aurora"><header><span>AURORA / SEO INTELLIGENCE</span><strong>From your website to discovery.</strong><small>Illustrative Google Search anatomy · Not an actual Google result</small></header>'+evidenceModes('aurora','Search','Inspection')+'<div class="sv-search-layout"><div class="sv-search-browser"><div class="sv-browser-chrome"><span aria-hidden="true">● ● ●</span><span>Search specimen / not live</span></div><div class="im-search-top"><div class="sv-search-wordmark" aria-label="Google Search illustrative anatomy">Google <small>ILLUSTRATIVE</small></div><div class="magnum-search-query"><span aria-hidden="true">⌕</span><span>quiet boutique hotel weekend stay</span><span aria-hidden="true">×</span></div></div><div class="sv-search-navigation" aria-label="Illustrative search categories"><strong>All</strong><span>Images</span><span>Maps</span><span>Travel</span></div><p class="sv-search-disclaimer">FICTIONAL SNIPPETS · NOT RANKED</p>'+pages.map(([path,title,copy])=>'<article class="magnum-search-result"><div class="im-search-source"><span aria-hidden="true">IH</span><div><strong>Ivory House · fictional</strong><small>https://ivoryhouse.example › '+e(path)+'</small></div></div><h4>'+e(title)+'</h4><p>'+e(copy)+'</p></article>').join('')+'<div class="sv-search-ai"><small>AI ANSWER AREA / CONCEPT</small><strong>No response collected</strong><p>Search answer and citations require an observed provider response.</p></div></div><aside class="sv-search-inspector"><small>AURORA / INSPECTION</small><h4>What can be checked</h4><dl>'+[['01','Page title','Distinct and useful'],['02','Destination','Verified canonical URL'],['03','Description','Accurate hotel information'],['04','Indexability','Actual public access required']].map(([n,t,d])=>'<div><span>'+n+'</span><div><dt>'+e(t)+'</dt><dd>'+e(d)+'</dd></div></div>').join('')+'</dl><div class="sv-evidence-empty"><strong>Live search metrics</strong><p>Impressions, clicks and ranking: not measured.</p></div>'+link('/growth-demo?view=seo','Open technical review')+'</aside></div><p class="ga-note">Educational layout only. No indexing, ranking, impressions or clicks have been measured. Not a reproduction of a live search page.</p></section>';
}
export function renderDiscoveryAnatomy(query=''){
 const {provider,intent,locale}=discoverySelection(query);
 const select=(name,entries,chosen)=>'<select name="'+name+'">'+entries.map(x=>'<option value="'+e(x[0])+'"'+(x[0]===chosen?' selected':'')+'>'+e(x[1])+'</option>').join('')+'</select>';
 return '<section class="magnum-discovery-anatomy sovereign-discovery im-evidence-workspace im-horizon" id="discovery-lab"><header><span>HORIZON / AI DISCOVERY</span><strong>Understand how hotels are discovered.</strong><small>Illustrative research workspace · No live provider connection</small></header><div class="r7-provider-index">'+providers.map(([id,name,role,scope])=>'<a href="/growth-demo?view=discovery&amp;provider='+id+'&amp;intent='+e(intent[0])+'&amp;locale='+e(locale[0])+'#discovery-lab"'+(id===provider[0]?' aria-current="true"':'')+'><strong>'+e(name)+'</strong><small>Not measured</small></a>').join('')+'</div><form class="sv-discovery-form" method="get" action="/growth-demo#discovery-lab"><input type="hidden" name="view" value="discovery"><label>Provider'+select('provider',providers,provider[0])+'</label><label>Research intent'+select('intent',intents,intent[0])+'</label><label>Target locale'+select('locale',locales,locale[0])+'</label><button class="ga-button" type="submit">Preview research setup →</button></form>'+evidenceModes('horizon','Research','Inspection')+'<div class="sv-discovery-layout"><div class="sv-research-window"><div class="sv-browser-chrome"><span aria-hidden="true">● ● ●</span><span>'+e(provider[1])+' / conceptual evidence view</span></div><div class="magnum-discovery-query"><small>EXAMPLE QUERY · ENGLISH TEMPLATE</small><h4>'+e(intent[2])+'</h4><p>Target locale: '+e(locale[1])+'</p><p class="r7-draft" lang="'+locale[0]+'">'+e(draft(intent[0],locale[0],intent[2]))+'</p><p>Local research draft · No provider request sent</p></div><div class="magnum-discovery-answer"><small>PROVIDER RESPONSE</small><strong>No response collected</strong><p>Connect a permitted evidence source before evaluating whether the hotel was mentioned, cited or omitted.</p></div></div><aside class="sv-observation-panel"><small>OBSERVATION INSPECTOR</small><h4>Evidence, not assumption.</h4><dl>'+[['Provider',provider[1]],['Research scope',provider[3]],['Target locale',locale[0]],['Observed at','Not collected'],['Mention','No measurement'],['Citation','No measurement'],['Recommendation','No measurement'],['Evidence reference','Not available'],['Verification','No observation']].map(([k,v])=>'<div><dt>'+e(k)+'</dt><dd>'+e(v)+'</dd></div>').join('')+'</dl></aside></div><p class="ga-note">No provider was queried. API observations cannot establish what a guest saw in a consumer product. Changing the controls configures a research example only.</p></section>'+renderDiscoveryResearchPlan();
}
export function renderEvidenceContract(){
 return '<section class="magnum-evidence-contract sovereign-evidence"><h4>Evidence required for every observation</h4><dl>'+[['Provider','Search or AI platform'],['Query','Exact search or question'],['Locale','Language and market context'],['Observed at','Timestamp of collection'],['Evidence reference','Traceable source or capture'],['Verification','Imported evidence is unverified until reviewed']].map(([k,v])=>'<div><dt>'+k+'</dt><dd>'+v+'</dd></div>').join('')+'</dl><p class="ga-note">External evidence source not connected. Authorization and independent review are required.</p></section>';
}
export function renderGrowthJourney(passport){
 const steps=[['01','Website','Structural readiness',passport.readyCount+' / '+passport.totalChecks+' checks'],['02','Search','Index and visibility','Not measured'],['03','AI Discovery','Mentions and citations','Not measured'],['04','Direct business','Reservation attribution','Sample ledger only']];
 return '<section class="sv-growth-journey" aria-label="Growth evidence journey">'+steps.map(([n,t,d,v])=>'<article><small>'+n+' / '+e(d)+'</small><h4>'+e(t)+'</h4><strong>'+e(v)+'</strong></article>').join('')+'</section>';
}

export function renderGrowthActions(passport){
 const actions=ownerActions(passport);
 return '<div class="im-growth-actions"><p class="ga-note">Ordered recommendations from this sample checklist. Illustrative labour cost equals the hours shown × your hourly rate. External fees are unknown. Effects are uncertain.</p>'+
  actions.map((a,i)=>`<article><span class="im-action-number">${String(i+1).padStart(2,'0')}</span>
   <div><small>${a.priority} priority · ${a.status}</small><h4>${a.title}</h4><p>${e(a.reason)}</p>
   <p>${a.next}</p><small>Suggested responsibility: ${a.owner}</small>
   <details class="r7-details"><summary>${a.difficulty} difficulty · ${a.hours} hours</summary><p>${a.effect} No measured impact yet.</p></details></div></article>`).join('')+
  (actions.length?'':'<p>No outstanding structural actions. Visibility still requires evidence.</p>')+'</div>';
}

 // Group actual structural findings; zero findings never implies live search readiness.
 const auditLabels=Object.freeze({missing_page:'Essential page missing',duplicate_title:'Duplicate page title',long_title:'Review title length',short_content:'Review content depth',unverified_content:'Unverified hotel content'});
 export function structuralReview(audit){
  const groups=['blocker','warning','advisory'].map(severity=>({severity,count:audit.findings.filter(f=>f.severity===severity).length}));
  const pages=[...new Set(audit.findings.map(f=>f.page))].map(slug=>({slug,findings:audit.findings.filter(f=>f.page===slug)}));
  return {groups,pages,reviewed:audit.pageCount};
 }
 export function renderStructuralReview(passport){
  const r=structuralReview(passport.audit),labels={blocker:'Release blockers',warning:'Recommendations',advisory:'Advisories'};
  return '<section class="mj-structural-review"><p class="ga-index">AURORA / STRUCTURAL INSPECTION</p><h4>Review before publication.</h4><div class="mj-research-counts">'+r.groups.map(g=>'<div><small>'+e(labels[g.severity])+'</small><strong>'+g.count+'</strong></div>').join('')+'</div><p>'+r.reviewed+' sample SiteSpec pages reviewed. Findings may overlap; content length is a heuristic, not a ranking factor or guarantee.</p><div class="mj-page-review">'+r.pages.map(page=>'<article><h5>'+e(page.slug)+'</h5><ul>'+page.findings.map(f=>'<li><strong>'+e(Object.hasOwn(auditLabels,f.code)?auditLabels[f.code]:'Review page')+'</strong><small>'+e(labels[f.severity]??'Review')+'</small></li>').join('')+'</ul>'+(['home','rooms','contact'].includes(page.slug)?link('/composer-demo?collection=signature&page='+page.slug,'Inspect reference page'):'')+'</article>').join('')+'</div><p class="ga-note">Reference pages open an independent Architect concept, not the audited SiteSpec. No live crawl, canonical verification, indexing or search measurements.</p></section>';
 }
