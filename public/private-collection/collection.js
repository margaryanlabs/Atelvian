'use strict';

const get = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
// Hidden presentation alternatives have no src until their visible layout is selected.
function revealImages(root){
  if(!root)return;
  for(const image of root.querySelectorAll('img[data-pf-src]')){
    if(image.closest('[hidden]')||!image.getClientRects().length)continue;
    image.src=image.dataset.pfSrc;
    image.removeAttribute('data-pf-src');
  }
}
const unlock = get('[data-unlock]');
if (location.hash.startsWith('#key=')) {
  const code = location.hash.slice(5);
  history.replaceState(null, '', location.pathname);
  if (unlock && /^[A-Za-z0-9_-]{43}$/.test(code)) {
    unlock.elements.key.value=code;
    unlock.requestSubmit();
  }
}

for (const opener of all('[data-show]')) {
  opener.addEventListener('click',()=>{const dialog=document.getElementById(opener.dataset.show);if(dialog&&!dialog.open)dialog.showModal()});
}
for (const dialog of all('dialog')) {
  dialog.addEventListener('click',event=>{
    const target=event.target;
    if(!target?.closest||event.defaultPrevented)return;
    if(target.closest('[data-close]')){dialog.close();return}
    const link=target.closest('a[href]');
    if(link&&!event.metaKey&&!event.ctrlKey&&!event.shiftKey&&!event.altKey&&event.button===0&&(!link.target||link.target==='_self')&&!link.hasAttribute('download')){
      dialog.close();return;
    }
    if(target===dialog){
      const r=dialog.getBoundingClientRect();
      if(event.clientX<r.left||event.clientX>=r.right||event.clientY<r.top||event.clientY>=r.bottom)dialog.close();
    }
  });
}
document.addEventListener('click',event=>{
  if (!event.target.closest('.language')) get('.language')?.removeAttribute('open');
});
for (const group of all('[data-tabs]')) {
  const buttons=group.querySelectorAll('.tab-bar button');
  const panels=group.querySelectorAll(':scope > article');
  if(!buttons.length || buttons.length!==panels.length) continue;
  function activate(i,focus=false){
    buttons.forEach((button,j)=>{
      button.setAttribute('aria-pressed',String(i===j));
      panels[j].hidden=i!==j;
    });
    revealImages(panels[i]);
    if(focus) buttons[i].focus();
  }
  buttons.forEach((tab,i)=>{
    tab.addEventListener('click',()=>activate(i));
    tab.addEventListener('keydown',event=>{
      const next=event.key==='ArrowRight'?(i+1)%buttons.length:event.key==='ArrowLeft'?(i+buttons.length-1)%buttons.length:event.key==='Home'?0:event.key==='End'?buttons.length-1:-1;
      if(next<0) return;
      event.preventDefault();
      event.stopPropagation();
      activate(next,true);
    });
  });
}

// S08: interactive explanation only, no network or state-changing requests.
for(const root of all('[data-sg-ecosystem]')){
  const modules=[...root.querySelectorAll('[data-sg-module]')];
  const details=[...root.querySelectorAll('[data-sg-module-detail]')];
  const journeys=[...root.querySelectorAll('[data-sg-journey]')];
  const routes=[...root.querySelectorAll('[data-sg-route]')];
  const next=root.querySelector('[data-sg-route-next]');
  const reset=root.querySelector('[data-sg-route-reset]');
  const prev=root.querySelector('[data-pf-route-prev]');
  const title=root.querySelector('[data-pf-route-title]'),from=root.querySelector('[data-pf-from]'),to=root.querySelector('[data-pf-to]'),count=root.querySelector('[data-pf-route-count]'),progress=root.querySelector('[data-pf-route-progress]');
  let route=routes[0],index=0;
  if(!route||!next||!reset)continue;
  // Use the same rendered steps as the guided journeys, including repeated guest steps.
  const scenario=root.querySelector('[data-sov-config]');
  if(scenario){
    const inputs=[...scenario.querySelectorAll('[data-sov-option]')];
    const choices=new Map(inputs.map(input=>[input.dataset.sovOption,input]));
    const paths=routes.map(panel=>({
      row:scenario.querySelector('[data-sov-path="'+panel.dataset.sgRoute+'"]'),
      required:new Set([...panel.querySelectorAll('[data-sg-step]')].map(step=>step.dataset.sgNode))
    }));
    function showCoverage(){
      let complete=0;
      for(const {row,required} of paths){
        const missing=[...required].filter(id=>!choices.get(id).checked)
          .map(id=>choices.get(id).closest('label').textContent.trim());
        const description=row.querySelector('dd');
        row.dataset.ready=String(!missing.length);
        description.textContent=missing.length?description.dataset.gapText+' '+missing.join(', '):description.dataset.readyText;
        if(!missing.length)complete++;
      }
      scenario.querySelector('[data-sov-total]').textContent=complete+' / '+paths.length;
    }
    scenario.addEventListener('change',showCoverage);
    scenario.querySelector('[data-sov-restore]').addEventListener('click',()=>{
      inputs.forEach(input=>input.checked=true);
      showCoverage();
    });
    showCoverage();
    scenario.hidden=false;
  }
  const steps=()=>[...route.querySelectorAll('[data-sg-step]')];
  function selectModule(id){
    if(!modules.some(b=>b.dataset.sgModule===id))return;
    root.dataset.active=id;
    modules.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.sgModule===id)));
    details.forEach(p=>p.hidden=p.dataset.sgModuleDetail!==id);
    root.querySelectorAll('[data-sg-spoke],[data-sg-orbit-node]').forEach(n=>n.classList.toggle('active',(n.dataset.sgSpoke??n.dataset.sgOrbitNode)===id));
  }
  function selectStep(i){
    const list=steps();
    if(!Number.isInteger(i)||i<0||i>=list.length)return;
    index=i;
    list.forEach((b,j)=>{
      const li=b.closest('li');
      if(j===i)li.setAttribute('aria-current','step');else li.removeAttribute('aria-current');
      li.querySelector('.sg-step-detail').hidden=j!==i;
    });
    next.disabled=i===list.length-1;
    reset.disabled=i===0;
    selectModule(list[i].dataset.sgNode);
    if(prev)prev.disabled=i===0;
    if(title)title.textContent=journeys.find(b=>b.dataset.sgJourney===route.dataset.sgRoute)?.dataset.pfTitle??'';
    if(from){
      from.textContent=i?list[i-1].dataset.pfLabel:'';
      from.closest('.pf-universe-transfer')?.classList.toggle('at-start',i===0);
    }
    if(to)to.textContent=list[i].dataset.pfLabel;
    if(count)count.textContent=(i+1)+' / '+list.length;
    if(progress){progress.max=list.length;progress.value=i+1}
    for(const node of root.querySelectorAll('[data-pf-segment]')){
      const [id,step]=node.dataset.pfSegment.split(':');
      node.classList.toggle('passed',id===route.dataset.sgRoute&&Number(step)<i);
      node.classList.toggle('current',id===route.dataset.sgRoute&&Number(step)===i);
    }
    // Follow the selected route in the original SVG coordinate system.
    const segment=root.querySelector('.pf-route-segment.current');
    root.querySelector('.pc-route-light')?.remove();
    if(segment){
      const light=document.createElementNS(segment.namespaceURI,'circle');
      light.setAttribute('class','pc-route-light');
      light.setAttribute('r','7');
      light.style.offsetPath='path("'+segment.getAttribute('d')+'")';
      segment.after(light);
    }
    const visited=new Set(list.slice(0,i).map(b=>b.dataset.sgNode));
    for(const node of root.querySelectorAll('[data-sg-orbit-node]'))node.classList.toggle('visited',visited.has(node.dataset.sgOrbitNode));
  }
  function selectRoute(id){
    const selected=routes.find(r=>r.dataset.sgRoute===id);
    if(!selected)return;
    route=selected;
    routes.forEach(r=>r.hidden=r!==route);
    journeys.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.sgJourney===id)));
    selectStep(0);
  }
  modules.forEach(b=>b.addEventListener('click',()=>{
    const id=b.dataset.sgModule;
    if(root.dataset.active===id)return;
    const matching=[route,...routes].find(item=>item.querySelector(`[data-sg-node="${id}"]`));
    if(!matching)return;
    if(route!==matching)selectRoute(matching.dataset.sgRoute);
    selectStep(steps().findIndex(step=>step.dataset.sgNode===id));
  }));
  // The SVG is a pointer shortcut for the adjacent keyboard-accessible buttons.
  for(const node of root.querySelectorAll('[data-sg-orbit-node]')){
    node.addEventListener('click',()=>modules.find(b=>b.dataset.sgModule===node.dataset.sgOrbitNode)?.click());
  }
  journeys.forEach(b=>b.addEventListener('click',()=>selectRoute(b.dataset.sgJourney)));
  routes.forEach(r=>r.querySelectorAll('[data-sg-step]').forEach(b=>b.addEventListener('click',()=>{if(r===route)selectStep(Number(b.dataset.sgStep))})));
  next.addEventListener('click',()=>selectStep(index+1));
  reset.addEventListener('click',()=>selectStep(0));
  prev?.addEventListener('click',()=>selectStep(index-1));
  selectRoute(route.dataset.sgRoute);
  document.addEventListener('visibilitychange',()=>root.classList.toggle('sg-document-hidden',document.hidden));
}

// S06 rehearsal controls reuse the tab controller; no state-changing HTTP calls.
for(const studio of all('[data-sg-operations]')){
  const tabs=[...studio.querySelectorAll('.tab-bar button')];
  const next=studio.querySelector('[data-sg-ops-next]');
  const reset=studio.querySelector('[data-sg-ops-reset]');
  if(!tabs.length||!next||!reset)continue;
  const current=()=>tabs.findIndex(b=>b.getAttribute('aria-pressed')==='true');
  const roles=studio.querySelectorAll('[data-role-view]');
  function chooseRole(role){
    studio.dataset.role=role;
    revealImages(studio.querySelector('.sg-ops-panel:not([hidden])'));
    for(const button of roles)button.setAttribute('aria-pressed',String(button.dataset.roleView===role));
  }
  for(const button of roles)button.addEventListener('click',()=>chooseRole(button.dataset.roleView));
  const compact=matchMedia('(max-width:639px)');
  const sync=()=>{
    const index=current();
    next.disabled=index===tabs.length-1;
    // The two-column layout keeps the guest visible alongside the responsible team.
    const role=['guest','desk','worker','worker','guest'][index];
    chooseRole(role==='guest'&&!compact.matches?'desk':role);
    tabs.forEach((tab,i)=>tab.classList.toggle('is-past',i<index));
    studio.querySelectorAll('.sg-ops-panel:not([hidden]) .sg-ops-flow span').forEach((item,i)=>{
      item.classList.toggle('is-current',role===['guest','desk','worker'][i]);
      item.classList.toggle('is-complete',next.disabled);
    });
    reset.disabled=index===0;
    studio.querySelector('.pc-service-state').textContent=(next.disabled?'✓ ':'◷ ')+(tabs[index].querySelector('.pc-ops-stage-label')?.textContent||tabs[index].textContent.trim().slice(2));
  };
  compact.addEventListener('change',sync);
  for(const tab of tabs){tab.addEventListener('click',sync);tab.addEventListener('keydown',e=>{if(e.defaultPrevented)sync()})}
  next.addEventListener('click',()=>{const i=current();if(i>=0&&i<tabs.length-1)tabs[i+1].click()});
  reset.addEventListener('click',()=>tabs[0].click());
  sync();
}

// P13.4 — deliberate horizontal image gesture; never intercept page scrolling or pinch.
function studioSwipeDirection(dx,dy){
 if(!Number.isFinite(dx)||!Number.isFinite(dy)||Math.abs(dx)<64||Math.abs(dy)>44||Math.abs(dx)<Math.abs(dy)*1.6)return 0;
 return dx<0?1:-1;
}
function bindStudioImageSwipe(viewer,previews,step){
 for(const panel of previews){
  const figure=panel.querySelector('.rn-phone .pf-site-viewport figure');
  if(!figure)continue;
  bindImageSwipe(figure,()=>viewer.dataset.sgMode==='mobile'&&!panel.hidden,step);
 }
}
function bindImageSwipe(figure,enabled,step){
  let start=null;
  const interactive='a,button,input,select,textarea,summary,[contenteditable],[role="button"],[tabindex]';
  figure.addEventListener('touchstart',event=>{
   start=null;
   if(!enabled()||event.touches.length!==1||figure.contains(event.target?.closest?.(interactive)??null))return;
   const touch=event.touches[0];
   start={id:touch.identifier,x:touch.clientX,y:touch.clientY};
  },{passive:true});
  figure.addEventListener('touchmove',event=>{
   if(event.touches.length!==1||(start&&Math.abs(event.touches[0].clientY-start.y)>44))start=null;
  },{passive:true});
  figure.addEventListener('touchcancel',()=>{start=null},{passive:true});
  figure.addEventListener('touchend',event=>{
   const initial=start;start=null;
   if(!initial||event.touches.length||!enabled())return;
   const touch=[...event.changedTouches].find(item=>item.identifier===initial.id);
   if(!touch)return;
   const direction=studioSwipeDirection(touch.clientX-initial.x,touch.clientY-initial.y);
   if(direction)step(direction);
  },{passive:true});
}

// W03 — a single presentation-only state. Auto measures the preview container;
// Fold is a width-based composition, never a physical hinge/device assertion.
function studioModeForWidth(width){
 return width<560?'mobile':width<720?'fold':width<1040?'tablet':'desktop';
}
function createStudioSelection(count,initialWidth){
 const modes=['auto','desktop','tablet','fold','mobile'];
 let page=0,requested='auto',width=initialWidth>0?initialWidth:320;
 function read(){
  const mode=requested==='auto'?studioModeForWidth(width):requested;
  return {page,requested,mode,split:mode==='fold'&&width>=580,narrow:width<780};
 }
 return {
  read,
  selectPage(i){if(Number.isInteger(i)&&i>=0&&i<count)page=i;return read()},
  selectMode(value){if(modes.includes(value))requested=value;return read()},
  resize(value){if(Number.isFinite(value)&&value>0)width=value;return read()}
 };
}

// Own one history entry only while expanded. Back closes the preview without
// leaving the presentation; a real link is still allowed to navigate normally.
function createStudioHistory(history,id,closeModal){
 const key='atelvianStudioPreview';
 let owned=false,pending=false,previous=null;
 return {
  get pending(){return pending},
  open(){
   if(owned||pending)return false;
   previous=history.state;
   try{history.pushState({...((previous&&typeof previous==='object')?previous:{}),[key]:id},'');owned=true;return true}
   catch{return false}
  },
  pop(){
   if(pending){pending=false;return "closed"}
   if(owned&&history.state?.[key]!==id){owned=false;closeModal()}
  },
  close(navigating=false){
   if(!owned)return;
   owned=false;
   if(history.state?.[key]!==id)return;
   if(navigating){history.replaceState(previous,'');return}
   pending=true;
   try{history.back()}catch{pending=false;history.replaceState(previous,'')}
  }
 };
}

// P13.5 — short editorial transitions; all content is visible without JavaScript.
function cinematicAllowed(document,preference,active=true){
 return active&&!document.hidden&&!preference.matches;
}
function stopStudioImageTransition(activeImage){
 activeImage.pending?.image.removeEventListener('load',activeImage.pending.play);
 activeImage.pending=null;
 activeImage.animation?.cancel();
 activeImage.animation=null;
}
function playStudioImageTransition(viewer,preference,activeImage,env){
 const {document}=env;
 stopStudioImageTransition(activeImage);
 if(!cinematicAllowed(document,preference)||!viewer.getClientRects().length)return;
 const mode=viewer.dataset.sgMode;
 const device=mode==='mobile'?'.rn-phone':'.rn-browser';
 const selector='.rn-device-pair:not([hidden]) '+device+' .pf-site-viewport figure img';
 const image=viewer.querySelector(selector);
 if(!image?.animate)return;
 function play(){
  activeImage.pending=null;
  if(!cinematicAllowed(document,preference)||viewer.dataset.sgMode!==mode||viewer.querySelector(selector)!==image||!image.complete||!image.naturalWidth)return;
  const rect=image.getBoundingClientRect(),viewport=image.closest('.pf-site-viewport')?.getBoundingClientRect();
  if(!viewport||!rect.width||rect.bottom<=Math.max(0,viewport.top)||rect.top>=Math.min(env.window.innerHeight,viewport.bottom))return;
  const compact=mode==='mobile';
  const animation=image.animate([{transform:compact?'scale(1.015)':'scale(1.035)'},{transform:'scale(1)'}],{
   duration:compact?240:420,easing:'cubic-bezier(.2,.72,.22,1)'
  });
  activeImage.animation=animation;
  const clear=()=>{if(activeImage.animation===animation)activeImage.animation=null};
  animation.onfinish=clear;animation.oncancel=clear;
 }
 if(image.complete)play();
 else{activeImage.pending={image,play};image.addEventListener('load',play,{once:true})}
}
function bindStudioMotion(viewer,dialog,readPage,env){
 const {document,window}=env;
 if(!window.matchMedia)return;
 const preference=window.matchMedia('(prefers-reduced-motion: reduce)');
 const activeImage={animation:null,pending:null};
 let selected=readPage();
 const stop=()=>stopStudioImageTransition(activeImage);
 function change(){
  const index=readPage();
  if(index<0||index===selected)return;
  selected=index;
  playStudioImageTransition(viewer,preference,activeImage,env);
 }
 viewer.addEventListener('pc-studio-page',change);
 viewer.addEventListener('pc-studio-mode',stop);
 for(const button of viewer.querySelectorAll('[data-sg-mode-button],[data-pf-auto-mode],[data-sg-expand]'))button.addEventListener('click',stop);
 preference.addEventListener?.('change',stop);
 document.addEventListener('visibilitychange',stop);
 window.addEventListener('pagehide',stop);
 window.addEventListener('resize',stop,{passive:true});
 dialog.addEventListener('close',stop);
 if(window.MutationObserver){
  const modalObserver=new window.MutationObserver(stop);
  for(const modal of document.querySelectorAll('dialog'))modalObserver.observe(modal,{attributes:true,attributeFilter:['open']});
 }
}
function installEditorialMotion(root,env){
 const {document,window}=env;
 if(!root||!window.IntersectionObserver||!window.matchMedia)return;
 const preference=window.matchMedia('(prefers-reduced-motion: reduce)');
 const targets=[...root.querySelectorAll('.scene:not(.arrival) .rn-editorial-head,.rn-identity-gallery figure img,.rn-proposal-layout figure img,.rn-finale-center h2,.rn-concept-grid img,.rn-owner-analysis,.rn-guest-specimen,.rn-booking-rooms')];
 if(!targets.length)return;
 const dialogs=[...document.querySelectorAll('dialog')];
 const seen=new Set(),running=new Map();
 let active=true;
 const allowed=()=>cinematicAllowed(document,preference,active)&&!dialogs.some(dialog=>dialog.open);
 function finish(node){
  const animation=running.get(node);
  if(animation){running.delete(node);animation.cancel()}
  if(seen.has(node))observer.unobserve(node);
 }
 const observer=new window.IntersectionObserver(entries=>{
  if(!allowed())return;
  for(const entry of entries){
   const node=entry.target;
   if(!entry.isIntersecting||entry.intersectionRatio<.12){
    if(running.has(node))finish(node);
    continue;
   }
   if(seen.has(node))continue;
   seen.add(node);
   const photo=node.tagName==='IMG';
   if(!node.animate||node.matches(':focus-within')||(photo&&(!node.complete||!node.naturalWidth))){observer.unobserve(node);continue}
   const compact=window.matchMedia('(max-width: 600px)').matches;
   const from=photo?(compact?'scale(1.02)':'scale(1.045)'):(compact?'translateY(6px)':'translateY(10px)');
   const duration=photo?(compact?340:720):(compact?260:480);
   const animation=node.animate([{opacity:.64,transform:from},{opacity:1,transform:photo?'scale(1)':'translateY(0)'}],{duration,easing:'cubic-bezier(.2,.72,.22,1)'});
   running.set(node,animation);
   const clear=()=>{if(running.get(node)===animation){running.delete(node);observer.unobserve(node)}};
   animation.onfinish=clear;animation.oncancel=clear;
  }
 },{threshold:.12});
 function sync(){
  observer.disconnect();
  if(!allowed()){for(const node of running.keys())finish(node);return}
  for(const node of targets)if(!seen.has(node)||running.has(node))observer.observe(node);
 }
 for(const node of targets)node.addEventListener('focusin',()=>{seen.add(node);finish(node)});
 preference.addEventListener?.('change',sync);
 document.addEventListener('visibilitychange',sync);
 window.addEventListener('pagehide',()=>{active=false;sync()});
 window.addEventListener('pageshow',()=>{active=true;sync()});
 for(const dialog of dialogs)dialog.addEventListener('close',sync);
 if(window.MutationObserver){
  const modalObserver=new window.MutationObserver(sync);
  for(const dialog of dialogs)modalObserver.observe(dialog,{attributes:true,attributeFilter:['open']});
 }
 sync();
}

function studioViewportState(viewer){
 const device=viewer.dataset.sgMode==='mobile'?'.rn-phone':'.rn-browser';
 const node=viewer.querySelector('.rn-device-pair:not([hidden]) '+device+' .pf-site-viewport');
 if(!node)return null;
 const range=Math.max(0,node.scrollHeight-node.clientHeight);
 return {node,top:node.scrollTop,ratio:range?node.scrollTop/range:0};
}
function restoreStudioViewport(state){
 if(!state)return;
 state.node.scrollTop=state.top;
 state.node.scrollLeft=0;
}
function createStudioScrollMemory(){
 const offsets=new WeakMap();
 return {
  remember(state){
   if(state&&state.node.getClientRects().length)offsets.set(state.node,state);
  },
  get(state,fallback=null){
   if(!state)return null;
   const remembered=offsets.get(state.node);
   if(remembered)return remembered;
   if(fallback&&fallback.node!==state.node){
    const range=Math.max(0,state.node.scrollHeight-state.node.clientHeight);
    return {...state,top:Math.round(Math.max(0,Math.min(1,fallback.ratio))*range)};
   }
   return state;
  }
 };
}
function studioContentWidth(viewer){
 const style=window.getComputedStyle(viewer);
 return Math.max(0,viewer.clientWidth-(parseFloat(style.paddingLeft)||0)-(parseFloat(style.paddingRight)||0));
}

// W03 Website Studio: one page and one requested mode, two existing device DOM
// presentations. Reparent the same node for fullscreen; never recreate forms or
// touch the shared hotel session, property URLs, prices, media or booking flow.
for(const host of all('[data-sg-viewer-host]')){
 const viewer=host.querySelector('[data-sg-viewer]');
 const dialog=host.querySelector('[data-sg-dialog]');
 const slot=dialog?.querySelector('[data-sg-dialog-slot]');
 const expand=viewer?.querySelector('[data-sg-expand]');
 if(!viewer||!dialog||!slot||!expand)continue;
 const modes=[...viewer.querySelectorAll('[data-sg-mode-button]')];
 const autoButton=viewer.querySelector('[data-pf-auto-mode]');
 const picker=viewer.querySelector('[data-sg-mode-select]');
 const previews=[...viewer.querySelectorAll(':scope > .rn-device-pair')];
 const pageLinks=[...viewer.querySelectorAll('[data-pf-slide]')];
 const status=viewer.querySelector('[data-pf-studio-position]');
 const readout=viewer.querySelector('[data-pf-mode-readout]');
 if(!previews.length||!picker||!status||!readout)continue;
 const selection=createStudioSelection(previews.length,studioContentWidth(viewer)||window.innerWidth);
 const scrollMemory=createStudioScrollMemory();
 let savedY=0,savedWidth=0,leaving=false,rendered=null;
 const historyGuard=createStudioHistory(window.history,'studio-'+Date.now()+'-'+Math.random(),()=>{
  rememberViewport();
  if(dialog.open)dialog.close();
 });
 function rememberViewport(){scrollMemory.remember(studioViewportState(viewer))}
 function restoreViewport(fallback=null){restoreStudioViewport(scrollMemory.get(studioViewportState(viewer),fallback))}
 function focusPage(){
  const device=selection.read().mode==='mobile'?'.rn-phone':'.rn-browser';
  previews[selection.read().page]?.querySelector(device+' [aria-current="page"]')?.focus({preventScroll:true});
 }
 function render(next,focus=false){
  const old=rendered;
  const pageChanged=old&&old.page!==next.page;
  const modeChanged=old&&old.mode!==next.mode;
  const layoutChanged=old&&old.split!==next.split;
  const narrowChanged=old&&old.narrow!==next.narrow;
  if(old&&!pageChanged&&!modeChanged&&!layoutChanged&&!narrowChanged&&old.requested===next.requested){
   if(focus)focusPage();
   return;
  }
  const active=document.activeElement;
  const saved=studioViewportState(viewer);
  scrollMemory.remember(saved);
  viewer.dataset.sgMode=next.mode;
  viewer.dataset.sgRequested=next.requested;
  viewer.dataset.sgSplit=String(next.split);
  viewer.dataset.sgNarrow=String(next.narrow);
  viewer.dataset.pfActivePage=String(next.page);
  previews.forEach((panel,i)=>{panel.hidden=i!==next.page});
  pageLinks.forEach(button=>{
   if(Number(button.dataset.pfSlide)===next.page)button.setAttribute('aria-current','page');
   else button.removeAttribute('aria-current');
  });
  autoButton?.setAttribute('aria-pressed',String(next.requested==='auto'));
  for(const button of modes)button.setAttribute('aria-pressed',String(next.requested===button.dataset.sgModeButton));
  picker.value=next.requested;
  const modeLabel=next.mode==='fold'&&!next.split?readout.dataset.foldCompact:readout.dataset[next.mode];
  readout.textContent=(next.requested==='auto'?readout.dataset.auto+' · ':'')+modeLabel;
  status.textContent=previews[next.page].dataset.pfPageLabel;
  rendered=next;
  revealImages(previews[next.page]);
  if(pageChanged||modeChanged||layoutChanged){restoreViewport(!pageChanged?saved:null);rememberViewport()}
  // The compact studio now keeps the same accessible segmented controls; no focus transfer to a hidden native picker.
  if(focus||(modeChanged&&previews[next.page].contains(active)))focusPage();
  if(modeChanged||layoutChanged)viewer.dispatchEvent(new Event('pc-studio-mode'));
  if(pageChanged)viewer.dispatchEvent(new Event('pc-studio-page'));
 }
 function page(i,focus=false){render(selection.selectPage(i),focus)}
 function choose(value){render(selection.selectMode(value))}
 function measure(){render(selection.resize(studioContentWidth(viewer)))}
 for(const button of modes)button.addEventListener('click',()=>choose(button.dataset.sgModeButton));
 autoButton?.addEventListener('click',()=>choose('auto'));
 picker.addEventListener('change',()=>choose(picker.value));
 for(const button of pageLinks){
  button.addEventListener('click',()=>page(Number(button.dataset.pfSlide),true));
  button.addEventListener('keydown',event=>{
   const i=selection.read().page;
   const next=event.key==='ArrowRight'?(i+1)%previews.length:event.key==='ArrowLeft'?(i+previews.length-1)%previews.length:event.key==='Home'?0:event.key==='End'?previews.length-1:-1;
   if(next<0)return;
   event.preventDefault();event.stopPropagation();page(next,true);
  });
 }
 bindStudioImageSwipe(viewer,previews,delta=>page(selection.read().page+delta));
 viewer.querySelector('[data-pf-studio-top]')?.addEventListener('click',()=>{
  const target=studioViewportState(viewer);
  if(target){
   if(dialog.open&&target.node.scrollHeight<=target.node.clientHeight+1)dialog.scrollTop=0;
   else target.node.scrollTop=0;
   rememberViewport();
  }
 });
 viewer.addEventListener('scroll',rememberViewport,true);
 render(selection.read());
 if(window.ResizeObserver){
  // The same viewer remains observed as it moves into and out of the dialog.
  let measuredWidth,scheduled;
  const observer=new ResizeObserver(entries=>{
   const width=entries[0]?.contentRect.width;
   if(!width||width===measuredWidth)return;
   measuredWidth=width;
   cancelAnimationFrame(scheduled);
   scheduled=requestAnimationFrame(measure);
  });
  observer.observe(viewer);
 }else window.addEventListener('resize',measure,{passive:true});
 bindStudioMotion(viewer,dialog,()=>selection.read().page,{document,window});
 window.addEventListener('popstate',()=>{
  if(historyGuard.pop()==='closed')window.requestAnimationFrame(()=>{
   window.scrollTo({top:savedY,behavior:'instant'});
   // Chromium can clear the focus after traversal to a fragment.
   if(!dialog.open&&document.activeElement===document.body)expand.focus({preventScroll:true});
  });
 });
 dialog.addEventListener('click',event=>{
  rememberViewport();
  const link=event.target?.closest?.('a[href]');
  if(link&&event.button===0&&!event.metaKey&&!event.ctrlKey&&!event.shiftKey&&!event.altKey&&(!link.target||link.target==='_self')&&!link.hasAttribute('download'))leaving=true;
 },true);
 dialog.addEventListener('cancel',rememberViewport);
 expand.addEventListener('click',()=>{
  if(dialog.open||historyGuard.pending||typeof dialog.showModal!=='function')return;
  savedY=window.scrollY;savedWidth=window.innerWidth;leaving=false;
  rememberViewport();
  const before=studioViewportState(viewer);
  host.style.minHeight=host.getBoundingClientRect().height+'px';
  host.classList.add('sg-expanded');
  slot.append(viewer);
  try{dialog.showModal()}catch{
   host.insertBefore(viewer,dialog);host.classList.remove('sg-expanded');host.style.removeProperty('min-height');
   expand.hidden=false;expand.setAttribute('aria-expanded','false');measure();restoreViewport(before);
   return;
  }
  historyGuard.open();
  expand.setAttribute('aria-expanded','true');expand.hidden=true;
  measure();revealImages(viewer);restoreViewport(before);rememberViewport();
  dialog.querySelector('[data-close]')?.focus({preventScroll:true});
 });
 dialog.addEventListener('close',()=>{
  const before=studioViewportState(viewer);
  scrollMemory.remember(before);
  host.insertBefore(viewer,dialog);
  host.classList.remove('sg-expanded');host.style.removeProperty('min-height');
  expand.hidden=false;expand.setAttribute('aria-expanded','false');
  measure();restoreViewport(before);rememberViewport();
  if(window.innerWidth!==savedWidth){
   savedY=window.scrollY+expand.getBoundingClientRect().top-window.innerHeight*.35;
  }
  historyGuard.close(leaving);
  if(!leaving){window.scrollTo({top:savedY,behavior:'instant'});expand.focus({preventScroll:true})}
 });
}
// W15 · keep the complete journey mounted, including controls and the two
// downstream stages. Only the host's placeholder remains outside the dialog.
for(const host of all('.pc-journey-host')){
  const journey=host.querySelector('[data-rn-journey]');
  const studio=journey.querySelector('[data-sg-search]');
  const dialog=host.querySelector('[data-sg-search-dialog]');
  const expand=journey.querySelector('[data-sg-search-expand]');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let savedY=0,savedWidth=0,navigating=false,spotlightTimer=null;
  const guard=createStudioHistory(history,'discovery-'+Date.now(),()=>dialog.close());
  function restore(){
    if(dialog.open||navigating)return;
    scrollTo({top:savedY,behavior:'instant'});
    expand.focus({preventScroll:true});
  }
  window.addEventListener('popstate',()=>{
    if(guard.pop()==='closed')requestAnimationFrame(restore);
  });
  expand.addEventListener('click',()=>{
    if(dialog.open||guard.pending)return;
    savedY=scrollY;savedWidth=innerWidth;navigating=false;
    host.style.minHeight=journey.offsetHeight+'px';
    dialog.querySelector('[data-sg-search-slot]').append(journey);
    dialog.showModal();
    expand.hidden=true;expand.setAttribute('aria-expanded','true');
    guard.open();
    dialog.querySelector('[data-close]').focus({preventScroll:true});
  });
  dialog.addEventListener('click',e=>{
    if(e.target.closest('a[href]:not([target="_blank"])')&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey)navigating=true;
  },true);
  dialog.addEventListener('close',()=>{
    journey.dispatchEvent(new Event('journeypause'));
    host.prepend(journey);
    host.style.removeProperty('min-height');
    expand.hidden=false;expand.setAttribute('aria-expanded','false');
    if(savedWidth!==innerWidth)savedY=scrollY+expand.getBoundingClientRect().top-innerHeight*.35;
    guard.close(navigating);
    restore();
  });
  const gallery=studio.querySelector('.dx-gallery');
  const slides=[...studio.querySelectorAll('[data-dx-slide]')];
  const shots=[...studio.querySelectorAll('[data-dx-shot]')];
  const position=gallery?.querySelector('[data-dx-position]');
  let photoIndex=0;
  function showPhoto(index){
    if(!slides[index]||!shots[index])return;
    photoIndex=index;
    shots.forEach((el,i)=>el.hidden=i!==index);
    slides.forEach((el,i)=>el.setAttribute('aria-pressed',String(i===index)));
    if(position)position.textContent=(index+1)+' / '+slides.length;
  }
  function choosePhoto(index,focus=false){
    journey.dispatchEvent(new Event('journeypause'));
    showPhoto((index+slides.length)%slides.length);
    if(focus)slides[photoIndex].focus({preventScroll:true});
  }
  slides.forEach((btn,i)=>{
    btn.addEventListener('click',()=>choosePhoto(i));
    btn.addEventListener('keydown',event=>{
      if(event.altKey||event.ctrlKey||event.metaKey)return;
      const target={ArrowRight:i+1,ArrowLeft:i-1,Home:0,End:slides.length-1};
      if(!Object.hasOwn(target,event.key))return;
      event.preventDefault();
      event.stopPropagation();
      choosePhoto(target[event.key],true);
    });
  });
  if(gallery)bindImageSwipe(gallery,()=>gallery.getClientRects().length>0,direction=>choosePhoto(photoIndex+direction));
  const notes=[...studio.querySelectorAll('.dx-notes details')];
  studio.querySelectorAll('[data-dx-cite]').forEach((button,i)=>{
    button.addEventListener('click',()=>{
      const open=!notes[i].open;
      notes.forEach((note,j)=>note.open=j===i&&open);
    });
    notes[i].addEventListener('toggle',()=>button.setAttribute('aria-expanded',String(notes[i].open)));
  });
  // One short spotlight per scene. Preserve manual choices on pause.
  function finish(){
    clearTimeout(spotlightTimer);
    spotlightTimer=null;
    studio.classList.remove('dx-animating');
  }
  function animateExample(){
    finish();
    const panel=studio.querySelector('.sg-provider:not([hidden])');
    if(!panel||document.hidden||reduced.matches)return;
    studio.classList.add('dx-animating');
    const follow=panel.querySelector('.dx-follow');
    if(follow)spotlightTimer=setTimeout(()=>{follow.open=true},3000);
    if(panel.contains(gallery))spotlightTimer=setTimeout(()=>showPhoto(2),2800);
  }
  journey.addEventListener('journeychange',finish);
  journey.addEventListener('journeyanimate',animateExample);
  journey.addEventListener('journeyreset',()=>{
    studio.querySelectorAll('details').forEach(el=>el.open=false);
    if(gallery)showPhoto(0);
  });
}
// P03: seven frames across the original three panels; no network or mutation.
for(const journey of all('[data-rn-journey]')){
  const steps=[...journey.querySelectorAll('[data-rn-step]')];
  const panels=[...journey.querySelectorAll('[data-rn-panel]')];
  const status=journey.querySelector('[data-rn-status]');
  if(steps.length!==3||panels.length!==3||!status)continue;
  const film=journey.querySelector('[data-pf-film]');
  const frames=film?[...film.querySelectorAll('[data-pf-frame]')]:[];
  const providers=[...journey.querySelectorAll('[data-sg-search] .sg-search-tabs button')];
  const play=film?.querySelector('[data-pf-play]'),prev=film?.querySelector('[data-pf-prev]'),next=film?.querySelector('[data-pf-next]'),reset=film?.querySelector('[data-pf-reset]'),number=film?.querySelector('[data-pf-frame-number]'),caption=film?.querySelector('[data-pf-film-caption]');
  const enhanced=frames.length===7&&providers.length===5&&play&&prev&&next&&reset&&number&&caption;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let frame=0,channel=0,timer=null,playing=false,autoTimer=null,autoConsumed=false;
  const progress=film?.querySelector('[data-pf-film-progress]');
  function clearAuto(){if(autoTimer!==null)clearTimeout(autoTimer);autoTimer=null}
  function cancelAuto(){autoConsumed=true;clearAuto()}
  const results=[...journey.querySelectorAll('.sg-provider')];
  function move(index,focus=false){
    if(!Number.isInteger(index)||index<0||index>=panels.length)return;
    steps.forEach((button,i)=>{button.setAttribute('aria-pressed',String(i===index));panels[i].hidden=i!==index});
    status.textContent=steps[index].querySelector('strong').textContent+' · '+(index+1)+' / '+steps.length;
    if(focus)steps[index].focus({preventScroll:true});
  }
  function sync(){
    if(!enhanced)return;
    providers.forEach((button,i)=>{
      button.setAttribute('aria-pressed',String(i===frame));
      results[i].hidden=i!==frame;
    });
    reset.disabled=frame===0&&!playing;
    const filmName=film.querySelector('[data-pf-film-name]');
    if(filmName)filmName.textContent=frames[frame].dataset.frameName;
    number.textContent=(frame+1)+' / '+frames.length;
    if(progress)progress.value=frame+1;
    caption.textContent=frames[frame].dataset.frameDetail;
    prev.disabled=frame===0;next.disabled=frame===frames.length-1;
    play.disabled=play.hidden=reduced.matches;
    play.textContent=playing?play.dataset.pauseLabel:frame===frames.length-1?play.dataset.replayLabel:play.dataset.playLabel;
    play.setAttribute("aria-label",play.textContent);
    play.setAttribute('aria-pressed',String(playing));
    film.dataset.playing=String(playing);
  }
  function stop(){
    if(timer!==null)clearTimeout(timer);
    timer=null;playing=false;sync();
    journey.dispatchEvent(new Event('journeychange'));
  }
  function select(i,focus=false){
    if(!enhanced||!Number.isInteger(i)||i<0||i>=frames.length)return;
    journey.dispatchEvent(new Event('journeychange'));
    frame=i;
    if(i<5)channel=i;
    move(i<5?0:i-4);
    sync();
    if(playing&&i<5)journey.dispatchEvent(new Event('journeyanimate'));
    if(focus)providers[i]?.focus({preventScroll:true});
  }
  function manualStage(i,focus=false){
    stop();
    select(i===0?channel:i+4);
    if(focus)steps[i].focus({preventScroll:true});
  }
  function schedule(){
    if(!playing)return;
    timer=setTimeout(()=>{
      timer=null;
      if(document.hidden||reduced.matches||document.querySelector('dialog[open]:not([data-sg-search-dialog])')){stop();return}
      if(frame>=frames.length-1){stop();return}
      select(frame+1);
      if(frame===frames.length-1)stop();else schedule();
    },[5600,5800,7600,6200,6100,5900][frame]);
  }
  for(const button of steps){
    button.addEventListener('click',()=>manualStage(Number(button.dataset.rnStep)));
    button.addEventListener('keydown',event=>{
      const i=Number(button.dataset.rnStep);
      const n=event.key==='ArrowRight'?(i+1)%3:event.key==='ArrowLeft'?(i+2)%3:event.key==='Home'?0:event.key==='End'?2:-1;
      if(n<0)return;
      event.preventDefault();event.stopPropagation();manualStage(n,true);
    });
  }
  for(const button of journey.querySelectorAll('[data-rn-next]'))button.addEventListener('click',()=>manualStage(Number(button.dataset.rnNext),true));
  if(!enhanced)continue;
  for(const [i,button] of providers.entries()){
    button.addEventListener('click',()=>{stop();select(i)});
    button.addEventListener('keydown',event=>{
      const n=event.key==='ArrowRight'?(i+1)%5:event.key==='ArrowLeft'?(i+4)%5:event.key==='Home'?0:event.key==='End'?4:-1;
      if(n<0)return;
      event.preventDefault();event.stopPropagation();stop();select(n,true);
    });
  }
  prev.addEventListener('click',()=>{stop();select(frame-1)});
  next.addEventListener('click',()=>{stop();select(frame+1);if(next.disabled)reset.focus({preventScroll:true})});
  reset.addEventListener('click',()=>{stop();journey.dispatchEvent(new Event('journeyreset'));select(0);next.focus({preventScroll:true})});
  function startPlay(){
    if(playing||document.hidden||reduced.matches)return;
    if(frame===frames.length-1){journey.dispatchEvent(new Event('journeyreset'));select(0)}
    playing=true;sync();
    if(frame<5)journey.dispatchEvent(new Event('journeyanimate'));
    schedule();
  }
  play.addEventListener('click',()=>{if(playing)stop();else startPlay()});
  journey.addEventListener('click',cancelAuto,true);
  journey.addEventListener('focusin',event=>{
    if(event.target.matches(':focus-visible')&&!event.target.closest('[data-pf-play]')){cancelAuto();if(playing)stop()}
  });
  journey.addEventListener('keydown',event=>{if(event.target.closest('button,a'))cancelAuto()},true);
  journey.addEventListener('journeypause',()=>{cancelAuto();stop()});
  journey.addEventListener('click',event=>{
    if(event.target.closest('[data-sg-search-expand],a,summary,[data-dx-slide],[data-dx-cite]'))stop();
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden){clearAuto();stop()}});
  window.addEventListener('pagehide',()=>{clearAuto();stop()});
  reduced.addEventListener('change',()=>{clearAuto();stop()});
  const scene=journey.closest('.scene');
  if(scene&&'IntersectionObserver' in window){
    const observer=new IntersectionObserver(entries=>{if(entries.some(entry=>!entry.isIntersecting)&&!journey.closest('dialog[open]')){clearAuto();stop()}});
    observer.observe(journey);
    // Run once on a meaningful visit. Never hijack manual navigation or reduced motion.
    const autoObserver=new IntersectionObserver(entries=>{
      clearAuto();
      if(!entries.some(entry=>entry.isIntersecting&&entry.intersectionRatio>=.55)||autoConsumed||playing||document.hidden||reduced.matches)return;
      autoTimer=setTimeout(()=>{
        autoTimer=null;
        if(autoConsumed||playing||document.hidden||reduced.matches||document.querySelector('dialog[open]')||journey.contains(document.activeElement))return;
        autoConsumed=true;startPlay();autoObserver.disconnect();
      },800);
    },{threshold:.55});
    // Wait for results to enter the visible area, including on tall mobile layouts.
    autoObserver.observe(journey.querySelector('.dx-stack')||journey.querySelector('.sg-search-tabs'));
  }
  sync();
}

for (const form of all('form.booking')) {
  const {room,guests,arrival,departure}=form.elements;
  room.addEventListener('change',()=>{
    guests.max=room.selectedOptions[0].dataset.capacity;
    if (Number(guests.value)>Number(guests.max)) guests.value=guests.max;
  });
  function syncDates(){
    if(!arrival.valueAsDate) return;
    const offset=n=>new Date(arrival.valueAsNumber+n*86400000).toISOString().slice(0,10);
    departure.min=offset(1);
    departure.max=offset(90);
    if(departure.value<=arrival.value || departure.value>departure.max) departure.value=offset(2);
  }
  arrival.addEventListener('change',syncDates);
  syncDates();
}
get('.review>a')?.addEventListener('click',()=>{get('#edit').open=true});
// P03: a local indicative quote. Never submit or override the server quote.
for(const form of all('[data-rn-booking]')){
  const {room,guests,arrival,departure}=form.elements;
  const layout=form.closest('.rn-booking-layout');
  const cards=[...layout.querySelectorAll('[data-rn-room]')];
  const buttons=[...layout.querySelectorAll('[data-pf-room]')];
  const extras=[...form.querySelectorAll('[data-pf-price]')];
  const money=new Intl.NumberFormat(document.documentElement.lang,{style:'currency',currency:form.dataset.currency});
  const fields=['nights','room-total','extra-total','stay-total'].map(k=>form.querySelector('[data-pf-'+k+']'));
  const sync=()=>{
    const card=cards.find(c=>c.dataset.rnRoom===room.value);
    for(const c of cards)c.hidden=c!==card;
    revealImages(card);
    for(const button of buttons)button.setAttribute('aria-pressed',String(button.dataset.pfRoom===room.value));
    const nights=(departure.valueAsNumber-arrival.valueAsNumber)/86400000;
    const guestsCount=Number(guests.value),rate=Number(card?.dataset.night);
    const valid=card&&arrival.validity.valid&&departure.validity.valid&&guests.validity.valid&&Number.isInteger(guestsCount)&&guestsCount>=1&&guestsCount<=Number(guests.max)&&Number.isInteger(nights)&&nights>=1&&nights<=90&&Number.isFinite(rate)&&rate>=0;
    form.querySelector('[data-quote-error]').hidden=valid;
    const extra=extras.filter(x=>x.checked).reduce((sum,x)=>sum+Math.round(Number(x.dataset.pfPrice)*100),0);
    const subtotal=Math.round(rate*100)*nights;
    const values=valid?[String(nights),money.format(subtotal/100),money.format(extra/100),money.format((subtotal+extra)/100)]:['—','—','—','—'];
    fields.forEach((el,i)=>{if(el)el.textContent=values[i]});
  };
  for(const button of buttons)button.addEventListener('click',()=>{
    const choice=button.dataset.pfRoom;
    if(!cards.some(c=>c.dataset.rnRoom===choice))return;
    room.value=choice;room.dispatchEvent(new Event('change',{bubbles:true}));
  });
  // GET review only. Keep successful controls in the query and restore on Back.
  const review=form.querySelector('button[type=submit],button:not([type])');
  form.addEventListener('submit',event=>{
    if(form.hasAttribute('aria-busy')){event.preventDefault();return}
    form.setAttribute('aria-busy','true');
    review?.setAttribute('aria-disabled','true');
  });
  window.addEventListener('pageshow',()=>{
    form.removeAttribute('aria-busy');
    review?.removeAttribute('aria-disabled');
    sync();
  });
  form.addEventListener('input',sync);
  form.addEventListener('change',sync);
  sync();
}
const imperialROI=get('[data-imperial-roi]');
if(imperialROI) {
  const fields=Object.fromEntries([...imperialROI.querySelectorAll('[data-roi-field]')].map(el=>[el.dataset.roiField,el]));
  const money=new Intl.NumberFormat(document.documentElement.lang,{style:'currency',currency:imperialROI.dataset.currency});
  const exchange=imperialROI.querySelector('[data-exchange]');
  const val=key=>{const el=fields[key],n=Number(el.value);return Number.isFinite(n)?Math.min(Number(el.max),Math.max(Number(el.min),n)):0};
  const update=()=>{
    const adr=val('adr'),occupancy=val('occupancy'),otaShare=val('otaShare'),commission=val('commission'),shift=val('shift');
    const rate=!exchange?1:exchange.validity.valid&&exchange.valueAsNumber>0?exchange.valueAsNumber:0;
    const cost=Number(imperialROI.dataset.cost)*rate,setup=Number(imperialROI.dataset.setup)*rate;
    for(const el of imperialROI.querySelectorAll('[data-gross-caption]')){
      el.textContent=rate?el.dataset.netCaption:el.dataset.grossCaption;
    }
    const net=Number(imperialROI.dataset.rooms)*30*adr*occupancy/100*otaShare/100*shift/100*commission/100-cost;
    imperialROI.querySelector('[data-savings]').value=money.format(net);
    imperialROI.querySelector('[data-year]').textContent=money.format(net*12-setup);
    fields.shift.previousElementSibling.value=shift+'%';
    const before=100-otaShare,after=before+otaShare*shift/100;
    imperialROI.querySelector('[data-direct-before]').textContent=before.toFixed(1)+'%';
    imperialROI.querySelector('[data-direct-after]').textContent=after.toFixed(1)+'%';
    imperialROI.querySelector('[data-direct-progress]').value=after;
    if(imperialROI.hasAttribute('data-rn-revenue')){
      imperialROI.querySelector('[data-share-change]').textContent='+'+Number((after-before).toFixed(2));
      const revenue=Number(imperialROI.dataset.rooms)*30*adr*occupancy/100;
      const current=revenue*otaShare/100*commission/100;
      const saving=current*shift/100;
      imperialROI.querySelector('[data-rn-before]').value=before;
      imperialROI.querySelector('[data-rn-current-fee]').textContent=money.format(current);
      imperialROI.querySelector('[data-rn-modeled-fee]').textContent=money.format(current-saving);
      imperialROI.querySelector('[data-rn-gross]').textContent=money.format(saving);
      for(const row of imperialROI.querySelectorAll('[data-pf-scenario]')){
        const n=Number(row.dataset.pfScenario);
        const monthly=current*n/100-cost;
        row.querySelector('[data-pf-net]').textContent=money.format(monthly);
        row.querySelector('[data-pf-year]').textContent=money.format(monthly*12-setup);
        row.classList.toggle('selected',n===shift);
      }
      const threshold=imperialROI.querySelector('[data-pf-break-even]');
      if(threshold)threshold.closest('.pf-finance-threshold').hidden=!rate;
      if(threshold)threshold.textContent=cost===0?'0%':current>0&&cost<=current?(cost/current*100).toFixed(1)+'%':'—';
      for(const button of imperialROI.querySelectorAll('[data-rn-preset]'))button.setAttribute('aria-pressed',String(Number(button.dataset.rnPreset)===shift));
    }
  };
  exchange?.addEventListener('input',update);
  for(const el of Object.values(fields)){el.addEventListener('input',update);el.addEventListener('change',()=>{el.value=val(el.dataset.roiField);update()})}
  for(const button of imperialROI.querySelectorAll('[data-rn-preset]'))button.addEventListener('click',()=>{fields.shift.value=button.dataset.rnPreset;update()});
  update();
}
const shift=get('[data-shift]');
if(shift && !imperialROI) {
  const money=new Intl.NumberFormat(document.documentElement.lang,{style:'currency',currency:shift.dataset.currency});
  shift.addEventListener('input',()=>{
    shift.previousElementSibling.value=shift.value+'%';
    const net=Number(shift.dataset.shift)*Number(shift.value)/100-Number(shift.dataset.cost);
    get('[data-savings]').value=money.format(net);
    const annual=get('[data-year]');
    if(annual) annual.textContent=money.format(net*12-Number(shift.dataset.setup||0));
  });
}

// Soft, locally synthesized notes. Audio starts only on a deliberate press.
function soundscape(button) {
  const Engine=window.AudioContext||window.webkitAudioContext;
  if(!Engine) {button.hidden=true;return}
  let audio,timer,step=0;
  const notes=[146.83,220,329.63,369.99,196,293.66,440,246.94];
  function play() {
    const start=audio.currentTime;
    const envelope=audio.createGain();
    const tone=audio.createOscillator();
    tone.frequency.value=notes[step++%notes.length];
    envelope.gain.setValueAtTime(0,start);
    envelope.gain.linearRampToValueAtTime(.038,start+1.6);
    envelope.gain.exponentialRampToValueAtTime(.0001,start+7);
    tone.connect(envelope).connect(audio.destination);
    tone.start(start);
    tone.stop(start+7.1);
  }
  function set(on) {
    if(on) {
      audio=new Engine();
      audio.resume();
      play();
      timer=setInterval(play,2250);
    } else {
      clearInterval(timer);
      audio?.close();
      audio=null;
    }
    button.setAttribute('aria-pressed',String(on));
    button.lastElementChild.textContent=on?button.dataset.on:button.dataset.off;
  }
  button.addEventListener('click',()=>set(!audio));
  window.addEventListener('pagehide',()=>set(false));
  document.addEventListener('visibilitychange',()=>{if(document.hidden) set(false)});
}

for(const link of all('.language a')) {
  link.addEventListener('click',()=>{
    if(!get('.scene') && document.getElementById(location.hash.slice(1))) link.hash=location.hash;
  });
}

const scenes=all('.scene');
if(scenes.length) {
  const sound=get('.sound');
  if(sound) soundscape(sound);
  const progress=get('.counter progress');
  const next=get('[data-next]'),prev=get('[data-prev]');
  const scroll=get('.scroll');
  const languageLinks=all('.language a');
  const chapterLinks=all('#chapters nav a[href^="#"]');
  let current=-1;
  function select(i) {
    if(current===i) return;
    current=i;
    document.body.classList.toggle('reading',i>0);
    progress.value=i+1;
    get('[data-current]').textContent=String(i+1).padStart(2,'0');
    get('[data-caption]').textContent=scenes[i].dataset.label;
    next.hash=scroll.hash=scenes[(i+1)%scenes.length].id;
    prev.hash=scenes[(i+scenes.length-1)%scenes.length].id;
    scroll.hidden=i!==0;
    for(const link of languageLinks) link.hash=scenes[i].id;
    for(const link of chapterLinks){if(link.hash==='#'+scenes[i].id)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current')}
  }
  select(Math.max(0,scenes.findIndex(scene=>'#'+scene.id===location.hash)));
  const transport=get('.transport');
  const compact=matchMedia('(max-width: 1100px) and (pointer: coarse)');
  // P07: one scheduled frame for both transport and chapter; geometry reads before writes.
  let lastY=Math.max(0,window.scrollY),accumulated=0,frame=null,active=true;
  const dialogs=all('dialog');
  // Save a reading position before a width change. A height-only change
  // (keyboard, browser controls) should never reposition the document.
  let reading=null;
  function rememberReading(index){
    const scene=scenes[index];
    const rect=scene.getBoundingClientRect();
    const focus=document.activeElement;
    const field=scene.contains(focus)&&focus.matches('input,select,textarea')?focus:null;
    reading={scene,width:window.innerWidth,top:rect.top,height:rect.height,field};
  }
  function restoreReading(){
    const {scene,top,height,field}=reading;
    const rect=scene.getBoundingClientRect();
    let offset=rect.top-top;
    if(top < -100&&height>0)offset=rect.top-top*rect.height/height;
    if(field&&field.getClientRects().length){
      offset=field.getBoundingClientRect().top-window.innerHeight*.4;
    }
    window.scrollBy({top:offset,behavior:'instant'});
  }
  function chapterAt(line){
    // The current chapter normally contains the midpoint. Strict bounds preserve
    // the original first-match rule at shared boundaries and on discontinuous jumps.
    if(current>=0){
      const r=scenes[current].getBoundingClientRect();
      if(line>r.top&&line<r.bottom)return current;
    }
    let best=0,distance=Infinity;
    for(const [i,scene] of scenes.entries()){
      const r=scene.getBoundingClientRect();
      const d=line<r.top?r.top-line:line>r.bottom?line-r.bottom:0;
      if(d<distance){distance=d;best=i}
      if(d===0)break;
    }
    return best;
  }
  function flush(){
    frame=null;
    if(!active||document.hidden)return;
    const modal=dialogs.some(d=>d.open);
    if(modal)reading=null;
    if(reading&&reading.width!==window.innerWidth)restoreReading();
    const y=Math.max(0,window.scrollY),delta=y-lastY;
    const pinned=!compact.matches||y<100||modal||transport.matches(':focus-within');
    const chapter=modal?current:chapterAt(window.innerHeight*.5);
    lastY=y;
    if(pinned){
      transport.classList.remove('imperial-transport-hidden');accumulated=0;
    }else{
      accumulated=Math.sign(delta)===Math.sign(accumulated)?accumulated+delta:delta;
      if(accumulated>40){transport.classList.add('imperial-transport-hidden');accumulated=0}
      if(accumulated< -20){transport.classList.remove('imperial-transport-hidden');accumulated=0}
    }
    if(chapter>=0&&!modal){rememberReading(chapter);select(chapter)}
  }
  function scheduleChapter(){
    if(active&&!document.hidden&&frame===null)frame=requestAnimationFrame(flush);
  }
  function syncMotion(){
    const suspended=!active||document.hidden||dialogs.some(d=>d.open);
    document.body.classList.toggle('pf-motion-suspended',suspended);
  }
  function cancelFrame(){if(frame!==null){cancelAnimationFrame(frame);frame=null}}
  function resume(){
    active=true;lastY=Math.max(0,window.scrollY);accumulated=0;
    syncMotion();scheduleChapter();
  }
  window.addEventListener('scroll',scheduleChapter,{passive:true});
  window.addEventListener('resize',scheduleChapter,{passive:true});
  compact.addEventListener('change',scheduleChapter);
  transport.addEventListener('focusin',()=>transport.classList.remove('imperial-transport-hidden'));
  window.addEventListener('hashchange',()=>{transport.classList.remove('imperial-transport-hidden');scheduleChapter()});
  for(const dialog of dialogs)dialog.addEventListener('close',()=>{syncMotion();scheduleChapter()});
  if('MutationObserver' in window){
    const observer=new MutationObserver(()=>{syncMotion();scheduleChapter()});
    for(const dialog of dialogs)observer.observe(dialog,{attributes:true,attributeFilter:['open']});
  }
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){cancelFrame();syncMotion()}else resume();
  });
  window.addEventListener('pagehide',()=>{active=false;cancelFrame();syncMotion()});
  window.addEventListener('pageshow',resume);
  syncMotion();
  if('IntersectionObserver' in window){
    const motion=new IntersectionObserver(entries=>{
      for(const entry of entries){
        entry.target.classList.toggle('rn-in-view',entry.isIntersecting);
        if(entry.isIntersecting)entry.target.classList.add('rn-seen');
      }
    },{threshold:0});
    scenes.forEach(scene=>motion.observe(scene));
  }else scenes.forEach(scene=>scene.classList.add('rn-in-view','rn-seen'));
  scheduleChapter();
  document.addEventListener('keydown',event=>{
    if(event.defaultPrevented||get('dialog[open]')||event.target?.closest?.('input,select,textarea,button,a,summary,[contenteditable],[tabindex], [role="region"]') ||
      event.metaKey || event.altKey || event.ctrlKey || event.shiftKey || event.isComposing) return;
    if(event.key==='ArrowRight'){event.preventDefault();next.click()}
    if(event.key==='ArrowLeft'){event.preventDefault();prev.click()}
  });
}

installEditorialMotion(get('body.renaissance.presentation main#content'),{document,window});

// S09: use the browser's native print dialog; never send or store a proposal externally.
for(const button of all('[data-sg-print]'))button.addEventListener('click',()=>window.print());

// S10: responsive owner navigation and keyboard-safe guest controls.
for(const nav of all('[data-sg-owner-nav]')){
  const compact=matchMedia('(max-width: 1100px)');
  let mobileOpen=false;
  function layout(){nav.open=!compact.matches||mobileOpen}
  nav.querySelector('summary').addEventListener('click',event=>{
    if(!compact.matches){event.preventDefault();return}
    mobileOpen=!nav.open;
  });
  compact.addEventListener('change',layout);
  layout();
}
if(document.body.classList.contains('sg-guest-luxury')){
  const viewport=window.visualViewport;
  function keyboard(){
    const editable=document.activeElement?.matches('input:not([type=checkbox]):not([type=radio]),textarea,[contenteditable=true]');
    const reduced=viewport&&viewport.scale===1&&window.innerHeight-viewport.height>120;
    document.body.classList.toggle('sg-keyboard-open',Boolean(editable&&reduced));
  }
  viewport?.addEventListener('resize',keyboard);
  document.addEventListener('focusin',keyboard);
  document.addEventListener('focusout',()=>requestAnimationFrame(keyboard));
  window.addEventListener('pageshow',keyboard);
}

// P05: local hypothetical funnel, isolated from real readiness.
for(const lab of all('[data-pf-growth-lab]')){
  const fields=Object.fromEntries([...lab.querySelectorAll('[data-pf-lab-field]')].map(el=>[el.dataset.pfLabField,el]));
  const fmt=new Intl.NumberFormat(document.documentElement.lang);
  const bound=(value,max)=>{const n=Number(value);return Number.isFinite(n)?Math.max(0,Math.min(max,Math.floor(n))):0};
  function update(commit=false){
    const i=bound(fields.impressions.value,10000000),c=bound(fields.clicks.value,i),q=bound(fields.inquiries.value,c);
    fields.clicks.max=String(i);fields.inquiries.max=String(c);
    const values={impressions:i,clicks:c,inquiries:q};
    for(const [key,n] of Object.entries(values)){
      if(commit)fields[key].value=String(n);
      lab.querySelector('[data-pf-lab-value="'+key+'"]').textContent=fmt.format(n);
      const bar=lab.querySelector('[data-pf-lab-bar="'+key+'"]');
      bar.max=Math.max(1,i);bar.value=n;
    }
    lab.querySelector('[data-pf-lab-ctr]').textContent=i?(100*c/i).toFixed(1)+'%':'—';
    lab.querySelector('[data-pf-lab-conversion]').textContent=c?(100*q/c).toFixed(1)+'%':'—';
  }
  for(const el of Object.values(fields)){el.addEventListener('input',()=>update());el.addEventListener('change',()=>update(true))}
  lab.querySelector('[data-pf-lab-reset]').addEventListener('click',()=>{fields.impressions.value='10000';fields.clicks.value='500';fields.inquiries.value='25';update(true)});
  update(true);
}

// P13.6: resource-timing inventory for the opt-in snapshot, not an inferred field score.
function summarizeResourceBudget(resources,baseURL){
 const origin=new URL(baseURL).origin;
 const empty=()=>({count:0,transferBytes:0,encodedBytes:0,decodedBytes:0,zeroTransferKnownBody:0,unknownSize:0});
 const groups={image:empty(),font:empty(),style:empty(),script:empty(),other:empty()};
 let sameOriginCount=0,externalResourceCount=0;
 const number=value=>Number.isFinite(value)&&value>0?value:0;
 for(const entry of resources){
  let url;try{url=new URL(entry.name,baseURL)}catch{continue}
  if(url.origin!==origin){externalResourceCount++;continue}
  sameOriginCount++;
  const path=url.pathname.toLowerCase();
  const kind=/\.(?:webp|avif|png|jpe?g|gif|svg)$/.test(path)||entry.initiatorType==='img'?'image':
    /\.(?:woff2?|ttf|otf)$/.test(path)?'font':/\.css$/.test(path)?'style':
    /\.(?:m?js)$/.test(path)||entry.initiatorType==='script'?'script':'other';
  const item=groups[kind],transfer=number(entry.transferSize),encoded=number(entry.encodedBodySize),decoded=number(entry.decodedBodySize);
  item.count++;item.transferBytes+=transfer;item.encodedBytes+=encoded;item.decodedBytes+=decoded;
  if(transfer===0&&encoded>0)item.zeroTransferKnownBody++;
  if(transfer===0&&encoded===0&&decoded===0)item.unknownSize++;
 }
 const totals=Object.values(groups).reduce((sum,item)=>{
  for(const key of Object.keys(sum))sum[key]+=item[key];
  return sum;
 },empty());
 return {sameOriginCount,externalResourceCount,groups,totals};
}

// P07: device-local visual diagnostics, explicitly opted in on the public demo.
for(const qa of all('[data-pf-visual-qa]')){
  const out=qa.querySelector('[data-pf-qa-output]'),run=qa.querySelector('[data-pf-qa-run]'),copy=qa.querySelector('[data-pf-qa-copy]'),status=qa.querySelector('[data-pf-qa-status]');
  const message=key=>qa.querySelector('[data-pf-qa-'+key+']').textContent;
  const lab={lcpMs:null,cls:null,start:null,last:null,value:0,longTasks:null};
  try{performance.setResourceTimingBufferSize?.(1000)}catch{}
  try{const monitor=new PerformanceObserver(list=>{if(!lab.longTasks)return;for(const e of list.getEntries()){lab.longTasks.count++;lab.longTasks.totalMs+=e.duration;lab.longTasks.maxMs=Math.max(lab.longTasks.maxMs,e.duration)}});if(PerformanceObserver.supportedEntryTypes?.includes('longtask')){lab.longTasks={count:0,totalMs:0,maxMs:0};monitor.observe({type:'longtask',buffered:true})}}catch{lab.longTasks=null}
  try{new PerformanceObserver(list=>{for(const e of list.getEntries())lab.lcpMs=Math.round(e.startTime)}).observe({type:'largest-contentful-paint',buffered:true})}catch{}
  try{new PerformanceObserver(list=>{if(lab.cls===null)lab.cls=0;for(const e of list.getEntries())if(!e.hadRecentInput){
    if(lab.start===null||e.startTime-lab.last>1000||e.startTime-lab.start>5000){lab.start=e.startTime;lab.value=0}
    lab.last=e.startTime;lab.value+=e.value;lab.cls=Math.max(lab.cls,lab.value);
  }}).observe({type:'layout-shift',buffered:true})}catch{}
  const visible=el=>el.getClientRects().length>0&&getComputedStyle(el).visibility!=='hidden';
  const label=el=>el.tagName.toLowerCase()+(el.classList.length?'.'+[...el.classList].slice(0,2).join('.'):'');
  function clippedByScroller(el){
    for(let p=el.parentElement;p&&p!==document.body;p=p.parentElement){
      if(!['auto','scroll'].includes(getComputedStyle(p).overflowX))continue;
      const r=p.getBoundingClientRect();
      if(r.left>=-1&&r.right<=innerWidth+1)return true;
    }
    return false;
  }
  function measure(){
    const nav=performance.getEntriesByType('navigation')[0],resources=performance.getEntriesByType('resource');
    const resourceBudget=summarizeResourceBudget(resources,location.href);
    const media=all('img');
    const imageInventory={total:media.length,withSource:media.filter(i=>i.hasAttribute('src')).length,deferred:media.filter(i=>i.hasAttribute('data-pf-src')).length,loaded:media.filter(i=>i.complete&&i.naturalWidth>0).length};
    const scenes=all('main#content > .scene').map(scene=>{
      const nodes=[...scene.querySelectorAll('h1,h2,h3,h4,button,input,select,a.cta')].filter(visible);
      const overflow=nodes.filter(el=>{const r=el.getBoundingClientRect();return (r.left< -1||r.right>innerWidth+1)&&!clippedByScroller(el)});
      const images=[...scene.querySelectorAll('img')].filter(visible);
      return {id:scene.id,overflowCount:overflow.length,examples:overflow.slice(0,8).map(label),images:{total:images.length,loaded:images.filter(i=>i.complete&&i.naturalWidth>0).length,pending:images.filter(i=>!i.complete||i.hasAttribute('data-pf-src')).length,failed:images.filter(i=>i.complete&&!i.naturalWidth&&!i.hasAttribute('data-pf-src')).length}};
    });
    const roles=all('.sg-ops-panel:not([hidden]) .sg-ops-devices > section').filter(visible).map(el=>{const r=el.getBoundingClientRect();return {width:Math.round(r.width),top:Math.round(r.top),left:Math.round(r.left)}});
    const viewer=get('[data-sg-viewer]'),stage=get('.rn-device-pair:not([hidden]) .rn-browser .pf-site-viewport');
    return {scope:'public preview / device-local snapshot / not field CWV or artistic acceptance',viewport:{width:innerWidth,height:innerHeight,dpr:devicePixelRatio,visualWidth:Math.round(window.visualViewport?.width??innerWidth),documentWidth:document.documentElement.scrollWidth},scenes,operations:{roles,sameRow:roles.length>0&&roles.every(r=>Math.abs(r.top-roles[0].top)<=2)},website:{mode:viewer?.dataset.sgMode??null,columns:stage&&visible(stage)?getComputedStyle(stage).gridTemplateColumns:null},performance:{lcpMs:lab.lcpMs,cls:lab.cls===null?null:Number(lab.cls.toFixed(4)),ttfbMs:nav?Math.round(nav.responseStart-nav.requestStart):null,resourceCount:resources.length,transferredResourceBytes:resources.reduce((s,r)=>s+r.transferSize,0),externalResourceCount:resourceBudget.externalResourceCount,resourceBudget,imageInventory,longTasks:lab.longTasks?{count:lab.longTasks.count,totalMs:Math.round(lab.longTasks.totalMs),maxMs:Math.round(lab.longTasks.maxMs)}:null,measurementNote:'Resource timing buffer snapshot; zero transfer with known body is not a proven cache hit. Long tasks are not INP or FPS.'}};
  }
  run.addEventListener('click',()=>{out.value=JSON.stringify(measure(),null,2);copy.disabled=false;status.textContent=message('ready')});
  copy.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(out.value);status.textContent=message('copied')}catch{out.focus();out.select();status.textContent=message('select')}});
}

// P09.3 — isolated one-shot motion; no hidden content or scroll interception.
function installConceptMotion(root, env) {
  const {document, window}=env;
  if(!root||!window.IntersectionObserver||!window.matchMedia)return;
  const preference=window.matchMedia('(prefers-reduced-motion: reduce)');
  const targets=[...root.querySelectorAll('.rn-concept-materials,.pf-photo-chapter,.rn-concept-apply,.pf-concept-next')];
  const seen=new Set();
  let active=true;
  const stop=()=>targets.forEach(node=>node.classList.remove('pf-concept-enter'));
  const allowed=()=>active&&!document.hidden&&!preference.matches;
  const observer=new window.IntersectionObserver(entries=>{
    if(!allowed())return;
    for(const entry of entries){
      if(!entry.isIntersecting||seen.has(entry.target))continue;
      seen.add(entry.target);
      observer.unobserve(entry.target);
      entry.target.classList.add('pf-concept-enter');
    }
  },{threshold:0.12});
  function sync(){
    observer.disconnect();
    if(!allowed()){stop();return}
    for(const target of targets)if(!seen.has(target))observer.observe(target);
  }
  for(const node of targets){
    node.addEventListener('animationend',event=>{
      if(event.target===node&&event.animationName==='pf-concept-arrive')node.classList.remove('pf-concept-enter');
    });
    node.addEventListener('focusin',()=>node.classList.remove('pf-concept-enter'));
  }
  preference.addEventListener?.('change',sync);
  document.addEventListener('visibilitychange',sync);
  window.addEventListener('pagehide',()=>{active=false;sync()});
  window.addEventListener('pageshow',()=>{active=true;sync()});
  sync();
}
installConceptMotion(get('.rn-concept-body .rn-concept-page'),{document,window});
