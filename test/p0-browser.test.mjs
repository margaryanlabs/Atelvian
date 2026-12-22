import test from 'node:test';
import assert from 'node:assert/strict';
import {verifyBrowser,scenarios} from '../scripts/verify-p0-browser.mjs';

test('P0 browser matrix rejects missing confirmation, invalid engines and unknown flags before launch',()=>{
 for(const patch of [{confirm:''},{engine:'auto'},{selected:['onboarding','onboarding']},{selected:['--unknown']}])
  assert.throws(()=>verifyBrowser({confirm:'YES_DISPOSABLE',run:()=>assert.fail(),...patch}),/confirmation|Unsupported|duplicate/);
});

test('P0 browser matrix uses the chosen engine for every isolated run and stops on failure',()=>{
 const attempted=[];
 const run=(command,args,options)=>{
  assert.equal(command,process.execPath);
  assert.ok(args[0].endsWith('verify-factory-postgres.cjs'));
  assert.equal(options.env.FACTORY_BROWSER,'webkit');
  attempted.push(args[1].slice(2));
  return {status:0};
 };
 const options={engine:'webkit',confirm:'YES_DISPOSABLE',run};
 assert.deepEqual(verifyBrowser(options).passed,scenarios);
 assert.deepEqual(attempted,scenarios);
 assert.ok(attempted.includes('activation-pilot')&&attempted.includes('hospitality-pilot'));
 assert.ok(attempted.includes('owner-pilot'));
 let n=0;
 assert.throws(()=>verifyBrowser({...options,run:()=>({status:++n===2?1:0})}),/failed at flagship-pilot/);
 assert.equal(n,2);
 assert.deepEqual(verifyBrowser({...options,selected:['inbox-pilot']}).passed,['inbox-pilot']);
});
