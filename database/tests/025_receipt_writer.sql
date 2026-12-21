begin;
insert into atl_private.commercial_founders(user_id) values('30000000-0000-0000-0000-000000000009');
set local role atl_intake_executor;
select atl_private.sovereign_receive('10000000-0000-4000-8000-000000000001','QA','One','person@example.invalid','small','design','presentation_contact','request-v1');
select atl_private.sovereign_receive('10000000-0000-4000-8000-000000000002','QA','Two','person@example.invalid','small','design','presentation_contact','request-v1');
set local role atl_commercial_executor;
select set_config('atelvian.actor_id','30000000-0000-0000-0000-000000000009',true);
do $$ declare rid uuid:='10000000-0000-4000-8000-000000000001'; s text; begin
 begin update atl_private.presentation_requests set state='contacted',version=2 where request_id=rid;
  raise exception 'direct state write'; exception when insufficient_privilege then null; end;
 begin update atl_private.presentation_requests set updated_at=now() where request_id=rid;
  raise exception 'direct timestamp'; exception when insufficient_privilege then null; end;
 begin insert into atl_private.presentation_events(request_id,version,actor_id,state) values(rid,2,atl_private.actor_id(),'contacted');
  raise exception 'fabricated event'; exception when insufficient_privilege then null; end;
 begin perform atl_private.receipt_write(rid,1,'closed',null,null);
  raise exception 'private helper'; exception when insufficient_privilege then null; end;
 perform atl_private.sovereign_transition(rid,1,'qualified');
 foreach s in array array['presentation_ready','contacted','withdrawn','qualified','received',null] loop
  begin perform atl_private.sovereign_transition(rid,2,s);
   raise exception 'unverified status'; exception when insufficient_privilege then null; end;
 end loop;
 begin perform atl_private.sovereign_withdraw(rid,2,null);
  raise exception 'no evidence'; exception when insufficient_privilege then null; end;
 perform atl_private.sovereign_transition(rid,2,'closed');
 perform atl_private.sovereign_hold(rid,3,gen_random_uuid());
 begin perform atl_private.sovereign_transition('10000000-0000-4000-8000-000000000002',1,'qualified');
  raise exception 'held qualification'; exception when insufficient_privilege then null; end;
 if (select array_agg(state order by version) from atl_private.presentation_events where request_id=rid)
  is distinct from array['qualified','closed','withdrawn'] then raise exception 'event gap'; end if;
end $$;
rollback;
