// Server-rendered product explorer, no script or fake data submission.
const spaces=[
 ['facade','The façade','Your digital identity.','A distinctive hotel website, brand and design collection.','/composer-demo','Explore Website Studio'],
 ['reception','Reception','Your bookings, your guests.','A hotel-branded reservation journey from dates to room review.','/booking-demo','Explore Premium Reserve'],
 ['room','Guest room','Care at every moment.','Explore guest requests and their progress through the stay.','/guest-demo','Explore Guest Intelligence'],
 ['service','Service floor','From request to room ready.','Follow the service scenario from request to completion.','/guest-demo?service=cleaning','Explore service journey'],
 ['command','Owner office','One clear view of your hotel.','Discover the owner workspace and its activation journey.','/workspace-demo','Explore Hotel Command'],
 ['identity','Brand studio','An identity in every detail.','Explore physical materials and the hotel’s visual language.','/brand-demo','Explore Brand Studio']
];
// Cabinet projection. The six links share destinations with the text selector.
const furnishings=[
 // Stone portico
 '<path fill="#e6d9bc" d="M32 124V60a42 42 0 0 1 84 0v64z"/><path fill="#394136" d="M44 124V60a30 30 0 0 1 60 0v64z"/><path d="M44 62h60M74 30v94M53 41l21 21 21-21" stroke="#d5be98" fill="none" stroke-width="2"/>',
 // Reception desk
 '<path fill="#424335" d="M8 99h130v40H8z"/><path fill="#d6bb90" d="M8 99l26-14h130l-26 14z"/><path fill="#28291f" d="M138 99l26-14v40l-26 14z"/><path d="M18 106h110v26H18z" stroke="#af9972" fill="none"/><path d="M60 90V58h40v32z" fill="#615645"/>',
 // Headboard, cushions and coverlet
 '<path fill="#725939" d="M36 112V68a12 12 0 0 1 12-12h94a12 12 0 0 1 12 12v44z"/><path fill="#f7f0d9" d="M-7 123l43-24h118l-43 24z"/><path fill="#b6ab90" d="M-7 123h118v18H-7z"/><path fill="#8c856e" d="M111 123l43-24v18l-43 24z"/><path fill="#f6e5c2" d="M40 97l5-20h44l-5 20zm54 0 5-20h44l-5 20z"/><path fill="#71795c" d="M-7 123l21-12h118l-21 12v18H-7z"/>',
 // Linen trolley
 '<g fill="#454736"><circle cx="18" cy="135" r="7"/><circle cx="99" cy="135" r="7"/></g><path stroke="#8c6e48" stroke-width="6" fill="none" d="M-8 70H14v57h90V70H14m0 29h90"/><path fill="#f4edd6" d="M20 76h66v17H20zm4 30h73v14H24zm6-56h60v15H30z"/>',
 // Workspace
 '<path fill="#574432" d="M0 98h121v9H0zm5 9h6v34H5zm104 0h6v34h-6z"/><path fill="#b9956b" d="M0 98l28-15h121l-28 15z"/><path fill="#30382e" d="M42 42h78v42H42zm36 42h6v7h-6z"/><path fill="#e6d9bc" d="M48 48h66v30H48z"/><path stroke="#596047" stroke-width="4" d="M54 56h40m-40 8h22m-22 8h33"/>',
 // Design samples
 '<path fill="#f6eed9" d="M15 20H72v77H15zM85 20h54v77H85z"/><path fill="#5e6b54" d="M22 89V55a21 21 0 0 1 42 0v34z"/><path fill="#a9794e" d="M93 28h38v60H93z"/><path stroke="#e5d5bb" d="M93 67l19-33 19 33m-38 14 19-33 19 33" fill="none"/>'
];
function cutaway(active){
 const suites=spaces.map((space,i)=>{
  const selected=space===active;
  return `<g class="av-suite" transform="translate(${84+i%3*196} ${88+Math.floor(i/3)*181})">
   <path fill="${selected?'#f0daab':'#bca98f'}" d="M0 0h180v124H0z"/>
   <path fill="#877359" d="M0 0v124l-46 26V26z"/>
   <path fill="${selected?'#e4c696':'#cfbda1'}" d="M0 124h180l-46 26H-46z"/>
   <path d="M-46 150h180v9H-46z" fill="#fcf4dc"/>
   <path d="M-46 159h180v9H-46z" fill="#8a765d"/>
   <path fill="url(#av-side)" d="M0 0h180v124H0z"/>
   <path fill="#3b2a1b" opacity=".24" d="M-46 150 0 124h180l-46 26z"/>
   <path class="av-beam" fill="url(#av-pendant)" d="M160 40 75 145h106L168 40Z"/>
   <g class="av-furniture">${furnishings[i]}</g>
   <circle class="av-bloom" cx="164" cy="41" r="37" fill="url(#av-glow)"/>
   <path d="M164 0v33" stroke="#5f5644"/><circle cx="164" cy="41" r="9" fill="#fff6ce"/>
  </g>`;
 }).join('');
 return `<svg viewBox="0 0 720 480" role="img" aria-label="Illustrated hotel cross-section with two floors and six spaces" xmlns="http://www.w3.org/2000/svg">
 <defs>
  <linearGradient id="av-side" x2=".25" y2="1"><stop stop-color="#291c12" stop-opacity=".68"/><stop offset="1" stop-color="#402917" stop-opacity=".04"/></linearGradient>
  <linearGradient id="av-pendant" x2="0" y2="1"><stop stop-color="#fff0bb"/><stop offset="1" stop-color="#ffd282" stop-opacity=".09"/></linearGradient>
  <radialGradient id="av-glow"><stop stop-color="#fff2af"/><stop offset="1" stop-color="#fbd38f" stop-opacity="0"/></radialGradient>
 </defs>
 <path d="M20 104 78 70h594l-58 34z" fill="#f5eedf"/>
 <path d="M614 104l58-34v342l-58 34z" fill="#ac977a"/>
 <path d="M20 104h594v342H20z" fill="#514b3c"/>
 ${suites}
 <path d="M20 104h594v10H20zm0 181h594v10H20zm0 142h594v12H20z" fill="#dfd2b9"/>
 <path d="M31 112v320m196-320v320m196-320v320m184-320v320" stroke="#f4ecd8" stroke-width="11"/>
 </svg>`;
}
export function renderLivingHotel(query='',path='/experience'){
 const active=spaces.find(x=>x[0]===new URLSearchParams(query).get('space'))??spaces[2];
 const building='<div class="av-cutaway">'+cutaway(active)+spaces.map(([id,label,,,href],i)=>
  `<a href="${href}" aria-label="${label} · Open demo" title="${label}">0${i+1}</a>`).join('')+'</div>';
 const links=spaces.map((s,i)=>'<a href="'+(path==='/'?'/':'/experience')+'?space='+s[0]+'#living-hotel"'+(s===active?' aria-current="true"':'')+'>0'+(i+1)+' · '+s[1]+' <span aria-hidden="true">→</span></a>').join('');
 return '<div class="living-hotel" id="living-hotel"><div class="living-visual">'+building+'<span>THE ATELVIAN HOTEL · ILLUSTRATED CONCEPT</span></div><div><nav class="living-selector" aria-label="Explore hotel spaces">'+links+'</nav><article class="living-detail"><p class="ga-index">'+active[1]+'</p><h3>'+active[2]+'</h3><p>'+active[3]+'</p><a class="ga-button" href="'+active[4]+'">'+active[5]+' →</a></article></div></div>';
}
