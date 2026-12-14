// Server-rendered product explorer, no script or fake data submission.
const spaces=[
 ['facade','The façade','Your digital identity.','A distinctive hotel website, brand and design collection.','/composer-demo','Explore Website Studio'],
 ['reception','Reception','Your bookings, your guests.','A hotel-branded reservation journey from dates to room review.','/booking-demo','Explore Premium Reserve'],
 ['room','Guest room','Care at every moment.','Explore guest requests and their progress through the stay.','/guest-demo','Explore Guest Intelligence'],
 ['service','Service floor','From request to room ready.','Follow the service scenario from request to completion.','/guest-demo?service=cleaning','Explore service journey'],
 ['command','Owner office','One clear view of your hotel.','Discover the owner workspace and its activation journey.','/workspace-demo','Explore Hotel Command'],
 ['identity','Brand studio','An identity in every detail.','Explore physical materials and the hotel’s visual language.','/brand-demo','Explore Brand Studio']
];
export function renderLivingHotel(query='',path='/experience'){
 const active=spaces.find(x=>x[0]===new URLSearchParams(query).get('space'))??spaces[2];
 const floor=(y)=>'<g fill="#b5a38a">'+[105,299,488].map(x=>'<rect x="'+x+'" y="'+y+'" width="120" height="57"/>').join('')+'</g><g fill="#39372f">'+[105,299,488].map(x=>'<rect x="'+(x+8)+'" y="'+(y+38)+'" width="104" height="13"/>').join('')+'</g>';
 const building='<svg viewBox="0 0 720 440" role="img" aria-label="Illustrated hotel cross-section with two floors and six spaces" xmlns="http://www.w3.org/2000/svg"><rect width="720" height="440" fill="#262824"/><path d="M65 130 L350 32 655 130" fill="none" stroke="#d5be98" stroke-width="4"/><path d="M65 130 H655 V376 H65Z" fill="#aa9a83"/><path d="M82 145 H638 V360 H82Z" fill="#373a34"/><path d="M82 253 H638 M267 145 V360 M452 145 V360" stroke="#dfc9a4" stroke-width="5"/>'+floor(173)+floor(280)+'<path d="M40 378 H681" stroke="#d5be98" stroke-width="2"/></svg>';
 const links=spaces.map(s=>'<a href="'+(path==='/'?'/':'/experience')+'?space='+s[0]+'#living-hotel"'+(s===active?' aria-current="true"':'')+'>'+s[1]+' <span aria-hidden="true">↗</span></a>').join('');
 return '<div class="living-hotel" id="living-hotel"><div class="living-visual">'+building+'<span>THE ATELVIAN HOTEL · ILLUSTRATED CONCEPT</span></div><div><nav class="living-selector" aria-label="Explore hotel spaces">'+links+'</nav><article class="living-detail"><p class="ga-index">'+active[1]+'</p><h3>'+active[2]+'</h3><p>'+active[3]+'</p><a class="ga-button" href="'+active[4]+'">'+active[5]+' ↗</a></article></div></div>';
}
