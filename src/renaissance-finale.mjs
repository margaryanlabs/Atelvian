// RENAISSANCE 2.0 L17–L20. Honest public concept experiences; no live transactions.
import {royalePhoto,royaleDirection} from './collections-royale.mjs';
import {collections} from './collections.mjs';
const e=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const a=(href,label,cls='ga-link')=>'<a class="'+cls+'" href="'+e(href)+'">'+e(label)+' <span aria-hidden="true">↗</span></a>';
const engines=[
 ['architect','Architect','Create','Hotel identity and website','Choose a design direction and continue in the guided studio.','/composer-demo','Explore Architect'],
 ['reserve','Reserve','Create','Direct reservations','Explore dates, room selection and the sample reservation review.','/booking-demo','Explore Reserve'],
 ['synapse','Synapse','Operate','Guest concierge','Review approved sample hotel facts and guided service requests.','/guest-demo?view=concierge','Explore concierge'],
 ['flow','Flow','Operate','Service coordination','Follow the housekeeping team’s isolated service scenario.','/staff-demo?role=housekeeping','Explore operations'],
 ['aurora','Aurora','Operate','Additional services','Browse the fictional hotel’s service catalogue.','/guest-demo?view=dining','Explore commerce'],
 ['horizon','Horizon','Grow','Growth intelligence','Review structural readiness and sample direct booking attribution.','/growth-demo','Explore Growth']
];
export function renderIntelligenceCore(){
 const inputs=engines.map(([id],i)=>'<input type="radio" name="r2-core" id="r2-core-'+id+'"'+(i===0?' checked':'')+'>').join('');
 const map='<div class="r2-core-map"><div class="r2-core-orbit" aria-hidden="true"></div><div class="r2-core-center"><small>THE INTELLIGENCE OF HOSPITALITY</small><strong>ATELVIAN</strong><span>One connected hotel</span></div>'+engines.map(([id,title,group],i)=>'<label class="r2-core-node r2-core-node-'+i+'" for="r2-core-'+id+'"><small>'+e(group)+'</small><strong>'+e(title)+'</strong></label>').join('')+'</div>';
 const panels=engines.map(([id,title,group,heading,copy,url,cta])=>'<article class="r2-choice-panel r2-core-'+id+'"><p class="ga-index">'+e(group.toUpperCase()+' / '+title.toUpperCase())+'</p><h3>'+e(heading)+'</h3><p>'+e(copy)+'</p>'+a(url,cta,'ga-button')+'</article>').join('');
 return '<div class="r2-core-stage"><fieldset class="r2-choice r2-core-choice"><legend>Choose an engine to explore its reference experience</legend>'+inputs+map+'<div class="r2-core-detail">'+panels+'</div></fieldset><div class="r2-core-sequence"><span>Guest request</span><span>Service coordination</span><span>Team progress</span><span>Guest update</span></div><p class="ga-note">Conceptual relationship map. These links open existing isolated reference experiences; live model orchestration, notifications and provider integration require activation.</p></div>';
}
export function renderHotelStories(){
 const ids=['signature','heritage','coastal'];
 return '<div class="r2-stories-grid">'+ids.map((id,i)=>{
  const c=collections.find(x=>x.id===id),d=royaleDirection(id);
  return '<article class="r2-story r2-story-'+i+'">'+'<a class="r2-story-image" href="/demo/'+e(c.slug)+'" aria-label="Explore '+e(c.hotel)+'">'+royalePhoto(d.hero,{width:1000,credit:false})+'</a>'+'<div class="r2-story-copy"><p class="ga-index">DESIGN CONCEPT / '+e(c.name.toUpperCase())+'</p><h3>'+e(c.hotel)+'</h3><p>'+e(c.description)+'</p>'+a('/demo/'+c.slug,'Explore the concept')+'</div></article>';
 }).join('')+'</div><p class="ga-note">Fictional hotel design references, not customer case studies. Photography is editorial inspiration. Verified client stories will appear only with permission and measured evidence.</p>';
}
export function renderMembershipShowcase(plans,priceCards){
 const p=plans.find(x=>x[0]==='Professional');
 if(!p)throw Error('Professional plan missing');
 const [name,price,copy,features]=p;
 return '<div class="r2-membership"><div class="r2-member-intro"><p class="ga-index">DESIGNED FOR INDEPENDENT HOTELS</p><h3>Make your hotel your own.</h3><p>Explore a private concept first. Discover how the website, guest experience and daily hotel operations fit together.</p>'+royalePhoto('stone',{width:1000,credit:false})+a('/welcome','Explore a free concept','ga-button ga-secondary')+'</div><article class="r2-member-card"><p class="ga-index">TARGET MEMBERSHIP</p><h3>'+e(name)+'</h3><div class="r2-member-price"><strong>'+e(price)+'</strong><span>/ month</span></div><p>'+e(copy)+'</p><ul>'+features.map(x=>'<li>'+e(x)+'</li>').join('')+'</ul><p class="r2-member-zero">0% target ATELVIAN commission on direct reservations.</p>'+a('/request-demo','Request a private presentation','ga-button')+'<p class="r2-member-note">Proposed offer. No subscription checkout is active. Provider, domain, processing and additional AI costs may apply.</p></article></div><details class="r2-membership-options"><summary>Compare planned membership options</summary>'+priceCards()+'</details>';
}
export function renderFinale(){
 return '<div class="r2-finale"><div class="r2-finale-photo">'+royalePhoto('stone',{width:1600})+'</div><div class="r2-finale-copy"><p class="ga-index">A NEW ERA OF INDEPENDENT HOSPITALITY</p><h3>The future of hospitality <em>belongs to you.</em></h3><p>Create a hotel experience that feels entirely yours.</p><div class="ga-actions">'+a('/welcome','Create your hotel','ga-button')+a('/request-demo','Request a private presentation','ga-button ga-secondary')+'</div><p class="ga-note">Free concept preview · No card · No live transactions</p></div></div><div class="r2-finale-faq"><div><p class="ga-index">BEFORE YOU BEGIN</p><h3>Every good arrival starts with clarity.</h3></div><div><details><summary>Can I explore before subscribing?</summary><p>Yes. Explore fictional design concepts and guided product experiences without payment.</p></details><details><summary>Can I connect my existing PMS?</summary><p>Provider integration is planned; live connection and availability require verification.</p></details><details><summary>Can I publish or take payments today?</summary><p>Not through this preview. Account activation, publication and payment services are not enabled.</p></details><details><summary>How do I request a personal presentation?</summary><p>Use the presentation request page to explore the available contact process.</p>'+a('/request-demo','Request a presentation')+'</details></div></div>';
}
