// MAJESTY M03: stable fragment navigation, no script or external dependencies.
const chapter=(key,number,label,description,scenes)=>Object.freeze({key,number,label,description,scenes:Object.freeze(scenes.map(s=>Object.freeze(s)))});
export const majestyChapters=Object.freeze([
 chapter('create','I','Create','Design your identity, website and direct reservations.',[['l01','Grand Arrival'],['l02','Transformation'],['l04','Digital Hotel'],['l05','Private Design Collection'],['l03','Architect'],['l06','Reserve'],['l07','Direct Independence']]),
 chapter('operate','II','Operate','Explore guest care, service and hotel operations.',[['l08','Guest Intelligence'],['l09','Synapse'],['l10','Physical Collection'],['l11','Brand Studio'],['l12','Hotel Command'],['l13','Living Operations'],['l14','Commerce']]),
 chapter('grow','III','Grow','Review discovery and direct booking economics.',[['l15','Growth Intelligence'],['l16','Economics']]),
 chapter('discover','IV','Discover','Explore the intelligence, stories and membership.',[['l17','Intelligence Core'],['l18','Hospitality Stories'],['l19','Membership'],['l20','Grand Finale']])
]);
const e=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function renderMajestyNavigation(){
 // Create enters the first design workspace, not the hero above the directory.
 const acts=majestyChapters.map(c=>'<a href="#'+(c.key==='create'?'l03':c.scenes[0][0])+'"><strong>'+e(c.label)+'</strong><small>'+e(c.description)+'</small><span class="ux-chapter-action">Explore '+e(c.label)+' <span aria-hidden="true">↓</span></span></a>').join('');
 const directory=majestyChapters.map(c=>'<div><h3>'+c.number+' / '+e(c.label)+'</h3><ol>'+c.scenes.map(([id,label],index)=>'<li><a href="#'+id+'"><span>'+String(Number(c.scenes[0][0].slice(1))+index).padStart(2,'0')+'</span>'+e(label)+'</a></li>').join('')+'</ol></div>').join('');
 return '<aside id="mj-chapter-directory" class="mj-chapter-directory" aria-label="Explore the four acts"><div class="mj-chapter-inner"><div class="mj-chapter-intro"><h2>Explore your digital hotel.</h2><p>Choose the outcome you want to explore.</p></div><nav class="mj-chapter-acts" aria-label="Chapter navigation">'+acts+'</nav><details class="mj-chapter-index"><summary>Explore all 20 sections <span aria-hidden="true">+</span></summary><nav aria-label="All twenty sections" class="mj-chapter-list">'+directory+'</nav></details><a class="ux-experience-link" href="/experience">Open all product demonstrations <span aria-hidden="true">↗</span></a></div></aside><div class="mj-scroll-progress" aria-hidden="true"></div>';
}
export function renderMajestyActEntry(id){
 const c=majestyChapters.slice(1).find(ch=>ch.scenes[0][0]===id);
 if(!c)return '';
 return '<nav class="mj-act-entry" aria-label="'+e(c.label)+' chapter navigation"><span>ACT '+c.number+' / '+e(c.label.toUpperCase())+'</span><a href="#mj-chapter-directory">All chapters <span aria-hidden="true">↑</span></a><a href="#l01">Arrival <span aria-hidden="true">↑</span></a></nav>';
}
