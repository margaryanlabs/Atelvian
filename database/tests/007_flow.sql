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
set local role atl_identity_executor;
select set_config('atelvian.actor_id','30000000-0000-0000-0000-000000000001',true);
select atl_private.vault_issue_guest('20000000-0000-0000-0000-000000000001','70000000-0000-0000-0000-000000000001',repeat('a',64));
select set_config('atelvian.actor_id','',true);
do $$ declare j jsonb; blocked boolean:=false; begin
 if atl_private.flow_guest(repeat('a',64),'view','{}')->'room'->>'label' is distinct from '204' then raise exception 'guest view failed'; end if;
 perform atl_private.flow_guest(repeat('a',64),'dnd','{"enabled":true,"version":1}');
 begin perform atl_private.flow_guest(repeat('a',64),'request','{"kind":"cleaning"}'); exception when raise_exception then if sqlerrm<>'invalid request' then raise; end if; blocked:=true; end;
 if not blocked then raise exception 'DND bypass'; end if;
 perform atl_private.flow_guest(repeat('a',64),'dnd','{"enabled":false,"version":2}');
 j:=atl_private.flow_guest(repeat('a',64),'request','{"kind":"cleaning"}');
 if atl_private.guest_pulse(repeat('a',64),'view','{}')#>>'{requests,0,read}' is distinct from 'false' then raise exception 'missing notice'; end if;
 perform atl_private.guest_pulse(repeat('a',64),'read',jsonb_build_object('taskId',j->>'id','version',1));
 perform atl_private.guest_pulse(repeat('a',64),'read',jsonb_build_object('taskId',j->>'id','version',1));
 if atl_private.guest_pulse(repeat('a',64),'view','{}')#>>'{requests,0,read}' is distinct from 'true' then raise exception 'missing receipt'; end if;
 perform set_config('atelvian.fixture_task',j->>'id',true);
end $$;
reset role;
set local role atl_operations_executor;
select set_config('atelvian.actor_id','30000000-0000-0000-0000-000000000001',true);
do $$ declare p uuid:='20000000-0000-0000-0000-000000000001'; t uuid:=current_setting('atelvian.fixture_task')::uuid; blocked boolean:=false; begin
 begin perform atl_private.flow_assign(p,t,'30000000-0000-0000-0000-000000000003',1); exception when raise_exception then if sqlerrm<>'access denied' then raise; end if; blocked:=true; end;
 if not blocked then raise exception 'wrong department accepted'; end if;
 perform atl_private.flow_assign(p,t,'30000000-0000-0000-0000-000000000002',1);
end $$;
select set_config('atelvian.actor_id','30000000-0000-0000-0000-000000000002',true);
do $$ declare p uuid:='20000000-0000-0000-0000-000000000001'; t uuid:=current_setting('atelvian.fixture_task')::uuid; begin
 perform atl_private.flow_advance(p,t,2,'accepted');
 perform atl_private.flow_advance(p,t,3,'in_progress');
 perform atl_private.flow_advance(p,t,4,'completed');
 if not exists(select 1 from atl_private.service_tasks where id=t and completed_at is not null) then raise exception 'missing completion'; end if;
end $$;
reset role;
set local role atl_identity_executor;
select set_config('atelvian.actor_id','',true);
do $$ declare t uuid:=current_setting('atelvian.fixture_task')::uuid; j jsonb; blocked boolean:=false; begin
 if atl_private.guest_pulse(repeat('a',64),'view','{}')#>>'{requests,0,read}' is distinct from 'false' then raise exception 'lost completion notice'; end if;
 begin
  perform atl_private.guest_pulse(repeat('a',64),'read',jsonb_build_object('taskId',t,'version',1));
  raise exception 'stale acknowledgement';
 exception when raise_exception then if sqlerrm<>'refresh inbox' then raise; end if; end;
 perform atl_private.guest_pulse(repeat('a',64),'read',jsonb_build_object('taskId',t,'version',5));
 j:=atl_private.flow_guest(repeat('a',64),'rate',jsonb_build_object('taskId',t,'rating',5,'version',5));
 if (j->>'rating')::integer is distinct from 5 then raise exception 'rating failed'; end if;
 if atl_private.guest_pulse(repeat('a',64),'view','{}')#>>'{requests,0,read}' is distinct from 'true' then raise exception 'duplicate after rating'; end if;
 begin perform atl_private.guest_pulse(repeat('b',64),'view','{}'); exception when raise_exception then if sqlerrm<>'access denied' then raise; end if; blocked:=true; end;
 if not blocked then raise exception 'unknown token accepted'; end if;
end $$;
-- The stay, service and room come from the completed task, never the form.
do $$ declare t uuid:=current_setting('atelvian.fixture_task')::uuid;
 arg jsonb:=jsonb_build_object('taskId',t,'version',6,'kind','maintenance','roomId',gen_random_uuid());
 h text:=repeat('a',64); j jsonb; follow uuid;
begin
 begin perform atl_private.guest_pulse(h,'recover',arg||'{"version":5}'); raise exception 'stale version';
 exception when raise_exception then if sqlerrm<>'refresh service' then raise; end if; end;
 begin perform atl_private.guest_pulse(h,'recover',arg||jsonb_build_object('taskId',gen_random_uuid())); raise exception 'unknown task';
 exception when raise_exception then if sqlerrm<>'refresh service' then raise; end if; end;
 perform atl_private.flow_guest(h,'dnd','{"enabled":true,"version":3}');
 begin perform atl_private.guest_pulse(h,'recover',arg); raise exception 'DND bypass';
 exception when raise_exception then if sqlerrm<>'refresh service' then raise; end if; end;
 perform atl_private.flow_guest(h,'dnd','{"enabled":false,"version":4}');
 follow:=(atl_private.guest_pulse(h,'recover',arg)->>'id')::uuid;
 perform set_config('atelvian.fixture_followup',follow::text,true);
 j:=atl_private.guest_pulse(h,'view','{}')->'requests';
 if jsonb_array_length(j)<>2 or not j @> '[{"rating":5,"followedUp":true,"read":true},{"kind":"cleaning","status":"requested","recovery":true,"read":false}]' then
  raise exception 'guest follow-up projection'; end if;
end $$;
reset role;
set local role atl_operations_executor;
do $$ declare p uuid:='20000000-0000-0000-0000-000000000001';
 t uuid:=current_setting('atelvian.fixture_followup')::uuid;
 w uuid:='30000000-0000-0000-0000-000000000002';
begin
 perform set_config('atelvian.actor_id','30000000-0000-0000-0000-000000000001',true);
 if atl_private.unity_team(p)#>>'{tasks,0,recovery}' is distinct from 'true' then raise exception 'missing follow-up'; end if;
 perform atl_private.flow_assign(p,t,w,1);
 perform set_config('atelvian.actor_id',w::text,true);
 perform atl_private.flow_advance(p,t,2,'accepted');
 perform atl_private.flow_advance(p,t,3,'in_progress');
 perform atl_private.flow_advance(p,t,4,'completed');
end $$;
reset role;
set local role atl_identity_executor;
select set_config('atelvian.actor_id','',true);
do $$ begin
 perform atl_private.guest_pulse(repeat('a',64),'recover',jsonb_build_object('taskId',current_setting('atelvian.fixture_task'),'version',6));
 raise exception 'duplicate after follow-up completed';
exception when raise_exception then if sqlerrm<>'refresh service' then raise; end if; end $$;
reset role;
update atl_private.stays set state='checked_out',checked_out_at=now() where id='70000000-0000-0000-0000-000000000001';
set local role atl_identity_executor;
do $$ declare blocked boolean:=false; begin
 begin perform atl_private.guest_pulse(repeat('a',64),'view','{}'); exception when raise_exception then if sqlerrm<>'access denied' then raise; end if; blocked:=true; end;
 if not blocked then raise exception 'closed stay accepted'; end if;
end $$;
reset role;
rollback;
