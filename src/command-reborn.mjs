// Display-only primitives. No role grants, mutations, or synthetic metrics.
const e=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const steps=[['assigned','Assigned'],['accepted','Accepted'],['in_progress','In progress'],['completed','Completed']];
export function serviceProgress(status){
 const index=steps.findIndex(([id])=>id===status);
 if(index<0)return '';
 return '<ol class="command-progress" aria-label="Service progress">'+steps.map(([id,label],i)=>'<li class="'+(i<=index?'command-reached':'command-pending')+'"'+(i===index?' aria-current="step"':'')+'><span aria-hidden="true">'+(i<index?'✓':String(i+1).padStart(2,'0'))+'</span><small>'+e(label)+'</small></li>').join('')+'</ol>';
}
export function workspaceNav(modules,view){
 const groups=[['Hotel',['overview','reservations','rooms','guests']],['Operations',['operations','finance']],['Digital presence',['website','growth']],['Account',['membership']]];
 return '<nav class="owner-nav command-nav" aria-label="Owner workspace">'+groups.map(([title,ids])=>'<div class="command-nav-group"><span>'+e(title)+'</span>'+ids.map(id=>{const m=modules.find(x=>x[0]===id);return m?'<a href="/workspace-demo?view='+id+'"'+(view===id?' aria-current="page"':'')+'>'+e(m[1])+'</a>':''}).join('')+'</div>').join('')+'</nav>';
}
export function readinessMeter(ready,total){
 if(!Number.isSafeInteger(ready)||!Number.isSafeInteger(total)||total<1||ready<0||ready>total)throw Error('Invalid readiness');
 return '<meter class="command-readiness" min="0" max="'+total+'" value="'+ready+'" aria-label="Completed structural readiness checks">'+ready+' / '+total+'</meter>';
}


// Shared S08 presentation: occupancy, readiness and privacy are independent axes.
// Unknown privacy is explicitly not measured; never infer availability from occupancy.
const roomReadiness={ready:'Ready',dirty:'Needs cleaning',clean:'Clean',inspection_required:'Inspection required',occupied:'Occupied',out_of_service:'Out of service'};
export function roomSignal(room,{taskStatus=null}={}){
 const occupied=typeof room.occupied==='boolean'?room.occupied:!!room.stayId;
 const privacy=typeof room.dnd==='boolean'?(room.dnd?'Do not disturb':'Off'):'Not reported';
 const readiness=Object.hasOwn(roomReadiness,room.readiness)?roomReadiness[room.readiness]:'Not reported';
 const label=taskStatus&&steps.find(([id])=>id===taskStatus)?.[1];
 return '<article class="sv-room-signal'+(room.dnd===true?' sv-room-private':'')+'"><div class="sv-room-signal-head"><div><small>REGISTERED ROOM</small><strong>'+e(room.label)+'</strong></div><span class="sv-room-occupancy">'+(occupied?'Active stay':'No active stay')+'</span></div><dl><div><dt>Readiness</dt><dd>'+e(readiness)+'</dd></div><div><dt>Guest privacy</dt><dd>'+e(privacy)+'</dd></div>'+(label?'<div><dt>Service task</dt><dd>'+e(label)+'</dd></div>':'')+'</dl></article>';
}
export function taskBoard(tasks,{roomLabel=t=>t.room,link=null}={}){
 const stages=[['requested','Received'],...steps],known=new Set(stages.map(([id])=>id));
 const card=t=>'<article class="sv-task-ticket"><small>ROOM '+e(roomLabel(t)??'—')+'</small><strong>'+e(({cleaning:'Housekeeping',towels:'Fresh towels',maintenance:'Maintenance'})[t.kind]??'Service request')+'</strong>'+(t.dnd===true?'<span class="sv-task-privacy">Do not disturb</span>':'')+(link?link(t):'')+'</article>';
 return '<div class="sv-task-board" aria-label="Service work by status">'+[...stages,...(tasks.some(t=>!known.has(t.status))?[['other','Other']]:[])].map(([id,label])=>{const rows=tasks.filter(t=>id==='other'?!known.has(t.status):t.status===id);return '<section class="sv-task-lane"><header><h4>'+e(label)+'</h4><span>'+rows.length+'</span></header><div>'+ (rows.length?rows.map(card).join(''):'<p class="sv-task-empty">No sample tasks</p>')+'</div></section>'}).join('')+'</div>';
}

// I11: compact operational focus. Use supplied room/task projections, never infer full hotel occupancy.
export function operationalFocus(rooms,tasks,{roomLabel=t=>t.room}={}){
 const occupied=rooms.filter(r=>typeof r.occupied==='boolean'?r.occupied:!!r.stayId).length;
 const privateCount=rooms.filter(r=>r.dnd===true).length;
 const unknown=rooms.filter(r=>typeof r.dnd!=='boolean').length;
 const open=tasks.filter(t=>['requested','assigned','accepted','in_progress'].includes(t.status));
 const rows=[['Registered rooms',rooms.length],['Active stays',occupied],['Open service tasks',open.length],['Privacy active',unknown===rooms.length&&rooms.length?'Not reported':privateCount+(unknown?' · partial coverage':'')]];
 return '<div class="im-operational-focus"><div class="im-operation-metrics">'+rows.map(([k,v])=>'<div><small>'+e(k)+'</small><strong>'+e(v)+'</strong></div>').join('')+'</div><section class="im-attention"><h3>Service attention</h3>'+(open.length?'<ul>'+open.map(t=>'<li><div><strong>'+e(({cleaning:'Housekeeping',towels:'Fresh towels',maintenance:'Maintenance'})[t.kind]??'Service request')+'</strong><small>Room '+e(roomLabel(t)??'—')+'</small></div><span>'+e(t.status.replaceAll('_',' '))+'</span></li>').join('')+'</ul>':'<p>No open service tasks in this snapshot.</p>')+'</section><p class="im-operation-note">Registered rooms only. Room readiness, guest privacy and service status are independent.</p></div>';
}

 // Review suggestions based only on supplied reference records. Unknown privacy is
 // never treated as consent; active stays and readiness are independent.
export function operationalPriorities(rooms,tasks){
 const privateRooms=rooms.filter(r=>r.dnd===true);
 const unknownPrivacy=rooms.filter(r=>typeof r.dnd!=='boolean');
 const inspections=rooms.filter(r=>r.readiness==='inspection_required');
 const dirty=rooms.filter(r=>r.readiness==='dirty');
 const newTasks=tasks.filter(t=>t.status==='requested');
 const assigned=tasks.filter(t=>t.status==='assigned');
 const open=tasks.filter(t=>['requested','assigned','accepted','in_progress'].includes(t.status));
 const rows=[];
 if(privateRooms.length)rows.push({key:'privacy',label:'Respect active privacy',count:privateRooms.length,copy:'Do not enter rooms with active privacy. Review the recorded room policy.',view:'rooms'});
 if(unknownPrivacy.length)rows.push({key:'unknown-privacy',label:'Verify privacy coverage',count:unknownPrivacy.length,copy:'Privacy is not reported for these registered rooms; unknown does not mean off.',view:'rooms'});
 if(inspections.length)rows.push({key:'inspection',label:'Review inspection status',count:inspections.length,copy:'Inspection required; do not infer that a room is ready for arrival.',view:'rooms'});
 if(dirty.length)rows.push({key:'dirty',label:'Review room care',count:dirty.length,copy:'Rooms recorded as needing cleaning. Confirm privacy before arranging service.',view:'rooms'});
 if(newTasks.length)rows.push({key:'requested',label:'Review new requests',count:newTasks.length,copy:'Requests awaiting assignment in the supplied snapshot.',view:'operations'});
 if(assigned.length)rows.push({key:'assigned',label:'Review assigned work',count:assigned.length,copy:'Assigned tasks awaiting acceptance in the supplied snapshot.',view:'operations'});
 return {rows,open:open.length,registered:rooms.length};
}
export function renderOperationalPriorities(rooms,tasks,{linkQueue=false}={}){
 const {rows}=operationalPriorities(rooms,tasks);
 return '<section class="mj-command-priorities" aria-label="Operational review priorities"><div class="mj-priority-heading"><p class="ga-index">COMMAND / REVIEW FIRST</p><h3>What needs your attention?</h3><p>Review suggestions from recorded sample states, not an urgency prediction.</p></div>'+(rows.length?'<div class="mj-priority-list">'+rows.map(row=>'<article data-priority="'+e(row.key)+'"><div><small>'+e(row.key==='privacy'?'PRIVACY':row.key==='unknown-privacy'?'DATA COVERAGE':row.view==='rooms'?'ROOM READINESS':'SERVICE WORK')+'</small><h4>'+e(row.label)+'</h4><p>'+e(row.copy)+'</p></div><strong class="mj-priority-count">'+row.count+'</strong><a href="/workspace-demo?view='+row.view+(linkQueue&&row.view==='operations'?'&amp;queue='+e(row.key)+'#workboard':'')+'" class="ga-link">Review '+(row.view==='rooms'?'rooms':'operations')+' →</a></article>').join('')+'</div>':'<p>No review items identified in these recorded states. This does not establish hotel-wide readiness.</p>')+'<p class="mj-priority-note">Counts may overlap. Registered sample records only; no automated dispatch or live hotel alerts.</p></section>';
}

// Presentation guidance only. No readiness mutation or entry authorization.
export function roomCareReview(room,taskStatus){
 if(room.dnd===true)return {kind:'privacy',title:'Privacy takes priority',copy:'Do not enter. An assigned or accepted task does not override guest privacy.'};
 if(typeof room.dnd!=='boolean')return {kind:'unknown',title:'Confirm privacy first',copy:'Privacy is not reported. Do not interpret missing information as permission to enter.'};
 if(taskStatus==='completed')return {kind:'review',title:'Service complete, readiness separate',copy:'Completion of the sample task is not confirmation that the room is available for a new guest. Review recorded readiness and any required inspection.'};
 return {kind:'service',title:'Follow the service workflow',copy:'Check recorded room readiness, active stay and privacy independently before acting.'};
}
export function renderRoomCareReview(room,taskStatus){
 const x=roomCareReview(room,taskStatus);
 return '<section class="mj-care-review" data-review="'+e(x.kind)+'"><small>OPERATIONAL GUIDANCE / SAMPLE</small><strong>'+e(x.title)+'</strong><p>'+e(x.copy)+'</p></section>';
}
