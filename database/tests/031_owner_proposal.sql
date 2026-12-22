-- No customer or production records.
begin;
insert into atl_private.organizations(id,name) values('10000000-0000-0000-0000-000000000001','A');
insert into atl_private.properties(id,org_id,name,city,country,currency,timezone,locale,room_count)
 values('20000000-0000-0000-0000-000000000001','10000000-0000-0000-0000-000000000001','Test House','Test','GE','GEL','UTC','en',12);
insert into atl_private.memberships(org_id,user_id,role)
 values('10000000-0000-0000-0000-000000000001','30000000-0000-0000-0000-000000000001','owner');
insert into atl_private.commercial_founders(user_id) values('30000000-0000-0000-0000-000000000002');
set local role atl_intake_executor;
select atl_private.sovereign_receive('40000000-0000-0000-0000-000000000001','Sample','Test House','qa@example.invalid','medium','growth','presentation_contact','request-v1');
reset role;
set local role atl_commercial_executor;
select set_config('atelvian.actor_id','30000000-0000-0000-0000-000000000002',true);
select atl_private.sovereign_transition('40000000-0000-0000-0000-000000000001',1,'qualified');
select atl_private.sovereign_review('40000000-0000-0000-0000-000000000001',2,0,'business_register',gen_random_uuid(),'GE','Test');
do $$ begin
 perform property_id,scope from atl_private.presentation_handoffs;
 raise exception 'founder scope disclosure';
exception when insufficient_privilege then null;
end $$;
reset role;
set local role atl_foundation_executor;
select set_config('atelvian.actor_id','30000000-0000-0000-0000-000000000001',true);
do $$ declare p uuid:='20000000-0000-0000-0000-000000000001'; r uuid:='40000000-0000-0000-0000-000000000001';
 t timestamptz:=now()+interval '1 hour'; m text:='qa@example.invalid'; s text:=repeat('a',64); j jsonb;
begin
 begin perform email from atl_private.presentation_requests; raise exception 'CRM read';
 exception when insufficient_privilege then null; end;
 perform atl_private.presentation_handoff(p,'link',0,r,1,m,s,t);
 j:=atl_private.presentation_handoff(p,'inspect',null,null,null,m,s,t);
 if j->>'current' is distinct from 'true' or j ? 'request_id' then raise exception 'link projection'; end if;
 j:=atl_private.presentation_handoff(p,'inspect',null,null,null,m,repeat('b',64),t);
 if j->>'current' is distinct from 'false' then raise exception 'scope changed'; end if;
 declare doc jsonb:='{"months":12,"lang":"en","offer":{"monthly":49}}';
 begin
  begin perform proposal from atl_private.presentation_handoffs; raise exception 'direct read';
  exception when insufficient_privilege then null; end;
  perform atl_private.owner_proposal(p,'approve',1,m,s,t,doc);
  j:=atl_private.owner_proposal(p,'inspect',null,m,s,t,doc);
  if j->'document' is distinct from doc or j->>'approved' is null then raise exception 'missing receipt'; end if;
  j:=atl_private.owner_proposal(p,'inspect',null,m,s,t,doc||'{"lang":"ru"}');
  if j->>'document' is not null or j->>'current'<>'false' then raise exception 'substitution'; end if;
  perform atl_private.owner_proposal(p,'withdraw',1,null,null,null,null);
  j:=atl_private.owner_proposal(p,'inspect',null,m,s,t,doc);
  if j->>'document' is not null or j->>'withdrawn' is null then raise exception 'withdrawal'; end if;
  begin perform atl_private.owner_proposal(p,'approve',1,m,s,t,doc);
  exception when raise_exception then
   if sqlerrm='version conflict' then return; end if;
   raise;
  end;
  raise exception 'withdrawn approval reused';
 end;
end $$;
reset role;
do $$ begin
 if not exists(select 1 from atl_private.presentation_handoffs where withdrawn_at is not null
   and proposal#>>'{offer,monthly}'='49') then raise exception 'lost history'; end if;
end $$;
set local role atl_commercial_executor;
do $$ begin
 perform proposal from atl_private.presentation_handoffs;
 raise exception 'commercial disclosure';
exception when insufficient_privilege then null;
end $$;
rollback;
