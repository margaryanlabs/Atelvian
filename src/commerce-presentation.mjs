import {royalePhoto} from './collections-royale.mjs';
// S09: original inline vector service illustrations; no property photography claims.
const e=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const visuals={
 breakfast:{tag:'01 / DINING',copy:'Start the day at your own pace.',title:'Breakfast table illustration',bg:'#e8d9bd',art:'<ellipse cx="200" cy="121" rx="103" ry="80" fill="#faf5e9" stroke="#a78b62" stroke-width="3"/><ellipse cx="200" cy="121" rx="79" ry="58" fill="none" stroke="#c5aa7d"/><path d="M159 117 Q200 66 242 117 Q223 143 200 133 Q178 143 159 117Z" fill="#be8246" stroke="#895a32" stroke-width="3"/><path d="M178 107 L190 132 M200 99 L200 132 M221 107 L211 132" stroke="#e8b875" stroke-width="3"/><circle cx="329" cy="72" r="35" fill="#fffaf1" stroke="#a78b62"/><circle cx="329" cy="72" r="23" fill="#63412b"/><path d="M364 64 Q388 72 364 84" fill="none" stroke="#fffaf1" stroke-width="8"/><path d="M52 42 V184 M43 42 V80 H61 V42 M51 80 V184" fill="none" stroke="#77654c" stroke-width="3"/>'},
 transfer:{tag:'02 / ARRIVAL',copy:'A considered arrival and departure.',title:'Airport transfer vehicle illustration',bg:'#d8e3dd',art:'<path d="M0 174 H400" stroke="#a4b4a8" stroke-width="2"/><path d="M53 148 L68 112 L110 105 L154 62 H270 L315 104 L350 114 L367 151 V175 H44 V151Z" fill="#142c25" stroke="#b59c75" stroke-width="3"/><path d="M120 105 L164 72 H218 V105Z M230 72 H263 L298 105 H230Z" fill="#b6cbc5"/><path d="M218 114 V153 M306 113 H343 M56 143 H78" stroke="#c5aa7d" stroke-width="3"/><circle cx="105" cy="174" r="23" fill="#20241f" stroke="#c5aa7d" stroke-width="3"/><circle cx="307" cy="174" r="23" fill="#20241f" stroke="#c5aa7d" stroke-width="3"/><circle cx="105" cy="174" r="9" fill="#ded3bf"/><circle cx="307" cy="174" r="9" fill="#ded3bf"/>'},
 late_checkout:{tag:'03 / YOUR STAY',copy:'More time to make yourself at home.',title:'Late checkout clock and room key illustration',bg:'#e7dfd0',art:'<rect x="68" y="45" width="129" height="166" rx="9" fill="#142c25" transform="rotate(-9 132 128)"/><path d="M98 72 H158 M98 184 H158" stroke="#c5aa7d" stroke-width="2"/><text x="132" y="139" fill="#f6f3ed" font-size="32" text-anchor="middle" font-family="Georgia">204</text><circle cx="280" cy="113" r="71" fill="#fffdf8" stroke="#937657" stroke-width="4"/><circle cx="280" cy="113" r="61" fill="none" stroke="#c5aa7d"/><path d="M280 59 V68 M280 158 V167 M226 113 H235 M325 113 H334 M280 113 L280 76 M280 113 L310 131" stroke="#142c25" stroke-width="4" stroke-linecap="round"/><circle cx="280" cy="113" r="5" fill="#937657"/>'}
};
export function commerceArt(key){
 const v=Object.hasOwn(visuals,key)?visuals[key]:null;
 if(!v)throw Error('Unknown service illustration');
 return '<figure class="sv-commerce-art"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 240" role="img" aria-label="'+e(v.title)+'"><rect width="400" height="240" fill="'+v.bg+'"/><path d="M20 20H380V220H20Z" fill="none" stroke="#937657" opacity=".4"/>'+v.art+'</svg><figcaption>Original service illustration · Concept</figcaption></figure>';
}
const photoKeys=Object.freeze({breakfast:'morningTable',transfer:'transferArrival',late_checkout:'suite'});
export function commerceMedia(key,{guest=false,compact=false}={}){
 if(!Object.hasOwn(photoKeys,key))throw Error('Unknown service');
 const photo=royalePhoto(guest&&key==='breakfast'?'warmDining':photoKeys[key],{width:1000});
 if(compact)return photo;
 return '<div class="im-commerce-media">'+photo+'<details class="im-commerce-illustration"><summary>View original service illustration</summary>'+commerceArt(key)+'</details><p class="im-media-note">Editorial reference only · Not the actual service, vehicle or room.</p></div>';
}
export function commercePresentation(key){if(!Object.hasOwn(visuals,key))throw Error('Unknown service');const {tag,copy}=visuals[key];return {tag,copy}}
export function sampleQuantity(v){const n=Number(v??1);return Number.isInteger(n)&&n>=1&&n<=10?n:1}
export function serviceQueueHref(key,quantity=1){if(!Object.hasOwn(visuals,key))throw Error('Unknown service');return '/staff-demo?'+new URLSearchParams({role:'restaurant',item:key,quantity:String(sampleQuantity(quantity))}).toString()}

// I12: shared, integer-cent quote presentation. No checkout or funds movement.
const serviceDetails=Object.freeze({
 breakfast:['Dining','Breakfast for two · sample unit','Confirm serving arrangements with the hotel.'],
 transfer:['Arrival','One transfer · sample unit','Vehicle, route and timing require hotel confirmation.'],
 late_checkout:['Stay','One request · sample unit','Extended stay depends on room availability and approval.']
});
export function serviceDetailsFor(key){
 if(!Object.hasOwn(serviceDetails,key))throw Error('Unknown service');
 const [category,unit,condition]=serviceDetails[key];return {category,unit,condition};
}
export function serviceQuote(item,quantity=1){
 if(!Number.isSafeInteger(item.unitPrice)||item.unitPrice<0||!/^[A-Z]{3}$/.test(item.currency))throw Error('Invalid sample price');
 const q=sampleQuantity(quantity),total=item.unitPrice*q;
 if(!Number.isSafeInteger(total))throw Error('Invalid total');
 return {quantity:q,total,currency:item.currency,unitPrice:item.unitPrice};
}
export function renderServiceQuote(item,quantity=1){
 const q=serviceQuote(item,quantity),money=n=>e(q.currency)+' '+(n/100).toFixed(2);
 return '<dl class="sv-commerce-total im-service-quote"><div><dt>Sample unit price</dt><dd>'+money(q.unitPrice)+'</dd></div><div><dt>Quantity</dt><dd>'+q.quantity+'</dd></div><div><dt>Illustrative total</dt><dd>'+money(q.total)+'</dd></div></dl>';
}
export function guestServiceHref(key,quantity=1){
 if(!Object.hasOwn(visuals,key))throw Error('Unknown service');
 return '/guest-demo?'+new URLSearchParams({view:'dining',item:key,quantity:String(sampleQuantity(quantity))}).toString()+'#service-review';
}
export function commerceJourney(active=0){
 return '<ol class="im-commerce-journey" aria-label="Sample service journey">'+['Choose service','Review selection','Inspect team queue'].map((label,i)=>'<li'+(i===active?' aria-current="step"':'')+' class="'+(i<active?'im-commerce-reached':'')+'"><span>0'+(i+1)+'</span><strong>'+e(label)+'</strong></li>').join('')+'</ol>';
}
