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
