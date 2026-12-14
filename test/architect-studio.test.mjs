import test from 'node:test';
import assert from 'node:assert/strict';
import {studioState,renderArchitectStudio} from '../src/architect-studio.mjs';
import {collections} from '../src/collections.mjs';
import {pageCatalog} from '../src/design-engine.mjs';
import {renderComposerDemo} from '../src/site-preview.mjs';
test('all collections and pages are usable in studio',()=>{
 for(const c of collections)assert.equal(studioState('collection='+c.id).collection,c.id);
 for(const p of pageCatalog)assert.equal(studioState('page='+p.slug).slug,p.slug);
 for(const direction of ['editorial','immersive','gallery'])assert.equal(studioState('direction='+direction).layout,direction);
});
test('preview changes preserve original and block publishing',()=>{
 const s=studioState('title=New&layout=editorial');assert.equal(s.changed,true);assert.notEqual(s.base.pages[0].title,s.draft.pages[0].title);assert.equal(s.inspection.ready,false);
 assert.equal(studioState('collection=bad&page=bad&layout=bad').collection,'signature');
});
test('legacy composer route renders compare and mobile safely',()=>{
 const h=renderComposerDemo('collection=heritage&page=rooms&layout=gallery&title=Sample&view=compare&device=mobile');
 assert.match(h,/heritage layout-gallery/);assert.match(h,/Original concept/);assert.match(h,/Current concept/);assert.equal((h.match(/class="studio-device studio-mobile"/g)||[]).length,2);assert.doesNotMatch(renderArchitectStudio('title=%3Cscript%3E'),/<script>/);assert.match(h,/noindex,nofollow/);assert.doesNotMatch(h,/method="post"/);
});
