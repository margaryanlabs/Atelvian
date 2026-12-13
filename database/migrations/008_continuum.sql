-- Candidate: trusted operations executor; no login or browser grants.
begin;
create role atl_operations_executor nologin noinherit nobypassrls;
grant usage on schema atl_private to atl_operations_executor;
grant select on atl_private.memberships,atl_private.properties,atl_private.room_types,atl_private.rooms,atl_private.nightly_rates,atl_private.reservations,atl_private.room_nights,atl_private.cash_receipts,atl_private.stays,atl_private.service_tasks to atl_operations_executor;
grant insert on atl_private.room_types,atl_private.rooms,atl_private.nightly_rates,atl_private.reservations,atl_private.room_nights,atl_private.cash_receipts,atl_private.stays,atl_private.service_tasks to atl_operations_executor;
grant update on atl_private.rooms,atl_private.nightly_rates,atl_private.reservations,atl_private.stays,atl_private.service_tasks to atl_operations_executor;
grant delete on atl_private.room_nights to atl_operations_executor;
grant execute on function atl_private.actor_id(),atl_private.has_role(uuid,uuid,text[]),atl_private.confirm_reservation(uuid,uuid,integer),atl_private.cancel_unpaid_reservation(uuid,uuid,integer),atl_private.record_cash(uuid,uuid,integer,text,bigint),atl_private.check_in_reserved_room(uuid,uuid,uuid,integer,timestamptz),atl_private.check_out_reserved_room(uuid,uuid,integer) to atl_operations_executor;
create policy continuum_type_insert on atl_private.room_types for insert to atl_operations_executor with check(atl_private.has_role(org_id,property_id,array['owner','manager']));
create policy continuum_room_insert on atl_private.rooms for insert to atl_operations_executor with check(atl_private.has_role(org_id,property_id,array['owner','manager']));
create policy continuum_rate_insert on atl_private.nightly_rates for insert to atl_operations_executor with check(atl_private.has_role(org_id,property_id,array['owner','manager']));
create policy continuum_rate_update on atl_private.nightly_rates for update to atl_operations_executor using(atl_private.has_role(org_id,property_id,array['owner','manager'])) with check(atl_private.has_role(org_id,property_id,array['owner','manager']));
create policy continuum_booking_insert on atl_private.reservations for insert to atl_operations_executor with check(atl_private.has_role(org_id,property_id,array['owner','manager','reception']));
alter table atl_private.reservations add column request_key text check(length(trim(request_key)) between 1 and 120);
alter table atl_private.reservations add column channel text not null default 'unknown' check(channel in ('direct_website','direct_phone','walk_in','ota','other','unknown'));
alter table atl_private.reservations add column request_payload jsonb;
create unique index reservation_request_unique on atl_private.reservations(property_id,request_key) where request_key is not null;
-- Fixed native workflow: physical room count is authoritative, no external PMS
-- connection is activated by these functions.
create function atl_private.continuum_add_type(p uuid,n text,cap integer,rate bigint) returns jsonb
language plpgsql security invoker set search_path=pg_catalog,atl_private as $$
declare o uuid; t atl_private.room_types%rowtype;
begin
 select org_id into o from atl_private.properties where id=p;
 if not found or not atl_private.has_role(o,p,array['owner','manager']) then raise exception 'access denied'; end if;
 if n is null or length(trim(n)) not between 1 and 100 or cap is null or cap not between 1 and 20 or rate is null or rate not between 0 and 100000000 then raise exception 'invalid room type'; end if;
 perform pg_advisory_xact_lock(hashtextextended('property:'||p::text,0));
 if exists(select 1 from atl_private.room_types where property_id=p and lower(name)=lower(trim(n))) then raise exception 'duplicate type'; end if;
 insert into atl_private.room_types(org_id,property_id,name,capacity,base_rate) values(o,p,trim(n),cap,rate) returning * into t;
 return jsonb_build_object('id',t.id,'name',t.name,'capacity',t.capacity,'baseRate',t.base_rate);
end $$;
create function atl_private.continuum_add_room(p uuid,t uuid,n text) returns jsonb
language plpgsql security invoker set search_path=pg_catalog,atl_private as $$
declare o uuid; lim int; r atl_private.rooms%rowtype;
begin
 select org_id,room_count into o,lim from atl_private.properties where id=p;
 if not found or not atl_private.has_role(o,p,array['owner','manager']) then raise exception 'access denied'; end if;
 if n is null or length(trim(n)) not between 1 and 80 then raise exception 'invalid room label'; end if;
 perform pg_advisory_xact_lock(hashtextextended('property:'||p::text,0));
 if not exists(select 1 from atl_private.room_types where id=t and property_id=p and org_id=o) then raise exception 'access denied'; end if;
 if (select count(*) from atl_private.rooms where property_id=p)>=lim then raise exception 'inventory limit'; end if;
 insert into atl_private.rooms(org_id,property_id,room_type_id,label) values(o,p,t,trim(n)) returning * into r;
 return jsonb_build_object('id',r.id,'label',r.label,'typeId',r.room_type_id,'readiness',r.readiness,'version',r.version);
end $$;
create function atl_private.continuum_inspect(p uuid,r uuid,expected integer) returns jsonb
language plpgsql security invoker set search_path=pg_catalog,atl_private as $$
declare rm atl_private.rooms%rowtype;
begin
 select * into rm from atl_private.rooms where id=r and property_id=p for update;
 if not found or not atl_private.has_role(rm.org_id,p,array['owner','manager','reception']) then raise exception 'access denied'; end if;
 if rm.version is distinct from expected or rm.readiness<>'inspection_required' or exists(select 1 from atl_private.stays where room_id=r and state='active') or exists(select 1 from atl_private.service_tasks where room_id=r and status in ('requested','assigned','accepted','in_progress')) then raise exception 'inspection conflict'; end if;
 update atl_private.rooms set readiness='ready',version=version+1 where id=r returning * into rm;
 return jsonb_build_object('id',r,'readiness',rm.readiness,'version',rm.version);
end $$;
create function atl_private.continuum_set_rate(p uuid,t uuid,d date,rate bigint) returns boolean
language plpgsql security invoker set search_path=pg_catalog,atl_private as $$
declare o uuid;
begin
 select org_id into o from atl_private.room_types where id=t and property_id=p;
 if not found or not atl_private.has_role(o,p,array['owner','manager']) then raise exception 'access denied'; end if;
 if d is null or rate is null or rate not between 0 and 100000000 then raise exception 'invalid rate'; end if;
 perform pg_advisory_xact_lock(hashtextextended(t::text,0));
 insert into atl_private.nightly_rates(org_id,property_id,room_type_id,night,amount) values(o,p,t,d,rate)
 on conflict(room_type_id,night) do update set amount=excluded.amount;
 return true;
end $$;
create function atl_private.continuum_request(p uuid,t uuid,a date,d date,g integer,k text,ch text) returns jsonb
language plpgsql security invoker set search_path=pg_catalog,atl_private as $$
declare rt atl_private.room_types%rowtype; r atl_private.reservations%rowtype; cur char(3); tz text; nights jsonb; cost bigint; payload jsonb;
begin
 select * into rt from atl_private.room_types where id=t and property_id=p;
 if not found or not atl_private.has_role(rt.org_id,p,array['owner','manager','reception']) then raise exception 'access denied'; end if;
 if k is null or length(trim(k)) not between 1 and 120 or a is null or d is null or d-a not between 1 and 90 or g is null or g not between 1 and rt.capacity or ch is null or ch not in ('direct_website','direct_phone','walk_in','ota','other','unknown') then raise exception 'invalid request'; end if;
 k:=trim(k);
 payload:=jsonb_build_object('typeId',t,'arrival',a,'departure',d,'guests',g,'channel',ch);
 perform pg_advisory_xact_lock(hashtextextended('request:'||p::text||':'||k,0));
 select * into r from atl_private.reservations where property_id=p and request_key=k;
 if found then
  if r.request_payload is distinct from payload then raise exception 'request identity conflict'; end if;
  return jsonb_build_object('id',r.id,'status',r.status,'version',r.version,'total',r.total,'paid',r.paid,'currency',r.currency,'quote',r.quote,'replayed',true);
 end if;
 select currency,timezone into cur,tz from atl_private.properties where id=p;
 if a<(now() at time zone tz)::date then raise exception 'past arrival'; end if;
 perform pg_advisory_xact_lock(hashtextextended(t::text,0));
 select jsonb_agg(jsonb_build_object('date',a+i,'amount',coalesce(n.amount,rt.base_rate)) order by i),sum(coalesce(n.amount,rt.base_rate))
 into nights,cost from generate_series(0,d-a-1) as days(i)
 left join atl_private.nightly_rates n on n.room_type_id=t and n.night=a+i;
 insert into atl_private.reservations(org_id,property_id,room_type_id,arrival,departure,guests,currency,total,quote,request_key,channel,request_payload)
 values(rt.org_id,p,t,a,d,g,cur,cost,jsonb_build_object('nightly',nights,'total',cost,'currency',cur),k,ch,payload) returning * into r;
 return jsonb_build_object('id',r.id,'status',r.status,'version',r.version,'total',r.total,'paid',r.paid,'currency',r.currency,'quote',r.quote,'replayed',false);
end $$;
create function atl_private.continuum_list(p uuid) returns jsonb
language plpgsql stable security invoker set search_path=pg_catalog,atl_private as $$
declare o uuid;
begin
 select org_id into o from atl_private.properties where id=p;
 if not found or not atl_private.has_role(o,p,array['owner','manager','reception','accountant']) then raise exception 'access denied'; end if;
 return coalesce((select jsonb_agg(jsonb_build_object('id',id,'typeId',room_type_id,'arrival',arrival,'departure',departure,'guests',guests,'status',status,'version',version,'total',total,'paid',paid,'currency',currency,'channel',channel) order by created_at desc,id) from (select * from atl_private.reservations where property_id=p order by created_at desc,id limit 500) r),'[]'::jsonb);
end $$;
revoke all on function atl_private.continuum_add_type(uuid,text,integer,bigint),atl_private.continuum_add_room(uuid,uuid,text),atl_private.continuum_inspect(uuid,uuid,integer),atl_private.continuum_set_rate(uuid,uuid,date,bigint),atl_private.continuum_request(uuid,uuid,date,date,integer,text,text),atl_private.continuum_list(uuid) from public;
grant execute on function atl_private.continuum_add_type(uuid,text,integer,bigint),atl_private.continuum_add_room(uuid,uuid,text),atl_private.continuum_inspect(uuid,uuid,integer),atl_private.continuum_set_rate(uuid,uuid,date,bigint),atl_private.continuum_request(uuid,uuid,date,date,integer,text,text),atl_private.continuum_list(uuid) to atl_operations_executor;
commit;
