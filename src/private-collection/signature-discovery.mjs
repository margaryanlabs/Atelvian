import {editionURL} from './editions.mjs';
import {providerIconURL} from './provider-icons.mjs';
import {e,icon} from './ui.mjs';

export function searchStudio(c){
 const {h,t,copy,url,photo}=c,d=h.discovery;
 const symbols=['search','spark','chat','globe','pin'];
 const channels=['google','overview','chatgpt','perplexity','local'];
 // Reviewed artwork still takes precedence; site favicons identify external services.
 const channelMark=i=>{
  const key=channels[i],approved=editionURL('mark-'+key+'.webp'),siteIcon=providerIconURL(key),src=approved||siteIcon;
  return `<span class="sg-channel-mark" data-provider-mark="${key}" data-mark-state="${approved?'approved':siteIcon?'site-icon':'fallback'}" aria-hidden="true">${src?`<img width="32" height="32" src="${src}" alt="">`:icon(symbols[i])}</span>`;
 };
 const modes=['Google Search','AI Overview','ChatGPT','Perplexity',t('Local','Карты')];
 const note=t('Simulation · Not live search','Симуляция · Не реальная выдача');
 // Only the real, public search service receives the example query when a visitor chooses the link.
 const queryText=typeof d.query==='string'?d.query:String(d.query[c.lang]??d.query.en??'');
 const google='https://www.google.com/search?q='+encodeURIComponent(queryText);
 const maps='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(t('Hotels in ','Отели в ')+h.city);
 const liveLinks=[
  [google,t('Search on Google','Искать в Google')],
  [google,t('Open Google Search','Открыть Google Search')],
  ['https://chatgpt.com/',t('Open ChatGPT','Открыть ChatGPT')],
  ['https://www.perplexity.ai/',t('Open Perplexity','Открыть Perplexity')],
  [maps,t('Explore on Google Maps','Открыть Google Maps')]
 ];
 const room=h.rooms[0];
 const website=(anchor='')=>url('website',{},anchor);
 const prompt=copy(d.query);
 const roomLine=e(room.name)+' · '+c.money(room.night)+' '+t('per night','за ночь');
 const openLive=i=>`<a class="dx-external" href="${e(liveLinks[i][0])}" target="_blank" rel="noopener noreferrer" data-pc-live-provider="${channels[i]}">${liveLinks[i][1]}${icon('up')}</a>`;
 const query=()=>`<div class="dx-query">${icon('search')}<span data-sg-query>${prompt}</span></div>`;
 const site=(label,anchor='')=>`<a class="dx-link" href="${website(anchor)}" data-sg-source>${label}${icon('up')}</a>`;
 const card=(key,title,desc,anchor)=>`<a class="dx-card" href="${website(anchor)}" data-sg-source>${photo(key)}<span><strong>${title}</strong><small>${desc}</small></span>${icon('up')}</a>`;
 const web=`${query()}<div data-sg-result class="dx-web">
  <div class="dx-web-copy">
   <div class="dx-domain">${icon('globe')}<span>${e(h.name)}<small>${copy(h.location)} · ${t('Hotel website','Сайт отеля')}</small></span></div>
   <a class="dx-title" href="${website()}" data-sg-source>${copy(d.title)}</a>
   <p>${copy(d.description)}</p>
   <nav class="dx-sitelinks" aria-label="${t('Hotel pages','Разделы сайта')}">${site(t('Rooms','Номера'),'rooms')}${site(t('Location','Расположение'),'location')}${site(t('Direct request','Заявка'),'reserve')}</nav>
  </div>${photo('hero',h.name,'dx-web-photo')}
 </div>`;
 const overview=`${query()}<div data-sg-result class="dx-overview">
  <div class="dx-overview-summary"><div class="dx-byline">${icon('spark')}${t('At a glance','Коротко об отеле')}</div>
  <p>${copy(d.answer)}</p>
  <details><summary>${t('More about the hotel','Подробнее об отеле')}</summary><p>${copy(h.brand.story)}</p></details></div>
  <div class="dx-references">${card('exterior',e(h.name),copy(h.location),'location')}${card(room.photo,e(room.name),c.money(room.night)+' '+t('per night','за ночь'),'rooms')}</div>
 </div>`;
 const conversation=`<div class="dx-conversation"><p class="dx-question" data-sg-query>${prompt}</p>
  <div data-sg-result class="dx-reply">
   <p>${copy(d.answer)}</p>
   ${card('exterior',e(h.name),copy(h.location),'')}
   <details class="dx-follow"><summary>${t('Which room could I choose?','Какой номер можно выбрать?')}${icon('down')}</summary>
    <div class="dx-room-reply"><strong>${roomLine}</strong><p>${copy(room.description)}</p>${site(t('Explore rooms','Смотреть номера'),'rooms')}</div>
   </details>
  </div></div>`;
 const refs=[
   [t('Hotel guide','Об отеле'),copy(d.source),copy(h.brand.story),''],
   [t('Rooms & rates','Номера и цены'),roomLine,copy(room.description),'rooms']
 ];
 const citation=(i)=>`<button type="button" data-dx-cite="${i}" aria-label="${t('Show source','Показать источник')} ${i+1}" aria-controls="dx-reference-${i}" aria-expanded="false">${i+1}</button>`;
 const research=`<h3 class="dx-research-title" data-sg-query>${prompt}</h3>
  <div data-sg-result class="dx-research">
   <div class="dx-findings"><p>${copy(d.answer)} ${citation(0)}</p><p>${roomLine} ${citation(1)}</p></div>
   <div class="dx-notes"><strong>${t('Example sources','Источники примера')}</strong>
    ${refs.map(([title,label,detail,anchor],i)=>`<details id="dx-reference-${i}"><summary><span>${i+1}</span>${title}${icon('down')}</summary><div><p>${detail}</p>${site(label,anchor)}</div></details>`).join('')}
   </div>
  </div>`;
 // Schematic only. No inferred coordinates, street names, distances or ratings.
 const gallery=[['exterior',e(h.name)],['hero',copy(h.location)],[room.photo,e(room.name)]];
 const local=`<div class="dx-local" data-sg-result>
  <div class="dx-gallery" role="group" aria-label="${t('Hotel photos','Фотографии отеля')}">
   ${gallery.map(([key,label],i)=>`<figure id="dx-photo-${i}" data-dx-shot="${i}"${i?' hidden':''}>${photo(key)}<figcaption>${label}</figcaption></figure>`).join('')}
   <span class="dx-position" data-dx-position aria-hidden="true">1 / ${gallery.length}</span>
   <div class="dx-gallery-nav">${gallery.map(([,label],i)=>`<button type="button" data-dx-slide="${i}" aria-controls="dx-photo-${i}" aria-pressed="${i===0}" aria-label="${t('Show photo','Показать фото')} ${i+1} · ${label}"></button>`).join('')}</div>
  </div>
  <div class="dx-place"><div class="dx-map">
   <svg viewBox="0 0 360 100" preserveAspectRatio="none" aria-hidden="true"><path fill="#c7daca" d="M0 0H360V100H0Z"/><path fill="#a1c5cf" d="M0 0H137Q88 32 136 51T198 100H0Z"/><path fill="#e9e4ce" d="M153 0H330L227 100H209Q193 74 145 51T153 0Z"/><g stroke="#fffdf5" fill="none" stroke-width="4"><path d="M166 -5Q107 32 188 55T254 110M148 27L367 57M268 -10L191 105M219 -10L304 105M340 0L290 111M200 78L368 87"/></g></svg>
   ${icon('pin')}<small>${t('Illustrative map','Условная схема')}</small></div>
   <div><h3>${e(h.name)}</h3><p>${copy(h.location)}</p></div>
   <p class="dx-place-info">${copy(d.description)}</p>
   ${site(t('Hotel location','Расположение отеля'),'location')}
  </div></div>`;
 const views=[web,overview,conversation,research,local];
 return `<div class="sg-search-host" data-sg-search-host><div class="imperial-search sg-search-studio" data-sg-search>
  <div class="tab-bar sg-search-tabs" role="group" aria-label="${t('Search perspectives','Способы поиска')}">${modes.map((name,i)=>`<button type="button" aria-pressed="${i===0}" aria-controls="dx-view-${i}">${channelMark(i)}<span class="sg-channel-label">${name}</span></button>`).join('')}</div>
  <div class="dx-stack">${views.map((body,i)=>`<article id="dx-view-${i}" aria-label="${modes[i]}" class="sg-provider sg-provider-${i}"${i?' hidden':''}>
    <div class="dx-content">${body}</div><div class="dx-foot"><small>${note}</small>${openLive(i)}</div></article>`).join('')}</div>
 </div></div>`;
}
