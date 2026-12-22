import {createHash,randomUUID} from 'node:crypto';
import {sectionLimit,sectionTypes,compatible,photoSubjects,changeSections,SectionError} from './site-sections.mjs';
import {normalizeSiteSpec} from './site-spec.mjs';
import {profileDetails,profilePicture} from './factory-profile-view.mjs';

const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const hidden=(key,value)=>`<input type="hidden" name="${key}" value="${esc(value)}">`;
const link=(url,label)=>`<a class="ga-link" href="${esc(url)}">${esc(label)}</a>`;
const number=i=>String(i).padStart(2,'0');
const scope=({profile,hotel,draft,page})=>createHash('sha256').update(JSON.stringify([
 page.slug,hotel.id,hotel.dna.locale,hotel.dna.currency,draft.version,draft.collection,profile??null
])).digest('hex');
const hasPhoto=(profile,key)=>profile?.state==='active'&&profile.photos.some(p=>p.name===profile.slots[key]);
const subjects=profile=>Object.entries(photoSubjects).filter(([key])=>hasPhoto(profile,key));
function source(kind,profile,dna){
 if(profile?.state!=='active')return '';
 if(kind==='story'){
  const story=profile.content?.['story.'+dna.locale];
  return story?`<p lang="${esc(dna.locale)}">${esc(story.value)}</p><small>${esc(story.source)}</small>`:'';
 }
 return profileDetails(profile,kind,dna.currency,dna.locale);
}
function unavailable(kind,{page,spec,profile,hotel},id,subject){
 if(!compatible(kind,page.slug))return 'Not supported on this page.';
 if(kind==='link'&&spec.pages.length<2)return 'Add a second page first.';
 if(kind==='feature'&&!(subject?hasPhoto(profile,subject):subjects(profile).length))return 'No approved photograph available.';
 if(sectionTypes[kind].profile){
  if(page.sections?.some(r=>r.kind===kind&&r.id!==id))return 'Already on this page.';
  if(!source(kind,profile,hotel.dna))return 'Needs an approved profile entry.';
 }
 return '';
}

// Never persist resolved profile values or the current private media path.
export function sectionStream({page,spec,profile,dna,url,selected=null}){
 const visible=(page.sections??[]).filter(r=>!r.hidden);
 if(!visible.length)return '';
 return `<div class="sb-stream ${esc(spec.collection)}">${visible.map((r,i)=>{
  const title=esc(r.title),body=esc(r.body);
  const heading=`<h3>${title}</h3>`;
  const type=sectionTypes[r.kind];
  const text=`<p>${body}</p>`;
  let inside;
  if(type.profile){
   const data=source(r.kind,profile,dna);
   inside=heading+(data||'<p class="sb-absent">Profile information withheld. Check approvals and expiry.</p>');
  }else if(r.kind==='feature'){
   const picture=hasPhoto(profile,r.subject)?profilePicture(profile,r.subject):'<p class="sb-absent">Photograph withheld. Check usage rights.</p>';
   inside=picture+'<div>'+heading+text+'</div>';
  }else if(r.kind==='question'){
   inside=`<details><summary>${title}</summary>${text}</details>`;
  }else if(r.kind==='link'){
   const target=spec.pages.find(p=>p.slug===r.target);
   inside=heading+text+link(url(target.slug),target.title);
  }else inside=heading+text;
  return `<section class="sb-block sb-${r.kind}" id="block-${r.id}"${r.id===selected?' data-selected="true"':''}>
   <div class="sb-byline"><span>${number(i+1)}</span> ${esc(type.name)}${type.profile||r.kind==='feature'?' · Private profile':''}</div>
   <div class="sb-content">${inside}</div></section>`;
 }).join('')}</div>`;
}

const choices=(items,value)=>items.map(([key,name])=>`<option value="${esc(key)}"${key===value?' selected':''}>${esc(name)}</option>`).join('');
function library(ctx){
 const items=Object.entries(sectionTypes).filter(([kind])=>compatible(kind,ctx.page.slug));
 return `<details class="sb-library"${ctx.page.sections?.length?'':' open'}><summary>Add section</summary>${items.map(([kind,t])=>{
  const reason=unavailable(kind,ctx);
  const name=`<strong>${esc(t.name)}${reason?'':'<span class="factory-arrow" aria-hidden="true"></span>'}</strong><span>${esc(reason||t.description||'Use current approved information.')}</span>`;
  return reason?`<div>${name}</div>`:`<a href="${ctx.path}?page=${ctx.page.slug}&amp;add=${kind}#section-editor">${name}</a>`;
 }).join('')}</details>`;
}

function outline(ctx,tokens){
 const {page,path}=ctx,rows=page.sections??[];
 let ordinal=0;
 return `<section class="sb-outline" id="order"><div class="sb-subhead"><h2>Page order</h2><span>${rows.filter(r=>!r.hidden).length} visible</span></div>
 <div class="sb-opening"><span>Opening</span>${link(ctx.base+'?page='+page.slug+'#page-editor','Edit page')}</div>
 <ol>${rows.map((r,i)=>{
  const button=(action,name,icon,disabled=false)=>`<button name="action" value="${action}" aria-label="${esc(name+' · '+r.title)}"${disabled?' disabled':''}>${icon}</button>`;
  const missing=unavailable(r.kind,ctx,r.id,r.subject);
  return `<li${r.hidden?' class="sb-hidden"':''} id="order-${r.id}">
   <a class="sb-edit" href="${path}?page=${page.slug}&amp;edit=${r.id}#section-editor">
    <small>${r.hidden?'Hidden':number(++ordinal)} / ${sectionTypes[r.kind].name}</small>
    <span>${esc(r.title)}</span><em>Edit</em></a>
   ${missing?`<small>${esc(missing)}</small>`:''}
   <form method="post" action="${path}">${tokens}${hidden('id',r.id)}
    ${button('earlier','Move up','↑',i===0)}${button('later','Move down','↓',i===rows.length-1)}
    ${r.hidden?button('show','Show','Show',!!missing):button('hide','Hide','Hide')}
    ${r.hidden?'':link('#block-'+r.id,'Locate')}</form></li>`;
 }).join('')}</ol>
 ${rows.length<sectionLimit?library(ctx):'<p>The page contains 16 sections. Remove one to add another.</p>'}
 </section>`;
}

function editor(ctx,tokens,selection){
 const {path,page,profile,spec}=ctx;
 const {id,kind}=selection;
 const type=sectionTypes[kind];
 const options=kind==='feature'?subjects(profile):spec.pages.filter(p=>p.slug!==page.slug).map(p=>[p.slug,p.title]);
 const missing=unavailable(kind,ctx,id,selection.subject);
 const select=(label,name)=>`<label>${label}<select name="${name}" required><option value="">Choose one</option>${choices(options,selection[name])}</select></label>`;
 const message=type.profile?'Only approved profile entries can appear here. Changes to those entries apply on the next view.':type.description;
 return `<section class="sb-editing" id="section-editor"><p class="ga-index">${id?'EDIT':'ADD'} SECTION</p>
  <h2>${type.name}</h2><p>${esc(message)}</p>${missing?`<p role="alert">${esc(missing)}</p>`:''}
  <form method="post" action="${path}#unsaved" class="activation-form">${tokens}${hidden('kind',kind)}${id?hidden('id',id):''}
   <label>${kind==='question'?'Question':'Section heading'}<input name="title" maxlength="120" required value="${esc(selection.title)}"></label>
   ${type.profile?'':`<label>${kind==='question'?'Answer':'Section text'}<textarea rows="5" name="body" maxlength="1400" required>${esc(selection.body)}</textarea></label>`}
   ${kind==='feature'?select('Approved photograph','subject'):kind==='link'?select('Destination page','target'):''}
   <button class="ga-button" name="action" value="save">Save section</button>
   <button name="action" value="preview">Preview changes</button>
  </form>${link(path+'?page='+page.slug,'Cancel')}
  ${id?`<details class="sb-remove"><summary>Remove section</summary>
   <form method="post" action="${path}" class="activation-form">${tokens}${hidden('id',id)}
    <label class="intake-confirm"><input type="checkbox" name="confirm" required value="yes">Remove this section from the next draft.</label>
    <button name="action" value="remove">Confirm removal</button></form></details>`:''}</section>`;
}

function builder(ctx,{selection,trial,error,highlight}={}){
 const {base,page,hotel,csrf,draft,profile,spec,path,opening}=ctx;
 const tokens=hidden('csrf',csrf)+hidden('version',draft.version)+hidden('scope',scope(ctx))+hidden('page',page.slug);
 const sample=trial??page;
 const url=slug=>base+'?page='+slug+'&proof='+draft.version;
 const tabs=spec.pages.map(p=>`<a href="${path}?page=${p.slug}"${p.slug===page.slug?' aria-current="page"':''}>${esc(p.title)}</a>`).join('');
 const message=profile?.state==='active'?'Only approved hotel material appears in profile sections.':'Approved hotel material is unavailable. Opening images, if shown, are illustrative.';
 return `<article class="intake sb-builder">
 <header><div><p class="ga-index">${esc(hotel.dna.name)} · PRIVATE DRAFT V${draft.version}</p><h1>Page sections</h1></div>
 ${link(base+'?page='+page.slug,'Return to editor')}${link(url(page.slug),'Preview saved site')}</header>
 <nav aria-label="Choose page" class="intake-sections">${tabs}</nav>
 ${error?`<p id="unsaved" role="alert">${esc(error)}</p>`:''}
 ${trial?`<p id="unsaved" role="status">Unsaved preview. ${selection.hidden?'This section will stay hidden after saving. ':''}<a href="#block-${highlight}">View change</a></p>`:''}
 <div class="sb-grid">
  <aside>${selection?editor(ctx,tokens,selection):outline(ctx,tokens)}
  <p class="sb-note">${message} Saving creates a site version. Recheck pending profile requests and working versions after saving.</p></aside>
  <section class="factory-proof sb-page" id="section-sample"><p class="ga-index">${trial?'UNSAVED PREVIEW':'SAVED PAGE'} · ${esc(page.title)}</p>
   ${opening(spec,sample,!!trial,profile,hotel.dna.currency)}
   ${sectionStream({page:sample,spec,profile,dna:hotel.dna,url,selected:highlight})}
   ${link(selection?'#section-editor':'#order',selection?'Back to section editor':'Back to page order')}
  </section>
 </div></article>`;
}

export async function sectionRequest({id,call,csrf,params,form,factoryProfiles,opening,send,failure,redirect,shell}){
 let ctx;
 try{
  const projects=await call('hotel.projects');
  if(!projects.some(p=>p.id===id))throw Error();
  const hotel=await call('hotel.get',id),draft=await call('site.get',id);
  if(hotel?.id!==id||draft?.propertyId!==id||!Number.isSafeInteger(draft.version))throw Error();
  const profile=await factoryProfiles?.inspect(hotel,draft);
  if(profile?.state==='active'&&profile.propertyId!==id)throw Error();
  const spec=normalizeSiteSpec(draft);
  const slug=form?form.page:params.get('page')??spec.pages[0].slug;
  const page=spec.pages.find(p=>p.slug===slug),base='/studio/project/'+id;
  if(!page)return failure(404,'Page unavailable.');
  ctx={base,path:base+'/sections',csrf,hotel,draft,profile,spec,page,opening};
 }catch{return failure(403,'Section editor unavailable.')}
 const {spec,page,draft,path}=ctx;
 const render=(state,status=200)=>send(status,shell('Page sections',builder(ctx,state)));
 const find=id=>page.sections?.find(row=>row.id===id);
 if(!form){
  const add=params.get('add'),edit=params.get('edit');
  if([...params.keys()].some(k=>!['page','edit','add','version'].includes(k)||params.getAll(k).length>1)||add!==null&&edit!==null)return failure(400,'Choose one section.');
  if(params.has('version')&&params.get('version')!==String(draft.version))return failure(409,'This draft changed. Reopen Launch review.');
  if(edit!==null)return find(edit)?render({selection:find(edit),highlight:edit}):failure(404,'Section unavailable.');
  if(add!==null){
   if(unavailable(add,ctx)||(page.sections?.length??0)>=sectionLimit)return failure(422,'Section unavailable for this page.');
   return render({selection:{kind:add}});
  }
  return render();
 }
 if(form.version!==String(draft.version)||form.scope!==scope(ctx))return failure(409,'This page or profile changed. Reopen the section editor.');
 const {action,kind}=form;
 const writing=action==='save'||action==='preview';
 const editing=Object.hasOwn(form,'id');
 const current=editing?find(form.id):null;
 const allowed=['csrf','page','version','scope','action'];
 if(editing)allowed.push('id');
 if(action==='remove')allowed.push('confirm');
 if(writing){
  if(!compatible(kind,page.slug)||editing&&current?.kind!==kind)return failure(422,'Section unavailable for this page.');
  allowed.push('kind','title');
  if(!sectionTypes[kind].profile)allowed.push('body');
  if(kind==='feature')allowed.push('subject');
  if(kind==='link')allowed.push('target');
 }
 if(Object.keys(form).some(k=>!allowed.includes(k))||(!writing&&!editing))return failure(400,'Invalid section form.');
 let selection,rows;
 const rowId=editing?form.id:randomUUID();
 try{
  const command={action,id:form.id,confirm:form.confirm};
  if(writing){
   const fields=Object.fromEntries(allowed.slice(allowed.indexOf('kind')).map(k=>[k,form[k]]));
   selection={...current,...fields};
   command.action=editing?'edit':'add';
   command.fields=fields;
  }else if(!['earlier','later','hide','show','remove'].includes(action))return failure(400,'Invalid section operation.');
  rows=changeSections(page,new Set(spec.pages.map(p=>p.slug)),command,rowId);
  if(writing||action==='show'){
   const row=rows.find(r=>r.id===rowId);
   const reason=unavailable(row.kind,ctx,form.id,row.subject);
   if(reason)throw new SectionError(reason);
  }
  if(action==='preview'){
   const trial={...page,sections:rows.map(r=>r.id===rowId?{...r,hidden:false}:r)};
   return render({selection,trial,highlight:rowId});
  }
 }catch(err){
  if(err instanceof SectionError)return render({selection,error:err.message},422);
  return failure(400,'Invalid section.');
 }
 try{
  const next=normalizeSiteSpec({...spec,pages:spec.pages.map(p=>p===page?{...page,sections:rows}:p)});
  const saved=await call('site.save',id,{version:draft.version,spec:next});
  if(saved?.propertyId!==id||saved.version!==draft.version+1)throw Error();
  return redirect(path+'?page='+page.slug+(action==='remove'?'#order':'#order-'+rowId));
 }catch{return failure(409,'The change could not be saved. Reopen the current page.')}
}
