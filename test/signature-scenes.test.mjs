import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {renderFlagship} from '../src/experience.mjs';
import {connectedJourney,coreIndex,spatialCollection,hospitality} from '../src/signature-scenes.mjs';
import {collections} from '../src/collections.mjs';
import {renderHotel} from '../src/render.mjs';
import {findPublicHotel} from '../src/hotels.mjs';

test('V1.4 · all five films have a separate fast-start H264 asset and a poster, outside the approved hero',()=>{
 const html=renderFlagship();
 assert.doesNotMatch(html.split('id="philosophy"')[0],/data-film|<video/);
 assert.deepEqual([...html.matchAll(/data-film="(\w+)"/g)].map(x=>x[1]),['linen','threshold','loggia','horizon','stay','horizon']);
 for(const name of ['linen','threshold','loggia','stay','horizon']){
  const data=ext=>readFileSync(new URL('../public/signature/'+name+ext,import.meta.url));
  const movie=data('.mp4');
  assert.ok(movie.length<3*1024*1024);
  assert.ok(movie.indexOf('moov')>0&&movie.indexOf('moov')<movie.indexOf('mdat'));
  assert.ok(movie.includes('avc1'));
  assert.equal(data('.webp').toString('ascii',8,12),'WEBP');
 }
 assert.match(html,/id="invitation" data-film="horizon"[\s\S]*href="\/request-demo">Request a private presentation/);
 assert.doesNotMatch(html,/<script|<iframe|autoplay/);
});
test('V1.4 · connected stay and core keep synthetic references separate from access and activation',()=>{
 const html=connectedJourney();
 assert.equal((html.match(/name="journey"/g)||[]).length,6);
 assert.equal((html.match(/class="sc-episode"/g)||[]).length,6);
 assert.match(html,/method="get" action="\/booking-demo"/);
 assert.match(html,/No live data exchange/);
 assert.doesNotMatch(html,/method="post"|token=|\/stay\?/);
 assert.equal((coreIndex().match(/name="sc-engine"/g)||[]).length,24);
 assert.equal((hospitality().match(/name="sc-segment"/g)||[]).length,4);
 for(const c of collections)assert.ok(spatialCollection().includes('world='+c.id+'#l05'));
});
test('V1.4 · guest-facing Ivory House has the matching room path, never the B2B campaign',()=>{
 const html=renderHotel(findPublicHotel('ivory-house'),'page=rooms');
 assert.match(html,/\/booking-demo\?room=courtyard&amp;step=dates#reserve-dates/);
 assert.doesNotMatch(html,/sc-engine|sc-episode|Discovery simulation|data-film/);
});
