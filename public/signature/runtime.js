// Progressive enhancement for static builds with same-origin scripts and media.
// Keep controls and the first complete rendering independent of this module.
export function mountSignature(doc,base='/signature/'){
 const win=doc.defaultView;
 const one=(s,root=doc)=>root.querySelector(s);
 const all=(s,root=doc)=>[...root.querySelectorAll(s)];
 const make=(tag,cls,copy)=>{
  const el=doc.createElement(tag);
  if(cls)el.className=cls;
  if(copy)el.textContent=copy;
  if(tag==='button')el.type='button';
  return el;
 };
 const motion=win.matchMedia('(prefers-reduced-motion: reduce)');
 const economy=navigator.connection?.saveData||navigator.deviceMemory<=2;
 const off=[];
 const watch=(el,fn,options)=>{
  const observer=new win.IntersectionObserver(entries=>entries.forEach(fn),options);
  observer.observe(el);
  off.push(()=>observer.disconnect());
 };
 if(!win.IntersectionObserver)return ()=>{};
 const shots=['threshold','suite','stay','terrace','linen','blue-hour','loggia'];
 const frame=(el,key)=>{
  if(!key||!shots.includes(key))return;
  const img=one('img',el);
  if(img){
   const original=img.cloneNode();
   const label=one('figcaption',el)?.cloneNode(true);
   img.onerror=()=>{img.replaceWith(original);if(label)one('figcaption',el)?.replaceWith(label)};
   img.removeAttribute('srcset');
   img.src=base+key+'.webp';
   img.alt='Ivory House · Editorial study';
   const caption=one('figcaption',el);
   if(caption)caption.textContent='Ivory House · Fictional study';
  }else{
   watch(el,e=>{if(e.isIntersecting&&!el.hasAttribute('data-loaded')){
    el.dataset.loaded='';
    el.style.backgroundImage='url("'+base+key+'.webp")';
   }},{rootMargin:'350px'});
  }
 };
 all('[data-plate]').forEach(el=>frame(el,shots[Number(el.dataset.plate)]));
 all('[data-still]').forEach(el=>frame(el,el.dataset.still));
 // The six comparison plates also carry the fictional house through its guest-facing views.
 const house=one('.ih-main');
 if(house){
  const shared={suite:'suite',quietCourt:'loggia',stone:'threshold',warmDining:'terrace'};
  for(const photo of all('figure[data-media-key]',house)){
   if(!photo.closest('[data-still]'))frame(photo,shared[photo.dataset.mediaKey]);
  }
 }
 const clips=[];
 let current;
 for(const host of all('[data-film]')){
  const key=host.dataset.film;
  if(!['threshold','linen','loggia','stay','horizon'].includes(key))continue;
  const layer=make('span','sc-projector'),video=make('video'),button=make('button','','Play');
  video.preload='none';video.muted=true;video.defaultMuted=true;video.playsInline=true;
  video.setAttribute('aria-hidden','true');
  layer.append(video,button);
  host.prepend(layer);
  let visible=false,paused=false,failed=false;
  const display=()=>{
   button.textContent=video.ended?'Replay':video.paused?'Play':'Pause';
   button.setAttribute('aria-label',button.textContent+' film · '+key);
  };
  const play=()=>{
   if(failed)return;
   if(current&&current!==video)current.pause();
   current=video;
   if(!video.hasAttribute('src'))video.src=base+key+'.mp4';
   if(video.ended)video.currentTime=0;
   video.play().catch(display);
  };
  function update(){
   if(!visible||doc.hidden||!layer.getClientRects().length||layer.clientHeight===0)video.pause();
   else if(!motion.matches&&!economy&&!paused&&!video.ended)play();
  }
  clips.push(update);
  const fallback=()=>{failed=true;video.pause();layer.remove();delete host.dataset.ready};
  video.onerror=fallback;
  video.onplaying=video.onpause=video.onended=display;
  display();
  button.onclick=()=>{
   paused=!video.paused;
   if(paused)video.pause();else play();
  };
  if(key==='horizon'){
   const title=one('h3',host);
   video.ontimeupdate=()=>{
    const t=motion.matches?1:Math.min(1,video.currentTime/6);
    title.style.opacity=String(.6+.4*t);
    title.style.translate='0 '+((1-t)*.45)+'em';
    title.style.letterSpacing=(-.075+.025*t)+'em';
   };
  }
  watch(host,e=>{
   if(e.isIntersecting&&!video.poster&&!failed){
    const still=new Image();
    still.onload=()=>{if(!failed){video.poster=still.src;host.dataset.ready=''}};
    still.onerror=fallback;
    still.src=base+key+'.webp';
   }
  },{rootMargin:'260px'});
  watch(layer,e=>{visible=e.isIntersecting&&e.intersectionRatio>=.24;update()},{threshold:[0,.24]});
  off.push(()=>video.pause());
 }
 doc.addEventListener('visibilitychange',()=>clips.forEach(fn=>fn()));
 doc.addEventListener('change',e=>{
  if(e.target.name==='awakening')clips.forEach(fn=>fn());
 });
 function reduce(){if(motion.matches)current?.pause()}
 motion.addEventListener('change',reduce);
 off.push(()=>motion.removeEventListener('change',reduce));

 const compare=one('.magnum-comparison');
 if(compare){
  const stage=one('.magnum-compare-stage',compare);
  const control=make('label','sc-range','Slide between Before and Signature');
  const range=make('input');
  range.type='range';range.value=50;
  control.append(range);stage.before(control);
  const panels=all('.magnum-compare-panel',stage);
  function split(value){
   range.value=value;
   const both=value>0&&value<100;
   stage.classList.toggle('sc-split',both);
   stage.style.setProperty('--split',value+'%');
   range.setAttribute('aria-valuetext',value+'% Before, '+(100-value)+'% Signature');
   panels.forEach(el=>el.inert=both);
   const [left,right]=all('.magnum-compare-input',compare);
   if(!both)(value===100?left:right).checked=true;
  }
  range.oninput=()=>split(range.valueAsNumber);
  for(const radio of all('.magnum-compare-input',compare)){
   radio.addEventListener('click',()=>split(radio.id.endsWith('before')?100:0));
   radio.addEventListener('change',()=>split(radio.id.endsWith('before')?100:0));
  }
  split(one('.magnum-compare-input:checked',compare)?.id==='magnum-compare-after'?0:100);
 }
 const track=one('.sc-track');
 if(track){
  const controls=make('div','sc-transport'),prev=make('button','','Previous'),next=make('button','','Next'),pause=make('button');
  let auto=!motion.matches&&!economy,seen=false,hover=false;
  function label(){pause.textContent=auto?'Pause collection':'Play collection'}
  function halt(){auto=false;label()}
  const advance=d=>{
   const left=track.getBoundingClientRect().left;
   const offsets=[...track.children].map(a=>a.getBoundingClientRect().left-left);
   const delta=d>0?offsets.find(x=>x>3):offsets.reverse().find(x=>x< -3);
   const end=track.scrollWidth-track.clientWidth;
   track.scrollTo({left:d>0&&end-track.scrollLeft<4?0:delta===undefined?end:track.scrollLeft+delta,behavior:motion.matches?'instant':'smooth'});
  };
  controls.append(prev,pause,next);track.before(controls);
  prev.onclick=()=>{halt();advance(-1)};next.onclick=()=>{halt();advance(1)};
  pause.onclick=()=>{auto=!auto;label()};label();
  for(const event of ['pointerdown','focusin','wheel'])track.addEventListener(event,halt,{passive:true});
  track.onmouseenter=()=>hover=true;track.onmouseleave=()=>hover=false;
  watch(track,e=>seen=e.isIntersecting);
  const timer=setInterval(()=>{if(auto&&seen&&!hover&&!doc.hidden&&!motion.matches)advance(1)},4500);
  off.push(()=>clearInterval(timer));
  motion.addEventListener('change',halt);off.push(()=>motion.removeEventListener('change',halt));
 }
 const film=one('.av-film');
 if(film&&doc.fullscreenEnabled){
  const expand=make('button','sc-expand','Expand discovery');
  expand.onclick=async()=>{
   try{if(doc.fullscreenElement)await doc.exitFullscreen();else await film.requestFullscreen()}
   catch{expand.hidden=true}
  };
  doc.addEventListener('fullscreenchange',()=>expand.textContent=doc.fullscreenElement?'Exit full screen':'Expand discovery');
  film.append(expand);
 }
 if(win.matchMedia('(hover:hover) and (pointer:fine)').matches&&!economy){
  for(const el of all('.av-card:not(.av-cedar),.av-cutaway,#invitation .ga-button,.r2-guest-device')){
   let tick;
   el.onpointermove=e=>{
    if(motion.matches||tick)return;
    tick=win.requestAnimationFrame(()=>{
     tick=0;
     const r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
     if(el.matches('.ga-button'))el.style.translate=x*12+'px '+y*8+'px';
     else{
      const degrees=el.matches('.av-card')?13:5;
      el.style.rotate=(-y)+' '+x+' 0 '+Math.hypot(x,y)*degrees+'deg';
      el.style.setProperty('--shine',50+85*x+'%');
     }
    });
   };
   el.onpointerleave=()=>{win.cancelAnimationFrame(tick);tick=0;el.style.removeProperty('rotate');el.style.removeProperty('translate');el.style.removeProperty('--shine')};
  }
 }
 return ()=>off.forEach(fn=>fn());
}
