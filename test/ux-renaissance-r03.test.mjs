import test from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from '../src/server.mjs';
import {renderFlagship} from '../src/experience.mjs';
import {renderCommercialPage} from '../src/commercial-experience.mjs';
import {renderArchitectStudio,studioState} from '../src/architect-studio.mjs';
import {renderBrandStudio,brandAsset} from '../src/brand-studio.mjs';
import {websitePreviewState} from '../src/renaissance-worlds.mjs';
import {studioThemeCSS,paletteContrast,primaryForeground} from '../src/studio-theme-css.mjs';
import {collections} from '../src/collections.mjs';
import {designProfile} from '../src/design-engine.mjs';
const decode=s=>s.replaceAll('&amp;','&');
const url=s=>new URL(decode(s),'https://reference.test');
const checked=(h,id)=>assert.match(h,new RegExp('id="'+id+'"[^>]* checked>'));
test('R03 Architect expanded compare holds same collection, draft, page and brief on exit',()=>{
 const query='collection=desert&page=rooms&title=Sample%20stay&layout=editorial&device=mobile&view=compare&property=resort&goal=direct';
 const normal=renderArchitectStudio(query),expand=normal.match(/href="([^"]+)"[^>]*>Expand preview<\/a>/)[1];
 const expanded=studioState(url(expand).search),html=renderArchitectStudio(url(expand).search);
 assert.equal(expanded.focus,true);
 assert.match(html,/im-full-studio ux-studio-focused/);
 assert.equal((html.match(/class="studio-device studio-mobile"/g)||[]).length,2);
 assert.match(html,/id="studio-preview"/);
 const close=html.match(/href="([^"]+)"[^>]*>Exit expanded preview<\/a>/)[1],back=studioState(url(close).search),before=studioState(query);
 for(const key of ['collection','slug','title','layout','device','view','brief'])assert.deepEqual(back[key],before[key],key);
 assert.equal(back.focus,false);
 assert.equal(url(close).hash,'#studio-preview');
 const current=html.match(/href="([^"]+)" aria-current="true"/g)||[];
 assert.ok(current.length>=4&&current.every(x=>x.includes('focus=preview')&&x.includes('#studio-preview')));
 assert.doesNotMatch(html,/href="\/account\/register/);
});
test('R03 Website native GET handoff restores every theme, page and device selection',()=>{
 for(const theme of ['signature','heritage','metropolitan'])for(const page of ['home','rooms','restaurant','experiences','gallery','reservations'])for(const device of ['auto','desktop','tablet','fold','cover','mobile']){
  const q=new URLSearchParams({'im-web-theme':theme,'r2-web-page':page,'r2-web-device':device}).toString();
  assert.deepEqual(websitePreviewState(q),{theme,page,device});
  const focus=renderCommercialPage('/experience','studio=website&'+q);
  assert.match(focus,/id="website-preview"/);
  assert.match(focus,/class="ux-web-form" method="get" action="\/#l04"/);
  for(const id of ['im-web-'+theme,'r2-web-'+page,'r2-web-'+device])checked(focus,id);
  assert.equal((focus.match(/class="ux-web-expand"/g)||[]).length,1);
  assert.doesNotMatch(focus,/<input[^>]+name="studio" value="website"/);
  assert.match(focus,/<button type="submit" formaction="\/experience#website-preview" name="studio" value="website">Retry preview/);
 }
 assert.deepEqual(websitePreviewState('webTheme=heritage&webPage=gallery&webDevice=mobile'),{theme:'heritage',page:'gallery',device:'mobile'});
 assert.deepEqual(websitePreviewState('im-web-theme=unknown&r2-web-page=evil&r2-web-device=unknown'),{theme:'signature',page:'home',device:'desktop'});
 const landing=renderFlagship('im-web-theme=metropolitan&r2-web-page=reservations&r2-web-device=mobile');
 assert.match(landing,/class="ux-web-form" method="get" action="\/experience#website-preview"/);
 assert.match(landing,/name="studio" value="website"/);
 for(const id of ['im-web-metropolitan','r2-web-reservations','r2-web-mobile'])checked(landing,id);
});
test('R03 all twelve worlds and brand identities have safe deep links and exactly one selected radio',()=>{
 for(const c of collections){
  const h=renderFlagship('world='+c.id+'&brand='+c.id);
  checked(h,'im-world-'+c.id);checked(h,'r2-brand-'+c.id);
  assert.equal((h.match(/name="im-world"[^>]* checked>/g)||[]).length,1);
  assert.equal((h.match(/name="r2-brand"[^>]* checked>/g)||[]).length,1);
  assert.ok(h.includes('href="/?world='+c.id+'#l05"'));
  assert.ok(h.includes('id="world-'+c.id+'"'));
  assert.ok(h.includes('/brand-demo?collection='+c.id));
 }
 const fallback=renderFlagship('world=not-a-world&brand=not-a-brand');
 checked(fallback,'im-world-signature');checked(fallback,'r2-brand-signature');
});
test('R03 sixty individual brand specimen views download original SVG and return to the same collection',()=>{
 const kinds=['welcome','room-sign','reception','dining-card','guest-guide'];
 for(const c of collections)for(const k of kinds){
  const h=renderBrandStudio('collection='+c.id+'&specimen='+k);
  assert.match(h,/ux-brand-focused/);
  assert.equal((h.match(/class="sv-brand-object sv-brand-/g)||[]).length,1);
  assert.ok(h.includes('id="brand-'+k+'"'));
  assert.ok(h.includes('href="/brand-assets/'+c.id+'/'+k+'.svg" download'));
  assert.ok(h.includes('href="/brand-demo?collection='+c.id+'#brand-'+k+'"'));
  assert.ok(h.includes(brandAsset(c.id,k).svg));
  assert.equal((h.match(/aria-current="page"/g)||[]).length,1);
 }
 assert.doesNotMatch(renderBrandStudio('specimen=%3Cscript%3E'),/ux-brand-focused/);
});
test('R03 authored palette works under CSP and all 12 primary surfaces meet 4.5:1 with chosen foreground',async()=>{
 const css=studioThemeCSS();
 for(const {id} of collections){
  const p=designProfile(id),foreground=primaryForeground(p);
  assert.ok(paletteContrast(p.primary,foreground)>=4.5,id);
  for(const prefix of ['canvas','world','web'])assert.ok(css.includes('--mj-'+prefix+'-on-primary:'+foreground));
 }
 assert.equal(primaryForeground(designProfile('desert')),'#ffffff');
 const server=createServer();await new Promise(r=>server.listen(0,'127.0.0.1',r));
 try{
  const base='http://127.0.0.1:'+server.address().port;
  const sheet=await fetch(base+'/styles.css'),served=await sheet.text();
  assert.equal(sheet.status,200);assert.ok(served.includes(css));
  assert.match(sheet.headers.get('content-security-policy'),/style-src 'self'/);
  assert.doesNotMatch(sheet.headers.get('content-security-policy'),/unsafe-inline/);
  const pages=['/?world=desert&brand=alpine','/experience?studio=website&im-web-theme=heritage&r2-web-page=gallery&r2-web-device=mobile','/composer-demo?collection=desert&focus=preview','/brand-demo?collection=alpine&specimen=room-sign'];
  for(const path of pages){
   const r=await fetch(base+path),h=await r.text();
   assert.equal(r.status,200,path);assert.match(r.headers.get('content-security-policy'),/style-src 'self'/);
   assert.doesNotMatch(h,/style="[^"]*--mj-(?:canvas|world|web)/);
   const pinned=/<script type="module" src="\/signature\/runtime\.js" integrity="sha384-[a-zA-Z0-9+/]{64}"><\/script>/;
   assert.equal(pinned.test(h),path.startsWith('/?'));
   assert.doesNotMatch(h.replace(pinned,''),/<script|method="post"/);
  }
 }finally{await new Promise(r=>server.close(r))}
});
