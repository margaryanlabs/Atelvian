import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {stagingSignatures} from '../src/staging-runtime.mjs';
// Text-level declaration check, not SQL parser/execution or privilege verification.
test('all staging preflight function signatures are declared in migrations',()=>{
 const dir=new URL('../database/migrations/',import.meta.url);
 const defs=new Set();
 for(const file of readdirSync(dir).filter(x=>x.endsWith('.sql')).sort()){
  const sql=readFileSync(new URL(file,dir),'utf8');
  for(const m of sql.matchAll(/create(?: or replace)? function\s+atl_private\.(\w+)\s*\(([^)]*)\)/gi)){
   const types=m[2].trim()?m[2].split(',').map(x=>x.trim().split(/\s+/)[1]):[];
   defs.add(m[1]+'('+types.join(',')+')');
  }
 }
 for(const signature of Object.values(stagingSignatures).flat())assert.ok(defs.has(signature),'Missing migration declaration: '+signature);
});
