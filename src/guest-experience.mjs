import {royalePhoto,royaleDirection} from './collections-royale.mjs';
// Hotel-branded public experience. Every URL selects a bounded, fictional scenario.
const e=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const serviceNames=Object.freeze({cleaning:'Housekeeping',towels:'Fresh towels',maintenance:'Maintenance'});
const tabs=[['home','My stay'],['concierge','Concierge'],['requests','Requests'],['dining','Dining'],['hotel','Hotel guide']];
const stages=['requested','assigned','accepted','in_progress','completed'];
export function guestPreviewState(query=''){
 const q=new URLSearchParams(query);
 const view=tabs.some(t=>t[0]===q.get('view'))?q.get('view'):(q.has('service')?'requests':'home');
 const service=Object.hasOwn(serviceNames,q.get('service'))?q.get('service'):'cleaning';
 const raw=q.get('step'),step=raw===null?-1:Math.max(-1,Math.min(4,Math.floor(Number(raw)||0)));
 const dnd=q.get('dnd')==='1';
 const rate=Number(q.get('rating')),rating=step===4&&[1,2,3,4,5].includes(rate)?rate:null;
 const item=['breakfast','transfer','late_checkout'].includes(q.get('item'))?q.get('item'):null;
 return {view,service,step,dnd,rating,item};
}
const href=(s,patch={})=>'/guest-demo?'+new URLSearchParams(Object.fromEntries(Object.entries({...s,...patch,dnd:(patch.dnd??s.dnd)?'1':'0'}).filter(([,v])=>v!==null).map(([k,v])=>[k,String(v)]))).toString();
const link=(url,label,cls='stay-button')=>'<a class="'+cls+'" href="'+e(url)+'">'+e(label)+' <span aria-hidden="true">↗</span></a>';
const service=(s,k,desc)=>'<a class="stay-tile" href="'+e(href(s,{view:'concierge',service:k,step:-1,rating:null}))+'"><span class="stay-symbol" aria-hidden="true">'+({cleaning:'✧',towels:'≋',maintenance:'⌑'})[k]+'</span><strong>'+e(serviceNames[k])+'</strong><small>'+e(desc)+'</small></a>';
const money=(n,c)=>e(c)+' '+(n/100).toFixed(2);
export function renderGuestExperience(s,data){
 const t=data.request,stage=t?stages.indexOf(t.status):-1;
 const state=stage<0?'Ready to request':({requested:'Request received',assigned:'Team assigned',accepted:'Team accepted',in_progress:'Service in progress',completed:'Service complete'})[t.status]??'Unavailable';
 const nav='<nav class="stay-nav" aria-label="Guest navigation">'+tabs.map(([id,label])=>'<a href="'+e(href(s,{view:id}))+'"'+(s.view===id?' aria-current="page"':'')+'>'+e(label)+'</a>').join('')+'</nav>';
 const heading={home:'Make yourself at home.',concierge:'How may we help?',requests:'Care in motion.',dining:'Enjoy every moment.',hotel:'Discover your stay.'}[s.view];
 const services='<div class="stay-services">'+service(s,'cleaning','Refresh your room')+service(s,'towels','A little extra comfort')+service(s,'maintenance','Let us take care of it')+'</div>';
 const dnd='<article class="stay-panel stay-dnd'+(data.room.dnd?' magnum-dnd-on':'')+'"><div><p class="ga-index">YOUR PRIVACY</p><h2>Do not disturb</h2><p>'+ (data.room.dnd?'Privacy mode is on.':'Privacy mode is off.')+'</p></div>'+link(href(s,{dnd:!data.room.dnd,step:-1,rating:null}),data.room.dnd?'Turn off':'Turn on','stay-button stay-outline')+'</article>';
 let body='';
 if(s.view==='home')body='<div class="stay-hero"><div><p class="ga-index">YOUR PRIVATE RETREAT</p><h2>Welcome to Ivory House.</h2><p>Room '+e(data.room.label)+' · Your digital guest experience</p>'+link(href(s,{view:'concierge'}),'Meet your concierge')+'</div>'+royalePhoto('suite',{width:800})+'</div><h2 class="stay-section-title">A little more comfort.</h2>'+services+dnd;
 if(s.view==='concierge')body='<article class="stay-panel"><p class="ga-index">PERSONAL CONCIERGE</p><h2>At your service.</h2><p>Choose a service. Review your request before confirming it in this guided experience.</p>'+services+'</article><article class="stay-panel"><p class="ga-index">YOUR SELECTION</p><h2>'+e(serviceNames[s.service])+'</h2><p>'+(data.room.dnd&&s.service==='cleaning'?'Turn off Do not disturb before requesting housekeeping.':'Try a sample service request for room '+e(data.room.label)+'.')+'</p>'+link(href(s,{view:'requests',step:data.room.dnd&&s.service==='cleaning'?-1:0,rating:null}),data.room.dnd&&s.service==='cleaning'?'Review privacy settings':'Confirm sample request')+'</article>'+dnd;
 if(s.view==='requests'){
  const progress='<ol class="stay-track">'+stages.map((x,i)=>'<li'+(i===stage?' aria-current="step"':'')+' class="'+(i<=stage?'reached':'pending')+'"><span>0'+(i+1)+'</span>'+e(['Received','Assigned','Accepted','In progress','Completed'][i])+'</li>').join('')+'</ol>';
  body='<article class="stay-panel"><p class="ga-index">SERVICE JOURNEY</p><h2>'+e(serviceNames[s.service])+'</h2><p class="magnum-stay-status" role="status">'+e(data.blocked?'Privacy mode prevents this service from progressing.':state)+'</p>'+progress+(data.blocked?link(href(s,{dnd:false,step:-1}),'Turn off privacy mode'):stage<0?link(href(s,{view:'concierge'}),'Review a request'):stage<4?link(href(s,{step:stage+1}),'Preview next service update'):link(href(s,{step:-1,rating:null,view:'concierge'}),'Restart simulation'))+'<p class="stay-note">NO REQUEST SENT · This is a fictional service timeline, not an external notification.</p></article>';
  if(stage===4)body+='<article class="stay-panel"><h2>How was your service?</h2>'+(t.rating?'<p role="status">Sample rating: '+e(t.rating)+' / 5. Thank you.</p>':'<div class="stay-ratings" aria-label="Rate sample service">'+[1,2,3,4,5].map(n=>link(href(s,{rating:n}),String(n),'stay-button stay-outline')).join('')+'</div>')+'</article>';
  body+=dnd;
 }
 if(s.view==='dining')body='<article class="stay-panel"><p class="ga-index">DINING & EXPERIENCES</p><h2>Make the stay your own.</h2><p>Explore a fictional hotel service catalogue. Prices are examples, not offers from a real property.</p><div class="stay-catalog">'+data.catalog.map(x=>'<article><h3>'+e(x.name)+'</h3><p>'+money(x.unitPrice,x.currency)+'</p>'+link(href(s,{item:x.key}),'Preview service','stay-button stay-outline')+'</article>').join('')+'</div></article>'+(data.selectedItem?'<article class="stay-panel"><h2>'+e(data.selectedItem.name)+'</h2><p>'+money(data.selectedItem.unitPrice,data.selectedItem.currency)+' · sample price</p><p>No order or payment is submitted in this experience.</p>'+link(href(s,{item:null}),'Back to services','stay-button stay-outline')+'</article>':'');
 if(s.view==='hotel')body='<article class="stay-panel"><p class="ga-index">HOTEL GUIDE</p><h2>Breakfast</h2><p>'+e(data.breakfast)+'</p><p class="stay-note">From the approved fictional hotel information.</p></article><article class="stay-panel"><h2>Reception & your stay</h2><p>Room '+e(data.room.label)+'</p><p>Actual contact details, Wi-Fi credentials and checkout policies will be provided by your hotel after verified stay access.</p>'+link(href(s,{view:'concierge'}),'Explore concierge')+'</article>';
 return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Ivory House · Guest experience</title><link rel="stylesheet" href="/styles.css"></head><body class="grand-arrival stay-experience magnum-stay"><header class="stay-header"><a href="/guest-demo" class="ga-wordmark">IVORY HOUSE<span>YOUR GUEST EXPERIENCE</span></a><a href="/experience" class="ga-link">ATELVIAN ↗</a></header><main><section class="stay-shell"><div class="magnum-stay-context"><p class="ga-kicker">FICTIONAL HOTEL · INTERACTIVE PREVIEW</p><span>ROOM '+e(data.room.label)+'</span></div><h1>'+e(heading)+'</h1>'+body+'</section></main>'+nav+'<footer>Ivory House · Powered by ATELVIAN · No live hotel or guest data.</footer></body></html>';
}
export function renderGuestUnavailable(){return '<!doctype html><html lang="en"><head><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Guest experience</title><link rel="stylesheet" href="/styles.css"></head><body class="grand-arrival stay-experience"><main><section class="stay-shell"><h1>This experience is temporarily unavailable.</h1>'+link('/experience','Explore ATELVIAN')+'</section></main></body></html>'}
