import {libraryStyle,journalStyle,roomStyle} from './design-library-view.mjs';
import {resolveNavigation,roomEditions,known} from './design-library.mjs';
import {words} from './factory-property-language.mjs';
import {readFile} from 'node:fs/promises';
import {collections} from './collections.mjs';
import {prepareWebsiteReview} from './factory-profiles.mjs';
import {slotPhoto,profilePicture} from './factory-profile-view.mjs';
import {websiteThemeCSS} from './studio-theme-css.mjs';

export const websiteCSS=websiteThemeCSS()+'\n'+await readFile(new URL('../public/factory-website.css',import.meta.url),'utf8');
const e=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const arrow='<span aria-hidden="true" class="arrow"></span>';
const label=(p,w)=>p.slug==='home'?w.home:p.title;
const pageLink=(p,w)=>`<a class="destination" href="${e(p.href)}">${e(label(p,w))}${arrow}</a>`;
const passage=x=>x?`<p class="passage">${e(x)}</p>`:'';
function toolbar(v){
 if(v.architectBack)return `<aside class="review" lang="en" aria-label="Private design preview">
  <a href="${e(v.architectBack)}">← Architect</a><span>Design preview · V${v.version}</span></aside>`;
 if(v.historyBack)return `<aside class="review history-preview" lang="en" aria-label="Historical website preview">
  <a href="${e(v.historyBack)}">← Compare V${v.version}</a>
  <details><summary>Historical preview</summary><div><p>Saved copy and layout with currently permitted hotel data. No earlier approvals, publishing or bookings.</p>
   ${v.omitted?`<p>Unavailable sections · ${v.omitted}</p>`:''}</div></details></aside>`;
 if(v.releaseBack)return `<aside class="review" lang="en" aria-label="Private candidate">
  <a href="${e(v.releaseBack)}">← Publishing · V${v.version}</a><span>Private candidate · No bookings</span></aside>`;
 const design=collections.find(c=>c.id===v.collection);
 const mode=v.reviewed?'Reviewed pages':v.copyChecked?'Copy reviewed':'Draft copy';
 const editor=v.base+'?page='+v.current.slug;
 const proof=editor+'&proof='+v.version+(v.trial?'&collection='+v.collection:'');
 return `<aside class="review" lang="en" aria-label="Private website controls">
  <a href="${e(proof)}">← Studio<span>&nbsp;preview</span></a>
  <span>Private · V${v.version} · ${e(design.name)}${v.trial?' trial':''}</span>
  <details><summary>${mode}</summary><div>
   <p>Version ${v.version} · ${e(design.name)}${v.trial?' trial':''} · ${v.reviewed?'Reviewed pages only':'All draft pages'}</p>
   <p>Private review only. No publication or bookings. Page copy and hotel data have separate approvals.</p>
   ${v.omitted?`<p>Sections omitted because a source or linked page is unavailable: ${v.omitted}.</p>`:''}
   ${v.switchView?`<a href="${e(v.switchView)}">${v.reviewed?'Show all draft pages':'Show reviewed pages'}</a>`:'<p>No page copy has a current review.</p>'}
   <a href="${e(editor)}#page-editor">Edit this page</a>
  </div></details></aside>`;
}

// A pending receipt goes only in the authenticated saved proof, never in the hotel view.
export function copyReviewPanel(hotel,draft,profile){
 if(profile?.state!=='active')return '';
 const record=prepareWebsiteReview(hotel,draft);
 return `<details class="website-copy-review"><summary>Website copy review · ${profile.reviewedPages?.length??0} of ${draft.pages.length} pages</summary>
  <p>Check the title, text and sections on each saved page. A private operator can use this pending record under the website key of the current review file. It cannot grant publication or media rights. A new site version needs a new review.</p>
  <ul>${draft.pages.map(p=>`<li>${e(p.title)} · ${e(p.slug)} · ${profile.reviewedPages?.includes(p.slug)?'Reviewed':'Pending'}</li>`).join('')}</ul>
  <label>Pending website record<textarea readonly rows="8" spellcheck="false">${e(JSON.stringify(record,null,2))}</textarea></label>
 </details>`;
}
function brand(v,profile,home){
 const logo=slotPhoto(profile,'logo');
 return `<a class="identity" href="${e(home.href)}">${logo?`<img src="${e(logo.url)}" alt="" width="${logo.width}" height="${logo.height}">`:''}${e(v.name)}</a>`;
}
export function navigationFor(v){
 const w=words[v.locale]??words.en;
 return resolveNavigation(v.navigation,v.pages,p=>label(p,w));
}
function header(v,profile,w){
 const home=v.pages.find(p=>p.slug==='home')??v.pages[0];
 const nav=`<nav aria-label="${w.menu}">${v.pages.map(p=>`<a href="${e(p.href)}"${p===v.current?' aria-current="page"':''}>${e(label(p,w))}</a>`).join('')}</nav>`;
 const mode=navigationFor(v);
 if(mode==='index'){
  return `<header class="mast directory">${brand(v,profile,home)}
  <details><summary>${w.menu}</summary>${nav}</details></header>`;
 }
 if(mode==='priority'){
  const quick=['rooms','contact'].map(slug=>v.pages.find(p=>p.slug===slug&&p!==v.current))
   .filter(Boolean).map(p=>pageLink(p,w)).join('');
  return `<header class="mast priority">${brand(v,profile,home)}
  <div class="shortcuts">${quick}</div><details><summary>${w.menu}</summary>${nav}</details></header>`;
 }
 if(mode==='centered'||mode==='rail')return `<header class="mast ${mode}">
  ${brand(v,profile,home)}${nav}
  <details class="menu"><summary>${w.menu}</summary>${nav}</details></header>`;
 return `<header class="mast${mode==='menu'?' extended':''}">
  ${brand(v,profile,home)}${nav}
  <details class="menu"><summary>${w.menu}</summary>${nav}</details></header>`;
}
function openingTarget(v){
 return v.pages.find(p=>p.slug==='rooms'&&p!==v.current)??v.pages.find(p=>p.slug==='contact'&&p!==v.current);
}
const custom=v=>!['editorial','gallery','panorama','reverse','immersive'].includes(v.layout);
function opening(v,profile,w){
 const target=openingTarget(v);
 const photos=v.photos.map(key=>profilePicture(profile,key)).join('');
 if(photos&&custom(v))return `<section class="opening library-opening" data-scene="${v.layout}">
  <div class="opening-text scene-copy"><p class="eyebrow">${e(v.city)} · ${e(v.country)}</p>
   <h1>${e(v.current.title)}</h1>${passage(v.body)}
   ${target?pageLink(target,w):''}</div>
  <div class="covers scene-media">${photos}</div>
 </section>`;
 return `<section class="opening ${photos?v.layout:'type-only'}">
  <div class="opening-text"><p class="eyebrow">${e(v.city)} · ${e(v.country)}</p>
   <h1>${e(v.current.title)}</h1>${passage(v.body)}
   ${target?pageLink(target,w):''}</div>
  ${photos?`<div class="covers${v.photos.length>1?' pair':''}">${photos}</div>`:''}
 </section>`;
}
function inventory(b,v,w){
 return `<div class="inventory">${b.values.map(r=>`<article>
  <div><h3>${e(r.name)}</h3><p>${w.guests} · ${e(r.guests)}${r.area?' &nbsp; / &nbsp; '+e(r.area)+' m²':''}</p>${passage(r.description)}</div>
  <div class="price"><span>${w.rate}</span>${e(v.currency)} ${e(r.night)}</div></article>`).join('')}
  <p class="notice">${w.notice}</p></div>`;
}
// Profile references are unique per kind on each page, including automatic
// details. The anchor never contains profile data or a section record ID.
function sourceTarget(b,v){
 return v.releaseBack?` id="source-${e(b.kind)}" tabindex="-1"`:'';
}
function block(b,v,w,profile){
 const title=`<h2>${e(b.title??w[b.kind]??v.current.title)}</h2>`;
 if(b.kind==='question')return `<details class="chapter question"><summary>${e(b.title)}</summary>${passage(b.body)}</details>`;
 const text=title+passage(b.body);
 if(b.kind==='link')return `<section class="invitation"><div>${text}</div>${pageLink(b.target,w)}</section>`;
 if(b.kind==='feature'&&b.inCover)return `<section class="chapter gallery-caption">${text}</section>`;
 if(b.kind==='feature')return `<section class="chapter feature">${profilePicture(profile,b.subject,{lazy:true})}<div>${text}</div></section>`;
 if(b.kind==='story'||b.kind==='text')return `<section class="chapter essay">${title}${passage(b.body??b.values)}</section>`;
 if(b.kind==='rooms')return `<section class="chapter rooms"${sourceTarget(b,v)}>${title}${inventory(b,v,w)}</section>`;
 return `<section class="chapter facts"${sourceTarget(b,v)}>${title}<dl>${b.values.map(x=>`<div><dt>${e(x.title??w[x.key])}${x.price!=null?' · '+e(v.currency)+' '+e(x.price):''}</dt><dd>${e(x.value)}</dd></div>`).join('')}</dl></section>`;
}

// Keep G11 order, including captions for pictures already used in the opening.
// Resolve media on the supplied profile so G21 retains its release-scoped URLs.
function journal(v,profile,w,illustrated){
 // Preserve captions and authored photo placements. Do not repurpose a
 // neighboring room's photo when the matching one is absent or withdrawn.
 const used=new Set(v.photos.map(key=>slotPhoto(profile,key)).filter(Boolean).map(p=>p.duplicateOf??p.name));
 const reserved=new Set(v.blocks.filter(b=>b.kind==='feature').map(b=>slotPhoto(profile,b.subject)).filter(Boolean).map(p=>p.duplicateOf??p.name));
 const roomPortrait=i=>{
  const key='category-'+i,photo=slotPhoto(profile,key);
  const identity=photo?.duplicateOf??photo?.name;
  if(!photo||used.has(identity)||reserved.has(identity))return '';
  used.add(identity);
  return profilePicture(profile,key,{lazy:true});
 };
 let plates=[],html='',ordinal=0;
 const number=i=>String(i).padStart(2,'0');
 const flush=()=>{
  if(plates.length)html+='<section class="chapter journal-plates">'+plates.join('')+'</section>';
  plates=[];
 };
 for(const b of v.blocks){
  if(b.kind==='feature'){
   const photo=slotPhoto(profile,b.subject);
   const key=photo?.duplicateOf??photo?.name;
   if(!photo)continue;
   const picture=used.has(key)?'':profilePicture(profile,b.subject,{lazy:true});
   used.add(key);
   plates.push(`<article>${picture}<div class="caption"><span aria-hidden="true">${number(++ordinal)}</span>
    <div><h2>${e(b.title)}</h2>${passage(b.body)}</div></div></article>`);
   continue;
  }
  flush();
  const title=`<h2>${e(b.title??w[b.kind]??v.current.title)}</h2>`;
  if(b.kind==='rooms'){
   const contact=v.inquiry?v.pages.find(p=>p.slug==='contact'&&p!==v.current):null;
   html+=`<section class="chapter journal-register"${sourceTarget(b,v)}><div class="register-head">${title}<p>${e(w.notice)}</p></div>
    <ol>${b.values.map((r,i)=>`<li>${illustrated?roomPortrait(i):''}<span class="ordinal" aria-hidden="true">${number(i+1)}</span>
     <div><h3>${e(r.name)}</h3>${passage(r.description)}</div>
     <p class="capacity"><span>${e(w.guests)} · ${e(r.guests)}</span>${r.area?`<span>${e(r.area)} m²</span>`:''}</p>
     <p class="price">${e(v.currency)} ${e(r.night)}<small>${e(w.rate)}</small></p></li>`).join('')}</ol>
    ${contact?pageLink(contact,w):''}</section>`;
  }else if(b.kind==='story'||b.kind==='text'){
   html+=`<section class="chapter journal-column">${title}${passage(b.body??b.values)}</section>`;
  }else if(b.kind==='services'||b.kind==='contact'){
   html+=`<section class="chapter journal-directory"${sourceTarget(b,v)}>${title}<dl>${b.values.map(x=>
    `<div><dt>${e(x.title??w[x.key])}${x.price!=null?`<small>${e(v.currency)} ${e(x.price)}</small>`:''}</dt>
     <dd>${e(x.value)}</dd></div>`).join('')}</dl></section>`;
  }else html+=block(b,v,w,profile);
 }
 flush();
 return html;
}

export function renderWebsite(v,profile,bar=''){
 const illustrated=known(roomEditions,v.edition);
 const enhanced=custom(v)||!['inline','menu'].includes(navigationFor(v));
 const w=words[v.locale]??words.en;
 const index=v.pages.indexOf(v.current);
 let next=v.pages[(index+1)%v.pages.length];
 if((v.releaseBack||enhanced)&&!v.blocks.length&&next===openingTarget(v)&&v.pages.length>2)
  next=v.pages[(index+2)%v.pages.length];
 const onward=v.pages.length>1&&v.blocks.at(-1)?.kind!=='link'?`<div class="onward"><span class="eyebrow">${w.next}</span>${pageLink(next,w)}</div>`:'';
 return `<!doctype html><html lang="${e(v.locale)}"><head><meta charset="utf-8">
 <meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow">
 <title>${e(v.current.title)} · ${e(v.name)}</title><link rel="stylesheet" href="/studio/website.css">${enhanced||bar?libraryStyle:''}${v.edition==='journal'||illustrated?journalStyle:''}${illustrated?roomStyle:''}</head>
 <body class="${v.collection}${illustrated?' edition-'+v.edition:''}" id="start"><a class="skip" href="#content">${w.skip}</a>${bar||toolbar(v)}${header(v,profile,w)}
 <main id="content">${opening(v,profile,w)}${v.edition==='journal'||illustrated?journal(v,profile,w,illustrated):v.blocks.map(b=>block(b,v,w,profile)).join('')}${onward}</main>
 <footer><span>${e(v.name)} · ${e(v.city)}</span><a href="#start">${w.top} ↑</a></footer></body></html>`;
}
