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
insert into atl_private.memberships(org_id,user_id,role,property_id) values
 ('10000000-0000-0000-0000-000000000001','30000000-0000-0000-0000-000000000004','housekeeping','20000000-0000-0000-0000-000000000001');
insert into atl_private.service_tasks(id,org_id,property_id,room_id,kind)
 select '60000000-0000-0000-0000-000000000002',org_id,property_id,id,'towels' from atl_private.rooms where id='50000000-0000-0000-0000-000000000001';
set local role atl_operations_executor;
do $$ declare
 p uuid:='20000000-0000-0000-0000-000000000001'; t uuid:='60000000-0000-0000-0000-000000000002';
 mgr uuid:='30000000-0000-0000-0000-000000000001'; outgoing uuid:='30000000-0000-0000-0000-000000000002';
 tech uuid:='30000000-0000-0000-0000-000000000003'; incoming uuid:='30000000-0000-0000-0000-000000000004';
 j jsonb;
begin
 perform set_config('atelvian.actor_id',mgr::text,true);
 perform atl_private.flow_assign(p,t,outgoing,1);
 perform set_config('atelvian.actor_id',outgoing::text,true);
 perform atl_private.flow_advance(p,t,2,'accepted');
 begin perform atl_private.flow_handoff(p,t,incoming,3); raise exception 'worker transfer';
 exception when raise_exception then if sqlerrm<>'access denied' then raise; end if; end;
 perform set_config('atelvian.actor_id',mgr::text,true);
 begin perform atl_private.flow_handoff(p,t,tech,3); raise exception 'wrong department';
 exception when raise_exception then if sqlerrm<>'access denied' then raise; end if; end;
 begin perform atl_private.flow_handoff(gen_random_uuid(),t,incoming,3); raise exception 'cross hotel';
 exception when raise_exception then if sqlerrm<>'access denied' then raise; end if; end;
 begin perform atl_private.flow_handoff(p,t,outgoing,3); raise exception 'same worker';
 exception when raise_exception then if sqlerrm<>'task conflict' then raise; end if; end;
 j:=atl_private.flow_handoff(p,t,incoming,3);
 if j->>'status' is distinct from 'assigned' or atl_private.unity_team(p)#>>'{tasks,0,assignedTo}' is distinct from incoming::text then raise exception 'projection'; end if;
 begin perform atl_private.flow_handoff(p,t,outgoing,3); raise exception 'stale transfer';
 exception when raise_exception then if sqlerrm<>'task conflict' then raise; end if; end;
 perform set_config('atelvian.actor_id',outgoing::text,true);
 if atl_private.unity_team(p)->'tasks'<>'[]'::jsonb then raise exception 'old assignment'; end if;
 perform set_config('atelvian.actor_id',incoming::text,true);
 if atl_private.unity_team(p)#>>'{tasks,0,handedOver}' is distinct from 'true' then raise exception 'missing handoff'; end if;
 begin perform atl_private.flow_advance(p,t,4,'in_progress'); raise exception 'acceptance skipped';
 exception when raise_exception then if sqlerrm<>'task conflict' then raise; end if; end;
 perform atl_private.flow_advance(p,t,4,'accepted');
 perform atl_private.flow_advance(p,t,5,'in_progress');
 perform set_config('atelvian.actor_id',mgr::text,true);
 begin perform atl_private.flow_handoff(p,t,outgoing,6); raise exception 'interrupted service';
 exception when raise_exception then if sqlerrm<>'task conflict' then raise; end if; end;
end $$;
reset role;
do $$ begin
 if (select count(*) from atl_private.audit_events where action='task.handoff')<>1 then raise exception 'missing audit'; end if;
end $$;
rollback;
