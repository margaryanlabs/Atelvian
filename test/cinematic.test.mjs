import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {architectPreview} from '../src/architect-preview.mjs';
import {composeTour} from '../src/cinematic.mjs';
import {collectionIds} from '../src/collections.mjs';
import {conceptFor} from '../src/acquisition.mjs';

const id=randomUUID();
const hotel={id,dna:{name:'Juniper Court',city:'Tbilisi',locale:'en',currency:'GEL',country:'GE'}};
const draft={...conceptFor(hotel.dna,'signature'),propertyId:id,version:2};
const profile={state:'active',propertyId:id,contacts:[],stay:[],rooms:[{name:'Courtyard'}],
 slots:{hero:'villa',rooms:'suite',interior:'suite'},reviewedPages:['home'],
 photos:['villa','suite'].map(name=>({name,alt:name,focus:'left',url:'/private/'+name,variants:[]}))};
const preview=(q='',p=profile,d=draft)=>architectPreview(hotel,d,p,new URLSearchParams('surface=cinema&version=2'+q));

test('all collections preserve page, theme, layout, language and current data on a round trip',()=>{
 const original=structuredClone({profile,draft});
 for(const id of collectionIds)for(const layout of ['editorial','gallery','immersive']){
  const v=preview('&collection='+id+'&layout='+layout+'&lang=ru');
  const {frames,theme,back}=composeTour(v,profile);
  assert.equal(theme.id,id);
  assert.deepEqual(frames.map(f=>f.key),['website','rooms','guide']);
  assert.equal(frames[0].layout,v.components.web.hero);
  assert.equal(frames[1].copy,'Courtyard');
  assert.equal(frames[2].lang,'ru');
  for(const href of [back,...frames.map(f=>f.href)]){
   const params=new URL(href,'https://private.invalid').searchParams;
   assert.deepEqual(architectPreview(hotel,draft,profile,params).selection,v.selection);
  }
 }
 assert.deepEqual({profile,draft},original);
});
test('unbound, withdrawn, hidden or duplicate material does not create extra chapters or content',()=>{
 const empty=composeTour(preview('',null),null);
 assert.ok(empty.frames.every(f=>f.layout==='type-only'&&!f.slots.length));
 const limited={...profile,photos:[profile.photos[1]]};
 const v=preview('',limited);
 assert.deepEqual(composeTour(v,limited).frames.map(f=>f.slots),[[],['rooms'],[]]);
 assert.equal(composeTour(preview('&page=rooms'),profile).frames.length,2);
 assert.equal(composeTour(preview('',profile,{...draft,pages:draft.pages.slice(0,1)}),profile).frames.length,2);
 const changed=structuredClone(draft);
 changed.pages[1].sections=[{kind:'rooms',id:randomUUID(),title:'Do not show',hidden:true}];
 assert.equal(composeTour(preview('',profile,changed),profile).frames[1].copy,'');
});
test('scene parameters and cross-property sources cannot override authorized inputs',()=>{
 for(const q of ['&view=home','&surface=pair','&read=rooms','&topic=policy','&url=https://example.org','&focus=left'])
  assert.equal(preview(q).status,400);
 const v=preview();
 assert.throws(()=>composeTour(v,{...profile,propertyId:randomUUID()}));
 assert.throws(()=>composeTour({...v,guide:{...v.guide,collection:'nordic'}},profile));
});

import {createHash} from 'node:crypto';
import {cinemaCSS,cinemaPlayer,cinemaPolicy,renderCinema} from '../src/cinematic-view.mjs';

test('only the pinned local player can execute and hotel copy stays text',()=>{
 const v=preview();
 v.site.current.title='</h2><script>alert(1)</script>';
 const html=renderCinema(v,profile);
 assert.match(html,/&lt;script&gt;alert\(1\)&lt;\/script&gt;/);
 const digest='sha256-'+createHash('sha256').update(cinemaPlayer).digest('base64');
 assert.ok(cinemaPolicy.includes("script-src '"+digest+"';"));
 assert.ok(html.includes('src="/studio/cinema.js" integrity="'+digest+'"'));
 assert.equal(html.match(/<script/g).length,1);
 assert.doesNotMatch(cinemaPolicy,/unsafe-|connect-src/);
 assert.doesNotMatch(cinemaCSS.toString(),/@import|url\(/i);
 assert.doesNotMatch(html,/<form|<iframe|<video|<audio|https?:\/\//i);
 assert.match(html,/data-focus="left"/);
 assert.doesNotMatch(renderCinema(preview('',null),null),/<img|<picture|<figure/);
});
