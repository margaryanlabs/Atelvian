import {escapeHtml as e} from './render.mjs';
import {ownerURL} from './factory-owner.mjs';
import {growthURL} from './factory-growth-view.mjs';
import {revenueURL} from './factory-revenue.mjs';
import {staffURL} from './factory-staff.mjs';
const link=([title,url])=>'<a href="'+e(url)+'">'+e(title)+' <span>↗</span></a>';
const group=(title,links)=>'<section><h2>'+e(title)+'</h2><nav>'+links.map(link).join('')+'</nav></section>';
function project(p,csrf,role){
 const base='/studio/project/'+p.id,v=p.version;
 const owner=role==='owner'||role==='second';
 return group(p.name+' · V'+v,[['Редактор',base],['ARCHITECT',base+'/architect?version='+v],
  ['Сайт',base+'/website?page=home&version='+v],['Staff Workspace',staffURL(p.id,{version:v})],
  ['Growth Intelligence',growthURL(base,v)],['AURORA SEO',growthURL(base,v,'aurora')],
  ['HORIZON GEO',growthURL(base,v,'horizon')],...(owner?[['Owner Command',ownerURL(base,v)],['Revenue Intelligence',revenueURL(base,v)]]:[])])+
  (owner?'<form method="post" action="/review/link"><input type="hidden" name="id" value="'+p.id+'"><input type="hidden" name="version" value="'+v+'"><input type="hidden" name="csrf" value="'+csrf+'"><button>Создать ссылку на V'+v+' · 30 мин</button></form>':'');
}
export function reviewCenter({role,roles,csrf,projects,team}){
 const login='<form action="/account/login" method="post"><input type="hidden" name="csrf" value="'+csrf+'"><label>Роль<select name="email">'+roles.map(r=>'<option value="'+r+'@review.invalid">'+r+'</option>').join('')+'</select></label><label>Пароль роли<input type="password" required autocomplete="current-password" name="password"></label><button>Войти →</button></form>';
 return `<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
 <title>ATELVIAN · Review Center</title><link rel="stylesheet" href="/review/style.css">
 <header>ATELVIAN <small>PRIVATE REVIEW</small></header><main>
 <p class="k">PROJECT SOVEREIGN &nbsp; / &nbsp; 01</p><h1>Review Center</h1>
 <p>Закрытая приёмка. Используйте вымышленные данные и адреса @example.org. Реальная отправка и оплата отключены.</p>
 <article>${role?'<strong>'+e(role)+'</strong> · '+link(['Выйти','/account/logout']):login}
 <p>${role?'Сессия до 15 минут. Открывайте кабинеты разных ролей в отдельных профилях браузера.':'Начните с owner. Пароль хранится в Render → Environment → REVIEW_OWNER. Для другой роли выберите одноимённую переменную. Второй владелец — second.'}</p></article>
 ${role?group('Рабочие разделы · PostgreSQL',[
 ...(['owner','second','manager'].includes(role)?[['GENESIS · создать сайт','/studio']]:[]),
 ...(role==='founder'?[['Founder Command','/studio/command'],['CRM & Sales','/studio/inbox']]:[]),
 ...team.length?[['Hotel Command · UNITY','/team']]:[],['Заявка на демонстрацию','/request-demo']]):''}
 ${projects.filter(p=>p.version).map(p=>project(p,csrf,role)).join('')}
 ${projects.length?'<p>Сохраните правки в GENESIS и обновите эту страницу. Кнопка создаёт снимок текста и дизайна без частных медиа. Скопируйте адрес открывшейся страницы. Он доступен только за входным паролем до перезапуска или истечения срока. Не передавайте пароль гостиницам.</p>':''}
 ${team.map(p=>group(p.name+' · операции',[[ 'FLOW · задачи','/team/'+p.id],...role==='housekeeping'?[]:[['Reception','/team/'+p.id+'/rooms'],['Commerce','/team/'+p.id+'/services'],['Concierge','/team/'+p.id+'/concierge']]])).join('')}
 ${group('Презентации · демо',[['ATELVIAN Flagship','/'],['Hotel Master Template · W15','/private-collection/preview'],['ARCHITECT · концепт','/composer-demo'],['Ivory House','/demo/ivory-house'],['Metro Residence','/demo/metro-residence'],['Heritage Court','/demo/heritage-court'],['Owner Command','/workspace-demo'],['Staff Workspace','/staff-demo'],['Growth Intelligence','/growth-demo']])}
 ${group('Guest Intelligence · демо',[['Карта гостя · LIVE','/guest-demo'],['CARE · Housekeeping','/guest-demo?view=requests&service=cleaning&step=1'],['Concierge','/guest-demo?view=concierge'],['Commerce','/guest-demo?view=dining']])}
 <article><img width="135" height="135" src="/review/qr.svg" alt="QR для возврата в проживание">
 <h2>Guest PWA</h2><p>В Reception оформите заезд и получите одноразовый код. QR открывает /stay на уже привязанном устройстве. Нужен вход в staging.</p>
 ${link(['Ввести код','/account/guest'])} · ${link(['LIVE · CARE · PERSONAL · PULSE','/stay'])}</article>
 <h2>Границы приёмки</h2>
 <p>Частично доступны Guest Recovery, MERIDIAN и публикация. Версии сайтов хранятся в базе. Подготовленные медиа, локальные проверки и решения о публикации сбрасываются при перезапуске. Входы демонстрационные.</p>
 <p>PRIVILEGE, FLEX, DIRECTOR и внешний PROMPTENCE не подключены как отдельные сервисы. У AURORA и HORIZON доступны проверки контента без внешних данных о позициях и трафике.</p>
 </main></html>`;
}
