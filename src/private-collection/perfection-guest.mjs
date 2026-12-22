import {e,icon,action,pad} from './ui.mjs';

export const guestSpaces=Object.freeze([
 ['home','Home','Главная','home','Your digital hotel','Ваш цифровой отель'],
 ['stay','My stay','Проживание','bed','Your room and stay details','Номер и сведения о проживании'],
 ['concierge','Concierge','Консьерж','spark','Ask the local hotel guide','Вопросы справочнику отеля'],
 ['dining','Dining','Ресторан','cup','Breakfast information','Информация о завтраке'],
 ['experiences','Experiences','Впечатления','globe','Explore the hotel offers','Предложения отеля'],
 ['services','Services','Услуги','bell','Request a hotel service','Запросить услугу'],
 ['requests','My requests','Мои запросы','check','Track service progress','Следить за выполнением'],
 ['guide','Hotel guide','Справочник','pin','Approved hotel information','Согласованная информация'],
 ['notifications','Updates','События','clock','Recorded request changes','Зафиксированные изменения'],
 ['feedback','Feedback','Отзывы','chat','Feedback availability','Возможность оставить отзыв']
].map(Object.freeze));

export function guestRequestOverview(records,requested){
 const filter=['all','open','completed','cancelled'].includes(requested)?requested:'all';
 const open=r=>['requested','assigned','accepted','in_progress'].includes(r.status);
 const entries=records.map((record,index)=>({record,index})).sort((a,b)=>(Number.isFinite(b.record.updatedAt)?b.record.updatedAt:0)-(Number.isFinite(a.record.updatedAt)?a.record.updatedAt:0)||b.index-a.index);
 const counts={all:records.length,open:records.filter(open).length,completed:records.filter(r=>r.status==='completed').length,cancelled:records.filter(r=>r.status==='cancelled').length};
 return {filter,counts,entries:entries.filter(({record:r})=>filter==='all'||(filter==='open'?open(r):r.status===filter))};
}
export function guestRequestHint(c,record){
 const {t}=c;
 const hints={
  requested:t('Waiting for reception to assign the request.','Ожидается назначение заявки ресепшеном.'),
  assigned:t('Assigned to the service team; awaiting acceptance.','Передано службе; ожидается принятие.'),
  accepted:t('The team accepted the request; work has not started.','Служба приняла заявку; работа ещё не началась.'),
  in_progress:t('The service is in progress.','Услуга выполняется.'),
  completed:t('The service is marked complete.','Услуга отмечена выполненной.'),
  cancelled:t('This request is cancelled.','Запрос отменён.')
 };
 return Object.hasOwn(hints,record.status)?hints[record.status]:t('Review the recorded status.','Проверьте зафиксированный статус.');
}

export function guestDirectory(c,link){
 const {t}=c;
 return `<section id="guest-directory" class="pf-guest-directory"><div class="rn-guest-section-title"><h2>${t('Discover your hotel','Ваш отель')}</h2><small>${t('Your digital companion','Ваш цифровой помощник')}</small></div><div class="pf-guest-grid">${guestSpaces.slice(1).map(([id,a,b,g,p,r])=>`<a href="${link(id)}">${icon(g)}<strong>${t(a,b)}</strong><small>${t(p,r)}</small></a>`).join('')}</div></section>`;
}

export function guestExtraSpaces(c,{view,link,guest,panel,requests}){
 const {h,t,copy,photo,url,status,task,lang}=c;
 const heading=(key,title,description)=>`<div class="rn-guest-welcome"><span class="rn-guest-kicker">ATELVIAN / ${key}</span><h1>${title}</h1><p>${description}</p></div>`;
 const dining=view==='dining'?panel('dining',heading('DINING',t('A taste of your stay.','Вкус вашего отдыха.'),t('Breakfast information from the hotel profile.','Информация о завтраке из профиля отеля.'))+`<article class="pf-guest-editorial">${photo(h.photos.breakfast?'breakfast':h.rooms[0].photo)}<div><span class="rn-guest-kicker">${t('Hotel guide','Справочник')}</span><h2>${t('Breakfast','Завтрак')}</h2><p>${copy(h.facts.breakfast)}</p>${action(link('concierge'),t('Ask the concierge','Спросить консьержа'),'arrow')}</div></article><p class="pf-guest-disclaimer">${t('No restaurant menu, table availability or food ordering is connected.','Меню ресторана, наличие столиков и заказ еды не подключены.')}</p>`):'';
 const experiences=view==='experiences'?panel('experiences',heading('EXPERIENCES',t('Make it memorable.','Особенные впечатления.'),t('Explore offers from the hotel profile.','Изучите предложения из профиля отеля.'))+`<div class="pf-guest-experience-grid">${h.services.map(s=>`<article class="pf-guest-editorial">${photo(s.photo,copy(s.name))}<div><h2>${copy(s.name)}</h2><p>${copy(s.detail)}</p><strong>${c.money(s.price)}</strong><small>${t('Illustrative offer · not booked','Пример предложения · не забронировано')}</small></div></article>`).join('')||`<p>${t('No experiences listed.','Предложения пока не указаны.')}</p>`}</div>${action(url('website',{},'experiences'),t('View hotel offers','Открыть предложения отеля'),'up','text-link')}`):'';
 const guide=view==='guide'?panel('guide',heading('HOTEL GUIDE',t('Know your hotel.','Знакомство с отелем.'),copy(h.location))+`<section class="rn-stay-guide">${[['breakfast','Breakfast','Завтрак','cup'],['checkout','Check-out','Выезд','clock'],['wifi_help','Wi-Fi','Wi-Fi','wifi']].map(([key,a,b,g])=>`<article>${icon(g)}<div><h2>${t(a,b)}</h2><p>${copy(h.facts[key])}</p></div></article>`).join('')}</section>${action(link('concierge'),t('Ask a question','Задать вопрос'),'arrow')}`):'';
 const requestPage=view==='requests'?panel('requests',heading('MY REQUESTS',t('Every detail, in view.','Каждая деталь под контролем.'),t('Track actual requests in this demo session.','Следите за запросами текущей демосессии.'))+(requests||action(link('services','requests'),t('View requests','Смотреть запросы'),'arrow'))):'';
 const updates=view==='notifications'?panel('notifications',heading('UPDATES',t('Your service updates.','Ваши события.'),t('Latest recorded status for each request. No push notifications.','Последние зафиксированные статусы запросов. Без push-уведомлений.'))+`<section class="pf-guest-updates">${guest.requests.length?guestRequestOverview(guest.requests,'all').entries.map(({record:r,index})=>`<article>${icon('clock')}<div><strong>${task(r.kind)}</strong><p>${status(r.status)}</p><small>${Number.isFinite(r.updatedAt)?e(new Intl.DateTimeFormat(lang,{dateStyle:'medium',timeStyle:'short',timeZone:h.timezone}).format(r.updatedAt)):t('Recorded in this session','Записано в этой сессии')}</small></div>${action(link('requests','guest-request-'+index),t('Details','Детали'),'arrow','text-link')}</article>`).join(''):`<p>${t('No recorded updates yet.','Пока нет событий.')}</p>`}</section>${action(link('notifications'),t('Refresh updates','Обновить события'),'arrow','text-link')}`):'';
 const feedback=view==='feedback'?panel('feedback',heading('FEEDBACK',t('Your experience matters.','Ваше мнение важно.'),t('Feedback submission is not connected in this demo.','Отправка отзывов в этом демо не подключена.'))+`<section class="pf-feedback-note">${icon('chat')}<h2>${t('Share feedback with the hotel directly.','Оставьте отзыв непосредственно гостинице.')}</h2><p>${t('This preview does not collect or transmit ratings or messages.','Демо не собирает и не отправляет оценки или сообщения.')}</p>${action(link('guide'),t('Hotel guide','Справочник отеля'),'arrow','text-link')}</section>`):'';
 return dining+experiences+guide+requestPage+updates+feedback;
}
