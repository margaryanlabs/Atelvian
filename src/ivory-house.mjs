// S06 · scoped to the public fictional Ivory House. No client or studio state.
import {royalePhoto,editorialMediaCatalog} from './collections-royale.mjs';
import {reserveCatalog,renderReserveForm} from './reserve-experience.mjs';
import {sampleServices} from './sample-services.mjs';
import {ivoryArch,renderPrivilegeCard} from './signature-return.mjs';

export const esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const photo=(key,options={})=>royalePhoto(key,{describe:true,...options});
export const link=(url,label,style='ih-link')=>`<a class="${style}" href="${esc(url)}">${esc(label)}<span aria-hidden="true">→</span></a>`;
const service=key=>sampleServices.find(s=>s.key===key);
export const itemHref=item=>'/guest-demo?view=dining&item='+encodeURIComponent(item.key);
const breakfast=service('breakfast');
const heading=(index,label)=>`<p class="ih-line"><span>${index}</span> ${label}</p>`;
const rateFormat=new Intl.NumberFormat('en-US',{currency:'USD',style:'currency',currencyDisplay:'code',minimumFractionDigits:0});

export const hotelPage=slug=>'/demo/ivory-house'+(slug?'?page='+slug:'');
export function ivoryHeader(h,active=''){
 const root=active?hotelPage():'#arrival';
 const dates=active&&active!=='reservations'?hotelPage('reservations'):'#your-stay';
 const sections=[['hotel','about','The Hotel'],...(h.rooms.length?[['stay','rooms','Stay']]:[]),...(breakfast?[['dining','restaurant','Dining']]:[]),['day','experiences','Experiences'],['gallery','gallery','Gallery']];
 const links=sections.map(([anchor,slug,title])=>`<a href="${active?hotelPage(slug):'#'+anchor}"${active===slug?' aria-current="page"':''}>${title}</a>`).join('');
 return `<a class="ih-skip" href="${active?'#ivory-content':'#hotel'}">Skip to the hotel</a>
 <header class="ih-head${active?' ih-inner-head':''}" id="ih-top">
  <a href="${root}" class="ih-name">${ivoryArch}${esc(h.name)}</a>
  <nav aria-label="Hotel chapters">${links}</nav>
  <a class="ih-reserve" href="${dates}">Request stay</a>
  <a class="ih-menu" href="#ih-nav" aria-label="Open hotel menu"><span></span><span></span></a>
  <nav id="ih-nav" tabindex="-1" aria-label="Hotel menu"><a href="${active?'#ih-top':'#arrival'}" class="ih-close">Close ×</a>${links}<a href="${dates}">Request stay</a></nav>
 </header>`;
}

function arrival(h){
 return ivoryHeader(h)+` <main class="ih-main magnum-hotel-signature">
 <section id="arrival" aria-labelledby="ih-title" data-still="loggia">
  ${photo('quietCourt',{eager:true,width:1600,wide:true})}
  <div class="ih-intro">
   <p class="ih-line">${esc(h.city)} · Fictional concept</p>
   <h1 id="ih-title">${esc(h.tagline)}</h1>
   <a class="ih-discover" href="#hotel">Discover your stay <span aria-hidden="true">↓</span></a>
  </div>
 </section>`;
}

function hotel(h){
 return `<section id="hotel" class="ih-wrap">
  <div class="ih-story">${heading('02','The hotel')}
   <h2>Through the courtyard, <em>into the quiet.</em></h2>
   <p>Imagine a house in ${esc(h.city)} built around a pause. Stone holds the warmth of the day. A doorway frames a patch of sky. Inside, soft fabrics take the edge off the city.</p>
   ${link(hotelPage('about'),'Step inside')}
  </div>
  ${photo('stone')}${photo('classicRoom')}
 </section>`;
}

// Join only exact public category matches. The reserve preview has its own room list.
export function ivoryRooms(rooms){
 return rooms.map(room=>{
  const preview=reserveCatalog().find(r=>r.name===room.name);
  return {...room,preview,nightly:preview?rateFormat.format(preview.rate/100)+' per night':null};
 });
}
export function facts({preview,nightly}){
 return preview?`<p class="ih-facts">${esc(preview.area)} · Up to ${preview.capacity} guests</p>
   <p>Sample rate · ${esc(nightly)}</p>`:'';
}
function stay(rooms){
 if(!rooms.length)return '';
 return `<section id="stay" class="ih-wrap">
  ${heading('03','Stay')}<h2>Rooms &amp; Suites</h2>
  ${link(hotelPage('rooms'),'Explore the rooms')}
  <div class="ih-rooms">${rooms.map((room,i)=>`<article>
   ${photo(i?'suite':'creteBedroom')}<h3>${esc(room.name)}</h3>
   <p>${esc(room.description)}</p>
   <details><summary>Room details</summary>
    ${room.preview?`<p>${esc(room.preview.description)}</p>${facts(room)}${link('/booking-demo?room='+room.preview.id+'&step=dates#reserve-dates','Explore sample dates')}`:
    '<p>This room is part of the design collection. The reservation preview lists other categories.</p>'+link('#your-stay','Explore stay options')}
   </details>
  </article>`).join('')}</div>
  ${rooms.length>1?`<details class="ih-compare"><summary>Compare rooms</summary>
   <div class="ih-rooms">${rooms.map(r=>`<div><h3>${esc(r.name)}</h3><p>${esc(r.description)}</p>${facts(r)||'<p>Design concept only · No sample rate.</p>'}</div>`).join('')}</div>
  </details>`:''}
 </section>`;
}

function dining(){
 if(!breakfast)return '';
 return `<section id="dining" class="ih-pair">
  ${photo('warmDining')}
  <div>${heading('04','Dining')}<h2>A table <em>for two.</em></h2>
   <p>Take the morning slowly. Breakfast is served from 07:00 to 10:00 in the Ivory House demo.</p>
   ${link(itemHref(breakfast),breakfast.name)}
  </div>
 </section>`;
}
function services(){
 const extras=[service('transfer'),service('late_checkout')].filter(Boolean);
 return `<section id="services" class="ih-wrap ih-pair">
  <div>${heading('05','Guest services')}<h2>At your <em>own pace.</em></h2>
   <p>Choose a quiet moment for housekeeping or ask for fresh towels through the sample concierge.</p>
   <div class="ih-list">${link('/guest-demo?view=concierge&choice=cleaning','Room care')}
   ${extras.map(s=>link(itemHref(s),s.name)).join('')}</div>
  </div>
  ${photo('lounge')}
 </section>`;
}

function day(h){
 const moments=[
  ['Morning','diningHall','The first light',breakfast?'Linger over breakfast for two.':'Start the day in your own time.',breakfast?'#dining':'#hotel','Start the morning'],
  ['Afternoon','mediterraneanCourt','A little air','Step out for a while. Choose a room refresh before you return.','/guest-demo?view=concierge&choice=cleaning','Explore housekeeping'],
  ['Evening','transferArrival','Back inside','Settle in for the evening. Explore privacy mode for a quieter room.','/guest-demo?view=home&dnd=1','Explore privacy mode']
 ];
 return `<section id="day" class="ih-wrap">
  ${heading('06','Experiences')}<h2>A day at <em>${esc(h.name)}.</em></h2>
  ${link(hotelPage('experiences'),'Find your stay')}
  <div class="ih-hours">${moments.map(([time,key,title,copy,url,action])=>`<article>
   ${photo(key)}<p class="ih-line">${time}</p><h3>${title}</h3><p>${copy}</p>${link(url,action)}
  </article>`).join('')}</div>
 </section>`;
}

// A modal starts on the chosen frame without script. Native scroll snap keeps touch
// and keyboard navigation together. Closed dialogs use the same lazy photo URLs.
const catalogue=editorialMediaCatalog();
const plates=[['stone','Doorway'],['suite','Suite'],['warmDining','Table'],['quietCourt','Courtyard']];
export function ivoryGallery(){
 return `<section class="ih-wrap" id="gallery">
  ${heading('07','Gallery')}<h2>Light, texture, <em>stillness.</em></h2>
  <p>Independent editorial photographs for a fictional hotel.</p>
  ${ivoryPlates(plates)}
 </section>`;
}

export function ivoryPlates(plates,{eager=false}={}){
 return `<div class="ih-plates">${plates.map(([key,label],i)=>{
   const frames=plates.slice(i).concat(plates.slice(0,i));
   return `<div class="ih-plate">${photo(key,{credit:false,eager:eager&&i===0,wide:eager&&i===0})}
    <button class="ih-open" commandfor="plate-${i}" command="show-modal" aria-label="Enlarge ${esc(label)}"><span aria-hidden="true">＋</span></button>
    <dialog id="plate-${i}" aria-label="Ivory House photo gallery" class="ih-lightbox">
     <div class="ih-tools"><label><input type="checkbox"> Zoom</label>
      <button commandfor="plate-${i}" command="close">Close ×</button>
     </div>
     <div class="ih-reel" tabindex="0" autofocus role="region" aria-label="Photographs. Swipe or use the arrow keys.">
      ${frames.map(([image,title],j)=>`<div class="ih-frame" tabindex="-1" id="frame-${i}-${j}">
       <div class="ih-pan">${photo(image,{wide:true,width:1600})}</div>
       <div class="ih-caption">
        <a href="#frame-${i}-${(j+frames.length-1)%frames.length}" aria-label="Previous photograph">←</a>
        <span>${esc(title)} · ${(i+j)%frames.length+1} / ${frames.length}</span>
        <a href="#frame-${i}-${(j+1)%frames.length}" aria-label="Next photograph">→</a>
       </div>
      </div>`).join('')}
     </div>
    </dialog>
   </div>`;
  }).join('')}</div>`;
}

export function ivoryReturn(){
 return `<div class="ih-return">
  <div class="ih-card">${renderPrivilegeCard()}</div>
  <div><p class="ih-line">Private guest privileges · Demo</p>
   <h3>Return to Ivory House.</h3>
   <p>A preview of a future invitation. No membership is issued and no member rate applies.</p>
   ${link('/booking-demo','Explore another stay')}
  </div>
 </div>`;
}
function yourStay(){
 return `<section id="your-stay" class="ih-wrap">
  ${heading('08','Your stay')}<h2>When would you <em>like to arrive?</em></h2>
  <p>Try dates and room options in a fictional stay. No real reservations or payments.</p>
  ${renderReserveForm(undefined,{landing:true})}
  <div class="ih-answers">
   <details><summary>Is my stay confirmed?</summary><p>No. Sample dates, availability and prices are illustrative. No request is sent to a hotel.</p></details>
   <details><summary>Which rooms can I try?</summary><p>The booking preview uses its own sample categories. Enter one to thirty nights and up to six guests to explore the rooms that fit.</p></details>
   <details><summary>Where can I find help during a stay?</summary><p>Explore care requests and the hotel guide in the fictional guest experience.</p>${link('/guest-demo?view=hotel','Open the hotel guide')}</details>
  </div>
  ${ivoryReturn()}
 </section>`;
}
function photography(h,keys=['quietCourt','stone','classicRoom',...(h.rooms.length?['creteBedroom']:[]),'suite','warmDining','lounge','diningHall','mediterraneanCourt','transferArrival']){
 return `<details class="ih-credits"><summary>Photography</summary>
  <p>Editorial inspiration from Unsplash. These are separate references for an imagined hotel.</p>
  <ul>${keys.map(key=>{
    const {author,source,subject}=catalogue.find(image=>image.key===key);
    return `<li><a href="${esc(source)}" rel="noopener noreferrer">${esc(author)}</a> · ${esc(subject)}</li>`;
  }).join('')}</ul></details>`;
}

export function renderIvoryHome(h,pages){
 return arrival(h)+hotel(h)+stay(ivoryRooms(h.rooms))+dining()+services()+day(h)+ivoryGallery()+yourStay()+'</main>'+ivoryFooter(h,pages);
}

export function ivoryFooter(h,pages,keys){
 return `<footer class="ih-foot">
  <a href="${keys?hotelPage():'#arrival'}" class="ih-name">${ivoryArch}${esc(h.name)}</a>
  <details><summary>${keys?'All '+pages.length+' pages':'Hotel pages'}</summary><nav aria-label="All concept pages">
   ${pages.map(p=>`<a href="/demo/ivory-house?page=${esc(p.slug)}">${esc(p.title)}</a>`).join('')}
  </nav></details>
  ${keys?.length===0?'':photography(h,keys)}
  <a href="/#l05">All collections</a><a href="/welcome?collection=signature">Concept by ATELVIAN</a>
 </footer>`;
}
