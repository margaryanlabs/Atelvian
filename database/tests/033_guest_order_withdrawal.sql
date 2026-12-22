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
set local role atl_operations_executor;
select set_config('atelvian.actor_id','30000000-0000-0000-0000-000000000001',true);
select set_config('atelvian.fixture_service',atl_private.aurora_service('20000000-0000-0000-0000-000000000001','Breakfast','dining',2500)->>'id',true);
reset role;
set local role atl_identity_executor;
select atl_private.vault_issue_guest('20000000-0000-0000-0000-000000000001','70000000-0000-0000-0000-000000000001',repeat('f',64));
select set_config('atelvian.actor_id','',true);
do $$ declare h text:=repeat('f',64); item uuid; i jsonb; begin
 i:=jsonb_build_object('serviceId',current_setting('atelvian.fixture_service'),'quantity',2,'version',1,'requestKey','basket');
 item:=(atl_private.aurora_guest(h,'order',i)->>'id')::uuid;
 begin perform atl_private.withdraw_order(h,item,2); raise exception 'stale';
 exception when raise_exception then if sqlerrm<>'order conflict' then raise; end if; end;
 begin perform atl_private.withdraw_order(repeat('d',64),item,1); raise exception 'other guest';
 exception when raise_exception then if sqlerrm<>'access denied' then raise; end if; end;
 begin update atl_private.service_orders set status='accepted' where id=item; raise exception 'broad status grant';
 exception when insufficient_privilege then null; end;
 if atl_private.withdraw_order(h,item,1) is distinct from '{"page":1}'::jsonb then raise exception 'receipt page'; end if;
 if not exists(select from atl_private.service_orders where id=item and status='cancelled' and guest_cancelled
  and quantity=2 and unit_price=2500 and version=2) then raise exception 'changed receipt'; end if;
 begin perform atl_private.withdraw_order(h,item,1); raise exception 'duplicate';
 exception when raise_exception then if sqlerrm<>'order conflict' then raise; end if; end;
 if atl_private.order_pulse(h,'order_summary','{}')->>'total' is distinct from '0' then raise exception 'own notice'; end if;
 perform set_config('atelvian.fixture_order',item::text,true);
end $$;
set local role atl_operations_executor;
select set_config('atelvian.actor_id','30000000-0000-0000-0000-000000000001',true);
do $$ begin
 perform atl_private.aurora_transition('20000000-0000-0000-0000-000000000001',current_setting('atelvian.fixture_order')::uuid,1,'accepted');
 raise exception 'accepted a withdrawn order';
exception when raise_exception then if sqlerrm<>'order conflict' then raise; end if; end $$;
rollback;
