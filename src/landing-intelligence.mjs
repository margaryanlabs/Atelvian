// Living Intelligence: accessible native disclosure controls; all data are isolated reference scenarios.
import {royalePhoto,royaleDirection} from './collections-royale.mjs';
import {studioState} from './architect-studio.mjs';
import {growthPreviewData} from './growth-experience.mjs';
const e=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const link=(url,label,cls='li-link')=>'<a class="'+cls+'" href="'+e(url)+'">'+e(label)+' <span aria-hidden="true">↗</span></a>';
const header=(name,caption)=>'<div class="li-window-head"><strong>'+e(name)+'</strong><span>'+e(caption)+'</span></div>';
const disclosure=(group,label,body,open=false)=>'<details name="li-'+group+'" class="li-disclosure"'+(open?' open':'')+'><summary>'+e(label)+'<span aria-hidden="true">+</span></summary><div class="li-reveal">'+body+'</div></details>';
const note=text=>'<p class="li-note">'+e(text)+'</p>';
export function renderArchitectStory(){
 const d=royaleDirection('signature');
 const state=studioState('collection=signature&direction=editorial');
 const params=new URLSearchParams({collection:state.collection,direction:state.layout,page:'home',title:d.headline});
 return `<div class="av-atelier">
  <div class="av-brief">
   <p class="ga-kicker">IVORY HOUSE &nbsp; / &nbsp; CONCEPT STUDY</p>
   <ol>
    <li><strong>Choose a direction</strong><p>Signature pairs warm stone with quiet, editorial type.</p></li>
    <li><strong>Find the light</strong><p>The lobby sets the tone. A glimpse of a suite brings the guest closer.</p></li>
    <li><strong>Shape the identity</strong><p>Ivory, oak and deep olive carry through from the rooms to the page.</p></li>
    <li><strong>See it on the page</strong><p>${link('/demo/ivory-house','Explore Ivory House')}</p></li>
   </ol>
   ${link('/composer-demo?'+params,'Open ARCHITECT','ga-button')}
   ${link('/experience?studio=architect#l03','Compare guided directions','ga-link')}
  </div>
  <div class="av-board">
   <div class="av-print">${royalePhoto(d.hero,{credit:false,describe:true})}
    <div><small>IVORY HOUSE</small><em>${e(d.headline)}</em></div>
   </div>
   <div class="av-sample">${royalePhoto(d.interior,{credit:false,describe:true})}</div>
   <div class="av-swatches" aria-hidden="true"><i></i><i></i><i></i></div>
  </div>
 </div>`;
}
export function renderLivingArchitect(){
 const choices=[
 {collection:'signature',direction:'editorial',label:'Signature',headline:'Warm stone. Quiet confidence.',reason:'An editorial hotel identity with calm typography, generous photography and an understated reservation journey.',palette:['#F6F3ED','#DDD1BF','#142C25','#C5AA7D'],composition:'Editorial split',materials:['Travertine','Natural oak','Brushed champagne'],interior:'suite',section:'A place to slow down.',type:'Serif / airy'},
 {collection:'heritage',direction:'immersive',label:'Heritage',headline:'History, made personal.',reason:'A layered composition built around the property’s architectural character, warm materials and a sense of place.',palette:['#EEE2CC','#A98762','#524238','#F9F4E8'],composition:'Framed courtyard',materials:['Aged stone','Warm timber','Linen'],interior:'classicRoom',section:'A story in every detail.',type:'Serif / classical'},
 {collection:'metropolitan',direction:'gallery',label:'Metropolitan',headline:'A sharper urban rhythm.',reason:'A structured city-hotel identity with strong contrast, bold typography and a concise gallery-led journey.',palette:['#202020','#F4F1EA','#68777D','#BDA68B'],composition:'Asymmetric gallery',materials:['Dark metal','Glass','Urban stone'],interior:'urbanRoom',section:'A new perspective.',type:'Sans / geometric'}
 ];
 const inputs=choices.map(({collection},i)=>'<input type="radio" name="li-architect" id="r2-direction-'+e(collection)+'"'+(i===0?' checked':'')+'>').join('');
 const labels=choices.map(({collection,label,composition},i)=>'<label for="r2-direction-'+e(collection)+'"><small>0'+(i+1)+'</small><strong>'+e(label)+'</strong><span>'+e(composition)+'</span></label>').join('');
 const panels=choices.map(({collection,direction,label,headline,reason,palette,composition,materials,interior,section,type})=>{
  const state=studioState('collection='+collection+'&direction='+direction),d=royaleDirection(state.collection);
  const url='/composer-demo?'+new URLSearchParams({collection:state.collection,direction:state.layout,page:'home',title:d.headline}).toString();
  const swatches=palette.map((hex,i)=>'<span class="magnum-swatch '+e(collection)+'-swatch-'+i+'"><span aria-hidden="true"></span><small>'+e(hex)+'</small></span>').join('');
  const mobileUrl=url+'&device=mobile';
  return '<article class="r2-canvas-panel r2-canvas-'+e(collection)+' sovereign-direction"><div class="im-design-canvas"><div class="sovereign-canvas-chrome"><span aria-hidden="true">● ● ●</span><span>ivoryhouse.example</span><span>CONCEPT</span></div><div class="r2-canvas-nav"><span>IVORY HOUSE <small>'+e(label.toUpperCase())+'</small></span><span>HOME · ROOMS · RESERVE</span></div><div class="r2-canvas-hero">'+royalePhoto(d.hero,{width:1000,credit:false})+'<div class="r2-canvas-title"><small>'+e(label.toUpperCase())+' COLLECTION</small><h3>'+e(d.headline)+'</h3><p>'+e(d.materials)+'</p>'+link(url,'Continue this design','li-primary')+'</div></div><div class="sovereign-canvas-secondary"><div><small>THE STAY / 02</small><h4>'+e(section)+'</h4><p>Rooms, experiences and a direct reservation journey, under one identity.</p></div>'+royalePhoto(interior,{width:480,credit:false})+'</div></div><div class="magnum-design-notes sovereign-design-board"><div><p class="im-inspector-kicker">DESIGN INTELLIGENCE</p><small>DESIGN DIRECTION / '+e(label.toUpperCase())+'</small><h4>'+e(headline)+'</h4><p>'+e(reason)+'</p><dl class="sovereign-design-spec"><div><dt>Composition</dt><dd>'+e(composition)+'</dd></div><div><dt>Typography</dt><dd>'+e(type)+'</dd></div></dl></div><div><p class="im-inspector-kicker">PALETTE &amp; MATERIALS</p><div class="magnum-palette" aria-label="Suggested colour palette">'+swatches+'</div><div class="sovereign-material-list" aria-label="Suggested materials">'+materials.map(m=>'<span>'+e(m)+'</span>').join('')+'</div></div></div><div class="r2-canvas-footer"><span>Website concept · Desktop reference</span>'+link(mobileUrl,'Mobile preview')+link(url,'Open full studio')+'</div></article>';
 }).join('');
 const views=[['brief','Brief'],['preview','Preview'],['design','Design']];
 const viewInputs=views.map(([id],i)=>'<input class="im-architect-mode" type="radio" name="im-architect-mode" id="im-architect-'+id+'"'+(i===1?' checked':'')+'>').join('');
 const viewTabs='<div class="im-architect-tabs">'+views.map(([id,label])=>'<label for="im-architect-'+id+'">'+label+'</label>').join('')+'</div>';
 return '<div class="li-window r2-studio magnum-studio sovereign-studio im-architect">'+header('Architect / Concept Studio','Guided concept · No live AI response')+'<div class="magnum-studio-progress" aria-label="Guided studio steps"><span>01 / Brief</span><strong>02 / Explore directions</strong><span>03 / Continue in studio</span></div><fieldset class="im-architect-workspace"><legend>Choose a studio workspace</legend>'+viewInputs+viewTabs+'<div class="r2-studio-grid"><div class="r2-dialog"><p class="im-inspector-kicker">01 / SAMPLE HOTEL BRIEF</p><div class="sovereign-studio-brief"><div class="magnum-dialog-person"><span class="magnum-avatar" aria-hidden="true">Y</span><span class="li-label">YOUR REQUEST</span></div><blockquote>I run a boutique hotel. I want an exceptional website, direct reservations and a more personal guest experience.</blockquote></div><div class="magnum-dialog-person"><span class="magnum-avatar magnum-avatar-ai" aria-hidden="true">A</span><span class="li-label">ARCHITECT · GUIDED EXAMPLE</span></div><dl class="im-brief-facts"><div><dt>Property</dt><dd>Independent boutique</dd></div><div><dt>Identity</dt><dd>Editorial hospitality</dd></div><div><dt>Guest journey</dt><dd>Discover · Reserve · Stay</dd></div></dl><div class="magnum-dialog-answer"><p>Three possible identities. One connected guest journey.</p><p class="mj-architect-brief-hint">In the full studio, choose your property type and design priority, then refine the concept.</p><p>Explore how the brief translates into a composition, palette and website structure.</p></div><div class="sovereign-brief-steps"><details open><summary>01 · Understand the hotel</summary><p>Boutique property · Editorial quality · Direct relationship with the guest.</p></details><details><summary>02 · Shape the identity</summary><p>Choose a direction to see its suggested materials, typography, palette and actual visual composition.</p></details><details><summary>03 · Refine the concept</summary><p>Open the full studio to change pages, edit the headline, compare a draft or preview the mobile layout.</p></details></div>'+link('/composer-demo','Edit brief in Architect Studio','li-primary')+note('Scripted demonstration, not a live AI conversation. No draft is saved or published here.')+'</div><fieldset class="r2-studio-selection"><legend>Choose your design direction</legend>'+inputs+'<div class="r2-studio-tabs">'+labels+'</div><div class="r2-canvas">'+panels+'</div></fieldset></div></fieldset></div>';
}
export function renderLivingWebsite(){
 return '<div class="li-window li-web">'+header('IVORY HOUSE','Website concept')+'<div class="li-web-nav"><strong>IVORY HOUSE</strong><span>STAY · DISCOVER</span></div>'+royalePhoto('lounge',{width:1000,credit:false})+'<div class="li-web-copy"><h3>The art of quiet arrivals.</h3><p>A private design reference. Explore a complete navigation system before publishing.</p><div class="li-links">'+link('/demo/ivory-house','Visit concept','li-primary')+link('/demo/ivory-house?page=rooms','Explore rooms')+'</div></div></div>';
}
export function renderLivingGuest(){
 const items=[
 ['My stay','<p>Room 204 · Ivory House</p><h3>Welcome to your private retreat.</h3>'+link('/guest-demo?view=home','Open my stay')],
 ['Housekeeping','<p>Choose a service, review it and follow a sample request through completion.</p>'+link('/guest-demo?view=concierge&service=cleaning','Review cleaning request')],
 ['Dining','<p>Explore the hotel’s fictional breakfast, transfer and late checkout catalog.</p>'+link('/guest-demo?view=dining','Explore services')],
 ['My requests','<p>Follow a sample housekeeping request through the guest and staff workflow.</p>'+link('/guest-demo?view=requests&service=cleaning&step=0','Track sample request')]
 ];
 return '<div class="li-guest-grid"><div class="li-phone"><div class="li-phone-notch" aria-hidden="true"></div><div class="li-phone-screen"><div class="li-phone-header"><small>IVORY HOUSE</small><span>ROOM 204</span></div>'+royalePhoto('suite',{width:480,credit:false})+'<div class="li-phone-body"><h3>Make yourself at home.</h3>'+items.map(([label,body],i)=>disclosure('guest',label,body,i===0)).join('')+'</div><div class="li-phone-foot">YOUR STAY · SAMPLE</div></div></div><div><p class="li-label">A HOTEL IN YOUR HAND</p><h3 class="li-feature-heading">Everything they need. Nothing to download.</h3><p>Hotel-branded guest access, services, approved information and request tracking in one place.</p>'+note('Tap a section inside the phone. Sample room only; no real service is requested.')+link('/guest-demo','Explore the full guest experience','li-primary')+'</div></div>';
}
export function renderLivingConcierge(){
 const cases=[
 ['When is breakfast?','Breakfast is served from 07:00 to 10:00 in the fictional Ivory House guide.','/guest-demo?view=hotel','Open hotel guide'],
 ['Could you clean my room?','Review the housekeeping request before confirming the guided scenario.','/guest-demo?view=concierge&service=cleaning','Review sample request'],
 ['Could I have fresh towels?','Choose the fresh towels service and review it in your guest space.','/guest-demo?view=concierge&service=towels','Review sample request']
 ];
 return '<div class="li-window li-concierge">'+header('Personal Concierge','Example conversations')+'<div class="li-concierge-body">'+cases.map(([question,answer,url,label],i)=>disclosure('concierge',question,'<div class="li-answer"><span class="li-orb" aria-hidden="true">✧</span><div><span class="li-label">CONCIERGE · SAMPLE</span><p>'+e(answer)+'</p>'+link(url,label)+'</div></div>',i===0)).join('')+note('Illustrative answers and links to a deterministic guided experience. No live model or hotel contact.')+'</div></div>';
}
export function renderLivingCommand(){
 const views=[
 ['Overview','overview','Today, at your hotel.','See the fictional property’s setup and service overview.'],
 ['Reservations','reservations','Your reservation journey.','Review sample reservations and independent payment status.'],
 ['Rooms','rooms','Every room, considered.','Inspect room readiness and privacy status in the reference property.'],
 ['Operations','operations','Care in motion.','Review sample service requests and progress.'],
 ['Finance','finance','Clarity in every transaction.','See sample cash and booking records; no profit forecast.'],
 ['Website & brand','website','A presence of your own.','Explore the hotel’s digital identity and private draft.']
 ];
 return '<div class="li-window li-command">'+header('Owner Command','Ivory House · Fictional property')+'<div class="li-command-grid"><div class="li-command-side"><small>YOUR HOTEL</small><strong>IVORY HOUSE</strong>'+views.map(([label,key])=>link('/workspace-demo?view='+key,label)).join('')+'</div><div class="li-command-main"><p class="li-label">YOUR WORKSPACE</p><h3>Today, at your hotel.</h3><div class="li-command-modules">'+views.map(([label,key,title,copy])=>'<article><small>'+e(label)+'</small><h4>'+e(title)+'</h4><p>'+e(copy)+'</p>'+link('/workspace-demo?view='+key,'Explore')+'</article>').join('')+'</div>'+note('Open a workspace to see calculated reference data. No live hotel metrics on this landing page.')+'</div></div></div>';
}
export function renderLivingGrowth(){
 const data=growthPreviewData(),p=data.passport,d=data.distribution;
 const checks=p.checks.map(x=>'<li><span class="li-check '+(x.ready?'li-check-ready':'')+'" aria-hidden="true">'+(x.ready?'✓':'○')+'</span><div><strong>'+e(x.title)+'</strong><small>'+e(x.detail)+'</small></div></li>').join('');
 const channels=d.channels.filter(c=>c.count>0).map(c=>'<li><span>'+e(c.channel.replaceAll('_',' '))+'</span><strong>'+e(c.count)+'</strong></li>').join('');
 return '<div class="li-window li-growth">'+header('Growth Intelligence','Illustrative structural report')+'<div class="li-growth-body"><div class="li-growth-summary"><article><small>READINESS</small><strong>'+e(p.readyCount)+' / '+e(p.totalChecks)+'</strong><span>Sample checklist</span></article><article><small>DIRECT SHARE</small><strong>'+e(d.directShare===null?'Not measured':Math.round(d.directShare*100)+'%')+'</strong><span>Fictional ledger · '+e(d.confirmedCount)+' bookings</span></article><article><small>AI VISIBILITY</small><strong>—</strong><span>Not connected</span></article></div>'+disclosure('growth','Website readiness','<ul class="li-checklist">'+checks+'</ul>'+link('/growth-demo?view=seo','Explore SEO audit'),true)+disclosure('growth','Direct booking sources','<ul class="li-source-list">'+channels+'</ul>'+link('/growth-demo?view=direct','Explore sample attribution'))+disclosure('growth','AI Discovery / PROMPTENCE','<p>Live AI mentions, citations and ranking are not measured. PROMPTENCE integration requires separate activation.</p>'+link('/growth-demo?view=discovery','Explore AI Discovery'))+note('Derived from the existing fictional growth fixture. Not actual traffic, revenue, ranking or guaranteed results.')+'</div></div>';
}
