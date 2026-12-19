import {contactLabels,stayLabels,photoLabels,focalPoints,IntakeProblem} from './factory-intake.mjs';

const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const hidden=(key,value)=>`<input type="hidden" name="${key}" value="${esc(value)}">`;
const langs=lang=>Object.fromEntries(Object.entries(stayLabels).map(([k,v])=>[lang+'.'+k,v]));
const groups=[['Photography',photoLabels],['Contacts',contactLabels],['English',langs('en')],['Русский',langs('ru')]];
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
function proposalReview(path,snapshot,profile,version){
 const rows=groups.flatMap(([section,labels])=>Object.entries(labels).flatMap(([key,label])=>{
  const photo=labels===photoLabels;
  const proposed=snapshot[photo?'photos':'facts'][key];
  if(!proposed)return [];
  const current=approvedFor(profile,key);
  const lang=key.startsWith('ru.')?'ru':'en';
  const changed=proposed.siteVersion!==version||proposed.profileRevision!==(profile?.revision??null);
  const cell=(row,title,url='')=>{
   const text=photo?row?.alt:row?.value;
   const content=row?`${photo?`<img src="${esc(url)}" data-focus="${esc(row.focus)}" alt="${esc(row.alt)}" loading="lazy"><small>${row.width} × ${row.height} px · ${focusNames[row.focus]} focus</small>`:''}
    <p lang="${lang}">${esc(text)}</p><small>${esc(row.source)}</small>`:'<p>No approved value.</p>';
   return `<div><p class="ga-index">${title}</p>${content}</div>`;
  };
  return [`<section class="intake-comparison">
    <div><p class="ga-index">${esc(section.toUpperCase())}</p><h3>${esc(label)}</h3>
    <a class="ga-link" href="${path}?field=${key}">Edit ${esc(label.toLowerCase())}</a>
    <small>${new Date(proposed.submittedAt).toISOString().slice(0,16).replace('T',' ')} UTC</small>
    ${changed?'<strong>Recheck against the current site or profile.</strong>':''}</div>
    ${cell(current,'APPROVED',current?.url)}
    ${cell(proposed,'PROPOSED',path+'/'+snapshot.stamp+'/'+key+'.webp')}
    </section>`];
 }));
 return `<section class="intake-review"><h2>Review changes</h2>
  <p>${rows.length?'Check each source and compare the proposed change with its approved version. Saving a proposal does not grant publication rights.':'No pending changes. Choose a section to propose a new value or photograph.'}</p>
  ${rows.join('')}</section>`;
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
export function renderIntake({property,draft,profile,snapshot,csrf,key='hero',saved=false,error='',entered=null}){
 const base='/studio/project/'+property.id,path=base+'/intake';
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
 <a class="ga-link" href="${base}">Return to editor</a></header>
 <nav class="intake-sections" aria-label="Profile sections">${groups.map(([name,keys])=>tab(Object.keys(keys)[0],name,name===section)).join('')}${tab('review','Review changes · '+n,key==='review')}</nav>
`;
 if(key==='review')return `<article class="intake">${header}${proposalReview(path,snapshot,profile,draft.version)}</article>`;
 const tokens=hidden('csrf',csrf)+hidden('stamp',snapshot.stamp)+hidden('key',key);
 const current=photo&&approvedFor(profile,key);
 const media=path+'/'+snapshot.stamp+'/'+key+'.webp';
 const editor=photo?photoEditor(current,row,media,entered??row):factEditor(profile,key,row);
 const formFields=entered&&!photo?factEditor(profile,key,entered).fields:editor.fields;
 return `<article class="intake">
 ${header}
 <nav class="intake-fields" aria-label="${section} fields">${Object.entries(labels).map(([k,v])=>tab(k,v+(pending(k)?' · Pending':''),k===key)).join('')}</nav>
 ${error?`<p role="alert">${esc(error)}${photo?' Reselect the file if replacing or adding a photo.':''}</p>`:saved?'<p role="status">Proposal updated. The saved website and approved profile are unchanged.</p>':''}
 <div class="intake-grid">
 <section class="intake-proof"><p class="ga-index">${esc(section.toUpperCase())} · ${n} PENDING</p><h2>${esc(labels[key])}</h2>${editor.view}</section>
 <section class="intake-entry"><h2>${row?'Edit proposal':'Propose a change'}</h2>
 <p>Only authorised project reviewers can see these changes. Approval is separate.</p>
 <form method="post" action="${path}" ${photo?'enctype="multipart/form-data"':''} class="activation-form">
 ${tokens}${hidden('action','propose')}${formFields}
 <button class="ga-button" type="submit">Save proposal</button></form>
 ${row?`<details><summary>Discard proposal</summary><form method="post" action="${path}" class="activation-form">${tokens}${hidden('action','discard')}<label class="intake-confirm"><input type="checkbox" required name="confirm" value="yes">Remove only this pending change.</label><button class="ga-button" type="submit">Confirm removal</button></form></details>`:''}
 </section></div></article>`;
}
