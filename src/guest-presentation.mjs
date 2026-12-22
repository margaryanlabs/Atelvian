// Shared presentation vocabulary for the public guest reference experiences.
// These labels describe synthetic state, not live hotel data.
export const guestTabs=Object.freeze([['home','My stay'],['concierge','Concierge'],['dining','Dining'],['requests','Requests'],['hotel','Hotel guide']].map(Object.freeze));
export const guestIcons=Object.freeze({home:'⌂',concierge:'✧',dining:'◈',requests:'≡',hotel:'◎'});
export const careStages=Object.freeze([['requested','Received','Request received'],['assigned','Assigned','Team assigned'],['accepted','Accepted','Team accepted'],['in_progress','In progress','Service in progress'],['completed','Completed','Service complete']].map(Object.freeze));
const e=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const lineIcons=Object.freeze({
 home:'M4 21V11a8 8 0 0 1 16 0v10H4Zm5 0V11a3 3 0 0 1 6 0v10M12 3v4',
 concierge:'M2 19h20M4 16a8 8 0 0 1 16 0H4ZM12 8V5m-2 0h4',
 dining:'M4 3v6a3 3 0 0 0 6 0V3M7 3v18M19 3c-3 2-4 5-4 10h4m0-10v18',
 requests:'M9 5H5v16h14V5h-4M9 3h6v4H9zM8 14l3 3 5-6',
 hotel:'M12 6Q8 3 2 4v15q6-1 10 2 4-3 10-2V4q-6-1-10 2v15',
 cleaning:'M10 3Q9 12 2 13q7 1 8 9 1-8 8-9-7-1-8-10Zm9-1v6m-3-3h6',
 towels:'M6 12a4 4 0 1 1 0-8h13v8H6Zm0 0a4 4 0 1 0 0 8h15v-8h-2M6 8h9M6 16h11',
 maintenance:'M14 4a6 6 0 0 0-3 7L3 19l2 2 8-8a6 6 0 0 0 7-7l-4 4-3-3 3-4Z',
 arrow:'M3 12h17m-6-6 6 6-6 6'
});
export function guestIcon(id){
 return '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="'+lineIcons[id]+'"/></svg>';
}
export function guestNavContent(id,label){return '<span aria-hidden="true">'+guestIcon(id)+'</span><small>'+e(label)+'</small>'}
// Line work only. No access code, implied rewards or invented stay dates.
export function cardEngraving(){
 const arches=Array.from({length:12},(_,i)=>{
  const r=27+i*5;
  return 'M'+(100-r)+' 205V94a'+r+' '+r+' 0 0 1 '+(2*r)+' 0v111';
 }).join('');
 return '<svg class="guest-engraving" aria-hidden="true" viewBox="0 0 200 205" fill="none" stroke="currentColor"><path d="'+arches+'"/><circle cx="100" cy="94" r="17"/><path d="M100 35v118M55 94h90M100 62l6 26 17 6-17 5-6 27-6-27-17-5 17-6Z"/></svg>';
}
export function guestStayContext(room,{dnd=false,known=true}={}){
 return '<div class="im-guest-context">'+cardEngraving()+'<div><small>YOUR ROOM / SAMPLE</small><strong>'+e(room)+'</strong></div><div><small>PRIVACY</small><strong>'+(known?(dnd?'Do not disturb':'Do not disturb off'):'Explore privacy')+'</strong></div></div>';
}
export function careProgress(stage){
 const index=Number.isInteger(stage)?Math.max(-1,Math.min(4,stage)):-1;
 return '<div class="im-care-progress" aria-label="'+(index+1)+' of 5 example stages reached">'+careStages.map(([id,label],i)=>'<div class="'+(i<=index?'im-care-reached':'')+'"'+(i===index?' aria-current="step"':'')+'><span aria-hidden="true">'+(i<index?'✓':i+1)+'</span><small>'+e(label)+'</small></div>').join('')+'</div>';
}

// Care status is derived from the isolated replay, not the requested URL step.
// Never equate a non-cleaning task with readiness of the room.
export function roomCareState({request=null,dnd=false,blocked=false,known=true}={}){
 if(!known)return {kind:'reference',title:'Explore room care',copy:'Follow an example housekeeping journey in the guest space.'};
 if(dnd||blocked)return {kind:'privacy',title:'Privacy mode active',copy:'Room care is not shown as completed while privacy is active. Manage privacy before requesting housekeeping.'};
 if(request?.kind==='cleaning'||request?.kind==='housekeeping'){
  const stage=careStages.findIndex(([id])=>id===request.status);
  if(stage===4)return {kind:'completed',title:'Your room is ready',copy:'Housekeeping completed in this fictional replay. Not a real hotel room status.'};
  if(stage>=0)return {kind:'progress',title:careStages[stage][2],copy:'Sample housekeeping status. No live room inspection or notification.'};
 }
 return {kind:'unknown',title:'Room care not requested',copy:'No active housekeeping request in this replay. Real room readiness is not verified.'};
}
export function renderRoomCareStatus(input={}){
 const state=roomCareState(input);
 return '<section class="mj-room-care" data-care-state="'+e(state.kind)+'" aria-label="Room care example"><p class="mj-care-kicker">ROOM CARE / SAMPLE</p><strong>'+e(state.title)+'</strong><p>'+e(state.copy)+'</p></section>';
}

// Only matching stages of the supported reference workflows can be linked.
export function careReplayHandoff(service,stage,{dnd=false,blocked=false}={}){
 if(dnd||blocked||!Number.isInteger(stage)||stage<1||stage>4)return null;
 const role=service==='cleaning'?'housekeeping':service==='maintenance'?'maintenance':null;
 return role?'/staff-demo?role='+role+'&step='+(stage-1)+'&dnd=0':null;
}
export function careGuestHandoff(kind,status,{dnd=false}={}){
 const stage=careStages.findIndex(([id])=>id===status);
 if(dnd||stage<1||!['cleaning','maintenance'].includes(kind))return null;
 return '/guest-demo?view=requests&service='+kind+'&step='+stage+'&dnd=0';
}
export function careJourneyMessage(stage,blocked=false){
 if(blocked)return 'Privacy prevents this sample workflow from continuing. Review privacy before restarting.';
 return ['Review the chosen service before starting.','The example request is recorded in the isolated replay.','The example task has been assigned to the hotel team.','The example team has acknowledged the task.','The example service is underway. No live arrival estimate is available.','The example service is complete. You may leave a sample rating.'][stage+1]??'No status is available.';
}
