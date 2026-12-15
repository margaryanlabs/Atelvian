// RENAISSANCE 2.0 L04–L07 — guided public experiences only.
import {royalePhoto,royaleCollectionCard,royaleDirection} from './collections-royale.mjs';
import {designProfile} from './design-engine.mjs';
const e=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const a=(href,label,cls='ga-link')=>'<a class="'+cls+'" href="'+e(href)+'">'+e(label)+' ↗</a>';
const websitePages=[
 ['home','Home','lounge','The art of quiet arrivals.','A considered welcome. A space of your own.'],
 ['rooms','Rooms','suite','Make yourself at home.','Explore the accommodation concept.'],
 ['restaurant','Dining','stone','A table worth lingering at.','A dining concept, subject to hotel approval.'],
 ['experiences','Experiences','sea','Discover a different rhythm.','A destination experience, subject to hotel approval.']
];
export function renderWebsiteShowcase(){
 const pages=websitePages.map(([id,label,photo,title,copy])=>'<article class="r2-web-page r2-web-'+id+'">'+royalePhoto(photo,{width:1000,credit:false})+'<div class="r2-web-story"><small>IVORY HOUSE · '+e(label.toUpperCase())+'</small><h3>'+e(title)+'</h3><p>'+e(copy)+'</p>'+a('/demo/ivory-house?page='+id,'Explore '+label.toLowerCase(),'ga-button')+'</div></article>').join('');
 return '<div class="r2-web-showcase"><fieldset class="r2-web-controls"><legend>Explore the fictional hotel website</legend>'+websitePages.map(([id],i)=>'<input type="radio" name="r2-web-page" id="r2-web-'+id+'"'+(i===0?' checked':'')+'>').join('')+'<input type="radio" name="r2-web-device" id="r2-web-desktop" checked><input type="radio" name="r2-web-device" id="r2-web-mobile"><div class="r2-web-toolbar"><div class="r2-web-tabs">'+websitePages.map(([id,label])=>'<label for="r2-web-'+id+'">'+e(label)+'</label>').join('')+'</div><div class="r2-web-tabs r2-device-tabs"><label for="r2-web-desktop">Desktop</label><label for="r2-web-mobile">Mobile</label></div></div><div class="r2-web-viewport"><div class="r2-web-browser"><div class="r2-web-brand"><strong>IVORY HOUSE</strong>'+a('/booking-demo','Reserve','r2-web-reserve')+'</div>'+pages+'</div></div></fieldset><div class="r2-showcase-footer"><p>Illustrative website preview. The page links open the existing full concept routes.</p>'+a('/demo/ivory-house','Visit the complete concept')+'</div></div>';
}
export function renderWorlds(collections){
 return '<div class="r2-worlds"><div class="r2-world-intro"><span>THE DESIGN LIBRARY / 12 WORLDS</span><p>Scroll to explore. Each concept includes its own design profile and existing page navigation.</p></div><div class="ga-gallery r2-world-gallery" tabindex="0" aria-label="Twelve fictional hotel collections">'+collections.map((c,i)=>{
  const d=royaleDirection(c.id),p=designProfile(c.id);
  return '<div class="r2-world r2-world-'+e(c.id)+'">'+royaleCollectionCard(c,i)+'<div class="r2-world-palette" aria-label="Collection palette"><span class="r2-swatch r2-swatch-paper" data-color="'+e(p.paper)+'">'+e(p.paper)+'</span><span class="r2-swatch r2-swatch-ink" data-color="'+e(p.ink)+'">'+e(p.ink)+'</span><span class="r2-swatch r2-swatch-accent" data-color="'+e(p.accent)+'">'+e(p.accent)+'</span></div><p class="r2-world-materials">'+e(d.materials)+'</p>'+a('/welcome?collection='+encodeURIComponent(c.id),'Make it yours')+'</div>';
 }).join('')+'</div><p class="ga-note">Fictional concepts. Editorial photography is shared across some directions; these are not commissioned property photographs.</p></div>';
}
export function renderReserveShowcase(){
 return '<div class="r2-reserve-stage"><div class="r2-reserve-editorial">'+royalePhoto('suite',{width:1000,credit:false})+'<div><small>IVORY HOUSE · FICTIONAL HOTEL</small><h3>Find your perfect stay.</h3><p>Choose a room, review your stay and see the sample cash-on-arrival option.</p></div></div><div class="r2-reserve-panel"><p class="ga-index">PREMIUM RESERVE</p><h3>Begin your stay.</h3><form method="get" action="/booking-demo" class="r2-reserve-form"><label>Check-in<input type="date" name="arrival" required></label><label>Check-out<input type="date" name="departure" required></label><label>Guests<select name="guests">'+[1,2,3,4,5,6].map(n=>'<option value="'+n+'"'+(n===2?' selected':'')+'>'+n+(n===1?' guest':' guests')+'</option>').join('')+'</select></label><button class="ga-button">Explore sample rooms ↗</button></form><ol class="r2-reserve-steps"><li>Dates</li><li>Room</li><li>Review</li></ol><p class="ga-note">Sample dates, rooms and prices. No live inventory, booking, personal information or payment.</p></div></div>';
}
