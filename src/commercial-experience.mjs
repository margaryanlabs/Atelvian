import {renderDemandIntelligence} from './demand-intelligence.mjs';
import {monogram,signatureMeta} from './signature-brand.mjs';
import {publicPlans,professionalOffer,offerDisclaimer} from './public-offers.mjs';
import {renderCommercialGuidance,renderOfferPair} from './commercial-guidance.mjs';
import {renderMajestyNavigation,renderMajestyActEntry} from './majesty-navigation.mjs';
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
const sceneChapter=id=>{const n=Number(id.slice(1));return n<=7?'Create':n<=14?'Operate':n<=16?'Grow':'Discover';};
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
 const heading=numbered?'<header class="sovereign-scene-heading"><div class="sovereign-scene-index"><span>'+esc(sceneChapter(id))+'</span><span>'+esc(id.slice(1))+' / 20</span></div><div class="ga-kicker">'+esc(kicker)+'</div><h2>'+esc(title)+'</h2></header>':'<div class="ga-kicker">'+esc(kicker)+'</div>'+(id==='experience'?'<h1>'+esc(title)+'</h1>':'<h2>'+esc(title)+'</h2>');
 return '<section id="'+id+'" class="ga-scene '+kind+'" data-imperial-rhythm="'+sceneRhythm[id]+'"><div class="ga-wrap">'+heading+renderMajestyActEntry(id)+body+'</div></section>';
};
const flow=items=>'<ol class="ga-flow">'+items.map((v,i)=>'<li><span>'+String(i+1).padStart(2,'0')+'</span><strong>'+esc(v)+'</strong></li>').join('')+'</ol>';
const priceCards=query=>'<div class="magnum-offers-intro"><p class="ga-index">ONE-TIME IMPLEMENTATION + MONTHLY MEMBERSHIP</p><h3>Choose your hotel’s next chapter.</h3><p>Explore the proposed scope. A free guided concept is available before any commercial commitment.</p>'+link('/welcome','Explore a free concept')+'</div>'+renderOfferPair(query)+'<div class="ga-prices magnum-price-grid">'+plans.map(p=>'<article id="offer-'+esc(p.id)+'" class="'+(p.id==='professional'?'ga-featured':'')+'"><span class="ga-index">'+esc(p.name)+'</span>'+(p.id==='professional'?'<span class="magnum-plan-focus">CORE OFFER</span>':'')+'<h3>$'+p.monthly+'<small> / month</small></h3><p class="magnum-setup-price">$'+p.setup+' one-time implementation</p><div class="sv-offer-total"><small>First 12 months</small><strong>$'+(p.setup+12*p.monthly)+'</strong></div><p>'+esc(p.description)+'</p><ul>'+p.features.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>'+link('/request-demo','Discuss '+p.name,'ga-button ga-secondary')+'</article>').join('')+'</div><p class="ga-note">'+esc(offerDisclaimer)+'</p><div class="magnum-offer-compare"><table><caption>Proposed price comparison · USD</caption><thead><tr><th scope="col">Plan</th><th scope="col">Setup</th><th scope="col">Monthly</th><th scope="col">First 12 months</th></tr></thead><tbody>'+plans.map(p=>'<tr><th scope="row">'+esc(p.name)+'</th><td>$'+p.setup+'</td><td>$'+p.monthly+'</td><td>$'+(p.setup+12*p.monthly)+'</td></tr>').join('')+'</tbody></table><p class="ga-note">Arithmetic comparison only. Excludes taxes and third-party costs; no annual contract is implied.</p></div>'+renderCommercialGuidance();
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
const shell=(title,body,capabilities={})=>'<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><meta name="description" content="ATELVIAN — premium hotel websites, direct booking and intelligent guest experiences."><title>'+esc(title)+'</title><link rel="stylesheet" href="/styles.css">'+signatureMeta+'</head><body class="flagship grand-arrival sovereign"><a class="ga-skip" href="#main">Skip to content</a>'+nav(capabilities)+'<main id="main">'+body+'</main><footer class="ga-footer sovereign-footer"><div class="sv-footer-main"><div class="sv-footer-identity"><a class="ga-wordmark" href="/">'+monogram+'ATELVIAN</a><p>The Intelligence of Hospitality.<br>A Markarian Technologies company.</p><a class="ga-link" href="/welcome">Explore a guided concept ↗</a></div><nav aria-label="Create"><strong>CREATE</strong><a href="/composer-demo">Website Studio</a><a href="/#l05">Design collections</a><a href="/booking-demo">Premium Reserve</a><a href="/brand-demo">Brand Studio</a></nav><nav aria-label="Operate"><strong>OPERATE</strong><a href="/guest-demo">Guest Intelligence</a><a href="/workspace-demo">Hotel Command</a><a href="/staff-demo">Staff workspace</a></nav><nav aria-label="Grow and discover"><strong>GROW &amp; DISCOVER</strong><a href="/growth-demo">Growth Intelligence</a><a href="/#l16">Direct booking economics</a><a href="/#l17">Intelligence Core</a><a href="/pricing">Membership</a><a href="/pricing#compare-plans">Compare plans</a><a href="/request-demo">Private presentation</a><a href="/request-privacy">Presentation privacy</a></nav></div><div class="sv-footer-bottom"><p>Fictional hotels · Private product preview · No live transactions.</p><a href="/#l01">Back to arrival ↑</a></div></footer></body></html>';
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
 renderMajestyNavigation(),
 scene('l02','BEFORE & AFTER  ·  DEMO','The same hotel, seen differently.',renderTransformationComparison()+'<details class="av-more"><summary>Explore the guest and team journey</summary>'+renderTransformation()+'</details>','av-edit'),
 scene('l04','DIGITAL HOTEL','A place of your own.','<p class="ga-intro">Give your hotel a distinct identity, a direct line to guests and one digital home for the entire stay.</p>'+renderWebsiteShowcase(query),'r2-website-scene av-edit'),
 scene('l05','PRIVATE DESIGN COLLECTION',deepLink?'Private Collection':'Four ways to arrive.','<p class="ga-intro">Explore fictional hotels through architecture, light and materials.</p>'+gallery,'r2-worlds-scene av-edit'),
 scene('l03','ARCHITECT','Your hotel. Your identity.',renderArchitectStory(),'r2-architect-scene av-edit'),
 scene('l06','PREMIUM RESERVE','Make direct booking a beautiful experience.',renderReserveShowcase(),'r2-reserve-scene'),
 scene('l07','DIRECT INDEPENDENCE','Your guests. Your relationship. Your revenue.','<div class="im-independence"><div class="im-independence-lead"><p class="ga-index">DIRECT RELATIONSHIP / PROPOSED MODEL</p><strong>0<small>%</small></strong><p>Target ATELVIAN commission on direct reservations.</p><p class="ga-note">External payment, distribution and marketing costs may still apply.</p></div><div class="im-independence-detail"><h3>Keep the relationship with your guest.</h3><dl><div><dt>OTA commission</dt><dd>Varies by contract</dd></div><div><dt>ATELVIAN Professional</dt><dd>$'+professionalOffer.monthly+' / month</dd></div><div><dt>One-time implementation</dt><dd>$'+professionalOffer.setup+'</dd></div></dl>'+link('#l16','Explore your hotel economics','ga-button')+'<p class="ga-note">Illustrative financial model in the Economics section. No guaranteed savings or live subscription checkout.</p></div></div>','ga-dark r2-independence-scene'),
 scene('l08','GUEST INTELLIGENCE','A more personal stay.',renderGuestShowcase(),'r2-guest-scene'),
 scene('l09','CONCIERGE','Hospitality that listens.','<p class="ga-intro">Follow a guest request from conversation to service completion. See both sides of the experience.</p>'+renderConciergeShowcase(),'r2-concierge-scene'),
 scene('l10','PHYSICAL COLLECTION','Intelligence, beautifully placed.',renderPhysicalShowcase(),'r2-physical-scene'),
 scene('l11','BRAND STUDIO','A world with your signature.','<p class="ga-intro">One considered identity, from website to the smallest detail of the stay.</p>'+renderBrandShowcase(query),'r2-brand-scene'),
 scene('l12','HOTEL COMMAND','Know what matters today.','<p class="ga-intro">A considered command centre for the entire hotel. Explore a reference workspace.</p>'+renderCommandShowcase(),'r2-command-scene'),
 scene('l13','LIVING OPERATIONS','Every room. Every moment. In harmony.',renderOperationsShowcase(),'ga-dark r2-operations-scene'),
 scene('l14','COMMERCE','Beyond the room.',renderCommerceShowcase(),'r2-commerce-scene'),
 scene('l15','DEMAND INTELLIGENCE','Be discovered. Be chosen.',renderDemandIntelligence()+'<details class="av-evidence"><summary>Explore Growth Intelligence · Ivory House sample audit</summary>'+renderGrowthShowcase()+'</details>'+link('/growth-demo','Open Growth Intelligence'),'r2-growth-scene av-edit'),
 scene('l16','THE ECONOMICS','Clarity behind every decision.','<p class="ga-intro">Explore the economics of your own property under explicit assumptions. This is a model, not a profit forecast.</p>'+renderROI(query,'l16'),'ga-dark r2-economics-scene'),
 scene('l17','THE INTELLIGENCE CORE','From first search to check-out.','<p class="ga-intro">Choose a module to see what it needs, what it produces and what still requires activation.</p>'+renderIntelligenceCore(),'ga-dark r2-core-scene'),
 scene('l18','HOSPITALITY STORIES','Three hotels. Three different briefs.',renderHotelStories(),'r2-stories-scene'),
 scene('l19','MEMBERSHIP','What membership costs.',renderMembershipShowcase(plans),'r2-membership-scene'),
 scene('l20','THE FUTURE','Begin with a free concept.',renderFinale(),'r2-finale-scene')
 ];
 return shell('ATELVIAN — The Intelligence of Hospitality',sections.join(''),capabilities);
}
export function renderCommercialPage(path,query='',capabilities={}){
 if(path==='/pricing')return shell('ATELVIAN — Membership',scene('membership','MEMBERSHIP','Invest in your own digital hotel.','<p class="ga-intro">Compare implementation and monthly membership prices before activation becomes available.</p>'+priceCards(query)),capabilities);
 if(path==='/experience'&&new URLSearchParams(query).get('studio')==='collection')return shell('ATELVIAN — Private Collection','<section id="l05" class="ga-scene r2-worlds-scene av-edit" tabindex="-1"><div class="ga-wrap">'+link('/#l05','Return to the selection')+'<h1>Private Collection</h1>'+renderPrivateLibrary(query)+'</div></section>',capabilities);
 if(path==='/experience'&&new URLSearchParams(query).get('studio')==='architect')return shell('ATELVIAN — ARCHITECT','<section id="l03" class="ga-scene r2-architect-scene av-edit" tabindex="-1"><div class="ga-wrap">'+link('/#l03','Return to ARCHITECT')+'<h1>Concept Studio</h1>'+renderLivingArchitect()+'</div></section>',capabilities);
 if(path==='/experience'&&new URLSearchParams(query).get('studio')==='website')return shell('ATELVIAN — Expanded Website Preview','<section id="website-preview" class="ga-scene ux-website-focus" data-imperial-rhythm="product" tabindex="-1"><div class="ga-wrap"><h1>Website preview</h1><p class="ga-intro">Explore the same fictional property, page and viewport. Return to the landing section from your current preview.</p>'+renderWebsiteShowcase(query,{focused:true})+'</div></section>',capabilities);
 if(path==='/experience')return shell('ATELVIAN — Product Experience',scene('experience','PRODUCT DEMONSTRATIONS','Experience ATELVIAN.',experienceHub(query),'ux-experience-hub'),capabilities);
 return null;
}
