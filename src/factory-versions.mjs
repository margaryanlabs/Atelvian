import {contentKey,contentText,contentTitle} from './factory-content.mjs';
import {contactLabels,stayLabels,photoLabels} from './factory-intake.mjs';
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const utc=at=>new Date(at).toISOString().slice(0,16).replace('T',' ')+' UTC';
const label=n=>n?'Revision '+n:'Original profile';

const quantity=(n,noun)=>n+' '+noun+(n===1?'':'s');

// Use stable slot keys, including language. A removed value must be as visible
// as an addition, even when only the source changes.
function differences(current,target){
 function fields(d){
  const rows=new Map();
  const add=(id,name,value,source,extra=null)=>rows.set(id,{name,value,source,extra});
  for(const r of d.rooms){
   const id='room.'+r.index;
   add(id,'Room category '+(r.index+1),r.name+' · '+quantity(r.count,'room')+' · '+quantity(r.guests,'guest')+' · '+r.area+' m²',r.source);
   add(id+'.night',r.name+' · Nightly rate',d.dna.currency+' '+r.night);
  }
  for(const r of d.services)for(const [lang,t] of Object.entries(r.translations)){
   add('service.'+r.index+'.'+lang,'Service '+(r.index+1)+' · '+lang.toUpperCase(),t.name+' · '+d.dna.currency+' '+r.price+' · '+t.detail,t.source);
  }
  for(const [k,c] of Object.entries(d.contacts))add(k,contactLabels[k],c.value,c.source);
  for(const [lang,items] of Object.entries(d.stay))for(const [k,c] of Object.entries(items)){
   add(lang+'.'+k,stayLabels[k]+' · '+lang.toUpperCase(),c.value,c.source);
  }
  for(const [key,r] of Object.entries(d.content??{})){
   add(key,contentTitle(key,r),contentText(r,contentKey(key).lang),r.source,r.name??r.category);
  }
  for(const [slot,img] of Object.entries(d.proposedMedia)){
   add('photo.'+slot,photoLabels[slot],img.alt+' · '+img.focus+' · '+img.origin,img.source,img.sha256);
  }
  return rows;
 }
 const before=fields(current),after=fields(target),changes=[];
 for(const id of new Set([...before.keys(),...after.keys()])){
  const a=before.get(id),b=after.get(id);
  if(a?.value===b?.value&&a?.source===b?.source&&a?.extra===b?.extra)continue;
  const show=x=>x?esc((!id.startsWith('photo.')&&a?.extra!==b?.extra&&x.extra?x.extra+' · ':'')+x.value)+(a?.source!==b?.source&&x.source?' · '+esc(x.source):''):'No value';
  const photo=id.startsWith('photo.')&&a&&b&&a.extra!==b.extra?' · File replaced':'';
  changes.push(`<li><strong>${esc((b??a).name)}${photo}</strong><span>From ${show(a)}</span><span>To ${show(b)}</span></li>`);
 }
 if(!changes.length)return '<p>The displayed profile values match the working version.</p>';
 const list=`<ul class="version-changes">${changes.join('')}</ul>`;
 return changes.length>3?`<details><summary>Compare ${changes.length} changes</summary>${list}</details>`:list;
}

function details(d,images){
 const price=n=>d.dna.currency+' '+n;
 const row=(title,body,item,lang='en')=>`<div lang="${esc(lang)}"><dt>${esc(title)}${item.changed?'<small lang="en">Edited</small>':''}</dt>
  <dd>${esc(body)}<small>${esc(item.source)}</small></dd></div>`;
 const section=(title,rows)=>rows.length?`<section><h3>${title}</h3><dl>${rows.join('')}</dl></section>`:'';
 const rooms=d.rooms.map(r=>{
  const specs=row(r.name,`${quantity(r.count,'room')} · ${quantity(r.guests,'guest')} · ${r.area} m² · ${price(r.night)} per night`,r);
  const translations=['en','ru'].flatMap(lang=>{
   const copy=d.content?.['roomcopy.'+r.index+'.'+lang];
   return copy?[row('Description · '+lang.toUpperCase(),copy.value,copy,lang)]:[];
  });
  return {specs,translations,image:images['category-'+r.index]};
 });
 const inventory=rooms.some(r=>r.image||r.translations.length)?
  '<section class="version-rooms"><h3>Rooms & reference rates</h3>'+rooms.map(r=>
   `<article class="${r.image?'room-illustrated':'room-plain'}">${r.image??''}<dl>${r.specs}${r.translations.join('')}</dl></article>`).join('')+'</section>':
   section('Rooms & reference rates',rooms.map(r=>r.specs));
 const services=d.services.flatMap(r=>Object.entries(r.translations).map(([lang,t])=>row(
  t.name+' · '+lang.toUpperCase(),price(r.price)+' · '+t.detail,t,lang)));
 const contacts=Object.entries(d.contacts).map(([key,c])=>row(contactLabels[key],c.value,c));
 const stay=Object.entries(d.stay).flatMap(([lang,fields])=>Object.entries(fields).map(([key,f])=>row(
  stayLabels[key]+' · '+lang.toUpperCase(),f.value,f,lang)));
 const localized=kind=>Object.entries(d.content??{}).filter(([k])=>contentKey(k).kind===kind).map(([k,r])=>row(contentTitle(k,r),contentText(r,contentKey(k).lang),r,contentKey(k).lang));
 return '<div class="version-data">'+section('Hotel story',localized('story'))+section('Amenities',localized('amenity'))+
  inventory+section('Guest services',services)+
  section('Contacts',contacts)+section('Stay information',stay)+'</div>';
}

function versionView(base,v,csrf,show){
 const path=base+'/versions';
 const options=[['current',v.selected,v.current,v.currentKey,'Working profile'],['pending',v.pending,v.pendingDraft,v.pendingKey,'Awaiting decision'],
  ['previous',v.previous,v.previousDraft,v.previousKey,'Restore point']].filter(([key,n])=>key==='current'||n);
 const [key,n,d,identity,title]=options.find(x=>x[0]===show)??(!show&&options.find(x=>x[0]==='pending')||options[0]);
 const nav=options.map(([id,,,,name])=>`<a href="${path}?show=${id}"${id===key?' aria-current="page"':''}>${name}</a>`).join('');
 const form=(action,text,confirmation)=>`<form method="post" action="${path}" class="activation-form">
  <input type="hidden" name="csrf" value="${esc(csrf)}"><input type="hidden" name="stamp" value="${v.stamp}">
  <input type="hidden" name="action" value="${action}">
  <label>Reason for this decision<input name="reason" minlength="3" maxlength="240" required placeholder="Short, non-sensitive reference"></label>
  <label class="intake-confirm"><input type="checkbox" name="confirm" value="yes" required>${esc(confirmation)}</label>
  <button class="ga-button" type="submit">${esc(text)}</button></form>`;
 const images=Object.fromEntries(Object.entries(d?.proposedMedia??{}).map(([slot,p])=>[slot,
  `<figure data-slot="${esc(slot)}" data-focus="${esc(p.focus)}"><img src="${path}/${identity}/${slot}.webp" alt="${esc(p.alt)}"${slot.startsWith('category-')?' loading="lazy"':''}>
  <figcaption>${esc(p.category??photoLabels[slot])} · ${esc(p.source)}</figcaption></figure>`]));
 const photos=Object.keys(images).filter(k=>k!=='logo'&&!k.startsWith('category-'))
  .sort((a,b)=>Number(b==='hero')-Number(a==='hero')).map(k=>images[k]);
 let decision='';
 if(key==='pending')decision=form('accept','Accept revision '+n,'I reviewed the sources and usage rights for private studio use.');
 if(key==='previous')decision=form('rollback','Restore revision '+n,'Replace the working version with this earlier revision.');
 if(key==='current'&&v.canDecide&&v.selected)decision=`<details><summary>Return to original profile</summary>${form('reset','Restore original profile','Clear the working selection and keep the decision history.')}</details>`;
 const status=key==='pending'?'Check the details below before replacing the working version.':
  key==='previous'?'This earlier version still has valid review records.':
  d?'This version is selected for private work.':n?'This revision is withheld. Check the request, files, site version and review permissions.':
  'No private revision is selected. The original profile is unchanged.';
 const notice=v.requested&&!v.pending&&!v.history.some(e=>e.revision===v.requested)?
  `<p class="version-notice">Revision ${v.requested} needs a verified package and a separate authorised reviewer. <a href="${base}/intake?field=review">Review changes</a></p>`:'';
 const changes=key!=='current'&&v.current?differences(v.current,d):'';
 const rows=v.history.slice().reverse().map(r=>`<li><time datetime="${new Date(r.at).toISOString()}">${utc(r.at)}</time>
  <strong>${r.action==='accept'?'Accepted':'Restored'} · ${label(r.revision)}</strong><span>${esc(r.reason)}</span></li>`).join('');
 return `<article class="intake profile-versions">
  <header><div class="version-identity">${images.logo??''}<div><p class="ga-index">PROFILE VERSIONS · SITE V${v.siteVersion}</p><h1>${esc(v.name)}</h1></div></div>
  <a class="ga-link" href="${base}/intake?field=review">Compare proposals</a><a class="ga-link" href="${base}">Return to editor</a></header>
  <nav class="intake-sections" aria-label="Profile versions">${nav}<a href="#decisions">Decision history</a></nav>
  ${notice}<div class="version-spread${photos.length?'':' version-text'}">
  ${photos.length?photos[0]:''}<section><p class="ga-index">${title.toUpperCase()}</p><h2>${label(n)}</h2>
  <p>${status} Your saved site and guest-facing content stay unchanged.</p>
  ${key!=='current'?`<p>Current selection · ${label(v.selected)}</p>`:''}${changes}${decision}</section></div>
  ${photos.length>1?'<div class="version-photos">'+photos.slice(1).join('')+'</div>':''}
  ${d?details(d,images):''}
  <section id="decisions"><h2>Decision history</h2>${rows?'<ol>'+rows+'</ol>':'<p>No decisions recorded yet.</p>'}</section></article>`;
}

export async function versionRequest({req,res,parsed,session,origin,call,actor,factoryProfiles,adoption,match,send,failure,shell,redirect}){
 const [,id,identity,slot]=match,base='/studio/project/'+id;
 if(!adoption?.enabled(id))return failure(404,'Profile versions unavailable.');
 const post=req.method==='POST';
 if(req.method!=='GET'&&(!post||identity))return failure(405,'Action unavailable.');
 if(post&&req.headers.origin!==origin)return failure(403,'Request not authorized.');
 const authorize=async propertyId=>{
  if(!(await call('hotel.projects')).some(row=>row.id===propertyId))throw Error('Project unavailable');
  const property=await call('hotel.get',propertyId),draft=await call('site.get',propertyId);
  if(property?.id!==propertyId||draft?.propertyId!==propertyId)throw Error('Project unavailable');
  return {actor:await actor(),property,draft,profile:await factoryProfiles?.inspect(property,draft)};
 };
 try{
  if(identity){
   const bytes=await adoption.media(id,authorize,identity,slot);
   res.writeHead(200,{'Content-Type':'image/webp','Cache-Control':'private, no-store','Cross-Origin-Resource-Policy':'same-origin'});
   return res.end(bytes);
  }
  if(!post){
   const view=await adoption.inspect(id,authorize);
   return send(200,shell('Profile versions',versionView(base,view,session.csrf,parsed.searchParams.get('show'))));
  }
  if((req.headers['content-type']??'').split(';')[0]!=='application/x-www-form-urlencoded')return failure(415,'Use the decision form.');
  const chunks=[];
  let length=0;
  for await(const chunk of req){
   if((length+=chunk.length)>4096)return failure(413,'Decision too long.');
   chunks.push(chunk);
  }
  const q=new URLSearchParams(Buffer.concat(chunks).toString('utf8'));
  if(q.size!==5||!['csrf','stamp','action','confirm','reason'].every(k=>q.has(k)))return failure(400,'Check the decision form.');
  if(q.get('csrf')!==session.csrf)return failure(403,'Request not authorized.');
  try{await adoption.decide(id,authorize,Object.fromEntries(q))}
  catch{return failure(409,'Check access and reopen the latest profile versions.')}
  return redirect(base+'/versions?show=current');
 }catch{return failure(403,'Profile versions unavailable.')}
}
