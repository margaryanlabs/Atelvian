const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const date=t=>new Date(t).toISOString().slice(0,16).replace('T',' ')+' UTC';
const names={phone:'Phone',email:'Email',website:'Website'};
const sources={'original-generated':'Illustration','owner-provided':'Owner supplied',licensed:'Licensed photograph'};
const roles={rooms:'rooms',reservations:'rooms',gallery:'exterior',services:'services',restaurant:'restaurant',experiences:'exterior'};
const pick=(profile,role)=>profile.photos.find(x=>x.name===profile.slots[role]);
function figure(photo,compact=null){
 if(!photo)return '<div class="profile-empty">Image withheld. Check the file and its usage rights.</div>';
 const mobile=compact&&compact.name!==photo.name?'<source media="(max-width:600px)" srcset="'+esc(compact.url)+'">':'';
 return `<figure class="royale-photo profile-photo"><picture>${mobile}<img src="${esc(photo.url)}" alt="${esc(photo.alt)}" width="${photo.width}" height="${photo.height}" decoding="async" referrerpolicy="no-referrer"></picture></figure>`;
}
export function profilePhotos(profile,page){
 if(profile.state!=='active')return '<div class="profile-empty">Private profile unavailable. Review access and approvals.</div>';
 const role=Object.hasOwn(roles,page.slug)?roles[page.slug]:'hero';
 const main=pick(profile,role);
 const compact=role==='hero'?pick(profile,'compact'):null;
 const extra=page.layout==='gallery'?['interior','exterior','hero'].map(r=>pick(profile,r)).find(p=>p&&p.name!==main?.name&&p.name!==compact?.name):null;
 return figure(main,compact)+(page.layout==='gallery'?figure(extra):'');
}
export function profileDetails(profile,slug,currency){
 if(profile?.state!=='active')return '';
 if(slug==='contact'&&profile.contacts.length){
  return '<dl class="profile-inline">'+profile.contacts.map(c=>`<div><dt>${names[c.key]}</dt><dd>${esc(c.value)}</dd></div>`).join('')+'</dl>';
 }
 if(slug==='rooms'&&profile.rooms.length){
  return '<dl class="profile-inline">'+profile.rooms.map(r=>`<div><dt>${esc(r.name)}</dt><dd>${r.guests} guests · ${esc(currency)} ${r.night} per night</dd></div>`).join('')+'</dl><p>Reference rates only. No availability check.</p>';
 }
 return '';
}
export function renderFactoryProfile(hotel,draft,profile){
 const base='/studio/project/'+hotel.id,dna=hotel.dna;
 const back=`<a class="ga-link" href="${base}">Return to editor</a>`;
 if(profile.state!=='active')return `<article class="profile-record">${back}<h1>Private profile unavailable.</h1><p>Check the invitation, hotel identity, collection and review record. Private material is withheld until they match.</p></article>`;
 const hero=pick(profile,'hero'),logo=pick(profile,'logo');
 const contacts=profile.contacts.map(c=>`<div><dt>${names[c.key]}</dt><dd>${esc(c.value)}<small>${esc(c.source)} · ${date(c.approvedAt)}</small></dd></div>`).join('');
 const rooms=profile.rooms.map(r=>`<div><dt>${esc(r.name)}</dt><dd>${r.count} rooms · ${r.guests} guests · ${r.area} m²<small>${esc(dna.currency)} ${r.night} per night</small></dd></div>`).join('');
 const media=profile.photos.map(p=>`<li>${figure(p)}<div><strong>${esc(p.alt)}</strong><small>${sources[p.origin]} · ${p.width} × ${p.height}</small><small>${esc(p.source)} · ${date(p.approvedAt)}</small></div></li>`).join('');
 return `<article class="profile-record">
 <nav>${back}<a class="ga-link" href="${base}?page=${encodeURIComponent(draft.pages[0].slug)}&amp;proof=${draft.version}">Preview saved site</a></nav>
 <div class="profile-cover">
  ${figure(hero,pick(profile,'compact'))}
  <div class="profile-title">${logo?`<img class="profile-mark" src="${esc(logo.url)}" alt="${esc(logo.alt)}">`:''}
  <p class="ga-index">PRIVATE HOTEL PROFILE · V${draft.version}</p>
  <h1>${esc(dna.name)}</h1>
  <p>${esc(dna.city)}, ${esc(dna.country)} · ${dna.roomCount} rooms · ${esc(profile.languages.join(' / ').toUpperCase())}</p>
  <p class="profile-expiry">Access expires ${date(profile.expires)}</p>
  </div>
 </div>
 <p class="profile-note">Private review only. The recorded approvals below do not authorize publication, reservations or messages.</p>
 <div class="profile-columns">
  <section><p class="ga-index">01 / IDENTITY</p><h2>Hotel contacts</h2>${contacts?`<dl>${contacts}</dl>`:'<p>No contact has a current approval.</p>'}</section>
  <section><p class="ga-index">02 / INVENTORY</p><h2>Rooms &amp; rates</h2>${rooms?`<dl>${rooms}</dl><small>${esc(profile.inventorySource)} · Reference rates only</small>`:'<p>Room details and rates await review.</p>'}</section>
 </div>
 <section class="profile-media"><p class="ga-index">03 / IMAGE RIGHTS</p><h2>Private media</h2>
 <p>${profile.photos.length} of ${profile.required} preview files have current approval and matching content. Missing or unapproved files stay hidden.</p>
 ${media?`<ul>${media}</ul>`:''}</section>
 </article>`;
}
