-- Privileged disposable cluster only. All fixture data rolled back.
begin;
insert into atl_private.organizations(id,name) values('10000000-0000-0000-0000-000000000001','A');
insert into atl_private.properties(id,org_id,name,city,country,currency,timezone,locale,room_count) values('20000000-0000-0000-0000-000000000001','10000000-0000-0000-0000-000000000001','A','Test','GE','GEL','UTC','en',2);
insert into atl_private.memberships(org_id,user_id,role,property_id) values
 ('10000000-0000-0000-0000-000000000001','30000000-0000-0000-0000-000000000001','owner',null),
 ('10000000-0000-0000-0000-000000000001','30000000-0000-0000-0000-000000000002','housekeeping','20000000-0000-0000-0000-000000000001'),
 ('10000000-0000-0000-0000-000000000001','30000000-0000-0000-0000-000000000003','maintenance','20000000-0000-0000-0000-000000000001');
insert into atl_private.room_types(id,org_id,property_id,name,capacity) values('40000000-0000-0000-0000-000000000001','10000000-0000-0000-0000-000000000001','20000000-0000-0000-0000-000000000001','Double',2);
insert into atl_private.rooms(id,org_id,property_id,room_type_id,label,readiness) values('50000000-0000-0000-0000-000000000001','10000000-0000-0000-0000-000000000001','20000000-0000-0000-0000-000000000001','40000000-0000-0000-0000-000000000001','204','occupied');
insert into atl_private.reservations(id,org_id,property_id,room_type_id,arrival,departure,guests,currency,total,quote,status) values('60000000-0000-0000-0000-000000000001','10000000-0000-0000-0000-000000000001','20000000-0000-0000-0000-000000000001','40000000-0000-0000-0000-000000000001',current_date-1,current_date,2,'GEL',20000,'{}','confirmed');
insert into atl_private.stays(id,org_id,property_id,room_id,reservation_id,ends_at) values('70000000-0000-0000-0000-000000000001','10000000-0000-0000-0000-000000000001','20000000-0000-0000-0000-000000000001','50000000-0000-0000-0000-000000000001','60000000-0000-0000-0000-000000000001',now()+interval '3 hours');
insert into atl_private.rooms(id,org_id,property_id,room_type_id,label,readiness) values('50000000-0000-0000-0000-000000000002','10000000-0000-0000-0000-000000000001','20000000-0000-0000-0000-000000000001','40000000-0000-0000-0000-000000000001','205','occupied');
insert into atl_private.reservations(id,org_id,property_id,room_type_id,arrival,departure,guests,currency,total,quote,status) values('60000000-0000-0000-0000-000000000002','10000000-0000-0000-0000-000000000001','20000000-0000-0000-0000-000000000001','40000000-0000-0000-0000-000000000001',current_date,current_date+1,2,'GEL',20000,'{}','confirmed');
insert into atl_private.stays(id,org_id,property_id,room_id,reservation_id,ends_at) values('70000000-0000-0000-0000-000000000002','10000000-0000-0000-0000-000000000001','20000000-0000-0000-0000-000000000001','50000000-0000-0000-0000-000000000002','60000000-0000-0000-0000-000000000002',now()+interval '3 hours');
set local role atl_identity_executor;
select set_config('atelvian.actor_id','30000000-0000-0000-0000-000000000001',true);
select atl_private.vault_issue_guest('20000000-0000-0000-0000-000000000001','70000000-0000-0000-0000-000000000001',repeat('a',64));
select set_config('atelvian.actor_id','',true);
do $$ declare h text:=repeat('a',64); v jsonb; slot bigint; j jsonb;
begin
 v:=atl_private.guest_pulse(h,'view','{}');
 if jsonb_array_length(v->'slots') not between 4 and 5 then raise exception 'outside stay'; end if;
 slot:=(v#>>'{slots,2}')::bigint;
 begin perform atl_private.guest_pulse(h,'schedule',jsonb_build_object('slot',slot+86400)); raise exception 'late';
 exception when raise_exception then if sqlerrm<>'invalid window' then raise; end if; end;
 perform atl_private.flow_guest(h,'dnd','{"enabled":true,"version":1}');
 begin perform atl_private.guest_pulse(h,'schedule',jsonb_build_object('slot',slot)); raise exception 'privacy bypass';
 exception when raise_exception then if sqlerrm<>'visit unavailable' then raise; end if; end;
 perform atl_private.flow_guest(h,'dnd','{"enabled":false,"version":2}');
 j:=atl_private.guest_pulse(h,'schedule',jsonb_build_object('slot',slot));
 perform set_config('atelvian.test_visit',j->>'id',true);
 begin perform atl_private.guest_pulse(h,'schedule',jsonb_build_object('slot',slot)); raise exception 'duplicate';
 exception when unique_violation then null; end;
 perform atl_private.guest_pulse(h,'read',jsonb_build_object('taskId',j->>'id','version',1));
end $$;
set local role atl_operations_executor;
select set_config('atelvian.actor_id','30000000-0000-0000-0000-000000000001',true);
do $$ declare t uuid:=current_setting('atelvian.test_visit')::uuid;
 p uuid:='20000000-0000-0000-0000-000000000001'; w uuid:='30000000-0000-0000-0000-000000000002';
begin
 perform atl_private.flow_assign(p,t,w,1);
 if atl_private.unity_team(p)#>>'{tasks,0,visit}' is null then raise exception 'missing visit'; end if;
 begin
  insert into atl_private.service_tasks(org_id,property_id,room_id,stay_id,kind,status,assigned_to,visit_at)
   select org_id,p,'50000000-0000-0000-0000-000000000002','70000000-0000-0000-0000-000000000002',
    'cleaning','assigned',w,visit_at from atl_private.service_tasks where id=t;
  raise exception 'overlapping worker windows';
 exception when unique_violation then null; end;
 perform set_config('atelvian.actor_id',w::text,true);
 perform atl_private.flow_advance(p,t,2,'accepted');
 begin perform atl_private.flow_advance(p,t,3,'in_progress'); raise exception 'early entry';
 exception when raise_exception then if sqlerrm<>'visit unavailable' then raise; end if; end;
 begin perform atl_private.flow_cancel_visit(p,t,3); raise exception 'worker cancelled';
 exception when raise_exception then if sqlerrm<>'access denied' then raise; end if; end;
end $$;
set local role atl_identity_executor;
select set_config('atelvian.actor_id','',true);
do $$ declare h text:=repeat('a',64); t uuid:=current_setting('atelvian.test_visit')::uuid; j jsonb; slot bigint;
begin
 j:=atl_private.guest_pulse(h,'view','{}');
 if j#>>'{requests,0,read}' is distinct from 'false' then raise exception 'missing confirmation'; end if;
 begin perform atl_private.guest_pulse(h,'unschedule',jsonb_build_object('taskId',t,'version',1)); raise exception 'stale';
 exception when raise_exception then if sqlerrm<>'visit conflict' then raise; end if; end;
 perform atl_private.guest_pulse(h,'unschedule',jsonb_build_object('taskId',t,'version',3));
 if atl_private.guest_pulse(h,'view','{}')#>>'{requests,0,guestCancelled}' is distinct from 'true' then raise exception 'cancel failed'; end if;
 slot:=(j#>>'{slots,2}')::bigint;
 j:=atl_private.guest_pulse(h,'schedule',jsonb_build_object('slot',slot));
 perform set_config('atelvian.test_visit',j->>'id',true);
end $$;
set local role atl_operations_executor;
select set_config('atelvian.actor_id','30000000-0000-0000-0000-000000000001',true);
select atl_private.flow_cancel_visit('20000000-0000-0000-0000-000000000001',current_setting('atelvian.test_visit')::uuid,1);
-- A different active stay at the same hotel cannot see or acknowledge this order.
set local role atl_operations_executor;
select set_config('atelvian.actor_id','30000000-0000-0000-0000-000000000001',true);
select set_config('atelvian.tea',atl_private.aurora_service('20000000-0000-0000-0000-000000000001','Tea','dining',250)->>'id',true);
set local role atl_identity_executor;
select atl_private.vault_issue_guest('20000000-0000-0000-0000-000000000001','70000000-0000-0000-0000-000000000002',repeat('b',64));
select set_config('atelvian.actor_id','',true);
select set_config('atelvian.test_order',atl_private.aurora_guest(repeat('a',64),'order',
 jsonb_build_object('serviceId',current_setting('atelvian.tea'),'quantity',1,'version',1,'requestKey','trial'))->>'id',true);
set local role atl_operations_executor;
select set_config('atelvian.actor_id','30000000-0000-0000-0000-000000000001',true);
select atl_private.aurora_transition('20000000-0000-0000-0000-000000000001',current_setting('atelvian.test_order')::uuid,1,'accepted');
set local role atl_identity_executor;
select set_config('atelvian.actor_id','',true);
do $$ declare i uuid:=current_setting('atelvian.test_order')::uuid;
begin
 if atl_private.order_pulse(repeat('b',64),'order_inbox','{}') is distinct from '[]'::jsonb then raise exception 'foreign inbox'; end if;
 begin perform atl_private.order_pulse(repeat('b',64),'order_read',jsonb_build_object('orderId',i,'version',2));
  raise exception 'foreign receipt';
 exception when raise_exception then if sqlerrm<>'refresh inbox' then raise; end if; end;
 begin insert into atl_private.order_reads values(i,2); raise exception 'foreign receipt grant';
 exception when insufficient_privilege then null; end;
 if jsonb_array_length(atl_private.order_pulse(repeat('a',64),'order_inbox','{}'))<>1 then raise exception 'lost notice'; end if;
end $$;
-- Consent is scoped to one stay, even if the hotel and device session change.
do $$ declare a text:=repeat('a',64); b text:=repeat('b',64);
begin
 perform atl_private.aurora_guest(a,'memory_grant','{"confirm":true}');
 perform atl_private.aurora_guest(a,'memory_write','{"key":"language","value":"ru"}');
 if atl_private.aurora_guest(b,'memory_read','{}') is distinct from '{"consented":false,"values":{}}'::jsonb then
  raise exception 'personal choice visible in another stay';
 end if;
 begin perform atl_private.aurora_guest(b,'memory_write','{"key":"language","value":"en"}'); raise exception 'shared consent';
 exception when raise_exception then if sqlerrm<>'consent required' then raise; end if; end;
 perform atl_private.aurora_guest(b,'memory_revoke','{}');
 if atl_private.aurora_guest(a,'memory_read','{}')#>>'{values,language}' is distinct from 'ru' then
  raise exception 'foreign delete';
 end if;
end $$;
-- A scheduled visit cannot follow the room into the next stay.
set local role atl_identity_executor;
select set_config('atelvian.actor_id','',true);
do $$ declare h text:=repeat('a',64); j jsonb;
begin
 j:=atl_private.guest_pulse(h,'schedule',jsonb_build_object('slot',(atl_private.guest_pulse(h,'view','{}')#>>'{slots,2}')::bigint));
 perform set_config('atelvian.test_visit',j->>'id',true);
end $$;
set local role atl_operations_executor;
select set_config('atelvian.actor_id','30000000-0000-0000-0000-000000000001',true);
select atl_private.check_out_reserved_room('20000000-0000-0000-0000-000000000001','60000000-0000-0000-0000-000000000001',1);
do $$ begin
 if (select status from atl_private.service_tasks where id=current_setting('atelvian.test_visit')::uuid) is distinct from 'cancelled' then
  raise exception 'appointment survived checkout';
 end if;
end $$;
set local role atl_identity_executor;
select set_config('atelvian.actor_id','',true);
do $$ begin
 begin perform atl_private.guest_pulse(repeat('a',64),'schedule','{}'); raise exception 'revoked schedule';
 exception when raise_exception then if sqlerrm<>'access denied' then raise; end if; end;
 begin perform atl_private.aurora_guest(repeat('a',64),'orders','{}'); raise exception 'revoked order history';
 exception when raise_exception then if sqlerrm<>'access denied' then raise; end if; end;
end $$;
reset role;
do $$ begin
 if exists(select from atl_private.stay_preferences where stay_id='70000000-0000-0000-0000-000000000001') then
  raise exception 'preferences survived checkout';
 end if;
end $$;
rollback;
