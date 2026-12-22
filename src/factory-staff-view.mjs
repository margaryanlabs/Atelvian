import {readFile} from 'node:fs/promises';
import {serviceProgress} from './command-reborn.mjs';
import {websiteThemeCSS} from './studio-theme-css.mjs';
import {kinds,stages,verbs,staffURL} from './factory-staff.mjs';

import {foundation} from './editorial.mjs';
export const staffCSS=foundation+'\n'+websiteThemeCSS()+'\n'+await readFile(new URL('../public/factory-staff.css',import.meta.url),'utf8');
const e=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const link=(url,label)=>`<a href="${e(url)}">${e(label)}</a>`;
const filter=(href,label,current,count)=>`<a href="${e(href)}"${current?' aria-current="page"':''}>${e(label)}${count===undefined?'':` <span>${count}</span>`}</a>`;
const queues={all:'All tasks',waiting:'Unassigned',active:'Active',visits:'Housekeeping visits',recovery:'Open follow-ups',history:'History'};

function controls(t,path,csrf,form){
 if(t.missed)return '<p>Window passed. Contact reception to arrange a new visit.</p>';
 if(t.early&&t.advance==='in_progress')return '<p>Refresh when the arrival window opens.</p>';
 const department=t.department==='maintenance'?'Maintenance':'Housekeeping';
 if(t.eligible!==undefined)return `<p class="eligibility">${department} · ${t.eligible} eligible ${t.eligible===1?'member':'members'}</p>`;
 if(t.choices){
  const assigned=t.handoff?`<p>Assigned to ${t.current?department+' · Member '+t.current:'a previous team member'}</p>`:'';
  if(!t.choices.length)return assigned+`<p>No eligible ${department.toLowerCase()} staff available.</p>`;
  const options=t.choices.map((id,i)=>`<option value="${e(id)}">${department} · Member ${t.current&&i+1>=t.current?i+2:i+1}</option>`).join('');
  const select=`<label><span class="sr">Team member for ${e(kinds[t.kind])}, room ${e(t.room)}</span><select name="workerId" required><option value="">Choose team member</option>${options}</select></label>`;
  if(t.handoff)return assigned+`<details><summary>Shift handoff</summary>
   <p>The incoming member must accept before starting.</p>
   ${form(path,csrf,'handoff',{taskId:t.id,version:t.version},'Hand over task',select+
    '<label class="handoff"><input type="checkbox" name="confirm" value="yes" required> I verified the incoming team member.</label>')}</details>`;
  return form(path,csrf,'assign',{taskId:t.id,version:t.version},t.visit?'Confirm visit and assign':'Assign service',select);
 }
 if(t.advance)return form(path,csrf,'advance',{taskId:t.id,version:t.version,status:t.advance},verbs[t.advance]);
 return '';
}

export function renderStaff(v,{csrf,form,studioAccess=false,teamEnabled=false,deskEnabled=false,servicesEnabled=false}={}){
 const {propertyId:id,preview,management,kind,queue}=v;
 const base='/studio/project/'+id;
 const url=patch=>staffURL(id,{...v,page:1,...patch});
 const current=url({page:v.page});
 const group=Object.entries(queues).filter(([k])=>management||k!=='waiting').map(([k,label])=>
  filter(url({queue:k}),label,queue===k,k==='visits'?v.visits:k==='recovery'?v.recoveries:v.totals[k])).join('');
 const services=Object.entries({all:'All services',...kinds}).map(([k,label])=>filter(url({kind:k}),label,kind===k)).join('');
 const path=preview?'/studio/staff.css':'/team/staff.css';
 const scope=preview?'Staff preview':management?'Service coordination':'My assignments';
 const actions=v.rows.map((t,i)=>{
  const title='service-'+i;
  const cancel=t.cancel?form(current,csrf,'cancelVisit',{taskId:t.id,version:t.version},
   t.status==='requested'?'Decline visit':'Cancel visit',
   '<label class="handoff"><input type="checkbox" name="confirm" value="yes" required> Close this appointment and notify the guest in Live.</label>'):'';
  const control=controls(t,current,csrf,form)+cancel;
  return `<article class="job ${t.group}" aria-labelledby="${title}">
   <div class="subject">${t.recovery?'<p class="eyebrow">Guest follow-up</p>':''}<h2 id="${title}"><span>Room ${e(t.room)}</span>${kinds[t.kind]}</h2>
   ${t.window?`<p>${e(t.window)}</p>${t.guestCancelled?'<p>Cancelled by guest</p>':''}`:''}</div>
   <div class="state">${t.handedOver?'<p>Shift handoff</p>':''}${serviceProgress(t.status)||'<p>'+stages[t.status]+'</p>'}</div>
   ${control?`<div class="control">${control}</div>`:''}</article>`;
 }).join('');
 const empty=queue!=='all'||kind!=='all'?`No tasks match these filters. ${link(url({queue:'all',kind:'all'}),'Clear filters')}`:
   management?'There are no service requests for this property.':'No tasks have been assigned to you.';
 const switcher=preview&&teamEnabled?link(staffURL(id,{queue,kind,page:v.page}),'Open team workspace'):!preview&&studioAccess?link(base,'Website Studio'):'';
 const previous=v.page>1?link(url({page:v.page-1}),'Previous'):'',following=v.page<v.pages?link(url({page:v.page+1}),'Next'):'';
 const hasAssignment=!preview&&management&&v.rows.some(r=>r.choices?.length);
 return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
 <meta name="robots" content="noindex,nofollow"><title>${scope} · ${e(v.name)}</title><link rel="stylesheet" href="${path}"></head>
 <body class="${v.collection} ${management?'coordination':'personal'}"><a class="skip" href="#tasks">Skip to tasks</a>
 <header>${link(preview?base:'/team',preview?'← Studio':'← Your team')}<span>${preview?'Private preview · V'+v.version:'ATELVIAN · Staff'}</span></header>
 <main><div class="heading"><div><p class="eyebrow">${scope}</p><h1>${e(v.name)}</h1></div>
 <div class="tools">${switcher}${!preview&&management&&servicesEnabled?link('/team/'+id+'/services','Service orders'):''}${!preview&&management&&deskEnabled?link('/team/'+id+'/reservations','Reservation desk')+link('/team/'+id+'/rooms','Rooms and arrivals'):''}${!preview&&management&&studioAccess?link('/team/'+id+'/concierge','Guest answers'):''}${link(current,'Refresh')}</div></div>
 <p class="context">${preview?'Read only. Assignments are managed in the team workspace.':management?'Service requests across this property.':'Only your assigned tasks appear here.'} ${v.limited?'Showing up to 500 authorized tasks, oldest open work first. ':''}Refresh for updates.</p>
 <nav class="queue-nav" aria-label="Task status">${group}</nav>
 <nav class="services" aria-label="Service type">${services}</nav>
 ${hasAssignment?'<p class="note">Confirm the member number before assigning. Numbers follow the current department list. Verified names are unavailable.</p>':''}
 <section id="tasks" tabindex="-1" aria-label="Service tasks">${actions||`<p class="empty">${empty}</p>`}</section>
 ${v.pages>1?`<nav class="pager" aria-label="Task pages">${previous}<span>Page ${v.page} of ${v.pages}</span>${following}</nav>`:''}
 </main><footer>${e(v.name)} · Private workspace</footer></body></html>`;
}
