// Progressive enhancement of the private server-rendered chapters. No fetch,
// storage, dynamic markup, timers or continuous JS rendering.
(()=>{
 const root=document.body, film=root.querySelector('.film');
 const shots=Array.from(film.querySelectorAll('.shot'));
 const chapters=Array.from(document.querySelectorAll('#chapters a'));
 const play=document.getElementById('play'),expand=document.getElementById('expand');
 const status=document.getElementById('status');
 if(!shots.length||shots.length!==chapters.length||!window.matchMedia)return;
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const compact=matchMedia('(max-width: 44rem), (max-height: 32rem)');
 const data=navigator.connection;
 const constrained=()=>data?.saveData||['slow-2g','2g'].includes(data?.effectiveType)||
  navigator.deviceMemory<=2||navigator.hardwareConcurrency<=2;
 const allowed=()=>!reduce.matches&&!constrained()&&typeof Element.prototype.animate==='function';
 const durations={editorial:6200,reverse:5600,panorama:7200,gallery:6600};
 const span=durations[root.dataset.family]||6000;
 let index=Math.max(0,chapters.findIndex(a=>a.hash===location.hash));
 let tracks=[],clock=null,playing=false,finished=false;
 const label=()=>{
  root.classList.toggle('playing',playing);
  root.classList.toggle('running',!!clock);
  play.lastElementChild.textContent=playing?'Pause':finished?'Replay':clock?'Resume':'Play tour';
 };
 function pause(){
  if(!playing)return;
  playing=false;
  // A paused dissolve would leave two different headings superimposed.
  for(const a of tracks){
   if(a.effect.target.classList.contains('shot'))a.finish();
   else if(a.playState==='running')a.pause();
  }
  label();
 }
 function clear(){
  if(clock)clock.onfinish=null;
  for(const a of tracks)a.cancel();
  for(const s of shots)s.classList.remove('outgoing');
  tracks=[];
  clock=null;
  playing=false;
  finished=false;
 }
 function show(next,remember=true){
  index=next;
  shots.forEach((s,i)=>{
   s.classList.toggle('current',i===index);
   s.inert=i!==index;
   if(i===index)chapters[i].setAttribute('aria-current','step');
   else chapters[i].removeAttribute('aria-current');
  });
  status.textContent=chapters[index].innerText.trim();
  if(remember)history.replaceState(null,'',chapters[index].hash);
  label();
 }
 function track(node,keys,duration,easing='linear'){
  const a=node.animate(keys,{duration,easing,fill:'both'});
  tracks.push(a);
  return a;
 }
 function start(previous=null){
  if(!allowed()||document.hidden)return;
  const shot=shots[index];
  const duration=index===0?span:5600;
  const ease='cubic-bezier(.19,.78,.22,1)';
  playing=true;
  if(previous){
   previous.classList.add('outgoing');
   const fade=track(shot,[{opacity:0},{opacity:1}],compact.matches?240:520,'ease-out');
   fade.onfinish=()=>previous.classList.remove('outgoing');
  }
  // A small vertical offset separates foreground type from the camera.
  // Intermediate frames remain readable and the controls never move.
  const lift=compact.matches?5:14;
  track(shot.querySelector('h2'),[{transform:'translateY('+lift+'px)'},{transform:'none'}],850,ease);
  const images=Array.from(shot.querySelectorAll('picture'));
  if(!compact.matches){
   // One exposure change during the immersive opening, independent
   // of the text and its fixed contrast layer. No ambient loop at rest.
   if(shot.dataset.layout==='immersive'){
    track(shot.querySelector('.visual'),[{opacity:.62},{opacity:1}],duration,'ease-out');
   }
   images.forEach((photo,i)=>{
    const amount=i===1?1.026:shot.dataset.layout==='panorama'?1.055:1.04;
    const move=[{transform:'scale('+amount+')'},{transform:'scale(1)'}];
    // Opposing depth for an approved gallery pair. CSS keeps each
    // transform anchored to the same subject as its object-position.
    track(photo,i===1?move.reverse():move,duration,'cubic-bezier(.18,.48,.54,1)');
   });
  }
  clock=track(chapters[index].querySelector('i'),[{transform:'scaleX(0)'},{transform:'scaleX(1)'}],duration);
  clock.onfinish=()=>{
   if(!playing)return;
   const last=index===shots.length-1;
   clear();
   if(last){finished=true;label();return}
   show(index+1);
   start(shot);
  };
  label();
 }
 function select(next,remember=true){
  clear();
  show(next,remember);
 }
 play.addEventListener('click',()=>{
  if(playing)return pause();
  if(!allowed()||document.hidden)return;
  if(finished)select(0);
  if(!clock)return start();
  if(clock.playState==='finished'){
   playing=true;
   return clock.onfinish();
  }
  playing=true;
  for(const a of tracks)if(a.playState==='paused')a.play();
  label();
 });
 chapters.forEach((a,i)=>{
  a.addEventListener('click',event=>{
   if(event.altKey||event.ctrlKey||event.shiftKey||event.metaKey||event.button!==0)return;
   event.preventDefault();
   select(i);
  });
  a.addEventListener('keydown',event=>{
   const target={ArrowRight:(i+1)%shots.length,ArrowLeft:(i+shots.length-1)%shots.length,Home:0,End:shots.length-1}[event.key];
   if(!Number.isInteger(target)||event.altKey||event.ctrlKey||event.metaKey)return;
   event.preventDefault();
   select(target);
   chapters[target].focus();
  });
 });
 window.addEventListener('hashchange',()=>{
  const next=chapters.findIndex(a=>a.hash===location.hash);
  if(next!==-1)select(next,false);
 });
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
 window.addEventListener('pagehide',pause);
 document.addEventListener('focusin',event=>{if(event.target!==play)pause()});
 document.addEventListener('keydown',event=>{
  if(event.key!=='Escape')return;
  pause();
  if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
 });
 function adapt(){
  select(index,false);
  play.hidden=!allowed();
 }
 for(const source of [reduce,compact,data])source?.addEventListener?.('change',adapt);
 if(document.fullscreenEnabled&&document.documentElement.requestFullscreen){
  expand.hidden=false;
  expand.addEventListener('click',async()=>{
   try{
    if(document.fullscreenElement)await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
   }catch{status.textContent='Full screen is unavailable.'}
  });
  document.addEventListener('fullscreenchange',()=>{
   expand.lastElementChild.textContent=document.fullscreenElement?'Exit full screen':'Full screen';
  });
 }
 root.classList.add('ready');
 adapt();
})();
