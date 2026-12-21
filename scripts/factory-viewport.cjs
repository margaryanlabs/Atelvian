const assert=require('node:assert/strict');
const {join}=require('node:path');

module.exports=function viewportCapture(page,output,selector,current='page'){
 const sizes=[[1920,1080],[1440,960],[1280,800],[1024,768],[768,1024],[720,900],[673,841],[390,844],[360,740],[344,882],[320,700],[844,390]];
 const capture=async name=>{
  for(const [width,height] of sizes){
   await page.setViewportSize({width,height});
   const issues=await page.evaluate(async ({selector,current})=>{
    await document.fonts.ready;
    for(const img of document.images)img.loading='eager';
    await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
    await Promise.all([...document.images].map(i=>i.decode()));
    const problems=[];
    if(document.documentElement.scrollWidth>innerWidth+1)problems.push('overflow');
    if(selector){
     if(document.querySelectorAll('h1').length!==1)problems.push('heading');
     if(document.querySelectorAll(selector+' [aria-current='+current+']').length!==1)problems.push('current');
     for(const el of document.querySelectorAll('a:not(.skip),summary,button,select,input:not([type=hidden])')){
      if(!el.checkVisibility({contentVisibilityAuto:true}))continue;
      const b=el.getBoundingClientRect();
      if(b.height<43.9||b.width<43.9||b.left< -1||b.right>innerWidth+1)problems.push([el.tagName,el.textContent.slice(0,45),b.width,b.height]);
     }
     for(const step of document.querySelectorAll('.command-progress small')){
      if(step.getClientRects().length>1)problems.push(['wrapped step',step.textContent]);
     }
     if([...document.links].some(a=>a.origin!==location.origin))problems.push('external');
     if(document.querySelector('img:not([alt])'))problems.push('alt');
    }
    return problems;
   },{selector:name==='before'?null:selector,current});
   assert.deepEqual(issues,[],name+' '+width+' '+JSON.stringify(issues));
   if(output&&[1440,1280,768,720,390,344,320].includes(width))
    await page.screenshot({path:join(output,name+'-'+width+'.jpg'),fullPage:true,quality:86});
  }
  await page.setViewportSize({width:390,height:844});
 };
 return {sizes,capture};
};
