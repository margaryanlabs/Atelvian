import test from 'node:test';
import assert from 'node:assert/strict';
import {renderFlagship} from '../src/experience.mjs';
import {renderReturnView} from '../src/signature-guest.mjs';
import {renderLivingHotel} from '../src/living-hotel.mjs';

test('S12 · Digital Awakening offers five real destinations and a single default',()=>{
 const html=renderFlagship();
 const stage=html.split('<fieldset class="av-dawn">')[1].split('</fieldset>')[0];
 assert.equal(stage.match(/name="awakening"/g).length,5);
 assert.equal(stage.match(/name="awakening" checked/g).length,1);
 for(const href of ['/demo/ivory-house','/demo/ivory-house?page=rooms','/guest-demo','#membership-card','/experience#living-hotel']){
  assert.ok(stage.includes('href="'+href+'"'));
 }
 assert.equal(html.match(/class="av-signature-stroke"/g).length,7);
 assert.doesNotMatch(stage,/<script|<video|<iframe|<canvas/);
});

test('S12 · the envelope opens on the invitation alone, with no credentials',()=>{
 const card=renderReturnView('card');
 assert.match(card,/class="av-envelope" aria-hidden="true"/);
 assert.match(card,/No card has been issued or saved/);
 for(const view of ['privileges','collection','cedar'])assert.doesNotMatch(renderReturnView(view),/av-envelope/);
 const hotel=renderLivingHotel('space=command');
 assert.equal(hotel.match(/class="av-suite"/g).length,6);
 assert.equal(hotel.match(/ · Open demo"/g).length,6);
 assert.match(hotel,/space=command#living-hotel" aria-current="true"/);
});
