import {buildSearchArtifacts} from './growth.mjs';
import {inspectHotelArtifacts,renderPublicationReport,renderOwnerSummary} from './growth-observatory.mjs';
import {renderSearchAnatomy,renderDiscoveryAnatomy,renderEvidenceContract,renderGrowthActions,renderAttributionCoverage,renderStructuralReview} from './magnum-growth-evidence.mjs';
import {renderOverview} from './growth-overview.mjs';
import {buildGrowthPassport} from './growth-passport.mjs';
import {distributionSummary} from './distribution.mjs';
const e=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const views=[
 ['overview','Overview','Growth Observatory','Structural checks','See which hotel details need attention before publication.'],
 ['seo','AURORA / SEO','Search visibility','Search preview','Inspect a sample listing. Rankings and traffic are unmeasured.'],
 ['discovery','HORIZON / AI Discovery','AI discovery','Simulation','Choose a provider and question. No live answers or citations.'],
 ['direct','Direct business','Booking sources','Sample ledger','Compare booking channels. Unknown sources stay in the total.'],
 ['report','Action plan','Owner action plan','Suggested priorities','Review what to change first and why it matters.']
];
const sampleSpec={collection:'signature',pages:[
 {slug:'home',title:'Ivory House',body:'A fictional hotel design concept. Hotel details require owner approval.'},
 {slug:'rooms',title:'Rooms & suites',body:'Room details and availability will be supplied by the hotel.'},
 {slug:'contact',title:'Contact',body:'Official contact details will be supplied by the hotel.'}
]};
const range={arrival:'2027-01-01',departure:'2027-02-01'};
// Explicit fixture ledger, not measured commercial activity.
const fixture=[['direct_website',18000],['direct_phone',24000],['walk_in',12000],['ota',32000],['unknown',10000]].map(([channel,total])=>({channel,total,paid:0,currency:'GEL',arrival:'2027-01-10',status:'confirmed'}));
export function growthPreviewData(){
 const passport=buildGrowthPassport({spec:sampleSpec});
 const distribution=distributionSummary({reservations:{ledger:()=>fixture},foundation:{getHotel:()=>({dna:{currency:'GEL'}})}},{userId:'sample'},'sample',range);
 return {passport,distribution,search:buildSearchArtifacts(sampleSpec),inspection:inspectHotelArtifacts(null),observations:[],fusionConnected:false};
}
const link=(href,label,cls='ga-button')=>'<a class="'+cls+'" href="'+e(href)+'">'+e(label)+'</a>';
const metric=(name,value,note)=>'<article class="growth-metric"><small>'+e(name)+'</small><strong>'+e(value)+'</strong><p>'+e(note)+'</p></article>';
const panel=(title,body)=>'<section class="growth-panel"><h2>'+e(title)+'</h2>'+body+'</section>';
const items={missing_page:'Add essential page',duplicate_title:'Use a distinct page title',long_title:'Review title length',short_content:'Expand useful page content',unverified_content:'Confirm hotel information'};
const channels={direct_website:'Website',direct_phone:'Telephone',walk_in:'Walk-in',ota:'Online travel agency',other:'Other',unknown:'Unknown'};
const pct=x=>x===null?'Not measured':Math.round(x*100)+'%';
export function renderGrowthExperience(query=''){
 const q=new URLSearchParams(query),view=views.find(v=>v[0]===q.get('view'))??views[0],data=growthPreviewData(),p=data.passport,d=data.distribution;
 const readiness='<div class="growth-checks">'+p.checks.map(x=>'<article><span class="growth-state '+(x.ready?'growth-ready':'')+'">'+(x.ready?'Ready in sample':'Needs attention')+'</span><h3>'+e(x.title)+'</h3><p>'+e(x.detail)+'</p></article>').join('')+'</div>';
 const metrics='<div class="growth-metrics">'+metric('Readiness checks',p.readyCount+' / '+p.totalChecks,'Structural checklist, not a ranking')+metric('Pages reviewed',p.audit.pageCount,'Sample SiteSpec')+metric('Live visibility','Not connected','No verified search data')+'</div>';
 const findings='<div class="growth-findings">'+p.audit.findings.map(f=>'<article><div><strong>'+e(items[f.code]??'Review page')+'</strong><small>'+e(f.page)+'</small></div><span>'+e(f.severity==='blocker'?'Before publication':f.severity==='warning'?'Recommended':'Advisory')+'</span></article>').join('')+'</div>';
 const chart='<div class="growth-bars" role="group" aria-label="Sample confirmed reservations by source">'+d.channels.map(c=>'<div><span>'+e(channels[c.channel])+'</span><meter aria-label="'+e(channels[c.channel])+' confirmed bookings" min="0" max="'+Math.max(1,d.confirmedCount)+'" value="'+c.count+'">'+c.count+'</meter><strong>'+c.count+'</strong></div>').join('')+'</div>';
 let body='';
 if(view[0]==='overview')body=renderOverview(p)+panel('Hotel AI Passport',readiness)+panel('Direct business',chart+link('/growth-demo?view=direct','Explore the sample ledger','ga-link'));
 if(view[0]==='seo')body=renderSearchAnatomy()+panel('Publication & local search',renderPublicationReport(data))+metrics+panel('Website review',renderStructuralReview(p)+'<details class="r7-details"><summary>Finding details</summary>'+findings+'</details>'+'<p class="ga-note">This reviews page structure and sample copy, not a crawl of a live website.</p>'+link('/composer-demo','Refine website concept'))+panel('Publication readiness',readiness);
 if(view[0]==='discovery')body=renderDiscoveryAnatomy(query)+renderEvidenceContract()+'<div class="growth-metrics">'+metric('Verified observations','Not connected','No measured sample')+metric('AI mentions','Not measured','Evidence required')+metric('AI citations','Not measured','Evidence required')+'</div>'+panel('AI discovery readiness',readiness)+panel('Evidence connection','<p>A versioned observation contract has been prepared. No external service is connected or selected.</p><p>Future evidence must include provider, query, locale, observation time and a source reference. Import does not establish independent verification.</p>'+link('/request-demo','Request a personal presentation','ga-button ga-secondary'));
 if(view[0]==='direct')body='<div class="growth-metrics">'+metric('Direct share',pct(d.directShare),'Five fictional confirmed reservations')+metric('Direct reservations',d.directCount,'Includes website, phone and walk-in')+metric('Unknown source',d.unknownCount,'Attribution incomplete')+'</div>'+panel('Reservation sources',renderAttributionCoverage(d)+chart+'<p>Sample arrivals: January 2027. Source attribution is staff-entered in the reference engine. Not actual conversion, revenue or savings.</p>')+panel('Explore your economics','<p>Estimate possible commission savings under your own assumptions.</p>'+link('/#l16','Open the scenario calculator'));
 if(view[0]==='report')body=panel('Your prioritized action plan',renderGrowthActions(p)+link('/composer-demo','Open Website Studio')+' '+link('/request-demo','Discuss your next steps','ga-link'))+panel('Owner report',renderOwnerSummary(data))+panel('Evidence & limitations','<p>Source: private illustrative SiteSpec and a synthetic reservation ledger. No search provider data, live indexing, actual guest records or measured commission savings.</p><p>Readiness is not a forecast of placement in Google, ChatGPT or other platforms.</p>');
 const nav='<nav class="growth-nav" aria-label="Growth navigation">'+views.map(v=>'<a href="/growth-demo?view='+v[0]+'"'+(v===view?' aria-current="page"':'')+'>'+e(v[1])+'</a>').join('')+'</nav>';
 return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>ATELVIAN · Growth Intelligence</title><link rel="stylesheet" href="/styles.css"></head><body class="grand-arrival growth-experience magnum-growth-page sovereign-growth-page im-growth-command' +(view[0]==='overview'?' r7-overview':'')+'"><header class="growth-header"><a class="ga-wordmark" href="/">ATELVIAN<span>GROWTH INTELLIGENCE</span></a>'+link('/workspace-demo?view=growth','Owner workspace','ga-link')+'</header><main><section class="growth-shell"><p class="ga-kicker">IVORY HOUSE · SAMPLE REPORT</p><div class="av-growth-heading"><h1>'+e(view[2])+'</h1><p><strong>'+e(view[3])+'</strong>'+e(view[4])+'</p></div><p class="av-source">Fictional hotel · Live search and analytics are not connected.</p>'+nav+body+'</section></main><footer>ATELVIAN · Markarian Technologies · Private reference experience</footer></body></html>';
}
