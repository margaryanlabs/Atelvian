import {viewports,deviceName,brandStudy} from './signature-workspace.mjs';
import {renderPrivilegeCard} from './signature-return.mjs';
import {royalePhoto,royaleDirection,editorialPagePhoto} from './collections-royale.mjs';
// Controlled, stateless creative studio. Real customer writes remain behind authenticated core.
import {collections,collectionIds} from './collections.mjs';
import {pageCatalog,designProfile} from './design-engine.mjs';
import {normalizeSiteSpec,applyPageEdit,inspectSite} from './site-spec.mjs';
const e=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const layouts=['editorial','immersive','gallery'];
const samplePages=pageCatalog.map(p=>({slug:p.slug,title:p.slug==='home'?'A quieter way to arrive.':p.title,body:p.slug==='home'?'Discover a more considered way to stay. A fictional hotel design concept.':p.slug==='rooms'?'Discover your own space. Room details and availability will be supplied by the hotel.':'Content requires owner approval before publication.',layout:p.slug==='home'?'immersive':p.slug==='rooms'?'gallery':'editorial'}));
const commands=Object.freeze([
 Object.freeze({id:'editorial',label:'Make it editorial',description:'A refined balance of story and architecture.'}),
 Object.freeze({id:'immersive',label:'Make it immersive',description:'Let the architecture take centre stage.'}),
 Object.freeze({id:'gallery',label:'Make it a gallery',description:'Give the visual collection more space.'})
]);
const briefTypes=Object.freeze([['boutique','Independent boutique'],['resort','Resort concept'],['city','City hotel'],['heritage','Heritage property']]);
const briefGoals=Object.freeze([
 ['identity','Distinctive identity','Start with the Home and Gallery pages. Review the architectural composition, photography and tone of voice.'],
 ['direct','Direct reservations','Review Rooms and Reservations. Clarify room descriptions, guest policies and the sample booking journey.'],
 ['guest','Guest experience','Review Experiences and Contact. Explain guest services and how a visitor can request assistance.']
]);
const briefValue=(q,key,values)=>values.find(v=>v[0]===q.get(key))??values[0];
export function studioState(query=''){
 const q=new URLSearchParams(query);
 const collection=collectionIds.includes(q.get('collection'))?q.get('collection'):'signature';
 const slug=pageCatalog.some(p=>p.slug===q.get('page'))?q.get('page'):'home';
 const base=normalizeSiteSpec({collection,pages:samplePages}),active=base.pages.find(p=>p.slug===slug);
 const direction=commands.find(c=>c.id===q.get('direction'));
 const layout=direction?.id??(layouts.includes(q.get('layout'))?q.get('layout'):active.layout);
 const raw=q.get('title'),title=raw&&raw.trim()&&raw.trim().length<=160?raw.trim():active.title;
 const draft=applyPageEdit(base,slug,{title,layout});
 const device=viewports.includes(q.get('device'))?q.get('device'):'desktop';
 const view=['compare','card'].includes(q.get('view'))?q.get('view'):'preview',focus=q.get('focus')==='preview';
 const property=briefValue(q,'property',briefTypes),goal=briefValue(q,'goal',briefGoals);
 return {base,draft,slug,collection,layout,title,device,view,focus,brief:{property:property[0],propertyLabel:property[1],goal:goal[0],goalLabel:goal[1],guidance:goal[2]},direction:direction?.id??null,inspection:inspectSite(draft),changed:title!==active.title||layout!==active.layout};
}
const options=(values,selected)=>values.map(([id,label])=>'<option value="'+e(id)+'"'+(id===selected?' selected':'')+'>'+e(label)+'</option>').join('');
const href=(s,patch={},anchor=false)=>'/composer-demo?'+new URLSearchParams({...{collection:s.collection,page:s.slug,layout:s.layout,title:s.title,device:s.device,view:s.view,property:s.brief.property,goal:s.brief.goal,...(s.focus?{focus:'preview'}:{})},...patch}).toString()+((anchor||s.focus||patch.focus==='preview')?'#studio-preview':'');
const link=(url,label,cls='ga-link',current=false)=>'<a class="'+cls+'" href="'+e(url)+'"'+(current?' aria-current="true"':'')+'>'+e(label)+'</a>';
function frame(spec,slug,device,label){
 const page=spec.pages.find(p=>p.slug===slug),c=collections.find(c=>c.id===spec.collection);
 const profile=designProfile(c.id,page.layout);
 // Whitelisted collection/layout/device classes; no untrusted style or HTML.
 return '<article class="studio-device studio-'+device+'"><div class="studio-browser"><span>'+e(label)+'</span><span>'+e(c.slug)+' / '+e(slug)+'</span></div><div class="studio-hotel '+e(c.id)+'"><div class="studio-hotel-head"><strong>'+e(c.hotel.toUpperCase())+'</strong><span>STAY · DISCOVER</span></div><div class="studio-composition '+e(c.id)+' layout-'+e(profile.variant)+'"><div class="studio-copy"><p class="ga-index">'+e(c.name)+' COLLECTION</p><h2>'+e(page.title)+'</h2><p>'+e(page.body)+'</p></div>'+royalePhoto(editorialPagePhoto(c.id,slug),{width:device==='mobile'?480:1000})+'</div><div class="studio-hotel-foot">A fictional hospitality concept · Private preview</div></div></article>';
}
function cardPreview(c,device){
 const proof=c.id==='signature'?`<div class="av-studio-return">
   <div class="av-studio-letter">${renderPrivilegeCard()}</div>
   <div><p class="ga-index">IVORY HOUSE · DEMO</p><h2>Until we meet again.</h2>
    <p>Preview the farewell, guest privileges and the next stay. No membership or discount is issued.</p>
    <a class="ga-link" href="/guest-demo?view=farewell">Preview the guest journey →</a></div>
  </div>`:brandStudy(c.hotel);
 return `<article class="studio-device studio-${device}"><div class="studio-browser"><span>Guest card</span><span>${e(c.hotel)}</span></div>
  <div class="studio-hotel ${e(c.id)}">${proof}</div></article>`;
}
export function renderArchitectStudio(query='',{accountEnabled=false}={}){
 const s=studioState(query),c=collections.find(x=>x.id===s.collection);
 const tools='<div class="studio-tools"><p class="ga-kicker">CREATIVE DIRECTION</p><h2>Imagine a different stay.</h2><p>Choose a direction and explore how it changes your website.</p><div class="studio-suggestions">'+commands.map(cmd=>'<a href="'+e(href(s,{direction:cmd.id}))+'"><strong>'+e(cmd.label)+'</strong><span>'+e(cmd.description)+'</span></a>').join('')+'</div><form method="get" action="/composer-demo" class="studio-form"><fieldset class="mj-studio-brief"><legend>01 / HOTEL BRIEF</legend><label>Property type<select name="property">'+options(briefTypes,s.brief.property)+'</select></label><label>Design priority<select name="goal">'+options(briefGoals,s.brief.goal)+'</select></label><p>Choose a sample brief. These settings guide review, not automated AI generation.</p></fieldset><div class="mj-studio-form-label">02 / CONCEPT SETTINGS</div><label>Collection<select name="collection">'+options(collections.map(x=>[x.id,x.name]),s.collection)+'</select></label><p class="mj-edit-page">Editing: <strong>'+e(pageCatalog.find(p=>p.slug===s.slug).title)+'</strong>. Select another page in the preview navigation.</p><input type="hidden" name="page" value="'+e(s.slug)+'"><label>Composition<select name="layout">'+options(layouts.map(x=>[x,x[0].toUpperCase()+x.slice(1)]),s.layout)+'</select></label><label>Sample heading<input name="title" maxlength="160" value="'+e(s.title)+'"></label><input type="hidden" name="device" value="'+s.device+'"><input type="hidden" name="view" value="'+s.view+'"><button class="ga-button">Apply brief &amp; preview ↗</button></form><p class="studio-note">Use fictional sample text only. Changes apply to the selected page, are carried in the preview URL, and are not saved to an account. Switching to another page opens its reference draft.</p>'+(accountEnabled?link('/account/register?collection='+encodeURIComponent(s.collection),'Continue to private account','ga-link'):'<p class="studio-note">Private account activation is not available in this preview.</p>')+'</div>';
 const pageLink=p=>link(href(s,p.slug===s.slug?{}:{page:p.slug,title:'',layout:s.base.pages.find(x=>x.slug===p.slug).layout}),p.title,'studio-tab',p.slug===s.slug);
 const primaryPages=['home','rooms','reservations','gallery','restaurant','experiences'];
 const pages='<nav class="studio-pages" aria-label="Preview pages">'+pageCatalog.filter(p=>primaryPages.includes(p.slug)||p.slug===s.slug).map(pageLink).join('')+'</nav><details class="mj-studio-pages"><summary>All 14 pages <span aria-hidden="true">+</span></summary><nav aria-label="All studio pages">'+pageCatalog.map(pageLink).join('')+'</nav></details>';
 const toolbar='<div class="studio-toolbar"><div><p class="ga-index">'+e(c.name)+' / '+e(s.slug)+'</p><strong>'+ (s.view==='card'?'Card preview':'Website preview')+'</strong></div><nav aria-label="Preview device">'+viewports.map(d=>link(href(s,{device:d},true),deviceName(d),'studio-tab',s.device===d)).join('')+'</nav><nav aria-label="Preview mode">'+['preview','compare','card'].map(v=>link(href(s,{view:v},true),v==='card'?'Guest card':deviceName(v),'studio-tab',s.view===v)).join('')+'</nav>'+link(href(s,{focus:s.focus?'':'preview'},true),s.focus?'Exit expanded preview':'Expand preview','ux-studio-expand')+'</div>';
 const briefSummary='<section class="mj-studio-summary" aria-label="Active creative brief"><div><small>PROPERTY</small><strong>'+e(s.brief.propertyLabel)+'</strong></div><div><small>PRIORITY</small><strong>'+e(s.brief.goalLabel)+'</strong></div><p>'+e(s.brief.guidance)+'</p></section>';
 const preview=s.view==='card'?cardPreview(c,s.device):s.view==='compare'?'<div class="studio-compare">'+frame(s.base,s.slug,s.device,'Original concept')+frame(s.draft,s.slug,s.device,'Current concept')+'</div>':frame(s.draft,s.slug,s.device,'Current concept');
 const changedFields=[...(s.title!==s.base.pages.find(p=>p.slug===s.slug).title?['Heading']:[]),...(s.layout!==s.base.pages.find(p=>p.slug===s.slug).layout?['Composition']:[])];
 const status='<div class="studio-status" role="status"><div><strong>'+(s.changed?'Changes ready to review':'Your creative canvas')+'</strong><p>'+(s.changed?'Changed: '+e(changedFields.join(' · '))+'. Compare this draft with the original concept.':'Choose a design direction or edit a sample heading.')+'</p></div>'+link(href(s,{title:'',layout:s.base.pages.find(p=>p.slug===s.slug).layout}),'Reset page')+'</div>';
 const profile=designProfile(s.collection,s.layout),direction=royaleDirection(s.collection);
 const inspector='<aside class="im-studio-inspector"><p class="ga-kicker">DESIGN INTELLIGENCE</p><h2>'+e(c.name)+'</h2><p>'+e(direction.materials)+'</p><dl class="im-studio-spec"><div><dt>Composition</dt><dd>'+e(s.layout)+'</dd></div><div><dt>Selected page</dt><dd>'+e(s.slug)+'</dd></div><div><dt>Viewport</dt><dd>'+e(s.device)+'</dd></div><div><dt>Draft status</dt><dd>'+(s.changed?'Modified locally':'Reference concept')+'</dd></div></dl><h3>Brief review</h3><p>'+e(s.brief.guidance)+'</p><h3>Design tokens</h3><dl class="im-studio-spec im-studio-tokens">'+['paper','ink','primary','accent'].map(k=>'<div><dt><span class="mj-token-swatch" aria-hidden="true"><svg viewBox="0 0 24 24" width="24" height="24"><rect width="24" height="24" fill="'+e(profile[k])+'"/></svg></span>'+e(k)+'</dt><dd>'+e(profile[k])+'</dd></div>').join('')+'</dl><h3>Media reference</h3>'+royalePhoto(editorialPagePhoto(s.collection,s.slug),{width:480})+'<p class="studio-note">Reference materials only. No AI generation, property verification or publication.</p></aside>';
 const modeControls=['brief','preview','design'].map(id=>'<input type="radio" name="im-full-studio-mode" id="im-full-'+id+'"'+(id==='preview'?' checked':'')+'>').join('');
 const modeTabs='<div class="im-architect-tabs">'+['brief','preview','design'].map(id=>'<label for="im-full-'+id+'">'+id[0].toUpperCase()+id.slice(1)+'</label>').join('')+'</div>';
 const readiness='<section class="studio-readiness"><h2>From concept to a real hotel.</h2><p>Before publication, confirm your hotel information, room details, booking settings and domain. This sample remains unpublished.</p>'+link('/request-demo','Request a personal presentation','ga-button ga-secondary')+' '+link('/pricing','Explore membership')+'</section>';
 return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="robots" content="noindex,nofollow"><title>Architect · Website Studio | ATELVIAN</title><link rel="stylesheet" href="/styles.css"></head><body class="grand-arrival architect-studio im-full-studio'+(s.focus?' ux-studio-focused':'')+'"><header class="ga-header"><a class="ga-wordmark" href="/">ATELVIAN<span>ARCHITECT STUDIO</span></a><nav aria-label="Studio navigation">'+link('/welcome','Your concept')+link('/experience','Explore platform')+'</nav></header><a class="ga-skip" href="#studio-preview">Skip to preview</a><main><section class="studio-shell"><div class="studio-heading"><p class="ga-kicker">YOUR CREATIVE WORKSPACE</p><h1>Website Studio</h1><p>Fictional concept · Changes stay in the preview URL. No live AI or publishing.</p></div><fieldset class="im-full-workspace"><legend>Choose a studio workspace</legend>'+modeControls+modeTabs+'<div class="studio-workspace">'+tools+'<div id="studio-preview" class="studio-canvas" tabindex="-1">' +toolbar+(s.view==='card'?preview:pages+preview+status)+briefSummary+'</div>'+inspector+'</div></fieldset>'+readiness+'</section></main><footer class="ga-footer">ATELVIAN · A Markarian Technologies company.</footer></body></html>';
}
