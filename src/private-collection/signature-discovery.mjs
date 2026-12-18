import {editionURL} from './editions.mjs';
import {providerIconURL} from './provider-icons.mjs';
import {e,icon,action} from './ui.mjs';

export function searchStudio(c){
 const {h,t,copy,url,photo}=c,d=h.discovery;
 const symbols=['search','spark','chat','globe','pin'];
 const channels=['google','overview','chatgpt','perplexity','local'];
 // Reviewed artwork still takes precedence; site favicons identify external services.
 const channelMark=i=>{
  const key=channels[i],approved=editionURL('mark-'+key+'.webp'),siteIcon=providerIconURL(key),src=approved||siteIcon;
  return `<span class="sg-channel-mark" data-provider-mark="${key}" data-mark-state="${approved?'approved':siteIcon?'site-icon':'fallback'}" aria-hidden="true">${src?`<img width="32" height="32" src="${src}" alt="">`:icon(symbols[i])}</span>`;
 };
 const modes=['Google Search','AI Overview','ChatGPT','Perplexity',t('Local','Локальный')];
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
 const openLive=i=>`<div class="pc-live-provider"><span>${i===1?t('AI Overview availability varies','Доступность AI Overview может различаться'):t('Visit the real service','Перейти к реальному сервису')}</span><a href="${e(liveLinks[i][0])}" target="_blank" rel="noopener noreferrer" data-pc-live-provider="${channels[i]}">${liveLinks[i][1]}${icon('up')}</a></div>`;
 const query=()=>`<div class="sg-search-query">${icon('search')}<span data-sg-query data-query="${copy(d.query)}">${copy(d.query)}</span></div>`;
 const source=(label)=>`<a class="sg-search-source" href="${url('website')}" data-sg-source>${icon('globe')}<span><strong>${label}</strong><small>${copy(d.source)}</small></span>${icon('up')}</a>`;
 const header=(name)=>`<header class="sg-provider-header"><strong>${name}</strong></header>`;
 const result=(body)=>`<div class="sg-search-result" data-sg-result>${body}</div>`;
 const panels=[
 header(e(h.city))+query()+result(`<div class="sg-google-result"><div><div class="pc-hotel-result-source"><span class="pc-hotel-source-icon" aria-hidden="true">${icon('globe')}</span><div><strong>${e(h.name)}</strong><small>${t('Hotel website · Example result','Сайт отеля · Пример результата')}</small></div></div><a class="sg-result-title" href="${url('website')}" data-sg-source>${copy(d.title)}</a><p>${copy(d.description)}</p><nav class="sg-result-links"><a href="${url('website',{},'rooms')}">${t('Rooms','Номера')}</a><a href="${url('website',{},'location')}">${t('Location','Расположение')}</a><a href="${url('website',{},'reserve')}">${t('Direct request','Прямая заявка')}</a></nav></div>${photo('hero',h.name)}</div>`),
 header('AI Overview')+query()+result(`<div class="sg-ai-answer"><span class="sg-ai-label">${t('Illustrative synthesis','Пример краткого обзора')}</span><p>${copy(d.answer)}</p>${source(t('Illustrative source','Иллюстративный источник'))}</div>`),
 header('ChatGPT')+query()+result(`<div class="sg-chat-answer"><span class="sg-ai-label">${t('Example assistant response','Пример ответа ассистента')}</span><p>${copy(d.answer)}</p>${source(t('Hotel website concept','Концепция сайта отеля'))}</div>`),
 header('Perplexity')+query()+result(`<div class="sg-perplexity-answer"><span class="sg-ai-label">${t('Illustrative answer','Пример ответа')}</span><div class="sg-perplexity-sources"><small>${t('Sources','Источники')}</small>${source(t('Hotel guide','Справочник отеля'))}</div><h3>${t('Answer','Ответ')}</h3><p>${copy(d.answer)}</p></div>`),
 header(t('Local Discovery','Локальный поиск'))+query()+result(`<div class="sg-local-result"><figure>${photo('exterior',h.name)}</figure><div><span class="sg-ai-label">${t('Illustrative local profile','Иллюстративный локальный профиль')}</span><h3>${e(h.name)}</h3><p>${copy(h.location)}</p><small>${t('No verified map listing, rating or address claim.','Без подтверждённой карточки на карте, рейтинга или адреса.')}</small>${source(t('Explore hotel website','Открыть сайт отеля'))}</div></div>`)
 ];
 return `<div class="sg-search-host" data-sg-search-host><div class="imperial-search sg-search-studio" data-sg-search><div class="sg-search-toolbar"><strong>ATELVIAN</strong><span>${note}</span></div><div class="tab-bar sg-search-tabs" role="group" aria-label="${t('Search perspectives','Способы поиска')}">${modes.map((name,i)=>`<button type="button" aria-pressed="${i===0}">${channelMark(i)}<span class="sg-channel-label">${name}</span></button>`).join('')}</div>${panels.map((body,i)=>`<article class="sg-provider sg-provider-${i}"${i?' hidden':''}>${body}${openLive(i)}</article>`).join('')}<div class="sg-search-actions">${action(url('website'),t('Open working site','Открыть сайт'),'up','text-link')}</div><p class="sg-search-notice">${t('Illustrative interfaces. Service icons identify external websites. No affiliation, rankings or AI citation claims.','Иллюстрации интерфейсов. Значки обозначают внешние сервисы. Без связи с ними, заявлений о позициях или цитировании ИИ.')}</p></div></div>`;
}
