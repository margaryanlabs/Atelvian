import test from 'node:test';
import assert from 'node:assert/strict';
import {renderFlagship} from '../src/experience.mjs';
import {discoveryStory} from '../src/discovery-story.mjs';
import {renderDemandIntelligence} from '../src/demand-intelligence.mjs';
import villa from '../src/private-collection/preview.json' with {type:'json'};

test('S04 keeps the five discovery channels in order before the hotel and direct request',()=>{
 const names=['Google Search','AI Overview','ChatGPT','Perplexity','Local discovery','Hotel website','Direct request'];
 const {frames}=discoveryStory(en=>en);
 assert.deepEqual(frames.map(([title])=>title),names);
 assert.equal(discoveryStory((en,ru)=>ru).frames[6][0],'Прямая заявка');
 const film=renderDemandIntelligence();
 assert.deepEqual([...film.matchAll(/id="av-frame-\d" aria-label="([^"]+)"/g)].map(match=>match[1]),names);
 assert.equal((film.match(/class="av-shot"/g)||[]).length,7);
 assert.equal((film.match(/ checked>/g)||[]).length,1);
 for(const text of [villa.name,villa.discovery.query.en,villa.brand.headline.en,villa.rooms[0].name,
   'Simulation · Not live search','Play','Pause','Resume','Replay','No live availability'])assert.ok(film.includes(text),text);
 assert.doesNotMatch(film,/<script|<iframe|<form|https?:|@import|<img/i);
});

test('S04 keeps the Growth evidence workspace separate from the Villa Aurelia film',()=>{
 const page=renderFlagship();
 const section=page.slice(page.indexOf('<section id="l15"'),page.indexOf('<section id="l08"'));
 assert.match(section,/Be discovered\. Be chosen\./);
 const [story,audit]=section.split('<details class="av-evidence">');
 assert.ok(story.includes(renderDemandIntelligence()));
 assert.doesNotMatch(story,/im-growth-command|Ivory House/);
 assert.match(audit,/Ivory House sample audit/);
 assert.match(audit,/NO LIVE CONNECTION/);
 for(const id of ['overview','search','ai','direct','actions'])assert.ok(audit.includes('id="r2-growth-'+id+'"'));
 assert.match(audit,/href="\/growth-demo"/);
});
