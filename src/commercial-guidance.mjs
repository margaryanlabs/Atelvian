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
