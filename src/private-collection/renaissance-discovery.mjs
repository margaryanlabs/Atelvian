import {e,icon,action,pad} from './ui.mjs';

// A guided illustration, not an external search integration or a conversion forecast.
export function discoveryJourney(c,search) {
  const {h,t,copy,photo,url}=c;
  const labels=[t('Discovery','Поиск'),t('Hotel website','Сайт отеля'),t('Direct request','Прямая заявка')];
  const frames=[
    ['Google Search',t('A traveller searches for a hotel matching their needs.','Путешественник ищет отель под свои потребности.')],
    ['AI Overview',t('An illustrative AI summary points to a hotel source.','Пример AI-обзора указывает на источник гостиницы.')],
    ['ChatGPT',t('A sample conversation helps explore the stay.','Пример диалога помогает изучить варианты отдыха.')],
    ['Perplexity',t('An illustrative answer references the hotel website.','Пример ответа со ссылкой на сайт гостиницы.')],
    [t('Local discovery','Локальный поиск'),t('A fictional local profile introduces the property.','Вымышленный локальный профиль знакомит с отелем.')],
    [labels[1],t('The guest opens the hotel’s own digital experience.','Гость знакомится с собственным сайтом гостиницы.')],
    [labels[2],t('The guest reviews the room and can open a demo request.','Гость может открыть форму и проверить демозаявку.')]
  ];
  return `<div class="rn-discovery pf-discovery"><header class="rn-editorial-head"><div><span class="rn-kicker">04 / DISCOVERY UNIVERSE</span><h2>${t('From a question <i>to a stay.</i>','От вопроса <i>к путешествию.</i>')}</h2></div><p>${t('See how guests can find your hotel, explore a room and send a request directly to you.','Посмотрите, как гость находит ваш отель, выбирает номер и отправляет заявку напрямую.')}</p></header>
  <div class="pc-journey-host"><div class="rn-journey dx-journey" data-rn-journey>
    <nav class="rn-journey-steps dx-stages" aria-label="${t('Discovery journey','Путь гостя')}">${labels.map((label,i)=>`<button type="button" data-rn-step="${i}" aria-pressed="${i===0}" aria-controls="rn-discovery-stage-${i}"><span>${pad(i+1)}</span><strong>${label}</strong>${icon('arrow')}</button>`).join('')}</nav>
    <div class="pf-discovery-film" data-pf-film data-pf-autoplay="once">
      <div class="pf-film-controls">
        <button type="button" data-pf-play data-play-label="${t('Play','Запустить')}" data-pause-label="${t('Pause','Пауза')}" data-replay-label="${t('Replay','Повторить')}" aria-pressed="false">${t('Play','Запустить')}</button>
        <div class="pc-film-nav" role="group" aria-label="${t('Frame navigation','Навигация по кадрам')}">
          <button type="button" data-pf-prev aria-label="${t('Previous frame','Предыдущий кадр')}" disabled>${icon('left')}</button>
          <span data-pf-frame-number aria-label="${t('Frame','Кадр')}">1 / 7</span>
          <button type="button" data-pf-next aria-label="${t('Next frame','Следующий кадр')}">${icon('arrow')}</button>
        </div>
        <button type="button" data-pf-reset disabled aria-label="${t('Restart','Сначала')}" title="${t('Restart','Сначала')}"><span aria-hidden="true">↺</span><span class="dx-sr">${t('Restart','Сначала')}</span></button>
      </div>
      <div class="pc-film-summary dx-sr"><strong data-pf-film-name>${frames[0][0]}</strong><p class="pf-film-caption" data-pf-film-caption aria-live="polite">${frames[0][1]}</p></div>
      <button type="button" data-sg-search-expand aria-haspopup="dialog" aria-expanded="false" aria-label="${t('Expand','Развернуть')}"><span>${t('Expand','Развернуть')}</span><svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15"/></svg></button>
      <progress class="pc-film-progress" data-pf-film-progress max="7" value="1" aria-label="${t('Journey progress','Прогресс демонстрации')}"></progress>
      ${frames.map(([name,detail],i)=>`<span hidden data-pf-frame="${i}" data-frame-name="${e(name)}" data-frame-detail="${e(detail)}"></span>`).join('')}
    </div>
    <div class="rn-journey-canvas">
      <div class="rn-journey-panel sg-discovery-focus" id="rn-discovery-stage-0" data-rn-panel><div class="rn-discovery-search">${search}</div><aside class="rn-journey-side sg-discovery-source"><div class="rn-source-image">${photo('exterior',h.city)}</div><h3>${e(h.name)}</h3><p>${copy(h.location)}</p><button class="cta" type="button" data-rn-next="1">${t('View hotel site','Смотреть сайт отеля')}${icon('arrow')}</button></aside></div>
      <div class="rn-journey-panel" id="rn-discovery-stage-1" data-rn-panel hidden><div class="rn-journey-site"><div class="rn-journey-browser"><span aria-hidden="true">● ● ●</span><small>${e(h.name)} / ${t('Website concept','Концепция сайта')}</small></div><figure>${photo('hero')}<figcaption><small>${copy(h.location)}</small><h3>${copy(h.brand.headline)}</h3></figcaption></figure><p>${copy(h.brand.story)}</p></div><aside class="rn-journey-side"><span class="rn-kicker">02 / ${t('EXPLORE','ЗНАКОМСТВО')}</span><h3>${t('Your own digital address.','Ваш собственный сайт.')}</h3><p>${t('Let guests discover the property in its own visual language, with approved hotel facts and direct contact.','Гости знакомятся с гостиницей в её собственном визуальном стиле, с согласованной информацией и прямой связью.')}</p><button class="cta" type="button" data-rn-next="2">${t('Explore a stay','Перейти к заявке')}${icon('arrow')}</button>${action(url('website'),t('Open full website','Открыть сайт целиком'),'up','text-link')}</aside></div>
      <div class="rn-journey-panel" id="rn-discovery-stage-2" data-rn-panel hidden><div class="rn-journey-stay"><figure>${photo(h.rooms[0].photo,e(h.rooms[0].name))}</figure><div><span class="rn-kicker">${t('Sample stay','Пример проживания')}</span><h3>${e(h.rooms[0].name)}</h3><p>${copy(h.rooms[0].description)}</p><strong>${c.money(h.rooms[0].night)} <small>/ ${t('night','ночь')}</small></strong></div></div><aside class="rn-journey-side"><span class="rn-kicker">03 / ${t('REQUEST','ЗАЯВКА')}</span><h3>${t('Direct to the hotel.','Напрямую в отель.')}</h3><p>${t('Select real demo dates and review your request in the reservation interface. No payment or actual room inventory.','Выберите даты в демоинтерфейсе и проверьте заявку. Без оплаты и реальной доступности номеров.')}</p>${action(url('website',{},'reserve'),t('Start demo reservation','Начать демобронирование'))}</aside></div>
    </div><p class="rn-journey-notice dx-sr" role="status" data-rn-status>${labels[0]} · 1 / 3</p>
  </div><dialog class="sg-viewer-dialog sg-search-dialog" data-sg-search-dialog aria-label="${t('Expanded discovery studio','Расширенная студия поиска')}"><div class="sg-dialog-top"><strong>Discovery Studio</strong><button type="button" data-close>${t('Back to presentation','К презентации')} ×</button></div><div data-sg-search-slot></div></dialog></div><footer class="rn-editorial-foot"><small>${t('Illustrative results only. No affiliation, live rankings or AI citations.','Пример без реальной выдачи и цитирования ИИ. Сервисы не являются партнёрами.')}</small>${action(url('growth'),t('Explore search readiness','Проверить готовность к поиску'),'up','text-link')}</footer></div>`;
}
