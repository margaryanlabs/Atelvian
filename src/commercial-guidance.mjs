// IMPERIAL I14: editorial commercial guidance only; never a runtime entitlement contract.
import {publicPlans} from './public-offers.mjs';
const rows=Object.freeze([
 ['Website and reservation enquiry',['Proposed','Proposed','Proposed','Proposed']],
 ['Expanded brand and guest entry',['Discuss','Proposed','Proposed','Proposed']],
 ['Guest and staff operations',['Discuss','Discuss','Proposed','Proposed']],
 ['Commerce and growth foundation',['Discuss','Discuss','Proposed','Proposed']],
 ['Custom design and expanded scope',['Discuss','Discuss','Discuss','By agreement']]
]);
export const commercialComparison=Object.freeze(rows.map(([name,values])=>Object.freeze({name,values:Object.freeze(values)})));
export function renderCommercialGuidance(){
 return '<section class="im-offer-guidance" aria-label="Proposed feature comparison"><p class="ga-index">PLANS &amp; PARTNERSHIPS</p><h3>Compare the proposed experience.</h3><p>Proposed features are subject to agreement. Ask about options marked Discuss. Custom scope is set individually. None of these labels activates a feature.</p><div class="im-offer-capabilities">'+commercialComparison.map((row,i)=>'<details'+(i===0?' open':'')+'><summary>'+row.name+'</summary><dl>'+publicPlans.map((p,j)=>'<div><dt>'+p.name+'</dt><dd>'+row.values[j]+'</dd></div>').join('')+'</dl></details>').join('')+'</div><p class="ga-note">Room limits, AI usage, ongoing support, integration costs and final contract terms still require confirmation. No live billing or automatic entitlement activation.</p></section>';
}

// Compare proposals without activating entitlements or collecting hotel data.
export function offerPair(query=''){
 const q=new URLSearchParams(query);
 const lookup=key=>publicPlans.find(p=>p.id===q.get(key));
 const from=lookup('from')??publicPlans.find(p=>p.id==='essential');
 const to=lookup('to')??publicPlans.find(p=>p.id==='professional');
 const setup=to.setup-from.setup,monthly=to.monthly-from.monthly;
 const differences=commercialComparison.map(row=>({
  name:row.name,from:row.values[publicPlans.indexOf(from)],to:row.values[publicPlans.indexOf(to)]
 })).filter(row=>row.from!==row.to);
 return {from,to,setup,monthly,firstYear:setup+12*monthly,differences};
}

export function renderOfferPair(query){
 const {from,to,differences}=offerPair(query);
 const select=(name,label,selected)=>`<label>${label}<select name="${name}">${publicPlans.map(p=>
  `<option value="${p.id}"${p===selected?' selected':''}>${p.name}</option>`).join('')}</select></label>`;
 return `<section id="compare-plans" class="r8-compare" aria-labelledby="pair-title">
  <div><h3 id="pair-title">Compare two plans</h3>
   <form action="/pricing#compare-plans" method="get">
   ${select('from','Starting plan',from)}${select('to','Compare with',to)}
   <button class="ga-button" type="submit">Show differences</button></form>
  </div>
  <div><h4>${from.name} to ${to.name}</h4>
  ${from===to?'<p>You selected the same plan twice. Choose another to see a difference.</p>':`
  <ul>${differences.map(row=>`<li><strong>${row.name}</strong><br>${row.from} → ${row.to}</li>`).join('')}</ul>
  <p>Only changes in proposed scope are shown. Final terms require agreement.</p>`}
  <a href="#offer-${to.id}">Review ${to.name}</a></div></section>`;
}

const questions=[
 ['How are fees structured?','Ask for a one-time implementation quote and a separate monthly subscription quote. Confirm start dates, taxes and any minimum term in writing.'],
 ['What about add-ons?','Discuss additional design work, languages, AI usage and integrations before accepting a proposal. Third-party fees may apply separately.'],
 ['Which support is included?','Agree support channels, service hours, response times and content updates for your property.'],
 ['Where is my website hosted?','Confirm hosting, backups, maintenance and any provider costs as part of the proposal.'],
 ['Can I use my own domain?','Discuss your existing domain, registration, renewals and DNS access with the team before launch.'],
 ['Who owns the site and content?','Agree ownership, image licences, access, handover and export terms in writing before implementation.']
];
export function renderPartnerships(query){
 return `<header class="av-pricing-head"><small>ATELVIAN / COMMERCIAL ENQUIRIES</small>
  <h1>Plans &amp; Partnerships</h1>
  <p>Choose the experience you want to offer. Request an individual proposal for setup and ongoing service.</p></header>
 <div class="av-quote"><div><h2>One-time implementation</h2><p>Design, content preparation and setup for your property.</p><strong>Quote on request</strong></div>
 <div><h2>Monthly subscription</h2><p>Ongoing services, support and the agreed operating scope.</p><strong>Quote on request</strong></div></div>
 <section class="av-plan-list" aria-label="Proposed plans">
 ${publicPlans.map((p,i)=>`<article id="offer-${p.id}"><small>0${i+1} / PROPOSED</small>
  <h2>${p.name}</h2><p>${p.description}</p><ul>${p.features.map(f=>`<li>${f}</li>`).join('')}</ul></article>`).join('')}
 </section>
 ${renderOfferPair(query)}
 ${renderCommercialGuidance()}
 <section class="av-terms"><h2>Before we begin.</h2><div>${questions.map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></section>
 <div class="av-partner"><h2>An individual proposal.</h2><p>Discuss your hotel, room count and priorities with ATELVIAN.</p>
 <a class="ga-button" href="/request-demo">Request your presentation →</a>
 <a class="ga-link" href="/welcome">Explore a free concept →</a>
 <p>No live subscription checkout or automatic entitlement activation.</p></div>`;
}
