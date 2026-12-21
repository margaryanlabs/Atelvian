begin;
insert into atl_private.commercial_founders(user_id) values('30000000-0000-0000-0000-000000000009');
set local role atl_intake_executor;
select atl_private.sovereign_receive('10000000-0000-4000-8000-000000000009','QA','Example','qa@example.invalid','small','design','presentation_contact','request-v1');
do $$ begin
 begin perform sequence from atl_private.presentation_replies; raise exception 'intake read'; exception when insufficient_privilege then null; end;
end $$;
reset role;
set local role atl_commercial_executor;
select set_config('atelvian.actor_id','30000000-0000-0000-0000-000000000009',true);
do $$ declare rid uuid:='10000000-0000-4000-8000-000000000009'; actor uuid:=atl_private.actor_id(); proof uuid:=gen_random_uuid(); begin
 perform atl_private.sovereign_transition(rid,1,'qualified');
 perform atl_private.sovereign_review(rid,2,0,'owner_confirmation',gen_random_uuid(),'AM','Dilijan');
 begin
  insert into atl_private.presentation_replies values(rid,1,'email',1,2,repeat('a',64),'approve',proof,default,actor);
  raise exception 'AM decision'; exception when insufficient_privilege then null;
 end;
 perform atl_private.sovereign_review(rid,2,1,'owner_confirmation',gen_random_uuid(),'GE','Tbilisi');
 insert into atl_private.presentation_replies values(rid,2,'email',1,2,repeat('b',64),'approve',proof,default,actor);
 begin
  insert into atl_private.presentation_replies values(rid,2,'whatsapp',1,2,repeat('c',64),'approve',proof,default,actor);
  raise exception 'shared evidence'; exception when unique_violation then null;
 end;
 begin perform evidence_id from atl_private.presentation_replies; raise exception 'evidence leak'; exception when insufficient_privilege then null; end;
 begin delete from atl_private.presentation_replies; raise exception 'audit erased'; exception when insufficient_privilege then null; end;
 perform atl_private.sovereign_review(rid,2,2,'retracted',null,null,null);
 begin
  insert into atl_private.presentation_replies values(rid,2,'whatsapp',1,2,repeat('c',64),'approve',gen_random_uuid(),default,actor);
  raise exception 'stale decision'; exception when insufficient_privilege then null;
 end;
 perform atl_private.sovereign_withdraw(rid,2,gen_random_uuid());
 if exists(select from atl_private.presentation_replies) then raise exception 'withdrawn decision visible'; end if;
end $$;
rollback;
