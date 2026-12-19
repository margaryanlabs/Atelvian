// SiteSpec stores author copy or a typed reference. No resolved profile data,
// media URLs, CSS, HTML or file paths enter a section from the editor.
export const sectionLimit=16;
export const photoSubjects=Object.freeze({interior:'Interior',exterior:'Exterior',rooms:'Rooms',restaurant:'Dining',services:'Services',hero:'Main cover'});
const manual=(name,description)=>({name,description});
const reference=(name,pages)=>({name,profile:true,pages:pages.split(' ')});
export const sectionTypes=Object.freeze({
 text:manual('Editorial text','A heading and a short passage.'),
 feature:manual('Photo feature','A photograph alongside a passage.'),
 question:manual('Question and answer','An expandable answer.'),
 link:manual('Page invitation','A link to another saved page.'),
 story:reference('Hotel story','home about experiences gallery'),
 rooms:reference('Rooms and rates','home rooms reservations offers gallery'),
 services:reference('Guest services','home services experiences restaurant rooms'),
 restaurant:reference('Breakfast','home restaurant services rooms'),
 location:reference('Location','home about location contact experiences'),
 policies:reference('Stay policies','home policies reservations faq rooms'),
 contact:reference('Contact details','home contact location reservations about')
});
export class SectionError extends Error {}
const check=(valid,message='Invalid section.')=>{if(!valid)throw new SectionError(message)};
const validId=x=>typeof x==='string'&&/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(x);
const copy=(value,max,label)=>{
 check(typeof value==='string'&&value.trim()&&value.trim().length<=max&&!/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(value),
  'Enter '+label+' of up to '+max+' characters.');
 check(!/<\/?[a-z][^>]*>/i.test(value),'Use plain text without HTML tags.');
 return value.trim().replace(/\r\n?/g,'\n');
};
export function compatible(kind,slug){
 return typeof kind==='string'&&Object.hasOwn(sectionTypes,kind)&&
  (!sectionTypes[kind].pages||sectionTypes[kind].pages.includes(slug));
}
export function normalizeSections(rows,slug,slugs){
 check(Array.isArray(rows)&&rows.length<=sectionLimit,'Use at most '+sectionLimit+' sections per page.');
 const ids=new Set(),sources=new Set();
 return Array.from(rows,r=>{
  check(r&&typeof r==='object'&&!Array.isArray(r)&&validId(r.id)&&!ids.has(r.id)&&typeof r.hidden==='boolean');
  ids.add(r.id);
  const {id,kind,hidden}=r;
  check(compatible(kind,slug),'Choose a section compatible with this page.');
  const title=copy(r.title,120,'a heading');
  const row={id,kind,title,hidden};
  if(sectionTypes[kind].profile){
   check(!sources.has(kind),'This profile section already exists on the page.');
   sources.add(kind);
  }else row.body=copy(r.body,1400,'a passage');
  if(kind==='feature'){
   check(typeof r.subject==='string'&&Object.hasOwn(photoSubjects,r.subject),'Choose a supported photograph.');
   row.subject=r.subject;
  }
  if(kind==='link'){
   check(typeof r.target==='string'&&r.target!==slug&&slugs.has(r.target),'Choose another saved page.');
   row.target=r.target;
  }
  check(Object.keys(r).every(k=>Object.hasOwn(row,k)),'Unexpected section field.');
  return row;
 });
}
export function visibleCopy(page){
 return [page.body,...(page.sections??[]).filter(x=>!x.hidden).flatMap(x=>[x.title,x.body??''])].join('\n');
}

// The caller supplies the current normalized page, never an array from a form.
export function changeSections(page,slugs,command,newId){
 const rows=[...(page.sections??[])];
 const {action,id,fields}=command;
 const index=rows.findIndex(x=>x.id===id);
 if(action==='add'){
  check(id===undefined&&fields&&validId(newId));
  rows.push({...fields,id:newId,hidden:false});
 }else{
  check(index>=0,'Reopen the current section.');
  const row=rows[index];
  if(action==='edit'){
   check(fields&&fields.kind===row.kind,'The section type cannot change during editing.');
   rows[index]={...fields,id,hidden:row.hidden};
  }else if(action==='earlier'||action==='later'){
   const dest=index+(action==='earlier'?-1:1);
   check(rows[dest],'This section cannot move any further.');
   [rows[index],rows[dest]]=[rows[dest],row];
  }else if(action==='hide'||action==='show'){
   check(row.hidden!==(action==='hide'),'Visibility has already changed.');
   rows[index]={...row,hidden:!row.hidden};
  }else if(action==='remove'){
   check(command.confirm==='yes','Confirm removal first.');
   rows.splice(index,1);
  }else throw new SectionError('Choose a supported section action.');
 }
 return normalizeSections(rows,page.slug,slugs);
}
