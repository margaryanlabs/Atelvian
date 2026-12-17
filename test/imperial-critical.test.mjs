import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {renderFlagship} from '../src/experience.mjs';
import {renderGrowthExperience} from '../src/growth-experience.mjs';
const css=await readFile(new URL('../public/styles.css',import.meta.url),'utf8');
const i01=css.slice(css.indexOf('/* IMPERIAL I01'));
const lum=h=>h.match(/\w\w/g).map(v=>parseInt(v,16)/255).map(n=>n<=.04045?n/12.92:((n+.055)/1.055)**2.4).reduce((s,n,i)=>s+n*[.2126,.7152,.0722][i],0);
const contrast=(a,b)=>(Math.max(lum(a),lum(b))+.05)/(Math.min(lum(a),lum(b))+.05);
test('I01 explicit scoped repairs and accessible color pairs',()=>{
 assert.match(i01,/\.grand-arrival\.sovereign \.ren-header\{background:#101412;color:#f6f3ed/);
 assert.match(i01,/\.grand-arrival\.sovereign \.ren-header \.ren-navigation a,\.grand-arrival\.sovereign \.ren-header-actions \.ga-link\{color:#f6f3ed/);
 assert.match(i01,/\.sovereign \.sovereign-operations \.sv-room-policy p\{color:#fffdf8\}/);
 assert.match(i01,/\.sovereign \.sovereign-operations \.sv-room-policy\{background:#142c25/);
 for(const [fg,bg] of [['f6f3ed','101412'],['e4cda5','101412'],['101412','c5aa7d'],['fffdf8','142c25'],['e4cda5','142c25'],['142c25','fffdf8']])assert.ok(contrast(fg,bg)>=4.5,fg+' / '+bg);
});
test('I01 all navigation links and native state controls remain available',()=>{
 const h=renderFlagship();
 for(const id of ['assigned','accepted','progress','complete','privacy'])assert.ok(h.includes('id="r2-ops-'+id+'"'));
 for(const id of ['search','ai','direct','actions'])assert.ok(h.includes('id="r2-growth-'+id+'"'));
 assert.match(i01,/\.sovereign-growth-page \.growth-nav\{display:grid/);
 assert.match(i01,/\.sovereign-growth-page \.growth-nav a:last-child\{grid-column:1\/-1\}/);
 for(const view of ['overview','seo','discovery','direct','report']){
  const page=renderGrowthExperience('view='+view);
  assert.ok(page.includes('href="/growth-demo?view='+view+'" aria-current="page"'));
 }
});
test('I01 browser gate checks ten widths and computed style, not just CSS strings',async()=>{
 const script=await readFile(new URL('../scripts/verify-magnum-browser.mjs',import.meta.url),'utf8');
 assert.match(script,/widths:\[320,360,390,430,600,768,829,1024,1440,1920\]/);
 assert.match(script,/getComputedStyle\(x\)\.color/);
 assert.match(script,/I01 room policy/);
 assert.match(script,/I01 all growth views visible/);
});
