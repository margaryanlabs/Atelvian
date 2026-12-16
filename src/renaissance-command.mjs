import {commerceMedia,commercePresentation,serviceQueueHref} from './commerce-presentation.mjs';
import {roomSignal,taskBoard} from './command-reborn.mjs';
import {renderSearchAnatomy,renderDiscoveryAnatomy,renderEvidenceContract,renderGrowthJourney} from './magnum-growth-evidence.mjs';
// RENAISSANCE 2.0 L12–L16: projections of isolated reference engines, never production data.
import {replayStaffExperience} from './staff-experience-adapter.mjs';
import {growthPreviewData} from './growth-experience.mjs';
import {royalePhoto} from './collections-royale.mjs';
const e=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const a=(url,label,cls='ga-link')=>'<a class="'+cls+'" href="'+e(url)+'">'+e(label)+' ↗</a>';
const state=x=>String(x??'Not measured').replaceAll('_',' ');
const money=(n,c)=>e(c)+' '+(n/100).toFixed(2);
const metric=(label,value,note)=>'<article class="r2-command-metric"><small>'+e(label)+'</small><strong>'+e(value)+'</strong><span>'+e(note)+'</span></article>';
function choices(group,items,panels){
 return '<fieldset class="r2-choice r2-ops-choice"><legend>Explore '+e(group==='command'?'the owner workspace':group==='ops'?'room service and privacy':'growth evidence')+'</legend>'+items.map(([id],i)=>'<input type="radio" name="r2-'+group+'" id="r2-'+group+'-'+id+'"'+(i===0?' checked':'')+'>').join('')+'<div class="r2-choice-tabs">'+items.map(([id,label])=>'<label for="r2-'+group+'-'+id+'">'+e(label)+'</label>').join('')+'</div><div class="r2-choice-content">'+panels.map(([id,body])=>'<article class="r2-choice-panel r2-'+group+'-'+id+'">'+body+'</article>').join('')+'</div></fieldset>';
}
const role=(role,step=0,dnd=false)=>replayStaffExperience({role,step,dnd});
const taskRows=tasks=>'<div class="r2-command-lines">'+tasks.map(t=>'<div><span><strong>'+e(t.kind)+'</strong><small>Room '+e(t.room)+'</small></span><span class="r2-command-state">'+e(state(t.status))+'</span></div>').join('')+'</div>';
export function renderCommandShowcase(){
 const r=role('reception'),m=role('manager'),b=r.bookings;
 const metrics='<div class="r2-command-metrics">'+metric('Confirmed reservations',b.filter(x=>x.status==='confirmed').length,'Sample reservation ledger')+metric('Registered rooms',r.rooms.length,'Sample inventory')+metric('Active stays',r.rooms.filter(x=>x.occupied).length,'Registered rooms only')+metric('Open requests',m.summary.open,'Service engine')+'</div>';
 const ledger='<div class="r2-command-lines">'+b.map(x=>'<div><span><strong>'+e(x.arrival)+' — '+e(x.departure)+'</strong><small>'+e(x.guests)+' guests · '+e(state(x.status))+'</small></span><span><strong>'+money(x.total,x.currency)+'</strong><small>Payment: '+e(state(x.paymentStatus))+'</small></span></div>').join('')+'</div>';
 const rooms='<div class="sv-room-grid">'+r.rooms.map(x=>roomSignal(x)).join('')+'</div>';
 const board=taskBoard(m.tasks);
 const tabs=[['overview','Today'],['reservations','Reservations'],['rooms','Rooms'],['operations','Operations'],['finance','Finance']];
 const panels=[['overview','<div class="magnum-command-heading"><div><p class="ga-index">HOTEL COMMAND / OVERVIEW</p><h3>Today, at Ivory House.</h3></div><span>Reference snapshot</span></div>'+metrics+'<div class="r2-command-columns"><section><h3>Service attention</h3>'+taskRows(m.tasks)+'</section><section><h3>Room readiness</h3>'+rooms+'</section></div>'],['reservations','<h3>Reservation ledger</h3>'+ledger],['rooms','<h3>Registered room inventory</h3>'+rooms],['operations','<h3>Assigned service work</h3><p class="ga-note">Service tasks grouped by recorded state.</p>'+board],['finance','<h3>Booking value, not revenue</h3><div class="magnum-finance-summary">'+metric('Confirmed booking value',b.length?money(b.filter(x=>x.status==='confirmed').reduce((sum,x)=>sum+x.total,0),b[0].currency):'Not available','Sample ledger · not cash received')+'</div>'+ledger+'<p>Recognized revenue and profit are not measured in this reference.</p>']].map(([id,body])=>[id,body+a('/workspace-demo?view='+id,'Open '+id+' workspace','ga-button')]);
 return '<div class="r2-command-stage magnum-command sovereign-command"><div class="r2-command-top"><strong>ATELVIAN / COMMAND</strong><span>IVORY HOUSE · FICTIONAL PROPERTY</span></div><div class="r2-command-shell"><aside class="r2-command-rail">'+royalePhoto('lounge',{width:480,credit:false})+'<h3>Ivory House</h3><p>Owner workspace</p><span class="sv-command-scope">REFERENCE SNAPSHOT</span>'+a('/workspace-demo?view=website','Website & brand')+a('/growth-demo','Growth Intelligence')+a('/workspace-demo?view=membership','Membership')+a('/staff-demo','Staff workspace')+'</aside>'+choices('command',tabs,panels)+'</div></div><p class="ga-note">Calculated from isolated reference reservation, room and service engines. No live hotel, occupancy forecast or revenue claims.</p>';
}
export function renderOperationsShowcase(){
 const tabs=[['assigned','Assigned'],['accepted','Accepted'],['progress','In progress'],['complete','Completed'],['privacy','Privacy mode']];
 const timeline=['assigned','accepted','in_progress','completed'];
 const panels=tabs.map(([id],i)=>{
  const dnd=id==='privacy',step=dnd?2:i,m=role('housekeeping',step,dnd),r=role('reception',step,dnd),t=m.tasks.find(x=>x.kind==='cleaning'),room=r.rooms[0];
  return [id,'<div class="r2-ops-pair"><div class="sv-room-inspection"><div class="sv-room-inspection-title"><span>01 / ROOM STATE</span><span>REFERENCE</span></div>'+roomSignal({...room,dnd},{taskStatus:t.status})+'<div class="sv-room-policy"><strong>'+ (dnd?'Privacy takes priority':'Service workflow')+'</strong><p>'+ (dnd?'Do not disturb is active. Do not enter.':'Occupancy, readiness and service progress are independent.')+'</p></div></div><div class="r2-ops-detail"><p class="ga-index">HOUSEKEEPING / SERVICE STATE</p><h3>'+e(state(t.status))+'</h3><p>'+(dnd?'Privacy mode prevents ordinary service from starting. The staff sample retains the accepted task; the guest sample blocks a new cleaning request.':'Explore the service state from the existing isolated operations engine.')+'</p><ol class="magnum-ops-timeline">'+timeline.map((status,j)=>'<li class="'+(j<=timeline.indexOf(t.status)?'magnum-reached':'')+'"'+(status===t.status?' aria-current="step"':'')+'><span>0'+(j+1)+'</span>'+e(state(status))+'</li>').join('')+'</ol>'+a('/staff-demo?role=housekeeping&step='+step+'&dnd='+(dnd?1:0),'Open staff simulation','ga-button')+' '+a('/guest-demo?view=requests&service=cleaning&step='+(dnd?2:step+1)+'&dnd='+(dnd?1:0),'Open guest simulation')+'</div></div>'];
 });
 return '<div class="r2-operations-stage magnum-operations sovereign-operations"><div class="magnum-ops-header"><span>LIVING HOTEL / ROOM CARE</span><span>ISOLATED SCENARIO</span></div>'+choices('ops',tabs,panels)+'</div><p class="ga-note">One registered room in this isolated sample, not a complete floor inventory. Guest and staff simulations replay independently.</p>';
}
export function renderCommerceShowcase(){
 const {orders,catalog}=role('restaurant');
 return '<div class="magnum-commerce sovereign-commerce"><div class="r2-commerce-grid">'+catalog.map(item=>{
  const {tag,copy}=commercePresentation(item.key);
  return '<article>'+commerceMedia(item.key)+'<div><p class="ga-index">'+e(tag)+'</p><h3>'+e(item.name)+'</h3><p>'+e(copy)+'</p><strong class="magnum-commerce-price">'+money(item.unitPrice,item.currency)+' <small>sample price / unit</small></strong>'+a('/guest-demo?view=dining&item='+item.key,'Preview service','ga-button')+'</div></article>';
 }).join('')+'</div><div class="r2-commerce-queue"><div><p class="ga-index">GUEST TO HOTEL / GUIDED COMMERCE</p><h3>Every detail, delivered.</h3><p>Select a service and quantity in the guest preview, then inspect the same illustrative order in a separate staff replay.</p><ol class="magnum-commerce-flow sv-commerce-flow"><li>01 · Select a service</li><li>02 · Review sample total</li><li>03 · Inspect reference queue</li></ol>'+a(serviceQueueHref('breakfast'),'Open dining workspace','ga-button')+'</div><div><p class="ga-index">REFERENCE ORDER LEDGER</p><div class="r2-command-lines">'+orders.map(o=>'<div><span><strong>'+e(o.name)+'</strong><small>'+e(o.quantity)+' × '+money(o.unitPrice,o.currency)+'</small><small>Order value: '+money(o.quantity*o.unitPrice,o.currency)+'</small></span><span class="r2-command-state">'+e(state(o.status))+'</span></div>').join('')+'</div><p class="ga-note">Order value is not collected payment or recognized revenue.</p></div></div><p class="ga-note">Editorial service references and original illustrations, sample services and prices. No real order, payment or fiscal receipt.</p></div>';
}

export function renderGrowthShowcase(){
 const {passport:p,distribution:d}=growthPreviewData(),checks='<div class="r2-evidence-list">'+p.checks.map(x=>'<div><span class="r2-evidence-mark">'+(x.ready?'✓':'○')+'</span><span><strong>'+e(x.title)+'</strong><small>'+e(x.detail)+'</small></span><span>'+ (x.ready?'Ready in sample':'Needs attention')+'</span></div>').join('')+'</div>';
 const metrics='<div class="r2-command-metrics">'+metric('Website readiness',p.readyCount+' / '+p.totalChecks,'Structural checklist')+metric('Reviewed pages',p.audit.pageCount,'Sample SiteSpec')+metric('Direct share',d.directShare===null?'Not measured':Math.round(d.directShare*100)+'%','Fictional ledger')+metric('Live visibility','Not connected','No verified provider observations')+'</div>';
 const channels='<div class="r2-channel-bars">'+d.channels.filter(x=>x.count>0).map(x=>'<div><span>'+e(state(x.channel))+'</span><meter min="0" max="'+Math.max(1,d.confirmedCount)+'" value="'+x.count+'">'+x.count+'</meter><strong>'+x.count+'</strong></div>').join('')+'</div>';
 const tabs=[['search','Search / SEO'],['ai','AI Discovery / GEO'],['direct','Direct business'],['actions','Action plan']];
 const panels=[
 ['search',renderSearchAnatomy()+checks+a('/growth-demo?view=seo','Explore technical audit','ga-button')],
 ['ai',renderDiscoveryAnatomy()+renderEvidenceContract()+a('/growth-demo?view=discovery','Explore AI Discovery','ga-button')],
 ['direct','<div class="magnum-direct-heading"><h3>Where reservations originate.</h3><p>Count of confirmed reservations, not share of revenue.</p></div>'+channels+'<div class="magnum-attribution-summary">'+metric('Direct reservations',d.directCount,'Website, phone and walk-in')+metric('Unknown source',d.unknownCount,'Attribution incomplete')+'</div><p>'+d.confirmedCount+' fictional confirmed reservations. No actual conversion rate measured.</p>'+a('/growth-demo?view=direct','Explore attribution','ga-button')],
 ['actions','<h3>What to improve before publication.</h3>'+checks+a('/growth-demo?view=report','Review action plan','ga-button')]
 ];
 return '<div class="r2-growth-stage magnum-growth sovereign-growth"><div class="r2-command-top"><strong>AURORA + HORIZON / GROWTH INTELLIGENCE</strong><span>SAMPLE AUDIT · NO LIVE CONNECTION</span></div><div class="r2-growth-inner">'+renderGrowthJourney(p)+metrics+choices('growth',tabs,panels)+'</div></div><p class="ga-note">Readiness is not ranking. Search and AI examples explain evidence requirements, not actual provider results or endorsements.</p>';
}
