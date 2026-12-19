import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {renderWebsiteShowcase,renderWorlds} from '../src/renaissance-worlds.mjs';
import {collections} from '../src/collections.mjs';
test('I07 three hotel directions expose six independent page previews and responsive frame controls',()=>{
 const h=renderWebsiteShowcase();
 for(const id of ['signature','heritage','metropolitan']){
  assert.ok(h.includes('id="im-web-'+id+'"'));assert.ok(h.includes('for="im-web-'+id+'"'));assert.ok(h.includes('im-web-property-'+id));
  assert.ok(h.includes('/composer-demo?collection='+id));
 }
 for(const page of ['home','rooms','restaurant','experiences','gallery','reservations']){
  assert.ok(h.includes('for="r2-web-'+page+'"'));
  assert.equal((h.match(new RegExp('class="r2-web-page r2-web-'+page+'"','g'))||[]).length,3);
 }
 for(const group of ['r2-web-page','r2-web-device','im-web-theme'])assert.equal((h.match(new RegExp('name="'+group+'"[^>]* checked>','g'))||[]).length,1);
 assert.match(h,/Ivory House sample booking, not this hotel/);
 assert.doesNotMatch(h,/<script|<iframe|method="post"/);
});
test('I07 library exposes twelve native choices, two editorial photographs per direction and three real handoffs',()=>{
 const h=renderWorlds(collections);
 assert.equal((h.match(/name="im-world"/g)||[]).length,12);
 assert.equal((h.match(/name="im-world"[^>]* checked>/g)||[]).length,1);
 assert.equal((h.match(/class="im-world-interior"/g)||[]).length,12);
 for(const c of collections){
  assert.ok(h.includes('id="im-world-'+c.id+'"'));assert.ok(h.includes('for="im-world-'+c.id+'"'));
  assert.ok(h.includes('id="world-'+c.id+'"'));assert.ok(h.includes('href="/?world='+c.id+'#l05"'));
  for(const href of ['/demo/'+c.slug,'/welcome?collection='+c.id,'/composer-demo?collection='+c.id])assert.ok(h.includes('href="'+href+'"'));
 }
 assert.match(h,/reused across some directions/);
});
test('I07 scoped CSS maintains independent selected views and narrow layout',async()=>{
 const css=(await readFile(new URL('../public/styles.css',import.meta.url),'utf8')).split('/* IMPERIAL I07')[1];
 for(const c of collections){
  assert.ok(css.includes('#im-world-'+c.id+':checked~.magnum-world-gallery #world-'+c.id));
  assert.ok(css.includes('#im-world-'+c.id+':focus-visible'));
 }
 for(const id of ['signature','heritage','metropolitan'])assert.ok(css.includes('#im-web-'+id+':checked'));
 assert.match(css,/#r2-web-gallery:checked/);assert.match(css,/@media\(max-width:699px\)/);
});
