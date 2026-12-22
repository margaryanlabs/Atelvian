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

export function orderNotices(rows,csrf){
 if(rows===null)return '<p>Order updates unavailable. '+link(ordersPath+'#orders','Check my orders')+'</p>';
 return rows.map(q=>`<article class="unity-line"><p class="ga-kicker">Order ${ref(q.id)}</p>
  <h3>${e(q.name)}</h3><p>${e(labels[q.status])}</p>
  ${link(ordersPath+'#orders','Review orders')}
  ${form('/stay',csrf,'readOrder',{orderId:q.id,version:q.version},'Mark order as read')}</article>`).join('');
}

function receipt(q){
 return `<p class="ga-kicker">Order ${ref(q.id)} · ${e(labels[q.status])}</p>
 <h3>${e(q.service_name)}</h3><p>${q.quantity} × ${ownerMoney(q.unit_price,q.currency)} · <strong>${ownerMoney(q.quantity*q.unit_price,q.currency)}</strong></p>`;
}

export function guestServices(catalog,orders,csrf){
 const menu=catalog.map(x=>{
  const options=Array.from({length:10},(_,i)=>'<option value="'+(i+1)+'">'+(i+1)+' · '+ownerMoney((i+1)*x.unitPrice,x.currency)+'</option>').join('');
  return `<article class="unity-panel"><p class="ga-kicker">${e(categories[x.category])}</p><h2>${e(x.name)}</h2>
   <p>${ownerMoney(x.unitPrice,x.currency)} each</p>
   ${form(ordersPath,csrf,'order',{serviceId:x.id,version:x.version,requestKey:randomUUID()},'Request from hotel',
    '<label>Quantity and total<select name="quantity">'+options+'</select></label>'+confirm('I have checked the quantity and total.'))}</article>`;
 }).join('');
 return page('Hotel services',`<div class="stay-layout desk"><header class="stay-card"><p class="ga-kicker">Your stay</p><h1>Hotel services</h1>
 <p role="status" tabindex="-1" hidden id="stay-connection"></p><script type="module">${bootstrap}</script>
 <nav aria-label="Your stay"><a href="/stay">Guest card</a><a aria-current="page" href="#menu">Services</a><a href="#orders">My orders</a></nav></header>
 <p>Reception confirms each request. No payment is taken here. Contact the desk for changes. Checkout and room privacy stay unchanged.</p>
 <section id="menu" class="unity-grid">${menu||'<p>There are no services on offer right now.</p>'}</section>
 <section id="orders" class="unity-panel"><h2>My orders</h2>${link(ordersPath+'#orders','Refresh orders')}
 ${orders.map(q=>'<article class="unity-line">'+receipt(q)+'</article>').join('')||'<p>No orders during this stay.</p>'}</section></div>`,true);
}

export function serviceDesk(p,board,{catalog,orders},csrf){
 const path='/team/'+p+'/services';
 const rooms=new Map(board.rooms.filter(r=>r.stay?.valid).map(r=>[r.stay.id,r.label]));
 const cards=orders.map(q=>{
  const active=rooms.has(q.stay_id);
  const buttons=Object.entries(decisions[q.status]??{}).filter(([state])=>active||state!=='accepted')
   .map(([status,label])=>{
    const prior=!active&&status==='fulfilled';
    return form(path,csrf,'decide',{orderId:q.id,version:q.version,status},prior?'Record prior fulfillment':label,
     confirm(status==='fulfilled'?'I verified this service was already provided.':'Confirm '+label.toLowerCase()));
   }).join('');
  return `<article class="unity-panel">${receipt(q)}
   <p>${active?'Room '+e(rooms.get(q.stay_id)):'Stay closed · do not dispatch. Review records with reception.'}</p>${buttons}</article>`;
 });
 const list=open=>cards.filter((_,i)=>Object.hasOwn(decisions,orders[i].status)===open).join('');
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
  <nav aria-label="Service desk"><a href="/team/${p}">Service queue</a><a href="${path}" aria-current="page">Refresh orders</a><a href="#catalog">Catalogue</a></nav>
  <p>Latest 500 orders. Verify arrangements and privacy with the guest. These decisions do not change checkout, authorize entry or record payment.</p>
  <h2>Awaiting action</h2><div class="unity-grid">${list(true)||'<p>No pending decisions in this list.</p>'}</div>
  <details><summary>Resolved orders</summary><div class="unity-grid">${list(false)||'<p>No resolved orders in this list.</p>'}</div></details>
  <section id="catalog"><h2>Catalogue</h2><p>Up to 500 services. Hiding a service keeps existing orders intact.</p>
  ${editor?'<div class="unity-panel"><h3>New service</h3>'+editor+'</div>':''}<div class="unity-grid">${items}</div></section></div>`);
}
