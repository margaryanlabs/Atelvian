// Shared presentation vocabulary for the public guest reference experiences.
// These labels describe synthetic state, not live hotel data.
export const guestTabs=Object.freeze([['home','My stay'],['concierge','Concierge'],['dining','Dining'],['requests','Requests'],['hotel','Hotel guide']].map(Object.freeze));
export const guestIcons=Object.freeze({home:'⌂',concierge:'✧',dining:'◈',requests:'≡',hotel:'◎'});
export const careStages=Object.freeze([['requested','Received','Request received'],['assigned','Assigned','Team assigned'],['accepted','Accepted','Team accepted'],['in_progress','In progress','Service in progress'],['completed','Completed','Service complete']].map(Object.freeze));
const e=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function guestNavContent(id,label){return '<span aria-hidden="true">'+e(guestIcons[id])+'</span><small>'+e(label)+'</small>'}
export function guestStayContext(room,{dnd=false,known=true}={}){
 return '<div class="im-guest-context"><div><small>YOUR ROOM / SAMPLE</small><strong>'+e(room)+'</strong></div><div><small>PRIVACY</small><strong>'+(known?(dnd?'Do not disturb':'Available for requests'):'Explore privacy')+'</strong></div></div>';
}
export function careProgress(stage){
 const index=Number.isInteger(stage)?Math.max(-1,Math.min(4,stage)):-1;
 return '<div class="im-care-progress" aria-label="'+(index+1)+' of 5 example stages reached">'+careStages.map(([id,label],i)=>'<div class="'+(i<=index?'im-care-reached':'')+'"'+(i===index?' aria-current="step"':'')+'><span aria-hidden="true">'+(i<index?'✓':i+1)+'</span><small>'+e(label)+'</small></div>').join('')+'</div>';
}
