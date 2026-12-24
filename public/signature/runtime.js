// Progressive enhancement for the public Flagship and the isolated review with same-origin scripts and media.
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
   img.closest('picture')?.querySelectorAll('source').forEach(s=>s.remove());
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
   else if(!motion.matches&&!economy&&!paused&&!video.ended&&(!current||current===video||current.paused))play();
  }
  clips.push(update);
  const fallback=()=>{failed=true;video.pause();layer.remove();delete host.dataset.ready};
  video.onerror=fallback;
  video.onplaying=video.onpause=display;
  video.onended=()=>{display();clips.forEach(fn=>fn())};
  display();
  button.onclick=()=>{
   paused=!video.paused;
   if(paused)video.pause();else play();
  };
  if(host.id==='invitation'){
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
  watch(layer,e=>{visible=e.isIntersecting&&e.intersectionRatio>=.24;update();if(!visible&&current===video)clips.forEach(fn=>fn())},{threshold:[0,.24]});
  off.push(()=>video.pause());
 }
 doc.addEventListener('visibilitychange',()=>clips.forEach(fn=>fn()));
 doc.addEventListener('change',e=>{
  if(e.target.name==='awakening')clips.forEach(fn=>fn());
 });
 function reduce(){if(motion.matches)current?.pause()}
 motion.addEventListener('change',reduce);
 off.push(()=>motion.removeEventListener('change',reduce));

 const calc=one('#fp-calc');
 if(calc){
  const amount=new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',minimumFractionDigits:2});
  const fields=all('input',calc),numbers=all('.fp-tally b',calc),notice=one('output',calc);
  const compute=()=>{
   const valid=fields.every(input=>input.validity.valid);
   const [ota,commission,shift]=fields.map(input=>input.valueAsNumber);
   const before=ota*commission/100,change=before*shift/100,after=before-change;
   [before,before*12,after,after*12,change,change*12].forEach((v,i)=>numbers[i].textContent=valid?amount.format(v):'—');
   notice.textContent=valid?'Illustration · '+amount.format(change)+' gross per month, '+amount.format(12*change)+' over twelve identical months.':'Enter a non-negative amount and percentages between 0 and 100.';
  };
  calc.addEventListener('input',compute);compute();
 }
 const reveal=(name,n)=>{
  const input=all('input[name="'+name+'"]')[n];
  if(!input)return;
  input.click();
  input.focus({preventScroll:true});
 };
 for(const button of all('[data-step]'))button.onclick=()=>reveal('fp-handoff',Number(button.dataset.step));
 for(const button of all('[data-channel]'))button.onclick=()=>reveal('av-film',Number(button.dataset.channel));
 for(const a of all('a[href^="#av-view-"]'))a.onclick=()=>{
  const radio=one('#av-step-'+a.hash.slice(9));
  if(radio)radio.click();
 };
 for(const el of all('.fp-interface details'))el.addEventListener('toggle',()=>{
  if(el.open)one('#av-frame-'+all('.av-shot').indexOf(el.closest('.av-shot')))?.click();
 });
 const phone=one('#fp-experience');
 if(phone){
  const modes=[['My Stay','home'],['Guest Care','care'],['Concierge','concierge'],['Housekeeping','cleaning'],['Dining','dining'],['Discover','hotel'],['My Requests','requests'],['My Card','card'],['Departure','farewell']];
  const menu=make('nav','fp-picker');
  menu.setAttribute('aria-label','Experience Studio');
  const extras=all('.fp-guest-view',phone);
  function select(id){
   for(const view of extras)view.hidden=view.id!=='fp-guest-'+id;
   for(const button of all('button',menu))button.setAttribute('aria-pressed',String(id===button.dataset.mode));
  }
  function visit(id){
   const radio=one('#r2-guest-'+id,phone);
   if(radio)radio.click();
   select(id);
   const view=one('.r2-guest-'+id+',#fp-guest-'+id,phone);
   if(view){
    view.scrollTop=0;
    view.focus({preventScroll:true});
    view.scrollIntoView({block:'nearest'});
   }
  }
  for(const [name,id] of modes){
   const b=make('button','',name);
   b.onclick=()=>visit(id);
   b.dataset.mode=id;
   menu.append(b);
  }
  phone.prepend(menu);
  for(const button of all('[data-visit]',phone))button.onclick=()=>visit(button.dataset.visit);
  for(const radio of all('input[name="r2-guest"]',phone)){
   radio.addEventListener('click',()=>select(radio.value));
   radio.addEventListener('change',()=>select(radio.value));
  }
  select(one('input[name="r2-guest"]:checked',phone)?.value);
 }
 const main=one('#main');
 if(main)main.classList.add('fp-ready');
 const wireFull=(node,label)=>{
  if(!node||!doc.fullscreenEnabled)return;
  const button=make('button','fp-full','Expand '+label);
  node.prepend(button);
  button.onclick=async()=>{
   try{if(doc.fullscreenElement)await doc.exitFullscreen();else await node.requestFullscreen()}
   catch{button.hidden=true}
  };
  doc.addEventListener('fullscreenchange',()=>button.textContent=doc.fullscreenElement===node?'Exit full screen':'Expand '+label);
 };
 wireFull(phone,'guest studio');
 wireFull(one('#l12 .r2-command-stage'),'command');
 // Keep the original links as a fallback. Focus & Expand uses the real
 // collection selector and retains the route to the full design library.
 const trackLinks=all('.sc-track a');
 if(trackLinks.length){
  const study=make('div','fp-study');
  study.setAttribute('aria-live','polite');
  const select=a=>{
   const url=new URL(a.getAttribute('href'),'https://preview.invalid');
   const title=one('span',a).textContent.replace('↗','').trim();
   const key=url.searchParams.get('world');
   const figure=one('figure',a).cloneNode(true);
   const copy=make('div'),palette=make('div','fp-colours'),open=make('a','','Explore '+title);
   open.href=a.getAttribute('href');
   for(const tone of a.dataset.palette.split(',')){
    const chip=make('span');
    chip.style.backgroundColor=tone;chip.title=tone;
    palette.append(chip);
   }
   copy.append(make('small','','Selected direction'),make('h3','',title),palette,open);
   study.replaceChildren(figure,copy);
   trackLinks.forEach(item=>item.setAttribute('aria-current',String(item===a)));
   study.dataset.direction=key;
  };
  one('.sc-track').after(study);
  select(trackLinks[0]);
  for(const a of trackLinks)a.addEventListener('click',event=>{
   if(event.metaKey||event.ctrlKey||event.shiftKey)return;
   event.preventDefault();select(a);study.scrollIntoView({block:'nearest'});
  },true);
 }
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
   stage.setAttribute('aria-label',range.getAttribute('aria-valuetext'));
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
 // Living Intelligence. All landmarks are existing, readable controls or
 // content. The cursors never press buttons, set values or create requests.
 function intelligence(){
  if(!one('#mj-chapter-directory')||economy||!win.Element.prototype.animate)return;
  const scenes=[
   ['#l04 .im-web-property-signature',[
    ['GENESIS','.r2-web-brand','.r2-web-home .r2-web-story h3','type'],
    ['RESERVE','.r2-web-home .im-web-page-image','.r2-web-reserve','picture']]],
   ['#l15 .av-story',[
    ['AURORA','.av-shot:first-child>p','.av-shot:first-child>h3','type'],
    ['HORIZON','.av-shot:first-child>p:last-child','.av-shot:first-child summary','type']]],
   ['#fp-offers .fp-room',[
    ['YIELD','h3','strong','type'],
    ['RESERVE','[data-still]','a','picture']]],
   ['#l08 .fp-pass',[
    ['MEMORY','.fp-pass>div:first-child small','h3','type'],
    ['LOYALTY','.fp-envelope svg','.fp-envelope span','lift']]],
   ['#l12 .r2-command-overview',[
    ['GENESIS','.magnum-command-heading','.ux-command-summary','lift'],
    ['PULSE','.im-operation-metrics>div:first-child','.im-operation-metrics>div:nth-child(3)','metrics']]]
  ];
  const toggle=make('button','li-toggle');
  const intro=one('.mj-chapter-inner');
  let enabled=true;
  if(intro)intro.append(make('p','li-caption','Agent movements illustrate the design process. No agents are running in the background.'),toggle);
  const live=new Map();
  const permitted=()=>enabled&&!motion.matches&&!doc.hidden;
  function stop(root){
   const job=live.get(root);
   if(!job)return;
   live.delete(root);
   for(const a of job.animations)a.cancel();
   job.layer.remove();
  }
  const halt=()=>[...live.keys()].forEach(stop);
  function sync(){
   toggle.hidden=motion.matches;
   toggle.textContent=enabled?'Agent motion · On':'Agent motion · Off';
   toggle.setAttribute('aria-pressed',String(enabled));
   if(!permitted())halt();
  }
  toggle.onclick=()=>{enabled=!enabled;sync()};
  sync();
  const curve='cubic-bezier(.22,.72,.19,1)';
  const svg=(tag,attrs)=>{
   const node=doc.createElementNS('http://www.w3.org/2000/svg',tag);
   for(const [k,v] of Object.entries(attrs))node.setAttribute(k,v);
   return node;
  };
  function run(root,actors){
   if(!permitted()||live.has(root)||root.contains(doc.activeElement))return;
   const bounds=root.getBoundingClientRect();
   if(!bounds.width||!bounds.height)return;
   const narrow=bounds.width<500;
   const scale=narrow ? .82 : 1;
   const layer=make('div','li-layer');
   layer.setAttribute('aria-hidden','true');
   layer.inert=true;
   const animations=[];
   const play=(el,frames,start,duration)=>{
    const animation=el.animate(frames,{duration:duration*scale,delay:start*scale,easing:curve,fill:'none'});
    animations.push(animation);
    return animation;
   };
   const local=el=>{
    const box=el.getBoundingClientRect();
    return {x:box.left-bounds.left-root.clientLeft,y:box.top-bounds.top-root.clientTop,w:box.width,h:box.height};
   };
   const cues=actors.map(([name,first,last,style])=>{
    const from=one(first,root),to=one(last,root);
    if(!from?.getClientRects().length||!to?.getClientRects().length||win.getComputedStyle(from).visibility==='hidden')return null;
    return {name,from,to,style,a:local(from),b:local(to)};
   });
   if(!cues.some(Boolean))return;
   live.set(root,{layer,animations});
   root.append(layer);
   function outline(box,start,second){
    const pad=3;
    const border=svg('svg',{class:'li-line',width:box.w+pad*2,height:box.h+pad*2});
    border.style.left=(box.x-pad)+'px';
    border.style.top=(box.y-pad)+'px';
    const rect=svg('rect',{x:1,y:1,width:box.w+4,height:box.h+4,pathLength:1,'stroke-dasharray':1});
    border.append(rect);
    for(const x of [1,box.w+5])for(const y of [1,box.h+5])border.append(svg('rect',{x:x-2,y:y-2,width:4,height:4,fill:'currentColor'}));
    layer.append(border);
    play(rect,[{strokeDashoffset:second?-1:1},{strokeDashoffset:0}],start,540);
    play(border,[{opacity:0},{opacity:1,offset:.15},{opacity:1,offset:.77},{opacity:0}],start,1090);
   }
   function assemble(el,kind,time){
    if(kind==='picture'){
     // Soft photographic development. No opacity gate or clipped hit targets.
     const wash=make('span','li-wash'),box=local(el);
     Object.assign(wash.style,{left:box.x+'px',top:box.y+'px',width:box.w+'px',height:box.h+'px'});
     layer.append(wash);
     play(wash,[{opacity:0,clipPath:'inset(0)'},{opacity:.74,offset:.13,clipPath:'inset(0)'},{opacity:0,clipPath:'inset(0 0 0 100%)'}],time,1020);
    }else{
     play(el,[{opacity:.62,translate:kind==='type'?'0 .35em':'0 11px'},{opacity:1,translate:'0 0'}],time,740);
    }
   }
   cues.forEach((cue,i)=>{
    if(!cue)return;
    const {name,a,b,from,to,style}=cue;
    const start=i*(narrow?1700:970);
    const cursor=make('span','li-cursor');
    cursor.dataset.agent=name;
    const arrow=svg('svg',{width:22,height:26,viewBox:'0 0 24 28'});
    arrow.append(svg('path',{d:'M2 2L21 15L12.5 16.5L8 25Z',fill:'currentColor',stroke:'var(--av-ivory)','stroke-width':1.6,'stroke-linejoin':'round'}));
    cursor.append(arrow,make('b','',name));
    layer.append(cursor);
    const point=(r,side)=>[Math.min(bounds.width-26,Math.max(6,r.x+r.w*side)),Math.max(5,Math.min(bounds.height-45,r.y+r.h*.67))];
    const [x,y]=point(a,i ? .28 : .7),[u,v]=point(b,i ? .7 : .44);
    const tx=(x,y,r=0)=>'translate3d('+x+'px,'+y+'px,0) rotate('+r+'deg)';
    const left=Math.max(x,u)>bounds.width-110;
    cursor.classList.toggle('li-left',left);
    const safeShift=pos=>left?Math.max(0,106-pos):Math.min(0,bounds.width-110-pos);
    play(cursor.lastChild,[{translate:safeShift(x)+'px 0',offset:0},{translate:safeShift(x)+'px 0',offset:.31},{translate:safeShift(u)+'px 0',offset:.65},{translate:safeShift(u)+'px 0',offset:1}],start,2770).effect.updateTiming({easing:'linear'});
    const turn=i?-1:1;
    const key=(offset,x,y,r=0,opacity=1)=>({offset,transform:tx(x,y,r),opacity,easing:'ease-in-out'});
    // Sample a curved path once. No scroll handler or frame-by-frame layout.
    const arc=Array.from({length:15},(_,j)=>{
     const f=(j+1)/16,t=f*f*(3-2*f),lift=4*t*(1-t);
     return {...key(.31+f*.34,(x+3)*(1-t)+u*t+turn*lift*17,(y-2)*(1-t)+v*t-22*lift,-4*(1-t)+turn*8*lift),easing:'linear'};
    });
    play(cursor,[
     key(0,x-turn*64,y+36,turn*-16,0),key(.19,x,y),key(.31,x+3,y-2,-4),
     ...arc,key(.65,u,v),
     key(.77,u+2,v+2,-4),key(.88,u,v),key(1,u+turn*26,v+12,7,0)
    ],start,2770).effect.updateTiming({easing:'linear'});
    outline(a,start+360,i);outline(b,start+1610,!i);
    assemble(from,style,start+405);assemble(to,'type',start+1630);
    if(style==='metrics')all('.im-operation-metrics>div',root).forEach((el,j)=>assemble(el,'lift',start+430+j*125));
   });
   const finish=play(layer,[{opacity:1},{opacity:1}],0,narrow?4520:3820);
   finish.onfinish=()=>stop(root);
  }
  for(const [selector,actors] of scenes){
   const root=one(selector);
   if(!root)continue;
   if(win.getComputedStyle(root).position==='static')root.classList.add('li-host');
   const abort=()=>stop(root);
   for(const name of ['pointerdown','focusin','change'])root.addEventListener(name,abort,{passive:true});
   const group=root.closest('fieldset,.r2-command-stage')||root;
   group.addEventListener('change',abort);
   let armed=true;
   watch(root,entry=>{
    if(!entry.isIntersecting||!entry.intersectionRatio){abort();armed=true;return}
    if(armed&&entry.intersectionRatio>=.16){
     armed=false;run(root,actors);
    }
   },{threshold:[0,.16,.45]});
   off.push(()=>{
    for(const name of ['pointerdown','focusin','change'])root.removeEventListener(name,abort);
    group.removeEventListener('change',abort);
   });
  }
  win.addEventListener('resize',halt);
  doc.addEventListener('visibilitychange',sync);
  motion.addEventListener('change',sync);
  off.push(()=>{halt();toggle.remove();motion.removeEventListener('change',sync);win.removeEventListener('resize',halt);doc.removeEventListener('visibilitychange',sync)});
 }
 intelligence();
 return ()=>off.forEach(fn=>fn());
}
