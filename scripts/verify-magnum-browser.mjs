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
const report={widths:[360,390,430,600,768,1024,1440],checks:[],failures:[],images:[]};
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
 const routes=['/','/pricing','/experience','/welcome','/booking-demo','/guest-demo','/workspace-demo','/staff-demo','/growth-demo?view=discovery','/brand-demo','/demo/ivory-house'];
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
   if(route==='/'){
    check(Array.from({length:20},(_,i)=>'l'+String(i+1).padStart(2,'0')).every(id=>m.ids.includes(id)),label+' 20 scenes');
    const controls=await evaluate('(groups=>groups.map(name=>{const items=[...document.querySelectorAll(\'input[type="radio"]\')].filter(x=>x.name===name);return {name,count:items.length,results:items.map(input=>{const label=document.querySelector(\'label[for="\'+input.id+\'"]\');if(!label)return false;label.click();return input.checked})}}))('+JSON.stringify(groups)+')');
    for(const g of controls)check(g.count>1&&g.results.every(Boolean),label+' radio '+g.name,g.count);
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
