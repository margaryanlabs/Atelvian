// RENAISSANCE 2.0 L04–L07 — guided public experiences only.
import {royalePhoto,royaleCollectionCard,royaleDirection,reserveRoomPhoto,editorialPagePhoto} from './collections-royale.mjs';
import {collections as referenceCollections} from './collections.mjs';
import {designProfile} from './design-engine.mjs';
import {findPublicHotel} from './hotels.mjs';
import {reserveCatalog,renderReserveForm} from './reserve-experience.mjs';
const e=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const a=(href,label,cls='ga-link')=>'<a class="'+cls+'" href="'+e(href)+'">'+e(label)+' →</a>';
const websitePages=[
 ['home','Home','The art of quiet arrivals.','A considered welcome. A space of your own.','Explore the hotel'],
 ['rooms','Rooms','Make yourself at home.','Discover the fictional accommodation concept.','Explore rooms'],
 ['restaurant','Dining','A table worth lingering at.','A dining concept, subject to hotel approval.','Discover dining'],
 ['experiences','Experiences','Discover a different rhythm.','A destination experience, subject to hotel approval.','Explore experiences'],
 ['gallery','Gallery','A visual sense of place.','Editorial photographs illustrate the design direction.','Explore gallery'],
 ['reservations','Reserve','Your next considered stay.','Sample rooms and rates only. No live availability or payment.','Try sample booking']
];
const webThemes=['signature','heritage','metropolitan'].map(id=>referenceCollections.find(c=>c.id===id));
const viewports=[
 ['auto','Auto'],['desktop','Desktop'],['tablet','Tablet'],['fold','Fold open'],['cover','Fold cover'],['mobile','Mobile']
];
export function websitePreviewState(query=''){
 const q=new URLSearchParams(query);
 return {theme:webThemes.find(c=>c.id===(q.get('im-web-theme')??q.get('webTheme')))?.id??webThemes[0].id,page:websitePages.find(p=>p[0]===(q.get('r2-web-page')??q.get('webPage')))?.[0]??websitePages[0][0],device:viewports.find(([key])=>key===(q.get('r2-web-device')??q.get('webDevice')))?.[0]??'desktop'};
}
export function renderWebsiteShowcase(query='',{focused=false}={}){
 const state=websitePreviewState(query);
 const devices=viewports.map(([id])=>'<input type="radio" name="r2-web-device" id="r2-web-'+id+'" value="'+id+'"'+(state.device===id?' checked':'')+'>').join('');
 const labels=viewports.map(([id,label])=>'<label for="r2-web-'+id+'">'+label+'</label>').join('');
 const retry='<details class="r9-recovery"><summary>Image unavailable?</summary><p>Check your connection and retry this preview. The hotel, page and frame stay selected.</p><button type="submit" formaction="'+(focused?'/experience#website-preview':'/#l04')+'"'+(focused?' name="studio" value="website"':'')+'>Retry preview</button></details>';


 const themes=webThemes.map((c,i)=>'<input type="radio" name="im-web-theme" id="im-web-'+e(c.id)+'" value="'+e(c.id)+'"'+(c.id===state.theme?' checked':'')+'>').join('');
 const themeTabs='<div class="im-web-themes" aria-label="Hotel design direction">'+webThemes.map(c=>'<label for="im-web-'+e(c.id)+'">'+e(c.name)+'</label>').join('')+'</div>';
 const previews=webThemes.map(c=>{
  const d=royaleDirection(c.id),hotelUrl='/demo/'+c.slug,hotel=findPublicHotel(c.slug);
  const pages=websitePages.map(([id,label,title,copy,cta])=>{
   const photo=editorialPagePhoto(c.id,id);
   const url=id==='reservations'?'/booking-demo':hotelUrl+'?page='+id;
   const detail=id==='rooms'?'<div class="im-web-page-detail"><strong>Accommodation concept</strong><span>Room descriptions · Editorial references</span><ul class="mj-web-room-list">'+hotel.rooms.map(r=>'<li><strong>'+e(r.name)+'</strong><span>'+e(r.description)+'</span></li>').join('')+'</ul></div>':id==='restaurant'?'<div class="im-web-page-detail"><strong>Dining concept</strong><span>Menus and hours require owner approval.</span><span>Atmosphere · Menu concept · Dining inquiries</span></div>':id==='experiences'?'<div class="im-web-page-detail"><strong>Explore the setting</strong><span>Activities subject to confirmation.</span><span>Architecture · Local discovery · Guest assistance</span></div>':id==='gallery'?'<div class="im-web-gallery">'+royalePhoto(d.interior,{width:480,credit:false})+royalePhoto(d.hero,{width:480,credit:false})+'</div>':id==='reservations'?'<div class="im-web-page-detail"><strong>Dates → Rooms → Review</strong><ol class="mj-web-reserve-steps"><li>Dates</li><li>Rooms</li><li>Review</li></ol><span>Ivory House sample booking, not this hotel’s availability.</span></div>':'';
   return '<article class="r2-web-page r2-web-'+id+'"><div class="im-web-page-image">'+royalePhoto(photo,{width:1000,credit:false,describe:true,wide:id==='home'})+'</div><div class="r2-web-story"><small>'+e(c.hotel.toUpperCase())+' · '+e(label.toUpperCase())+'</small><h3>'+e(id==='home'?d.headline:title)+'</h3><p>'+e(id==='home'?c.tagline:copy)+'</p>'+detail+a(url,cta,'ga-button')+'</div></article>';
  }).join('');
  return '<div class="im-web-property im-web-property-'+e(c.id)+'"><div class="magnum-browser-bar" aria-hidden="true"><span>● ● ●</span><span>'+e(c.slug)+'.example</span><span>CONCEPT</span></div><div class="r2-web-brand"><strong>'+e(c.hotel.toUpperCase())+'</strong>'+a('/booking-demo','Sample reserve','r2-web-reserve')+'</div>'+pages+'<div class="im-web-site-end"><span>FICTIONAL CONCEPT · '+e(c.name.toUpperCase())+'</span>'+a(hotelUrl,'Visit '+c.hotel,'ga-button')+' '+a('/composer-demo?collection='+encodeURIComponent(c.id),'Design studio')+'</div></div>';
 }).join('');
 return '<div class="r2-web-showcase magnum-website im-website"><form class="ux-web-form" method="get" action="'+(focused?'/#l04':'/experience#website-preview')+'">'+(focused?'':'<input type="hidden" name="studio" value="website">')+'<fieldset class="r2-web-controls"><legend>Explore the fictional hotel website</legend>'+websitePages.map(([id],i)=>'<input type="radio" name="r2-web-page" id="r2-web-'+id+'" value="'+id+'"'+(id===state.page?' checked':'')+'>').join('')+devices+themes+'<p class="mj-web-control-caption">01 / HOTEL IDENTITY</p>'+themeTabs+'<p class="mj-web-control-caption">02 / PAGE</p><div class="r2-web-toolbar"><div class="r2-web-tabs">'+websitePages.map(([id,label])=>'<label for="r2-web-'+id+'">'+e(label)+'</label>').join('')+'</div><p class="mj-web-control-caption">03 / FRAME WIDTH</p><div class="r2-web-tabs r2-device-tabs">'+labels+'</div></div><div class="ux-web-handoff"><small>Auto fills the canvas. Frames fit the available space up to their width limit.</small><button class="ux-web-expand" type="submit">'+(focused?'Return to landing':'Expand preview')+' <span aria-hidden="true">'+(focused?'←':'→')+'</span></button></div><div class="r2-web-viewport"><div class="r2-web-browser">'+previews+'</div></div>'+retry+'</fieldset></form><div class="r2-showcase-footer"><p>Three design references and six page previews. Frame limits in CSS pixels are Desktop 1120, Tablet 768, Fold open 720, Fold cover 344 and Mobile 390. These are layout previews. Open a complete fictional property to explore all 14 pages.</p>' +a('/experience?studio=collection#l05','Explore all twelve worlds')+'</div></div>';
}
const worldOrder=['signature','imperial','metropolitan','mediterranean','alpine','nordic','heritage','coastal','urban-loft','wellness','desert','avant-garde'];
const worldCharacter={
 signature:'Quiet editorial · generous whitespace',imperial:'Ceremonial symmetry · grand arrival',metropolitan:'Urban geometry · typographic contrast',mediterranean:'Sunlit courtyard · relaxed editorial',alpine:'Panoramic landscape · grounded typography',nordic:'Functional grid · minimal composition',heritage:'Framed architecture · historic proportions',coastal:'Horizon-led · airy typography','urban-loft':'Industrial asymmetry · graphic structure',wellness:'Restorative rhythm · soft proportions',desert:'Expansive negative space · earth tones','avant-garde':'Sculptural offset · expressive geometry'
};
// Authored composition recipes, never user-controlled CSS.
const worldRecipes=Object.freeze({
 signature:['editorial','16/10','16/9','52% 50%','1.2fr .8fr'],
 imperial:['gallery','16/9','4/3','50% 40%','1fr 1fr'],
 metropolitan:['reverse','4/3','16/9','52% 50%','.85fr 1.15fr'],
 mediterranean:['editorial','5/4','3/2','50% 52%','1.08fr .92fr'],
 alpine:['panorama','21/9','16/9','50% 45%','1.3fr .7fr'],
 nordic:['reverse','4/5','4/3','50% 50%','.95fr 1.05fr'],
 heritage:['gallery','16/10','3/2','50% 45%','1fr 1fr'],
 coastal:['panorama','2/1','16/10','52% 48%','1.1fr .9fr'],
 'urban-loft':['reverse','5/4','3/2','50% 50%','.7fr 1.3fr'],
 wellness:['editorial','4/3','16/10','50% 55%','1fr 1fr'],
 desert:['panorama','21/9','4/3','50% 52%','1.15fr .85fr'],
 'avant-garde':['gallery','16/9','5/4','50% 40%','.8fr 1.2fr']
});
export function worldComposition(id){
 if(!Object.hasOwn(worldRecipes,id))throw Error('Unknown collection');
 const [family,cover,interior,focal,columns]=worldRecipes[id];return {family,cover,interior,focal,columns};
}
// The cover edit and the full library use the same reference properties.
export function renderPrivateSelection(collections=referenceCollections){
 const selection=['signature','heritage','metropolitan','mediterranean'];
 const covers=selection.map((id,i)=>{
  const c=collections.find(item=>item.id===id);
  const d=royaleDirection(id);
  return `<article id="world-${id}">
   ${royalePhoto(d.hero,{describe:true})}
   <div><small>0${i+1} / ${e(c.hotel)}</small>
    <h3>${e(c.name)}</h3><p>${e(d.materials)}</p>
    ${a('/demo/'+c.slug,'Open concept')}</div>
  </article>`;
 });
 return `<div class="av-selection">${covers.join('')}</div>
  <div class="av-all">${a('/experience?studio=collection#l05','Explore all 12 concepts','ga-button')}</div>`;
}
export function renderPrivateLibrary(query){
 return renderWorlds(referenceCollections,query);
}
// Old landing permalinks open only the requested concept. The complete
// picker lives in the separate collection view.
export function renderLinkedConcept(collections,query){
 const id=new URLSearchParams(query).get('world');
 const selected=collections.find(c=>c.id===id)??collections.find(c=>c.id==='signature');
 return renderWorlds([selected],query)+a('/experience?studio=collection&world='+selected.id+'#l05','Explore all 12 concepts','ga-button');
}
export function renderWorlds(collections,query=''){
 const ordered=worldOrder.map(id=>collections.find(c=>c.id===id)).filter(Boolean);
 const selected=ordered.find(c=>c.id===new URLSearchParams(query).get('world'))?.id??ordered[0]?.id;
 return '<div class="r2-worlds magnum-worlds sovereign-worlds im-world-library"><div class="r2-world-intro"><span>THE DESIGN LIBRARY / '+(ordered.length===1?'LINKED CONCEPT':ordered.length+' WORLDS')+'</span><p>Discover an architectural identity. Explore its composition, interior reference and design language.</p></div><fieldset class="im-world-picker"><legend>Choose your design collection</legend>'+ordered.map((c,i)=>'<input type="radio" name="im-world" id="im-world-'+e(c.id)+'"'+(c.id===selected?' checked':'')+'>').join('')+'<div class="magnum-world-index">'+ordered.map((c,i)=>'<label for="im-world-'+e(c.id)+'"><small>'+String(i+1).padStart(2,'0')+'</small><strong>'+e(c.name)+'</strong></label>').join('')+'</div><div class="magnum-world-gallery">'+ordered.map((c,i)=>{
  const d=royaleDirection(c.id),p=designProfile(c.id),recipe=worldComposition(c.id);
  return '<article id="world-'+e(c.id)+'" class="r2-world magnum-world r2-world-'+e(c.id)+'" data-mj-world-composition="'+e(recipe.family)+'"><div class="magnum-world-image">'+royalePhoto(d.hero,{width:1000,credit:true})+'<span class="magnum-world-number">'+String(i+1).padStart(2,'0')+'</span><div class="im-world-interior">'+royalePhoto(d.interior,{width:480,credit:true})+'<span>INTERIOR REFERENCE</span></div></div><div class="magnum-world-copy"><p class="ga-kicker">'+e(c.name.toUpperCase())+' / FICTIONAL CONCEPT</p><h3>'+e(c.hotel)+'</h3><p class="magnum-world-tagline">'+e(c.tagline)+'</p><p class="mj-world-character">'+e(worldCharacter[c.id])+'</p><details class="sovereign-world-notes"><summary>Design notes &amp; palette</summary><p>'+e(c.description)+'</p><div class="r2-world-palette" aria-label="Collection palette"><span class="r2-swatch r2-swatch-paper">'+e(p.paper)+'</span><span class="r2-swatch r2-swatch-ink">'+e(p.ink)+'</span><span class="r2-swatch r2-swatch-accent">'+e(p.accent)+'</span></div><p class="r2-world-materials">'+e(d.materials)+'</p></details><div class="magnum-world-actions">'+a('/demo/'+c.slug,'Experience this world','ga-button')+a('/welcome?collection='+encodeURIComponent(c.id),'Make it yours')+a('/composer-demo?collection='+encodeURIComponent(c.id),'Open Architect')+'<a class="im-world-permalink" href="/?world='+encodeURIComponent(c.id)+'#l05">Collection link</a><a class="mj-world-index-return" href="'+(ordered.length===1?'/#l05':'#l05')+'">Back to collections ↑</a></div></div></article>';
 }).join('')+'</div></fieldset><p class="ga-note">Fictional concepts. Twelve distinct credited cover references and twelve distinct primary interior references. Secondary references are reused across some directions. New source pages have author and license information; image loading, crop and property rights remain subject to review. These are not photographs of the fictional properties.</p></div>';
}
export function renderReserveShowcase(){
 const catalog=reserveCatalog().map(r=>'<article class="magnum-reserve-category">'+royalePhoto(reserveRoomPhoto(r.id),{width:800,credit:false})+'<div><p class="ga-index">'+e(r.area)+' · UP TO '+r.capacity+' GUESTS</p><h4>'+e(r.name)+'</h4><p>'+e(r.description)+'</p><strong>$'+(r.rate/100).toFixed(0)+' <small>/ night · sample</small></strong></div></article>').join('');
 return '<div class="magnum-reserve-showcase sovereign-reserve-showcase"><div class="r2-reserve-stage"><div class="r2-reserve-editorial">'+royalePhoto('suite',{width:1000,credit:false})+'<div><small>IVORY HOUSE · FICTIONAL HOTEL</small><h3>A beautiful stay begins here.</h3><p>From the first date selection to the final review, keep the reservation journey in the hotel’s own identity.</p></div></div><div class="r2-reserve-panel"><p class="ga-index">PREMIUM RESERVE</p><h3>Begin your stay.</h3>'+renderReserveForm(undefined,{landing:true})+'<a class="ga-link sv-calendar-link" href="/booking-demo?pick=arrival#reserve-calendar">Open the full date calendar →</a><ol class="r2-reserve-steps"><li>Dates</li><li>Room</li><li>Review</li></ol><p class="ga-note">Sample dates, rooms and prices. No live inventory, booking, personal information or payment.</p></div></div><div class="magnum-reserve-intro"><p class="ga-kicker">THE ACCOMMODATION CONCEPT</p><h3>Three ways to stay.</h3><p>Illustrative categories and rates from the existing reservation scenario.</p></div><div class="magnum-reserve-catalog">'+catalog+'</div><div class="magnum-reserve-disclosure"><strong>Direct relationship. Transparent review.</strong><p>Explore a sample cash-on-arrival option. Availability, taxes, extras and cancellation policies are not modeled.</p>'+a('/booking-demo','Open the complete reservation preview')+'</div></div>';
}
