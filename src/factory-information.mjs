import {readFile} from 'node:fs/promises';
import {profilePhotos,slotPhoto} from './factory-profile-view.mjs';
import {e} from './factory-revenue-format.mjs';

export const informationCSS=await readFile(new URL('../public/factory-information.css',import.meta.url),'utf8');

export function approvedContacts(profile){
 if(profile?.state!=='active')return null;
 const result={};
 for(const k of ['phone','email']){
  const values=profile.contacts.filter(entry=>entry.key===k);
  if(values.length!==1||typeof values[0].value!=='string')return null;
  result[k]=values[0].value;
 }
 if(!/^\+?[0-9 ()-]+$/.test(result.phone)||!/^[0-9]{5,15}$/.test(result.phone.replace(/\D/g,''))||
  !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(result.email)||/[\p{Cc}\p{Cf}]/u.test(result.email))return null;
 return result;
}

export const informationPhotos=profile=>['hero','compact'].map(k=>slotPhoto(profile,k)).filter(Boolean);

// Deliberately exclude free-form draft sections, external URLs and service actions.
export function informationPage(hotel,draft,profile,back){
 const contacts=approvedContacts(profile);
 if(!contacts||!slotPhoto(profile,'hero')||profile.propertyId!==hotel.id||draft.propertyId!==hotel.id)
  throw Error('Incomplete information page');
 const {name,city,country,locale}=hotel.dna;
 const ru=locale==='ru';
 return `<!doctype html><html lang="${ru?'ru':'en'}"><head><meta charset="utf-8">
 <meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow">
 <meta name="format-detection" content="telephone=no,email=no,address=no">
 <title>${e(name)} · ${e(city)}</title><link rel="stylesheet" href="/studio/website.css">
 <link rel="stylesheet" href="/studio/information.css"></head>
 <body class="information ${e(draft.collection)}">
 <aside class="review"><a href="${e(back)}">← ${ru?'Публикация':'Publishing'}</a>
 <span>${ru?'Приватный просмотр':'Private review'} · V${draft.version}</span></aside>
 <main><section><p>${e(city)} · ${e(country)}</p><h1>${e(name)}</h1>
 <h2>${ru?'Контакты отеля':'Hotel contacts'}</h2>
 <dl><div><dt>${ru?'Телефон':'Telephone'}</dt><dd dir="ltr">${e(contacts.phone)}</dd></div>
 <div><dt>${ru?'Электронная почта':'Email'}</dt><dd dir="ltr">${e(contacts.email)}</dd></div></dl>
 </section>${profilePhotos(profile,{slug:'home'})}</main></body></html>`;
}
