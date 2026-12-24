import {monogram} from './signature-brand.mjs';
import {offerDisclaimer} from './public-offers.mjs';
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
 metropolitan:['City arrivals','Follow a guest from arrival into the room guide.','/guest-demo?view=hotel','Open the hotel guide'],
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
 metropolitan:['City residence','Keep a short city stay simple, from the front door to the room guide.','Website and guest information.'],
 signature:['Independent boutique hotel','Let a guest move from the first view of a room to reviewing a direct stay.','Website, direct reservation review and guest service preview.'],
 heritage:['Heritage property','Carry the character of the building from the website to the room plaque.','Editorial website, brand specimens and guided reservation preview.'],
 coastal:['Coastal retreat','Help a guest discover what to do after arrival, from breakfast to local experiences.','Visual collection, accommodation concept and guest service catalogue.']
};
export function renderHotelStories(){
 const ids=['signature','metropolitan','heritage','coastal'];
 return `<div class="r2-stories-grid av-stories">${ids.map(id=>{
  const c=collections.find(item=>item.id===id),d=royaleDirection(id);
  const [type,brief,scope]=storyBriefs[id],[goal,review,route,cta]=storyCommercial[id];
  return `<article data-story="${id}">
   ${royalePhoto(id==='signature'?d.interior:id==='metropolitan'?'urbanRoom':id==='heritage'?'classicRoom':d.hero,{describe:true})}
   <span class="sv-story-number">Demo concept · ${e(type)}</span>
   <h3>${e(c.hotel)}</h3><p>${e(c.tagline)}</p>
   ${a('/demo/'+c.slug,'Visit '+c.hotel+' →','ga-button')}
   <details class="mj-story-more"><summary>Explore the brief</summary>
    <p>Fictional concept · ${e(brief)} ${e(scope)}</p>
    <small>COMMERCIAL SCENARIO / CONCEPT</small><h4>${e(goal)}</h4><p>${e(review)}</p>
    ${a(route,cta)} ${a('/welcome?collection='+id,'Explore this direction')} ${a('/composer-demo?collection='+id,'Open design studio')}
   </details></article>`;
 }).join('')}</div><p class="ga-note">Fictional design studies, not customer case studies. Images are editorial references.</p>${a('/request-demo','Discuss your property')}`;
}

export function renderMembershipShowcase(plans){
 const steps=[
  ['I','The Introduction','We listen to your team and learn how guests find, book and experience your hotel.'],
  ['II','The Vision','Review a personal concept before deciding whether to proceed.'],
  ['III','The Creation','Agree the design, content, services and commercial terms together.'],
  ['IV','The Arrival','Review the domain, team access and selected modules before activation.'],
  ['V','The Partnership','Set a support routine and revisit priorities as the hotel evolves.']
 ];
 return `<div class="r2-membership av-proposal">
  <ol>${steps.map(([number,name,copy])=>`<li><small>${number}</small><h3>${name}</h3><p>${copy}</p></li>`).join('')}</ol>
  <div class="sc-scope"><h3>The complete ecosystem</h3><p>Your adaptive website, brand identity, domain setup, SEO and GEO, Guest Intelligence, Hotel Command and Private Membership depend on your selected plan. Confirm access, privacy, implementation, support and optional services in the proposal.</p></div>
  <div class="r2-member-card">
   <small>ATELVIAN / PRIVATE INVITATION</small>
   <h3>A proposal for your hotel.</h3>
   <p>Tell us about your property. We’ll discuss your priorities, a one-time implementation fee and a monthly subscription. Pricing on request.</p>
   ${a('/request-demo','Request your presentation →','ga-button')}
   ${a('/pricing','Plans & partnerships →')}
  </div>
  <nav aria-label="Proposed plans">${plans.map(p=>a('/pricing#offer-'+p.id,p.name)).join('')}</nav>
  <p class="ga-note">${e(offerDisclaimer)} No annual contract implied.</p>
  ${a('/welcome','Begin with a free concept →')}
 </div>`;
}
const finaleQuestions=[
 ['Can we keep our website and domain?','Review the current site, registrar access, brand rights and any migration with us. Agree ownership and handover terms in writing.'],
 ['Who can see our information?','Access depends on role and property. Confirm retention, export, deletion and access revocation before connecting hotel data.','/request-privacy','Presentation request privacy'],
 ['What about commissions?','ATELVIAN charges 0% commission on direct hotel bookings. Setup and subscription are separate. Distribution, payment and other provider charges depend on your own agreements.'],
 ['How do support and data handover work?','Confirm service coverage, escalation contacts, retention periods, export format and deletion terms in writing. Guest access is separate from staff and owner access.'],
 ['How long will it take?','Agree milestones after reviewing the content, domain and integrations.'],
 ['What happens if we leave?','Review support hours, notice periods, data export and domain transfer in your agreement before signing.'],
 ['What happens after the free concept?','Agree the content, design, domain, ownership, support and scope before separate activation.'],
 ['How much does ATELVIAN cost?','Implementation and recurring subscription fees are quoted individually. Confirm provider costs and any optional services in your proposal.','/pricing#compare-plans','Compare plans'],
 ['Can I connect my existing PMS?','Live integrations need compatibility checks and permission from the hotel and provider.'],
 ['Can I publish or take payments today?','Not through this preview. Account activation, publication and payment services are not enabled.','/request-demo','Explore a private presentation']
];
export function renderFinale(){
 return `<section class="sc-trust">
  ${monogram}<h3>Trust is fundamental.<br><em>Your independence deserves protection.</em></h3>
  <div><p><b>Identity &amp; Ownership</b>Agree who controls your brand, content and domain.</p>
  <p><b>Privacy &amp; Control</b>Separate staff duties and confirm how guest information is handled.</p>
  <p><b>Transparency &amp; Partnership</b>Agree costs, integrations and support before activation.</p></div>
 </section>
 <div class="av-questions"><div><h3>Before we begin.</h3>${a('/welcome','Explore the free concept →')}<p>No card · No live transactions</p></div>
 <div>${finaleQuestions.map(([q,answer,route,label])=>
  `<details><summary>${e(q)}</summary><p>${e(answer)}</p>${route?a(route,label):''}</details>`).join('')}</div></div>
 <section class="sc-standard"><p class="sc-label">The ATELVIAN Standard</p><h3>Excellence is in the details.</h3>
 <p>Performance &nbsp; / &nbsp; Adaptability &nbsp; / &nbsp; Accessibility &nbsp; / &nbsp; Discoverability</p></section>
 <div class="r2-finale sovereign-finale av-ending" id="invitation" data-film="horizon">
  ${royalePhoto('quietCourt',{width:1600,wide:true,describe:true})}
  <div><p>The future of your hotel begins here.</p><h3>Your hotel. <em>An extraordinary future.</em></h3>
   ${a('/request-demo','Request a private presentation','ga-button')}</div>
 </div>`;
}
