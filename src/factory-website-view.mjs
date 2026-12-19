import {readFile} from 'node:fs/promises';
import {collections} from './collections.mjs';
import {prepareWebsiteReview} from './factory-profiles.mjs';
import {slotPhoto,profilePicture} from './factory-profile-view.mjs';
import {websiteThemeCSS} from './studio-theme-css.mjs';

export const websiteCSS=websiteThemeCSS()+'\n'+await readFile(new URL('../public/factory-website.css',import.meta.url),'utf8');
const e=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const arrow='<span aria-hidden="true" class="arrow"></span>';
const words={
 en:{home:'Home',menu:'Menu',skip:'Skip to content',top:'Back to top',next:'Explore',rooms:'Rooms',contact:'Contact',guests:'Guests',rate:'Per night',notice:'Reference rates only. Availability has not been checked.',phone:'Telephone',email:'Email',website:'Website',policy:'Hotel policy',checkout:'Check-out',breakfast:'Breakfast',location:'Location'},
 ru:{home:'Главная',menu:'Меню',skip:'К содержанию',top:'Наверх',next:'Далее',rooms:'Номера',contact:'Контакты',guests:'Гостей',rate:'За ночь',notice:'Цены для ознакомления. Наличие номеров не проверено.',phone:'Телефон',email:'Эл. почта',website:'Сайт',policy:'Правила отеля',checkout:'Выезд',breakfast:'Завтрак',location:'Расположение'},
 ka:{home:'მთავარი',menu:'მენიუ',skip:'შინაარსზე გადასვლა',top:'ზემოთ',next:'შემდეგი',rooms:'ოთახები',contact:'კონტაქტი',guests:'სტუმრები',rate:'ერთი ღამე',notice:'ფასები საორიენტაციოა. თავისუფალი ოთახები არ შემოწმებულა.',phone:'ტელეფონი',email:'ელფოსტა',website:'ვებსაიტი',policy:'სასტუმროს წესები',checkout:'გასვლა',breakfast:'საუზმე',location:'მდებარეობა'},
 hy:{home:'Գլխավոր',menu:'Ցանկ',skip:'Անցնել բովանդակությանը',top:'Վերև',next:'Հաջորդը',rooms:'Համարներ',contact:'Կապ',guests:'Հյուրեր',rate:'Մեկ գիշեր',notice:'Գները նախնական են։ Ազատ համարների առկայությունը չի ստուգվել։',phone:'Հեռախոս',email:'Էլ․ փոստ',website:'Կայք',policy:'Հյուրանոցի կանոններ',checkout:'Մեկնում',breakfast:'Նախաճաշ',location:'Տեղադրություն'}
};
const label=(p,w)=>p.slug==='home'?w.home:p.title;
const pageLink=(p,w)=>`<a class="destination" href="${e(p.href)}">${e(label(p,w))}${arrow}</a>`;
const passage=x=>x?`<p class="passage">${e(x)}</p>`:'';
function toolbar(v){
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
function header(v,profile,w){
 const home=v.pages.find(p=>p.slug==='home')??v.pages[0];
 const nav=`<nav aria-label="${w.menu}">${v.pages.map(p=>`<a href="${e(p.href)}"${p===v.current?' aria-current="page"':''}>${e(label(p,w))}</a>`).join('')}</nav>`;
 return `<header class="mast${v.pages.length>5||v.pages.some(p=>label(p,w).length>25)?' extended':''}">
  ${brand(v,profile,home)}${nav}
  <details class="menu"><summary>${w.menu}</summary>${nav}</details></header>`;
}
function opening(v,profile,w){
 const target=v.pages.find(p=>p.slug==='rooms'&&p!==v.current)??v.pages.find(p=>p.slug==='contact'&&p!==v.current);
 const photos=v.photos.map(key=>profilePicture(profile,key)).join('');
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
function block(b,v,w,profile){
 const title=`<h2>${e(b.title??w[b.kind]??v.current.title)}</h2>`;
 if(b.kind==='question')return `<details class="chapter question"><summary>${e(b.title)}</summary>${passage(b.body)}</details>`;
 const text=title+passage(b.body);
 if(b.kind==='link')return `<section class="invitation"><div>${text}</div>${pageLink(b.target,w)}</section>`;
 if(b.kind==='feature'&&b.inCover)return `<section class="chapter gallery-caption">${text}</section>`;
 if(b.kind==='feature')return `<section class="chapter feature">${profilePicture(profile,b.subject,{lazy:true})}<div>${text}</div></section>`;
 if(b.kind==='story'||b.kind==='text')return `<section class="chapter essay">${title}${passage(b.body??b.values)}</section>`;
 if(b.kind==='rooms')return `<section class="chapter rooms">${title}${inventory(b,v,w)}</section>`;
 return `<section class="chapter facts">${title}<dl>${b.values.map(x=>`<div><dt>${e(x.title??w[x.key])}${x.price!=null?' · '+e(v.currency)+' '+e(x.price):''}</dt><dd>${e(x.value)}</dd></div>`).join('')}</dl></section>`;
}

export function renderWebsite(v,profile){
 const w=words[v.locale]??words.en;
 const next=v.pages[(v.pages.indexOf(v.current)+1)%v.pages.length];
 const onward=v.pages.length>1&&v.blocks.at(-1)?.kind!=='link'?`<div class="onward"><span class="eyebrow">${w.next}</span>${pageLink(next,w)}</div>`:'';
 return `<!doctype html><html lang="${e(v.locale)}"><head><meta charset="utf-8">
 <meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow">
 <title>${e(v.current.title)} · ${e(v.name)}</title><link rel="stylesheet" href="/studio/website.css"></head>
 <body class="${v.collection}" id="start"><a class="skip" href="#content">${w.skip}</a>${toolbar(v)}${header(v,profile,w)}
 <main id="content">${opening(v,profile,w)}${v.blocks.map(b=>block(b,v,w,profile)).join('')}${onward}</main>
 <footer><span>${e(v.name)} · ${e(v.city)}</span><a href="#start">${w.top} ↑</a></footer></body></html>`;
}
