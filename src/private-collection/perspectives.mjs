import {ownerOS} from './renaissance-owner.mjs';
import {guestOS} from './renaissance-guest.mjs';
import {e,action,hidden,submit,shell,icon} from './ui.mjs';
import {passport} from './hotels.mjs';
import {economics} from './scenario.mjs';
import {discovery,growthChecks} from './chapters.mjs';

function heading({photo,h},label,title,bg) {
  return `<section class="feature">${photo(bg,'','backdrop',true)}<div><span class="eyebrow ruled">${e(h.name)} · ${label}</span><h1>${title}</h1></div></section>`;
}
export function guest(c) { return guestOS(c); }

export function owner(c) { return ownerOS(c); }

export function growth(c) {
  const {h,lang,t,design,copy,session,url}=c;
  const {audit}=passport(h,lang,design);
  const {channels}=session.scenario.view();
  const names={direct_website:t('Website','Сайт'),direct_phone:t('Phone','Телефон'),ota:t('Agency','Агрегатор')};
  const issues={short_content:t('Add specific details','Добавьте подробности'),duplicate_title:t('Differentiate the title','Сделайте заголовок уникальным'),
    long_title:t('Shorten the title','Сократите заголовок'),unverified_content:t('Verify content','Проверьте факты')};
  return shell(c,`<main id="content">${heading(c,t('Discovery intelligence','Поисковая видимость'),t('Growth <i>Observatory.</i>','Обсерватория <i>роста.</i>'),'journey')}
    <div class="work"><section class="work-row"><div><span class="eyebrow">SEO · GEO</span>
      <h2>${t('A single source.','Единый источник.')}</h2><p>${t('Example evidence','Источник примера')} · ${copy(h.discovery.source)}</p>
      <details><summary>${t('Inspect hotel facts','Посмотреть данные отеля')}</summary>
        <p>${e(h.name)} · ${e(h.city)} · ${e(h.country)}</p><p>${copy(h.discovery.answer)}</p></details></div>${discovery(c)}</section>
    <section class="work-row"><div><span class="eyebrow">${t('Private · Indexing off','Индексация отключена')}</span>
      <h2>${t('Before launch.','До запуска.')}</h2>
      <p>${t('An audit of the draft content, with no live search or AI traffic data.','Проверка черновика без подключения поисковой аналитики и данных о трафике из ИИ.')}</p>
      ${audit.findings.map(f=>`<div class="row">${e(f.page)}<small>${issues[f.code]??e(f.code)}</small></div>`).join('')}
      <details><summary>${t('Review action plan','План действий')}</summary>
      <p>${t('Confirm address and phone with the hotel, approve multilingual content, then verify domain ownership and test the direct channel before publishing.',
        'Уточните адрес и телефон, согласуйте переводы, подтвердите домен и проверьте прямые заявки перед публикацией.')}</p></details></div>
      ${growthChecks(c)}</section>
    <section class="work-row"><div><span class="eyebrow">${t('Sample week','Пример недели')}</span>
      <h2>${t('Booking channels','Каналы продаж')}</h2></div><div>
      ${channels.channels.filter(r=>r.count).map(r=>`<div class="row">${names[r.channel]}<strong>${r.count} / ${channels.confirmedCount}</strong></div>`).join('')}
      ${action(url('owner',{view:'economics'},'model'),t('Model a change','Изменить модель'),'up','text-link')}</div></section></div></main>`);
}
