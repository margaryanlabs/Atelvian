import {commerceMedia,commercePresentation,serviceQueueHref,serviceDetailsFor,guestServiceHref,commerceJourney,serviceQuote,renderServiceQuote} from './commerce-presentation.mjs';
import {roomSignal,taskBoard,operationalFocus,renderOperationalPriorities,renderRoomCareReview} from './command-reborn.mjs';
import {renderSearchAnatomy,renderDiscoveryAnatomy,renderEvidenceContract,renderGrowthJourney,renderGrowthActions,renderAttributionCoverage,renderStructuralReview} from './magnum-growth-evidence.mjs';
// RENAISSANCE 2.0 L12–L16: projections of isolated reference engines, never production data.
import {replayStaffExperience} from './staff-experience-adapter.mjs';
import {growthPreviewData} from './growth-experience.mjs';
import {royalePhoto} from './collections-royale.mjs';
const e=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const a=(url,label,cls='ga-link')=>'<a class="'+cls+'" href="'+e(url)+'">'+e(label)+' →</a>';
const state=x=>String(x??'Not measured').replaceAll('_',' ');
const money=(n,c)=>e(c)+' '+(n/100).toFixed(2);
const metric=(label,value,note)=>'<article class="r2-command-metric"><small>'+e(label)+'</small><strong>'+e(value)+'</strong><span>'+e(note)+'</span></article>';
function choices(group,items,panels){
 return '<fieldset class="r2-choice r2-ops-choice"><legend>Explore '+e(group==='command'?'the owner workspace':group==='ops'?'room service and privacy':'growth evidence')+'</legend>'+items.map(([id],i)=>'<input type="radio" name="r2-'+group+'" id="r2-'+group+'-'+id+'"'+(i===0?' checked':'')+'>').join('')+'<div class="r2-choice-tabs">'+items.map(([id,label])=>'<label for="r2-'+group+'-'+id+'">'+e(label)+'</label>').join('')+'</div><div class="r2-choice-content">'+panels.map(([id,body])=>'<article class="r2-choice-panel r2-'+group+'-'+id+'">'+body+'</article>').join('')+'</div></fieldset>';
}
const role=(role,step=0,dnd=false)=>replayStaffExperience({role,step,dnd});
export function renderCommandShowcase(){
 const r=role('reception'),m=role('manager'),b=r.bookings;
 const ledger='<div class="r2-command-lines">'+b.map(x=>'<div><span><strong>'+e(x.arrival)+' — '+e(x.departure)+'</strong><small>'+e(x.guests)+' guests · '+e(state(x.status))+'</small></span><span><strong>'+money(x.total,x.currency)+'</strong><small>Payment: '+e(state(x.paymentStatus))+'</small></span></div>').join('')+'</div>';
 const rooms='<div class="sv-room-grid">'+r.rooms.map(x=>roomSignal(x)).join('')+'</div>';
 const board=taskBoard(m.tasks);
 const tabs=[['overview','Today'],['reservations','Reservations'],['rooms','Rooms'],['operations','Operations'],['finance','Finance'],['guests','Guests'],['team','Team'],['desk','Reception'],['care','Housekeeping'],['site','Website'],['modules','Modules']];
 const priority='<div class="ux-command-summary">'+renderOperationalPriorities(r.rooms,m.tasks)+operationalFocus(r.rooms,m.tasks)+'</div>';
 const stay=b[0];
 const panels=[['overview','<div class="magnum-command-heading"><div><p class="ga-index">HOTEL COMMAND / OVERVIEW</p><h3>Today, at Ivory House.</h3></div><span>Reference snapshot</span></div>'+priority+'<div class="r2-command-columns"><section><h3>Reservation ledger</h3>'+ledger+'</section><section><h3>Room readiness</h3>'+rooms+'</section></div>'],['reservations','<h3>Reservation ledger</h3>'+ledger+'<p>Reservation and payment are separate. Open the ledger to filter by reservation status.</p>'],['rooms','<h3>Registered room inventory</h3>'+rooms],['operations','<h3>Assigned service work</h3><p class="ga-note">Service tasks grouped by recorded state.</p>'+priority+board],['finance','<h3>Booking value, not revenue</h3><div class="magnum-finance-summary">'+metric('Confirmed booking value',b.length?money(b.filter(x=>x.status==='confirmed').reduce((sum,x)=>sum+x.total,0),b[0].currency):'Not available','Sample ledger · not cash received')+'</div>'+ledger+'<p>Recognized revenue and profit are not measured in this reference.</p>'],
 ['guests','<h3>Guest register</h3><p>Personal details withheld · Reception sample</p>'+ (stay?'<strong>'+e(stay.guests)+' guests</strong><p>'+e(stay.arrival)+' — '+e(stay.departure)+'</p>':'No stay recorded')+rooms,'/staff-demo?role=reception'],
 ['team','<h3>Service assignments</h3>'+board,'/staff-demo?role=manager'],
 ['desk','<h3>Reception</h3>'+ledger+rooms,'/staff-demo?role=reception'],
 ['care','<h3>Housekeeping</h3>'+taskBoard(role('housekeeping',1).tasks),'/staff-demo?role=housekeeping'],
 ['site','<h3>Website &amp; identity</h3><div class="fp-room"><div data-still="loggia"></div><div><strong>Ivory House</strong><p>Review the house, rooms and direct enquiry path before publication.</p>'+a('/demo/ivory-house','Open hotel')+'</div></div>','/workspace-demo?view=website'],
 ['modules','<h3>Module management</h3><p>Read-only scope · Entitlements and changes require an approved agreement.</p><dl><dt>Website</dt><dd>Concept preview</dd><dt>Growth</dt><dd>Sample report</dd><dt>Membership</dt><dd>Design study</dd></dl>','/workspace-demo?view=membership']
 ].map(([id,body,url])=>[id,body+a(url||'/workspace-demo?view='+id,'Open '+id+' workspace','ga-button')]);
 return '<div class="r2-command-stage magnum-command sovereign-command im-command-center"><div class="r2-command-top"><strong>ATELVIAN / COMMAND</strong><span>IVORY HOUSE · FICTIONAL PROPERTY</span></div><div class="r2-command-shell"><aside class="r2-command-rail">'+royalePhoto('lounge',{width:480,credit:false})+'<h3>Ivory House</h3><p>Owner workspace</p><span class="sv-command-scope">REFERENCE SNAPSHOT</span>'+a('/workspace-demo?view=website','Website & brand')+a('/growth-demo','Growth Intelligence')+a('/workspace-demo?view=membership','Membership')+a('/staff-demo','Staff workspace')+'</aside><details class="im-command-more"><summary>More workspaces</summary><div>'+a('/workspace-demo?view=website','Website & brand')+a('/growth-demo','Growth Intelligence')+a('/workspace-demo?view=membership','Membership')+a('/staff-demo','Staff workspace')+'</div></details>'+choices('command',tabs,panels)+'</div></div><p class="ga-note">The staff example shows assigned tasks. The owner workspace opens a separate sample with a new request. No live hotel, occupancy forecast or revenue claims.</p>';
}
export function renderOperationsShowcase(){
 const tabs=[['assigned','Assigned'],['accepted','Accepted'],['progress','In progress'],['complete','Completed'],['privacy','Privacy mode']];
 const timeline=['assigned','accepted','in_progress','completed'];
 const panels=tabs.map(([id],i)=>{
  const dnd=id==='privacy',step=dnd?2:i,m=role('housekeeping',step,dnd),r=role('reception',step,dnd),t=m.tasks.find(x=>x.kind==='cleaning'),room=r.rooms[0];
  const policy='<div class="sv-room-policy"><strong>'+(dnd?'Privacy takes priority':'Service workflow')+'</strong><p>'+(dnd?'Do not disturb is active. Do not enter.':'Occupancy, readiness and service progress are independent.')+'</p></div>';
  const inspection='<div class="sv-room-inspection">'+(dnd?policy:'')+roomSignal({...room,dnd},{taskStatus:t.status})+(dnd?'':policy)+'</div>';
  const summary='<div class="im-room-care-summary"><small>HOUSEKEEPING TASK</small><strong>'+e(state(t.status))+'</strong><span>'+(dnd?'Entry prohibited by privacy mode':'Follow hotel service procedure')+'</span></div>';
  const track='<ol class="magnum-ops-timeline">'+timeline.map((status,j)=>'<li class="'+(j<=timeline.indexOf(t.status)?'magnum-reached':'')+'"'+(status===t.status?' aria-current="step"':'')+'><span>0'+(j+1)+'</span>'+e(state(status))+'</li>').join('')+'</ol>';
  const detail=dnd?'<p class="ux-policy-reason">Privacy mode prevents ordinary service from starting. The staff sample retains the accepted task. The guest sample blocks a new cleaning request.</p>':'';
  const staff=a('/staff-demo?role=housekeeping&step='+step+'&dnd='+(dnd?1:0),'Open staff simulation','ga-button');
  const guest=a('/guest-demo?view=requests&service=cleaning&step='+(dnd?2:step+1)+'&dnd='+(dnd?1:0),'Open guest simulation');
  return [id,'<div class="r2-ops-pair">'+inspection+'<div class="r2-ops-detail">'+summary+track+renderRoomCareReview({...room,dnd},t.status)+detail+'<div class="ux-care-links">'+staff+guest+'</div></div></div>'];
 });
 return '<div class="r2-operations-stage magnum-operations sovereign-operations im-living-hotel"><div class="magnum-ops-header"><span>LIVING HOTEL / ROOM CARE</span><span>ISOLATED SCENARIO</span></div>'+choices('ops',tabs,panels)+'</div><p class="ga-note">One registered room in this isolated sample, not a complete floor inventory. Guest and staff simulations replay independently.</p>';
}
export function renderCommerceShowcase(){
 const {orders,catalog}=role('restaurant');
 const options=catalog.map(item=>'<option value="'+e(item.key)+'">'+e(item.name)+'</option>').join('');
 const quantities=Array.from({length:10},(_,i)=>i+1);
 const quantity=quantities.map(n=>'<option value="'+n+'">'+n+'</option>').join('');
 // The CSP forbids page scripts. Project only the finite choices accepted by serviceQuote.
 const totals=catalog.map(item=>'<span data-service="'+e(item.key)+'"><small>'+money(item.unitPrice,item.currency)+' per unit</small>'+quantities.map(n=>{
  const quote=serviceQuote(item,n);
  return '<strong data-quantity="'+n+'">'+money(quote.total,quote.currency)+'</strong>';
 }).join('')+'</span>').join('');
 const selection='<form class="mj-commerce-selection" method="get" action="/guest-demo#service-review"><input type="hidden" name="view" value="dining">'+
  '<label>Choose a sample service<select id="ux-item" name="item">'+options+'</select></label><label>Sample quantity<select id="ux-quantity" name="quantity">'+quantity+'</select></label>'+
  '<output class="ux-total" for="ux-item ux-quantity" aria-live="polite"><span>Illustrative total</span>'+totals+'</output>'+
  '<button class="ga-button" type="submit">Review sample selection →</button><p>Review the selection in Guest Space. No order or payment is submitted.</p></form>';
 const catalogCards=catalog.map(item=>{
  const {tag,copy}=commercePresentation(item.key),details=serviceDetailsFor(item.key);
  return '<article class="im-service-card" data-service="'+e(item.key)+'">'+commerceMedia(item.key)+'<div class="im-service-card-copy"><p class="ga-index">'+e(tag)+'</p><h3>'+e(item.name)+'</h3><p>'+e(copy)+'</p><strong class="magnum-commerce-price">'+money(item.unitPrice,item.currency)+' <small>'+e(details.unit)+'</small></strong><p class="im-service-condition">'+e(details.condition)+'</p>'+a(guestServiceHref(item.key),'Preview one unit')+'</div></article>';
 }).join('');
 const ledger=orders.map(o=>'<div><strong>'+e(o.name)+'</strong><span class="r2-command-state">'+e(state(o.status))+'</span>'+renderServiceQuote(o,o.quantity)+'</div>').join('');
 return '<div class="magnum-commerce sovereign-commerce im-commerce-luxury"><div class="ux-commerce">'+
  '<div class="ux-service-selector"><p class="ga-index">GUEST TO HOTEL / GUIDED COMMERCE</p><h3>Choose a service.</h3>'+commerceJourney(0)+selection+'</div>'+
  '<div class="r2-commerce-grid" aria-live="polite">'+catalogCards+'</div></div>'+
  '<details class="ux-example-order"><summary>Inspect a separate sample order · Breakfast for two</summary><div>'+ledger+'<p>Order value is not collected payment or recognized revenue.</p>'+a(serviceQueueHref('breakfast'),'Open dining workspace','ga-button')+'</div></details>'+
  '<p class="ga-note">Editorial service references and original illustrations, sample services and prices. No real order, payment or fiscal receipt.</p></div>';
}

export function renderGrowthShowcase(){
 const {passport:p,distribution:d}=growthPreviewData();
 const channels='<div class="r2-channel-bars">'+d.channels.filter(x=>x.count>0).map(x=>'<div><span>'+e(state(x.channel))+'</span><meter aria-label="'+e(state(x.channel))+' confirmed reservations" min="0" max="'+Math.max(1,d.confirmedCount)+'" value="'+x.count+'">'+x.count+'</meter><strong>'+x.count+'</strong></div>').join('')+'</div>';
 const tabs=[['overview','Overview'],['search','AURORA / SEO'],['ai','HORIZON / GEO'],['direct','Direct business'],['actions','Action plan']];
 const panels=[
 ['overview','<div class="im-growth-overview"><div><p class="ga-index">HOTEL AI PASSPORT / IVORY HOUSE</p><h3>Start with the hotel’s identity.</h3><p>Verify the address and contact details before publishing. '+p.audit.pageCount+' sample pages reviewed. No live search or AI observations.</p>'+a('/growth-demo?view=overview','Open Growth Intelligence','ga-button')+'</div><div class="im-growth-readiness"><small>DIRECT SHARE / SAMPLE LEDGER</small><strong>'+(d.directShare===null?'Not measured':Math.round(d.directShare*100)+'%')+'</strong><p>'+d.directCount+' of '+d.confirmedCount+' fictional reservations · '+d.unknownCount+' unknown source</p></div></div>'+renderGrowthJourney(p)],
 ['search',renderSearchAnatomy()+renderStructuralReview(p)+a('/growth-demo?view=seo','Explore technical audit','ga-button')],
 ['ai',renderDiscoveryAnatomy()+renderEvidenceContract()+a('/growth-demo?view=discovery','Explore AI Discovery','ga-button')],
 ['direct','<div class="magnum-direct-heading"><h3>Where reservations originate.</h3><p>Count of confirmed reservations, not share of revenue.</p></div>'+renderAttributionCoverage(d)+channels+'<div class="magnum-attribution-summary">'+metric('Direct reservations',d.directCount,'Website, phone and walk-in')+metric('Unknown source',d.unknownCount,'Attribution incomplete')+'</div><p>'+d.confirmedCount+' fictional confirmed reservations. No actual conversion rate measured.</p>'+a('/growth-demo?view=direct','Explore attribution','ga-button')],
 ['actions','<h3>What to improve before publication.</h3>'+renderGrowthActions(p)+a('/growth-demo?view=report','Review action plan','ga-button')]
 ];
 return '<div class="r2-growth-stage magnum-growth sovereign-growth im-growth-command"><div class="r2-command-top"><strong>AURORA + HORIZON / GROWTH INTELLIGENCE</strong><span>SAMPLE AUDIT · NO LIVE CONNECTION</span></div><div class="r2-growth-inner">'+choices('growth',tabs,panels)+'</div></div><p class="ga-note">Readiness is not ranking. Search and AI examples explain evidence requirements, not actual provider results or endorsements.</p>';
}
