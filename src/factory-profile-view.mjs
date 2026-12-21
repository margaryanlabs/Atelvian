import {pairedOpening} from './design-library.mjs';
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const date=t=>new Date(t).toISOString().slice(0,16).replace('T',' ')+' UTC';
const names={phone:'Phone',email:'Email',website:'Website'};
const sources={'original-generated':'Illustration','owner-provided':'Owner supplied',licensed:'Licensed photograph'};
const roles={rooms:'rooms',reservations:'rooms',gallery:'exterior',services:'services',restaurant:'restaurant',experiences:'exterior'};
const pick=(profile,role)=>profile.photos.find(x=>x.name===profile.slots[role]);
function candidates(photo){
 return [...photo.variants,photo].map(v=>esc(v.url)+' '+v.width+'w').join(', ');
}
function figure(photo,compact=null,thumbnail=false,lazy=false){
 if(!photo)return '<div class="profile-empty">Image withheld. Check the file and its usage rights.</div>';
 const mobile=compact&&compact.name!==photo.name?'<source media="(max-width:600px)" sizes="100vw" srcset="'+candidates(compact)+'">':'';
 const sizes=thumbnail?'(max-width:560px) 100vw, (max-width:900px) 50vw, 33vw':'(max-width:900px) 100vw, 60vw';
 const responsive=photo.variants.length?' srcset="'+candidates(photo)+'" sizes="'+sizes+'"':'';
 return `<figure class="royale-photo profile-photo" data-focus="${esc(photo.focus)}" data-compact-focus="${esc(compact?.focus??photo.focus)}"><picture>${mobile}<img src="${esc(photo.url)}"${responsive} alt="${esc(photo.alt)}" width="${photo.width}" height="${photo.height}" decoding="async"${lazy?' loading="lazy"':''} referrerpolicy="no-referrer"></picture></figure>`;
}
export function openingRole(slug){
 return Object.hasOwn(roles,slug)?roles[slug]:'hero';
}
export function slotPhoto(profile,key){
 if(profile?.state!=='active'||!Object.hasOwn(profile.slots,key))return null;
 return pick(profile,key)??null;
}
export function profilePicture(profile,slot,{lazy=false}={}){
 if(profile?.state!=='active'||!Object.hasOwn(profile.slots,slot))return '';
 return figure(pick(profile,slot),null,false,lazy);
}
export function profilePhotos(profile,page){
 if(profile.state!=='active')return '<div class="profile-empty">Private profile unavailable. Review access and approvals.</div>';
 const role=openingRole(page.slug);
 const main=pick(profile,role);
 const compact=role==='hero'?pick(profile,'compact'):null;
 const extra=pairedOpening(page.layout)?['interior','exterior','hero'].map(r=>pick(profile,r)).find(p=>p&&![main,compact].some(x=>x&&(p.duplicateOf??p.name)===(x.duplicateOf??x.name))):null;
 return figure(main,compact)+(pairedOpening(page.layout)?figure(extra):'');
}
const stayNames={location:'Location',policy:'Hotel policy',breakfast:'Breakfast',checkout:'Check-out'};
function stayRow(field,currency,review=false){
 const name=field.title??stayNames[field.key];
 const rate=field.price!=null?' · '+esc(currency)+' '+field.price:'';
 const evidence=review?'<small>'+esc(field.source)+' · '+date(field.approvedAt)+'</small>':'';
 return `<div><dt>${esc(name)}${rate}</dt><dd lang="${esc(field.lang)}">${esc(field.value)}${evidence}</dd></div>`;
}
function stayReview(profile,currency){
 const blocks=profile.languages.flatMap(lang=>{
  const rows=profile.stay.filter(x=>x.lang===lang);
  if(!rows.length)return [];
  return [`<details><summary>Stay information · ${esc(lang.toUpperCase())}</summary><dl>${rows.map(row=>stayRow(row,currency,true)).join('')}</dl></details>`];
 });
 return blocks.length?'<section class="profile-stay"><h2>Guest information</h2>'+blocks.join('')+'</section>':'';
}
const stayPages={location:['location'],policies:['policy','checkout'],restaurant:['breakfast'],faq:['breakfast','checkout']};
export function stayEntries(profile,slug,locale=null){
 if(profile?.state!=='active')return [];
 return profile.stay.filter(x=>x.lang===(locale??profile.languages[0])&&(
  slug==='services'?x.key.startsWith('service-'):Object.hasOwn(stayPages,slug)&&stayPages[slug].includes(x.key)
 ));
}
export function profileDetails(profile,slug,currency,locale=null){
 if(profile?.state!=='active')return '';
 if(slug==='contact'&&profile.contacts.length){
  return '<dl class="profile-inline">'+profile.contacts.map(c=>`<div><dt>${names[c.key]}</dt><dd>${esc(c.value)}</dd></div>`).join('')+'</dl>';
 }
 if(slug==='rooms'&&profile.rooms.length){
  return '<dl class="profile-inline">'+profile.rooms.map(r=>`<div><dt>${esc(r.name)}</dt><dd>${r.guests} guests · ${esc(currency)} ${r.night} per night</dd></div>`).join('')+'</dl><p>Reference rates only. No availability check.</p>';
 }
 const fields=stayEntries(profile,slug,locale);
 return fields.length?'<dl class="profile-inline">'+fields.map(x=>stayRow(x,currency)).join('')+'</dl>':'';
}
export function renderFactoryProfile(hotel,draft,profile){
 const base='/studio/project/'+hotel.id,dna=hotel.dna;
 const back=`<a class="ga-link" href="${base}">Return to editor</a>`;
 if(profile.state!=='active')return `<article class="profile-record">${back}<h1>Private profile unavailable.</h1><p>Check the invitation, hotel identity, collection and review record. Private material is withheld until they match.</p></article>`;
 const hero=pick(profile,'hero'),logo=pick(profile,'logo');
 const contacts=profile.contacts.map(c=>`<div><dt>${names[c.key]}</dt><dd>${esc(c.value)}<small>${esc(c.source)} · ${date(c.approvedAt)}</small></dd></div>`).join('');
 const rooms=profile.rooms.map(r=>`<div><dt>${esc(r.name)}</dt><dd>${r.count} rooms · ${r.guests} guests · ${r.area} m²<small>${esc(dna.currency)} ${r.night} per night</small></dd></div>`).join('');
 const media=profile.photos.map(p=>`<li>${figure(p,null,true)}<div><strong>${esc(p.alt)}</strong><small>${sources[p.origin]} · ${p.width} × ${p.height}${p.variants.map(v=>' · '+v.width+'w').join('')}</small><small>Focus · ${esc(p.focus)}${p.duplicateOf?' · Same file as '+esc(profile.photos.find(other=>other.name===p.duplicateOf).alt):''}</small><small>${esc(p.source)} · ${date(p.approvedAt)}</small></div></li>`).join('');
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
 ${stayReview(profile,dna.currency)}
 <section class="profile-media"><p class="ga-index">03 / IMAGE RIGHTS</p><h2>Private media</h2>
 <p>${profile.photos.length} of ${profile.required} preview files have current approval and matching content. Missing or unapproved files stay hidden.</p>
 ${media?`<ul>${media}</ul>`:''}</section>
 </article>`;
}
