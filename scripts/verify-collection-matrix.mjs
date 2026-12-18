// Playwright is supplied by the QA environment, never loaded by the application.
import assert from 'node:assert/strict';
const {chromium,webkit,firefox,devices}=await import(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const base='http://127.0.0.1:'+Number(process.argv[2]||3000)+'/private-collection/preview';
const views=[[344,800],[720,900],[390,844],[768,1024],[1280,800],[1440,900]];
const engines=[webkit,chromium,firefox].filter(engine=>!process.env.PC_ENGINE||engine.name()===process.env.PC_ENGINE);
assert.ok(engines.length,"Unknown PC_ENGINE");
for(const engine of engines){
 const browser=await engine.launch({executablePath:engine===chromium?process.env.CHROMIUM_PATH:engine.executablePath()});
 try{
  for(const lang of ['en','ru'])for(const [width,height] of views){
   const mobile=width<768&&engine!==firefox;
   const emulation=mobile?devices[engine===chromium?'Pixel 7':'iPhone 13']:{};
   const p=await browser.newPage({...emulation,deviceScaleFactor:1,viewport:{width,height},screen:{width,height},reducedMotion:'reduce'});
   p.setDefaultTimeout(8000);
   const errors=[];
   p.on('pageerror',err=>errors.push(err.message));
   p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())});
   await p.goto(base+'?lang='+lang);
   await p.evaluate(()=>document.fonts.ready);
   const scenes=await p.locator('.scene').all();
   assert.equal(scenes.length,15);
   for(const [i,scene] of scenes.entries()){
    await scene.evaluate(el=>el.scrollIntoView({behavior:'instant'}));
    await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
    const issue=await scene.evaluate((el,index)=>{
     const title=el.querySelector('h1,h2'),rect=title?.getBoundingClientRect();
     const number=Number(document.querySelector('[data-current]').textContent);
     if(document.documentElement.scrollWidth>innerWidth||number!==index+1||
        (rect&&(rect.left< -1||rect.right>innerWidth+1||rect.top<0||rect.top>=innerHeight))){
       return [el.id,number,innerWidth,document.documentElement.scrollWidth,rect?.toJSON()];
     }
    },i);
    if(issue)errors.push(issue);
   }
   await p.locator('[data-sg-search-expand]').click();
   const dialog=p.locator('[data-sg-search-dialog][open]');
   await dialog.waitFor();
   for(let step=0;step<7;step++){
    if(step)await dialog.locator('[data-pf-next]').click();
    assert.equal(await dialog.locator('[data-pf-frame-number]').textContent(),(step+1)+' / 7');
    if(await dialog.evaluate(el=>el.scrollWidth>el.clientWidth+1))errors.push('dialog overflow '+step);
   }
   await dialog.locator('[data-close]').click();
   await p.locator('[data-sg-search-expand]').waitFor();
   await p.locator('[data-pf-room="2"]').click();
   await p.locator('[data-sg-module=guest]').click();
   assert.equal(await p.locator('[data-sg-ecosystem]').getAttribute('data-active'),'guest');
   console.log(engine.name(),browser.version(),lang,width,height,scenes.length,JSON.stringify(errors));
   if(errors.length)process.exitCode=1;
   await p.close();
  }
 }finally{await browser.close()}
}
