// S07 · the public fixture only. Query values select views, never room facts.
import {editorialCollectionBoard,royalePhoto} from './collections-royale.mjs';
import {renderReserveForm} from './reserve-experience.mjs';
import {sampleServices} from './sample-services.mjs';
import {esc,facts,hotelPage,ivoryFooter,ivoryHeader,ivoryPlates,ivoryReturn,ivoryRooms,itemHref,link} from './ivory-house.mjs';

const to=(page,label)=>link(hotelPage(page),label);
const action=(href,label)=>link(href,label,'ih-solid');
const stayDates=room=>'/booking-demo?room='+encodeURIComponent(room.preview.id)+'&step=dates#reserve-dates';
const compare=hotelPage('rooms')+'&view=compare';
const breakfast=sampleServices.find(s=>s.key==='breakfast');
const transfer=sampleServices.find(s=>s.key==='transfer');
const late=sampleServices.find(s=>s.key==='late_checkout');
const care='/guest-demo?view=concierge&choice=cleaning';
const quiet='/guest-demo?view=home&dnd=1';
const breakfastHours='07:00 – 10:00';
const split=(title,copy,image)=>`<div class="ih-spread"><div><h1>${title}</h1>${copy}</div>${image}</div>`;
const intro=(title,text='')=>`<div class="ih-lede"><h1>${title}</h1>${text?`<p>${text}</p>`:''}</div>`;
const small=text=>`<p class="ih-line">${esc(text)}</p>`;
const questions=rows=>rows.map(([title,answer])=>`<details><summary>${title}</summary><p>${answer}</p></details>`).join('');
const roomImage=r=>r.name==='Courtyard Room'?'creteBedroom':r.name==='Signature Suite'?'suite':'classicRoom';
const roomPath=i=>hotelPage('rooms')+'&room='+(i+1);
const roomNote='<p class="mj-room-reference-note">Editorial photographs illustrate the design. Sample dates and prices are available only for matching room categories.</p>';

function about({h,image}){
 return `<div class="ih-essay">
  <div>${small('The hotel')}<h1>A house around <em>a courtyard.</em></h1>
   <p>We imagined ${esc(h.name)} in ${esc(h.city)} as a sequence of thresholds. The first is a door left open to a square of sunlight.</p>
   ${to('rooms','Explore the rooms')}</div>
  ${image('stone',true)}
  ${image('classicRoom')}
  <div>${small('Materials')}<h2>From stone <em>to linen.</em></h2>
   <p>The eye follows the light. Rough stone gives way to the grain of the timber, then to the folds of a curtain. The palette softens with each step inside.</p>
   ${to('gallery','See the photographs')}</div>
 </div>`;
}

function roomsPage({rooms,image}){
 if(!rooms.length)return intro('Rooms &amp; Suites','No room descriptions are available in this preview.')+to('about','Explore the hotel');
 return `<div class="ih-room-title"><h1>Rooms <em>&amp; Suites</em></h1>
  ${rooms.length>1?link(compare,'Compare rooms'):''}</div>
  <div class="ih-room-index">${rooms.map((r,i)=>`<article>
   <a href="${esc(roomPath(i))}" aria-label="View ${esc(r.name)}">${image(roomImage(r),i===0)}</a>
   <h2>${esc(r.name)}</h2><p>${esc(r.description)}</p>
   ${facts(r)||'<p class="ih-facts">Design concept only</p>'}
   ${link(roomPath(i),'Room details')}
   ${r.preview?action(stayDates(r),'Check sample dates'):''}
  </article>`).join('')}</div>${roomNote}`;
}

function roomPage({rooms,plates},room){
 const court=room.name==='Courtyard Room';
 const pictures=court?[[roomImage(room),'Room study'],['quietCourt','Courtyard'],['stone','Stonework']]:
  [[roomImage(room),'Interior study'],['classicRoom','Doorway'],['lounge','Timber and light']];
 return `<div class="ih-room-study" data-room="${court?'court':'suite'}">
  <div class="ih-lens">
   ${plates(pictures)}
   <fieldset><legend>Explore the first photograph</legend>
    ${['Full frame','Left detail','Right detail'].map((label,i)=>`<label><input type="radio" name="ih-crop" value="${i}"${i?'':' checked'}><span>${label}</span></label>`).join('')}
   </fieldset>
  </div>
  <div class="ih-room-brief">
   <h1>${esc(room.name)}</h1><p>${esc(room.description)}</p>
   ${room.preview?`<div class="ih-spec">${facts(room)}<p>${esc(room.preview.description)}</p></div>
    ${action(stayDates(room),'Check sample dates')}`:
    `<div class="ih-spec"><p>This design is outside the sample reservation catalogue. No capacity or rate is published for it.</p></div>
    ${action(hotelPage('reservations'),'Explore other stay options')}`}
   ${rooms.length>1?link(compare,'Compare rooms'):''}
  </div>
 </div>
 <p class="ih-print">Three independent references for the room’s atmosphere. Select a photograph to enlarge it.</p>`;
}

function comparison({rooms,image}){
 return `${intro('Compare <em>your stay.</em>')}
 <div class="ih-room-index ih-comparison">${rooms.map((r,i)=>`<article>
  ${image(roomImage(r),i===0)}<h2>${esc(r.name)}</h2>
  <dl>
   <div><dt>Character</dt><dd>${esc(r.description)}</dd></div>
   <div><dt>Floor area</dt><dd>${r.preview?esc(r.preview.area):'Not supplied'}</dd></div>
   <div><dt>Guests</dt><dd>${r.preview?'Up to '+r.preview.capacity:'Not supplied'}</dd></div>
   <div><dt>Sample rate</dt><dd>${r.preview?esc(r.nightly):'No sample rate'}</dd></div>
  </dl>
  ${action(roomPath(i),'View '+r.name)}
 </article>`).join('')}</div>${roomNote}`;
}

function dining({image}){
 if(!breakfast)return intro('Dining','There is no sample menu available.')+to('services','See guest services');
 return `<div class="ih-breakfast">
   ${image('diningHall',true)}
   <div>${small('Dining')}<h1>A slow <em>breakfast.</em></h1>
    <p>Take the table by the window. Let the light move across the room.</p>
    <div class="ih-hours-note"><span>Breakfast hours</span><strong>${breakfastHours}</strong></div>
    ${action(itemHref(breakfast),'Explore '+breakfast.name.toLowerCase())}
    <p class="ih-print">The guest demo shows the sample service and its price. No table or meal is reserved.</p>
   </div>
   ${image('warmDining')}
  </div>`;
}

function services({image}){
 const options=[[care,'Housekeeping'],['/guest-demo?view=concierge&choice=towels','Fresh towels'],[quiet,'Privacy mode']];
 if(late)options.push([itemHref(late),late.name]);
 if(transfer)options.push([itemHref(transfer),transfer.name]);
 return `<div class="ih-care">
  <div>${image('lounge',true)}</div>
  <div>${small('Guest services')}<h1>Room to <em>unwind.</em></h1>
   <p>Choose a quiet afternoon or a little help with your room. Each option opens the sample guest experience.</p>
   <nav class="ih-list" aria-label="Explore guest services">${options.map(([url,label])=>link(url,label)).join('')}</nav>
  </div></div>`;
}

function experiences({image,rooms}){
 const ideas=[
  ...(breakfast?[['morning','Slow mornings','warmDining','A morning for two','Start with a shared breakfast.','restaurant','Dining','Signature Suite']]:[]),
  ['quiet','Quiet time','quietCourt','A quiet hour','Make space for a little solitude.','services','Guest services','Courtyard Room'],
  ['arrival','Arrival','transferArrival','The journey here',transfer?'Plan how to arrive and explore the transfer preview.':'Read the arrival guide.','contact','Arrival information']
 ];
 return `${intro('Time <em>well spent.</em>')}
  <fieldset class="ih-finder">
   <legend>Find your stay</legend>
   <div class="ih-choices">${[['all','All ideas'],...ideas].map(([key,label])=>
    `<input type="radio" name="ih-interest" id="ih-${key}"${key==='all'?' checked':''}><label for="ih-${key}">${label}</label>`).join('')}</div>
   <div class="ih-outings">${ideas.map(([key,,media,title,text,slug,cta,roomName],i)=>{
    const index=rooms.findIndex(room=>room.name===roomName);
    return `<article data-idea="${key}">
     ${image(media,i===0)}<div><h2>${title}</h2><p>${text}</p>${to(slug,cta)}
     ${index>=0?link(roomPath(index),roomName):''}</div></article>`;
   }).join('')}</div>
  </fieldset>
  ${to('location','Read the hotel journal')}`;
}

function journal({h,image}){
 const city=esc(h.city);
 return `<div class="ih-journal">
  <div class="ih-mast">${small('Discover · '+h.city)}<h1>The hotel <em>journal.</em></h1></div>
  <article>${image('quietCourt',true)}
   <div>${small('01 / Architecture')}<h2>In the shade <em>of a tree.</em></h2>
    <p>Start with the courtyard photograph. A tree casts a second façade across the first, its moving outline soft against a wall of stone. That change of light inspired our imagined house in ${city}.</p>
    ${to('about','The design story')}</div>
  </article>
  <article>${image('classicRoom')}
   <div>${small('02 / A room of your own')}<h2>A door <em>left ajar.</em></h2>
    <p>A sliver of light gives the first glimpse of the room. The door frames a table, the edge of a chair, a place to set down a book.</p>
    ${to('rooms','Find a room')}</div>
  </article>
  <aside>${small('Around '+h.city)}<p>There is no verified street address or local itinerary for this fictional hotel.</p>${to('contact','Arrival information')}</aside>
 </div>`;
}

function gallery({plates}){
 const images=editorialCollectionBoard('signature').map(({key,role})=>[key,role]);
 return `${intro('House <em>in pictures.</em>','Four editorial references. Select a photograph to open the full gallery.')}
  ${plates(images)}<p class="ih-print">EDITORIAL MOODBOARD · Independent images for a fictional property.</p>`;
}

function offers(){
 return `${intro('Offers <em>&amp; privileges.</em>','There are no active offers for this fictional hotel. The sample stay uses standard preview rates.')}
  ${ivoryReturn()}
  <div class="ih-passage"><h2>Planning a visit?</h2>${to('reservations','Choose dates')}</div>`;
}

function reservations({image}){
 return `<div class="ih-reservation">
  <div>${small('Reservations')}<h1>Plan <em>your stay.</em></h1>
   <p>Choose one to thirty nights and up to six guests. Review sample rooms and a total before leaving the preview.</p>
   <div id="your-stay">${renderReserveForm(undefined,{landing:true})}</div>
   <p class="ih-print">No live availability, payment or reservation. No member rate is available.</p>
   ${to('policies','About the booking preview')}
  </div>${image('suite',true)}</div>
  ${ivoryReturn()}`;
}

function contact({h,image}){
 return split('Arriving in <em>'+esc(h.city)+'.</em>',`<p>${esc(h.name)} is a fictional hotel. There is no street address, phone number or reception desk to contact.</p>
  <div class="ih-list">${transfer?link(itemHref(transfer),'Explore the airport transfer'):''}
   ${link('/guest-demo?view=hotel','Open the hotel guide')}
   ${to('faq','Questions before arrival')}
  </div>`,image('transferArrival',true));
}

function faq(){
 const groups=[
  ['Your room',[['Can I make a reservation?','This is a fictional preview. You can compare rooms and review a sample stay. No room is held.'],
   ['Which rooms have a sample price?','Only rooms matched to the reservation catalogue show a rate. '+to('rooms','Explore the rooms')]]],
  ['During your stay',[...(breakfast?[['When is breakfast?','Breakfast hours in this demo are '+breakfastHours+'. '+to('restaurant','Explore dining')]]:[]),
   ['Can I ask for housekeeping?','The guest demo illustrates a request from the room. '+to('services','See guest services')]]],
  ['Returning',[['Does the card include a discount?','No. The card is an illustration. No membership is created, and no discounted rate is applied. '+to('offers','About privileges')]]]
 ];
 return `${intro('Before <em>you arrive.</em>')}
  <div class="ih-faq">${groups.map(([title,rows])=>`<section><h2>${title}</h2><div>${questions(rows)}</div></section>`).join('')}</div>`;
}

function policies(){
 return `${intro('Stay <em>information.</em>','This preview explores the steps of a reservation at a fictional hotel.')}
 <div class="ih-answers">${questions([
  ['Sample dates and occupancy','Choose one to thirty nights. The sample catalogue shows rooms for the selected party size, up to six guests.'],
  ['Prices and payment','Room rates and totals are examples in USD. No price is guaranteed and no card details are collected.'],
  ['Requests and cancellations','The review does not send a request or hold a room. No cancellation terms or fees apply to a sample stay.']
 ])}</div>${to('reservations','Explore dates')}`;
}

function reviews({image}){
 return split('Guest <em>perspectives.</em>','<p>This fictional hotel has no guest reviews. Explore the rooms and the sample guest experience.</p>'+
  link('/guest-demo','Explore a sample stay'),image('lounge',true));
}

const views={
 about:['The Hotel',about,'rooms'],rooms:['Rooms & Suites',roomsPage,'reservations'],
 restaurant:['Dining',dining,'experiences'],services:['Guest services',services,'experiences'],
 experiences:['Experiences',experiences,'location'],location:['Hotel Journal',journal,'gallery'],
 gallery:['Gallery',gallery,'offers'],offers:['Offers',offers,'rooms'],
 reservations:['Reservations',reservations,'faq'],contact:['Contact & Location',contact,'location'],
 faq:['Frequently asked questions',faq,'contact'],reviews:['Reviews',reviews,'about'],policies:['Stay information',policies,'faq']
};

export function renderIvoryPage(h,pages,current,q){
 const slug=current.slug;
 if(!Object.hasOwn(views,slug))return null;
 let [title,render,next]=views[slug];
 let view=slug;
 const rooms=ivoryRooms(h.rooms);
 if(slug==='rooms'){
  const room=rooms.find((_,i)=>String(i+1)===q.get('room'));
  if(room){view='room';title=room.name;render=ctx=>roomPage(ctx,room)}
  else if(rooms.length>1&&q.get('view')==='compare'){view='compare';title='Compare rooms';render=comparison}
 }
 const credits=new Set();
 const image=(key,eager=false)=>{
  credits.add(key);
  return royalePhoto(key,{describe:true,eager,wide:eager,credit:false});
 };
 const plates=items=>{
  for(const [key] of items)credits.add(key);
  return ivoryPlates(items,{eager:true});
 };
 const content=render({h,rooms,image,plates});
 const body=ivoryHeader(h,slug)+`<main class="ih-main ih-inner variant-editorial" id="ivory-content" tabindex="-1" data-ivory-view="${view}">
  <div class="ih-wrap">
   <div class="ih-trail">${view==='room'||view==='compare'?'<a href="'+hotelPage('rooms')+'">Rooms</a>':'<a href="'+hotelPage()+'">Home</a>'}<span aria-hidden="true">/</span><span>${esc(title)}</span>
    <small>FICTIONAL CONCEPT</small></div>
   ${content}
   <div class="ih-onward">${link(hotelPage(),'Back to '+h.name)}${to(next,views[next][0])}</div>
   <p class="ih-print">No real reservations or payments. All photographs are editorial references.</p>
  </div>
 </main>`+ivoryFooter(h,pages,[...credits]);
 return {title,body};
}
