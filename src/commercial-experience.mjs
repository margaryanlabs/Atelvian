import {spatialCollection,connectedJourney,coreIndex,hospitality,advantages} from './signature-scenes.mjs';
import {independence,offerDesk,guestGuide,handoff,retention,growthLens} from './flagship-presentations.mjs';
import {renderReturnJourney,renderDirectStory} from './signature-return.mjs';
import {renderDemandIntelligence} from './demand-intelligence.mjs';
import {monogram,signatureMeta} from './signature-brand.mjs';
import {publicPlans} from './public-offers.mjs';
import {renderPartnerships} from './commercial-guidance.mjs';
import {majestyChapters,renderMajestyNavigation,renderMajestyActEntry} from './majesty-navigation.mjs';
// Grand Arrival: public-facing, isolated product preview. No customer writes.
import {renderLivingHotel} from './living-hotel.mjs';
import {renderIntelligenceCore,renderHotelStories,renderMembershipShowcase,renderFinale} from './renaissance-finale.mjs';
import {renderCommandShowcase,renderOperationsShowcase,renderCommerceShowcase,renderGrowthShowcase} from './renaissance-command.mjs';
import {renderGuestShowcase,renderConciergeShowcase,renderPhysicalShowcase,renderBrandShowcase} from './renaissance-guest.mjs';
import {renderArrival,renderTransformation,renderTransformationComparison} from './grand-arrival.mjs';
import {renderPrivateSelection,renderPrivateLibrary,renderWebsiteShowcase,renderLinkedConcept,renderReserveShowcase} from './renaissance-worlds.mjs';
import {renderArchitectStory,renderLivingArchitect,renderLivingWebsite,renderLivingGuest,renderLivingConcierge,renderLivingCommand,renderLivingGrowth} from './landing-intelligence.mjs';
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const link=(url,label,kind='ga-link')=>'<a class="'+kind+'" href="'+esc(url)+'">'+esc(label)+' <span aria-hidden="true">→</span></a>';
const plans=publicPlans;
// Every preview is a real local route with its original capability boundary.
const experienceGroups=[
 ['Create',[
  ['Website Studio','Create a distinctive website around your property.','/composer-demo','Compose a website'],
  ['Design Collections','Explore a fictional hotel and its visual character.','/demo/ivory-house','Visit Ivory House'],
  ['Premium Reserve','Explore direct booking from dates to inquiry.','/booking-demo','Try booking'],
  ['Brand Studio','Discover printable identity and room materials.','/brand-demo','Explore the collection']
 ]],
 ['Operate',[
  ['Guest Intelligence','Experience room service requests and their progress.','/guest-demo','Explore a stay'],
  ['Hotel Command','Discover the owner workspace and its setup journey.','/workspace-demo','Explore Command'],
  ['Staff Workspace','Explore role-focused service and reception workspaces.','/staff-demo','Meet the team']
 ]],
 ['Grow',[
  ['Growth Intelligence','Explore website readiness, AI discovery and direct business.','/growth-demo','Explore Growth']
 ]]
];
const experienceHub=query=>'<div class="ux-experience-intro"><p class="ga-intro">Choose a working reference experience. All use fictional hotel data; no live bookings, payments or service requests.</p><a class="ux-experience-link" href="#living-hotel">Take a guided hotel tour <span aria-hidden="true">↓</span></a></div><nav class="ux-experience-grid" aria-label="Product demonstrations">'+experienceGroups.map(([category,items])=>'<section class="ux-experience-group" aria-label="'+esc(category)+'"><h2>'+esc(category)+'</h2><div>'+items.map(([title,copy,url,cta])=>'<a class="ux-experience-card" href="'+esc(url)+'"><h3>'+esc(title)+'</h3><p>'+esc(copy)+'</p><span>'+esc(cta)+' <span aria-hidden="true">↗</span></span></a>').join('')+'</div></section>').join('')+'</nav><div class="ux-guided-tour"><h2>Walk through a connected hotel.</h2><p>Follow a guided reference scenario room by room.</p>'+renderLivingHotel(query)+'</div>';
// SOVEREIGN S01: visual chapters, without changing public scene IDs or routes.
const chapterOrder=majestyChapters.flatMap(c=>c.scenes.map(([id])=>[id,c.label]));
const sceneChapter=id=>chapterOrder.find(([key])=>key===id)?.[1];
// IMPERIAL I02: semantic editorial rhythms; the original anchors and interaction markup stay intact.
const sceneRhythm=Object.freeze({
 l01:'cinematic',l02:'statement',l03:'product',l04:'product',l05:'editorial',
 l06:'product',l07:'statement',l08:'product',l09:'product',l10:'editorial',
 l11:'editorial',l12:'product',l13:'product',l14:'editorial',l15:'product',
 l16:'statement',l17:'product',l18:'editorial',l19:'editorial',l20:'cinematic',
 membership:'editorial',experience:'product'
});
const scene=(id,kicker,title,body,kind='')=>{
 const numbered=/^l(?:0[2-9]|1[0-9]|20)$/.test(id);
 const heading=numbered?'<header class="sovereign-scene-heading"><div class="sovereign-scene-index"><span>'+esc(sceneChapter(id))+'</span><span>'+String(chapterOrder.findIndex(([key])=>key===id)+1).padStart(2,'0')+' / 20</span></div><div class="ga-kicker">'+esc(kicker)+'</div><h2>'+esc(title)+'</h2></header>':'<div class="ga-kicker">'+esc(kicker)+'</div>'+(id==='experience'?'<h1>'+esc(title)+'</h1>':'<h2>'+esc(title)+'</h2>');
 return '<section id="'+id+'" class="ga-scene '+kind+'" data-imperial-rhythm="'+sceneRhythm[id]+'"><div class="ga-wrap">'+heading+renderMajestyActEntry(id)+body+'</div></section>';
};
const supplement=(label,content,open=false)=>`<details class="av-chapter"${open?' open':''}><summary>${esc(label)}</summary>${content}</details>`;
const navItems=[
 ['/#philosophy','Vision'],['/#magnum-product','Solutions'],['/#l05','Collection'],
 ['/#l15','Technology'],['/request-demo','Contact']
];
const navLinks=()=>navItems.map(([url,label])=>'<a href="'+esc(url)+'">'+esc(label)+'</a>').join('');
function nav({accountEnabled=false}={}){
 const signIn=accountEnabled?link('/account/login','Sign in','ga-link'):'';
 return `<header class="ga-header ren-header">
  <a class="ga-wordmark" href="/" aria-label="ATELVIAN home">${monogram}ATELVIAN</a>
  <a class="av-menu-toggle" id="av-menu-trigger" href="#av-menu" aria-label="Open menu" aria-controls="av-menu"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M2 8h20M2 16h20" fill="none" stroke="currentColor" stroke-width="1.5"/></svg></a>
  <nav class="ren-navigation" id="av-menu" aria-label="Main navigation" tabindex="-1">
   <a class="av-menu-close" href="#av-menu-trigger" aria-label="Close menu"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="m4 4 16 16M20 4 4 20" fill="none" stroke="currentColor" stroke-width="1.5"/></svg></a>
   ${navLinks()}
   <div class="av-menu-extra">${link('/experience','Explore the platform')}${signIn}</div>
  </nav>
  <div class="ren-header-actions">${signIn}<a href="/pricing" class="av-plans">Plans <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M2 14 14 2M3 2h11v11"/></svg></a></div>
 </header>`;
}
const shell=(title,body,capabilities={})=>'<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><meta name="description" content="ATELVIAN — premium hotel websites, direct booking and intelligent guest experiences."><meta property="og:type" content="website"><meta property="og:title" content="'+esc(title)+'"><title>'+esc(title)+'</title><link rel="stylesheet" href="/styles.css">'+signatureMeta+'</head><body class="flagship grand-arrival sovereign"><a class="ga-skip" href="#main">Skip to content</a>'+nav(capabilities)+'<main id="main">'+body+'</main><footer class="ga-footer sovereign-footer"><div class="sv-footer-main"><div class="sv-footer-identity"><a class="ga-wordmark" href="/">'+monogram+'ATELVIAN</a><p>The Intelligence of Hospitality.<br>A Markarian Technologies company.</p><a class="ga-link" href="/welcome">Explore a guided concept ↗</a></div><nav aria-label="Create"><strong>CREATE</strong><a href="/composer-demo">Website Studio</a><a href="/#l05">Design collections</a><a href="/booking-demo">Premium Reserve</a><a href="/brand-demo">Brand Studio</a></nav><nav aria-label="Operate"><strong>OPERATE</strong><a href="/#l08">Guest Intelligence</a><a href="/guest-demo">Guest demo</a><a href="/workspace-demo">Hotel Command</a><a href="/staff-demo">Staff workspace</a></nav><nav aria-label="Grow and discover"><strong>GROW &amp; DISCOVER</strong><a href="/growth-demo">Growth Intelligence</a><a href="/#l16">Direct booking economics</a><a href="/#intelligence">Intelligence Core</a><a href="/#membership-card">Guest membership</a><a href="/#l18">Hotel showcase</a><a href="/pricing">Plans &amp; partnerships</a><a href="/pricing#compare-plans">Compare plans</a><a href="/request-demo">Private presentation</a><a href="/request-privacy">Presentation privacy</a></nav></div><div class="sv-footer-bottom"><p>Fictional hotels · Private product preview · No live transactions.</p><a href="/#l01">Back to arrival ↑</a></div></footer></body></html>';
// Original vector architectural artwork; not a photograph or an existing property.
function architecture(){
 const fins=Array.from({length:13},(_,i)=>'<path d="M'+(495+i*31)+' 252 V515" stroke="#cbb89b" stroke-width="5" opacity=".75"/>').join('');
 const windows=Array.from({length:6},(_,i)=>'<rect x="'+(550+i*48)+'" y="289" width="34" height="86" fill="url(#glass)"/><rect x="'+(550+i*48)+'" y="401" width="34" height="90" fill="url(#glass)"/>').join('');
 return '<svg class="ga-architecture" preserveAspectRatio="xMidYMid slice" viewBox="0 0 960 680" role="img" aria-label="Original architectural illustration of a contemporary stone hotel at dusk" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#454440"/><stop offset=".58" stop-color="#9a8471"/><stop offset="1" stop-color="#d2b58e"/></linearGradient><linearGradient id="stone" x1="0" x2="1" y2="1"><stop stop-color="#e0cfb1"/><stop offset="1" stop-color="#8a7965"/></linearGradient><linearGradient id="glass" x2="1" y2="1"><stop stop-color="#252b2b"/><stop offset=".65" stop-color="#655849"/><stop offset="1" stop-color="#cfb184"/></linearGradient><linearGradient id="water" x2="0" y2="1"><stop stop-color="#6c706b"/><stop offset="1" stop-color="#303432"/></linearGradient><radialGradient id="sun"><stop stop-color="#f9dfb7" stop-opacity=".65"/><stop offset="1" stop-color="#e8c397" stop-opacity="0"/></radialGradient></defs><rect width="960" height="680" fill="url(#sky)"/><circle cx="742" cy="147" r="185" fill="url(#sun)"/><path d="M0 405 L143 333 240 382 368 295 510 378 650 319 960 420 V580 H0Z" fill="#535650" opacity=".55"/><path d="M0 450 L180 413 293 445 420 391 552 437 960 412 V570 H0Z" fill="#424842"/><path d="M112 491 L248 216 482 161 482 515 112 548Z" fill="#a79985"/><path d="M248 216 L482 161 482 209 248 260Z" fill="#ebdbc0"/><path d="M248 260 L470 213 470 477 248 519Z" fill="url(#stone)"/><path d="M270 294 L450 256 450 451 270 485Z" fill="#383b37"/><path d="M292 289 V481 M348 279 V470 M404 268 V459" stroke="#b6a58c" stroke-width="7"/><path d="M482 161 L890 237 890 526 482 515Z" fill="url(#stone)"/><path d="M482 205 L890 267 V518 H482Z" fill="#a8977c"/><path d="M518 265 H858 V514 H518Z" fill="#313632"/>'+windows+fins+'<path d="M482 161 L890 237 V266 L482 209Z" fill="#e2cfaf"/><path d="M477 383 H893 V398 H477Z" fill="#d9c5a4"/><path d="M87 541 L897 516 960 570 0 591Z" fill="#aa9d88"/><path d="M0 588 L960 562 V680 H0Z" fill="url(#water)"/><path d="M50 604 H910 M160 619 H810 M210 650 H940 M0 665 H665" stroke="#d2c5a8" opacity=".22" stroke-width="2"/><path d="M220 589 L443 580 480 654 153 664Z" fill="#c3ae8c" opacity=".09"/><path d="M500 581 L868 573 922 648 470 656Z" fill="#ceb18c" opacity=".12"/><g fill="#2d3830"><path d="M42 540 V305 L7 405 33 393 0 487 36 468Z"/><path d="M929 550 V300 L890 418 918 405 877 505 918 490Z"/></g><g fill="#ded0b7" opacity=".9"><rect x="532" y="507" width="4" height="14"/><rect x="849" y="507" width="4" height="14"/></g></svg>';
}
export function renderCommercialFlagship(query,collections,renderROI,capabilities={}){
 const deepLink=new URLSearchParams(query).has('world');
 const gallery=deepLink?renderLinkedConcept(collections,query):renderPrivateSelection(collections);
 const hero=renderArrival({fallback:architecture(),link});
 const sections=[
 hero,
 renderMajestyNavigation(),advantages(),

 scene('l07','DIRECT BUSINESS','Your hotel. Your guests. Your revenue.',independence()+renderDirectStory(),'r2-independence-scene av-edit'),
 supplement('Model your direct booking costs',scene('l16','THE ECONOMICS','The cost of a booking.','<p class="ga-intro">Explore how a change in booking channels affects commission.</p>'+renderROI(query,'l16',{quoteOnly:true}),'ga-dark r2-economics-scene'),new URLSearchParams(query).get('view')==='roi'),
 scene('l02','BEFORE & AFTER  ·  DEMO','The same hotel. A different world.',renderTransformationComparison()+'<details class="av-more"><summary>Explore the guest and team journey</summary>'+renderTransformation()+'</details>','av-edit'),
 scene('l05','PRIVATE DESIGN COLLECTION',deepLink?'Private Collection':'A collection of places.','<p class="ga-intro">Explore fictional hotels through architecture, light and materials.</p>'+(deepLink?'':spatialCollection())+gallery,'r2-worlds-scene av-edit'),
 scene('l04','DIGITAL HOTEL','A place of your own.','<p class="ga-intro">Give your hotel a distinct identity, a direct line to guests and one digital home for the entire stay.</p>'+renderWebsiteShowcase(query),'r2-website-scene av-edit'),
 scene('l03','ARCHITECT','Your hotel. Your identity.','<p class="ga-intro">Beauty is only the beginning. Intelligence makes the difference.</p>'+renderArchitectStory(),'r2-architect-scene av-edit'),
 supplement('Explore the physical collection',scene('l10','PHYSICAL COLLECTION','Intelligence, beautifully placed.',renderPhysicalShowcase(),'r2-physical-scene')),
 supplement('Explore Brand Studio',scene('l11','BRAND STUDIO','A world with your signature.','<p class="ga-intro">One considered identity, from website to the smallest detail of the stay.</p>'+renderBrandShowcase(query),'r2-brand-scene'),new URLSearchParams(query).has('brand')),
 scene('l15','DEMAND INTELLIGENCE','Be discovered. Be chosen.',renderDemandIntelligence()+'<details class="av-evidence"><summary>Explore Growth Intelligence · Ivory House sample audit</summary>'+renderGrowthShowcase()+'</details>'+link('/growth-demo','Open Growth Intelligence'),'r2-growth-scene av-edit'),
 supplement('Explore the reservation preview',scene('l06','PREMIUM RESERVE','Make direct booking a beautiful experience.',offerDesk()+renderReserveShowcase(),'r2-reserve-scene'),true),
 scene('l08','GUEST INTELLIGENCE','The art of being a guest.',renderGuestShowcase()+guestGuide()+renderReturnJourney()+handoff(),'r2-guest-scene av-edit'),
 supplement('Follow a request from concierge to housekeeping',scene('l09','CONCIERGE','Hospitality that listens.','<p class="ga-intro">Follow a guest request from conversation to service completion. See both sides of the experience.</p>'+renderConciergeShowcase(),'r2-concierge-scene')),
 scene('l12','HOTEL COMMAND','Clarity. Control. Confidence.','<p class="ga-intro">Review rooms, reservations and service requests at Ivory House. Explore the website and its readiness for search from the same hotel brief.</p>'+'<p class="fp-scope">Illustrative hotel operations. PMS, channel distribution and accounting remain separate. No live synchronisation.</p>'+renderCommandShowcase()+'<div class="av-command-links">'+link('/workspace-demo','Open Hotel Command','ga-button')+link('/growth-demo','View digital presence')+'</div>','r2-command-scene av-edit'),
 supplement('Follow room operations',scene('l13','LIVING OPERATIONS','Every room. Every moment. In harmony.',renderOperationsShowcase(),'ga-dark r2-operations-scene')),
 supplement('Explore hotel services and commerce',scene('l14','COMMERCE','Beyond the room.',renderCommerceShowcase(),'r2-commerce-scene')),
 retention(),connectedJourney(),
 '<section class="sc-growth" id="growth"><p class="sc-label">Growth Intelligence</p><h2>Where do guests find you?</h2><p>Explore demand, direct enquiries and what you can measure. Sample audit only.</p>'+growthLens()+'<nav>'+link('/growth-demo?view=seo','Search readiness')+link('/growth-demo?view=discovery','AI research')+link('/growth-demo?view=report','Action plan')+'</nav></section>',
 coreIndex(),
 supplement('Explore the intelligence core',scene('l17','THE INTELLIGENCE CORE','From first search to check-out.','<p class="ga-intro">Choose a module to see what it needs, what it produces and what still requires activation.</p>'+renderIntelligenceCore(),'ga-dark r2-core-scene')),
 scene('l18','SHOWCASE','Hospitality has many faces.',hospitality()+'<details class="av-more"><summary>Explore four hotel stories</summary>'+renderHotelStories()+'</details>','r2-stories-scene av-edit'),
 scene('l19','PLANS & PARTNERSHIPS','From the first conversation to a new beginning.',renderMembershipShowcase(plans),'r2-membership-scene av-edit'),
 scene('l20','ATELVIAN','Your hotel. An extraordinary future.',renderFinale(),'r2-finale-scene av-edit')
 ];
 return shell('ATELVIAN — The Intelligence of Hospitality',sections.join(''),capabilities)
  .replace('<main id="main">','<main id="main" itemscope itemtype="https://schema.org/WebPage"><meta itemprop="name" content="ATELVIAN — The Intelligence of Hospitality"><meta itemprop="inLanguage" content="en"><meta itemprop="description" content="Hotel websites, direct enquiries and guest services for independent hotels.">');
}
export function renderCommercialPage(path,query='',capabilities={}){
 if(path==='/pricing')return shell('ATELVIAN — Plans & Partnerships','<section class="ga-scene av-plans-page" id="membership" data-imperial-rhythm="editorial"><div class="ga-wrap">'+renderPartnerships(query)+'</div></section>',capabilities);
 if(path==='/experience'&&new URLSearchParams(query).get('studio')==='collection')return shell('ATELVIAN — Private Collection','<section id="l05" class="ga-scene r2-worlds-scene av-edit" tabindex="-1"><div class="ga-wrap">'+link('/#l05','Return to the selection')+'<h1>Private Collection</h1>'+renderPrivateLibrary(query)+'</div></section>',capabilities);
 if(path==='/experience'&&new URLSearchParams(query).get('studio')==='architect')return shell('ATELVIAN — ARCHITECT','<section id="l03" class="ga-scene r2-architect-scene av-edit" tabindex="-1"><div class="ga-wrap">'+link('/#l03','Return to ARCHITECT')+'<h1>Concept Studio</h1>'+renderLivingArchitect()+'</div></section>',capabilities);
 if(path==='/experience'&&new URLSearchParams(query).get('studio')==='website')return shell('ATELVIAN — Expanded Website Preview','<section id="website-preview" class="ga-scene ux-website-focus" data-imperial-rhythm="product" tabindex="-1"><div class="ga-wrap"><h1>Website preview</h1><p class="ga-intro">Explore the same fictional property, page and viewport. Return to the landing section from your current preview.</p>'+renderWebsiteShowcase(query,{focused:true})+'</div></section>',capabilities);
 if(path==='/experience')return shell('ATELVIAN — Product Experience',scene('experience','PRODUCT DEMONSTRATIONS','Experience ATELVIAN.',experienceHub(query),'ux-experience-hub'),capabilities);
 return null;
}
