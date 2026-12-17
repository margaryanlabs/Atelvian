import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

// Read the exact client helper without booting the interactive page.
const src=readFileSync(new URL('../public/private-collection/collection.js',import.meta.url),'utf8');
const start=src.indexOf('function summarizeResourceBudget(');
const stop=src.indexOf('// P07: device-local visual diagnostics',start);
assert.ok(start>=0&&stop>start);
const summarize=new Function(src.slice(start,stop)+';return summarizeResourceBudget')();
const base='https://preview.example/private-collection/preview';
test('performance inventory classifies same-origin file types and isolates outside resources',()=>{
 const list=[
  {name:'https://preview.example/private-collection/preview/media/hero.webp',transferSize:1200,encodedBodySize:900,decodedBodySize:900},
  {name:'/assets/hero.webp',transferSize:0,encodedBodySize:900,decodedBodySize:900},
  {name:'/assets/type.woff2',transferSize:200,encodedBodySize:100,decodedBodySize:100},
  {name:'/assets/collection.css?v=abcdef',transferSize:350,encodedBodySize:250,decodedBodySize:1600},
  {name:'/assets/collection.js?v=abcdef',transferSize:500,encodedBodySize:400,decodedBodySize:2000},
  {name:'/preview/brand.css?design=signature',transferSize:120,encodedBodySize:20,decodedBodySize:20},
  {name:'/api/example',transferSize:0,encodedBodySize:0,decodedBodySize:0},
  {name:'https://other.example/image.png',transferSize:9000,encodedBodySize:8500,decodedBodySize:8500}
 ];
 const r=summarize(list,base);
 assert.equal(r.sameOriginCount,7);assert.equal(r.externalResourceCount,1);
 assert.deepEqual(r.groups.image,{count:2,transferBytes:1200,encodedBytes:1800,decodedBytes:1800,zeroTransferKnownBody:1,unknownSize:0});
 assert.equal(r.groups.font.count,1);assert.equal(r.groups.style.count,2);assert.equal(r.groups.script.count,1);
 assert.equal(r.groups.other.unknownSize,1);
 assert.equal(r.totals.count,7);
 assert.equal(r.totals.transferBytes,2370);
 assert.equal(r.totals.encodedBytes,2570);
 assert.equal(r.totals.decodedBytes,5520);
 assert.equal(r.totals.zeroTransferKnownBody,1);
 assert.equal(r.totals.unknownSize,1);
});
test('performance inventory handles no entries, missing sizes and extensionless images',()=>{
 const empty=summarize([],base);
 assert.equal(empty.totals.count,0);assert.equal(empty.totals.transferBytes,0);
 const r=summarize([{name:'/media/image',initiatorType:'img',transferSize:-10,encodedBodySize:NaN},{name:'/script',initiatorType:'script',transferSize:0,encodedBodySize:12},{name:'http://[invalid'}],base);
 assert.equal(r.groups.image.unknownSize,1);
 assert.equal(r.groups.script.zeroTransferKnownBody,1);
 assert.equal(r.totals.count,2);
 assert.equal(r.totals.transferBytes,0);
 assert.equal(r.totals.encodedBytes,12);
});
