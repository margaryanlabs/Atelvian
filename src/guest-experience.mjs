import {ivoryArch} from './signature-return.mjs';
import {commerceMedia,commercePresentation,sampleQuantity,serviceQueueHref,serviceDetailsFor,renderServiceQuote,commerceJourney} from './commerce-presentation.mjs';
import {guestTabs as tabs,guestNavContent,guestIcon,careStages,careProgress,roomCareState,careReplayHandoff,careJourneyMessage} from './guest-presentation.mjs';
import {royalePhoto} from './collections-royale.mjs';
// Hotel-branded public experience. Every URL selects a bounded, fictional scenario.
const e=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const serviceNames=Object.freeze({cleaning:'Housekeeping',towels:'Fresh towels',maintenance:'Maintenance'});
const stages=careStages.map(([id])=>id);
export function guestPreviewState(query=''){
 const q=new URLSearchParams(query);
 const view=tabs.some(t=>t[0]===q.get('view'))?q.get('view'):(q.has('service')?'requests':'home');
 const service=Object.hasOwn(serviceNames,q.get('service'))?q.get('service'):'cleaning';
 const raw=q.get('step'),step=raw===null?-1:Math.max(-1,Math.min(4,Math.floor(Number(raw)||0)));
 const dnd=q.get('dnd')==='1';
 const rate=Number(q.get('rating')),rating=step===4&&[1,2,3,4,5].includes(rate)?rate:null;
 const item=['breakfast','transfer','late_checkout'].includes(q.get('item'))?q.get('item'):null;
 // A draft must never replace a replay until the guest confirms.
 const choice=Object.hasOwn(serviceNames,q.get('choice'))?q.get('choice'):null;
 return {view,service,step,dnd,rating,item,choice,quantity:sampleQuantity(q.get('quantity'))};
}
const href=(s,patch={})=>'/guest-demo?'+new URLSearchParams(Object.fromEntries(Object.entries({...s,...patch,dnd:(patch.dnd??s.dnd)?'1':'0'}).filter(([,v])=>v!==null).map(([k,v])=>[k,String(v)]))).toString();
const link=(url,label,cls='stay-button')=>'<a class="'+cls+'" href="'+e(url)+'">'+e(label)+' '+guestIcon('arrow')+'</a>';
function service(s,key,description){
 const selected=s.view==='concierge'&&(s.choice??s.service)===key;
 const url=href(s,{view:'concierge',choice:key})+'#selection';
 return '<a class="stay-tile" href="'+e(url)+'"'+(selected?' aria-current="true"':'')+'><span class="stay-symbol">'+guestIcon(key)+'</span><strong>'+e(serviceNames[key])+'</strong><small>'+e(description)+'</small></a>';
}
const money=(n,c)=>e(c)+' '+(n/100).toFixed(2);
export function renderGuestExperience(s,data){
 const t=data.request,stage=t?stages.indexOf(t.status):-1;
 const state=stage<0?'Ready to request':careStages[stage]?.[2]??'Unavailable';
 const nav='<nav class="stay-nav" aria-label="Guest navigation">'+tabs.map(([id,label])=>'<a href="'+e(href(s,{view:id}))+'"'+(s.view===id?' aria-current="page"':'')+'>'+guestNavContent(id,label)+'</a>').join('')+'</nav>';
 const heading={home:'Make yourself at home.',concierge:'How may we help?',requests:'Care in motion.',dining:'Enjoy every moment.',hotel:'Discover your stay.'}[s.view];
 const services='<div class="stay-services">'+service(s,'cleaning','Refresh your room')+service(s,'towels','A little extra comfort')+service(s,'maintenance','Let us take care of it')+'</div>';
 const dnd='<article id="privacy" class="stay-panel stay-dnd'+(data.room.dnd?' magnum-dnd-on':'')+'"><div><p class="ga-index">YOUR PRIVACY</p><h2>Do not disturb</h2><p>'+ (data.room.dnd?'Privacy mode is on.':'Privacy mode is off.')+'</p><p class="mj-privacy-explanation">Housekeeping is blocked while privacy mode is on. Changing this setting restarts the sample service replay.</p></div>'+link(href(s,{dnd:!data.room.dnd,step:-1,rating:null}),data.room.dnd?'Turn off':'Turn on','stay-button stay-outline')+'</article>';
 const staffReplay=careReplayHandoff(s.service,stage,{dnd:data.room.dnd,blocked:data.blocked});
 const activeRequest=t?'<article class="mj-current-request"><div><p class="ga-index">YOUR CURRENT SAMPLE REQUEST</p><h2>'+e(serviceNames[s.service])+'</h2><p>'+e(state)+' · '+(stage+1)+' / 5 stages</p></div>'+link(href(s,{view:'requests'}),'Track request','stay-button stay-outline')+'</article>':data.blocked?'<article class="mj-current-request"><div><p class="ga-index">SAMPLE REQUEST PAUSED</p><h2>Privacy mode</h2><p>Review the blocked service before restarting.</p></div>'+link(href(s,{view:'requests'}),'Review request','stay-button stay-outline')+'</article>':'';
 const update=(title,copy)=>'<div class="sv-stay-update"><span aria-hidden="true">✧</span><div><small>PREVIEW UPDATE</small><strong>'+e(title)+'</strong><p>'+e(copy)+'</p></div></div>';
 let body='';
 if(s.view==='home'){
  const care=roomCareState({request:s.service==='cleaning'&&t?{kind:'cleaning',status:t.status}:null,dnd:data.room.dnd,blocked:data.blocked});
  const choice=key=>href(s,{view:'concierge',choice:key})+'#selection';
  const start=activeRequest?link(href(s,{view:'requests'}),data.blocked?'Review request':'Track request'):
   data.room.dnd?link('#privacy','Review privacy settings'):link(choice('cleaning'),'Request housekeeping');
  const context=t?'YOUR CURRENT SAMPLE REQUEST':data.blocked?'SAMPLE REQUEST PAUSED':'ROOM CARE';
  const other=t&&s.service!=='cleaning';
  const title=other?serviceNames[s.service]:care.kind==='unknown'?'How can we help?':care.title;
  const detail=other?state+(data.room.dnd?' · Privacy mode active':''):
   data.blocked?serviceNames[s.service]+' is paused. Review privacy settings to restart the sample.':
   care.kind==='unknown'?'No active housekeeping request. Choose a service to try it in this sample stay.':
   care.kind==='progress'?'Housekeeping · Step '+(stage+1)+' of '+careStages.length:care.copy;
  const shortcut=(url,key,label)=>`<a href="${e(url)}">${guestIcon(key)}${e(label)}</a>`;
  body=`<div class="av-stay-lead">
   <div class="av-room-view">${royalePhoto('suite',{width:1000,eager:true})}
    <div><p class="av-overline">Welcome to Ivory House</p><h1>${heading}</h1></div>
   </div>
   <section class="av-care" data-care-state="${care.kind}" aria-label="Room care example">
    <p class="av-overline">${context}</p>
    <h2>${e(title)}</h2>
    <p role="status">${e(detail)}</p>
    ${t?careProgress(stage):''}${start}
   </section>
  </div>
  <div class="av-stay-actions">
   ${shortcut(choice('towels'),'towels','Fresh towels')}
   ${shortcut(choice('maintenance'),'maintenance','Maintenance')}
   ${shortcut(href(s,{view:'dining'}),'dining','Dining & experiences')}
   ${shortcut(href(s,{view:'hotel'}),'hotel','Hotel guide')}
  </div>${dnd}`;
 }
 if(s.view==='concierge'){
  const chosen=s.choice??s.service;
  const privateRoom=data.room.dnd&&chosen==='cleaning';
  const target=privateRoom?href(s,{view:'home'})+'#privacy':href(s,{view:'requests',service:chosen,choice:null,step:0,rating:null});
  body=services+'<article class="stay-panel ux-selection" id="selection"><div><p class="ga-index">YOUR SELECTION</p><h2>'+e(serviceNames[chosen])+'</h2><p>'+(privateRoom?'Turn off Do not disturb before requesting housekeeping.':'Try a sample service request for room '+e(data.room.label)+'.')+'</p></div>'+
   link(target,privateRoom?'Review privacy settings':'Confirm sample request')+'<p class="stay-note">Starting a sample request replaces the current replay. Nothing is sent to a real hotel.</p></article>'+activeRequest+dnd;
 }
 if(s.view==='requests'){
  const progress='<div class="ux-stay-progress"><span>Care journey</span><strong>'+Math.max(0,stage+1)+' / 5 stages</strong></div>';
  body='<article class="stay-panel ux-tracking"><h2>'+e(serviceNames[s.service])+'</h2><p class="magnum-stay-status" role="status">'+e(data.blocked?'Privacy mode prevents this service from progressing.':state)+'</p>'+progress+careProgress(stage)+'<p class="mj-care-message">'+e(careJourneyMessage(stage,data.blocked))+'</p>'+(data.blocked?link(href(s,{dnd:false,step:-1,rating:null}),'Turn off privacy mode'):stage<0?link(href(s,{view:'concierge'}),'Review a request'):stage<4?link(href(s,{step:stage+1}),'Preview next service update'):link(href(s,{step:-1,rating:null,view:'concierge'}),'Restart simulation'))+'<p class="stay-note">NO REQUEST SENT · This is a fictional service timeline, not an external notification.</p></article>'+(staffReplay?'<article class="mj-current-request"><div><p class="ga-index">HOTEL TEAM / MATCHING STAGE</p><h2>Behind the service.</h2><p>Open an independent staff replay at the corresponding stage. Changes are not synchronized between previews.</p></div>'+link(staffReplay,'View team example','stay-button stay-outline')+'</article>':'');
  if(stage===4)body+=update(s.service==='cleaning'?'Your room is ready':'Your service is complete','Sample completion update. No external notification was delivered.')+'<article class="stay-panel"><h2>How was your service?</h2>'+(t.rating?'<p role="status">Sample rating: '+e(t.rating)+' / 5. Thank you.</p>':'<div class="stay-ratings" aria-label="Rate sample service">'+[1,2,3,4,5].map(n=>link(href(s,{rating:n}),String(n),'stay-button stay-outline')).join('')+'</div>')+'</article>';
  body+=dnd;
 }
 if(s.view==='dining'){
  body='<article class="stay-panel sv-stay-commerce im-commerce-catalog"><p>Explore a fictional hotel service catalogue. Prices are examples, not offers from a real property.</p><div class="stay-catalog">'+data.catalog.map(x=>'<article class="im-service-card'+(x.key===s.item?' im-service-selected':'')+'">'+commerceMedia(x.key)+'<div class="sv-stay-service-copy"><h3>'+e(x.name)+'</h3><p>'+e(commercePresentation(x.key).copy)+'</p><strong>'+money(x.unitPrice,x.currency)+'</strong><p class="im-service-unit">'+e(serviceDetailsFor(x.key).unit)+'</p><p class="im-service-condition">'+e(serviceDetailsFor(x.key).condition)+'</p><p>'+link(href(s,{item:x.key,quantity:x.key===s.item?s.quantity:1})+'#service-review',x.key===s.item?'Review selected service':'Preview service','stay-button stay-outline')+'</p></div></article>').join('')+'</div></article>';
  if(data.selectedItem){
   const item=data.selectedItem,quantity=sampleQuantity(s.quantity),form='<form method="get" action="/guest-demo#service-review" class="sv-commerce-quantity"><input type="hidden" name="view" value="dining"><input type="hidden" name="item" value="'+e(item.key)+'"><input type="hidden" name="dnd" value="'+(s.dnd?'1':'0')+'"><input type="hidden" name="service" value="'+e(s.service)+'"><input type="hidden" name="step" value="'+s.step+'">'+(s.choice?'<input type="hidden" name="choice" value="'+e(s.choice)+'">':'')+(s.rating!==null?'<input type="hidden" name="rating" value="'+s.rating+'">':'')+'<label>Sample quantity<select name="quantity">'+Array.from({length:10},(_,i)=>'<option value="'+(i+1)+'"'+(quantity===i+1?' selected':'')+'>'+(i+1)+'</option>').join('')+'</select></label><button class="stay-button" type="submit">Update preview total</button></form>';
   body+='<article id="service-review" class="stay-panel sv-service-review im-service-review"><p class="ga-index">REVIEW SAMPLE SELECTION</p>'+commerceJourney(1)+'<div class="im-service-review-grid"><div>'+commerceMedia(item.key)+'</div><div><h2>'+e(item.name)+'</h2><p class="im-service-condition">'+e(serviceDetailsFor(item.key).condition)+'</p>'+form+renderServiceQuote(item,quantity)+'</div></div><p>No order or payment is submitted in this experience. The staff link opens an independent synthetic replay with the same item and quantity.</p>'+link(serviceQueueHref(item.key,quantity),'Inspect staff example')+' '+link(href(s,{item:null,quantity:1}),'Back to services','stay-button stay-outline')+'</article>';
  }
 }
 if(s.view==='hotel')body='<article class="stay-panel ux-breakfast"><div><h2>Breakfast</h2><p>'+e(data.breakfast)+'</p><p class="stay-note">From the approved fictional hotel information.</p></div>'+royalePhoto('morningTable',{width:800,eager:true})+'</article><article class="stay-panel"><h2>Reception & your stay</h2><p>Room '+e(data.room.label)+'</p><p>Actual contact details, Wi-Fi credentials and checkout policies will be provided by your hotel after verified stay access.</p>'+link(href(s,{view:'concierge'}),'Explore concierge')+'</article>';
 const title=tabs.find(([key])=>key===s.view)[1];
 const intro=s.view==='home'?'':'<div class="sv-stay-title"><span>'+e(title)+'</span><h1>'+e(heading)+'</h1></div>';
 return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="robots" content="noindex,nofollow"><title>'+e(title)+' · Ivory House · Guest experience</title><link rel="stylesheet" href="/styles.css"></head>'+
  '<body class="grand-arrival stay-experience magnum-stay sovereign-stay im-guest-space ux-guest"><header class="stay-header"><a href="'+e(href(s,{view:'home'}))+'" class="ga-wordmark">'+ivoryArch+'IVORY HOUSE<span>FICTIONAL HOTEL · PREVIEW</span></a><div class="im-guest-context"><a class="ux-room" href="'+e(href(s,{view:'home'}))+'#privacy">Room '+e(data.room.label)+'<small>'+(data.room.dnd?'Do not disturb':'Privacy settings')+'</small></a></div></header>'+
  '<main tabindex="0" aria-label="'+e(title)+'"><section class="stay-shell">'+intro+body+'</section><footer>Ivory House · Powered by <a href="/experience">ATELVIAN</a> · No live hotel or guest data.</footer></main>'+nav+'</body></html>';
}
export function renderGuestUnavailable(){return '<!doctype html><html lang="en"><head><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Guest experience</title><link rel="stylesheet" href="/styles.css"></head><body class="grand-arrival stay-experience"><main><section class="stay-shell"><h1>This experience is temporarily unavailable.</h1>'+link('/experience','Explore ATELVIAN')+'</section></main></body></html>'}
