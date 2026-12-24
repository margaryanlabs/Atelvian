// Public editorial layers. The controls work on the script-free application too.
import {designProfile} from './design-engine.mjs';
import {collections} from './collections.mjs';
import {royalePhoto,royaleDirection} from './collections-royale.mjs';
import {renderReserveForm} from './reserve-experience.mjs';
import {renderPrivilegeCard,ivoryArch} from './signature-return.mjs';
import {guestStayContext,careProgress} from './guest-presentation.mjs';
import {replayStaffExperience} from './staff-experience-adapter.mjs';
import {roomSignal} from './command-reborn.mjs';
import {findPublicHotel} from './hotels.mjs';
import {esc,hotelPage} from './ivory-house.mjs';

const photo=key=>royalePhoto(key,{credit:false,describe:true});
const tab=(group,title,i)=>`<label><input type="radio" name="${group}" value="${i}"${i?'':' checked'}><span>${title}</span></label>`;
const link=(path,title)=>`<a href="${esc(path)}">${title} ↗</a>`;
function palette(id){
 const {paper,ink,primary,accent}=designProfile(id);
 return [paper,ink,primary,accent].join(',');
}
export function spatialCollection(){
 return `<div class="sc-loggia" data-film="loggia">${photo('quietCourt')}<em>Between sun<br>and stone.</em></div>
 <nav class="sc-track" aria-label="Focus on a design direction">${collections.map(c=>
  `<a href="/experience?studio=collection&amp;world=${c.id}#l05" data-palette="${palette(c.id)}">${photo(royaleDirection(c.id).hero)}<span>${esc(c.name)} ↗</span></a>`).join('')}</nav>`;
}

export function comparisonMenu(){
 return `<div class="sc-tabs">${['Homepage','Rooms','Mobile','Reservation','Guest experience','Identity'].map((t,i)=>tab('sc-page',t,i)).join('')}</div>`;
}
export function comparisonPages(hotel){
 const suite=hotel.rooms.find(r=>r.name==='Signature Suite')||hotel.rooms[0];
 const pages=[
  ['Arrival',hotel.name,hotel.tagline,'lounge','suite',hotelPage(),'Explore the hotel'],
  ['Suite',suite.name,suite.description,'suite','classicRoom',hotelPage('rooms'),'See rooms'],
  ['Welcome',hotel.name,hotel.tagline,'stone','lounge',hotelPage('about'),'Visit the house'],
  ['Breakfast terrace','Plan your stay','Choose dates and compare sample rooms.','warmDining','suite',hotelPage('reservations'),'Choose dates'],
  ['Details','A little care','Ask the team to refresh your room.','classicRoom','stone','/guest-demo?view=concierge','Open concierge'],
  ['Evening',hotel.name,hotel.tagline,'quietCourt','stone',hotelPage('gallery'),'Explore the gallery']
 ];
 return pages.map(([scene,title,copy,wide,detail,url,cta],i)=>`<div class="av-proof">
  <div class="av-main-photo" data-plate="${i}" data-scene="${scene}">${photo(wide)}</div>
  <div class="av-hotel-title"><div class="fp-edition">${['Official site · Direct enquiries','Stay · Room guide','Mobile · Explore','Reserve · Direct','Guest · Room care','Identity · SEO / GEO'][i]}</div><small>${esc(hotel.city)} · DEMO</small>
   <h3>${esc(title)}</h3><p>${esc(copy)}</p>${link(url,cta)}
  </div>
  <div class="av-room-photo" data-plate="${(i+1)%6}">${photo(detail)}</div>
 </div>`).join('');
}

export function connectedJourney(){
 const hotel=findPublicHotel('ivory-house');
 const rooms=replayStaffExperience({role:'reception',step:4,dnd:false}).rooms;
 const chapters=[
  ['Discover','The search','Looking for a courtyard in '+esc(hotel.city)+', Alex discovers Ivory House. A photograph gives the place a name.',
   `<div class="sc-result"><small>Example search · No ranking</small><p>Courtyard hotel in ${esc(hotel.city)}</p>${link(hotelPage(),esc(hotel.name))}<p>${esc(hotel.tagline)}</p></div>`, 'stone', '#l15','Explore discovery'],
  ['Reserve','A room for two','Alex compares the rooms and chooses dates. The hotel still needs to confirm the request.',
   renderReserveForm(undefined,{landing:true}),'suite',hotelPage('rooms')+'&view=compare','Compare rooms'],
  ['Arrive','A personal welcome','At reception, an invitation opens a private guest space. Access to a real stay requires verification.',
   '<div class="fp-invite">'+ivoryArch+'<strong>For Alex · A private invitation</strong></div>'+guestStayContext('204',{known:false}),'lounge','/guest-demo','Enter the sample stay'],
  ['Experience','A quiet request','Alex asks for housekeeping. The guest can follow the request without calling the front desk.',
   '<strong>Room 204 · Housekeeping</strong>'+careProgress(2),'classicRoom','/guest-demo?view=requests&service=cleaning&step=2','View the request'],
  ['Operate','Behind the scenes','Housekeeping checks privacy before work begins. Reception can review room status and the owner can follow operations.',
   rooms.filter(r=>String(r.number)==='204').map(r=>roomSignal(r)).join('')+careProgress(4)+link('/staff-demo?role=housekeeping','Housekeeping'),'quietCourt','/workspace-demo?view=rooms','Review rooms'],
  ['Return','A table in the sun','Alex remembers breakfast on the terrace. With permission, a future invitation can lead straight back to the house.',
   '<div class="fp-return-note"><strong>For Alex · With permission</strong><p>Breakfast on the terrace, on your next visit.</p>'+link('/booking-demo','Request a return stay')+'</div>','warmDining','/guest-demo?view=return','Plan a return']
 ];
 return `<section class="sc-story" id="relationship">
  <p class="sc-label">The connected journey &nbsp; / &nbsp; Ivory House</p>
  <h2>One guest. <em>An entire relationship.</em></h2>
  <p>One fictional stay in six scenes. Sample views are independent. No live data exchange.</p>
  <fieldset><legend>Follow Alex through Ivory House</legend>
   <div class="sc-tabs">${chapters.map(([name],i)=>tab('journey',name,i)).join('')}</div>
   <div class="sc-progress"></div>
   ${chapters.map(([,title,copy,ui,key,url,cta],i)=>`<div class="sc-episode">
    <div class="sc-scene" data-still="${['threshold','suite','stay','linen','loggia','terrace'][i]}">${photo(key)}</div>
    <div><small>0${i+1} &nbsp; / &nbsp; 06 · ${['Discovered · Inspired','Reserved · Request only','Invited · Recognized','Experiencing','Connected','Remembered · Returning'][i]}</small><h3>${title}</h3><p>${copy}</p>
     <div class="sc-ui">${ui}</div>${link(url,cta)}</div>
   </div>`).join('')}
  </fieldset>
 </section>`;
}
export function hospitality(){
 const segments=[
  ['Boutique Hotels','suite','A distinctive room sets the tone. Carry that character into the welcome and the guest’s private invitation.'],
  ['Independent Hotels','stone','For family houses and independent hotels of 5–80 rooms, an enquiry can go directly to the people who know the property.'],
  ['Villas &amp; Retreats','quietCourt','Give guests a sense of privacy, then let them explore a breakfast or a transfer before they ask.'],
  ['Serviced Residences','lounge','For longer stays, discuss recurring care and service needs. Suitability depends on your operating model.']
 ];
 return `<fieldset class="sc-faces"><legend>Choose your property type</legend>
 ${segments.map(([title,key,copy],i)=>`<div>${tab('sc-segment',title,i)}<p>${copy}</p><div class="sc-scene">${photo(key)}</div></div>`).join('')}
 </fieldset>`;
}

const purpose={
 CREATOR:'Build a creative brief from the character of the hotel.', OFFER:'Combine a stay with optional experiences.',YIELD:'Compare rate scenarios before setting a price.',CONVERT:'Find friction between room selection and enquiry.',
 AURORA:'Inspect page titles and factual search metadata.',HORIZON:'Review answers against published hotel facts.',RADAR:'Observe changes in competing offers.',DISCOVER:'Check location and local discovery facts.',
 MAGNET:'Identify what draws interest to the house.',REACH:'Choose audiences for hotel stories.',ALLIANCE:'Trace enquiries referred by partners.',CAMPAIGN:'Coordinate promotions across selected channels.',
 RESERVE:'Compare rooms and review a sample direct request.',RECOVERY:'Identify unfinished enquiries eligible for follow-up.',ATTRIBUTION:'Relate confirmed reservations to known sources.',
 VOYAGE:'Organise the stages of a stay.',PULSE:'Surface unresolved service feedback.',REPUTATION:'Group review themes for management.',
 MEMORY:'Recall only preferences a guest agreed to share.',LOYALTY:'Connect recognition to an invitation to return.',AMBASSADOR:'Coordinate guest referrals with permission.',
 ORBIT:'Coordinate approved channel connections.',SIGNAL:'Surface events that need team attention.',FORESIGHT:'Review demand patterns before planning offers.'
};
const groups=[
 ['CREATE',['CREATOR','Creative direction'],['OFFER','Offer design'],['YIELD','Rate scenarios'],['CONVERT','Conversion paths']],
 ['DISCOVER',['AURORA','Search readiness'],['HORIZON','AI discovery research'],['RADAR','Market signals'],['DISCOVER','Local discovery']],
 ['ACQUIRE',['MAGNET','Guest interest'],['REACH','Audience reach'],['ALLIANCE','Partner channels'],['CAMPAIGN','Campaign planning']],
 ['CONVERT',['RESERVE','Direct stay request'],['RECOVERY','Unfinished enquiries'],['ATTRIBUTION','Channel attribution']],
 ['EXPERIENCE',['VOYAGE','Stay journey'],['PULSE','Guest feedback'],['REPUTATION','Reputation review']],
 ['RETAIN',['MEMORY','Consented preferences'],['LOYALTY','Return visits'],['AMBASSADOR','Guest advocacy']],
 ['CONNECT',['ORBIT','Channel coordination'],['SIGNAL','Event signals'],['FORESIGHT','Demand planning']]
];
export function coreIndex(){
 const previews={AURORA:'/growth-demo?view=seo',HORIZON:'/growth-demo?view=discovery',RESERVE:'/booking-demo'};
 return `<section class="sc-core" id="intelligence"><p class="sc-label">Intelligence Core &nbsp; / &nbsp; Concept architecture</p>
 <label><input type="checkbox"> Pause motion</label>
 ${groups.map(([group,...items],i)=>`${i===3?'<h2>GENESIS</h2>':''}<div><small>${group}</small><div>${items.map(([name,use])=>
  `<details name="sc-engine"><summary>${name}</summary><p>${use} · ${previews[name]?'Interactive sample · '+link(previews[name],'Open demo'):'Concept only · No verified live engine'}</p><p>${purpose[name]}</p></details>`).join('')}</div></div>`).join('')}
 </section>`;
}
export function advantages(){
 return `<nav class="sc-advantages" aria-label="One hotel. Six advantages."><h2>One hotel.<br>Six advantages.</h2>${[
 ['Attract','l15','Search & AI'],['Convert','l06','Direct requests'],['Experience','l08','A private stay'],
 ['Operate','l12','Hotel Command'],['Retain','retention','Recognition'],['Grow','growth','Demand insights']
 ].map(([title,id,copy])=>`<a href="#${id}"><small>${title} ↗</small>${copy}</a>`).join('')}</nav>`;
}
