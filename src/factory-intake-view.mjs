import {commercialKey,catalog,handoffIssues} from './factory-inventory.mjs';
import {contactLabels,stayLabels,photoLabels,focalPoints,IntakeProblem} from './factory-intake.mjs';

const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const hidden=(key,value)=>`<input type="hidden" name="${key}" value="${esc(value)}">`;
const langs=lang=>Object.fromEntries(Object.entries(stayLabels).map(([k,v])=>[lang+'.'+k,v]));
const baseGroups=[['Photography',photoLabels],['Contacts',contactLabels],['English',langs('en')],['Русский',langs('ru')]];
const option=(k,v,selected)=>`<option value="${k}"${k===selected?' selected':''}>${esc(v)}</option>`;
const input=(name,label,value,limit=240)=>`<label>${label}<input name="${name}" required maxlength="${limit}" value="${esc(value)}"></label>`;
const source=row=>input('source','Source reference',row?.source);
const focusNames={center:'Centre',left:'Left',right:'Right',top:'Top',bottom:'Bottom'};

function photoEditor(current,candidate,path,values=candidate){
 const img=candidate?{...candidate,url:path}:current;
 const pictures=img?`<div class="intake-crops" data-focus="${esc(img.focus)}">
   <figure><img src="${esc(img.url)}" alt="${esc(img.alt)}"><figcaption>Landscape · 16 / 9</figcaption></figure>
   <figure><img src="${esc(img.url)}" alt=""><figcaption>Portrait · 4 / 5</figcaption></figure>
  </div><p>${img.width} × ${img.height} px · ${focusNames[img.focus]} focus</p>`:
  '<p class="intake-empty">Add a prepared photograph to compare the landscape and portrait crops here.</p>';
 const compare=current&&candidate?`<figure class="intake-compare"><img src="${esc(current.url)}" alt="${esc(current.alt)}"><figcaption>Approved photograph<br>${esc(current.source)} · ${current.width} × ${current.height} px</figcaption></figure>`:'';
 const view=`<p class="ga-index">${candidate?'PROPOSED CROPS':current?'APPROVED PHOTOGRAPH':'NO PHOTOGRAPH'}</p>${pictures}${compare}`;
 const fields=`<label>Prepared WebP${candidate?' · optional replacement':''}<input type="file" accept="image/webp" name="photo" ${candidate?'':'required'} aria-describedby="photo-requirements"></label>
 <small id="photo-requirements">Single frame without metadata. Minimum width 640 px. Up to 2 MiB.</small>
 <label>Focus<select name="focus">${focalPoints.map(x=>option(x,focusNames[x],values?.focus??'center')).join('')}</select></label>
 ${input('alt','Image description',values?.alt)}
 <label>Origin<select required name="origin"><option value="">Select the source</option>${[['owner-provided','Provided by owner'],['licensed','Licensed photograph'],['original-generated','Original illustration']].map(([k,v])=>option(k,v,values?.origin)).join('')}</select></label>
 ${source(values)}${input('rights','Usage rights reference',values?.rights)}
 <label class="intake-confirm"><input type="checkbox" name="confirm" value="yes" required>I have permission to submit this photo for private review.</label>`;
 return {view,fields};
}
function approvedFor(profile,key){
 if(!profile)return null;
 if(Object.hasOwn(photoLabels,key))return profile.photos.find(p=>p.name===profile.slots[key]);
 const [lang,field]=key.split('.');
 return field?profile.stay.find(x=>x.lang===lang&&x.key===field):profile.contacts.find(x=>x.key===key);
}
function commerceGroups(model){
 const rooms={},services={};
 for(const index of model.roomSlots){
  const row=model.rooms.find(r=>r.index===index);
  rooms['room.'+index]=row?row.value.name:'+ Add category';
 }
 for(const index of model.serviceSlots){
  const rows=model.services.filter(r=>r.index===index);
  for(const lang of ['en','ru']){
   const row=rows.find(r=>r.lang===lang);
   services['service.'+index+'.'+lang]=(row?.value.name??(rows.length?'Service '+(index+1):'+ Add service'))+' · '+lang.toUpperCase();
  }
 }
 return [['Rooms & rates',rooms],['Guest services',services]];
}
const priceText=(currency,n)=>esc(currency)+' '+n.toLocaleString('en-US');
function factsLine(item,row,currency){
 return item.kind==='room'
  ?`${row.count} rooms · ${row.guests} guests · ${row.area} m² · ${priceText(currency,row.night)} per night`
  :`${priceText(currency,row.price)} · ${esc(row.detail)}`;
}
function inventoryEditor(item,key,model,profile,currency,row,entered){
 const room=item.kind==='room';
 const current=model.approved[key];
 const v=entered??row??current;
 const amount=(name,title,min,max)=>`<label>${title}<input required type="number" inputmode="numeric" step="1" min="${min}" max="${max}" name="${name}" value="${esc(v?.[name])}"></label>`;
 const picture=profile?.photos.find(p=>p.name===profile.slots[room?'rooms':'services']);
 const label=room?'Room categories':'Guest services';
 const items=room?model.rooms:model.services.filter(s=>s.lang===item.lang);
 const list=items.map(({key:k,value:r})=>`<li${k===key?' class="selected"':''}><a href="?field=${k}"><span lang="${item.lang??'en'}">${esc(r.name)}</span><strong>${priceText(r.currency??currency,room?r.night:r.price)}</strong>
  <small>${room?r.count+' rooms · '+r.guests+' guests · '+r.area+' m²':esc(r.detail)} · ${model.proposals[k]?'Pending':'Approved'}</small></a></li>`).join('');
 const difference=model.expected-model.total;
 const count=room?`<div class="inventory-total"><b>${model.total} / ${model.expected}</b><span>${difference===0?'Rooms accounted for':difference>0?difference+' rooms unassigned':-difference+' rooms over the hotel total'}</span></div>`:'';
 const view=`<div class="inventory-lead${picture?'':' inventory-plain'}">
  ${picture?`<img src="${esc(picture.url)}" alt="${esc(picture.alt)}">`:''}
  <div><p class="ga-index">${room?'ROOMS &amp; RATES':'GUEST SERVICES · '+item.lang.toUpperCase()}</p><h2>${label}</h2>${count}</div></div>
  <p class="inventory-note">Reference prices in ${esc(currency)}${room?' per night':''}. No booking or availability changes.</p>
  ${items.length>4?'<a class="ga-link" href="#proposal-form">Jump to the form</a>':''}
  ${list?`<ul class="inventory-list">${list}</ul>`:'<p>No entries in this section yet.</p>'}
  ${model.issues.length?issueList(model.issues):''}`;
 const fields=input('name',room?'Category name':'Service name · '+item.lang.toUpperCase(),v?.name,100)+
  (room?`<div class="inventory-pair">${amount('count','Rooms',1,model.expected)}${amount('guests','Guests per room',1,20)}</div>
   <div class="inventory-pair">${amount('area','Area in m²',1,10000)}${amount('night','Nightly rate · '+esc(currency),0,1000000)}</div>`:
   `<label>Service details · ${item.lang.toUpperCase()}<textarea name="detail" required lang="${item.lang}" rows="4" maxlength="700">${esc(v?.detail)}</textarea></label>
   ${amount('price','Service price · '+esc(currency),0,1000000)}`)+source(entered??row);
 const approved=current?`<p class="inventory-source">Approved · ${esc(current.name)}<br>${factsLine(item,current,currency)}<br>${esc(current.source)}</p>`:'';
 return {view,fields,approved};
}
function issueList(issues){
 return '<ul class="inventory-issues">'+issues.map(msg=>'<li>'+esc(msg)+'</li>').join('')+'</ul>';
}
function reviewControls(issues,snapshot,path,csrf){
 if(issues.length)return issueList(issues);
 if(snapshot.submission?.stamp===snapshot.stamp)return `<p class="inventory-ready" role="status">Revision ${snapshot.revision} is ready for private review. Further edits will withdraw this request.</p>
 <form class="activation-form inventory-send" method="post" action="${path}">
 ${hidden('csrf',csrf)}${hidden('stamp',snapshot.stamp)}${hidden('key','review')}${hidden('action','withdraw')}
 <label class="intake-confirm"><input required type="checkbox" name="confirm" value="yes">Keep the proposals and withdraw this review request.</label>
 <button class="ga-button" type="submit">Withdraw request</button></form>`;
 return `<form class="activation-form inventory-send" method="post" action="${path}">
 ${hidden('csrf',csrf)}${hidden('stamp',snapshot.stamp)}${hidden('key','review')}${hidden('action','submit')}
 <label class="intake-confirm"><input required type="checkbox" name="confirm" value="yes">I checked these proposals and their sources. The approved profile will stay unchanged.</label>
 <button class="ga-button" type="submit">Request private review</button></form>`;
}

function proposalReview(path,snapshot,profile,draft,groups,model,property,csrf){
 const version=draft.version;
 const issues=handoffIssues(property,draft,profile,snapshot);
 const rows=groups.flatMap(([section,labels])=>Object.entries(labels).flatMap(([key,label])=>{
  const photo=labels===photoLabels;
  const proposed=snapshot[photo?'photos':'facts'][key];
  if(!proposed)return [];
  const item=commercialKey(key);
  const current=item?model.approved[key]:approvedFor(profile,key);
  const lang=item?.lang??(key.startsWith('ru.')?'ru':'en');
  const changed=proposed.siteVersion!==version||proposed.profileRevision!==(profile?.revision??null);
  const cell=(row,title,url='')=>{
   if(item&&row)return `<div><p class="ga-index">${title}</p><p lang="${lang}">${esc(row.name)}<br>${factsLine(item,row,row.currency??property.dna.currency)}</p><small>${esc(row.source)}</small></div>`;
   const text=photo?row?.alt:row?.value;
   const content=row?`${photo?`<img src="${esc(url)}" data-focus="${esc(row.focus)}" alt="${esc(row.alt)}" loading="lazy"><small>${row.width} × ${row.height} px · ${focusNames[row.focus]} focus</small>`:''}
    <p lang="${lang}">${esc(text)}</p><small>${esc(row.source)}</small>`:'<p>No approved value.</p>';
   return `<div><p class="ga-index">${title}</p>${content}</div>`;
  };
  return [`<section class="intake-comparison">
    <div><p class="ga-index">${esc(section.toUpperCase())}${item?.lang?' · '+item.lang.toUpperCase():''}</p><h3 lang="${lang}">${esc(item?proposed.name:label)}</h3>
    <a class="ga-link" href="${path}?field=${key}" aria-label="Edit ${esc(label)}">${item?'Edit proposal':'Edit '+esc(label.toLowerCase())}</a>
    <small>${new Date(proposed.submittedAt).toISOString().slice(0,16).replace('T',' ')} UTC</small>
    ${changed?'<strong>Recheck against the current site or profile.</strong>':''}</div>
    ${cell(current,'APPROVED',current?.url)}
    ${cell(proposed,'PROPOSED',path+'/'+snapshot.stamp+'/'+key+'.webp')}
    </section>`];
 }));
 return `<section class="intake-review"><h2>Review changes</h2>
  <p>${rows.length?'Check each source and compare the proposed change with its approved version. Saving a proposal does not grant publication rights.':'No pending changes. Choose a section to propose a new value or photograph.'}</p>
  ${rows.join('')}${rows.length?reviewControls(issues,snapshot,path,csrf):''}</section>`;
}

function factEditor(profile,key,candidate){
 const [lang,field]=key.split('.');
 const current=approvedFor(profile,key);
 const view=`<p class="ga-index">APPROVED VALUE</p><p class="intake-value" lang="${field?lang:'en'}">${esc(current?.value??'No approved value.')}</p>
 ${current?`<p>${esc(current.source)}</p>`:''}
 ${candidate?`<p class="ga-index">PROPOSED VALUE</p><p class="intake-value" lang="${field?lang:'en'}">${esc(candidate.value)}</p><p>${esc(candidate.source)}</p>`:''}`;
 const fields=(field?`<label>Proposed text · ${lang.toUpperCase()}<textarea lang="${lang}" name="value" rows="5" maxlength="700" required>${esc(candidate?.value)}</textarea></label>`:
 input('value',contactLabels[key],candidate?.value,key==='phone'?36:key==='email'?254:700))+source(candidate);
 return {view,fields};
}
export function renderIntake({property,draft,profile,snapshot,csrf,key='hero',saved=false,error='',entered=null,versions=false}){
 const base='/studio/project/'+property.id,path=base+'/intake';
 const model=catalog(property,profile,snapshot.facts);
 const groups=[...baseGroups,...commerceGroups(model)];
 const group=groups.find(([,fields])=>Object.hasOwn(fields,key));
 if(!group&&key!=='review')throw new IntakeProblem('Choose a valid profile field.');
 const [section,labels]=group??['Review',{}];
 const photo=labels===photoLabels;
 const row=snapshot[photo?'photos':'facts'][key];
 const n=Object.keys(snapshot.photos).length+Object.keys(snapshot.facts).length;
 const pending=k=>Object.hasOwn(snapshot.photos,k)||Object.hasOwn(snapshot.facts,k);
 const tab=(k,title,active)=>`<a href="${path}?field=${k}"${active?' aria-current="page"':''}>${esc(title)}</a>`;
 const header=`
 <header><div><p class="ga-index">PRIVATE PROFILE · SITE V${draft.version}</p><h1>${esc(property.dna.name)}</h1></div>
 ${versions?`<a class="ga-link" href="${base}/versions">Profile versions</a>`:''}<a class="ga-link" href="${base}">Return to editor</a></header>
 <nav class="intake-sections" aria-label="Profile sections">${groups.map(([name,keys])=>tab(Object.keys(keys)[0],name,name===section)).join('')}${tab('review','Review changes · '+n,key==='review')}</nav>
`;
 if(key==='review')return `<article class="intake">${header}${error?'<p role="alert">'+esc(error)+'</p>':''}${proposalReview(path,snapshot,profile,draft,groups,model,property,csrf)}</article>`;
 const tokens=hidden('csrf',csrf)+hidden('stamp',snapshot.stamp)+hidden('key',key);
 const item=commercialKey(key);
 const links=`<nav class="intake-fields" aria-label="${section} fields">${Object.entries(labels).map(([k,v])=>tab(k,v+(pending(k)?' · Pending':''),k===key)).join('')}</nav>`;
 const fieldsNav=item&&Object.keys(labels).length>8?
  `<details class="inventory-picker"><summary>Choose entry · ${esc(labels[key])}</summary>${links}</details>`:links;
 const current=photo&&approvedFor(profile,key);
 const media=path+'/'+snapshot.stamp+'/'+key+'.webp';
 const editor=item?inventoryEditor(item,key,model,profile,property.dna.currency,row,entered):photo?photoEditor(current,row,media,entered??row):factEditor(profile,key,row);
 const formFields=entered&&!photo&&!item?factEditor(profile,key,entered).fields:editor.fields;
 return `<article class="intake">
 ${header}
 ${fieldsNav}
 ${error?`<p role="alert">${esc(error)}${photo?' Reselect the file if replacing or adding a photo.':''}</p>`:saved?'<p role="status">Proposal updated. The saved website and approved profile are unchanged.</p>':''}
 <div class="intake-grid">
 <section class="intake-proof${item?' intake-catalog':''}">${item?'':`<p class="ga-index">${esc(section.toUpperCase())} · ${n} PENDING</p><h2>${esc(labels[key])}</h2>`}${editor.view}</section>
 <section class="intake-entry" id="proposal-form"><h2>${row?'Edit proposal':'Propose a change'}</h2>
 ${editor.approved??''}<p>Only authorised project reviewers can see these changes. Approval is separate.</p>
 <form method="post" action="${path}" ${photo?'enctype="multipart/form-data"':''} class="activation-form">
 ${tokens}${hidden('action','propose')}${formFields}
 <button class="ga-button" type="submit">Save proposal</button></form>
 ${row?`<details><summary>Discard proposal</summary><form method="post" action="${path}" class="activation-form">${tokens}${hidden('action','discard')}<label class="intake-confirm"><input type="checkbox" required name="confirm" value="yes">Remove only this pending change.</label><button class="ga-button" type="submit">Confirm removal</button></form></details>`:''}
 </section></div></article>`;
}
