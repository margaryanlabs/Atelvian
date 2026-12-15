import test from 'node:test';
import assert from 'node:assert/strict';
import {checkSqlSource} from '../scripts/sql-source-check.mjs';
test('rejects single-dollar opening and closing function delimiters',()=>{
 assert.throws(()=>checkSqlSource('language plpgsql as $\nbegin\nend $;','009_flow.sql'),/009_flow.sql:1: single-dollar/);
 assert.throws(()=>checkSqlSource('language plpgsql as $$\nbegin\nend $;'),/single-dollar/);
});
test('rejects unmatched double-dollar delimiters',()=>{
 assert.throws(()=>checkSqlSource('language plpgsql as $$\nbegin\nend;'),/unmatched/);
});
test('accepts balanced untagged functions, DO blocks, and parameter references',()=>{
 assert.equal(checkSqlSource('create function f() returns void as $$\nbegin\nend $$;\ndo $$ begin end $$;\nselect $1;\n-- as $'),true);
});
