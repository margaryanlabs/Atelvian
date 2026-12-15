import {royalePhoto} from './collections-royale.mjs';
// Renaissance 050. Fixed editorial asset, not a customer hotel.
export const arrivalPhoto=Object.freeze({
 url:'https://images.unsplash.com/photo-1743510935745-b0cd869db5e8?auto=format&fit=crop&w=1920&q=82',
 mobile:'https://images.unsplash.com/photo-1743510935745-b0cd869db5e8?auto=format&fit=crop&w=900&q=80',
 credit:'Diego Marín / Unsplash',
 source:'https://unsplash.com/photos/a-modern-home-with-a-pool-at-dusk-eG3YGzIPjjg'
});
const e=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// RENAISSANCE 2.0 — cinematic editorial arrival, with real routes into reference experiences.
export function renderArrival({fallback,link}){
 const image='<figure class="ren-image r2-arrival-image">'+fallback+'<picture><source media="(max-width: 760px)" srcset="'+e(arrivalPhoto.mobile)+'"><img src="'+e(arrivalPhoto.url)+'" alt="" width="1920" height="1180" fetchpriority="high" decoding="async" referrerpolicy="no-referrer"></picture><figcaption>Architectural inspiration · <a href="'+e(arrivalPhoto.source)+'" rel="noopener noreferrer">'+e(arrivalPhoto.credit)+'</a></figcaption></figure>';
 const site='<a class="r2-device r2-site" href="/demo/ivory-house" aria-label="Explore the fictional Ivory House website"><div class="r2-device-bar"><span>IVORY HOUSE</span><span>STAY · RESERVE</span></div>'+royalePhoto('lounge',{width:800,credit:false})+'<div class="r2-site-copy"><small>A CONSIDERED STAY</small><strong>A place to belong.</strong><span>Explore the hotel ↗</span></div></a>';
 const phone='<a class="r2-device r2-phone" href="/guest-demo" aria-label="Explore the sample guest experience"><div class="r2-phone-head"><span>IVORY HOUSE</span><span>204</span></div>'+royalePhoto('suite',{width:480,credit:false})+'<div class="r2-phone-content"><strong>Welcome home.</strong><span>Your concierge</span><span>Housekeeping</span><span>My requests ↗</span></div></a>';
 const architect='<a class="r2-device r2-architect" href="/composer-demo" aria-label="Open the guided Architect Studio"><small>✧ &nbsp; ARCHITECT STUDIO</small><p>Imagine a different arrival.</p><span>Explore your design ↗</span></a>';
 return '<section id="l01" class="ga-hero ga-renaissance r2-arrival"><div class="ga-hero-copy ren-copy r2-arrival-copy"><p class="ga-kicker">THE INTELLIGENCE OF HOSPITALITY</p><h1>Your entire<br>digital hotel.<br><em>One conversation.</em></h1><p>Create an exceptional presence. Deliver extraordinary stays. Grow independently.</p><div class="ga-actions">'+link('/welcome','Create your hotel','ga-button')+link('/experience','Explore the platform','ga-button ga-secondary')+'</div><p class="ga-note">Free concept preview · No credit card</p><a class="ren-discover" href="#l02">Discover your digital hotel <span aria-hidden="true">↓</span></a></div><div class="r2-arrival-stage">'+image+'<div class="r2-stage-label"><span>01 / THE DIGITAL HOTEL</span><span>ILLUSTRATIVE CONCEPT</span></div><div class="r2-stage-devices">'+site+phone+architect+'</div></div><div class="ga-proof ren-proof r2-arrival-band"><a href="#l03"><small>01 / CREATE</small><strong>A presence of your own.</strong></a><a href="#l08"><small>02 / OPERATE</small><strong>A more personal stay.</strong></a><a href="#l15"><small>03 / GROW</small><strong>Independent by design.</strong></a></div></section>';
}
export function renderTransformationComparison(){
 return '<div class="r2-comparison"><article class="r2-before"><div class="r2-comparison-label"><span>01 / FRAGMENTED</span><span>Illustrative example</span></div><div class="r2-legacy-window"><div>HOTEL WEBSITE <span>HOME · CONTACT</span></div><div class="r2-legacy-picture">'+royalePhoto('lounge',{width:480,credit:false})+'</div><h3>Welcome to our hotel.</h3><p>For reservations, please contact reception.</p><span class="r2-legacy-action">Contact us</span></div><p>Separate website, bookings and guest communication.</p></article><article class="r2-after"><div class="r2-comparison-label"><span>02 / CONNECTED</span><span>ATELVIAN concept</span></div><a href="/demo/ivory-house" class="r2-transformed-site">'+royalePhoto('lounge',{width:1000,credit:false})+'<div><small>IVORY HOUSE</small><h3>The art of quiet arrivals.</h3><span>Explore the concept ↗</span></div></a><div class="r2-transform-links"><a href="/booking-demo">Direct reservations ↗</a><a href="/guest-demo">Guest experience ↗</a><a href="/workspace-demo">Hotel Command ↗</a></div><p>One identity, connected experiences. Fictional example, not a real customer redesign.</p></article></div>';
}
export function renderTransformation(){
 const paths=[
 ['01','CREATE','A website that belongs to you.','Design your hotel’s identity, rooms and direct booking journey.','/composer-demo','Explore Architect'],
 ['02','OPERATE','A stay that feels effortless.','Connect guest requests with your hotel team.','/guest-demo','Explore Guest Intelligence'],
 ['03','GROW','A business that moves forward.','Explore search readiness, guest relationships and direct booking opportunities.','/growth-demo','Explore Growth']
 ];
 return '<div class="ren-transform">'+paths.map(([n,k,title,copy,url,cta])=>'<article><div class="ren-card-index"><span>'+n+'</span><span>'+k+'</span></div><h3>'+e(title)+'</h3><p>'+e(copy)+'</p><a href="'+url+'" class="ga-link">'+e(cta)+' <span aria-hidden="true">↗</span></a></article>').join('')+'</div>';
}
