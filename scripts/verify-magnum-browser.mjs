// Optional local Chromium acceptance. No dependency install, external deploy, or production data.
import {spawn} from 'node:child_process';
import {mkdtemp,readFile,mkdir,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createServer} from '../src/server.mjs';
const chrome=process.env.CHROME_BIN||'chromium';
const output=process.env.MAGNUM_QA_OUTPUT||'artifacts/magnum-browser';
const profile=await mkdtemp(join(tmpdir(),'magnum-browser-'));
const server=createServer();
let child,ws;
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const report={status:'incomplete',fatal:null,widths:[320,360,390,430,600,768,829,1024,1440,1920],checks:[],failures:[],images:[],scenes:[],lab:[],errors:[]};
// Sovereign R09 additions retain all original Imperial widths.
report.widths.push(344,412,480,720,820,1280);
report.widths.sort((a,b)=>a-b);
function check(ok,label,detail){report.checks.push({ok:Boolean(ok),label,detail});if(!ok)report.failures.push({label,detail})}
try{
 await mkdir(output,{recursive:true});
 await new Promise((r,j)=>{server.once('error',j);server.listen(0,'127.0.0.1',r)});
 const base='http://127.0.0.1:'+server.address().port;
 child=spawn(chrome,['--headless','--disable-gpu','--no-first-run','--no-default-browser-check','--remote-debugging-address=127.0.0.1','--remote-debugging-port=0','--user-data-dir='+profile,...(process.getuid?.()===0?['--no-sandbox']:[]),'about:blank'],{stdio:'ignore'});
 let launchError;child.once('error',e=>{launchError=e});
 let port;
 for(let i=0;i<100&&!port;i++){if(launchError)throw launchError;if(child.exitCode!==null)throw Error('Chromium exited before debugging was available; verify CHROME_BIN points to an installed browser');try{port=(await readFile(join(profile,'DevToolsActivePort'),'utf8')).split('\n')[0]}catch{await wait(100)}}
 if(!port)throw Error('Chromium DevTools did not become available');
 const pages=await (await fetch('http://127.0.0.1:'+port+'/json/list')).json();
 const target=pages.find(x=>x.type==='page');
 if(!target?.webSocketDebuggerUrl)throw Error('No Chromium page target');
 ws=new WebSocket(target.webSocketDebuggerUrl);
 await new Promise((r,j)=>{ws.addEventListener('open',r,{once:true});ws.addEventListener('error',j,{once:true})});
 let next=0;const pending=new Map();let currentPage='';
 ws.addEventListener('message',event=>{const msg=JSON.parse(event.data);if(msg.method==='Runtime.exceptionThrown')report.errors.push({page:currentPage,detail:msg.params.exceptionDetails.text});const p=pending.get(msg.id);if(p){pending.delete(msg.id);clearTimeout(p.timer);msg.error?p.reject(Error(msg.error.message)):p.resolve(msg.result)}});
 const cdp=(method,params={})=>new Promise((resolve,reject)=>{const id=++next,timer=setTimeout(()=>{pending.delete(id);reject(Error('CDP timeout '+method))},30000);pending.set(id,{resolve,reject,timer});ws.send(JSON.stringify({id,method,params}))});
 const evaluate=async expression=>{const r=await cdp('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error('Browser evaluation failed: '+JSON.stringify(r.exceptionDetails));return r.result.value};
 await cdp('Page.enable');await cdp('Runtime.enable');
 await cdp('Page.addScriptToEvaluateOnNewDocument',{source:`window.__imperialLab={lcp:null,cls:0};try{new PerformanceObserver(list=>{for(const e of list.getEntries())window.__imperialLab.lcp=e.startTime}).observe({type:'largest-contentful-paint',buffered:true})}catch{}try{let start=0,last=0,session=0;new PerformanceObserver(list=>{for(const e of list.getEntries()){if(e.hadRecentInput)continue;if(!session||e.startTime-last>1000||e.startTime-start>5000){start=e.startTime;session=0}session+=e.value;last=e.startTime;window.__imperialLab.cls=Math.max(window.__imperialLab.cls,session)}}).observe({type:'layout-shift',buffered:true})}catch{}`});
 const sceneAudit=async(width,height,label)=>{
  for(let i=1;i<=20;i++){
   const id='l'+String(i).padStart(2,'0');
   const region=await evaluate(`(async()=>{const el=document.getElementById('${id}');if(!el)return null;el.scrollIntoView({block:'start',behavior:'instant'});await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));const images=[...el.querySelectorAll('img')].filter(x=>x.getClientRects().length&&getComputedStyle(x).visibility!=='hidden');for(const x of images)x.loading='eager';await Promise.race([Promise.allSettled(images.map(x=>x.decode())),new Promise(r=>setTimeout(r,2500))]);const b=el.getBoundingClientRect();return {x:b.left+scrollX,y:b.top+scrollY,width:b.width,height:b.height,heading:el.querySelector('h1,h2,h3')?.textContent.trim()||'',images:images.map(x=>({src:x.currentSrc||x.src,state:!x.complete?'pending':x.naturalWidth?'loaded':'broken'}))}})()`);
   check(!!region&&region.width>0&&region.height>0&&!!region.heading,label+' I15 '+id+' scene geometry',region&&{width:region.width,height:region.height,heading:region.heading});
   if(!region)continue;
   const failures=region.images.filter(x=>x.state!=='loaded');check(failures.length===0,label+' I15 '+id+' visible media',failures);
   const captures=[];
   // Clip each complete scene into bounded tiles, including below-the-fold content.
   const x=Math.max(0,Math.floor(region.x)),y=Math.max(0,Math.floor(region.y)),w=Math.min(width-x,Math.ceil(region.width)),h=Math.ceil(region.height);
   if(w>0&&h>0)for(let offset=0,tile=1;offset<h;offset+=1600,tile++){
    const file='scene-'+width+'x'+height+'-'+id+'-'+String(tile).padStart(2,'0')+'.png';
    const snap=await cdp('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:{x,y:y+offset,width:w,height:Math.min(1600,h-offset),scale:1}});
    await writeFile(join(output,file),Buffer.from(snap.data,'base64'));captures.push(file);
   }
   report.scenes.push({width,height,id,heading:region.heading,images:region.images,captures});
  }
  await evaluate("window.scrollTo({top:0,behavior:'instant'})");
 };
 const welcomeRoutes=['/welcome','/welcome?intent=create','/welcome?intent=create&kind=boutique','/welcome?intent=create&kind=boutique&size=medium','/welcome?intent=create&kind=boutique&size=medium&goal=bookings','/welcome?intent=create&kind=boutique&size=medium&goal=bookings&collection=signature'];
 const websiteFocus='/experience?studio=website&im-web-theme=heritage&r2-web-page=gallery&r2-web-device=mobile';
 const architectFocus='/composer-demo?collection=desert&page=rooms&layout=editorial&title=Sample&device=mobile&view=compare&property=resort&goal=direct&focus=preview';
 const brandFocus='/brand-demo?collection=alpine&specimen=room-sign';
 const routes=['/','/pricing','/experience',websiteFocus,architectFocus,brandFocus,...welcomeRoutes,'/booking-demo','/guest-demo','/workspace-demo','/staff-demo','/growth-demo?view=discovery','/growth-demo?view=overview','/growth-demo?view=seo','/growth-demo?view=direct','/growth-demo?view=report','/brand-demo','/composer-demo','/demo/ivory-house'];
 const groups=['magnum-transformation','li-architect','r2-web-page','r2-web-device','r2-guest','r2-service','r2-brand','r2-command','r2-ops','r2-growth','r2-core'];
 const metrics=()=>({width:innerWidth,scrollWidth:document.documentElement.scrollWidth,ids:[...document.querySelectorAll('[id]')].map(x=>x.id),missingAnchors:[...document.querySelectorAll('a[href^="#"]')].map(x=>x.getAttribute('href').slice(1)).filter(id=>id&&!document.getElementById(id)),badLabels:[...document.querySelectorAll('label[for]')].map(x=>x.htmlFor).filter(id=>!document.getElementById(id)),missingAlt:[...document.images].filter(x=>!x.hasAttribute('alt')).length});
 for(const width of report.widths){
  const height=width===829?690:width===390?844:width===320?640:width<768?900:1000;
  await cdp('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false});
  await cdp('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
  for(const route of routes){
   currentPage=width+'x'+height+' '+route;
   const navigation=await cdp('Page.navigate',{url:base+route});
   if(navigation.errorText)throw Error(navigation.errorText);
   let ready=false;
   for(let i=0;i<60;i++){try{ready=await evaluate("location.href==="+JSON.stringify(base+route)+" && document.readyState!=='loading'");if(ready)break}catch{}await wait(100)}
   if(!ready)throw Error('Page not ready: '+route);
   await evaluate("new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))");
   const label=width+'px '+route,m=await evaluate('('+metrics.toString()+')()');
   if(route==='/'&&[390,829,1440].includes(width)){
    await sceneAudit(width,height,label);
    report.lab.push({width,height,route,...await evaluate("({...window.__imperialLab,scope:'local browser diagnostics, not field Core Web Vitals; no INP claim'})")});
   }
   check(m.width===width,label+' viewport',m.width);
   check(m.scrollWidth<=width+1,label+' overflow',m.scrollWidth);
   check(new Set(m.ids).size===m.ids.length,label+' unique IDs');
   check(m.missingAnchors.length===0,label+' anchors',m.missingAnchors);
   check(m.badLabels.length===0,label+' labels',m.badLabels);
   check(m.missingAlt===0,label+' image alt attributes',m.missingAlt);
   // I01: inspect computed colors and actual navigation geometry, not stylesheet text.
   const inspect=({selector,backgroundSelector,containerSelector})=>{
    const rgb=x=>{const a=x.match(/[\d.]+/g)?.map(Number);return a&&a.length>=3?a.slice(0,3):null};
    const luminance=x=>x.map(v=>{const n=v/255;return n<=.04045?n/12.92:((n+.055)/1.055)**2.4}).reduce((sum,v,i)=>sum+v*[.2126,.7152,.0722][i],0);
    const visible=x=>x.getClientRects().length>0&&getComputedStyle(x).visibility!=='hidden'&&getComputedStyle(x).display!=='none';
    return [...document.querySelectorAll(selector)].filter(visible).map(x=>{
     let node=backgroundSelector?x.closest(backgroundSelector):x,b=null;
     while(node){const c=getComputedStyle(node).backgroundColor;if(c!=='transparent'&&!/rgba\([^)]*,\s*0\)$/.test(c)){b=rgb(c);break}node=node.parentElement}
     const color=rgb(getComputedStyle(x).color),ratio=color&&b?(Math.max(luminance(color),luminance(b))+.05)/(Math.min(luminance(color),luminance(b))+.05):null;
     const rect=x.getBoundingClientRect(),parent=containerSelector?x.closest(containerSelector)?.getBoundingClientRect():null;
     return {text:x.textContent.trim().slice(0,90),ratio,inside:rect.left>=-1&&rect.right<=innerWidth+1&&(!parent||(rect.left>=parent.left-1&&rect.right<=parent.right+1))};
    });
   };
   const audit=async(selector,backgroundSelector,containerSelector)=>evaluate('('+inspect.toString()+')('+JSON.stringify({selector,backgroundSelector,containerSelector})+')');
   if(route==='/'||route==='/pricing'||route==='/experience'){
    if(width<=960){
     const closed=await audit('.ren-header .ga-wordmark,.ren-header .ga-wordmark span,.ren-header-actions .ga-nav-cta,.im-mobile-menu>summary',null,'.ren-header');
     check(closed.length===4&&closed.every(x=>x.ratio>=4.5&&x.inside),label+' I01 header contrast and geometry',closed);
     await evaluate("document.querySelector('.im-mobile-menu>summary').click()");
     const links=await audit('.im-mobile-menu nav a',null,'.ren-header');
     check(links.length===6&&links.every(x=>x.ratio>=4.5&&x.inside),label+' I04 mobile menu open',links);
     await evaluate("document.querySelector('.im-mobile-menu>summary').click()");
     check(await evaluate("!document.querySelector('.im-mobile-menu').open"),label+' I04 mobile menu close');
    }else{
     const links=await audit('.ren-header .ga-wordmark,.ren-header .ga-wordmark span,.ren-navigation a,.ren-header-actions .ga-link,.ren-header-actions .ga-nav-cta',null,'.ren-header');
     check(links.length>=8&&links.every(x=>x.ratio>=4.5&&x.inside),label+' I01 header contrast and geometry',links);
    }
   }
   if(route==='/'){
    const hero=await evaluate(`(()=>{const h=document.querySelector('.magnum-arrival-scene');const c=[...h.querySelectorAll('.ga-actions>a,.ren-discover')].map(a=>{const b=a.getBoundingClientRect();return {href:a.getAttribute('href'),height:b.height,inside:b.left>=-1&&b.right<=innerWidth+1,bottom:b.bottom}});return {controls:c,headings:h.querySelectorAll('h1').length,decoration:h.querySelectorAll('.sovereign-hero-coordinate,.magnum-arrival-index').length,animation:getComputedStyle(h.querySelector('img')).animationName}})()`);
    check(hero.headings===1&&hero.decoration===0&&hero.controls.map(x=>x.href).join(',')==='/welcome,/experience,#magnum-product'&&hero.controls.every(x=>x.height>=44&&x.inside),label+' R02 arrival controls and hierarchy',hero);
    check(hero.animation==='none',label+' R02 reduced motion hero',hero.animation);
    if(height>=690)check(hero.controls.slice(0,2).every(x=>x.bottom<=height+1),label+' R02 primary actions above fold',hero.controls);
   }
   if(route==='/experience'){
    const hub=await evaluate(`(()=>{const cards=[...document.querySelectorAll('.ux-experience-card')].map(a=>{const b=a.getBoundingClientRect();return {href:a.getAttribute('href'),height:b.height,inside:b.left>=-1&&b.right<=innerWidth+1}});return {cards,headings:document.querySelectorAll('#experience h1').length,tour:document.querySelector('#living-hotel').getBoundingClientRect().top,navBottom:document.querySelector('.ux-experience-grid').getBoundingClientRect().bottom}})()`);
    check(hub.headings===1&&hub.cards.length===8&&new Set(hub.cards.map(x=>x.href)).size===8&&hub.cards.every(x=>x.height>=48&&x.inside)&&hub.tour>hub.navBottom,label+' R02 direct experience hub before guided tour',hub);
   }
   if(route===websiteFocus){
    const state=await evaluate(`(()=>{const f=document.querySelector('.ux-web-form'),b=f.querySelector('button'),d=new FormData(f);return {action:f.getAttribute('action'),theme:d.get('im-web-theme'),page:d.get('r2-web-page'),device:d.get('r2-web-device'),height:b.getBoundingClientRect().height,visible:[...f.querySelectorAll('.r2-web-page')].filter(x=>x.getClientRects().length).map(x=>x.className)}})()`);
    check(state.action==='/#l04'&&state.theme==='heritage'&&state.page==='gallery'&&state.device==='mobile'&&state.height>=48&&state.visible.length===1&&state.visible[0].includes('r2-web-gallery'),label+' R03 website expanded state and exit',state);
   }
   if(route===architectFocus){
    const state=await evaluate(`(()=>{const c=document.querySelector('.studio-canvas'),a=c.querySelector('.ux-studio-expand'),h=c.querySelector('.studio-hotel'),u=new URL(a.href);return {focused:document.body.classList.contains('ux-studio-focused'),panels:c.querySelectorAll('.studio-device').length,tools:document.querySelector('.studio-tools').getClientRects().length,inspector:document.querySelector('.im-studio-inspector').getClientRects().length,returnFocus:u.searchParams.get('focus'),title:u.searchParams.get('title'),device:u.searchParams.get('device'),palette:getComputedStyle(h).getPropertyValue('--mj-canvas-paper').trim(),height:a.getBoundingClientRect().height}})()`);
    check(state.focused&&state.panels===2&&!state.tools&&!state.inspector&&!state.returnFocus&&state.title==='Sample'&&state.device==='mobile'&&state.palette==='#f3dfc8'&&state.height>=48,label+' R03 expanded Architect comparison and same draft exit',state);
   }
   if(route===brandFocus){
    const state=await evaluate(`(()=>{const a=document.querySelector('.ux-studio-expand'),b=document.querySelector('.sv-brand-object'),u=new URL(a.href);return {focused:document.body.classList.contains('ux-brand-focused'),cards:document.querySelectorAll('.sv-brand-object').length,selected:document.querySelector('.ux-brand-specimen-nav [aria-current]').textContent,back:u.searchParams.get('collection'),hash:u.hash,download:b.querySelector('[download]').getAttribute('href')}})()`);
    check(state.focused&&state.cards===1&&state.selected==='Room plaque'&&state.back==='alpine'&&state.hash==='#brand-room-sign'&&state.download==='/brand-assets/alpine/room-sign.svg',label+' R03 brand specimen and same collection exit',state);
   }
   if(welcomeRoutes.includes(route)){
    const step=welcomeRoutes.indexOf(route);
    const journey=await evaluate(`(()=>{const p=document.querySelector('.ux-wizard'),current=p.querySelectorAll('[aria-current="step"]'),actions=[...p.querySelectorAll('.welcome-options>a,.welcome-collections>a,.ux-review-actions>a,.welcome-bottom>a')];return {steps:p.querySelectorAll('.welcome-progress li').length,current:current.length,completed:p.querySelectorAll('[data-complete]').length,options:p.querySelectorAll('.welcome-options>a,.welcome-collections>a').length,controls:actions.map(a=>{const b=a.getBoundingClientRect();return {height:b.height,inside:b.left>=-1&&b.right<=innerWidth+1}}),firstTwo:[...p.querySelectorAll('.welcome-options>a')].slice(0,2).map(a=>a.getBoundingClientRect().bottom),primary:p.querySelector('.ux-review-actions>.ga-button:not(.ga-secondary)')?.getAttribute('href')??null,accountLinks:p.querySelectorAll('a[href^="/account/"]').length}})()`);
    check(journey.steps===6&&journey.current===1&&journey.completed===step,label+' R01 six-step semantics',journey);
    check(journey.controls.every(x=>x.height>=44&&x.inside),label+' R01 controls in viewport width with 44px targets',journey.controls);
    if(step<4)check(journey.options===(step===0?3:4)&&journey.firstTwo.length===2&&journey.firstTwo.every(y=>y<=height+1),label+' R01 first two choices visible',journey.firstTwo);
    if(step===4)check(journey.options===12,label+' R01 all design concepts',journey.options);
    if(step===5)check(journey.primary==='/composer-demo?collection=signature'&&journey.accountLinks===0,label+' R01 review primary and preview capability boundary',journey);
   }
   if(route.startsWith('/growth-demo')){
    const links=await audit('.growth-nav a',null,'.growth-nav');
    check(links.length===5&&links.every(x=>x.inside&&x.ratio>=4.5),label+' I01 all growth views visible',links);
   }
   if(route==='/staff-demo'||route==='/guest-demo'){
    const navSelector=route==='/staff-demo'?'.team-nav a':'.stay-nav a';
    const navContainer=route==='/staff-demo'?'.team-nav':'.stay-nav';
    const navLinks=await audit(navSelector,null,navContainer);
    check(navLinks.length===5&&navLinks.every(x=>x.inside),label+' I03 all role or guest actions visible',navLinks);
   }
   if(route==='/pricing'){
    const scope=await evaluate("(()=>{const rows=[...document.querySelectorAll('.im-offer-capabilities details')];rows.forEach(x=>x.open=true);return rows.map(x=>({count:x.querySelectorAll('dl>div').length,width:x.clientWidth,scroll:x.scrollWidth}))})()");
    check(scope.length===5&&scope.every(x=>x.count===4&&x.scroll<=x.width+2),label+' M12 full scope comparison',scope);
    const cards=await evaluate("([...document.querySelectorAll('.magnum-price-grid article[id]')].map(x=>x.id))");
    check(cards.join(',')==='offer-starter,offer-essential,offer-professional,offer-signature',label+' M12 four plan anchors',cards);
   }
   if(route==='/composer-demo'&&width<1200){
    const selectors={brief:'.studio-tools',preview:'.studio-canvas',design:'.im-studio-inspector'};
    for(const id of ['brief','design','preview']){
     await evaluate('document.querySelector('+JSON.stringify('label[for="im-full-'+id+'"]')+').click()');
     const visible=await evaluate('('+((sel)=>Object.entries(sel).filter(([k,v])=>document.querySelector(v)?.getClientRects().length).map(([k])=>k)).toString()+')('+JSON.stringify(selectors)+')');
     check(visible.length===1&&visible[0]===id,label+' I06 full studio mode '+id,visible);
    }
   }
   if(route==='/'){
    check(Array.from({length:20},(_,i)=>'l'+String(i+1).padStart(2,'0')).every(id=>m.ids.includes(id)),label+' 20 scenes');
    // Real keyboard input: native radio navigation, not only programmatic label.click().
    await evaluate("document.getElementById('r2-core-architect').focus()");
    await cdp('Input.dispatchKeyEvent',{type:'keyDown',key:'ArrowRight',code:'ArrowRight',windowsVirtualKeyCode:39});
    await cdp('Input.dispatchKeyEvent',{type:'keyUp',key:'ArrowRight',code:'ArrowRight',windowsVirtualKeyCode:39});
    check(await evaluate("document.getElementById('r2-core-reserve').checked"),label+' I15 keyboard core navigation');
    const controls=await evaluate('(groups=>groups.map(name=>{const items=[...document.querySelectorAll(\'input[type="radio"]\')].filter(x=>x.name===name);return {name,count:items.length,results:items.map(input=>{const label=document.querySelector(\'label[for="\'+input.id+\'"]\');if(!label)return false;label.click();return input.checked})}}))('+JSON.stringify(groups)+')');
    for(const g of controls)check(g.count>1&&g.results.every(Boolean),label+' radio '+g.name,g.count);
    for(const id of ['assigned','privacy']){
     await evaluate('document.querySelector('+JSON.stringify('label[for="r2-ops-'+id+'"]')+').click()');
     const policy=await audit('.sv-room-policy strong,.sv-room-policy p','.sv-room-policy',null);
     check(policy.length===2&&policy.every(x=>x.ratio>=4.5),label+' I01 room policy '+id,policy);
    }
    const growthTabs=await audit('.sovereign-growth .r2-choice-tabs label',null,'.r2-choice-tabs');
    check(growthTabs.length===5&&growthTabs.every(x=>x.inside&&x.ratio>=4.5),label+' I01 landing growth navigation',growthTabs);
    // I04: one selected product on narrow screens; every product remains reachable.
    if(width<700){
     for(const [id,cls] of [['website','sovereign-laptop'],['guest','sovereign-phone'],['architect','sovereign-architect']]){
      await evaluate('document.querySelector('+JSON.stringify('label[for="im-product-'+id+'"]')+').click()');
      const visible=await evaluate("[...document.querySelectorAll('.im-product-showcase .r2-stage-devices>.r2-device')].filter(x=>x.getClientRects().length).map(x=>x.className)");
      check(visible.length===1&&visible[0].includes(cls),label+' I04 product '+id,visible);
     }
     await evaluate("document.querySelector('label[for=im-product-website]').click()");
    }
    // MAJESTY M02: product handoff follows the native mobile selector.
    if(width<700){
     for(const [id,route] of [['website','/demo/ivory-house'],['guest','/guest-demo'],['architect','/composer-demo']]){
      await evaluate('document.querySelector('+JSON.stringify('label[for="im-product-'+id+'"]')+').click()');
      const links=await evaluate("([...document.querySelectorAll('.mj-arrival-handoffs a')].filter(x=>x.getClientRects().length).map(x=>({href:x.getAttribute('href'),height:x.getBoundingClientRect().height})))");
      check(links.length===1&&links[0].href===route&&links[0].height>=48,label+' MAJESTY M02 arrival handoff '+id,links);
     }
     await evaluate("document.querySelector('label[for=im-product-website]').click()");
    }
    // I06: the mobile mode changes presentation, not the direction choice.
    if(width<700){
     await evaluate("document.querySelector('label[for=r2-direction-heritage]').click()");
     for(const id of ['brief','design','preview']){
      await evaluate('document.querySelector('+JSON.stringify('label[for="im-architect-'+id+'"]')+').click()');
      const visible=await evaluate("(()=>{const v=s=>[...document.querySelectorAll(s)].some(x=>x.getClientRects().length);return {brief:v('.im-architect .r2-dialog'),preview:v('.im-architect .im-design-canvas'),design:v('.im-architect .sovereign-design-board'),direction:document.querySelector('input[name=li-architect]:checked').id}})()");
      check(visible[id]&&['brief','design','preview'].filter(x=>x!==id).every(x=>!visible[x])&&visible.direction==='r2-direction-heritage',label+' I06 landing mode '+id,visible);
     }
    }
    // I07: all world choices show their matching panel; theme/device/page are independent.
    const worlds=await evaluate("([...document.querySelectorAll('input[name=im-world]')].map(x=>x.id))");
    check(worlds.length===12,label+' I07 twelve collection controls');
    for(const id of worlds){
     await evaluate('document.querySelector('+JSON.stringify('label[for="'+id+'"]')+').click()');
     const visible=await evaluate("([...document.querySelectorAll('.im-world-library .magnum-world')].filter(x=>x.getClientRects().length).map(x=>x.id))");
     check(visible.length===1&&visible[0]===id.replace('im-world-','world-'),label+' I07 '+id,visible);
     const recipe=await evaluate("(()=>{const p=[...document.querySelectorAll('.im-world-library .magnum-world')].find(x=>x.getClientRects().length);return {family:p.dataset.mjWorldComposition,paper:getComputedStyle(p).getPropertyValue('--mj-world-paper').trim(),cover:getComputedStyle(p).getPropertyValue('--mj-world-cover').trim()}})()");
     check(['editorial','reverse','gallery','panorama'].includes(recipe.family)&&/^#[0-9a-f]{6}$/i.test(recipe.paper)&&!!recipe.cover,label+' M06.2 composition '+id,recipe);
    }
    for(const theme of ['signature','heritage','metropolitan']){
     await evaluate('document.querySelector('+JSON.stringify('label[for="im-web-'+theme+'"]')+').click()');
     for(const page of ['home','rooms','restaurant','experiences','gallery','reservations']){
      await evaluate('document.querySelector('+JSON.stringify('label[for="r2-web-'+page+'"]')+').click()');
      const selected=await evaluate("(()=>{const p=[...document.querySelectorAll('.im-web-property')].filter(x=>x.getClientRects().length);return {properties:p.map(x=>x.className),pages:p.flatMap(x=>[...x.querySelectorAll('.r2-web-page')].filter(y=>y.getClientRects().length).map(y=>y.className))}})()");
      if(!selected.properties.length){
       selected.diagnostic=await evaluate(`(()=>{
        const theme=document.getElementById('im-web-${theme}'),panel=document.querySelector('.im-web-property-${theme}');
        const hidden=[];
        for(let el=panel;el;el=el.parentElement)if(getComputedStyle(el).display==='none')hidden.push(el.className);
        return {checked:theme.checked,match:panel.matches('.sovereign #im-web-${theme}:checked~.r2-web-viewport .im-web-property-${theme}'),
         active:document.activeElement.id,hidden};
       })()`);
      }
      check(selected.properties.length===1&&selected.properties[0].includes('im-web-property-'+theme)&&selected.pages.length===1&&selected.pages[0].includes('r2-web-'+page),label+' I07 '+theme+' '+page,selected);
     }
    }
    for(const [mode,limit] of Object.entries({auto:width,desktop:1120,tablet:768,fold:720,cover:344,mobile:390})){
     const frame=await evaluate(`(()=>{
      document.querySelector('label[for=r2-web-${mode}]').click();
      const f=document.querySelector('.ux-web-form'),d=new FormData(f),el=f.querySelector('.r2-web-browser');
      return {device:d.get('r2-web-device'),width:el.getBoundingClientRect().width,overflow:el.scrollWidth-el.clientWidth,
       theme:d.get('im-web-theme'),page:d.get('r2-web-page'),visible:[...el.querySelectorAll('.r2-web-page')].filter(x=>x.getClientRects().length).length};
     })()`);
     check(frame.device===mode&&frame.width>0&&frame.width<=limit+1&&frame.overflow<=1&&frame.visible===1&&frame.theme==='metropolitan'&&frame.page==='reservations',label+' R09 web frame '+mode,frame);
    }
    check(await evaluate("document.getElementById('im-web-metropolitan').checked&&document.getElementById('r2-web-reservations').checked"),label+' I07 device preserves theme and page');
    const handoff=await evaluate("(()=>{const p=[...document.querySelectorAll('.im-web-property')].find(x=>x.getClientRects().length);return {href:p.querySelector('.im-web-site-end .ga-button').getAttribute('href'),height:p.querySelector('.im-web-site-end .ga-button').getBoundingClientRect().height,palette:getComputedStyle(p).getPropertyValue('--mj-web-paper').trim()}})()");
    check(handoff.href==='/demo/metro-residence'&&handoff.height>=48&&handoff.palette==='#e8ebeb',label+' MAJESTY M06 selected website handoff and palette',handoff);

    const formState=await evaluate(`(()=>{const f=document.querySelector('.ux-web-form'),d=new FormData(f);return {action:f.getAttribute('action'),studio:d.get('studio'),theme:d.get('im-web-theme'),page:d.get('r2-web-page'),device:d.get('r2-web-device')}})()`);
    check(formState.action==='/experience#website-preview'&&formState.studio==='website'&&formState.theme==='metropolitan'&&formState.page==='reservations'&&formState.device==='mobile',label+' R03 selected native GET handoff',formState);
    // I09: stage and perspective are independent, with exactly one visible role on narrow screens.
    if(width<700){
     await evaluate("document.querySelector('label[for=r2-service-progress]').click()");
     for(const id of ['guest','team']){
      await evaluate('document.querySelector('+JSON.stringify('label[for="im-synapse-perspective-'+id+'"]')+').click()');
      const roles=await evaluate("(()=>{const v=s=>[...document.querySelectorAll(s)].filter(x=>x.getClientRects().length).length;return {guest:v('.im-synapse .r2-service-guest'),team:v('.im-synapse .r2-service-staff'),stage:document.querySelector('input[name=r2-service]:checked').id}})()");
      check(roles[id]===1&&roles[id==='guest'?'team':'guest']===0&&roles.stage==='r2-service-progress',label+' I09 perspective '+id,roles);
     }
    }
    // I10: each identity must expose exactly its own visible panel and asset handoffs.
    const brandChoices=await evaluate("([...document.querySelectorAll('input[name=r2-brand]')].map(x=>x.id))");
    check(brandChoices.length===12,label+' I10 twelve identities');
    for(const id of brandChoices){
     await evaluate('document.querySelector('+JSON.stringify('label[for="'+id+'"]')+').click()');
     const panels=await evaluate("([...document.querySelectorAll('.im-brand-library .r2-choice-panel')].filter(x=>x.getClientRects().length).map(x=>x.className))");
     check(panels.length===1&&panels[0].split(' ').includes(id),label+' I10 '+id,panels);
    }
    // I13: evidence inspection is independent of the selected Growth module.
    if(width<700){
     for(const [tab,id,surface,inspector] of [['search','aurora','.sv-search-browser','.sv-search-inspector'],['ai','horizon','.sv-research-window','.sv-observation-panel']]){
      await evaluate('document.querySelector('+JSON.stringify('label[for="r2-growth-'+tab+'"]')+').click()');
      await evaluate('document.querySelector('+JSON.stringify('label[for="im-'+id+'-inspection"]')+').click()');
      const visible=await evaluate('('+((a,b)=>({surface:!!document.querySelector(a)?.getClientRects().length,inspection:!!document.querySelector(b)?.getClientRects().length})).toString()+')('+JSON.stringify(surface)+','+JSON.stringify(inspector)+')');
      check(!visible.surface&&visible.inspection,label+' I13 mobile '+id+' inspector',visible);
     }
     await evaluate("document.querySelector('label[for=r2-growth-overview]').click()");
    }
    // MAJESTY M03: native directory opens, every link resolves, and chapter entry points return.
    const chapters=await evaluate("([...document.querySelectorAll('.mj-chapter-acts a')].map(a=>({href:a.getAttribute('href'),height:a.getBoundingClientRect().height})))");
    check(chapters.map(x=>x.href).join(',')==='#l03,#l08,#l15,#l17'&&chapters.every(x=>x.height>=48),label+' MAJESTY M03 four chapter entry points',chapters);
    await evaluate("document.querySelector('.mj-chapter-index summary').click()");
    const directory=await evaluate("([...document.querySelectorAll('.mj-chapter-list a')].map(a=>({href:a.getAttribute('href'),valid:!!document.querySelector(a.getAttribute('href')),height:a.getBoundingClientRect().height})))");
    check(directory.length===20&&directory.every((x,i)=>x.href==='#l'+String(i+1).padStart(2,'0')&&x.valid&&x.height>=48),label+' MAJESTY M03 complete directory',directory);
    await evaluate("document.querySelector('.mj-chapter-index summary').click()");
    check(await evaluate("!document.querySelector('.mj-chapter-index').open&&document.querySelectorAll('.mj-act-entry a[href=\"#mj-chapter-directory\"]').length===3"),label+' MAJESTY M03 chapter returns');
    // MAJESTY M02.2: independent journey and comparison choices.
    for(const [id,route] of [['create','/composer-demo'],['operate','/guest-demo'],['grow','/growth-demo']]){
     await evaluate('document.querySelector('+JSON.stringify('label[for="mj-transform-'+id+'"]')+').click()');
     const state=await evaluate("({panels:[...document.querySelectorAll('.mj-transform-panel')].filter(x=>x.getClientRects().length).map(x=>({route:x.querySelector('.ga-button').getAttribute('href'),steps:x.querySelectorAll('li').length})),before:document.getElementById('magnum-compare-before').checked})");
     check(state.panels.length===1&&state.panels[0].route===route&&state.panels[0].steps===3,label+' MAJESTY M02.2 journey '+id,state);
    }
    await evaluate("document.querySelector('label[for=mj-transform-create]').click()");
    // MAJESTY M01: measure the 19 numbered mastheads, excluding the separate hero.
    const mastheads=await evaluate("([...document.querySelectorAll('.sovereign-scene-heading')].map(h=>{const a=h.querySelector('.sovereign-scene-index'),b=h.querySelector('.ga-kicker'),t=h.querySelector('h2'),r=h.getBoundingClientRect(),ar=a.getBoundingClientRect(),br=b.getBoundingClientRect(),tr=t.getBoundingClientRect();return {label:b.textContent,inside:ar.left>=r.left-1&&br.right<=r.right+1&&tr.right<=r.right+1,above:Math.max(ar.bottom,br.bottom)<=tr.top+1,overlap:ar.right>br.left+1,fontA:parseFloat(getComputedStyle(a).fontSize),fontB:parseFloat(getComputedStyle(b).fontSize),title:parseFloat(getComputedStyle(t).fontSize)}}))");
    check(mastheads.length===19&&mastheads.every(x=>x.inside&&x.above&&!x.overlap&&x.fontA>=12&&x.fontB>=12&&x.title>=30),label+' MAJESTY M01 editorial mastheads',mastheads);
    // Final Polish: compact engine directory must remain readable and non-overlapping.
    if(width<=1100){
     const compact=await evaluate("(()=>{const map=document.querySelector('.sv-core-map'),r=map.getBoundingClientRect(),nodes=[...map.querySelectorAll('.r2-core-node')],rects=nodes.map(n=>n.getBoundingClientRect());return {grid:getComputedStyle(map).display==='grid',nodes:nodes.map((n,i)=>({width:rects[i].width,height:rects[i].height,inside:rects[i].left>=r.left-1&&rects[i].right<=r.right+1,title:parseFloat(getComputedStyle(n.querySelector('strong')).fontSize),group:parseFloat(getComputedStyle(n.querySelector('small')).fontSize)})),overlap:rects.some((a,i)=>rects.slice(i+1).some(b=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top))}})()");
     check(compact.grid&&compact.nodes.length===6&&!compact.overlap&&compact.nodes.every(n=>n.inside&&n.height>=48&&n.title>=16&&n.group>=12),label+' Polish compact core directory',compact);
    }
    // I14: every engine has one visible boundary panel and every commercial row expands.
    for(const id of ['architect','reserve','synapse','command','aurora','horizon']){
     await evaluate('document.querySelector('+JSON.stringify('label[for="r2-core-'+id+'"]')+').click()');
     const core=await evaluate("([...document.querySelectorAll('.sovereign-core .r2-choice-panel')].filter(x=>x.getClientRects().length).map(x=>({name:x.className,boundary:!!x.querySelector('.im-core-boundary')})))");
     check(core.length===1&&core[0].name.includes('r2-core-'+id)&&core[0].boundary,label+' I14 core '+id,core);
    }
    const offer=await evaluate("(()=>{const s=document.querySelector('#l19');return {primary:s.querySelectorAll('.r2-member-card').length,alts:s.querySelectorAll('.mj-membership-alternatives li a').length,comparison:!!s.querySelector('.mj-alternatives-heading a[href=\"/pricing\"]'),duplicate:!!s.querySelector('.magnum-price-grid,.magnum-offer-compare,.im-offer-capabilities'),overflow:s.scrollWidth>s.clientWidth+2}})()");
    check(offer.primary===1&&offer.alts===3&&offer.comparison&&!offer.duplicate&&!offer.overflow,label+' M12 focused membership',offer);
    // M13: the first scenario input and results must begin together on a two-column layout.
    const economics=await evaluate("(()=>{const grid=document.querySelector('#l16 .magnum-roi'),form=grid.querySelector('.roi-form'),result=grid.querySelector('.roi-result'),a=form.getBoundingClientRect(),b=result.getBoundingClientRect(),g=grid.getBoundingClientRect();return {formTop:a.top,resultTop:b.top,gridTop:g.top,formBottom:a.bottom,resultBottom:b.bottom,sideBySide:b.left>=a.right-1,columns:getComputedStyle(grid).gridTemplateColumns.trim().split(/\\s+/).length}})()");
    check(Math.abs(economics.formTop-economics.gridTop)<=2&&(economics.columns>1?economics.sideBySide&&Math.abs(economics.formTop-economics.resultTop)<=2:economics.resultTop>=economics.formBottom-1),label+' M13 economics input/result alignment',economics);
    const fieldGeometry=await evaluate("(()=>{const f=document.querySelector('#l16 .roi-form'),b=f.getBoundingClientRect();return [...f.children].map(x=>({class:x.className,width:x.getBoundingClientRect().width,formWidth:b.width,top:x.getBoundingClientRect().top,bottom:x.getBoundingClientRect().bottom}))})()");
    check(fieldGeometry.length===5&&fieldGeometry.every((x,i)=>Math.abs(x.width-x.formWidth)<=2&&(i===0||x.top>=fieldGeometry[i-1].bottom-1)),label+' M13 full-width sequential scenario controls',fieldGeometry);
    // I03: verify reflow of visible paired regions and preserve selected native radio state on resize.
    const pairs=['.sovereign-studio .r2-studio-grid','.sovereign-guest-stage','.r2-choice-panel:not([hidden]) .sv-synapse-pair','.sovereign-operations .r2-ops-pair','.sovereign-core .r2-core-choice'];
    const inspectPairs=selectors=>selectors.map(selector=>{
     const el=[...document.querySelectorAll(selector)].find(x=>x.getClientRects().length);
     if(!el)return {selector,columns:0};
     const style=getComputedStyle(el);
     // Chromium may serialize fieldset tracks as "minmax(0px, 1fr)".
     // Count top-level tracks and verify the actual map/detail geometry too.
     const tracks=style.gridTemplateColumns.trim().split(/\s+(?![^()]*\))/);
     const map=el.querySelector(':scope > .r2-core-map'),detail=el.querySelector(':scope > .r2-core-detail');
     const a=map?.getBoundingClientRect(),b=detail?.getBoundingClientRect();
     const stacked=a&&b?b.top>=a.bottom-1:null;
     return {selector,columns:tracks.length,stacked,width:el.getBoundingClientRect().width,scroll:el.scrollWidth};
    });
    const pairMetrics=await evaluate('('+inspectPairs.toString()+')('+JSON.stringify(pairs)+')');
    if(width>=700&&width<=1100)check(pairMetrics.every(x=>x.columns>=2&&x.stacked!==true&&x.scroll<=x.width+2),label+' I03 paired layouts',pairMetrics);
    if(width<700)check(pairMetrics.every(x=>x.columns===1&&x.stacked!==false&&x.scroll<=x.width+2),label+' I03 narrow layouts',pairMetrics);
    if(width===390){
     const selection=()=>[...document.querySelectorAll('input[type="radio"]:checked')].map(x=>x.id).sort();
     const before=await evaluate('('+selection.toString()+')()');
     for(const resizedWidth of [829,390]){
      await cdp('Emulation.setDeviceMetricsOverride',{width:resizedWidth,height,deviceScaleFactor:1,mobile:false});
      const after=await evaluate('('+selection.toString()+')()');
      check(JSON.stringify(before)===JSON.stringify(after),label+' I03 preserve state at '+resizedWidth+'px',after);
     }
    }
    await evaluate('window.scrollTo(0,0)');
    if(width===390||width===1440){
     const snap=await cdp('Page.captureScreenshot',{format:'png'});
     await writeFile(join(output,'landing-'+width+'.png'),Buffer.from(snap.data,'base64'));
     const broken=await evaluate('([...document.images].filter(x=>x.complete&&!x.naturalWidth).map(x=>x.currentSrc||x.src))');
     report.images.push({width,broken});
    }
   }
  }
 }
 report.status=report.failures.length||report.errors.length?'failed':'passed';
}catch(error){
 report.status='incomplete';report.fatal=String(error?.message||error);check(false,'M13 browser acceptance incomplete',report.fatal);
}finally{
 check(report.errors.length===0,'I15 browser runtime exceptions',report.errors);
 if(ws)ws.close();if(child&&child.exitCode===null)child.kill();
 if(server.listening)await new Promise(r=>server.close(r));
 await rm(profile,{recursive:true,force:true}).catch(()=>{});
 await mkdir(output,{recursive:true});await writeFile(join(output,'report.json'),JSON.stringify(report,null,2));
}
console.log(JSON.stringify({status:report.status,fatal:report.fatal,checks:report.checks.length,failures:report.failures,images:report.images,sceneCaptures:report.scenes.reduce((n,s)=>n+s.captures.length,0),lab:report.lab},null,2));
if(report.status!=='passed'||report.failures.length)process.exitCode=1;

