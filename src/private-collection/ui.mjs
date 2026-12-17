import {readFileSync} from 'node:fs';
import {webpSize} from './signature-media.mjs';
import {createHash} from 'node:crypto';
import {escapeHtml as e} from '../render.mjs';
import {designs} from './hotels.mjs';
import {translate} from '../locale.mjs';
import {serviceNames} from '../guest-experience.mjs';

export {e};
export const base='/private-collection';
const assets=base+'/assets';
// HTML and mutable assets must always be from the same release.
const assetVersion=Object.fromEntries(['collection.css','collection.js','renaissance.css'].map(name=>[name,createHash('sha256').update(readFileSync(new URL('../../public/private-collection/'+name,import.meta.url))).digest('hex').slice(0,16)]));
// The compact lake photograph is an alternate composition, not a derivative of the hero.
const previewDimensions=new Map();
function imageDimensions(name){
 if(!/^[a-z][a-z0-9-]{0,50}$/.test(name))return null;
 if(!previewDimensions.has(name)){
   try{previewDimensions.set(name,webpSize(readFileSync(new URL('../../public/private-collection/'+name+'.webp',import.meta.url))))}
   catch{previewDimensions.set(name,null)}
 }
 return previewDimensions.get(name);
}
const glyphs={
  arrow:'M2 12h20m-7-7 7 7-7 7',
  up:'M5 19 19 5M6 5h13v13',
  down:'M12 2v20m-6-6 6 6 6-6',
  left:'M22 12H2m7-7-7 7 7 7',
  check:'M3 12l6 6L21 6',
  close:'M4 4l16 16m0-16L4 20',
  menu:'M1 8h22M1 16h22',
  grid:'M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z',
  globe:'M22 12a10 10 0 1 0-20 0 10 10 0 1 0 20 0M2 12h20M12 2c-6 5-6 15 0 20 6-5 6-15 0-20Z',
  more:'M5 9l7 7 7-7',
  pin:'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  lock:'M5 10h14v11H5zm3 0V7a4 4 0 0 1 8 0v3m-4 4v3',
  play:'M6 3v18l14-9Z',
  search:'M17 10A7 7 0 1 1 3 10a7 7 0 1 1 14 0Zm-2 5 6 6',
  mail:'M2 5h20v14H2zM2 5l10 9L22 5',
  home:'M3 11l9-8 9 8v10h-7v-7h-4v7H3z',
  bed:'M3 5v16m18-10v10M3 17h18M3 10h7v7M10 12h8a3 3 0 0 1 3 3v2',
  cup:'M4 6h13v9a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4zM17 8h2a3 3 0 0 1 0 6h-2M2 22h20',
  wifi:'M2 8a16 16 0 0 1 20 0M5 12a11 11 0 0 1 14 0M8 16a6 6 0 0 1 8 0M12 20h.01',
  towel:'M4 5h16v14H4zM7 5v14m3-4h7m-7-3h7',
  clean:'M12 2v8m-4-4h8M5 15l7-5 7 5v6H5zM9 16v5m6-5v5',
  tool:'M14 6l4-4 3 3-4 4 1 3-9 9-4-4 9-9z',
  chat:'M3 4h18v13H9l-6 4zM7 9h10M7 13h7',
  bell:'M5 15h14l-2-3V8a5 5 0 0 0-10 0v4zM9 19a3 3 0 0 0 6 0',
  clock:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M12 6v6l4 2',
  spark:'M12 2l2.8 7.2L22 12l-7.2 2.8L12 22l-2.8-7.2L2 12l7.2-2.8z'
};
export const icon = name=>'<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="'+glyphs[name]+'"/></svg>';
export const mark=`<svg class="mark" viewBox="0 0 48 46" aria-hidden="true" fill="currentColor">
  <path d="M2 42h8L25 6l-1-3L6 40zm10 0h7l-3-2 9-21-2-4zm11-37 15 35-4 2h13l-4-2L26 2zm-8 25 1-2h17l1 2z"/>
  <path d="m25 30 1.6 4.4L31 36l-4.4 1.6L25 42l-1.6-4.4L19 36l4.4-1.6z"/></svg>`;
export const brand=`${mark}<span>ATELVIAN<small>The Private Collection</small></span>`;
export const pad=n=>String(n).padStart(2,'0');
export const hidden=(name,value)=>'<input type="hidden" name="'+name+'" value="'+e(value)+'">';
export const action=(href,label,glyph='arrow',tone='cta')=>'<a class="'+tone+'" href="'+href+'">'+label+' '+icon(glyph)+'</a>';
export const submit=(label,glyph='arrow')=>'<button class="cta">'+label+icon(glyph)+'</button>';

export function hotelContacts({h,t}){
  const {phone,email,website}=h.contacts??{};
  const links=[];
  if(phone)links.push(`<a href="tel:${phone.replace(/[^+0-9]/g,'')}">${e(phone)}</a>`);
  if(email)links.push(`<a href="mailto:${e(email)}">${e(email)}</a>`);
  if(website)links.push(`<a href="${e(website)}" rel="noreferrer noopener" target="_blank">${t('Hotel website','Сайт гостиницы')} ${icon('up')}</a>`);
  return links.length?`<address class="pc-hotel-contacts">${links.join('')}</address>`:'';
}

export function bookingLink({h,t}){
  if(h.bookingMode!=='external')return '';
  return `<a class="text-link pc-booking-link" href="${e(h.bookingUrl)}" target="_blank" rel="noreferrer noopener">${t('Book on the hotel’s external site','Бронировать на внешнем сайте отеля')} ${icon('up')}</a>`;
}

export function context({h,slug,page,q,session,now}) {
  const lang=h.languages.includes(q.get('lang'))?q.get('lang'):h.locale;
  const design=designs.find(d=>d.collection===q.get('design'))?.collection??h.brand.design;
  const t=(en,ru)=>lang==='ru'?ru:en;
  const copy=v=>e(v[lang]);
  const path=base+'/'+slug;
  const money=n=>new Intl.NumberFormat(lang,{style:'currency',currency:h.currency,maximumFractionDigits:2}).format(n);
  const url=(part='',values={},hash='')=>{
    const params=new URLSearchParams({lang,design,...values});
    return path+(part?'/'+part:'')+'?'+e(params)+(hash?'#'+hash:'');
  };
  const photo=(key,alt='',cls='',eager=false,defer=false)=>{
    const name=Object.hasOwn(h.photos,key)?h.photos[key]:key;
    const src=path+'/media/';
    const dims=slug==='preview'?imageDimensions(name):null;
    const intrinsic=dims?' width="'+dims[0]+'" height="'+dims[1]+'"':'';
    return '<img class="'+cls+'" '+(defer&&!eager?'data-pf-src':'src')+'="'+src+name+'.webp"'+intrinsic+' alt="'+e(alt)+'" decoding="async" '+
      (eager?'loading="eager" fetchpriority="high"':'loading="lazy"')+'>';
  };
  const post=(op,cls='')=>'<form class="'+cls+'" method="post" action="'+url('action')+'">'+
    hidden('csrf',session.csrf)+hidden('op',op);
  const task=kind=>t(serviceNames[kind],{towels:'Свежие полотенца',cleaning:'Уборка',maintenance:'Техобслуживание'}[kind]);
  const status=key=>translate(lang,key);
  const logo=h.logoPhoto?photo(h.logoPhoto,h.logo,'logo-photo'):'<span class="monogram">'+e(h.logo)+'</span>';
  return {h,slug,page,q,session,now,lang,design,t,copy,path,money,url,photo,post,task,status,logo,
    publicDemo:slug==='preview',params:hidden('lang',lang)+hidden('design',design)};
}

export function documentPage({lang='en',title,body,cls='',css='',preload=false,renaissance=false}) {
  return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
    <meta name="robots" content="noindex,nofollow,noarchive"><meta name="theme-color" content="#101917">
    <title>${e(title)} · ATELVIAN — The Private Collection</title>
    <link rel="icon" href="${assets}/mark.svg" type="image/svg+xml">
    <link rel="preload" href="${assets}/cormorant-garamond-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
    ${lang==='ru'?'<link rel="preload" href="'+assets+'/cormorant-garamond-cyrillic-400-normal.woff2" as="font" type="font/woff2" crossorigin>':''}
    ${preload?'<link rel="preload" href="'+assets+'/cormorant-garamond-'+(lang==='ru'?'cyrillic':'latin')+'-400-italic.woff2" as="font" type="font/woff2" crossorigin>':''}
    <link rel="stylesheet" href="${assets}/collection.css?v=${assetVersion['collection.css']}">${css?'<link rel="stylesheet" href="'+css+'">':''}${renaissance?'<link rel="stylesheet" href="'+assets+'/renaissance.css?v='+assetVersion['renaissance.css']+'">':''}
    <script src="${assets}/collection.js?v=${assetVersion['collection.js']}" defer></script></head>
    <body class="${cls}">${body}</body></html>`;
}
export function gate(error=false) {
  return documentPage({title:'Private access',cls:'gate',body:`<main class="gate-inner">
    <a class="brand" href="${base}">${brand}</a>
    <p class="eyebrow">${icon('lock')} Private access</p><h1>Your <i>invitation</i></h1>
    <form method="post" data-unlock><label>Access key · Ключ приглашения
    <input name="key" required type="password" maxlength="64" autocomplete="off"></label>
    ${error?'<p role="alert">Invalid or expired key · Проверьте ключ и срок приглашения</p>':''}
    ${submit('Enter · Войти')}</form></main>`});
}
export function shell(c,body,chapters='') {
  const {t,lang,page,url,h,q,design,publicDemo,post}=c;
  const links=[['',t('Presentation','Презентация')],['website',t('Website','Сайт')],['guest',t('Guest','Гость')],
    ['owner',t('Owner','Владелец')],['growth',t('Growth','Рост')]];
  const nav=links.map(([id,label])=>`<a href="${url(id)}"${page===id?' aria-current="page"':''}>${label}</a>`).join('');
  const invite=action(url('invitation'),t('Invitation','Приглашение'),'up','invitation-link');
  const localeURL=l=>{
    const params=new URLSearchParams({lang:l,design});
    const keep=['room','view','stage','guests','arrival','departure','extra','shift','occupancy','adr','commission','otaShare'];
    for(const [key,value] of q) if(keep.includes(key)) params.append(key,value);
    return c.path+(page?'/'+page:'')+'?'+e(params);
  };
  const languages=h.languages.length<2?'':`<details class="language"><summary aria-label="${t('Language','Язык')}">
    ${icon('globe')}${lang.toUpperCase()}${icon('more')}</summary><div>${h.languages.map(l=>
      `<a hreflang="${l}" href="${localeURL(l)}">${l==='ru'?'Русский':'English'}</a>`).join('')}</div></details>`;
  const exit=publicDemo?'':post('exit')+'<button class="text-link">'+icon('lock')+t('End session','Завершить сеанс')+'</button></form>';
  const close=`<button data-close class="circle" aria-label="${t('Close','Закрыть')}">${icon('close')}</button>`;
  const header=`<a class="skip" href="#content">${t('Skip navigation','К содержанию')}</a>
    <header class="mast ${page?'inset':''}"><a class="brand" href="${url()}">${brand}</a>
    <nav>${nav}</nav><div class="tools">${languages}${invite}
    ${page?'':`<button data-show="chapters" class="imperial-chapter-shortcut" aria-label="${t('Chapters','Главы')}">${icon('grid')}</button>`}
    <button data-show="menu" class="menu-toggle" aria-label="${t('Menu','Меню')}">${icon('menu')}</button></div></header>
    <dialog id="menu" aria-label="${t('Menu','Меню')}">${close}<nav>${nav}${invite}${exit}</nav></dialog>`;
  const footer=page?`<footer class="colophon">${action(url(),t('Presentation','Презентация'),'left','text-link reverse')}
    <small>${publicDemo?t('Fictional hotel','Вымышленный отель'):t('Private concept','Закрытая концепция')} · Markarian Technologies</small>${exit}</footer>`:'';
  return documentPage({lang,title:h.name,cls:(page?'inside '+page+(page==='invitation'?' renaissance sg-invitation-body':''):'presentation renaissance')+' theme-'+design,
    css:url('brand.css'),preload:!page,renaissance:!page||page==='invitation',body:header+body+chapters+footer});
}
