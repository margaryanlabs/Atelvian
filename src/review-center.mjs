import {escapeHtml as e} from './render.mjs';
import {portico} from './editorial.mjs';
import {guestURL} from './factory-guest.mjs';
import {ownerURL} from './factory-owner.mjs';
import {growthURL} from './factory-growth-view.mjs';
import {revenueURL} from './factory-revenue.mjs';
import {staffURL} from './factory-staff.mjs';
const link=([title,url])=>'<a href="'+e(url)+'">'+e(title)+' <span>↗</span></a>';
const group=(title,links)=>'<section><h2>'+e(title)+'</h2><nav>'+links.map(link).join('')+'</nav></section>';
function project(p,csrf){
 const base='/studio/project/'+p.id,v=p.version;
 const owner=p.owner===true;
 return '<div class="portfolio-entry"><div class="k">GENESIS · '+(owner?'Владелец гостиницы':'Доступ к проекту')+'</div>'+group(p.name+' · V'+v,[['Редактор',base],['ARCHITECT',base+'/architect?version='+v],
  ['Сайт',base+'/website?page=home&version='+v],['Guest Intelligence · гид',guestURL(base,v,'en')],['Staff Workspace',staffURL(p.id,{version:v})],
  ['Growth Intelligence',growthURL(base,v)],['AURORA SEO',growthURL(base,v,'aurora')],
  ['HORIZON GEO',growthURL(base,v,'horizon')],...(owner?[['Owner Command',ownerURL(base,v)],['Revenue Intelligence',revenueURL(base,v)]]:[])])+
  (owner?'<form method="post" action="/review/link"><input type="hidden" name="id" value="'+p.id+'"><input type="hidden" name="version" value="'+v+'"><input type="hidden" name="csrf" value="'+csrf+'"><button>Создать ссылку на V'+v+' · 30 мин</button></form>':'')+'</div>';
}
function operations(p,role){
 const base='/team/'+p.id;
 const links=[['FLOW · задачи',base]];
 if(role!=='housekeeping'){
  if(p.desk)links.push(['Reception',base+'/rooms'],['Бронирования',base+'/reservations'],['Commerce',base+'/services']);
  if(role!=='reception')links.push(['Concierge',base+'/concierge']);
 }
 return group(p.name+' · операции',links);
}
export function reviewCenter({role,roles,csrf,projects,team}){
 const login='<form action="/account/login" method="post"><input type="hidden" name="csrf" value="'+csrf+'"><label>Роль<select name="email">'+roles.map(r=>'<option value="'+r+'@review.invalid"'+(r==='founder'?' selected':'')+'>'+({founder:'Основатель (Founder)',owner:'Владелец гостиницы (Owner)',manager:'Менеджер',reception:'Ресепшен',housekeeping:'Горничная',second:'Второй владелец'}[r]??r)+'</option>').join('')+'</select></label><label>Пароль роли<input type="password" required autocomplete="current-password" name="password"></label><button>Войти →</button></form>';
 return `<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
 <title>ATELVIAN · Review Center</title><link rel="stylesheet" href="/review/style.css">
 <header><a class="brand" href="/">${portico()} ATELVIAN</a><small>PRIVATE REVIEW</small></header><main class="${role?'desk':'entry'}">
 <div class="opening"><div>
 <div class="k">ATELVIAN</div><h1>Закрытая приёмка</h1>
 <p>Используйте вымышленные данные и адреса @example.org. Реальная отправка и оплата отключены.</p></div>
 <article>${role?'<strong>'+e(role)+'</strong> · '+link(['Выйти','/account/logout']):login}
 <p>${role?'Сессия до 15 минут. Открывайте кабинеты разных ролей в отдельных профилях браузера.':'Для создания сайтов и работы с CRM выберите «Основатель». Для операций гостиницы выберите «Владелец гостиницы». Используйте пароль выбранной роли.'}</p></article></div>
 ${role?group('Рабочая платформа',[
 ...(['founder','owner','second','manager'].includes(role)?[['GENESIS — создать гостиницу и сайт','/studio']]:[]),
 ...(role==='founder'?[['Founder Command','/studio/command'],['CRM & Sales','/studio/inbox']]:[]),
 ...team.length?[['Hotel Command · UNITY','/team']]:[],['Заявка на демонстрацию','/request-demo']]):''}
 ${projects.some(p=>p.version)?'<h2>Портфель гостиниц</h2><div class="portfolio">'+projects.filter(p=>p.version).map(p=>project(p,csrf)).join('')+'</div>':''}
 ${projects.some(p=>p.owner)?'<p>Сохраните правки в GENESIS и обновите эту страницу. Кнопка создаёт снимок текста и дизайна без частных медиа. Скопируйте адрес открывшейся страницы. Он доступен только за входным паролем до перезапуска или истечения срока. Не передавайте пароль гостиницам.</p>':''}
 ${team.map(p=>operations(p,role)).join('')}
 <details class="review-demo"><summary>Визуальные демонстрации (не рабочие кабинеты)</summary>
 ${group('Презентации · демо',[['ATELVIAN Flagship','/'],['Hotel Master Template · Final Signature','/private-collection/preview'],['ARCHITECT · концепт','/composer-demo'],['Ivory House','/demo/ivory-house'],['Metro Residence','/demo/metro-residence'],['Heritage Court','/demo/heritage-court'],['Owner Command','/workspace-demo'],['Staff Workspace','/staff-demo'],['Growth Intelligence','/growth-demo']])}
 ${group('Guest Intelligence · демо',[['Карта гостя · LIVE','/guest-demo'],['CARE · Housekeeping','/guest-demo?view=requests&service=cleaning&step=1'],['Concierge','/guest-demo?view=concierge'],['Commerce','/guest-demo?view=dining']])}
 </details>
 <details class="review-demo"><summary>Гостевой QR и инструкция по тестированию</summary>
 <article><img width="135" height="135" src="/review/qr.svg" alt="QR для доступа к проживанию">
 <h2>Guest PWA</h2><p>В Reception оформите заезд и получите одноразовый код. QR открывает карту на привязанном устройстве или форму для ввода кода. Нужен вход в staging.</p>
 ${link(['Ввести код','/account/guest'])} · ${link(['LIVE · CARE · PERSONAL · PULSE','/review/guest'])}</article>
 <h2>Как проверить создание сайта</h2>
 <p>Войдите как founder или owner, выберите GENESIS и создайте вымышленный отель. Сохраните текст в редакторе, вернитесь в Review Center и нажмите «Создать ссылку». Для работы со стойкой используйте Juniper Court. В новых проектах доступны редактор и предпросмотр, а стойка и каталог подключены только у трёх подготовленных отелей.</p>
 <p>Заполните заявку с адресом @example.org. В другом профиле браузера войдите как founder, откройте CRM и проверьте заявку. Для демонстрации владельцу по видеосвязи показывайте только вкладку с сайтом.</p>
 </details>
 <details class="review-demo"><summary>Ограничения тестового стенда</summary>
 <p>Частично доступны Guest Recovery, MERIDIAN и публикация. Версии сайтов хранятся в базе. Подготовленные медиа, локальные проверки и решения о публикации сбрасываются при перезапуске. Входы демонстрационные.</p>
 <p>PRIVILEGE, FLEX, DIRECTOR и внешний PROMPTENCE не подключены как отдельные сервисы. У AURORA и HORIZON доступны проверки контента без внешних данных о позициях и трафике.</p>
 </details>
 </main></html>`;
}
