import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {studioThemeCSS} from '../src/studio-theme-css.mjs';
import {collections} from '../src/collections.mjs';
import {designProfile} from '../src/design-engine.mjs';
import {renderWorlds,worldComposition} from '../src/renaissance-worlds.mjs';
test('M06.2 twelve authored recipes preserve identity and two images',()=>{
 const h=renderWorlds(collections),recipes=collections.map(c=>worldComposition(c.id));
 assert.equal(new Set(recipes.map(r=>JSON.stringify(r))).size,12);
 assert.equal(new Set(recipes.map(r=>r.family)).size,4);
 for(const c of collections){
  const start=h.indexOf('id="world-'+c.id+'"'),end=h.indexOf('</article>',start),part=h.slice(start,end),p=designProfile(c.id),recipe=worldComposition(c.id);
  assert.ok(part.includes('data-mj-world-composition="'+recipe.family+'"'));
  const rule=studioThemeCSS().split('\n').find(x=>x.startsWith('.sovereign #world-'+c.id+'{'));
  for(const key of ['cover','interior','focal','columns'])assert.ok(rule.includes('--mj-world-'+key+':'+recipe[key]));
  for(const key of ['paper','ink','primary','accent'])assert.ok(rule.includes('--mj-world-'+key+':'+p[key]));
  assert.doesNotMatch(part,/style="[^"]*--mj-world/);
  assert.equal((part.match(/data-media-key=/g)||[]).length,2);
  assert.match(part,/mj-world-character/);
  assert.ok(part.includes('href="/demo/'+c.slug+'"'));
  assert.match(part,/href="#l05">Back to collections/);
 }
 assert.throws(()=>worldComposition('__proto__'));
});
test('M06.2 responsive style covers four families',async()=>{
 const css=await readFile(new URL('../public/styles.css',import.meta.url),'utf8');
 const s=css.slice(css.indexOf('/* MAJESTY M06.2'));
 for(const family of ['editorial','reverse','gallery','panorama'])assert.ok(s.includes('data-mj-world-composition="'+family+'"'));
 assert.match(s,/var\(--mj-world-cover\)/);
 assert.match(s,/@media\(max-width:699px\)/);
});
