-- Candidate persistent knowledge and operational summary. Disposable cluster first.
begin;
alter table atl_private.hotel_facts add column approved_at timestamptz;
alter table atl_private.hotel_facts add column updated_at timestamptz not null default now();
grant select,insert,update on atl_private.hotel_facts to atl_operations_executor;
create policy synapse_fact_insert on atl_private.hotel_facts for insert to atl_operations_executor
 with check(state='draft' and atl_private.has_role(org_id,property_id,array['owner','manager']));
create policy synapse_fact_update on atl_private.hotel_facts for update to atl_operations_executor
 using(atl_private.has_role(org_id,property_id,array['owner']))
 with check(atl_private.has_role(org_id,property_id,array['owner']));
create function atl_private.synapse_fact_draft(p uuid,t text,l text,b text,e text) returns jsonb
language plpgsql security invoker set search_path=pg_catalog,atl_private as $$
declare o uuid; f atl_private.hotel_facts%rowtype;
begin
 select org_id into o from atl_private.properties where id=p;
 if not found or not atl_private.has_role(o,p,array['owner','manager']) then raise exception 'access denied'; end if;
 if t is null or t not in ('checkin','checkout','breakfast','wifi_help','parking','reception','amenities','policies') or l is null or l not in ('en','ru','ka','hy') or b is null or length(trim(b)) not between 1 and 2000 or e is null or length(trim(e)) not between 1 and 500 then raise exception 'invalid fact'; end if;
 insert into atl_private.hotel_facts(org_id,property_id,topic,locale,body,source_ref) values(o,p,t,l,trim(b),trim(e)) returning * into f;
 return to_jsonb(f);
end $$;
create function atl_private.synapse_fact_decide(p uuid,fid uuid,expected integer,decision text) returns jsonb
language plpgsql security invoker set search_path=pg_catalog,atl_private as $$
declare f atl_private.hotel_facts%rowtype;
begin
 select * into f from atl_private.hotel_facts where id=fid and property_id=p;
 if not found or not atl_private.has_role(f.org_id,p,array['owner']) then raise exception 'access denied'; end if;
 perform pg_advisory_xact_lock(hashtextextended('fact:'||p::text||':'||f.topic||':'||f.locale,0));
 select * into f from atl_private.hotel_facts where id=fid and property_id=p for update;
 if not found or f.version is distinct from expected or decision is null or not ((decision='approved' and f.state='draft') or (decision='revoked' and f.state='approved')) then raise exception 'fact conflict'; end if;
 if decision='approved' then
  update atl_private.hotel_facts set state='revoked',version=version+1,updated_at=clock_timestamp()
  where property_id=p and topic=f.topic and locale=f.locale and state='approved';
 end if;
 update atl_private.hotel_facts set state=decision,version=version+1,updated_at=clock_timestamp(),approved_at=case when decision='approved' then clock_timestamp() else approved_at end where id=fid returning * into f;
 return to_jsonb(f);
end $$;
create function atl_private.synapse_facts(p uuid) returns jsonb
language plpgsql stable security invoker set search_path=pg_catalog,atl_private as $$
declare o uuid;
begin
 select org_id into o from atl_private.properties where id=p;
 if not found or not atl_private.has_role(o,p,array['owner','manager']) then raise exception 'access denied'; end if;
 return coalesce((select jsonb_agg(to_jsonb(f) order by f.updated_at desc,f.id) from (select * from atl_private.hotel_facts where property_id=p order by updated_at desc,id limit 500) f),'[]'::jsonb);
end $$;
grant select(id,org_id,property_id,topic,locale,body,state,version,approved_at) on atl_private.hotel_facts to atl_identity_executor;
create policy synapse_guest_fact on atl_private.hotel_facts for select to atl_identity_executor using(state='approved' and exists(
 select 1 from atl_private.stays s where s.property_id=hotel_facts.property_id and s.org_id=hotel_facts.org_id and s.state='active' and s.ends_at>clock_timestamp() and atl_private.flow_guest_scope(s.id)
));
create function atl_private.synapse_guest_fact(h text,t text,l text) returns jsonb
language plpgsql security invoker set search_path=pg_catalog,atl_private as $$
declare sid uuid; s record; answer jsonb;
begin
 if h is null or h !~ '^[0-9a-f]{64}$' or t is null or t not in ('checkin','checkout','breakfast','wifi_help','parking','reception','amenities','policies') or l is null or l not in ('en','ru','ka','hy') then raise exception 'access denied'; end if;
 perform set_config('atelvian.guest_hash',h,true);
 select stay_id into sid from atl_private.stay_access where token_hash=h;
 if not found then raise exception 'access denied'; end if;
 perform pg_advisory_xact_lock(hashtextextended('stay:'||sid::text,0));
 select id,org_id,property_id,state,ends_at into s from atl_private.stays where id=sid for update;
 if not found or s.state<>'active' or s.ends_at<=clock_timestamp() or not atl_private.flow_guest_scope(sid) then raise exception 'access denied'; end if;
 select jsonb_build_object('status','answered','topic',topic,'locale',locale,'text',body,'evidence',jsonb_build_object('factId',id,'version',version,'approvedAt',approved_at))
 into answer from atl_private.hotel_facts where property_id=s.property_id and org_id=s.org_id and topic=t and locale=l and state='approved';
 return coalesce(answer,jsonb_build_object('status','handoff_required','topic',t,'locale',l));
end $$;
-- Full visible task aggregate; not derived from the truncated staff task list.
create function atl_private.synapse_pulse(p uuid) returns jsonb
language plpgsql stable security invoker set search_path=pg_catalog,atl_private as $$
declare o uuid; management boolean; clock timestamptz:=statement_timestamp(); result jsonb;
begin
 select org_id into o from atl_private.properties where id=p;
 if not found or not atl_private.has_role(o,p,array['owner','manager','reception','housekeeping','maintenance']) then raise exception 'access denied'; end if;
 management:=atl_private.has_role(o,p,array['owner','manager','reception']);
 with rows as (
 select *,case kind when 'cleaning' then 45 when 'towels' then 15 else 60 end as target,
 extract(epoch from (completed_at-created_at))/60 as duration,
 extract(epoch from (clock-created_at))/60 as elapsed
 from atl_private.service_tasks where property_id=p
 ), agg as (
 select count(*) as total,
 count(*) filter(where status in ('requested','assigned','accepted','in_progress')) as open,
 count(*) filter(where status in ('requested','assigned','accepted','in_progress') and elapsed>target) as overdue,
 count(*) filter(where status='completed') as completed,
 count(*) filter(where status='cancelled') as cancelled,
 count(*) filter(where status='completed' and duration>=0) as measured,
 round(avg(duration) filter(where status='completed' and duration>=0),1) as mean_minutes,
 count(*) filter(where status='completed' and duration>=0 and duration<=target) as within_target,
 count(rating) filter(where status='completed') as ratings,
 round(avg(rating) filter(where status='completed'),1) as mean_rating
 from rows
 )
 select jsonb_build_object('scope',case when management then 'property' else 'assigned_tasks' end,'asOf',clock,'targets',jsonb_build_object('cleaning',45,'towels',15,'maintenance',60),'summary',jsonb_build_object('total',total,'open',open,'overdue',overdue,'completed',completed,'cancelled',cancelled,'measuredCompletions',measured,'meanCompletionMinutes',mean_minutes,'withinTarget',within_target,'ratingCount',ratings,'meanRating',mean_rating))
 into result from agg;
 return result;
end $$;
revoke all on function atl_private.synapse_fact_draft(uuid,text,text,text,text),atl_private.synapse_fact_decide(uuid,uuid,integer,text),atl_private.synapse_facts(uuid),atl_private.synapse_guest_fact(text,text,text),atl_private.synapse_pulse(uuid) from public;
grant execute on function atl_private.synapse_fact_draft(uuid,text,text,text,text),atl_private.synapse_fact_decide(uuid,uuid,integer,text),atl_private.synapse_facts(uuid),atl_private.synapse_pulse(uuid) to atl_operations_executor;
grant execute on function atl_private.synapse_guest_fact(text,text,text) to atl_identity_executor;
commit;
