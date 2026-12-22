import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {replyInput,replyDraft,responseDraft} from '../src/founder-reply.mjs';
import {inboxRequest} from '../src/founder-inbox-view.mjs';

const request=randomUUID(),evidence=randomUUID();
const review={revision:1,method:'owner_confirmation',country:'GE',city:'Tbilisi'};
const r={state:'qualified',request_id:request,review,version:2,hotel_name:'Sample Inn',goal:'design'};
const {scope}=replyDraft(r,'email');
const input={scope,decision:'approve',evidence,version:2,sequence:0,revision:1,channel:'email'};

test('approval is scoped to the exact channel, receipt, review, version and contents',()=>{
 for(const patch of [{request_id:randomUUID()},{version:3},{hotel_name:'Other'},{goal:'growth'},
  {review:{...review,revision:2}},{review:{...review,country:'PT'}},{review:{...review,city:'Batumi'}}])
  assert.notEqual(replyDraft({...r,...patch},'email').scope,scope);
 assert.notEqual(replyDraft(r,'whatsapp').scope,scope);
 assert.match(replyDraft(r,'email').body,/Sample Inn/);
 assert.match(replyDraft(r,'whatsapp').body,/Sample Inn/);
});

test('draft decisions reject contact data, extra controls, unsupported channels and message substitution',()=>{
 assert.deepEqual(replyInput(input),input);
 for(const patch of [{channel:'sms'},{text:'test'},{channel:'__proto__'},{decision:'send'},{decision:'revoke'},
  {evidence:'email@example.invalid'},{scope:scope+'x'},{version:-1},{revision:0},{sequence:2147483647},{actor:request}])
  assert.equal(replyInput({...input,...patch}),null);
 const {evidence:discard,...decision}=input;
 assert.ok(replyInput({...decision,decision:'revoke',sequence:1}));
});

test('excluded or retracted checks cannot offer approval and a draft never sends a message',()=>{
 for(const data of [{...r,state:'closed'},{...r,review:{...review,country:'AM'}},{...r,review:{...review,method:'retracted'}}])
  assert.equal(responseDraft(data,'test'), '');
 const unverified=responseDraft({...r,review:null},'test');
 assert.match(unverified,/Draft Email/);
 assert.doesNotMatch(unverified,/WhatsApp|<form/);
 const html=responseDraft({...r,hotel_name:'</textarea><script>x'},'test');
 assert.match(html,/separate opt-in/);
 assert.doesNotMatch(html,/<script|href=|wa\.me|mailto:|tel:|<textarea[^>]*name=/);
 assert.equal((html.match(/Approve draft/g)??[]).length,2);
 const latest={decision:'approve',scope,sequence:1,at:123};
 const render=patch=>responseDraft({...r,review:{...review,replies:{email:latest}},...patch},'test',String);
 assert.match(render({}),/Revoke approval/);
 assert.doesNotMatch(render({goal:'guest'}),/Revoke approval/);
});

test('HTTP decisions validate consent reference and counters before passing a typed channel request',async()=>{
 let count=0;
 const post=patch=>inboxRequest({params:new URLSearchParams(),csrf:'test',res:{setHeader(){}},
  isId:id=>id===request,failure:s=>s,redirect:url=>url,form:{...input,version:'2',sequence:'0',revision:'1',request,csrf:'test',confirm:'yes',...patch},
  call:async(action,id,value)=>{
   assert.equal(action,'founder.reply.v1');
   assert.deepEqual(value,input);
   count++;
   return {requestId:id,sequence:1,decision:'approve',channel:'email'};
  }});
 for(const patch of [{confirm:'no'},{sequence:'00'},{csrf:'invalid'},{evidence:request},{revision:'1e0'},{state:'closed'}])
  assert.equal(await post(patch),400);
 assert.equal(count,0);
 assert.equal(await post({}),'/studio/inbox?request='+request);
});

test('attested events are read-only and never infer delivery from a response',()=>{
 const rows=[{kind:'response',sequence:3,channel:'whatsapp',at:100,evidence_id:evidence,recorded_by:'private-user'}];
 const render=outcomes=>responseDraft({...r,review:{...review,outcomes}},'csrf',String);
 assert.doesNotMatch(render([]),/Contact history/);
 const html=render(rows);
 assert.match(html,/Response received<\/strong> · WhatsApp · Approval 3/);
 assert.doesNotMatch(html,/Delivered|private-user|name="kind"|Nothing has been sent/);
 assert.ok(!html.includes(evidence));
 assert.throws(()=>render([{...rows[0],kind:'<script>'}]),/Invalid evidence/);
 assert.throws(()=>render([{...rows[0],sequence:0}]),/Invalid evidence/);
 assert.throws(()=>render([{...rows[0],channel:'__proto__'}]),/Invalid evidence/);
 assert.equal(responseDraft({...r,held:true,review:{...review,outcomes:rows}},'csrf',String),'');
});

test('channel summaries keep the latest approval separate from the limited evidence history',()=>{
 const outcomes=Array.from({length:24},(_,n)=>({channel:'email',sequence:1+2*n,kind:'sent',at:n+1}));
 const render=channels=>responseDraft({...r,review:{...review,channels,outcomes}},'csrf',String);
 const latest={channel:'whatsapp',sequence:5,sent:25,delivered:null,response:27,evidence_id:evidence};
 const html=render([latest]);
 assert.match(html,/WhatsApp · Approval 5/);
 assert.match(html,/Delivered<\/dt><dd>No record/);
 assert.match(html,/Response<\/dt><dd>27/);
 assert.ok(!html.includes(evidence));
 for(const patch of [{channel:'constructor'},{sequence:'5'},{sequence:-1},{sent:null}])
  assert.throws(()=>render([{...latest,...patch}]),/Invalid channel record/);
});
