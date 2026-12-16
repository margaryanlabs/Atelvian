// Shared presentation vocabulary for the public guest reference experiences.
// These labels describe synthetic state, not live hotel data.
export const guestTabs=Object.freeze([['home','My stay'],['concierge','Concierge'],['dining','Dining'],['requests','Requests'],['hotel','Hotel guide']].map(Object.freeze));
export const guestIcons=Object.freeze({home:'⌂',concierge:'✧',dining:'◈',requests:'≡',hotel:'◎'});
export const careStages=Object.freeze([['requested','Received','Request received'],['assigned','Assigned','Team assigned'],['accepted','Accepted','Team accepted'],['in_progress','In progress','Service in progress'],['completed','Completed','Service complete']].map(Object.freeze));
const e=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function guestNavContent(id,label){return '<span aria-hidden="true">'+e(guestIcons[id])+'</span><small>'+e(label)+'</small>'}
export function guestStayContext(room,{dnd=false,known=true}={}){
 return '<div class="im-guest-context"><div><small>YOUR ROOM / SAMPLE</small><strong>'+e(room)+'</strong></div><div><small>PRIVACY</small><strong>'+(known?(dnd?'Do not disturb':'Do not disturb off'):'Explore privacy')+'</strong></div></div>';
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
