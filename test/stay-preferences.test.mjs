import test from 'node:test';
import assert from 'node:assert/strict';
import {renderStay,preferenceAction} from '../src/unity-workspace.mjs';

const room={label:'204',version:1,dnd:false};
const slots=[1,2,7,8,13,14].map(h=>Date.UTC(2027,2,12,h)/1000);
const data={room,requests:[],timezone:'Asia/Tbilisi',slots};
const memory={consented:true,values:{language:'hy',housekeepingWindow:'morning'}};
const show=(state,view=data)=>renderStay(view,'csrf',null,null,{services:true,memory:state});

test('optional stay preferences are absent outside the pilot, hidden until consent and removable during read failure',()=>{
 assert.doesNotMatch(renderStay(data,'csrf',null,null,{memory}),/Enable preferences|Preferred ·|Delete preferences|Save language/);
 const initial=show({...memory,consented:false});
 assert.match(initial,/Enable preferences/);
 assert.doesNotMatch(initial,/Preferred ·|Save language|checked=/);
 assert.match(show(null),/Delete preferences/);
 assert.doesNotMatch(show(null),/Save language/);
});

test('hotel wall time marks a half-open interval without changing visit order, selection or privacy',()=>{
 for(const [value,expected] of [['morning',[1,2]],['afternoon',[3,4]],['no_preference',[]]]){
  const state={consented:true,values:{housekeepingWindow:value}};
  const html=show(state);
  const choices=[...html.matchAll(/<option value="(\d+)"( selected)?>(Preferred · )?/g)];
  assert.deepEqual(choices.map(m=>Number(m[1])),slots);
  assert.deepEqual(choices.flatMap((m,i)=>m[3]?[i]:[]),expected);
  assert.ok(!choices.some(m=>m[2]));
  assert.doesNotMatch(show(state,{...data,room:{...room,dnd:true}}),/name="slot"/);
 }
});

test('a one-time question can override the saved language without changing it',()=>{
 const html=renderStay(data,'csrf',{topic:'breakfast',locale:'ka'},null,{services:true,memory});
 assert.match(html,/name="locale"[^<]*>(?:(?!<\/select>).)*value="ka" selected/);
 assert.match(html,/name="value"[^<]*>(?:(?!<\/select>).)*value="hy" selected/);
 assert.match(show(memory),/name="locale"[^<]*>(?:(?!<\/select>).)*value="hy" selected/);
});

test('stay controls allow only explicit consent, withdrawal and purpose-specific choices',()=>{
 const grant={csrf:'csrf',action:'remember',confirm:'yes'};
 assert.deepEqual(preferenceAction(grant),{action:'guest.memory_grant',input:{confirm:true}});
 assert.equal(preferenceAction({...grant,action:'forget'}).action,'guest.memory_revoke');
 const write={csrf:'csrf',action:'preference',key:'language',value:'ru'};
 assert.equal(preferenceAction(write).action,'guest.memory_write');
 for(const invalid of [{...grant,confirm:'no'},{...write,value:'constructor'},{...write,stayId:'foreign'},{...write,key:'pillow',value:'soft'},{...write,key:'housekeepingWindow',value:'23:00'}])
  assert.throws(()=>preferenceAction(invalid));
});
