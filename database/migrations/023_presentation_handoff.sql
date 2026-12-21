-- Owner confirms a match. No receipt enumerator or tenant reader for sales.
begin;
create role atl_handoff_guard nologin noinherit nobypassrls;
grant usage on schema atl_private to atl_handoff_guard;
grant execute on function atl_private.actor_id(),atl_private.has_role(uuid,uuid,text[]) to atl_handoff_guard;
grant select(org_id,property_id,user_id,role,revoked_at) on atl_private.memberships to atl_handoff_guard;
grant select(id,org_id,name,city,country) on atl_private.properties to atl_handoff_guard;
grant select(request_id,hotel_name,email,state) on atl_private.presentation_requests to atl_handoff_guard;
grant select(request_id,revision,actor_id,method,city,country) on atl_private.presentation_reviews to atl_handoff_guard;
create policy handoff_receipt on atl_private.presentation_requests for select to atl_handoff_guard using(state='qualified');
create policy handoff_review on atl_private.presentation_reviews for select to atl_handoff_guard using(true);

create table atl_private.presentation_handoffs(
 property_id uuid not null, org_id uuid not null, sequence integer not null check(sequence>0),
 request_id uuid not null, revision integer not null, actor_id uuid not null,
 scope text not null check(scope ~ '^[0-9a-f]{64}$'), expires_at timestamptz not null,
 linked_at timestamptz not null default clock_timestamp(), revoked_at timestamptz, revoked_by uuid,
 check(expires_at>linked_at and (revoked_at is null)=(revoked_by is null)),
 primary key(property_id,sequence),unique(request_id,revision),
 foreign key(org_id,property_id) references atl_private.properties(org_id,id),
 foreign key(request_id,revision) references atl_private.presentation_reviews(request_id,revision)
);
create unique index one_handoff_per_hotel on atl_private.presentation_handoffs(property_id) where revoked_at is null;
alter table atl_private.presentation_handoffs enable row level security;
alter table atl_private.presentation_handoffs force row level security;
revoke all on atl_private.presentation_handoffs from public;
grant select,insert,update(revoked_at,revoked_by) on atl_private.presentation_handoffs to atl_handoff_guard;
create policy handoff_owner on atl_private.presentation_handoffs to atl_handoff_guard
 using(atl_private.has_role(org_id,property_id,array['owner']))
 with check(atl_private.has_role(org_id,property_id,array['owner']) and coalesce(revoked_by,actor_id)=atl_private.actor_id());
grant select(request_id,revision,linked_at,revoked_at,expires_at) on atl_private.presentation_handoffs to atl_commercial_executor;
create policy handoff_history on atl_private.presentation_handoffs for select to atl_commercial_executor
 using(atl_private.meridian_is_founder() and exists(select 1 from atl_private.presentation_requests r
 where r.request_id=presentation_handoffs.request_id and r.state='qualified'));

-- Only the private Studio supplies mailbox and fingerprint, from approved profile data.
create function atl_private.presentation_handoff(p uuid,op text,expected integer,rid uuid,rev integer,
 mailbox text,fingerprint text,deadline timestamptz) returns jsonb
language plpgsql security definer set search_path=pg_catalog,atl_private as $$
declare u uuid:=atl_private.actor_id(); h record; prior atl_private.presentation_handoffs%rowtype;
 current_seq integer; linked boolean; matched boolean;
begin
 select id,org_id,name,city,country into h from atl_private.properties where id=p;
 if not found or not atl_private.has_role(h.org_id,p,array['owner']) or op is null or op not in ('inspect','link','unlink')
 then raise exception 'access denied'; end if;
 if op<>'inspect' then perform pg_advisory_xact_lock(hashtextextended('handoff:'||p::text,0)); end if;
 select * into prior from atl_private.presentation_handoffs where property_id=p order by sequence desc limit 1;
 current_seq:=coalesce(prior.sequence,0);
 linked:=current_seq>0 and prior.revoked_at is null;
 if op<>'inspect' and current_seq is distinct from expected then raise exception 'version conflict'; end if;
 if op='unlink' then
  if not linked then raise exception 'version conflict'; end if;
  update atl_private.presentation_handoffs set revoked_at=clock_timestamp(),revoked_by=u
   where property_id=p and sequence=current_seq and revoked_at is null;
  if not found then raise exception 'version conflict'; end if;
  return jsonb_build_object('linked',false);
 end if;
 if op='inspect' then
  rid:=prior.request_id; rev:=prior.revision;
 elsif linked then raise exception 'version conflict';
 end if;
 matched:=exists(
  select 1 from atl_private.presentation_requests r
  join atl_private.presentation_reviews c on c.request_id=r.request_id and c.revision=rev
  where r.request_id=rid and r.state='qualified' and c.method<>'retracted' and c.actor_id<>u
   and not exists(select 1 from atl_private.presentation_reviews newer where newer.request_id=rid and newer.revision>rev)
   and c.country=h.country and c.country<>'AM' and lower(c.city)=lower(h.city)
   and lower(regexp_replace(btrim(r.hotel_name),'[[:space:]]+',' ','g'))=lower(regexp_replace(btrim(h.name),'[[:space:]]+',' ','g'))
   and r.email=lower(btrim(mailbox)));
 if op='inspect' then
  return jsonb_build_object('sequence',current_seq,'linked',linked,'current',coalesce(linked and matched
   and prior.actor_id=u and prior.scope=fingerprint and prior.expires_at>clock_timestamp() and deadline=prior.expires_at,false));
 end if;
 if not matched or deadline is null or deadline<=clock_timestamp() or fingerprint is null then raise exception 'access denied'; end if;
 insert into atl_private.presentation_handoffs(property_id,org_id,sequence,request_id,revision,actor_id,scope,expires_at)
 values(p,h.org_id,current_seq+1,rid,rev,u,fingerprint,deadline);
 return jsonb_build_object('linked',true);
end $$;
grant create on schema atl_private to atl_handoff_guard;
do $$ begin
 if current_setting('server_version_num')::integer>=160000 and not (select rolsuper from pg_roles where rolname=current_user) then
  execute format('grant atl_handoff_guard to %I with inherit true, set true granted by %I',current_user,current_user);
 end if;
end $$;
alter function atl_private.presentation_handoff(uuid,text,integer,uuid,integer,text,text,timestamptz) owner to atl_handoff_guard;
revoke create on schema atl_private from atl_handoff_guard;
revoke all on function atl_private.presentation_handoff(uuid,text,integer,uuid,integer,text,text,timestamptz) from public;
grant execute on function atl_private.presentation_handoff(uuid,text,integer,uuid,integer,text,text,timestamptz) to atl_foundation_executor;
do $$ begin
 if current_setting('server_version_num')::integer>=160000 and not (select rolsuper from pg_roles where rolname=current_user) then
  execute format('revoke atl_handoff_guard from %I granted by %I',current_user,current_user);
 end if;
end $$;
commit;
