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
const report={widths:[320,360,390,430,600,768,829,1024,1440,1920],checks:[],failures:[],images:[]};
function check(ok,label,detail){report.checks.push({ok:Boolean(ok),label,detail});if(!ok)report.failures.push({label,detail})}
try{
 await mkdir(output,{recursive:true});
 await new Promise((r,j)=>{server.once('error',j);server.listen(0,'127.0.0.1',r)});
 const base='http://127.0.0.1:'+server.address().port;
 child=spawn(chrome,['--headless','--disable-gpu','--no-first-run','--no-default-browser-check','--remote-debugging-address=127.0.0.1','--remote-debugging-port=0','--user-data-dir='+profile,...(process.getuid?.()===0?['--no-sandbox']:[]),'about:blank'],{stdio:'ignore'});
 let launchError;child.once('error',e=>{launchError=e});
 let port;
 for(let i=0;i<100&&!port;i++){if(launchError)throw launchError;if(child.exitCode!==null)throw Error('Chromium exited before debugging was available');try{port=(await readFile(join(profile,'DevToolsActivePort'),'utf8')).split('\n')[0]}catch{await wait(100)}}
 if(!port)throw Error('Chromium DevTools did not become available');
 const pages=await (await fetch('http://127.0.0.1:'+port+'/json/list')).json();
 const target=pages.find(x=>x.type==='page');
 if(!target?.webSocketDebuggerUrl)throw Error('No Chromium page target');
 ws=new WebSocket(target.webSocketDebuggerUrl);
 await new Promise((r,j)=>{ws.addEventListener('open',r,{once:true});ws.addEventListener('error',j,{once:true})});
 let next=0;const pending=new Map();
 ws.addEventListener('message',event=>{const msg=JSON.parse(event.data);const p=pending.get(msg.id);if(p){pending.delete(msg.id);clearTimeout(p.timer);msg.error?p.reject(Error(msg.error.message)):p.resolve(msg.result)}});
 const cdp=(method,params={})=>new Promise((resolve,reject)=>{const id=++next,timer=setTimeout(()=>{pending.delete(id);reject(Error('CDP timeout '+method))},30000);pending.set(id,{resolve,reject,timer});ws.send(JSON.stringify({id,method,params}))});
 const evaluate=async expression=>{const r=await cdp('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error('Browser evaluation failed: '+JSON.stringify(r.exceptionDetails));return r.result.value};
 await cdp('Page.enable');await cdp('Runtime.enable');
 const routes=['/','/pricing','/experience','/welcome','/booking-demo','/guest-demo','/workspace-demo','/staff-demo','/growth-demo?view=discovery','/brand-demo','/composer-demo','/demo/ivory-house'];
 const groups=['magnum-transformation','li-architect','r2-web-page','r2-web-device','r2-guest','r2-service','r2-brand','r2-command','r2-ops','r2-growth','r2-core'];
 const metrics=()=>({width:innerWidth,scrollWidth:document.documentElement.scrollWidth,ids:[...document.querySelectorAll('[id]')].map(x=>x.id),missingAnchors:[...document.querySelectorAll('a[href^="#"]')].map(x=>x.getAttribute('href').slice(1)).filter(id=>id&&!document.getElementById(id)),badLabels:[...document.querySelectorAll('label[for]')].map(x=>x.htmlFor).filter(id=>!document.getElementById(id)),missingAlt:[...document.images].filter(x=>!x.hasAttribute('alt')).length});
 for(const width of report.widths){
  const height=width<768?900:1000;
  await cdp('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false});
  await cdp('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
  for(const route of routes){
   const navigation=await cdp('Page.navigate',{url:base+route});
   if(navigation.errorText)throw Error(navigation.errorText);
   let ready=false;
   for(let i=0;i<60;i++){try{ready=await evaluate("location.href==="+JSON.stringify(base+route)+" && document.readyState==='complete'");if(ready)break}catch{}await wait(100)}
   if(!ready)throw Error('Page not ready: '+route);
   const label=width+'px '+route,m=await evaluate('('+metrics.toString()+')()');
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
   if(route==='/composer-demo'&&width<700){
    const selectors={brief:'.studio-tools',preview:'.studio-canvas',design:'.im-studio-inspector'};
    for(const id of ['brief','design','preview']){
     await evaluate('document.querySelector('+JSON.stringify('label[for="im-full-'+id+'"]')+').click()');
     const visible=await evaluate('('+((sel)=>Object.entries(sel).filter(([k,v])=>document.querySelector(v)?.getClientRects().length).map(([k])=>k)).toString()+')('+JSON.stringify(selectors)+')');
     check(visible.length===1&&visible[0]===id,label+' I06 full studio mode '+id,visible);
    }
   }
   if(route==='/'){
    check(Array.from({length:20},(_,i)=>'l'+String(i+1).padStart(2,'0')).every(id=>m.ids.includes(id)),label+' 20 scenes');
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
    }
    for(const theme of ['signature','heritage','metropolitan']){
     await evaluate('document.querySelector('+JSON.stringify('label[for="im-web-'+theme+'"]')+').click()');
     for(const page of ['home','rooms','restaurant','experiences','gallery','reservations']){
      await evaluate('document.querySelector('+JSON.stringify('label[for="r2-web-'+page+'"]')+').click()');
      const selected=await evaluate("(()=>{const p=[...document.querySelectorAll('.im-web-property')].filter(x=>x.getClientRects().length);return {properties:p.map(x=>x.className),pages:p.flatMap(x=>[...x.querySelectorAll('.r2-web-page')].filter(y=>y.getClientRects().length).map(y=>y.className))}})()");
      check(selected.properties.length===1&&selected.properties[0].includes('im-web-property-'+theme)&&selected.pages.length===1&&selected.pages[0].includes('r2-web-'+page),label+' I07 '+theme+' '+page,selected);
     }
    }
    await evaluate("document.querySelector('label[for=r2-web-mobile]').click()");
    check(await evaluate("document.getElementById('im-web-metropolitan').checked&&document.getElementById('r2-web-reservations').checked"),label+' I07 device preserves theme and page');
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
    // I14: every engine has one visible boundary panel and every commercial row expands.
    for(const id of ['architect','reserve','synapse','command','aurora','horizon']){
     await evaluate('document.querySelector('+JSON.stringify('label[for="r2-core-'+id+'"]')+').click()');
     const core=await evaluate("([...document.querySelectorAll('.sovereign-core .r2-choice-panel')].filter(x=>x.getClientRects().length).map(x=>({name:x.className,boundary:!!x.querySelector('.im-core-boundary')})))");
     check(core.length===1&&core[0].name.includes('r2-core-'+id)&&core[0].boundary,label+' I14 core '+id,core);
    }
    const scope=await evaluate("(()=>{const rows=[...document.querySelectorAll('.im-offer-capabilities details')];rows.forEach(x=>x.open=true);return rows.map(x=>({count:x.querySelectorAll('dl>div').length,width:x.clientWidth,scroll:x.scrollWidth}))})()");
    check(scope.length===5&&scope.every(x=>x.count===4&&x.scroll<=x.width+2),label+' I14 scope comparison',scope);
    // I03: verify reflow of visible paired regions and preserve selected native radio state on resize.
    const pairs=['.sovereign-studio .r2-studio-grid','.sovereign-guest-stage','.r2-choice-panel:not([hidden]) .sv-synapse-pair','.sovereign-operations .r2-ops-pair','.sovereign-core .r2-core-choice'];
    const inspectPairs=selectors=>selectors.map(selector=>{
     const el=[...document.querySelectorAll(selector)].find(x=>x.getClientRects().length);
     if(!el)return {selector,columns:0};
     const style=getComputedStyle(el);
     return {selector,columns:style.gridTemplateColumns.trim().split(/\s+/).length,width:el.getBoundingClientRect().width,scroll:el.scrollWidth};
    });
    const pairMetrics=await evaluate('('+inspectPairs.toString()+')('+JSON.stringify(pairs)+')');
    if(width>=700&&width<=1100)check(pairMetrics.every(x=>x.columns>=2&&x.scroll<=x.width+2),label+' I03 paired layouts',pairMetrics);
    if(width<700)check(pairMetrics.every(x=>x.columns===1&&x.scroll<=x.width+2),label+' I03 narrow layouts',pairMetrics);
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
}finally{
 if(ws)ws.close();if(child&&child.exitCode===null)child.kill();
 if(server.listening)await new Promise(r=>server.close(r));
 await rm(profile,{recursive:true,force:true}).catch(()=>{});
 await mkdir(output,{recursive:true});await writeFile(join(output,'report.json'),JSON.stringify(report,null,2));
}
console.log(JSON.stringify({checks:report.checks.length,failures:report.failures,images:report.images},null,2));
if(report.failures.length)process.exitCode=1;
