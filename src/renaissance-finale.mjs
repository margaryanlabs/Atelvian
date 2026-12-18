import {offerDisclaimer,professionalOffer} from './public-offers.mjs';
// RENAISSANCE 2.0 L17–L20. Honest public concept experiences; no live transactions.
import {royalePhoto,royaleDirection} from './collections-royale.mjs';
import {collections} from './collections.mjs';
const e=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const a=(href,label,cls='ga-link')=>'<a class="'+cls+'" href="'+e(href)+'">'+e(label)+'</a>';
// Product names match the public scenes. Flow and Commerce remain operational capabilities.
const engines=[
 ['architect','Architect','Create','Hotel identity and website','/composer-demo','Explore Architect'],
 ['reserve','Reserve','Create','Direct reservations','/booking-demo','Explore Reserve'],
 ['synapse','Synapse','Operate','Guest concierge','/guest-demo?view=concierge','Explore concierge'],
 ['command','Command','Operate','Hotel operations','/workspace-demo','Explore Command'],
 ['aurora','Aurora','Grow','Search intelligence','/growth-demo?view=seo','Explore Aurora'],
 ['horizon','Horizon','Grow','AI discovery','/growth-demo?view=discovery','Explore Horizon']
];
const paths=[
 ['create','Create a digital hotel',['Hotel brief','Architect concept','Website preview','Reserve review'],'/welcome','Start a guided concept','Illustrative design-to-booking journey; publication is not active.'],
 ['care','Care for a guest',['Guest request','Synapse','Staff task / Flow','Guest status'],'/guest-demo?view=requests&service=cleaning&step=0','Explore service journey','Independent sample replays; no live synchronization or notification.'],
 ['grow','Grow direct business',['Website audit','Aurora readiness','Horizon evidence','Owner action plan'],'/growth-demo?view=report','Explore action plan','AI evidence collection is planned; readiness is not ranking or revenue.']
];
// Distinct module specimens are descriptions of existing reference interfaces, not runtime telemetry.
const coreSpecimens=Object.freeze({
 architect:{icon:'◇',name:'CONCEPT STUDIO',steps:['Hotel brief and priorities','Choose a design direction and review the canvas','Guided website concept'],activation:'Property approval, AI generation and publication'},
 reserve:{icon:'▦',name:'RESERVATION REVIEW',steps:['Stay dates and guest count','Compare sample rooms and policies','Illustrative reservation quote'],activation:'Inventory connection, reservation acceptance and payment'},
 synapse:{icon:'✧',name:'GUEST EXPERIENCE',steps:['Guest service request and privacy choice','Follow the isolated service timeline','Reference request status and privacy controls'],activation:'Verified hotel facts, real staff delivery and notifications'},
 command:{icon:'▤',name:'HOTEL WORKSPACE',steps:['Sample booking, room and task ledger','Review room readiness, privacy and service work','Priorities for owner and staff review'],activation:'Authorized property data and connected operational workflows'},
 aurora:{icon:'⌕',name:'SEARCH INTELLIGENCE',steps:['Illustrative SiteSpec','Inspect structural search-readiness findings','Page-level action plan'],activation:'Verified domain, search data and ongoing measurement'},
 horizon:{icon:'◎',name:'DISCOVERY WORKSPACE',steps:['Provider, query and research intent','Evidence capture (planned); inspect the checklist','Research setup only; no measured mentions or citations'],activation:'Provider connection, collected responses and verified citations'}
});
const coreStageLabels=['Input','Reference experience','Available output'];
const storyCommercial=Object.freeze({
 signature:['Direct relationship','Inspect the proposed direct reservation journey and guest services.','/booking-demo','Explore reservation review'],
 heritage:['Distinctive identity','Review approved photography, brand and editorial page direction before publication.','/brand-demo?collection=heritage','Explore brand studio'],
 coastal:['Guest discovery','Review the accommodation and experience presentation, then agree the guest-service scope.','/guest-demo','Explore guest experience']
});
export function renderIntelligenceCore(){
 const inputs=engines.map(([id],i)=>'<input type="radio" name="r2-core" id="r2-core-'+id+'" aria-controls="r2-core-panel-'+id+'"'+(i===0?' checked':'')+'>').join('');
 const positions=[[50,12],[84,31],[84,69],[50,88],[16,69],[16,31]];
 const connectionSvg='<svg class="sv-core-network" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" focusable="false"><ellipse cx="50" cy="50" rx="34" ry="38" class="sv-core-ring"/><ellipse cx="50" cy="50" rx="25" ry="28" class="sv-core-ring-inner"/><polygon points="'+positions.map(x=>x.join(',')).join(' ')+'" class="sv-core-perimeter"/>'+engines.map(([id],i)=>'<path class="sv-core-connection sv-core-line-'+id+'" d="M50 50 L'+positions[i].join(' ')+'" vector-effect="non-scaling-stroke"/>').join('')+'</svg>';
 const map='<div class="r2-core-map sv-core-map">'+connectionSvg+'<div class="r2-core-center"><span class="sv-core-emblem" aria-hidden="true">A</span><strong>ATELVIAN</strong><span>One connected hotel</span><small>CONCEPTUAL CORE</small></div>'+engines.map(([id,title,group],i)=>'<label class="r2-core-node r2-core-node-'+i+'" for="r2-core-'+id+'"><span class="sv-core-icon" aria-hidden="true">'+coreSpecimens[id].icon+'</span><strong>'+e(title)+'</strong><small>'+e(group)+'</small></label>').join('')+'</div>';
 const panels=engines.map(([id,title,group,heading,url,cta])=>{
 const specimen=coreSpecimens[id];
 return '<article class="r2-choice-panel r2-core-'+id+'" id="r2-core-panel-'+id+'"><p class="ga-index">'+e(group.toUpperCase()+' / '+title.toUpperCase())+'</p><h3>'+e(heading)+'</h3><div class="sv-core-specimen"><div class="sv-core-specimen-top"><span aria-hidden="true">'+specimen.icon+'</span><small>'+e(specimen.name)+' / REFERENCE</small></div><ol class="sv-core-trace-steps">'+specimen.steps.map((x,i)=>'<li><small>'+e(coreStageLabels[i])+'</small><strong>'+e(x)+'</strong></li>').join('')+'</ol></div><dl class="im-core-boundary"><div><dt>Requires separate activation</dt><dd>'+e(specimen.activation)+'</dd></div></dl>'+a(url,cta,'ga-button')+'</article>';
 }).join('');
 const journeys='<div class="magnum-core-paths"><p class="ga-index">THREE CONNECTED JOURNEYS / CONCEPTUAL</p>'+paths.map(([id,title,steps,url,cta,note],i)=>'<details class="magnum-core-path" name="magnum-core-path"'+(i===0?' open':'')+'><summary>'+e(title)+'</summary><ol class="magnum-core-flow">'+steps.map((step,j)=>'<li><small aria-hidden="true">'+(j===0?'Start':j===steps.length-1?'Outcome':'→')+'</small><strong>'+e(step)+'</strong></li>').join('')+'</ol><p>'+e(note)+'</p>'+a(url,cta)+'</details>').join('')+'</div>';
 return '<div class="r2-core-stage magnum-core sovereign-core"><div class="magnum-core-head"><span>ATELVIAN / INTELLIGENCE CORE</span><span>CONCEPTUAL ARCHITECTURE</span></div><fieldset class="r2-choice r2-core-choice"><legend>Explore a module</legend>'+inputs+map+'<div class="r2-core-detail">'+panels+'</div></fieldset><div class="sv-core-legend"><span><i></i> Selected relationship</span><span><i></i> Conceptual relationship</span><span>6 modules · 3 journeys</span></div><p class="mj-core-explanation">Conceptual relationship map, not a live orchestration monitor.</p>'+journeys+'<p class="ga-note">Each demo runs separately. Connecting them requires activation for live model orchestration, notifications and provider access. Flow and Commerce support hotel operations.</p></div>';
}
const storyBriefs={
 signature:['Independent boutique hotel','Let a guest move from the first view of a room to reviewing a direct stay.','Website, direct reservation review and guest service preview.'],
 heritage:['Heritage property','Carry the character of the building from the website to the room plaque.','Editorial website, brand specimens and guided reservation preview.'],
 coastal:['Coastal retreat','Help a guest discover what to do after arrival, from breakfast to local experiences.','Visual collection, accommodation concept and guest service catalogue.']
};
export function renderHotelStories(){
 const ids=['signature','heritage','coastal'];
 return '<div class="magnum-stories sovereign-stories"><div class="magnum-story-intro"><p>Explore the fictional hotels through a reservation, a brand study and a guest’s stay.</p></div><div class="r2-stories-grid">'+ids.map((id,i)=>{
  const c=collections.find(x=>x.id===id),d=royaleDirection(id),[type,brief,scope]=storyBriefs[id], [goal,review,route,cta]=storyCommercial[id];
  return '<article class="r2-story r2-story-'+i+' mj-story-'+id+'" data-story="'+id+'"><div class="r2-story-image">'+royalePhoto(d.hero,{width:1000,credit:true})+'<span class="sv-story-number">Fictional concept</span></div><div class="r2-story-copy"><p class="ga-index">'+e(c.name.toUpperCase())+' / '+e(type.toUpperCase())+'</p><h3>'+e(c.hotel)+'</h3><p>'+e(c.description)+'</p><dl class="magnum-story-brief"><div><dt>Design goal</dt><dd>'+e(brief)+'</dd></div><div><dt>Reference scope</dt><dd>'+e(scope)+'</dd></div></dl><div class="im-story-commercial"><p class="ga-index">COMMERCIAL SCENARIO / CONCEPT</p><h4>'+e(goal)+'</h4><p>'+e(review)+'</p>'+a(route,cta)+'</div>'+a('/demo/'+c.slug,'Visit '+c.hotel,'ga-button')+'<details class="mj-story-more"><summary>Design your own version</summary>'+a('/welcome?collection='+encodeURIComponent(id),'Explore this direction')+a('/composer-demo?collection='+encodeURIComponent(id),'Open design studio')+'</details></div></article>';
 }).join('')+'</div><div class="magnum-private-preview"><div><p class="ga-index">YOUR HOTEL / PRIVATE PRESENTATION</p><h3>Imagine your own property here.</h3><p>Explore a guided concept or the presentation request process. Publication, delivery terms and verified property details require separate agreement.</p></div><div>'+a('/welcome','Explore a guided concept','ga-button')+a('/request-demo','Request a private presentation')+'</div></div><p class="ga-note">Fictional hotel design references, not customer case studies. Photography is editorial inspiration. Verified client stories will appear only with permission and measured evidence.</p></div>';
}
// MAJESTY M12 — a single commercial proposal on the flagship; detail lives on /pricing.
const moneyUsd=n=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0}).format(n);
export function renderMembershipShowcase(plans){
 const p=plans.find(x=>x.id==='professional');
 if(!p)throw Error('Professional plan missing');
 const alternatives=plans.filter(x=>x.id!==p.id);
 return '<div class="r2-membership magnum-membership sovereign-membership mj-membership">'+
 '<article class="r2-member-card" aria-labelledby="mj-professional-title"><p class="ga-index">PROPOSED PROFESSIONAL OFFER</p><h3 id="mj-professional-title">'+e(p.name)+'</h3><div class="r2-member-price"><strong>'+moneyUsd(p.monthly)+'</strong><span>/ month</span></div><div class="mj-member-costs"><div><span>One-time implementation</span><strong>'+moneyUsd(p.setup)+'</strong></div><div><span>First 12 months</span><strong>'+moneyUsd(p.setup+12*p.monthly)+'</strong></div></div><p class="mj-member-cost-note">USD · Excludes taxes and third-party costs · No annual contract implied.</p><h4>Proposed scope</h4><ul>'+p.features.map(x=>'<li>'+e(x)+'</li>').join('')+'</ul><p class="r2-member-zero">0% target ATELVIAN commission on direct reservations.</p>'+a('/request-demo','Explore a private presentation','ga-button')+'<p class="r2-member-note">'+e(offerDisclaimer)+'</p></article>'+
 '<div class="r2-member-intro"><div class="mj-member-visual">'+royalePhoto('mediterraneanCourt',{width:1000,credit:true})+'</div><h3>Try the experience first.</h3><p>Preview a website, a guest stay and hotel operations. Publication, payments and provider connections require separate activation.</p>'+a('/welcome','Explore a free concept','ga-button ga-secondary')+'</div></div>'+
 '<section class="mj-membership-alternatives" aria-label="Other proposed plans"><div class="mj-alternatives-heading"><div><h3>Other membership options</h3><p>Compare the proposed scope and costs for your hotel.</p></div>'+a('/pricing','Compare all four plans','ga-button ga-secondary')+'</div><ul>'+alternatives.map(x=>'<li><a href="/pricing#offer-'+e(x.id)+'"><span><strong>'+e(x.name)+'</strong><small>'+e(x.description)+'</small></span><span class="mj-alt-cost"><span>'+moneyUsd(x.setup)+' setup</span><strong>'+moneyUsd(x.monthly)+'/mo</strong></span><span aria-hidden="true">↗</span></a></li>').join('')+'</ul></section>';
}
const finaleQuestions=[
 ['What happens after the free concept?','Review your approved content, design, booking mode and proposed implementation together. Confirm ownership, domain, support and commercial scope before separate activation.'],
 ['How much does ATELVIAN cost?','Professional is proposed at '+moneyUsd(professionalOffer.setup)+' one-time implementation and '+moneyUsd(professionalOffer.monthly)+'/month. Other plans and possible taxes, provider, domain, processing or additional AI costs are explained in the pricing comparison.','/pricing','Review all plans and costs'],
 ['What does the first year include?','The first-year comparison adds one setup fee to twelve monthly fees. Taxes, provider charges and additional services are excluded. You can compare any two proposed plans before discussing terms.','/pricing#compare-plans','Compare two plans'],
 ['Can I connect my existing PMS?','Provider integration requires compatibility and authorization checks. Live connections are not represented as active in this preview.'],
 ['Can I publish or take payments today?','Not through this preview. Account activation, publication and payment services are not enabled. Explore the private presentation page to see whether consultation intake is available.','/request-demo','Explore private presentation']
];
export function renderFinale(){
 return '<div class="r2-finale magnum-finale sovereign-finale mj-finale"><div class="r2-finale-photo">'+royalePhoto('desertArrival',{width:1600,credit:true})+'</div><div class="r2-finale-copy"><h3>Your hotel. Your identity. <em>Your future.</em></h3><p>Independent by nature. Intelligent by design. Explore your hotel’s concept before agreeing implementation.</p><div class="ga-actions">'+a('/welcome','Start a free concept','ga-button')+a('/request-demo','Explore a private presentation','ga-link r8-private')+'</div><p class="ga-note">Free concept preview · No card · No live transactions</p></div></div><ol class="im-finale-steps" aria-label="From concept to implementation"><li><small>EXPLORE</small><strong>Imagine your hotel.</strong><p>Choose a design direction and explore the guided reference experience.</p></li><li><small>REVIEW</small><strong>Understand the scope.</strong><p>Review all plans, proposed features and implementation costs.</p>'+a('/pricing','Compare membership')+'</li><li><small>AGREE</small><strong>Decide together.</strong><p>Confirm scope and technical readiness before any separate activation. No charge or commitment is made in this preview.</p></li></ol><div class="r2-finale-faq magnum-faq sovereign-faq mj-finale-faq"><div><h3>Before you begin.</h3></div><div>'+finaleQuestions.map(([q,answer,route,label],i)=>'<details'+(i===0?' open':'')+'><summary>'+e(q)+'</summary><p>'+e(answer)+'</p>'+(route?a(route,label):'')+'</details>').join('')+'</div></div>';
}
