begin;
insert into atl_private.commercial_founders(user_id) values('30000000-0000-0000-0000-000000000009');
set local role atl_intake_executor;
select atl_private.sovereign_receive('10000000-0000-4000-8000-000000000001','QA','One','Person@example.invalid','small','design','presentation_contact','request-v1');
select atl_private.sovereign_receive('10000000-0000-4000-8000-000000000002','QA','Two','person@example.invalid','small','design','presentation_contact','request-v1');
do $$ begin
 begin perform atl_private.contact_held(gen_random_uuid()); raise exception 'intake probed'; exception when insufficient_privilege then null; end;
end $$;
set local role atl_commercial_executor;
select set_config('atelvian.actor_id','30000000-0000-0000-0000-000000000009',true);
do $$ declare source uuid:='10000000-0000-4000-8000-000000000001'; rid uuid:='10000000-0000-4000-8000-000000000002'; begin
 begin perform secret from atl_private.contact_key; raise exception 'key exposed'; exception when insufficient_privilege then null; end;
 begin perform tag from atl_private.contact_holds; raise exception 'tag exposed'; exception when insufficient_privilege then null; end;
 begin perform atl_private.contact_tag(source); raise exception 'tag oracle'; exception when insufficient_privilege then null; end;
 begin perform atl_private.link_held(source); raise exception 'link oracle'; exception when insufficient_privilege then null; end;
 perform set_config('atelvian.actor_id',gen_random_uuid()::text,true);
 begin perform atl_private.contact_held(source); raise exception 'nonfounder'; exception when insufficient_privilege then null; end;
 perform set_config('atelvian.actor_id','30000000-0000-0000-0000-000000000009',true);
 perform atl_private.sovereign_transition(rid,1,'qualified');
 perform atl_private.sovereign_review(rid,2,0,'owner_confirmation',gen_random_uuid(),'GE','Tbilisi');
 insert into atl_private.presentation_replies values(rid,1,'email',1,2,repeat('a',64),'approve',gen_random_uuid(),default,atl_private.actor_id());
 if atl_private.contact_held(rid) then raise exception 'premature hold'; end if;
 perform atl_private.sovereign_hold(source,1,gen_random_uuid());
 if not atl_private.contact_held(rid) or exists(select from atl_private.presentation_replies) then raise exception 'missing hold'; end if;
 begin
  insert into atl_private.presentation_replies values(rid,1,'whatsapp',1,2,repeat('b',64),'approve',gen_random_uuid(),default,atl_private.actor_id());
  raise exception 'held decision'; exception when insufficient_privilege then null;
 end;
 begin perform atl_private.sovereign_transition(rid,2,'presentation_ready'); raise exception 'held status'; exception when insufficient_privilege then null; end;
end $$;
set local role atl_privacy_executor;
do $$ begin
 if not atl_private.clear_withdrawn_contact('10000000-0000-4000-8000-000000000001',2,gen_random_uuid()) then raise exception 'clearance'; end if;
end $$;
set local role atl_intake_executor;
select atl_private.sovereign_receive('10000000-0000-4000-8000-000000000003','QA','Three',' PERSON@example.invalid ','small','design','presentation_contact','request-v1');
select atl_private.sovereign_receive('10000000-0000-4000-8000-000000000004','QA','Three','other@example.invalid','small','design','presentation_contact','request-v1');
set local role atl_commercial_executor;
do $$ begin
 if not atl_private.contact_held('10000000-0000-4000-8000-000000000003') or atl_private.contact_held('10000000-0000-4000-8000-000000000004')
 then raise exception 'scope after clearance'; end if;
end $$;
rollback;
