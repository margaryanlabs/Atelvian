// Renaissance 050. Fixed editorial asset, not a customer hotel.
export const arrivalPhoto=Object.freeze({
 url:'https://images.unsplash.com/photo-1743510935745-b0cd869db5e8?auto=format&fit=crop&w=1920&q=82',
 mobile:'https://images.unsplash.com/photo-1743510935745-b0cd869db5e8?auto=format&fit=crop&w=900&q=80',
 credit:'Diego Marín / Unsplash',
 source:'https://unsplash.com/photos/a-modern-home-with-a-pool-at-dusk-eG3YGzIPjjg'
});
const e=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function renderArrival({fallback,link}){
 return '<section id="l01" class="ga-hero ga-renaissance"><figure class="ren-image">'+fallback+'<picture><source media="(max-width: 760px)" srcset="'+e(arrivalPhoto.mobile)+'"><img src="'+e(arrivalPhoto.url)+'" alt="" width="1920" height="1180" fetchpriority="high" decoding="async" referrerpolicy="no-referrer"></picture><figcaption>Architectural inspiration · <a href="'+e(arrivalPhoto.source)+'" rel="noopener noreferrer">'+e(arrivalPhoto.credit)+'</a></figcaption></figure><div class="ga-hero-copy ren-copy"><p class="ga-kicker">THE INTELLIGENCE OF HOSPITALITY</p><h1>Your hotel.<br>Your guests.<br><em>Your future.</em></h1><p>Extraordinary websites. Direct bookings. Intelligent guest experiences. One connected platform for independent hospitality.</p><div class="ga-actions">'+link('/welcome','Create a private concept','ga-button')+link('/experience','Explore product','ga-button ga-secondary')+'</div><p class="ga-note">Free concept preview · No credit card</p><a class="ren-discover" href="#l02">Discover your digital hotel <span aria-hidden="true">↓</span></a></div><div class="ga-proof ren-proof"><div><strong>0%</strong><span>Target ATELVIAN direct booking commission</span></div><div><strong>$49</strong><span>Target Professional membership / month</span></div><div><strong>One</strong><span>Connected digital hotel</span></div></div></section>';
}
export function renderTransformation(){
 const paths=[
 ['01','CREATE','A website that belongs to you.','Design your hotel’s identity, rooms and direct booking journey.','/composer-demo','Explore Architect'],
 ['02','OPERATE','A stay that feels effortless.','Connect guest requests with your hotel team.','/guest-demo','Explore Guest Intelligence'],
 ['03','GROW','A business that moves forward.','Explore search readiness, guest relationships and direct booking opportunities.','/growth-demo','Explore Growth']
 ];
 return '<div class="ren-transform">'+paths.map(([n,k,title,copy,url,cta])=>'<article><div class="ren-card-index"><span>'+n+'</span><span>'+k+'</span></div><h3>'+e(title)+'</h3><p>'+e(copy)+'</p><a href="'+url+'" class="ga-link">'+e(cta)+' <span aria-hidden="true">↗</span></a></article>').join('')+'</div>';
}
