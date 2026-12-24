import {randomUUID} from 'node:crypto';
import {e,form,isId,link,page,ref,version} from './unity-html.mjs';
import {ownerMoney} from './owner-command.mjs';
import {bootstrap} from './stay-pwa.mjs';

const categories={dining:'Dining',transfer:'Transfer',wellness:'Wellness',late_checkout:'Late checkout',other:'Other'};
const labels={requested:'Awaiting hotel confirmation',accepted:'Accepted',declined:'Declined',fulfilled:'Fulfilled',cancelled:'Cancelled'};
const decisions={requested:{accepted:'Accept order',declined:'Decline order'},accepted:{fulfilled:'Mark fulfilled',cancelled:'Cancel order'}};
const confirm=text=>'<label class="stay-confirm"><input type="checkbox" required name="confirm" value="yes">'+e(text)+'</label>';
const ordersPath='/stay?view=services';
const exact=(f,fields)=>Object.keys(f).length===fields.length+2&&['csrf','action',...fields].every(k=>Object.hasOwn(f,k));
const reject=()=>{throw Error('Check service form')};

function priceUnits(value){
 if(typeof value!=='string'||!/^(0|[1-9]\d{0,6})(\.\d{1,2})?$/.test(value))reject();
 const [major,minor='']=value.split('.');
 const price=Number(major)*100+Number(minor.padEnd(2,'0'));
 if(price>100000000)reject();
 return price;
}

export function serviceAction(f,guest){
 if(f.confirm!=='yes')reject();
 if(guest){
  if(f.action==='withdrawOrder'&&exact(f,['orderId','version','confirm'])&&isId(f.orderId))
   return {action:'guest.withdraw_order',input:{orderId:f.orderId,version:version(f.version),confirm:true}};
  if(f.action!=='order'||!exact(f,['serviceId','version','quantity','requestKey','confirm'])||
     !isId(f.serviceId)||!isId(f.requestKey)||!/^([1-9]|10)$/.test(f.quantity))reject();
  return {action:'guest.order',input:{serviceId:f.serviceId,quantity:Number(f.quantity),requestKey:f.requestKey,version:version(f.version)}};
 }
 if(f.action==='create'&&exact(f,['name','category','price','confirm'])&&Object.hasOwn(categories,f.category)&&
    f.name.trim()&&f.name.length<=100)
  return {action:'commerce.service',input:{name:f.name.trim(),category:f.category,unitPrice:priceUnits(f.price)}};
 if(f.action==='price'&&exact(f,['serviceId','version','price','confirm'])&&isId(f.serviceId))
  return {action:'commerce.price',input:{serviceId:f.serviceId,version:version(f.version),unitPrice:priceUnits(f.price),confirm:true}};
 if(f.action==='visibility'&&exact(f,['serviceId','version','active','confirm'])&&isId(f.serviceId)&&['yes','no'].includes(f.active))
  return {action:'commerce.active',input:{serviceId:f.serviceId,version:version(f.version),active:f.active==='yes'}};
 if(f.action==='decide'&&exact(f,['orderId','version','status','confirm'])&&isId(f.orderId)&&
    Object.values(decisions).some(group=>Object.hasOwn(group,f.status)))
  return {action:'commerce.transition',input:{orderId:f.orderId,version:version(f.version),status:f.status}};
 reject();
}

export function orderNotices(updates,csrf){
 const rows=updates?.rows??null;
 if(rows===null)return '<p>Order updates unavailable. '+link(ordersPath+'#orders','Check my orders')+'</p>';
 return rows.map(q=>`<article class="unity-line"><p class="ga-kicker">Order ${ref(q.id)}</p>
  <h3>${e(q.name)}</h3><p>${e(labels[q.status])}</p>
  ${link(historyURL('updates'),'Review unread orders')}
  ${markRead(q,csrf)}</article>`).join('')+
  (updates.total>rows.length?link(historyURL('updates'),'All unread orders · '+updates.total):'');
}

function receipt(q){
 return `<p class="ga-kicker">Order ${ref(q.id)} · ${e(labels[q.status])}</p>
 <h3>${e(q.service_name)}</h3><p>${q.quantity} × ${ownerMoney(q.unit_price,q.currency)} · <strong>${ownerMoney(q.quantity*q.unit_price,q.currency)}</strong></p>`;
}

const guestBuckets={all:'All',open:'Open',updates:'Unread',resolved:'Resolved'};
export function historySelection(params){
 const bucket=params.get('orders')??'all',n=params.get('page')??'1';
 if([...params.keys()].some(k=>!['view','orders','page'].includes(k)||params.getAll(k).length!==1)||
    !Object.hasOwn(guestBuckets,bucket)||!/^[1-9]\d{0,7}$/.test(n))return null;
 return {bucket,page:Number(n)};
}
export function historyURL(bucket,n=1){
 return ordersPath+(bucket==='all'?'':'&orders='+bucket)+(n===1?'':'&page='+n)+'#orders';
}
function markRead(q,csrf,position={}){
 return form('/stay',csrf,'readOrder',{orderId:q.id,version:q.version,...position},'Mark order as read');
}

// Navigation is independent from the versioned acknowledgement. Never take
// a destination, tenant or stay identifier from the browser.
export function orderReceiptReturn(f){
 if(!isId(f.orderId))return null;
 if(exact(f,['orderId','version']))return '/stay#inbox';
 if(!exact(f,['orderId','version','orders','page']))return null;
 const view=historySelection(new URLSearchParams({orders:f.orders,page:f.page}));
 return view?historyURL(view.bucket,view.page):null;
}
function requestForm(item,csrf,quantity=1){
 const options=Array.from({length:10},(_,i)=>{
  const n=i+1;
  return `<option value="${n}"${n===quantity?' selected':''}>${n} · ${ownerMoney(n*item.unitPrice,item.currency)}</option>`;
 }).join('');
 return form(ordersPath,csrf,'order',{serviceId:item.id,version:item.version,requestKey:randomUUID()},'Request from hotel',
  '<label>Quantity and total<select name="quantity">'+options+'</select></label>'+confirm('I have checked the quantity and total.'));
}

function requestAgain(q,item,csrf){
 if(q.status!=='fulfilled'||!item||item.category==='late_checkout')return '';
 const changed=q.unit_price!==item.unitPrice||q.currency!==item.currency;
 return `<details class="repeat-service"><summary>Request again · ${e(item.name)}</summary>
  <p>${changed?'Price changed. ':''}Current price · ${ownerMoney(item.unitPrice,item.currency)} each</p>
  <p>This creates a new request. Reception will confirm it separately.</p>
  ${requestForm(item,csrf,q.quantity)}</details>`;
}

function withdrawal(q,csrf){
 if(q.status!=='requested')return '';
 return `<details class="visit withdraw-service"><summary>Withdraw request</summary>
 <p>You can withdraw before the hotel accepts. If the hotel has already accepted, contact reception.</p>
 ${form(ordersPath,csrf,'withdrawOrder',{orderId:q.id,version:q.version},'Confirm withdrawal',
 confirm('Withdraw '+q.quantity+' × '+q.service_name+' · Order '+ref(q.id)))}</details>`;
}

function orderHistory({rows,counts,timezone},csrf,{bucket,page:n},offer,withdrawn){
 const pages=Math.max(1,Math.ceil(counts[bucket]/12));
 const time=new Intl.DateTimeFormat('en-GB',{dateStyle:'medium',timeStyle:'short',timeZone:timezone});
 const nav=Object.entries(guestBuckets).map(([key,label])=>
  `<a href="${e(historyURL(key))}"${key===bucket?' aria-current="page"':''}>${label} · ${counts[key]}</a>`).join('');
 const pager=pages===1&&n===1?'':`<nav aria-label="Order pages">
  ${n>1?link(historyURL(bucket,Math.min(n-1,pages)),'Previous'):''}
  ${n>pages?'This page is no longer available.':'Page '+n+' of '+pages}
  ${n<pages?link(historyURL(bucket,n+1),'Next'):''}</nav>`;
 const returnPage=bucket==='updates'&&rows.length===1&&n>1?n-1:n;
 const cards=rows.map(q=>`<article class="unity-line" data-order-status="${e(q.status)}">${receipt(q)}
  <p>Placed ${e(time.format(new Date(q.created_at)))}</p>
  ${q.status==='requested'?'':`<p>Updated ${e(time.format(new Date(q.updated_at)))}</p>`}
  ${q.unread?markRead(q,csrf,{orders:bucket,page:returnPage}):''}
  ${withdrawn.includes(q.id)&&q.status==='cancelled'?'<p>You withdrew this request.</p>':withdrawal(q,csrf)}
  ${requestAgain(q,offer(q.id),csrf)}</article>`).join('');
 return `<nav aria-label="Order filters">${nav}</nav>
  <p>Hotel time · ${e(timezone)}. ${bucket==='updates'?'Latest decisions first.':'Newest orders first.'}</p>
  ${link(historyURL(bucket,n),'Refresh orders')}
  ${cards||(bucket==='updates'&&counts.updates===0?
   '<p>All order updates have been read.</p>'+link(historyURL('all'),'Review all orders'):
   '<p>No orders in this view.</p>')}${pager}`;
}

export function guestServices(catalog,orders,csrf,selection,repeatable={},withdrawn=[]){
 const offers=new Map(catalog.map(item=>[item.id,item]));
 const offer=id=>offers.get(repeatable[id]);
 const menu=catalog.map(x=>`<article class="unity-panel"><p class="ga-kicker">${e(categories[x.category])}</p><h2>${e(x.name)}</h2>
   <p>${ownerMoney(x.unitPrice,x.currency)} each</p>
   ${requestForm(x,csrf)}</article>`).join('');
 return page('Hotel services',`<div class="stay-layout desk av-guest-orders"><header class="stay-card"><p class="ga-kicker">Your stay</p><h1>Hotel services</h1>
 <p role="status" tabindex="-1" hidden id="stay-connection"></p><script type="module">${bootstrap}</script>
 <nav aria-label="Your stay"><a href="/stay">Guest card</a><a aria-current="page" href="#menu">Services</a><a href="#orders">My orders</a></nav></header>
 <p>Reception confirms each request. No payment is taken here. Contact the desk for changes. Checkout and room privacy stay unchanged.</p>
 <section id="menu" class="unity-grid">${menu||'<p>There are no services on offer right now.</p>'}</section>
 <section id="orders" class="unity-panel"><h2>My orders</h2>${orderHistory(orders,csrf,selection,offer,withdrawn)}</section></div>`,true);
}

const queues={open:'Open',requested:'New',accepted:'Accepted',resolved:'Resolved'};
export function orderSelection(params){
 const day=params.get('day'),reservation=params.get('reservation');
 if(reservation!==null&&(!isId(reservation)||day!==null))return null;
 if(day!==null&&day!=='today'&&(!/^[1-9]\d{3}-\d{2}-\d{2}$/.test(day)||!Number.isFinite(Date.parse(day))||new Date(day).toISOString().slice(0,10)!==day))return null;
 const queue=params.get('queue')??'open',n=params.get('page')??'1';
 if([...params.keys()].some(k=>!['queue','page','day','reservation'].includes(k)||params.getAll(k).length!==1)||
  !Object.hasOwn(queues,queue)||!/^[1-9]\d{0,7}$/.test(n))return null;
 return {queue,page:Number(n),...(day?{day}:{}),...(reservation?{reservation}:{})};
}
export function orderURL(path,queue,n=1,day,reservation){
 const params=new URLSearchParams();
 if(day)params.set('day',day);
 if(reservation)params.set('reservation',reservation);
 if(queue!=='open')params.set('queue',queue);
 if(n!==1)params.set('page',String(n));
 return path+(params.size?'?'+params:'');
}

function dayReview(path,board){
 if(!board.manage)return '';
 if(!board.day)return link(orderURL(path,'open',1,'today'),'Review today’s orders');
 const rows=board.summary.map(r=>{
  const state=labels[r.status];
  const target=Object.hasOwn(decisions,r.status)?r.status:'resolved';
  return `<article class="unity-panel"><p class="ga-kicker">${e(state)}</p>
   <h3>${ownerMoney(Number(r.amount),r.currency)}</h3>
   <p>${r.orders} ${r.orders===1?'order':'orders'} · ${r.units} ${r.units===1?'unit':'units'}</p>
   ${link(orderURL(path,target,1,board.day),'View '+queues[target].toLowerCase()+' orders')}</article>`;
 }).join('');
 return `<section id="daily"><h2>Orders placed on ${e(board.day)}</h2>
  <p>Current status by order date in ${e(board.timezone)}. Amounts use the original order prices. Payment and revenue are tracked separately.</p>
  <form method="get" action="${e(path)}"><label>Order date<input type="date" name="day" value="${e(board.day)}" required></label>
  <button class="ga-button">Review date</button></form>
  <div class="room-tools">${link(orderURL(path,'open',1,'today'),'Today')}${link(path,'All dates')}</div>
  <div class="unity-grid">${rows||'<p>No orders placed on this date.</p>'}</div></section>`;
}

export function serviceDesk(p,board,csrf){
 const {catalog,orders,counts,queue,page:n,size}=board;
 const path='/team/'+p+'/services';
 const {reservation}=board;
 const url=(key=queue,num=1)=>orderURL(path,key,num,board.day,reservation);
 const totals={...counts,open:counts.requested+counts.accepted};
 const pages=Math.max(1,Math.ceil(totals[queue]/size));
 const nav=Object.entries(queues).map(([key,title])=>
  `<a href="${e(url(key))}"${key===queue?' aria-current="page"':''}>${title} · ${totals[key]}</a>`).join('');
 const time=new Intl.DateTimeFormat('en-GB',{dateStyle:'medium',timeStyle:'short',timeZone:board.timezone});
 const cards=orders.map(q=>{
  const active=!!q.room;
  const buttons=Object.entries(decisions[q.status]??{}).filter(([state])=>active||state!=='accepted')
   .map(([status,label])=>{
    const prior=!active&&status==='fulfilled';
    return form(url(),csrf,'decide',{orderId:q.id,version:q.version,status},prior?'Record prior fulfillment':label,
     confirm(status==='fulfilled'?'I verified this service was already provided.':'Confirm '+label.toLowerCase()));
   }).join('');
  return `<article class="unity-panel">${receipt(q)}
   <p>Placed ${e(time.format(new Date(q.created_at)))}</p>
   ${q.guest_cancelled?'<p>Withdrawn by guest · Do not dispatch.</p>':''}
   <p>${active?'Room '+e(q.room):'Stay closed · do not dispatch. Review records with reception.'}</p>${buttons}</article>`;
 }).join('');
 const pager=pages===1&&n===1?'':`<nav aria-label="Order pages">
  ${n>1?link(url(queue,Math.min(pages,n-1)),'Previous'):''}
  ${n>pages?'This page is no longer available.':'Page '+n+' of '+pages}
  ${n<pages?link(url(queue,n+1),'Next'):''}</nav>`;
 const editor=board.manage?form(path,csrf,'create',{},'Add service',
  `<label>Service name<input name="name" maxlength="100" required></label>
  <label>Category<select name="category">${Object.entries(categories).map(([k,v])=>'<option value="'+k+'">'+v+'</option>').join('')}</select></label>
  <label>Price each · ${e(board.currency)}<input name="price" inputmode="decimal" placeholder="0.00" required></label>`+confirm('Offer this service to verified guests.')):'';
 const priceEditor=x=>`<details><summary>Change price</summary>
  <p>Existing orders keep their original total. Review the approved website price separately.</p>
  ${form(path,csrf,'price',{serviceId:x.id,version:x.version},'Save new price',
   '<label>New unit price · '+e(board.currency)+'<input name="price" inputmode="decimal" maxlength="10" placeholder="0.00" required></label>'+
   confirm('Apply this price to new orders for '+x.name+'.'))}</details>`;
 const items=catalog.map(x=>`<article class="unity-panel"><p class="ga-kicker">${x.active?'Offered':'Hidden'} · ${e(categories[x.category])}</p>
  <h3>${e(x.name)}</h3><p>${ownerMoney(x.unit_price,board.currency)}</p>
  ${board.manage?priceEditor(x)+form(path,csrf,'visibility',{serviceId:x.id,version:x.version,active:x.active?'no':'yes'},x.active?'Hide service':'Offer service',confirm('Change availability for new orders.')):''}</article>`).join('');
 return page('Service desk',`<div class="stay-layout desk reception"><p class="ga-kicker">${e(board.name)}</p><h1>Service orders</h1>
  ${reservation?`<section class="unity-panel departure-review"><p class="ga-kicker">Reservation ${ref(reservation)}</p>
   <h2>${board.closed?'Checked out':'Departure review'}</h2>
   <p>${board.closed?'Guest access has ended. Record only verified past service or close the request.':'Reconcile these orders with the guest before checkout. Access can be ended separately.'}</p>
   <div class="room-tools">${link('/team/'+p+'/rooms','Rooms and arrivals')}${link(path,'All reservations')}</div></section>`:dayReview(path,board)}
  <nav aria-label="Service desk">${nav}</nav>
  <div class="room-tools">${link('/team/'+p,'Service queue')}${link(url(queue,n),'Refresh orders')}${reservation?'':link('#catalog','Catalogue')}</div>
  <p>${queue==='resolved'?'Newest first':'Oldest first'} · Hotel time · ${e(board.timezone)}. Verify arrangements and privacy with the guest. These decisions do not change checkout, authorize entry or record payment.</p>
  <h2>${queues[queue]} orders</h2><div class="unity-grid" id="orders">${cards||'<p>No orders on this page.</p>'}</div>${pager}
  ${reservation?'':`<section id="catalog"><h2>Catalogue</h2><p>Up to 500 services. Hiding a service keeps existing orders intact.</p>
  ${editor?'<div class="unity-panel"><h3>New service</h3>'+editor+'</div>':''}<div class="unity-grid">${items}</div></section>`}</div>`);
}
