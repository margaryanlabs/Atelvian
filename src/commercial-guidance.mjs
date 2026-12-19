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
 return '<section class="im-offer-guidance" aria-label="Proposed feature comparison"><p class="ga-index">COMMERCIAL SCOPE / NOT ENTITLEMENTS</p><h3>Compare the proposed experience.</h3><p>Proposed = included in the editorial direction, subject to agreement. Discuss = not included in the stated direction; ask about scope. By agreement = individually specified. None of these labels activates a feature.</p><div class="im-offer-capabilities">'+commercialComparison.map((row,i)=>'<details'+(i===0?' open':'')+'><summary>'+row.name+'</summary><dl>'+publicPlans.map((p,j)=>'<div><dt>'+p.name+'</dt><dd>'+row.values[j]+'</dd></div>').join('')+'</dl></details>').join('')+'</div><p class="ga-note">Room limits, AI usage, ongoing support, integration costs and final contract terms still require confirmation. No live billing or automatic entitlement activation.</p></section>';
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
 const {from,to,setup,monthly,firstYear,differences}=offerPair(query);
 const select=(name,label,selected)=>`<label>${label}<select name="${name}">${publicPlans.map(p=>
  `<option value="${p.id}"${p===selected?' selected':''}>${p.name}</option>`).join('')}</select></label>`;
 const usd=n=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0,signDisplay:'exceptZero'}).format(n);
 return `<section id="compare-plans" class="r8-compare" aria-labelledby="pair-title">
  <div><h3 id="pair-title">Compare two plans</h3>
   <form action="/pricing#compare-plans" method="get">
   ${select('from','Starting plan',from)}${select('to','Compare with',to)}
   <button class="ga-button" type="submit">Show differences</button></form>
  </div>
  <div><h4>${from.name} to ${to.name}</h4>
  ${from===to?'<p>You selected the same plan twice. Choose another to see a difference.</p>':`
  <dl>${[['One-time setup',setup],['Each month',monthly],['First 12 months',firstYear]].map(([title,value])=>
    `<div><dt>${title}</dt><dd>${usd(value)}</dd></div>`).join('')}</dl>
  <p>Difference in USD for setup and twelve monthly payments. Excludes tax and third-party costs.</p>
  <ul>${differences.map(row=>`<li><strong>${row.name}</strong><br>${row.from} → ${row.to}</li>`).join('')}</ul>
  <p>Only changes in proposed scope are shown. Final terms require agreement.</p>`}
  <a href="#offer-${to.id}">Review ${to.name}</a></div></section>`;
}
