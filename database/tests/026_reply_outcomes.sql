begin;
insert into atl_private.commercial_founders(user_id) values('30000000-0000-0000-0000-000000000009');
set local role atl_intake_executor;
select atl_private.sovereign_receive('10000000-0000-4000-8000-000000000001','QA','One','person@example.invalid','small','design','presentation_contact','request-v1');
select atl_private.sovereign_receive('10000000-0000-4000-8000-000000000002','QA','Two','person@example.invalid','small','design','presentation_contact','request-v1');
set local role atl_commercial_executor;
select set_config('atelvian.actor_id','30000000-0000-0000-0000-000000000009',true);
do $$ declare rid uuid:='10000000-0000-4000-8000-000000000001'; begin
 perform atl_private.sovereign_transition(rid,1,'qualified');
 perform atl_private.sovereign_review(rid,2,0,'owner_confirmation',gen_random_uuid(),'GE','Tbilisi');
 insert into atl_private.presentation_replies values(rid,1,'email',1,2,repeat('a',64),'approve','20000000-0000-4000-8000-000000000001',default,atl_private.actor_id());
 begin perform atl_private.attest_reply(rid,1,'email',1,repeat('a',64),'sent',clock_timestamp(),gen_random_uuid());
  raise exception 'founder attestation'; exception when insufficient_privilege then null; end;
 begin insert into atl_private.reply_outcomes(request_id) values(rid);
  raise exception 'founder insert'; exception when insufficient_privilege then null; end;
end $$;
set local role atl_outcome_executor;
do $$ declare rid uuid:='10000000-0000-4000-8000-000000000001'; t timestamptz:=clock_timestamp();
 proof uuid:=gen_random_uuid(); fingerprint text:=repeat('a',64); kind text; begin
 begin perform email from atl_private.presentation_requests; raise exception 'PII'; exception when insufficient_privilege then null; end;
 begin perform evidence_id from atl_private.reply_outcomes; raise exception 'proof read'; exception when insufficient_privilege then null; end;
 foreach kind in array array['delivered','response','open',null] loop
  begin perform atl_private.attest_reply(rid,1,'email',1,fingerprint,kind,t,proof);
   raise exception 'missing send'; exception when insufficient_privilege then null; end;
 end loop;
 begin perform atl_private.attest_reply(rid,1,'email',1,fingerprint,'sent',t,'20000000-0000-4000-8000-000000000001');
  raise exception 'permission reused'; exception when insufficient_privilege then null; end;
 begin perform atl_private.attest_reply(rid,1,'email',1,fingerprint,'sent',t+interval '1 day',proof);
  raise exception 'future'; exception when insufficient_privilege then null; end;
 begin perform atl_private.attest_reply(rid,1,'email',1,fingerprint,'sent',t-interval '1 day',proof);
  raise exception 'before approval'; exception when insufficient_privilege then null; end;
 begin perform atl_private.attest_reply(rid,1,'email',1,repeat('b',64),'sent',t,proof);
  raise exception 'changed wording'; exception when insufficient_privilege then null; end;
 begin perform atl_private.attest_reply(rid,2,'email',1,fingerprint,'sent',t,proof);
  raise exception 'wrong review'; exception when insufficient_privilege then null; end;
 begin perform atl_private.attest_reply(rid,1,'email',2,fingerprint,'sent',t,proof);
  raise exception 'wrong approval'; exception when insufficient_privilege then null; end;
 begin perform atl_private.attest_reply(rid,1,'whatsapp',1,fingerprint,'sent',t,proof);
  raise exception 'changed channel'; exception when insufficient_privilege then null; end;
 perform atl_private.attest_reply(rid,1,'email',1,fingerprint,'sent',t,proof);
 begin perform atl_private.attest_reply(rid,1,'email',1,fingerprint,'sent',t,gen_random_uuid());
  raise exception 'replay'; exception when unique_violation then null; end;
 begin perform atl_private.attest_reply(rid,1,'email',1,fingerprint,'response',t,proof);
  raise exception 'shared proof'; exception when unique_violation then null; end;
 perform atl_private.attest_reply(rid,1,'email',1,fingerprint,'response',t,gen_random_uuid());
end $$;
set local role atl_commercial_executor;
do $$ begin
 if (select count(kind) from atl_private.reply_outcomes)<>2 or exists(select kind from atl_private.reply_outcomes where kind='delivered')
 then raise exception 'inferred delivery'; end if;
 begin perform recorded_by from atl_private.reply_outcomes; raise exception 'custodian leak'; exception when insufficient_privilege then null; end;
 begin perform evidence_id from atl_private.reply_outcomes; raise exception 'reference leak'; exception when insufficient_privilege then null; end;
 insert into atl_private.presentation_replies values('10000000-0000-4000-8000-000000000001',1,'whatsapp',1,2,repeat('b',64),'approve',gen_random_uuid(),default,atl_private.actor_id());
 insert into atl_private.presentation_replies values('10000000-0000-4000-8000-000000000001',1,'whatsapp',2,2,repeat('b',64),'revoke',null,default,atl_private.actor_id());
end $$;
set local role atl_outcome_executor;
do $$ begin
 begin perform atl_private.attest_reply('10000000-0000-4000-8000-000000000001',1,'whatsapp',1,repeat('b',64),'sent',clock_timestamp(),gen_random_uuid());
  raise exception 'revoked approval'; exception when insufficient_privilege then null; end;
end $$;
set local role atl_commercial_executor;
do $$ begin
 perform atl_private.sovereign_hold('10000000-0000-4000-8000-000000000002',1,gen_random_uuid());
 if exists(select kind from atl_private.reply_outcomes) then raise exception 'held'; end if;
end $$;
set local role atl_outcome_executor;
do $$ begin
 begin perform atl_private.attest_reply('10000000-0000-4000-8000-000000000001',1,'email',1,repeat('a',64),'delivered',clock_timestamp(),gen_random_uuid());
  raise exception 'held write'; exception when insufficient_privilege then null; end;
end $$;
rollback;
