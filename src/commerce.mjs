import {randomUUID} from 'node:crypto';
const copy=x=>structuredClone(x),fail=m=>{throw Error(m)};
const label=(x,max=100)=>{if(typeof x!=='string'||!x.trim()||x.trim().length>max)fail('Invalid text');return x.trim()};
export function createCommerce({foundation,operations,id=randomUUID,now=Date.now}){
 const catalog=new Map(),orders=new Map();
 function guard(actor,p,roles){if(!roles.includes(foundation.getPropertyRole(actor,p)))fail('Access denied')}
 function addService(actor,p,input){
  guard(actor,p,['owner','manager']);const {category,unitPrice,active=true}=input;
  if(!['dining','transfer','wellness','late_checkout','other'].includes(category)||!Number.isSafeInteger(unitPrice)||unitPrice<0||unitPrice>100000000||typeof active!=='boolean')fail('Invalid service');
  const x={id:id(),propertyId:p,name:label(input.name),category,unitPrice,active,currency:foundation.getHotel(actor,p).dna.currency};catalog.set(x.id,x);return copy(x)
 }
 function setActive(actor,p,serviceId,active){
  guard(actor,p,['owner','manager']);const s=catalog.get(serviceId);if(!s||s.propertyId!==p||typeof active!=='boolean')fail('Invalid service');s.active=active;return copy(s)
 }
 function guestCatalog(raw){const s=operations.resolveStay(raw);return [...catalog.values()].filter(x=>x.propertyId===s.propertyId&&x.active).map(({id,name,category,unitPrice,currency})=>({id,name,category,unitPrice,currency}))}
 function request(raw,{serviceId,quantity,requestKey}){
  const s=operations.resolveStay(raw),key=label(requestKey,120);if(!Number.isInteger(quantity)||quantity<1||quantity>10)fail('Invalid quantity');
  const prev=[...orders.values()].find(o=>o.stayId===s.id&&o.requestKey===key);
  if(prev){if(prev.serviceId!==serviceId||prev.quantity!==quantity)fail('Request conflict');return copy(prev)}
  const item=catalog.get(serviceId);if(!item||item.propertyId!==s.propertyId||!item.active)fail('Service unavailable');
  const o={id:id(),propertyId:s.propertyId,stayId:s.id,serviceId,name:item.name,quantity,unitPrice:item.unitPrice,total:item.unitPrice*quantity,currency:item.currency,requestKey:key,status:'requested',version:1,createdAt:now()};orders.set(o.id,o);return copy(o)
 }
 function transition(actor,p,orderId,next,v){
  guard(actor,p,['owner','manager','reception']);const o=orders.get(orderId);if(!o||o.propertyId!==p)fail('Access denied');if(o.version!==v)fail('Version conflict');
  const allowed={requested:['accepted','declined'],accepted:['fulfilled','cancelled']};if(!allowed[o.status]?.includes(next))fail('Invalid transition');
  o.status=next;o.version++;return copy(o)
 }
 function guestOrders(raw){const s=operations.resolveStay(raw);return [...orders.values()].filter(o=>o.stayId===s.id).map(copy)}
 function staffOrders(actor,p){guard(actor,p,['owner','manager','reception']);return [...orders.values()].filter(o=>o.propertyId===p).map(copy)}
 return Object.freeze({addService,setActive,guestCatalog,request,transition,guestOrders,staffOrders})
}
