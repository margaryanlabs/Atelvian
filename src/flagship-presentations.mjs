// Public, read-only views of approved fixtures. No identity, persistence or API calls.
import {renderPrivilegeCard,ivoryArch} from './signature-return.mjs';
import {reserveCatalog} from './reserve-experience.mjs';
import {esc} from './ivory-house.mjs';
import {publicPreviewSpecimen} from './physical-entry.mjs';
import {careProgress} from './guest-presentation.mjs';
import {replayStaffExperience} from './staff-experience-adapter.mjs';
import {taskBoard} from './command-reborn.mjs';

function reader(key,title,items){
 return `<fieldset class="fp-reader" id="${key}"><legend>${title}</legend>
 <div class="fp-switch">${items.map(([name],i)=>`<label><input type="radio" name="${key}" value="${i}"${i?'':' checked'} aria-controls="${key}-${i}"><span>${name}</span></label>`).join('')}</div>
 ${items.map(([name,body],i)=>`<article id="${key}-${i}" aria-label="${name}">${body}</article>`).join('')}</fieldset>`;
}
export function independence(){
 return `<div class="fp-economy" id="economics">
 <div><strong>0%</strong><h3>ATELVIAN booking commission</h3>
 <p>On direct hotel bookings. Your implementation fee and subscription are separate. Payment processors and distribution partners may charge their own fees.</p></div>
 <div><h3>What could a direct enquiry change?</h3>
 <fieldset id="fp-calc"><legend>Gross OTA commission scenario · USD</legend>
 ${[['Monthly OTA room revenue',25000,1000000000],['OTA commission (%)',15,100],['Share moving to direct (%)',20,100]].map(([label,value,max])=>`<label>${label}<input type="number" required min="0" max="${max}" step="0.01" inputmode="decimal" value="${value}"></label>`).join('')}
 <div class="fp-tally"><span>Commission</span><span>Monthly</span><span>Annual</span>
 <span>Before</span><b>$3,750</b><b>$45,000</b>
 <span>After</span><b>$3,000</b><b>$36,000</b>
 <span>Difference</span><b>$750</b><b>$9,000</b></div>
 <output role="status">Illustrative gross savings for twelve identical months.</output>
 </fieldset><p>Monthly OTA revenue × commission rate × share shifted. Excludes setup, subscription, marketing, processing and other costs. This is a scenario, not a forecast.</p>
 <a href="#l16">Model occupancy and direct costs</a></div>
 </div>`;
}

export function philosophyStay(){
 return `<aside class="fp-handset" aria-label="Sample hotel experience">
 <small>IVORY HOUSE &nbsp; / &nbsp; Tbilisi</small><div data-still="suite"></div>
 <strong>Your stay.</strong><p>Room 204 · Sample</p>
 <a href="#l08">Request room care</a><a href="#membership-card">View privileges</a></aside>`;
}

export function offerDesk(){
 return reader('fp-offers','Compare a stay · fictional rates',reserveCatalog().map(r=>[esc(r.name),
 `<div class="fp-room"><div data-still="${{courtyard:'loggia',terrace:'terrace',residence:'suite'}[r.id]}"></div>
 <div><small>Ivory House · Room only</small><h3>${esc(r.name)}</h3><p>${esc(r.area)} · Up to ${r.capacity} guests</p>
 <strong>$${(r.rate/100).toFixed(2)} / night</strong>
 <p>${esc(r.description)} Request breakfast or a transfer separately. The hotel confirms availability and package terms.</p>
 <a href="/booking-demo?room=${r.id}&amp;step=dates#reserve-dates">Choose dates</a> · <a href="#l14">Explore extras</a></div></div>`]));
}

export function guestPass(){
 return `<div class="fp-pass"><div><small>Private invitation · Ivory House</small>
 <h3>A key to the house.</h3><p>Before arrival, Alex receives an invitation. At the hotel, a verified stay opens a private space. Try the invitation with sample data.</p>
 <details><summary>Open the invitation</summary><div><strong>Welcome, Alex.</strong>
 <p>Your card brings your stay and your privileges together. This sample grants no access.</p>
 <a href="#fp-experience">Explore my stay</a></div></details></div>
 <div class="fp-theatre"><div class="fp-pocket"><small>IVORY HOUSE</small><strong>My card</strong><span>Guest privileges · Sample</span></div>
 <div class="fp-envelope">${ivoryArch}<span>For Alex</span></div>
 <div class="fp-keepsake">${renderPrivilegeCard()}</div></div></div>`;
}

export function guestGuide(){
 return `<details class="fp-note"><summary>Explore the guest experience</summary>
 <dl>${[
 ['Personal Stay','Arrival, the room guide and private stay details.'],
 ['Intelligent Care','Concierge, fresh towels, housekeeping and privacy requests.'],
 ['Hotel Experiences','Breakfast, transfers and late checkout requests, subject to hotel approval.'],
 ['Personal Recognition','A sample card, privileges and a return invitation by consent.'],
 ['Seamless Hospitality','The guest follows a request while the team coordinates care.']
 ].map(([title,text])=>`<dt>${title}</dt><dd>${text}</dd>`).join('')}</dl>
 <p>Roadmap only · Translator, wallet passes, luggage tracking, wellbeing profiles and automatic preference recall.</p></details>
 <div class="fp-qr"><div>${publicPreviewSpecimen().svg}</div>
 <div><small>QR Intelligence</small><h3>One scan. A private world.</h3>
 <p>The public code identifies an entry point. It cannot open a room or identify a guest. The hotel verifies the stay before granting access.</p>
 <details><summary>What happens after a scan?</summary><p>Open the hotel entry page, verify the stay and use the guest space. Installation depends on device support and hotel activation. This specimen has no guest credentials.</p></details>
 <a href="/guest-entry">Explore guest entry</a></div></div>`;
}

export function handoff(){
 const stages=[
 ['Guest','Please refresh my room.','Alex requests housekeeping for room 204.',0],
 ['Staff','The team accepts.','Housekeeping checks privacy and accepts the task.',2],
 ['Delivered','The room is ready.','The team completes the refresh. Alex can see the update.',4],
 ['Owner','From request to completion.','Review recorded service work. No guest contact details are shared.',4]
 ];
 const board=replayStaffExperience({role:'manager',step:4,dnd:false});
 return `<section class="fp-handoff" id="fp-care"><small>Connected Hospitality · Simulation</small><h3>One request across the house.</h3>
 ${reader('fp-handoff','Room 204 · Housekeeping',stages.map(([role,title,body,step],i)=>[role,
 `<small>Ivory House / ${role}</small><h4>${title}</h4><p>${body}</p>
 ${i===3?taskBoard(board.tasks.filter(t=>t.kind==='cleaning')):careProgress(step)}
 <button type="button" data-step="${(i+1)%4}">${['Accept as staff','Mark delivered','Review as owner','Replay request'][i]}</button>`]))}
 <p>Simulated handoff. No live service, notifications or data exchange.</p></section>`;
}

export function retention(){
 return `<section class="fp-retention" id="retention"><div><small>Retention Intelligence</small><h2>Give them a reason to return.</h2></div><div>
 <p>Recognise a returning guest without assuming permission to contact them.</p>
 <label><input type="checkbox"> Alex opts in to future invitations · Sample</label>
 <p class="fp-no">No invitation. The guest can still return directly.</p>
 <div class="fp-yes"><h3>Breakfast in the courtyard?</h3><p>Alex can revisit the house and ask for a favourite table. No message is sent and no preference is saved.</p><a href="/booking-demo">Request a return stay</a></div>
 <details><summary>Guest Memory &amp; recovery</summary><p>Agree permission and retention before remembering preferences. Resolve outstanding care requests before considering another invitation. Automated recovery is a roadmap item.</p></details>
 <a href="#membership-card">Review privileges</a></div></section>`;
}

export function growthLens(){
 const data=[
 ['Demand','Trace a search to an enquiry.','Review your search facts and the source of each confirmed reservation. Missing attribution stays unknown.','seo'],
 ['Conversion','Where does interest turn into a stay?','Compare direct enquiries with confirmed stays over the same period. A booking value alone cannot establish revenue or conversion.','report'],
 ['Offers','A room, breakfast and a transfer.','Review price, availability and optional service costs before packaging a stay. Explore the sample service catalogue.','#l14'],
 ['Reputation','Listen before inviting guests back.','Hotel Pulse and automated Guest Recovery remain on the roadmap. Review unresolved requests with the team first.','#fp-care'],
 ['Action plan','Start with a verifiable opportunity.','Check room descriptions, publish accurate policies and review attribution gaps. No growth is guaranteed.','report']
 ];
 return reader('fp-opportunity','Opportunity review · illustrative',data.map(([name,title,copy,to])=>[name,
 `<h3>${title}</h3><p>${copy}</p><a href="${to.startsWith('#')?to:'/growth-demo?view='+to}">Explore ${name.toLowerCase()}</a>`]));
}
