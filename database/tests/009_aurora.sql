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
do $$ declare h text:=repeat('f',64); i jsonb:=jsonb_build_object('serviceId',current_setting('atelvian.fixture_service'),'quantity',2,'version',1,'requestKey','first'); j jsonb; previous uuid; blocked boolean:=false; begin
 if jsonb_array_length(atl_private.aurora_guest(h,'catalog','{}'))<>1 then raise exception 'catalog mismatch'; end if;
 j:=atl_private.aurora_guest(h,'order',i); previous:=(j->>'id')::uuid;
 if (j->>'total')::bigint is distinct from 5000 then raise exception 'price mismatch'; end if;
 j:=atl_private.aurora_guest(h,'order',i);
 if (j->>'id')::uuid is distinct from previous or (j->>'replayed')::boolean is distinct from true then raise exception 'duplicate order'; end if;
 begin perform atl_private.aurora_guest(h,'order',i||'{"quantity":3}'::jsonb); exception when raise_exception then if sqlerrm<>'request conflict' then raise; end if; blocked:=true; end;
 if not blocked then raise exception 'conflicting replay accepted'; end if;
 perform set_config('atelvian.fixture_order',previous::text,true);
 j:=atl_private.aurora_guest(h,'order',i||'{"requestKey":"late"}'::jsonb);
 perform set_config('atelvian.late_order',j->>'id',true);
 blocked:=false;
 begin perform atl_private.aurora_guest(h,'memory_write','{"key":"pillow","value":"firm"}'); exception when raise_exception then if sqlerrm<>'consent required' then raise; end if; blocked:=true; end;
 if not blocked then raise exception 'consent bypass'; end if;
 perform atl_private.aurora_guest(h,'memory_grant','{"confirm":true}');
 j:=atl_private.aurora_guest(h,'memory_write','{"key":"pillow","value":"firm"}');
 if j->'values'->>'pillow' is distinct from 'firm' then raise exception 'preference missing'; end if;
 perform atl_private.aurora_guest(h,'memory_revoke','{}');
 if (atl_private.aurora_guest(h,'memory_read','{}')->>'consented')::boolean is distinct from false then raise exception 'revocation failed'; end if;
 perform atl_private.aurora_guest(h,'memory_grant','{"confirm":true}');
end $$;
reset role;
set local role atl_operations_executor;
select set_config('atelvian.actor_id','30000000-0000-0000-0000-000000000001',true);
do $$ declare p uuid:='20000000-0000-0000-0000-000000000001'; i uuid:=current_setting('atelvian.fixture_order')::uuid; j jsonb; begin
 perform atl_private.aurora_price(p,current_setting('atelvian.fixture_service')::uuid,1,0);
 begin perform atl_private.aurora_price(p,current_setting('atelvian.fixture_service')::uuid,1,1000); raise exception 'stale price';
 exception when raise_exception then if sqlerrm<>'catalogue conflict' then raise; end if; end;
 begin perform atl_private.aurora_price(p,current_setting('atelvian.fixture_service')::uuid,2,0); raise exception 'unchanged price';
 exception when raise_exception then if sqlerrm<>'catalogue conflict' then raise; end if; end;
 perform atl_private.aurora_transition(p,i,1,'accepted');
 perform atl_private.aurora_transition(p,i,2,'fulfilled');
 perform atl_private.aurora_transition(p,current_setting('atelvian.late_order')::uuid,1,'accepted');
 j:=atl_private.aurora_report(p);
 if (j->'byCurrency'->0->>'fulfilled_value')::bigint is distinct from 5000 or j->'cashCollected' is distinct from 'null'::jsonb then raise exception 'financial metric mismatch'; end if;
end $$;
reset role;
set local role atl_identity_executor;
select set_config('atelvian.actor_id','',true);
do $$ declare h text:=repeat('f',64); i text:=current_setting('atelvian.fixture_order'); receipts jsonb;
begin
 receipts:=atl_private.order_pulse(h,'order_history','{"bucket":"updates","page":1}');
 if receipts->'counts' is distinct from '{"all":2,"open":1,"resolved":1,"updates":2}'::jsonb
  or exists(select from jsonb_array_elements(receipts->'rows') x where x ?| array['org_id','property_id','service_id','stay_id','request_key'])
  then raise exception 'guest history scope'; end if;
 receipts:=atl_private.order_pulse(h,'order_inbox','{}');
 if jsonb_array_length(receipts)<>2 or exists(
  select 1 from jsonb_array_elements(receipts) x where x-'{id,name,version,status}'::text[]<>'{}'::jsonb
 ) then raise exception 'notice scope'; end if;
 begin perform atl_private.order_pulse(h,'order_read',jsonb_build_object('orderId',i,'version',2)); raise exception 'stale receipt';
 exception when raise_exception then if sqlerrm<>'refresh inbox' then raise; end if; end;
 perform atl_private.order_pulse(h,'order_read',jsonb_build_object('orderId',i,'version',3));
 perform atl_private.order_pulse(h,'order_read',jsonb_build_object('orderId',i,'version',3));
 if atl_private.order_pulse(h,'order_inbox','{}')#>>'{0,id}' is distinct from current_setting('atelvian.late_order') then
  raise exception 'receipt leaked'; end if;
end $$;
reset role;
update atl_private.stays set state='checked_out',checked_out_at=now() where id='70000000-0000-0000-0000-000000000001';
set local role atl_identity_executor;
do $$ begin
 perform atl_private.order_pulse(repeat('f',64),'order_inbox','{}'); raise exception 'departed inbox';
exception when raise_exception then if sqlerrm<>'access denied' then raise; end if;
end $$;
reset role;
select set_config('atelvian.actor_id','30000000-0000-0000-0000-000000000001',true);
do $$ begin if exists(select 1 from atl_private.stay_preferences where stay_id='70000000-0000-0000-0000-000000000001') then raise exception 'checkout retention failed'; end if; end $$;
set local role atl_operations_executor;
do $$ declare p uuid:='20000000-0000-0000-0000-000000000001'; i uuid:=current_setting('atelvian.late_order')::uuid;
begin
 perform atl_private.aurora_transition(p,i,2,'fulfilled');
 begin perform atl_private.aurora_transition(p,i,2,'cancelled'); raise exception 'stale decision';
 exception when raise_exception then if sqlerrm<>'order conflict' then raise; end if; end;
end $$;
reset role;
do $$ begin
 if (select count(*) from atl_private.audit_events where action='catalog.repriced'
  and property_id='20000000-0000-0000-0000-000000000001')<>1 then raise exception 'price log mismatch'; end if;
 if (select count(*) from atl_private.audit_events where property_id='20000000-0000-0000-0000-000000000001'
  and action in ('catalog.created','order.accepted','order.fulfilled','order.cancelled'))<>5 then
  raise exception 'service decision audit mismatch';
 end if;
end $$;
rollback;
