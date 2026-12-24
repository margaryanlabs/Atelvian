import {philosophyStay} from './flagship-presentations.mjs';
import {comparisonPages,comparisonMenu} from './signature-scenes.mjs';
import {renderPrivilegeCard} from './signature-return.mjs';
import {findPublicHotel} from './hotels.mjs';
import {royaleDirection,royalePhoto,editorialMediaCatalog} from './collections-royale.mjs';
// Renaissance 050. Fixed editorial asset, not a customer hotel.
export const arrivalPhoto=Object.freeze({
 url:'https://images.unsplash.com/photo-1561501900-3701fa6a0864?auto=format&fit=crop&w=1920&q=82',
 mobile:'https://images.unsplash.com/photo-1561501900-3701fa6a0864?auto=format&fit=crop&w=900&q=80',
 credit:'Roberto Nickson / Unsplash',
 source:'https://unsplash.com/photos/building-with-infinity-pool-MA82mPIZeGI'
});
const e=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// SM01 opens on an architectural study. The photograph, text and anchors
// are independent of the decorative SVG and of scroll-animation support.
function philosophy(){
 return `<section id="philosophy" class="av-philosophy" aria-labelledby="av-vision">
  <div class="av-grid">
   <div class="av-doorway" data-film="linen">
    ${royalePhoto('sea',{describe:true})}
    <svg aria-hidden="true" viewBox="0 0 400 520" preserveAspectRatio="none" fill="none" stroke="currentColor" stroke-width="1.25">
     <path pathLength="1" d="M44 500V24H356V500H44L0 520M356 500l44 20M44 24 0 0M356 24l44-24M77 500V218a123 123 0 0 1 246 0v282M92 500V218a108 108 0 0 1 216 0v282M92 467h216M92 435h216M92 403h216"/>
    </svg>
   </div>
   <div class="av-vision-copy">
    <p class="av-chapter sovereign-hero-eyebrow">Our philosophy</p>
    <h2 id="av-vision">Exceptional hotels deserve <em>exceptional digital experiences.</em></h2>
    <p>The light in your courtyard. The view from a favourite room. Your website should give guests a sense of your hotel before they arrive.</p>
    <p>With ATELVIAN, guests can explore rooms, enquire directly and reach your team during their stay. You keep the conversation going after checkout.</p>
    <a href="#magnum-product">Explore the digital hotel <span aria-hidden="true">↓</span></a>
   </div>
   ${philosophyStay()}
  </div>
 </section>`;
}

// RENAISSANCE 2.0 — cinematic editorial arrival, with real routes into reference experiences.
// SM01. Five manually directed shots. The opening blueprint resolves into
// the same courtyard used in Ivory House, then into the guest's keepsake.
function awakening(site,phone){
 const credit=editorialMediaCatalog().find(x=>x.key==='quietCourt');
 const chapters=[
  ['House','The first light.','A line becomes an arch. Beyond it, the quiet courtyard of Ivory House.','/demo/ivory-house','Enter Ivory House','M10 51V27a26 26 0 0 1 52 0v24H10M18 51V27a18 18 0 0 1 36 0v24M36 9v42M18 27h36'],
  ['Website','Before the journey.','A glimpse of the rooms gives a traveller a reason to stay.','/demo/ivory-house?page=rooms','Explore the rooms','M5 51V11h62v40z M5 20h62 M13 15h2m3 0h2 M15 43V27h18v16z M40 29h18m-18 6h14m-14 6h8'],
  ['Guest','A familiar door.','On arrival, the house opens a direct line to the people who care for it.','/guest-demo','Begin a sample stay','M22 55V5h28v50z M32 50h8 M28 40V26a8 8 0 0 1 16 0v14z M36 40V18 M28 28h16'],
  ['Card','Something to keep.','At farewell, the arch returns in relief on a guest card. A design study for a future visit.','#membership-card','See the invitation','M6 12h60v36H6z M10 16h52v28H10z M17 36V25a5 5 0 0 1 10 0v11z M22 20v16 M38 26h17m-17 5h11'],
  ['Ecosystem','Behind each stay.','The same house, seen from reception, a guest room and the owner’s desk.','/experience#living-hotel','Explore the living hotel','M36 20a10 10 0 1 1 0 20a10 10 0 1 1 0-20 M26 30H13m33 0h13M36 20V10m0 30v10 M5 30a4 4 0 1 0 8 0a4 4 0 1 0-8 0 M59 30a4 4 0 1 0 8 0a4 4 0 1 0-8 0 M32 6a4 4 0 1 0 8 0a4 4 0 1 0-8 0 M32 54a4 4 0 1 0 8 0a4 4 0 1 0-8 0']
 ];
 const path='M186 425V204a134 134 0 0 1 268 0v221M205 425V204a115 115 0 0 1 230 0v221M186 204H454M320 70V425M186 425H454';
 return `<fieldset class="av-dawn"><legend>Digital Awakening · Ivory House</legend>
  <div class="av-dawn-stage">
   <div class="av-negative">
    <svg aria-hidden="true" class="av-plan" viewBox="0 0 640 480" fill="none" stroke="#dcca9b">
     <defs><pattern id="folio-grid" width="32" height="32" patternUnits="userSpaceOnUse"><path d="M32 0H0V32" opacity=".17"/></pattern></defs>
     <path fill="url(#folio-grid)" stroke="none" d="M0 0h640v480H0z"/>
     <path opacity=".4" d="M0 204H640M0 70H640M320 0V480M186 0V480M454 0V480M40 425H600M160 405H480M135 445H505"/>
     <path class="av-etch" pathLength="1" d="${path}M16 425V258a72 72 0 0 1 144 0v167m320 0V258a72 72 0 0 1 144 0v167M0 155H186L320 38 454 155H640"/>
     <circle cx="320" cy="204" r="134" opacity=".32"/>
     <g class="av-constellation" stroke="#f0d393"><path pathLength="1" d="M320 238 127 138 82 330 320 379 558 330 513 138 320 238V379"/>
     ${[[127,138],[82,330],[320,379],[558,330],[513,138]].map(([x,y],i)=>`<g transform="translate(${x} ${y})"><circle r="38" fill="#293529"/><path d="${chapters[i][5]}" transform="translate(-22 -18) scale(.6)" stroke-width="2"/></g>`).join('')}</g>
    </svg>
    <div class="av-aperture" data-film="threshold">${royalePhoto('quietCourt',{credit:false,describe:true})}<span>Ivory House</span></div>
    <div class="sc-digital">${site+phone}</div>
    <div class="fp-household"><strong>Ivory House</strong><small>One sample stay · Room 204</small>
     <a href="#fp-care">Guest <span>Request care</span></a><a href="#l13">Staff <span>Check privacy</span></a>
     <a href="#l12">Owner <span>Review operations</span></a></div><div class="av-keepsake">${renderPrivilegeCard()}</div>
   </div>
   <div class="av-script">${chapters.map(([,title,body,url,cta],i)=>`<article><small>${i===3?'Card concept':'IVORY HOUSE'} &nbsp; / &nbsp; 0${i+1}</small><h3>${title}</h3><p>${body}</p><a href="${url}">${cta} →</a></article>`).join('')}</div>
  </div>
  <a class="av-dawn-credit" href="${e(credit.source)}" rel="noopener noreferrer">Courtyard · ${e(credit.author)} / Unsplash</a>
  <ol class="av-awakening">${chapters.map(([label,,,,,d],i)=>`<li><label><input type="radio" name="awakening"${i===0?' checked':''}><svg viewBox="0 0 72 60" fill="none" stroke="currentColor" aria-hidden="true"><path pathLength="1" d="${d}"/></svg>${label}</label></li>`).join('')}</ol>
 </fieldset>`;
}
export function renderArrival({fallback,link}){
 const image='<figure class="ren-image r2-arrival-image">'+fallback+'<picture><source media="(max-width: 760px)" srcset="'+e(arrivalPhoto.mobile)+'"><img src="'+e(arrivalPhoto.url)+'" alt="" width="1920" height="1180" fetchpriority="high" decoding="async" referrerpolicy="no-referrer"></picture><figcaption><span>Architectural inspiration · </span><a href="'+e(arrivalPhoto.source)+'" rel="noopener noreferrer">'+e(arrivalPhoto.credit)+'</a></figcaption></figure>';
 // Real links, editorial device specimens, no embedded remote application or invented metrics.
 const site='<a class="r2-device r2-site sovereign-laptop" href="/demo/ivory-house" aria-label="Explore the fictional Ivory House website"><div class="sovereign-laptop-screen"><div class="sovereign-browser-chrome"><span aria-hidden="true">● ● ●</span><span>ivoryhouse.example</span><span>CONCEPT</span></div><div class="r2-device-bar"><span>IVORY HOUSE</span><span>STAY · DISCOVER · RESERVE</span></div><div class="sovereign-site-hero">'+royalePhoto('lounge',{width:1000,credit:false})+'<div class="r2-site-copy"><small>A CONSIDERED STAY</small><strong>A place to belong.</strong><span>Explore the hotel ↗︎</span></div></div><div class="sovereign-site-footer"><span>ROOMS & SUITES</span><span>EXPERIENCES</span><span>RESERVE ↗</span></div></div><div class="sovereign-laptop-base" aria-hidden="true"></div></a>';
 const phone='<a class="r2-device r2-phone sovereign-phone" href="/guest-demo" aria-label="Explore the sample guest experience"><div class="sovereign-phone-status"><span>GUEST SPACE</span><span aria-hidden="true">● ● ▰</span></div><div class="r2-phone-head"><span>IVORY HOUSE</span><span>204</span></div>'+royalePhoto('suite',{width:480,credit:false})+'<div class="r2-phone-content"><small>YOUR STAY / REFERENCE</small><strong>Welcome home.</strong><div class="mj-arrival-room"><span aria-hidden="true">✓</span> Sample room ready</div><span><i aria-hidden="true">✧</i> Your concierge <b>↗</b></span><span><i aria-hidden="true">◷</i> Housekeeping <b>↗</b></span><span><i aria-hidden="true">≡</i> My requests <b>↗</b></span></div><div class="sovereign-phone-footer"><span>Stay</span><span>Concierge</span><span>Requests</span></div><div class="sovereign-phone-home" aria-hidden="true"></div></a>';
 const architect='<a class="r2-device r2-architect sovereign-architect" href="/composer-demo" aria-label="Open the guided Architect Studio"><div class="sovereign-architect-top"><small>✧ &nbsp; ARCHITECT STUDIO</small><span>GUIDED CONCEPT</span></div><p>Imagine a different arrival.</p><div class="sovereign-architect-brief">A quieter identity. A personal stay.</div><div class="sovereign-architect-palette" aria-hidden="true"><i></i><i></i><i></i><i></i></div><span>Explore your design ↗</span></a>';
 // Native radio view switcher on narrow screens; all three product links remain in the DOM.
 const views=[['website','Website'],['guest','Guest Space'],['architect','Architect']];
 const controls=views.map(([id],i)=>'<input type="radio" name="im-arrival-product" id="im-product-'+id+'"'+(i===0?' checked':'')+'>').join('');
 const selector='<div class="im-product-tabs">'+views.map(([id,label])=>'<label for="im-product-'+id+'">'+label+'</label>').join('')+'</div>';
 return `<section id="l01" class="ga-hero ga-renaissance r2-arrival magnum-arrival sovereign-arrival" data-imperial-rhythm="cinematic">
  <div class="magnum-arrival-scene">
   ${image}
   <div class="ga-hero-copy ren-copy r2-arrival-copy">
    <h1><span>The art of <em>hospitality.</em></span><span>The intelligence behind it.</span></h1>
    <p>A new digital standard for independent hotels.</p>
    <a class="av-discover" href="#philosophy">Discover ATELVIAN
     <svg width="18" height="22" viewBox="0 0 18 22" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M9 1v19m-7-7 7 7 7-7"/></svg>
    </a>
   </div>
  </div>
  ${philosophy()}
  <div class="magnum-product" id="magnum-product">
   <div class="magnum-product-intro">
    <p class="ga-kicker">ONE CONNECTED HOTEL</p>
    <h2>One identity.<br><em>Every experience.</em></h2>
    <p>See how one hospitality platform connects the website, guest experience and design studio of a fictional hotel.</p>
    <div class="ga-actions">${link('/welcome','Create your hotel','ga-button')}${link('/experience','Explore the platform')}</div>
    <p class="ga-note">Free concept preview · No credit card</p>
   </div>
   ${awakening(site,phone)}
   <details class="av-more"><summary>Explore the connected hotel demo</summary>
   <div class="r2-arrival-stage sovereign-product-stage"><div class="r2-stage-label"><span>THE DIGITAL HOTEL</span><span>ILLUSTRATIVE CONCEPT</span></div><fieldset class="im-product-showcase"><legend>Explore the digital hotel</legend>${controls}${selector}<div class="r2-stage-devices">${site+phone+architect}</div></fieldset><div class="sovereign-stage-caption"><span>01 / WEBSITE</span><span>02 / GUEST EXPERIENCE</span><span>03 / ARCHITECT</span></div><div class="mj-arrival-handoffs" aria-label="Open a full product demonstration"><a href="/demo/ivory-house"><small>Website</small><strong>Visit Ivory House <span aria-hidden="true">↗</span></strong></a><a href="/guest-demo"><small>Guest Space</small><strong>Explore a stay <span aria-hidden="true">↗</span></strong></a><a href="/composer-demo"><small>Architect</small><strong>Open the studio <span aria-hidden="true">↗</span></strong></a></div></div></details></div></section>`;
}
export function renderTransformationComparison(){
 const modes=[['before','01 / Before'],['after','02 / After · Signature']];
 const controls=modes.map(([key],i)=>'<input class="magnum-compare-input" type="radio" name="magnum-transformation" id="magnum-compare-'+key+'"'+(i===0?' checked':'')+'>').join('');
 const tabs=modes.map(([key,label])=>'<label for="magnum-compare-'+key+'">'+label+'</label>').join('');
 const workflows=[
 ['01','Reservation','Website inquiry','Manual reply','Separate reservation record','Hotel website','Reserve review','Reference booking','/booking-demo'],
 ['02','Guest care','Guest message','Reception relay','Separate task list','Guest Space','Synapse request','Reference team task','/guest-demo?view=requests&service=cleaning'],
 ['03','Operations','Room status','Separate notes','Manual follow-up','Command','Room inspection','Service workboard','/workspace-demo']
 ];
 const flow=connected=>'<div class="im-transform-flow '+(connected?'im-flow-connected':'im-flow-fragmented')+'"><p class="im-flow-heading">'+(connected?'CONNECTED REFERENCE JOURNEYS':'ILLUSTRATIVE DISCONNECTED JOURNEYS')+'</p>'+workflows.map(([n,label,b1,b2,b3,a1,a2,a3,url])=>'<article class="im-flow-row"><div><small>'+n+'</small><strong>'+e(label)+'</strong></div><ol>'+ (connected?[a1,a2,a3]:[b1,b2,b3]).map(v=>'<li>'+e(v)+'</li>').join('')+'</ol>'+(connected?'<a href="'+e(url)+'">Explore ↗</a>':'<small>Separate handoffs</small>')+'</article>').join('')+'</div>';
 const hotel=findPublicHotel('ivory-house');
 const study=connected=>`<article class="magnum-compare-panel magnum-${connected?'after':'before'}">
  ${comparisonPages(hotel)}
  <details class="av-more"><summary>See the ${connected?'connected':'original'} demo workflow</summary>
   <div class="${connected?'sovereign-connected-trace':'sovereign-fragments'}">${connected?'<a href="/booking-demo">Reserve</a><a href="/guest-demo">Guest</a><a href="/workspace-demo">Command</a>':'<span>Website</span><span>Messages</span><span>Reception</span>'}</div>
   ${flow(connected)}
  </details>
 </article>`;
 const before=study(false),after=study(true);
 return '<fieldset class="magnum-comparison sovereign-transformation"><legend>Explore the transformation</legend>'+comparisonMenu()+controls+'<div class="magnum-compare-tabs">'+tabs+'</div><div class="magnum-compare-stage">'+before+after+'</div><div class="sovereign-transform-caption"><strong>Ivory House · Same photographs and hotel details.</strong><a class="ga-link" href="#l03">Explore the design journey ↗︎</a></div><p class="ga-note">Illustrative comparison of a fictional hotel. Not a customer redesign or a measured business outcome. Connections describe guided reference journeys, not live inter-system traffic.</p></fieldset>';
}
export function renderTransformation(){
 const paths=[
 ['create','01','CREATE','A website that belongs to you.','Begin with your hotel identity, preview its website and explore a direct reservation journey.',['Hotel brief','Website & brand','Reserve review'],'/composer-demo','Explore Architect','/booking-demo','Explore Reserve'],
 ['operate','02','OPERATE','A stay that feels effortless.','See a guest request and its corresponding team workflow in guided reference experiences.',['Guest request','Team handoff','Service status'],'/guest-demo','Explore Guest Intelligence','/workspace-demo','Explore Hotel Command'],
 ['grow','03','GROW','A business that moves forward.','Review search readiness, AI discovery research targets and modeled direct booking economics.',['Site readiness','Discovery research','Economics model'],'/growth-demo','Explore Growth','#l16','Explore Economics']
 ];
 const controls=paths.map(([id],i)=>'<input type="radio" name="mj-transform-direction" id="mj-transform-'+id+'"'+(i===0?' checked':'')+'>').join('');
 const tabs='<div class="mj-transform-tabs">'+paths.map(([id,n,k])=>'<label for="mj-transform-'+id+'"><small>'+n+'</small><strong>'+k+'</strong></label>').join('')+'</div>';
 const panels=paths.map(([id,n,k,title,copy,steps,url,cta,alt,altCta])=>'<article class="mj-transform-panel mj-transform-'+id+'"><div class="mj-transform-copy"><p class="ga-kicker">'+k+' / REFERENCE JOURNEY</p><h3>'+e(title)+'</h3><p>'+e(copy)+'</p></div><ol class="mj-transform-steps">'+steps.map((step,i)=>'<li><span>'+String(i+1).padStart(2,'0')+'</span><strong>'+e(step)+'</strong></li>').join('')+'</ol><div class="mj-transform-actions"><a href="'+e(url)+'" class="ga-button">'+e(cta)+' <span aria-hidden="true">↗</span></a><a href="'+e(alt)+'" class="ga-link">'+e(altCta)+' <span aria-hidden="true">↗</span></a></div></article>').join('');
 return '<fieldset class="ren-transform mj-transform"><legend>Choose your hotel journey</legend>'+controls+tabs+'<div class="mj-transform-panels">'+panels+'</div><p class="ga-note">Guided reference scenarios, not live connected hotel activity or measured results.</p></fieldset>';
}
