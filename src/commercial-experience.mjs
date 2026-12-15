// Grand Arrival: public-facing, isolated product preview. No customer writes.
import {renderLivingHotel} from './living-hotel.mjs';
import {renderCommandShowcase,renderOperationsShowcase,renderCommerceShowcase,renderGrowthShowcase} from './renaissance-command.mjs';
import {renderGuestShowcase,renderConciergeShowcase,renderPhysicalShowcase,renderBrandShowcase} from './renaissance-guest.mjs';
import {renderArrival,renderTransformation,renderTransformationComparison} from './grand-arrival.mjs';
import {renderWebsiteShowcase,renderWorlds,renderReserveShowcase} from './renaissance-worlds.mjs';
import {renderLivingArchitect,renderLivingWebsite,renderLivingGuest,renderLivingConcierge,renderLivingCommand,renderLivingGrowth} from './landing-intelligence.mjs';
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const link=(url,label,kind='ga-link')=>'<a class="'+kind+'" href="'+esc(url)+'">'+esc(label)+' <span aria-hidden="true">↗</span></a>';
const plans=[
 ['Preview','Free','Explore a private design concept.',['Interactive website concept','Guided product experiences','No card or payment'],'/welcome','Explore a concept'],
 ['Starter','$29','For properties up to 10 rooms.',['Website and own domain support','Direct booking requests','Essential SEO'],'/experience','Explore essentials'],
 ['Professional','$49','For independent hotels up to 40 rooms.',['Premium website and direct booking','Guest experience and staff operations','Brand, commerce and growth foundation'],'/experience','Explore Professional'],
 ['Intelligence','$79+','For hotels up to 100 rooms.',['Professional capabilities','Expanded analytics and automation','Extended AI allowance'],'/experience','Explore intelligence']
];
const experiences=[
 ['01','Website Studio','Create a distinctive website, built around your property.','/composer-demo','Compose a website'],
 ['02','Premium Reserve','Explore the direct booking journey from dates to inquiry.','/booking-demo','Try booking'],
 ['03','Guest Intelligence','Experience room service requests and their progress.','/guest-demo','Explore a stay'],
 ['04','Hotel Command','Discover the owner workspace and its setup journey.','/workspace-demo','Explore Command'],
 ['05','Brand Studio','Discover printable identity and room materials.','/brand-demo','Explore the collection'],
 ['08','Growth Intelligence','Explore website readiness, AI discovery and direct business.','/growth-demo','Explore Growth'],
 ['07','Staff Workspace','Explore role-focused service and reception workspaces.','/staff-demo','Meet the team'],
 ['06','Design Collections','Explore a fictional hotel and its visual character.','/demo/ivory-house','Visit Ivory House']
];
const tiles=items=>'<div class="ga-experiences">'+items.map(([num,title,copy,url,cta])=>'<article><span class="ga-index">'+num+'</span><h3>'+esc(title)+'</h3><p>'+esc(copy)+'</p>'+link(url,cta)+'</article>').join('')+'</div>';
const scene=(id,kicker,title,body,kind='')=>'<section id="'+id+'" class="ga-scene '+kind+'"><div class="ga-wrap"><div class="ga-kicker">'+esc(kicker)+'</div><h2>'+esc(title)+'</h2>'+body+'</div></section>';
const flow=items=>'<ol class="ga-flow">'+items.map((v,i)=>'<li><span>'+String(i+1).padStart(2,'0')+'</span><strong>'+esc(v)+'</strong></li>').join('')+'</ol>';
const priceCards=()=>'<div class="ga-prices">'+plans.map(([name,price,copy,features,url,cta])=>'<article class="'+(name==='Professional'?'ga-featured':'')+'"><span class="ga-index">'+esc(name)+'</span><h3>'+esc(price)+(price==='Free'?'':'<small> / month</small>')+'</h3><p>'+esc(copy)+'</p><ul>'+features.map(f=>'<li>'+esc(f)+'</li>').join('')+'</ul>'+link(url,cta,'ga-button ga-secondary')+'</article>').join('')+'</div><p class="ga-note">Planned membership. Professional is the target offer; Starter and Intelligence pricing is provisional. No subscription checkout is active. Third-party costs may apply.</p>';
const nav=()=>'<header class="ga-header ren-header"><a class="ga-wordmark" href="/" aria-label="ATELVIAN home">ATELVIAN<span>HOSPITALITY INTELLIGENCE</span></a><nav class="ren-navigation" aria-label="Main navigation"><a href="/#l04">Create</a><a href="/#l08">Operate</a><a href="/#l15">Grow</a><a href="/pricing">Pricing</a></nav>'+'<div class="ren-header-actions">'+link('/account/login','Sign in','ga-link')+link('/welcome','Create your hotel','ga-nav-cta')+'</div>'+'</header>';
const shell=(title,body)=>'<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><meta name="description" content="ATELVIAN — premium hotel websites, direct booking and intelligent guest experiences."><title>'+esc(title)+'</title><link rel="stylesheet" href="/styles.css"></head><body class="flagship grand-arrival"><a class="ga-skip" href="#main">Skip to content</a>'+nav()+'<main id="main">'+body+'</main><footer class="ga-footer"><div><a class="ga-wordmark" href="/">ATELVIAN</a><p>The Intelligence of Hospitality<br>A Markarian Technologies company.</p></div><div><a href="/experience">Product experience</a><a href="/pricing">Membership</a><a href="/#l15">Growth</a></div><p>Fictional hotels · Private product preview · No live transactions.</p></footer></body></html>';
// Original vector architectural artwork; not a photograph or an existing property.
function architecture(){
 const fins=Array.from({length:13},(_,i)=>'<path d="M'+(495+i*31)+' 252 V515" stroke="#cbb89b" stroke-width="5" opacity=".75"/>').join('');
 const windows=Array.from({length:6},(_,i)=>'<rect x="'+(550+i*48)+'" y="289" width="34" height="86" fill="url(#glass)"/><rect x="'+(550+i*48)+'" y="401" width="34" height="90" fill="url(#glass)"/>').join('');
 return '<svg class="ga-architecture" viewBox="0 0 960 680" role="img" aria-label="Original architectural illustration of a contemporary stone hotel at dusk" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#454440"/><stop offset=".58" stop-color="#9a8471"/><stop offset="1" stop-color="#d2b58e"/></linearGradient><linearGradient id="stone" x1="0" x2="1" y2="1"><stop stop-color="#e0cfb1"/><stop offset="1" stop-color="#8a7965"/></linearGradient><linearGradient id="glass" x2="1" y2="1"><stop stop-color="#252b2b"/><stop offset=".65" stop-color="#655849"/><stop offset="1" stop-color="#cfb184"/></linearGradient><linearGradient id="water" x2="0" y2="1"><stop stop-color="#6c706b"/><stop offset="1" stop-color="#303432"/></linearGradient><radialGradient id="sun"><stop stop-color="#f9dfb7" stop-opacity=".65"/><stop offset="1" stop-color="#e8c397" stop-opacity="0"/></radialGradient></defs><rect width="960" height="680" fill="url(#sky)"/><circle cx="742" cy="147" r="185" fill="url(#sun)"/><path d="M0 405 L143 333 240 382 368 295 510 378 650 319 960 420 V580 H0Z" fill="#535650" opacity=".55"/><path d="M0 450 L180 413 293 445 420 391 552 437 960 412 V570 H0Z" fill="#424842"/><path d="M112 491 L248 216 482 161 482 515 112 548Z" fill="#a79985"/><path d="M248 216 L482 161 482 209 248 260Z" fill="#ebdbc0"/><path d="M248 260 L470 213 470 477 248 519Z" fill="url(#stone)"/><path d="M270 294 L450 256 450 451 270 485Z" fill="#383b37"/><path d="M292 289 V481 M348 279 V470 M404 268 V459" stroke="#b6a58c" stroke-width="7"/><path d="M482 161 L890 237 890 526 482 515Z" fill="url(#stone)"/><path d="M482 205 L890 267 V518 H482Z" fill="#a8977c"/><path d="M518 265 H858 V514 H518Z" fill="#313632"/>'+windows+fins+'<path d="M482 161 L890 237 V266 L482 209Z" fill="#e2cfaf"/><path d="M477 383 H893 V398 H477Z" fill="#d9c5a4"/><path d="M87 541 L897 516 960 570 0 591Z" fill="#aa9d88"/><path d="M0 588 L960 562 V680 H0Z" fill="url(#water)"/><path d="M50 604 H910 M160 619 H810 M210 650 H940 M0 665 H665" stroke="#d2c5a8" opacity=".22" stroke-width="2"/><path d="M220 589 L443 580 480 654 153 664Z" fill="#c3ae8c" opacity=".09"/><path d="M500 581 L868 573 922 648 470 656Z" fill="#ceb18c" opacity=".12"/><g fill="#2d3830"><path d="M42 540 V305 L7 405 33 393 0 487 36 468Z"/><path d="M929 550 V300 L890 418 918 405 877 505 918 490Z"/></g><g fill="#ded0b7" opacity=".9"><rect x="532" y="507" width="4" height="14"/><rect x="849" y="507" width="4" height="14"/></g></svg>';
}
export function renderCommercialFlagship(query,collections,renderROI){
 const gallery=renderWorlds(collections);
 const hero=renderArrival({fallback:architecture(),link});
 const sections=[
 hero,
 scene('l02','THE TRANSFORMATION','One idea. An entire world.','<p class="ga-intro">From the first impression online to the last moment of a stay: a single hotel identity connects every experience.</p>'+renderTransformationComparison()+renderTransformation()+flow(['Hotel identity','Website & brand','Direct bookings','Guest experience','Hotel operations','Business growth'])),
 scene('l03','ARCHITECT','Imagine it. Describe it. Make it yours.','<p class="ga-intro">Meet your guided design environment. Explore three directions, then continue into the studio.</p>'+renderLivingArchitect(),'r2-architect-scene'),
 scene('l04','PREMIUM WEBSITES','A website worthy of your hotel.','<p class="ga-intro">Your own brand, your own digital presence, your own guest relationship. Switch the page and screen size to explore.</p>'+renderWebsiteShowcase(),'r2-website-scene'),
 scene('l05','THE COLLECTIONS','Twelve worlds. One unmistakable identity.','<p class="ga-intro">Twelve architectural directions. Explore individual concept properties and find a direction for yours.</p>'+gallery,'r2-worlds-scene'),
 scene('l06','PREMIUM RESERVE','Make direct booking a beautiful experience.',renderReserveShowcase(),'r2-reserve-scene'),
 scene('l07','DIRECT INDEPENDENCE','Your guests. Your relationship. Your revenue.','<div class="ga-stat"><strong>0%</strong><p>Target ATELVIAN commission on direct reservations. Subscription model; external payment or provider costs may apply.</p></div>'+renderROI(query,'l07'),'ga-dark r2-independence-scene'),
 scene('l08','GUEST INTELLIGENCE','A more personal stay.',renderGuestShowcase(),'r2-guest-scene'),
 scene('l09','CONCIERGE','Hospitality that listens.','<p class="ga-intro">Follow a guest request from conversation to service completion. See both sides of the experience.</p>'+renderConciergeShowcase(),'r2-concierge-scene'),
 scene('l10','PHYSICAL COLLECTION','Intelligence, beautifully placed.',renderPhysicalShowcase(),'r2-physical-scene'),
 scene('l11','BRAND STUDIO','A world with your signature.','<p class="ga-intro">One considered identity, from website to the smallest detail of the stay.</p>'+renderBrandShowcase(),'r2-brand-scene'),
 scene('l12','HOTEL COMMAND','Know what matters today.','<p class="ga-intro">A considered command centre for the entire hotel. Explore a reference workspace.</p>'+renderCommandShowcase(),'r2-command-scene'),
 scene('l13','LIVING OPERATIONS','Every room. Every moment. In harmony.',renderOperationsShowcase(),'ga-dark r2-operations-scene'),
 scene('l14','COMMERCE','Beyond the room.',renderCommerceShowcase(),'r2-commerce-scene'),
 scene('l15','GROWTH INTELLIGENCE','Be discovered. Be chosen. Be booked directly.','<p class="ga-intro">SEO, AI discovery and direct business, with evidence behind every observation.</p>'+renderGrowthShowcase(),'r2-growth-scene'),
 scene('l16','THE ECONOMICS','Clarity behind every decision.','<p class="ga-intro">Explore the economics of your own property under explicit assumptions. This is a model, not a profit forecast.</p>'+renderROI(query,'l16'),'ga-dark r2-economics-scene'),
 scene('l17','ONE CONNECTED HOTEL','One platform. Many possibilities.',''+flow(['Create','Operate','Grow'])+'<p>Explore the product experiences available in this private preview.</p>'+link('/experience','Explore the platform','ga-button')),
 scene('l18','HOSPITALITY STORIES','Every hotel has a story.','<p class="ga-intro">Explore our fictional design references. Real client stories will appear only with permission and verified results.</p>'+link('/demo/heritage-court','Visit Heritage Court')),
 scene('l19','MEMBERSHIP','A simple path to your digital hotel.',priceCards()),
 scene('l20','THE FUTURE','Create your hotel. Delight your guests. Own your future.','<p class="ga-intro">Start with a private design concept, explore the experience and discover what your hotel could become.</p>'+link('/welcome','Begin your concept','ga-button')+' '+link('/request-demo','Request a presentation','ga-button ga-secondary')+'<details><summary>Can I connect my existing PMS?</summary><p>Provider integration is planned; live connection and availability require verification.</p></details><details><summary>Can I publish or take payments today?</summary><p>Not through this preview. Account activation, publication and payment services are not enabled.</p></details>','ga-dark')
 ];
 return shell('ATELVIAN — The Intelligence of Hospitality',sections.join(''));
}
export function renderCommercialPage(path,query=''){
 if(path==='/pricing')return shell('ATELVIAN — Membership',scene('membership','MEMBERSHIP','Invest in your own digital hotel.','<p class="ga-intro">Explore the proposed membership before activation becomes available.</p>'+priceCards()));
 if(path==='/experience')return shell('ATELVIAN — Product Experience',scene('experience','THE EXPERIENCE','Discover what your hotel could become.','<p class="ga-intro">Explore eight connected product experiences with fictional hotel data. No live bookings, payments or service requests.</p>'+renderLivingHotel(query)+tiles(experiences)));
 return null;
}
