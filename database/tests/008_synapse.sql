-- Privileged disposable cluster only. All fixture data rolled back.
begin;
insert into atl_private.organizations(id,name) values('10000000-0000-0000-0000-000000000001','A');
insert into atl_private.properties(id,org_id,name,city,country,currency,timezone,locale,room_count) values('20000000-0000-0000-0000-000000000001','10000000-0000-0000-0000-000000000001','A','Test','GE','GEL','UTC','en',1);
insert into atl_private.memberships(org_id,user_id,role,property_id) values
 ('10000000-0000-0000-0000-000000000001','30000000-0000-0000-0000-000000000001','owner',null),
 ('10000000-0000-0000-0000-000000000001','30000000-0000-0000-0000-000000000002','housekeeping','20000000-0000-0000-0000-000000000001'),
 ('10000000-0000-0000-0000-000000000001','30000000-0000-0000-0000-000000000003','maintenance','20000000-0000-0000-0000-000000000001');
insert into atl_private.room_types(id,org_id,property_id,name,capacity) values('40000000-0000-0000-0000-000000000001','10000000-0000-0000-0000-000000000001','20000000-0000-0000-0000-000000000001','Double',2);
insert into atl_private.rooms(id,org_id,property_id,room_type_id,label,readiness) values('50000000-0000-0000-0000-000000000001','10000000-0000-0000-0000-000000000001','20000000-0000-0000-0000-000000000001','40000000-0000-0000-0000-000000000001','204','occupied');
insert into atl_private.reservations(id,org_id,property_id,room_type_id,arrival,departure,guests,currency,total,quote,status) values('60000000-0000-0000-0000-000000000001','10000000-0000-0000-0000-000000000001','20000000-0000-0000-0000-000000000001','40000000-0000-0000-0000-000000000001',current_date,current_date+1,2,'GEL',20000,'{}','confirmed');
insert into atl_private.stays(id,org_id,property_id,room_id,reservation_id,ends_at) values('70000000-0000-0000-0000-000000000001','10000000-0000-0000-0000-000000000001','20000000-0000-0000-0000-000000000001','50000000-0000-0000-0000-000000000001','60000000-0000-0000-0000-000000000001',now()+interval '1 hour');
-- Seed one completed task with measured duration and one active overdue task.
insert into atl_private.service_tasks(org_id,property_id,room_id,stay_id,kind,status,assigned_to,rating,created_at,updated_at,completed_at)
values('10000000-0000-0000-0000-000000000001','20000000-0000-0000-0000-000000000001','50000000-0000-0000-0000-000000000001','70000000-0000-0000-0000-000000000001','cleaning','completed','30000000-0000-0000-0000-000000000002',4,now()-interval '60 minutes',now()-interval '30 minutes',now()-interval '30 minutes');
insert into atl_private.service_tasks(org_id,property_id,room_id,stay_id,kind,created_at)
values('10000000-0000-0000-0000-000000000001','20000000-0000-0000-0000-000000000001','50000000-0000-0000-0000-000000000001','70000000-0000-0000-0000-000000000001','towels',now()-interval '20 minutes');
set local role atl_operations_executor;
select set_config('atelvian.actor_id','30000000-0000-0000-0000-000000000001',true);
do $$ declare p uuid:='20000000-0000-0000-0000-000000000001'; f uuid; j jsonb; begin
 f:=(atl_private.synapse_fact_draft(p,'breakfast','en','07:00–10:00','owner fixture')->>'id')::uuid;
 perform set_config('atelvian.fixture_fact',f::text,true);
 j:=atl_private.synapse_pulse(p)->'summary';
 if (j->>'total')::integer is distinct from 2 or (j->>'overdue')::integer is distinct from 1 or (j->>'meanCompletionMinutes')::numeric is distinct from 30 or (j->>'meanRating')::numeric is distinct from 4 then raise exception 'pulse aggregate mismatch'; end if;
end $$;
reset role;
set local role atl_identity_executor;
select atl_private.vault_issue_guest('20000000-0000-0000-0000-000000000001','70000000-0000-0000-0000-000000000001',repeat('e',64));
do $$ begin
 if atl_private.synapse_guest_fact(repeat('e',64),'breakfast','en')->>'status' is distinct from 'handoff_required' then raise exception 'draft exposed'; end if;
end $$;
reset role;
set local role atl_operations_executor;
do $$ declare p uuid:='20000000-0000-0000-0000-000000000001';f uuid:=current_setting('atelvian.fixture_fact')::uuid; replacement uuid; begin
 perform atl_private.synapse_fact_decide(p,f,1,'approved');
 replacement:=(atl_private.synapse_fact_draft(p,'breakfast','en','08:00–11:00','owner revision')->>'id')::uuid;
 perform atl_private.synapse_fact_decide(p,replacement,1,'approved');
 if not exists(select 1 from atl_private.hotel_facts where id=f and state='revoked') then raise exception 'old fact not revoked'; end if;
 perform set_config('atelvian.fixture_replacement',replacement::text,true);
end $$;
reset role;
set local role atl_identity_executor;
do $$ declare j jsonb; begin
 j:=atl_private.synapse_guest_fact(repeat('e',64),'breakfast','en');
 if j->>'text' is distinct from '08:00–11:00' or j ? 'source_ref' or j->'evidence'->>'factId' is distinct from current_setting('atelvian.fixture_replacement') then raise exception 'wrong evidence or exposed source'; end if;
 if atl_private.synapse_guest_fact(repeat('e',64),'breakfast','ru')->>'status' is distinct from 'handoff_required' then raise exception 'unexpected language fallback'; end if;
end $$;
reset role;
set local role atl_operations_executor;
select atl_private.synapse_fact_decide('20000000-0000-0000-0000-000000000001',current_setting('atelvian.fixture_replacement')::uuid,2,'revoked');
reset role;
set local role atl_identity_executor;
do $$ begin
 if atl_private.synapse_guest_fact(repeat('e',64),'breakfast','en')->>'status' is distinct from 'handoff_required' then raise exception 'revoked fact exposed'; end if;
end $$;
reset role;
rollback;
