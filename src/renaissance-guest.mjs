// RENAISSANCE 2.0 L08–L11: bounded, read-only reference experiences.
import {royalePhoto,royaleDirection} from './collections-royale.mjs';
import {brandAsset} from './brand-studio.mjs';
import {physicalSpecimen} from './physical-entry.mjs';
import {collections} from './collections.mjs';
import {designProfile} from './design-engine.mjs';
const e=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const a=(url,label,cls='ga-link')=>'<a class="'+cls+'" href="'+e(url)+'">'+e(label)+' <span aria-hidden="true">↗</span></a>';
// Native controls preserve the existing no-script CSP; every option has a keyboard focus target.
function radios(group,items){return items.map(([id],i)=>'<input type="radio" name="'+group+'" id="'+group+'-'+id+'" value="'+id+'"'+(i===0?' checked':'')+'>').join('')}
function labels(group,items){return items.map(([id,label])=>'<label for="'+group+'-'+id+'">'+e(label)+'</label>').join('')}
const guestTabs=[['home','My stay'],['concierge','Concierge'],['dining','Dining'],['requests','Requests']];
const guestLink=(query,label)=>a('/guest-demo?'+query,label,'r2-guest-action');
export function renderGuestShowcase(){
 const panels=[
 ['home','Welcome home.','Room 204 · Ivory House',royalePhoto('suite',{width:480,credit:false})+'<div class="r2-guest-tiles">'+guestLink('view=concierge&service=cleaning','Housekeeping')+guestLink('view=concierge&service=towels','Fresh towels')+guestLink('view=dining','Dining & transfer')+guestLink('view=hotel','Hotel guide')+'</div>'],
 ['concierge','At your service.','Your personal concierge',guestLink('view=concierge&service=cleaning','Refresh my room')+guestLink('view=concierge&service=towels','Fresh towels')+guestLink('view=concierge&service=maintenance','Report a problem')+guestLink('view=home&dnd=1','Explore privacy mode')],
 ['dining','Make the stay your own.','Fictional hotel service catalogue',guestLink('view=dining&item=breakfast','Breakfast for two')+guestLink('view=dining&item=transfer','Airport transfer')+guestLink('view=dining&item=late_checkout','Late checkout')],
 ['requests','Care in motion.','Sample housekeeping request','<div class="r2-guest-status"><small>ROOM 204</small><strong>Team accepted</strong><span>Illustrative service update</span></div>'+guestLink('view=requests&service=cleaning&step=2','Follow the service journey')]
 ].map(([id,title,sub,body])=>'<article class="r2-choice-panel r2-guest-'+id+'"><div class="r2-guest-welcome"><small>'+e(sub)+'</small><h3>'+e(title)+'</h3></div><div class="r2-guest-content">'+body+'</div></article>').join('');
 return '<div class="r2-guest-stage"><div class="r2-guest-editorial">'+royalePhoto('suite',{width:1000,credit:false})+'<div><p class="ga-index">YOUR HOTEL IN THEIR HANDS</p><h3>Care, wherever they are.</h3><p>From a verified stay entry to a personal service journey, all under the hotel’s identity.</p>'+a('/guest-entry','Explore guest entry','ga-button')+'</div></div><div class="r2-guest-device"><div class="r2-phone-top"><strong>IVORY HOUSE</strong><span>ROOM 204</span></div><fieldset class="r2-choice r2-guest-choices"><legend>Guest experience · interactive sample</legend>'+radios('r2-guest',guestTabs)+'<div class="r2-choice-content">'+panels+'</div><div class="r2-choice-tabs r2-guest-nav">'+labels('r2-guest',guestTabs)+'</div></fieldset><div class="r2-phone-bottom">YOUR PRIVATE STAY · SAMPLE</div></div></div><p class="ga-note">Interactive navigation and links into the existing isolated guest demo. No guest identity or real service requests.</p>';
}
const steps=[['requested','Received'],['assigned','Assigned'],['accepted','Accepted'],['progress','In progress'],['completed','Completed']];
const descriptions=['The example request is received.','The task is assigned to housekeeping.','The team has accepted the task.','Housekeeping is in progress.','The service is completed.'];
export function renderConciergeShowcase(){
 const panels=steps.map(([id,title],i)=>{
  const guest='/guest-demo?view=requests&service=cleaning&step='+i,staff='/staff-demo?role=housekeeping&step='+Math.max(0,i-1);
  return '<article class="r2-choice-panel r2-service-'+id+'"><div class="r2-service-pair"><div class="r2-service-guest"><p class="ga-index">GUEST · ROOM 204</p><blockquote>Could you arrange room cleaning while I’m out?</blockquote><p class="r2-response"><small>CONCIERGE · SCRIPTED EXAMPLE</small>Of course. Here is the status of your sample housekeeping request.</p><div class="r2-service-current"><strong>'+e(title)+'</strong><span>'+e(descriptions[i])+'</span></div>'+a(guest,'Open guest simulation')+'</div><div class="r2-service-staff"><p class="ga-index">STAFF WORKSPACE · SAMPLE</p><h3>Refresh room 204.</h3><ol class="r2-service-track">'+steps.map(([key,label],j)=>'<li class="'+(j<=i?'r2-reached':'')+'"'+(i===j?' aria-current="step"':'')+'><span>'+String(j+1).padStart(2,'0')+'</span>'+e(label)+'</li>').join('')+'</ol>'+(i===0?'<p>Awaiting assignment. The staff example opens at the next, assigned stage.</p>':'<p>'+e(descriptions[i])+'</p>')+a(staff,'Open staff simulation','ga-button')+'</div></div></article>';
 }).join('');
 return '<div class="r2-concierge-stage"><fieldset class="r2-choice"><legend>Explore the same sample request from both perspectives</legend>'+radios('r2-service',steps)+'<div class="r2-choice-tabs r2-service-tabs">'+labels('r2-service',steps)+'</div><div class="r2-choice-content">'+panels+'</div></fieldset><div class="r2-concierge-extra">'+a('/guest-demo?view=hotel','Breakfast & hotel guide')+a('/guest-demo?view=concierge&service=towels','Fresh towels')+a('/guest-demo?view=home&dnd=1','Do not disturb')+'</div><p class="ga-note">Scripted scenario; the two links independently replay the same reference service stage. No live AI, notification or real employee contact.</p></div>';
}
export function renderPhysicalShowcase(){
 const samples=[['welcome','Welcome card'],['room-sign','Room 204 plaque'],['reception','Reception sign']];
 return '<div class="r2-physical-gallery">'+samples.map(([id,title])=>'<article class="r2-physical-object r2-object-'+id+'"><div class="r2-physical-art">'+brandAsset('signature',id).svg+'</div><h3>'+e(title)+'</h3>'+a('/brand-assets/signature/'+id+'.svg','Download SVG')+'</article>').join('')+'</div><div class="r2-entry-specimen"><div class="r2-qr-art">'+physicalSpecimen().svg+'</div><div><p class="ga-index">ENTRY, NOT IDENTITY</p><h3>A considered welcome.</h3><p>This verified QR specimen encodes localhost port 3000, not a phone-reachable hotel address. A permanent entry QR never grants access to a guest’s private stay.</p>'+a('/guest-entry','Open entry demonstration','ga-button')+' '+a('/brand-assets/local-entry-qr.svg','Download local QR specimen')+'</div></div><p class="ga-note">Editable vector print specimens, not photographs of manufactured objects. Production QR, NFC and physical scan testing remain pending.</p>';
}
const brandTabs=[['signature','Signature'],['heritage','Heritage'],['metropolitan','Metropolitan']];
export function renderBrandShowcase(){
 const panels=brandTabs.map(([id,label])=>{
  const c=collections.find(x=>x.id===id),p=designProfile(id),d=royaleDirection(id);
  return '<article class="r2-choice-panel r2-brand-'+id+'"><div class="r2-brand-layout"><div class="r2-brand-mark"><div class="r2-brand-symbol" aria-hidden="true">A</div><small>'+e(label.toUpperCase())+' COLLECTION</small><h3>'+e(c.hotel)+'</h3><p>'+e(d.materials)+'</p><div class="r2-brand-palette">'+['paper','ink','accent'].map(key=>'<div class="r2-brand-swatch r2-brand-swatch-'+key+'"><span>'+e(p[key])+'</span></div>').join('')+'</div>'+a('/brand-demo?collection='+id,'Open Brand Studio','ga-button')+'</div><div class="r2-brand-materials">'+royalePhoto(d.hero,{width:1000,credit:false})+'<div class="r2-brand-paper">'+brandAsset(id,'welcome').svg+brandAsset(id,'room-sign').svg+'</div></div></div></article>';
 }).join('');
 return '<div class="r2-brand-stage"><fieldset class="r2-choice"><legend>Explore three of the twelve visual identities</legend>'+radios('r2-brand',brandTabs)+'<div class="r2-choice-tabs">'+labels('r2-brand',brandTabs)+'</div><div class="r2-choice-content">'+panels+'</div></fieldset><p class="ga-note">Fictional identity specimens generated from existing design profiles. Full Brand Studio includes all twelve collections and SVG downloads; no live hotel changes.</p>'+a('/brand-demo','Explore all brand materials')+'</div>';
}
